import test from 'node:test'; import assert from 'node:assert/strict'; import { LOCAL } from '../js/local.mjs'; import { AFTER, about, remembers } from '../js/after.mjs'; import { detail } from '../js/galaxy.mjs';
test('every special job is remembered, for each way it can end, at a real station', () => {
  assert.deepEqual(Object.keys(AFTER).sort(), LOCAL.map(j => j.id).sort()); assert.equal(remembers.length, LOCAL.length, 'two jobs share a place');
  for (const j of LOCAL) { const l = AFTER[j.id], n = j.steps.at(-1).options?.length || 1; assert.equal(l.length > 2 ? l.length - 1 : l.length, n, j.id); for (const t of l) assert.ok(t.length <= 100, `${j.id}: ${t.length}`); }
  for (const p of remembers) { const [sys, at] = [p.slice(0, p.lastIndexOf('/')), p.slice(p.lastIndexOf('/') + 1)]; assert.ok(detail(sys).stations[at], p); }
});
test('Tidewater stops calling the tea terrible once you have mended the pipe', () => {
  const usual = detail('r:sol').stations[0].about; assert.match(usual, /tea is terrible/); assert.equal(about({ locals: {} }, 'r:sol', 0, usual), usual); assert.doesNotMatch(about({ locals: { tea: 1 } }, 'r:sol', 0, usual), /terrible/); assert.match(about({ locals: { tea: 2 } }, 'r:sol', 0, usual), /two of you know/);
});
