// The trading game itself. No screens in here.
import { system, detail, dist, within, hash, hashText, rng, settled, closed } from './galaxy.mjs';
export const GOODS = { ice: ['Water ice', 12], grain: ['Grain', 20], ore: ['Metal ore', 28], cloth: ['Cloth', 45], seedlings: ['Seedlings', 60], glass: ['Lamp glass', 85], parts: ['Machine parts', 110], books: ['Books and music', 140], medicine: ['Medicine', 190], crystal: ['Crystal', 240], minds: ['Thinking engines', 320], spirits: ['Unstamped spirits', 90], dream: ['Dreamglass', 260], arms: ['War stores', 380], strays: ['Runaway minds', 520] };
export const SHADY = ['spirits', 'dream', 'arms', 'strays'];
export const TRADES = {
  farm: { name: 'farm station', makes: ['grain', 'cloth', 'seedlings'], wants: ['glass', 'parts', 'medicine', 'minds'] },
  mine: { name: 'mining station', makes: ['ice', 'ore', 'crystal'], wants: ['grain', 'parts', 'books', 'medicine'] },
  works: { name: 'workshop station', makes: ['cloth', 'glass', 'parts'], wants: ['ice', 'grain', 'ore', 'crystal'] },
  science: { name: 'science station', makes: ['seedlings', 'medicine', 'minds'], wants: ['grain', 'glass', 'books', 'crystal'] },
  port: { name: 'trading port', makes: ['grain', 'books', 'minds'], wants: ['ore', 'cloth', 'seedlings', 'medicine'] },
  outpost: { name: 'lonely outpost', makes: ['ice', 'crystal'], wants: ['grain', 'books', 'parts', 'medicine'] },
};
// range: the longest jump. tank: light years of fuel. hold: tonnes of cargo.
export const SHIPS = {
  // hull: how much harm she can take. turn: how nimble. slots: room for gear.
  wren: { name: 'Wren', price: 3000, hold: 8, range: 9, tank: 27, hull: 50, turn: 3, slots: 5, about: 'Small, round and stubborn. She has never once been late, only slow.' },
  drover: { name: 'Drover', price: 11000, hold: 24, range: 9, tank: 27, hull: 75, turn: 2, slots: 7, about: 'A string of barrels with an engine behind. An honest working boat.' },
  heron: { name: 'Heron', price: 19000, hold: 14, range: 15, tank: 60, hull: 60, turn: 3, slots: 8, about: 'Long, light and far-sighted. Made for seeing what is out there.' },
  ox: { name: 'Lamplit Ox', price: 52000, hold: 64, range: 10, tank: 30, hull: 130, turn: 1, slots: 10, about: 'Two fat hulls and room for a whole market. Turns like a church.' },
  thistle: { name: 'Thistle', price: 24000, hold: 5, range: 9, tank: 27, hull: 85, turn: 5, slots: 7, about: 'All engine and bad temper. Built for people who look for trouble.' },
  magpie: { name: 'Magpie', price: 34000, hold: 20, range: 12, tank: 40, hull: 80, turn: 4, slots: 10, about: 'Quick, quiet, and fond of shiny things. Customs officers know the shape.' },
  bellwether: { name: 'Bellwether', price: 95000, hold: 40, range: 13, tank: 52, hull: 160, turn: 2, slots: 20, about: 'A travelling hotel with a brass band deck. Room for a crowd.' },
  kestrel: { name: 'Kestrel', price: 46000, hold: 8, range: 12, tank: 36, hull: 105, turn: 5, slots: 9, about: 'White, sharp and quick. She turns before you have finished thinking about it.' },
  firetail: { name: 'Firetail', price: 82000, hold: 14, range: 11, tank: 33, hull: 165, turn: 4, slots: 13, about: 'Long red wings and a great deal of engine. Pirates tend to remember other plans.' },
  tortoise: { name: 'Tortoise', price: 64000, hold: 30, range: 10, tank: 30, hull: 210, turn: 2, slots: 12, about: 'Thick plates, small windows, and no opinion about hurrying. Trouble tends to bounce off.' },
  halberd: { name: 'Halberd', price: 260000, hold: 60, range: 13, tank: 52, hull: 340, turn: 3, slots: 24, about: 'A retired warship with a very good kitchen. People are polite to her.' },
  packhorse: { name: 'Packhorse', price: 120000, hold: 105, range: 11, tank: 33, hull: 190, turn: 1, slots: 14, about: 'A plain hull with a rocket on each corner. Give her a load and she will not complain.' },
  cathedral: { name: 'Old Cathedral', price: 190000, hold: 170, range: 11, tank: 44, hull: 260, turn: 1, slots: 18, about: 'The largest thing one person may legally park.' },
};
// slots: room it takes. max: how many will fit. rank: how well one of the powers must know you first.
export const GEAR = {
  lance: { name: 'Lance lamp', kind: 'gun', price: 2400, slots: 1, power: 19, about: 'A narrow hot beam. Good at a distance.' },
  thunder: { name: 'Thunder drum', kind: 'gun', price: 6500, slots: 2, power: 31, about: 'Loud, short and heavy. Best close up.' },
  sunline: { name: 'Sunline', kind: 'gun', price: 17000, slots: 3, power: 42, rank: 3, about: 'A thread of daylight. Sold only to trusted friends.' },
  coat: { name: 'Light coat', kind: 'coat', price: 1800, slots: 1, max: 4, about: 'A shield. Soaks up 14 points of harm, and mends between fights.' },
  plate: { name: 'Hull plates', price: 1300, slots: 1, max: 3, about: 'Adds 20 to your hull.' },
  dart: { name: 'Dart', kind: 'ammo', price: 160, slots: 0, max: 6, about: 'Finds its own way. One use.' },
  tinsel: { name: 'Tinsel thrower', price: 1100, slots: 1, max: 1, about: 'Glittering clutter that spoils an enemy\'s aim.' },
  scope: { name: 'Long scope', price: 900, slots: 1, max: 1, about: 'See trouble early. Fewer ambushes.' },
  scoop: { name: 'Scoop', price: 1200, slots: 1, max: 1, about: 'Picks up salvage after a fight, and gathers fuel ice in 2 days.' },
  cabin: { name: 'Cabin', price: 800, slots: 2, max: 8, about: 'A bunk, a window and a kettle for one passenger.' },
  drill: { name: 'Hand drill', price: 2200, slots: 1, max: 1, about: 'Mine any solid world you land on.' },
  digger: { name: 'Clockwork digger', kind: 'ammo', price: 2800, slots: 0, max: 3, about: 'Leave it on a world. It digs while you are away.' },
  locker: { name: 'False floor', price: 1500, slots: 1, max: 1, about: 'Hides 5 tonnes from most inspections.' },
  wick: { name: 'Long wick', price: 7000, slots: 2, max: 1, about: 'Jumps 3 light years further.' },
  boat: { name: 'Lifeboat', price: 1000, slots: 1, max: 1, about: 'If the worst happens you lose the cargo, but pay nothing for the rescue.' },
};
export const has = (g, k) => g.gear[k] || 0;
export const range = g => SHIPS[g.ship].range + (has(g, 'wick') ? 3 : 0) + (g.crew.navigator ? 1 : 0);
export const maxHull = g => SHIPS[g.ship].hull + 20 * has(g, 'plate');
export const slotsUsed = g => Object.entries(g.gear).reduce((n, [k, c]) => n + GEAR[k].slots * c, 0);
export function upgrade(g) { // older saves gain the newer fields
  if (!g || g.v !== 1) return g; const d = { gear: {}, crew: {}, jobs: [], taken: [], rep: { league: 0, orchard: 0, keepers: 0 }, fines: {}, wins: 0, wear: 0, diggers: [], done: 0, seed: 1 + Math.floor(Math.random() * 1e9), event: null, wage: g.day, landed: false, permits: [], locals: {}, hand: false, rocks: null, story: { step: 0, flags: {}, end: null } };
  for (const k in d) if (g[k] === undefined) g[k] = d[k]; if (g.hull === undefined && SHIPS[g.ship]) g.hull = SHIPS[g.ship].hull;
  // Real stars were given worlds of their own later on, so a world an old save remembers may be gone.
  try { const lost = (sys, at) => /^b\d/.test(at) && !detail(sys).bodies[+at.slice(1)], ground = sys => Math.max(0, detail(sys).bodies.findIndex(b => b.type !== 'gas')); if (lost(g.sys, g.at) || (g.at === 'belt' && !detail(g.sys).belt)) { g.at = 'edge'; g.landed = false; } if (g.landed && bodyAt(g)?.type === 'gas') g.landed = false; for (const x of g.diggers) if (lost(x.sys, x.at) || detail(x.sys).bodies[+x.at.slice(1)]?.type === 'gas') x.at = 'b' + ground(x.sys); for (const j of g.jobs) if (j.kind === 'survey' && detail(j.sys).bodies[j.body]?.type !== undefined ? detail(j.sys).bodies[j.body].type === 'gas' : j.kind === 'survey') j.body = ground(j.sys); } catch { /* a broken save is turned away by valid() */ }
  return g;
}
export const FUEL = 6;
export function newGame() { return upgrade({ v: 1, sys: 'r:sol', at: 0, day: 0, money: 700, ship: 'wren', fuel: 27, hold: {}, course: [], saved: [], seen: ['r:sol'], seenCount: 1, used: {}, best: 700, trips: 0 }); }
// at: a station's number, 'b' and a body's number, or 'edge' where ships come out of a jump
export const docked = g => typeof g.at === 'number';
export const here = g => system(g.sys), station = g => docked(g) ? detail(g.sys).stations[g.at] : null, ship = g => SHIPS[g.ship];
export const bodyAt = g => docked(g) ? detail(g.sys).bodies[station(g).body] : g.at === 'edge' ? null : detail(g.sys).bodies[+g.at.slice(1)];
export const load = g => Object.values(g.hold).reduce((n, h) => n + h.n, 0) + g.jobs.reduce((n, j) => n + (j.tonnes && j.kind !== 'wanted' ? j.tonnes : 0), 0), space = g => ship(g).hold - load(g);
export function valid(g) { try { return g && g.v === 1 && !!SHIPS[g.ship] && !!system(g.sys) && (g.at === 'edge' || (g.at === 'belt' && !!detail(g.sys).belt) || !!(docked(g) ? station(g) : bodyAt(g))) && [g.money, g.fuel, g.day].every(Number.isFinite) && Array.isArray(g.course) && Array.isArray(g.saved) && Object.keys(g.hold).every(k => GOODS[k]); } catch { return false; } }

function base(sysId, n, good, day) {
  const t = TRADES[detail(sysId).stations[n].trade], h = hashText(`${sysId}/${n}/${good}`), week = Math.floor(day / 7), local = rng(h)(), now = rng(hash(h, week))();
  return GOODS[good][1] * (t.makes.includes(good) ? .7 : t.wants.includes(good) ? (closed(sysId) ? 1.6 : 1.35) : 1) * (.92 + local * .16) * (.94 + now * .12);
}
// Buying a lot makes it dearer and selling a lot makes it cheaper; both wear off by half every two weeks.
const wear = (g, side, sysId, n, good) => { const u = g.used[`${side}/${sysId}/${n}/${good}`]; return u ? u[0] * .5 ** ((g.day - u[1]) / 14) : 0; };
function wearMore(g, side, n, good, count) { const k = `${side}/${g.sys}/${n}/${good}`; g.used[k] = [wear(g, side, g.sys, n, good) + count, g.day]; for (const [q, [c, d]] of Object.entries(g.used)) if (c * .5 ** ((g.day - d) / 14) < .5) delete g.used[q]; }
export const buyPrice = (g, good, sysId = g.sys, n = g.at) => Math.ceil(base(sysId, n, good, g.day) * 1.03 * (1 + .005 * Math.min(120, wear(g, 'b', sysId, n, good))));
export const sellPrice = (g, good, sysId = g.sys, n = g.at) => Math.max(1, Math.floor(base(sysId, n, good, g.day) * .97 * (1 - .005 * Math.min(120, wear(g, 's', sysId, n, good)))));
export const canBuy = (g, good) => Math.max(0, Math.min(space(g), Math.floor(g.money / buyPrice(g, good))));
export function buy(g, good, n) { n = Math.min(n, canBuy(g, good)); if (n < 1) return 0; const cost = n * buyPrice(g, good), h = g.hold[good] || (g.hold[good] = { n: 0, paid: 0 }); g.money -= cost; h.n += n; h.paid += cost; wearMore(g, 'b', g.at, good, n); return cost; }
export function sell(g, good, n) { const h = g.hold[good]; if (!h) return null; n = Math.min(n, h.n); const got = n * sellPrice(g, good), paid = Math.round(h.paid * n / h.n); h.n -= n; h.paid -= paid; if (!h.n) delete g.hold[good]; g.money += got; g.best = Math.max(g.best, g.money); wearMore(g, 's', g.at, good, n); return { got, profit: got - paid, n }; }

// What to carry from here, and to where: other stations in this system and any one jump away.
export function tradeCandidates(g) {
  if (!docked(g)) return []; const out = [], places = [{ s: here(g), d: 0 }, ...within(here(g), range(g)).filter(o => allowed(g, o.s.id))];
  for (const { s, d } of places) detail(s.id).stations.forEach((st, n) => { if (!d && n === g.at) return; for (const good of TRADES[station(g).trade].makes) { const each = sellPrice(g, good, s.id, n) - buyPrice(g, good); if (each > 0) out.push({ good, sys: s.id, n, each, d, total: each * Math.max(1, canBuy(g, good)) }); } });
  return out;
}
export function bestTrades(g, count = 5) {
  const out = tradeCandidates(g);
  out.sort((a, b) => b.total - a.total); const used = new Set(); return out.filter(o => { const k = o.sys + o.n; return !used.has(k) && used.add(k); }).slice(0, count);
}
export const fuelNeed = g => Math.ceil(ship(g).tank - g.fuel - 1e-6), fuelCost = g => fuelNeed(g) * FUEL;
export function refuel(g) { const n = Math.min(fuelNeed(g), Math.floor(g.money / FUEL)); g.money -= n * FUEL; g.fuel = Math.min(ship(g).tank, g.fuel + n); return n; }
const where = (g, at) => { const d = detail(g.sys); return at === 'belt' ? d.belt.au : at === 'edge' ? (d.bodies.at(-1)?.au || 1) + 4 : d.bodies[typeof at === 'number' ? d.stations[at].body : +at.slice(1)].au; };
export const days = (g, to) => 1 + Math.round(1.6 * Math.sqrt(Math.abs(where(g, g.at) - where(g, to))));
export function fly(g, to) { const n = days(g, to); g.day += n; g.at = to; g.landed = false; return n; }
export const iceHere = g => detail(g.sys).bodies.findIndex(b => b.type === 'ice' || b.type === 'gas');
export function gather(g) { const b = iceHere(g); if (b < 0) return null; const to = 'b' + b, n = (g.at === to ? 0 : days(g, to)) + (has(g, 'scoop') ? 2 : 6); g.day += n; g.at = to; g.landed = false; g.fuel = ship(g).tank; return n; }
// Help always comes, whatever is in your pocket, so nobody can be stranded.
export const boatCost = g => Math.min(g.money, 200 + fuelCost(g) * 2);
export function fuelBoat(g) { const c = boatCost(g); g.money -= c; g.day += 10; g.fuel = ship(g).tank; return c; }

export const allowed = (g, id) => id === g.sys || g.permits.includes(id) || !closed(id);
export function jumpCheck(g, id) { const d = dist(here(g), system(id)); return { d, shut: !allowed(g, id), far: d > range(g), dry: d > g.fuel + 1e-6, days: 2 + Math.ceil(d / 2) }; }
export function jump(g, id) {
  const c = jumpCheck(g, id); if (c.far || c.dry || c.shut || id === g.sys) return null;
  if (g.wear > 25 && rng(hash(g.seed, g.trips, 13))() < Math.min(.3, (g.wear - 25) * .02)) { const near = within(here(g), c.d).filter(o => o.s.id !== id && allowed(g, o.s.id)); if (near.length) { c.astray = true; id = near[Math.floor(rng(hash(g.seed, g.trips))() * near.length)].s.id; } }
  g.fuel = Math.max(0, g.fuel - c.d); g.day += c.days; g.sys = id; g.at = 'edge'; g.landed = false; g.trips++; g.wear++;
  const i = g.course.indexOf(id); g.course = i >= 0 ? g.course.slice(i + 1) : [];
  const fresh = !g.seen.includes(id); if (fresh) { g.seen.push(id); g.seenCount++; if (g.seen.length > 3000) g.seen.shift(); } return { ...c, fresh };
}
export const tradeIn = g => Math.round(ship(g).price * .7 * (.6 + .4 * g.hull / maxHull(g)));
// A read-only quote uses the same cargo, gear and cash requirements as a swap.
export function shipQuote(g, id) {
  const candidate = SHIPS[id]; if (!candidate) return null;
  const partExchange = tradeIn(g), cost = candidate.price - partExchange, cargoUsed = load(g), gearUsed = slotsUsed(g);
  const stats = state => ({ hold: ship(state).hold, range: range(state), tank: ship(state).tank, hull: maxHull(state), turn: ship(state).turn, slots: ship(state).slots });
  const reason = id === g.ship ? 'same' : cost > g.money ? 'cash' : cargoUsed > candidate.hold ? 'cargo' : gearUsed > candidate.slots ? 'gear' : null;
  return { before: stats(g), after: stats({ ...g, ship: id }), partExchange, cost, price: candidate.price, cashAfter: g.money - cost, cargoUsed, gearUsed, reason };
}
export function swapShip(g, id) { const q = shipQuote(g, id); if (!q || q.reason) return false; g.money -= q.cost; g.ship = id; g.hull = maxHull(g); g.wear = 0; g.fuel = SHIPS[id].tank; g.course = []; return true; }
export function toggleSaved(g, id) { const i = g.saved.indexOf(id); if (i >= 0) g.saved.splice(i, 1); else g.saved.push(id); return i < 0; }
export { settled, closed };
