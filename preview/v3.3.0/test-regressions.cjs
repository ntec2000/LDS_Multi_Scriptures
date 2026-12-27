const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=__dirname,assets=path.join(root,'web/assets');
function code(name){return fs.readFileSync(path.join(assets,name),'utf8');}
const elements={};let network=0,audioCreated=0,plays=0,sourceAssigned=0;
function element(id){return elements[id]||(elements[id]={innerHTML:'',textContent:'',style:{},attrs:{},setAttribute(k,v){this.attrs[k]=v;},insertAdjacentHTML(_,s){this.innerHTML+=s;},querySelectorAll(){return[];}});}
const ctx={console,URL,Promise, navigator:{onLine:false},
 S:{st:{ui:'kor',l1:'kor',l2:'eng',sl2:true,fs:18},book:{id:'1-ne'},ch:1,nav:'cv'},
 document:{getElementById:element,querySelector:()=>null,addEventListener(){},head:{appendChild(){}},body:{appendChild(){}},
 createElement(tag){if(tag!=='audio')return element(tag);audioCreated++;let attrs={};return {paused:true,duration:50,currentTime:0,addEventListener(){},getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v,removeAttribute:k=>delete attrs[k],pause(){this.paused=true;},load(){},play(){plays++;this.paused=false;return Promise.resolve();},set src(v){sourceAssigned++;attrs.src=v;}};}},
 eh:s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'),
 t:k=>k,savST(){},showTopBar(){},getFontCss:()=> 'serif',renderScreen(){},applyFsDOM(){},addEventListener(){},
 metaUri:()=>'/scriptures/bofm/1-ne/1', xhrJson(){network++;throw Error('Unexpected network');},
 fetch(){network++;throw Error('Unexpected network');}
};ctx.window=ctx;vm.createContext(ctx);
for(const n of ['chapter-meta.js','audio-index.js','frontmatter.js','reading-data.js'])vm.runInContext(code(n),ctx);
const v211=code('v211.js');vm.runInContext(v211.slice(v211.indexOf('function audioVarLabel'),v211.indexOf('// ── Font selector')),ctx);
vm.runInContext(code('v320.js'),ctx);
let tests=0;function check(name,f){f();tests++;console.log('PASS',name);}
check('All 3168 language/chapter records present, including declarations',()=>{
 const targets=JSON.parse(fs.readFileSync(path.join(root,'targets.json'),'utf8'));
 for(const t of targets){const k=t.key.includes('__dc__od/')?t.lang+'__od/'+t.key.split('/').pop()+'__1':t.key;assert(ctx.LDS_CHAPTER_META[k],k);}
 assert.equal(Object.keys(ctx.LDS_CHAPTER_META).length,3168);
});
check('Official summaries and bilingual book introductions preserved',()=>{
 const field=(lang,bid,id)=>ctx.LDSReadingData.chapter(lang,bid,1).headings.headers.find(h=>h.id===id)?.text||'';
 assert(field('kor','1-ne','intro1').startsWith('리하이'));assert(field('kor','1-ne','study_summary1').includes('주전 600년경'));
 assert(field('eng','gen','study_summary1').includes('six days'));
 assert.equal(field('kor','gen','study_summary1'),'');
});
check('Offline chapter renders both headings with zero network and no audio element',()=>{
 ctx.loadChapterMeta();assert(element('ch-head').innerHTML.includes('니파이의 다스림과 성역'));assert(element('ch-head').innerHTML.includes('His Reign and Ministry'));assert.equal(network,0);assert.equal(audioCreated,0);assert.equal(sourceAssigned,0);
});
check('Audio is assigned and played only after the listening action',()=>{
 ctx.toggleAudio();assert.equal(audioCreated,1);assert.equal(sourceAssigned,1);assert.equal(plays,1);ctx.stopAudio();assert.equal(ctx._audEl.paused,true);assert.equal(ctx._audEl.getAttribute('src'),undefined);
});
check('Unsupported Korean Bible audio does not show a player',()=>{
 ctx.S.book.id='gen';ctx.loadChapterMeta();assert(!element('audio-box').innerHTML.includes('aud-btn'));assert.equal(ctx.S._audUrl,null);assert(element('ch-head').innerHTML.includes('six days'));
});
check('Missing language never masquerades as no internet or known unavailable',()=>{
 ctx.S.st.l1='jpn';ctx.S.st.sl2=false;ctx.loadChapterMeta();assert(element('ch-head').innerHTML.includes('아직 저장'));assert(element('audio-box').innerHTML.includes('아직 없습니다'));assert.equal(network,0);
});
check('Library is immediately usable offline with 20 official categories',()=>{
 vm.runInContext(fs.readFileSync(__dirname+'/web/assets/library-covers.js','utf8'),ctx);ctx.S.nav='lib';ctx.S.st.l1='kor';ctx.renderScreen();let h=element('screen').innerHTML;assert.equal((h.match(/class="lds-official-link"/g)||[]).length,22);assert.equal(h.split('data:image/jpeg;base64,').length,21);assert(h.includes('/notes?lang=kor'));assert(h.includes('현재 오프라인'));assert(h.includes('general-conference?lang=kor'));assert.equal(network,0);
});
check('All audio addresses are official HTTPS URLs; no audio bytes bundled',()=>{
 for(const items of Object.values(ctx.LDS_AUDIO_INDEX))for(const a of items){const u=new URL(a.url);assert.equal(u.protocol,'https:');assert(/(^|\.)(churchofjesuschrist\.org|ldscdn\.org)$/.test(u.hostname));}
 assert.equal(Object.keys(ctx.LDS_AUDIO_INDEX).length,1971);
});
check('Ten introductory pages contain text and official declarations have metadata',()=>{
 assert.equal(Object.keys(ctx.LDS_FRONTMATTER).length,10);for(const x of Object.values(ctx.LDS_FRONTMATTER))assert(x.length>=2);
 assert(ctx.LDSReadingData.chapter('kor','od/1',1).known);assert(ctx.LDSReadingData.chapter('eng','od/2',1).known);
});
check('No executable remote HTML and invalid navigation is rejected',()=>{
 assert.throws(()=>ctx.LDSReadingData.officialUrl('javascript:alert(1)','kor'));
 ctx.S.nav='cv';ctx.S.st.l1='kor';ctx.renderChHead({headers:[{id:'x',tag:'p',text:'<script>alert(1)</script>'}]},null,false);assert(!element('ch-head').innerHTML.includes('<script>'));
});
check('Every offline app asset exists',()=>{
 const sw=fs.readFileSync(path.join(root,'web/sw.js'),'utf8');const files=vm.runInNewContext(sw.match(/var CORE = (\[[\s\S]*?\]);/)[1]);for(const f of files)assert(fs.existsSync(path.join(root,'web',f)),f);
});
console.log(JSON.stringify({passed:tests,networkRequests:network,chapterRecords:3168,audioRecords:1971}));
