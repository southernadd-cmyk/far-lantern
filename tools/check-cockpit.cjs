// Exercise the actual game, not a static mock-up. Rule tests and the route
// journey run independently. The browser runs silently with the clay fallback.
'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');
const PORT = 8174, URL = 'http://127.0.0.1:' + PORT + '/', pause = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const R = await import('../js/rules.mjs');
  const game = R.newGame(); game.fuel = 12; game.story.step = 1; game.locals.tea = 1;
  const server = spawn(process.execPath, [path.join(__dirname, 'serve.cjs'), PORT], { stdio: 'ignore' });
  let browser;
  try {
    for (let i = 0; i < 50; i++) { if (await fetch(URL).then(r => r.ok).catch(() => false)) break; await pause(100); }
    browser = await chromium.launch({args:['--disable-webgl','--disable-gpu'], ...(process.env.FAR_CHROMIUM_EXECUTABLE ? {executablePath:process.env.FAR_CHROMIUM_EXECUTABLE} : {})});
    for (const [width,height] of [[1280,720],[853,426],[390,844],[320,568]]) {
      const ctx = await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}), p = await ctx.newPage(), errors = [];
      p.on('pageerror', e => errors.push(e.message));
      await p.addInitScript(g => {
        window.speechCalls = [];
        if(window.speechSynthesis) window.speechSynthesis.speak = u => {window.speechCalls.push(u.text); u.onend?.();};
        if(localStorage.getItem('far-lantern-run'))return;
        localStorage.setItem('far-lantern-run',JSON.stringify(g));
        localStorage.setItem('far-lantern-prefs',JSON.stringify({still:true,voice:{enabled:false},sound:{music:0,fx:0},scan:{mode:'manual',interval:1000,parking:'off',wait:false,filter:50}}));
      },game);
      await p.goto(URL); await p.waitForSelector('#menu button');
      const raw = () => p.evaluate(() => localStorage.getItem('far-lantern-run'));
      const ids = () => p.locator('#menu button').evaluateAll(bs => bs.map(b=>b.dataset.id));
      async function select(id) {
        const target=p.locator('#menu button[data-id="'+id+'"]'); await target.waitFor();
        for(let i=0;i<15;i++){
          if(await target.evaluate(e=>e.classList.contains('sel'))){await p.keyboard.press('Enter',{delay:15});await pause(90);return;}
          await p.keyboard.press('Space',{delay:15}); await pause(80);
        }
        throw Error('Unreachable: '+id);
      }
      async function fit(scroll=false) {
        await p.waitForFunction(()=>!document.getElementById('stage').hidden);
        const result=await p.evaluate(scroll=>{
          const errs=[], bounds=document.documentElement, menu=document.getElementById('menu'), stage=document.getElementById('stage');
          if(bounds.scrollWidth>innerWidth+2)errs.push('horizontal overflow');
          if(!scroll&&bounds.scrollHeight>innerHeight+2)errs.push('vertical overflow '+bounds.scrollHeight);
          if(stage.clientHeight<90)errs.push('picture height '+stage.clientHeight);
          for(const e of document.querySelectorAll('#menu button,#text,h1,#gauges div,#help')){
            if(e.scrollHeight>e.clientHeight+3||e.scrollWidth>e.clientWidth+3)errs.push('clipped '+e.textContent);
            const r=e.getBoundingClientRect();
            if(!scroll&&r.bottom>innerHeight+2)errs.push('offscreen '+e.textContent);
            if(e.tagName==='BUTTON'&&r.height<43)errs.push('small control');
          }
          if(menu.getBoundingClientRect().top<0)errs.push('menu behind top');
          return errs;
        },scroll);
        assert.deepEqual(result,[],width+'x'+height+' '+await p.textContent('#title'));
      }
      const small=width===320;
      // The reported title and final help-page regressions: no residual
      // choice announcement; selecting a blank cannot exit or change pages.
      const press = async key => { await p.keyboard.press(key,{delay:15});await pause(90); };
      const assertBlank = async title => {
        assert.equal(await p.locator('#menu button.sel').count(),0);
        assert.match(await p.textContent('#help'),/^Nothing highlighted/);
        assert.match(await p.textContent('#announcer'),/^Nothing highlighted/);
        await press('Enter');
        assert.equal(await p.textContent('#title'),title);
        assert.equal(await p.locator('#menu button.sel').count(),0);
        assert.equal(await p.evaluate(()=>window.speechCalls.length),0);
      };
      for(const _ of await ids()) await press('Space');
      await press('Space'); await assertBlank('Far Lantern');
      if(width===1280) {
        await select('how');
        for(let i=0;i<10;i++) await select('go');
        assert.match(await p.textContent('#text'),/^Fuel:/);
        assert.equal(await p.locator('#menu button b').allTextContents().then(a=>a.join()),'Done');
        await press('Space'); await press('Space'); await assertBlank('How to play');
        assert.match(await p.textContent('#text'),/^Fuel:/);
        await select('back');
      }
      await fit(small);await select('go');await fit(small);
      const home=await ids();assert.ok(home.includes('board')&&home.includes('market')&&home.includes('map')&&home.includes('log'));
      const fuel=await p.locator('#gauges .metered').filter({hasText:'Fuel'}).evaluate(e=>[e.querySelector('dd').textContent,e.querySelector('i').getAttribute('aria-hidden'),parseFloat(e.querySelector('i').style.getPropertyValue('--reading'))]);
      assert.deepEqual(fuel.slice(0,2),['12 of '+R.SHIPS[game.ship].tank,'true']);assert.ok(Math.abs(fuel[2]-100*12/R.SHIPS[game.ship].tank)<.01);
      assert.equal(await p.locator('#menu button').count(),home.length);
      const before=await raw();
      // Deliberate blank on entry and after the last item. Select is inert;
      // residual actual DOM focus is distinct from the switch highlight.
      assert.match(await p.textContent('#help'), /^Nothing highlighted/);
      assert.equal(await p.locator('#menu button.sel').count(),0);
      await p.keyboard.press('Enter');await pause(80);assert.equal(await raw(),before);
      const last=p.locator('#menu button').last();
      await last.focus();
      for(let i=0;i<home.length;i++){await p.keyboard.press('Space',{delay:15});await pause(80);}
      assert.equal(await last.evaluate(e=>e.classList.contains('sel')),true);
      await p.keyboard.press('Space',{delay:15});await pause(80);
      assert.equal(await p.locator('#menu button.sel').count(),0);
      assert.equal(await last.evaluate(e=>[e.matches(':focus-visible'),getComputedStyle(e).outlineStyle].join(':')),'true:dashed');
      assert.match(await p.textContent('#help'), /^Nothing highlighted/);
      assert.match(await p.textContent('#announcer'), /^Nothing highlighted/);
      await p.keyboard.press('Enter');await pause(80);
      assert.equal(await raw(),before);
      assert.equal(await p.textContent('#title'),'Tidewater');
      assert.equal(await p.evaluate(()=>window.speechCalls.length),0,'neutral cue must not invoke speech when off');
      await fit(small);
      await p.keyboard.press('Space',{delay:15});await pause(80);assert.equal(await p.locator('#menu button.sel').count(),1);
      assert.equal(await raw(),before,'scanning committed a game change');
      await select('log'); await select('jobs');
      assert.equal(await p.locator('#menu button').count(),1);
      assert.match(await p.textContent('#help'), /^Nothing highlighted/);
      await p.keyboard.press('Enter');await pause(80);assert.equal(await p.textContent('#title'),'My jobs');
      await p.keyboard.press('Space',{delay:15});await pause(80);
      assert.equal(await p.locator('#menu button.sel b').textContent(),'Back');
      await p.keyboard.press('Space',{delay:15});await pause(80);
      assert.match(await p.textContent('#help'), /^Nothing highlighted/);
      await select('back'); await select('shelf'); await fit(small);
      const tile=p.locator('#tray [data-item="tea"]');
      assert.ok(await tile.isVisible(), 'missing keepsake without WebGL');
      await tile.evaluate(async el=>{
        const image=new Image();
        image.src=getComputedStyle(el).backgroundImage.split('"')[1];
        await image.decode();
        if(image.naturalWidth!==1152 || image.naturalHeight!==1024) throw Error('Wrong shelf image size');
      });
      await select('tea'); await fit(small);
      assert.ok(await tile.isVisible()); assert.match(await p.textContent('#text'), /Unused/);
      await select('go'); await select('back'); await select('back');
      assert.ok(await p.locator('#tray').isHidden());
      assert.equal(await raw(),before,'looking at a keepsake changed the save');
      await select('map');await fit(small);await select('near');await fit(small);await select('back');await select('back');assert.deepEqual(await ids(),home);
      await select('market');await fit(small);await select('best');await fit(small);await select('back');await select('back');assert.deepEqual(await ids(),home);
      // Exercise the actual game display CSS for the inherited class settings.
      // This is not a new verification of the Hub's preference bridge.
      await p.evaluate(()=>{const e=document.getElementById('game');e.classList.add('contrast','large');e.dataset.mark='cyan';});
      await fit(true);await p.keyboard.press('Space',{delay:15});await pause(80);
      assert.equal(await p.locator('#menu button.sel').count(),1);
      const highlight=await p.locator('#menu button.sel').evaluate(e=>getComputedStyle(e).backgroundColor);
      for(let i=0;i<home.length+1;i++){
        await p.keyboard.press('Space',{delay:15});await pause(80);
        const visible=await p.locator('#menu button.sel').evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect();return r.top>=-1&&r.bottom<=innerHeight+1;}));
        assert.ok(visible,'highlight scrolled out of sight');
      }
      assert.equal(highlight,'rgb(95, 240, 255)');
      await p.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});await fit(true);
      await select('map');await fit(true);await select('back');assert.deepEqual(await ids(),home);assert.deepEqual(errors,[]);
      console.log(width+'x'+height+': clay scene, true instrument reading, scan order and non-mutation, map, market, large text/high contrast/forced colours');
      await ctx.close();
    }
    // One-switch selection and parking remain unchanged; use only the same
    // switch for starting and choosing, and verify the neutral/parked cues.
    for (const parking of ['off','chosen']) {
      const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}), p=await ctx.newPage();
      await p.addInitScript(parking=>{
        localStorage.setItem('far-lantern-prefs',JSON.stringify({still:true,voice:{enabled:false},sound:{music:0,fx:0},
          scan:{mode:'auto',interval:1000,parking,wait:false,filter:50}}));
      },parking);
      await p.goto(URL);await p.waitForSelector('#menu button');
      if(parking==='chosen'){
        assert.match(await p.textContent('#help'), /^Parked/);
        await p.keyboard.press('Space',{delay:15});await pause(80);
        assert.equal(await p.textContent('#title'),'Far Lantern');
        assert.ok(await p.locator('#menu button[data-id=new].sel').count());
      }
      const choose=async id=>{
        await p.waitForFunction(id=>document.querySelector('#menu button.sel')?.dataset.id===id,id,{timeout:12000});
        await p.keyboard.press('Space',{delay:15});await pause(80);
      };
      await choose('how');
      assert.equal(await p.textContent('#title'),'How to play');
      assert.equal(await p.locator('#menu button.sel').count(),0);
      assert.match(await p.textContent('#help'),parking==='chosen'?/^Parked/:/^Nothing highlighted/);
      if(parking==='chosen') {
        await p.keyboard.press('Space',{delay:15});await pause(80);
        assert.match(await p.textContent('#text'),/Got it/);
      }
      await choose('go');
      assert.match(await p.textContent('#text'),/^Trading:/);
      assert.equal(await p.locator('#menu button.sel').count(),0);
      assert.match(await p.textContent('#help'),parking==='chosen'?/^Parked/:/^Nothing highlighted/);
      console.log('One switch, parking '+parking+': correct cues, no preselection or accidental choice');
      await ctx.close();
    }
  } finally {await browser?.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1});
