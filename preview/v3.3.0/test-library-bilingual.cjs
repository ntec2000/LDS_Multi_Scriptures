const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'web/assets/v320.js'),'utf8');
test('library paragraphs without id use language-neutral pairing keys',()=>{
  assert.doesNotMatch(src,/'@'\+lang\+':'/);
  assert.match(src,/@seq:'\+el\.tagName/);
});
test('unmatched paragraph ids fall back to same-order pairing',()=>{
  assert.match(src,/otherList\[idxOf\.get\(el\)\]/);
  assert.match(src,/usedOther/);
});
test('Android app uses in-app bilingual library regardless of origin',()=>{
  assert.match(src,/appassets\.androidplatform\.net' \|\| !!window\.Android/);
});
test('web library shows second language and honest limitation notice',()=>{
  assert.match(src,/단락별 한영 보기는 안드로이드 앱에서 됩니다/);
  assert.match(src,/official\('',S\.st\.l2\)/);
});
test('first/second language order is kept for library pages',()=>{
  assert.match(src,/\[S\.st\.l1 \|\| 'kor', S\.st\.l2 \|\| 'eng'\]/);
});
