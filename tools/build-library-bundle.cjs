'use strict';
/* library-data/*.json을 assets/library-data.js로 묶는다.
   앱(WebView)에서는 fetch로 파일을 읽는 방식이 막히거나 서비스 워커에
   가로채일 수 있어, 스크립트로 내장해 fetch 없이 바로 읽는다.
   수집(tools/collect-library.cjs) 뒤에는 이 도구를 다시 실행한다. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const dir = path.join(root, 'library-data');
const out = {};
for (const name of fs.readdirSync(dir).sort()) {
  if (!name.endsWith('.json') || name === 'index.json') continue;
  out[name.replace(/\.json$/, '')] = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
}
const body = '/* 자료실·경전 안내서 저장 자료 내장본 (tools/build-library-bundle.cjs 생성) */\n' +
  'window.LDS_LIBRARY_DATA = ' + JSON.stringify(out) + ';\n';
fs.writeFileSync(path.join(root, 'assets', 'library-data.js'), body);
console.log('bundled ' + Object.keys(out).length + ' library pages into assets/library-data.js');
