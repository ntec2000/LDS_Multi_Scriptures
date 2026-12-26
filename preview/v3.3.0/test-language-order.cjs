const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');
test('default first/second language is Korean on top, English below',()=>{
  const app=read('web/assets/app.js');
  assert.match(app,/st:\{l1:'kor',l2:'eng',sl2:true,[^}]*ui:'kor'/);
  assert.match(app,/lang1:'제1 언어',lang2:'제2 언어'/);
});
test('unavailable language falls back to Korean/English',()=>{
  const app=read('web/assets/app.js');
  assert.match(app,/codes\.indexOf\(S\.st\.l1\)<0\)S\.st\.l1='kor'/);
  assert.match(app,/codes\.indexOf\(S\.st\.l2\)<0\)S\.st\.l2='eng'/);
  assert.match(app,/if\(!v1\.length&&l1!=='kor'&&l1!=='eng'\)v1=raw\.kor/);
});
test('study article paragraphs show Korean before English',()=>{
  const viewer=read('web/study/viewer.js');
  assert.match(viewer,/parent\.append\(k\);parent\.append\(e\);/);
});
test('bottom study panel has KnoWhy/Evidence slot without fake articles',()=>{
  const panel=read('web/assets/study-panel.js');
  assert.match(panel,/inset:auto 0 0 0/);
  assert.match(panel,/KnoWhy · Evidence/);
  assert.match(panel,/bundled\.json/);
  const bundled=JSON.parse(read('web/study/bundled.json'));
  assert.equal(bundled.articles.length,0);
});
test('docs and in-app history match Reader 3.3.4',()=>{
  assert.match(read('CHANGELOG.md'),/Reader 3\.3\.4/);
  assert.match(read('web/assets/app-info.js'),/READER 3\.3\.4/);
  assert.match(read('web/assets/app-info.js'),/개발 히스토리/);
});
