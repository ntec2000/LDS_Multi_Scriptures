/* Editorial library design: local system type, no new remote assets. */
(function(){
  'use strict';
  function lang(){return S.st.ui==='kor'?'kor':S.st.ui==='jpn'?'jpn':'eng';}
  var COPY={
    kor:{eyebrow:'LDS · 다국어 경전',title:'말씀을 가까이,\n두 언어를 함께.',desc:'한 구절씩 깊이 읽고, 나만의 기록을 남겨 보세요.',works:'표준 경전',local:'한·영 본문과 머리말 저장',library:'교회 자료실',libraryDesc:'연차 대회, 교재, 음악과 영상',libraryAction:'자료실 둘러보기',recent:'이어 읽기',guide:'경전 안내서',guideDesc:'주제별로 경전 탐구하기',menu:'메뉴',back:'뒤로',home:'홈',exit:'종료'},
    eng:{eyebrow:'LDS · MULTILINGUAL SCRIPTURES',title:'A quiet space\nfor the word.',desc:'Read in two languages. Reflect, study, and keep your notes.',works:'The standard works',local:'Korean & English · available offline',library:'Gospel Library',libraryDesc:'Conference, lessons, music, and films',libraryAction:'Explore the library',recent:'Continue reading',guide:'Guide to the Scriptures',guideDesc:'Explore the scriptures by topic',menu:'Menu',back:'Back',home:'Home',exit:'Exit'},
    jpn:{eyebrow:'LDS · 多言語聖典',title:'み言葉を身近に。\n二つの言語で。',desc:'一節ずつ深く読み、学んだことを記録しましょう。',works:'標準聖典',local:'韓国語・英語の本文と見出しを保存',library:'福音ライブラリー',libraryDesc:'総大会、教材、音楽とビデオ',libraryAction:'ライブラリーを見る',recent:'続きから読む',guide:'聖句ガイド',guideDesc:'トピック別に聖典を探る',menu:'メニュー',back:'戻る',home:'ホーム',exit:'終了'}
  };
  var BOOKS=[
    ['bible-ot','구약전서','Old Testament','旧約聖書'],['bible-nt','신약전서','New Testament','新約聖書'],
    ['bom','몰몬경','Book of Mormon','モルモン書'],['dc','교리와 성약','Doctrine & Covenants','教義と聖約'],['pgp','값진 진주','Pearl of Great Price','高価な真珠']
  ];
  window.buildHome=function(){
    var l=lang(),c=COPY[l],idx=l==='kor'?1:l==='jpn'?3:2;
    var recent=S.rc&&S.rc[0];
    return '<main class="reading-home"><header class="reading-hero"><div class="reading-brand"><img src="assets/img/logo.png" alt="" width="32" height="32"><span>'+eh(c.eyebrow)+'</span></div><h1>'+eh(c.title).replace('\n','<br>')+'</h1><p>'+eh(c.desc)+'</p></header>'+
      '<div class="reading-content">'+(recent?'<button class="reading-resume" onclick="openRC(\''+ea(recent.k)+'\')"><span><small>'+eh(c.recent)+'</small><strong>'+eh(recent.t)+'</strong></span><span aria-hidden="true">↗</span></button>':'')+
      '<div class="reading-section"><h2>'+eh(c.works)+'</h2><p>'+eh(c.local)+'</p></div><div class="reading-books">'+BOOKS.map(function(b,i){return '<button class="reading-book" onclick="selSc(\''+b[0]+'\')"><span class="reading-book-cover"><span class="reading-book-no">0'+(i+1)+'</span><span class="reading-book-name">'+eh(b[idx])+'</span><span class="reading-book-rule"></span><span class="reading-book-en">'+eh(b[2])+'</span></span><span class="reading-book-label">'+eh(b[idx])+'<span aria-hidden="true"> →</span></span></button>';}).join('')+'</div>'+
      '<a class="reading-guide" href="study/hub.html"><span><strong>'+eh(l==='kor'?'경전 연구 · 읽기 계획':'Study resources · Reading plans')+'</strong><small>'+eh(l==='kor'?'한·영 자료 안내 · 구절 연결 · 기기 저장':'Bilingual guides · Scripture links · Local storage')+'</small></span><span aria-hidden="true">→</span></a>'+
      '<section class="reading-online"><div><span class="reading-eyebrow">ONLINE LIBRARY</span><h2>'+eh(c.library)+'</h2><p>'+eh(c.libraryDesc)+'</p></div><button onclick="openLibrary()">'+eh(c.libraryAction)+' <span aria-hidden="true">↗</span></button></section>'+
      '<a class="reading-guide lds-official-link" href="https://www.churchofjesuschrist.org/study/scriptures/gs?lang='+encodeURIComponent(S.st.l1)+'" target="_blank" rel="noopener noreferrer"><span><strong>'+eh(c.guide)+'</strong><small>'+eh(c.guideDesc)+'</small></span><span aria-hidden="true">↗</span></a></div></main>';
  };
  function navigation(){
    var c=COPY[lang()];
    [['toggleSidebar()',c.menu,'☰'],['goBack()',c.back,'←'],['goHome()',c.home,'⌂'],['exitApp()',c.exit,'×']].forEach(function(item){
      var b=document.querySelector('#bottom-bar [onclick="'+item[0]+'"]');if(!b)return;
      b.setAttribute('aria-label',item[1]);b.innerHTML='<span aria-hidden="true">'+item[2]+'</span><small>'+eh(item[1])+'</small>';
    });
  }
  var render=window.renderScreen;
  window.renderScreen=function(){var out=render.apply(this,arguments);navigation();return out;};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',navigation);else navigation();
})();
