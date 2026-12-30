import test from 'node:test'; import assert from 'node:assert/strict';
import * as G from '../js/galaxy.mjs'; import * as R from '../js/rules.mjs'; import * as A from '../js/adventure.mjs'; import * as L from '../js/local.mjs'; import { LOOKS } from '../js/looks.mjs';
const put = (g, j) => { Object.assign(g, { sys: j.sys, at: j.at, landed: typeof j.at === 'string' }); for (const [k, n] of Object.entries(L.stepOf(j).need || {})) g.hold[k] = { n, paid: 50 }; };
test('every special job is well made', () => {
  const ids = new Set(), stars = new Set(); for (const x of L.LOCAL) {
    assert.ok(!ids.has(x.id) && !stars.has(x.star), x.id); ids.add(x.id); stars.add(x.star); assert.ok(x.title.length <= 24, x.title); assert.ok(x.ask.length <= 190, `${x.id} ask ${x.ask.length}`); assert.ok(x.pay >= 300);
    x.steps.forEach((s, i) => { const p = L.spot(s.at), d = G.detail(p.sys); assert.ok(p.sys, s.at[0]); if (typeof p.at === 'number') assert.ok(d.stations[p.at], s.at[1]); else assert.ok(['rock', 'desert', 'ice', 'garden', 'ocean', 'lava'].includes(d.bodies[+p.at.slice(1)]?.type), s.at[1]); if (p.land) assert.ok(A.canLand({ ...R.newGame(), sys: p.sys, at: p.at }), `${s.at[1]} cannot be landed on`); assert.ok(s.text.length <= 235, `${x.id} ${i}: ${s.text.length}`); assert.ok(s.goal.length <= 75, s.goal);
      assert.equal(!!s.options, i === x.steps.length - 1, x.id); for (const o of s.options || []) { assert.ok(o.label.length <= 24, o.label); assert.ok(o.note.length <= 34, o.note); assert.ok(o.say.length <= 235, `${x.id} "${o.label}" ${o.say.length}`); for (const p of Object.keys(o.like || {})) assert.ok(p in A.POWERS && p !== 'free'); } }); }
  assert.deepEqual(G.real.map(s => s.name).filter(n => !stars.has(n)), [], 'every real star has one');
  console.log(`${L.LOCAL.length} special jobs`);
});
test('every special job can be found, done both ways, and only once', () => {
  for (const x of L.LOCAL) for (const c of [0, 1]) { const g = R.newGame(); g.sys = L.spot([x.star, G.detail(G.real.find(s => s.name === x.star).id).stations[0].name]).sys; const [j] = L.waiting(g, g.sys); assert.equal(j.key, x.id); assert.equal(A.cannot(g, j), ''); assert.ok(A.take(g, j)); assert.equal(L.waiting(g, g.sys).length, 0); g.day = 9000; const was = g.money; let r, n = 0;
    do { put(g, j); assert.ok(R.valid(JSON.parse(JSON.stringify(g)))); A.arrive(g); assert.equal(L.here(g), j); r = L.finish(g, j, c, A.like); assert.notEqual(r, undefined); } while (!r && n++ < 5); assert.equal(g.money, was + x.pay + (x.steps.at(-1).options[c].more || 0)); assert.equal(g.jobs.length, 0); for (const s of G.real) assert.ok(!L.waiting(g, s.id).some(q => q.key === x.id)); }
});
test('everyone who has a look of their own turns up in a job', () => { const who = new Set(L.LOCAL.flatMap(x => [x.who, ...x.steps.map(s => s.who)])); for (const [n, l] of Object.entries(LOOKS)) { assert.ok(who.has(n), n); assert.ok(/^[wm][A-Z]/.test(l[0]) && l[0][0] === l[1][0], n); } });
test('special jobs wait, survive a lost fight, and leave room for others', () => {
  const g = R.newGame(); for (const x of L.LOCAL) A.take(g, L.waiting(g, G.real.find(s => s.name === x.star).id)[0]); assert.equal(g.jobs.length, L.LOCAL.length); assert.ok(A.offers(g).length); assert.equal(A.cannot(g, { kind: 'parcel' }), ''); const j = g.jobs[0]; assert.equal(L.finish(g, { ...j }), undefined); const old = R.newGame(); delete old.locals; R.upgrade(old); assert.deepEqual(old.locals, {});
  g.jobs.splice(0, 1); assert.equal(L.waiting(g, 'r:sol').length, 1, 'a job given up goes back on the board');
});
