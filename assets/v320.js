/* v3.2: bundled headings, opt-in streaming, official online library. */
(function () {
  'use strict';
  var SITE = 'https://www.churchofjesuschrist.org';
  var TEXT = {
    kor: { library:'자료실', online:'웹에서는 교회 공식 자료실이 한 언어로 열립니다. 단락별 한영 보기는 안드로이드 앱에서 됩니다. 열람 후 이 앱으로 돌아오세요.', offline:'현재 오프라인입니다. 인터넷에 연결한 뒤 아래 메뉴를 열어 주세요.', all:'공식 자료실 전체 보기', listen:'음성 듣기', loading:'음성 연결 중…', failed:'음성을 연결하지 못했습니다. 다시 눌러 주세요.', missing:'이 언어의 머리말은 아직 저장되어 있지 않습니다.', unknown:'음성 지원 정보가 아직 없습니다.', noaudio:'이 언어·장에는 등록된 공식 음원이 없습니다.' },
    eng: { library:'Library', online:'On the web the official Church library opens in one language. Paragraph-by-paragraph bilingual reading works in the Android app. Return to this app after reading.', offline:'You are offline. Connect to the internet to open these pages.', all:'Open the complete library', listen:'Listen', loading:'Connecting audio…', failed:'Could not play audio. Try again.', missing:'Headings for this language are not bundled yet.', unknown:'Audio availability has not been checked.', noaudio:'No official audio is listed for this language and chapter.' },
    jpn: { library:'ライブラリー', online:'教会公式ライブラリーをオンラインで開きます。閲覧後はアプリに戻ってください。', offline:'オフラインです。インターネット接続後に開いてください。', all:'公式ライブラリー全体', listen:'音声を聞く', loading:'音声に接続中…', failed:'音声を再生できません。もう一度お試しください。', missing:'この言語の見出しはまだ保存されていません。', unknown:'音声情報は未確認です。', noaudio:'この言語と章には公式音声が登録されていません。' }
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
    if(!a.paused){
      audioGeneration++;
      a.pause();
      if(button)button.textContent='▶';
      var pausedLabel=document.getElementById('aud-lbl');
      if(pausedLabel)pausedLabel.textContent=tx('listen');
      return;
    }
    if(a.error)a.removeAttribute('data-src');
    var generation=++audioGeneration;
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
    var button=document.getElementById('aud-btn');if(button)button.setAttribute('aria-label',tx('listen'));
    var seek=document.getElementById('aud-seek');if(seek)seek.setAttribute('aria-label',S.st.ui==='kor'?'음성 재생 위치':'Audio position');
    var variant=box.querySelector && box.querySelector('select');if(variant)variant.setAttribute('aria-label',S.st.ui==='kor'?'음성 선택':'Audio voice');
  };

  var CATEGORIES = [
    ['jesus-christ','예수 그리스도','Jesus Christ','イエス・キリスト'],
    ['scriptures','경전','Scriptures','聖典'],
    ['general-conference','연차 대회','General Conference','総大会'],
    ['come-follow-me','와서 나를 따르라','Come, Follow Me','わたしに従ってきなさい'],
    ['music','음악','Music & Hymns','音楽・賛美歌'],
    ['handbooks-and-callings','지침서 및 부름','Handbooks and Callings','手引きと召し'],
    ['magazines','잡지','Magazines & Liahona','機関誌・リアホナ'],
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
    ['archived-content','파일 저장소에 있는 자료','Archived Content','アーカイブ資料'],
    ['notes','노트','Notes','ノート']
  ];
  // Keep official pages inert. Only copy text and validated study paths.
  const inReader = window.location?.origin === 'https://appassets.androidplatform.net' || !!window.Android;
  const studyPath = /^\/study(?:\/[a-zA-Z0-9_~-][a-zA-Z0-9_.~-]*)*\/?$/;
  const languages = () => [...new Set([S.st.l1 || 'kor', S.st.l2 || 'eng'])];
  function pathOf(href) {
    try {
      const u = new URL(href,SITE);
      if (u.origin === SITE && studyPath.test(u.pathname)) return u.pathname;
    } catch (_) {}
  }
  function node(tag,text,lang) {
    const el=document.createElement(tag);
    el.textContent=text;
    el.dir='auto';
    if(lang) el.lang=({kor:'ko',eng:'en',jpn:'ja',zhs:'zh-Hans',zho:'zh-Hant'})[lang]||lang;
    return el;
  }
  function linkTo(path,title) {
    const a=node('a',title);
    a.href=SITE+path+'?lang='+encodeURIComponent(languages()[0]);
    a.style.cssText='display:block;color:inherit;padding:.7em 0;border-bottom:1px solid var(--border)';
    a.onclick=e=>{e.preventDefault();window.libGo('read',path,title)};
    return a;
  }
  // Rebuild the original document hierarchy without importing remote code or attributes.
  function libraryImage(src,alt){
    if(!src)return null;
    let u;
    try{u=new URL(src,SITE)}catch(_){return null}
    if(u.protocol!=='https:'||u.username||u.password||!/(^|\.)(churchofjesuschrist\.org|ldscdn\.org)$/.test(u.hostname))return null;
    const image=document.createElement('img');
    image.loading='lazy';image.alt=alt||'';image.referrerPolicy='no-referrer';image.src=u.href;
    return image;
  }
  function renderOriginal(main,other,frag){
    const allowed=new Set('header section aside figure figcaption blockquote table thead tbody tfoot tr th td caption ul ol li dl dt dd h1 h2 h3 h4 h5 h6 p strong b i em u small br span sub sup div hr'.split(' '));
    const classes=new Set('title-number title intro subtitle kicker author-name author-role byline line for-teacher aside verse-number'.split(' '));
    const ids=new Map([...main.parts].map(([key,p])=>[p.el,key]));
    const idxOf=new Map([...main.parts.values()].map(p=>[p.el,p.idx]));
    const otherList=other?[...other.parts.entries()]:[];
    const usedOther=new Set();
    function openNote(note,marker){
      window.libCloseFn?.();
      const bg=node('div',''), sheet=node('div',''), head=node('div','');
      bg.id='lib-fn-bg';sheet.id='lib-fn';head.className='h';
      const close=node('button',S.st.ui==='kor'?'닫기':'Close');
      head.append(node('span',marker),close);
      sheet.append(head);
      for(const child of note.childNodes)copy(child,sheet,false);
      bg.append(sheet);document.body.append(bg);
      close.onclick=window.libCloseFn=()=>{bg.remove();window.libCloseFn=null};
      bg.onclick=e=>{if(e.target===bg)close.click()};
      close.focus();
    }
    function copy(el,target,secondary){
      if(el.nodeType===3){target.append(document.createTextNode(el.nodeValue));return}
      if(el.nodeType!==1)return;
      const tag=el.localName;
      if(el.matches('nav,footer,script,style,link,meta,form,button,iframe,svg,object,template,noscript,video,audio,[hidden],.eden-breadcrumbs__li,.hideForPrint,.inlineFootnotes,.study-notes'))return;
      if(tag==='img'){
        if(secondary)return;
        const img=libraryImage(el.getAttribute('src'),el.getAttribute('alt'));
        if(img){if(el.closest('.byline,.image-cropper'))img.className='headshot';target.append(img)}
        return;
      }
      if(el.matches('a.note-ref,a.study-note-ref')){
        if(secondary)return;
        const id=(el.getAttribute('href')||'').slice(1);
        const note=main.notes.get(id);
        if(!note)return;
        const marker=el.textContent.trim()||el.querySelector('sup')?.getAttribute('data-value')||id.replace(/^note/,'');
        const ref=node('a',marker);
        ref.href='#';ref.className='note-ref';
        ref.onclick=e=>{e.preventDefault();openNote(note,marker)};
        target.append(ref);
        return;
      }
      let dest=target;
      if(allowed.has(tag)){
        dest=document.createElement(tag);
        for(const c of el.classList)if(classes.has(c))dest.classList.add(c);
        if(tag==='th'||tag==='td'){
          dest.colSpan=Math.min(40,el.colSpan||1);dest.rowSpan=Math.min(100,el.rowSpan||1);
        }
        if(tag==='table'){
          const wrap=document.createElement('div');wrap.style.overflowX='auto';
          target.append(wrap);wrap.append(dest);
        }else target.append(dest);
      }else if(tag==='a'){
        const path=pathOf(el.getAttribute('href')||'');
        if(path){
          dest=linkTo(path,el.textContent.trim());dest.textContent='';dest.removeAttribute('style');target.append(dest);
        }
      }
      for(const child of el.childNodes)copy(child,dest,secondary);
      if(secondary||!ids.has(el))return;
      dest.lang=node('span','',main.lang).lang;dest.dir='auto';
      let pair=other?.parts.get(ids.get(el));
      if(pair)usedOther.add(ids.get(el));
      if(!pair&&other){const cand=otherList[idxOf.get(el)];if(cand&&!usedOther.has(cand[0])){pair=cand[1];usedOther.add(cand[0]);}}
      if(!pair)return;
      const inside=['li','dt','dd','td','th','figcaption'].includes(tag);
      const line=node(inside?'span':tag==='p'?'p':'div','',other.lang);
      line.className='lib-l2';
      if(inside){line.style.display='block';line.style.marginTop='.2em'}
      if(pair.el){for(const child of pair.el.childNodes)copy(child,line,true);}else line.textContent=pair.text;
      (inside?dest:target).append(line);
    }
    for(const child of main.article.childNodes)copy(child,frag,false);
    return usedOther;
  }
  async function fetchPageHtml(path,lang){
    // 1) Android 앱 내부 주소가 가로채는 경로. 2) 앱 다리. 3) 직접 접속(웹은 CORS로 막힐 수 있음).
    try{
      const r=await fetch('/library-page?'+new URLSearchParams({path,lang}),{cache:'no-store'});
      if(r.ok)return await r.text();
    }catch(e){}
    if(window.Android&&Android.fetchLibraryPage){
      const html=await Android.fetchLibraryPage(path,lang);
      if(html)return html;
    }
    const r=await fetch(SITE+path+'?lang='+encodeURIComponent(lang),{cache:'no-store'});
    if(!r.ok)throw Error('unavailable');
    return await r.text();
  }
  async function readPage(path,lang) {
    const template=document.createElement('template');
    template.innerHTML=await fetchPageHtml(path,lang);
    const root=template.content.querySelector('main')||template.content;
    root.querySelectorAll('.eden-breadcrumbs__li').forEach(el=>el.remove());
    const article=root.querySelector('article');
    const uri=article?.getAttribute('data-uri');
    const doc=article && !uri?.endsWith('/_manifest') && article.querySelector('p[id],.body-block');
    const parts=new Map(), notes=new Map();
    if(doc){
      if(uri && '/study'+uri!==path) throw Error('wrong document');
      const expected=({kor:'ko',eng:'en',jpn:'ja'})[lang];
      if(expected && article.lang && ![expected,lang].includes(article.lang.split('-')[0])) throw Error('wrong language');
      if(!path.startsWith('/study/scriptures/')){
        article.querySelectorAll('.paragraph-number,.para-number,.verse-number,[data-paragraph-number].number').forEach(n=>n.remove());
      }
      for(const li of article.querySelectorAll('footer.inlineFootnotes li')){
        const id=li.querySelector('p[id]')?.id.split('_')[0];
        if(id?.startsWith('note'))notes.set(id,li);
        const number=li.getAttribute('data-full-marker')?.match(/^(\d+)\.$/);
        if(number)notes.set('note'+number[1],li);
      }
      article.querySelectorAll('nav,footer,.inlineFootnotes,script,style,.footnotes,.study-notes').forEach(n=>n.remove());
      const tags='p,h1,h2,h3,h4,h5,h6,li,dt,dd,figcaption,th,td';
      let i=0; const seq={};
      for(const el of article.querySelectorAll(tags)){
        if(/^note[0-9]+[a-z]+_/.test(el.id)||el.closest('nav,.eden-breadcrumbs__li,aside.study-notes')||el.querySelector(tags))continue;
        const text=el.textContent.trim();
        if(text){
          const heading=/^H[1-6]$/.test(el.tagName);
          const title=el.tagName==='H1'&&el===article.querySelector('h1');
          const id=title?'@title':el.id||('@seq:'+el.tagName+':'+(seq[el.tagName]=(seq[el.tagName]||0)+1));
          parts.set(id,{text,heading,el,idx:i++});
        }
      }
    }else{
      for(const a of root.querySelectorAll('a[href]')){
        let address;try{address=new URL(a.getAttribute('href'),SITE)}catch(_){continue}
        const key=path==='/study' && address.origin===SITE && address.pathname==='/notes'
          ? '/notes' : pathOf(a.getAttribute('href'));
        if(!key||key===path||key==='/study'||path.startsWith(key+'/')||parts.has(key))continue;
        const label=a.querySelector('[class$="_title"]');
        const text=(label||a).textContent.trim().replace(/\s+/g,' ');
        if(text) parts.set(key,{text,src:a.querySelector('img')?.getAttribute('src')});
      }
    }
    if(!parts.size) throw Error('empty');
    return {doc:!!doc,parts,lang,article,notes};
  }
  function coverLabels(card,category,pages,langs){
    const label=card.querySelector('span');
    const key=category[0]==='notes'?'/notes':'/study/'+category[0];
    const labels=langs.map((lang,i)=>{
      const local=({kor:1,eng:2,jpn:3})[lang];
      const text=pages[i]?.parts.get(key)?.text || (local && category[local]);
      if(!text)return null;
      const line=node('span',text,lang);
      line.style.display='block';
      if(i)line.style.cssText+=';margin-top:.28em;font-weight:400';
      return line;
    }).filter(Boolean);
    if(labels.length)label.replaceChildren(...labels);
  }
  async function localizeCovers(grid,token){
    const langs=languages();
    const cards=Array.from(grid.children);
    cards.forEach((a,i)=>coverLabels(a,CATEGORIES[i],[],langs));
    const pages=await Promise.all(langs.map(l=>readPage('/study',l).catch(()=>null)));
    if(!grid.isConnected||token!==S._libTok)return;
    cards.forEach((a,i)=>coverLabels(a,CATEGORIES[i],pages,langs));
  }
  async function displayPage(path,token,screen){
    const ko=S.st.ui==='kor';
    const box=node('main',ko?'자료를 불러오는 중…':'Loading…');
    box.id='lib-doc';
    box.style.cssText='line-height:1.7;overflow-wrap:anywhere;font-size:'+S.st.fs+'px';
    screen.replaceChildren(box);
    screen.scrollTop=0;
    const langs=languages();
    const pages=await Promise.all(langs.map(l=>readPage(path,l).catch(()=>null)));
    if(S.nav!=='lib'||token!==S._libTok||!box.isConnected)return;
    box.textContent='';
    const main=pages[0]||pages[1];
    let other=pages[0]&&pages[1]?.doc===main.doc?pages[1]:null;
    let machineNote=false;
    if(main&&main.doc&&langs.length>1&&!other&&window.LDSTranslateStore){
      // 공식 번역이 한 언어만 있으면 실시간 번역해 함께 표시하고, 번역은 저장해 재사용한다.
      const target=langs.find(l=>l!==main.lang);
      const entries=[...main.parts.entries()];
      const done=await LDSTranslateStore.translateParagraphs(entries.map(([,p])=>p.text),main.lang,target);
      if(S.nav!=='lib'||token!==S._libTok||!box.isConnected)return;
      const parts=new Map();
      entries.forEach(([id],i)=>{if(done[i].translated)parts.set(id,{text:done[i].text,heading:entries[i][1].heading,el:null,machine:true});});
      if(parts.size){other={doc:true,parts,lang:target,article:null,notes:new Map(),machine:true};machineNote=true;}
    }
    if(machineNote){
      box.append(node('div',ko?'공식 번역이 없어 기기에서 번역해 함께 표시합니다. 번역은 저장되어 다음에는 그대로 씁니다.':'No official translation; shown with on-device translation, saved for reuse.'));
    }
    if(!main || (langs.length>1&&!other)){
      const notice=node('div',ko?'일부 자료를 불러오지 못했습니다. ':'Some material is unavailable. ');
      const retry=node('button',ko?'다시 시도':'Retry');
      retry.onclick=()=>window.renderScreen();
      notice.append(retry);
      box.append(notice);
      if(!main)return;
    }
    const frag=document.createDocumentFragment();
    box.style.fontFamily=window.getFontCss?getFontCss():'inherit';
    box.style.setProperty('--lib-fs',S.st.fs+'px');
    if(main.doc){
      box.className='lib-article';
      var usedOther=renderOriginal(main,other,frag);
    }else{
      const grid=[...main.parts.values()].some(p=>p.src);
      const list=node('div','');
      list.className=grid?'lib-grid':'lib-toc';
      frag.append(list);
      for(const [key,p] of main.parts){
      const row=linkTo(key,p.text);
      row.removeAttribute('style');
      row.textContent='';
      row.className=grid?'lib-card':'lib-toc-r';
      const img=libraryImage(p.src,'');
      if(img){
        const cover=node('div','');cover.className='lib-cover';cover.append(img);row.append(cover);
      }
      row.append(node('div',p.text,main.lang));
      const pair=other?.parts.get(key);
      if(pair){
        const translation=node('div',pair.text,other.lang);
        translation.style.cssText='color:var(--c-l2,#885736);margin-top:.25em;font-size:.94em';
        row.append(translation);
      }
      list.append(row);
      }
    }
    if(main.doc&&other){
      const rest=[...other.parts].filter(([id])=>!main.parts.has(id)&&!(usedOther&&usedOther.has(id)));
      if(rest.length){
        const details=node('details','');
        details.append(node('summary',ko?'대응 문단이 없는 번역':'Unmatched paragraphs'));
        rest.forEach(([,p])=>details.append(node('p',p.text,other.lang)));
        frag.append(details);
      }
    }
    box.append(frag);
  }
  var renderBefore=window.renderScreen;
  window.renderScreen=function() {
    if(window.libCloseFn)window.libCloseFn();
    if(S.nav!=='lib') return renderBefore.apply(this,arguments);
    window.stopAudio(); if(window.libCloseFn)window.libCloseFn();
    S._libTok=(S._libTok||0)+1;
    showTopBar(tx('library'));
    var sc=document.getElementById('screen'), i=S.st.ui==='kor'?1:S.st.ui==='jpn'?3:2;
    if(inReader && S.sp?.uri?.startsWith('read:') && studyPath.test(S.sp.uri.slice(5))){
      showTopBar(S.sp.title||tx('library'));
      return displayPage(S.sp.uri.slice(5),S._libTok,sc);
    }
    var j=S.st.l2==='kor'?1:S.st.l2==='jpn'?3:2;
    var tiles=CATEGORIES.map(function(c,index){
      var url=c[0]==='notes'?SITE+'/notes?lang='+encodeURIComponent(S.st.l1):official('/'+c[0]);
      var src=(window.libraryCovers||[])[index];
      var sub=(!inReader&&j!==i)?'<span style="display:block;font-weight:400;font-size:.9em;opacity:.75">'+esc(c[j])+'</span>':'';
      return '<a class="lds-official-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+
        (src?'<img alt="" src="'+src+'">':'')+'<span>'+esc(c[i])+sub+'</span></a>';
    });
    sc.innerHTML='<main id="lib-doc" style="font-size:'+S.st.fs+'px">'+
      '<nav class="lds-library-grid" aria-label="'+esc(tx('library'))+'">'+tiles.join('')+'</nav>'+
      '<footer><p id="lds-network-note" role="status">'+esc(tx(navigator.onLine?'online':'offline'))+'</p>'+
      anchor(official(''),tx('all'))+(S.st.l2&&S.st.l2!==S.st.l1?' '+anchor(official('',S.st.l2),tx('all')+' ('+esc(S.st.l2)+')'):'')+'</footer></main>';
    if(inReader){
      sc.querySelectorAll('a.lds-official-link').forEach(a=>{
        const path=pathOf(a.href);
        if(!path)return;
        a.classList.remove('lds-official-link');
        a.removeAttribute('target');
        a.onclick=e=>{e.preventDefault();window.libGo('read',path,a.querySelector('span span')?.textContent||a.textContent)};
      });
      sc.querySelector('footer')?.remove();
      localizeCovers(sc.querySelector('.lds-library-grid'),S._libTok);
    }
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
    if(S.nav==='lib'){var el=document.getElementById('lib-doc');if(el){el.style.fontSize=S.st.fs+'px';el.style.setProperty('--lib-fs',S.st.fs+'px');}return;}
    if(prevFs)prevFs.apply(this,arguments);
    if(S.nav==='cv'&&S.book){var db=window.LDS_CHAPTER_META||{};window.renderChHead(db[key(S.st.l1)],db[key(S.st.l2)],S.st.sl2&&S.st.l1!==S.st.l2);}
  };
})();
