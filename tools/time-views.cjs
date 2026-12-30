// How long each picture takes to draw. node tools/time-views.cjs
'use strict';
const path = require('path'), { spawn } = require('child_process'), { chromium } = require('module').createRequire(path.join(__dirname, '../../switch/x.js'))('playwright');
(async () => {
  const server = spawn(process.execPath, [path.join(__dirname, 'serve.cjs'), 8165], { stdio: 'ignore' }); let b; const t0 = Date.now(), say = m => console.log(`${((Date.now() - t0) / 1000).toFixed(1)}s ${m}`);
  try {
    await new Promise(r => setTimeout(r, 500)); const args = ['--mute-audio', '--ignore-gpu-blocklist', '--enable-gpu']; b = await chromium.launch({ args }).catch(() => chromium.launch({ channel: 'chrome', args })); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on('pageerror', e => say('error ' + e.message)); p.on('console', m => say(m.text().slice(0, 300))); await p.goto('http://localhost:8165/favicon.svg'); say('open');
    await p.goto('http://localhost:8165/tools/blank.html'); 
    const out = await Promise.race([p.evaluate(async () => {
      const c = document.createElement('canvas'); c.style.cssText = 'width:1240px;height:460px'; document.body.append(c); const { createScene } = await import('/js/scene.mjs'), G = await import('/js/galaxy.mjs'), s = createScene(c, null), gl = c.getContext('webgl2'), e = gl.getExtension('WEBGL_debug_renderer_info'); console.log(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
      const sol = G.system('r:sol'), d = G.detail('r:sol'), px = new Uint8Array(4), time = (n, a) => { const t = performance.now(); s.show(n, a); const m = performance.now(); s.draw(1, false); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const f = performance.now(); for (let i = 0; i < 5; i++) { s.draw(2 + i, false); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); } console.log(`${n}: build ${(m - t).toFixed(0)} ms, first ${(f - m).toFixed(0)}, then ${((performance.now() - f) / 5).toFixed(1)} each`); };
      time('title'); time('dock', { st: d.stations[0], body: d.bodies[2], ship: 'wren' }); time('yard', { ship: 'ox' }); time('space', { sys: sol, body: d.bodies[5], ship: 'heron' }); time('flight', { sys: sol, from: { st: d.stations[0], body: d.bodies[2] }, to: { st: d.stations[1], body: d.bodies[3] }, ship: 'wren', progress: () => .5 }); time('jump', { from: sol, to: G.system('r:sirius'), ship: 'wren', progress: () => .5 }); const l = G.within(sol, 10); time('map', { centre: sol, list: l, here: sol, range: 9 }); time('worlds', { sys: sol }); await s.ready; for (const [type, seed] of [['garden', 4], ['ice', 7], ['lava', 9]]) time('surface', { body: { type, seed, name: type }, st: { name: 'Port', ground: true }, ship: 'wren' }); time('bay', { ship: 'ox', seed: 5 }); time('tale', { who: 'Dov Tansy' }); return 'done';
    }), new Promise(r => setTimeout(() => r('gave up after 45 seconds'), 45000))]); say(out);
  } finally { await b?.close(); server.kill(); }
})();
