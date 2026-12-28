/* 하단 스터디 패널: 본문을 떠나지 않고 구절 본문(제1 언어 위, 제2 언어 아래),
   KnoWhy/Evidence 연결 자리, 관련 자료를 보여준다. */
(function(){'use strict';
 const old=window.vpOpen;
 window.vpOpen=function(){old.apply(this,arguments);let b=document.getElementById('verse-study');
  if(!b){b=document.createElement('button');b.id='verse-study';b.className='verse-study';
   b.onclick=()=>{closeVP();openStudyPanel();};document.getElementById('vp').appendChild(b);}
  b.textContent=S.st.ui==='eng'?'Study this verse':'이 구절 연구하기';};
 function node(tag,text){const e=document.createElement(tag);e.textContent=text||'';return e;}
 function langName(code){const f=(window.LANGS||[]).find(x=>x.c===code);return f?f.n:code;}
 // 표시 순서: 제1 언어, 제2 언어. 내장 본문이 없는 언어는 한국어·영어로 대신한다.
 function displayPair(){
  const pair=[];
  for(const code of [S.st.l1,S.st.sl2?S.st.l2:null]){
   if(!code||pair.includes(code))continue;
   pair.push((code==='kor'||code==='eng')?code:(pair.includes('kor')?'eng':'kor'));
  }
  return [...new Set(pair)];
 }
 async function loadArticles(){
  const out=new Map();
  for(const name of ['bundled.json','published.json']){
   try{const r=await fetch('study/'+name,{cache:'no-store'});if(!r.ok)continue;
    const data=await r.json();
    for(const a of (data.articles||[]))out.set(a.series+':'+a.number,a);
   }catch(e){/* 자료가 없으면 빈 상태로 표시한다 */}
  }
  // 수집 자료(study/data/): 목록을 읽고 글 파일을 가져와 같은 모양으로 맞춘다.
  // 검수 상태는 그대로 표시하며, 번역이 없는 글은 제목·출처만 연결한다.
  try{const r=await fetch('study/data/index.json',{cache:'no-store'});
   if(r.ok){const index=await r.json();
    for(const entry of (index.articles||[])){
     try{const fr=await fetch('study/data/'+entry.file,{cache:'no-store'});if(!fr.ok)continue;
      const a=await fr.json();
      out.set(a.kind+':'+a.number,{series:a.kind==='knowy'?'knowhy':'evidence',
       number:a.number,title:a.sourceTitle,titleKo:a.titleKo||'',
       references:(a.refs||[]),status:(a.translation||{}).status||'collected',
       sourceUrl:a.sourceUrl});
     }catch(e){/* 한 글이 깨져도 나머지는 표시한다 */}
    }
   }
  }catch(e){/* 수집 목록이 없으면 빈 상태로 표시한다 */}
  return [...out.values()];
 }
 window.openStudyPanel=function(){
  if(!S.book)return;
  const en=S.st.ui==='eng',book=S.book.id,ch=Number(S.ch),verse=Number(S.pvn)||1,bn=getBN(S.book);
  let d=document.getElementById('verse-study-dialog');
  if(!d){d=node('dialog');d.id='verse-study-dialog';d.setAttribute('aria-labelledby','verse-study-title');
   d.style.cssText='position:fixed;inset:auto 0 0 0;margin:0;width:100%;max-width:100%;max-height:72vh;overflow:auto;border:none;border-radius:16px 16px 0 0;padding:16px 18px 28px;box-shadow:0 -8px 32px rgba(0,0,0,.35)';
   document.body.appendChild(d);}
  d.replaceChildren();
  const close=node('button',en?'Close':'닫기');close.onclick=()=>d.close();
  const title=node('h2',(en?bn.eng:bn.kor)+' '+ch+':'+verse);title.id='verse-study-title';
  d.append(close,title);
  const cd=(SCRIPTURE_DB[book]||{})[ch]||{};
  for(const key of displayPair()){
   if(cd[key]&&cd[key][verse-1])d.append(node('h3',langName(key)),node('p',cleanVerse(cd[key][verse-1])));
  }
  // KnoWhy / Evidence (Scripture Central) 연결 자리
  d.append(node('h3','KnoWhy · Evidence'));
  const knowhyBox=node('div',en?'Checking study articles…':'연구 자료를 확인하는 중…');
  d.append(knowhyBox);
  const refKo=bn.kor+' '+ch+':'+verse,refEn=bn.eng+' '+ch+':'+verse;
  loadArticles().then(articles=>{
   knowhyBox.replaceChildren();
   const matched=articles.filter(a=>window.KnowyPipeline&&window.KnowyPipeline.refMatches
    ?window.KnowyPipeline.refMatches(a.references,book,ch,verse,[bn.kor,bn.eng])
    :(a.references||[]).some(r=>r===refKo||r===refEn||r===book+'.'+ch+'.'+verse));
   if(!articles.length){
    knowhyBox.append(node('p',en?'No translated KnoWhy/Evidence articles are bundled yet. Collection and reviewed translation are still in progress.':'아직 번역된 KnoWhy/Evidence 자료가 들어 있지 않습니다. 자료 수집과 검수 번역이 진행 중입니다.'));
   }else if(!matched.length){
    knowhyBox.append(node('p',en?'No KnoWhy/Evidence article is linked to this verse yet.':'이 구절에 연결된 KnoWhy/Evidence 자료가 아직 없습니다.'));
   }
   for(const a of matched.slice(0,10)){
    const link=node('a',(a.series==='knowhy'?'KnoWhy':'Evidence')+' #'+a.number+' · '+(a.titleKo||a.title));
    link.href='study/index.html?q='+encodeURIComponent(refKo);
    knowhyBox.append(link,node('p',a.title));
    if(a.status&&window.KnowyPipeline)knowhyBox.append(node('p',
     window.KnowyPipeline.statusLabel({translation:{status:a.status}},en?'eng':'kor')));
    if(a.sourceUrl){const src=node('a',en?'Original article ↗':'원문 보기 ↗');
     src.href=a.sourceUrl;src.target='_blank';src.rel='noopener noreferrer';knowhyBox.append(src);}
   }
   const browse=node('a',en?'Browse KnoWhy / Evidence →':'KnoWhy / Evidence 자료 보기 →');
   browse.href='study/index.html?q='+encodeURIComponent(refKo);
   const source=node('a','Scripture Central ↗');
   source.href='https://scripturecentral.org/';source.target='_blank';source.rel='noopener noreferrer';
   knowhyBox.append(browse,node('br'),source);
  });
  const context={book,chapter:ch,verse};
  const personal=(()=>{try{return JSON.parse(localStorage.getItem('lds-study-hub-v1')||'{}').links||[];}catch(e){return [];}})();
  const matches=StudyHub.search(STUDY_CATALOG.concat(Array.isArray(personal)?personal:[])
   .filter(x=>x.language==='both'&&!['video','audio','tool'].includes(x.type)),{context,related:true});
  d.append(node('h3',en?'Related resources':'관련 자료'));
  if(!matches.length)d.append(node('p',en?'No linked resource for this verse yet. You can link your own material.':'이 구절에 연결된 자료가 아직 없습니다. 직접 자료를 연결할 수 있습니다.'));
  for(const x of matches){
   const a=node('a',(en?x.en:x.ko)||x.en);a.href=x.url;a.target='_blank';a.rel='noopener noreferrer';
   d.append(a,node('p',en?'English source · internet required':'영어 원문 · 인터넷 필요'));
  }
  const a=node('a',en?'Browse resources / link my material →':'자료 찾기 / 내 자료 연결 →');
  a.href='study/hub.html?book='+encodeURIComponent(book)+'&chapter='+ch+'&verse='+verse+'&lang='+(en?'eng':'kor');
  d.append(a);
  d.showModal();
 };
 function route(){const p=new URLSearchParams(location.search),book=p.get('studyBook'),ch=p.get('studyChapter');
  if(!book||!/^\d+$/.test(ch||''))return;let found;
  for(const sec of SCRIPTURE_SECTIONS){const b=(sec.books||[]).find(b=>b.id===book);if(b)found={sec,b};}
  if(!found||!SCRIPTURE_DB[book]||!SCRIPTURE_DB[book][ch])return;
  S.sid=found.sec.id;S.book=found.b;S.ch=ch;
  doLoadCD(book,ch,(v1,v2)=>{S.vs={l1:v1,l2:v2};navTo('cv');});}
 window.addEventListener('load',()=>setTimeout(route,350));
})();
