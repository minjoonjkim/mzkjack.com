/* The editor: password gate, live preview, one editing panel, local drafts, publish to GitHub.
   admin-core.js holds the logic that needs no page, site-core.js what the site shares with it. */
(function () {
  'use strict';
  var Core = window.AdminCore, Site = window.SiteCore, Words = window.AdminText, icon = Site.icon;
  var CONFIG = window.ADMIN_CONFIG || {};
  var LANGS = ['en', 'ko'];
  var LANG_NAME = { en: 'ENG', ko: '한국어' };
  var MAX_BYTES = 40 * 1024 * 1024;

  function $(id) { return document.getElementById(id); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function store(area, key, value) {
    try {
      if (value === undefined) return window[area].getItem(key);
      if (value === null) window[area].removeItem(key); else window[area].setItem(key, value);
    } catch (e) { /* storage is off: the editor still works, it just forgets */ }
    return null;
  }
  // h('button', { class: 'btn', onclick: fn }, 'text', node, [more]) -> element.
  // Strings become text nodes, so content can never turn into markup.
  function h(tag, attrs) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else if (k === 'html') n.innerHTML = v;               // only ever our own icons
      else if (k === 'value' || k === 'checked') n[k] = v;
      else n.setAttribute(k, v === true ? '' : v);
    });
    (function add(kids) {
      kids.forEach(function (c) {
        if (Array.isArray(c)) add(c);
        else if (c != null && c !== false) n.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
      });
    })(Array.prototype.slice.call(arguments, 2));
    return n;
  }
  function ic(name) { return h('span', { html: icon(name) }); }
  function button(label, onclick, cls, iconName) {
    return h('button', { type: 'button', class: 'btn' + (cls ? ' ' + cls : ''), onclick: onclick }, iconName && ic(iconName), label);
  }

  /* ================= words ================= */
  var ui = store('localStorage', 'admin-lang') || (/^ko/i.test(navigator.language) ? 'ko' : 'en');
  function pick(pair) { return pair ? pair[ui === 'ko' ? 1 : 0] : ''; }
  function t(key) {
    var args = arguments;
    return pick(Words.TEXT[key]).replace(/\{(\d)\}/g, function (_, n) { return args[+n + 1]; });
  }
  function fieldWords(form, key) {
    var f = Words.FIELDS[form + '.' + key] || Words.FIELDS[key] || [key, key, '', ''];
    return ui === 'ko' ? { label: f[1], help: f[3] } : { label: f[0], help: f[2] };
  }
  function applyWords() {
    document.documentElement.lang = ui;
    document.querySelectorAll('[data-t]').forEach(function (n) { n.textContent = t(n.dataset.t); });
    document.querySelectorAll('[data-ta]').forEach(function (n) {
      n.setAttribute('aria-label', t(n.dataset.ta));
      if (n.tagName === 'BUTTON' || n.tagName === 'IFRAME') n.title = t(n.dataset.ta);
    });
    document.querySelectorAll('[data-ui]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.ui === ui)); });
    $('btn-new').replaceChildren(ic('plus'), h('span', { class: 'opt' }, t('create')));
    $('btn-settings').replaceChildren(ic('gear'), h('span', { class: 'opt' }, t('settings')));
    $('btn-undo').replaceChildren(ic('undo'));
    $('btn-redo').replaceChildren(ic('redo'));
    $('btn-close').replaceChildren(ic('close'));
    setGateMode(setupMode);
  }
  function setUiLang(l) {
    ui = l;
    store('localStorage', 'admin-lang', l);
    closeMenus();
    applyWords();
    if (token) { renderPanel(); paintState(); pushPreview(); }
  }

  /* ================= content =================
     models: what is being edited. base: what is live, for listing changes.
     origin: a fingerprint of the live file, to notice a publish from elsewhere. */
  // repaired: loading gave rows ids the files do not have yet, so the next publish writes
  // both files. Writing one alone would leave the two with different ids.
  var models, base, origin, repaired = false;
  var lang = ui;                                            // opens in the editor's own language
  function model() { return models[lang]; }
  function other(l) { return (l || lang) === 'en' ? 'ko' : 'en'; }
  function contentPath(l) { return l === 'ko' ? (CONFIG.contentPathKo || 'content.ko.js') : (CONFIG.contentPath || 'content.js'); }
  function fingerprint(c) { return JSON.stringify(c, function (k, v) { return k === '_id' ? undefined : v; }); }
  function normalize(c) {
    Site.migrate(c);
    if (!c.profile.cover) c.profile.cover = { theme: 'mint', image: '' };
    return c;
  }
  // Both files in the same shape, rows paired by id.
  function adopt(en, ko) {
    models = { en: clone(en), ko: clone(ko || en) };
    // Ids first: bringing a file up to date moves sections by id, and rows without one
    // can only be paired while both files still have the same order.
    var raw = JSON.stringify(models);
    Core.borrowIds(models.en, models.ko);
    var lent = JSON.stringify(models) !== raw;
    LANGS.forEach(function (l) { normalize(models[l]); });
    origin = { en: fingerprint(models.en), ko: fingerprint(models.ko) };
    var before = JSON.stringify(models);
    Core.borrowIds(models.en, models.ko);
    Core.ensureRowIds(models.en);
    Core.syncNode(models.en, models.ko);
    repaired = lent || JSON.stringify(models) !== before;
    base = clone(models);
  }
  function getAt(path, l) { return path.reduce(function (o, k) { return o == null ? o : o[k]; }, models[l || lang]); }

  /* ================= undo ================= */
  var past = [], future = [], present = '', lastKey = '', lastAt = 0;
  function snap() { return JSON.stringify(models); }
  function resetHistory() { past = []; future = []; present = snap(); lastKey = ''; }
  // Typing in one field counts as one step until it pauses.
  function record(key) {
    var now = Date.now(), next = snap();
    if (next === present) return;
    if (!(key && key === lastKey && now - lastAt < 1200)) {
      past.push(present);
      if (past.length > 100) past.shift();
    }
    present = next; future = []; lastKey = key || ''; lastAt = now;
  }
  function step(from, to) {
    if (!from.length || busy) return;
    to.push(present);
    present = from.pop();
    models = JSON.parse(present);
    lastKey = ''; fresh = null;
    hideToast();
    path = validPath(path);
    afterChange();
    renderPanel();
  }
  function undo() { step(past, future); }
  function redo() { step(future, past); }

  // Every edit ends here. key groups keystrokes of one field into one undo step.
  function changed(key) {
    Core.ensureRowIds(model());
    Core.syncNode(model(), models[other()]);
    record(key);
    hideToast();
    $('panel-title').textContent = crumbName(path);
    afterChange();
  }
  function afterChange() { saveSoon(); pushPreview(); paintState(); }

  /* ================= drafts on this device ================= */
  // files: path in the repository -> { blob, url, done }. They upload on publish.
  var files = {}, assets = {}, db = null;
  var savedAt = 0, publishedAt = 0, saveState = '', saveTimer = null;
  function request(r) {
    return new Promise(function (ok, no) { r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; });
  }
  function openDb() {
    return new Promise(function (ok, no) {
      var r = indexedDB.open('site-editor', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('draft'); r.result.createObjectStore('files'); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = r.onblocked = function () { no(r.error); };
    });
  }
  function table(name, mode) { return db.transaction(name, mode || 'readonly').objectStore(name); }
  function saveSoon() { saveState = 'saving'; paintSave(); clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 400); }
  function saveNow() {
    clearTimeout(saveTimer); saveTimer = null;
    if (!db) { saveState = 'failed'; paintSave(); return Promise.resolve(); }
    var rec = { models: models, base: base, origin: origin, repaired: repaired, publishedAt: publishedAt, savedAt: Date.now() };
    return request(table('draft', 'readwrite').put(rec, 'current')).then(function () { savedAt = rec.savedAt; saveState = 'saved'; },
      function () { saveState = 'failed'; }).then(paintSave);
  }
  function paintSave() {
    var mins = Math.floor((Date.now() - savedAt) / 60000);
    $('save-state').textContent = saveState === 'saving' ? t('saving') : saveState === 'failed' ? t('saveFailed')
      : !savedAt ? '' : mins ? t('savedAgo', mins) : t('savedNow');
  }
  setInterval(function () { if (token) paintSave(); }, 30000);
  document.addEventListener('visibilitychange', function () { if (document.hidden && saveTimer) saveNow(); });

  // Brings back an unpublished draft. Right after a publish the saved copy also wins,
  // because GitHub Pages can keep serving the previous file for a few minutes.
  function loadDraft() {
    return openDb().then(function (d) { db = d; return request(table('draft').get('current')); }).then(function (rec) {
      if (rec && rec.models && rec.base) {
        var live = models, liveBase = base, liveOrigin = origin, liveRepaired = repaired;
        models = rec.models; base = rec.base; origin = rec.origin; repaired = !!rec.repaired;
        publishedAt = rec.publishedAt || 0; savedAt = rec.savedAt;
        // A draft kept since before a change of format takes the same steps as the files.
        // Its fingerprint is in the old format too: renewed only if the live files are the same.
        if (!(base.en.site.schema >= Site.SCHEMA)) {
          LANGS.forEach(function (l) { normalize(models[l]); normalize(base[l]); });
          if (fingerprint(base) === fingerprint(liveBase)) origin = liveOrigin;
        }
        if (!changes().length && Date.now() - publishedAt > 600000) { models = live; base = liveBase; origin = liveOrigin; repaired = liveRepaired; savedAt = 0; }
        else saveState = 'saved';
      }
      var text = JSON.stringify(models);
      return Promise.all([request(table('files').getAllKeys()), request(table('files').getAll())]).then(function (r) {
        r[0].forEach(function (p, i) {
          if (text.indexOf(p) < 0) { table('files', 'readwrite').delete(p); return; }
          files[p] = { blob: r[1][i] }; assets[p] = URL.createObjectURL(r[1][i]);
        });
      });
    }).catch(function () { saveState = 'failed'; });
  }
  function slugFile(name) {
    var dot = name.lastIndexOf('.');
    var stem = (dot > 0 ? name.slice(0, dot) : name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'file';
    return stem + '.' + ((dot > 0 ? name.slice(dot + 1) : '').toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin');
  }
  var lastStamp = 0;
  // Keeps a file here until publish and returns the path it will have on the site.
  function keepFile(blob, dir, name) {
    lastStamp = Math.max(Date.now(), lastStamp + 1);
    var p = dir + lastStamp + '-' + slugFile(name);
    files[p] = { blob: blob };
    assets[p] = URL.createObjectURL(blob);
    if (db) request(table('files', 'readwrite').put(blob, p)).catch(function () { saveState = 'failed'; paintSave(); });
    return p;
  }
  function mediaDir() { return 'media/' + today().slice(0, 7) + '/'; }
  function pendingFiles() {
    var text = JSON.stringify(models);
    return Object.keys(files).filter(function (p) { return !files[p].done && text.indexOf(p) >= 0; });
  }
  function shown(src) { return assets[src] || src; }
  function today() {
    var d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  /* ================= unpublished changes ================= */
  // One line per thing changed, whichever languages it touches.
  function changes() {
    var seen = {}, out = [];
    [lang, other()].forEach(function (l) {
      Core.diffContent(base[l], models[l]).forEach(function (c) {
        var hit = seen[c.key];
        if (hit) { hit.langs.push(l); c.path.forEach(function (n, i) { if (!hit.path[i]) hit.path[i] = n; }); return; }
        seen[c.key] = c; c.langs = [l]; out.push(c);
      });
    });
    return out;
  }
  function changePath(c) {
    return c.path.map(function (p, i) {
      if (i === 0 && c.key.indexOf('site') === 0) return t('siteInfo');
      if (i === 0 && /^(profile|contact)/.test(c.key)) return t('basics');
      if (c.key === 'tabs:move') return t('tabs');
      return p || t('untitled');
    }).join(' > ');
  }
  function paintState() {
    var n = changes().length;
    $('publish-count').textContent = n;
    $('publish-count').hidden = !n;
    $('btn-undo').disabled = !past.length;
    $('btn-redo').disabled = !future.length;
    paintSave();
  }
  var leaving = false;
  window.addEventListener('beforeunload', function (e) {
    if (token && !leaving && changes().length) { e.preventDefault(); e.returnValue = ''; }
  });

  /* ================= status, toast, menus, dialog ================= */
  function setStatus(msg, kind) { $('status').textContent = msg || ''; $('status').className = 'status' + (kind ? ' ' + kind : ''); }
  var toastTimer = null;
  function hideToast() { clearTimeout(toastTimer); $('toast').hidden = true; }
  function toast(msg, action, fn) {
    $('toast').replaceChildren(h('span', {}, msg), action ? button(action, fn) : '');
    $('toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 5000);
  }

  var MENUS = { 'btn-new': 'menu-new', 'btn-settings': 'menu-settings' };
  function closeMenus() {
    Object.keys(MENUS).forEach(function (b) { $(MENUS[b]).hidden = true; $(b).setAttribute('aria-expanded', 'false'); });
  }
  function menuItem(label, note, fn) {
    return h('button', { type: 'button', role: 'menuitem', onclick: function () { closeMenus(); fn(); } }, label, note && h('small', {}, note));
  }
  function openMenu(id) {
    var was = !$(MENUS[id]).hidden;
    closeMenus();
    if (was) return;
    $(MENUS[id]).replaceChildren.apply($(MENUS[id]), id === 'btn-new' ? [
      menuItem(t('newBlog'), t('newBlogNote'), function () { addTo('blog'); }),
      menuItem(t('newRace'), t('newRaceNote'), function () { addTo('races'); }),
      menuItem(t('newPost'), t('newPostNote'), function () { addTo('posts'); }),
      menuItem(t('newSection'), t('newSectionNote'), function () { sectionDialog(path[0] === 'tabs' ? path[1] : 0); })
    ] : [
      menuItem(t('theme'), '', themeDialog), menuItem(t('history'), '', historyDialog), h('hr'),
      menuItem(t('refresh'), '', refresh), menuItem(t('download'), contentPath(lang), download), h('hr'),
      h('div', { class: 'seg-row' }, t('adminLang'), h('span', { class: 'seg', role: 'group', 'aria-label': t('adminLang') },
        LANGS.map(function (l) { return h('button', { type: 'button', lang: l, 'aria-pressed': String(ui === l), onclick: function () { setUiLang(l); } }, LANG_NAME[l]); }))),
      h('hr'), menuItem(t('changePassword'), '', passwordDialog), menuItem(t('resetAccess'), '', resetDialog), menuItem(t('lock'), '', function () { lock(false); })
    ]);
    $(MENUS[id]).hidden = false;
    $(id).setAttribute('aria-expanded', 'true');
    $(MENUS[id]).querySelector('button').focus();
  }
  Object.keys(MENUS).forEach(function (id) {
    $(id).addEventListener('click', function () { openMenu(id); });
    $(MENUS[id]).addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      var all = Array.prototype.slice.call(this.querySelectorAll('button')), i = all.indexOf(document.activeElement);
      all[(i + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length].focus();
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.menu-wrap')) closeMenus(); });
  window.addEventListener('blur', closeMenus);              // a click inside the preview frame

  // busy: publishing is under way, so the dialog cannot be dismissed and nothing can change.
  var busy = false, dlg = $('dlg'), dlgTurn = 0;
  function openDialog(title, body, foot) {
    dlgTurn++;
    dlg.replaceChildren(h('form', { class: 'dlg', method: 'dialog', onsubmit: function (e) { e.preventDefault(); } },
      h('h2', { id: 'dlg-title' }, title), body, foot && h('div', { class: 'dlg-foot' }, foot)));
    dlg.setAttribute('aria-labelledby', 'dlg-title');
    if (!dlg.open) dlg.showModal();
    return dlgTurn;
  }
  function closeDialog() { if (!busy && dlg.open) dlg.close(); }
  dlg.addEventListener('cancel', function (e) { if (busy) e.preventDefault(); });
  dlg.addEventListener('close', function () { dlgTurn++; });
  function closeButton(key) { return button(t(key || 'close'), closeDialog); }
  function submitButton(label, fn, cls) {
    return h('button', { type: 'submit', class: 'btn ' + (cls || 'main'), onclick: function (e) { e.preventDefault(); fn(); } }, label);
  }
  function plainField(id, label, help, input) {
    input.id = id;
    return h('div', { class: 'field' }, h('label', { for: id }, label), help && h('p', { class: 'help' }, help), input);
  }

  /* ================= gate ================= */
  var token = null, setupMode = false;
  // A fresh setup is also kept here, because Pages takes a minute to serve the new admin-config.js.
  function currentVault() {
    if (CONFIG.vault) return CONFIG.vault;
    try { return JSON.parse(store('localStorage', 'admin-vault')); } catch (e) { return null; }
  }
  function setGateMode(setup) {
    setupMode = setup;
    [['mode-login', setup], ['mode-setup', !setup]].forEach(function (m) {
      $(m[0]).hidden = m[1];
      // Hidden required fields would stop the form from submitting.
      $(m[0]).querySelectorAll('input').forEach(function (i) { i.disabled = m[1]; });
    });
    $('gate-submit').textContent = t(setup ? 'setupGo' : 'unlock');
    $('toggle-setup').textContent = t(setup ? 'backToLogin' : 'resetAccess');
    $('toggle-setup').hidden = setup && !currentVault();
    $('setup-repo').textContent = t('tokenHelp', CONFIG.repo || '');
  }
  function gateError(msg) { $('gate-error').textContent = msg || ''; $('gate-error').hidden = !msg; }
  $('toggle-setup').addEventListener('click', function () { gateError(''); setGateMode(!setupMode); });
  document.querySelectorAll('[data-ui]').forEach(function (b) { b.addEventListener('click', function () { setUiLang(b.dataset.ui); }); });
  $('gate-form').addEventListener('submit', function (e) {
    e.preventDefault();
    $('gate-submit').disabled = true;
    gateError('');
    (setupMode ? doSetup() : doLogin()).then(enterEditor)
      .catch(function (err) { gateError(explain(err)); })
      .then(function () { $('gate-submit').disabled = false; });
  });
  function fail(key, a, b) { var e = new Error(t(key, a, b)); e.told = true; return e; }
  function doLogin() {
    var vault = currentVault();
    if (!vault) return Promise.reject(fail('noVault'));
    return Core.openVault($('pw').value, vault).then(function (secret) { token = secret; $('pw').value = ''; }, function () { throw fail('wrongPassword'); });
  }
  function checkPasswords(a, b) { return a.length < 8 ? fail('shortPassword') : a !== b ? fail('mismatch') : null; }
  function saveVault(secret, password, message) {
    return Core.sealVault(password, secret).then(function (vault) {
      var cfg = Object.assign({}, CONFIG, { vault: vault });
      return github(secret).putFile(CONFIG.configPath || 'admin-config.js', Core.serializeConfig(cfg), message).then(function () {
        CONFIG = cfg;
        store('localStorage', 'admin-vault', JSON.stringify(vault));
      });
    });
  }
  function doSetup() {
    var secret = $('setup-token').value.trim(), bad = checkPasswords($('setup-pw').value, $('setup-pw2').value);
    if (!secret) return Promise.reject(fail('needToken'));
    if (bad) return Promise.reject(bad);
    return github(secret).checkRepo().then(function (r) {
      if (!r.ok) throw fail('tokenRejected', r.status, CONFIG.repo);
      if (!r.canPush) throw fail('tokenReadOnly', CONFIG.repo);
      return saveVault(secret, $('setup-pw').value, 'Set up admin access');
    }).then(function () {
      token = secret;
      ['setup-token', 'setup-pw', 'setup-pw2'].forEach(function (id) { $(id).value = ''; });
    });
  }
  function github(secret) { return Core.GitHub(secret || token, CONFIG.repo, CONFIG.branch || 'main'); }

  function enterEditor() {
    store('sessionStorage', 'admin-token', token);
    return loadDraft().then(function () {
      resetHistory();
      $('gate').hidden = true;
      $('app').hidden = false;
      // Edit on the site leads to the same tab here.
      var tab = location.hash.slice(1).split('/')[0], at = model().tabs.map(function (x) { return x.id; }).indexOf(tab);
      path = ['tabs', Math.max(0, at)];
      renderPanel(); paintState(); pushPreview();
      setStatus(t(changes().length ? 'draftBack' : 'hint'));
      if (window.matchMedia('(max-width: 560px)').matches) showQuick();
    });
  }
  function lock(reset) {
    saveNow().then(function () {
      leaving = true;
      store('sessionStorage', 'admin-token', null);
      if (reset) store('sessionStorage', 'admin-reset', '1');
      location.reload();
    });
  }

  /* ================= preview ================= */
  var frame = $('preview'), frameReady = false, pushTimer = null, reveal = false;
  frame.addEventListener('load', function () { frameReady = true; pushPreview(); });
  // The address in the preview that shows the element being edited.
  function routeFor(p) {
    if (p[0] !== 'tabs' || !getAt(p.slice(0, 2))) return undefined;
    var tab = getAt(p.slice(0, 2)), block = p.length > 5 && getAt(p.slice(0, 4));
    if (block && block.type === 'blog') {
      var post = getAt(p.slice(0, 6));
      return tab.id + '/' + (post.slug || Site.slugify(post.title) || 'post-' + (p[5] + 1));
    }
    return tab.id;
  }
  function pushPreview() {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(function () {
      if (!token || !frameReady || !frame.contentWindow) return;
      frame.contentWindow.postMessage({
        type: 'site-content', content: model(), lang: lang, assets: assets, route: routeFor(path),
        words: { edit: t('tabEdit'), del: t('del'), tabs: t('editTabs') }, select: isOpen && path.length ? path : null, reveal: reveal ? path : null, otherResume: models[other()].profile.resumeUrl
      }, location.origin);
      reveal = false;
    }, 120);
  }
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || e.source !== frame.contentWindow || !e.data || !token || busy) return;
    var d = e.data;
    if (d.type === 'preview-edit') go(d.path);
    else if (d.type === 'preview-close') closePanel();
    else if (d.type === 'preview-del') {
      removeRow(d.path.slice(0, -1), d.path[d.path.length - 1]);
      closePanel();
    } else if (d.type === 'preview-add') {
      if (d.path[d.path.length - 1] === 'blocks') sectionDialog(d.path[1]); else addRow(d.path);
    } else if (d.type === 'preview-undo') { if (d.redo) redo(); else undo(); }
    else if (d.type === 'preview-tab') {
      var i = model().tabs.map(function (x) { return x.id; }).indexOf(d.tab);
      closePanel();
      if (i >= 0) { path = ['tabs', i]; pushPreview(); }
    }
  });
  // The page fills the window; the panel is only there while something is being edited.
  var isOpen = false;
  function showPanel(on) { isOpen = on; $('app').dataset.view = on ? 'edit' : 'preview'; }
  function closePanel() {
    if (!isOpen) return;
    var f = fresh, untouched = f && JSON.stringify(getAt(f.path)) === f.json;
    if (untouched) path = validPath(dropFresh(f.path.slice(0, -1)));
    fresh = null;
    showPanel(false);
    // On a phone the panel covered the page: come back to what was edited.
    reveal = window.matchMedia('(max-width: 820px)').matches;
    pushPreview();
  }
  $('btn-close').addEventListener('click', closePanel);
  function setLang(l) {
    if (l === lang) return;
    path = Core.mapPath(path, models[lang], models[l]);
    lang = l;
    LANGS.forEach(function (x) { $('lang-' + x).setAttribute('aria-pressed', String(x === l)); });
    path = validPath(path);
    lastKey = '';
    renderPanel(); pushPreview();
  }
  LANGS.forEach(function (l) { $('lang-' + l).addEventListener('click', function () { setLang(l); }); });

  /* ================= where the panel is ================= */
  var path = [], fresh = null;
  // The closest place that still exists and has a form: lists belong to their owner.
  function validPath(p) {
    var node = model(), good = [];
    for (var i = 0; i < p.length; i++) {
      node = node == null ? node : node[p[i]];
      if (node == null || typeof node !== 'object') break;
      if (!Array.isArray(node)) good = p.slice(0, i + 1);
    }
    return good;
  }
  // Leaving something new that was never filled in removes it again.
  function dropFresh(next) {
    var f = fresh;
    fresh = null;
    if (!f || JSON.stringify(getAt(f.path)) !== f.json || String(next.slice(0, f.path.length)) === String(f.path)) {
      if (f && String(next.slice(0, f.path.length)) === String(f.path)) fresh = f;
      return next;
    }
    var list = f.path.slice(0, -1), at = f.path[f.path.length - 1];
    getAt(list).splice(at, 1);
    Core.syncNode(model(), models[other()]);
    if (past.length === f.depth) { present = snap(); past.pop(); } else record('');
    afterChange();
    next = next.slice();
    if (String(next.slice(0, list.length)) === String(list) && next[list.length] > at) next[list.length]--;
    return next;
  }
  function go(p) {
    path = validPath(dropFresh(p));
    lastKey = ''; reveal = true;
    setStatus('');
    showPanel(true);
    renderPanel();
    $('panel-body').scrollTop = 0;
    $('panel-title').focus({ preventScroll: true });
    pushPreview();
  }

  /* ================= forms ================= */
  // Which fields each form shows, in order: [key, kind of field].
  var FORMS = {
    site: [['title', 'text'], ['brand', 'text'], ['description', 'area'], ['footer', 'text'], ['footerNote', 'text']],
    profile: [['name', 'text'], ['nameKo', 'text'], ['headline', 'text'], ['quote', 'text'], ['resumeUrl', 'pdf'], ['photo', 'photo'], ['roles', 'lines'], ['focus', 'lines'],
      ['contact', 'list'], ['cover.image', 'image'], ['cover.theme', 'choice']],
    contact: [['label', 'text'], ['value', 'area'], ['href', 'text'], ['lines', 'list']],
    line: [['value', 'area'], ['href', 'text'], ['icon', 'image']],
    tab: [['label', 'text'], ['id', 'tabid'], ['blocks', 'list']],
    fact: [['label', 'text'], ['value', 'text']],
    'block.text': [['title', 'text'], ['paragraphs', 'lines']],
    'block.entries': [['title', 'text'], ['entries', 'list']],
    'block.table': [['title', 'text'], ['layout', 'choice'], ['rows', 'list']],
    'block.skills': [['title', 'text'], ['rows', 'list']],
    'block.courses': [['title', 'text'], ['courses', 'list']],
    'block.races': [['title', 'text'], ['races', 'list']],
    'block.blog': [['title', 'text'], ['posts', 'list']],
    'block.posts': [['title', 'text'], ['posts', 'list']],
    'block.stats': [['title', 'text'], ['stats', 'list']],
    'block.cards': [['title', 'text'], ['cards', 'list']],
    entries: [['heading', 'text'], ['org', 'text'], ['location', 'text'], ['when', 'when'], ['current', 'bool'], ['bullets', 'bullets']],
    table: [['name', 'text'], ['text', 'area'], ['tag', 'text'], ['href', 'text']],
    skills: [['label', 'text'], ['items', 'lines'], ['text', 'area']],
    courses: [['course', 'text'], ['code', 'text'], ['dept', 'text'], ['description', 'area']],
    stats: [['value', 'text'], ['label', 'text']],
    cards: [['meta', 'text'], ['title', 'text'], ['text', 'area'], ['facts', 'list']],
    races: [['name', 'text'], ['date', 'date'], ['location', 'text'], ['distance', 'choice'], ['km', 'text'], ['time', 'text'], ['pace', 'text'], ['note', 'area'], ['map', 'image'], ['media', 'media']],
    blog: [['title', 'text'], ['date', 'date'], ['tags', 'tags'], ['cover', 'image'], ['body', 'markdown'], ['excerpt', 'area'], ['slug', 'text']],
    posts: [['title', 'text'], ['body', 'area'], ['date', 'date'], ['media', 'media']]
  };
  // With three or more sections on a tab, each one says which button shows it.
  Object.keys(FORMS).forEach(function (k) { if (k.indexOf('block.') === 0) FORMS[k].splice(1, 0, ['under', 'joins']); });
  // The prefix of each row form in the field dictionary.
  var WORDS_OF = { entries: 'entry', table: 'row', skills: 'skill', courses: 'course', stats: 'stat', cards: 'card', races: 'race', posts: 'post' };
  var BLANK = {
    contact: { label: '', value: '', href: '', lines: [] }, line: { value: '', href: '', icon: '' }, fact: { label: '', value: '' },
    entries: { heading: '', org: '', location: '', when: '', current: false, bullets: [] }, table: { name: '', text: '', tag: '', href: '' },
    skills: { label: '', items: [], text: '' }, courses: { dept: '', code: '', course: '', description: '' }, stats: { value: '', label: '' },
    cards: { meta: '', title: '', text: '', facts: [] },
    races: { name: '', date: '', distance: 'full', km: '42.195', time: '', pace: '', location: '', note: '', map: '', media: [] },
    blog: { title: '', date: '', slug: '', tags: [], cover: '', body: '' }, posts: { title: '', date: '', body: '', media: [] }
  };
  function formOf(p) {
    if (p[0] === 'site') return 'site';
    if (p[0] === 'profile') return p.length >= 5 ? 'line' : p.length === 3 ? 'contact' : 'profile';
    if (p.length === 2) return 'tab';
    var type = (getAt(p.slice(0, 4)) || {}).type;
    return p.length === 4 ? 'block.' + type : p.length === 6 ? type : 'fact';
  }
  function title(o) { return Core.nameOf(o).split('\n')[0] || t('untitled'); }
  function crumbName(p) {
    if (!p.length) return t('page');
    if (p[0] === 'site') return t('siteInfo');
    if (p.length === 1) return t('basics');
    return title(getAt(p));
  }
  function renderPanel() {
    var kids = [];
    for (var n = 0; n <= path.length; n++) {
      var p = path.slice(0, n), node = getAt(p);
      if (n && (Array.isArray(node) || typeof node !== 'object')) continue;
      if (kids.length && n < path.length) kids.push(ic('right'));
      if (n < path.length) (function (to) { kids.push(h('button', { type: 'button', onclick: function () { go(to); } }, crumbName(to))); })(p);
    }
    $('crumbs').replaceChildren.apply($('crumbs'), kids);
    $('panel-title').textContent = crumbName(path);
    $('form').replaceChildren.apply($('form'), path.length ? formFor(path) : overview());
  }
  function overview() {
    function fixed(p, name, note) {
      return h('div', { class: 'item fixed' }, h('button', { type: 'button', class: 'item-open', onclick: function () { go(p); } },
        h('span', { class: 'n' }, name), h('span', { class: 's' }, note)));
    }
    return [h('div', { class: 'list' }, fixed(['profile'], t('basics'), t('profileNote')), fixed(['site'], t('siteInfo'), t('siteInfoNote'))),
      h('div', { class: 'field' }, h('span', { class: 'label' }, t('tabs')), listEditor(['tabs']))];
  }
  function allBlank(o) {
    return !Object.keys(o).some(function (k) {
      if (Core.SHARED_KEYS[k] || /^(photo|image|icon|map|cover|media)$/.test(k)) return false;
      return JSON.stringify(o[k]).replace(/"_id":"[^"]*"|[\[\]{}",:]|\s|true|false/g, '').length > 0 && !(o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]));
    });
  }
  function formFor(p) {
    var form = formOf(p), item = getAt(p), out = [];
    var twin = Core.mapPath(p, model(), models[other()]);
    if (p.length >= 4 && twin.length === p.length && allBlank(item) && !allBlank(getAt(twin, other()))) out.push(h('p', { class: 'note' }, t('untranslatedNote')));
    var grid = null;
    (FORMS[form] || []).forEach(function (f) {
      if (f[1] === 'joins' && getAt(p.slice(0, 3)).length < 3) return;
      var node = field(p, form, f[0], f[1]);
      // The numbers of a race sit two to a row.
      if (form === 'races' && /^(date|location|distance|km|time|pace)$/.test(f[0])) {
        if (!grid) out.push(grid = h('div', { class: 'grid2' }));
        grid.appendChild(node);
      } else out.push(node);
    });
    var removable = p.length > 1 && !(p.length === 2 && p[0] === 'tabs' && model().tabs.length < 2);
    out.push(h('div', { class: 'form-foot' },
      removable ? button(t('deleteThis'), function () { removeRow(p.slice(0, -1), p[p.length - 1]); closePanel(); }, 'danger', 'trash') : h('span'),
      button(t('done'), closePanel, 'main')));
    return out;
  }

  // One field: label, one line of help, control. Fields never redraw while being typed in.
  function field(p, form, key, kind) {
    var words = fieldWords(WORDS_OF[form] || form.split('.')[0], key);
    var at = key.split('.'), name = at.pop(), ownerPath = p.concat(at), id = 'f-' + key.replace('.', '-');
    function owner() { return getAt(ownerPath); }
    function value() { var v = owner()[name]; return v == null ? '' : v; }
    function put(v) { owner()[name] = v; changed(JSON.stringify(ownerPath.concat(name))); }
    function redraw(v) { owner()[name] = v; changed(); renderPanel(); }
    function wrap(control, labelled) {
      return h('div', { class: 'field', 'data-field': key }, labelled === false ? h('span', { class: 'label', id: id + '-l' }, words.label) : h('label', { for: id }, words.label),
        words.help && h('p', { class: 'help', id: id + '-h' }, words.help), control);
    }
    var described = words.help ? id + '-h' : null;
    function input(attrs) { return h('input', Object.assign({ type: 'text', id: id, 'aria-describedby': described, autocomplete: 'off', value: value(), oninput: function () { put(this.value); } }, attrs)); }
    function area(attrs) {
      var v = attrs && attrs.value != null ? attrs.value : value();
      return h('textarea', Object.assign({ id: id, 'aria-describedby': described, rows: Math.min(14, Math.max(3, Math.ceil(v.length / 48), v.split('\n').length + 1)), value: v, oninput: function () { put(this.value); } }, attrs));
    }
    function linesOf(v) { return v.split('\n').map(function (s) { return s.trim(); }).filter(Boolean); }

    switch (kind) {
      case 'area': return wrap(area());
      case 'bool':
        return h('div', { class: 'check', 'data-field': key }, h('input', { type: 'checkbox', id: id, checked: !!value(), 'aria-describedby': described, onchange: function () { put(this.checked); } }),
          h('label', { for: id }, words.label), words.help && h('p', { class: 'help', id: id + '-h' }, words.help));
      case 'lines': case 'bullets':
        var box = area({ value: (value() || []).join('\n'), oninput: function () { put(linesOf(this.value)); } });
        if (kind === 'lines') return wrap(box);
        return wrap(h('div', { class: 'field' }, box, h('div', { class: 'buttons' }, h('button', { type: 'button', class: 'btn', title: t('boldLeadHelp'), onclick: function () {
          redraw((value() || []).map(function (s) { return s.indexOf('**') >= 0 ? s : s.replace(/^([^,]{2,60}),/, '**$1**,'); }));
        } }, t('boldLead')))));
      case 'tags':
        return wrap(input({ value: (value() || []).join(', '), oninput: function () { put(this.value.split(',').map(function (s) { return s.trim(); }).filter(Boolean)); } }));
      case 'date':
        // A date that cannot be read stays as text, so nothing is thrown away.
        var iso = Site.isoDate(value());
        return wrap(value() && !iso ? input() : input({ type: 'date', value: iso }));
      case 'when': return wrap(whenEditor(id, described, owner, put));
      case 'choice':
        var opts = Words.OPTIONS[name], cur = opts[value()] ? value() : name === 'distance' ? 'other' : Object.keys(opts)[0];
        return wrap(h('select', { id: id, 'aria-describedby': described, onchange: function () {
          if (name === 'distance') presetKm(owner(), this.value);
          put(this.value);
          if (name === 'distance') { $('f-km').value = owner().km; $('f-pace').value = owner().pace; $('f-km').placeholder = Site.raceKm(owner()) || ''; $('f-pace').placeholder = Site.paceFor(owner().time, Site.raceKm(owner())); }
        } }, Object.keys(opts).map(function (o) { return h('option', { value: o, selected: o === cur }, pick(opts[o])); })));
      case 'joins':
        var all = getAt(p.slice(0, 3)), me = p[3], lead = Site.leadOf(all, me);
        return wrap(h('select', { id: id, 'aria-describedby': described, onchange: function () { put(this.value); } },
          [h('option', { value: '', selected: lead === me }, t('ownButton'))].concat(Site.leads(all).filter(function (j) { return j !== me; }).map(function (j) {
            return h('option', { value: all[j]._id, selected: j === lead }, t('withButton', title(all[j])));
          }))));
      case 'tabid': return wrap(tabIdInput(p, id, described));
      case 'list': return wrap(listEditor(ownerPath.concat(name)), false);
      case 'image': case 'pdf': case 'photo': return wrap(assetEditor(kind, name, value, redraw, id), false);
      case 'media': return wrap(mediaEditor(ownerPath.concat(name)), false);
      case 'markdown': return wrap(markdownEditor(area({ class: 'md' }), put));
    }
    // Blank kilometres and pace are worked out on the site; show what it will say.
    function hints() {
      var r = owner();
      $('f-km').placeholder = Site.raceKm(r) || '';
      $('f-pace').placeholder = Site.paceFor(r.time, Site.raceKm(r));
    }
    if (form === 'races' && name === 'pace') setTimeout(function () { if ($('f-km') && $('f-pace')) hints(); }, 0);
    if (form === 'races' && (name === 'time' || name === 'km')) {
      return wrap(input({ inputmode: name === 'km' ? 'decimal' : null, oninput: function () {
        var r = owner(), auto = !r.pace || r.pace === Site.paceFor(r.time, r.km);
        r[name] = this.value.trim();
        if (auto) { r.pace = Site.paceFor(r.time, r.km); $('f-pace').value = r.pace; }
        hints();
        put(r[name]);
      } }));
    }
    return wrap(input());
  }
  // Choosing a distance fills in the kilometres, unless something else was typed there.
  function presetKm(race, kind) {
    var auto = !race.pace || race.pace === Site.paceFor(race.time, race.km);
    var presets = Object.keys(Site.RACE_KM).map(function (k) { return Site.RACE_KM[k]; }).filter(Boolean);
    if (!race.km || presets.indexOf(parseFloat(race.km)) >= 0) race.km = String(Site.RACE_KM[kind] || '');
    if (auto) race.pace = Site.paceFor(race.time, race.km);
  }
  // The name in the address must change in both languages at once, or the other one would lose the tab.
  function tabIdInput(p, id, described) {
    var bad = h('p', { class: 'error', role: 'alert', hidden: true }, t('badId'));
    return h('div', { class: 'field' }, h('input', { type: 'text', id: id, 'aria-describedby': described, autocomplete: 'off', spellcheck: 'false', value: getAt(p).id, oninput: function () {
      var was = getAt(p).id, next = this.value.trim();
      var ok = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(next) && !model().tabs.some(function (x) { return x.id === next && x.id !== was; });
      bad.hidden = ok;
      if (!ok || next === was) return;
      LANGS.forEach(function (l) { models[l].tabs.forEach(function (x) { if (x.id === was) x.id = next; }); });
      changed('tabid');
    } }), bad);
  }

  /* ---- dates of an entry ("May 2026 – Present") ---- */
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function monthISO(txt) {
    var s = String(txt || '').trim(), m;
    if ((m = /^(\d{4})[-./](\d{1,2})(?:[-./]\d{1,2})?$/.exec(s)) || (m = /^(\d{4})년\s*(\d{1,2})월/.exec(s))) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-01';
    if ((m = /^([A-Za-z]{3,9})\.?\s+(\d{4})$/.exec(s))) {
      var i = MONTHS.map(function (x) { return x.toLowerCase(); }).indexOf(m[1].slice(0, 3).toLowerCase());
      if (i >= 0) return m[2] + '-' + ('0' + (i + 1)).slice(-2) + '-01';
    }
    return (m = /^(\d{4})년?$/.exec(s)) ? m[1] + '-01-01' : '';
  }
  function parseWhen(v) {
    var parts = String(v || '').split(/\s+[–—-]\s+|\s*[–—~]\s*|\s+to\s+/i);
    var now = /^\s*(present|current|now|ongoing|현재|재직\s*중|재학\s*중)\s*$/i.test(parts[1] || '');
    return { from: monthISO(parts[0]), to: now ? '' : monthISO(parts[1]), now: now };
  }
  function monthText(iso) {
    var m = /^(\d{4})-(\d{2})/.exec(iso || '');
    return !m ? '' : lang === 'ko' ? m[1] + '년 ' + (+m[2]) + '월' : MONTHS[+m[2] - 1] + ' ' + m[1];
  }
  function whenEditor(id, described, owner, put) {
    var span = parseWhen(owner().when);
    function fromPickers() {
      to.disabled = now.checked;
      var a = monthText(from.value), b = now.checked ? (lang === 'ko' ? '현재' : 'Present') : monthText(to.value);
      text.value = a && b ? a + ' – ' + b : a || b;
      if (now.checked !== !!owner().current) { owner().current = now.checked; if ($('f-current')) $('f-current').checked = now.checked; }
      put(text.value);
    }
    var from = h('input', { type: 'date', value: span.from, onchange: fromPickers });
    var to = h('input', { type: 'date', value: span.to, disabled: span.now, onchange: fromPickers });
    var now = h('input', { type: 'checkbox', checked: span.now, onchange: fromPickers });
    var text = h('input', { type: 'text', id: id, 'aria-describedby': described, value: owner().when || '', oninput: function () {
      var s = parseWhen(this.value);
      from.value = s.from; to.value = s.to; now.checked = s.now; to.disabled = s.now;
      put(this.value);
    } });
    return h('div', { class: 'field' }, h('div', { class: 'when-row' }, h('label', {}, t('from'), from), h('label', {}, t('to'), to)), h('label', { class: 'when-present' }, now, t('present')), text);
  }

  /* ================= lists: open, add, delete, reorder ================= */
  function dateText(v) { var iso = Site.isoDate(v); return iso || v || ''; }
  function subtitle(listPath, o) {
    if (listPath.length === 1) return t('sections', (o.blocks || []).length);
    if (o.blocks === undefined && o.type) {
      var all = getAt(listPath), at = all.indexOf(o), lead = Site.leadOf(all, at);
      return pick(Words.KINDS[o.type]) + (lead === at ? '' : ' · ' + t('withButton', title(all[lead])));
    }
    if (o.distance) return [dateText(o.date), o.km && o.km + ' km', o.time].filter(Boolean).join(' · ');
    return dateText(o.date) || o.when || o.tag || o.code || (o.value && o.label ? o.value : '') || '';
  }
  function listEditor(p) {
    var list = getAt(p) || [], key = p[p.length - 1], block = p.length === 5 ? getAt(p.slice(0, 4)) : null;
    var box = h('div', { class: 'list' }, list.map(function (o, i) {
      return h('div', { class: 'item' }, grip(p, i, title(o)),
        h('button', { type: 'button', class: 'item-open', onclick: function () { go(p.concat(i)); }, onkeydown: function (e) { arrowMove(e, p, i); } },
          h('span', { class: 'n' }, title(o)), subtitle(p, o) && h('span', { class: 's' }, subtitle(p, o))),
        !(key === 'tabs' && list.length < 2) && bin(title(o), function () { removeRow(p, i); }));
    }));
    sortable(box, p);
    var add = key === 'blocks' ? button(t('addSection'), function () { sectionDialog(p[1]); }, 'list-foot', 'plus')
      : button(t(key === 'tabs' ? 'addTab' : 'addItem'), function () { addRow(p); }, 'list-foot', 'plus');
    var note = block && (block.type === 'races' ? t('raceOrder') : block.type === 'blog' ? t('blogOrder') : '');
    return h('div', { 'data-list': key }, note && h('p', { class: 'help' }, note), box, add);
  }
  function grip(p, i, name) {
    return h('button', { type: 'button', class: 'grip', title: t('dragHandle', name), 'aria-label': t('dragHandle', name), onkeydown: function (e) { arrowMove(e, p, i); }, html: icon('grip') });
  }
  function bin(name, fn) { return h('button', { type: 'button', class: 'bin', title: t('remove', name), 'aria-label': t('remove', name), onclick: fn, html: icon('trash') }); }
  function arrowMove(e, p, i) {
    if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    var to = i + (e.key === 'ArrowUp' ? -1 : 1), cls = e.currentTarget.className;
    if (to < 0 || to >= getAt(p).length) return;
    moveRow(p, i, to);
    var row = document.querySelectorAll('[data-list="' + p[p.length - 1] + '"] .item')[to];
    if (row) row.querySelector('.' + cls).focus();
  }
  function moveRow(p, from, to) {
    var list = getAt(p);
    list.splice(to, 0, list.splice(from, 1)[0]);
    fresh = null;
    changed();
    renderPanel();
    setStatus(t('moved', to + 1));
  }
  // Drag by the handle, with a mouse, pen or finger. The neighbours move, not the dragged
  // row: taking that one out of the page would end the drag.
  function sortable(box, p) {
    box.addEventListener('pointerdown', function (e) {
      var handle = e.target.closest('.grip'), row = handle && handle.parentNode;
      if (!handle || e.button) return;
      e.preventDefault();
      handle.focus();
      handle.setPointerCapture(e.pointerId);
      var from = Array.prototype.indexOf.call(box.children, row);
      row.classList.add('dragging');
      function move(ev) {
        var a = row.previousElementSibling, b = row.nextElementSibling, r;
        if (a && (r = a.getBoundingClientRect()) && ev.clientY < r.top + r.height / 2) row.after(a);
        else if (b && (r = b.getBoundingClientRect()) && ev.clientY > r.top + r.height / 2) row.before(b);
        else return;
        move(ev);
      }
      function end(ev) {
        handle.removeEventListener('pointermove', move);
        handle.removeEventListener('pointerup', end);
        handle.removeEventListener('pointercancel', end);
        row.classList.remove('dragging');
        var to = Array.prototype.indexOf.call(box.children, row);
        if (ev.type === 'pointercancel') renderPanel();
        else if (to !== from) moveRow(p, from, to);
      }
      handle.addEventListener('pointermove', move);
      handle.addEventListener('pointerup', end);
      handle.addEventListener('pointercancel', end);
    });
  }
  function removeRow(p, i) {
    var list = getAt(p), name = p[p.length - 1] === 'media' ? t('media') || '' : title(list[i]);
    if (p[p.length - 1] === 'media') name = list[i].alt || list[i].src.split('/').pop();
    list.splice(i, 1);
    fresh = null;
    changed();
    var depth = p.length + 1;
    if (path.length >= depth && String(path.slice(0, p.length)) === String(p)) path = validPath(p);
    renderPanel();
    pushPreview();
    toast(t('removed', name), t('undo'), undo);
  }
  function addRow(p) {
    var key = p[p.length - 1], block = p.length === 5 ? getAt(p.slice(0, 4)) : null, item;
    path = dropFresh(p);
    p = path;
    if (key === 'tabs') {
      var id = 'new', n = 2, taken = model().tabs.map(function (x) { return x.id; });
      while (taken.indexOf(id) >= 0) id = 'new-' + n++;
      item = { id: id, label: lang === 'ko' ? '새 탭' : 'New tab', blocks: [] };
    } else item = clone(BLANK[block ? block.type : { contact: 'contact', lines: 'line', facts: 'fact' }[key]]);
    if ('date' in item) item.date = today();
    var owner = getAt(p.slice(0, -1));
    if (!Array.isArray(owner[key])) owner[key] = [];
    var first = !!block && /^(races|blog|posts)$/.test(block.type);       // newest first
    if (first) owner[key].unshift(item); else owner[key].push(item);
    changed();
    if (key === 'tabs') {
      var twin = models[other()].tabs.filter(function (x) { return x.id === item.id; })[0];
      if (twin && !twin.label) twin.label = lang === 'ko' ? 'New tab' : '새 탭';
      present = snap();
    }
    var at = p.concat(first ? 0 : owner[key].length - 1);
    if (key !== 'tabs') fresh = { path: at, json: JSON.stringify(getAt(at)), depth: past.length };
    open(at);
  }
  function open(p) {
    path = p; reveal = true; lastKey = '';
    setStatus('');
    showPanel(true);
    renderPanel(); pushPreview();
    $('panel-body').scrollTop = 0;
    var f = $('form').querySelector('input[type=text], textarea');
    if (f) f.focus();
  }
  function addBlock(tab, type) {
    var item = { type: type, title: Words.KINDS[type][lang === 'ko' ? 1 : 0] };
    if (type === 'text') item.paragraphs = []; else item[Core.ROWS[type]] = [];
    if (type === 'table') item.layout = 'table';
    item._id = Core.newId();
    var blocks = model().tabs[tab].blocks, at = blocks.length;
    // Coursework closes the page, so a feed goes above it.
    if (type === 'posts') blocks.some(function (b, i) { if (b.type === 'courses') { at = i; return true; } return false; });
    blocks.splice(at, 0, item);
    changed();
    models[other()].tabs.forEach(function (x) {
      x.blocks.forEach(function (b) { if (b._id === item._id) b.title = Words.KINDS[type][lang === 'ko' ? 0 : 1]; });
    });
    present = snap();
    afterChange();
    return ['tabs', tab, 'blocks', at];
  }
  // "New" in the top bar: the first section of that kind, made if there is none.
  var HOME = { blog: 'blogs', races: 'hobbies', posts: 'about' };
  function addTo(type) {
    dropFresh([]);
    var found = null, home = 0;
    model().tabs.forEach(function (x, i) {
      if (x.id === HOME[type]) home = i;
      (x.blocks || []).forEach(function (b, j) { if (!found && b.type === type) found = ['tabs', i, 'blocks', j]; });
    });
    addRow((found || addBlock(home, type)).concat(Core.ROWS[type]));
  }
  function sectionDialog(tab) {
    path = validPath(dropFresh(path));
    var where = h('select', {}, model().tabs.map(function (x, i) { return h('option', { value: i, selected: i === tab }, title(x)); }));
    var kind = h('select', {}, Object.keys(Words.KINDS).map(function (k) { return h('option', { value: k }, pick(Words.KINDS[k])); }));
    openDialog(t('newSection'), [plainField('s-tab', t('sectionTab'), '', where), plainField('s-kind', t('sectionKind'), '', kind)],
      [closeButton('cancel'), submitButton(t('add'), function () { closeDialog(); open(addBlock(+where.value, kind.value)); })]);
  }

  /* ================= files ================= */
  function choose(opts, fn) {
    var pickr = $('picker');
    pickr.accept = opts.accept;
    pickr.multiple = !!opts.multiple;
    if (opts.capture) pickr.setAttribute('capture', 'environment'); else pickr.removeAttribute('capture');
    pickr.value = '';
    pickr.onchange = function () { if (pickr.files.length) fn(Array.prototype.slice.call(pickr.files)); };
    pickr.click();
  }
  function accepts(file, test) {
    if (!test.test(file.type)) { setStatus(t('wrongType', file.name), 'error'); return false; }
    if (file.size > MAX_BYTES) { setStatus(t('tooBig', file.name), 'error'); return false; }
    return true;
  }
  function isVideo(m) { return m.type === 'video' || /\.(mp4|webm|mov|m4v|ogg)$/i.test(m.src || ''); }
  function thumb(src, video, contain) {
    var box = h('div', { class: 'thumb' + (contain ? ' contain' : '') });
    if (!src) { box.appendChild(ic('image')); return box; }
    box.appendChild(h(video ? 'video' : 'img', { src: shown(src), alt: '', muted: video, preload: video ? 'metadata' : null, onerror: function () { box.replaceChildren(ic('image')); } }));
    return box;
  }
  function waitingNote(src) { return files[src] && !files[src].done && h('span', { class: 'help' }, t('waiting')); }
  var DIRS = { icon: 'images/logos/', image: 'images/covers/', resumeUrl: 'files/', photo: 'images/' };
  function assetEditor(kind, name, value, redraw, id) {
    var pdf = kind === 'pdf', src = value();
    function use(file) {
      if (!accepts(file, pdf ? /^application\/pdf$/ : /^image\//)) return;
      if (kind === 'photo') { crop(URL.createObjectURL(file)); return; }
      redraw(keepFile(file, DIRS[name] || mediaDir(), file.name));
    }
    function crop(url) {
      loadImage(url).then(cropSquare).then(function (blob) { if (blob) redraw(keepFile(blob, DIRS.photo, 'profile.jpg')); })
        .catch(function () { setStatus(t('heic'), 'error'); });
    }
    return h('div', { class: 'asset' }, !pdf && thumb(src, false, name === 'icon'), h('div', { class: 'asset-side' },
      h('div', { class: 'buttons' },
        button(t(src ? 'replace' : 'upload'), function () { choose({ accept: pdf ? 'application/pdf' : 'image/*' }, function (f) { use(f[0]); }); }),
        kind === 'photo' && src && button(t('recrop'), function () { crop(shown(src)); }),
        src && button(t('removeFile'), function () { redraw(''); }, 'danger')),
      // The address can also be typed, for a file that is already online.
      h('input', { type: 'text', id: id, 'aria-labelledby': id + '-l', value: src, autocomplete: 'off', onchange: function () { redraw(this.value.trim()); } }), waitingNote(src)));
  }
  function addMedia(p, list) {
    var ok = list.filter(function (f) { return accepts(f, /^(image|video)\//); });
    if (!ok.length) return;
    ok.forEach(function (f) { getAt(p).push({ type: /^video/.test(f.type) ? 'video' : 'image', src: keepFile(f, mediaDir(), f.name), alt: '' }); });
    changed();
    renderPanel();
  }
  function mediaEditor(p) {
    var owner = getAt(p.slice(0, -1));
    if (!Array.isArray(owner.media)) owner.media = [];
    var box = h('div', { class: 'list' }, owner.media.map(function (m, i) {
      var name = m.alt || m.src.split('/').pop();
      return h('div', { class: 'item media-item' }, grip(p, i, name), thumb(m.src, isVideo(m)),
        h('input', { type: 'text', value: m.alt || '', placeholder: t('caption'), 'aria-label': t('caption') + ' ' + (i + 1), oninput: function () { getAt(p)[i].alt = this.value; changed('alt' + i); } }),
        bin(name, function () { removeRow(p, i); }));
    }));
    sortable(box, p);
    var drop = h('div', { class: 'drop' }, h('div', { class: 'buttons' },
      button(t('addMedia'), function () { choose({ accept: 'image/*,video/*', multiple: true }, function (f) { addMedia(p, f); }); }, '', 'image'),
      window.matchMedia('(pointer: coarse)').matches && button(t('takePhoto'), function () { choose({ accept: 'image/*', capture: true }, function (f) { addMedia(p, f); }); }, '', 'camera')), t('dropHint'));
    return h('div', { class: 'list', 'data-list': 'media', 'data-media': JSON.stringify(p) }, box, drop);
  }
  // Files dropped or pasted anywhere in a form with photos join them; in a blog post they go into the text.
  function takeFiles(list) {
    var media = $('form').querySelector('[data-media]'), md = $('form').querySelector('textarea.md');
    if (media) addMedia(JSON.parse(media.dataset.media), list);
    else if (md) insertImages(md, list);
    return !!(media || md);
  }
  function hasFiles(dt) { return dt && Array.prototype.indexOf.call(dt.types, 'Files') >= 0; }
  ['dragover', 'dragleave', 'drop'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      if (!hasFiles(e.dataTransfer)) return;
      e.preventDefault();                                   // never let the browser open the file instead
      var box = $('form').querySelector('.drop');
      if (box) box.classList.toggle('over', type === 'dragover');
      if (type === 'drop' && token && !dlg.open) takeFiles(Array.prototype.slice.call(e.dataTransfer.files));
    });
  });
  $('form').addEventListener('paste', function (e) {
    if (e.clipboardData && e.clipboardData.files.length && takeFiles(Array.prototype.slice.call(e.clipboardData.files))) e.preventDefault();
  });

  /* ---- square crop: drag to move, slider or wheel to zoom ---- */
  function loadImage(src) {
    return new Promise(function (ok, no) {
      var img = new Image();
      img.onload = function () { if (img.naturalWidth) ok(img); else no(new Error('empty image')); };
      img.onerror = function () { no(new Error('unreadable image')); };
      img.src = src;
    });
  }
  // Resolves to a JPEG blob, or null when cancelled.
  function cropSquare(img) {
    return new Promise(function (resolve) {
      var SIDE = 320, OUT = 800, canvas = $('crop-canvas'), zoom = $('crop-zoom'), ctx = canvas.getContext('2d');
      var min = Math.max(SIDE / img.naturalWidth, SIDE / img.naturalHeight), scale = min, last = null;
      var x = (SIDE - img.naturalWidth * scale) / 2, y = (SIDE - img.naturalHeight * scale) / 2;
      function draw() {
        x = Math.min(0, Math.max(SIDE - img.naturalWidth * scale, x));
        y = Math.min(0, Math.max(SIDE - img.naturalHeight * scale, y));
        ctx.clearRect(0, 0, SIDE, SIDE);
        ctx.drawImage(img, x, y, img.naturalWidth * scale, img.naturalHeight * scale);
      }
      function setZoom() {
        var next = min * parseFloat(zoom.value), c = SIDE / 2;
        x = c - (c - x) * next / scale; y = c - (c - y) * next / scale; scale = next;
        draw();
      }
      function finish(blob) {
        canvas.onpointerdown = canvas.onpointermove = canvas.onpointerup = canvas.onpointercancel = canvas.onwheel = zoom.oninput = null;
        document.removeEventListener('keydown', esc);
        $('crop-overlay').hidden = true;
        resolve(blob);
      }
      function esc(e) { if (e.key === 'Escape') finish(null); }
      zoom.value = '1';
      zoom.oninput = setZoom;
      canvas.onpointerdown = function (e) { last = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); };
      canvas.onpointermove = function (e) {
        if (!last) return;
        x += e.clientX - last[0]; y += e.clientY - last[1]; last = [e.clientX, e.clientY];
        draw();
      };
      canvas.onpointerup = canvas.onpointercancel = function () { last = null; };
      canvas.onwheel = function (e) { e.preventDefault(); zoom.value = String(parseFloat(zoom.value) * (e.deltaY < 0 ? 1.1 : 1 / 1.1)); setZoom(); };
      document.addEventListener('keydown', esc);
      $('crop-cancel').onclick = function () { finish(null); };
      $('crop-save').onclick = function () {
        var out = document.createElement('canvas'), c = out.getContext('2d'), r = OUT / SIDE;
        out.width = out.height = OUT;
        c.fillStyle = '#FFFFFF';
        c.fillRect(0, 0, OUT, OUT);
        c.drawImage(img, x * r, y * r, img.naturalWidth * scale * r, img.naturalHeight * scale * r);
        out.toBlob(finish, 'image/jpeg', 0.88);
      };
      $('crop-overlay').hidden = false;
      draw();
      $('crop-save').focus();
    });
  }

  /* ---- Markdown ---- */
  var MD = [['h2', 'H', { line: '## ' }], ['bold', 'B', { wrap: '**' }], ['italic', 'I', { wrap: '*' }], ['list', '•', { line: '- ' }], ['num', '1.', { line: '1. ' }],
    ['quote', '“', { line: '> ' }], ['code', '</>', { open: '```\n', close: '\n```' }], ['rule', '—', { open: '\n---\n', close: '' }]];
  function insertAt(ta, text) { ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end'); ta.focus(); ta.dispatchEvent(new Event('input', { bubbles: true })); }
  function insertImages(ta, list) {
    list.forEach(function (f) { if (accepts(f, /^image\//)) insertAt(ta, '\n![](' + keepFile(f, mediaDir(), f.name) + ')\n'); });
  }
  function markdownEditor(ta) {
    var count = h('span', { class: 'help' });
    function tally() {
      var n = ta.value.trim().split(/\s+/).filter(Boolean).length;
      count.textContent = t('words', n, Math.max(1, Math.round(n / 200)));
    }
    ta.addEventListener('input', tally);
    tally();
    return h('div', {}, h('div', { class: 'md-bar', role: 'toolbar', 'aria-label': t('tabEdit') }, MD.map(function (m) {
      return h('button', { type: 'button', class: 'md-btn', title: t('md_' + m[0]), 'aria-label': t('md_' + m[0]), onclick: function () {
        var s = m[2], sel = ta.value.slice(ta.selectionStart, ta.selectionEnd) || (s.open ? '' : t('sampleText'));
        var lead = s.wrap || ta.selectionStart === 0 || ta.value.charAt(ta.selectionStart - 1) === '\n' ? '' : '\n';
        insertAt(ta, s.wrap ? s.wrap + sel + s.wrap : lead + (s.line ? sel.split('\n').map(function (l) { return s.line + l; }).join('\n') : s.open + sel + s.close));
      } }, m[1]);
    }), h('button', { type: 'button', class: 'md-btn', onclick: function () { choose({ accept: 'image/*', multiple: true }, function (f) { insertImages(ta, f); }); } }, ic('image'), t('insertImage'))), ta, count);
  }

  /* ================= publish ================= */
  // The English site never goes out carrying Korean. nameKo holds it on purpose.
  function koreanIn(content) {
    var found = '';
    (function walk(v, key) {
      if (found || v == null || key === 'nameKo') return;
      if (typeof v === 'string') { if (/[가-힣ㄱ-ㆎ]/.test(v)) found = v.slice(0, 60); return; }
      if (typeof v === 'object') Object.keys(v).forEach(function (k) { walk(v[k], Array.isArray(v) ? key : k); });
    })(content, '');
    return found;
  }
  // Names of rows written in the other language only.
  function blanks(l) {
    var out = [];
    function row(a, b) { if (a && b && a._id === b._id && !Core.nameOf(a) && Core.nameOf(b)) out.push(title(b)); }
    models[l].tabs.forEach(function (x, i) {
      var y = models[other(l)].tabs[i];
      if (!y || y.id !== x.id) return;
      x.blocks.forEach(function (b, j) {
        var c = y.blocks[j], f = Core.ROWS[b.type];
        row(b, c);
        if (f && c && c[f]) (b[f] || []).forEach(function (r, k) { row(r, c[f][k]); });
      });
    });
    return out;
  }
  function explain(err) {
    if (err.told) return err.message;
    var m = String(err.message || err), code = (/\((\d{3})\)/.exec(m) || [])[1];
    var key = code === '401' ? 'errAuth' : code === '403' || code === '404' ? 'errDenied' : code === '409' || code === '422' ? 'errConflict' : !code && err instanceof TypeError ? 'errNetwork' : '';
    return key ? t(key) + ' (' + m + ')' : m;
  }
  function publishDialog() {
    path = validPath(dropFresh(path));
    renderPanel();
    var list = changes();
    if (!list.length) { openDialog(t('publish'), h('p', {}, t('nothing')), [closeButton()]); return; }
    var ko = koreanIn(models.en), up = pendingFiles().length;
    openDialog(t('publishTitle'), [
      h('ul', { class: 'changes' }, list.map(function (c) {
        return h('li', {}, h('span', { class: 'op ' + c.op }, t('op_' + c.op)), h('span', { class: 'p' }, changePath(c)), h('span', { class: 'l' }, c.langs.map(function (l) { return LANG_NAME[l]; }).join(' · ')));
      })),
      up ? h('p', {}, t('filesToUpload', up)) : '',
      LANGS.map(function (l) { var b = blanks(l); return b.length ? h('p', { class: 'warn' }, t('blankWarn', LANG_NAME[l], b.slice(0, 3).join(', ') + (b.length > 3 ? ' +' + (b.length - 3) : ''))) : ''; }),
      ko ? h('p', { class: 'error', role: 'alert' }, t('errKorean', ko)) : ''
    ], [closeButton('cancel'), ko ? '' : submitButton(t('publish'), function () { publish(false); })]);
  }
  // The live files, read from the repository itself: Pages can lag ten minutes behind it.
  function readLive(ref) {
    var gh = github();
    return Promise.all(LANGS.map(function (l) { return gh.getText(contentPath(l), ref).then(Core.parseContent); }));
  }
  function movedOn(live) {
    return LANGS.filter(function (l, i) { return live[i] && fingerprint(normalize(clone(live[i]))) !== origin[l]; });
  }
  function toB64(blob) {
    return new Promise(function (ok, no) {
      var r = new FileReader();
      r.onload = function () { ok(String(r.result).split(',')[1] || ''); };
      r.onerror = function () { no(r.error); };
      r.readAsDataURL(blob);
    });
  }
  function publish(force) {
    var gh = github(), line = h('p', { role: 'status' }, t('checking')), names = changes().map(function (c) { return c.op; });
    busy = true;
    openDialog(t('publish'), line);
    var adds = names.filter(function (o) { return o === 'add'; }).length;
    var message = 'Update site content (' + names.length + (names.length === 1 ? ' change' : ' changes') + (adds ? ', ' + adds + ' new' : '') + ')';
    (force ? Promise.resolve([]) : readLive()).then(function (live) {
      if (movedOn(live).length) {
        busy = false;
        openDialog(t('publishTitle'), h('p', { class: 'warn' }, t('liveChanged')), [closeButton('cancel'),
          button(t('loadLive'), function () { takeLive(live); closeDialog(); setStatus(t('refreshedAdopted'), 'ok'); }, 'danger'),
          submitButton(t('publishAnyway'), function () { publish(true); })]);
        return null;
      }
      var up = pendingFiles(), chain = Promise.resolve();
      up.forEach(function (p, i) {
        chain = chain.then(function () { line.textContent = t('uploading', i + 1, up.length); return toB64(files[p].blob); })
          .then(function (b64) { return gh.putBase64(p, b64, 'Add ' + p); })
          .then(function () { files[p].done = true; if (db) table('files', 'readwrite').delete(p); });
      });
      var texts = {};
      LANGS.forEach(function (l) {
        if (!repaired && fingerprint(models[l]) === fingerprint(base[l])) return;
        chain = chain.then(function () {
          line.textContent = t('writing', LANG_NAME[l]);
          texts[l] = Core.serializeContent(models[l], l);
          return gh.putFile(contentPath(l), texts[l], message + (l === 'ko' ? ' (Korean)' : ''));
        }).then(function () {
          // Remembered per file, so a retry after a half-finished publish continues from here.
          base[l] = clone(models[l]); origin[l] = fingerprint(models[l]); publishedAt = Date.now();
        });
      });
      return chain.then(function () { repaired = false; return saveNow(); }).then(function () {
        busy = false;
        paintState();
        var state = h('p', { role: 'status' }, t('rebuilding'));
        openDialog(t('published'), state, [closeButton(), h('a', { class: 'btn main', href: 'index.html#' + (routeFor(path) || ''), target: '_blank', rel: 'noopener' }, t('openSite'))]);
        waitForLive(texts).then(function (ok) { if (ok) { state.textContent = t('liveNow'); if (!dlg.open) setStatus(t('liveNow'), 'ok'); } });
      });
    }).catch(function (err) {
      busy = false;
      saveNow();
      paintState();
      openDialog(t('publishFailed'), [h('p', { class: 'error', role: 'alert' }, explain(err)), h('p', {}, t('failKeeps'))],
        [closeButton(), submitButton(t('retry'), function () { publish(force); })]);
    });
  }
  // Watches the published files until Pages serves them. Nothing to wait for on localhost.
  function waitForLive(texts) {
    if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return Promise.resolve(false);
    var until = Date.now() + 180000;
    function look() {
      return Promise.all(Object.keys(texts).map(function (l) {
        return fetch(contentPath(l) + '?cb=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (s) { return s.trim() === texts[l].trim(); });
      })).catch(function () { return [false]; }).then(function (r) {
        if (r.every(Boolean)) return true;
        return Date.now() > until ? false : new Promise(function (go) { setTimeout(go, 4000); }).then(look);
      });
    }
    return look();
  }
  function takeLive(live) {
    adopt(live[0] || models.en, live[1] || models.ko);
    fresh = null;
    path = validPath(path);
    resetHistory();
    afterChange();
    renderPanel();
  }
  $('btn-publish').addEventListener('click', publishDialog);

  /* ================= settings ================= */
  function refresh() {
    frameReady = false;
    frame.src = 'index.html?preview=1&cb=' + Date.now();
    setStatus(t('checking'));
    readLive().then(function (live) {
      if (movedOn(live).length && !changes().length) { takeLive(live); setStatus(t('refreshedAdopted'), 'ok'); }
      else if (movedOn(live).length) setStatus(t('liveChanged'), 'error');
      else setStatus(t(changes().length ? 'refreshedDraft' : 'refreshedSame'), 'ok');
    }).catch(function () { setStatus(t('refreshedUnknown'), 'error'); });
  }
  function download() {
    var name = contentPath(lang), a = h('a', { href: URL.createObjectURL(new Blob([Core.serializeContent(model(), lang)], { type: 'text/javascript' })), download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    setStatus(t('downloaded', name), 'ok');
  }
  function when(iso) { return new Date(iso).toLocaleString(ui === 'ko' ? 'ko-KR' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }); }
  function historyDialog() {
    var gh = github(), turn = openDialog(t('history'), h('p', { role: 'status' }, t('loading')), [closeButton()]);
    function failed(err) { if (turn === dlgTurn) turn = openDialog(t('history'), h('p', { class: 'error', role: 'alert' }, explain(err)), [closeButton()]); }
    Promise.all(LANGS.map(function (l) { return gh.commits(contentPath(l), 30); })).then(function (lists) {
      if (turn !== dlgTurn) return;
      turn = openDialog(t('history'), [h('p', { class: 'help' }, t('historyHelp')), h('ul', { class: 'changes versions' }, Core.groupVersions(lists, 10).map(function (v, i) {
        return h('li', {}, h('span', {}, when(v.date) + (i ? '' : ' · ' + t('current')), h('small', {}, v.message)), button(t('restore'), function (e) {
          e.currentTarget.disabled = true;
          readLive(v.sha).then(function (old) {
            if (turn !== dlgTurn) return;
            if (!old[0]) throw new Error('GitHub read failed (404)');
            // Same steps as loading a file, but as a draft: what is live stays the comparison.
            var b = base, o = origin;
            adopt(old[0], old[1] || models.ko);
            base = b; origin = o; fresh = null;
            path = [];
            record('');
            afterChange(); renderPanel(); closeDialog();
            setStatus(t('restored', when(v.date)), 'ok');
          }).catch(failed);
        }));
      }))], [closeButton()]);
    }).catch(failed);
  }
  function passwordDialog() {
    var a = h('input', { type: 'password', autocomplete: 'new-password' }), b = h('input', { type: 'password', autocomplete: 'new-password' });
    var bad = h('p', { class: 'error', role: 'alert', hidden: true });
    function say(err) { bad.textContent = explain(err); bad.hidden = false; }
    var save = submitButton(t('save'), function () {
      var wrong = checkPasswords(a.value, b.value);
      if (wrong) { say(wrong); return; }
      save.disabled = true;
      saveVault(token, a.value, 'Change admin password').then(function () { closeDialog(); setStatus(t('passwordSaved'), 'ok'); }, function (e) { save.disabled = false; say(e); });
    });
    openDialog(t('changePassword'), [plainField('np', t('newPassword'), t('passwordHelp'), a), plainField('np2', t('repeatPassword'), '', b), bad], [closeButton('cancel'), save]);
  }
  function resetDialog() {
    openDialog(t('resetAccess'), h('p', {}, t('resetHelp')), [closeButton('cancel'), submitButton(t('resetAccess'), function () { lock(true); })]);
  }

  /* ---- theme: site.theme = { accent, accent2? }, the same in both languages ---- */
  var DEFAULT_THEME = { accent: '#001E44' };
  var PRESETS = [['Navy', '#001E44'], ['Mint Lime', '#57EBDE', '#AEFB2A'], ['Mint', '#50EACE'], ['Teal', '#0B7F69'], ['Ink', '#0B0C0E'], ['Coral', '#FF6B57'], ['Sky Violet', '#5AC8FA', '#AF52DE'], ['Amber Rose', '#FFB347', '#FF5E7E'], ['Slate', '#55606F']];
  var probe = h('span', { hidden: true });
  document.body.appendChild(probe);
  // Any colour the browser understands -> '#RRGGBB'; null when it is not one.
  function toHex(v) {
    v = String(v || '').trim();
    if (/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) v = '#' + v;
    probe.style.color = '';
    probe.style.color = v;
    var m = probe.style.color && /(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(getComputedStyle(probe).color);
    return m ? '#' + [m[1], m[2], m[3]].map(function (n) { return ('0' + (+n).toString(16)).slice(-2); }).join('').toUpperCase() : null;
  }
  function paint(a, b) { return b ? 'linear-gradient(90deg, ' + a + ', ' + b + ')' : a; }
  function themeDialog() {
    function write(theme) {
      LANGS.forEach(function (l) { if (theme) models[l].site.theme = clone(theme); else delete models[l].site.theme; });
      changed('theme');
    }
    function row(id, label, value) {
      var text = h('input', { type: 'text', id: id, value: value, spellcheck: 'false', autocomplete: 'off', oninput: apply });
      var picker = h('input', { type: 'color', value: (toHex(value) || '#001E44').toLowerCase(), 'aria-label': label, oninput: function () { text.value = picker.value.toUpperCase(); apply(); } });
      return { text: text, picker: picker, node: h('div', { class: 'theme-row' }, h('label', { for: id }, label), picker, text) };
    }
    var now = models.en.site.theme && models.en.site.theme.accent ? models.en.site.theme : DEFAULT_THEME;
    var a = row('theme-a', t('accent'), now.accent), b = row('theme-b', t('second'), now.accent2 || '#5AC8FA');
    var blend = h('input', { type: 'checkbox', checked: !!now.accent2, onchange: apply });
    var swatch = h('div', { class: 'theme-swatch', 'aria-hidden': 'true' }), bad = h('p', { class: 'error', role: 'alert', hidden: true });
    function look(x, y) { b.node.hidden = !blend.checked; swatch.style.background = paint(x, y); }
    function apply() {
      var x = toHex(a.text.value), y = blend.checked ? toHex(b.text.value) : '';
      b.node.hidden = !blend.checked;
      bad.hidden = !!x && y !== null;
      if (!bad.hidden) { bad.textContent = t('badColour', x ? b.text.value : a.text.value); return; }
      a.picker.value = x.toLowerCase();
      if (y) b.picker.value = y.toLowerCase();
      look(x, y);
      write(y ? { accent: x, accent2: y } : { accent: x });
    }
    function fill(x, y) { a.text.value = x; blend.checked = !!y; if (y) b.text.value = y; }
    look(now.accent, now.accent2);
    openDialog(t('theme'), [h('p', { class: 'help' }, t('themeHelp')), a.node, h('label', { class: 'check' }, blend, t('blend')), b.node, swatch, bad,
      h('div', { class: 'presets', role: 'group', 'aria-label': t('presets') }, PRESETS.map(function (p) {
        return h('button', { type: 'button', class: 'btn', onclick: function () { fill(p[1], p[2]); apply(); } }, h('i', { style: 'background:' + paint(p[1], p[2]) }), p[0]);
      }))], [button(t('themeReset'), function () { fill(DEFAULT_THEME.accent, DEFAULT_THEME.accent2); bad.hidden = true; look(DEFAULT_THEME.accent, DEFAULT_THEME.accent2); write(null); }), submitButton(t('done'), closeDialog)]);
  }

  /* ================= phone: quick add ================= */
  function showQuick() {
    function q(name, label, fn) { return button(label, function () { $('quick').hidden = true; fn(); }, 'q', name); }
    $('quick').replaceChildren(h('h1', {}, t('quickTitle')),
      q('flag', t('quickRace'), function () { addTo('races'); }),
      q('image', t('quickPhoto'), function () {
        addTo('posts');
        var p = path.concat('media');
        // Without "capture" phones offer the camera and the album here.
        choose({ accept: 'image/*', multiple: true }, function (f) { addMedia(p, f); });
      }),
      q('text', t('quickPost'), function () { addTo('posts'); }),
      button(t('openFull'), function () { $('quick').hidden = true; }, 'open-full'));
    $('quick').hidden = false;
  }

  /* ================= keys ================= */
  $('btn-undo').addEventListener('click', undo);
  $('btn-redo').addEventListener('click', redo);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var menu = Object.keys(MENUS).filter(function (b) { return !$(MENUS[b]).hidden; })[0];
      if (menu) { closeMenus(); $(menu).focus(); }
      else if (token && !dlg.open && $('crop-overlay').hidden) closePanel();
      return;
    }
    if (!token || dlg.open || !(e.ctrlKey || e.metaKey) || e.altKey || !/^[zy]$/i.test(e.key)) return;
    e.preventDefault();
    if (e.shiftKey || /y/i.test(e.key)) redo(); else undo();
  });
  // Clicking anywhere in a date field opens the calendar, not just its small icon.
  document.addEventListener('click', function (e) {
    if (e.target.type === 'date' && !e.target.disabled && e.target.showPicker) try { e.target.showPicker(); } catch (err) { /* already open */ }
  });

  /* ================= start ================= */
  adopt(window.SITE_CONTENT, window.SITE_CONTENT_KO);
  LANGS.forEach(function (l) { $('lang-' + l).setAttribute('aria-pressed', String(l === lang)); });
  setupMode = !currentVault() || store('sessionStorage', 'admin-reset') === '1';
  store('sessionStorage', 'admin-reset', null);
  applyWords();
  if (!window.isSecureContext || !window.crypto.subtle) gateError(t('insecure'));
  token = store('sessionStorage', 'admin-token');
  if (token && currentVault() && !setupMode) enterEditor(); else token = null;
})();
