// Run from the project root with playwright-core and Chrome installed.
// Optional READER_SHOTS directory for screenshots. Uses a temporary browser profile.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:process.env.READER_BROWSER || 'chrome',headless:true});
try{const p=await browser.newPage({viewport:{width:360,height:760},isMobile:true,hasTouch:true});p.setDefaultTimeout(4500);
let errors=[];p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
await p.route('https://**',r=>r.abort());
await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);
await p.waitForTimeout(600);
await p.evaluate(()=>{S.st.ui='kor';S.st.l1='kor';applyUI();selSc('bible-nt')});
const shot=n=>process.env.READER_SHOTS && p.screenshot({path:require('node:path').join(process.env.READER_SHOTS,n+'.png')});
await p.click('.bk-card');
await p.click('.ch-btn');
await p.click('.ch-btn');
await p.waitForTimeout(400);
await shot('reader');
await p.click('.vnum');
await shot('actions');
await p.click('#vp-acts button:first-child');
await shot('color');
await p.click('[data-color="b"]');
await p.click('.vnum');
await p.click('#vp-acts button:nth-child(2)');
await p.fill('#nm-ta','UI check');
await p.click('.nm-save');
await p.click('#lang-btn');
await p.waitForTimeout(450);
await shot('language');
await p.evaluate(()=>goBack());assert.equal(await p.locator('#lp-ov').count(),0);
await p.click('.vnum');
await p.click('.vp-act:nth-child(4)');
await p.waitForSelector('#phl-bg.show');
await p.evaluate(()=>goBack());assert.equal(await p.locator('#phl-bg.show').count(),0);
await p.click('.vnum');
await p.evaluate(()=>goBack());assert.equal(await p.locator('#vp.show').count(),0);
for(const [width,height,ui] of [[320,640,'eng'],[740,320,'kor'],[412,820,'jpn']]){
await p.setViewportSize({width,height});
await p.evaluate(ui=>{S.st.ui=ui;applyUI();document.body.classList.add('dark')},ui);
await p.click('.vnum');
await p.click('.vp-act');
await p.click('.cd.selected');
await p.click('.vnum');
await p.click('#vp-acts button:nth-child(2)');assert.equal(await p.inputValue('#nm-ta'),'UI check');
await p.click('.nm-save');
await p.click('#lang-btn');
await p.click('#lp-sl2');
await p.click('.lp-cancel');console.log('PASS',width,ui)}
await p.reload();
await p.waitForTimeout(600);assert(await p.evaluate(()=>Object.values(S.nt).some(o=>o.text==='UI check')&&Object.values(S.hl).includes('b')));console.log('reload OK');assert.deepEqual(errors,[])
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
