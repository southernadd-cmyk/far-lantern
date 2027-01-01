import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, existsSync } from 'node:fs'; 
const root = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, root), 'utf8');
const page = {}; new Function('self', 'module', read('js/store.js'))(page); // loaded the way the page loads it
const { GAME_ID, profileFrom, createStore } = page.GameStore;
test('the hub manifest is valid, and matches the game', () => {
  const m = JSON.parse(read('hub.config.json'));
  assert.equal(m.schemaVersion, 1); assert.equal(m.id, GAME_ID); assert.equal(m.profileSaves, 1); assert.equal(m.hubs.benny, false); assert.equal(typeof m.hubs.switch, 'boolean');
  assert.ok(m.title.length <= 80 && m.description.length <= 200); assert.ok(JSON.parse(read('package.json')).version.startsWith(m.version)); assert.ok(existsSync(new URL(m.image, root)));
});
test('each hub player has their own journey, and a bad launch saves nothing', () => {
  const data = new Map(), storage = { getItem: k => data.has(k) ? data.get(k) : null, setItem: (k, v) => data.set(k, v), removeItem: k => data.delete(k) };
  const win = p => ({ location: { origin: 'https://x' }, parent: { location: { origin: 'https://x', pathname: p } } }), open = (id, p = '/switch/') => createStore(profileFrom(id === null ? '' : `?hubProfile=${id}`, win(p)), storage);
  const a = open('a'.repeat(32)), b = open('b'.repeat(32)), alone = open(null);
  a.write('run', { at: 'dock' }); alone.write('run', { at: 'intro' });
  assert.equal(b.read('run'), null); assert.deepEqual(a.read('run'), { at: 'dock' }); assert.deepEqual(alone.read('run'), { at: 'intro' });
  assert.ok(data.has(`switch-hub-save-v1:${'a'.repeat(32)}:far-lantern:run`));
  for (const bad of [open('nonsense'), open('a'.repeat(32), '/elsewhere/')]) { assert.equal(bad.write('run', {}), false); assert.equal(bad.read('run'), null); }
});
test('everything the page and the manifests point at is published', () => {
  const site = read('.github/workflows/pages.yml').match(/cp -r (.+) site\//)[1].split(' '), html = read('index.html'), icons = JSON.parse(read('site.webmanifest')).icons.map(i => i.src);
  const files = ['hub.config.json', JSON.parse(read('hub.config.json')).image, ...icons, ...[...html.matchAll(/(?:href|src)="([^":]+)"/g)].map(m => m[1]), ...[...html.matchAll(/far-lantern\/([\w-]+\.png)/g)].map(m => m[1])];
  for (const f of files) { assert.ok(existsSync(new URL(f, root)), f); assert.ok(site.includes(f.split('/')[0]), `${f} is not copied to the site`); }
});

test('offline inventory is generated from the compressed Pages stage, verified and browser tested before upload',()=>{
  const workflow=read('.github/workflows/pages.yml'),steps=['python tools/optimize-playable-art.py --stage site','node tools/build-offline.cjs site','node tools/check-offline-manifest.cjs site','node tools/check-offline.cjs','actions/upload-pages-artifact'];
  let previous=-1;for(const step of steps){const next=workflow.indexOf(step);assert.ok(next>previous,`Missing or out-of-order release step ${step}`);previous=next;}
});
