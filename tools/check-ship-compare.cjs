'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const path=require('node:path');
const PORT=8169,URL='http://127.0.0.1:'+PORT+'/',pause=ms=>new Promise(r=>setTimeout(r,ms));
async function choose(page,id,auto){
 const choice=page.locator('#menu [data-id="'+id+'"]:enabled');await choice.waitFor();
 if(auto){await page.waitForFunction(id=>document.querySelector('#menu .sel')?.dataset.id===id,id,{timeout:15000});await page.keyboard.press('Enter',{delay:20});await pause(100);return;}
 for(let i=0;i<20;i++){if(await choice.evaluate(e=>e.classList.contains('sel'))){await page.keyboard.press('Enter',{delay:20});await pause(100);return;}await page.keyboard.press('Space',{delay:20});await pause(100);}
 throw Error('Could not select '+id);
}
async function layout(page){
 assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+2&&document.documentElement.scrollWidth<=innerWidth+2&&[...document.querySelectorAll('#menu button,#text')].every(e=>{
  const r=e.getBoundingClientRect();return r.bottom<=innerHeight+2&&r.right<=innerWidth+2&&e.scrollWidth<=e.clientWidth+2&&e.scrollHeight<=e.clientHeight+3;
 })), 'overflow on '+await page.textContent('#title'));
}
(async()=>{
 const R=await import('../js/rules.mjs');
 const g=R.newGame();g.money=50000;g.gear={wick:1,plate:1};g.crew.navigator={who:'Nell',wage:50};g.hull=35;
 const server=spawn(process.execPath,[path.join(__dirname,'serve.cjs'),PORT],{stdio:'ignore'});let browser;
 try{
  for(let i=0;i<50;i++){if(await fetch(URL).then(r=>r.ok).catch(()=>false))break;await pause(100);}
  browser=await chromium.launch({args:['--disable-webgl','--disable-gpu'],...(process.env.FAR_CHROMIUM_EXECUTABLE?{executablePath:process.env.FAR_CHROMIUM_EXECUTABLE}:{})});
  for(const [width,height,auto] of [[1280,720,false],[853,426,false],[390,844,true],[320,568,false]]){
   const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(({g,auto})=>{
    localStorage.setItem('far-lantern-run',JSON.stringify(g));
    localStorage.setItem('far-lantern-prefs',JSON.stringify({still:true,voice:{enabled:false},sound:{music:0,fx:0},scan:{mode:auto?'auto':'manual',interval:1000,parking:'off',wait:false,filter:50}}));
   },{g,auto});await page.goto(URL);
   const go=id=>choose(page,id,auto),raw=()=>page.evaluate(()=>localStorage.getItem('far-lantern-run'));
   await go('go');const original=await raw(),quote=R.shipQuote(JSON.parse(original),'drover');
   await go('yard');await go('ships');await go('drover');await go('compare');await layout(page);
   assert.equal(await page.textContent('#title'),'Ship comparison');
   assert.match(await page.textContent('#text'),/Cargo: 8 to 24 tonnes/);
   assert.match(await page.textContent('#text'),/Jump range: 13 to 13 light years/);
   assert.match(await page.textContent('#announcer'),/Ship comparison/);
   await go('next');await layout(page);
   assert.match(await page.textContent('#text'),/Maximum hull: 70 to 95/);
   assert.match(await page.textContent('#text'),/Gear slots: 5 to 7/);
   await go('next');await layout(page);
   assert.ok((await page.textContent('#text')).includes('Cash after swap: '+quote.cashAfter.toLocaleString('en-GB')+' marks.'));
   assert.match(await page.textContent('#text'),/Full hull and tank/);
   assert.equal(await page.locator('[data-id=buy]').count(),0);
   await go('previous');await go('back');
   assert.equal(await page.locator('#menu .sel').getAttribute('data-id'),'compare');
   assert.equal(await raw(),original,'Comparing ships changed saved journey');
   if(width===1280){await go('buy');const after=JSON.parse(await raw());assert.equal(after.money,quote.cashAfter);assert.equal(after.ship,'drover');assert.equal(after.hull,quote.after.hull);assert.equal(after.fuel,quote.after.tank);}
   assert.deepEqual(errors,[]);console.log(width+'x'+height+': comparison, layout, switch navigation, read-only save'+(width===1280?' and explicit swap':''));
   await ctx.close();
  }
 }finally{if(browser)await browser.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
