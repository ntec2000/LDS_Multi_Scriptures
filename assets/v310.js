/* ============================================================
   LDS 다국어 경전 v3.1 — 아이폰(아이패드) 웹 앱 지원
   v3.1.0 웹 앱(GitHub Pages) 실행 · 홈 화면 추가 설치
   v3.1.1 오프라인 저장(서비스 워커) · 자동 업데이트
   v3.1.2 아이폰 화면 대응: 안전 영역, 화면 높이, 핀치/두 번 탭 확대 충돌 방지
   v3.1.3 교회 서버 응답 오류 시 자동 재요청 (안드로이드 공통)
   v3.1.4 웹: 종료 버튼 숨김, 공유 링크 = 웹 주소, 사파리 설치 안내
   ============================================================ */
(function(){
  'use strict';
  var WEB_URL = 'https://ntec2000.github.io/LDS_Multi_Scriptures/';
  /* 안드로이드 앱(WebView) 판정: 셸에 window.Android 다리가 없을 수 있어
     앱 주소(appassets·file)만으로도 앱으로 본다. 다리만 보면 앱이 웹으로
     판정돼 안전 영역 여백이 하단 바에 더해지고 아이콘 아래가 벌어졌다(실기기). */
  var IS_APP = !!(window.Android && window.Android.share) ||
    location.hostname === 'appassets.androidplatform.net' ||
    (location.protocol === 'file:' && !window.LDSDesktop);
  var IS_WEB = !IS_APP;
  var UA = navigator.userAgent || '';
  var IS_IOS = /iPad|iPhone|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var STANDALONE = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  window.LDS_ENV = { app: IS_APP, web: IS_WEB, ios: IS_IOS, standalone: STANDALONE, webUrl: WEB_URL };
  function ui(){ return (window.S && S.st && S.st.ui) || 'kor'; }

  /* ── v3.1.3 교회 서버 응답 오류 대응 ──
     교회 서버 캐시는 처음 요청한 사이트의 출처 허용 정보를 저장해 두므로, 웹 앱에서는 거부될 수 있습니다.
     웹 앱은 같은 내용을 여러 주소 형식(값 순서·인코딩)으로 차례로 요청해 캐시를 우회합니다.
     (안드로이드 앱은 출처 확인을 건너뛰는 설정이 있어 원래 주소 그대로 사용) */
  function apiVariants(url){
    var m = /^(https:\/\/www\.churchofjesuschrist\.org\/study\/api\/v3\/language-pages\/type\/[a-z]+)\?(.*)$/.exec(url || '');
    if(!m) return [url];
    var base = m[1], q = {}, extra = [];
    m[2].split('&').forEach(function(kv){
      if(!kv) return;
      var k = kv.split('=')[0], v = kv.slice(k.length + 1);
      if(k === 'lang' || k === 'uri') q[k] = v; else extra.push(kv);
    });
    if(!q.lang || q.uri == null) return [url];
    var raw; try{ raw = decodeURIComponent(q.uri); }catch(e){ raw = q.uri; }
    var enc = encodeURIComponent(raw), low = enc.replace(/%[0-9A-F]{2}/g, function(h){ return h.toLowerCase(); });
    var slash = enc.replace(/%2F/g, '/');
    var tail = extra.length ? '&' + extra.join('&') : '';
    var list = [
      base + '?uri=' + low + '&lang=' + q.lang + tail,     // 웹 앱 전용 형식 (다른 사이트가 거의 쓰지 않음)
      base + '?lang=' + q.lang + '&uri=' + low + tail,
      base + '?uri=' + slash + '&lang=' + q.lang + tail,
      base + '?uri=' + enc + '&lang=' + q.lang + tail,
      base + '?lang=' + q.lang + '&uri=' + slash + tail,
      url
    ];
    var seen = {}, out = [];
    list.forEach(function(u){ if(!seen[u]){ seen[u] = 1; out.push(u); } });
    return out;
  }
  window.ldsApiVariants = apiVariants;
  (function(){
    var base = window.xhrJson;
    if(typeof base !== 'function') return;
    window.xhrJson = function(url, cb, errCb){
      var list = IS_WEB ? apiVariants(url) : [url];
      var idx = 0, done = false;
      function attempt(){
        var u = list[idx];
        var settled = false;
        base(u, function(d){ if(done || settled) return; settled = true; done = true; cb(d); }, function(e){
          if(done || settled) return; settled = true;
          var m = (e && e.message) || '';
          // 404 등 실제 "없음" 응답은 그대로 전달 (재요청하지 않음)
          if(/HTTP 4\d\d/.test(m) && !/HTTP 40[89]|HTTP 429/.test(m)){ done = true; if(errCb) errCb(e); return; }
          idx++;
          if(idx < list.length && (IS_WEB || /churchofjesuschrist\.org/.test(u))){ attempt(); return; }
          if(!IS_WEB && idx === 1 && /churchofjesuschrist\.org/.test(u)){ list.push(u); attempt(); return; }
          done = true; if(errCb) errCb(e);
        });
      }
      attempt();
    };
    try{ xhrJson = window.xhrJson; }catch(e){} // eslint-disable-line no-undef
  })();

  /* ── v3.1.5 설치·사용 안내서(한·영) 메뉴 (안드로이드·웹 공통) ── */
  var GUIDE = { kor:'설치·사용 안내', eng:'Install & User Guide', jpn:'インストール・使い方' };
  window.openGuideDoc = function(){
    if(window.closeSidebar) closeSidebar();
    var lang = ({kor:'ko',eng:'en',jpn:'ja'})[ui()] || 'en';
    var u; try{ u = new URL('install.html#lang=' + lang, location.href).href; }catch(e){ u = 'install.html#lang=' + lang; }
    if(window.libGo) libGo('web', u, GUIDE[ui()] || GUIDE.eng);
  };
  function addGuideItem(){
    if(document.getElementById('sb-guide')) return;
    var nav = document.getElementById('sb-nav'); if(!nav) return;
    var b = document.createElement('button');
    b.className = 'sb-item'; b.id = 'sb-guide'; b.setAttribute('onclick', 'openGuideDoc()');
    b.innerHTML = '<span class="sb-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q7 3 3 5v14q4-2 9 1 5-3 9-1V5q-4-2-9 1v14"/></svg></span><span data-ui="guide_doc">' + (GUIDE[ui()] || GUIDE.eng) + '</span>';
    var about = nav.querySelector('.sb-item[onclick="sbGo(\'about\')"]');
    nav.insertBefore(b, about || null);
  }
  try{ ['kor','eng','jpn'].forEach(function(u){ if(window.UI_STRINGS && UI_STRINGS[u]) UI_STRINGS[u].guide_doc = GUIDE[u]; }); }catch(e){}
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addGuideItem); else addGuideItem();
  setTimeout(addGuideItem, 700);

  /* 앱(WebView)에서는 서비스 워커를 쓰지 않는다. 옛 버전이 등록해 둔 워커가
     옛 화면을 계속 내주지 않도록 해제한다. (아래 웹 전용 구간보다 먼저 실행해야 한다) */
  if(IS_APP && 'serviceWorker' in navigator && navigator.serviceWorker.getRegistrations){
    navigator.serviceWorker.getRegistrations().then(function(regs){
      regs.forEach(function(r){ r.unregister(); });
    }).catch(function(){});
  }

  if(!IS_WEB) return;   // ── 이하 웹 앱(아이폰·아이패드·PC 브라우저) 전용 ──

  /* ── v3.1.2 화면 대응 ── */
  (function(){
    var css =
      'html{touch-action:manipulation;-webkit-text-size-adjust:100%;text-size-adjust:100%}' +
      'html,body{height:100%;overscroll-behavior:none}' +
      '@supports (height:100dvh){body,#app{height:100dvh}}' +
      /* 아이폰만 홈 표시줄만큼 여백을 둔다. 안드로이드는 시스템이 이미 띄워 준다 */
      (IS_IOS ? '#bottom-bar{height:calc(var(--nav-h) + env(safe-area-inset-bottom));padding-bottom:env(safe-area-inset-bottom)}' : '') +
      '#sidebar{padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}' +
      '#top-bar,.s-head,.home-hero{padding-left:max(10px,env(safe-area-inset-left));padding-right:max(10px,env(safe-area-inset-right))}' +
      '#lds-a2hs{position:fixed;left:10px;right:10px;bottom:calc(var(--nav-h) + env(safe-area-inset-bottom) + 10px);z-index:400;' +
        'background:#081D41;color:#fff;border-radius:14px;padding:12px 14px 12px 14px;box-shadow:0 6px 24px rgba(0,0,0,.35);font-size:13px;line-height:1.55;display:flex;gap:10px;align-items:flex-start}' +
      '#lds-a2hs b{color:#E8CF8E}#lds-a2hs .x{background:transparent;border:none;color:#fff;font-size:18px;line-height:1;padding:0 2px;margin-left:auto}' +
      '#lds-a2hs .ic{font-size:22px;line-height:1}';
    var s = document.createElement('style'); s.id = 'v310-css'; s.textContent = css; document.head.appendChild(s);
    // 아이폰 사파리: 두 손가락 화면 확대 차단 (앱의 핀치 = 글자 크기 기능만 동작)
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function(t){
      document.addEventListener(t, function(e){ e.preventDefault(); }, { passive:false });
    });
    document.addEventListener('touchmove', function(e){
      if(e.touches && e.touches.length > 1) e.preventDefault();
    }, { passive:false });
  })();

  /* ── v3.1.4 종료 버튼 숨김 (웹 앱은 직접 종료 불가) ── */
  function hideExit(){
    var b = document.querySelector('#bottom-bar .bbar-btn[onclick="exitApp()"]');
    if(b) b.style.display = 'none';
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hideExit); else hideExit();
  window.exitApp = function(){ if(window.goHome) goHome(); };
  try{ exitApp = window.exitApp; }catch(e){} // eslint-disable-line no-undef

  /* ── v3.1.4 교회 웹페이지(찬송가 등): 웹 앱에서는 사파리 창으로 열기 ──
     사파리는 화면 안에 넣은 다른 사이트 페이지의 저장소를 제한해 악보가 그려지지 않으므로,
     교회 페이지는 새 창(아이폰 홈 화면 앱에서는 앱 안 사파리 창, '완료'로 복귀)으로 엽니다. */
  var OPEN_TXT = {
    kor:{ t:'교회 공식 페이지를 새 창에서 엽니다', b:'페이지 열기', d:'찬송가 가사·PDF 악보·음원이 교회 공식 사이트 그대로 표시됩니다. 다 보신 뒤 ‘완료’ 또는 ‘닫기’를 누르면 앱으로 돌아옵니다.' },
    eng:{ t:'The official Church page opens in a new window', b:'Open page', d:'Hymn lyrics, PDF sheet music and audio appear exactly as on the Church site. Tap “Done” or close it to return to the app.' },
    jpn:{ t:'教会公式ページを新しいウィンドウで開きます', b:'ページを開く', d:'賛美歌の歌詞・PDF楽譜・音声が教会公式サイトそのままに表示されます。「完了」または閉じるとアプリに戻ります。' }
  };
  function crossOrigin(u){ try{ return new URL(u, location.href).origin !== location.origin; }catch(e){ return false; } }
  var _rs310 = window.renderScreen;
  window.renderScreen = function(){
    try{
      if(window.S && S.nav === 'lib' && S.sp && /^web:https?:/.test(S.sp.uri || '')){
        var u = S.sp.uri.slice(4);
        if(crossOrigin(u)){
          var w = null;
          try{ w = window.open(u, '_blank'); }catch(e){ w = null; }
          if(w){ if(window.goBack) goBack(); return; }
          var tx = OPEN_TXT[ui()] || OPEN_TXT.eng, sc = document.getElementById('screen');
          if(window.hideTopBar) hideTopBar();
          if(window.showTopBar) showTopBar((S.sp && S.sp.title) || '');
          if(sc){
            sc.innerHTML = '<div style="padding:48px 22px;text-align:center;line-height:1.7">' +
              '<div style="font-size:34px">🎵</div><div style="font-size:16px;font-weight:700;color:var(--c-l1,#1F2D4D);margin:8px 0">' + tx.t + '</div>' +
              '<a href="' + u.replace(/"/g, '&quot;') + '" target="_blank" rel="noopener" style="display:inline-block;margin:10px 0 14px;background:#081D41;color:#E8CF8E;border-radius:10px;padding:11px 22px;font-weight:700;text-decoration:none">' + tx.b + ' ↗</a>' +
              '<div style="font-size:13px;color:var(--fg2)">' + tx.d + '</div></div>';
            sc.scrollTop = 0;
          }
          return;
        }
      }
    }catch(e){}
    return _rs310.apply(this, arguments);
  };
  try{ renderScreen = window.renderScreen; }catch(e){} // eslint-disable-line no-undef

  /* ── v3.1.4 사파리에서 처음 열었을 때 "홈 화면에 추가" 안내 ── */
  var A2HS = {
    kor:'<b>홈 화면에 추가</b>하면 앱처럼 사용할 수 있습니다.<br>아래쪽(아이패드는 위쪽) <b>공유 버튼</b> <span style="font-size:15px">⬆︎</span> → <b>홈 화면에 추가</b> → <b>추가</b>',
    eng:'<b>Add to Home Screen</b> to use this like an app.<br>Tap the <b>Share</b> button <span style="font-size:15px">⬆︎</span> → <b>Add to Home Screen</b> → <b>Add</b>',
    jpn:'<b>ホーム画面に追加</b>するとアプリのように使えます。<br><b>共有</b>ボタン <span style="font-size:15px">⬆︎</span> → <b>ホーム画面に追加</b> → <b>追加</b>'
  };
  function showA2HS(){
    if(!IS_IOS || STANDALONE) return;
    try{ if(localStorage.getItem('lds_a2hs_hide') === '1') return; }catch(e){}
    if(document.getElementById('lds-a2hs')) return;
    var d = document.createElement('div'); d.id = 'lds-a2hs';
    d.innerHTML = '<span class="ic">📲</span><span>' + (A2HS[ui()] || A2HS.eng) + '</span><button class="x" aria-label="close">✕</button>';
    d.querySelector('.x').onclick = function(){ d.remove(); try{ localStorage.setItem('lds_a2hs_hide', '1'); }catch(e){} };
    document.body.appendChild(d);
  }
  setTimeout(showA2HS, 1500);

  /* ── v3.1.1 오프라인 저장(서비스 워커) + 새 버전 자동 적용 ── */
  var inAppEnv = location.hostname === 'appassets.androidplatform.net' || location.protocol === 'file:';
  if('serviceWorker' in navigator && !inAppEnv && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')){
    var hadCtrl = !!navigator.serviceWorker.controller, reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', function(){
      if(!hadCtrl){ hadCtrl = true; return; }
      if(reloaded) return; reloaded = true;
      location.reload();
    });
    window.addEventListener('load', function(){
      navigator.serviceWorker.register('sw.js').then(function(reg){
        window.LDS_ENV.sw = 'registered';
        try{ reg.update(); }catch(e){}
      }).catch(function(e){ window.LDS_ENV.sw = 'error: ' + (e && e.message); });
    });
  }
})();
