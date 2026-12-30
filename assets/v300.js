/* ============================================================
   LDS 다국어 경전 v3.0 — 디자인 세부 조정
   v3.0.0 홈 화면 자료실 표지 (앱 코드로 그림, 표시 언어별 이름)
   v3.0.7 자료실 표지를 첨부 디자인(단색 감청·금줄 2개·가운데 이름)으로 다시 그림
   v3.0.4/3.0.5 주언어·보조언어·링크 색 구분 (자료실 + 경전 화면)
   v3.0.6 버전 히스토리 세부 항목별 버전 + GitHub 릴리스 링크
   ============================================================ */
(function(){
  'use strict';
  var REPO = 'https://github.com/ntec2000/LDS_Multi_Scriptures';

  /* ── 색 변수 (테마별) + 경전 화면 적용 ── */
  (function(){
    var css =
      ':root{--c-l1:#1F2D4D;--c-l2:#6B3E1F;--c-link:#2F5D62}' +
      'body.sepia{--c-l1:#1F2D4D;--c-l2:#6B3E1F;--c-link:#2F5D62}' +
      'body.dark{--c-l1:#C9D5EE;--c-l2:#E3B78F;--c-link:#7FC7CC}' +
      /* 경전 장 화면: 주언어 짙은 남색, 보조언어 진한 갈색 */
      '#vc .vt1{color:var(--c-l1)}#vc .vt2{color:var(--c-l2)}' +
      /* 경전 안내서 목록 */
      '.gr-t1{color:var(--c-l1)}.gr-t2{color:var(--c-l2)}' +
      /* 홈 자료실 표지 */
      '.libcv svg{position:absolute;top:0;left:0;width:100%;height:100%;display:block}';
    var s = document.createElement('style'); s.id = 'v300-css'; s.textContent = css;
    document.head.appendChild(s);
  })();

  function ui(){ return (window.S && S.st && S.st.ui) || 'kor'; }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  var LIBNAME = { kor:'자료실', eng:'Library', jpn:'ライブラリー' };
  function libName(){ return LIBNAME[ui()] || LIBNAME.eng; }

  /* ── v3.0.0 자료실 표지: 진한 감청색 + 금줄 + 가운데 이름 (SVG, 오프라인 작동) ── */
  function coverSvg(){
    /* 첨부 디자인 기준 (1280x1920 → 400x600 비율 그대로)
       단색 짙은 감청 #081D41, 가는 금줄 2개(y≈121, 197 / x 56~344), 금줄 사이 가운데 자간 넓은 세리프 글자 */
    var name = libName();
    var latin = !/[぀-ヿ㐀-鿿가-힯]/.test(name);
    var txt = latin ? name.toUpperCase() : name;
    var n = txt.length;
    var fsz, tlen;
    if(latin){ fsz = 44; tlen = 243; }                 // 원본 LIBRARY 글자폭 243
    else if(n <= 3){ fsz = 40; tlen = 170; }           // 자료실
    else { fsz = 34; tlen = 243; }                     // ライブラリー
    var ff = latin
      ? "'Cinzel','Trajan Pro','Times New Roman',Georgia,serif"
      : "'Noto Serif KR','Nanum Myeongjo','Gowun Batang','Noto Serif JP',serif";
    return '<svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(name) + '">' +
      '<defs><linearGradient id="lcvGd" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#CDAE6E"/><stop offset=".5" stop-color="#BFA061"/><stop offset="1" stop-color="#AE8F55"/>' +
      '</linearGradient></defs>' +
      '<rect width="400" height="600" fill="#081D41"/>' +
      '<rect x="55.6" y="120.6" width="288.6" height="1.8" fill="#C5A462"/>' +
      '<rect x="55.6" y="196.6" width="288.6" height="1.8" fill="#B4975A"/>' +
      '<text x="200" y="' + (latin ? 160 : 157.5) + '" dominant-baseline="central" text-anchor="middle" fill="url(#lcvGd)" ' +
        'font-family="' + ff + '" font-size="' + fsz + '" font-weight="400" ' +
        'textLength="' + tlen + '" lengthAdjust="spacing">' + esc(txt) + '</text>' +
    '</svg>';
  }
  window.libCoverSvg = coverSvg;

  var _bgc = window.buildGuideCard;
  window.buildGuideCard = function(){
    var h = _bgc ? _bgc.apply(this, arguments) : '<div class="sc-img-grid"></div>';
    var card = '<div class="sc-img-card libcv" role="button" tabindex="0" onclick="openLibrary()">' + coverSvg() + '</div>';
    // 경전 안내서 표지와 같은 줄(오른쪽 칸)에 배치
    var k = h.lastIndexOf('</div>');
    if(k > 0) h = h.slice(0, k) + card + h.slice(k);
    // 구역 제목: "경전 안내서 · 자료실"
    h = h.replace(/(<div class="sec-label">)([^<]*)(<\/div>)/, function(m, a, b, c){ return a + b + ' · ' + esc(libName()) + c; });
    return h;
  };
  try{ buildGuideCard = window.buildGuideCard; }catch(e){} // eslint-disable-line no-undef

  /* ── v3.0.6 버전 히스토리: 세부 항목별 버전 + GitHub 릴리스 링크 ── */
  var RT = {
    kor:{ rel:'GitHub 릴리스', all:'GitHub 전체 릴리스 보기' },
    eng:{ rel:'GitHub release', all:'View all releases on GitHub' },
    jpn:{ rel:'GitHubリリース', all:'GitHubですべてのリリースを見る' }
  };
  function rt(k){ return (RT[ui()] || RT.eng)[k]; }
  window.vhOpen = function(url){
    try{ if(window.Android && window.Android.openUrl){ window.Android.openUrl(url); return; } }catch(e){}
    try{ window.open(url, '_blank'); }catch(e){}
  };
  function relLink(tag){
    var u = REPO + '/releases/tag/' + tag;
    return ' <a href="javascript:void(0)" onclick="vhOpen(\'' + u + '\')" style="color:var(--c-link);font-weight:600;text-decoration:none;white-space:nowrap">' + esc(rt('rel')) + ' ↗</a>';
  }
  window.renderVHist = function(L){
    var list = window.VHIST || [];
    var out = '<p style="font-size:11px;margin:6px 0 2px"><a href="javascript:void(0)" onclick="vhOpen(\'' + REPO + '/releases\')" style="color:var(--c-link);font-weight:700;text-decoration:none">' + esc(rt('all')) + ' ↗</a></p>';
    var i = 0;
    while(i < list.length){
      var e = list[i];
      if(e.g){
        var g = e.g, items = [];
        while(i < list.length && list[i].g === g){ items.push(list[i]); i++; }
        var rel = items[0].rel;
        out += '<div style="font-size:11px;color:var(--fg2);line-height:1.7;margin-top:10px">' +
          '<b style="color:var(--fg)">' + esc(g) + '</b> — ' + esc(items[0].d) + (rel ? relLink(rel) : '') +
          items.map(function(x){
            var tx = (L(x) || [])[0] || '';
            return '<div style="padding-left:8px"><b style="color:var(--c-l1)">' + esc(x.v) + '</b> ' + esc(tx) + (x.rel && x.rel !== rel ? relLink(x.rel) : '') + '</div>';
          }).join('') + '</div>';
      }else{
        out += '<p style="font-size:11px;color:var(--fg2);line-height:1.7;margin-top:10px"><b style="color:var(--fg)">' + esc(e.v) + '</b> — ' + esc(e.d) + '<br>' +
          (L(e) || []).map(function(x){ return '• ' + esc(x); }).join('<br>') + '</p>';
        i++;
      }
    }
    return out;
  };
})();
