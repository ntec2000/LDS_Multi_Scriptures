const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const app=fs.readFileSync(__dirname+'/web/assets/app.js','utf8');
const disk={};
function setup(){
const c={S:{st:{ui:'kor'},rc:disk.rc?JSON.parse(disk.rc):[],nav:'cv',sid:'bom',book:{id:'1-ne',chapter_count:22},ch:1,vs:{l1:['verse'],l2:[]}},Date,
getBN:b=>({kor:b.id==='1-ne'?'니파이전서':'앨마서',eng:b.id==='1-ne'?'1 Nephi':'Alma'}),getSection:()=>({name_kor:'몰몬경'}),savRC(){disk.rc=JSON.stringify(c.S.rc);},
eh:s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),ea:s=>String(s).replace(/'/g,"\\'"),t:k=>k,
SCR_IMG:{'bible-ot':'ot.jpg','bible-nt':'nt.jpg',bom:'bom.jpg',dc:'dc.jpg',pgp:'pgp.jpg'},buildGuideCard:()=>'<div>GUIDE LIBRARY</div>',initCV(){},doLoadCD(b,ch,cb){cb(['verse'],[]);},navTo(n){c.S.nav=n;c.initCV();}};
c.window=c;vm.createContext(c);
vm.runInContext(app.slice(app.indexOf('function buildHome(){'),app.indexOf('// BOOKS —')-66).split('// ============================================================')[0],c);
vm.runInContext(app.slice(app.indexOf('function addRC('),app.indexOf('function getSection(')),c);
vm.runInContext(fs.readFileSync(__dirname+'/web/assets/reading-design.js','utf8'),c);return c;
}
const c=setup();assert(c.buildHome().includes('마지막으로 읽은 위치'));c.initCV();
let h=c.buildHome();assert(h.includes('home-hero'));assert(h.indexOf('home-recent')<h.indexOf('sc-img-grid'));assert(h.includes('니파이전서 1장'));assert.equal((h.match(/class="sc-img-card"/g)||[]).length,5);
c.S.ch=2;c.initCV();assert.equal(c.S.rc[0].ch,2);c.openRC('bom_1-ne_1');assert.equal(c.S.rc[0].ch,1);assert.equal(c.S.rc.length,2);
const restart=setup();assert(restart.buildHome().includes('니파이전서 1장'));restart.S.st.ui='eng';assert(restart.buildHome().includes('1 Nephi 1'));
restart.S.vs={l1:[],l2:[]};restart.S.ch=3;restart.initCV();assert.equal(restart.S.rc[0].ch,1);
console.log('PASS original covers, top last-read, reopen ordering, no duplicates, persisted restart, English label, empty-reader guard');
