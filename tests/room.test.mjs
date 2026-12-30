import test from 'node:test'; import assert from 'node:assert/strict'; import { existsSync, statSync } from 'node:fs';
import { ROOMS, HAS_MODEL } from '../js/room.mjs'; import { lookOf, PEOPLE } from '../js/clay.mjs'; import { FROGS, TELLIES, kindOf } from '../js/folk.mjs'; import { CAST } from '../js/story.mjs'; import { TRADES, GEAR } from '../js/rules.mjs';
test('every kind of station has its own market, and every room its picture', () => {
  for (const k in TRADES) assert.ok(ROOMS['market-' + k], k);
  for (const k in ROOMS) { const f = new URL(`../assets/rooms/${k}.webp`, import.meta.url); assert.ok(existsSync(f), k); assert.ok(statSync(f).size < 200e3, `${k} is quick to load`); }
});
test('every piece of gear has a model for the workbench', () => assert.deepEqual(HAS_MODEL.slice().sort(), Object.keys(GEAR).sort()));
test('every frog and TV-head has a clay model on disk, and nobody else is given one', () => {
  for (const w of [...FROGS, ...TELLIES, ...PEOPLE]) { const l = lookOf(w); assert.ok(l, w); for (const f of l.files) assert.ok(existsSync(new URL(`../assets/clay/${f}.webp`, import.meta.url)), f); }
  assert.equal(new Set([...FROGS, ...TELLIES].map(w => lookOf(w).files[0])).size, 20); for (const w of PEOPLE) assert.ok(CAST[w], w); assert.equal(lookOf('Nan Whitlow'), null); assert.equal(lookOf('Captain Ribbit'), null);
  for (let i = 0; i < 60; i++) { const w = `dealer r:x/${i}`, l = lookOf(w); assert.equal(!!l, kindOf(w) !== 'human'); if (l) assert.deepEqual(l, lookOf(w)); }
});
