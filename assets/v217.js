/* ============================================================
   LDS 다국어 경전 v2.17 — 교회 자료실(라이브러리) 모듈
   - 경전 이외 라이브러리: 항상 교회 공식 사이트에서 실시간으로 불러옴 (로컬 저장 없음)
   - 분류 → 하위 분류 → 항목 → 목차 → 문서 (표지·타이틀 이미지는 웹 이미지 그대로)
   - 문서(교재·책·와서 나를 따르라·잡지 기사 등): 웹 본문 구조 그대로 + 문단마다 주언어/보조언어
   - 찬송가(곡 페이지)·사이트 페이지: 교회 웹페이지를 앱 안에 그대로 표시 (가사/악보/음원 웹 방식)
   - 영상: 웹 본문의 영상 그대로 (인터넷 연결 사용)
   - 언어: 교회 공식 사이트 지원 언어 전체 (154개)
   ============================================================ */
(function(){
  'use strict';
  var API = 'https://www.churchofjesuschrist.org/study/api/v3/language-pages/type/';
  var SITE = 'https://www.churchofjesuschrist.org';

  /* ── 교회 공식 지원 언어 (languages API 기준, 154개) ── */
  var CH_LANGS = [["kor","한국어"],["eng","English"],["orm","Afaan Oromoo"],["afr","Afrikaans"],["ase","American Sign Language"],["asf","Auslan"],["aym","Aymar Aru"],["ind","Bahasa Indonesia"],["msa","Bahasa Melayu"],["bam","Bamanankan"],["tzo","Bats'i k'op"],["bik","Bikol"],["bis","Bislama"],["bfi","British Sign Language"],["cak","Cakchiquel"],["cat","Català"],["ceb","Cebuano"],["cha","Chamoru"],["nya","Chichewa"],["cym","Cymraeg"],["dan","Dansk"],["deu","Deutsch"],["nav","Diné bizaad"],["cuk","Dulegaya"],["est","Eesti"],["efi","Efik"],["guz","EkeGusii"],["spa","Español"],["eus","Euskera"],["ton","Faka-Tonga"],["fat","Fante"],["hif","Fiji Hindi"],["chk","Fosun Chuuk"],["fra","Français"],["rtm","Fäeag Rotųam"],["fon","Fɔngbè"],["smo","Gagana Samoa"],["tvl","gana Tuvalu"],["grn","Guaraní (Avañe'ẽ)"],["hil","Hiligaynon"],["hmn","Hmoob"],["hrv","Hrvatski"],["ibb","Ibibio"],["bem","Icibemba"],["ibo","Igbo"],["ilo","Ilokano"],["nbl","isiNdebele"],["xho","isiXhosa"],["zul","isiZulu"],["ita","Italiano"],["iba","Jaku Iban"],["kos","Kahs Kosrae"],["mah","Kajin Majōl"],["qvi","Kichwa"],["kam","Kikamba"],["kin","Kinyarwanda"],["gil","Kiribati"],["swa","Kiswahili"],["hat","Kreyòl Ayisyen"],["kea","Kriol, Crioulo"],["lav","Latviešu"],["lit","Lietuvių"],["lin","Lingála"],["lug","Luganda"],["ltz","Lëtzebuergesch"],["yua","maayaʼ tʼàan"],["hun","Magyar"],["pon","Mahsen en Pohnpei"],["mlg","Malagasy"],["mlt","Malti"],["mam","Mam"],["meu","Motu"],["rar","Māori Kuki Airani"],["apw","Ndee biyáti’"],["nld","Nederlands"],["bla","Nitsi’powahsin"],["cag","Nivacle"],["nor","Norsk"],["pau","Palauan"],["pam","Pampango"],["pag","Pangasinan"],["pap","Papiamento"],["pol","Polski"],["por","Português (Brasil)"],["ept","Português (Europeu)"],["quh","Qhichwa Boliviamanta"],["quc","Quiché"],["kek","Q’eqchi’"],["tah","Reo Tahiti"],["ron","Română"],["nso","sePêdi"],["sot","Sesotho"],["tsn","Setswana"],["sna","Shona"],["alb","Shqip"],["ssw","siSwati"],["slk","Slovenčina"],["slv","Slovenščina"],["fin","Suomi"],["swe","Svenska"],["tgl","Tagalog"],["mri","Te Reo Māori"],["yap","Thin Nu Wa'ab"],["vie","Tiếng Việt"],["tpi","Tok Pisin"],["lua","Tshiluba"],["twi","Twi"],["tur","Türkçe"],["niu","Vagahau Niue"],["fij","Vosa vakaviti"],["war","Waray Waray"],["quz","Yunkay Quechua"],["yor","Èdè Yorùbá"],["isl","íslenska"],["sto","Îethka (Yethka)"],["ces","Česky"],["haw","ʻŌlelo Hawaiʻi"],["ell","Ελληνικά"],["bel","Беларуская"],["bul","Български"],["mkd","Македонски"],["mon","Монгол"],["rus","Русский"],["srp","Српски"],["ukr","Українська"],["kaz","Қазақ"],["hyw","արեւմտահայերէն"],["hye","Հայերեն"],["urd","اردو"],["ara","العربية"],["pes","فارسی"],["ckb","کوردی سۆرانی"],["nep","नेपाली"],["mar","मराठी‎"],["hin","हिन्दी"],["ben","বাংলা"],["guj","ગુજરાત"],["tam","தமிழ்"],["tel","తెలుగు"],["kan","ಕನ್ನಡ"],["mal","മലയാളം"],["sin","සිංහල"],["tha","ภาษาไทย"],["lao","ພາສາລາວ"],["ksw","ကညီလံာ်ခီၣ်ထံ"],["mya","ဗမာစာ"],["kat","ქართული"],["amh","አማርኛ"],["khm","ភាសាខ្មែរ"],["jpn","日本語"],["cmn-Latn","漢語拼音"],["zhs","简体中文 - 普通话"],["zho","繁體中文 - 國語"],["yue","繁體中文 - 廣東話"]];
  try{
    var prev = {};
    (window.LANGS || []).forEach(function(l){ prev[l.c] = l; });
    window.LANGS = CH_LANGS.map(function(x){
      var o = prev[x[0]];
      return { c: x[0], n: (o && o.n) || x[1], bundled: !!(o && o.bundled) };
    });
    LANGS = window.LANGS; // eslint-disable-line no-undef
  }catch(e){}

  /* ── UI 문자열 ── */
  var T = {
    kor: { lib:'자료실', lib_desc:'예수 그리스도 후기성도 교회 공식 자료실', na:'이 언어로 제공되지 않는 자료입니다',
           net:'인터넷 연결이 필요합니다', load:'교회 공식 사이트에서 불러오는 중...', contents:'목차', retry:'다시 시도',
           note:'주석', close:'닫기', online:'온라인 · 교회 공식 사이트' },
    eng: { lib:'Library', lib_desc:'Official Gospel Library of The Church of Jesus Christ of Latter-day Saints', na:'This content is not available in this language',
           net:'Internet connection required', load:'Loading from the official Church site...', contents:'Contents', retry:'Retry',
           note:'Footnote', close:'Close', online:'Online · Official Church site' },
    jpn: { lib:'ライブラリー', lib_desc:'末日聖徒イエス・キリスト教会 公式ライブラリー', na:'この言語では提供されていない資料です',
           net:'インターネット接続が必要です', load:'教会公式サイトから読み込み中...', contents:'目次', retry:'再試行',
           note:'脚注', close:'閉じる', online:'オンライン · 教会公式サイト' }
  };
  function tt(k){ var u = (window.S && S.st && S.st.ui) || 'kor'; return (T[u] || T.eng)[k] || T.eng[k] || k; }
  try{ ['kor','eng','jpn'].forEach(function(u){ if(window.UI_STRINGS && UI_STRINGS[u]) UI_STRINGS[u].library = T[u].lib; }); }catch(e){}

  function st(){ return (window.S && S.st) || {}; }
  function L1(){ return st().l1 || 'kor'; }
  function L2(){ return st().l2 || 'eng'; }
  function dual(){ var s = st(); return !!(s.sl2 && s.l2 && s.l2 !== s.l1); }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function norm(s){ return String(s || '').replace(/\s+/g,' ').trim(); }

  /* ── 데이터 요청 (메모리 캐시만 사용, 저장하지 않음) ── */
  var MC = {}, MCK = [];
  function getJ(kind, lang, uri){
    var url = API + kind + '?lang=' + encodeURIComponent(lang) + '&uri=' + encodeURIComponent(uri);
    if(MC[url]) return Promise.resolve(MC[url]);
    return new Promise(function(res, rej){
      xhrJson(url, function(d){
        MC[url] = d; MCK.push(url); if(MCK.length > 60) delete MC[MCK.shift()];
        res(d);
      }, function(e){ rej(e || new Error('network')); });
    });
  }
  function is404(e){ return e && /HTTP 404/.test(e.message || ''); }

  /* ── 스타일 ── */
  function injectCss(){
    if(document.getElementById('lib217-css')) return;
    var css =
      '.lib-wrap{padding:10px 12px 28px;font-family:var(--lib-ff,inherit)}' +
      '.lib-crumb{font-size:calc(var(--lib-fs,18px)*.62);color:var(--fg3);padding:2px 2px 8px;line-height:1.5}' +
      '.lib-crumb span{cursor:pointer;color:var(--c-link,#2F5D62);font-weight:600}' +
      '.lib-sec{font-size:calc(var(--lib-fs,18px)*.76);font-weight:700;color:var(--c-l1,#1F2D4D);margin:16px 2px 8px;letter-spacing:.2px}' +
      '.lib-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 10px;align-items:start}' +
      '@media(min-width:600px){.lib-grid{grid-template-columns:repeat(4,1fr)}}' +
      '.lib-card{cursor:pointer;display:flex;flex-direction:column;gap:6px;min-width:0}' +
      '.lib-card:active{opacity:.6}' +
      '.lib-cover{width:100%;border-radius:8px;overflow:hidden;background:var(--bg2);border:1px solid var(--border);line-height:0}' +
      '.lib-cover img{width:100%;height:auto;object-fit:contain;display:block}' +
      '.lib-ttl{font-size:calc(var(--lib-fs,18px)*.7);line-height:1.35;color:var(--c-link,#2F5D62);font-weight:600;text-align:left;word-break:keep-all;overflow-wrap:anywhere}' +
      '.lib-msg{padding:60px 20px;text-align:center;color:var(--fg3);font-size:calc(var(--lib-fs,18px)*.8);line-height:1.7}' +
      '.lib-btn{margin-top:14px;background:var(--primary);color:#fff;border:none;border-radius:8px;padding:8px 18px;font-size:13px}' +
      '.lib-toc{margin:6px 0 14px;font-family:var(--lib-ff,inherit)}' +
      '.lib-toc-h{font-size:calc(var(--lib-fs,18px)*.76);font-weight:700;color:var(--c-l1,#1F2D4D);margin:14px 2px 6px}' +
      '.lib-toc-r{display:flex;align-items:center;padding:12px 6px;border-bottom:1px solid var(--border);cursor:pointer;color:var(--c-link,#2F5D62);font-weight:600;font-size:calc(var(--lib-fs,18px)*.86);line-height:1.4}' +
      '.lib-toc-r:active{background:var(--bg2)}' +
      '.lib-toc-r span{flex:1}.lib-toc-r b{color:var(--fg3);font-weight:400;margin-left:8px}' +
      '#lib-doc{padding:12px 14px 40px;color:var(--c-l1,#1F2D4D);font-family:var(--lib-ff,inherit);font-size:var(--lib-fs,18px);line-height:1.7;text-align:left;word-break:keep-all;overflow-wrap:break-word;-webkit-user-select:text;user-select:text}' +
      '#lib-doc img{max-width:100%;height:auto;border-radius:6px}' +
      '#lib-doc img.headshot{width:96px;height:96px;object-fit:cover;border-radius:50%}' +
      '#lib-doc figure{margin:14px 0}#lib-doc figcaption{font-size:.85em;color:var(--c-l1,#1F2D4D);margin-top:6px}' +
      '#lib-doc video{width:100%;height:auto;background:#000;border-radius:8px}' +
      '#lib-doc h1,#lib-doc h2,#lib-doc h3,#lib-doc h4{line-height:1.35;margin:1.1em 0 .45em;color:var(--c-l1,#1F2D4D)}' +
      '#lib-doc h1{font-size:1.45em}#lib-doc h2{font-size:1.25em}#lib-doc h3{font-size:1.1em}' +
      '#lib-doc p{margin:0 0 .8em}#lib-doc ul,#lib-doc ol{padding-left:1.3em;margin:0 0 .8em}' +
      '#lib-doc li{margin:.25em 0}#lib-doc a{color:var(--c-link,#2F5D62);font-weight:600;text-decoration:none}' +
      '#lib-doc a.note-ref{font-size:.75em;vertical-align:super;line-height:0;padding:0 1px}' +
      '#lib-doc .title-number{color:var(--c-l1,#1F2D4D);opacity:.75;font-size:.9em}#lib-doc .kicker{color:var(--c-l1,#1F2D4D);font-size:1.03em;font-weight:500}' +
      '#lib-doc .intro,#lib-doc .subtitle{color:var(--c-l1,#1F2D4D)}' +
      '#lib-doc .author-name{font-weight:700}#lib-doc .author-role{color:var(--c-l1,#1F2D4D);font-size:.9em}' +
      '#lib-doc blockquote{margin:.6em 0 .9em;padding:.2em 0 .2em .9em;border-left:3px solid var(--accent);color:var(--c-l1,#1F2D4D)}' +
      '#lib-doc aside,#lib-doc .for-teacher,#lib-doc .aside{background:var(--bg2);border-radius:8px;padding:10px 12px;margin:12px 0}' +
      '#lib-doc table{border-collapse:collapse;max-width:100%}#lib-doc td,#lib-doc th{border:1px solid var(--border);padding:4px 6px}' +
      '#lib-doc .lib-l2{color:var(--c-l2,#6B3E1F);margin-top:-.45em}#lib-doc .lib-l2 *{color:inherit}#lib-doc .lib-l2 a{color:var(--c-link,#2F5D62)}' +
      '#lib-doc h1+.lib-l2,#lib-doc h2+.lib-l2,#lib-doc h3+.lib-l2,#lib-doc h4+.lib-l2{font-weight:700;margin:0 0 .6em}' +
      '#lib-doc li .lib-l2{display:block;margin-top:.2em}' +
      '.lib-web{display:block;width:100%;border:0;background:#fff}' +
      '#lib-fn-bg{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:300;display:flex;align-items:flex-end;justify-content:center}' +
      '#lib-fn{background:var(--bg);color:var(--c-l1,#1F2D4D);font-family:var(--lib-ff,inherit);width:100%;max-width:640px;max-height:60vh;overflow:auto;border-radius:16px 16px 0 0;padding:16px 18px 22px;line-height:1.65;font-size:calc(var(--lib-fs,18px)*.86)}' +
      '#lib-fn .h{display:flex;align-items:center;margin-bottom:8px;font-weight:700;color:var(--fg2);font-size:13px}' +
      '#lib-fn .h span{flex:1}#lib-fn button{background:var(--bg2);border:1px solid var(--border);color:var(--fg);border-radius:6px;padding:4px 10px;font-size:12px}' +
      '#lib-fn a{color:var(--c-link,#2F5D62);font-weight:600}' +
      '.lib-home{margin:4px 14px 14px;border-radius:14px;overflow:hidden;cursor:pointer;background:var(--primary);color:#fff;display:flex;align-items:center;gap:14px;padding:16px}' +
      '.lib-home:active{opacity:.75}.lib-home .i{font-size:30px}.lib-home .t{font-size:16px;font-weight:700}.lib-home .d{font-size:12px;opacity:.8;margin-top:3px;line-height:1.4}';
    var s = document.createElement('style'); s.id = 'lib217-css'; s.textContent = css;
    document.head.appendChild(s);
  }

  /* ── 화면 상태: S.sp.uri = '<종류>:<값>'  (col | item | doc | web) ── */
  function spParse(){
    var u = (S.sp && S.sp.uri) || 'col:/';
    var i = u.indexOf(':');
    if(i < 0 || !/^(col|item|doc|web)$/.test(u.slice(0, i))) return { k:'col', v:'/' };
    return { k:u.slice(0, i), v:u.slice(i + 1) };
  }
  function libGo(kind, v, title){ navTo('lib', { sp:{ uri: kind + ':' + v, title: title || '' } }); }
  window.libGo = libGo;
  window.openLibrary = function(){ if(window.closeSidebar) closeSidebar(); libGo('col', '/', tt('lib')); };

  /* ── 링크 분류 ── */
  function classify(href){
    if(!href) return null;
    href = String(href).replace(/&amp;/g, '&');
    if(href.charAt(0) === '#') return { t:'hash', id:href.slice(1) };
    if(/^(mailto|tel|sms):/i.test(href)) return { t:'ext', url:href };
    var a;
    try{ a = new URL(href, SITE + '/study/'); }catch(e){ return null; }
    if(!/^https?:$/.test(a.protocol)) return { t:'ext', url:a.href };
    if(!/(^|\.)churchofjesuschrist\.org$/i.test(a.hostname)) return { t:'ext', url:a.href };
    var p = a.pathname;
    if(a.hostname.toLowerCase() === 'www.churchofjesuschrist.org' && (p === '/study' || p.indexOf('/study/') === 0)){
      var uri = p.slice(6) || '/';
      var id = a.searchParams.get('id') || (a.hash ? a.hash.slice(1) : '');
      return { t:'study', uri:uri, id:id, url:a.href };
    }
    return { t:'site', url:a.href };
  }
  function isSong(uri){
    return /^\/music\/[^\/]+\/[^\/]+/.test(uri) || /^\/manual\/(hymns|childrens-songbook)\/[^\/]+/.test(uri);
  }
  function webUrl(url){
    try{ var a = new URL(url); a.searchParams.set('lang', L1()); return a.href; }catch(e){ return url; }
  }
  function openExt(url){
    try{ if(window.Android && window.Android.openUrl){ window.Android.openUrl(url); return; } }catch(e){}
    try{ window.open(url, '_blank'); }catch(e){}
  }
  function openScripture(seg, ch, id){
    var secs = window.SCRIPTURE_SECTIONS || [], sec = null, bk = null;
    for(var i = 0; i < secs.length && !bk; i++){
      var b = (secs[i].books || []).filter(function(x){ return x.id === seg; })[0];
      if(b){ sec = secs[i]; bk = b; }
    }
    if(!bk) return false;
    var vn = (id && /^p\d+$/.test(id)) ? parseInt(id.slice(1), 10) : 0;
    doLoadCD(bk.id, ch, function(v1, v2){
      S.vs = { l1:v1, l2:v2 };
      navTo('cv', { sid:sec.id, book:bk, ch:ch });
      if(vn && window.scrollToVerse) setTimeout(function(){ scrollToVerse(vn, true); }, 450);
    });
    return true;
  }
  function routeStudy(uri, id, title){
    var m = uri.match(/^\/scriptures\/(?:ot|nt|bofm|dc-testament|pgp)\/([^\/]+)\/(\d+)/);
    if(m && openScripture(m[1], parseInt(m[2], 10), id)) return;
    if(isSong(uri)){ libGo('web', webUrl(SITE + '/study' + uri), title); return; }
    libGo('doc', uri + (id ? '#' + id : ''), title);
  }
  window.libOpenWebUrl = function(url){
    var r = classify(url);
    if(!r) return;
    if(r.t === 'study') routeStudy(r.uri, r.id, '');
    else if(r.t === 'site') libGo('web', r.url, '');
    else if(r.t === 'ext') openExt(r.url);
  };

  /* ── 공통 UI ── */
  function sc(){ return document.getElementById('screen'); }
  function setVars(){
    var r = document.documentElement.style;
    r.setProperty('--lib-fs', (st().fs || 18) + 'px');
    try{ r.setProperty('--lib-ff', window.getFontCss ? getFontCss() : 'inherit'); }catch(e){}
  }
  function setTitle(t){
    if(S.sp) S.sp.title = t || S.sp.title;
    var e = document.getElementById('top-bar-title'); if(e) e.textContent = (S.sp && S.sp.title) || tt('lib');
  }
  function loadingHtml(){ return '<div class="lib-msg">🌐<br>' + esc(tt('load')) + '</div>'; }
  function showMsg(key){
    var s = sc(); if(!s) return;
    s.innerHTML = '<div class="lib-msg">' + (key === 'na' ? '📭' : '📶') + '<br>' + esc(tt(key)) +
      (key === 'net' ? '<br><button class="lib-btn" onclick="renderScreen()">' + esc(tt('retry')) + '</button>' : '') + '</div>';
  }
  function current(tok){ return window.S && S.nav === 'lib' && S._libTok === tok; }
  function pickImg(e){
    var ss = e.srcset || '';
    if(ss){
      var best = null;
      ss.split(',').forEach(function(p){
        var m = p.trim().match(/^(\S+)\s+(\d+)w$/);
        if(m){ var w = +m[2]; if(!best || (w >= 250 && (best.w < 250 || w < best.w)) || (best.w < 250 && w > best.w)) best = { u:m[1], w:w }; }
      });
      if(best) return best.u;
    }
    return e.src || '';
  }

  /* ── 1) 분류(컬렉션) 화면 ── */
  function renderCol(uri, tok){
    getJ('dynamic', L1(), uri).then(function(d){
      if(!current(tok)) return;
      var c = d && d.collection;
      if(!c){ // 분류가 아니면 항목으로 처리
        if(d && (d.toc || d.content)) return renderItemData(uri, d, tok);
        return showMsg('na');
      }
      setTitle(c.title);
      var ents = [];
      var fb = (c.fallbackEntryImage && c.fallbackEntryImage.src) || '';
      var h = '<div class="lib-wrap">';
      var bc = (c.breadCrumbs || []).slice(0, -1);
      if(bc.length){
        h += '<div class="lib-crumb">' + bc.map(function(b){
          ents.push({ type:'collection', uri:b.uri, title:b.title });
          return '<span onclick="libE(' + (ents.length - 1) + ')">' + esc(b.title) + '</span>';
        }).join(' › ') + '</div>';
      }
      var any = false;
      (c.sections || []).forEach(function(sec){
        var list = (sec.entries || []).filter(function(e){ return !e.secure && (e.type === 'collection' || e.type === 'item') && e.uri; });
        if(!list.length) return;
        any = true;
        if(sec.title) h += '<div class="lib-sec">' + esc(sec.title) + '</div>';
        h += '<div class="lib-grid">';
        list.forEach(function(e){
          ents.push(e);
          var img = pickImg(e) || fb;
          h += '<div class="lib-card" onclick="libE(' + (ents.length - 1) + ')"><div class="lib-cover">' +
               (img ? '<img loading="lazy" src="' + esc(img) + '" alt="" onerror="this.style.visibility=\'hidden\'">' : '') +
               '</div><div class="lib-ttl">' + esc(e.title) + '</div></div>';
        });
        h += '</div>';
      });
      h += '</div>';
      window._libEnts = ents;
      if(!any) return showMsg('na');
      sc().innerHTML = h;
    }).catch(function(e){ if(current(tok)) showMsg(is404(e) ? 'na' : 'net'); });
  }
  window.libE = function(i){
    var e = (window._libEnts || [])[i]; if(!e) return;
    if(e.type === 'collection'){ libGo('col', e.uri, e.title); return; }
    if(isSong(e.uri)){ libGo('web', webUrl(SITE + '/study' + e.uri), e.title); return; }
    libGo('item', e.uri, e.title);
  };

  /* ── 2) 항목(교재·잡지 호·찬송가집·영상 모음 등): 목차 페이지 ── */
  function renderItem(uri, tok){
    getJ('dynamic', L1(), uri).then(function(d){
      if(!current(tok)) return;
      if(d && d.collection) return renderCol(uri, tok);
      renderItemData(uri, d, tok);
    }).catch(function(e){ if(current(tok)) showMsg(is404(e) ? 'na' : 'net'); });
  }
  function tocHtml(toc){
    var rows = [];
    function walk(entries){
      (entries || []).forEach(function(x){
        if(x.content && x.content.uri){ rows.push({ u:x.content.uri, t:x.content.title }); }
        else if(x.section){ rows.push({ h:x.section.title }); walk(x.section.entries); }
      });
    }
    walk(toc.entries);
    var ents = window._libToc = [];
    return '<div class="lib-toc">' + rows.map(function(r){
      if(r.h) return r.h ? '<div class="lib-toc-h">' + esc(r.h) + '</div>' : '';
      ents.push(r);
      return '<div class="lib-toc-r" onclick="libT(' + (ents.length - 1) + ')"><span>' + esc(r.t) + '</span><b>›</b></div>';
    }).join('') + '</div>';
  }
  window.libT = function(i){ var r = (window._libToc || [])[i]; if(r) routeStudy(r.u, '', r.t); };
  function renderItemData(uri, d, tok){
    var toc = (d && d.toc) || null, page = (d && d.content) || null;
    if(toc && toc.secure) return showMsg('na');
    if(toc && toc.title) setTitle(toc.title);
    var hasOwnToc = !!(toc && toc.entries && toc.entries[0] && toc.entries[0].content && toc.entries[0].content.uri === toc.uri);
    if(page && page.content && page.content.body && hasOwnToc){
      // 웹과 동일한 목차 페이지(표지·타이틀 이미지 포함)를 문서로 표시
      return renderDocData(page.uri || uri, page, tok, '');
    }
    if(toc && toc.entries && toc.entries.length){
      sc().innerHTML = '<div class="lib-wrap">' + tocHtml(toc) + '</div>';
      return;
    }
    if(page && page.content && page.content.body) return renderDocData(page.uri || uri, page, tok, '');
    showMsg('na');
  }

  /* ── 3) 문서: 웹 본문 구조 그대로 + 문단마다 주언어/보조언어 ── */
  function renderDoc(v, tok){
    var hi = v.indexOf('#'), uri = hi >= 0 ? v.slice(0, hi) : v, anchor = hi >= 0 ? v.slice(hi + 1) : '';
    getJ('content', L1(), uri).then(function(p1){
      if(!current(tok)) return;
      if(!p1 || !p1.content || !p1.content.body) return renderItem(uri, tok);
      renderDocData(uri, p1, tok, anchor);
    }).catch(function(e){
      if(!current(tok)) return;
      if(is404(e)) return renderItem(uri, tok);  // 분류·항목 주소일 수 있음
      showMsg('net');
    });
  }
  var LEAF = 'p,h1,h2,h3,h4,h5,h6,li,dt,dd';
  function interleave(box, box2){
    var map = {};
    box2.querySelectorAll('[id]').forEach(function(e){ map[e.id] = e; });
    var leaves = [].slice.call(box.querySelectorAll(LEAF)).filter(function(el){ return el.id && !el.querySelector(LEAF); });
    leaves.forEach(function(el){
      var o = map[el.id]; if(!o) return;
      if(o.closest && o.closest('figure') && o.querySelector('img,video')) return;
      var tx = norm(o.textContent); if(!tx || tx === norm(el.textContent)) return;
      var cl = o.cloneNode(true);
      cl.removeAttribute('id');
      cl.querySelectorAll('[id]').forEach(function(x){ x.removeAttribute('id'); });
      cl.querySelectorAll('img,video,picture,audio,figure,source').forEach(function(x){ x.remove(); });
      cl.querySelectorAll('a.note-ref').forEach(function(x){ x.remove(); });
      var tag = el.tagName.toLowerCase();
      if(tag === 'li' || tag === 'dt' || tag === 'dd'){
        var dv = document.createElement('span'); dv.className = 'lib-l2'; dv.innerHTML = cl.innerHTML;
        el.appendChild(dv);
      }else if(/^h[1-6]$/.test(tag)){
        var hd = document.createElement('div'); hd.className = 'lib-l2'; hd.innerHTML = cl.innerHTML;
        el.parentNode.insertBefore(hd, el.nextSibling);
      }else{
        cl.className = (cl.className ? cl.className + ' ' : '') + 'lib-l2';
        el.parentNode.insertBefore(cl, el.nextSibling);
      }
    });
  }
  function clean(box){
    box.querySelectorAll('iframe').forEach(function(frame){
      var src=frame.getAttribute('src')||'';
      var m=src.match(/(?:youtube\.com\/(?:embed\/|watch\?v=)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i);
      if(!m) return;
      var id=m[1], card=document.createElement('button');
      card.type='button'; card.className='lib-video-card';
      card.setAttribute('data-video-url','https://www.youtube.com/embed/'+id+'?autoplay=1');
      card.innerHTML='<img loading="lazy" src="https://i.ytimg.com/vi/'+id+'/hqdefault.jpg" alt=""><span class="lib-video-play">▶</span>';
      frame.parentNode.replaceChild(card,frame);
      card.addEventListener('click',function(){ renderWeb(card.getAttribute('data-video-url')); });
    });
    box.querySelectorAll('script,noscript,link,meta').forEach(function(e){ e.remove(); });
    box.querySelectorAll('img').forEach(function(im){ im.setAttribute('loading', 'lazy'); im.removeAttribute('width'); im.removeAttribute('height'); });
    box.querySelectorAll('video').forEach(function(v){ v.setAttribute('playsinline', ''); v.setAttribute('controls', 'controls'); v.setAttribute('preload', 'metadata'); });
  }
  function renderDocData(uri, p1, tok, anchor){
    var title = (p1.meta && p1.meta.title) || '';
    setTitle(title);
    var need2 = dual();
    var p2prom = need2 ? getJ('content', L2(), uri).catch(function(){ return null; }) : Promise.resolve(null);
    p2prom.then(function(p2){
      if(!current(tok)) return;
      var box = document.createElement('div');
      box.id = 'lib-doc';
      box.innerHTML = p1.content.body;
      clean(box);
      if(p2 && p2.content && p2.content.body){
        var b2 = document.createElement('div'); b2.innerHTML = p2.content.body;
        interleave(box, b2);
      }
      window._libFn = (p1.content && p1.content.footnotes) || {};
      window._libDocUri = uri;
      var s = sc(); s.innerHTML = ''; s.appendChild(box);
      box.addEventListener('click', onDocClick);
      if(anchor) setTimeout(function(){ scrollToId(anchor); }, 150);
    });
  }
  function scrollToId(id){
    var el = document.getElementById(id); var s = sc();
    if(!el || !s) return;
    s.scrollTop += el.getBoundingClientRect().top - s.getBoundingClientRect().top - 8;
  }
  function onDocClick(ev){
    var a = ev.target.closest && ev.target.closest('a'); if(!a) return;
    var href = a.getAttribute('href'); if(!href) return;
    ev.preventDefault();
    var r = classify(href); if(!r) return;
    if(r.t === 'hash'){
      var fn = window._libFn && window._libFn[r.id];
      if(fn) showFn(fn); else scrollToId(r.id);
      return;
    }
    if(r.t === 'ext'){ openExt(r.url); return; }
    if(r.t === 'site'){ libGo('web', r.url, norm(a.textContent)); return; }
    if(r.t === 'study'){
      if(r.uri === window._libDocUri && r.id){ scrollToId(r.id); return; }
      routeStudy(r.uri, r.id, norm(a.textContent));
    }
  }
  function showFn(fn){
    closeFn();
    var bg = document.createElement('div'); bg.id = 'lib-fn-bg';
    bg.innerHTML = '<div id="lib-fn"><div class="h"><span>' + esc(tt('note')) + ' ' + esc(fn.marker || '') + '</span>' +
      '<button onclick="libCloseFn()">' + esc(tt('close')) + '</button></div><div class="b">' + (fn.text || '') + '</div></div>';
    bg.addEventListener('click', function(e){
      if(e.target === bg){ closeFn(); return; }
      var a = e.target.closest && e.target.closest('a');
      if(a && a.getAttribute('href')){ closeFn(); onDocClick({ target:a, preventDefault:function(){ e.preventDefault(); } }); }
    });
    document.body.appendChild(bg);
  }
  function closeFn(){ var b = document.getElementById('lib-fn-bg'); if(b){ b.remove(); return true; } return false; }
  window.libCloseFn = closeFn;

  /* ── 4) 웹페이지 (찬송가 곡 페이지 등): 교회 웹페이지를 앱 안에 그대로 ── */
  function renderWeb(url){
    var s = sc();
    s.innerHTML = '<iframe class="lib-web" id="lib-web" src="' + esc(url) + '" ' +
      'allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen ' +
      'referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    var f = document.getElementById('lib-web');
    function fit(){ if(f && s) f.style.height = Math.max(200, s.clientHeight) + 'px'; }
    fit(); setTimeout(fit, 60);
  }

  /* ── 화면 렌더링 연결 ── */
  var _rs = window.renderScreen;
  window.renderScreen = function(){
    if(!window.S || S.nav !== 'lib') { closeFn(); return _rs.apply(this, arguments); }
    injectCss(); closeFn(); setVars();
    var s = sc(); if(!s) return;
    if(window.hideTopBar) hideTopBar();
    if(window.stopAudio) stopAudio();
    var r = spParse();
    S._libTok = (S._libTok || 0) + 1;
    var tok = S._libTok;
    s.innerHTML = loadingHtml();
    s.scrollTop = 0;
    if(window.showTopBar) showTopBar((S.sp && S.sp.title) || tt('lib'));
    if(r.k === 'col') renderCol(r.v || '/', tok);
    else if(r.k === 'item') renderItem(r.v, tok);
    else if(r.k === 'doc') renderDoc(r.v, tok);
    else if(r.k === 'web') renderWeb(r.v);
  };
  try{ renderScreen = window.renderScreen; }catch(e){} // eslint-disable-line no-undef

  /* 글자 크기(상단 메뉴·핀치 줌)를 자료실 문서에도 적용 */
  var _af = window.applyFsDOM;
  window.applyFsDOM = function(){
    var d = document.getElementById('lib-doc');
    if(window.S && S.nav === 'lib'){ setVars(); return; }
    return _af && _af.apply(this, arguments);
  };
  try{ applyFsDOM = window.applyFsDOM; }catch(e){} // eslint-disable-line no-undef

  (function pinch(){
    var d0 = 0, acc = 0;
    function on(){ return window.S && S.nav === 'lib' && !!document.getElementById('lib-doc'); }
    function dist(t){ var x = t[0].clientX - t[1].clientX, y = t[0].clientY - t[1].clientY; return Math.sqrt(x * x + y * y); }
    document.addEventListener('touchstart', function(e){ if(on() && e.touches.length === 2){ d0 = dist(e.touches); acc = 0; } }, { passive:true });
    document.addEventListener('touchmove', function(e){
      if(!on() || e.touches.length !== 2 || !d0) return;
      var d = dist(e.touches), diff = d - d0 - acc;
      if(Math.abs(diff) >= 38){
        var step = diff > 0 ? 1 : -1; acc += step * 38;
        S.st.fs = Math.max(12, Math.min(50, (S.st.fs || 18) + step));
        if(window.savST) savST();
        window.applyFsDOM();
      }
    }, { passive:true });
    document.addEventListener('touchend', function(e){ if(e.touches.length < 2) d0 = 0; }, { passive:true });
  })();

  /* 뒤로가기: 주석 팝업 먼저 닫기 */
  window.libHandleBack = function(){ return closeFn(); };

  /* 사이드 메뉴에 자료실 */
  function addSidebar(){
    if(document.getElementById('sb-lib')) return;
    var nav = document.getElementById('sb-nav'); if(!nav) return;
    var b = document.createElement('button');
    b.className = 'sb-item'; b.id = 'sb-lib';
    b.setAttribute('onclick', 'openLibrary()');
    b.innerHTML = '<span class="sb-icon">📚</span><span data-ui="library">' + esc(tt('lib')) + '</span>';
    var items = nav.querySelectorAll('.sb-item');
    var ref = items.length > 1 ? items[1].nextSibling : null; // 홈·검색 다음
    nav.insertBefore(b, ref);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addSidebar); else addSidebar();
  setTimeout(addSidebar, 600);
})();
