(function(root){
  'use strict';
  const text = s => typeof s === 'string' && s.length <= 100000;
  function sourceURL(s) { try { const u=new URL(s); return u.protocol==='https:'&&!u.username&&!u.password; } catch {return false;} }
  function mediaURL(s) { return typeof s==='string' && /^media\/[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp)$/.test(s); }
  function validate(data) {
    if(!data || data.schema!==2 || !Number.isSafeInteger(data.generation) || data.generation<0 || !Array.isArray(data.articles) || data.articles.length>10000)throw Error('자료 형식이 올바르지 않습니다.');
    const ids=new Set();
    for(const a of data.articles){
      const id=a.series+':'+a.number;
      if(!['knowhy','evidence'].includes(a.series)||!Number.isSafeInteger(a.number)||a.number<1||ids.has(id)||!text(a.title)||!text(a.titleKo)||!sourceURL(a.url)||!['draft','reviewed'].includes(a.status)||!text(a.revision)||!Array.isArray(a.blocks)||a.blocks.length>3000)throw Error('글 형식이 올바르지 않습니다.');
      if(a.references!==undefined&&(!Array.isArray(a.references)||a.references.some(r=>!text(r))))throw Error('경전 참조 형식 오류');
      if(a.publishedAt!==undefined&&!/^\d{4}-\d{2}-\d{2}$/.test(a.publishedAt))throw Error('날짜 형식 오류');
      ids.add(id); const blocks=new Set();
      for(const b of a.blocks){
        if(!text(b.id)||blocks.has(b.id))throw Error('중복 문단');blocks.add(b.id);
        if(b.type==='image'){
          if(!mediaURL(b.src)||!text(b.altEn)||!text(b.altKo)||!text(b.credit)||!text(b.captionEn)||!text(b.captionKo))throw Error('이미지 형식 오류');
        }else if(b.type==='table'){
          if(!text(b.en)||!text(b.ko)||!Array.isArray(b.rows)||b.rows.length>300)throw Error('표 형식 오류');
          for(const row of b.rows){
            if(!Array.isArray(row)||row.length>40)throw Error('표 열 형식 오류');
            for(const c of row)if(!text(c.en)||!text(c.ko)||![undefined,true,false].includes(c.header)||!Number.isInteger(c.colspan||1)||!Number.isInteger(c.rowspan||1)||(c.colspan||1)<1||(c.colspan||1)>40||(c.rowspan||1)<1||(c.rowspan||1)>300)throw Error('표 셀 형식 오류');
          }
        }else if(!['heading','paragraph','scripture','footnote','caption'].includes(b.type)||!text(b.en)||!text(b.ko))throw Error('문단 형식 오류');
      }
    }
    return data;
  }
  const normalize=s=>String(s).normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,' ').trim();
  const blockText=b=>b.type==='table'?b.rows.flat().map(c=>c.en+' '+c.ko).join(' '):b.type==='image'?[b.altEn,b.altKo,b.captionEn,b.captionKo].join(' '):b.en+' '+b.ko;
  function index(articles){return articles.map(a=>({article:a,title:normalize(a.title+' '+a.titleKo),body:normalize(a.blocks.map(blockText).join(' ')),refs:normalize((a.references||[]).join(' '))}));}
  function search(entries,{query='',series='all',sort='number'}={}){
    const terms=normalize(query).match(/"[^"]+"|\S+/g)||[];
    return entries.filter(e=>(series==='all'||e.article.series===series)&&terms.every(t=>{t=t.replace(/^"|"$/g,'');return (e.title+' '+e.body+' '+e.refs+' '+e.article.number).includes(t);})).map(e=>({...e,score:terms.reduce((s,t)=>s+(e.title.includes(t.replace(/"/g,''))?10:1),0)})).sort((a,b)=>query?b.score-a.score||a.article.number-b.article.number:sort==='newest'?(b.article.publishedAt||'').localeCompare(a.article.publishedAt||'')||b.article.number-a.article.number:a.article.series.localeCompare(b.article.series)||a.article.number-b.article.number).map(e=>e.article);
  }
  function sourceShape(a){return JSON.stringify([a.title,a.url,a.references,a.blocks.map(b=>[b.id,b.type,b.en,b.src,b.altEn,b.captionEn,b.credit,b.rows&&b.rows.map(row=>row.map(c=>[c.en,c.header,c.colspan,c.rowspan,c.scope]))])]);}
  function preserveTranslation(old,next){
    if(!old||old.revision!==next.revision||sourceShape(old)!==sourceShape(next)||next.status==='reviewed')return next;
    if(old.status==='reviewed')return {...old,...next,titleKo:old.titleKo,blocks:old.blocks,status:'reviewed'};
    const copy=JSON.parse(JSON.stringify(next));
    function fill(to,from,keys){keys.forEach(k=>{if(!to[k]&&from[k])to[k]=from[k];});}
    fill(copy,old,['titleKo','translationEngine','translationPurpose','translatedAt']);
    copy.blocks.forEach((b,i)=>{fill(b,old.blocks[i],['ko','altKo','captionKo']);if(b.rows)b.rows.forEach((row,r)=>row.forEach((c,n)=>fill(c,old.blocks[i].rows[r][n],['ko'])));});
    return copy;
  }
  function merge(base,incoming){validate(incoming);if(incoming.generation<(base.generation||0))return base;const map=new Map(base.articles.map(a=>[a.series+':'+a.number,a]));incoming.articles.forEach(a=>{const id=a.series+':'+a.number;map.set(id,preserveTranslation(map.get(id),a));});return {...incoming,articles:[...map.values()]};}
  const api={validate,sourceURL,mediaURL,index,search,merge};
  if(typeof module!=='undefined')module.exports=api;else root.StudyCore=api;
})(globalThis);
