'use strict';
const english=new URLSearchParams(location.search).get('lang')==='eng';
const t=(ko,en)=>english?en:ko;
document.documentElement.lang=t('ko','en');
document.getElementById('heading').textContent=t('학습 서재','Study library');
const root=document.getElementById('shelf');
const groups=[t('후기 성도 개인 저서','Latter-day Saint authors'),t('외경 모음','Apocryphal writings'),t('성경 연구','Bible study')];
const books=[
['first',0,'최초의 2천 년','The First 2,000 Years','W. Cleon Skousen'],
['third',0,'세 번째 천 년','The Third Thousand Years','W. Cleon Skousen'],
['fourth',0,'네 번째 천 년','The Fourth Thousand Years','W. Cleon Skousen'],
['faith',0,'신앙개조 해설','The Articles of Faith','James E. Talmage',42238],
['jesus',0,'예수 그리스도','Jesus the Christ','James E. Talmage',22542],
['wonder',0,'기이하고 놀라운 일','A Marvelous Work and a Wonder','LeGrand Richards'],
['key',0,'신학의 과학에 대한 열쇠','Key to the Science of Theology','Parley P. Pratt',35470],
['atonement',0,'무한한 속죄','The Infinite Atonement','Tad R. Callister'],
['believe',0,'그리스도를 믿음','Believing Christ','Stephen E. Robinson'],
['covenant',0,'그리스도와 새 성약','Christ and the New Covenant','Jeffrey R. Holland'],
['salvation',0,'구원의 교리','Doctrines of Salvation','Joseph Fielding Smith'],
['witness',0,'하나님을 위한 새로운 증인','New Witnesses for God','B. H. Roberts',46202,47316,59951],
['stone',0,'거친 돌이 구르다','Joseph Smith: Rough Stone Rolling','Richard Lyman Bushman'],
['jasher',1,'야살의 책','The Book of Jasher',''],
['enoch',1,'에녹서','The Complete Book of Enoch','Jay Winter · Standard English Version'],
['jst',2,'조셉 스미스 역 성경 · 전체판','Joseph Smith Translation','Inspired Version']
];
function el(parent,tag,label){
 const x=document.createElement(tag);x.textContent=label||'';parent.append(x);return x;
}
function link(url,label){const a=el(root,'a',label);a.href=url;a.className='link'}
function db(action,id,value){
 return new Promise((resolve,reject)=>{
 const req=indexedDB.open('study-books',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('books');
 req.onerror=()=>reject(req.error);
 req.onsuccess=()=>{
 const conn=req.result,tx=conn.transaction('books',action==='get'?'readonly':'readwrite'),s=tx.objectStore('books');
 const op=action==='put'?s.put(value,id):s[action](id);
 tx.oncomplete=()=>{conn.close();resolve(op.result)};
 tx.onabort=()=>{conn.close();reject(tx.error)};
 };
 });
}
function catalog(){
 if(location.hash==='#apocrypha'){
 el(root,'h2',groups[1]);
 el(root,'aside',t('개인 학습용 · 교회 공식 경전과 구분됩니다.','For personal study · Noncanonical'));
 link(location.search||'books.html',t('전체 서재','All books'));
 }
 const search=el(root,'input');search.type='search';search.placeholder=t('책 제목 또는 저자 검색','Search title or author');
 search.setAttribute('aria-label',search.placeholder);
 const result=el(root,'div');
 search.oninput=()=>{
 const query=search.value.trim().toLowerCase();
 result.replaceChildren();
 groups.forEach((name,i)=>{
 if(location.hash==='#apocrypha'&&i!==1)return;
 const rows=books.filter(b=>b[1]===i&&b.slice(2,5).join(' ').toLowerCase().includes(query));
 if(!rows.length)return;
 if(location.hash!=='#apocrypha')el(result,'h2',name);
 const grid=el(result,'section');
 for(const [id,,ko,en,author] of rows){
 const btn=el(grid,'button'),cover=el(btn,'b',t(ko,en));cover.style.setProperty('--ink',['#193756','#65372e','#24524d'][i]);
 el(cover,'small',t(en,ko));el(btn,'aside',author);btn.onclick=()=>location.hash=id;
 }
 });
 if(!result.children.length)el(result,'p',t('검색 결과가 없습니다.','No matches.'));
 };search.oninput();
}
function display(container,id,rows){
 container.replaceChildren();
 const key='page-'+id;
 let pos=Math.min(rows.length-1,Math.max(0,parseInt(localStorage.getItem(key))||0));
 const select=el(container,'select');select.setAttribute('aria-label',t('읽기 위치','Reading position'));
 const stride=Math.ceil(rows.length/200);
 function fillPositions(){
  select.replaceChildren();
  for(let j=0;j<rows.length;j+=stride){
   const n=j;
   const [ko,en]=rows[n];
   select.add(new Option((n+1)+' / '+rows.length+' · '+(t(ko,en)||ko||en).slice(0,38),n));
  }
 }
 const body=el(container,'article'),prev=el(container,'button',t('← 이전','← Previous')),next=el(container,'button',t('다음 →','Next →'));
 function show(i){
 pos=i;
 if(!select.options?.length)fillPositions();
 select.selectedIndex=Math.floor(i/stride);
 if(stride>1)select.setAttribute('aria-label',t('읽기 위치 ','Reading position ')+(i+1));localStorage.setItem(key,String(i));body.replaceChildren();
 for(const part of english?[...rows[i]].reverse():rows[i])if(part){
  const group=el(body,'div');
  for(const block of part.split(/(?:\r?\n){2,}/))if(block.trim())el(group,'p',block);
 }
 prev.disabled=i===0;next.disabled=i===rows.length-1;
 }
 select.onchange=()=>show(Number(select.value));
 prev.onclick=()=>{show(pos-1);select.scrollIntoView()};
 next.onclick=()=>{show(pos+1);select.scrollIntoView()};
 show(pos);
}
async function detail([id,g,ko,en,author,...ids]){
 link(location.search||'books.html',t('← 서재','← Library'));
 el(root,'h2',t(ko,en));el(root,'strong',t(en,ko));el(root,'aside',author);
 el(root,'p',t('개인 학습용 자료입니다. 교회의 공식 경전이 아닙니다.','For personal study. Not official Church scripture.'));
 ids.forEach((n,i)=>link('https://www.gutenberg.org/ebooks/'+n,t('영어 원문','English text')+(ids.length>1?' '+(i+1):'')));
 if(id==='jst')link('https://www.centerplace.org/library/ebooks.htm','Inspired Version · EPUB / PDF');
 if(id==='jasher')link('https://www.ccel.org/ccel/anonymous/jasher/home.html','CCEL · English');
 if(!ids.length&&g===0)link('https://books.google.com/books?q='+encodeURIComponent(en+' '+author),t('Google 도서에서 찾기','Search Google Books'));
 el(root,'aside',t('개인용 도서 JSON을 선택하면 이 기기에만 저장합니다.','Choose a personal book JSON to save on this device only.'));
 const input=el(root,'input');input.type='file';input.setAttribute('aria-label',t('개인 도서 가져오기','Import personal book'));input.accept='application/json';
 const status=el(root,'aside'),view=el(root,'div');
 status.setAttribute('role','status');
 const fail=()=>status.textContent=t('도서와 파일 형식, 저장 공간을 확인해 주세요.','Check the book, file format and storage.');
 input.disabled=true;
 try{const saved=await db('get',id);if(saved)display(view,id,saved)}catch{fail()}
 input.disabled=false;
 input.onchange=async()=>{
 const file=input.files[0];if(!file)return;
 status.textContent=t('도서를 읽고 있습니다…','Opening book…');
 input.disabled=true;
 try{
 if(file.size>32000000)throw Error();
 const data=JSON.parse(await file.text()),rows=data.rows;
 if(data.id!==id||!Array.isArray(rows)||!rows.length||rows.length>20000||!rows.every(r=>Array.isArray(r)&&r.length===2&&r.every(x=>typeof x==='string')&&r.some(x=>x.trim())))throw Error();
 await db('put',id,rows);localStorage.removeItem('page-'+id);display(view,id,rows);status.textContent=t('기기에 저장됨','Saved on device');
 }catch{fail()}finally{input.disabled=false;input.value=''}
 };
}
function render(){
 root.replaceChildren();const book=books.find(b=>b[0]===location.hash.slice(1));
 if(book)detail(book);else catalog();window.scrollTo(0,0);
}
window.onhashchange=render;render();
