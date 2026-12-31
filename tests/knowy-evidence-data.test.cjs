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
for (const id of ['knowy-1', 'knowy-2', 'knowy-3', 'evidence-1']) {
  check('index has ' + id, index.articles.some(a => a.id === id));
}
check('index keeps knowy-22 target',
  (index.targets || []).some(t => t.id === 'knowy-22'));

const LINK_KINDS = ['scriptureRef', 'internal', 'external', 'furtherReading'];
for (const entry of index.articles) {
  const id = entry.id;
  const a = readJson('study/data/' + entry.file);
  check(id + ' source is scripturecentral', /^https:\/\/scripturecentral\.org\//.test(a.sourceUrl));
  check(id + ' collectedAt set', /^\d{4}-\d{2}-\d{2}$/.test(a.collectedAt));
  check(id + ' status draft not reviewed', a.translation.status === 'draft' &&
    !a.translation.reviewedAt && !a.translation.reviewer);
  check(id + ' paragraphs paired eng/kor',
    a.paragraphs.length > 0 && a.paragraphs.every(p => p.eng && p.kor));
  const ids = a.paragraphs.map(p => p.id);
  check(id + ' paragraph ids unique', new Set(ids).size === ids.length);
  check(id + ' refs format', a.refs.every(r => /^[a-z0-9-]+\.\d+(\.\d+)?$/.test(r)));
  for (const p of a.paragraphs) {
    if (p.quote && p.officialKorean) check(id + ' official korean quote noted', !!p.quoteNote);
  }
  /* 덩어리(blocks) 구조 */
  /* 목록 덩어리는 항목 수만큼 문단으로 세어 비교한다(KnoWhy #5 목록 7항목) */
  const expandedBlocks = Array.isArray(a.blocks) ? a.blocks.reduce((n, b) =>
    n + (b.type === 'list' ? (b.items || []).length : 1), 0) : 0;
  check(id + ' blocks present', Array.isArray(a.blocks) &&
    a.blocks.length > 0 && expandedBlocks >= a.paragraphs.length);
  const blockIds = a.blocks.map(b => b.id);
  check(id + ' block ids unique', new Set(blockIds).size === blockIds.length);
  check(id + ' block types valid', a.blocks.every(b =>
    ['paragraph', 'heading', 'quote', 'list', 'table', 'figure'].includes(b.type)));
  check(id + ' text blocks paired eng/kor', a.blocks
    .filter(b => ['paragraph', 'heading', 'quote'].includes(b.type))
    .every(b => b.eng && b.kor));
  check(id + ' list items paired eng/kor', a.blocks
    .filter(b => b.type === 'list')
    .every(b => (b.items || []).every(i => i.eng && i.kor)));
  /* 그림: 공식 이미지 주소와 설명 짝 */
  for (const b of a.blocks.filter(x => x.type === 'figure')) {
    check(id + ' ' + b.id + ' figure src https', /^https:\/\//.test(b.src));
    check(id + ' ' + b.id + ' figure caption/alt paired',
      (!b.caption.eng || !!b.caption.kor) && (!b.alt.eng || !!b.alt.kor));
  }
  /* 표: 행·열 수와 칸 eng/kor 짝 (영어 표 먼저, 아래 한국어 표로 표시할 수 있게) */
  for (const b of a.blocks.filter(x => x.type === 'table')) {
    const widths = b.rows.map(r => r.reduce((n, c) => n + (c.colspan || 1), 0));
    check(id + ' ' + b.id + ' table rows/cols consistent',
      b.rows.length > 0 && widths.every(w => w === widths[0]));
    check(id + ' ' + b.id + ' table cells paired',
      b.rows.every(r => r.every(c => c.eng === '' || !!c.kor)));
    check(id + ' ' + b.id + ' table headerRows sane',
      b.headerRows >= 0 && b.headerRows <= b.rows.length);
  }
  /* 각주: 항목 형식과 본문 번호 짝 */
  check(id + ' footnotes are items', Array.isArray(a.footnotes) &&
    a.footnotes.every(f => f.id && f.label && f.eng && 'kor' in f && f.status &&
      Array.isArray(f.links)));
  const labels = a.footnotes.map(f => f.label);
  check(id + ' footnote labels unique', new Set(labels).size === labels.length);
  const refLabels = [];
  for (const b of a.blocks) {
    if (b.footnoteRefs) refLabels.push(...b.footnoteRefs);
    if (b.type === 'table') for (const r of b.rows) for (const c of r)
      if (c.footnoteRefs) refLabels.push(...c.footnoteRefs);
  }
  check(id + ' footnote refs paired with footnotes',
    refLabels.every(l => labels.includes(l)));
  /* 링크 종류 */
  const allLinks = [];
  for (const b of a.blocks) {
    if (b.links) allLinks.push(...b.links);
    if (b.type === 'table') for (const r of b.rows) for (const c of r)
      if (c.links) allLinks.push(...c.links);
  }
  for (const f of a.footnotes) allLinks.push(...f.links);
  for (const fr of a.furtherReading || []) if (fr.links) allLinks.push(...fr.links);
  check(id + ' link kinds valid', allLinks.every(l => LINK_KINDS.includes(l.kind) && l.url));
  check(id + ' scriptureRef links have ref',
    allLinks.filter(l => l.kind === 'scriptureRef').every(l => /^[a-z0-9-]+\.\d+(\.\d+)?$/.test(l.ref || '')));
}
const knowy = readJson('study/data/knowy-1.json');
check('knowy-1 ether quote official korean',
  knowy.paragraphs.some(p => p.quote && p.officialKorean && p.kor.length > 100));
const evidence = readJson('study/data/evidence-1.json');
check('evidence-1 footnotes filled (35)', evidence.footnotes.length === 35 &&
  evidence.footnotes.every(f => f.eng.length > 10));
check('evidence-1 figures have src (5)',
  evidence.blocks.filter(b => b.type === 'figure').length === 5);

/* 최종본 앱 화면에 넣지 않음 */
if (fs.existsSync(path.join(root, 'index.html'))) {
  const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  check('final index has no knowy data link', !indexHtml.includes('study/data'));
}

/* 수집 도구 자체 검사 */
const tool = require(path.join(root, 'tools/knowy-evidence-collect.cjs'));
const parsed = tool.parseHtml(
  '<h1>Test Title</h1><h2>The Know</h2><p>First.</p>' +
  '<h2>Never miss a KnoWhy</h2><p>Newsletter.</p><h2>The Why</h2><p>Second.</p>' +
  '<h2>Further Reading</h2><p>Book.</p>');
check('collector skips newsletter and further reading',
  parsed.paragraphs.map(p => p.eng).join('|') === 'The Know|First.|The Why|Second.');
check('collector keeps further reading separate', parsed.furtherReading.length === 1);

const rich = tool.parseHtml(
  '<h1>Rich</h1><h2>The Know</h2>' +
  '<p>See <a href="https://www.churchofjesuschrist.org/study/scriptures/bofm/ether/12.37?lang=eng">Ether 12:37</a> and ' +
  '<a href="https://scripturecentral.org/knowhy/an-apostles-witness">KnoWhy 2</a> and ' +
  '<a href="https://example.com/x">outside</a>.' +
  '<sup><a href="#footnote1" id="footnoteref1" class="see-footnote">1</a></sup></p>' +
  '<table><caption>Table 1</caption><thead><tr><th colspan="2">Head</th></tr></thead>' +
  '<tbody><tr><td></td><td>cell <a href="https://www.churchofjesuschrist.org/study/scriptures/bofm/3-ne/18.7">18:7</a></td></tr></tbody></table>' +
  '<figure><img src="https://storage.googleapis.com/x/y.jpg" alt="Alt text" width="400" height="300">' +
  '<figcaption>Caption here. Image via example.org</figcaption></figure>' +
  '<ul><li>One</li><li>Two</li></ul>' +
  '<h2>Further Reading</h2><p><a href="https://example.com/book">Book</a></p>' +
  '<ul class="footnotes"><li class="footnote" id="footnote1">' +
  '<a class="footnote-label" href="#footnoteref1">1.</a> See ' +
  '<a href="https://scripturecentral.org/evidence/x">Evidence</a>.</li></ul>');
const tbl = rich.blocks.find(b => b.type === 'table');
check('collector table rows/cols', !!tbl && tbl.rows.length === 2 &&
  tbl.rows[0][0].colspan === 2 && tbl.rows[0][0].header === true &&
  tbl.headerRows === 1 && tbl.rows[1].length === 2 && tbl.rows[1][0].eng === '');
check('collector table cell links', tbl.rows[1][1].links[0].kind === 'scriptureRef' &&
  tbl.rows[1][1].links[0].ref === '3-ne.18.7');
check('collector table caption', tbl.caption.eng === 'Table 1');
const fig = rich.blocks.find(b => b.type === 'figure');
check('collector figure src/alt/caption/credit', !!fig &&
  fig.src === 'https://storage.googleapis.com/x/y.jpg' &&
  fig.alt.eng === 'Alt text' && /Caption here/.test(fig.caption.eng) &&
  fig.credit.eng === 'Image via example.org' && fig.width === 400);
const para = rich.blocks.find(b => b.type === 'paragraph');
check('collector link kinds', para.links.map(l => l.kind).join(',') ===
  'scriptureRef,internal,external');
check('collector footnoteRef segment position',
  para.segments.some(s => s.type === 'footnoteRef' && s.label === '1') &&
  para.footnoteRefs.join(',') === '1');
check('collector footnote item', rich.footnotes.length === 1 &&
  rich.footnotes[0].id === 'fn1' && rich.footnotes[0].eng.startsWith('See') &&
  rich.footnotes[0].links[0].kind === 'internal');
check('collector list block', rich.blocks.some(b => b.type === 'list' && b.items.length === 2));
check('collector furtherReading link kind',
  rich.furtherReading[0].links[0].kind === 'furtherReading');
check('collector block order preserved',
  rich.blocks.map(b => b.type).join(',') === 'heading,paragraph,table,figure,list');

if (failed) { console.error(failed + ' checks failed'); process.exit(1); }
console.log('all checks passed');
