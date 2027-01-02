// ============================================================
// v2.11 additions — chapter headings/summaries, official audio,
// i18n expansion, English default UI
// ============================================================

// ── i18n: new keys ──
Object.assign(UI_STRINGS.kor,{
  copied:'복사됨',bm_added:'북마크 추가됨',bm_removed:'북마크 제거됨',
  share_copied:'공유 텍스트 복사됨',share_unsupported:'공유가 지원되지 않습니다',
  phl_removed:'부분 형광 제거됨',phl_saved:'부분 형광 저장됨',
  lang_applied:'✓ 언어 설정이 적용되었습니다',
  front_matter:'머리글',intro_word:'소개',dc_sections:'각 편 · 공식 선언',
  books_word:'각 서',ch_unit:'장',
  ui_lang_desc:'앱 메뉴·버튼에 표시되는 언어입니다 (경전 언어는 언어 설정 메뉴에서)',
  lang_page_note:'한국어·영어 외 언어는 교회 공식 사이트에서 실시간 로드됩니다. 인터넷 연결 필요.',
  app_title:'LDS 다국어 경전',od1:'공식 선언 1',od2:'공식 선언 2',
  listen:'음성 듣기',audio_loading:'음성 불러오는 중...',
  audio_unavailable:'이 장은 음성이 제공되지 않습니다',
  audio_female:'여성',audio_male:'남성',audio_default:'음성',
  text_settings:'텍스트 설정',font_select:'글꼴 선택 (9종)',
  font_size_lbl:'글자 크기 (12 – 50px)',theme_bg:'배경 테마',
  ver_label:'버전'
});
Object.assign(UI_STRINGS.eng,{
  copied:'Copied',bm_added:'Bookmark added',bm_removed:'Bookmark removed',
  share_copied:'Copied for sharing',share_unsupported:'Sharing not supported',
  phl_removed:'Highlight removed',phl_saved:'Highlight saved',
  lang_applied:'✓ Language settings applied',
  front_matter:'Front Matter',intro_word:'Introduction',dc_sections:'Sections · Official Declarations',
  books_word:'Books',ch_unit:' ch',
  ui_lang_desc:'The language used for app menus and buttons (scripture language is set in the Language menu)',
  lang_page_note:'Languages other than Korean/English are loaded live from the official Church site. Internet required.',
  app_title:'LDS Multilingual Scriptures',od1:'Official Declaration 1',od2:'Official Declaration 2',
  listen:'Listen',audio_loading:'Loading audio...',
  audio_unavailable:'Audio is not available for this chapter',
  audio_female:'Female',audio_male:'Male',audio_default:'Audio',
  text_settings:'Text Settings',font_select:'Font (9 options)',
  font_size_lbl:'Font Size (12 – 50px)',theme_bg:'Theme',
  ver_label:'Version'
});
Object.assign(UI_STRINGS.jpn,{
  copied:'コピーしました',bm_added:'ブックマークを追加',bm_removed:'ブックマークを削除',
  share_copied:'共有テキストをコピー',share_unsupported:'共有はサポートされていません',
  phl_removed:'部分マーカーを削除',phl_saved:'部分マーカーを保存',
  lang_applied:'✓ 言語設定を適用しました',
  front_matter:'前付け',intro_word:'紹介',dc_sections:'各章 · 公式の宣言',
  books_word:'各書',ch_unit:'章',
  ui_lang_desc:'アプリのメニュー・ボタンの表示言語です（経典の言語は言語設定で）',
  lang_page_note:'韓国語・英語以外の言語は教会公式サイトからリアルタイムで読み込まれます。インターネット接続が必要です。',
  app_title:'LDS多言語経典',od1:'公式の宣言1',od2:'公式の宣言2',
  listen:'音声を聞く',audio_loading:'音声を読み込み中...',
  audio_unavailable:'この章の音声はありません',
  audio_female:'女性',audio_male:'男性',audio_default:'音声',
  text_settings:'テキスト設定',font_select:'フォント（9種）',
  font_size_lbl:'文字サイズ (12 – 50px)',theme_bg:'テーマ',
  ver_label:'バージョン'
});

// ── meta cache (chapter headings/summaries + audio) ──
S.mc=S.mc||{};
function savMC(){try{
  var keys=Object.keys(S.mc);
  if(keys.length>200){for(var i=0;i<keys.length-200;i++)delete S.mc[keys[i]];}
  localStorage.setItem('lds_mc',JSON.stringify(S.mc));
}catch(e){}}
try{var _mc=localStorage.getItem('lds_mc');if(_mc)S.mc=JSON.parse(_mc);}catch(e){}

function metaUri(bid,ch){
  var sec=getSecURI(bid);
  if(bid==='od/1')return'/scriptures/dc-testament/od/1';
  if(bid==='od/2')return'/scriptures/dc-testament/od/2';
  if(bid==='dc')return'/scriptures/dc-testament/dc/'+ch;
  return'/scriptures/'+sec+'/'+bid+'/'+ch;
}
function metaById(wrap,id){
  var els=wrap.querySelectorAll('[id]');
  for(var i=0;i<els.length;i++){if(els[i].getAttribute('id')===id)return els[i].textContent.trim();}
  return'';
}
function parseMeta(d){
  var m={sub:'',intro:'',title:'',sum:'',audio:[]};
  try{
    var body=(d.content&&d.content.body)||'';
    if(body){
      var wrap=document.createElement('div');wrap.innerHTML=body;
      wrap.querySelectorAll('sup,.verse-number,rt,script,style').forEach(function(e){e.remove();});
      m.sub=metaById(wrap,'subtitle1');
      m.intro=metaById(wrap,'intro1');
      m.title=metaById(wrap,'title_number1');
      m.sum=metaById(wrap,'study_summary1');
    }
    var au=(d.meta&&d.meta.audio)||[];
    if(au&&au.length){m.audio=au.map(function(a){return{url:a.mediaUrl,variant:a.variant||'audio'};}).filter(function(a){return a.url;});}
  }catch(e){}
  return m;
}
function fetchMeta(lang,bid,ch){
  var ck=lang+'__'+bid+'__'+ch;
  if(S.mc[ck])return Promise.resolve(S.mc[ck]);
  var url='https://www.churchofjesuschrist.org/study/api/v3/language-pages/type/content?lang='+lang+'&uri='+encodeURIComponent(metaUri(bid,ch));
  return new Promise(function(resolve,reject){
    xhrJson(url,function(d){var m=parseMeta(d);S.mc[ck]=m;savMC();resolve(m);},function(){reject();});
  });
}

// ── render chapter heading / book front matter ──
function renderChHead(m1,m2,showL2){
  var box=document.getElementById('ch-head');if(!box||!m1)return;
  var fs=S.st.fs;
  var isFirst=(parseInt(S.ch)===1)||(S.book&&(S.book.chapter_count||1)===1);
  var h='';
  if(isFirst&&(m1.sub||m1.intro)){
    h+='<div style="padding:4px 2px 12px;border-bottom:1px solid var(--border);margin-bottom:14px">';
    if(m1.sub)h+='<div style="font-size:'+(fs+2)+'px;font-weight:700;color:var(--primary2);text-align:center;margin-bottom:'+((showL2&&m2&&m2.sub)?'2px':'10px')+'">'+eh(m1.sub)+'</div>';
    if(showL2&&m2&&m2.sub)h+='<div style="font-size:'+fs+'px;font-style:italic;color:var(--c-l2);text-align:center;margin-bottom:10px">'+eh(m2.sub)+'</div>';
    if(m1.intro)h+='<div style="font-size:'+Math.max(12,fs-2)+'px;line-height:1.7;color:var(--c-l1);text-align:left">'+eh(m1.intro)+'</div>';
    if(showL2&&m2&&m2.intro)h+='<div style="font-size:'+Math.max(11,fs-3)+'px;line-height:1.65;color:var(--c-l2);font-style:italic;text-align:left;margin-top:7px">'+eh(m2.intro)+'</div>';
    h+='</div>';
  }
  if(m1.title||m1.sum){
    h+='<div style="padding:0 2px 14px;margin-bottom:8px;border-bottom:1px solid var(--border)">';
    if(m1.title)h+='<div style="font-size:'+(fs+1)+'px;font-weight:700;color:var(--c-l1);text-align:center;margin-bottom:6px">'+eh(m1.title)+'</div>';
    if(m1.sum)h+='<div style="font-size:'+Math.max(12,fs-2)+'px;line-height:1.6;color:var(--c-l1);text-align:left">'+eh(m1.sum)+'</div>';
    if(showL2&&m2&&m2.sum)h+='<div style="font-size:'+Math.max(11,fs-3)+'px;line-height:1.55;color:var(--c-l2);font-style:italic;text-align:left;margin-top:5px">'+eh(m2.sum)+'</div>';
    h+='</div>';
  }
  box.innerHTML=h;
}

// ── official audio player ──
function audioVarLabel(v){
  if(v==='female')return t('audio_female');
  if(v==='male')return t('audio_male');
  return t('audio_default');
}
function ensureAudioEl(){
  if(!window._audEl){
    var a=document.createElement('audio');a.preload='none';
    a.addEventListener('timeupdate',audUpd);
    a.addEventListener('loadedmetadata',audUpd);
    a.addEventListener('ended',function(){var b=document.getElementById('aud-btn');if(b)b.textContent='▶';});
    window._audEl=a;document.body.appendChild(a);
  }
  return window._audEl;
}
function fmtTime(s){s=Math.floor(s||0);var m=Math.floor(s/60),ss=s%60;return m+':'+(ss<10?'0':'')+ss;}
function audUpd(){
  var a=window._audEl;if(!a)return;
  var sk=document.getElementById('aud-seek'),tm=document.getElementById('aud-time');
  if(sk&&a.duration)sk.value=(a.currentTime/a.duration)*100;
  if(tm)tm.textContent=fmtTime(a.currentTime)+(a.duration?' / '+fmtTime(a.duration):'');
}
window.stopAudio=function(){var a=window._audEl;if(a)a.pause();var b=document.getElementById('aud-btn');if(b)b.textContent='▶';};
window.toggleAudio=function(){
  var a=ensureAudioEl(),btn=document.getElementById('aud-btn'),lbl=document.getElementById('aud-lbl');
  if(!S._audUrl)return;
  if(a.getAttribute('data-src')!==S._audUrl){a.src=S._audUrl;a.setAttribute('data-src',S._audUrl);}
  if(a.paused){
    if(lbl)lbl.textContent=t('audio_loading');
    a.play().then(function(){if(btn)btn.textContent='⏸';if(lbl)lbl.textContent=t('listen');})
      .catch(function(){if(lbl)lbl.textContent=t('audio_unavailable');});
  }else{a.pause();if(btn)btn.textContent='▶';}
};
window.seekAudio=function(v){var a=window._audEl;if(!a||!a.duration)return;a.currentTime=(v/100)*a.duration;};
window.setAudioVariant=function(v){
  S.st.av=v;savST();
  (S._audVariants||[]).forEach(function(x){if(x.variant===v)S._audUrl=x.url;});
  var a=window._audEl;
  if(a){a.pause();a.removeAttribute('data-src');var btn=document.getElementById('aud-btn');if(btn)btn.textContent='▶';var lbl=document.getElementById('aud-lbl');if(lbl)lbl.textContent=t('listen');}
};
function setupAudio(m1){
  var bar=document.getElementById('audio-box');if(!bar)return;
  if(!m1||!m1.audio||!m1.audio.length){bar.innerHTML='';S._audUrl=null;S._audVariants=[];return;}
  S._audVariants=m1.audio;
  var vi=0;
  if(S.st.av){for(var i=0;i<m1.audio.length;i++){if(m1.audio[i].variant===S.st.av){vi=i;break;}}}
  S._audUrl=m1.audio[vi].url;
  var vsel='';
  if(m1.audio.length>1){
    vsel='<select onchange="setAudioVariant(this.value)" style="background:var(--bg);border:1px solid var(--border);border-radius:6px;color:var(--fg);font-size:12px;padding:4px 6px">'+
      m1.audio.map(function(a){return'<option value="'+a.variant+'"'+(a.variant===m1.audio[vi].variant?' selected':'')+'>'+audioVarLabel(a.variant)+'</option>';}).join('')+'</select>';
  }
  bar.innerHTML='<div style="display:flex;align-items:center;gap:10px;padding:9px 12px;background:var(--bg2);border:1px solid var(--border);border-radius:10px;margin-bottom:14px">'+
    '<button id="aud-btn" onclick="toggleAudio()" style="width:38px;height:38px;border-radius:50%;background:var(--primary);color:#fff;border:none;font-size:16px;cursor:pointer;flex-shrink:0">▶</button>'+
    '<div style="display:flex;flex-direction:column;flex:1;gap:3px;min-width:0">'+
    '<span id="aud-lbl" style="font-size:12px;color:var(--fg)">🔊 '+t('listen')+'</span>'+
    '<input type="range" id="aud-seek" value="0" min="0" max="100" step="0.1" oninput="seekAudio(this.value)" style="width:100%">'+
    '</div>'+
    '<span id="aud-time" style="font-size:11px;color:var(--fg3);flex-shrink:0;min-width:34px;text-align:right">0:00</span>'+
    vsel+'</div>';
}

// ── orchestrator: load meta for current chapter (online) ──
function loadChapterMeta(){
  if(!S.book)return;
  var bid=S.book.id,ch=S.ch,l1=S.st.l1,l2=S.st.l2;
  var isBible=false;
  var showL2=S.st.sl2&&!isBible&&l2!==l1;
  fetchMeta(l1,bid,ch).then(function(m1){
    setupAudio(m1);
    if(showL2){
      fetchMeta(l2,bid,ch).then(function(m2){renderChHead(m1,m2,true);}).catch(function(){renderChHead(m1,null,false);});
    }else{renderChHead(m1,null,false);}
  }).catch(function(){});
}

// ── Font selector: two columns ──
function buildFontRows(){
  return'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(140px,100%),1fr));gap:8px;padding:4px 0">'+
    FONTS.map(function(f){
      return'<button class="font-btn'+(S.st.ff===f.id?' on':'')+'" onclick="setFF(\''+f.id+'\',this)" '+
        'style="font-family:'+eh(f.css)+';padding:11px 10px;border-radius:9px;width:100%;'+
        'display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left">'+
        '<span style="font-size:15px">'+f.sample+'</span>'+
        '<span style="font-size:13px;color:inherit">'+f.n+'</span></button>';
    }).join('')+'</div>';
}

// ── Appearance page: localized ──
function buildAppearance(){
  return'<div class="s-head"><span class="s-head-title">🔤 '+t('text_settings')+'</span></div>'+
    '<div class="cfg-grp">'+
    '<div class="cfg-sec-ttl">'+t('font_select')+'</div>'+buildFontRows()+
    '<div class="cfg-sec-ttl">'+t('font_size_lbl')+'</div>'+
    '<div style="padding:12px 0;display:flex;align-items:center;gap:10px">'+
    '<button onclick="adjFs(-1)" style="padding:8px 14px;background:var(--bg2);border:1px solid var(--border);border-radius:6px;color:var(--fg);font-size:15px;cursor:pointer">A-</button>'+
    '<input type="range" min="12" max="50" value="'+S.st.fs+'" oninput="liveFs(this.value)" onchange="savFs(this.value)" style="flex:1">'+
    '<button onclick="adjFs(1)" style="padding:8px 14px;background:var(--bg2);border:1px solid var(--border);border-radius:6px;color:var(--fg);font-size:15px;cursor:pointer">A+</button>'+
    '<span style="width:32px;text-align:right;font-size:14px;color:var(--fg)" id="fs-val">'+S.st.fs+'</span></div>'+
    '<div class="cfg-sec-ttl">'+t('theme_bg')+'</div><div class="theme-row">'+
    '<button class="thm-btn'+(S.st.theme==='light'?' on':'')+'" onclick="setThm(\'light\',this)">☀️ '+t('light')+'</button>'+
    '<button class="thm-btn'+(S.st.theme==='dark'?' on':'')+'" onclick="setThm(\'dark\',this)">🌙 '+t('dark')+'</button>'+
    '<button class="thm-btn'+(S.st.theme==='sepia'?' on':'')+'" onclick="setThm(\'sepia\',this)">📜 '+t('sepia')+'</button>'+
    '</div><div class="cfg-sec-ttl">'+t('brightness')+'</div><div style="padding:10px 0;display:flex;align-items:center;gap:10px">'+
    '<span>🌑</span><input type="range" min="0.3" max="1.0" step="0.05" value="'+S.st.br+'" oninput="liveBr(this.value)" onchange="savBr(this.value)" style="flex:1"><span>☀️</span>'+
    '</div></div>';
}

// ── About page: version history (bilingual) ──
var VHIST=[
  {v:'v3.2.15',d:'2027.01',g:'v3.2',eng:['Enlarged reading text no longer enlarges book lists. Zoom on a list resets when you leave it.'],kor:['본문에서 확대한 글자 크기가 책 목록에 번지지 않습니다. 목록에서 확대한 화면은 나갔다 오면 원래 크기로 돌아갑니다.']},
  {v:'v3.2.14',d:'2026.12',g:'v3.2',rel:'v3.2.14-test.1',eng:['Compact book buttons fit more books on screen.'],kor:['각 서의 버튼 크기와 간격을 줄여 한 화면에 더 많은 책을 표시합니다.']},
  {v:'v3.2.13',d:'2026.12',g:'v3.2',rel:'v3.2.13-test.1',eng:['Interactive 19-page installation and reading guide in nine languages. Updated language list and temple and scripture icon.'],kor:['설치·사용 안내를 19쪽으로 구성했습니다. 목차와 좌우 넘기기, 9개 언어 전환을 지원합니다. 공식 언어 목록과 성전·경전 아이콘을 업데이트했습니다.']},
  {v:'v3.2.12',d:'2026.12',g:'v3.2',rel:'v3.2.12-test.1',eng:['Smaller Android package, on-demand library loading and faster scripture lookup.'],kor:['안드로이드 설치 파일을 줄이고 자료실을 필요할 때 불러옵니다. 성구 위치 검색을 개선했습니다.']},
  {v:'v3.2.11',d:'2026.12',g:'v3.2',rel:'v3.2.11-test.1',eng:['Updated reading controls and language settings. Verse actions and highlight colors open at the bottom.'],kor:['본문 도구와 언어 설정을 다듬었습니다. 구절을 누르면 화면 아래에서 형광펜, 노트, 북마크와 공유를 선택할 수 있습니다.']},
  {v:'v3.2.10',d:'2026.12',g:'v3.2',rel:'v3.2.10-test.1',eng:['New book icon. Redesigned search, settings and navigation. Backup and restore are in Settings.'],kor:['새 경전 아이콘 적용. 검색, 설정, 메뉴 디자인 개선. 백업과 복원을 설정으로 이동했습니다.']},
  {v:'v3.2.9',d:'2026.12',g:'v3.2',rel:'v3.2.9-test.1',eng:['Added reading positions and library contents.'],kor:['마지막 읽은 장·절 표시와 자료실 목차를 추가했습니다.']},
  {v:'v3.2.8',d:'2026.12',g:'v3.2',eng:['Restored earlier study features: continue reading and today passage cards, study records with tags/notebooks and JSON import/export, memorize passages with review schedule, improved search with scope and history, keyboard shortcuts'],kor:['이전 공부 기능 복원: 이어 읽기·오늘의 말씀 카드, 태그·공책 공부 기록과 JSON 가져오기·내보내기, 복습 일정이 있는 성구 익히기, 범위·기록이 있는 검색 개선, 단축키']},
  {v:'v3.2.7',d:'2026.12',g:'v3.2',eng:['Library contents open as tappable lists so each lesson text opens in the first/second languages; duplicate Library cover cards removed','Left menu redesigned with grouped sections and clear icons'],kor:['자료실 교재 차례를 눌러 들어가는 목록으로 열어 각 공과 본문이 제1 언어 위·제2 언어 아래로 열림, 중복 표지 카드 제거','왼쪽 메뉴를 구역별로 나누고 아이콘을 분명하게 다시 디자인']},
  {v:'v3.2.6',d:'2026.12',g:'v3.2',eng:['Library sub-items under each category are now pre-stored in the app, so their text opens inside the app in the first/second languages even when the Church site cannot be reached'],kor:['자료실 분류 아래 하위 항목까지 앱에 미리 저장해, 교회 사이트에 접속이 안 돼도 본문이 앱 안에서 제1 언어 위·제2 언어 아래로 열림']},
  {v:'v3.2.5',d:'2026.12',g:'v3.2',eng:['Library books, conference sessions and Guide topics open inside the app paragraph by paragraph in both languages (contents and entries were being removed while reading the page)','Guide to the Scriptures list pairs the right Korean and English topics, and each topic can be opened','Pretendard is the built-in default font; the font you pick applies to the whole app','Bottom bar sits on the bottom edge with the 3.1.5 height'],kor:['자료실의 책·대회·안내서 항목이 앱 안에서 두 언어로 문단별 표시됨(페이지를 읽을 때 차례와 본문을 지우던 오류 수정)','경전 안내서 목록의 한국어·영어 짝을 바로잡고 주제를 눌러 열 수 있게 함','기본 글꼴 프리텐다드 내장, 설정에서 고른 글꼴은 앱 전체에 적용','하단 바를 화면 맨 아래에 붙이고 3.1.5 높이로 복원']},
  {v:'v3.2.4',d:'2026.12',g:'v3.2',eng:['Fixed the app being treated as web when the shell has no bridge, which added safe-area space under the bottom bar icons','In the app the Library never shows a CORS/link-only screen; items outside the stored range open the stored section list','About screen shows the installed version large'],kor:['셸에 다리가 없을 때 앱이 웹으로 판정돼 하단 바 아이콘 아래 안전 영역 여백이 벌어지던 문제 수정','앱 안 자료실에서는 CORS·링크만 있는 화면이 나오지 않고, 저장 범위 밖 자료는 저장된 상위 목록이 열림','정보 화면에 설치 버전을 크게 표시']},
  {v:'v3.2.3',d:'2026.12',g:'v3.2',eng:['Guide and Library stored data is now built into the app as a script, so it opens without file fetching; the service worker no longer runs inside the app','Bottom bar made as slim as 3.1.5 with icons centered'],kor:['경전 안내서·자료실 저장 자료를 앱에 스크립트로 내장해 파일 불러오기 없이 바로 열림, 앱 안에서는 서비스 워커를 쓰지 않음','하단 바를 3.1.5처럼 얇게 하고 아이콘을 가운데로 맞춤']},
  {v:'v3.2.2',d:'2026.12',g:'v3.2',eng:['Guide and Library follow the first and second language settings; if a set language cannot be loaded, stored Korean/English material takes its place in the same order'],kor:['경전 안내서·자료실이 제1 언어 위·제2 언어 아래 설정을 따름, 설정 언어를 불러오지 못하면 그 자리에 한국어·영어 저장 자료를 같은 순서로 표시']},
  {v:'v3.2.1',d:'2026.12',g:'v3.2',eng:['Guide and Library read the pre-stored official data first, so the text opens inside the app in Korean above English; official links only when nothing is stored','Slimmer bottom bar: safe-area space capped so no empty gap sits under the icons'],kor:['경전 안내서·자료실이 저장 자료를 먼저 읽어 앱 안에서 한국어 위·영어 아래로 바로 열림, 공식 링크는 저장 자료가 없을 때만 보조','하단 바를 얇게 하고 안전 영역 여백을 제한해 아이콘 아래 빈 공간 제거']},
  {v:'v3.2.0',d:'2026.12',g:'v3.2',eng:['Current-feature test and final version; further upgrades planned','Web Library and Guide now read official pages pre-stored on GitHub, so they open in two languages on the web too','App and desktop keep reading the official site directly, with stored data as fallback'],kor:['현재 기능 기준 테스트·최종 버전, 이후 업그레이드 예정','웹 자료실·경전 안내서가 GitHub에 미리 저장한 공식 자료를 읽어 웹에서도 두 언어로 열림','앱·데스크탑은 공식 사이트 직접 읽기를 먼저 쓰고 저장 자료는 보조로 사용']},
  {v:'v3.1.9',d:'2026.12',g:'v3.1',eng:['Pinch zoom now works on every screen with one app-wide handler','Library covers use the official Church Library images by link; titles shown once','Guide and Library open inside the app in two languages; official links only as a fallback','Slimmer bottom bar with icons lowered'],kor:['핀치 줌을 앱 전체 하나로 모든 화면에 적용','자료실 표지는 교회 공식 라이브러리 이미지를 링크로 사용, 제목은 한 번만 표시','경전 안내서와 자료실이 앱 안에서 두 언어로 바로 열림, 공식 링크는 실패 때만 보조','하단 바를 얇게 하고 아이콘을 아래로 내림']},
  {v:'v3.1.8',d:'2026.12',g:'v3.1',eng:['Professional design polish: navy and gold palette, refined bars and bottom icons, larger readable spacing; scripture covers unchanged','Code cleanup and final checks before release'],kor:['전문적인 디자인 다듬기: 남색·금색 색상, 상단·하단 바와 하단 아이콘 세련화, 읽기 쉬운 여백; 경전 표지는 그대로 유지','출시 전 코드 정리와 최종 점검']},
  {v:'v3.1.7',d:'2026.12',g:'v3.1',eng:['Fixed Library pages in the Android app so they open inside the app paragraph by paragraph in the first/second languages','Guide to the Scriptures no longer shows an empty error screen; it opens the official page directly'],kor:['안드로이드 앱에서 자료실이 앱 안에서 제1·제2 언어 문단별로 열리도록 수정','경전 안내서의 빈 오류 화면을 없애고 공식 페이지를 직접 열도록 수정']},
  {v:'v3.1.6',d:'2026.12',g:'v3.1',eng:['Final version rebuilt from v3.1.5: later extra features removed','Chapter headings/introductions and the chapter audio list are stored in the app (Korean/English) instead of being fetched through the blocked Church API link','Library pages are read directly from the Church site and shown paragraph by paragraph, Korean above English by default and in the configured first/second languages'],kor:['3.1.5 기준으로 다시 만든 최종본: 이후 추가 기능 제거','장 말머리·서두·요약과 장별 음성 목록을 막힌 교회 API 링크로 가져오지 않고 앱에 미리 저장(한·영)','자료실은 교회 사이트 페이지를 직접 읽어 기본 한글 위·영어 아래, 설정한 제1·제2 언어로 문단별 표시']},
  {v:'v3.1.0',d:'2026.10',g:'v3.1',rel:'v3.1.5',eng:['iPhone/iPad web app published on GitHub Pages — install with Safari “Add to Home Screen” (no App Store); same features as the Android app'],kor:['아이폰·아이패드용 웹 앱 GitHub Pages 공개 — 사파리 ‘홈 화면에 추가’로 설치(앱스토어 불필요), 안드로이드 앱과 같은 기능']},
  {v:'v3.1.1',d:'2026.10',g:'v3.1',rel:'v3.1.5',eng:['Offline storage: app files and bundled Korean/English scriptures are saved on first visit; the web app updates itself automatically when online'],kor:['오프라인 저장: 첫 실행 때 앱 파일과 내장 한·영 경전을 저장해 이후 인터넷 없이 실행, 인터넷 연결 시 자동 업데이트']},
  {v:'v3.1.2',d:'2026.10',g:'v3.1',rel:'v3.1.5',eng:['iPhone screen support: safe areas (notch/home bar), full-height layout, browser pinch/double-tap zoom blocked so pinch changes the font size as in the app'],kor:['아이폰 화면 대응: 노치·홈 바 안전 영역, 전체 화면 높이, 브라우저 확대(핀치·두 번 탭) 차단으로 핀치 = 글자 크기 동일 동작']},
  {v:'v3.1.3',d:'2026.10',g:'v3.1',rel:'v3.1.5',eng:['Automatic retry when the Church server returns a cached response for another origin (also applied to the Android app)'],kor:['교회 서버가 다른 출처용 캐시 응답을 돌려줄 때 자동 재요청 (안드로이드 앱에도 적용)']},
  {v:'v3.1.4',d:'2026.10',g:'v3.1',rel:'v3.1.5',eng:['Web app: Church pages (hymns etc.) open in a Safari window so sheet music displays correctly; exit button hidden; share link points to the web address; “Add to Home Screen” guide shown in Safari'],kor:['웹 앱: 찬송가 등 교회 페이지를 사파리 창으로 열어 악보 정상 표시, 종료 버튼 숨김, 공유 링크를 웹 주소로, 사파리에서 ‘홈 화면에 추가’ 안내 표시']},
  {v:'v3.1.5',d:'2026.10',g:'v3.1',rel:'v3.1.5',eng:['Installation & user guide (Korean/English) added — opens from the app menu, also on GitHub (README) and as PDF'],kor:['설치·사용 안내서(한·영) 추가 — 앱 메뉴에서 열람, GitHub(README)와 PDF로도 제공']},
  {v:'v3.0.0',d:'2026.10',g:'v3.0',rel:'v3.0.6',eng:['Home: added a Library cover next to Guide to the Scriptures (drawn in-app, deep navy with gold rules, name in the app display language)'],kor:['홈 화면 경전 안내서 옆에 자료실 표지 추가 (앱 코드로 그린 진한 감청색·금줄 표지, 앱 표시 언어별 이름)']},
  {v:'v3.0.1',d:'2026.10',g:'v3.0',rel:'v3.0.6',eng:['Library: cover and title images from the official site are shown in full without cropping'],kor:['자료실: 공식 사이트 표지·타이틀 이미지를 자르지 않고 전체 표시']},
  {v:'v3.0.2',d:'2026.10',g:'v3.0',rel:'v3.0.6',eng:['Library: lists, contents and documents use the font selected in the app'],kor:['자료실: 목록·목차·문서 본문에 앱에서 선택한 글꼴 적용']},
  {v:'v3.0.3',d:'2026.10',g:'v3.0',rel:'v3.0.6',eng:['Library: font size (top bar, pinch-zoom, settings) now applies to every Library screen'],kor:['자료실: 글자 크기 조정(상단 메뉴·핀치 줌·설정)을 자료실 모든 화면에 적용']},
  {v:'v3.0.4',d:'2026.10',g:'v3.0',rel:'v3.0.6',eng:['Library colors: primary language deep navy, secondary language dark brown, link titles deep teal'],kor:['자료실 색 구분: 주언어 짙은 남색, 보조언어 진한 갈색, 링크 제목 짙은 청록']},
  {v:'v3.0.5',d:'2026.10',g:'v3.0',rel:'v3.0.6',eng:['Scripture screens (chapters, headings, front matter, Guide to the Scriptures) use the same primary/secondary language colors'],kor:['경전 화면(장 본문·머릿글·표제지·경전 안내서)에도 주언어·보조언어 색 구분 적용']},
  {v:'v3.0.6',d:'2026.10',g:'v3.0',rel:'v3.0.6',eng:['Version history now lists each change under its own version number (from v2.8) with GitHub release links'],kor:['버전 히스토리를 세부 항목별 버전으로 표시(v2.8부터)하고 GitHub 릴리스 링크 추가']},
  {v:'v3.0.7',d:'2026.10',g:'v3.0',rel:'v3.0.7',eng:['Library cover redrawn in-app to the provided design: solid deep navy, two thin gold rules, name centered in spaced serif letters'],kor:['자료실 표지를 첨부 디자인대로 앱 코드로 다시 그림 (단색 짙은 감청색, 가는 금줄 2개, 가운데 자간 넓은 세리프 이름)']},
  {v:'v2.17.0',d:'2026.10',g:'v2.17',rel:'v2.17.0',eng:['Added the Church Library (online): categories, magazines (Liahona etc.), Come, Follow Me, books and manuals, general conference, music and videos, with cover and title images as on the official site'],kor:['교회 자료실(온라인) 추가: 분류·잡지(리아호나 등)·와서 나를 따르라·책과 교재·연차 대회·음악·영상, 표지·타이틀 이미지는 공식 사이트 그대로']},
  {v:'v2.17.1',d:'2026.10',g:'v2.17',rel:'v2.17.0',eng:['Documents in the Library show the web page layout as-is, paragraph by paragraph in the primary and secondary language, with footnotes and links (scripture links open in the app)'],kor:['자료실 문서는 웹 본문 구성 그대로 문단마다 주언어·보조언어로 표시하고 주석·링크도 그대로 사용(경전 링크는 앱 경전 화면으로 이동)']},
  {v:'v2.17.2',d:'2026.10',g:'v2.17',rel:'v2.17.0',eng:['Hymns open the official Church hymn page in the app (lyrics, PDF sheet music and audio, as on the web), in the hymnbook of the primary language'],kor:['찬송가는 주언어 찬송가집 기준으로 교회 공식 찬송가 페이지를 앱 안에 그대로 표시(가사·PDF 악보·음원)']},
  {v:'v2.17.3',d:'2026.10',g:'v2.17',rel:'v2.17.0',eng:['Language list expanded to all 154 languages supported by the official Church site'],kor:['언어 목록을 교회 공식 사이트가 지원하는 154개 언어 전체로 확대']},
  {v:'v2.17.4',d:'2026.10',g:'v2.17',rel:'v2.17.0',eng:['Chapter headings and introductions are now left-aligned so spacing no longer widens when zoomed'],kor:['장 머릿글·책 소개를 왼쪽 정렬로 변경하여 확대 시 글자 간격이 벌어지지 않도록 수정']},
  {v:'v2.17.5',d:'2026.10',g:'v2.17',rel:'v2.17.0',eng:['App shell: full-screen video, external links open in the browser'],kor:['앱 기본 틀: 영상 전체화면 지원, 외부 링크는 브라우저로 열기']},
  {v:'v2.16.0',d:'2026.09',g:'v2.16',rel:'v2.16.0',eng:['English verses: leading pilcrow (¶) and stray leading symbols are now trimmed for a clean verse start'],kor:['영문 절 시작의 필크로(¶) 및 불필요 앞 특수문자 제거로 깔끔한 본문 시작']},
  {v:'v2.16.1',d:'2026.09',g:'v2.16',rel:'v2.16.0',eng:['Fixed 3-digit verse numbers (e.g. Psalm 119) overlapping the verse text — numbers now align cleanly'],kor:['3자리 절 번호(시편 119편 등)와 본문 글자 겹침 현상 해결 — 번호 정렬 안정화']},
  {v:'v2.16.2',d:'2026.09',g:'v2.16',rel:'v2.16.0',eng:['Preserved official ChurchofJesusChrist.org spacing with normalized whitespace rendering'],kor:['교회 공식 사이트 기준 띄어쓰기 유지(공백 정규화 렌더링)']},
  {v:'v2.15.0',d:'2026.06',g:'v2.15',rel:'v2.15.0',eng:['Chapter screen: tap the top-bar language button to pick primary & secondary languages, applied instantly'],kor:['장 화면 상단 언어 버튼에서 주언어·부언어를 선택해 즉시 적용']},
  {v:'v2.15.1',d:'2026.06',g:'v2.15',rel:'v2.15.0',eng:['Scripture selection screen now shows book names in your primary language (English-only when primary is English)'],kor:['경전 선택 화면에서 책 이름을 주언어로 표시(주언어가 영어이면 영어만 표시)']},
  {v:'v2.15.2',d:'2026.06',g:'v2.15',rel:'v2.15.0',eng:['Guide to the Scriptures content now supports pinch-to-zoom font resizing'],kor:['경전안내서 내용 화면에서 핀치 줌으로 글자 크기 조절 지원']},
  {v:'v2.15.3',d:'2026.06',g:'v2.15',rel:'v2.15.0',eng:['Top-bar language & font-size controls now appear on all reading screens, and font size applies app-wide'],kor:['상단 언어·글자크기 메뉴를 모든 읽기 화면에 표시하고 글자 크기를 앱 전체에 적용']},
  {v:'v2.14.0',d:'2026.06',g:'v2.14',rel:'v2.14.0',eng:['Old Testament & New Testament now support dual-language (secondary language) display, like the other scriptures'],kor:['구약전서·신약전서에서도 다른 경전과 동일하게 두 언어(부언어) 동시 표시 지원']},
  {v:'v2.14.1',d:'2026.06',g:'v2.14',rel:'v2.14.0',eng:['Added a Technology Stack section to the About screen'],kor:['정보 화면에 기술 스택 정보 추가']},
  {v:'v2.13.0',d:'2026.06',g:'v2.13',rel:'v2.13.0',eng:['Guide to the Scriptures: two-screen flow — pick a topic, then read it full-screen'],kor:['경전 안내서: 두 화면 흐름 — 주제를 먼저 선택, 전체 화면으로 읽기']},
  {v:'v2.13.1',d:'2026.06',g:'v2.13',rel:'v2.13.0',eng:['Guide content shown paragraph-by-paragraph, primary then secondary language'],kor:['안내서 내용을 단락별로 주언어·부언어 표시']},
  {v:'v2.13.2',d:'2026.06',g:'v2.13',rel:'v2.13.0',eng:['Guide to the Scriptures cover added next to Pearl of Great Price'],kor:['값진 진주 옆에 경전 안내서 표지 추가']},
  {v:'v2.13.3',d:'2026.06',g:'v2.13',rel:'v2.13.0',eng:['Home scripture grid: name labels removed from under the cover images'],kor:['홈 경전 목록: 표지 아래 이름 글자 제거']},
  {v:'v2.13.4',d:'2026.06',g:'v2.13',rel:'v2.13.0',eng:['Sidebar: banner image above Home; title shown on two lines'],kor:['슬라이드 메뉴: 홈 위에 배너 이미지, 제목 두 줄 표시']},
  {v:'v2.13.5',d:'2026.06',g:'v2.13',rel:'v2.13.0',eng:['Note editor: color swatches arranged in two rows'],kor:['노트 작성: 색상 표시 2단(두 줄)으로 표시']},
  {v:'v2.13.6',d:'2026.06',g:'v2.13',rel:'v2.13.0',eng:['Fixed pinch-zoom on the chapter screen (no more "undefined"; summary kept)'],kor:['장 화면 핀치줌 오류 수정(undefined 제거, 요약 유지)']},
  {v:'v2.13.7',d:'2026.06',g:'v2.13',rel:'v2.13.0',eng:['Pinch-zoom now resizes the chapter summary and verses together'],kor:['핀치줌 시 요약과 절이 함께 확대/축소']},
  {v:'v2.12.0',d:'2026.06',g:'v2.12',rel:'v2.12.0',eng:['Word/phrase-level highlight within a verse (verse menu + selection)'],kor:['절 안의 단어·문장 단위 형광 (절 메뉴·선택)']},
  {v:'v2.12.1',d:'2026.06',g:'v2.12',rel:'v2.12.0',eng:['Text selection toolbar: web search & highlight added'],kor:['본문 선택 메뉴에 웹검색·형광 추가']},
  {v:'v2.12.2',d:'2026.06',g:'v2.12',rel:'v2.12.0',eng:['Guide to the Scriptures added (bilingual split view)'],kor:['경전 안내서 추가 (이중언어 분할 화면)']},
  {v:'v2.12.3',d:'2026.06',g:'v2.12',rel:'v2.12.0',eng:['Note color picker: 10 colors as box swatches'],kor:['노트 색상 10종 박스 선택']},
  {v:'v2.12.4',d:'2026.06',g:'v2.12',rel:'v2.12.0',eng:['Pinch-zoom now also resizes chapter heading & summary'],kor:['핀치줌이 장 머리말·요약도 함께 확대']},
  {v:'v2.12.5',d:'2026.06',g:'v2.12',rel:'v2.12.0',eng:['Chapter page: tighter margins, larger verse numbers'],kor:['장 페이지: 여백 축소·절 번호 확대']},
  {v:'v2.12.6',d:'2026.06',g:'v2.12',rel:'v2.12.0',eng:['Book of Mormon front matter shown as cards'],kor:['몰몬경 표제지 등 박스로 표시']},
  {v:'v2.12.7',d:'2026.06',g:'v2.12',rel:'v2.12.0',eng:['Home & sidebar header redesigned with logo'],kor:['홈·슬라이드바 상단 로고 적용']},
  {v:'v2.12.8',d:'2026.06',g:'v2.12',rel:'v2.12.0',eng:['App-share link updated'],kor:['앱 공유 링크 수정']},
  {v:'v2.11.0',d:'2026.06',g:'v2.11',rel:'v2.11.0',eng:['Book preface & subtitle shown at the start of each book'],kor:['각 책 시작에 책 서문·부제 표시']},
  {v:'v2.11.1',d:'2026.06',g:'v2.11',rel:'v2.11.0',eng:['Chapter heading and summary shown atop every chapter'],kor:['모든 장 상단에 장 머리말·요약 표시']},
  {v:'v2.11.2',d:'2026.06',g:'v2.11',rel:'v2.11.0',eng:['Official Church audio playback per chapter (primary language)'],kor:['장별 교회 공식 음성 재생 (주언어)']},
  {v:'v2.11.3',d:'2026.06',g:'v2.11',rel:'v2.11.0',eng:['App display language limited to fully supported languages; instant full-UI switch'],kor:['앱 표시 언어를 완전 지원 언어로 제한 · 전체 UI 즉시 전환']},
  {v:'v2.11.4',d:'2026.06',g:'v2.11',rel:'v2.11.0',eng:['Default UI language set to English'],kor:['기본 표시 언어 영어로 설정']},
  {v:'v2.11.5',d:'2026.06',g:'v2.11',rel:'v2.11.0',eng:['Highlight color picker enlarged — 10 colors in two rows'],kor:['형광펜 색상 선택 확대 — 두 줄 10색']},
  {v:'v2.11.6',d:'2026.06',g:'v2.11',rel:'v2.11.0',eng:['Font selector shown in a two-column layout'],kor:['글꼴 선택 2열 레이아웃']},
  {v:'v2.9.0',d:'2026.06',g:'v2.9',eng:['Articles of Faith shown in full without verse numbers'],kor:['신앙개조 절번호 없이 전체 표시']},
  {v:'v2.9.1',d:'2026.06',g:'v2.9',eng:['Official Declarations & introductions interleaved by language'],kor:['공식선언·소개 단락별 인터리빙 (주/추가 언어)']},
  {v:'v2.9.2',d:'2026.06',g:'v2.9',eng:['Title page / introduction / witnesses as card layout'],kor:['표제지·소개·증언 박스 카드 레이아웃']},
  {v:'v2.9.3',d:'2026.06',g:'v2.9',eng:['Settings: app language + appearance merged; scripture language separated'],kor:['설정: 앱 표시언어+외관 통합 / 경전 언어 분리']},
  {v:'v2.9.4',d:'2026.06',g:'v2.9',eng:['Search runs on the app display language'],kor:['검색 앱 표시 언어 기반 동작']},
  {v:'v2.9.5',d:'2026.06',g:'v2.9',eng:['Secondary language disabled for Old/New Testament'],kor:['구약·신약 추가언어 비활성화']},
  {v:'v2.9.6',d:'2026.06',g:'v2.9',eng:['Highlights expanded to 10 colors'],kor:['형광펜 10색 확장']},
  {v:'v2.8.0',d:'2026.06',g:'v2.8',eng:['Launcher icon applied'],kor:['런처 아이콘 정식 적용']},
  {v:'v2.8.1',d:'2026.06',g:'v2.8',eng:['Screen transition fix for legacy WebView'],kor:['화면 전환 오류 수정 (구형 WebView 호환)']},
  {v:'v2.8.2',d:'2026.06',g:'v2.8',eng:['Secondary-language loading stabilized (XHR)'],kor:['추가 언어 로드 안정화 (XHR)']},
  {v:'v2.8.3',d:'2026.06',g:'v2.8',eng:['Share feature fixed'],kor:['공유하기 기능 정상화']},
  {v:'v2.8.4',d:'2026.06',g:'v2.8',eng:['Copy toast fix'],kor:['텍스트 복사 토스트 수정']},
  {v:'v2.7',d:'2026.06',eng:['App display language selection (Korean/English/Japanese)','Paragraph-level 1↔2 language interleaving','Simplified verse menu (4 buttons)','Bookmark/note icons at verse end','About / Share localized'],kor:['앱 표시 언어 선택 (한·영·일)','단락별 1↔2언어 인터리빙','절 메뉴 단순화 (4버튼)','북마크·노트 절 끝 아이콘','About·공유 다국어화']},
  {v:'v2.6',d:'2026.06',eng:['Official Declarations without verse numbers','Three/Eight Witnesses bundled','Secondary-language HTML parsing fixed','Text selection & copy enabled','Version history page added'],kor:['공식선언 절번호 삭제','세·여덟 증인 증언 내장','추가언어 파싱 수정','본문 선택·복사 가능','버전 이력 페이지 추가']},
  {v:'v2.5',d:'2026.06',eng:['Language cache persisted locally (LRU 150)','Supported languages 20 → 37','Bilingual title pages / introductions'],kor:['언어 캐시 영구 저장 (LRU 150)','지원 언어 20→37개','이중언어 표제지·소개']},
  {v:'v2.0',d:'2026.01',eng:['Full SPA redesign','Live secondary-language API loading','Dual-language display','Notes & dark mode'],kor:['전체 SPA 재설계','추가 언어 API 실시간 로드','이중언어 동시 표시','노트·다크 모드']},
  {v:'v1.0',d:'2025.10',eng:['Initial release','Korean/English offline bundle','OT/NT/BoM/D&C included'],kor:['최초 출시','한·영 오프라인 내장','구약·신약·몰몬경·교성 수록']}
];
function buildAbout(){
  var ui=(S.st&&S.st.ui)||'kor';
  var L=function(o){return ui==='kor'?o.kor:o.eng;}; // jpn falls back to eng
  var title=t('about');
  var vh_title=ui==='eng'?'Version History':ui==='jpn'?'バージョン履歴':'버전 이력';
  var dev_label=ui==='eng'?'Developer':ui==='jpn'?'開発者':'개발자';
  var contact_label=ui==='eng'?'Contact':ui==='jpn'?'連絡先':'문의';
  var bg_title=ui==='eng'?'Background':ui==='jpn'?'開発背景':'개발 배경';
  var bg_text=ui==='eng'
    ?'The official app of The Church of Jesus Christ of Latter-day Saints displays scriptures in a single language. This app was created for those who wish to read scriptures side by side in two languages. All content uses only official Church translations; no unofficial translations are included.'
    :ui==='jpn'
    ?'末日聖徒イエス・キリスト教会の公式アプリは一言語のみ表示されます。このアプリは二言語で並べて経典を読みたい方々のために作られました。すべての内容は教会の公式翻訳のみを使用しています。'
    :'예수 그리스도 후기 성도 교회의 공식 앱은 단일 언어만 표시됩니다. 이 앱은 두 가지 언어로 경전을 나란히 읽고자 하는 분들을 위해 제작되었습니다. 모든 내용은 교회 공식 번역본만을 사용하며, 임의 번역은 일절 포함하지 않습니다.';
  var sc_title=ui==='eng'?'Scriptures Included':ui==='jpn'?'収録経典':'수록 경전';
  var feat_title=ui==='eng'?'Key Features':ui==='jpn'?'主な機能':'주요 기능';
  var sc_body=ui==='eng'
    ?'• Old Testament (39) · New Testament (27)<br>• Book of Mormon (15 + title page, intro, witnesses)<br>• Doctrine & Covenants (138 + Official Declarations 1·2 + intro)<br>• Pearl of Great Price (5 + intro)'
    :ui==='jpn'
    ?'• 旧約聖書 (39) · 新約聖書 (27)<br>• モルモン書 (15 + 表題・紹介・証言)<br>• 教義と聖約 (138 + 公式の宣言1·2 + 紹介)<br>• 高価な真珠 (5 + 紹介)'
    :'• 구약전서 (39권) · 신약전서 (27권)<br>• 몰몬경 (15권 + 표제지·소개·증언)<br>• 교리와 성약 (138편 + 공식선언 1·2 + 소개)<br>• 값진 진주 (5권 + 소개)';
  var feat_body=ui==='eng'
    ?'• Dual-language display · paragraph interleaving<br>• Word-level partial highlighting<br>• Bookmarks · notes · highlights · history<br>• Full search · official audio playback<br>• Font selection · size 12–50px · pinch zoom<br>• App language: Korean / English / Japanese'
    :ui==='jpn'
    ?'• 二言語同時表示 · 段落インターリーブ<br>• 単語単位の部分マーカー<br>• ブックマーク · メモ · マーカー · 履歴<br>• 全文検索 · 公式音声再生<br>• フォント選択 · 12–50px · ピンチズーム<br>• 表示言語: 韓国語 / 英語 / 日本語'
    :'• 문단마다 주 언어 아래에 보조 언어 표시<br>• 선택한 단어에 색상 표시<br>• 북마크 · 노트 · 형광 · 기록<br>• 전체 검색 · 공식 음성 재생<br>• 글꼴 선택 · 12–50px · 핀치 줌<br>• 표시 언어: 한국어 / 영어 / 일본어';
  var src_label=ui==='eng'?'Scripture source: churchofjesuschrist.org (official Church site)':ui==='jpn'?'経典出典: churchofjesuschrist.org（教会公式サイト）':'경전 자료 출처: churchofjesuschrist.org (교회 공식 사이트)';
  var devName=ui==='eng'?'Seoul South Stake, Gangnam 2nd Ward':ui==='jpn'?'ソウル南ステーク 江南第2ワード':'서울 남스테이크 강남2 와드';
  var tech_title=ui==='eng'?'Technology Stack':ui==='jpn'?'技術スタック':'기술 스택';
  var tech_body=ui==='eng'
    ?'• HTML5, CSS and JavaScript in Android WebView (Java)<br>• Bundled Korean and English scriptures with local search<br>• Online library and media from churchofjesuschrist.org<br>• Device storage (localStorage) and JSON record backup<br>• SVG artwork rendered to PNG for Android and the web'
    :ui==='jpn'
    ?'• HTML5、CSS、JavaScript、Android WebView（Java）<br>• 韓国語と英語の経典を内蔵、端末内検索<br>• 教会公式サイトの資料とメディアをオンラインで表示<br>• 端末内保存（localStorage）と記録のJSONバックアップ<br>• SVGからAndroidとウェブ用のPNGを生成'
    :'• HTML5, CSS, JavaScript와 안드로이드 WebView(Java)<br>• 한국어·영어 경전 내장 및 기기 내 검색<br>• 교회 공식 사이트의 자료와 미디어 온라인 연결<br>• 기기 내 저장소(localStorage)와 기록 백업 파일(JSON)<br>• 벡터 원본(SVG)에서 안드로이드·웹용 아이콘(PNG) 생성';

  var vh=(window.renderVHist?window.renderVHist(L):'');

  return'<div class="s-head"><span class="s-head-title">'+title+'</span></div>'+
    '<div class="about-wrap">'+
    '<div style="width:80px;height:80px;margin:0 auto 14px;border-radius:50%;overflow:hidden;background:var(--primary);display:flex;align-items:center;justify-content:center;box-shadow:0 3px 12px rgba(0,0,0,.25)">'+
    '<img src="assets/img/logo.png" style="width:72px;height:72px;object-fit:contain" onerror="this.outerHTML=\'<span style=&quot;font-size:40px&quot;>✦</span>\'"></div>'+
    '<div class="about-ver">'+t('ver_label')+' 3.2.15</div>'+
    '<div style="margin:0 0 20px;text-align:left;background:var(--bg2);border-radius:10px;padding:12px 14px">'+
    '<p class="release-heading">'+vh_title+'</p><p style="font-size:14px;line-height:1.65">'+L(VHIST[0])[0]+'</p>'+
    '<details><summary>'+(ui==='kor'?'전체 버전 이력':ui==='jpn'?'すべての履歴':'All versions')+'</summary>'+vh+'</details></div>'+
    '<div class="about-desc" style="text-align:left">'+
    '<p style="font-weight:700;font-size:15px;margin-bottom:8px;color:var(--fg)">'+bg_title+'</p>'+
    '<p style="margin-bottom:14px">'+bg_text+'</p>'+
    '<p style="font-weight:700;margin-bottom:6px">'+(ui==='kor'?'개발 과정':ui==='jpn'?'開発の流れ':'Development')+'</p>'+
    '<p style="margin-bottom:14px">'+(ui==='kor'?'한국어와 영어 경전을 기기에 담는 기능에서 시작해 문단별 대조와 개인 기록을 추가했습니다. 3.2.9에서는 책별 읽기 위치와 자료실 탐색을 개선했고, 3.2.10에서는 검색과 설정을 정리했습니다.':ui==='jpn'?'韓国語と英語の経典に段落ごとの対訳と記録機能を追加し、3.2.9で読書位置と資料の閲覧、3.2.10で検索と設定を改善しました。':'The offline Korean and English reader gained parallel paragraphs and personal notes. Version 3.2.9 improved reading positions and library navigation. Version 3.2.10 simplifies search and settings.')+'</p>'+
    '<p style="font-weight:700;font-size:14px;margin-bottom:6px;color:var(--fg)">'+sc_title+'</p>'+
    '<p style="margin-bottom:14px">'+sc_body+'</p>'+
    '<p style="font-weight:700;font-size:14px;margin-bottom:6px;color:var(--fg)">'+feat_title+'</p>'+
    '<p style="margin-bottom:14px">'+feat_body+'</p>'+
    '</div>'+
    '<div style="background:var(--bg2);border-radius:10px;padding:12px 14px;margin-bottom:16px;text-align:left">'+
    '<p style="font-size:12px;font-weight:700;color:var(--primary2);margin-bottom:8px">'+dev_label+'</p>'+
    '<p style="font-size:13px;color:var(--fg);line-height:1.8">'+devName+'<br><b>Peter S. Choi</b></p>'+
    '<p style="font-size:12px;font-weight:700;color:var(--primary2);margin:10px 0 6px">'+contact_label+'</p>'+
    '<p style="font-size:13px;color:var(--fg)"><a href="mailto:ntec21c@gmail.com" style="color:var(--primary2)">ntec21c@gmail.com</a></p>'+
    '</div>'+
    '<div style="background:var(--bg2);border-radius:10px;padding:12px 14px;margin-bottom:16px;text-align:left">'+
    '<p style="font-size:12px;font-weight:700;color:var(--primary2);margin-bottom:8px">'+tech_title+'</p>'+
    '<p style="font-size:12px;color:var(--fg);line-height:1.9">'+tech_body+'</p>'+
    '</div>'+
    '<div class="about-credit">'+src_label+'</div>'+
    '</div>';
}
