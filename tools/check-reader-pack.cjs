// Run after node tools/build-web.cjs android/app/src/main/assets/www
const assert = require('node:assert/strict');
const {chromium} = require('playwright-core');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({channel:process.env.READER_BROWSER || 'chrome'});
  try {
    const p = await browser.newPage({isMobile:true, viewport:{width:360,height:760}});
    p.setDefaultTimeout(8000);
    const errors = [], requests = [];
    p.on('pageerror', e => errors.push(e.message));
    p.on('request', r => requests.push(r.url()));
    await p.route('https://**', r => r.abort());
    await p.goto(pathToFileURL(path.resolve('android/app/src/main/assets/www/index.html')).href);
    await p.waitForSelector('.sc-img-card');
    assert(!requests.some(url=>url.includes('fonts.googleapis') || url.includes('library-data')));
    const pair = await p.evaluate(async () => {
      S.st.sl2 = true;
      const items = await ldsLoadLibraryPair('/study',['kor','eng']);
      return items.map(x=>x?.page?.lang);
    });
    assert.deepEqual(pair,['kor','eng']);
    assert.equal(requests.filter(u=>u.includes('library-data')).length,1);
    await p.evaluate(async () => {
      const ids = ['study','study__adults'];
      await Promise.all(ids.map(id=>ldsEnsureStored(id)));
      if(!ids.every(id=>LDS_LIBRARY_DATA[id]))throw Error('Missing entry');
      S.nav='search';renderScreen();
    });
    await p.fill('#srch-in','John 3:16-18');
    await p.waitForFunction(()=>S.srch.res?.length===3);
    assert.deepEqual(await p.evaluate(()=>S.srch.res.map(r=>r.vn)),[16,17,18]);
    await p.fill('#srch-in','hope');
    await p.fill('#srch-in','영생');
    await p.waitForFunction(()=>S.srch.res?.length===127);
    await p.fill('#srch-in','"eternal life"');
    await p.waitForFunction(()=>S.srch.res?.length===88);
    await p.fill('#srch-in','John 3:16');
    await p.waitForFunction(()=>S.srch.res?.length===1);
    await p.click('.search-result');
    await p.waitForSelector('#v16');
    assert.equal(await p.evaluate(()=>S.book.id+':'+S.ch),'john:3');
    const check = await p.evaluate(async () => {
      let count=0, finish;
      const original=window.fetchLang;
      window.fetchLang=()=>{ count++; return new Promise(resolve=>{finish=resolve;}); };
      S.st.l1='fra'; S.st.l2='kor'; S.st.sl2=true;
      const lookup=()=>new Promise(resolve=>doLoadCD('john',3,(a,b)=>resolve([a[0],b.length])));
      const first=lookup(),second=lookup();
      S.nav='search';
      openSR(0);
      goHome();
      finish(['test']);
      const result=await Promise.all([first,second]);
      window.fetchLang=original;
      return {count,result,screen:S.nav};
    });
    assert.equal(check.count,1);
    assert.equal(check.screen,'home');
    assert.equal(check.result[0][0],'test');
    assert(check.result[0][1]>0);
    assert.deepEqual(check.result[0],check.result[1]);
    assert.deepEqual(errors,[]);
    console.log('PASS Android staged assets, offline library pair, lazy parts, reference, text, phrase, cancellation, verse navigation');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
