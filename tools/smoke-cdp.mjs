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
  font:getComputedStyle(document.body).fontFamily.slice(0,30),loaded:[...document.fonts].filter(f=>/Freesentation/.test(f.family)&&f.status==='loaded').length}})()`);
check('하단 바가 맨 아래', Math.abs(home.bottomGap) < 1 && Math.abs(home.height - 52) < 1 && Math.abs(home.iconOffset) < 2, home);
check('기본 글꼴(프리젠테이션) 표시', /^["']?Freesentation/.test(home.font) && home.loaded >= 1, home.loaded);
await shot('1-home');

async function open(name, path, need) {
  await run(`libGo('read',${JSON.stringify(path)},'')`);
  let v;
  for (let i = 0; i < 40; i++) {
    await sleep(1000);
    v = await run(`(()=>{const d=document.getElementById('lib-doc');if(!d)return null;
      const two=[...d.querySelectorAll('.lib-l2,.lib-toc-r span span,.lesson-grid button span+span')];
      return {rows:d.querySelectorAll('.lib-toc-r,.lesson-grid button').length,two:two.length,retry:!!d.querySelector('.lib-btn'),text:d.innerText.slice(0,260)}})()`);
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
/* 자료실에서 실제로 눌러 들어간다: 와서 나를 따르라 → 2027 신약전서 → 공과 */
const state = () => run(`(()=>{const d=document.getElementById('lib-doc');if(!d)return null;
  return {uri:S.sp&&S.sp.uri,retry:!!d.querySelector('.lib-btn'),rows:d.querySelectorAll('.lib-toc-r,.lib-card,.lesson-grid button').length,
  two:d.querySelectorAll('.lib-l2').length,first:[...d.querySelectorAll('p,h1,h2')].slice(0,6).map(e=>(e.lang||'')+':'+e.innerText.slice(0,60)),
  items:[...d.querySelectorAll('.lib-toc-r,.lib-card,.lesson-grid button')].slice(0,12).map(e=>e.innerText.replace(/\\s+/g,' ').slice(0,70))}})()`);
async function tap(sel, text, n = 0) {
  const before = await run('S.sp&&S.sp.uri');
  const hit = await run(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify(sel)})].filter(x=>x.innerText.includes(${JSON.stringify(text)}))[${n}];if(!e)return false;e.click();return true})()`);
  if (!hit) return { missing: text, now: await state() };
  for (let i = 0; i < 40; i++) {
    await sleep(1000);
    const v = await state();
    if (v && v.uri !== before) return v;
  }
  return null;
}
await run('openLibrary()'); await sleep(2500);
const ITEM = '.lib-card,.lib-toc-r,.lesson-grid button';
const cfm = await tap('.lib-card', '와서 나를 따르라');
check('8-와서나를따르라', !!cfm && !cfm.retry && cfm.rows >= 3, cfm); await shot('8-와서나를따르라');
const manual = await tap(ITEM, '2027 신약전서');
check('9-교재차례', !!manual && !manual.retry && manual.rows >= 12, manual); await shot('9-교재차례');
/* 교재 차례는 월별 묶음이다: 묶음을 열고 그 안의 공과를 연다 */
const month = await tap(ITEM, '', 2);
check('9-월별차례', !!month && !month.retry && /\/group-2$/.test(month.uri) && month.rows >= 4, month);
const lesson = await tap(ITEM, '', 1);
check('10-공과본문', !!lesson && !lesson.retry && lesson.two >= 10 && /^ko:/.test(lesson.first[0]), lesson); await shot('10-공과본문');
/* 설정한 언어대로 나오는지: 제1·제2 언어를 바꿔 가며 경전 장, 안내서, 공과를 연다 */
const lessonPath = lesson && lesson.uri ? lesson.uri.replace(/^read:/, '') : '/study/scriptures/gs/aaron-brother-of-moses';
for (const [a, b] of [['eng', 'zhs'], ['zho', 'kor'], ['jpn', 'spa'], ['spa', 'eng']]) {
  await run(`S.st.l1='${a}';S.st.l2='${b}';S.st.sl2=true;S.vs={l1:[],l2:[]};savST()`);
  const ch = await run(`new Promise(r=>{const sec=SCRIPTURE_SECTIONS.find(s=>s.books.some(b=>b.id==='1-ne'));S.sid=sec.id;S.book=sec.books.find(b=>b.id==='1-ne');S.ch=3;
    S.lc={};S.nav='cv';renderScreen();setTimeout(()=>r({n1:S.vs.l1.length,n2:S.vs.l2.length,v1:[...document.querySelectorAll('.vt1')].slice(0,1).map(e=>e.innerText.slice(0,60)),v2:[...document.querySelectorAll('.vt2')].slice(0,1).map(e=>e.innerText.slice(0,60)),head:(document.getElementById('ch-head')||{}).innerText}),12000)})`);
  check(`11-경전-${a}-${b}`, ch.n1 === 31 && ch.n2 === 31 && ch.v1.length && ch.v2.length, { ...ch, head: (ch.head || '').slice(0, 200) });
  await shot(`11-경전-${a}-${b}`);
  for (const [n, p] of [['안내서', '/study/scriptures/gs/aaron-brother-of-moses'], ['공과', lessonPath]]) {
    await run(`document.getElementById('screen').innerHTML='';libGo('read',${JSON.stringify(p)},'')`);
    let v; for (let i = 0; i < 30 && !v; i++) { await sleep(1000); v = await state(); }
    const code = l => ({ kor: 'ko', eng: 'en' })[l] || l;
    const seen = await run(`[...new Set([...document.querySelectorAll('#lib-doc [lang]')].map(e=>e.lang))]`);
    check(`12-${n}-${a}-${b}`, !!v && !v.retry && seen[0] === code(a) && seen[1] === code(b), { seen, first: v && v.first });
    await shot(`12-${n}-${a}-${b}`);
  }
}
fs.writeFileSync(`${out}/result.json`, JSON.stringify(results, null, 1));
ws.close();
process.exit(failed ? 1 : 0);
