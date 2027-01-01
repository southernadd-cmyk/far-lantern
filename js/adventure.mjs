// Jobs, the three powers, the law, smuggling, trouble and fighting. No screens in here.
// Nothing here depends on how fast anyone presses. Every order can say how likely it is before it is given.
import { FROGS, TELLIES, FAR } from './folk.mjs';
import { system, detail, dist, nearest, hash, hashText, rng, settled, power } from './galaxy.mjs';
import * as R from './rules.mjs';
export const POWERS = {
  league: { name: 'Mooring League', about: 'Merchants, harbour masters and people who love a stamped form.', bans: ['spirits', 'strays'] },
  orchard: { name: 'Orchard Compact', about: 'Growers who share everything, including their opinions.', bans: ['arms', 'dream'] },
  keepers: { name: 'Lamp Keepers', about: 'An order of scholars who swore never to let a light go out.', bans: ['arms', 'spirits', 'dream'] },
  free: { name: 'Free Harbours', about: 'Nobody in charge, and everybody in charge of saying so.', bans: [] },
};
export const RANKS = [[0, 'Stranger'], [4, 'Guest'], [12, 'Friend'], [28, 'Trusted friend'], [55, 'Honoured'], [100, 'Light of the house']], NAMES = [[0, 'Untried'], [2, 'Steady'], [6, 'Sharp'], [14, 'Feared'], [30, 'Storied'], [60, 'A legend of the dark']];
const step = (t, n) => t.reduce((a, [v], i) => n >= v ? i : a, 0);
export const rank = (g, p) => p === 'free' ? 0 : step(RANKS, g.rep[p]), rankName = (g, p) => RANKS[rank(g, p)][1], pilotName = g => NAMES[step(NAMES, g.wins)][1], topRank = g => Math.max(...Object.keys(g.rep).map(p => rank(g, p)));
export const roll = g => { g.seed = hash(g.seed, 7919); return g.seed / 4294967296; };
export const like = (g, p, n) => { if (p !== 'free') g.rep[p] = Math.max(-20, Math.min(150, g.rep[p] + n)); }, clamp = (a, lo = .05, hi = .95) => Math.max(lo, Math.min(hi, a)), pickOf = (r, l) => l[Math.floor(r * l.length)];

// ---- The back door: goods a power has banned ----
export const banned = (g, id = g.sys) => POWERS[power(id)].bans;
const shadyPrice = (g, k, id = g.sys) => { const h = rng(hash(hashText(id + k), Math.floor(g.day / 7)))(); return Math.round(R.GOODS[k][1] * (banned(g, id).includes(k) ? 1.75 : .75) * (.9 + h * .2)); };
export const backDoor = g => R.docked(g) && rng(hash(hashText(`${g.sys}/${g.at}/door`), Math.floor(g.day / 14)))() < .6;
export const offersShady = g => R.SHADY.map(k => ({ k, price: shadyPrice(g, k), sells: !banned(g).includes(k), held: g.hold[k]?.n || 0 }));
export const TRAP = .08;
export function shady(g, k, n, sell) { // dealing with someone you do not know
  if (banned(g).length && roll(g) < TRAP) { const fine = 250 + 20 * n; g.fines[power(g.sys)] = (g.fines[power(g.sys)] || 0) + fine; like(g, power(g.sys), -2); if (sell && g.hold[k]) delete g.hold[k]; return { trap: true, fine }; }
  const price = shadyPrice(g, k); if (sell) { const h = g.hold[k]; if (!h) return null; const got = h.n * price, profit = got - h.paid; delete g.hold[k]; g.money += got; g.best = Math.max(g.best, g.money); return { got, profit }; }
  n = Math.min(n, R.space(g), Math.floor(g.money / price)); if (n < 1) return null; const h = g.hold[k] || (g.hold[k] = { n: 0, paid: 0 }); g.money -= n * price; h.n += n; h.paid += n * price; return { cost: n * price, n };
}
const carried = g => { const out = []; for (const k of banned(g)) if (g.hold[k]) out.push({ k, n: g.hold[k].n }); for (const j of g.jobs) if (j.kind === 'quiet' && banned(g).includes(j.good)) out.push({ k: j.good, n: j.tonnes, job: j }); return out; };

// ---- Jobs ----
const WHO = ['Ottavia Brill', 'Teodor Marsh', 'Nan Whitlow', 'Ishaan Pell', 'Bettina Crane', 'Old Marrow', 'Femi Larkspur', 'Dov Tansy', 'The Widow Pike', 'Yusra Holm', 'Cosmo Tarn', 'Greta Fallow', 'Milo Quist', 'Ama Penhallow', ...FROGS, ...TELLIES, ...Object.keys(FAR)], THINGS = ['a box that ticks', 'a wedding cake', 'forty years of letters', 'a sleeping tortoise', 'a spare key', 'a signed confession', 'a jar of real sand', 'the only copy of a song'], ROGUES = ['Grinning Jane', 'Soot Barrow', 'The Tall Apology', 'Mister Pepper', 'Hob Nettle', 'Cold Agnes', 'Captain Trifle', 'The Magnate of Nowhere', 'Sweet Horrid', 'Lantern Jack Moll'];
export const cabins = g => R.has(g, 'cabin') - g.jobs.reduce((n, j) => n + (j.people || 0), 0);
export function offers(g) {
  if (!R.docked(g)) return []; const here = R.here(g), week = Math.floor(g.day / 7), key = hashText(`${g.sys}/${g.at}`), mine = power(g.sys), out = [], towns = nearest(here, 14, s => settled(s) && R.allowed(g, s.id)), wild = nearest(here, 8, s => !settled(s) && detail(s.id).bodies.some(b => b.type !== 'gas'));
  for (let i = 0; i < 8; i++) {
    const id = `${g.sys}/${g.at}/${week}/${i}`; if (g.taken.includes(id)) continue; const r = rng(hash(key, week, i, 5)), q = r(), who = pickOf(r(), WHO), to = towns.length ? pickOf(r(), towns) : null, spot = to && detail(to.s.id).stations.length, base = { id, who, from: mine, day: g.day };
    const place = to && { sys: to.s.id, at: Math.floor(r() * spot) }, due = d => g.day + 25 + Math.round(d * 3);
    if (q < .26 && to) out.push({ ...base, kind: 'parcel', ...place, thing: pickOf(r(), THINGS), pay: Math.round(90 + to.d * 22 + r() * 80), due: due(to.d) });
    else if (q < .44 && to) { const people = 1 + Math.floor(r() * 3), hot = r() < .25; out.push({ ...base, kind: 'people', ...place, people, hot, pay: Math.round((170 + to.d * 38) * people * (hot ? 1.9 : 1)), due: due(to.d) }); }
    else if (q < .58) { const t = R.TRADES[R.station(g).trade], good = pickOf(r(), t.wants), tonnes = 2 + Math.floor(r() * 5); out.push({ ...base, kind: 'wanted', sys: g.sys, at: g.at, good, tonnes, pay: Math.round(R.GOODS[good][1] * tonnes * 1.75 + 60), due: g.day + 70 }); }
    else if (q < .75) { const t = towns.concat(wild), x = t.length && pickOf(r(), t), hard = Math.min(5, Math.floor(r() * 2 + rank(g, mine) * .8 + g.wins / 10)); if (x) out.push({ ...base, kind: 'hunt', sys: x.s.id, name: pickOf(r(), ROGUES), hard, pay: Math.round(550 + hard * 650 + r() * 200), due: g.day + 80 }); }
    else if (q < .88 && wild.length) { const x = pickOf(r(), wild), b = detail(x.s.id).bodies.map((b, n) => ({ b, n })).filter(o => o.b.type !== 'gas'); out.push({ ...base, kind: 'survey', sys: x.s.id, body: pickOf(r(), b).n, pay: Math.round(320 + x.d * 40), due: g.day + 90 }); }
    else if (to) { const bans = POWERS[power(to.s.id)].bans; if (bans.length) { const tonnes = 1 + Math.floor(r() * 4), good = pickOf(r(), bans); out.push({ ...base, kind: 'quiet', from: 'free', ...place, good, tonnes, pay: Math.round(R.GOODS[good][1] * tonnes * .9 + 300 + to.d * 25), due: due(to.d) }); } }
  }
  return out.slice(0, 6);
}
// The day in a save is zero-based; the captain's displayed calendar is one-based.
export function deadlineNote(g, j) {
  if (j.kind === 'local') return 'No deadline';
  if (!Number.isFinite(j.due)) return 'Deadline unknown';
  const day = (j.due + 1).toLocaleString('en-GB'), left = j.due - g.day;
  if (left < 0) return `Past due day ${day}${['parcel', 'people', 'quiet'].includes(j.kind) ? ', half pay' : ''}`;
  if (left === 0) return `Due today, day ${day}`;
  return `Due day ${day}, ${left.toLocaleString('en-GB')} ${left === 1 ? 'day' : 'days'} left`;
}
export const cannot = (g, j) => j.kind !== 'local' && g.jobs.filter(x => x.kind !== 'local').length >= 6 ? 'You already have six jobs.' : j.kind === 'people' && cabins(g) < j.people ? `You need ${j.people} free cabin${j.people > 1 ? 's' : ''}. The shipyard fits them.` : j.kind === 'quiet' && R.space(g) < j.tonnes ? `You need room for ${j.tonnes} tonnes.` : '';
export function take(g, j) { if (cannot(g, j)) return false; g.jobs.push(j); if (j.kind !== 'local') g.taken.push(j.id); if (g.taken.length > 60) g.taken.shift(); return true; }
function pay(g, j, news) { const late = g.day > j.due, p = late ? Math.round(j.pay / 2) : j.pay; g.money += p; g.best = Math.max(g.best, g.money); g.done++; like(g, j.from, late ? 1 : j.kind === 'hunt' ? 4 : 2); g.jobs.splice(g.jobs.indexOf(j), 1); news.push(`${j.who} paid you ${p.toLocaleString('en-GB')} marks${late ? ', half because it was late' : ''}.`); }
// Called wherever you stop. Returns what happened, in plain sentences.
export function arrive(g) {
  const news = []; for (const j of [...g.jobs]) {
    if (['hunt', 'wanted', 'survey'].includes(j.kind) && g.day > j.due) { g.jobs.splice(g.jobs.indexOf(j), 1); news.push(`${j.who} stopped waiting, and gave the job to someone else.`); continue; }
    if (j.sys !== g.sys) continue; if (['parcel', 'people', 'quiet'].includes(j.kind) && g.at === j.at) pay(g, j, news); else if (j.kind === 'survey' && g.landed && g.at === 'b' + j.body) pay(g, j, news);
    else if (j.kind === 'wanted' && g.at === j.at && (g.hold[j.good]?.n || 0) >= j.tonnes) { const h = g.hold[j.good]; h.paid = Math.round(h.paid * (h.n - j.tonnes) / h.n); h.n -= j.tonnes; if (!h.n) delete g.hold[j.good]; pay(g, j, news); }
  }
  const weeks = Math.floor((g.day - g.wage) / 7); if (weeks > 0) { g.wage += weeks * 7; const bill = weeks * Object.values(g.crew).reduce((n, c) => n + c.wage, 0); if (bill) { if (bill <= g.money) g.money -= bill; else { g.crew = {}; news.push('You could not pay your crew, so they left, quite politely.'); } } }
  if (g.crew.engineer) { g.hull = Math.min(R.maxHull(g), g.hull + 12); g.wear = Math.min(g.wear, 10); } return news;
}
export const CREW = { gunner: { wage: 60, about: 'Shoots straighter than you do.' }, engineer: { wage: 70, about: 'Mends the hull as you travel, and keeps the engine sweet.' }, navigator: { wage: 50, about: 'Finds one more light year in every jump.' } };
export const hiring = g => { const r = rng(hash(hashText(`${g.sys}/${g.at}/crew`), Math.floor(g.day / 7))); const used = Object.values(g.crew).map(c => c.who); return Object.keys(CREW).map(k => { let i = Math.floor(r() * WHO.length); while (used.includes(WHO[i])) i = (i + 1) % WHO.length; used.push(WHO[i]); return { k, who: WHO[i], here: r() < .6 }; }).filter(c => c.here && !g.crew[c.k]); };
export const hire = (g, c) => { g.crew[c.k] = { who: c.who, wage: CREW[c.k].wage }; if (Object.keys(g.crew).length === 1) g.wage = g.day; };

// ---- Shipyard ----
export const repairCost = g => Math.ceil((R.maxHull(g) - g.hull) * 9) + g.wear * 12;
export function repair(g) { const c = repairCost(g); if (c > g.money) return false; g.money -= c; g.hull = R.maxHull(g); g.wear = 0; return true; }
export function fitWhy(g, k) { const x = R.GEAR[k]; return R.has(g, k) >= (x.max || 1) ? 'You have all that will fit.' : x.rank && topRank(g) < x.rank ? 'One of the powers must call you a trusted friend first.' : g.money < x.price ? `You need ${(x.price - g.money).toLocaleString('en-GB')} more marks.` : R.slotsUsed(g) + x.slots - (x.kind === 'gun' ? R.slotsUsed({ gear: gunOf(g) ? { [gunOf(g)]: 1 } : {} }) : 0) > R.SHIPS[g.ship].slots ? 'There is no room left for it. Remove something first.' : ''; }
export const gunOf = g => Object.keys(g.gear).find(k => R.GEAR[k].kind === 'gun');
export function fit(g, k) { if (fitWhy(g, k)) return false; if (R.GEAR[k].kind === 'gun' && gunOf(g)) unfit(g, gunOf(g)); g.money -= R.GEAR[k].price; g.gear[k] = R.has(g, k) + 1; if (k === 'plate') g.hull += 20; return true; }
export function unfit(g, k) { if (!R.has(g, k) || (k === 'cabin' && cabins(g) < 1)) return 0; const back = Math.round(R.GEAR[k].price * .6); g.gear[k]--; if (!g.gear[k]) delete g.gear[k]; g.hull = Math.min(g.hull, R.maxHull(g)); g.money += back; return back; }

// ---- Permits. Sold at any station of the power that holds the closed system; its trusted friends pay nothing. ----
export const permitCost = (g, id) => { const p = power(id), n = rank(g, p); return n >= 3 ? 0 : Math.round((600 + hashText(id) % 1400) * (n === 2 ? .5 : 1)); };
export const canAsk = (g, id) => R.docked(g) && power(g.sys) === power(id);
export function permit(g, id) { const c = permitCost(g, id); if (!canAsk(g, id) || c > g.money || g.permits.includes(id)) return false; g.money -= c; g.permits.push(id); return true; }

// ---- Asteroid belts. New rocks drift in every week. ----
export function rocks(g) {
  const week = Math.floor(g.day / 7), key = `${g.sys}/${week}`; if (g.rocks?.key !== key) { const r = rng(hash(hashText(g.sys + 'rocks'), week)); g.rocks = { key, list: Array.from({ length: 5 }, (_, i) => { const q = r(), k = q < .5 ? 'ore' : q < .72 ? 'ice' : q < .9 ? 'crystal' : 'parts', hard = Math.floor(r() * 3); return { i, k, hard, n: k === 'crystal' ? 1 + Math.floor(r() * 4) : k === 'parts' ? 2 + Math.floor(r() * 3) : 4 + Math.floor(r() * 7) }; }) }; } return g.rocks.list.filter(x => x.n > 0);
}
const stow = (g, k, n) => { const h = g.hold[k] || (g.hold[k] = { n: 0, paid: 0 }); h.n += n; };
export const splitOdds = (g, x) => clamp(.75 - x.hard * .2 + (R.has(g, 'drill') ? .15 : 0));
export function chip(g, i) { const x = rocks(g).find(o => o.i === i), n = x ? Math.min(x.n, R.space(g), R.has(g, 'drill') ? 2 : 1) : 0; if (n < 1) return null; x.n -= n; stow(g, x.k, n); g.day += 1; return { k: x.k, n }; }
export function split(g, i) { const x = rocks(g).find(o => o.i === i), room = R.space(g); if (!x || room < 1) return null; const good = roll(g) < splitOdds(g, x); g.day += 2; if (good) { const n = Math.min(x.n, room); x.n = 0; stow(g, x.k, n); return { k: x.k, n }; } x.n = 0; const hurt = Math.min(4 + x.hard * 3, g.hull - 1); g.hull -= hurt; return { k: x.k, n: 0, hurt }; }

// ---- Mining ----
const solid = b => b && b.type !== 'gas';
export const canLand = g => !R.docked(g) && g.at !== 'edge' && solid(R.bodyAt(g)) && !g.landed;
export function mine(g) { const room = R.space(g); if (!g.landed || !R.has(g, 'drill') || room < 1) return null; const b = R.bodyAt(g), rich = rng(hash(b.seed, 3))(), k = roll(g) < .1 + rich * .35 ? 'crystal' : b.type === 'ice' ? 'ice' : 'ore', n = Math.min(room, k === 'crystal' ? 1 + Math.floor(roll(g) * 2) : 3 + Math.floor(roll(g) * 5)); g.day += 4; const h = g.hold[k] || (g.hold[k] = { n: 0, paid: 0 }); h.n += n; return { k, n }; }
export const diggerHere = g => g.landed ? g.diggers.find(d => d.sys === g.sys && d.at === g.at) : null;
export const dug = (g, d) => Math.min(24, Math.floor((g.day - d.day) / 3));
export function plant(g) { if (!g.landed || !R.has(g, 'digger') || diggerHere(g)) return false; g.gear.digger--; if (!g.gear.digger) delete g.gear.digger; g.diggers.push({ sys: g.sys, at: g.at, day: g.day }); return true; }
export function collect(g) { const d = diggerHere(g), n = d ? Math.min(dug(g, d), R.space(g)) : 0; if (n < 1) return 0; d.day += n * 3; if (dug(g, d) >= 24) d.day = g.day; const gem = Math.floor(n / 6); for (const [k, c] of [['ore', n - gem], ['crystal', gem]]) if (c) { const h = g.hold[k] || (g.hold[k] = { n: 0, paid: 0 }); h.n += c; } return n; }

// ---- Trouble on the way ----
export const danger = id => { const s = system(id), p = power(id), far = dist(s, { x: 0, y: 0, z: 0 }); return s.name === 'Sol' ? .03 : !settled(s) ? .1 : p === 'free' ? .26 : far < 13 ? .1 : .15; };
const SHIPNAMES = ['Rusty Kiss', 'Second Helping', 'Bad Penny', 'Long Spoon', 'No Refunds', 'Uninvited', 'Crooked Halo', 'Tin Prayer', 'Wet Match', 'Quiet Word'];
const makeFoe = (g, hard, name, model = hard >= 4 ? 'spear' : hard === 3 ? 'brute' : ['hook', 'jackal', 'raider'][name.length % 3]) => ({ name, model, max: 26 + hard * 17, hull: 26 + hard * 17, coat: hard * 5, power: 9 + hard * 3.6, turn: Math.min(5, 2 + Math.round(hard * .6)), lame: false, worth: 130 + hard * 190 });
export function meet(g, how) {
  if (g.event) return g.event; const p = power(g.sys), hunt = how === 'jump' && g.jobs.find(j => j.kind === 'hunt' && j.sys === g.sys);
  if (hunt) return g.event = { type: 'hunt', job: hunt.id, foes: [makeFoe(g, hunt.hard, hunt.name)] };
  if (g.trips < 2) return null; const soft = how === 'jump' ? 1 : .45, hot = g.jobs.some(j => j.hot), r = roll(g), hard = Math.min(5, Math.floor(g.wins / 6 + roll(g) * 1.6)), pirates = danger(g.sys) * soft * (R.has(g, 'scope') ? .65 : 1) * (R.load(g) > 10 ? 1.25 : 1), law = p === 'free' ? 0 : (.08 + (carried(g).length ? .1 : 0) + (hot ? .15 : 0) + ((g.fines[p] || 0) > 500 ? .25 : 0)) * soft * (rank(g, p) >= 2 ? .6 : 1);
  if (r < pirates) { const foes = [makeFoe(g, hard, pickOf(roll(g), SHIPNAMES))]; if (g.wins > 8 && roll(g) < .35) foes.push(makeFoe(g, Math.max(0, hard - 1), 'Little Friend')); const worth = Object.values(g.hold).reduce((n, h) => n + h.paid, 0); return g.event = { type: 'pirate', foes, toll: Math.round(80 + Math.min(.15 * (g.money + worth), 6000)) }; }
  if (r < pirates + law) return g.event = { type: 'patrol', by: p, foes: [makeFoe(g, 2 + Math.floor(hard / 2), `${POWERS[p].name} cutter`, { league: 'kestrel', orchard: 'firetail' }[p] || 'patrol')] };
  if (r < pirates + law + .05 * soft) return g.event = { type: 'help', trap: roll(g) < .25, foes: [makeFoe(g, hard, pickOf(roll(g), SHIPNAMES))] };
  if (r < pirates + law + .11 * soft && settled(system(g.sys))) return g.event = { type: 'trader', foes: [{ ...makeFoe(g, 1, `The ${pickOf(roll(g), ['Patient', 'Dusty', 'Merry', 'Overdue'])} ${pickOf(roll(g), ['Parcel', 'Barrow', 'Ledger', 'Teapot'])}`, pickOf(roll(g), ['trader1', 'trader2', 'trader3', 'packhorse'])), power: 4 }] };
  return null;
}
// Patrols. How likely they are to miss something is always shown.
export const missChance = g => { const n = carried(g).reduce((a, c) => a + c.n, 0); return !n ? 1 : R.has(g, 'locker') && n <= 5 ? .8 : .15; };
export const suspicious = g => carried(g).length > 0 || g.jobs.some(j => j.hot) || (g.fines[power(g.sys)] || 0) > 0;
export function inspect(g) {
  const p = power(g.sys), c = carried(g), news = []; g.event = null; if (c.length) { if (roll(g) < missChance(g)) news.push('They looked everywhere except the right place, and wished you a good day.'); else { let fine = 0; for (const x of c) { fine += Math.round(R.GOODS[x.k][1] * x.n * 1.2) + 60; if (x.job) g.jobs.splice(g.jobs.indexOf(x.job), 1); else delete g.hold[x.k]; } g.fines[p] = (g.fines[p] || 0) + fine; like(g, p, -3); news.push(`They found it all, took it, and fined you ${fine.toLocaleString('en-GB')} marks.`); } }
  const hot = g.jobs.find(j => j.hot); if (hot) { if (roll(g) < .5) news.push('They did not recognise your passenger.'); else { g.jobs.splice(g.jobs.indexOf(hot), 1); like(g, p, -1); news.push('They recognised your passenger, who went with them quietly.'); } }
  if (!news.length) news.push('Everything was in order. They thanked you for your patience.'); if (g.fines[p]) { const n = Math.min(g.money, g.fines[p]); g.money -= n; g.fines[p] -= n; if (n) news.push(`You paid ${n.toLocaleString('en-GB')} marks in fines.`); } return news.join(' ');
}
export const bribeCost = g => 120 + carried(g).reduce((n, c) => n + Math.round(R.GOODS[c.k][1] * c.n * .35), 0) + (g.jobs.some(j => j.hot) ? 200 : 0), BRIBE = .75;
export function bribe(g) { g.money -= bribeCost(g); if (roll(g) < BRIBE) { g.event = null; return 'The officer found the money very interesting, and your ship not at all.'; } like(g, power(g.sys), -2); return 'The officer was insulted, kept the money, and searched the ship. ' + inspect(g); }
export function dump(g, all) { const c = carried(g); if (all) g.hold = {}; else for (const x of c) if (x.job) g.jobs.splice(g.jobs.indexOf(x.job), 1); else delete g.hold[x.k]; }
export function payFine(g) { const p = power(g.sys), n = Math.min(g.money, g.fines[p] || 0); g.money -= n; g.fines[p] -= n; if (!g.fines[p]) delete g.fines[p]; return n; }
export const fineHere = g => g.fines[power(g.sys)] || 0;
export function help(g) { const e = g.event; if (e.trap) { e.type = 'pirate'; e.toll = Math.round(80 + g.money * .1); return null; } g.event = null; g.fuel = Math.max(0, g.fuel - 3); g.day += 1; like(g, power(g.sys), 3); const n = 60 + Math.floor(roll(g) * 200); g.money += n; return `You towed them clear. They gave you ${n} marks, a hug and half a cheese.`; }

// ---- Fighting, one order at a time ----
const mates = g => g.crew.gunner ? .09 : 0, gun = g => { const k = gunOf(g); return k ? { k, ...R.GEAR[k] } : { k: 'spark', name: 'Spark lamp', power: 12 }; };
export const coatMax = g => 14 * R.has(g, 'coat');
export function begin(g) { const e = g.event; if (!e.fight) { e.fight = { range: 1, edge: 0, heat: 0, coat: coatMax(g), round: 0 }; if (e.type === 'patrol' || e.type === 'trader') { const p = power(g.sys); like(g, p, e.type === 'patrol' ? -8 : -6); if (p !== 'free') g.fines[p] = (g.fines[p] || 0) + (e.type === 'patrol' ? 900 : 600); } } return e.fight; }
export const target = g => g.event.foes.find(f => f.hull > 0 && !f.gone);
const aim = g => { const F = g.event.fight, f = target(g), k = gun(g).k; return .56 + .06 * (R.SHIPS[g.ship].turn - f.turn) + .13 * F.edge + mates(g) + (f.lame ? .15 : 0) + (k === 'thunder' ? (F.range ? -.15 : .15) : k === 'lance' ? (F.range ? .06 : -.02) : F.range ? 0 : .06); };
const theirs = (g, f, dodge = 0) => { const F = g.event.fight; return clamp(.52 + .06 * (f.turn - R.SHIPS[g.ship].turn) - .11 * F.edge - dodge - (R.has(g, 'tinsel') ? .1 : 0) - (f.lame ? .15 : 0) + (F.range ? -.04 : .06)); };
export const HOT = 4;
export function odds(g) {
  const F = g.event.fight, f = target(g), t = R.SHIPS[g.ship].turn, hot = F.heat >= HOT;
  return { fire: hot ? 0 : clamp(aim(g)), engines: hot ? 0 : clamp(aim(g) - .15), dart: R.has(g, 'dart') ? .8 : 0, behind: clamp(.55 + .1 * (t - f.turn) + (f.lame ? .3 : 0)), run: clamp(.3 + .09 * (t - f.turn) + (F.range ? .15 : 0) + (f.lame ? .4 : 0)), yield: clamp(.05 + .95 * (1 - f.hull / f.max) - .1 + (f.lame ? .15 : 0)), theirs: theirs(g, f), dodge: theirs(g, f, .3), damage: gun(g).power, gun: gun(g).name };
}
function hurt(f, n) { const soak = Math.min(f.coat, n); f.coat -= soak; f.hull = Math.max(0, f.hull - (n - soak)); }
export function order(g, what) {
  const e = g.event, F = begin(g), o = odds(g), f = target(g), log = [], say = []; F.round++; let dodge = 0; const luck = roll(g), vary = .8 + roll(g) * .4;
  if (what === 'fire' || what === 'engines') { if (!o[what]) return null; F.heat += 1; const hit = luck < o[what], n = Math.round(o.damage * vary * (what === 'engines' ? .5 : 1)); log.push({ by: 'me', kind: 'gun', hit }); if (hit) { hurt(f, n); if (what === 'engines' && f.hull) f.lame = true; say.push(what === 'engines' && f.hull ? `You hit its engines for ${n}. It is limping.` : `You hit for ${n}.`); } else say.push('You missed.'); }
  else if (what === 'dart') { if (!R.has(g, 'dart')) return null; g.gear.dart--; if (!g.gear.dart) delete g.gear.dart; const hit = luck < o.dart, n = Math.round(30 * vary); log.push({ by: 'me', kind: 'dart', hit }); if (hit) hurt(f, n); say.push(hit ? `The dart struck for ${n}.` : 'The dart went wide.'); }
  else if (what === 'behind') { if (luck < o.behind) { F.edge = Math.min(2, F.edge + 1); say.push('You swung in behind it.'); } else say.push('It turned with you.'); dodge = .1; }
  else if (what === 'dodge') { dodge = .3; F.coat = Math.min(coatMax(g), F.coat + 5); say.push('You twisted away and let the guns cool.'); }
  else if (what === 'move') { F.range = F.range ? 0 : 1; say.push(F.range ? 'You pulled back.' : 'You closed in.'); }
  else if (what === 'run') { if (luck < o.run) return finish(g, 'ran', ['You slipped away into the dark.'], log); say.push('You could not shake it off.'); }
  else if (what === 'yield') { if (luck < o.yield) { f.gone = true; f.gave = true; g.wins++; say.push('It dimmed its lamps and gave up.'); } else say.push('It told you what you could do with that idea.'); }
  if (!['fire', 'engines'].includes(what)) F.heat = Math.max(0, F.heat - (what === 'dodge' ? 3 : 2)); if (e.type === 'story' && f.hull <= 0) { f.hull = 1; f.gone = f.gave = true; g.wins++; say.push('She cut her engines and held up her hands. Then, while you were being polite about it, she was gone.'); } else if (f.hull <= 0) { g.wins++; say.push(`The ${f.name.replace(/^The /, '')} is finished.`); }
  if (!target(g)) return finish(g, 'won', say, log);
  for (const x of e.foes) if (x.hull > 0 && !x.gone) { if (x.hull < x.max * .22 && e.type !== 'hunt' && roll(g) < .4) { x.gone = true; say.push(`The ${x.name.replace(/^The /, '')} fled.`); continue; } const hit = roll(g) < theirs(g, x, dodge), n = Math.round(x.power * (.8 + roll(g) * .4)); log.push({ by: 'foe', kind: 'gun', hit, coat: F.coat > 0 }); if (hit) { const soak = Math.min(F.coat, n); F.coat -= soak; g.hull = Math.max(0, g.hull - (n - soak)); say.push(n > soak ? `It hit you for ${n - soak}.` : 'Your light coat took its shot.'); } else say.push('Its shot missed.'); }
  if (F.edge && roll(g) < .3) F.edge--; if (g.hull <= 0) return finish(g, 'lost', say, log); if (!target(g)) return finish(g, 'won', say, log); return { log, text: say.join(' '), over: null };
}
function finish(g, how, say, log) {
  const e = g.event, p = power(g.sys); g.event = null;
  if (e.type === 'story' && how === 'lost') { how = 'spared'; g.hull = Math.ceil(R.maxHull(g) * .4); say.push('She stopped shooting at once. "Sorry," said the radio. "Sorry. I only wanted to get away."'); }
  if (how === 'won') { const down = e.foes.filter(f => f.hull <= 0 || f.gave); if (['pirate', 'hunt'].includes(e.type) && down.length) { const n = down.reduce((a, f) => a + f.worth, 0); g.money += n; like(g, p, 1); say.push(`Bounty: ${n.toLocaleString('en-GB')} marks.`); }
    if (e.type === 'hunt') { const j = g.jobs.find(x => x.id === e.job); if (j) pay(g, j, say); }
    const room = Math.min(R.space(g), 1 + Math.floor(roll(g) * 5)); if (down.length && room > 0 && e.type !== 'story' && (R.has(g, 'scoop') || e.type === 'trader')) { const k = pickOf(roll(g), ['ore', 'cloth', 'parts', 'books', 'crystal']), h = g.hold[k] || (g.hold[k] = { n: 0, paid: 0 }); h.n += room; say.push(`You gathered ${room} tonne${room > 1 ? 's' : ''} of ${R.GOODS[k][0].toLowerCase()}.`); } }
  if (how === 'lost') { // never the end of the journey
    const boat = R.has(g, 'boat'), bill = boat ? 0 : Math.min(g.money, Math.round(100 + R.SHIPS[g.ship].price * .08)), home = settled(system(g.sys)) ? g.sys : nearest(system(g.sys), 1, s => settled(s) && R.allowed(g, s.id))[0]?.s.id || 'r:sol'; g.money -= bill; g.hold = {}; g.jobs = g.jobs.filter(j => ['hunt', 'wanted', 'survey', 'local'].includes(j.kind)); g.hull = R.maxHull(g); g.fuel = R.SHIPS[g.ship].tank; g.day += 12; g.sys = home; g.at = 0; g.landed = false; g.course = [];
    say.push(`Your ship went dark. Friends found you and towed you to ${detail(home).stations[0].name}. The cargo is gone${bill ? `, and mending her cost ${bill.toLocaleString('en-GB')} marks` : ', but the lifeboat club paid for the mending'}.`); }
  g.best = Math.max(g.best, g.money); return { log, text: say.join(' '), over: how, foes: e.foes, fight: e.fight };
}
export function payToll(g) { const n = Math.min(g.money, g.event.toll); g.money -= n; g.event = null; return n; }
export const slip = g => clamp(.3 + .09 * (R.SHIPS[g.ship].turn - g.event.foes[0].turn) + .15);
export { power };
