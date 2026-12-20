/* Offline archive, incremental refresh, safe structured rendering. */
(()=>{
  'use strict';
  const C=StudyCore, $=id=>document.getElementById(id), pageSize=20;
  let db, current={schema:2,generation:0,articles:[]}, entries=[],limit=pageSize,busy=false,personal=[],font=18;
  const node=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;};
  const status=s=>$('status').textContent=s;
  function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open('lds-study-v2-'+location.pathname.replace(/[^a-z0-9]/gi,'_'),1);r.onupgradeneeded=()=>r.result.createObjectStore('state');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
  function read(key){return new Promise((resolve,reject)=>{const r=db.transaction('state').objectStore('state').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
  function write(key,value){return new Promise((resolve,reject)=>{const t=db.transaction('state','readwrite');t.objectStore('state').put(value,key);t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error);});}
  async function fetchJSON(url){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);try{const r=await fetch(url,{cache:'no-store',signal:controller.signal});if(!r.ok)throw Error('자료 서버에 연결하지 못했습니다.');const bytes=Number(r.headers.get('content-length'));if(bytes>25000000)throw Error('자료 파일이 너무 큽니다.');const raw=await r.text();if(raw.length>25000000)throw Error('자료 파일이 너무 큽니다.');return C.validate(JSON.parse(raw));}finally{clearTimeout(timer);}}
  function bilingual(parent,en,ko,tag='p'){const e=node(tag,en,'en'),k=node(tag,ko,'ko');e.lang='en';k.lang='ko';if(!ko)e.classList.add('translation-fallback');parent.append(e);if(ko)parent.append(k);}
  function external(url,title){const a=node('a',title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
  function render(){
    if(document.body.dataset.researchEnabled==='false')return;
    const results=C.search(entries,{query:$('query').value,series:$('series').value,sort:$('sort').value});$('results').replaceChildren();
    if(!results.length){const box=node('div','','empty');box.append(node('h2',current.articles.length?'검색 결과가 없습니다.':'학습 자료를 준비하고 있습니다.'),node('p',current.articles.length?'다른 단어나 글 번호로 검색해 보세요.':'현재 개발본에는 실제 번역 자료가 아직 포함되지 않았습니다. 아래 연구 자료에서 원문을 찾아볼 수 있습니다.'));$('results').append(box);}
    for(const a of results.slice(0,limit)){const card=node('button','','card');card.append(node('span',`${a.series==='knowhy'?'KnoWhy':'Evidence'} #${a.number} · ${a.status==='reviewed'?'검수 완료':'번역 초안'}`,'badge'),node('h2',a.titleKo||a.title),node('p',a.title),node('p',(a.references||[]).join(' · ')));card.onclick=()=>openArticle(a);$('results').append(card);}
    $('more').hidden=results.length<=limit;$('more').textContent=`더 보기 (${Math.min(limit,results.length)}/${results.length})`;
  }
  function openArticle(a){
    const out=$('reader-body');out.replaceChildren();const title=node('h2',a.titleKo||a.title);title.id='reader-title';out.append(node('p',`${a.series} #${a.number} · ${a.status==='reviewed'?'검수 완료':'자동 번역 초안 · 검수 전'}`,'badge'),title,node('p',a.title,'en'),external(a.url,'원문 보기'));
    for(const b of a.blocks){
      if(b.type==='table'){
        const wrap=node('div','','table-wrap');wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',(b.ko||b.en)+' — 가로로 스크롤할 수 있는 표');const table=node('table',''),caption=node('caption','');bilingual(caption,b.en,b.ko);table.append(caption);const body=node('tbody','');
        for(const row of b.rows){const tr=node('tr','');for(const cell of row){const td=node(cell.header?'th':'td','');td.colSpan=cell.colspan||1;td.rowSpan=cell.rowspan||1;if(cell.header)td.scope=cell.scope==='row'?'row':'col';bilingual(td,cell.en,cell.ko);tr.append(td);}body.append(tr);}table.append(body);wrap.append(table);out.append(wrap);
      }else if(b.type==='image'){
        const f=node('figure',''),button=node('button',''),img=document.createElement('img');button.setAttribute('aria-label',b.altKo+' 확대');img.src=b.src;img.alt=b.altKo||b.altEn;img.loading='lazy';img.decoding='async';img.onerror=()=>{button.replaceChildren(node('span','그림을 불러오지 못했습니다. 원문 보기에서 확인하세요.'));button.disabled=true;};button.append(img);button.onclick=()=>{$('large-image').src=b.src;$('large-image').alt=img.alt;$('lightbox').showModal();};const cap=node('figcaption','');bilingual(cap,b.captionEn,b.captionKo);cap.append(node('p',b.credit));f.append(button,cap);out.append(f);
      }else bilingual(out,b.en,b.ko,b.type==='heading'?'h3':'p');
    }
    $('reader').showModal();$('reader').scrollTop=0;
  }
  async function refresh(){
    if(document.body.dataset.researchEnabled==='false')return;
    if(busy)return;busy=true;$('refresh').disabled=true;
    try{const incoming=await fetchJSON('published.json');
      if(incoming.generation<current.generation){status('이전 버전의 자료입니다. 저장된 최신 자료를 유지합니다.');return;}
      const previous=new Map(current.articles.map(a=>[a.series+':'+a.number,a]));
      for(let i=0;i<incoming.articles.length;i++){
        const a=incoming.articles[i],old=previous.get(a.series+':'+a.number);
        if(old&&old.revision===a.revision&&old.titleKo&&!a.titleKo){incoming.articles[i]=old;continue;}
        if(!a.titleKo&&StudyDevice.ready){status(`${a.series} #${a.number} · 휴대폰에서 번역 중`);incoming.articles[i]=await StudyDevice.article(a);}
        else if(!a.titleKo){if(old)incoming.articles[i]=old;else {incoming.articles.splice(i--,1);} }
      }
      const next=C.merge(current,incoming);await write('archive',next);const added=next.articles.length-current.articles.length;current=next;entries=C.index(current.articles);render();status(`저장 ${current.articles.length}개 · 신규 ${added}개 · ${new Date().toLocaleString('ko-KR')} 확인`);
    }catch(_){status('새 자료 확인 또는 기기 번역·저장에 실패했습니다. 기존 자료를 유지합니다.');}finally{busy=false;$('refresh').disabled=false;}
  }
  function linkStatus(message){$('link-status').textContent=message;}
  function renderPersonal(){
    $('personal').replaceChildren();personal.forEach((p,i)=>{const row=node('div',''),remove=node('button','삭제');row.append(external(p.url,p.title),remove);remove.onclick=async()=>{const next=personal.filter((_,n)=>n!==i);try{await write('personal',next);personal=next;renderPersonal();}catch{linkStatus('링크를 저장하지 못했습니다.');}};$('personal').append(row);});
  }
  for(const s of STUDY_SOURCES){const card=node('div','','source');card.append(node('span',s.kind,'badge'),node('p',''),external(s.url,s.title),node('p',s.description));$('sources').append(card);}
  $('link-form').onsubmit=async e=>{e.preventDefault();const title=$('link-title').value.trim(),url=$('link-url').value.trim();if(!title||!C.sourceURL(url)){linkStatus('제목과 https 주소를 입력해 주세요.');return;}if(personal.length>=200){linkStatus('개인 링크는 최대 200개까지 저장할 수 있습니다.');return;}const next=[...personal,{title,url}];try{await write('personal',next);personal=next;renderPersonal();$('link-form').reset();linkStatus('개인 링크를 이 기기에 저장했습니다.');}catch{linkStatus('링크를 저장하지 못했습니다.');}};
  $('query').value=new URLSearchParams(location.search).get('q')||'';
  let debounce;$('query').oninput=()=>{clearTimeout(debounce);debounce=setTimeout(()=>{limit=pageSize;render();},180);};['series','sort'].forEach(id=>$(id).onchange=()=>{limit=pageSize;render();});$('mode').onchange=e=>document.body.dataset.mode=e.target.value;$('more').onclick=()=>{limit+=pageSize;render();};$('refresh').onclick=refresh;
  $('theme').onclick=()=>document.body.classList.toggle('dark');$('close-reader').onclick=()=>$('reader').close();$('close-image').onclick=()=>$('lightbox').close();$('font-up').onclick=()=>{font=Math.min(30,font+2);document.documentElement.style.setProperty('--size',font+'px');};$('font-down').onclick=()=>{font=Math.max(16,font-2);document.documentElement.style.setProperty('--size',font+'px');};
  window.addEventListener('online',refresh);
  $('prepare-device').disabled=!StudyDevice.available;$('translate-device').disabled=!StudyDevice.available;
  if(!StudyDevice.available)$('device-result').textContent='기기 내 번역은 Android 앱에서 사용할 수 있습니다.';
  $('prepare-device').onclick=async()=>{if(busy)return;busy=true;$('prepare-device').disabled=true;$('device-result').textContent='Wi-Fi에서 번역 모델을 준비하는 중입니다.';try{await StudyDevice.prepare();$('device-result').textContent='기기 번역 준비 완료 · Google ML Kit 기기 내 번역';}catch(e){$('device-result').textContent=e.message;}finally{busy=false;$('prepare-device').disabled=false;}if(StudyDevice.ready)refresh();};
  $('translate-device').onclick=async()=>{if(busy)return;if(!StudyDevice.ready){$('device-result').textContent='먼저 번역 모델을 준비해 주세요.';return;}busy=true;try{$('device-result').textContent='기기에서 번역 중';$('device-result').textContent=await StudyDevice.translate($('device-input').value);}catch(e){$('device-result').textContent=e.message;}finally{busy=false;}};
  $('export-archive').onclick=async()=>{const data=JSON.stringify(current,null,2);if(StudyDevice.available){try{await StudyDevice.exportArchive(data);status('파일 저장 위치를 선택해 주세요.');}catch(e){status(e.message);}return;}const url=URL.createObjectURL(new Blob([data],{type:'application/json'})),a=node('a','');a.href=url;a.download='scripture-study-archive.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  (async()=>{
    try{db=await openDB();const saved=await read('archive');if(saved)current=C.validate(saved);const links=await read('personal');if(Array.isArray(links))personal=links.filter(p=>C.sourceURL(p.url)&&typeof p.title==='string').slice(0,200);renderPersonal();}catch{status('기기 저장소를 사용할 수 없습니다. 읽기는 가능하지만 새 자료 저장은 제한됩니다.');}
    entries=C.index(current.articles);render();
    try{const bundled=await fetchJSON('bundled.json');current=C.merge(current,bundled);entries=C.index(current.articles);render();if(db)await write('archive',current);}catch{/* Keep last saved archive if the bundled file is unavailable. */}
    if(db)await refresh();
    if('serviceWorker' in navigator && location.protocol!=='file:')navigator.serviceWorker.register('../sw.js').catch(()=>{});
  })();
})();
