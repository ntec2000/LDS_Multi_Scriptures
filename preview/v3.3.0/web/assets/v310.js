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
  var IS_APP = !!(window.Android && window.Android.share);          // 안드로이드 앱(WebView)
  var IS_WEB = !IS_APP;
  var UA = navigator.userAgent || '';
  var IS_IOS = /iPad|iPhone|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var STANDALONE = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  window.LDS_ENV = { app: IS_APP, web: IS_WEB, ios: IS_IOS, standalone: STANDALONE, webUrl: WEB_URL };
  function ui(){ return (window.S && S.st && S.st.ui) || 'kor'; }

  /* ── v3.1.5 설치·사용 안내서(한·영) 메뉴 (안드로이드·웹 공통) ── */
  var GUIDE = { kor:'설치·사용 안내', eng:'Install & User Guide', jpn:'インストール・使い方' };
  window.openGuideDoc = function(){
    if(window.closeSidebar) closeSidebar();
    var lang = ui() === 'kor' ? 'ko' : 'en';
    var u; try{ u = new URL('install.html#lang=' + lang, location.href).href; }catch(e){ u = 'install.html#lang=' + lang; }
    if(window.libGo) libGo('web', u, GUIDE[ui()] || GUIDE.eng);
  };
  function addGuideItem(){
    if(document.getElementById('sb-guide')) return;
    var nav = document.getElementById('sb-nav'); if(!nav) return;
    var b = document.createElement('button');
    b.className = 'sb-item'; b.id = 'sb-guide'; b.setAttribute('onclick', 'openGuideDoc()');
    b.innerHTML = '<span class="sb-icon">📖</span><span data-ui="guide_doc">' + (GUIDE[ui()] || GUIDE.eng) + '</span>';
    var about = nav.querySelector('.sb-item[onclick="sbGo(\'about\')"]');
    nav.insertBefore(b, about || null);
  }
  try{ ['kor','eng','jpn'].forEach(function(u){ if(window.UI_STRINGS && UI_STRINGS[u]) UI_STRINGS[u].guide_doc = GUIDE[u]; }); }catch(e){}
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addGuideItem); else addGuideItem();
  setTimeout(addGuideItem, 700);

  if(!IS_WEB) return;   // ── 이하 웹 앱(아이폰·아이패드·PC 브라우저) 전용 ──

  /* ── v3.1.2 화면 대응 ── */
  (function(){
    var css =
      'html{touch-action:manipulation;-webkit-text-size-adjust:100%;text-size-adjust:100%}' +
      'html,body{height:100%;overscroll-behavior:none}' +
      '@supports (height:100dvh){body,#app{height:100dvh}}' +
      '#bottom-bar{height:calc(var(--nav-h) + env(safe-area-inset-bottom));padding-bottom:env(safe-area-inset-bottom)}' +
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
  if('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')){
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
