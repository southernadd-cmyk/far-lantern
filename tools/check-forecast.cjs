'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const path=require('node:path');
const PORT=8164,URL='http://127.0.0.1:'+PORT+'/',pause=ms=>new Promise(r=>setTimeout(r,ms));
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
 const R=await import('../js/rules.mjs'),A=await import('../js/adventure.mjs'),Q=await import('../js/forecast.mjs');
 const g=R.newGame();g.fuel=0;g.crew.navigator={who:'Nell',wage:50};g.seed=42;
 const job=A.offers(g).find(j=>j.kind==='parcel'),q=Q.estimateDelivery(g,job);assert.ok(q.possible&&q.stops.length);
 const server=spawn(process.execPath,[path.join(__dirname,'serve.cjs'),PORT],{stdio:'ignore'});let browser;
 try{
  for(let i=0;i<50;i++){if(await fetch(URL).then(r=>r.ok).catch(()=>false))break;await pause(100);}
  browser=await chromium.launch({args:['--disable-webgl','--disable-gpu'],...(process.env.FAR_CHROMIUM_EXECUTABLE?{executablePath:process.env.FAR_CHROMIUM_EXECUTABLE}:{})});
  for(const [width,height,auto] of [[1280,720,false],[853,426,false],[390,844,true]]){
   const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(({g,auto})=>{
    if(localStorage.getItem('far-lantern-run'))return;
    localStorage.setItem('far-lantern-run',JSON.stringify(g));
    localStorage.setItem('far-lantern-prefs',JSON.stringify({still:true,voice:{enabled:false},sound:{music:0,fx:0},scan:{mode:auto?'auto':'manual',interval:1000,parking:'off',wait:false,filter:50}}));
   },{g,auto});
   await page.goto(URL);const go=id=>choose(page,id,auto),raw=()=>page.evaluate(()=>localStorage.getItem('far-lantern-run'));
   await go('go');
   const originalTrade=await raw(), trades=Q.bestTradeForecasts(JSON.parse(originalTrade)),ti=trades.findIndex(o=>o.sys!==g.sys),t=trades[ti];assert.ok(ti>=0&&t.spent&&t.wages);
   await go('market');await go('best');await layout(page);
   assert.match(await page.textContent('#text'),/Prices are today’s quotes/);
   assert.match(await page.locator('[data-id=t'+ti+']').innerText(),new RegExp(t.net+' net profit'));
   await go('t'+ti);await layout(page);
   assert.match(await page.locator('[data-id=all]').innerText(),new RegExp('Buy '+t.quantity+' tonnes'));
   await go('trade-forecast');await layout(page);
   assert.match(await page.textContent('#title'),/Trade forecast/);
   assert.match(await page.textContent('#text'),new RegExp('Estimated '+t.net+' net profit'));
   assert.match(await page.textContent('#text'),new RegExp('Fuel used valued at '+t.fuelValue+' marks'));
   await go('next');await layout(page);
   assert.match(await page.textContent('#text'),new RegExp('Planned fuel payments '+t.spent+' marks'));
   assert.match(await page.textContent('#text'),new RegExp('Cash result: '+t.cashGain+' marks gain'));
   await go('next');await layout(page);
   assert.match(await page.textContent('#text'),/Fill up at/);
   await go('back');await go('back');await go('back');await go('back');
   assert.equal(await raw(),originalTrade,'Browsing trade advice must not purchase or travel');
   await go('board');await go(job.id);
   const original=await raw();
   const forecast=page.locator('[data-id=forecast]');
   assert.match(await forecast.textContent(),new RegExp(q.jumps+' jumps, about '+q.days+' days'));
   await go('forecast');await layout(page);
   assert.equal(await page.textContent('#title'),'Route forecast');
   assert.match(await page.textContent('#text'),new RegExp('Arrive day '+(q.arrival+1)));
   assert.match(await page.textContent('#text'),new RegExp(q.margin+' days to spare'));
   assert.match(await page.textContent('#announcer'),/Route forecast/);
   await go('next');await layout(page);
   assert.match(await page.textContent('#text'),new RegExp('Delivery pay '+q.pay+' marks'));
   assert.match(await page.textContent('#text'),new RegExp('Fuel payments '+q.spent+'\\.'));
   assert.match(await page.textContent('#text'),new RegExp('Crew wages '+q.wages+'\\.'));
   assert.match(await page.textContent('#text'),new RegExp('Cash gain: '+q.net+' marks'));
   await go('next');await layout(page);assert.ok((await page.textContent('#text')).includes('Fill up at '+R.station(g).name));
   await go('previous');await go('back');assert.equal(await raw(),original,'opening forecast changed the current save');
   await go('take');
   const accepted=JSON.parse(await raw()),before=JSON.parse(original);
   assert.equal(accepted.jobs.length,1);assert.equal(accepted.jobs[0].id,job.id);
   for(const k of ['money','fuel','day','sys','at'])assert.equal(accepted[k],before[k],k+' changed before travel');
   await go('forecast');assert.match(await page.textContent('#text'),new RegExp('Arrive day '+(q.arrival+1)));
   await go('back');await go('back');await go('back');await go('log');await go('jobs');await layout(page);
   const deadline=A.deadlineNote(accepted,accepted.jobs[0]);
   assert.ok((await page.locator('#menu button').first().innerText()).includes(deadline),'My jobs omits the deadline');
   if(!auto)await page.keyboard.press('Space',{delay:20});
   await page.waitForFunction(id=>document.querySelector('#menu .sel')?.dataset.id===id,job.id,{timeout:10000});
   assert.ok((await page.textContent('#announcer')).includes(deadline),'The focused job must announce its deadline');
   assert.equal(await raw(),JSON.stringify(accepted),'Reviewing My jobs changed the journey');
   assert.deepEqual(errors,[]);
   console.log(width+'x'+height+': '+(auto?'one':'two')+' switch route, money, refuel stops, read-only forecast, acceptance and visible/spoken deadline');
   await ctx.close();
  }
  // The planned buy itself is still a separate choice; travel must not start automatically.
  const ctx=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'}),page=await ctx.newPage();
  await page.addInitScript(g=>{localStorage.setItem('far-lantern-run',JSON.stringify(g));localStorage.setItem('far-lantern-prefs',JSON.stringify({still:true,voice:{enabled:false},sound:{music:0,fx:0},scan:{mode:'manual',parking:'off',wait:false,filter:50}}));},g);
  await page.goto(URL);const go=id=>choose(page,id,false),raw=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('far-lantern-run')));
  await go('go');const before=await raw(), trades=Q.bestTradeForecasts(before),i=trades.findIndex(o=>o.sys!==before.sys),t=trades[i];
  await go('market');await go('best');await go('t'+i);await go('all');
  await page.locator('[data-id=goto]').waitFor();const bought=await raw();
  assert.equal(bought.money,before.money-t.cost);
  assert.equal(bought.hold[t.good].n,t.quantity);
  for(const k of ['sys','at','day','fuel'])assert.equal(bought[k],before[k],'Purchase changed '+k+' before chosen travel');
  assert.match(await page.locator('[data-id=goto]').innerText(),/Fills the tank first/);
  console.log('Suggested load purchased; valid direct onward route offered without auto-travel');
  await ctx.close();
 }finally{if(browser)await browser.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
