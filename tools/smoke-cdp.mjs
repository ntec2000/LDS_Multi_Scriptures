/* 빌드한 앱을 실제로 띄워 원격 검사(CDP)로 확인한다. Node 22 이상.
   사용: node tools/smoke-cdp.mjs <포트> <결과 폴더> */
import fs from 'node:fs';
const [port, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let page;
for (let i = 0; i < 45 && !page; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    page = list.find(t => t.type === 'page' && /index\.html/.test(t.url));
  } catch {}
  if (!page) await sleep(1000);
}
if (!page) { console.error('앱 화면을 찾지 못했습니다'); process.exit(1); }
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let id = 0; const wait = new Map();
ws.onmessage = m => { const d = JSON.parse(m.data); if (wait.has(d.id)) { wait.get(d.id)(d); wait.delete(d.id); } };
const cdp = (method, params = {}) => new Promise(r => { const n = ++id; wait.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const run = async expression => {
  const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
  return r.result.result.value;
};
const shot = async name => {
  const r = await cdp('Page.captureScreenshot', { format: 'png' });
  if (r.result) fs.writeFileSync(`${out}/${name}.png`, Buffer.from(r.result.data, 'base64'));
};
const results = {}; let failed = 0;
const check = (name, ok, info) => { results[name] = { ok, info }; if (!ok) failed++; console.log(ok ? 'PASS' : 'FAIL', name, JSON.stringify(info)); };

for (let i = 0; i < 30 && !(await run('!!(window.S && window.libGo && document.querySelector("#bottom-bar svg"))')); i++) await sleep(1000);
await sleep(1500);
const home = await run(`(async()=>{await document.fonts.ready;const b=document.getElementById('bottom-bar').getBoundingClientRect(),i=document.querySelector('#bottom-bar svg').getBoundingClientRect();
  return {url:location.href,ua:navigator.userAgent,env:window.LDS_ENV,bottomGap:innerHeight-b.bottom,height:b.height,iconOffset:(i.top+i.bottom)/2-(b.top+b.bottom)/2,
  font:getComputedStyle(document.body).fontFamily.slice(0,30),loaded:[...document.fonts].filter(f=>/Pretendard/.test(f.family)&&f.status==='loaded').length}})()`);
check('하단 바가 맨 아래', Math.abs(home.bottomGap) < 1 && Math.abs(home.height - 52) < 1 && Math.abs(home.iconOffset) < 2, home);
check('프리텐다드 표시', /^Pretendard/.test(home.font) && home.loaded >= 1, home.loaded);
await shot('1-home');

async function open(name, path, need) {
  await run(`libGo('read',${JSON.stringify(path)},'')`);
  let v;
  for (let i = 0; i < 40; i++) {
    await sleep(1000);
    v = await run(`(()=>{const d=document.getElementById('lib-doc');if(!d)return null;
      const two=[...d.querySelectorAll('.lib-l2,.lib-toc-r span span')];
      return {rows:d.querySelectorAll('.lib-toc-r').length,two:two.length,retry:!!d.querySelector('.lib-btn'),text:d.innerText.slice(0,260)}})()`);
    if (v) break;
  }
  check(name, !!v && !v.retry && v.two >= need, v);
  await shot(name);
}
await open('2-안내서목록', '/study/scriptures/gs', 900);
await open('3-안내서본문', '/study/scriptures/gs/aaron-brother-of-moses', 5);
await open('4-노래책차례', '/study/manual/childrens-songbook', 20);
await open('5-연차대회차례', '/study/general-conference/2025/10', 10);
await open('6-연차대회말씀', '/study/general-conference/2025/10/19oaks', 10);
await open('7-복음주제', '/study/manual/gospel-topics/faith-in-jesus-christ', 5);
fs.writeFileSync(`${out}/result.json`, JSON.stringify(results, null, 1));
ws.close();
process.exit(failed ? 1 : 0);
