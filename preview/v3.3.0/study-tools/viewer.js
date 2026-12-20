/* Same-origin published feed only. Translation credentials never enter this client. */
(() => {
  'use strict';
  const status = document.getElementById('status'), container = document.getElementById('articles');
  let current = {articles: []}, busy = false;
  const key = 'lds-study-archive-v1';
  function validate(data) {
    if (data.schema !== 1 || typeof data.version !== 'string' || !Array.isArray(data.articles)) throw Error('Invalid feed');
    const ids = new Set();
    for (const a of data.articles) {
      const id = a.series + ':' + a.number, u = new URL(a.url);
      if (ids.has(id) || !['knowhy','evidence'].includes(a.series) || !Number.isInteger(a.number) || a.number < 1 ||
          u.protocol !== 'https:' || !['scripturecentral.org','www.scripturecentral.org'].includes(u.hostname) ||
          !['draft','reviewed'].includes(a.status) || typeof a.title !== 'string' || typeof a.titleKo !== 'string' ||
          !Array.isArray(a.blocks) || !a.blocks.length || a.blocks.some(b => typeof b.en !== 'string' || typeof b.ko !== 'string')) throw Error('Invalid article');
      ids.add(id);
    }
    return data;
  }
  function node(tag, text, cls) {
    const e = document.createElement(tag); e.textContent = text; if(cls)e.className=cls; return e;
  }
  function render() {
    container.replaceChildren();
    const selected = document.getElementById('series').value;
    const articles = current.articles.filter(a => selected === 'all' || a.series === selected)
      .sort((a,b) => a.series.localeCompare(b.series) || a.number-b.number);
    if (!articles.length) container.append(node('p','저장된 자료가 없습니다. 허가된 원문과 번역 자료가 게시되면 여기에 표시됩니다.'));
    for (const a of articles) {
      const card = node('article','');
      card.append(node('p',`${a.series === 'knowhy'?'KnoWhy':'Evidence'} #${a.number} · ${a.status === 'reviewed'?'검수 완료':'자동 번역 초안 · 검수 전'}`,'badge'),node('h2',a.title,'en'),node('h2',a.titleKo,'ko'));
      const link = node('a','원문 보기'); link.href=a.url; link.target='_blank'; link.rel='noopener noreferrer';card.append(link);
      for (const b of a.blocks) {
        const tag = b.type === 'heading'?'h3':'p';
        card.append(node(tag,b.en,'en'),node(tag,b.ko,'ko'));
      }
      container.append(card);
    }
  }
  async function refresh() {
    if(busy)return; busy=true; document.getElementById('refresh').disabled=true;
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),15000);
    try {
      const response=await fetch('./published.json',{cache:'no-store',signal:controller.signal});
      if(!response.ok)throw Error('Feed unavailable');
      const incoming=validate(await response.json());
      const merged=new Map(current.articles.map(a=>[a.series+':'+a.number,a]));
      let added=0, changed=0;
      for(const a of incoming.articles){const id=a.series+':'+a.number, old=merged.get(id);if(!old)added++;else if(old.revision!==a.revision||old.status!==a.status)changed++;merged.set(id,a);}
      const next={...incoming,articles:[...merged.values()]};
      // Persist the complete validated snapshot in one operation, before displaying success.
      localStorage.setItem(key,JSON.stringify(next)); current=next;render();
      status.textContent=`새 자료 ${added}개 · 변경 ${changed}개 · 저장 ${current.articles.length}개\n마지막 확인: ${new Date().toLocaleString('ko-KR')}`;
    } catch (_) {
      status.textContent='새 자료 확인 또는 기기 저장에 실패했습니다. 기존에 저장된 자료를 유지합니다.';
    } finally {clearTimeout(timer);busy=false;document.getElementById('refresh').disabled=false;}
  }
  try {const saved=localStorage.getItem(key);if(saved)current=validate(JSON.parse(saved));}catch(_){status.textContent='기기 저장소를 읽지 못했습니다.';}
  document.getElementById('mode').onchange=e=>document.body.dataset.mode=e.target.value;
  document.getElementById('series').onchange=render;
  document.getElementById('refresh').onclick=refresh;
  window.addEventListener('online',refresh);
  render();refresh();
})();
