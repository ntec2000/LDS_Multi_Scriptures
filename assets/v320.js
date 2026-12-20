/* v3.2: bundled headings, opt-in streaming, official online library. */
(function () {
  'use strict';
  var SITE = 'https://www.churchofjesuschrist.org';
  var TEXT = {
    kor: { library:'자료실', online:'인터넷으로 교회 공식 자료실을 엽니다. 열람 후 이 앱으로 돌아오세요.', offline:'현재 오프라인입니다. 인터넷에 연결한 뒤 아래 메뉴를 열어 주세요.', all:'공식 자료실 전체 보기', listen:'음성 듣기', loading:'음성 연결 중…', failed:'음성을 연결하지 못했습니다. 다시 누르거나 공식 페이지에서 확인하세요.', official:'공식 경전 페이지', missing:'이 언어의 머리말은 아직 저장되어 있지 않습니다.', unknown:'음성 지원 정보가 아직 없습니다. 공식 페이지에서 확인할 수 있습니다.', noaudio:'이 언어·장에는 등록된 공식 음원이 없습니다.' },
    eng: { library:'Library', online:'Open the official Church library online. Return to this app after reading.', offline:'You are offline. Connect to the internet to open these pages.', all:'Open the complete library', listen:'Listen', loading:'Connecting audio…', failed:'Could not play audio. Try again or open the official page.', official:'Official scripture page', missing:'Headings for this language are not bundled yet.', unknown:'Audio availability has not been checked. See the official page.', noaudio:'No official audio is listed for this language and chapter.' },
    jpn: { library:'ライブラリー', online:'教会公式ライブラリーをオンラインで開きます。閲覧後はアプリに戻ってください。', offline:'オフラインです。インターネット接続後に開いてください。', all:'公式ライブラリー全体', listen:'音声を聞く', loading:'音声に接続中…', failed:'音声を再生できません。再試行するか公式ページを開いてください。', official:'公式聖典ページ', missing:'この言語の見出しはまだ保存されていません。', unknown:'音声情報は未確認です。公式ページで確認してください。', noaudio:'この言語と章には公式音声が登録されていません。' }
  };
  function tx(k) { return (TEXT[S.st.ui] || TEXT.eng)[k]; }
  function esc(s) { return eh(String(s == null ? '' : s)); }
  function key(lang) { return lang + '__' + S.book.id + '__' + S.ch; }
  function official(uri, lang) { return LDSReadingData.officialUrl(uri,lang || S.st.l1); }
  function anchor(url, label) { return '<a class="lds-official-link" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + ' ↗</a>'; }
  // Real links also work when a browser blocks popups. Android uses its existing external-browser bridge.
  document.addEventListener('click', function(e) {
    var a = e.target.closest && e.target.closest('a.lds-official-link');
    if (!a || !window.Android || !window.Android.openUrl) return;
    var u = new URL(a.href);
    if (u.protocol !== 'https:' || u.hostname !== 'www.churchofjesuschrist.org') return;
    e.preventDefault(); window.Android.openUrl(u.href);
  });

  window.fetchMeta = function(lang, bid, ch) {
    return Promise.resolve(LDSReadingData.chapter(lang,bid,ch).headings);
  };
  window.renderChHead = function(m1, m2, showL2) {
    var box = document.getElementById('ch-head'); if (!box) return;
    var headers = (m1 && m1.headers) || [], second = (showL2 && m2 && m2.headers) || [];
    var ids = {}, order = [];
    headers.forEach(function(h, i) { var id=h.id || 'header'+i; ids[id]={one:h}; order.push(id); });
    second.forEach(function(h, i) { var id=h.id || 'header'+i; if(!ids[id]){ids[id]={}; order.push(id);} ids[id].two=h; });
    function paragraph(h, lang, secondary) {
      if(!h) return '';
      var size = h.tag === 'h1' ? S.st.fs+2 : Math.max(12,S.st.fs-2);
      return '<p lang="'+esc(lang==='kor'?'ko':lang==='eng'?'en':lang)+'" style="font-size:'+size+'px;line-height:1.65;text-align:left;color:var('+ (secondary?'--c-l2,var(--fg2)':'--c-l1,var(--fg)') +');margin:0 0 10px;'+(h.tag==='h1'?'font-weight:700;':'')+'">'+esc(h.text)+'</p>';
    }
    var out = order.map(function(id) { return paragraph(ids[id].one,S.st.l1,false)+paragraph(ids[id].two,S.st.l2,true); }).join('');
    if(!m1) out = '<p>'+esc(tx('missing'))+'</p>'+out;
    box.innerHTML = out ? '<section aria-label="Chapter heading" style="padding:4px 2px 14px;margin-bottom:12px;border-bottom:1px solid var(--border)">'+out+'</section>' : '';
  };

  var audioGeneration = 0;
  function audioFailure() {
    var label=document.getElementById('aud-lbl'); if(label) label.textContent=tx('failed');
    var button=document.getElementById('aud-btn'); if(button) button.textContent='▶';
  }
  var oldEnsure = window.ensureAudioEl;
  window.ensureAudioEl = function() {
    var a=oldEnsure();
    if(!a._lds320){
      a._lds320=true;
      a.addEventListener('error', audioFailure);
      a.addEventListener('playing', function(){var b=document.getElementById('aud-btn'); if(b)b.textContent='⏸';var l=document.getElementById('aud-lbl');if(l)l.textContent=tx('listen');});
      a.addEventListener('ended', function(){var b=document.getElementById('aud-btn');if(b)b.textContent='▶';});
    }
    return a;
  };
  window.stopAudio = function() {
    audioGeneration++;
    var a=window._audEl;
    if(a){a.pause();a.removeAttribute('src');a.removeAttribute('data-src');a.load();}
    var b=document.getElementById('aud-btn');if(b)b.textContent='▶';
  };
  window.toggleAudio = function() {
    if(!S._audUrl) return;
    var a=window.ensureAudioEl(), button=document.getElementById('aud-btn');
    if(!a.paused){a.pause();if(button)button.textContent='▶';return;}
    var generation=audioGeneration;
    if(a.getAttribute('data-src')!==S._audUrl){a.src=S._audUrl;a.setAttribute('data-src',S._audUrl);}
    var label=document.getElementById('aud-lbl');if(label)label.textContent=tx('loading');
    var play=a.play();
    if(play && play.catch) play.catch(function(){if(generation===audioGeneration)audioFailure();});
  };
  window.setAudioVariant = function(v) {
    window.stopAudio(); S.st.av=v; savST();
    (S._audVariants||[]).forEach(function(a){if(a.variant===v)S._audUrl=a.url;});
    var label=document.getElementById('aud-lbl');if(label)label.textContent=tx('listen');
  };
  window.loadChapterMeta = function() {
    if(!S.book) return;
    // Never consult legacy lds_mc: empty API responses may have been cached indefinitely.
    var primary=LDSReadingData.chapter(S.st.l1,S.book.id,S.ch);
    var secondary=LDSReadingData.chapter(S.st.l2,S.book.id,S.ch);
    var m1=primary.headings, m2=secondary.headings;
    window.renderChHead(m1,m2,S.st.sl2 && S.st.l1!==S.st.l2);
    var audio=primary.audio;
    setupAudio({audio:audio});
    var box=document.getElementById('audio-box'); if(!box)return;
    if(!audio.length) box.innerHTML='<p style="font-size:13px;color:var(--fg2)">'+esc(tx(m1?'noaudio':'unknown'))+'</p>';
    box.insertAdjacentHTML('beforeend','<div style="font-size:13px;margin:0 0 14px">'+anchor(official(metaUri(S.book.id,S.ch)),tx('official'))+'</div>');
    var button=document.getElementById('aud-btn');if(button)button.setAttribute('aria-label',tx('listen'));
    var seek=document.getElementById('aud-seek');if(seek)seek.setAttribute('aria-label',S.st.ui==='kor'?'음성 재생 위치':'Audio position');
    var variant=box.querySelector && box.querySelector('select');if(variant)variant.setAttribute('aria-label',S.st.ui==='kor'?'음성 선택':'Audio voice');
  };

  var CATEGORIES = [
    ['jesus-christ','예수 그리스도','Jesus Christ','イエス・キリスト'],
    ['scriptures','경전','Scriptures','聖典'],
    ['general-conference','연차 대회','General Conference','総大会'],
    ['come-follow-me','와서 나를 따르라','Come, Follow Me','わたしに従ってきなさい'],
    ['music','음악 · 찬송가','Music & Hymns','音楽・賛美歌'],
    ['handbooks-and-callings','지침서 및 부름','Handbooks and Callings','手引きと召し'],
    ['magazines','잡지 · 리아호나','Magazines & Liahona','機関誌・リアホナ'],
    ['books-and-lessons','교재 및 공과','Books and Lessons','書籍とレッスン'],
    ['manual/gospel-topics','주제 및 질문','Topics and Questions','トピックと質問'],
    ['church-history','교회 역사','Church History','教会歴史'],
    ['videos-and-images','동영상 및 이미지','Videos and Images','ビデオと画像'],
    ['life-help','삶을 위한 도움','Life Help','生活の助け'],
    ['children','어린이','Children','子供'], ['youth','청소년','Youth','青少年'],
    ['adults','성인','Adults','成人'],
    ['caring-for-those-in-need','도움이 필요한 사람을 돌봄','Caring for Those in Need','助けを必要とする人を世話する'],
    ['sharing-the-gospel','복음 나누기','Sharing the Gospel','福音を分かち合う'],
    ['temple-and-family-history','성전 및 가족 역사','Temple and Family History','神殿・家族歴史'],
    ['archived-content','파일 저장소에 있는 자료','Archived Content','アーカイブ資料']
  ];
  var renderBefore=window.renderScreen;
  window.renderScreen=function() {
    if(S.nav!=='lib') return renderBefore.apply(this,arguments);
    window.stopAudio(); if(window.libCloseFn)window.libCloseFn();
    S._libTok=(S._libTok||0)+1;
    showTopBar(tx('library'));
    var sc=document.getElementById('screen'), i=S.st.ui==='kor'?1:S.st.ui==='jpn'?3:2;
    sc.innerHTML='<main id="lib-doc" style="font-family:'+getFontCss()+';font-size:'+S.st.fs+'px"><header class="lds-library-hero"><span class="reading-eyebrow">GOSPEL LIBRARY · ONLINE</span><h1>'+esc(tx('library'))+'</h1>'+
      '<p id="lds-network-note" role="status">'+esc(tx(navigator.onLine?'online':'offline'))+'</p>'+
      anchor(official(''),tx('all'))+'</header><nav class="lds-library-grid" aria-label="'+esc(tx('library'))+'">'+CATEGORIES.map(function(c){return anchor(official('/'+c[0]),c[i]);}).join('')+'</nav></main>';
    sc.scrollTop=0;
  };
  window.libOpenWebUrl=function(url) {
    try { var u=new URL(url,SITE);if(u.protocol!=='https:'||u.hostname!=='www.churchofjesuschrist.org')return;
      if(window.Android&&Android.openUrl)Android.openUrl(u.href);else window.open(u.href,'_blank','noopener,noreferrer');
    }catch(e){}
  };
  function networkStatus(){var e=document.getElementById('lds-network-note');if(e)e.textContent=tx(navigator.onLine?'online':'offline');}
  window.addEventListener('online',networkStatus);window.addEventListener('offline',networkStatus);
  var prevFs=window.applyFsDOM;
  window.applyFsDOM=function(){
    if(S.nav==='lib'){var el=document.getElementById('lib-doc');if(el)el.style.fontSize=S.st.fs+'px';return;}
    if(prevFs)prevFs.apply(this,arguments);
    if(S.nav==='cv'&&S.book){var db=window.LDS_CHAPTER_META||{};window.renderChHead(db[key(S.st.l1)],db[key(S.st.l2)],S.st.sl2&&S.st.l1!==S.st.l2);}
  };
  var style=document.createElement('style');style.textContent='.lds-library-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:12px;margin-top:20px}.lds-library-grid a{display:block;padding:18px 14px;border:1px solid var(--border);border-radius:10px;background:var(--bg2);color:var(--fg);text-decoration:none;line-height:1.5}.lds-official-link{color:var(--c-link,var(--primary2));overflow-wrap:anywhere}.lds-official-link:focus-visible{outline:3px solid var(--accent);outline-offset:3px}';document.head.appendChild(style);
})();
