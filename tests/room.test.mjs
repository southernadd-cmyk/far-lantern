import test from 'node:test'; import assert from 'node:assert/strict'; import { existsSync, statSync } from 'node:fs';
import { ROOMS, HAS_MODEL } from '../js/room.mjs'; import { TRADES, GEAR } from '../js/rules.mjs';
test('every kind of station has its own market, and every room its picture', () => {
  for (const k in TRADES) assert.ok(ROOMS['market-' + k], k);
  for (const k in ROOMS) { const f = new URL(`../assets/rooms/${k}.webp`, import.meta.url); assert.ok(existsSync(f), k); assert.ok(statSync(f).size < 200e3, `${k} is quick to load`); }
});
test('every piece of gear has a model for the workbench', () => assert.deepEqual(HAS_MODEL.slice().sort(), Object.keys(GEAR).sort()));
