/* Shared by the site (index.html) and the editor (admin.html): icons, content
   migrations and race arithmetic. No DOM access, so it can be tested in Node
   (node --test "tests/*.test.js"). */
(function (root) {
  'use strict';

  /* ---------- icons ----------
     One set for the whole project: 16px grid, 1.5px strokes, round caps and joins. */
  var ICONS = {
    right:  '<path d="M6 3l5 5-5 5"/>',
    left:   '<path d="M10 3L5 8l5 5"/>',
    down:   '<path d="M3 6l5 5 5-5"/>',
    close:  '<path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/>',
    play:   '<path d="M5 3v10l8-5z" fill="currentColor"/>',
    link:   '<path d="M7 3H3v10h10V9M10 2.5h3.5V6M13 3L7.5 8.5"/>',
    plus:   '<path d="M8 3v10M3 8h10"/>',
    pencil: '<path d="M11 2.5l2.5 2.5L6 12.5l-3.5 1 1-3.5zM9.25 4.25l2.5 2.5"/>',
    trash:  '<path d="M2.5 4.5h11M6 4V2.5h4V4M4 5v8.5h8V5M6.75 7.5v3.5M9.25 7.5v3.5"/>',
    grip:   '<path d="M3 5h10M3 8h10M3 11h10"/>',
    undo:   '<path d="M6 3L3 6l3 3M3.5 6H13v7H6"/>',
    redo:   '<path d="M10 3l3 3-3 3M12.5 6H3v7h7"/>',
    gear:   '<path d="M2 4.5h12M2 11.5h12M5 2.5h2.5v4H5zM8.5 9.5H11v4H8.5z" />',
    camera: '<path d="M2 5h3l1-2h4l1 2h3v8H2zM6 7h4v4H6z"/>',
    image:  '<path d="M2.5 3h11v10h-11zM3 11l3.5-3.5L10 11l1.5-1.5L13 11"/>',
    flag:   '<path d="M4 14V2.5h8.5L10.5 6l2 3.5H4"/>',
    text:   '<path d="M3 4h10M3 8h10M3 12h6"/>'
  };
  function icon(name, size) {
    var s = size || 16;
    return '<svg class="icon" viewBox="0 0 16 16" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor"' +
      ' stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      (ICONS[name] || '') + '</svg>';
  }

  /* ---------- content migrations ----------
     Run on every load, by the site and by the editor, so content files written
     before the redesign keep working untouched. Each step is idempotent. The
     result carries site.schema = 3: the tab merge and the grouping run once, and
     tabs stay freely editable afterwards. */
  var SCHEMA = 3;
  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function tabById(c, id) { return c.tabs.filter(function (t) { return t && t.id === id; })[0] || null; }

  // 1. Hero: a headline, a quote and a resume link, all optional.
  function addHeroFields(c) {
    c.profile = c.profile || {};
    if (typeof c.profile.headline !== 'string') c.profile.headline = '';
    if (typeof c.profile.quote !== 'string') c.profile.quote = '';
    if (typeof c.profile.resumeUrl !== 'string') c.profile.resumeUrl = '';
    return c;
  }

  // 2. Four tabs become three: Academics moves to the end of About. Tab ids stay,
  //    so #blogs/slug and #hobbies links keep working. A label is only renamed
  //    when it is still the old default.
  var RELABEL = {
    about:   { 'About me': 'About' },
    hobbies: { 'Hobbies': 'Running', '취미': '러닝' },
    blogs:   { 'Blogs': 'Writing', '블로그': '글' }
  };
  function mergeTabs(c) {
    if (!Array.isArray(c.tabs)) c.tabs = [];
    if (c.site && c.site.schema >= 2) return c;
    c.tabs.forEach(function (t) { if (!Array.isArray(t.blocks)) t.blocks = []; });
    var study = tabById(c, 'study');
    var home = tabById(c, 'about') || c.tabs.filter(function (t) { return t !== study; })[0];
    if (study && home) {
      var have = {};
      home.blocks.forEach(function (b) { if (b && b._id) have[b._id] = true; });
      study.blocks.forEach(function (b) { if (b && !(b._id && have[b._id])) home.blocks.push(b); });
      c.tabs.splice(c.tabs.indexOf(study), 1);
    }
    c.tabs.forEach(function (t) {
      var names = RELABEL[t.id];
      if (names && names[t.label]) t.label = names[t.label];
    });
    // About, Writing, Running.
    var run = tabById(c, 'hobbies'), blog = tabById(c, 'blogs');
    if (run && blog && c.tabs.indexOf(blog) === c.tabs.indexOf(run) + 1) {
      var i = c.tabs.indexOf(run);
      c.tabs.splice(i, 2, blog, run);
    }
    return c;
  }

  // 3. A table can be drawn as a card grid, and its rows can carry a link. Before
  //    the field existed, the table whose rows have tech tags was the project list.
  function addTableLayout(c) {
    c.tabs.forEach(function (t) {
      (t.blocks || []).forEach(function (b) {
        if (!b || b.type !== 'table') return;
        var rows = Array.isArray(b.rows) ? b.rows : (b.rows = []);
        if (b.layout !== 'cards' && b.layout !== 'table') {
          b.layout = rows.some(function (r) { return isObj(r) && r.tag; }) ? 'cards' : 'table';
        }
        rows.forEach(function (r) { if (isObj(r) && typeof r.href !== 'string') r.href = ''; });
      });
    });
    return c;
  }

  // 4. The eight sections of the first tab share four buttons: section -> the section
  //    whose button it sits behind. By id, which is the same in both languages.
  var JOINS = { '2yvoym': '8xp0ai', 'd16um7': 'emme39', 'hd94uz': 'qip6ci', '81gbis': 'qip6ci' };
  function groupSections(c) {
    if (c.site && c.site.schema >= 3) return c;
    var home = tabById(c, 'about');
    if (!home) return c;
    home.label = { 'About': 'Profile', '소개': '프로필' }[home.label] || home.label;
    var blocks = home.blocks || [];
    function find(id) { return blocks.filter(function (b) { return b && b._id === id; })[0]; }
    blocks.forEach(function (b) {
      if (b && typeof b.under !== 'string' && JOINS.hasOwnProperty(b._id) && find(JOINS[b._id])) b.under = JOINS[b._id];
    });
    // Education moves down to the sections it now opens, after work and projects.
    var school = find('qip6ci'), first = blocks.filter(function (b) { return b && b.under === 'qip6ci'; })[0];
    if (school && first) {
      blocks.splice(blocks.indexOf(school), 1);
      blocks.splice(blocks.indexOf(first), 0, school);
    }
    return c;
  }

  // The section whose button shows section i: its own, unless `under` names another one.
  // A name that leads nowhere, or round in a circle, leaves the section on its own.
  function leadOf(blocks, i) {
    var seen = {}, at = i;
    while (blocks[at].under) {
      seen[at] = true;
      var next = -1;
      for (var j = 0; j < blocks.length; j++) if (blocks[j]._id === blocks[at].under) { next = j; break; }
      if (next < 0) return at;
      if (seen[next]) return i;
      at = next;
    }
    return at;
  }
  // Positions of the sections that have a button, in page order.
  function leads(blocks) {
    return blocks.map(function (b, i) { return i; }).filter(function (i) { return leadOf(blocks, i) === i; });
  }

  // Changes the object in place and returns it.
  function migrate(c) {
    if (!isObj(c)) return c;
    c.site = c.site || {};
    addHeroFields(c);
    mergeTabs(c);
    addTableLayout(c);
    groupSections(c);
    if (!(c.site.schema >= SCHEMA)) c.site.schema = SCHEMA;
    return c;
  }

  // Old addresses that now mean "a kind of section on some tab".
  var ALIASES = { study: 'courses', academics: 'courses' };
  // '#study' -> { tab: 'about', block: 5 }; null when the hash is not an old address.
  function resolveAlias(c, id) {
    var type = ALIASES.hasOwnProperty(id) ? ALIASES[id] : '';
    if (!type || tabById(c, id)) return null;
    for (var i = 0; i < c.tabs.length; i++) {
      var blocks = c.tabs[i].blocks || [];
      for (var j = 0; j < blocks.length; j++) if (blocks[j].type === type) return { tab: c.tabs[i].id, block: j };
    }
    return null;
  }

  /* ---------- races ---------- */
  var RACE_KM = { full: 42.195, half: 21.0975, '10k': 10, '5k': 5, ultra: 0, trail: 0, tri: 0, hyrox: 0 };
  function raceKind(r) { return RACE_KM.hasOwnProperty(r.distance) ? r.distance : 'other'; }
  function raceKm(r) {
    var typed = parseFloat(r.km);
    return typed > 0 ? typed : (RACE_KM[raceKind(r)] || 0);
  }
  // Accepts 2026-10-25, 2026.10.25, 2026/10/25 -> 'YYYY-MM-DD'; '' when it is not a date.
  function isoDate(v) {
    var m = /^\s*(\d{4})[-./](\d{1,2})[-./](\d{1,2})/.exec(v || '');
    if (!m) return '';
    var mo = +m[2], d = +m[3];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return '';
    return m[1] + '-' + ('0' + mo).slice(-2) + '-' + ('0' + d).slice(-2);
  }
  // "3:47:18" or "42:10" -> seconds; null for anything else.
  function durationSeconds(txt) {
    var m = /^\s*(?:(\d+):)?(\d{1,2}):(\d{1,2})\s*$/.exec(txt || '');
    if (!m) return null;
    return (m[1] ? +m[1] : 0) * 3600 + (+m[2]) * 60 + (+m[3]);
  }
  function paceFor(time, km) {
    var secs = durationSeconds(time), k = parseFloat(km);
    if (!secs || !(k > 0)) return '';
    var per = Math.round(secs / k);
    return Math.floor(per / 60) + ':' + ('0' + (per % 60)).slice(-2);
  }
  // A finish time means it was run, whatever the date says.
  function isUpcoming(r, today) {
    if (r.time || r.pace) return false;
    var iso = isoDate(r.date);
    return !!iso && iso > today;
  }
  // { km, full, half }: distance covered, and the race holding each best time (or null).
  function raceStats(races, today) {
    var out = { km: 0, full: null, half: null };
    (races || []).forEach(function (r) {
      if (!r || isUpcoming(r, today)) return;
      out.km += raceKm(r);
      var kind = raceKind(r), secs = durationSeconds(r.time);
      if ((kind === 'full' || kind === 'half') && secs && (!out[kind] || secs < durationSeconds(out[kind].time))) out[kind] = r;
    });
    out.km = Math.round(out.km * 10) / 10;
    return out;
  }

  // The last part of a post's address when it has no slug of its own.
  function slugify(s) {
    return String(s || '').toLowerCase().trim()
      .replace(/[^a-z0-9가-힣]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'post';
  }

  root.SiteCore = {
    slugify: slugify,
    icon: icon, ICONS: ICONS,
    SCHEMA: SCHEMA, migrate: migrate, leadOf: leadOf, leads: leads, addHeroFields: addHeroFields, mergeTabs: mergeTabs, addTableLayout: addTableLayout,
    resolveAlias: resolveAlias,
    RACE_KM: RACE_KM, raceKind: raceKind, raceKm: raceKm, isoDate: isoDate, durationSeconds: durationSeconds,
    paceFor: paceFor, isUpcoming: isUpcoming, raceStats: raceStats
  };
})(typeof window !== 'undefined' ? window : globalThis);
