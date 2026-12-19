/* node --test "tests/*.test.js"   (no dependencies) */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
require('../site-core.js'); require('../admin-core.js');
const S = globalThis.SiteCore, A = globalThis.AdminCore;
const clone = (o) => JSON.parse(JSON.stringify(o));
const live = (f) => A.parseContent(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'));
const row = (_id, x) => Object.assign({ _id }, x);
// Content as it was before the redesign.
const old = (ko) => ({
  site: { title: 'T' }, profile: { name: 'N', roles: ['R'] },
  tabs: [
    { id: 'about', label: ko ? '소개' : 'About me', blocks: [
      { type: 'text', title: 'a', paragraphs: ['p'], _id: 'b1' },
      { type: 'table', title: 'Projects', rows: [row('r1', { name: 'X', text: 't', tag: 'Python' })], _id: 'b2' },
      { type: 'table', title: 'Certs', rows: [row('r2', { name: 'Y', text: 't', tag: '' })], _id: 'b3' }] },
    { id: 'hobbies', label: ko ? '취미' : 'Hobbies', blocks: [{ type: 'races', races: [], _id: 'b4' }] },
    { id: 'blogs', label: ko ? '블로그' : 'Blogs', blocks: [{ type: 'blog', posts: [{ title: 'P', slug: 'p', _id: 'x' }], _id: 'b5' }] },
    { id: 'study', label: ko ? '학업' : 'Academics', blocks: [{ type: 'courses', courses: [row('c1', { code: ko ? '한' : 'C' })], _id: 'b6' }] }
  ]
});

test('hero fields are added once and never overwrite', () => {
  const c = S.addHeroFields({ profile: { name: 'N' } });
  assert.equal(c.profile.headline, ''); assert.equal(c.profile.resumeUrl, '');
  c.profile.headline = 'H'; S.addHeroFields(c); assert.equal(c.profile.headline, 'H');
});

test('four tabs merge into three, ids and blocks intact', () => {
  for (const ko of [false, true]) {
    const c = S.migrate(old(ko));
    assert.deepEqual(c.tabs.map((t) => t.id), ['about', 'blogs', 'hobbies']);
    assert.deepEqual(c.tabs.map((t) => t.label), ko ? ['소개', '글', '러닝'] : ['About', 'Writing', 'Running']);
    assert.deepEqual(c.tabs[0].blocks.map((b) => b._id), ['b1', 'b2', 'b3', 'b6']);
    assert.equal(c.tabs[0].blocks[3].courses[0].code, ko ? '한' : 'C');
  }
});

test('custom labels survive, and a new tab called study is left alone after migrating', () => {
  const o = old(); o.tabs[1].label = 'Sport';
  const c = S.migrate(o);
  assert.equal(c.tabs[2].label, 'Sport');
  c.tabs.push({ id: 'study', label: 'New', blocks: [] });
  assert.equal(S.migrate(c).tabs.length, 4);
});

test('tagged tables become cards; explicit layout wins', () => {
  const c = S.migrate(old());
  assert.equal(c.tabs[0].blocks[1].layout, 'cards'); assert.equal(c.tabs[0].blocks[2].layout, 'table');
  assert.equal(c.tabs[0].blocks[1].rows[0].href, '');
  c.tabs[0].blocks[1].layout = 'table'; S.migrate(c);
  assert.equal(c.tabs[0].blocks[1].layout, 'table');
});

test('old addresses resolve to the courses section', () => {
  const c = S.migrate(old());
  assert.deepEqual(S.resolveAlias(c, 'academics'), { tab: 'about', block: 3 });
  assert.deepEqual(S.resolveAlias(c, 'study'), { tab: 'about', block: 3 });
  assert.equal(S.resolveAlias(c, 'blogs'), null);
});

for (const f of ['content.js', 'content.ko.js']) test('real ' + f + ' migrates without losing anything', () => {
  const before = live(f), after = S.migrate(clone(before));
  assert.equal(JSON.stringify(S.migrate(clone(after))), JSON.stringify(after), 'idempotent');
  const blocks = (c) => c.tabs.flatMap((t) => t.blocks).map((b) => b._id).sort();
  assert.deepEqual(blocks(after), blocks(before));
  const strings = (o, out = []) => { if (typeof o === 'string') { if (o) out.push(o); } else if (o && typeof o === 'object') Object.values(o).forEach((v) => strings(v, out)); return out; };
  const kept = new Set(strings(after));
  const lost = strings(before).filter((s) => !kept.has(s));
  const renamed = ['About me', 'Hobbies', 'Blogs', 'Academics', 'study', '취미', '블로그', '학업'];
  assert.deepEqual(lost.filter((s) => !renamed.includes(s)), []);
});

test('race arithmetic', () => {
  const R = [
    { distance: 'full', time: '3:47:18', date: '2025-10-26' }, { distance: 'half', time: '1:36:30' },
    { distance: 'half', time: '1:36:00' }, { distance: 'other', km: '20', time: '1:52:43' },
    { distance: 'full', date: '2999-01-01' }, { distance: 'half', time: '' }];
  const s = S.raceStats(R, '2026-12-19');
  assert.equal(s.full.time, '3:47:18'); assert.equal(s.half.time, '1:36:00');
  assert.equal(s.km, Math.round((42.195 + 21.0975 * 3 + 20) * 10) / 10);
  assert.equal(S.paceFor('3:42:15', '42.195'), '5:16');
  assert.deepEqual(S.raceStats([], 'x'), { km: 0, full: null, half: null });
});
