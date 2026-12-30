// Makes cover.webp (the hub's card), share.png (link previews) and the icons from the game's own art.
// Usage: node tools/build_cover.cjs [folder whose node_modules has playwright]
'use strict';
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), { createRequire } = require('module');
const { chromium } = createRequire(path.resolve(process.argv[2] || path.join(__dirname, '../../switch'), 'x.js'))('playwright');
const save = (file, url) => fs.writeFileSync(path.join(__dirname, '..', file), Buffer.from(url.split(',')[1], 'base64'));
(async () => {
  const server = spawn(process.execPath, [path.join(__dirname, 'serve.cjs'), 8166], { stdio: ['ignore', 'pipe', 'inherit'] }); await new Promise(r => server.stdout.once('data', r));
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--ignore-gpu-blocklist', '--enable-gpu'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await page.goto('http://localhost:8166/'); await page.waitForSelector('#menu button'); await page.waitForTimeout(4000);
    for (const [file, w, h, type] of [['cover.webp', 1280, 720, 'image/webp'], ['share.png', 1200, 630, 'image/png']]) save(file, await page.evaluate(async ([w, h, type]) => {
      const { createScene } = await import(new URL('js/scene.mjs', location.href)); await document.fonts.load('100px Caprasimo');
      const art = document.createElement('canvas'); art.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px`; document.body.append(art);
      const s = createScene(art); await s.ready; s.show('title'); s.draw(14, false); await new Promise(r => setTimeout(r, 2500)); s.draw(14, false);
      const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h; g.drawImage(art, 0, 0, w, h); art.remove();
      g.font = `${Math.round(w * .115)}px Caprasimo`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const x = w / 2, y = h * .93;
      const dark = g.createLinearGradient(0, h * .6, 0, h); dark.addColorStop(0, '#07191f00'); dark.addColorStop(.6, '#07191fd0'); dark.addColorStop(1, '#07191f'); g.fillStyle = dark; g.fillRect(0, h * .6, w, h * .4);
      g.strokeStyle = '#07191f'; g.lineJoin = 'round'; g.lineWidth = w * .016; g.strokeText('Far Lantern', x, y); g.fillStyle = '#ffc766'; g.fillText('Far Lantern', x, y);
      return c.toDataURL(type, .9);
    }, [w, h, type]));
    const svg = fs.readFileSync(path.join(__dirname, '../favicon.svg'), 'utf8');
    for (const [file, n] of [['favicon-48.png', 48], ['apple-touch-icon.png', 180], ['icon-512.png', 512]]) save(file, await page.evaluate(async ([svg, n]) => {
      const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', `<svg width="${n}" height="${n}" `)); await i.decode();
      const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = n; if (n > 48) { g.fillStyle = '#07191f'; g.fillRect(0, 0, n, n); } g.drawImage(i, 0, 0, n, n); return c.toDataURL('image/png');
    }, [svg, n]));
  } finally { await browser.close(); server.kill(); }
})();
