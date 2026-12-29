/* 자료실·경전 안내서 공식 페이지를 미리 수집해 저장소에 저장한다.
   웹은 같은 주소(GitHub Pages)의 library-data/ 저장 자료를 읽으므로
   브라우저 보안(CORS)에 막히지 않는다. 앱·데스크탑은 직접 읽기를 먼저 쓴다.

   수동 실행 전용(자동 수집 일정 없음):
     node tools/collect-library.cjs              주요 분류 전체 수집
     node tools/collect-library.cjs subitems     분류 아래 하위 항목까지 수집
     node tools/collect-library.cjs /study/scriptures/gs   특정 경로만 갱신

   범위: 경전 안내서, 자료실 주요 분류와 그 분류 목록이 링크하는 하위 항목.
   교회 사이트 전체를 긁지 않는다. 하위 항목은 동시 4개씩 배치로 수집한다.
   각 자료에는 출처 주소와 수집 날짜를 함께 저장한다. */
'use strict';
const fs = require('fs');
const path = require('path');

const SITE = 'https://www.churchofjesuschrist.org';
const OUT = path.join(__dirname, '..', 'library-data');
const LANGS = ['kor', 'eng'];
const DEFAULT_PATHS = [
  '/study',
  '/study/scriptures/gs',
  '/study/jesus-christ',
  '/study/scriptures',
  '/study/general-conference',
  '/study/come-follow-me',
  '/study/music',
  '/study/handbooks-and-callings',
  '/study/magazines',
  '/study/books-and-lessons',
  '/study/manual/gospel-topics',
  '/study/church-history',
  '/study/videos-and-images',
  '/study/life-help',
  '/study/children',
  '/study/youth',
  '/study/adults',
  '/study/caring-for-those-in-need',
  '/study/sharing-the-gospel',
  '/study/temple-and-family-history',
  '/study/archived-content'
];

function slugOf(p) { return p.replace(/^\//, '').replace(/\//g, '__') || 'study'; }

function decodeEntities(s) {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}
function textOf(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}
function studyPathOf(href) {
  try {
    const u = new URL(href, SITE);
    if (u.origin === SITE && /^\/study(?:\/[a-zA-Z0-9_~-][a-zA-Z0-9_.~-]*)*\/?$/.test(u.pathname)) return u.pathname;
    if (u.origin === SITE && u.pathname === '/notes') return '/notes';
  } catch (e) {}
  return null;
}
function imgUrlOf(inner) {
  const m = inner.match(/<img\b[^>]*>/i);
  if (!m) return '';
  const tag = m[0];
  let src = (tag.match(/\bsrc="([^"]*)"/i) || tag.match(/\bdata-src="([^"]*)"/i) || [])[1] || '';
  if (!src) {
    const ss = (tag.match(/\bsrcset="([^"]*)"/i) || [])[1] || '';
    if (ss) src = ss.split(',')[0].trim().split(/\s+/)[0];
  }
  try {
    const u = new URL(decodeEntities(src), SITE);
    if (u.protocol === 'https:' &&
        (u.hostname === 'www.churchofjesuschrist.org' ||
         u.hostname === 'assets.churchofjesuschrist.org' ||
         /\.churchofjesuschrist\.org$/.test(u.hostname))) return u.href;
  } catch (e) {}
  return '';
}

/* 앱의 parsePage(assets/v315-final.js)와 같은 모양으로 문단·링크·표지를 뽑는다. */
function parsePage(html, lang, currentPath) {
  let root = html;
  const mainStart = root.search(/<main\b/i);
  if (mainStart >= 0) {
    const mainEnd = root.lastIndexOf('</main>');
    if (mainEnd > mainStart) root = root.slice(mainStart, mainEnd);
  }
  /* main 안쪽만 보므로 사이트 머리·꼬리는 이미 빠졌다. 닫는 태그가 없는
     요소까지 지우면 본문이 통째로 사라져, script·style·svg만 지운다. */
  root = root.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ');
  root = root.replace(/<svg\b(?:(?!<svg\b)[\s\S])*?<\/svg>/gi, ' ');

  const cards = {};
  for (const m of root.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const p = studyPathOf(decodeEntities(m[1]));
    const img = imgUrlOf(m[2]);
    if (p && img && !cards[p]) cards[p] = img;
  }

  /* 책·안내서 차례(<nav class="manifest">)는 본문 문단이 아니라 눌러 들어가는 목록이다.
     문단으로 저장하면 가나다순·ABC순이 순서대로 짝지어져 두 언어가 어긋난다. */
  const nav = root.match(/<nav\b[^>]*class="[^"]*\bmanifest\b[^"]*"[^>]*>([\s\S]*?)<\/nav>/i);
  if (nav) {
    const list = {}, paths = [];
    let sec = '';
    for (const m of nav[1].matchAll(/<p class="title">([\s\S]*?)<\/p>|<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)) {
      if (m[1] !== undefined) { sec = textOf(m[1]); continue; }
      const p = studyPathOf(decodeEntities(m[2]));
      const title = m[3].match(/body__title">([\s\S]*?)<\/div>/i);
      const text = textOf((title ? title[1] : m[3]).replace(/<!--[\s\S]*?-->/g, ''));
      if (!p || !text || list[p] || p === '/study' || p === currentPath || (currentPath && currentPath.startsWith(p + '/'))) continue;
      list[p] = { text, img: cards[p] || '', idx: paths.length };
      if (sec) { list[p].sec = sec; sec = ''; }
      paths.push(p);
    }
    return { doc: false, parts: list, order: paths, cards, lang };
  }

  const tocLinks = new Set();
  for (const m of root.matchAll(/<li\b[^>]*>[\s\S]*?<a\b[^>]*\bhref="([^"]*)"/gi)) {
    const p = studyPathOf(decodeEntities(m[1]));
    if (p && p !== '/study' && p !== currentPath && !(currentPath && currentPath.startsWith(p + '/'))) tocLinks.add(p);
  }
  if (tocLinks.size >= 3) {
    const linkParts = {}, links = [];
    for (const m of root.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)) {
      const p = studyPathOf(decodeEntities(m[1]));
      const text = textOf(m[2]);
      if (!p || !text || linkParts[p] || p === '/study' || p === currentPath ||
          (currentPath && currentPath.startsWith(p + '/'))) continue;
      linkParts[p] = { text, img: cards[p] || '', idx: links.length };
      links.push(p);
    }
    return { doc: false, parts: linkParts, order: links, cards, lang };
  }
  const parts = {}, order = [], seq = {};
  let i = 0, longText = 0;
  const blockRe = /<(p|h1|h2|h3|h4|h5|h6|li|dt|dd|figcaption)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
  for (const m of root.matchAll(blockRe)) {
    const tag = m[1].toLowerCase(), attrs = m[2], inner = m[3];
    if (/<(p|h1|h2|h3|h4|h5|h6|li|dt|dd|figcaption)\b/i.test(inner)) continue;
    const text = textOf(inner);
    if (!text) continue;
    if (text.length >= 40) longText++;
    const idm = attrs.match(/\bid="([^"]*)"/i);
    const id = idm ? idm[1] : ('@seq:' + tag.toUpperCase() + ':' + (seq[tag] = (seq[tag] || 0) + 1));
    if (parts[id]) continue;
    parts[id] = { text, tag, idx: i++ };
    order.push(id);
  }
  if (longText >= 2 || order.length >= 6) {
    /* 제목(h1) 앞의 이동 경로 목록은 본문이 아니다 */
    const h1 = order.findIndex(id => parts[id].tag === 'h1');
    const kept = h1 > 0 ? order.slice(h1) : order;
    const keptParts = {};
    kept.forEach((id, n) => { keptParts[id] = parts[id]; keptParts[id].idx = n; });
    return { doc: true, parts: keptParts, order: kept, cards, lang };
  }
  const linkParts = {}, links = [];
  for (const m of root.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const p = studyPathOf(decodeEntities(m[1]));
    const text = textOf(m[2]);
    if (!p || !text || linkParts[p] || p === '/study' || p === currentPath || (currentPath && currentPath.startsWith(p + '/'))) continue;
    linkParts[p] = { text, img: cards[p] || '', idx: links.length };
    links.push(p);
  }
  return { doc: false, parts: linkParts, order: links, cards, lang };
}

async function fetchPage(p, lang) {
  const url = SITE + p + '?lang=' + lang;
  const r = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LDSMultiScriptures/3.1.10)' },
    redirect: 'follow'
  });
  if (!r.ok) throw new Error(url + ' HTTP ' + r.status);
  return { url, html: await r.text() };
}

function subitemPaths(index) {
  const stored = new Set(Object.keys(index.items || {}));
  const subs = new Set();
  for (const name of fs.readdirSync(OUT)) {
    if (!name.endsWith('.json') || name === 'index.json') continue;
    let item;
    try { item = JSON.parse(fs.readFileSync(path.join(OUT, name), 'utf8')); } catch (e) { continue; }
    if (!DEFAULT_PATHS.includes(item.path)) continue;
    for (const pg of Object.values(item.pages || {})) {
      if (pg.doc) continue;
      for (const p of pg.order || []) if (!stored.has(p) && p !== '/notes') subs.add(p);
    }
  }
  return [...subs].sort();
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const collectedAt = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10); /* 한국 날짜 */
  const indexPath = path.join(OUT, 'index.json');
  let index = { collectedAt, items: {} };
  if (fs.existsSync(indexPath)) {
    try { index = JSON.parse(fs.readFileSync(indexPath, 'utf8')); } catch (e) {}
  }
  index.collectedAt = collectedAt;
  const args = process.argv.slice(2);
  const paths = args.length === 1 && args[0] === 'subitems' ? subitemPaths(index)
    : args.length ? args : DEFAULT_PATHS;
  let ok = 0, failed = 0, bytes = 0;
  async function collectOne(p) {
    const pages = {}, sources = {};
    for (const lang of LANGS) {
      try {
        const { url, html } = await fetchPage(p, lang);
        pages[lang] = parsePage(html, lang, p);
        sources[lang] = url;
      } catch (e) {
        console.error('FAIL', p, lang, e.message);
        failed++;
      }
    }
    if (!Object.keys(pages).length) return;
    const data = { path: p, collectedAt, sources, pages };
    const file = slugOf(p) + '.json';
    const json = JSON.stringify(data);
    fs.writeFileSync(path.join(OUT, file), json);
    bytes += Buffer.byteLength(json);
    index.items[p] = {
      file, collectedAt,
      langs: Object.keys(pages),
      entries: Object.fromEntries(Object.entries(pages).map(([l, pg]) => [l, pg.order.length]))
    };
    ok++;
    console.log('OK', p, Object.entries(pages).map(([l, pg]) =>
      l + ':' + (pg.doc ? 'doc' : 'list') + '/' + pg.order.length).join(' '));
  }
  const queue = paths.slice();
  async function worker() {
    while (queue.length) {
      await collectOne(queue.shift());
      await new Promise(res => setTimeout(res, 120));
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
  fs.writeFileSync(indexPath, JSON.stringify(index, null, 1));
  /* 앱 내장본(assets/library-data.js)도 함께 갱신한다 */
  require('child_process').execFileSync(process.execPath,
    [path.join(__dirname, 'build-library-bundle.cjs')], { stdio: 'inherit' });
  console.log('수집 완료: ' + ok + '개 경로, 실패 ' + failed + '건, 자료 크기 ' +
    Math.round(bytes / 1024) + 'KB, 수집일 ' + collectedAt);
  if (failed && !ok) process.exit(1);
}

if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
module.exports = { parsePage, slugOf, DEFAULT_PATHS };
