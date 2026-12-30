// Steering the ship yourself. The ship waits at every step for as long as you like, and each way says what is there.
import { rng } from './galaxy.mjs';
export const STEPS = 7, WAYS = { on: [0, 0, 'Straight on'], left: [-1, 0, 'Left'], right: [1, 0, 'Right'], up: [0, 1, 'Up'], down: [0, -1, 'Down'] };
export const WHAT = { clear: 'Clear', rock: 'A rock', crate: 'A drifting crate', wind: 'A tailwind' };
const spot = (x, y) => (y + 1) * 3 + x + 1, inside = (x, y) => Math.abs(x) < 2 && Math.abs(y) < 2;
export const PLACES = ['bottom left', 'bottom', 'bottom right', 'left', 'the middle', 'right', 'top left', 'top', 'top right'];
// door: true when there is somewhere to dock at the end
export function start(seed, door) {
  const r = rng(seed), rows = []; for (let i = 0; i < STEPS; i++) { const row = Array(9).fill('clear'); for (let n = 0; n < 9; n++) { const q = r(); row[n] = q < .42 ? 'rock' : q < .52 ? 'crate' : q < .57 ? 'wind' : 'clear'; }
    for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const near = Object.values(WAYS).map(([a, b]) => [x + a, y + b]).filter(p => inside(...p)); if (near.every(p => row[spot(...p)] === 'rock')) row[spot(...near[Math.floor(r() * near.length)])] = 'clear'; } rows.push(row); } // there is always a safe way
  let off = null; if (door) do off = [Math.floor(r() * 5) - 2, Math.floor(r() * 3) - 1]; while (!off[0] && !off[1]); return { seed, row: 0, x: 0, y: 0, from: [0, 0], rows, off, winds: 0 };
}
export const flying = f => f.row < STEPS;
export const ways = f => Object.entries(WAYS).filter(([, [a, b]]) => inside(f.x + a, f.y + b)).map(([id, [a, b, label]]) => ({ id, label, what: f.rows[f.row][spot(f.x + a, f.y + b)] }));
export const beyond = f => { const row = f.rows[f.row + 1]; if (!row) return ''; const l = row.map((w, i) => [w, i]).filter(([w]) => w === 'crate' || w === 'wind').slice(0, 2).map(([w, i]) => `${w === 'crate' ? 'a crate' : 'a tailwind'} at ${PLACES[i]}`); return l.length ? `Further on: ${l.join(', and ')}.` : ''; };
export function go(g, f, id, days = 1) {
  const [a, b] = WAYS[id], what = f.rows[f.row][spot(f.x + a, f.y + b)]; f.from = [f.x, f.y]; f.x += a; f.y += b; f.row++; if (what === 'rock') { const n = Math.min(4, g.hull - 1); g.hull -= n; return { what, text: n ? `Bump! The hull lost ${n}.` : 'Bump! The old hull held.' }; }
  if (what === 'crate') { const n = 25 + Math.floor(rng(f.seed + f.row * 31)() * 60); g.money += n; g.best = Math.max(g.best, g.money); return { what, text: `You caught the crate. It was worth ${n} marks.` }; }
  if (what === 'wind') { if (f.winds < days - 1) { f.winds++; g.day--; return { what, text: 'The tailwind saved you a day.' }; } return { what, text: 'The tailwind carried you along.' }; } return { what, text: 'All clear.' };
}
export const nudges = f => ['left', 'right', 'up', 'down'].filter(k => Math.abs(f.off[0] + WAYS[k][0]) < 3 && Math.abs(f.off[1] + WAYS[k][1]) < 3).map(id => ({ id, label: WAYS[id][2] }));
export function nudge(f, id) { f.from = [...f.off]; f.off[0] += WAYS[id][0]; f.off[1] += WAYS[id][1]; }
export const lined = f => !f.off[0] && !f.off[1];
export const offWords = f => { const [x, y] = f.off, s = [x && `${Math.abs(x)} to the ${x < 0 ? 'right' : 'left'}`, y && `${Math.abs(y)} ${y < 0 ? 'up' : 'down'}`].filter(Boolean); return s.length ? `The door is ${s.join(' and ')}.` : 'You are lined up with the door.'; };
export function enter(g, f) { if (lined(f)) { g.money += 15; g.best = Math.max(g.best, g.money); return 'A perfect landing. The dock crew held up a card that said ten, and stood you supper: 15 marks.'; } const n = Math.min(3, g.hull - 1); g.hull -= n; return `You scraped the door on the way in. The hull lost ${n}, and somebody tutted.`; }
