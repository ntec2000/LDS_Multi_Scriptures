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
  function displayOrder(){try{const st=JSON.parse(localStorage.getItem('lds_st')||'{}');return window.TranslationRules?TranslationRules.displayOrder(st.l1,st.sl2===false?null:st.l2):['kor','eng'];}catch(_){return ['kor','eng'];}}
  function bilingual(parent,en,ko,tag='p',path=''){const e=node(tag,en,'en'),k=node(tag,ko,'ko');e.lang='en';k.lang='ko';if(!ko)e.classList.add('translation-fallback');if(path)k.dataset.translationPath=path;k.hidden=!ko;const order=displayOrder();if(order[0]==='eng'){parent.append(e);parent.append(k);}else{parent.append(k);parent.append(e);}}
  function external(url,title){const a=node('a',title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
  function render(){
    if(document.body.dataset.researchEnabled==='false'){
      if(!current.articles.length)return;
      document.body.dataset.researchEnabled='true';document.querySelector('.tools').hidden=false;$('results').hidden=false;
    }
    const results=C.search(entries,{query:$('query').value,series:$('series').value,sort:$('sort').value});$('results').replaceChildren();
    if(!results.length){const box=node('div','','empty');box.append(node('h2',current.articles.length?'검색 결과가 없습니다.':'학습 자료를 준비하고 있습니다.'),node('p',current.articles.length?'다른 단어나 글 번호로 검색해 보세요.':'현재 개발본에는 실제 번역 자료가 아직 포함되지 않았습니다. 아래 연구 자료에서 원문을 찾아볼 수 있습니다.'));$('results').append(box);}
    for(const a of results.slice(0,limit)){const card=node('button','','card');card.append(node('span',`${a.series==='knowhy'?'KnoWhy':'Evidence'} #${a.number} · ${a.status==='reviewed'?'검수 번역':(a.titleKo?'참고용 자동 번역':'영어 원문')}`,'badge'),node('h2',a.titleKo||a.title),node('p',a.title),node('p',(a.references||[]).join(' · ')));card.onclick=()=>openArticle(a);$('results').append(card);}
    $('more').hidden=results.length<=limit;$('more').textContent=`더 보기 (${Math.min(limit,results.length)}/${results.length})`;
  }
  let readerVersion=0,translationQueue=Promise.resolve();
  function openArticle(a){
    const version=++readerVersion;
    const out=$('reader-body');out.replaceChildren();const title=node('h2',a.titleKo||a.title);title.id='reader-title';out.append(node('p',`${a.series==='knowhy'?'KnoWhy':'Evidence'} #${a.number} · ${a.status==='reviewed'?'검수 번역':(a.titleKo?'참고용 자동 번역 · 공식 번역 아님':'영어 원문 · 미번역')}`,'badge'),node('p',a.title,'en'),title,external(a.url,'원문 보기'));if(a.titleKo)title.textContent='('+a.titleKo+')';
    title.dataset.translationPath='titleKo';
    if(ArticleTranslation.needsTranslation(a)){
      const message=node('p',StudyDevice.available?'자동 번역 준비 중 · 참고용이며 공식 번역이 아닙니다.':'이 환경에서는 기기 번역을 사용할 수 없어 영어 원문을 표시합니다.');message.setAttribute('role','status');out.append(message);
      if(StudyDevice.available){
        document.body.dataset.mode='both';$('mode').value='both';
        translationQueue=translationQueue.catch(()=>{}).then(async()=>{
          while(busy){if(version!==readerVersion||!$('reader').open)return;await new Promise(resolve=>setTimeout(resolve,100));}
          if(version!==readerVersion||!$('reader').open)return;
          const cached=current.articles.find(x=>x.series===a.series&&x.number===a.number&&x.revision===a.revision);
          if(cached&&!ArticleTranslation.needsTranslation(cached)){openArticle(cached);return;}
          busy=true;
          try{
            if(!StudyDevice.ready){message.textContent='Wi-Fi에서 번역 모델 준비 중… 처음에는 다운로드 시간이 필요합니다.';await StudyDevice.prepare();}
            if(version!==readerVersion||!$('reader').open)return;
            const translated=await StudyDevice.article(a,p=>{
              if(version!==readerVersion||!$('reader').open)return;
              message.textContent='참고용 자동 번역 중 '+p.done+' / '+p.total;
              if(p.path){for(const el of out.querySelectorAll('[data-translation-path]'))if(el.dataset.translationPath===p.path){el.textContent=p.value;el.hidden=false;}}
            });
            const existing=current.articles.find(x=>x.series===a.series&&x.number===a.number);
            if(existing&&existing.revision===a.revision){
              const next={...current,articles:current.articles.map(x=>x===existing?translated:x)};
              if(!db)throw Error('기기 저장소를 사용할 수 없습니다.');await write('archive',next);current=next;entries=C.index(current.articles);render();
            }
            if(version===readerVersion&&$('reader').open)message.textContent='참고용 자동 번역 완료 · 공식 번역이 아닙니다.';
          }catch(e){if(version===readerVersion&&$('reader').open)message.textContent=e.message+' 영어 원문은 계속 읽을 수 있습니다. 완료되지 않은 번역은 저장하지 않았습니다.';}
          finally{busy=false;}
        });
      }
    }
    for(const [blockIndex,b] of a.blocks.entries()){
      const translationPath='blocks.'+blockIndex;
      if(b.type==='table'){
        const wrap=node('div','','table-wrap');wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',(b.ko||b.en)+' — 가로로 스크롤할 수 있는 표');const table=node('table',''),caption=node('caption','');bilingual(caption,b.en,b.ko,'p',translationPath+'.ko');table.append(caption);const body=node('tbody','');
        for(const [rowIndex,row] of b.rows.entries()){const tr=node('tr','');for(const [cellIndex,cell] of row.entries()){const td=node(cell.header?'th':'td','');td.colSpan=cell.colspan||1;td.rowSpan=cell.rowspan||1;if(cell.header)td.scope=cell.scope==='row'?'row':'col';bilingual(td,cell.en,cell.ko,'p',translationPath+'.rows.'+rowIndex+'.'+cellIndex+'.ko');tr.append(td);}body.append(tr);}table.append(body);wrap.append(table);out.append(wrap);
      }else if(b.type==='image'){
        const f=node('figure',''),button=node('button',''),img=document.createElement('img');button.setAttribute('aria-label',b.altKo+' 확대');img.src=b.src;img.alt=b.altKo||b.altEn;img.loading='lazy';img.decoding='async';img.onerror=()=>{button.replaceChildren(node('span','그림을 불러오지 못했습니다. 원문 보기에서 확인하세요.'));button.disabled=true;};button.append(img);button.onclick=()=>{$('large-image').src=b.src;$('large-image').alt=img.alt;$('lightbox').showModal();};const cap=node('figcaption','');bilingual(cap,b.captionEn,b.captionKo,'p',translationPath+'.captionKo');cap.append(node('p',b.credit));f.append(button,cap);out.append(f);
      }else if(b.type==='heading'&&window.TranslationRules){const h=node('h3',TranslationRules.formatHeading(b.en,b.ko));h.dataset.translationPath=translationPath+'.ko';out.append(h);}
      else{bilingual(out,b.en,b.ko,'p',translationPath+'.ko');if(b.type==='scripture'&&!b.ko)out.append(node('p','공식 한국어 경전 본문이 아직 연결되지 않아 인용을 번역하지 않았습니다.','badge'));}
    }
    if(!$('reader').open)$('reader').showModal();$('reader').scrollTop=0;
  }
  async function refresh(){
    if(document.body.dataset.researchEnabled==='false')return;
    if(busy)return;busy=true;$('refresh').disabled=true;
    try{const incoming=await fetchJSON('published.json');
      if(incoming.generation<current.generation){status('이전 버전의 자료입니다. 저장된 최신 자료를 유지합니다.');return;}
      const next=C.merge(current,incoming);await write('archive',next);const added=next.articles.length-current.articles.length;current=next;entries=C.index(current.articles);render();status(`저장 ${current.articles.length}개 · 신규 ${added}개 · ${new Date().toLocaleString('ko-KR')} 확인`);
    }catch(_){status('새 자료 확인 또는 기기 번역·저장에 실패했습니다. 기존 자료를 유지합니다.');}finally{busy=false;$('refresh').disabled=false;}
  }
  function linkStatus(message){$('link-status').textContent=message;}
  function renderPersonal(){
    $('personal').replaceChildren();personal.forEach((p,i)=>{const row=node('div',''),remove=node('button','삭제');row.append(external(p.url,p.title),remove);remove.onclick=async()=>{const next=personal.filter((_,n)=>n!==i);try{await write('personal',next);personal=next;renderPersonal();}catch{linkStatus('링크를 저장하지 못했습니다.');}};$('personal').append(row);});
  }
  for(const s of STUDY_SOURCES.filter(s=>s.kind==='교회 공식')){const card=node('div','','source');card.append(node('span',s.kind,'badge'),node('p',''),external(s.url,s.title),node('p',s.description));$('sources').append(card);}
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
