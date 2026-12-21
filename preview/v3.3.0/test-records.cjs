const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/web/assets/app.js','utf8');
const disk=new Map();
let full=false;
const storage={getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem(k,v){
 if(full||disk.has('lds_lc')&&k==='lds_nt')throw Object.assign(Error(),{name:'QuotaExceededError'});
 disk.set(k,v);
}};
function boot(code=source){
 const ctx={S:{hl:{},phl:{},bm:[],rc:[],nt:{},st:{ui:'eng'}},localStorage:storage,showToast(){}};
 vm.runInNewContext(code.slice(code.indexOf('// ── Persistence'),code.indexOf('function savLC()')),ctx);
 ctx.loadSt();return ctx;
}
const old=boot(process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):source);
const key='1-ne__1__1';
old.S.nt[key]={text:'묵상과 주석',c:'pu'};
old.S.hl[key]='y';old.S.phl[key]={l1:{2:'g'},l2:{1:'b'}};
old.S.bm.push({k:key});old.S.rc.push({k:'bom_1-ne_1'});old.S.st.ui='kor';
for(const f of ['savHL','savBM','savNT','savPHL','savRC','savST'])old[f]();
for(const k of [...disk.keys()])if(k.endsWith('.copy'))disk.delete(k);
const after=boot();
for(const k of ['nt','hl','phl','bm','rc','st'])assert.equal(JSON.stringify(after.S[k]),JSON.stringify(old.S[k]));
disk.set('lds_hl','{');assert.equal(boot().S.hl[key],'y');
disk.set('lds_bm','{');disk.delete('lds_bm.copy');
const damaged=boot();assert.equal(damaged.S.nt[key].text,'묵상과 주석');assert.equal(damaged.savBM(),false);assert.equal(disk.get('lds_bm'),'{');
disk.set('lds_lc','{}');damaged.S.nt[key].text='수정';assert(damaged.savNT());assert.equal(boot().S.nt[key].text,'수정');
full=true;damaged.S.nt={};assert.equal(damaged.savNT(),false);assert.equal(damaged.S.nt[key].text,'수정');
full=false;damaged.S.nt={};assert(damaged.savNT());assert.equal(boot().S.nt[key],undefined);
console.log('PASS records across upgrade, partial corruption, quota retry, rollback and intentional deletion');
