/* ============================================================
   3.1.5 기준 최종본 수정 (v3.2.8)
   - 장 말머리·서두·요약: 교회 API 링크로 가져오지 않고
     앱에 미리 저장한 assets/chapter-meta.js(한·영)를 사용
   - 음성: 교회 API로 주소를 찾지 않고 앱에 미리 저장한
     assets/audio-index.js의 장별 음성 목록을 사용.
     한 번 들은 음성은 기기 캐시에 저장해 다음부터 저장본 재생 시도
   - 자료실: 교회 사이트 페이지를 직접 읽어 기본 한글 위·영어 아래,
     설정한 제1 언어 위·제2 언어 아래로 문단별 표시.
     안드로이드 앱은 앱 내부 다리로 직접 접속하고,
     웹은 GitHub에 미리 저장한 자료(library-data/)를 같은 주소에서 읽어
     브라우저 CORS 제한 없이 표시. 저장 자료가 없을 때만 공식 링크 안내
   ============================================================ */
(function () {
  'use strict';
  var SITE = 'https://www.churchofjesuschrist.org';
  var TXT = {
    kor: { lib: '자료실', loading: '교회 공식 사이트에서 불러오는 중...', retry: '다시 시도',
      webNote: '이 자료는 아직 저장되어 있지 않아 웹에서 앱 안에 문단별 두 언어로 불러오지 못했습니다(CORS 제한). 아래 공식 링크에서 제1 언어와 제2 언어를 각각 열어 보세요. 안드로이드 앱에서는 앱 안에서 문단별 두 언어로 표시됩니다.',
      oneLang: '이 자료는 한 언어의 공식 번역만 확인되어, 있는 공식 페이지만 표시합니다.',
      fallbackLang: '설정한 언어의 자료를 불러오지 못해, 그 자리에 한국어·영어 저장 자료로 표시합니다.',
      storedList: '이 자료의 본문을 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요. 아래는 앱에 저장된 목록입니다.',
      noHead: '이 언어의 말머리는 아직 앱에 저장되어 있지 않습니다. 한글·영어 말머리는 저장되어 있습니다.',
      noAudio: '이 언어·장에는 등록된 공식 음원이 없습니다.',
      guide: '경전 안내서',
      installGuide: '설치·사용 안내', },
    eng: { lib: 'Library', loading: 'Loading from the official Church site...', retry: 'Retry',
      webNote: 'This material is not stored yet, so on the web it cannot be loaded inside the app in two languages paragraph by paragraph (CORS limit). Open the official links below for the first and second languages. In the Android app they are shown inside the app.',
      oneLang: 'Only one official translation was found for this material, so only that official page is shown.',
      fallbackLang: 'The set language could not be loaded, so stored Korean/English material is shown in its place.',
      storedList: 'This item could not be loaded. Check your internet connection and try again. Below is the list stored in the app.',
      noHead: 'Headings for this language are not stored in the app yet. Korean and English headings are stored.',
      noAudio: 'No official audio is listed for this language and chapter.',
      guide: 'Guide to the Scriptures',
      installGuide: 'Install & User Guide', },
    jpn: { lib: 'ライブラリー', loading: '教会公式サイトから読み込み中...', retry: '再試行',
      webNote: 'ウェブではブラウザのセキュリティ制限（CORS）のため、教会ページをアプリ内に段落ごと二言語で読み込めません。下の公式リンクで第一言語と第二言語を開いてください。Androidアプリではアプリ内に表示されます。',
      oneLang: 'この資料は一言語の公式翻訳のみ確認できたため、その公式ページだけを表示します。',
      fallbackLang: '設定した言語の資料を読み込めなかったため、その位置に韓国語・英語の保存資料を表示します。',
      storedList: '本文を読み込めませんでした。インターネット接続を確認して、もう一度お試しください。下は保存された一覧です。',
      noHead: 'この言語の見出しはまだアプリに保存されていません。韓国語と英語の見出しは保存されています。',
      noAudio: 'この言語と章には公式音声が登録されていません。',
      guide: '聖典ガイド',
      installGuide: 'インストール・使い方', }
  };
  function ui() { return (window.S && S.st && S.st.ui) || 'kor'; }
  function tx(k) { var l1 = langs()[0]; return (TXT[l1] && TXT[l1][k]) || (TXT[ui()] || TXT.eng)[k] || TXT.eng[k] || k; }
  function esc(s) { return window.eh ? eh(String(s == null ? '' : s)) : String(s == null ? '' : s); }
  /* 기본 한글 위·영어 아래. 설정한 제1·제2 언어를 따르고,
     두 언어가 같으면 한글·영어 쌍으로 돌아간다. */
  function langs() {
    var st = (window.S && S.st) || {};
    var l1 = st.l1 || 'kor';
    var l2 = (st.l2 && st.l2 !== l1) ? st.l2 : (l1 === 'kor' ? 'eng' : 'kor');
    return [l1, l2];
  }
  window.ldsFinalLangs = langs;

  /* ── 미리 저장한 말머리·서두·요약 ── */
  function metaKey(lang, bid, ch) { return lang + '__' + bid + '__' + ch; }
  function bundledMeta(lang, bid, ch) {
    var db = window.LDS_CHAPTER_META || {};
    return db[metaKey(lang, bid, ch)] || null;
  }
  function bundledAudio(lang, bid, ch) {
    var db = window.LDS_AUDIO_INDEX || {};
    return db[metaKey(lang, bid, ch)] || [];
  }
  window.ldsBundledMeta = bundledMeta;
  window.ldsBundledAudio = bundledAudio;
  /* 옛 코드가 교회 API를 부르지 않도록 저장본으로 교체 */
  window.fetchMeta = function (lang, bid, ch) {
    return Promise.resolve(bundledMeta(lang, bid, ch));
  };
  window.renderChHead = function (m1, m2, showL2) {
    var box = document.getElementById('ch-head');
    if (!box) return;
    var pair = langs();
    var first = (m1 && m1.headers) || [], second = (showL2 && m2 && m2.headers) || [];
    var ids = {}, order = [];
    first.forEach(function (h, i) { var id = h.id || 'header' + i; ids[id] = { one: h }; order.push(id); });
    second.forEach(function (h, i) {
      var id = h.id || 'header' + i;
      if (!ids[id]) { ids[id] = {}; order.push(id); }
      ids[id].two = h;
    });
    function para(h, lang, secondary) {
      if (!h || !h.text) return '';
      var fs = (window.S && S.st && S.st.fs) || 16;
      var size = h.tag === 'h1' ? fs + 2 : Math.max(12, fs - 2);
      return '<p lang="' + esc(lang === 'kor' ? 'ko' : lang === 'eng' ? 'en' : lang) +
        '" style="font-size:' + size + 'px;line-height:1.65;text-align:left;color:var(' +
        (secondary ? '--c-l2,var(--fg2)' : '--c-l1,var(--fg)') + ');margin:0 0 10px;' +
        (h.tag === 'h1' ? 'font-weight:700;' : '') + '">' + esc(h.text) + '</p>';
    }
    var out = order.map(function (id) {
      return para(ids[id].one, pair[0], false) + para(ids[id].two, pair[1], true);
    }).join('');
    if (!m1) out = '<p style="font-size:13px;color:var(--fg2)">' + esc(tx('noHead')) + '</p>' + out;
    box.innerHTML = out
      ? '<section aria-label="Chapter heading" style="padding:4px 2px 14px;margin-bottom:12px;border-bottom:1px solid var(--border)">' + out + '</section>'
      : '';
    window._chMeta = { m1: m1, m2: m2, showL2: showL2 };
  };
  window.loadChapterMeta = function () {
    if (!window.S || !S.book) return;
    var pair = langs();
    var m1 = bundledMeta(pair[0], S.book.id, S.ch);
    var m2 = bundledMeta(pair[1], S.book.id, S.ch);
    var two = S.st.sl2 !== false, bid = S.book.id, ch = S.ch;
    window.renderChHead(m1, m2, two);
    /* 한국어·영어 밖의 언어는 말머리도 공식 장 페이지에서 읽는다 */
    if (!m1 || (two && !m2)) {
      Promise.all([m1 || readChapter(pair[0], bid, ch), two ? (m2 || readChapter(pair[1], bid, ch)) : null].map(function (x) {
        return Promise.resolve(x).catch(function () { return null; });
      })).then(function (m) {
        var now = langs();
        if (S.nav === 'cv' && S.book && S.book.id === bid && S.ch === ch && now[0] === pair[0] && now[1] === pair[1] && (m[0] || m[1])) {
          window.renderChHead(m[0], m[1], S.st.sl2 !== false);
        }
      });
    }
    var audio = bundledAudio(pair[0], S.book.id, S.ch);
    if (window.setupAudio) setupAudio({ audio: audio });
    var bar = document.getElementById('audio-box');
    if (bar && !audio.length) {
      bar.innerHTML = '<p style="font-size:13px;color:var(--fg2);margin:0 0 14px">' + esc(tx('noAudio')) + '</p>';
    }
  };

  /* ── 음성: 저장 목록으로 재생, 들은 파일은 기기에 저장 시도 ── */
  var AUDIO_CACHE = 'lds-audio-v1';
  function cacheAudio(url) {
    if (!window.caches || !window.fetch) return;
    caches.open(AUDIO_CACHE).then(function (c) {
      return c.match(url).then(function (hit) {
        if (hit) return null;
        return fetch(url).then(function (r) {
          if (r && r.ok) return c.put(url, r.clone());
          return null;
        });
      });
    }).catch(function () {});
  }
  var oldToggle = window.toggleAudio;
  window.toggleAudio = function () {
    var a = window._audEl;
    if (window.S && S._audUrl && window.caches && (!a || a.paused)) {
      caches.open(AUDIO_CACHE).then(function (c) { return c.match(S._audUrl); }).then(function (hit) {
        if (hit && hit.ok) {
          return hit.blob().then(function (b) {
            var el = window.ensureAudioEl ? ensureAudioEl() : null;
            if (!el) return;
            var obj = URL.createObjectURL(b);
            el.src = obj; el.setAttribute('data-src', S._audUrl);
            el.play().then(function () {
              var btn = document.getElementById('aud-btn'); if (btn) btn.textContent = '⏸';
            }).catch(function () { if (oldToggle) oldToggle(); });
          });
        }
        if (oldToggle) oldToggle();
        cacheAudio(S._audUrl);
        return null;
      }).catch(function () { if (oldToggle) oldToggle(); });
      return;
    }
    if (oldToggle) oldToggle();
  };

  /* ── 경전 본문: 한국어·영어는 앱에 저장된 본문, 그 밖의 언어는 교회 공식 장 페이지 ──
     옛 코드는 교회 API만 불렀다. 앱·데스크탑은 자료실과 같은 직접 읽기로 장 페이지를
     읽고, 웹이나 직접 읽기 실패 때만 옛 API를 시도한다. */
  function chapterPath(bid, ch) {
    var tail = bid === 'od/1' || bid === 'od/2' ? bid : bid + '/' + ch;
    return '/study/scriptures/' + getSecURI(bid) + '/' + tail;
  }
  function parseChapter(html) {
    var tpl = document.createElement('template');
    tpl.innerHTML = html;
    var root = tpl.content.querySelector('article[data-uri]') || tpl.content.querySelector('main');
    if (!root) return { verses: [], headers: [] };
    root.querySelectorAll('script,style,nav,footer,rt,rp,sup,.verse-number,.study-notes,.inlineFootnotes').forEach(function (n) { n.remove(); });
    var verses = [], headers = [];
    root.querySelectorAll('p.verse,p[id],h1,h2').forEach(function (el) {
      var text = cleanText(el), m = /^p(\d+)$/.exec(el.id || '');
      if (!text) return;
      if (m) verses[+m[1] - 1] = text;
      else if (!verses.length) headers.push({ id: el.id || '', tag: el.tagName.toLowerCase(), text: text });
    });
    for (var i = 0; i < verses.length; i++) if (!verses[i]) verses[i] = '';
    return { verses: verses, headers: headers };
  }
  window.ldsParseChapter = parseChapter;
  var chapterCache = {};
  function readChapter(lang, bid, ch) {
    var key = metaKey(lang, bid, ch);
    if (!chapterCache[key]) {
      chapterCache[key] = fetchPageHtml(chapterPath(bid, ch), lang).then(function (html) {
        var c = parseChapter(html);
        if (!c.verses.length) throw new Error('empty');
        return c;
      });
      chapterCache[key].catch(function () { delete chapterCache[key]; });
    }
    return chapterCache[key];
  }
  var apiFetchLang = window.fetchLang;
  window.fetchLang = function (lang, bid, ch) {
    var viaApi = function () { return apiFetchLang ? apiFetchLang(lang, bid, ch) : []; };
    if (isWebEnv() && !window.LDS_LIBRARY_RELAY) return Promise.resolve(viaApi());
    return readChapter(lang, bid, ch).then(function (c) { return c.verses; }).catch(viaApi);
  };
  try { fetchLang = window.fetchLang; } catch (e) {}

  /* ── 자료실: 교회 페이지 직접 읽기 ── */
  var CATEGORIES = [
    ['jesus-christ', '예수 그리스도', 'Jesus Christ', 'イエス・キリスト'],
    ['scriptures', '경전', 'Scriptures', '聖典'],
    ['general-conference', '연차 대회', 'General Conference', '総大会'],
    ['come-follow-me', '와서 나를 따르라', 'Come, Follow Me', 'わたしに従ってきなさい'],
    ['music', '음악', 'Music & Hymns', '音楽・賛美歌'],
    ['handbooks-and-callings', '지침서 및 부름', 'Handbooks and Callings', '手引きと召し'],
    ['magazines', '잡지', 'Magazines & Liahona', '機関誌・リアホナ'],
    ['books-and-lessons', '교재 및 공과', 'Books and Lessons', '書籍とレッスン'],
    ['manual/gospel-topics', '주제 및 질문', 'Topics and Questions', 'トピックと質問'],
    ['church-history', '교회 역사', 'Church History', '教会歴史'],
    ['videos-and-images', '동영상 및 이미지', 'Videos and Images', 'ビデオと画像'],
    ['life-help', '삶을 위한 도움', 'Life Help', '生活の助け'],
    ['children', '어린이', 'Children', '子供'],
    ['youth', '청소년', 'Youth', '青少年'],
    ['adults', '성인', 'Adults', '成人'],
    ['caring-for-those-in-need', '도움이 필요한 사람을 돌봄', 'Caring for Those in Need', '助けを必要とする人を世話する'],
    ['sharing-the-gospel', '복음 나누기', 'Sharing the Gospel', '福音を分かち合う'],
    ['temple-and-family-history', '성전 및 가족 역사', 'Temple and Family History', '神殿・家族歴史'],
    ['archived-content', '파일 저장소에 있는 자료', 'Archived Content', 'アーカイブ資料']
  ];
  function catLabel(c, lang) { return c[lang === 'kor' ? 1 : lang === 'jpn' ? 3 : 2]; }
  function studyPathOf(href) {
    try {
      var u = new URL(href, SITE);
      if (u.origin === SITE && /^\/study(?:\/[a-zA-Z0-9_~-][a-zA-Z0-9_.~-]*)*\/?$/.test(u.pathname)) return u.pathname;
      if (u.origin === SITE && u.pathname === '/notes') return '/notes';
    } catch (e) {}
    return null;
  }
  function fetchPageHtml(path, lang) {
    var direct = SITE + path + '?lang=' + encodeURIComponent(lang);
    /* 데스크탑(Electron)은 메인 프로세스가 교회 페이지를 읽어 준다(CORS 없음).
       file: 주소만으로 안드로이드로 판정하면 데스크탑에서 /library-page 요청이 실패한다. */
    if (window.LDSDesktop && window.LDSDesktop.fetchLibraryPage) {
      return window.LDSDesktop.fetchLibraryPage(path, lang).then(function (html) {
        if (!html) throw new Error('unavailable');
        return html;
      });
    }
    var inApp = !!window.Android ||
      (window.location && (window.location.hostname === 'appassets.androidplatform.net' ||
        (window.location.protocol === 'file:' && !window.LDSDesktop)));
    if (inApp) {
      /* 안드로이드 앱 내부 다리: MainActivity가 교회 페이지를 직접 읽어 돌려준다.
         셸마다 window.Android 다리가 없을 수 있어 앱 주소로도 판정하고,
         가로채기 경로와 맞도록 루트 절대 경로로 요청한다. */
      var local = '/library-page?path=' + encodeURIComponent(path) + '&lang=' + encodeURIComponent(lang);
      /* file: 주소에서는 fetch가 지원되지 않아 XHR로 읽는다 */
      if (window.location.protocol === 'file:') {
        return new Promise(function (resolve, reject) {
          var x = new XMLHttpRequest();
          x.open('GET', local);
          x.onload = function () {
            if ((x.status === 200 || x.status === 0) && x.responseText) resolve(x.responseText);
            else reject(new Error('unavailable'));
          };
          x.onerror = function () { reject(new Error('unavailable')); };
          x.send();
        });
      }
      return fetch(local, { cache: 'no-store' }).then(function (r) {
          if (!r.ok) throw new Error('unavailable');
          return r.text();
        });
    }
    /* 웹 중계 서버가 설정돼 있으면 중계로 읽는다(배포 결정은 Peter 몫, relay/ 참고).
       설정이 없으면 교회 사이트 직접 읽기 → CORS로 막히면 안내+공식 링크. */
    var relay = window.LDS_LIBRARY_RELAY || '';
    if (relay) {
      return fetch(relay.replace(/\/$/, '') + '/?path=' + encodeURIComponent(path) +
        '&lang=' + encodeURIComponent(lang), { cache: 'no-store' }).then(function (r) {
          if (!r.ok) throw new Error('unavailable');
          return r.text();
        });
    }
    return fetch(direct, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('unavailable');
      return r.text();
    });
  }
  /* GitHub 저장 자료 중계: 교회 공식 페이지를 미리 수집해 저장소
     library-data/에 문단 단위로 저장해 두고, 웹은 같은 주소에서 읽는다.
     같은 주소라 브라우저 보안(CORS)에 막히지 않는다.
     수집·갱신은 tools/collect-library.cjs 수동 실행. */
  var storedCache = {};
  function storedSlug(path) { return path.replace(/^\//, '').replace(/\//g, '__') || 'study'; }
  function fetchStoredPage(path, lang) {
    var slug = storedSlug(path);
    if (window.ldsEnsureStored && window.ldsHasStored(slug)) {
      return window.ldsEnsureStored(slug).then(function () {
        var page = window.LDS_LIBRARY_DATA[slug]?.pages?.[lang];
        if (!page) throw new Error('unavailable');
        return page;
      });
    }
    /* 내장본을 먼저 쓴다. 앱(WebView)에서는 fetch 파일 읽기가 막히거나
       서비스 워커에 가로채여 저장 자료가 안 열리는 일이 있었다(실기기 확인).
       스크립트로 내장한 자료는 fetch 없이 바로 읽힌다. */
    var embedded = window.LDS_LIBRARY_DATA && window.LDS_LIBRARY_DATA[storedSlug(path)];
    if (embedded) {
      var ep = embedded.pages && embedded.pages[lang];
      return ep ? Promise.resolve(ep) : Promise.reject(new Error('unavailable'));
    }
    if (!storedCache[path]) {
      storedCache[path] = fetch('library-data/' + storedSlug(path) + '.json')
        .then(function (r) { if (!r.ok) throw new Error('unavailable'); return r.json(); })
        .catch(function () { return null; });
    }
    return storedCache[path].then(function (data) {
      var page = data && data.pages && data.pages[lang];
      if (!page) throw new Error('unavailable');
      return page;
    });
  }
  function isWebEnv() {
    if (window.LDSDesktop) return false;
    if (window.Android) return false;
    return !(window.location && (window.location.hostname === 'appassets.androidplatform.net' ||
      window.location.protocol === 'file:'));
  }
  /* 내용이 실제로 있는 페이지인지 판정한다. 직접 읽기가 성공해도
     본문·목록이 비어 있으면(링크만 남는 화면) 실패로 보고 저장 자료로 넘어간다. */
  /* 이동 경로(자료실·상위 분류·자기 자신)는 카드로 다시 보여 주지 않는다.
     저장 목록 첫머리에 /study와 자기 경로가 들어 있어 중복 표지가 생겼다. */
  function visibleListPaths(page, path) {
    return (page && page.order || []).filter(function (p) {
      return p && p !== '/study' && p !== path && !(path && path.indexOf(p + '/') === 0);
    });
  }
  window.ldsVisibleLibraryPaths = visibleListPaths;
  function usablePage(page, path) {
    if (!page || !page.order || !page.parts) return false;
    if (page.doc) return page.order.length >= 2;
    return visibleListPaths(page, path).length >= 1;
  }
  /* 교재 차례가 링크 없는 글 목록(doc+li)으로 저장된 경우.
     그대로 보여 주면 눌러도 본문으로 넘어가지 않으므로 직접 읽은 링크 목록을 먼저 쓴다. */
  function isStoredTocDoc(page) {
    if (!page || !page.doc) return false;
    var li = page.order.filter(function (id) { return page.parts[id] && page.parts[id].tag === 'li'; }).length;
    var longP = page.order.filter(function (id) {
      var p = page.parts[id]; return p && p.tag === 'p' && p.text.length >= 120;
    }).length;
    return li >= 3 && longP < 2;
  }
  window.ldsIsStoredTocDoc = isStoredTocDoc;
  window.ldsUsableLibraryPage = usablePage;
  /* 저장 자료를 먼저 쓴다(웹·앱·데스크탑 공통). 저장 자료가 없거나 비어 있을 때만
     교회 사이트를 직접 읽고, 직접 읽은 내용도 비어 있으면 실패로 본다.
     공식 링크 안내는 둘 다 없을 때만 나온다. */
  var pageCache = {};
  function loadPage(path, lang) {
    var key = lang + ' ' + path;
    if (!pageCache[key]) {
      pageCache[key] = readPage(path, lang);
      pageCache[key].catch(function () { delete pageCache[key]; });
    }
    return pageCache[key];
  }
  function readPage(path, lang) {
    var toc=window.LDS_TOC && window.LDS_TOC[path];
    if(toc && toc[lang]){
      var parts={},order=[];
      toc[lang].forEach(function(r){parts[r[0]]={text:r[1],img:r[2],sec:r[3]};order.push(r[0]);});
      return Promise.resolve({doc:false,parts:parts,order:order,lang:lang});
    }
    if(toc && (/\/group-\d+$/.test(path)||path==='/study/manual/jesus-the-christ'))return Promise.reject(new Error('unavailable'));
    if(/^\/study\/(general-conference\/\d{4}\/\d{2}\/|manual\/(come-follow-me-for-home-and-church-|jesus-the-christ\/))/.test(path)){
      return fetchPageHtml(path,lang).then(function(html){
        var page=parsePage(html,lang,path);
        if(!usablePage(page,path))throw new Error('empty');
        return page;
      }).catch(function(){return fetchStoredPage(path,lang);});
    }
    return fetchStoredPage(path, lang).then(function (page) {
      if (!usablePage(page, path)) throw new Error('stored-empty');
      if (!isStoredTocDoc(page)) return page;
      return fetchPageHtml(path, lang).then(function (html) {
        var direct = parsePage(html, lang, path);
        return usablePage(direct, path) && !direct.doc ? direct : page;
      }).catch(function () { return page; });
    }).catch(function () {
      return fetchPageHtml(path, lang).then(function (html) {
        var page = parsePage(html, lang, path);
        if (!usablePage(page, path)) throw new Error('direct-empty');
        return page;
      });
    });
  }
  window.ldsLoadLibraryPage = loadPage;
  /* 제1·제2 언어 자리별로 불러온다. 설정 언어를 못 불러오면 그 자리에
     한국어·영어 저장 자료를 대신 넣되, 자리의 순서는 설정 순서를 지킨다.
     이미 표시 중인 언어와 겹치지 않는 저장 언어를 고른다. */
  function loadPageSlot(path, lang, excludeLang) {
    return loadPage(path, lang).then(function (page) {
      return { page: page, lang: lang, fallback: false };
    }).catch(function () {
      var cands = ['kor', 'eng'].filter(function (c) {
        return c !== lang && c !== excludeLang;
      });
      function tryNext(i) {
        if (i >= cands.length) return Promise.resolve(null);
        return fetchStoredPage(path, cands[i]).then(function (page) {
          if (!usablePage(page, path)) throw new Error('stored-empty');
          return { page: page, lang: cands[i], fallback: true };
        }).catch(function () { return tryNext(i + 1); });
      }
      return tryNext(0);
    });
  }
  window.ldsLoadLibrarySlot = loadPageSlot;
  /* 제1 자리부터 차례로 불러와 대체 언어가 서로 겹치지 않게 한다 */
  function loadPagePair(path, pair) {
    if(/^\/study\/manual\/jesus-the-christ(?:\/|$)/.test(path)){
      return loadPage(path,'eng').then(function(page){return [{page:page,lang:'eng'},null];},function(){return [null,null];});
    }
    /* 제2 언어를 꺼 두면 제1 언어만 읽는다 */
    if (window.S && S.st && S.st.sl2 === false) {
      return loadPageSlot(path, pair[0], null).then(function (first) { return [first, null]; });
    }
    /* 두 언어를 동시에 읽기 시작해 기다리는 시간을 줄인다 */
    loadPage(path, pair[1]).catch(function () {});
    return loadPageSlot(path, pair[0], pair[1]).then(function (first) {
      return loadPageSlot(path, pair[1], first && first.lang).then(function (second) {
        return [first, second];
      });
    });
  }
  window.ldsLoadLibraryPair = loadPagePair;
  function imgUrlOf(a) {
    var img = a.querySelector && a.querySelector('img');
    if (!img) return '';
    var src = img.getAttribute('src') || img.getAttribute('data-src') || '';
    if (!src && img.getAttribute('srcset')) src = img.getAttribute('srcset').split(',')[0].trim().split(/\s+/)[0];
    try {
      var u = new URL(src, SITE);
      if (u.protocol === 'https:' &&
          (u.hostname === 'www.churchofjesuschrist.org' ||
           u.hostname === 'assets.churchofjesuschrist.org' ||
           /\.churchofjesuschrist\.org$/.test(u.hostname))) return u.href;
    } catch (e) {}
    return '';
  }
  /* 교회 페이지 해석.
     주의: 교회 사이트는 책 차례를 <nav class="manifest">, 안내서 항목을
     <nav class="index">, 제목을 <article> 안 <header>에 넣는다. nav·header를
     통째로 지우면 차례와 본문이 사라져 "자료 없음·링크만" 화면이 되므로,
     이동 경로(breadcrumbs)와 각주·도구만 지운다. */
  var BLOCKS = 'p,h1,h2,h3,h4,h5,h6,li,dt,dd,figcaption';
  function cleanText(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function parsePage(html, lang, currentPath) {
    var tpl = document.createElement('template');
    tpl.innerHTML = html;
    var main = tpl.content.querySelector('main') || tpl.content;
    var article = main.querySelector('article[data-content-type][data-uri]');
    var root = article || main;
    var videoParts = [];
    root.querySelectorAll('iframe[src],a[href]').forEach(function (el) {
      var src = el.getAttribute('src') || el.getAttribute('href') || '';
      var vm = src.match(/(?:youtube\.com\/(?:embed\/|watch\?v=)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i);
      if (vm) videoParts.push(vm[1]);
    });
    var parts = {}, order = [], links = [], cards = {};
    root.querySelectorAll('nav[data-testid="breadcrumbs"],nav[aria-label],script,style,noscript,form,iframe,svg,.inlineFootnotes,.study-notes,a.note-ref,sup.marker' +
      (article ? '' : ',header,footer'))
      .forEach(function (n) { n.remove(); });
    /* 공식 표지 카드: 교회 페이지의 그림 주소를 그대로 링크로 쓴다(복사 저장 없음) */
    root.querySelectorAll('a[href]').forEach(function (a) {
      var p = studyPathOf(a.getAttribute('href') || '');
      var img = imgUrlOf(a);
      if (p && img && !cards[p]) cards[p] = img;
    });
    function listOf(scope) {
      parts = {}; links = [];
      var sec = '';
      scope.querySelectorAll('.title,a[href]').forEach(function (el) {
        if (el.tagName !== 'A') { if (!el.closest('a')) sec = cleanText(el); return; }
        var p = studyPathOf(el.getAttribute('href') || '');
        var text = cleanText(el.querySelector('[class*="body__title"],.title') || el) || cleanText(el);
        if (!p || !text || parts[p] || p === '/study' || p === currentPath ||
            (currentPath && currentPath.indexOf(p + '/') === 0)) return;
        parts[p] = { text: text, img: cards[p] || '', idx: links.length };
        if (sec) { parts[p].sec = sec; sec = ''; }
        links.push(p);
      });
      return { doc: false, parts: parts, order: links, cards: cards, lang: lang };
    }
    /* 책·대회·안내서의 차례: 눌러서 들어갈 수 있는 목록 */
    var manifest = root.querySelector('nav.manifest,nav[class*="manifest"]');
    if (manifest) return listOf(manifest);
    /* 차례 링크가 많은 교재 첫 화면은 본문이 아니라 눌러 들어가는 목록이다 */
    var tocLinks = {};
    root.querySelectorAll('li a[href]').forEach(function (a) {
      var p = studyPathOf(a.getAttribute('href') || '');
      if (p && p !== '/study' && p !== currentPath &&
          !(currentPath && currentPath.indexOf(p + '/') === 0)) tocLinks[p] = true;
    });
    if (!article && Object.keys(tocLinks).length >= 3) return listOf(root);
    /* 본문 판정: article 안쪽만이 아니라 main 전체의 문단을 모은다.
       옛 판정은 article+p[id]가 없으면 링크 목록으로 떨어져 본문이 안 나왔다. */
    var seq = {}, i = 0, longText = 0;
    root.querySelectorAll(BLOCKS).forEach(function (el) {
      if (el.querySelector(BLOCKS)) return;
      if (el.closest && el.closest('a')) return;
      var text = cleanText(el);
      if (!text) return;
      if (text.length >= 40) longText++;
      var id = el.id || ('@seq:' + el.tagName + ':' + (seq[el.tagName] = (seq[el.tagName] || 0) + 1));
      if (parts[id]) return;
      parts[id] = { text: text, tag: el.tagName.toLowerCase(), idx: i++ };
      order.push(id);
    });
    if ((article && order.length >= 2) || longText >= 2 || order.length >= 6) {
      var poster=tpl.content.querySelector('meta[property="og:image"]');
      var image=poster && poster.getAttribute('content') || '';
      var streams=html.match(/https:\/\/binary-lookup\.churchofjesuschrist\.org\/v1\/assets\/[a-z0-9_-]+\/(?:360|720|1080)\/default\.mp4/gi)||[];
      return {doc:true,parts:parts,order:order,cards:cards,lang:lang,
        poster:/^https:\/\/(?:www|assets)\.churchofjesuschrist\.org\/imgs\//.test(image)?image:'',
        movie:streams.find(x=>x.includes('/720/'))||streams[0],youtube:videoParts[0]};
    }
    return listOf(root);
  }
  window.ldsParseLibraryPage = parsePage;
  /* 두 언어 문단 짝짓기. 교회 페이지는 언어가 달라도 문단 id(p1, title1…)가 같다.
     id가 절반 이상 맞으면 id로, 아니면 순서로 짝짓는다. 한쪽에만 있는 문단도
     버리지 않고 제자리에 넣는다. 결과: [제1 언어 id|null, 제2 언어 id|null] */
  function pairParagraphs(a, b) {
    var rows = [], shared = a.order.filter(function (id) { return b.parts[id]; }).length;
    if (shared * 2 < Math.min(a.order.length, b.order.length)) {
      for (var n = 0; n < Math.max(a.order.length, b.order.length); n++) {
        rows.push([a.order[n] || null, b.order[n] || null]);
      }
      return rows;
    }
    var j = 0;
    a.order.forEach(function (id) {
      if (b.parts[id]) {
        var at = b.order.indexOf(id);
        for (; j < at; j++) if (!a.parts[b.order[j]]) rows.push([null, b.order[j]]);
        if (j === at) j++;
      }
      rows.push([id, b.parts[id] ? id : null]);
    });
    for (; j < b.order.length; j++) if (!a.parts[b.order[j]]) rows.push([null, b.order[j]]);
    return rows;
  }
  window.ldsPairParagraphs = pairParagraphs;
  function catPath(c) { return c[0] === 'notes' ? '/notes' : '/study/' + c[0]; }
  function bindLibCards(scope) {
    if (!scope || !scope.querySelectorAll) return;
    scope.querySelectorAll('img').forEach(function(img){
      img.addEventListener('error',function(){img.hidden=true;},{once:true});
    });
    scope.querySelectorAll('[data-lib-open]').forEach(function (el) {
      el.addEventListener('click', function () {
        window.ldsFinalLibPath(el.getAttribute('data-lib-open'), el.getAttribute('data-lib-name') || '');
      });
    });
    scope.querySelectorAll('[data-video-url]').forEach(function (el) {
      el.addEventListener('click', function () {
        if (window.libGo) libGo('web', el.getAttribute('data-video-url'), el.getAttribute('aria-label') || 'Video');
      });
    });
  }
  function renderLibHome(screen) {
    var pair = langs();
    var h = '<div class="lib-wrap"><div class="lib-grid">';
    CATEGORIES.forEach(function (c, i) {
      /* 표지는 교회 공식 라이브러리 그림을 링크로 불러온다. 제목은 아래에 한 번만. */
      h += '<button type="button" class="lib-card" data-lib-open="' + esc(catPath(c)) +
        '" data-lib-name="' + esc(catLabel(c, pair[0])) + '">' +
        '<span class="lib-cover" data-lib-cover="' + esc(catPath(c)) + '">' +
        '<span class="lib-cover-fallback" aria-hidden="true">✦</span></span>' +
        '<span class="lib-ttl" data-lib-title="' + esc(catPath(c)) + '">' + esc(catLabel(c, pair[0])) + '</span></button>';
    });
    h += '</div></div>';
    screen.innerHTML = h;
    bindLibCards(screen);
    /* 공식 자료실 첫 화면에서 표지 그림 주소를 읽어 각 카드에 넣는다 */
    loadPageSlot('/study', pair[0], null).then(function (slot) {
      var page = slot && slot.page;
      if (!page) throw new Error('unavailable');
      var cards = page.cards || {};
      /* 저장된 이름이 없는 언어는 공식 자료실의 그 언어 이름으로 바꾼다 */
      if (!slot.fallback && !/^(kor|eng|jpn)$/.test(pair[0])) {
        screen.querySelectorAll('[data-lib-title]').forEach(function (el) {
          var part = page.parts[el.getAttribute('data-lib-title')];
          if (part && part.text) el.textContent = part.text;
        });
      }
      screen.querySelectorAll('[data-lib-cover]').forEach(function (box) {
        var img = cards[box.getAttribute('data-lib-cover')];
        if (img) box.innerHTML = '<img loading="lazy" decoding="async" alt="" src="' + esc(img) + '">';
      });
    }).catch(function () {
      /* 웹에서만 안내를 덧붙인다. 앱에서는 분류 목록이 이미 화면에 있으므로
         CORS 안내를 보여 주지 않는다. */
      if (!isWebEnv()) return;
      var note = document.createElement('p');
      note.style.cssText = 'line-height:1.7;margin:14px 2px';
      note.textContent = tx('webNote');
      var wrap = screen.querySelector('.lib-wrap');
      if (wrap) wrap.appendChild(note);
    });
  }
  window.ldsFinalLibOpen = function (i) {
    var c = CATEGORIES[i];
    if (!c) return;
    var path = c[0] === 'notes' ? '/notes' : '/study/' + c[0];
    if (window.libGo) libGo('read', path, catLabel(c, langs()[0]));
  };
  window.ldsFinalLibPath = function (path, title) {
    if (window.libGo) libGo('read', path, title || '');
  };
  /* 내장 자료에 있는 가장 가까운 상위 경로. 앱에서 내장 범위 밖 자료를
     눌러도 링크 안내로 떨어지지 않고 저장된 목록이 열리게 한다. */
  function storedAncestor(path) {
    var data = window.LDS_LIBRARY_DATA || {};
    var p = path;
    while (p && p !== '/') {
      if (data[storedSlug(p)] || window.ldsHasStored?.(storedSlug(p))) return p;
      p = p.replace(/\/[^/]+$/, '');
    }
    return data.study || window.ldsHasStored?.('study') ? '/study' : null;
  }
  window.ldsStoredAncestor = storedAncestor;
  function displayPage(path, tok, screen, stillHere, notice) {
    var pair = langs();
    screen.innerHTML = '<div class="lib-msg">🌐<br>' + esc(tx('loading')) + '</div>';
    loadPagePair(path, pair).then(function (slots) {
      var pages = slots.map(function (slot) { return slot && slot.page; });
      var actual = slots.map(function (slot) { return slot && slot.lang; });
      var fellBack = slots.some(function (slot) { return slot && slot.fallback; });
      if (stillHere ? !stillHere() : (!window.S || S.nav !== 'lib' || S._libTok !== tok)) return;
      var main = pages[0] || pages[1];
      if(path==='/study/jesus-christ' && main && !main.doc){
        var book='/study/manual/jesus-the-christ';
        var eng=window.LDS_LIBRARY_DATA?.['study__jesus-christ'];
        var item=eng?.pages?.eng?.parts[book];
        if(item && !main.parts[book])main=Object.assign({},main,{order:main.order.concat(book),parts:Object.assign({},main.parts,{[book]:item})});
      }
      var other = (pages[0] && pages[1] && pages[1].doc === main.doc) ? pages[1] : null;
      if (!main) {
        /* 앱 안에서는 CORS 안내·링크만 있는 화면을 절대 보여 주지 않는다.
           내장 자료의 상위 목록으로 돌아가 목록·본문이 열리게 한다. */
        if (!isWebEnv()) {
          var anc = storedAncestor(path);
          if (anc && anc !== path) { displayPage(anc, tok, screen, stillHere, tx('storedList')); return; }
          renderLibHome(screen);
          return;
        }
        screen.innerHTML = '<div class="lib-wrap"><p style="line-height:1.7">' + esc(tx('webNote')) + '</p>' +
          '<button class="lib-btn" onclick="renderScreen()">' + esc(tx('retry')) + '</button></div>';
        return;
      }
      var fs = main.doc ? (S.st && S.st.fs) || 16 : 16;
      var h = '<div id="lib-doc"' + (main.doc ? '' : ' data-list="1"') + ' style="font-size:' + fs + 'px">';
      if (notice) h += '<p style="font-size:13px;color:var(--fg2)">' + esc(notice) + '</p>' +
        '<button class="lib-btn" onclick="renderScreen()">' + esc(tx('retry')) + '</button>';
      if (fellBack) h += '<p style="font-size:13px;color:var(--fg2)">' + esc(tx('fallbackLang')) + '</p>';
      if (!other && S.st.sl2 !== false) h += '<p style="font-size:13px;color:var(--fg2)">' + esc(tx('oneLang')) + '</p>';
      if (main.doc) {
        var media=main.youtube||main.movie?main:(other||main);
        var poster=main.poster||media.poster||'';
        if(media.youtube)h+='<iframe class="hero-media" title="YouTube" allowfullscreen src="https://www.youtube-nocookie.com/embed/'+esc(media.youtube)+'"></iframe>';
        else if(media.movie && path.includes('/general-conference/'))h+='<video class="hero-media" controls playsinline preload="none" poster="'+esc(poster)+'" src="'+esc(media.movie)+'"></video>';
        else if(poster && path.includes('come-follow-me'))h+='<img class="hero-media" alt="" src="'+esc(poster)+'">';
        var code = function (l) { return l === 'kor' ? 'ko' : l === 'eng' ? 'en' : l; };
        var mainLang = code(pages[0] ? actual[0] : actual[1]), otherLang = code(actual[1]);
        var rows = other ? pairParagraphs(main, other) : main.order.map(function (id) { return [id, null]; });
        rows.forEach(function (row) {
          var p = row[0] && main.parts[row[0]], q = row[1] && other.parts[row[1]];
          if (p) {
            if (p.video) {
              h += '<button type="button" class="lib-video-card" data-video-url="https://www.youtube.com/embed/' + esc(p.video) + '?autoplay=1"><img loading="lazy" src="https://i.ytimg.com/vi/' + esc(p.video) + '/hqdefault.jpg" alt=""><span class="lib-video-play">▶</span></button>';
              return;
            }
            var tag = /^h[1-6]$/.test(p.tag) ? p.tag : 'p';
            h += '<' + tag + ' lang="' + esc(mainLang) + '">' + esc(p.text) + '</' + tag + '>';
          }
          if (q && !(p && q.text === p.text)) {
            h += '<p class="lib-l2" lang="' + esc(otherLang) + '"' + (p ? '' : ' style="margin-top:0"') + '>' + esc(q.text) + '</p>';
          }
        });
      } else {
        var visible = visibleListPaths(main, path);
        var withImg = visible.filter(function (p) { return main.parts[p].img; });
        var secondTitle = function (p) {
          var q = other && other.parts[p];
          return q && q.text !== main.parts[p].text
            ? '<span style="display:block;color:var(--c-l2,#6B3E1F);font-weight:400;font-size:.9em;margin-top:3px">' + esc(q.text) + '</span>' : '';
        };
        var sectioned = main.order.some(function (p) { return main.parts[p].sec; });
        if(withImg.length && (/come-follow-me|general-conference/.test(path))){
          var section='';
          h+='<div class="lesson-grid">';
          visible.forEach(function(p){
            var item=main.parts[p];
            if(item.sec && section!==item.sec && !path.includes('/group-')){
              section=item.sec;h+='<strong style="grid-column:1/-1">'+esc(section)+'</strong>';
            }
            h+='<button type="button" data-lib-open="'+esc(p)+'" data-lib-name="'+esc(item.text)+'">'+
              (item.img?'<img loading="lazy" alt="" src="'+esc(item.img)+'">':'')+
              '<span>'+esc(item.text)+'</span>'+secondTitle(p)+'</button>';
          });
          h+='</div>';
        } else if (withImg.length >= 3 && !sectioned) {
          h += '<div class="lib-grid">';
          visible.forEach(function (p) {
            h += '<button type="button" class="lib-card" data-lib-open="' + esc(p) +
              '" data-lib-name="' + esc(main.parts[p].text) + '">' +
              '<span class="lib-cover">' + (main.parts[p].img
                ? '<img loading="lazy" decoding="async" alt="" src="' + esc(main.parts[p].img) + '">'
                : '<span class="lib-cover-fallback" aria-hidden="true">✦</span>') + '</span>' +
              '<span class="lib-ttl">' + esc(main.parts[p].text) + secondTitle(p) + '</span></button>';
          });
          h += '</div>';
        } else {
          h += '<div class="lib-toc">';
          visible.forEach(function (p) {
            if (main.parts[p].sec) h += '<div class="lib-toc-h">' + esc(main.parts[p].sec) + '</div>';
            h += '<button type="button" class="lib-toc-r" data-lib-open="' + esc(p) +
              '" data-lib-name="' + esc(main.parts[p].text) + '" style="width:100%;background:transparent;border:none;border-bottom:1px solid var(--border);font:inherit;text-align:left;color:inherit"><span>' + esc(main.parts[p].text) +
              secondTitle(p) + '</span><b>›</b></button>';
          });
          h += '</div>';
        }
      }
      h += '</div>';
      screen.innerHTML = h;
      bindLibCards(screen);
      if (window.ldsApplyScreenZoom) window.ldsApplyScreenZoom();
      screen.scrollTop = 0;
    });
  }
  var prevRender = window.renderScreen;
  /* 제2 언어 켜기·끄기를 자료실·안내서에도 바로 적용 */
  var prevToggleL2 = window.toggleLang2;
  window.toggleLang2 = function () {
    var r = prevToggleL2 && prevToggleL2.apply(this, arguments);
    if (window.S && S.nav !== 'cv' && document.getElementById('lib-doc')) window.renderScreen();
    return r;
  };
  window.renderScreen = function () {
    /* 설정에서 언어를 바꾸면 읽던 장의 본문이 비워진다. 돌아왔을 때 새 언어로 다시 읽는다. */
    if (window.S && S.nav === 'cv' && S.book && !(S.vs.l1 || []).length && !(S.vs.l2 || []).length && !S._cvReload) {
      S._cvReload = true;
      var self = this, args = arguments, bid = S.book.id, ch = S.ch;
      var box = document.getElementById('screen');
      if (box) box.innerHTML = '<div class="lib-msg">🌐<br>' + esc(tx('loading')) + '</div>';
      doLoadCD(bid, ch, function (v1, v2) {
        if (S.nav === 'cv' && S.book && S.book.id === bid && S.ch === ch) {
          S.vs = { l1: v1, l2: v2 };
          window.renderScreen.apply(self, args);
        }
        S._cvReload = false;
      });
      return;
    }
    if (!window.S || S.nav !== 'lib') return prevRender.apply(this, arguments);
    var uri = (S.sp && S.sp.uri) || 'col:/';
    if (/^web:/.test(uri)) {
      if (uri.indexOf('install.html') >= 0) {
        if(window.stopAudio)stopAudio();
        if(window.libCloseFn)libCloseFn();
        S._libTok=(S._libTok||0)+1;
        hideTopBar();
        var scr=document.getElementById('screen');
        if(scr){scr.innerHTML=installGuideHtml();scr.scrollTop=0;}
        return;
      }
      return prevRender.apply(this, arguments);
    }
    if (window.stopAudio) stopAudio();
    if (window.libCloseFn) libCloseFn();
    S._libTok = (S._libTok || 0) + 1;
    var tok = S._libTok;
    var screen = document.getElementById('screen');
    if (!screen) return;
    if (window.showTopBar) showTopBar((S.sp && S.sp.title) || tx('lib'));
    if (/^read:/.test(uri)) { displayPage(uri.slice(5), tok, screen); return; }
    renderLibHome(screen);
    screen.scrollTop = 0;
  };
  try { renderScreen = window.renderScreen; } catch (e) {}
  window.openLibrary = function () {
    if (window.closeSidebar) closeSidebar();
    if (window.libGo) libGo('col', '/', tx('lib'));
  };
  /* 경전 안내서: 옛 교회 API가 막혀 빈 오류 화면이 나오던 것을 교체.
     자료실과 같은 직접 읽기로 공식 페이지를 문단별 두 언어로 연다. */
  /* 안내서는 링크 목록을 거치지 않고 본문이 바로 열린다.
     공식 링크는 불러오기 실패 때만 보조로 나온다(displayPage 실패 화면). */
  var guideTok = 0;
  function openGuideInto(el) {
    if (!el) return;
    var tok = ++guideTok;
    displayPage('/study/scriptures/gs', tok, el, function () {
      return tok === guideTok && document.body.contains(el);
    });
  }
  window.loadGuide = function () {
    openGuideInto(document.getElementById('guide-list'));
  };
  window.loadGuideTopic = function () {
    openGuideInto(document.getElementById('guide-topic-body'));
  };

  /* 설치·사용 안내는 앱에 포함된 HTML과 웹에서 같은 파일을 쓴다. */
  function installGuideHtml() {
    var lang=guideLocales[S.st.l1]||guideLocales[S.st.ui]||"en";
    var theme=['dark','sepia'].includes(S.st.theme)?S.st.theme:'light';
    return '<iframe id="install-guide" title="'+esc(t('guide_doc'))+'" style="display:block;border:0;width:100%;height:100%" src="./install.html#lang='+lang+'&amp;theme='+theme+'"></iframe>';
  }

  /* 소개·정적 페이지 등 옛 API 페이지: 빈 화면 대신 공식 페이지 직접 열기 */
  var prevLoadStatic = window.loadStaticPage;
  window.loadStaticPage = function () {
    var uri = (window.S && S.sp && S.sp.uri) || '';
    if (!uri || uri.indexOf('bundled:') === 0) {
      if (prevLoadStatic) return prevLoadStatic.apply(this, arguments);
      return;
    }
    var area = document.getElementById('sp-body');
    if (!area) return;
    var path = uri.charAt(0) === '/' ? '/study' + uri : '/study/' + uri;
    var tok = ++guideTok;
    displayPage(path, tok, area, function () {
      return tok === guideTok && document.body.contains(area);
    });
  };

  /* 앱 전체 핀치 줌 하나만: 모든 화면에서 두 손가락으로 확대한다.
     저장되는 글자 크기는 읽는 본문(경전 장·자료실 글·안내서 글·소개 글)에만 적용한다.
     홈·책 목록·장 목록·자료실 목록 등의 확대는 그 화면에 있는 동안만 유지되고, 나갔다 오면 기본 크기로 돌아간다.
     화면별 옛 처리는 캡처 단계에서 막아 겹치지 않게 한다. */
  (function pinchAll() {
    var d0 = 0, acc = 0;
    function dist(t) { var x = t[0].clientX - t[1].clientX, y = t[0].clientY - t[1].clientY; return Math.sqrt(x * x + y * y); }
    /* 목록·메뉴 화면의 기본 크기: 글자 크기 기본값(16)일 때의 모양 */
    var LIST_FS = 16;
    var listFs = LIST_FS, listKey = '';
    function screenKey() {
      return [S.nav, S.sid, S.book && S.book.id, S.ch, S.sp && S.sp.uri].join('|');
    }
    function isReading() {
      var doc = document.getElementById('lib-doc');
      if (doc) return !doc.hasAttribute('data-list');
      return !!document.querySelector('#screen #vc, #screen #sp-body, #screen #guide-topic-body');
    }
    /* 본문이면 저장되는 글자 크기를, 목록이면 이 화면에서만 쓰는 크기를 바꾼다 */
    function stepFs(d) {
      if (!isReading()) {
        listFs = Math.max(12, Math.min(50, listFs + d));
      } else {
        var before = S.st.fs || LIST_FS;
        S.st.fs = Math.max(12, Math.min(50, before + d));
        if (window.savST) savST();
        var area = document.getElementById('lib-doc') ? null : document.querySelector('#screen #sp-body, #screen #guide-topic-body');
        if (area) {
          /* 다시 그리면 손가락이 닿은 글이 사라져 핀치가 한 단계에서 끊긴다. 크기만 바꾼다. */
          area.querySelectorAll('p[style*="font-size"]').forEach(function (el) {
            /* 제2 언어 글은 renderStaticArea와 같이 2px 작게, 최소 12px */
            var second = /--c-l2/.test(el.getAttribute('style'));
            var base = function (fs) { return second ? Math.max(12, fs - 2) : fs; };
            el.style.fontSize = (parseFloat(el.style.fontSize) - base(before) + base(S.st.fs)) + 'px';
          });
        } else if (window.applyFsDOM) applyFsDOM();
      }
      applyZoom();
    }
    function applyZoom() {
      var scr = document.getElementById('screen');
      if (!scr || !window.S) return;
      var reading = isReading();
      var fs = reading ? (S.st && S.st.fs) || LIST_FS : listFs;
      document.documentElement.style.setProperty('--lib-fs', fs + 'px');
      var doc = document.getElementById('lib-doc');
      if (doc) doc.style.fontSize = fs + 'px';
      /* 본문은 글자 크기를 직접 바꾸므로 배율을 걸지 않는다(걸면 두 번 커진다). 나머지 화면은 화면 전체 배율로 키운다 */
      scr.style.zoom = (reading || doc || scr.querySelector('#install-guide')) ? '' : String(fs / 18);
    }
    window.ldsApplyScreenZoom = applyZoom;
    var prevRenderAll = window.renderScreen;
    window.renderScreen = function () {
      /* 다른 화면으로 옮겨 가면 목록 확대를 푼다. 같은 화면을 다시 그릴 때는 유지한다. */
      var k = window.S ? screenKey() : '';
      if (k !== listKey) { listKey = k; listFs = LIST_FS; }
      var r = prevRenderAll.apply(this, arguments);
      applyZoom();
      return r;
    };
    try { renderScreen = window.renderScreen; } catch (e) {}
    var prevAdjFs = window.adjFs;
    window.adjFs = function (d) {
      /* 설정의 A-·A+는 본문 글자 크기를 바꾼다 */
      if (!window.S || S.nav === 'settings' || S.nav === 'appearance') { if (prevAdjFs) prevAdjFs(d); return; }
      stepFs(d);
    };
    try { adjFs = window.adjFs; } catch (e) {}
    document.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) { d0 = dist(e.touches); acc = 0; }
    }, { passive: true, capture: true });
    document.addEventListener('touchmove', function (e) {
      if (e.touches.length !== 2 || !d0 || !window.S) return;
      e.preventDefault();
      e.stopPropagation();
      var diff = dist(e.touches) - d0 - acc;
      if (Math.abs(diff) >= 30) {
        var step = diff > 0 ? 1 : -1; acc += step * 30;
        stepFs(step);
      }
    }, { passive: false, capture: true });
    document.addEventListener('touchend', function (e) { if (e.touches.length < 2) d0 = 0; }, { passive: true, capture: true });
    /* 데스크탑·웹: Ctrl+마우스 휠로도 글자 크기 조절 */
    document.addEventListener('wheel', function (e) {
      if (!e.ctrlKey || !window.S) return;
      e.preventDefault();
      stepFs(e.deltaY < 0 ? 1 : -1);
    }, { passive: false, capture: true });
    document.addEventListener('touchcancel', function () { d0 = 0; }, { passive: true, capture: true });
  })();
  window.libOpenWebUrl = function (url) {
    var p = studyPathOf(url);
    if (p) { window.ldsFinalLibPath(p === '/study' ? '/study' : p, ''); return; }
    try {
      if (window.Android && window.Android.openUrl) { window.Android.openUrl(url); return; }
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (e) {}
  };
})();
