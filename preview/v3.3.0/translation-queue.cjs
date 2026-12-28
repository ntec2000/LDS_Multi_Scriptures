#!/usr/bin/env node
/* KnoWhy·Evidence 번역·검수 대기열 (Reader 3.3.12)
   수집된 글마다 번역 안 된 문단, 공식 한국어 본문이 필요한 인용 문단,
   검수 대기 상태를 센다. 번역을 만들지 않고 상태만 보고한다. */
'use strict';
const fs = require('fs');
const path = require('path');
function summarize(articles) {
  const rows = (articles || []).map(a => {
    const ps = a.paragraphs || [];
    return { id: a.id, status: (a.translation || {}).status || 'collected',
      paragraphs: ps.length,
      untranslated: ps.filter(p => !p.kor).length,
      quoteNeedsOfficial: ps.filter(p => p.quote && !p.officialKorean).length,
      needsReview: (a.translation || {}).status === 'draft' };
  });
  return { articles: rows.length, rows,
    untranslated: rows.reduce((n, r) => n + r.untranslated, 0),
    quoteNeedsOfficial: rows.reduce((n, r) => n + r.quoteNeedsOfficial, 0),
    needsReview: rows.filter(r => r.needsReview).length };
}
if (require.main === module) {
  const dir = path.resolve(__dirname, '../../study/data');
  const idx = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8'));
  const arts = (idx.articles || []).map(e =>
    JSON.parse(fs.readFileSync(path.join(dir, e.file || (e.id + '.json')), 'utf8')));
  const s = summarize(arts);
  console.log('수집된 글 ' + s.articles + '개 · 번역 안 된 문단 ' + s.untranslated +
    '개 · 공식 한국어 필요한 인용 ' + s.quoteNeedsOfficial + '개 · 검수 대기 ' + s.needsReview + '개');
  for (const r of s.rows) console.log(r.id + ' [' + r.status + '] 문단 ' + r.paragraphs +
    ' · 미번역 ' + r.untranslated + ' · 인용 확인 ' + r.quoteNeedsOfficial);
}
module.exports = { summarize };
