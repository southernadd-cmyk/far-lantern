import test from 'node:test'; import assert from 'node:assert/strict';
import * as G from '../js/galaxy.mjs'; import * as R from '../js/rules.mjs'; import * as A from '../js/adventure.mjs'; import * as W from '../js/steer.mjs'; import * as S from '../js/story.mjs';
const near = G.within({ x: 0, y: 0, z: 0 }, 60).map(o => o.s);
test('closed systems need a permit, and nothing important is behind one', () => {
  const shut = near.filter(s => G.closed(s.id)), live = near.filter(G.settled); console.log(`${shut.length} of ${live.length} settled systems are closed`); assert.ok(shut.length > live.length * .05 && shut.length < live.length * .15); assert.ok(G.real.every(s => !G.closed(s.id)));
  const g = R.newGame(); g.money = 9e4; const x = shut.map(s => ({ s, n: G.nearest(s, 12, q => G.settled(q) && !G.closed(q.id) && G.power(q.id) === G.power(s.id)).find(o => o.d < 9 && o.d > 0) })).find(o => o.n); g.sys = x.n.s.id; g.at = 0; assert.equal(R.jump(g, x.s.id), null); const c = A.permitCost(g, x.s.id), m = g.money; assert.ok(c > 0); assert.ok(A.permit(g, x.s.id)); assert.equal(g.money, m - c); assert.ok(!A.permit(g, x.s.id)); assert.ok(R.jump(g, x.s.id)); assert.ok(R.valid(g));
  g.rep[G.power(x.s.id)] = 30; assert.equal(A.permitCost(g, x.s.id), 0);
  const h = R.newGame(); let from = 'r:sol'; for (const s of S.SCENES) { const p = S.place(s); if (p) { const r = G.route(from, p.sys, 9, 9000, id => R.allowed(h, id)); assert.ok(r, s.id); assert.ok(r.every(id => R.allowed(h, id))); from = p.sys; } }
  assert.ok(G.route('r:sol', 'r:vega', 9, 9000, id => R.allowed(h, id)));
});
test('belts can be worked, and the rocks run out', () => {
  console.log(`${near.filter(s => G.detail(s.id).belt).length} of ${near.length} systems have a belt`); const g = R.newGame(); g.ship = 'ox'; const n = R.fly(g, 'belt'); assert.ok(n > 0 && R.valid(g)); let tonnes = 0, burst = 0; for (let i = 0; i < 400 && A.rocks(g).length; i++) { const x = A.rocks(g)[0], r = i % 3 ? A.chip(g, x.i) : A.split(g, x.i); if (!r) break; tonnes += r.n; if (r.hurt !== undefined) burst++; assert.ok(g.hull >= 1); } console.log(`${tonnes} tonnes, ${burst} burst, ${g.day} days`); assert.ok(tonnes > 5); assert.ok(R.load(g) <= R.SHIPS.ox.hold); assert.ok(R.valid(JSON.parse(JSON.stringify(g)))); assert.ok(R.fly(g, 0) > 0);
  for (const hard of [0, 2]) { let ok = 0; for (let i = 0; i < 3000; i++) { const q = R.newGame(); q.seed = i * 17 + 3; q.at = 'belt'; A.rocks(q); q.rocks.list = [{ i: 0, k: 'ore', hard, n: 2 }]; if (A.split(q, 0).n) ok++; } const q = R.newGame(), p = A.splitOdds(q, { hard }); assert.ok(Math.abs(ok / 3000 - p) < .035, `${ok / 3000} ${p}`); }
});
test('steering always has a safe way, from anywhere', () => {
  let pay = 0; for (let s = 1; s < 3000; s++) { const f = W.start(s * 71, s % 2), g = R.newGame(); g.day = 50; while (W.flying(f)) { const w = W.ways(f), safe = w.filter(o => o.what !== 'rock'); assert.ok(safe.length); assert.ok(w.length <= 5); W.beyond(f); W.go(g, f, safe[s % safe.length].id, 4); } assert.equal(g.hull, 50); assert.ok(g.day >= 47); pay += g.money - 700; if (f.off) { let n = 0; while (!W.lined(f)) { const [x, y] = f.off; W.nudge(f, x < 0 ? 'right' : x > 0 ? 'left' : y < 0 ? 'up' : 'down'); assert.ok(++n < 5); } assert.match(W.enter(g, f), /perfect/); } }
  console.log(`about ${Math.round(pay / 3000)} marks a flight from crates`); const g = R.newGame(); g.hull = 2; const f = W.start(5, true); while (W.flying(f)) { const w = W.ways(f); W.go(g, f, (w.find(o => o.what === 'rock') || w[0]).id); } W.enter(g, f); assert.equal(g.hull, 1);
});
test('every named frog and TV-head looks different, and turns up for work', async () => {
  const F = await import('../js/folk.mjs'), { TOADS, BLITS } = await import('../js/folk-art.mjs'), n = Object.keys(BLITS).length;
  assert.equal(new Set(F.FROGS.map((_, i) => (i * 7 + 1) % TOADS.length)).size, F.FROGS.length); assert.equal(new Set(F.TELLIES.map((_, i) => i * 5 % n)).size, F.TELLIES.length);
  const seen = {}; for (const s of near.filter(G.settled).slice(0, 150)) { const g = R.newGame(); g.sys = s.id; g.at = 0; for (const x of [...A.offers(g), ...A.hiring(g)]) { const k = F.kindOf(x.who); seen[k] = (seen[k] || 0) + 1; } } console.log('people', JSON.stringify(seen)); assert.ok(seen.frog > 20 && seen.telly > 20 && seen.human > 20);
});
