// Launches the game from a real copy of the Switch Game Hub, as a player would, in a hidden, muted browser.
// node tools/check-hub.cjs [hub folder] [screenshot folder] [folder whose node_modules has playwright]
'use strict';
const fs = require('fs'), http = require('http'), path = require('path'), { createRequire } = require('module');
const hubDir = path.resolve(process.argv[2] || path.join(__dirname, '../../switch')), shots = process.argv[3], game = path.resolve(__dirname, '..'), ID = 'far-lantern', NAME = 'Far Lantern', PORT = 8167;
const { chromium } = createRequire(path.resolve(process.argv[4] || path.join(__dirname, '../../switch'), 'x.js'))('playwright');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
// The hub at /switch/ and the game at /far-lantern/, as on GitHub Pages.
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const send = (type, data) => { r.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' }); r.end(data); };
  if (p === '/switch/catalogue-index.json') return send(types['.json'], JSON.stringify([{ id: ID, path: `/${ID}/` }]));
  const root = p.startsWith('/switch/') ? hubDir : p.startsWith(`/${ID}/`) ? game : null, f = root && path.join(root, p.replace(/^\/[^/]+\//, ''));
  if (!f || !f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  send(types[path.extname(f)] || 'application/octet-stream', fs.readFileSync(f));
});
(async () => {
  await new Promise(d => server.listen(PORT, d)); const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--ignore-gpu-blocklist', '--enable-gpu'] });
  const open = async prefs => { // a new player, with their own hub settings
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' })).newPage(); page.on('pageerror', e => fails.push(e.message));
    await page.addInitScript(v => { if (window.speechSynthesis) speechSynthesis.speak = u => setTimeout(() => u.onend?.(), 30); if (v && !localStorage.getItem('switch-hub-v1')) localStorage.setItem('switch-hub-v1', v); }, prefs && JSON.stringify(prefs));
    await page.goto(`http://localhost:${PORT}/switch/`); return page;
  };
  const start = async (page, shot = () => {}) => { // opens the card, then presses Play on the hub's page about the game
    const card = page.locator(`#menu [data-game="${ID}"]`).first(); await card.waitFor({ timeout: 15000 }); await page.waitForTimeout(300); await shot('card'); await card.evaluate(e => e.click());
    const play = page.locator('#info-controls button:visible', { hasText: /^Play / }).first(); await play.waitFor({ timeout: 8000 }); await shot('about'); await play.evaluate(e => e.click());
    for (let i = 0; i < 150; i++) { const f = page.frames().find(f => f.url().includes(`/${ID}/`)); if (f) { await f.waitForSelector('#menu button', { timeout: 20000 }); await page.waitForTimeout(400); return f; } await page.waitForTimeout(100); }
    throw new Error('the hub did not open the game');
  };
  try {
    const page = await open({ autoScan: false }), shot = async n => { if (shots) await page.screenshot({ path: path.join(shots, `hub-${n}.png`) }); };
    let f = await start(page, shot); const id = new URL(f.url()).searchParams.get('hubProfile'); ok(/^[0-9a-f]{32}$/.test(id || ''), 'no player id was passed'); await page.waitForTimeout(1500); await shot('title');
    const labels = () => f.evaluate(() => [...document.querySelectorAll('#menu button b')].map(b => b.textContent));
    const tap = async re => { await f.waitForFunction(s => [...document.querySelectorAll('#menu button b')].some(b => new RegExp(s).test(b.textContent)), re.source, { timeout: 8000 }); await f.evaluate(s => [...document.querySelectorAll('#menu button')].find(b => new RegExp(s).test(b.querySelector('b').textContent)).click(), re.source); await page.waitForTimeout(150); };
    ok((await labels()).includes('Exit game'), 'no Exit button on the title screen');
    for (const r of [/^New/, /^Skip/]) await tap(r); await page.waitForTimeout(800); await shot('station');
    const keys = await page.evaluate(() => Object.keys(localStorage).filter(k => /far-lantern/.test(k))); ok(keys.length > 0 && keys.every(k => k.startsWith(`switch-hub-save-v1:${id}:far-lantern:`)), `saves are in the wrong place: ${keys}`);
    // The hub's settings, sent the way the hub sends them.
    const send = (type, settings) => page.evaluate(([t, s]) => document.querySelector('iframe').contentWindow.postMessage({ type: t, settings: s }, location.origin), [type, settings]);
    await send('switch-hub-display-settings-changed', { highContrast: true, largeText: true, reducedMotion: true, highlight: 'cyan' }); await page.waitForTimeout(300); await shot('large-contrast');
    ok(await f.evaluate(() => { const g = document.getElementById('game'); return g.classList.contains('contrast') && g.classList.contains('large') && g.dataset.mark === 'cyan'; }), 'display settings were not used');
    ok(await f.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), 'large text does not fit');
    await f.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }))); await f.evaluate(() => dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' }))); // back to switches, after the taps above
    await send('narbe-scan-settings-changed', { autoScan: true, scanInterval: 1000 }); await page.waitForTimeout(150); ok(/^(?:Wait for the highlight, then press your switch|Nothing highlighted\. Wait for the highlight|Parked)/.test(await f.textContent('#help')), 'one-switch scanning from the hub was not used');
    await send('narbe-scan-settings-changed', { autoScan: false }); await page.waitForTimeout(100);
    for (const r of [/^Logbook/, /Title/, /^Exit game/]) await tap(r);
    await page.waitForTimeout(600); ok(!page.frames().some(x => x.url().includes(`/${ID}/`)), 'Exit did not go back to the hub'); await shot('back');
    await page.reload(); f = await start(page); ok((await labels())[0] === 'Carry on', 'the journey was not kept for this player'); await page.context().close();
    // Players with their own switches: pressing them must work, and the words must name roles, never keys.
    for (const [name, prefs, help, lesson] of [
      ['keys', { autoScan: false, nextKey: 'KeyF', selectKey: 'KeyJ' }, /^(?:Next switch moves\. Select switch chooses\.|Nothing highlighted\. Press your Next switch to move\.)/, /^Next switch moves the .* highlight\. Select switch chooses\./],
      ['clicks', { autoScan: false, nextKey: 'MouseLeft', selectKey: 'MouseRight' }, /^(?:Next switch moves\. Select switch chooses\.|Nothing highlighted\. Press your Next switch to move\.)/, /^Next switch moves the .* highlight\. Select switch chooses\./],
      ['one switch', { nextKey: 'KeyF', selectKey: 'KeyJ', autoScan: true, scanInterval: 1000 }, /^(?:Wait for the highlight, then press your switch|Nothing highlighted\. Wait for the highlight)\.$/, /moves by itself\. When it is on what you want, press your switch\./],
      ['parked', { autoScan: true, scanInterval: 1000, parking: 'auto' }, /^Parked\. Press your switch to start scanning\.$/, /^Press your switch to start the .* highlight moving\./],
    ]) {
      const p = await open(prefs), g = await start(p), h = await g.textContent('#help'); ok(help.test(h), `${name}: the help line says "${h}"`);
      const at = () => g.evaluate(() => document.querySelector('#menu .sel b')?.textContent), hit = (k, button) => name === 'clicks' ? p.mouse.click(640, 300, { button, delay: 20 }) : p.keyboard.press(k, { delay: 20 });
      if (name === 'keys' || name === 'clicks') {
        for (let i = 0; i < 9 && await at() !== 'How to play'; i++) { await hit('f', 'left'); await p.waitForTimeout(260); } ok(await at() === 'How to play', `${name}: the player's own switch did not move the highlight`); await hit('j', 'right');
      } else { // the one switch may be either of the two: this uses the hub's next switch, and nothing else
        const k = name === 'parked' ? 'Space' : 'f'; if (name === 'parked') { await p.keyboard.press(k, { delay: 20 }); await p.waitForTimeout(300); }
        await g.waitForFunction(() => document.querySelector('#menu .sel b')?.textContent === 'How to play', null, { timeout: 20000, polling: 20 }); await p.keyboard.press(k, { delay: 20 });
      }
      await p.waitForTimeout(500); const t = await g.textContent('#text'); ok(lesson.test(t), `${name}: the lesson says "${t}"`); if (shots) await p.screenshot({ path: path.join(shots, `hub-switch-${name.replace(' ', '-')}.png`) }); await p.context().close();
    }
  } catch (e) { fails.push(e.message.slice(0, 400)); } finally { await browser.close(); server.close(); }
  console.log(fails.length ? `FAILED\n- ${fails.join('\n- ')}` : 'All hub checks passed'); process.exitCode = fails.length ? 1 : 0;
})();
