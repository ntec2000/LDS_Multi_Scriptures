'use strict';
/* 최종본 웹 파일만 모은다. 앱·데스크탑·웹 배포가 모두 이 결과를 쓴다.
   사용: node tools/build-web.cjs <출력 폴더>
   index.html이 실제로 불러오는 스크립트와 그림·글꼴만 넣고, 쓰지 않는 옛 파일은 뺀다. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(root, 'out', 'web'));
if (out === root || root.startsWith(out + path.sep)) throw new Error('출력 폴더가 저장소를 덮어씁니다: ' + out);
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...index.matchAll(/<script src="\.?\/?([^"]+)"/g)].map(m => m[1]);
const android = out === path.join(root,'android/app/src/main/assets/www');
const entries = android ? [
  'index.html','install.html','icons/favicon-32.png','assets/fonts',...scripts,
  ...fs.readdirSync(path.join(root,'assets/img')).filter(name=>name!=='wallpaper.png').map(name=>'assets/img/'+name)
] : ['index.html', 'install.html', 'manifest.webmanifest', 'sw.js', 'icons',
  'assets/img', 'assets/fonts', ...scripts];
if (fs.existsSync(out) && fs.readdirSync(out).length && !fs.existsSync(path.join(out,'index.html'))) {
  throw new Error('Expected an existing web bundle or an empty output directory');
}
fs.rmSync(out, { recursive: true, force: true });
for (const e of entries) fs.cpSync(path.join(root, e), path.join(out, e), { recursive: true });
/* 오프라인 저장 목록에 있는 파일이 빠지지 않았는지 확인한다 */
if (android) require('./pack-reader.cjs')(out,scripts);
else {
const core = fs.readFileSync(path.join(root, 'sw.js'), 'utf8').match(/var CORE = \[([\s\S]*?)\];/)[1];
const missing = [...core.matchAll(/'([^']+)'/g)].map(m => m[1])
  .filter(f => f !== './' && !fs.existsSync(path.join(out, f)));
if (missing.length) throw new Error('빠진 파일: ' + missing.join(', '));
}
console.log('Reader bundle -> ' + out);
