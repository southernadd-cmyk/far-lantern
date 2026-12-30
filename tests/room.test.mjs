import test from 'node:test'; import assert from 'node:assert/strict'; import { existsSync, statSync } from 'node:fs';
import { ROOMS, HAS_MODEL } from '../js/room.mjs'; import { lookOf, PEOPLE, TOWN, TOWNSFOLK, CLAY_SHIPS, OTHER_SHIPS, STATIONS, OWN_STATIONS, WORLDS, ALL_WORLDS, portPic, TURNS, worldOf } from '../js/clay.mjs'; import { FROGS, TELLIES, kindOf } from '../js/folk.mjs'; import { CAST } from '../js/story.mjs'; import { LOCAL } from '../js/local.mjs'; import { TRADES, GEAR, SHIPS } from '../js/rules.mjs';
test('every kind of station has its own market, and every room its picture', () => {
  for (const k in TRADES) assert.ok(ROOMS['market-' + k], k);
  for (const k in ROOMS) { const f = new URL(`../assets/rooms/${ROOMS[k].pic || k}.webp`, import.meta.url); assert.ok(existsSync(f), k); assert.ok(statSync(f).size < 200e3, `${k} is quick to load`); }
});
test('every clay ship and station is on disk, and every port has a picture', () => {
  for (const s of CLAY_SHIPS) { assert.ok(SHIPS[s], s); assert.ok(existsSync(new URL(`../assets/clay/ship-${s}.webp`, import.meta.url)), s); }
  for (const s of OTHER_SHIPS) assert.ok(existsSync(new URL(`../assets/clay/ship-${s}.webp`, import.meta.url)), s);
  for (const k of ALL_WORLDS) assert.ok(existsSync(new URL(`../assets/clay/planet-${k}.webp`, import.meta.url)), k);
  for (const type of WORLDS) for (const port of [false, true]) for (const ring of [false, true]) for (let seed = 0; seed < 20; seed++) assert.ok(ALL_WORLDS.includes(worldOf({ type, port, ring, seed })), type);
  for (const k of WORLDS) { assert.ok(ROOMS[`sky-${k}`], k); assert.ok(existsSync(new URL(`../assets/clay/planet-${k}.webp`, import.meta.url)), k); }
  for (const k in ROOMS) if (ROOMS[k].hand) assert.ok(existsSync(new URL(`../assets/clay/${ROOMS[k].hand}.webp`, import.meta.url)), k);
  for (const s of [...STATIONS, 'reef']) assert.ok(existsSync(new URL(`../assets/clay/station-${s}.webp`, import.meta.url)), s);
  const seen = new Set(); for (const type of ['garden', 'gas', 'rock', 'ocean', 'lava', 'ice', 'desert']) for (const ground of [false, true]) for (let i = 0; i < 40; i++) { const p = portPic('Star ' + i, i % 3, { name: 'Port ' + i, ground }, { type }); assert.ok(ROOMS[p.name], p.name); seen.add(p.station || p.name); }
  for (const [name, l] of Object.entries(TURNS)) for (let i = 0; i < l.length * 2; i++) { const p = portPic('Sol', 0, { name, ground: true }, { type: 'garden' }, i); assert.equal(p.name, l[i % l.length]); assert.ok(ROOMS[p.name], p.name); } // a new picture each visit, then round again
  assert.equal(seen.size, STATIONS.length + 22); const [a, b] = [0, 1].map(at => portPic('Sol', at, { name: 'x' }, { type: 'gas' })); assert.notEqual(a.station || a.name, b.station || b.name);
});
test('every piece of gear has a model for the workbench', () => assert.deepEqual(HAS_MODEL.slice().sort(), Object.keys(GEAR).sort()));
test('every frog and TV-head has a clay model on disk, and nobody else is given one', () => {
  for (const w of [...FROGS, ...TELLIES, ...PEOPLE]) { const l = lookOf(w); assert.ok(l, w); for (const f of l.files) assert.ok(existsSync(new URL(`../assets/clay/${f}.webp`, import.meta.url)), f); }
  assert.equal(new Set([...FROGS, ...TELLIES].map(w => lookOf(w).files[0])).size, 20); for (const w of PEOPLE) assert.ok(CAST[w], w); for (let n = 0; n < TOWNSFOLK; n++) assert.ok(existsSync(new URL(`../assets/clay/town${n}.webp`, import.meta.url)), n); for (const w in TOWN) assert.ok(kindOf(w) === 'human' && TOWN[w] < TOWNSFOLK, w); for (const j of [...LOCAL]) for (const s of [j, ...j.steps]) if (s.who && s.who !== 'you' && kindOf(s.who) === 'human') assert.ok(s.who in TOWN, s.who); assert.equal(lookOf('Captain Ribbit'), null);
  for (let i = 0; i < 60; i++) { const w = `dealer r:x/${i}`, l = lookOf(w); assert.ok(l); assert.deepEqual(l, lookOf(w)); }
});

test('stations round the same star never look alike', async () => {
  const { real, detail } = await import('../js/galaxy.mjs'), { portPic } = await import('../js/clay.mjs');
  for (const s of real) {
    const d = detail(s.id), pics = d.stations.map((st, at) => st.ground ? null : portPic(s.name, at, st, d.bodies[st.body])).filter(Boolean).map(p => p.station || p.name);
    assert.equal(new Set(pics).size, pics.length, s.name);
  }
});

test('a station with models of its own is a real place, and its models are on disk', async () => {
  const { real, detail } = await import('../js/galaxy.mjs'), names = new Set(real.flatMap(s => detail(s.id).stations.filter(st => !st.ground).map(st => st.name)));
  for (const [place, models] of Object.entries(OWN_STATIONS)) { assert.ok(names.has(place), place); for (const m of models) assert.ok(existsSync(new URL(`../assets/clay/station-${m}.webp`, import.meta.url)), m); }
});
