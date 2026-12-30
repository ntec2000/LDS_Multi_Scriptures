// Run from the web bundle root with Chrome and playwright-core.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const p=await browser.newPage({viewport:{width:360,height:740},isMobile:true,hasTouch:true});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 p.setDefaultTimeout(4500);
 await p.route('https://**',r=>r.abort());
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);
 await p.waitForSelector('.sc-img-card');
 const report=await p.evaluate(()=>{
   window.Android={};
   openLangPicker();
   const ids=Array.from(document.querySelectorAll('#lp-l1 option'),x=>x.value);
   closeLangPicker();
   return [ids.length,new Set(ids).size,buildShare().includes(distribution.android),distribution.play,LANGS.filter(x=>UI_STRINGS[x.c]).length];
 });
 assert.deepEqual(report,[158,158,true,false,9]);
 for(const [ui,lang,w,h] of [['kor','ko',360,740],['eng','en',320,600],['jpn','ja',740,360],["spa","es",360,740],["por","pt",360,740],["fra","fr",360,740],["deu","de",360,740],["zhs","zh-Hans",360,740],["zho","zh-Hant",360,740]]){
 await p.setViewportSize({width:w,height:h});
 await p.evaluate(ui=>{S.st.ui=ui;S.st.l1=ui;applyUI();toggleSidebar()},ui);
 await p.click('#sb-guide');
 const f=p.frameLocator('#install-guide');
 await f.locator('h1').waitFor();
 assert.equal(await f.locator('#language').inputValue(),lang);
 await p.waitForTimeout(420);
 if(ui==='kor'){
   const session=await p.context().newCDPSession(p);
   async function swipe(from,to){
     for(let i=0;i<=6;i++){
       await session.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:from+(to-from)*i/6,y:310}]});
     }
     await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
     await p.waitForTimeout(280);
   }
   await swipe(300,60);
   assert.equal(await f.locator('#number').innerText(),'2 / 19');
   await swipe(60,300);
   assert.equal(await f.locator('#number').innerText(),'1 / 19');
   await session.detach();
 }
 await f.locator('#next').click();
 await p.waitForTimeout(320);
 assert.match(await f.locator('article a').getAttribute('href'),/^https:\/\/github.com\/ntec2000\/LDS_Multi_Scriptures\/releases\/tag\//);
 if(process.env.READER_SHOTS)await p.screenshot({path:process.env.READER_SHOTS+'/tour-'+lang+'.png'});
 await f.locator('#contents').click();
 assert.equal(await f.locator('#list button').count(),19);
 await f.locator('#list button').nth(9).click();
 assert.equal(await f.locator('#number').innerText(),'10 / 19');
 await f.locator('#language').selectOption(lang==='ko'?'ja':'ko');
 assert.equal(await f.locator('#number').innerText(),'10 / 19');
 await f.locator('#language').selectOption(lang);
 const checks=await f.locator('body').evaluate(body=>{
   const doc=body.ownerDocument,win=doc.defaultView,find=q=>doc.querySelector(q);
   const bad=[];
   for(let i=0;i<19;i++){
     const el=find('#pane'),n=find('#number').textContent;
     if(el.scrollWidth>el.clientWidth+1||body.scrollWidth>win.innerWidth+1||find('#next').getBoundingClientRect().bottom>win.innerHeight+1||el.clientHeight<70||!find('h1').textContent)bad.push(n);
     find('#diagram button:last-child').click();
     if(!find('.steps button:last-child.active'))bad.push(n);
     find('#next').click();
   }
   return bad;
 });
 assert.deepEqual(checks,[]);
 await p.click('#bottom-bar button:nth-child(2)');
 await p.waitForSelector('.sc-img-card');
 console.log('PASS',ui,w,h);
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
