/* 3.1.5 기준 최종본 검사: node tests/final-315.test.cjs */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
let failed = 0;
function check(name, ok) {
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name);
  if (!ok) failed++;
}
function read(p) { return fs.readFileSync(path.join(root, p), 'utf8'); }
function exists(p) { return fs.existsSync(path.join(root, p)); }

/* 3.1.5 구성 파일 */
for (const p of ['index.html', 'install.html', 'manifest.webmanifest', 'sw.js',
  'assets/data.js', 'assets/app.js', 'assets/v211.js', 'assets/v212.js',
  'assets/v217.js', 'assets/v300.js', 'assets/v310.js',
  'assets/chapter-meta.js', 'assets/audio-index.js', 'assets/v315-final.js',
  'docs/final-315.md',
  'android/app/src/main/java/com/lds/scripture/MainActivity.java',
  'android/app/src/main/java/com/lds/scripture/LibraryPages.java']) {
  check('exists ' + p, exists(p));
}

/* 이후 기능이 앱 화면에 없음 */
const index = read('index.html');
for (const bad of ['book-collections', 'dead-sea', 'cover-menu', 'study/', 'desktop/', 'preview/']) {
  check('index has no ' + bad, !index.includes(bad));
}
const finalJs = read('assets/v315-final.js');
for (const bad of ['후기성도 저자의 서적', '사해 두루마리', '조셉 스미스역', 'KnoWhy', '성구 익히기']) {
  check('final js has no ' + bad, !finalJs.includes(bad));
}

/* 스크립트 순서: 저장 자료가 최종 수정보다 먼저 */
check('script order meta<audio<final',
  index.indexOf('chapter-meta.js') < index.indexOf('audio-index.js') &&
  index.indexOf('audio-index.js') < index.indexOf('v315-final.js'));

/* 말머리·음성 미리 저장 건수 */
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(read('assets/chapter-meta.js'), sandbox);
vm.runInContext(read('assets/audio-index.js'), sandbox);
const meta = sandbox.window.LDS_CHAPTER_META || {};
const audio = sandbox.window.LDS_AUDIO_INDEX || {};
const metaKeys = Object.keys(meta), audioKeys = Object.keys(audio);
check('chapter meta 3168 entries', metaKeys.length === 3168);
check('chapter meta kor 1584', metaKeys.filter(k => k.startsWith('kor__')).length === 1584);
check('chapter meta eng 1584', metaKeys.filter(k => k.startsWith('eng__')).length === 1584);
check('audio index 1971 entries', audioKeys.length === 1971);
check('audio kor 395', audioKeys.filter(k => k.startsWith('kor__')).length === 395);
check('audio eng 1576', audioKeys.filter(k => k.startsWith('eng__')).length === 1576);
check('meta sample 1-ne 1 kor', !!(meta['kor__1-ne__1'] && meta['kor__1-ne__1'].headers.length));
check('audio sample gen 1 eng', !!(audio['eng__gen__1'] && audio['eng__gen__1'][0].url.includes('.mp3')));

/* 최종 수정 코드는 교회 API를 부르지 않음 */
check('final js does not call church content API',
  !finalJs.includes('language-pages/type/content'));
check('final js uses bundled meta', finalJs.includes('LDS_CHAPTER_META'));
check('final js uses bundled audio', finalJs.includes('LDS_AUDIO_INDEX'));
check('final js caches audio', finalJs.includes('lds-audio-v1'));

/* 자료실 기본 한글·영어, 제1·제2 언어 */
check('library default kor/eng fallback', finalJs.includes("st.l1 || 'kor'") && finalJs.includes("'eng'"));
check('library direct page fetch', finalJs.includes('/library-page?path='));
/* 실기기 오류 회귀: 셸에 window.Android가 없어도 앱 주소로 판정해야 한다 */
check('library detects app by appassets host', finalJs.includes('appassets.androidplatform.net'));
check('library detects app by file protocol', finalJs.includes("window.location.protocol === 'file:'"));
check('library does not rely only on window.Android',
  !/if \(window\.Android\) \{\s*\/\* 안드로이드 앱 내부 다리/.test(finalJs));
/* 안내서: 옛 API 빈 오류 화면 대신 공식 페이지 직접 열기 */
check('guide override opens official page', finalJs.includes("window.loadGuide = function") &&
  finalJs.includes('/study/scriptures/gs'));
check('install guide built in', finalJs.includes('installGuideHtml') && finalJs.includes('설치·사용 안내'));
check('pinch zoom on all screens', finalJs.includes('pinchAll') && finalJs.includes('ldsApplyScreenZoom'));
check('static page old api replaced', finalJs.includes('window.loadStaticPage = function'));
check('bottom bar has no exit X button', !index.includes('onclick="exitApp()"'));
check('guide title korean', finalJs.includes("guide: '경전 안내서'"));
check('final js has no empty guide error', !finalJs.includes('sel_hl_fail'));
check('library web CORS note', finalJs.includes('CORS'));
const mainActivity = read('android/app/src/main/java/com/lds/scripture/MainActivity.java');
check('android library bridge', mainActivity.includes('/library-page') && mainActivity.includes('LibraryPages.read'));
const libraryPages = read('android/app/src/main/java/com/lds/scripture/LibraryPages.java');
check('android reads church site directly',
  libraryPages.includes('https://www.churchofjesuschrist.org') && libraryPages.includes('/study'));

/* 버전 표시 */
check('about version 3.2.12 final', read('assets/v211.js').includes('3.2.12'));
check('about screen shows version large', read('assets/app.js').includes('버전 3.2.12') &&
  index.includes('.about-ver{font-size:21px;font-weight:800'));
check('android version 3.2.12/30212',
  read('android/app/build.gradle').includes("'3.2.12'") &&
  read('android/app/build.gradle').includes("'30212'"));
check('sw caches bundled meta/audio',
  read('sw.js').includes('assets/chapter-meta.js') && read('sw.js').includes('assets/audio-index.js'));
check('readme final note', read('README.md').includes('최종본 안내 (v3.2.8, 3.1.5 기준 재구성)'));

/* v3.1.8 디자인: 표지 파일 참조 그대로, 하단 바 세 개 SVG 아이콘 */
check('cover images still referenced', ['assets/img/logo.png','assets/img/banner.jpg'].every(x=>index.includes(x)));
check('bottom bar three svg icons', (index.match(/class="bbar-btn"/g)||[]).length===3 &&
  (index.match(/class="bbar-btn"[^>]*><svg viewBox="0 0 24 24"/g)||[]).length===3);
check('bottom bar labels menu back home',
  index.includes('aria-label="메뉴"') && index.includes('aria-label="뒤로"') && index.includes('aria-label="홈"'));
check('navy gold palette', index.includes('--primary:#10294f') && index.includes('--gold:#c9a25a'));
check('bar gradient and gold line', index.includes('--bar:linear-gradient') && index.includes('rgba(201,162,90,.55)'));
check('readable verse line height', index.includes('.vt1{line-height:1.68'));
check('focus visible and reduced motion',
  index.includes('button:focus-visible') && index.includes('prefers-reduced-motion'));
check('month groups fall back to bundled kor/eng lists', finalJs.includes('toc && toc[cands[i]] ? loadPage : fetchStoredPage'));
check('retired reading aids no longer lock text size', read('assets/p0-study.js').includes('function retirePrefs()'));
check('no duplicate hy-item border',
  !index.includes('border:none;border-bottom:1px solid var(--border);\n  width:100%'));
check('sw version 3.2.12', read('sw.js').includes('lds-web-v3.2.12-final315'));

/* v3.1.9 실기기 지적 수정 */
check('pinch zoom one app-wide handler', finalJs.includes('앱 전체 핀치 줌 하나만') &&
  finalJs.includes("capture: true") && !finalJs.includes("handled[S.nav]"));
check('pinch zoom applies lib font var', finalJs.includes("setProperty('--lib-fs'"));
check('library covers official image links', finalJs.includes('data-lib-cover') &&
  finalJs.includes('assets.churchofjesuschrist.org') && finalJs.includes("loadPageSlot('/study'"));
check('library title shown once', !finalJs.includes('lib-cover-fallback\'>' + "' + esc(catLabel(c, pair[0])) + '</div>' +"));
check('guide opens body directly', finalJs.includes('openGuideInto') &&
  !finalJs.includes('guideOpen'));
check('body detection not article-only', finalJs.includes('longText >= 2'));
check('bottom bar 3.1.5 height 52px, compact landscape layout', index.includes('#app{--top-h:56px;--nav-h:52px}') && index.includes('--nav-h:48px') &&
  index.replace(/\r/g,'').includes('#bottom-bar{\n  display:flex;align-items:center;height:var(--nav-h);') &&
  !index.includes('safe-area-inset-bottom), 10px'));
const previewPages = read('preview/v3.3.0/android/app/src/main/java/com/lds/scripture/LibraryPages.java');
check('preview shell follows church redirects', previewPages.includes('getHeaderField("Location")') &&
  previewPages.includes('GZIPInputStream') && previewPages.includes('User-Agent'));
check('android shell follows church redirects', libraryPages.includes('getHeaderField("Location")') &&
  libraryPages.includes('GZIPInputStream'));
check('shell allows notes path', previewPages.includes('"/notes".equals(path)'));
check('audit doc 319', exists('docs/final-audit-319.md'));

/* 웹·앱·데스크탑 표시 점검 */
const desktopMain = read('desktop/main.cjs');
const desktopPreload = read('desktop/preload.cjs');
check('desktop shell loads final root assets', desktopMain.includes("path.join(resolveWebRoot(app), 'index.html')"));
check('desktop library bridge main fetch', desktopMain.includes("ipcMain.handle('lds:library-page'") &&
  desktopMain.includes('www.churchofjesuschrist.org'));
check('desktop preload exposes fetchLibraryPage', desktopPreload.includes('fetchLibraryPage') &&
  desktopPreload.includes("version: '3.2.8'"));
check('desktop not misdetected as android', finalJs.includes('window.LDSDesktop.fetchLibraryPage') &&
  finalJs.includes("!window.LDSDesktop"));
check('web relay hook present', finalJs.includes('LDS_LIBRARY_RELAY'));
check('web lib home failure note', finalJs.includes("note.textContent = tx('webNote')"));
/* v3.2.4 실기기 회귀: 다리 없는 셸에서도 앱 판정, 하단 바 안전영역 제거,
   앱 안 CORS 안내 금지, 내장 범위 밖은 상위 목록으로 */
const v310 = read('assets/v310.js');
check('app detected by appassets/file without bridge',
  v310.includes("location.hostname === 'appassets.androidplatform.net'") &&
  v310.includes("location.protocol === 'file:'"));
check('bottom bar safe-area space only on iPhone',
  (v310.match(/#bottom-bar\{/g) || []).length === 1 && v310.includes("(IS_IOS ? '#bottom-bar{"));
check('old service worker removed in app before web-only return',
  v310.indexOf('unregister') > 0 && v310.indexOf('unregister') < v310.indexOf('if(!IS_WEB) return;'));
check('page parser keeps nav contents and article header',
  finalJs.includes('nav[class*="manifest"]') && !finalJs.includes("'nav,header,footer"));
/* 기본 글꼴: 프리텐다드 내장, 사용자가 고른 글꼴 우선 */
const appJs = read('assets/app.js');
check('pretendard bundled and default',
  exists('assets/fonts/Pretendard-Regular.woff2') && exists('assets/fonts/Pretendard-Bold.woff2') &&
  exists('assets/fonts/Pretendard-LICENSE.txt') && appJs.includes("ff:'pre'"));
check('library notes category removed (not stored)', !finalJs.includes("['notes', '노트'"));
check('app never shows CORS note, falls back to stored list',
  finalJs.includes('storedAncestor') && finalJs.includes('앱 안에서는 CORS 안내') &&
  finalJs.includes("if (!isWebEnv()) return;"));
/* v3.2.8: 왼쪽 메뉴 구역·아이콘, 자료실 중복 카드 제거, 교재 차례 링크 */
check('sidebar grouped professional menu',
  index.includes('class="sb-sec">읽기') && index.includes('class="sb-sec">내 기록') &&
  index.includes('class="sb-sec">설정') && !index.includes('class="sb-foot"') &&
  (index.match(/class="sb-icon"><svg/g) || []).length >= 9);
check('library duplicate breadcrumb cards filtered',
  finalJs.includes('visibleListPaths') && finalJs.includes("p !== '/study'") &&
  read('tools/collect-library.cjs').includes("p === '/study'"));
check('library toc doc uses direct link list',
  finalJs.includes('isStoredTocDoc') && finalJs.includes('nav[class*="manifest"]') &&
  read('tools/collect-library.cjs').includes('tocLinks'));
check('library cards are buttons with titles',
  finalJs.includes('data-lib-open') && finalJs.includes('bindLibCards'));
check('ctrl wheel font size', finalJs.includes("addEventListener('wheel'") && finalJs.includes('e.ctrlKey'));
check('relay server code prepared', exists('relay/worker.js') && exists('relay/README.md'));
check('audit doc platforms', exists('docs/final-audit-platforms.md'));


/* v3.2.0 GitHub 저장 자료 중계: 웹 자료실·안내서가 저장 자료를 읽는다 */
check('library stored data index exists', exists('library-data/index.json'));
check('test web bundle excludes in-progress study data', !exists('../lds-final-web-check/study/data'));
check('library collect tool exists', exists('tools/collect-library.cjs'));
check('library relay doc exists', exists('docs/library-github-relay.md'));
const libIndex = JSON.parse(read('library-data/index.json'));
const libPaths = Object.keys(libIndex.items || {});
check('library stored major and subitem paths', libPaths.length >= 400);
check('library stored guide and home',
  libPaths.includes('/study/scriptures/gs') && libPaths.includes('/study'));
check('library stored major categories',
  ['/study/jesus-christ','/study/scriptures','/study/general-conference',
   '/study/come-follow-me','/study/music','/study/magazines',
   '/study/manual/gospel-topics','/study/temple-and-family-history']
   .every(p => libPaths.includes(p)));
check('library stored kor and eng', libPaths.filter(p =>
  libIndex.items[p].langs.includes('kor') && libIndex.items[p].langs.includes('eng')).length >= 400);
check('library stored subitems under categories',
  libPaths.includes('/study/manual/gospel-topics/faith-in-jesus-christ') &&
  libPaths.includes('/study/books-and-lessons/seminary') &&
  libPaths.includes('/study/manual/gospel-principles'));
const guideData = JSON.parse(read('library-data/study__scriptures__gs.json'));
check('guide stored with source and date',
  guideData.sources.kor.includes('churchofjesuschrist.org/study/scriptures/gs') &&
  guideData.sources.eng.includes('lang=eng') && !!guideData.collectedAt);
check('guide stored paragraphs kor/eng',
  guideData.pages.kor.order.length > 100 && guideData.pages.eng.order.length > 100);
const studyData = JSON.parse(read('library-data/study.json'));
check('library home stored official covers',
  Object.keys(studyData.pages.kor.cards).length >= 15);
check('final js reads stored library data', finalJs.includes('fetchStoredPage'));
check('stored data embedded as script, no fetch needed',
  exists('assets/library-data.js') && exists('tools/build-library-bundle.cjs') &&
  index.indexOf('library-data.js') < index.indexOf('v315-final.js') &&
  finalJs.includes('window.LDS_LIBRARY_DATA'));
check('no service worker inside app webview',
  read('assets/v310.js').includes('inAppEnv') &&
  read('assets/v310.js').includes('unregister'));
check('sync entries include library-data',
  read('preview/v3.3.0/sync-android-web.cjs').includes("'library-data'"));
check('stored data first on every platform',
  finalJs.includes('저장 자료를 먼저 쓴다') && finalJs.includes('usablePage'));
check('collect tool manual only scope',
  read('tools/collect-library.cjs').includes('수동 실행 전용') &&
  read('tools/collect-library.cjs').includes('/study/scriptures/gs'));
check('v3.2.0 test final record',
  read('README.md').includes('현재 기능 기준 테스트·최종 버전') &&
  read('CHANGELOG.md').includes('이후 업그레이드가'));

/* 실행 검사: 직접 읽기가 실패하거나 비어 있어도 저장 자료로 본문이 열리는지 실제로 돌려 본다.
   앱 주소(appassets)로 흉내 내고, /library-page 직접 읽기는 실패하게 만든다. */
async function runLibraryExecutionChecks() {
  const guideJson = JSON.parse(read('library-data/study__scriptures__gs.json'));
  const jesusJson = JSON.parse(read('library-data/study__jesus-christ.json'));
  function makeCtx(fetchImpl, st) {
    const win = {
      location: { hostname: 'appassets.androidplatform.net', protocol: 'https:' },
      S: { st: Object.assign({ l1: 'kor', l2: 'eng', fs: 18 }, st || {}), nav: 'lib' },
      addEventListener() {}
    };
    const doc = {
      addEventListener() {},
      getElementById() { return null; },
      createElement() {
        return { innerHTML: '', content: { querySelector() { return null; },
          querySelectorAll() { return []; } } };
      },
      documentElement: { style: { setProperty() {} } },
      body: { contains() { return true; } }
    };
    const ctx = { window: win, S: win.S, document: doc, fetch: fetchImpl, console, URL, Promise, setTimeout };
    ctx.globalThis = ctx;
    vm.createContext(ctx);
    vm.runInContext(finalJs, ctx);
    return win;
  }
  /* 1) 직접 읽기 실패 + 저장 자료 있음 -> 안내서 본문 문단이 열려야 한다 */
  const win1 = makeCtx(function (url) {
    if (String(url).indexOf('/library-page') >= 0) return Promise.reject(new Error('direct failed'));
    if (String(url).indexOf('study__scriptures__gs.json') >= 0)
      return Promise.resolve({ ok: true, json: () => Promise.resolve(guideJson) });
    if (String(url).indexOf('study__jesus-christ.json') >= 0)
      return Promise.resolve({ ok: true, json: () => Promise.resolve(jesusJson) });
    return Promise.resolve({ ok: false, json: () => Promise.reject(new Error('404')) });
  });
  const guide = await win1.ldsLoadLibraryPage('/study/scriptures/gs', 'kor');
  check('exec: guide opens stored paragraphs when direct fails',
    guide.doc === false && guide.order.length > 900 &&
    guide.parts['/study/scriptures/gs/poor'].text.includes('가난한 자'));
  const cat = await win1.ldsLoadLibraryPage('/study/jesus-christ', 'kor');
  check('exec: library category opens stored list when direct fails',
    cat.doc === false && cat.order.filter(p => p !== '/study/jesus-christ').length >= 2);
  /* 2) 저장 자료 없음 + 직접 읽기가 빈 화면(링크만) -> 실패로 떨어져야 한다 */
  const win2 = makeCtx(function (url) {
    if (String(url).indexOf('/library-page') >= 0)
      return Promise.resolve({ ok: true, text: () => Promise.resolve('<html><body></body></html>') });
    return Promise.resolve({ ok: false, json: () => Promise.reject(new Error('404')) });
  });
  let rejected = false;
  try { await win2.ldsLoadLibraryPage('/study/scriptures/gs', 'kor'); }
  catch (e) { rejected = true; }
  check('exec: empty direct page is not treated as success', rejected);
  /* 3) 제1·제2 언어 순서: 영어 위·한국어 아래 설정이면 그 순서로 열려야 한다 */
  const win3 = makeCtx(function (url) {
    if (String(url).indexOf('/library-page') >= 0) return Promise.reject(new Error('direct failed'));
    if (String(url).indexOf('study__scriptures__gs.json') >= 0)
      return Promise.resolve({ ok: true, json: () => Promise.resolve(guideJson) });
    return Promise.resolve({ ok: false, json: () => Promise.reject(new Error('404')) });
  }, { l1: 'eng', l2: 'kor' });
  const pair3 = await win3.ldsLoadLibraryPair('/study/scriptures/gs', win3.ldsFinalLangs());
  check('exec: first/second language order eng above kor',
    pair3[0].lang === 'eng' && pair3[1].lang === 'kor' &&
    pair3[0].page.parts['/study/scriptures/gs/poor'].text === 'Poor' &&
    pair3[1].page.parts['/study/scriptures/gs/poor'].text.includes('가난한 자'));
  /* 4) 설정 언어가 저장 자료에 없으면 그 자리에 한국어·영어 저장 자료로 대체, 순서 유지 */
  const win4 = makeCtx(function (url) {
    if (String(url).indexOf('/library-page') >= 0) return Promise.reject(new Error('direct failed'));
    if (String(url).indexOf('study__scriptures__gs.json') >= 0)
      return Promise.resolve({ ok: true, json: () => Promise.resolve(guideJson) });
    return Promise.resolve({ ok: false, json: () => Promise.reject(new Error('404')) });
  }, { l1: 'jpn', l2: 'kor' });
  const pair4 = await win4.ldsLoadLibraryPair('/study/scriptures/gs', win4.ldsFinalLangs());
  check('exec: unavailable first language falls back in its slot',
    pair4[0].fallback === true && pair4[0].lang === 'eng' && pair4[1].lang === 'kor');
  const win5 = makeCtx(function (url) {
    if (String(url).indexOf('/library-page') >= 0) return Promise.reject(new Error('direct failed'));
    if (String(url).indexOf('study__scriptures__gs.json') >= 0)
      return Promise.resolve({ ok: true, json: () => Promise.resolve(guideJson) });
    return Promise.resolve({ ok: false, json: () => Promise.reject(new Error('404')) });
  }, { l1: 'spa', l2: 'fra' });
  const pair5 = await win5.ldsLoadLibraryPair('/study/scriptures/gs', win5.ldsFinalLangs());
  check('exec: both set languages unavailable falls back kor above eng',
    pair5[0].lang === 'kor' && pair5[1].lang === 'eng' &&
    pair5[0].fallback === true && pair5[1].fallback === true);
  /* 5) 앱 조건: fetch가 전부 막혀도(file 주소·인터넷 없음·직접 읽기 실패)
        내장 스크립트 자료로 안내서·자료실 첫 화면·분류가 열려야 한다 */
  const win6 = makeCtx(function () { return Promise.reject(new Error('fetch blocked')); });
  for (const part of ['assets/library-data.js', 'assets/library-data-2.js',
    'assets/library-data-3.js', 'assets/library-data-4.js'])
    new Function('window', read(part))(win6);
  const g6 = await win6.ldsLoadLibraryPair('/study/scriptures/gs', win6.ldsFinalLangs());
  check('exec: guide opens from embedded data with fetch blocked',
    g6[0].lang === 'kor' && g6[1].lang === 'eng' &&
    g6[0].page.doc === false && g6[0].page.order.length > 900 &&
    g6[0].page.order.filter(p => g6[1].page.parts[p]).length > 900);
  /* 문단 짝짓기: id가 같으면 id로, 한쪽에만 있는 문단도 버리지 않는다 */
  const pg = ids => ({ order: ids, parts: Object.fromEntries(ids.map(i => [i, { text: i, tag: 'p' }])) });
  const j = x => JSON.stringify(x);
  check('exec: paragraphs pair by id and keep extras',
    j(win6.ldsPairParagraphs(pg(['t', 'p1', 'p3']), pg(['t', 'p1', 'p2', 'p3', 'p4']))) ===
    j([['t', 't'], ['p1', 'p1'], [null, 'p2'], ['p3', 'p3'], [null, 'p4']]));
  check('exec: paragraphs pair by order when ids differ',
    j(win6.ldsPairParagraphs(pg(['a', 'b']), pg(['x', 'y', 'z']))) ===
    j([['a', 'x'], ['b', 'y'], [null, 'z']]));
  const home6 = await win6.ldsLoadLibraryPage('/study', 'kor');
  check('exec: library home opens from embedded data with fetch blocked',
    home6.order.filter(p => p !== '/study').length >= 10 &&
    Object.keys(home6.cards || {}).length >= 15);
  check('exec: stored ancestor for out-of-range item',
    win6.ldsStoredAncestor('/study/general-conference/2025/10/some-talk') === '/study/general-conference/2025/10' &&
    win6.ldsStoredAncestor('/notes') === '/study' &&
    win6.ldsStoredAncestor('/study/scriptures/gs') === '/study/scriptures/gs');
  const anc6 = await win6.ldsLoadLibraryPage(win6.ldsStoredAncestor('/study/music/hymns-for-home-and-church/1'), 'kor');
  check('exec: out-of-range item opens stored section list with fetch blocked',
    anc6.order.filter(p => p !== '/study/music/hymns-for-home-and-church').length >= 2);
  const cat6 = await win6.ldsLoadLibraryPair('/study/jesus-christ', win6.ldsFinalLangs());
  check('exec: library category opens both languages with fetch blocked',
    !!cat6[0].page && !!cat6[1].page &&
    cat6[0].page.order.filter(p => p !== '/study/jesus-christ').length >= 2);
  /* v3.2.6: 분류 아래 하위 항목 본문이 직접 읽기 실패에도 내장 자료로 열린다 */
  const sub6 = await win6.ldsLoadLibraryPair(
    '/study/manual/gospel-topics/faith-in-jesus-christ', win6.ldsFinalLangs());
  check('exec: library subitem body opens both languages with fetch blocked',
    sub6[0].lang === 'kor' && sub6[1].lang === 'eng' &&
    sub6[0].page.doc === true && sub6[1].page.doc === true &&
    sub6[0].page.order.length >= 2 && sub6[1].page.order.length >= 2);
  /* v3.2.9 실행: 이동 경로 중복 카드가 목록에서 빠진다 */
  const child6 = await win6.ldsLoadLibraryPage('/study/children', 'kor');
  const vis6 = win6.ldsVisibleLibraryPaths(child6, '/study/children');
  check('exec: library breadcrumb duplicate cards removed',
    !vis6.includes('/study') && !vis6.includes('/study/children') && vis6.length >= 3);
  check('exec: stored toc doc detected',
    win6.ldsIsStoredTocDoc({ doc: true, order: ['a','b','c'],
      parts: { a:{tag:'li',text:'1과'}, b:{tag:'li',text:'2과'}, c:{tag:'li',text:'3과'} } }) === true);
  const subList6 = await win6.ldsLoadLibraryPair(
    '/study/books-and-lessons/seminary', win6.ldsFinalLangs());
  check('exec: library subitem list opens both languages with fetch blocked',
    !!subList6[0].page && !!subList6[1].page &&
    subList6[0].page.order.length >= 2 && subList6[1].page.order.length >= 2);
}
/* v3.2.8: 이전 작업 복원 — 공부 기록·성구 익히기·검색 개선·단축키.
   KnoWhy·Evidence와 서적 모음은 최종본에 넣지 않는다. */
for (const p of ['assets/doctrinal-mastery.js', 'assets/search-core.js',
  'assets/search-update.js', 'assets/p0-study.js', 'assets/memorize.js',
  'assets/platform.js', 'docs/version-comparison-328.md']) {
  check('restored exists ' + p, exists(p));
  check('index loads ' + p, p.startsWith('docs/') || index.includes(p));
  check('sw caches ' + p, p.startsWith('docs/') || read('sw.js').includes(p));
}
check('simplified sidebar and settings backup',
  !index.includes('id="p0-sb"') && index.includes('id="mem-sb"') &&
  !read('assets/v217.js').includes('addSidebar(') && appJs.includes('id="restore-file"'));
check('home has no recent list', !appJs.includes("buildGuideCard():'')+rc"));
check('search has no study hub link', !read('assets/search-update.js').includes('study/index'));
check('comparison doc lists excluded with reasons',
  read('docs/version-comparison-328.md').includes('넣지 않은 것과 이유') &&
  read('docs/version-comparison-328.md').includes('KnoWhy'));
/* 실행 검사: 복원 모듈이 실제로 동작하는지 돌려 본다 */
const dmSandbox = { window: {} };
vm.createContext(dmSandbox);
vm.runInContext(read('assets/doctrinal-mastery.js'), dmSandbox);
const dm = dmSandbox.window.DoctrinalMastery;
check('exec: doctrinal mastery 96 entries', !!dm && dm.entries.length === 96);
const searchCore = require(path.join(root, 'assets/search-core.js'));
check('exec: search parse phrase and words',
  JSON.stringify(searchCore.parse('"eternal life" 신앙')) ===
  JSON.stringify(['eternal life', '신앙']));
check('exec: search matches all terms',
  searchCore.matches('신앙과 소망과 사랑', ['신앙', '사랑']) &&
  !searchCore.matches('신앙과 소망', ['신앙', '사랑']));
const p0 = require(path.join(root, 'assets/p0-study.js'));
const p0State = { bm: [{ k: '1-ne__1__7', bid: '1-ne', ch: 1, vn: 7 }],
  hl: { '1-ne__1__7': 'y' }, nt: { '1-ne__1__7': { text: '메모' } } };
const p0Records = p0.collectRecords(p0State, {});
check('exec: study records collect bookmark highlight note',
  p0Records.length === 1 && p0Records[0].bookmark &&
  p0Records[0].highlight === 'y' && p0Records[0].note === '메모');
const p0Imported = p0.importJSON({ bm: [], hl: {}, nt: {} }, {},
  p0.exportJSON(p0State, {}));
check('exec: study records json export import merges',
  !!p0Imported && p0Imported.imported >= 1 &&
  p0Imported.state.bm.length === 1);
const mem = require(path.join(root, 'assets/memorize.js'));
check('exec: memorize module loads', !!mem && typeof mem === 'object');

runLibraryExecutionChecks().then(function () {
  if (failed) { console.error(failed + ' checks failed'); process.exit(1); }
  console.log('All final-315 checks passed');
}).catch(function (e) {
  console.error('execution checks error', e);
  process.exit(1);
});
