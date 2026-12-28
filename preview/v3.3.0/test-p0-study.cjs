const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Load the module with an in-memory localStorage, like the other tests.
const disk = new Map();
global.localStorage = {
  getItem: k => (disk.has(k) ? disk.get(k) : null),
  setItem: (k, v) => disk.set(k, String(v)),
  removeItem: k => disk.delete(k)
};
const P0 = require(path.join(__dirname, 'web/assets/p0-study.js'));

// Paragraph IDs are stable and language-neutral.
assert.equal(P0.paraId('1-ne', 1, 1), '1-ne.1.1');
assert.equal(P0.paraId('1-ne', 0, 1), '');
assert.deepEqual(P0.parseParaId('dc.76.22'), { book: 'dc', chapter: 76, verse: 22 });
assert.equal(P0.parseParaId('nope'), null);
assert.equal(P0.recordKey('1-ne', 1, 1), '1-ne__1__1');
assert.equal(P0.keyToParaId('1-ne__1__1'), '1-ne.1.1');

// Tags are trimmed, de-duplicated and capped.
assert.deepEqual(P0.normalizeTags(' 신앙, 소망 #신앙,  사랑 '), ['신앙', '소망', '사랑']);
assert.deepEqual(P0.normalizeTags(['a', 'A', 'b']), ['a', 'b']);

// Meta (tags/notebook) round-trips through device storage only.
assert.equal(P0.setMeta('1-ne__1__1', '신앙, 시작', '몰몬경'), true);
assert.deepEqual(P0.getMeta('1-ne__1__1'), { tags: ['신앙', '시작'], notebook: '몰몬경' });
P0.setMeta('1-ne__1__1', '', '');
assert.deepEqual(P0.getMeta('1-ne__1__1'), { tags: [], notebook: '' });

// Records from bookmarks/highlights/notes join on the paragraph ID.
const state = {
  bm: [{ k: '1-ne__1__1', bid: '1-ne', bname: '니파이전서', ch: 1, vn: 1 }],
  hl: { '1-ne__1__1': 'y', 'alma__32__21': 'g' },
  nt: { '1-ne__1__1': { text: '시작이 중요하다', bid: '1-ne', bname: '니파이전서', ch: 1, vn: 1 } }
};
P0.setMeta('1-ne__1__1', ['신앙'], '몰몬경');
const records = P0.collectRecords(state);
assert.equal(records.length, 2);
const first = records.find(r => r.paraId === '1-ne.1.1');
assert.equal(first.bookmark, true);
assert.equal(first.highlight, 'y');
assert.equal(first.note, '시작이 중요하다');
assert.deepEqual(first.tags, ['신앙']);
assert.equal(first.notebook, '몰몬경');
assert.deepEqual(P0.notebooks(records), ['몰몬경']);
assert.equal(P0.filterRecords(records, '신앙').length, 1);
assert.equal(P0.filterRecords(records, '', '몰몬경').length, 1);
assert.equal(P0.filterRecords(records, '없는말').length, 0);

// Export contains the records and nothing invented.
const json = JSON.parse(P0.exportJSON(state));
assert.equal(json.format, 'lds-multi-scriptures-study-records');
assert.equal(json.records.length, 2);
const text = P0.exportText(state);
assert.ok(text.includes('[1-ne.1.1]') && text.includes('시작이 중요하다') && text.includes('#'.length ? '신앙' : ''));


// Import merges an exported file without replacing existing records.
const imported = P0.importJSON(state, P0.allMeta(), P0.exportJSON({
  bm: [{ k: 'alma__32__21', bid: 'alma', bname: '앨마서', ch: 32, vn: 21 }],
  hl: { '1-ne__1__1': 'g' },
  nt: { '1-ne__1__1': { text: '덮어쓰면 안 됨' }, 'alma__32__21': { text: '신앙' } }
}, { '1-ne__1__1': { tags: ['소망'], notebook: '다른 공책' } }));
assert.equal(imported.imported, 2);
assert.equal(imported.state.nt['1-ne__1__1'].text, '시작이 중요하다');
assert.equal(imported.state.hl['1-ne__1__1'], 'y');
assert.equal(imported.state.nt['alma__32__21'].text, '신앙');
assert.deepEqual(imported.meta['1-ne__1__1'].tags, ['신앙', '소망']);
assert.equal(imported.meta['1-ne__1__1'].notebook, '몰몬경');
assert.equal(P0.importJSON(state, {}, '{"format":"other","version":1,"records":[]}'), null);
assert.equal(P0.importJSON(state, {}, 'not json'), null);

// Reading-aid preferences persist.
assert.deepEqual(P0.prefs(), { showPara: false, bold: false, large: false });
P0.setPref('showPara', true);
assert.equal(P0.prefs().showPara, true);
assert.equal(P0.setPref('unknown', true), false);

// Today's passage is a deterministic pick from the existing list.
const entries = [{ book: '1-ne' }, { book: 'alma' }, { book: 'moro' }];
assert.equal(P0.todayEntry(entries, new Date(2026, 11, 28)), P0.todayEntry(entries, new Date(2026, 11, 28)));
assert.equal(P0.todayEntry([], new Date()), null);
assert.ok(P0.dayIndex(new Date(2026, 11, 28), 96) >= 0);

// Both copies of the module and the script tags stay in sync.
const rootJs = fs.readFileSync(path.join(__dirname, '../../assets/p0-study.js'), 'utf8');
const webJs = fs.readFileSync(path.join(__dirname, 'web/assets/p0-study.js'), 'utf8');
assert.equal(rootJs, webJs);
for (const html of ['../../index.html', 'web/index.html']) {
  assert.ok(fs.readFileSync(path.join(__dirname, html), 'utf8').includes('assets/p0-study.js'), html);
}
console.log('PASS p0 study: paragraph IDs, tags/notebooks, export/import, prefs, today passage');
