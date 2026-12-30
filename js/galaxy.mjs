// The whole galaxy. Nothing is stored: every system is worked out from its address, the same way each time.
// Positions are light years from Sol. x points to the centre of the galaxy, y along its spin, z up out of the disc.
import { REAL, WRITTEN } from './stars.mjs';
import { MORE } from './systems.mjs';
export const CELL = 10, CORE = 26000, EDGE = 52000, CHARTED = 17;

export function hash(...ns) { let h = 0x9e3779b9; for (const n of ns) { h = Math.imul(h ^ (n | 0), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; } return h >>> 0; }
export const hashText = t => hash(...[...t].map(c => c.charCodeAt(0)));
export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const pick = (r, list) => list[Math.floor(r() * list.length)];
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const SOL = { x: 0, y: 0, z: 0 };

// Stars per cubic light year: thick in the middle, thin at the rim and above and below the disc.
export function density(x, y, z) { const R = Math.hypot(x - CORE, y); return R > EDGE ? 0 : Math.min(.03, .004 * Math.exp((CORE - R) / 9000)) * Math.exp(-Math.abs(z) / 1000); }
const FIRST = ['Har', 'Ves', 'Cor', 'Mel', 'Tol', 'Bre', 'Und', 'Kest', 'Os', 'Pell', 'Rin', 'Sav', 'Thorn', 'Ild', 'Quor', 'Wen', 'Yar', 'Lum', 'Dask', 'Fen'], MID = ['a', 'e', 'i', 'o', 'ay', 'ow'], LAST = ['dell', 'mere', 'ric', 'wick', 'nun', 'lath', 'low', 'sey', 'nock', 'lin', 'ra', 'gate', 'mar', 'tish', 'vane'];
const word = r => pick(r, FIRST) + pick(r, MID) + pick(r, LAST);

const slug = n => 'r:' + n.toLowerCase().replace(/[^a-z0-9]+/g, '-');
export const real = REAL.map(([name, ra, dec, d, cls]) => {
  const a = ra * Math.PI / 180, b = dec * Math.PI / 180, X = Math.cos(b) * Math.cos(a) * d, Y = Math.cos(b) * Math.sin(a) * d, Z = Math.sin(b) * d; // sky position turned to line up with the galaxy
  return { id: slug(name), name, cls, real: true, x: -.0548755604 * X - .8734370902 * Y - .4838350155 * Z, y: .4941094279 * X - .44482963 * Y + .7469822445 * Z, z: -.867666149 * X - .1980763734 * Y + .4559837762 * Z };
});
const byId = new Map(real.map(s => [s.id, s])), realIn = new Map();
const key = (i, j, k) => `${i}:${j}:${k}`, cellOf = v => Math.floor(v / CELL);
for (const s of real) { const k = key(cellOf(s.x), cellOf(s.y), cellOf(s.z)); realIn.set(k, [...(realIn.get(k) || []), s]); }

const cells = new Map();
export function cell(i, j, k) {
  const at = key(i, j, k), had = cells.get(at); if (had) return had;
  const r = rng(hash(i, j, k, 77)), out = [...(realIn.get(at) || [])], n = Math.floor(density((i + .5) * CELL, (j + .5) * CELL, (k + .5) * CELL) * CELL ** 3 + r());
  for (let q = 0; q < n; q++) {
    const s = { x: (i + r()) * CELL, y: (j + r()) * CELL, z: (k + r()) * CELL }, roll = r(), name = word(r), number = 100 + Math.floor(r() * 9900);
    s.id = `g:${at}:${q}`; s.cls = (roll < .72 ? 'M' : roll < .85 ? 'K' : roll < .925 ? 'G' : roll < .957 ? 'F' : roll < .968 ? 'A' : roll < .97 ? 'B' : 'D') + Math.floor(r() * 10);
    const d = dist(s, SOL); s.settled = r() < Math.max(.002, d < 60 ? .7 : .7 * Math.exp((60 - d) / 45)); s.name = s.settled ? name : `${name} ${number}`;
    if (d > CHARTED) out.push(s); // the space close to Sol holds only real stars
  }
  if (cells.size > 40000) cells.clear();
  cells.set(at, out); return out;
}
export function system(id) {
  if (byId.has(id)) return byId.get(id);
  const [, i, j, k] = String(id).split(':').map(Number); if (![i, j, k].every(Number.isInteger)) return null;
  return cell(i, j, k).find(s => s.id === id) || null;
}
export function within(p, radius) {
  const out = []; for (let i = cellOf(p.x - radius); i <= cellOf(p.x + radius); i++) for (let j = cellOf(p.y - radius); j <= cellOf(p.y + radius); j++) for (let k = cellOf(p.z - radius); k <= cellOf(p.z + radius); k++) for (const s of cell(i, j, k)) { const d = dist(p, s); if (d <= radius && d > 1e-9) out.push({ s, d }); }
  return out.sort((a, b) => a.d - b.d);
}
// Up to 260 stars for the background of a map. A wide map holds millions, so it takes one from here and there.
export function scatter(p, radius, most = 260) {
  if (radius <= 40) return within(p, radius).slice(0, most).map(o => o.s);
  const r = rng(hash(p.x, p.y, p.z, radius)), out = new Map(); for (let i = 0; i < most; i++) { const a = r() * 6.2832, u = r() * 2 - 1, d = radius * Math.cbrt(r()), f = Math.sqrt(1 - u * u) * d, [s] = cell(cellOf(p.x + Math.cos(a) * f), cellOf(p.y + Math.sin(a) * f), cellOf(p.z + u * d)); if (s && dist(p, s) <= radius) out.set(s.id, s); } return [...out.values()];
}
export function nearest(p, count, test = () => true) { for (let r = 12; ; r *= 1.6) { const f = within(p, r).filter(x => test(x.s)); if (f.length >= count || r > 75) return f.slice(0, count); } }

const HEAT = { B: 30, A: 5, F: 1.8, G: 1, K: .55, M: .15, D: .05 }, TRADES = ['farm', 'mine', 'works', 'science', 'port'], SHAPES = ['lantern', 'chandelier', 'lighthouse'];
const ST_A = ['Amber', 'Copper', 'Quiet', 'Tall', 'Winter', 'Morning', 'Blue', 'Honest', 'Wandering', 'Silver', 'Hollow', 'Patient', 'Salt', 'Merry', 'Seven'], ST_B = ['Lamp', 'Quay', 'Kettle', 'Bell', 'Rest', 'Mooring', 'Wick', 'Ladder', 'Hearth', 'Landing', 'Anchor', 'Porch', 'Gate', 'Loom'];
const ABOUT = { farm: 'Green decks, growing lamps and mud on every boot.', mine: 'Ore dust in the air and singing on the night shift.', works: 'The hammers stop only for lunch.', science: 'Small, clean and full of people talking about one thing.', port: 'A crossroads. Somebody here knows somebody you need.', outpost: 'A few dozen people and one good stove, a long way from anywhere.' };
const FIELD = ['Clover', 'Saltmarsh', 'Barley', 'Puddle', 'Thimble', 'Rook', 'Juniper', 'Gravel', 'Marigold', 'Fiddler', 'Nettle', 'Biscuit'], GROUND = ['Field', 'Green', 'Cross', 'Yard', 'Common', 'Steps', 'End', 'Hollow'];
const PORTS = { Sol: ['Saltmarsh Field', 2, 'farm', 'Mud, geese and enormous skies. The geese are in charge.'], 'Alpha Centauri': ['Long Table', 1, 'port', 'One table, a mile long. Sit anywhere and pass things along.'], "Barnard's Star": ['Slipper Row', 0, 'works', 'Cobblers, in a town where the ground is warm and nobody wears shoes.'], 'Lalande 21185': ['Inkwell', 0, 'works', 'Printers who set every quarrel upstairs in type.'], Sirius: ['Blindfold Yard', 1, 'mine', 'Miners who work by touch, and play cards the same way.'], 'Epsilon Eridani': ['Tumbledown', 0, 'mine', 'It fell down once. They liked the look of it.'], '61 Cygni': ['Pennyweight', 0, 'farm', 'Sea farms, measured to the last whelk.'], Procyon: ['Keel Common', 0, 'farm', 'Upturned boats for barns, and sheep that can swim.'], 'Tau Ceti': ['Core and Pip', 2, 'farm', 'The oldest orchard outside Sol. Mind the wasps.'], 'Epsilon Indi': ['Doorstep', 0, 'works', 'The last workshop before the dark. They will check your ship twice.'] };
// Who runs a system. The three powers hold patches of space; nobody holds the far places.
const HOLD = { Sol: 'league', 'Alpha Centauri': 'league', '61 Cygni': 'league', "Barnard's Star": 'free', 'Lalande 21185': 'keepers', Sirius: 'league', 'Epsilon Eridani': 'free', Procyon: 'keepers', 'Tau Ceti': 'orchard', 'Epsilon Indi': 'keepers' };
export function power(id) { const s = system(id); if (HOLD[s.name]) return HOLD[s.name]; if (dist(s, SOL) > 160) return 'free'; const r = rng(hash(Math.floor(s.x / 22), Math.floor(s.y / 22), Math.floor(s.z / 22), 41))(); return rng(hashText(id + 'p'))() < .2 ? 'free' : r < .32 ? 'league' : r < .6 ? 'orchard' : r < .82 ? 'keepers' : 'free'; }
const ORD = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
const details = new Map();
export function detail(id) {
  if (details.has(id)) return details.get(id);
  const s = system(id); if (!s) return null; const w = s.real && (WRITTEN[s.name] || MORE[s.name]), r = rng(hashText(id)); let d;
  if (w) d = { about: w.about, people: w.people, written: true, bodies: w.b.map(([name, type, au, size, extra], i) => ({ name, type, au, size, ring: extra === 'ring', seed: hash(i, hashText(name)) })), stations: w.s.map(([name, body, shape, trade, about]) => ({ name, body, shape, trade, about })) };
  else {
    const warm = Math.sqrt(HEAT[s.cls[0]] ?? 1), n = Math.floor(r() * 7) + (s.cls[0] === 'D' ? 0 : 1), bodies = []; let au = warm * (.25 + r() * .3);
    for (let i = 0; i < n; i++) {
      const t = au / warm, q = r(); // how far out, allowing for how hot the star is
      const type = t < .45 ? (q < .4 ? 'lava' : 'rock') : t < .8 ? (q < .6 ? 'desert' : 'rock') : t < 1.7 ? (q < .3 ? 'garden' : q < .5 ? 'ocean' : q < .8 ? 'desert' : 'rock') : t < 3 ? (q < .5 ? 'rock' : 'ice') : (q < .6 ? 'gas' : 'ice');
      bodies.push({ name: `${s.name} ${ORD[i]}`, type, au: +au.toFixed(2), size: +(type === 'gas' ? 1.9 + r() * 1.2 : .4 + r() * .9).toFixed(2), ring: type === 'gas' && r() < .35, seed: hash(i, hashText(id)) }); au *= 1.5 + r() * .8;
    }
    const far = dist(s, SOL), settled = (s.real ? far < 90 : s.settled) && bodies.length, stations = [];
    if (settled) for (let i = 0, m = far > 160 ? 1 : 1 + Math.floor(r() * 2.4); i < m; i++) {
      const good = bodies.findIndex(b => /garden|ocean/.test(b.type)), body = i === 0 && good >= 0 ? good : Math.floor(r() * bodies.length), t = bodies[body].type;
      const trade = far > 160 ? 'outpost' : /garden|ocean/.test(t) && r() < .6 ? 'farm' : /lava|ice|gas/.test(t) && r() < .6 ? 'mine' : pick(r, TRADES);
      let name; do name = `${pick(r, ST_A)} ${pick(r, ST_B)}`; while (stations.some(x => x.name === name)); stations.push({ name, body, shape: pick(r, SHAPES), trade, about: ABOUT[trade] });
    }
    if (stations.length) { const b = bodies[stations[0].body]; b.name = word(r); }
    d = { about: '', people: stations.length ? Math.round(10 ** ((far > 160 ? 1.5 : 4) + r() * (far > 160 ? 1.5 : 4))) : 0, bodies, stations };
  }
  if (d.stations.length) { // a port on the ground, always last in the list so older saves still point at the right place
    const q = rng(hashText(id + 'ground')), own = PORTS[s.name] || w?.p, body = own ? own[1] : d.bodies.findIndex((b, i) => b.type !== 'gas' && b.type !== 'lava' && d.stations.some(x => x.body === i));
    if (own || (!w && body >= 0 && q() < .75)) d.stations.push({ name: own ? own[0] : `${pick(q, FIELD)} ${pick(q, GROUND)}`, body, shape: 'ground', ground: true, trade: own ? own[2] : pick(q, d.stations[0].trade === 'outpost' ? ['outpost'] : TRADES), about: own?.[3] || 'Boots on real ground, and weather if you are lucky.' }), d.bodies[body].port = true;
  }
  { // some systems have a belt of rocks between two worlds
    const q = rng(hashText(id + 'belt')), n = d.bodies.length; if (s.name === 'Sol') d.belt = { name: 'The Pebble Road', au: 2.7, after: 3 }; else if (n > 1 && q() < .4) { const i = Math.floor(q() * (n - 1)); d.belt = { name: `${s.name} belt`, au: +Math.sqrt(d.bodies[i].au * d.bodies[i + 1].au).toFixed(2), after: i }; }
  }
  if (details.size > 3000) details.clear();
  details.set(id, d); return d;
}
export const settled = s => detail(s.id).stations.length > 0;
// Some invented systems are closed: the power that holds them wants to see a permit.
export const closed = id => { const s = system(id); return !s.real && hashText(id + 'permit') % 8 === 0 && power(id) !== 'free' && settled(s); };

// The fewest jumps, or close to it. Returns the stops after the first, or null.
export function route(fromId, toId, range, limit = 9000, open_ = () => true) {
  const goal = system(toId), start = system(fromId), bold = start && goal && dist(start, goal) > 150 ? 2.2 : 1.35, open = [], best = new Map([[fromId, 0]]), from = new Map(), done = new Set(); if (!goal || !start) return null;
  const push = n => { let i = open.push(n) - 1; while (i) { const p = i - 1 >> 1; if (open[p].f <= open[i].f) break; [open[p], open[i]] = [open[i], open[p]]; i = p; } };
  const pop = () => { const top = open[0], end = open.pop(); if (open.length) { open[0] = end; for (let i = 0; ;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < open.length && open[c].f < open[m].f) m = c; if (m === i) break; [open[m], open[i]] = [open[i], open[m]]; i = m; } } return top; };
  push({ s: start, f: 0 });
  while (open.length && limit-- > 0) {
    const { s } = pop(); if (done.has(s.id)) continue; done.add(s.id);
    if (s.id === toId) { const path = []; for (let at = toId; at !== fromId; at = from.get(at)) path.unshift(at); return path; }
    for (const n of within(s, range)) { if (!open_(n.s.id)) continue; const g = best.get(s.id) + 1; if (g < (best.get(n.s.id) ?? Infinity)) { best.set(n.s.id, g); from.set(n.s.id, s.id); push({ s: n.s, f: g + bold * dist(n.s, goal) / range }); } }
  }
  return null;
}
export const STARWORDS = { B: 'hot blue star', A: 'bright white star', F: 'pale gold star', G: 'yellow star', K: 'orange star', M: 'small red star', D: 'burnt-out white dwarf' };
const GIANTS = /^(Pollux|Arcturus|Capella|Aldebaran|Canopus|Polaris|Betelgeuse|Antares|Rigel|Deneb)$/;
export const starWords = s => GIANTS.test(s.name) ? `giant ${{ B: 'blue', A: 'white', F: 'gold', G: 'yellow', K: 'orange', M: 'red' }[s.cls[0]]} star` : STARWORDS[s.cls[0]];
