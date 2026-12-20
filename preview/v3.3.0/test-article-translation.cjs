const assert=require('node:assert/strict'),T=require('./web/study/article-translation.js');
(async()=>{
 const original={title:'Title',titleKo:'검수 제목',status:'draft',blocks:[{id:'p1',type:'paragraph',en:'First paragraph.',ko:''},{id:'p2',type:'paragraph',en:'Second paragraph.',ko:'검수 문단'},{id:'s',type:'scripture',en:'Scripture',ko:'',officialKo:'공식 인용'},{id:'t',type:'table',en:'Table',ko:'',rows:[[{en:'Cell',ko:'',rowspan:2}]]},{id:'i',type:'image',src:'media/test.png',altEn:'Image',altKo:'',captionEn:'Caption',captionKo:'',credit:'Author'}]};
 const before=JSON.stringify(original),calls=[],progress=[];
 const a=await T.article(original,async s=>{calls.push(s);return '번역 '+s;},p=>progress.push(p));
 assert.equal(JSON.stringify(original),before);assert.equal(a.blocks[1].ko,'검수 문단');assert.equal(a.blocks[2].ko,'공식 인용');assert(!calls.includes('Scripture'));assert.equal(a.blocks[3].rows[0][0].rowspan,2);assert.equal(a.blocks[4].src,'media/test.png');assert.equal(a.translationPurpose,'reference-only');assert(!T.needsTranslation(a));assert.equal(progress.at(-1).done,calls.length);assert(progress.some(p=>p.path==='blocks.0.ko'&&p.value==='번역 First paragraph.'));assert(progress.some(p=>p.path==='blocks.3.rows.0.0.ko'));assert(progress.some(p=>p.path==='blocks.2.ko'&&p.value==='공식 인용'));assert(!progress.some(p=>p.path==='blocks.1.ko'));
 const long='word '.repeat(2500);assert.equal(T.chunks(long).join(''),long);assert(T.chunks(long).every(s=>s.length<=3000));
 await assert.rejects(T.article(original,async()=>''));await assert.rejects(T.article(original,async()=>{throw Error('offline');}));assert.equal(JSON.stringify(original),before);
 const reviewed={title:'T',titleKo:'제목',status:'reviewed',blocks:[{type:'paragraph',en:'E',ko:'한글'}]};assert.deepEqual(await T.article(reviewed,()=>{throw Error('must not translate');}),reviewed);
 console.log('PASS paragraph mapping, reviewed text preservation, official quotes, table/image preservation, progress, chunking, failure safety and reviewed bypass (mock translator; not device quality)');
})().catch(e=>{console.error(e);process.exitCode=1;});
