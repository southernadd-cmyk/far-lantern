import test from 'node:test'; import assert from 'node:assert/strict';
import * as G from '../js/galaxy.mjs'; import * as R from '../js/rules.mjs';
test('real stars sit where they should', () => {
  const d = (a, b) => G.dist(G.system(a), G.system(b));
  assert.ok(Math.abs(d('r:sol', 'r:sirius') - 8.6) < .01); assert.ok(Math.abs(d('r:procyon', 'r:sirius') - 5.2) < .15, 'Sirius to Procyon is about 5.2 light years');
  assert.ok(G.system('r:antares').x > 400, 'Antares is towards the centre'); assert.equal(new Set(G.real.map(s => s.id)).size, G.real.length);
});
test('there are tens of billions of systems', () => {
  let n = 0; const s = 400, h = 200; for (let x = G.CORE - G.EDGE; x < G.CORE + G.EDGE; x += s) for (let y = -G.EDGE; y < G.EDGE; y += s) for (let z = -8000; z < 8000; z += h) n += G.density(x + s / 2, y + s / 2, z + h / 2) * s * s * h;
  console.log(`about ${(n / 1e9).toFixed(1)} billion systems`); assert.ok(n > 5e10 && n < 1e11);
});
test('every visit finds the same place', () => {
  for (const p of [{ x: 40, y: 10, z: 5 }, { x: 25900, y: 30, z: 0 }, { x: -9000, y: 20000, z: 100 }]) for (const { s } of G.nearest(p, 6)) { const a = JSON.stringify([s, G.detail(s.id)]); for (let i = 0; i < 45; i++) G.cell(i, 900, 3); assert.equal(JSON.stringify([G.system(s.id), G.detail(s.id)]), a); }
});
test('planets, stations and goods all make sense', () => {
  let seen = 0, towns = 0; for (const { s } of G.within({ x: 0, y: 0, z: 0 }, 70)) { const d = G.detail(s.id); seen++; if (d.stations.length) towns++; for (const st of d.stations) { assert.ok(d.bodies[st.body], s.name); assert.ok(R.TRADES[st.trade]); } }
  console.log(`within 70 light years: ${seen} systems, ${towns} settled`); assert.ok(towns > 300);
  for (const t of Object.values(R.TRADES)) for (const g of [...t.makes, ...t.wants]) assert.ok(R.GOODS[g]);
});
test('courses use legal jumps', () => {
  for (const to of ['r:tau-ceti', 'r:vega', 'r:arcturus', 'r:regulus', 'r:rigel']) { const t = Date.now(), path = G.route('r:sol', to, 9); assert.ok(path, to); let at = G.system('r:sol'); for (const id of path) { const s = G.system(id); assert.ok(G.dist(at, s) <= 9); at = s; } console.log(`${to}: ${path.length} jumps, ${Date.now() - t} ms`); }
});
test('nobody can be stranded or go into debt', () => {
  const g = R.newGame(); g.money = 0; g.fuel = 0; R.fuelBoat(g); assert.equal(g.money, 0); assert.equal(g.fuel, 27); assert.ok(R.valid(JSON.parse(JSON.stringify(g)))); assert.ok(!R.valid({ v: 1 }));
});
test('buying and selling straight back never pays', () => { const g = R.newGame(); g.ship = 'ox'; g.money = 1e6; for (const good of ['grain', 'books', 'minds']) { const m = g.money; for (let i = 0; i < 6; i++) { R.buy(g, good, 64); R.sell(g, good, 64); } assert.ok(g.money < m); } });
test('following the best trades earns a bigger ship at a fair pace', () => {
  const g = R.newGame(); let stops = 0; while (g.money < R.SHIPS.drover.price - R.tradeIn(g) && stops < 80) {
    for (const k of Object.keys(g.hold)) R.sell(g, k, 99); R.refuel(g); const [b] = R.bestTrades(g); assert.ok(b, `no trade from ${R.station(g).name}`); R.buy(g, b.good, 99); if (b.sys !== g.sys) assert.ok(R.jump(g, b.sys)); R.fly(g, b.n); stops++; assert.ok(g.money >= 0); }
  console.log(`Drover after ${stops} stops, day ${g.day}`); assert.ok(stops > 4 && stops < 40);
});
