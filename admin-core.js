/* Pure helpers for the admin editor: crypto, encoding, serialization, GitHub API.
   No DOM access here so it can be unit-tested in Node. */
(function (root) {
  'use strict';
  var subtle = (root.crypto && root.crypto.subtle);
  var enc = new TextEncoder();
  var dec = new TextDecoder();

  /* ---------- base64 ---------- */
  function bytesToB64(bytes) {
    var bin = '';
    for (var i = 0; i < bytes.length; i += 0x8000) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(bin);
  }
  function b64ToBytes(s) {
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function utf8ToB64(str) { return bytesToB64(enc.encode(str)); }
  function b64ToUtf8(s) { return dec.decode(b64ToBytes(s)); }

  /* ---------- password vault (PBKDF2 -> AES-GCM) ---------- */
  var ITERATIONS = 600000;

  function deriveKey(password, salt, iterations) {
    return subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey'])
      .then(function (km) {
        return subtle.deriveKey(
          { name: 'PBKDF2', salt: salt, iterations: iterations, hash: 'SHA-256' },
          km, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      });
  }

  // Returns a vault object safe to store publicly.
  function sealVault(password, secret) {
    var salt = root.crypto.getRandomValues(new Uint8Array(16));
    var iv = root.crypto.getRandomValues(new Uint8Array(12));
    return deriveKey(password, salt, ITERATIONS).then(function (key) {
      return subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, enc.encode(secret));
    }).then(function (ct) {
      return {
        v: 1,
        kdf: 'PBKDF2-SHA256',
        iterations: ITERATIONS,
        salt: bytesToB64(salt),
        iv: bytesToB64(iv),
        data: bytesToB64(new Uint8Array(ct))
      };
    });
  }

  // Rejects if the password is wrong.
  function openVault(password, vault) {
    return deriveKey(password, b64ToBytes(vault.salt), vault.iterations || ITERATIONS).then(function (key) {
      return subtle.decrypt({ name: 'AES-GCM', iv: b64ToBytes(vault.iv) }, key, b64ToBytes(vault.data));
    }).then(function (pt) { return dec.decode(pt); });
  }

  /* ---------- serialization ---------- */
  // English writes content.js (SITE_CONTENT); Korean writes content.ko.js (SITE_CONTENT_KO).
  function serializeContent(content, lang) {
    if (lang === 'ko') {
      return '/* Korean site content. Edit this file directly, or use admin.html (password protected)\n' +
             '   with the language switch set to \uD55C\uAD6D\uC5B4. Text fields support **bold** and line breaks.\n' +
             '   This file is managed separately from content.js (English). */\n' +
             'window.SITE_CONTENT_KO = ' + JSON.stringify(content, null, 2) + ';\n';
    }
    return '/* Site content. Edit this file directly, or use admin.html (password protected).\n' +
           '   Text fields support **bold** and line breaks. */\n' +
           'window.SITE_CONTENT = ' + JSON.stringify(content, null, 2) + ';\n';
  }
  // Inverse of serializeContent: the object inside a content.js / content.ko.js file.
  // Returns null when the text is not a content file.
  function parseContent(text) {
    var s = String(text || '');
    var a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a < 0 || b < a) return null;
    try { var o = JSON.parse(s.slice(a, b + 1)); return o && typeof o === 'object' ? o : null; }
    catch (e) { return null; }
  }
  function serializeConfig(config) {
    return '/* Admin settings. The "vault" holds your GitHub token encrypted with your admin\n' +
           '   password (AES-GCM, key derived with PBKDF2). It is written by admin.html during\n' +
           '   first-time setup. Never put a plain token in this file. */\n' +
           'window.ADMIN_CONFIG = ' + JSON.stringify(config, null, 2) + ';\n';
  }

  /* ---------- GitHub Contents API ---------- */
  function GitHub(token, repo, branch, fetchImpl) {
    var f = fetchImpl || root.fetch.bind(root);
    function call(path, opts) {
      opts = opts || {};
      opts.headers = Object.assign({
        'Authorization': 'Bearer ' + token,
        'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28'
      }, opts.headers || {});
      return f('https://api.github.com' + path, opts);
    }
    return {
      // Resolves to { ok, canPush, name }
      checkRepo: function () {
        return call('/repos/' + repo).then(function (r) {
          if (!r.ok) return { ok: false, status: r.status };
          return r.json().then(function (j) {
            return { ok: true, canPush: !!(j.permissions && j.permissions.push), name: j.full_name };
          });
        });
      },
      getFileSha: function (path) {
        // Cache-bust with a query param. A Cache-Control header cannot be used:
        // it is not CORS-safelisted and GitHub does not allow it, which fails the
        // preflight and surfaces as "Failed to fetch".
        return call('/repos/' + repo + '/contents/' + encodeURI(path) + '?ref=' + encodeURIComponent(branch) + '&_=' + Date.now()).then(function (r) {
          if (r.status === 404) return null;
          if (!r.ok) throw new Error('GitHub read failed (' + r.status + ')');
          return r.json().then(function (j) { return j.sha; });
        });
      },
      // A file's text at a branch or commit; null when it does not exist there.
      getText: function (path, ref) {
        return call('/repos/' + repo + '/contents/' + encodeURI(path) + '?ref=' + encodeURIComponent(ref || branch) + '&_=' + Date.now()).then(function (r) {
          if (r.status === 404) return null;
          if (!r.ok) throw new Error('GitHub read failed (' + r.status + ')');
          return r.json().then(function (j) { return b64ToUtf8(String(j.content || '').replace(/\s/g, '')); });
        });
      },
      // The latest commits touching a file: [{ sha, message, date }], newest first.
      commits: function (path, n) {
        return call('/repos/' + repo + '/commits?sha=' + encodeURIComponent(branch) + '&path=' + encodeURIComponent(path) + '&per_page=' + n + '&_=' + Date.now()).then(function (r) {
          if (!r.ok) throw new Error('GitHub read failed (' + r.status + ')');
          return r.json();
        }).then(function (list) {
          return list.map(function (x) { return { sha: x.sha, message: x.commit.message.split('\n')[0], date: x.commit.committer.date }; });
        });
      },
      putFile: function (path, text, message) {
        return this.putBase64(path, utf8ToB64(text), message);
      },
      // Writes any file from base64 content (used for photo and video uploads).
      putBase64: function (path, b64, message) {
        var self = this;
        // The contents API is eventually consistent: a correct sha can still be
        // rejected with 409 moments after another write. Re-read and retry.
        function attempt(n) {
          return self.getFileSha(path).then(function (sha) {
            var body = { message: message, content: b64, branch: branch };
            if (sha) body.sha = sha;
            return call('/repos/' + repo + '/contents/' + encodeURI(path), { method: 'PUT', body: JSON.stringify(body) });
          }).then(function (r) {
            if (r.ok) return r.json();
            if ((r.status === 409 || r.status === 422) && n < 4) {
              return new Promise(function (go) { setTimeout(go, 500 * n); }).then(function () { return attempt(n + 1); });
            }
            return r.json().catch(function () { return {}; }).then(function (j) {
              throw new Error('GitHub write failed (' + r.status + '): ' + (j.message || 'unknown error'));
            });
          });
        }
        return attempt(1);
      }
    };
  }

  /* ================= data is shared by every language =================
     A photo, a date, a finish time, a link or a colour is the same whichever
     language you read the site in; only the words are translated. So everything
     that is not text mirrors across the language models and rides along on the
     next publish. A row added in one language appears in the other as an empty
     row to write; a row removed disappears from both. Text is never copied
     between languages — a mirrored row arrives blank, so an untranslated
     sentence can never reach the other language's site. */
  var MEDIA_KEYS = { photo: 1, image: 1, icon: 1, map: 1, poster: 1, cover: 1 };
  // Scalars that carry no language: dates, numbers, flags, links, ids, colours.
  var SHARED_KEYS = {
    date: 1, time: 1, pace: 1, km: 1, distance: 1, current: 1, lead: 1,
    href: 1, url: 1, id: 1, _id: 1, slug: 1, type: 1, theme: 1, accent: 1, accent2: 1, layout: 1, under: 1
  };
  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }

  // The shape of a row without its words: media, dates, links, ids and nesting
  // survive, every other string comes back empty. This is what crosses the
  // language boundary when a row exists on one side only — the row shows up to
  // be written, and no sentence is ever published in the wrong language.
  function scaffold(v, key) {
    if (Array.isArray(v)) {
      if (key === 'media') return normalizeMedia(v).map(function (m) { m.alt = ''; return m; });   // captions are words
      // A list of strings is text (bullets, paragraphs, chips): keep the count, drop the words.
      if (v.length && v.every(function (x) { return typeof x === 'string'; })) return v.map(function () { return ''; });
      return v.map(function (x) { return scaffold(x); });
    }
    if (!isObj(v)) return v;
    var out = {};
    Object.keys(v).forEach(function (k) {
      var val = v[k];
      if (val && typeof val === 'object') { out[k] = scaffold(val, k); return; }
      out[k] = (MEDIA_KEYS[k] || SHARED_KEYS[k] || typeof val !== 'string') ? val : '';
    });
    return out;
  }

  // Rows (races, posts, entries, contact lines…) carry a language-independent _id so
  // the two files pair up exactly, whatever is inserted, removed or reordered. Rows
  // written before ids existed pair by position once, and take the same id on both sides.
  function newId() { return Math.random().toString(36).slice(2, 8); }
  function ensureRowIds(node, key) {
    if (Array.isArray(node)) {
      // Sections get an id too, so "the 2nd table here" can never drift onto a
      // different table there when one language grows a section the other lacks.
      var rows = key !== 'tabs' && key !== 'media' && node.length && node.every(isObj);
      node.forEach(function (row) {
        if (rows && !row._id) row._id = newId();
        ensureRowIds(row);
      });
      return;
    }
    if (!isObj(node)) return;
    Object.keys(node).forEach(function (k) { ensureRowIds(node[k], k); });
  }

  // A row edited by hand can lose its _id in one file only. While both lists are equally
  // long it takes back the id of the row in the same place, so the pair is not torn apart.
  function borrowIds(a, b) {
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return;
      var used = {};
      a.concat(b).forEach(function (r) { if (isObj(r) && r._id) used[r._id] = (used[r._id] || 0) + 1; });
      a.forEach(function (r, i) {
        var s = b[i];
        if (!isObj(r) || !isObj(s)) return;
        if (!r._id && s._id && used[s._id] === 1) r._id = s._id;
        else if (!s._id && r._id && used[r._id] === 1) s._id = r._id;
        if (r._id === s._id && r.id === s.id) borrowIds(r, s);
      });
      return;
    }
    if (isObj(a) && isObj(b)) Object.keys(a).forEach(function (k) { if (k !== 'media') borrowIds(a[k], b[k]); });
  }

  function normalizeMedia(list) {
    return (Array.isArray(list) ? list : []).filter(function (m) { return m && m.src; })
      .map(function (m) { return { type: m.type || 'image', src: m.src, alt: m.alt || '' }; });
  }

  // Drops half-filled rows so both languages hold the same list.
  function compactMedia(node) {
    if (Array.isArray(node)) { node.forEach(compactMedia); return; }
    if (!node || typeof node !== 'object') return;
    Object.keys(node).forEach(function (k) {
      if (k === 'media' && Array.isArray(node[k])) node[k] = normalizeMedia(node[k]);
      else compactMedia(node[k]);
    });
  }

  function syncNode(src, dst) {
    var changed = false;
    if (Array.isArray(src) && Array.isArray(dst)) {
      // Rows of objects (races, posts, entries, contact lines) align by position and
      // the other language gains or loses rows to match. Lists of strings are text
      // (bullets, paragraphs, chips) and stay as written in each language.
      var rows = src.length ? src.every(isObj) : dst.every(isObj);
      if (!rows) return false;
      // Pass 1: pair by _id. Pass 2: a source row with no partner takes the next
      // destination row that has no id yet (rows written before ids existed) and
      // gives it the same id; otherwise it is a new row and is copied over. Any
      // destination row left unpaired was deleted at the source.
      var used = dst.map(function () { return false; }), byId = {};
      dst.forEach(function (row, j) { if (isObj(row) && row._id) byId[row._id] = j; });
      var pair = src.map(function (row) { return isObj(row) && row._id && byId[row._id] != null ? byId[row._id] : -1; });
      pair.forEach(function (j) { if (j >= 0) used[j] = true; });
      var cursor = 0, out = [];
      src.forEach(function (row, i) {
        var j = pair[i];
        if (j < 0) {
          while (cursor < dst.length && (used[cursor] || (isObj(dst[cursor]) && dst[cursor]._id))) cursor++;
          if (cursor < dst.length) { j = cursor; used[j] = true; }
        }
        if (j >= 0) { if (syncNode(row, dst[j])) changed = true; out.push(dst[j]); }
        else { out.push(scaffold(row)); changed = true; }
      });
      if (out.length !== dst.length || out.some(function (r, i) { return r !== dst[i]; })) {
        dst.length = 0; out.forEach(function (r) { dst.push(r); }); changed = true;
      }
      return changed;
    }
    if (!src || !dst || typeof src !== 'object' || typeof dst !== 'object') return false;
    Object.keys(src).forEach(function (k) {
      var sv = src[k], dv = dst[k];
      if ((k === 'tabs' || k === 'blocks') && Array.isArray(sv) && Array.isArray(dv)) {
        if (alignStructure(sv, dv, k)) changed = true;
        return;
      }
      if (k === 'media' && Array.isArray(sv)) {
        var keep = {};
        (Array.isArray(dv) ? dv : []).forEach(function (m) { if (m && m.src && m.alt) keep[m.src] = m.alt; });
        var next = normalizeMedia(sv).map(function (m) {
          return { type: m.type, src: m.src, alt: keep[m.src] || '' };
        });
        if (JSON.stringify(next) !== JSON.stringify(dv)) { dst[k] = next; changed = true; }
        return;
      }
      if ((MEDIA_KEYS[k] || SHARED_KEYS[k]) && (sv == null || typeof sv !== 'object')) {
        if (dv !== sv) { dst[k] = sv; changed = true; }
        return;
      }
      if (sv && typeof sv === 'object') {
        // A structure that exists in one language only (a new section, a theme)
        // crosses over as scaffolding: the shape to fill in, none of the words.
        if (!dv || typeof dv !== 'object' || Array.isArray(dv) !== Array.isArray(sv)) { dst[k] = scaffold(sv, k); changed = true; return; }
        if (syncNode(sv, dv)) changed = true;
      }
    });
    return changed;
  }

  // Page structure — the tabs, and the sections inside each tab — follows the
  // language being edited: moving, adding or removing a tab or section there does
  // the same in the other language. Only the layout crosses; a section that is
  // new to the other language arrives as scaffolding with its words left blank.
  // Tabs pair by id, sections by _id. A section written before ids existed pairs
  // by kind and position only while that is unambiguous (and then takes the id);
  // otherwise it is left where it was rather than guessed at — guessing is what
  // once emptied Projects. Such a section is never removed or duplicated.
  function alignStructure(sv, dv, k) {
    var changed = false;
    function keyOf(row) { return isObj(row) ? (k === 'tabs' ? row.id : row._id) : null; }
    var pairOf = sv.map(function () { return -1; });
    var taken = dv.map(function () { return false; });
    sv.forEach(function (row, i) {
      var id = keyOf(row);
      if (!id) return;
      for (var j = 0; j < dv.length; j++) {
        if (!taken[j] && keyOf(dv[j]) === id) { taken[j] = true; pairOf[i] = j; return; }
      }
    });
    // Sections without an id on this side, by type: they may be the partner of
    // an unpaired source section, so that section is not added as new.
    var idless = {};
    if (k === 'blocks') {
      var left = {};
      sv.forEach(function (row, i) {
        if (isObj(row) && pairOf[i] < 0) { left[row.type] = left[row.type] || [0, 0]; left[row.type][0]++; }
      });
      dv.forEach(function (c, j) {
        if (isObj(c) && !taken[j] && !c._id) { left[c.type] = left[c.type] || [0, 0]; left[c.type][1]++; idless[c.type] = true; }
      });
      var seen = {};
      sv.forEach(function (row, i) {
        if (!isObj(row) || pairOf[i] >= 0) return;
        var t = row.type;
        if (!left[t] || left[t][0] !== left[t][1]) return;
        var n = seen[t] = (seen[t] || 0) + 1, hit = 0;
        for (var j = 0; j < dv.length; j++) {
          var c = dv[j];
          if (!isObj(c) || taken[j] || c._id || c.type !== t || ++hit !== n) continue;
          taken[j] = true; pairOf[i] = j;
          if (row._id) c._id = row._id;
          break;
        }
      });
    }
    var out = [];
    sv.forEach(function (row, i) {
      var j = pairOf[i];
      if (j >= 0) { if (syncNode(row, dv[j])) changed = true; out.push(dv[j]); }
      else if (keyOf(row) && !(k === 'blocks' && idless[row.type])) out.push(scaffold(row));
    });
    // Unpaired rows here: one with an id was removed at the source and goes;
    // one without stays, right after the row it used to follow.
    dv.forEach(function (c, j) {
      if (taken[j] || keyOf(c)) return;
      var at = 0;
      for (var p = j - 1; p >= 0; p--) { var q = out.indexOf(dv[p]); if (q >= 0) { at = q + 1; break; } }
      out.splice(at, 0, c);
    });
    if (out.length !== dv.length || out.some(function (r, i) { return r !== dv[i]; })) {
      dv.length = 0; out.forEach(function (r) { dv.push(r); }); changed = true;
    }
    return changed;
  }

  /* ================= what changed since the last publish ================= */
  // Field holding the rows of each kind of section.
  var ROWS = { entries: 'entries', table: 'rows', skills: 'rows', courses: 'courses', stats: 'stats', cards: 'cards', races: 'races', posts: 'posts', blog: 'posts' };
  function plain(v, skip) {
    return JSON.stringify(v, function (k, x) { return k === '_id' || (skip && x === skip) ? undefined : x; });
  }
  function nameOf(o) { return (o && (o.title || o.heading || o.label || o.name || o.course || o.value)) || ''; }
  // Compares two content objects and lists the differences as
  // { op: 'add' | 'edit' | 'del' | 'move', key, path: [names from the tab down] }.
  // Rows are matched by _id, so the same key means the same change in both languages.
  function diffContent(base, cur) {
    var out = [];
    function add(op, key, path) { out.push({ op: op, key: key + ':' + op, path: path }); }
    function rows(a, b, key, path, idKey, each) {
      a = a || []; b = b || [];
      function id(r, n) { return (r && r[idKey]) || '#' + n; }
      var left = {}, right = {};
      a.forEach(function (r, n) { left[id(r, n)] = r; });
      b.forEach(function (r, n) { right[id(r, n)] = r; });
      b.forEach(function (r, n) {
        var k = id(r, n), p = path.concat(nameOf(r) || nameOf(left[k]));
        if (!left[k]) add('add', key + '/' + k, p);
        else if (each) each(left[k], r, key + '/' + k, p);
        else if (plain(left[k]) !== plain(r)) add('edit', key + '/' + k, p);
      });
      a.forEach(function (r, n) { if (!right[id(r, n)]) add('del', key + '/' + id(r, n), path.concat(nameOf(r))); });
      var was = a.map(id).filter(function (k) { return right[k]; }), now = b.map(id).filter(function (k) { return left[k]; });
      if (was.join('|') !== now.join('|')) add('move', key, path.length ? path : ['tabs']);
    }
    if (plain(base.site) !== plain(cur.site)) add('edit', 'site', ['site']);
    var bp = base.profile || {}, cp = cur.profile || {};
    if (plain(bp, bp.contact) !== plain(cp, cp.contact)) add('edit', 'profile', ['profile']);
    rows(bp.contact, cp.contact, 'contact', ['profile'], '_id');
    rows(base.tabs, cur.tabs, 'tabs', [], 'id', function (a, b, key, path) {
      if (a.label !== b.label) add('edit', key, path);
      rows(a.blocks, b.blocks, key, path, '_id', function (x, y, bkey, bpath) {
        var f = ROWS[y.type];
        if (plain(x, x[f]) !== plain(y, y[f])) add('edit', bkey, bpath);
        if (f) rows(x[f], y[f], bkey, bpath, '_id');
      });
    });
    return out;
  }

  // One publish can write both language files; commits within two minutes are one version.
  function groupVersions(lists, n) {
    var seen = {}, all = [];
    lists.forEach(function (l) { l.forEach(function (x) { if (!seen[x.sha]) { seen[x.sha] = 1; all.push(x); } }); });
    all.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
    var out = [], last = null;
    all.forEach(function (x) {
      if (last && last - new Date(x.date) < 120000) { last = new Date(x.date); return; }
      out.push(x); last = new Date(x.date);
    });
    return out.slice(0, n);
  }

  // The same element in the other language's content: [tabs, 0, blocks, 2] by id, not by
  // position. Stops at the last part that exists on both sides.
  function mapPath(path, from, to) {
    var out = [];
    for (var n = 0; n < path.length; n++) {
      var k = path[n];
      if (Array.isArray(from)) {
        var row = from[k], id = row && (row._id || row.id), hit = -1;
        (to || []).forEach(function (r, m) { if (hit < 0 && id && r && (r._id || r.id) === id) hit = m; });
        if (hit < 0) return out.slice(0, -1);
        out.push(hit); from = row; to = to[hit];
      } else {
        if (!from || !to || to[k] == null) return out;
        out.push(k); from = from[k]; to = to[k];
      }
    }
    return out;
  }

  root.AdminCore = {
    SHARED_KEYS: SHARED_KEYS, ROWS: ROWS, newId: newId, scaffold: scaffold, ensureRowIds: ensureRowIds, borrowIds: borrowIds, normalizeMedia: normalizeMedia,
    compactMedia: compactMedia, syncNode: syncNode, diffContent: diffContent, mapPath: mapPath, groupVersions: groupVersions, nameOf: nameOf,
    utf8ToB64: utf8ToB64, b64ToUtf8: b64ToUtf8, bytesToB64: bytesToB64,
    sealVault: sealVault, openVault: openVault,
    serializeContent: serializeContent, parseContent: parseContent, serializeConfig: serializeConfig,
    GitHub: GitHub
  };
})(typeof window !== 'undefined' ? window : globalThis);
