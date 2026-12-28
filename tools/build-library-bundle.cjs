'use strict';
/* library-data/*.json을 assets/library-data.js 외 3개로 나눠 묶는다.
   앱(WebView)에서는 fetch로 파일을 읽는 방식이 막히거나 서비스 워커에
   가로채일 수 있어, 스크립트로 내장해 fetch 없이 바로 읽는다.
   한 파일이 너무 크면 올리기·읽기가 어려워 네 부분으로 나눈다.
   수집(tools/collect-library.cjs) 뒤에는 이 도구를 다시 실행한다. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const dir = path.join(root, 'library-data');
const out = {};
for (const name of fs.readdirSync(dir).sort()) {
  if (!name.endsWith('.json') || name === 'index.json') continue;
  const item = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
  delete item.sources;
  delete item.collectedAt;
  for (const pg of Object.values(item.pages || {})) {
    if (pg.doc) delete pg.cards;
    for (const part of Object.values(pg.parts || {})) delete part.idx;
  }
  out[name.replace(/\.json$/, '')] = item;
}
const parts = [{}, {}, {}, {}];
const sizes = [0, 0, 0, 0];
for (const key of Object.keys(out).sort()) {
  const i = sizes.indexOf(Math.min(...sizes));
  parts[i][key] = out[key];
  sizes[i] += JSON.stringify(out[key]).length;
}
parts.forEach((part, i) => {
  const name = i === 0 ? 'library-data.js' : 'library-data-' + (i + 1) + '.js';
  const body = '/* 자료실·경전 안내서 저장 자료 내장본 ' + (i + 1) + '/4 (tools/build-library-bundle.cjs 생성) */\n' +
    (i === 0
      ? 'window.LDS_LIBRARY_DATA = ' + JSON.stringify(part) + ';\n'
      : 'Object.assign(window.LDS_LIBRARY_DATA = window.LDS_LIBRARY_DATA || {}, ' +
        JSON.stringify(part) + ');\n');
  fs.writeFileSync(path.join(root, 'assets', name), body);
});
console.log('bundled ' + Object.keys(out).length + ' library pages into assets/library-data*.js');
