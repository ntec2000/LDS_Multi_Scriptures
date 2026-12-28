/* KnoWhy·Evidence 축적 자료 검사: node tests/knowy-evidence-data.test.cjs */
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
let failed = 0;
function check(name, ok) {
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name);
  if (!ok) failed++;
}
function readJson(p) { return JSON.parse(fs.readFileSync(path.join(root, p), 'utf8')); }

const index = readJson('study/data/index.json');
check('index has knowy-1 and evidence-1',
  index.articles.some(a => a.id === 'knowy-1') &&
  index.articles.some(a => a.id === 'evidence-1'));
check('index keeps knowy-22 target',
  (index.targets || []).some(t => t.id === 'knowy-22'));

for (const id of ['knowy-1', 'evidence-1']) {
  const a = readJson('study/data/' + id + '.json');
  check(id + ' source is scripturecentral', /^https:\/\/scripturecentral\.org\//.test(a.sourceUrl));
  check(id + ' collectedAt set', /^\d{4}-\d{2}-\d{2}$/.test(a.collectedAt));
  check(id + ' status draft not reviewed', a.translation.status === 'draft' &&
    !a.translation.reviewedAt && !a.translation.reviewer);
  check(id + ' paragraphs paired eng/kor',
    a.paragraphs.length > 0 && a.paragraphs.every(p => p.eng && p.kor));
  const ids = a.paragraphs.map(p => p.id);
  check(id + ' paragraph ids unique', new Set(ids).size === ids.length);
  check(id + ' refs format', a.refs.every(r => /^[a-z0-9-]+\.\d+\.\d+$/.test(r)));
  for (const p of a.paragraphs) {
    if (p.quote && p.officialKorean) check(id + ' official korean quote noted', !!p.quoteNote);
  }
}
const knowy = readJson('study/data/knowy-1.json');
check('knowy-1 ether quote official korean',
  knowy.paragraphs.some(p => p.quote && p.officialKorean && p.kor.includes('이더') === false && p.kor.length > 100));

/* 최종본 앱 화면에 넣지 않음 */
if (fs.existsSync(path.join(root, 'index.html'))) {
  const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  check('final index has no knowy data link', !indexHtml.includes('study/data'));
}

const tool = require(path.join(root, 'tools/knowy-evidence-collect.cjs'));
const parsed = tool.parseHtml(
  '<h1>Test Title</h1><h2>The Know</h2><p>First.</p>' +
  '<h2>Never miss a KnoWhy</h2><p>Newsletter.</p><h2>The Why</h2><p>Second.</p>' +
  '<h2>Further Reading</h2><p>Book.</p>');
check('collector skips newsletter and further reading',
  parsed.paragraphs.map(p => p.eng).join('|') === 'The Know|First.|The Why|Second.');

if (failed) { console.error(failed + ' checks failed'); process.exit(1); }
console.log('all checks passed');
