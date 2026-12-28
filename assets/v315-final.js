/* ============================================================
   3.1.5 기준 최종본 수정 (v3.1.8)
   - 장 말머리·서두·요약: 교회 API 링크로 가져오지 않고
     앱에 미리 저장한 assets/chapter-meta.js(한·영)를 사용
   - 음성: 교회 API로 주소를 찾지 않고 앱에 미리 저장한
     assets/audio-index.js의 장별 음성 목록을 사용.
     한 번 들은 음성은 기기 캐시에 저장해 다음부터 저장본 재생 시도
   - 자료실: 교회 사이트 페이지를 직접 읽어 기본 한글 위·영어 아래,
     설정한 제1 언어 위·제2 언어 아래로 문단별 표시.
     안드로이드 앱은 앱 내부 다리로 직접 접속하고,
     웹은 브라우저 CORS 제한으로 막힐 수 있어 공식 링크를 함께 제공
   ============================================================ */
(function () {
  'use strict';
  var SITE = 'https://www.churchofjesuschrist.org';
  var TXT = {
    kor: { lib: '자료실', loading: '교회 공식 사이트에서 불러오는 중...', retry: '다시 시도',
      webNote: '웹에서는 브라우저 보안 제한(CORS)으로 교회 페이지를 앱 안에 문단별 두 언어로 불러오지 못했습니다. 아래 공식 링크에서 제1 언어와 제2 언어를 각각 열어 보세요. 안드로이드 앱에서는 앱 안에서 문단별 두 언어로 표시됩니다.',
      oneLang: '이 자료는 한 언어의 공식 번역만 확인되어, 있는 공식 페이지만 표시합니다.',
      noHead: '이 언어의 말머리는 아직 앱에 저장되어 있지 않습니다. 한글·영어 말머리는 저장되어 있습니다.',
      noAudio: '이 언어·장에는 등록된 공식 음원이 없습니다.',
      guide: '경전 안내서', guideOpen: '경전 안내서 열기',
      installGuide: '설치·사용 안내',
      guideNote: '경전 안내서는 교회 공식 사이트 페이지를 직접 읽어 제1 언어 위·제2 언어 아래로 표시합니다. 아래 버튼을 누르세요.' },
    eng: { lib: 'Library', loading: 'Loading from the official Church site...', retry: 'Retry',
      webNote: 'On the web, browser security (CORS) prevents loading Church pages inside the app in two languages paragraph by paragraph. Open the official links below for the first and second languages. In the Android app they are shown inside the app.',
      oneLang: 'Only one official translation was found for this material, so only that official page is shown.',
      noHead: 'Headings for this language are not stored in the app yet. Korean and English headings are stored.',
      noAudio: 'No official audio is listed for this language and chapter.',
      guide: 'Guide to the Scriptures', guideOpen: 'Open Guide to the Scriptures',
      installGuide: 'Install & User Guide',
      guideNote: 'The Guide is read directly from the official Church site and shown with the first language above the second. Tap the button below.' },
    jpn: { lib: 'ライブラリー', loading: '教会公式サイトから読み込み中...', retry: '再試行',
      webNote: 'ウェブではブラウザのセキュリティ制限（CORS）のため、教会ページをアプリ内に段落ごと二言語で読み込めません。下の公式リンクで第一言語と第二言語を開いてください。Androidアプリではアプリ内に表示されます。',
      oneLang: 'この資料は一言語の公式翻訳のみ確認できたため、その公式ページだけを表示します。',
      noHead: 'この言語の見出しはまだアプリに保存されていません。韓国語と英語の見出しは保存されています。',
      noAudio: 'この言語と章には公式音声が登録されていません。',
      guide: '聖典ガイド', guideOpen: '聖典ガイドを開く',
      installGuide: 'インストール・使い方',
      guideNote: '聖典ガイドは教会公式サイトを直接読み、第一言語を上、第二言語を下に表示します。下のボタンを押してください。' }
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
    window.renderChHead(m1, m2, true);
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
    ['archived-content', '파일 저장소에 있는 자료', 'Archived Content', 'アーカイブ資料'],
    ['notes', '노트', 'Notes', 'ノート']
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
    var inApp = !!window.Android ||
      (window.location && (window.location.hostname === 'appassets.androidplatform.net' ||
        window.location.protocol === 'file:'));
    if (inApp) {
      /* 안드로이드 앱 내부 다리: MainActivity가 교회 페이지를 직접 읽어 돌려준다.
         셸마다 window.Android 다리가 없을 수 있어 앱 주소로도 판정하고,
         가로채기 경로와 맞도록 루트 절대 경로로 요청한다. */
      return fetch('/library-page?path=' + encodeURIComponent(path) + '&lang=' + encodeURIComponent(lang),
        { cache: 'no-store' }).then(function (r) {
          if (!r.ok) throw new Error('unavailable');
          return r.text();
        });
    }
    return fetch(direct, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('unavailable');
      return r.text();
    });
  }
  function parsePage(html, lang) {
    var tpl = document.createElement('template');
    tpl.innerHTML = html;
    var root = tpl.content.querySelector('main') || tpl.content;
    var article = root.querySelector('article');
    var parts = {}, order = [], links = [];
    if (article && article.querySelector('p[id],.body-block')) {
      var seq = {}, i = 0;
      article.querySelectorAll('nav,footer,script,style,form,button,iframe,svg,.inlineFootnotes,.study-notes')
        .forEach(function (n) { n.remove(); });
      article.querySelectorAll('p,h1,h2,h3,h4,h5,h6,li,dt,dd,figcaption').forEach(function (el) {
        if (el.querySelector('p,h1,h2,h3,h4,h5,h6,li,dt,dd,figcaption')) return;
        var text = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (!text) return;
        var id = el.id || ('@seq:' + el.tagName + ':' + (seq[el.tagName] = (seq[el.tagName] || 0) + 1));
        if (parts[id]) return;
        parts[id] = { text: text, tag: el.tagName.toLowerCase(), idx: i++ };
        order.push(id);
      });
      return { doc: true, parts: parts, order: order, lang: lang };
    }
    root.querySelectorAll('a[href]').forEach(function (a) {
      var p = studyPathOf(a.getAttribute('href') || '');
      var text = (a.textContent || '').replace(/\s+/g, ' ').trim();
      if (!p || !text || parts[p]) return;
      parts[p] = { text: text, idx: links.length };
      links.push(p);
    });
    return { doc: false, parts: parts, order: links, lang: lang };
  }
  function officialLink(path, lang, label) {
    return '<a href="' + esc(SITE + path + '?lang=' + encodeURIComponent(lang)) +
      '" target="_blank" rel="noopener noreferrer" style="display:block;padding:10px 0;color:var(--c-link,#2F5D62);font-weight:600">' +
      esc(label) + ' (' + esc(lang) + ') ↗</a>';
  }
  function renderLibHome(screen) {
    var pair = langs();
    var h = '<div class="lib-wrap"><div class="lib-grid">';
    CATEGORIES.forEach(function (c, i) {
      h += '<div class="lib-card" onclick="ldsFinalLibOpen(' + i + ')"><div class="lib-cover" ' +
        'style="background:#081D41;color:#E8CF8E;display:flex;align-items:center;justify-content:center;min-height:96px;padding:12px;text-align:center;line-height:1.4">' +
        '<span>' + esc(catLabel(c, pair[0])) +
        '<span style="display:block;font-size:.82em;opacity:.85;margin-top:6px">' + esc(catLabel(c, pair[1])) + '</span></span></div>' +
        '<div class="lib-ttl">' + esc(catLabel(c, pair[0])) + '</div></div>';
    });
    h += '</div>' + officialLink('/study', pair[0], tx('lib')) + officialLink('/study', pair[1], tx('lib')) + '</div>';
    screen.innerHTML = h;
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
  function displayPage(path, tok, screen) {
    var pair = langs();
    screen.innerHTML = '<div class="lib-msg">🌐<br>' + esc(tx('loading')) + '</div>';
    Promise.all(pair.map(function (lang) {
      return fetchPageHtml(path, lang).then(function (html) { return parsePage(html, lang); })
        .catch(function () { return null; });
    })).then(function (pages) {
      if (!window.S || S.nav !== 'lib' || S._libTok !== tok) return;
      var main = pages[0] || pages[1];
      var other = (pages[0] && pages[1] && pages[1].doc === main.doc) ? pages[1] : null;
      if (!main) {
        screen.innerHTML = '<div class="lib-wrap"><p style="line-height:1.7">' + esc(tx('webNote')) + '</p>' +
          officialLink(path, pair[0], tx('lib')) + officialLink(path, pair[1], tx('lib')) +
          '<button class="lib-btn" onclick="renderScreen()">' + esc(tx('retry')) + '</button></div>';
        return;
      }
      var fs = (S.st && S.st.fs) || 16;
      var h = '<div id="lib-doc" style="font-size:' + fs + 'px">';
      if (!other) h += '<p style="font-size:13px;color:var(--fg2)">' + esc(tx('oneLang')) + '</p>';
      if (main.doc) {
        main.order.forEach(function (id) {
          var p = main.parts[id];
          var tag = /^h[1-6]$/.test(p.tag) ? p.tag : 'p';
          h += '<' + tag + ' lang="' + esc(pair[0] === 'kor' ? 'ko' : pair[0] === 'eng' ? 'en' : pair[0]) + '">' + esc(p.text) + '</' + tag + '>';
          var q = other && other.parts[id];
          if (q && q.text !== p.text) {
            h += '<p class="lib-l2" lang="' + esc(pair[1] === 'kor' ? 'ko' : pair[1] === 'eng' ? 'en' : pair[1]) + '">' + esc(q.text) + '</p>';
          }
        });
      } else {
        h += '<div class="lib-toc">';
        main.order.forEach(function (p) {
          if (p === path) return;
          var q = other && other.parts[p];
          h += '<div class="lib-toc-r" onclick="ldsFinalLibPath(\'' + esc(p) + '\')"><span>' + esc(main.parts[p].text) +
            (q && q.text !== main.parts[p].text
              ? '<span style="display:block;color:var(--c-l2,#6B3E1F);font-weight:400;font-size:.9em;margin-top:3px">' + esc(q.text) + '</span>'
              : '') + '</span><b>›</b></div>';
        });
        h += '</div>';
      }
      h += officialLink(path, pair[0], tx('lib')) + officialLink(path, pair[1], tx('lib')) + '</div>';
      screen.innerHTML = h;
      screen.scrollTop = 0;
    });
  }
  var prevRender = window.renderScreen;
  window.renderScreen = function () {
    if (!window.S || S.nav !== 'lib') return prevRender.apply(this, arguments);
    var uri = (S.sp && S.sp.uri) || 'col:/';
    if (/^web:/.test(uri)) {
      /* 설치 안내: APK 자산에 install.html이 빠져 오류 화면이 나오던 것을
         앱 안에 내장한 안내로 표시한다. */
      if (uri.indexOf('install.html') >= 0) {
        var scr = document.getElementById('screen');
        if (window.showTopBar) showTopBar(tx('installGuide'));
        if (scr) { scr.innerHTML = installGuideHtml(); scr.scrollTop = 0; }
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
  function guideHtml() {
    var pair = langs();
    return '<div class="lib-wrap"><p style="line-height:1.7">' + esc(tx('guideNote')) + '</p>' +
      '<button class="lib-btn" onclick="ldsFinalLibPath(\'/study/scriptures/gs\',\'' + esc(tx('guide')) + '\')">' +
      esc(tx('guideOpen')) + '</button>' +
      officialLink('/study/scriptures/gs', pair[0], tx('guide')) +
      officialLink('/study/scriptures/gs', pair[1], tx('guide')) + '</div>';
  }
  window.loadGuide = function () {
    var el = document.getElementById('guide-list');
    if (el) el.innerHTML = guideHtml();
  };
  window.loadGuideTopic = function () {
    var area = document.getElementById('guide-topic-body');
    if (area) area.innerHTML = guideHtml();
  };

  /* 설치·사용 안내 내장본 (외부 파일 없이 앱 안에서 열림) */
  function installGuideHtml() {
    var kor = langs()[0] === 'kor';
    var rows = kor ? [
      ['설치', '다운로드한 APK 파일을 눌러 설치하세요. 안전 경고가 나오면 설치를 허용하세요.'],
      ['경전 읽기', '홈에서 경전을 고르고 책과 장을 누르세요. 기본은 한국어 위·영어 아래로 문단별 표시됩니다.'],
      ['언어 설정', '메뉴의 언어 설정에서 제1 언어와 제2 언어를 바꿀 수 있습니다.'],
      ['글자 크기', '두 손가락으로 오므리고 펴면 모든 화면에서 글자 크기가 바뀝니다. 상단 A-·A+ 버튼도 쓸 수 있습니다.'],
      ['음성 듣기', '장 화면의 재생 버튼을 누르세요. 처음 들을 때는 인터넷이 필요하고, 한 번 들은 음성은 기기에 저장됩니다.'],
      ['자료실', '메뉴의 자료실에서 교회 공식 자료를 제1 언어 위·제2 언어 아래로 볼 수 있습니다.'],
      ['기록', '북마크·노트·형광펜·기록은 이 기기에만 저장됩니다.']
    ] : [
      ['Install', 'Tap the downloaded APK file to install. Allow installation if a safety warning appears.'],
      ['Reading', 'Choose a book of scripture on Home, then a book and chapter. By default Korean is shown above English, paragraph by paragraph.'],
      ['Languages', 'Change the first and second languages in Language settings in the menu.'],
      ['Font size', 'Pinch with two fingers on any screen to change the font size, or use the A- and A+ buttons at the top.'],
      ['Audio', 'Tap play on a chapter screen. The first listen needs internet; audio you have heard is stored on the device.'],
      ['Library', 'Open Library in the menu to read official Church materials with the first language above the second.'],
      ['Records', 'Bookmarks, notes, highlights and history are stored only on this device.']
    ];
    var h = '<div class="lib-wrap" style="line-height:1.7">';
    rows.forEach(function (r) {
      h += '<h3 style="margin:18px 0 6px">' + esc(r[0]) + '</h3><p style="margin:0">' + esc(r[1]) + '</p>';
    });
    return h + '</div>';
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
    var pair = langs();
    area.innerHTML = '<div class="lib-wrap"><p style="line-height:1.7">' + esc(tx('guideNote')) + '</p>' +
      '<button class="lib-btn" onclick="ldsFinalLibPath(\'' + esc(path) + '\')">' + esc(tx('guideOpen')) + '</button>' +
      officialLink(path, pair[0], tx('lib')) + officialLink(path, pair[1], tx('lib')) + '</div>';
  };

  /* 모든 화면 핀치 줌: 본문·자료실·안내서 외 화면(정보 등)에서도 글자 크기 조절 */
  (function pinchAll() {
    var handled = { cv: 1, lib: 1, 'guide-topic': 1, 'static-page': 1 };
    var d0 = 0, acc = 0;
    function dist(t) { var x = t[0].clientX - t[1].clientX, y = t[0].clientY - t[1].clientY; return Math.sqrt(x * x + y * y); }
    function applyZoom() {
      var scr = document.getElementById('screen');
      if (!scr || !window.S) return;
      if (handled[S.nav]) { scr.style.zoom = ''; return; }
      scr.style.zoom = String(((S.st && S.st.fs) || 18) / 18);
    }
    window.ldsApplyScreenZoom = applyZoom;
    var prevRenderAll = window.renderScreen;
    window.renderScreen = function () {
      var r = prevRenderAll.apply(this, arguments);
      applyZoom();
      return r;
    };
    try { renderScreen = window.renderScreen; } catch (e) {}
    document.addEventListener('touchstart', function (e) {
      if (window.S && !handled[S.nav] && e.touches.length === 2) { d0 = dist(e.touches); acc = 0; }
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (!window.S || handled[S.nav] || e.touches.length !== 2 || !d0) return;
      var diff = dist(e.touches) - d0 - acc;
      if (Math.abs(diff) >= 38) {
        var step = diff > 0 ? 1 : -1; acc += step * 38;
        S.st.fs = Math.max(12, Math.min(50, (S.st.fs || 18) + step));
        if (window.savST) savST();
        if (window.applyFsDOM) applyFsDOM();
        applyZoom();
      }
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    document.addEventListener('touchend', function (e) { if (e.touches.length < 2) d0 = 0; }, { passive: true });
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
