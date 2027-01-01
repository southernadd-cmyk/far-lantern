// Screens and switches. Every screen is a picture, a few words and up to eight choices.
import { lens } from './icons.mjs';
import { createRoom } from './room.mjs';
import { lookOf, portPic, lookNow, worldOf, starOf, WORLDS } from './clay.mjs';
import { noticed } from './again.mjs';
import { about, aboutSystem } from './after.mjs';
import { createScene } from './scene.mjs';
import * as R from './rules.mjs';
import * as A from './adventure.mjs';
import * as Q from './forecast.mjs';
import * as L from './local.mjs';
import * as K from './keepsakes.mjs';
import { hashText, system, detail, dist, within, scatter, nearest, route, real, starWords, STARWORDS, CORE } from './galaxy.mjs';
import * as S from './story.mjs';
import * as W from './steer.mjs';
import * as F from './folk.mjs';
import * as C from './controls.mjs';
import { createSound, WORDS } from './sound.mjs';
const $ = id => document.getElementById(id), game = $('game'), num = n => Math.round(n).toLocaleString('en-GB'), many = (n, w) => `${num(n)} ${w}${n === 1 ? '' : 's'}`, ly = d => `${d < 100 ? d.toFixed(1) : num(d)} light years`, GOOD = k => R.GOODS[k][0], WORLD = { rock: 'rocky world', lava: 'molten world', desert: 'desert world', ocean: 'ocean world', garden: 'green world', ice: 'ice world', gas: 'gas giant' };

// ---- Saves, settings, speech, scanning, hub ----
const store = GameStore.createStore(GameStore.profileFrom(location.search, window), localStorage), saved = store.read('prefs') || {};
const scanPrefs = { ...ScanCore.defaultPrefs(), ...saved.scan }, voice = { enabled: false, voiceName: null, voiceIndex: 0, rate: 1, pitch: 1, volume: 1, ...saved.voice };
const loud = { music: 2, fx: 2, set: 'classic', ...saved.sound }, sound = createSound(loud);
let still = saved.still ?? matchMedia('(prefers-reduced-motion: reduce)').matches, g = R.upgrade(store.read('run')); if (!R.valid(g)) g = null;
const savePrefs = () => store.write('prefs', { scan: scanPrefs, voice, still, sound: loud }), save = () => store.write('run', g);
const setTimer = (f, ms) => setTimeout(f, ms), clearTimer = t => clearTimeout(t);
const speech = GameSpeech.createSpeech(voice, { synth: window.speechSynthesis, Utterance: window.SpeechSynthesisUtterance, setTimer, clearTimer, announce: t => { $('announcer').textContent = t; } });
let offlineScreenBase = null;
let last = 0, drew = 0, items = [], looked = null, trip = null, touch = false, scene = null, aloft = false; // aloft: under way. The save already says you have arrived, so it cannot tell
const scan = ScanCore.createScanner({ prefs: scanPrefs, now: () => performance.now(), setTimer, clearTimer, speak: (t, d) => speech.speak(t, () => { refreshOfflineNotice(); d?.(); }), say: t => speech.speak(t, refreshOfflineNotice), render: highlight, isHidden: () => document.hidden });
const hub = HubBridge.createBridge(window, scanPrefs, voice, { onSettings() { scan.prefsChanged({ fromHub: true }); help(); }, onDisplay: display });
touch = !hub.embedded && matchMedia('(pointer: coarse)').matches;
const setup = () => ({ auto: scanPrefs.mode === 'auto', brake: scanPrefs.brake, parking: scanPrefs.parking, touch, ...C.switchNames(hub.embedded, () => localStorage.getItem('switch-hub-v1')) });
function display(d) { game.dataset.mark = d.highlight || 'yellow'; game.classList.toggle('contrast', !!d.highContrast); game.classList.toggle('large', !!d.largeText); if (typeof d.reducedMotion === 'boolean' && saved.still === undefined) still = d.reducedMotion; }
function refreshOfflineNotice() {
  if (offlineScreenBase === null) return;
  const notice = speech.offlineNotice();
  const text = offlineScreenBase + (notice ? ` ${notice}. Text remains available.${$('title').textContent === 'Settings' ? ' Your saved voice is unchanged.' : ''}` : '');
  if ($('text').textContent !== text) $('text').textContent = text;
  return text;
}
window.speechSynthesis?.addEventListener?.('voiceschanged', refreshOfflineNotice);
addEventListener('online', refreshOfflineNotice); addEventListener('offline', refreshOfflineNotice);
function help() {
  refreshOfflineNotice();
  const { parked, braked, index, items } = scan.state;
  $('help').textContent = C.helpLine(setup(), { parked, braked, neutral: index < 0 && items.length > 0 });
}
function highlight({ items: list, index, braked, parked }) {
  const it = list[index], hadChoice = !!$('menu').querySelector('.sel'); let active = null;
  for (const b of $('menu').children) { const selected = b.dataset.id === it?.id; b.classList.toggle('sel', selected); if (selected) active = b; }
  // Normal play fits a single screen. At enlarged text or a very small
  // viewport, reveal the active choice without another switch press.
  if (active) { const box = active.getBoundingClientRect(); if (box.top < 0 || box.bottom > innerHeight || box.left < 0 || box.right > innerWidth) active.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' }); }
  game.classList.toggle('braked', braked); help();
  // A real blank stop is intentionally silent for the game's speech and still
  // inert on Select. Clear the old choice in the screen-reader live region
  // without invoking synthesis, changing scan timing, or replacing the new
  // screen's own description (new menus have no previous .sel).
  if (hadChoice && !it && !parked && list.length) {
    $('announcer').textContent = C.helpLine({ ...setup(), touch: false }, { neutral: true });
  }
  const id = it ? it.look ?? null : null; if (id !== looked) { looked = id; markTile(id); (room.on ? room : scene)?.look(id); if (room.on && guest) scene?.look(id); }
}
const byTouch = on => { if (touch !== on) { touch = on; help(); } };
addEventListener('keydown', e => { if (e.ctrlKey || e.altKey || e.metaKey) return; sound.wake(); if (scan.keyDown(e.code, e.repeat)) { e.preventDefault(); byTouch(false); } });
addEventListener('keyup', e => { if (scan.keyUp(e.code)) e.preventDefault(); });
addEventListener('blur', () => scan.clearKeys()); document.addEventListener('visibilitychange', () => { scan.visibility(); sound.hidden(document.hidden); }); addEventListener('pointerup', () => sound.wake());

// A painted room covers the 3D view, and shows even where there is no 3D. If its picture will not load, the 3D view it stands in for comes back.
let guest = null; const room = createRoom($('stage'), (who, berth, stock) => { guest = who || berth || stock; if (stock) scene?.show('keepsakes', stock); if (who) scene?.show('guest', { who }); if (berth) scene?.show('moored', berth); return !!scene; }), seen = () => { $('stage').hidden = tray.hidden && !scene && !room.on; };
// The same scenes in clay: which painted sky or port, and what happens in front of it. Null for the few that are still drawn in 3D.
const kindOfWorld = (body, sys) => body?.type || WORLDS[hashText('sky' + sys?.name) % WORLDS.length], portOf = (sys, st, body) => portPic(sys.name, Math.max(0, detail(sys.id).stations.findIndex(x => x.name === st.name)), st, body, g?.trips || 0);
const landOf = b => b.type === 'garden' ? 'land-bushes' : b.type === 'ocean' ? 'land-volcano' : b.type === 'rock' && b.seed % 3 ? ['land-pebbles', 'land-pink'][b.seed % 3 - 1] : b.type === 'desert' && b.seed % 2 ? 'land-mushrooms' : `land-${b.type}`;
const CLAY = {
  tower: ({ ship, lit }) => ({ name: lit ? 'lantern-lit' : 'lantern-dark', ship }),
  shelf: ({ things = [], close }) => scene && { name: close ? 'shelf-round' : 'shelf-long', things, close }, // the things themselves are 3D models, standing on the clay
  title: () => ({ name: 'title', scene: 'title', ship: g?.ship || 'wren' }),
  map: ({ centre, list, here, range, course = [] }) => ({ name: `sky-${kindOfWorld(null, here)}`, scene: 'map', centre, list, near: list.near || [], here, range, course: course.slice(0, 40).map(system), ship: g.ship }),
  worlds({ sys }) { const d = detail(sys.id); return { name: `sky-${kindOfWorld(null, sys)}`, scene: 'worlds', star: starOf(sys), belt: d.belt, bodies: d.bodies.map(b => ({ name: b.name, world: worldOf(b), size: b.size, turn: b.seed % 7 })), stations: d.stations.map((st, n) => ({ n, name: st.name, body: st.body, pic: portOf(sys, st, d.bodies[st.body]).station || 'grey' })) }; },
  space: ({ sys, body, ship }) => ['ocean-10', 'ice-6', 'ice-7', 'garden-16'].includes(worldOf(body)) ? { name: body.type === 'garden' ? 'orbit-green' : 'orbit', scene: 'space', low: true, ship } : ({ name: `sky-${kindOfWorld(body, sys)}`, scene: 'space', kind: worldOf(body), ship }),
  surface: ({ body, st, ship }) => st ? null : { name: landOf(body), ship },
  battle: ({ me, foes, log, range, body, sys }) => ({ name: `sky-${kindOfWorld(body, sys)}`, scene: 'battle', kind: worldOf(body), me, foes, log, range }),
  jump: ({ from, to, ship, progress }) => ({ name: `sky-${kindOfWorld(null, from)}`, scene: 'jump', next: kindOfWorld(null, to), ship, come: progress }),
  flight({ sys, from, to, ship, progress }) { const end = w => ({ kind: worldOf(w.body), station: w.st ? portOf(sys, w.st, w.body).station : null, belt: !w.body && !w.st }), a = kindOfWorld(from.body, sys), b = kindOfWorld(to.body, sys); return { name: `sky-${a}`, scene: 'flight', from: end(from), to: end(to), next: a === b ? null : b, ship, come: progress }; },
  steer: ({ f, sys, body, ship }) => ({ name: `sky-${kindOfWorld(body, sys)}`, scene: 'steer', kind: worldOf(body), f, ship }),
  align: ({ f, sys, body, st, ship }) => ({ name: `sky-${kindOfWorld(body, sys)}`, scene: 'align', ground: !!st?.ground, f, ship }),
  belt: ({ sys, rocks, ship }) => ({ name: `sky-${kindOfWorld(null, sys)}`, scene: 'belt', rocks, ship }),
  bay: ({ sys, st, body, ship, progress }) => ({ ...portOf(sys, st, body), ship, come: progress }),
  descend: ({ sys, st, body, ship, progress, up }) => ({ ...(st ? portOf(sys, st, body) : { name: landOf(body) }), ship, come: up ? () => 1 - progress() : progress }),
};
// A voyage is several of them in a row; each shows when its turn comes.
let voyage = null; function sailOn() { const v = voyage; if (!v) return; const all = v.parts.reduce((a, q) => a + q[2], 0); let at = v.progress() * all, i = 0; while (i < v.parts.length - 1 && at >= v.parts[i][2]) at -= v.parts[i++][2]; if (i === v.i) return; const go = i, before = v.parts.slice(0, i).reduce((a, q) => a + q[2], 0); v.i = i; const [n, a, secs] = v.parts[i]; room.show(...(p => [p.name, p])(CLAY[n]({ ...a, progress: () => Math.max(0, Math.min(1, (v.progress() * all - before) / secs)) }))).then(ok => { if (!ok && voyage === v && v.i === go) { voyage = null; scene?.show('voyage', v); } seen(); }); }
// Static renders of the same models, in a 9 by 8 sheet of 128px squares.
// Keep the order independent of job completion and future catalogue additions.
const tiles = 's2 s3 s4 s7 s9 s11 s99 tea bedtime hum biscuit overdue night letters screw invite hats teapot blank returned afteryou cheese toldyou dragon captain triangle trumpet weekend soup north thanks tenth nap rota debt regatta match kettle pip fence birthday portrait stop ghost shout coats mend first jumper chess shade story fall ages flare spin critic curtain peacock hay silence storm jam butter plaque clock bull crown window steer chair dark'.split(' ');
const tray = document.createElement('div');
tray.id = 'tray';
tray.hidden = true;
tray.setAttribute('aria-hidden', 'true'); // the menu and description already speak each item
$('stage').append(tray);
let currentShelf = null;
function flatShelf({ things = [], close }) {
  room.hide();
  tray.hidden = false;
  tray.classList.toggle('close', !!close);
  tray.replaceChildren(...things.map(k => {
    const tile = document.createElement('span'), i = tiles.indexOf(k.id);
    tile.dataset.item = k.id;
    if (i >= 0) tile.style.backgroundPosition = (i % 9 * 100 / 8) + '% ' + (Math.floor(i / 9) * 100 / 7) + '%';
    else tile.textContent = k.name[0];
    return tile;
  }));
  markTile(looked);
  seen();
}
function markTile(id) {
  if (!tray.hidden) for (const tile of tray.children) tile.classList.toggle('raised', tile.dataset.item === id);
}
let lost = false;
$('view').addEventListener('webglcontextlost', () => {
  lost = true;
  if (currentShelf) flatShelf(currentShelf);
});
$('view').addEventListener('webglcontextrestored', () => { lost = false; });
const picture = (name, args) => { looked = null; drew = 0; voyage = null;
  currentShelf = name === 'shelf' ? args : null;
  tray.hidden = true;
  if (currentShelf && (!scene || lost)) return flatShelf(args);
  if (name === 'voyage') { voyage = { ...args, i: -1 }; const ps = args.parts.map(([n, a]) => CLAY[n]({ ...a, progress: () => 0 })); room.fetch(ps.map(p => p.name)); room.ready(ps.flatMap(p => [p.station && `station-${p.station}`, p.world && `planet-${p.world}`])); sailOn(); score(name, args); return seen(); }
  const own = CLAY[name]?.(args); if (own) { room.show(own.name, own).then(ok => { if (!ok) scene?.show(name, args); seen(); }); score(name, args); return seen(); } if (!scene && name === 'yard') { name = 'room'; args = { name: 'shipyard' }; } if (!scene && name === 'tale') { name = 'room'; args = { name: args.at || 'story' }; } if (name === 'room') { room.show(args.name, args).then(ok => { if (!ok && args.or) scene?.show(...args.or); seen(); }); if (args.or) score(...args.or); } else { room.hide(); scene?.show(name, args); score(name, args); } seen(); };
// Which tune belongs to a picture. Maps and lists keep whatever is playing.
function score(name, a = {}) { if (name === 'title' || name === 'tower') sound.mood('title'); else if (name === 'battle') sound.mood('battle'); else if (['space', 'voyage', 'jump', 'belt', 'steer', 'align'].includes(name)) sound.mood('space'); else if (name === 'surface') a.st ? sound.mood('ground') : sound.mood('wild'); else if (name === 'descend' && !a.st) sound.mood('wild'); else if (['dock', 'bay'].includes(name)) sound.mood('station', A.power(g.sys)); }
function fill() {
  $('menu').replaceChildren(...items.map(it => { const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.dataset.id = it.id; const l = document.createElement('b'); l.textContent = it.label; b.append(lens(it), l); if (it.note) { const n = document.createElement('span'); n.textContent = it.note; b.append(n); }
    b.addEventListener('click', () => { byTouch(true); speech.cancel(); items.find(x => x.id === it.id)?.activate(); }); return b; }));
}
function show(title, text, list, { pic, keep = null } = {}) {
  trip = null; sound.duck(false); if (pic) picture(...pic); $('title').textContent = title; $('text').textContent = text;
  offlineScreenBase = title === 'Far Lantern' || title === 'Settings' ? text : null;
  text = refreshOfflineNotice() ?? text; gauges();
  items = list.filter(Boolean).map(it => ({ ...it, activate() { sound.play('tap'); it.activate(); }, speak: it.note ? `${it.label}. ${it.note}` : it.label })); fill(); if (window.scrollY > 0) window.scrollTo(0, 0); sound.engine(0); scan.open(items, { keepId: keep, say: `${title}. ${text}` });
}
function gauges() {
  const on = !!g && game.dataset.playing === '1'; $('gauges').hidden = !on; $('place').textContent = on ? [aloft ? 'In flight' : R.docked(g) && 'Docked', $('title').textContent !== R.here(g).name && R.here(g).name].filter(Boolean).join(', ') : ''; if (!on) return;
  const F = g.event?.fight, foe = F && A.target(g); $('gauges').replaceChildren(...(foe ? [['Your hull', `${g.hull} of ${R.maxHull(g)}`], A.coatMax(g) > 0 && ['Coat', `${F.coat}`], ['Guns', F.heat >= A.HOT ? 'too hot' : `heat ${F.heat} of ${A.HOT}`], ['Enemy', `${Math.ceil(foe.hull)} of ${Math.ceil(foe.max)}${foe.coat > .5 ? `, coat ${Math.ceil(foe.coat)}` : ''}`]].filter(Boolean) : [['Day', num(g.day + 1)], ['Marks', num(g.money)], ['Fuel', `${Math.floor(g.fuel)} of ${R.SHIPS[g.ship].tank}`], ['Cargo', `${R.load(g)} of ${R.SHIPS[g.ship].hold}`]]).map(([k, v]) => {
    const d = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = k; b.textContent = v; d.append(a, b);
    // The instrument's coloured segments are a redundant drawing of the exact
    // visible numeric reading. They are not additional switch stops or state.
    const value = { Fuel: [Math.floor(g.fuel), R.SHIPS[g.ship].tank], Cargo: [R.load(g), R.SHIPS[g.ship].hold], 'Your hull': [g.hull, R.maxHull(g)], Guns: F && [F.heat, A.HOT], Enemy: foe && [Math.ceil(foe.hull), Math.ceil(foe.max)] }[k];
    if (value && Number.isFinite(value[0]) && value[1] > 0) {
      d.classList.add('metered'); const meter = document.createElement('i'); meter.setAttribute('aria-hidden', 'true'); meter.style.setProperty('--reading', `${Math.max(0, Math.min(100, 100 * value[0] / value[1]))}%`); d.append(meter);
    }
    return d;
  }));
}
const back = (activate, label = 'Back') => ({ id: 'back', label, activate });
// Long lists come a page at a time.
function paged(list, page, again, size = 6) { const n = Math.ceil(list.length / size) || 1, p = page % n; return [...list.slice(p * size, p * size + size), n > 1 && { id: 'more', label: 'More', note: `Page ${p + 1} of ${n}`, activate: () => again(p + 1) }]; }

// ---- Title and settings ----
function title() {
  game.dataset.playing = '0';
  show('Far Lantern', 'Sixty-seven billion stars, one small ship, and no hurry at all.', [
    g && { id: 'go', label: 'Carry on', note: `Day ${num(g.day + 1)}, ${R.here(g).name}`, activate: home },
    { id: 'new', label: 'New journey', note: g ? 'Asks before replacing yours' : 'Start at Sol', activate: () => g ? sure() : intro(0) },
    { id: 'how', label: 'How to play', activate: () => how(0) }, { id: 'set', label: 'Settings', note: 'Switches, speech, movement', activate: () => settings(title) },
    { id: 'about', label: 'About', activate: () => show('About', 'Far Lantern is an original game. Its nearby stars are real, in their true places; the worlds, stations and people are invented. The classical tunes are by Dvorak, Petzold, Grieg, Satie, Beethoven and Mozart, arranged and played by the game.', [{ id: 'who', label: 'Credits', note: 'Pictures, models, letters', activate: () => show('Credits', 'The clay pictures were made for this game: the ships, stations, worlds, towns, rooms and people. The frog folk are based on CrypToadz by Gremplin (CC0), and the TV-heads on Blitmap pictures (CC0). A few visitors from far away are 3D models by other people. More of those stand in when a picture will not load. All were changed for this game. People, visitors, houses and plants by Quaternius (CC0). Station walls, furniture, traders and rocks by Kenney (CC0). Five fighters (CC BY-SA 3.0) and five warships (CC BY 3.0) by Viktor Hahn. The Packhorse by nazzyc (CC BY 3.0). Giant ships by greyoxide (CC0). 3D drawing by three.js (MIT licence). Lettering: Caprasimo and Atkinson Hyperlegible Next (Open Font Licence). Links and full notes are in the credits file on GitHub.', [back(title)]) }, back(title)]) },
    hub.embedded && { id: 'exit', label: 'Exit game', note: 'Back to the hub', activate: () => hub.exit() }], { pic: ['title'] });
}
const sure = () => show('Start again?', 'A new journey replaces the one you have now.', [back(title, 'Keep my journey'), { id: 'yes', label: 'Start a new journey', activate: () => intro(0) }]);
const INTRO = ['Your aunt Ottoline ran cargo between the lamps for forty years. This morning she handed you her keys, seven hundred marks and a bag of pears.', 'The ship is called the Wren. She is small and round, and she knows the way. The autopilot does all the flying and the docking.', 'Buy what one station makes, and carry it to one that needs it. Then buy a bigger ship, or go and see what is out there. Nothing ever hurries you.'];
function intro(i) { if (i >= INTRO.length) { g = R.newGame(); save(); return home(); } show('The keys to the Wren', INTRO[i], [{ id: 'go', label: i < 2 ? 'Go on' : 'Set off' }, i < 2 && { id: 'skip', label: 'Skip the story' }].filter(Boolean).map(x => ({ ...x, activate: () => intro(x.id === 'skip' ? 9 : i + 1) })), { pic: [['room', { name: 'keys', ship: 'wren', or: ['yard', { ship: 'wren' }] }], ['room', { name: 'hangar', ship: 'wren', or: ['yard', { ship: 'wren' }] }], ['space', { sys: system('r:sol'), body: detail('r:sol').bodies.find(b => b.name === 'Earth'), ship: 'wren' }]][i] }); }
const HOW = () => [C.lessonLine(setup(), game.dataset.mark || 'yellow'), 'Trading: open the Market and look at Where to sell. It compares direct trades, including fuel used, crew wages and cash for the journey.', 'Travelling: choose a star on the Star map. If it is too far for one jump, set a course and the ship works out every stop on the way.', 'Jobs: the Notice board pays for parcels, passengers, searches and hunting pirates. Finish jobs for a power and it will come to trust you.', 'Trouble: fights stop after every order. Each choice shows its chance before you choose it. If you lose, friends tow you home and the journey goes on.', 'Smuggling: some stations have a Side door. What one power bans, another sells. A false floor in the hold helps.', 'Closed systems: some places want to see a permit. Ask at any station of the power that holds them. They pay well for what they need.', 'Frog folk and TV-heads live and work all over. Frog folk like to sit on the table, and it is rude to mention it.', 'Belts: fly to a belt of rocks and mine it. Chipping always works. Splitting is quicker, and shows its chance first.', 'Steering: the Logbook lets you fly by hand. The ship waits at every step, and each way tells you what is there.', 'Fuel: fill up at any station. Far from anywhere, gather ice for nothing, or call the fuel boat. It always comes, even if you have no money.'];
function how(i) { const all = HOW(); show('How to play', all[i], [i < all.length - 1 && { id: 'go', label: i ? 'Next' : 'Got it', activate: () => how(i + 1) }, back(title, i < all.length - 1 ? 'Back' : 'Done')]); }
function settings(from, keep) {
  const row = (id, label, note, f) => ({ id, label, note, activate() { f(); savePrefs(); hub.tellScan({ autoScan: scanPrefs.mode === 'auto', scanInterval: scanPrefs.interval }); hub.tellVoice({ ttsEnabled: voice.enabled }); settings(from, id); scan.prefsChanged(); } }), auto = scanPrefs.mode === 'auto';
  show('Settings', 'Set up the game the way you like it.', [row('mode', auto ? 'One switch' : 'Two switches', C.modeNote(setup()), () => { scanPrefs.mode = auto ? 'manual' : 'auto'; }), row('speed', `Speed: ${scanPrefs.interval / 1000} seconds`, 'How fast the highlight moves', () => { scanPrefs.interval = scanPrefs.interval >= 5000 ? 1000 : scanPrefs.interval + 1000; }),
    row('voice', `Speech: ${voice.enabled ? 'on' : 'off'}`, 'Reads everything aloud', () => { voice.enabled = !voice.enabled; }), row('music', `Music: ${WORDS[loud.music]}`, 'Tunes for each place', () => { loud.music = (loud.music + 1) % 4; sound.wake(); sound.changed(); }), row('set', `Tunes: ${loud.set === 'own' ? 'made for the game' : 'classical'}`, 'Choose the kind of music', () => { loud.set = loud.set === 'own' ? 'classic' : 'own'; sound.wake(); sound.changed(); }), row('fx', `Sounds: ${WORDS[loud.fx]}`, 'Engines, guns and docking', () => { loud.fx = (loud.fx + 1) % 4; sound.wake(); sound.changed(); }),
    row('still', `Movement: ${still ? 'off' : 'on'}`, still ? 'Pictures hold still' : 'Pictures move', () => { still = !still; saved.still = still; }), back(from, 'Done')], { keep });
}

const aWorld = (type, a = 'a') => `${a}${/^[aeiou]/i.test(WORLD[type]) ? 'n' : ''} ${WORLD[type]}`;
// ---- Going straight there ----
// The next leg towards one exact place, as a choice. Nothing if you are there, or the way is closed, or there is no fuel for it.
const there = t => t.sys === g.sys && (t.at ?? g.at) === g.at, placeName = t => typeof t.at === 'number' ? detail(t.sys).stations[t.at].name : t.at ? detail(t.sys).bodies[+t.at.slice(1)].name : system(t.sys).name;
function heading(t, words = 'Go to') {
  if (!t || there(t)) return null; const id = 'goto', label = `${words} ${placeName(t)}`; if (t.sys === g.sys) return { id, label, note: `${many(R.days(g, t.at), 'day')} away`, activate() { g.goal = t; fly(t.at); } };
  const known = g.course.at(-1) === t.sys && !R.jumpCheck(g, g.course[0]).far, path = !R.jumpCheck(g, t.sys).far ? [t.sys] : known ? g.course : route(g.sys, t.sys, R.range(g), 9000, x => R.allowed(g, x)); if (!path) return null; const c = R.jumpCheck(g, path[0]); if (c.shut || c.far) return null;
  const fill = c.dry && R.docked(g) && g.fuel + Math.min(R.fuelNeed(g), Math.floor(g.money / R.FUEL)) >= c.d; if (c.dry && !fill) return null;
  return { id, label, note: `${many(path.length, 'jump')}${path.length > 1 ? `, first ${system(path[0]).name}` : ` to ${system(t.sys).name}`}${fill ? '. Fills the tank first' : ''}`, activate() { if (fill) R.refuel(g); g.goal = t; g.course = path.length > 1 ? [...path] : []; leap(path[0]); } };
}

// ---- Where you are ----
function home(news = '') {
  game.dataset.playing = '1'; aloft = false; if (g.story.tail) return after(0); if (g.event) return g.event.fight ? battle() : trouble(); const told = A.arrive(g); if (told.some(x => /paid you/.test(x))) sound.play('job', .4); news = [news, ...told].filter(Boolean).join(' '); if (g.goal && there(g.goal)) g.goal = null; save(); const s = R.here(g), d = detail(s.id), st = R.station(g), body = R.bodyAt(g), look = st && lookNow(st, g.trips || 0), odd = look ? noticed(g, `${g.sys}/${g.at}`, st.name, look, st.ground) : '', say = t => [news, t].filter(Boolean).join(' '), next = g.course[0], tale = S.here(g), lack = tale && S.missing(g, tale), chore = L.here(g), todo = R.docked(g) ? L.waiting(g, g.sys).length : 0;
  const story = chore && (!tale || lack || !L.missing(g, chore)) ? { id: 'local', label: `Job: ${L.text(chore).title}`, note: L.missing(g, chore) ? 'You need to bring something' : L.stepOf(chore).who === 'you' ? 'This is the place' : `${L.stepOf(chore).who} is here`, activate: () => errand(chore) } : tale && { id: 'story', label: `Story: ${S.title(g, tale)}`, note: lack ? 'You need to bring something' : 'Someone wants to talk to you', activate: () => tell(0) };
  const onward2 = !story && heading(g.goal, 'Carry on to'), onNext = next && !story && !onward2 && { id: 'next', label: `Jump to ${system(next).name}`, note: `${many(g.course.length, 'jump')} to ${system(g.course.at(-1)).name}`, activate: () => star(next, () => home()) }, map = { id: 'map', label: 'Star map', note: 'Choose another star', activate: () => chart() }, log = { id: 'log', label: 'Logbook', note: 'Journey, settings, title', activate: () => logbook() };
  if (look) save(); // so that it is not said twice
  if (st) room.fetch(['market-' + st.trade, 'shipyard', 'gear', 'cabin', 'notice-board', 'crew', 'story', dockPic(st, body)[1].name, 'shipyard-hooks', 'hangar', `sky-${kindOfWorld(null, s)}`]); // ready before they are asked for
  if (st) return show(st.name, say(`${about(g, g.sys, g.at, st.about)} This ${R.TRADES[st.trade].name} is ${st.ground ? 'on' : 'above'} ${body.name}, ${aWorld(body.type)}.${A.fineHere(g) ? ' You owe a fine here: pay it at the shipyard.' : ''}${odd && ' ' + odd}`), [story, onward2, { id: 'board', label: 'Notice board', note: todo ? 'A special job, only here' : many(A.offers(g).length, 'job') + ' today', activate: () => board() }, { id: 'market', label: 'Market', note: 'Buy and sell', activate: () => market() },
    R.fuelNeed(g) > 0 && { id: 'fuel', label: 'Fill up with fuel', note: g.money < R.FUEL ? 'Not enough marks' : `${num(Math.min(R.fuelCost(g), Math.floor(g.money / R.FUEL) * R.FUEL))} marks`, activate() { const n = R.refuel(g); if (n) sound.play('coins'); save(); home(n ? 'Fuel aboard.' : 'You need marks to buy fuel. Sell something, or call the fuel boat from the Logbook.'); } },
    onNext, map, { id: 'go', label: 'Fly to…', note: `Places in ${s.name}`, activate: () => places() }, { id: 'yard', label: 'Shipyard', note: g.hull < R.maxHull(g) * .7 ? 'Your hull needs mending' : 'Repairs, gear, ships, crew', activate: () => yard() }, log], { pic: dockPic(st, body) });
  const people = d.stations.length ? `${many(d.stations.length, 'station')} here.` : d.bodies.length ? 'Nobody lives here.' : 'There is nothing here but the light.';
  const digger = A.diggerHere(g), dug = digger ? A.dug(g, digger) : 0;
  show(g.at === 'belt' ? d.belt.name : body ? body.name : s.name, say(g.at === 'belt' ? 'Rocks of every size, turning slowly, with the light coming and going between them.' : body ? `${aWorld(body.type, "A")}${body.ring ? ' with rings' : ''}, ${g.landed ? 'quiet all around you. You have landed.' : 'turning slowly below you.'}` : `${starWords(s)[0] === 'o' ? 'An' : 'A'} ${starWords(s)} with ${many(d.bodies.length, 'world')}. ${people} ${aboutSystem(g, s.name, d.about)}`), [story, onward2, onNext, (d.stations.length > 0 || d.bodies.length > 0) && { id: 'go', label: 'Fly to…', note: d.stations.length ? 'Stations and worlds' : 'Look at the worlds', activate: () => places() }, map,
    R.fuelNeed(g) > 0 && R.iceHere(g) >= 0 && { id: 'ice', label: 'Gather ice for fuel', note: 'Free. Fills the tank', activate() { const n = R.gather(g); save(); home(`You spent ${many(n, 'day')} gathering ice. The tank is full.`); } },
    R.fuelNeed(g) > 0 && { id: 'boat', label: 'Call the fuel boat', note: `${num(R.boatCost(g))} marks, 10 days`, activate() { const c = R.fuelBoat(g); save(); home(c ? 'The fuel boat came, with soup. The tank is full.' : 'The fuel boat came, and would not hear of payment. The tank is full.'); } }, g.at === 'belt' && { id: 'rocks', label: 'Mine the rocks', note: `${many(A.rocks(g).length, 'rock')} worth a look`, activate: () => belt() }, A.canLand(g) && { id: 'land', label: 'Land', note: `Set down on ${body.name}`, activate: land },
    g.landed && R.has(g, 'drill') > 0 && R.space(g) > 0 && { id: 'mine', label: 'Mine', note: '4 days with the hand drill', activate() { const m = A.mine(g); sound.play('drill'); save(); home(`You dug up ${many(m.n, 'tonne')} of ${GOOD(m.k).toLowerCase()}.`); } },
    g.landed && (digger ? { id: 'dig', label: 'Empty the digger', note: `${many(dug, 'tonne')} waiting`, activate() { const n = A.collect(g); save(); home(n ? `You loaded ${many(n, 'tonne')}. The digger waved a small flag.` : dug ? 'There is no room in the hold.' : 'It has only just started. Come back later.'); } } : R.has(g, 'digger') > 0 && { id: 'dig', label: 'Leave a digger', note: 'It works while you are away', activate() { A.plant(g); save(); home('The digger wound itself up and set to work. It is marked in your bookmarks.'); if (!g.saved.includes(g.sys)) { R.toggleSaved(g, g.sys); save(); } } }), log], { pic: g.at === 'belt' ? beltPic() : g.landed ? ['surface', { body, st: null, ship: g.ship }] : ['space', { sys: s, body, ship: g.ship }] });
}
const dock3D = (st, body) => st.ground ? ['surface', { body, st, ship: g.ship }] : ['dock', { st, body, ship: g.ship }], dockPic = (st, body) => ['room', { ...portPic(R.here(g).name, g.at, st, body, g.trips || 0), ship: g.ship, or: dock3D(st, body) }], insidePic = (st, body) => st.ground ? dock3D(st, body) : ['bay', { ship: g.ship, seed: st.name.length * 31 + g.at }];
// The clay rooms. Each names the 3D view to fall back on.
const marketPic = () => { const st = R.station(g); return ['room', { name: `market-${st.trade}`, or: insidePic(st, R.bodyAt(g)) }]; }, yardPic = () => ['room', { name: 'shipyard', or: ['yard', { ship: g.ship }] }], gearPic = item => ['room', { name: 'gear', item, or: ['yard', { ship: g.ship }] }], cabinPic = ['room', { name: 'cabin' }];
function land() { const body = R.bodyAt(g); g.landed = true; g.day += 1; travel(body.name, `Going down to ${body.name}.`, 'descend', { body, st: null, end: 'land' }, 12, () => home('You are down, and the engine is ticking as it cools.'), `You have landed on ${body.name}.`, 'Look around'); }
// ---- The belt ----
const rockName = x => `${GOOD(x.k)}, ${many(x.n, 'tonne')}`, beltPic = () => ['belt', { sys: R.here(g), ship: g.ship, rocks: A.rocks(g).map(x => ({ ...x, name: rockName(x) })) }];
function belt(news = '') {
  const l = A.rocks(g); show(detail(g.sys).belt.name, news || (l.length ? `Choose a rock. You have room for ${many(R.space(g), 'tonne')}.` : 'You have worked every good rock here. More drift in each week.'), [...l.map(x => ({ id: 'r' + x.i, look: 'r' + x.i, label: rockName(x), note: ['Soft', 'Firm', 'Very hard'][x.hard], activate: () => rock(x.i) })), back(() => home())], { pic: beltPic() });
}
function rock(i, news = '') {
  const x = A.rocks(g).find(o => o.i === i); if (!x) return belt(news); const room = R.space(g), n = Math.min(x.n, room, R.has(g, 'drill') ? 2 : 1), save2 = f => { const r = f(g, i); sound.play(r?.hurt ? 'hit' : 'drill'); save(); return r; };
  show(rockName(x), `${news} ${room ? `${['A soft rock.', 'A firm rock.', 'A very hard rock.'][x.hard]} ${R.has(g, 'drill') ? 'Your hand drill helps.' : 'A hand drill would help.'}` : 'Your hold is full.'}`.trim(), [room > 0 && { id: 'chip', look: 'r' + i, label: 'Chip at it', note: `${many(n, 'tonne')}, 1 day. Always works`, activate() { const r = save2(A.chip); rock(i, `You loaded ${many(r.n, 'tonne')} of ${GOOD(r.k).toLowerCase()}.`); } }, room > 0 && { id: 'split', look: 'r' + i, label: 'Split it open', note: `${pc(A.splitOdds(g, x))} to get ${Math.min(x.n, room)}. 2 days`, activate() { const r = save2(A.split); belt(r.hurt === undefined ? `It opened like an egg. You loaded ${many(r.n, 'tonne')} of ${GOOD(r.k).toLowerCase()}.` : `It burst, and was lost. Pieces hit the hull for ${r.hurt}.`); } }, back(() => belt())]);
  scene?.look('r' + i);
}

// ---- Steering yourself ----
const kindOf = st => st?.ground ? 'landing lights' : 'door';
function wheel(s, st, body, name, n, arrived) {
  const f = W.start(g.seed + g.day * 13 + g.trips, !!st), pic = k => ({ pic: [k, { f: { ...f, off: f.off && [...f.off] }, ship: g.ship, sys: s, body, st }] }), last = st ? (st.ground ? ['descend', { sys: s, body, st, ship: g.ship }, 11] : ['bay', { sys: s, st, body, ship: g.ship, seed: name.length * 31 + g.at }, 7]) : null;
  const finish = news => { save(); const end = () => home(`${news} ${arrived}`.trim()); if (!last) return end(); travel(name, news || 'The autopilot is taking you in.', 'voyage', { parts: [last], end: st.ground ? 'land' : 'dock' }, last[2], end, `You are down safely. Welcome to ${name}.`, 'Step outside'); }, auto = { id: 'auto', label: 'Autopilot', note: 'Let it do the rest', activate: () => finish('') };
  const step = (news, keep) => { if (!W.flying(f)) return st ? dock(news) : finish(news); show(`To ${name}`, `${news} Step ${f.row + 1} of ${W.STEPS}. ${W.beyond(f)}`.trim(), [...W.ways(f).map(w => ({ id: w.id, look: w.id, label: w.label, note: W.WHAT[w.what], activate() { const r = W.go(g, f, w.id, n); save(); sound.play({ rock: 'hit', crate: 'coins', wind: 'dart' }[r.what] || 'miss'); step(r.text); } })), auto], { ...pic('steer'), keep }); };
  const dock = (news, keep) => show(`Docking at ${name}`, `${news} ${W.offWords(f).replaceAll('door', kindOf(st)).replace('lights is', 'lights are')}`.trim(), [W.lined(f) && { id: 'in', look: 'in', label: 'Go in', note: 'Nicely lined up', activate: () => finish(W.enter(g, f)) }, ...W.nudges(f).map(w => ({ ...w, look: w.id, note: 'One nudge', activate() { W.nudge(f, w.id); dock('', w.id); } })), !W.lined(f) && { id: 'in', look: 'in', label: 'Go in anyway', note: 'You will scrape the side', activate: () => finish(W.enter(g, f)) }, auto], { ...pic('align'), keep: W.lined(f) ? 'in' : keep });
  aloft = true; step('You have the wheel. Take as long as you like.');
}
function places(page = 0) {
  const s = R.here(g), d = detail(s.id), list = [...d.stations.map((st, i) => ({ id: 's' + i, look: 's' + i, to: i, label: st.name, note: `${st.ground ? 'On the ground, ' : ''}${R.TRADES[st.trade].name}, ` })), ...(d.belt ? [{ id: 'belt', look: 'belt', to: 'belt', label: d.belt.name, note: 'Rocks to mine, ' }] : []), ...d.bodies.map((b, i) => ({ id: 'b' + i, look: 'b' + i, to: 'b' + i, label: b.name, note: `${WORLD[b.type]}, ` }))].filter(o => o.to !== g.at).map(o => ({ ...o, note: o.note + many(R.days(g, o.to), 'day'), activate: () => fly(o.to) }));
  show('Fly to…', `The worlds and stations of ${s.name}. The autopilot will take you.`, [...paged(list, page, places), back(() => home())], { pic: ['worlds', { sys: s }] });
}

// ---- Travel. The journey is already saved when the picture starts, so nothing here can be missed. ----
function travel(titleText, text, pic, args, seconds, arrive, doneText, doneLabel) {
  save(); if (still) return arrive(); aloft = true;
  const t = { end: args.end, p: 0, rate: 1 / seconds, fast: 1, done: false }, list = () => [t.done && args.on && !g.event && args.on(), { id: 'go', label: t.done ? doneLabel : 'Arrive now', activate: arrive }, !t.done && args.wheel && { id: 'wheel', label: 'Take the wheel', note: 'Steer it yourself. No hurry', activate: args.wheel }, !t.done && { id: 'fast', label: t.fast > 1 ? 'Slow down' : 'Speed up', activate() { t.fast = t.fast > 1 ? 1 : 3; again('fast'); } }].filter(Boolean);
  const again = id => { items = list().map(x => ({ ...x, speak: x.note ? `${x.label}. ${x.note}` : x.label })); fill(); scan.update(items, { focusId: id }); };
  show(titleText, text, list(), { pic: [pic, { ...args, ship: g.ship, progress: () => t.p }] }); trip = t;
  sound.play(pic === 'jump' ? 'jump' : 'launch');
  t.finish = () => { t.done = true; sound.engine(0); sound.play(t.end || 'arrive'); aloft = false; gauges(); $('text').textContent = doneText; speech.speak(doneText); again(scan.state.items[scan.state.index]?.id ?? null); };
}
function fly(to) {
  const s = R.here(g), from = { st: R.station(g), body: R.bodyAt(g) }, low = g.landed || from.st?.ground, n = R.fly(g, to), st = R.station(g), body = R.bodyAt(g), name = st ? st.name : body ? body.name : detail(g.sys).belt.name, arrived = `You arrived after ${many(n, 'day')}.`;
  const ship = g.ship, up = st && !st.ground ? st : null, parts = [low && ['descend', { sys: s, body: from.body, st: from.st, ship, up: true }, 7], ['flight', { sys: s, from: low ? { st: null, body: from.body } : from, to: { st: up, body }, ship }, 12], up && ['bay', { sys: s, st, body, ship, seed: name.length * 31 + to }, 7], st?.ground && ['descend', { sys: s, body, st, ship }, 11]].filter(Boolean);
  const hold = () => wheel(s, st, body, name, n, arrived), go = () => g.hand ? (save(), hold()) : travel(name, `The autopilot is flying. ${many(n, 'day')} to ${name}.`, 'voyage', { parts, wheel: hold, end: st ? (st.ground ? 'land' : 'dock') : 'arrive' }, parts.reduce((a, p) => a + p[2], 0), () => home(arrived), st ? `You are down safely. Welcome to ${name}.` : `${name} is ${body ? 'below' : 'all around'} you.`, st ? 'Step outside' : 'Look around');
  onward = go; if (A.meet(g, 'fly')) { save(); trouble(`On the way to ${name}. `); } else go();
}
function leap(id) { const from = R.here(g), c = R.jump(g, id), s = R.here(g); if (!c) return star(id, () => home()); onward = null; A.meet(g, 'jump'); travel(s.name, `Jumping ${ly(c.d)} to ${s.name}.`, 'jump', { from, to: s, on: () => heading(g.goal, 'Carry on to') }, 11, () => home(`${c.astray ? 'The tired engine slipped, and this is not where you meant to go. ' : ''}You came out of the jump after ${many(c.days, 'day')}.${c.fresh ? ' You have never been here before.' : ''}`), `There it is: ${s.name}.`, 'Look around'); }

// ---- Star map ----
const pin = s => ({ id: s.id, look: s.id });
function chart(centre = R.here(g)) {
  const away = centre.id !== g.sys, go = (id, label, note, activate) => ({ id, label, note, activate });
  const known = g.saved.length > 0;
  show('Star map', away ? `Looking around ${centre.name || 'open space'}, ${ly(dist(centre, R.here(g)))} from you.` : `You are at ${centre.name}. The gold ring is one jump.`, [go('near', 'Nearest stars', 'Everything close by', () => near(centre)), go('town', 'Nearest stations', 'Stars where people live', () => near(centre, true)), !away && R.docked(g) && go('best', 'Best trades', 'Where to sell from here', () => best(() => chart())), g.course.length > 0 && go('course', 'My course', many(g.course.length, 'jump'), () => course()), known && go('saved', 'Bookmarks', many(g.saved.length, 'star'), () => starList('Bookmarks', 'The stars you marked.', g.saved.map(system).filter(Boolean), R.here(g), () => chart(centre))), go('famous', 'Famous stars', 'Real stars you may know', () => starList('Famous stars', 'Real stars, in their true places, nearest first.', real, R.here(g), () => chart(centre))), go('move', 'Move the map', 'See the rest of the galaxy', () => move(centre)), away ? back(() => chart(), 'Back to my ship') : back(() => home())].filter(Boolean), { pic: ['map', mapArgs(centre, [])] });
}
function mapArgs(centre, list) { const near = scatter(centre, Math.max(10, ...list.map(o => o.d))), l = [...list]; l.near = near; if (!l.length) l.push(...within(centre, 10).slice(0, 12)); return { centre, list: l, here: R.here(g), range: R.range(g), course: g.course }; }
function starList(titleText, text, stars, centre, from, page = 0, near = centre) {
  const all = stars.filter(s => s.id !== g.sys).map(s => ({ s, d: dist(s, near) })).sort((a, b) => a.d - b.d), n = Math.ceil(all.length / 6) || 1, p = page % n, cut = all.slice(p * 6, p * 6 + 6), again = q => starList(titleText, text, stars, centre, from, q, near);
  const list = all.map(({ s }) => { const c = R.jumpCheck(g, s.id), st = detail(s.id).stations; return { ...pin(s), label: s.name, note: `${ly(c.d)}${c.far ? '' : ', in reach'}. ${c.shut ? 'Closed' : st.length ? many(st.length, 'station') : 'Empty'}${!c.shut && L.waiting(g, s.id).length ? ', special job' : ''}`, activate: () => star(s.id, () => again(p)) }; });
  show(titleText, all.length ? text : 'Nothing to show here.', [...paged(list, p, again), back(from)], { pic: ['map', mapArgs(near, cut)] });
}
const near = (c, towns) => starList(towns ? 'Nearest stations' : 'Nearest stars', towns ? 'Stars where people live, nearest first.' : 'The closest stars, nearest first.', nearest(c, 24, towns ? R.settled : undefined).map(o => o.s), c, () => chart(c));
const tradeNet = n => n>0?`${num(n)} net profit`:n<0?`${num(-n)} net loss`:'break even';
function best(from) {
  const l = Q.bestTradeForecasts(g,6);
  const text=l.length?'Best estimated profit after fuel used and crew wages. Prices are today’s quotes and may change.':
    R.space(g)<=0?'Your hold is full. Sell some cargo first.':'No direct trade offers a better price and an affordable journey. Try freeing cargo space, refuelling or another station.';
  show('Where to sell',text,[...l.map((o,i)=>({id:'t'+i,look:o.sys,label:`${GOOD(o.good)}: ${tradeNet(o.net)}`,
    note:`${many(o.quantity,'tonne')} to ${detail(o.sys).stations[o.n].name}`,
    activate:()=>goods(o.good,()=>best(from),o)})),back(from)],
    {pic:['map',mapArgs(R.here(g),l.filter(o=>o.d).map(o=>({s:system(o.sys),d:o.d})))]});
}
function course(page = 0) { const l = g.course.map((id, i) => ({ ...pin(system(id)), label: `${i + 1}. ${system(id).name}`, note: detail(id).stations.length ? 'Has a station' : 'Empty', activate: () => star(id, () => course(page)) })), n = Math.ceil(l.length / 5) || 1, cut = g.course.slice(page % n * 5, page % n * 5 + 5).map(id => ({ s: system(id), d: dist(system(id), R.here(g)) })); show('My course', `${many(l.length, 'jump')} to ${system(g.course.at(-1)).name}.`, [...paged(l, page, course, 5), { id: 'drop', label: 'Forget this course', activate() { g.course = []; g.goal = null; save(); chart(); } }, back(() => chart())], { pic: ['map', mapArgs(R.here(g), cut)] }); }
let step = 100;
function move(c, keep) {
  const by = (id, label, note, x, y, z) => ({ id, label, note, activate() { const p = { x: c.x + x * step, y: c.y + y * step, z: c.z + z * step }, [n] = nearest(p, 1); if (n) move(n.s, id); else show('Move the map', 'There are no stars that way, only the dark between galaxies.', [back(() => move(c))]); } });
  show('Move the map', `Centred on ${c.name}, ${ly(dist(c, R.here(g)))} from you and ${num(Math.hypot(c.x - CORE, c.y, c.z))} from the heart of the galaxy.`, [{ id: 'step', label: `Step: ${num(step)} light years`, note: 'Change the size of each step', activate() { step = step >= 10000 ? 10 : step * 10; move(c, 'step'); } }, by('in', 'Inward', 'To the heart of the galaxy', 1, 0, 0), by('out', 'Outward', 'To the rim', -1, 0, 0), by('on', 'Spinward', 'The way the galaxy turns', 0, 1, 0), by('off', 'Backward', 'Against the turn', 0, -1, 0), by('up', 'Up', 'Above the disc', 0, 0, 1), by('down', 'Down', 'Below the disc', 0, 0, -1), back(() => chart(c), 'Look here')], { pic: ['map', mapArgs(c, [])], keep });
}
const risk = id => { const d = A.danger(id); return d > .2 ? ' Pirates are common.' : d > .12 ? ' Pirates are about.' : ' Mostly safe.'; };
function star(id, from, news = '') {
  const s = system(id), d = detail(id), c = R.jumpCheck(g, id), mine = id === g.sys, has = g.saved.includes(id), trades = [...new Set(d.stations.map(x => R.TRADES[x.trade].name))].join(', ');
  const text = `${news ? news + ' ' : ''}${starWords(s)[0] === 'o' ? 'An' : 'A'} ${starWords(s)}, ${ly(c.d)} away, with ${many(d.bodies.length, 'world')}. ${d.people ? `${num(d.people)} people. ${A.POWERS[A.power(id)].name}. ${d.stations.length > 1 ? 'Stations' : 'Station'}: ${trades}.${risk(id)}` : 'Nobody lives here.'} ${aboutSystem(g, s.name, d.about)}${c.shut ? ` This system is closed. ${A.canAsk(g, id) ? 'You can get a permit here.' : `Ask for a permit at any ${A.POWERS[A.power(id)].name} station.`}` : g.permits.includes(id) ? ' You hold a permit.' : ''}`;
  const set = { id: 'set', label: 'Set a course', note: 'The ship plans each jump', activate() { const p = route(g.sys, id, R.range(g), 9000, x => R.allowed(g, x)); if (!p) return star(id, from, 'The ship cannot find a way there, one jump at a time.'); g.course = p; g.goal = null; save(); star(id, from, `Course set: ${many(p.length, 'jump')}. The first is ${system(p[0]).name}.`); } };
  const planned = g.course.at(-1) === id && g.course.length > 1 && !c.shut, P = A.POWERS[A.power(id)].name, cost = A.permitCost(g, id), ask = c.shut && A.canAsk(g, id) && { id: 'permit', label: cost ? 'Buy a permit' : 'Ask for a permit', note: cost > g.money ? `${num(cost)} marks. Not enough yet` : cost ? `${num(cost)} marks, for good` : 'Free to a trusted friend', activate() { const ok = A.permit(g, id); if (ok) sound.play('job'); save(); star(id, from, ok ? 'The permit is yours, stamped twice.' : `You need ${num(cost)} marks for this permit.`); } };
  show(s.name, text, [ask, !mine && !c.far && !c.dry && !c.shut && { id: 'jump', label: 'Jump there', note: `Uses ${Math.ceil(c.d)} fuel, ${many(c.days, 'day')}`, activate() { if (g.goal?.sys !== id) g.goal = null; leap(id); } }, !mine && !c.far && c.dry && !c.shut && { id: 'dry', label: 'Not enough fuel', note: 'Go back and fill up first', activate: () => home('You need more fuel for that jump.') }, !mine && c.far && !planned && !c.shut && set, planned && { id: 'first', label: `Jump to ${system(g.course[0]).name}`, note: 'The first stop on your course', activate: () => star(g.course[0], () => star(id, from)) },
    { id: 'save', label: has ? 'Remove bookmark' : 'Bookmark', activate() { R.toggleSaved(g, id); save(); star(id, from, has ? 'Bookmark removed.' : 'Bookmarked.'); } }, d.bodies.length > 0 && { id: 'worlds', label: 'See its worlds', activate: () => worlds(id, () => star(id, from)) }, { id: 'round', label: 'Look around it', note: 'Move the map here', activate: () => chart(s) }, back(from)], { pic: ['map', mapArgs(c.far ? s : R.here(g), c.far ? [] : [{ s, d: c.d }])] });
  scene?.look(id);
}
function worlds(id, from, page = 0) { const d = detail(id), s = system(id), l = [...d.stations.map((x, i) => ({ id: 's' + i, label: x.name, note: R.TRADES[x.trade].name, say: `${about(g, id, i, x.about)} A ${R.TRADES[x.trade].name} ${x.ground ? 'on' : 'above'} ${d.bodies[x.body].name}.` })), ...(d.belt ? [{ id: 'belt', label: d.belt.name, note: 'Rocks to mine', say: 'A belt of drifting rocks: ore, ice, and sometimes crystal.' }] : []), ...d.bodies.map((b, i) => ({ id: 'b' + i, label: b.name, note: WORLD[b.type], say: `${aWorld(b.type, "A")}${b.ring ? ' with rings' : ''}, ${b.au} times as far from its star as Earth is from the Sun.` }))].map(o => ({ ...o, look: o.id, activate() { $('text').textContent = o.say; speech.speak(o.say); scan.update(items, { focusId: o.id }); } })); show(s.name, 'Choose a world or station to hear about it.', [...paged(l, page, p => worlds(id, from, p)), back(from)], { pic: ['worlds', { sys: s }] }); }

// ---- Market and ships ----
function market(news = '', keep) {
  const st = R.station(g), held = Object.keys(g.hold).filter(k => !R.SHADY.includes(k)), t = R.TRADES[st.trade];
  show('Market', `${news ? news + ' ' : ''}Made here: ${t.makes.map(k => GOOD(k).toLowerCase()).join(', ')}. Wanted here: ${t.wants.map(k => GOOD(k).toLowerCase()).join(', ')}.`, [held.length > 0 && { id: 'sell', label: 'Sell cargo', note: many(held.reduce((n, k) => n + g.hold[k].n, 0), 'tonne') + ' to sell', activate: () => selling() }, { id: 'best', label: 'Where to sell', note: 'Best trades from here', activate: () => best(marketAgain) }, ...t.makes.map(k => ({ id: k, label: `Buy ${GOOD(k).toLowerCase()}`, note: `${num(R.buyPrice(g, k))} marks a tonne`, activate: () => goods(k, () => market('', k)) })), A.backDoor(g) && { id: 'door', label: 'Side door', note: 'Goods nobody mentions', activate: () => door() }, back(() => home())], { keep, pic: marketPic() });
}
const marketAgain = () => market('', 'best');
function goods(k, from, tip) {
  const available = R.canBuy(g,k), n = tip ? Math.min(available,tip.quantity) : available, price = R.buyPrice(g, k), got = q => () => { const c = R.buy(g, k, q); sound.play('coins'); save(); const said = `Bought ${many(q, 'tonne')} of ${GOOD(k).toLowerCase()} for ${num(c)} marks.`; const go = tip && heading({ sys: tip.sys, at: tip.n }); if (go) show('Ready to go', `${said} ${placeName({ sys: tip.sys, at: tip.n })} is waiting for it.`, [go, tip.sys !== g.sys && { id: 'where', label: 'Show me where', note: 'Star map and courses', activate: () => star(tip.sys, () => market()) }, back(() => market(), 'Back to the market')], { pic: marketPic() }); else if (tip && tip.sys !== g.sys) star(tip.sys, () => market(), said); else market(said); };
  const buy=(id,q)=>{const quote=tip&&Q.estimateTrade(g,tip,q);return {id,label:`Buy ${many(q,'tonne')}`,note:`${num(q*price)} marks${quote?.possible?', '+tradeNet(quote.net):''}`,activate:got(q)};};
  const text=`${num(price)} marks a tonne here.${tip?` ${placeName({sys:tip.sys,at:tip.n})} pays ${num(tip.sellPrice)} today. Plan ${many(n,'tonne')}, keeping travel cash.`:n?` You can take ${many(n,'tonne')}.`:R.space(g)?' You cannot afford any just now.':' Your hold is full.'}`;
  show(GOOD(k),text,[n>0&&buy('all',n),n>3&&buy('half',n>>1),n>1&&buy('one',1),
    tip&&{id:'trade-forecast',label:'Trade forecast',note:`${tradeNet(tip.net)}, about ${many(tip.days,'day')}`,activate:()=>tradeForecast(tip,()=>goods(k,from,tip))},back(from)]);

}
// Optional read-only forecast; neither buying nor travel is started by reading it.
function tradeForecast(q,from,page=0) {
  const money=n=>`${num(n)} marks`, signed=n=>n>=0?`${money(n)} gain`:`${money(-n)} loss`;
  const pages=[
    `Buy ${many(q.quantity,'tonne')} for ${money(q.cost)}. Sell for ${money(q.proceeds)} at today's price. Cargo margin ${money(q.gross)}. Fuel used valued at ${money(q.fuelValue)}; crew wages ${money(q.wages)}. Estimated ${tradeNet(q.net)}.`,
    `About ${many(q.days,'day')}. Planned fuel payments ${money(q.spent)}; cash left before selling ${money(q.reserve)}. Cash result: ${signed(q.cashGain)}. Fuel already aboard still has value; a full refill buys fuel for later. Prices may change.`,
    `Assumes clear sailing, today's price quotes and no other jobs or detours.${q.stops.length?' Fill up at '+R.station(g).name+' before jumping.':' No refill is needed for this trip.'}`
  ];
  show('Trade forecast',pages[page],[page<pages.length-1&&{id:'next',label:'Next page',note:`${page+2} of ${pages.length}`,activate:()=>tradeForecast(q,from,page+1)},
    page>0&&{id:'previous',label:'Previous page',activate:()=>tradeForecast(q,from,page-1)},back(from)],{pic:marketPic()});
}
const outcome = p => p > 0 ? `${num(p)} profit` : p < 0 ? `${num(-p)} loss` : 'no profit';
function selling(page = 0) {
  const held = Object.keys(g.hold).filter(k => !R.SHADY.includes(k)), sum = held.reduce((n, k) => n + R.sellPrice(g, k) * g.hold[k].n, 0), sold = ks => { let got = 0, profit = 0; for (const k of ks) { const r = R.sell(g, k, Infinity); got += r.got; profit += r.profit; } sound.play('coins'); save(); return `Sold for ${num(got)} marks: ${outcome(profit)}.`; };
  show('Sell cargo', 'Choose what to sell. All of it goes at once.', [held.length > 1 && { id: 'all', label: 'Sell everything', note: `${num(sum)} marks`, activate: () => market(sold(held)) }, ...paged(held.map(k => ({ id: k, label: `${many(g.hold[k].n, 'tonne')} of ${GOOD(k).toLowerCase()}`, note: `${num(R.sellPrice(g, k) * g.hold[k].n)} marks, ${outcome(R.sellPrice(g, k) * g.hold[k].n - g.hold[k].paid)}`, activate() { const said = sold([k]); held.length > 1 ? (selling(), speech.speak(said), $('text').textContent = said) : market(said); } })), page, selling, 5), back(() => market())]);
}
function ships(page = 0) {
  show('Other ships', `You fly the ${R.SHIPS[g.ship].name}, worth ${num(R.tradeIn(g))} marks in part exchange. These prices already take that off.`, [...paged(Object.entries(R.SHIPS).filter(([k]) => k !== g.ship).sort((a, b) => a[1].price - b[1].price).map(([k, s]) => ({ id: k, look: k, label: s.name, note: `${num(Math.max(0, s.price - R.tradeIn(g)))} marks. Carries ${s.hold}, jumps ${s.range}`, activate: () => hull(k) })), page, ships), back(() => yard())], { pic: ['room', { name: 'hangar', ship: g.ship, ships: Object.keys(R.SHIPS), or: ['yard', { ship: g.ship }] }] });
}
function shipWhy(q) {
  return q.reason === 'cash' ? `You have ${num(g.money)}, so you need ${num(-q.cashAfter)} more.` : q.reason === 'cargo' ? 'Sell some cargo first: it will not all fit.' : q.reason === 'gear' ? 'She has no room for all your gear. Take some out first.' : q.reason === 'same' ? 'You already fly her.' : '';
}
const shipPic = k => ['room', { name: 'hangar', ship: k, or: ['yard', { ship: k }] }];
function hull(k, keep = null) {
  const s = R.SHIPS[k], q = R.shipQuote(g, k), { cost } = q, why = shipWhy(q);
  show(s.name, `${s.about} Carries ${s.hold} tonnes, jumps ${s.range} light years, and holds fuel for ${s.tank}. Hull ${s.hull}, nimbleness ${s.turn} of 5, room for ${s.slots} gear. She costs ${num(s.price)} marks. Your ${R.SHIPS[g.ship].name} pays ${num(q.partExchange)} of that, ${cost > 0 ? `leaving ${num(cost)}` : `and you get ${num(-cost)} back`}. ${why}`, [!why && { id: 'buy', label: 'Swap ships', note: cost > 0 ? `${num(cost)} marks` : `You get ${num(-cost)} marks back`, activate() { R.swapShip(g, k); save(); home(`The ${s.name} is yours, with a full tank.`); } }, { id: 'compare', label: `Compare with ${R.SHIPS[g.ship].name}`, note: 'Capacity, flight and cash', activate: () => compareShip(k) }, back(() => ships())], { pic: shipPic(k), keep });
}
function compareShip(k, page = 0) {
  const q = R.shipQuote(g, k), { before, after, cost } = q, names = `${R.SHIPS[g.ship].name} to ${R.SHIPS[k].name}.`;
  const change = (key, label, unit = '') => { const a = before[key], b = after[key], d = b - a; return `${label}: ${a} to ${b}${unit} (${d ? `${Math.abs(d)} ${d > 0 ? 'more' : 'less'}` : 'unchanged'}).`; };
  const pages = [
    `${names} ${change('hold', 'Cargo', ' tonnes')} ${change('range', 'Jump range', ' light years')} ${change('tank', 'Fuel tank', ' light years')} Carrying ${q.cargoUsed} tonnes now.`,
    `${names} ${change('hull', 'Maximum hull')} ${change('turn', 'Nimbleness', ' of 5')} ${change('slots', 'Gear slots')} Gear uses ${q.gearUsed} slots. Range and maximum hull include the crew and gear you keep.`,
    `${names} Price ${num(q.price)} marks. Trade-in ${num(q.partExchange)}. ${cost > 0 ? `Pay ${num(cost)} marks` : cost < 0 ? `Receive ${num(-cost)} marks` : 'Even exchange'}. Cash now ${num(g.money)}. ${q.cashAfter < 0 ? `Short by ${num(-q.cashAfter)} marks.` : `Cash ${q.reason ? 'if the swap can go ahead' : 'after swap'}: ${num(q.cashAfter)} marks.`} ${shipWhy(q)}${q.reason ? '' : ' Full hull and tank; the plotted course clears.'}`
  ];
  show('Ship comparison', pages[page], [page < pages.length - 1 && { id: 'next', label: 'Next page', note: `${page + 2} of ${pages.length}`, activate: () => compareShip(k, page + 1) }, page > 0 && { id: 'previous', label: 'Previous page', activate: () => compareShip(k, page - 1) }, back(() => hull(k, 'compare'))], { pic: shipPic(k) });
}
function logbook(keep) { show('Logbook', `Day ${num(g.day + 1)}. You have visited ${many(g.seenCount, 'star')} and made ${many(g.trips, 'jump')}. You have finished ${many(g.done, 'job')}. Pilots call you: ${A.pilotName(g)}.`, [back(() => home(), 'Back to the ship'), { id: 'story', label: 'The story', note: g.story.end || S.title(g, S.current(g)), activate: () => tale() }, { id: 'jobs', label: 'My jobs', note: many(g.jobs.length, 'job'), activate: () => jobs() }, !(R.docked(g) && g.money < 100 && R.fuelNeed(g) > 0) && { id: 'shelf', label: 'Keepsakes', note: K.shelf(g).length ? many(K.shelf(g).length, 'thing') + ' on the shelf' : 'The shelf is empty', activate: () => shelf() }, { id: 'hand', label: `Flying: ${g.hand ? 'by hand' : 'autopilot'}`, note: g.hand ? 'You steer, with no hurry' : 'Change this to steer yourself', activate() { g.hand = !g.hand; save(); logbook('hand'); } }, { id: 'stand', label: 'Standing', note: 'What the powers think of you', activate: standing }, { id: 'set', label: 'Settings', note: 'Switches, speech, movement', activate: () => settings(() => logbook()) }, R.docked(g) && g.money < 100 && R.fuelNeed(g) > 0 && { id: 'boat', label: 'Call the fuel boat', note: `${num(R.boatCost(g))} marks, 10 days`, activate() { R.fuelBoat(g); save(); home('The fuel boat came, with soup. The tank is full.'); } }, { id: 'title', label: 'Title screen', note: 'Your journey is saved', activate: title }], { keep: typeof keep === 'string' ? keep : null, pic: cabinPic }); }

// ---- The shelf in the galley. Every special job leaves something on it. ----
const SHELF = 6, all = Object.keys(K.KEEPSAKES).length + K.STORY.length;
function shelf(p = 0, keep = null) {
  const list = K.shelf(g), pages = Math.max(1, Math.ceil(list.length / SHELF)), here = list.slice(p * SHELF, p * SHELF + SHELF);
  show('Keepsakes', list.length ? `${many(list.length, 'thing')} on the shelf in the galley. There is room for ${all}.${pages > 1 ? ` Shelf ${p + 1} of ${pages}.` : ''}` : 'There is a shelf in the galley, with nothing on it. It looks hopeful. Special jobs, and the story, will leave you things to put there.', [...here.map((k, i) => ({ id: k.id, look: k.id, label: k.name, activate: () => keepsake(k, () => shelf(p, k.id)) })), pages > 1 && { id: 'more', label: p + 1 < pages ? 'Next shelf' : 'First shelf', activate: () => shelf((p + 1) % pages) }, back(() => logbook('shelf'))], { pic: ['shelf', { things: here }], keep });
}
function keepsake(k, then, title = k.name, words = k.text, go = 'Put it back') { show(title, words, [{ id: 'go', label: go, activate: then }], { pic: ['shelf', { things: [k], close: true }] }); }
const newThing = (k, then) => k ? keepsake(k, then, 'For the shelf', `${k.name}. ${k.text}`, 'Put it on the shelf') : then();

// ---- The story. It waits for you, and what you choose is saved at once. ----
const NAMES = { you: null, lamp: 'The Far Lantern' };
function tale() {
  if (g.story.end) return show('The story', `You finished the story. Your ending was called ${g.story.end}. There are three others. A new journey tells it again.`, [back(() => logbook())], { pic: ['tower', { body: farBody(), ship: g.ship, lit: true }] });
  const s = S.current(g), p = S.place(s), need = s.need && S.missing(g, s) ? ` ${s.wants}` : '', here = S.here(g); show('The story', `${s.goal}${need}`, [here && { id: 'go', label: 'Hear it now', activate: () => tell(0) }, p && heading({ sys: p.sys, at: p.at }), p && p.sys !== g.sys && { id: 'where', label: 'Show me where', note: `${system(p.sys).name}, ${farOff(p)}`, activate: () => star(p.sys, tale) }, back(() => logbook())], { pic: cabinPic });
}
const farBody = () => { const p = S.farPlace(); return { ...detail(p.sys).bodies[+p.at.slice(1)], type: 'ice' }; };
function scenePic(who, i) { const body = R.bodyAt(g), st = R.station(g), pic = who === 'lamp' ? ['tower', { body: farBody(), ship: g.ship, lit: !!g.story.end }] : who === 'you' ? (i ? null : st ? dockPic(st, body) : g.landed ? ['surface', { body, st: null, ship: g.ship }] : ['space', { sys: R.here(g), body, ship: g.ship }]) : personPic(who, 'story'); return pic; }
let talker = null; const line = (p, i) => { const pic = i && talker === p.who ? null : scenePic(p.who, i); talker = p.who; return pic ? { pic } : {}; }, speaker = (p, s) => p.who === 'you' ? s : NAMES[p.who] || S.CAST[p.who];
function tell(i) {
  const s = S.here(g); if (!s) return home(); if (S.missing(g, s)) return show(s.title, `${s.goal} ${s.wants}`, [back(() => home())]);
  const p = S.pages(g, s), opts = S.options(g, s); if (i >= p.length) return opts.length ? choose(s) : done(s);
  show(speaker(p[i], S.title(g, s)), p[i].text, [{ id: 'go', label: i === p.length - 1 && !opts.length ? 'Finish' : 'Go on', activate: () => tell(i + 1) }, s.footnote?.[0] === i && { id: 'footnote', label: 'Read the footnote', note: 'It is true, and no help', activate: () => show('A footnote', s.footnote[1], [{ id: 'go', label: 'Back to the story', activate: () => tell(i) }]) }, i > 0 && { id: 'prev', label: 'Back a page', note: 'Hear the last part again', activate: () => tell(i - 1) }, { id: 'later', label: 'Leave it for now', note: 'They will wait', activate: () => home() }], line(p[i], i));
}
function choose(s) { show(s.title, s.ask, [...S.options(g, s).map(o => ({ id: o.id, label: o.label, note: o.note, activate: () => done(s, o) })), { id: 'again', label: 'Hear it again', note: 'From the start', activate: () => tell(0) }]); }
function done(s, o) { const tail = S.finish(g, s, o?.id); g.story.tail = tail.length ? tail : null; if (o?.fight) g.event = S.rival(g); sound.play(g.story.end ? 'won' : s.gift ? 'coins' : 'job'); save(); if (tail.length) return after(0); newThing(K.fromStory(g.story.step), () => home(s.gift ? `She put ${num(s.gift)} marks in your pocket when she thought you were not looking.` : '')); }
function after(i) {
  const t = g.story.tail, end = g.story.end; if (i >= t.length) { g.story.tail = null; if (g.event?.type === 'story') { A.begin(g); save(); return battle('She turns to face you after all.'); } save(); return end ? show(end, `That is the end of the story, but not of your journey. The Mooring Bank has opened a tin with your name on it: ${num(S.REWARD)} marks.`, [{ id: 'go', label: 'Fly on', activate: () => newThing(K.fromStory(99), () => home()) }], { pic: ['tower', { body: farBody(), ship: g.ship, lit: true }] }) : newThing(K.fromStory(g.story.step), () => home()); }
  show(speaker(t[i], end || 'What happened next'), t[i].text, [{ id: 'go', label: 'Go on', activate: () => after(i + 1) }, i > 0 && { id: 'prev', label: 'Back a page', note: 'Hear the last part again', activate: () => after(i - 1) }], line(t[i], i));
}

// ---- Jobs ----
const at = (sys, n) => `${detail(sys).stations[n].name}, ${system(sys).name}`, by = j => `${A.deadlineNote(g, j)}.${g.day <= j.due && ['parcel', 'people', 'quiet'].includes(j.kind) ? ' Half pay if late.' : ''}`;
// A job that belongs to this star. What happens is saved at once.
function errand(j) {
  const t = L.text(j), s = L.stepOf(j), end = r => { sound.play('job'); save(); if (!r) return home(`Next: ${L.stepOf(j).goal}`); show(t.title, `${r.say} You are paid ${num(r.pay)} marks.`, [{ id: 'go', label: 'Go on', activate: () => newThing(K.shelf(g).find(k => k.id === j.key), () => home()) }]); };
  if (L.missing(g, j)) return show(t.title, `${s.goal} You do not have enough yet.`, [back(() => home())]);
  show(s.who === 'you' ? t.title : s.who, s.text, [...(s.options ? s.options.map((o, i) => ({ id: 'o' + i, label: o.label, note: o.note, activate: () => end(L.finish(g, j, i, A.like)) })) : [{ id: 'go', label: 'Go on', activate: () => end(L.finish(g, j, 0, A.like)) }]), { id: 'later', label: 'Leave it for now', note: 'It will wait', activate: () => home() }], s.who === 'you' ? {} : { pic: personPic(s.who, 'story') });
}
const JOB = {
  local: j => [L.text(j).title, g.jobs.includes(j) ? `For ${j.who}, at ${L.text(j).star}. Next: ${L.stepOf(j).goal}` : L.text(j).ask],
  parcel: j => [`Parcel to ${system(j.sys).name}`, `${j.who} wants ${j.thing} taken to ${at(j.sys, j.at)}. It takes no room.`], people: j => [`${j.people === 1 ? 'A passenger' : `${j.people} passengers`} to ${system(j.sys).name}`, `${j.who} ${j.people > 1 ? `and ${j.people > 2 ? 'friends want' : 'a friend want'}` : 'wants'} to go to ${at(j.sys, j.at)}.${j.hot ? ' No questions, please: patrols may be looking.' : ''} Needs ${many(j.people, 'cabin')}.`],
  wanted: j => [`Wanted: ${GOOD(j.good).toLowerCase()}`, `${j.who} needs ${many(j.tonnes, 'tonne')} of ${GOOD(j.good).toLowerCase()} brought to ${at(j.sys, j.at)}.`], hunt: j => [`Hunt ${j.name}`, `${j.name} is robbing ships at ${system(j.sys).name}. ${j.who} wants it stopped. ${['An easy fight', 'A fair fight', 'A hard fight', 'A very hard fight', 'A dangerous fight', 'A deadly fight'][j.hard]}.`],
  survey: j => [`Search ${system(j.sys).name}`, `${j.who} wants someone to land on ${detail(j.sys).bodies[j.body].name}, at ${system(j.sys).name}, and look around.`], quiet: j => [`A quiet job to ${system(j.sys).name}`, `${j.who} wants ${many(j.tonnes, 'tonne')} of ${GOOD(j.good).toLowerCase()} taken to ${at(j.sys, j.at)}. It is banned there.`],
};
const farOff = j => j.sys === g.sys ? 'Here' : ly(R.jumpCheck(g, j.sys).d);
function board(page = 0, news = '') { const own = L.waiting(g, g.sys), l = [...own, ...A.offers(g)]; show('Notice board', news || (own.length ? 'The first notice is a special job. You will only find it at this star.' : l.length ? `People asking for help. This is a ${A.POWERS[A.power(g.sys)].name} station.` : 'Nothing today. New notices go up every week.'), [...paged(l.map(j => ({ id: j.id, look: j.id, label: JOB[j.kind](j)[0], note: j.kind === 'local' ? `Special. ${num(j.pay)} marks` : `${num(j.pay)} marks. ${farOff(j)}`, activate: () => job(j, () => board(page)) })), page, board), back(() => home())], { pic: boardPic(l, page, insidePic(R.station(g), R.bodyAt(g))) }); }
// Frog folk and TV-heads have clay models, so they sit in the clay rooms. Everybody else keeps the 3D room for now.
function personPic(who, at) { const flat = ['tale', { who, at }]; return lookOf(who) ? ['room', { name: at, who, or: flat }] : flat; }
const facesPic = (l, other) => l.length ? ['tale', { who: l[0][1], faces: Object.fromEntries(l) }] : other;
// The cork board shows the same six notices as the page of choices.
const boardPic = (l, page, other) => { const p = page % (Math.ceil(l.length / 6) || 1), here = l.slice(p * 6, p * 6 + 6); return ['room', { name: 'notice-board', notes: here.map(j => ({ id: j.id, who: j.who, special: j.kind === 'local' })), or: facesPic(here.map(j => [j.id, j.who]), other) }]; };
const jobPlace = j => ({ sys: j.sys, at: j.at ?? (j.body === undefined ? undefined : 'b' + j.body) });
function job(j, from, news = '', keep = null) { const mine = g.jobs.includes(j), why = mine ? '' : A.cannot(g, j), [name, words] = JOB[j.kind](j), estimate = Q.estimateDelivery(g,j); show(name, `${news ? news + ' ' : ''}${words} ${j.kind === 'local' ? '' : F.about(j.who)}Pays ${num(j.pay)} marks. ${j.kind === 'local' ? 'There is no last day.' : by(j)} ${why}`, [!mine && !why && { id: 'take', label: 'Take the job', activate() { A.take(g, j); sound.play('job'); save(); job(j, () => board(), 'The job is yours.'); } }, mine && heading(jobPlace(j)), estimate && { id: 'forecast', label: 'Route forecast', note: estimate.possible ? many(estimate.jumps, 'jump') + ', about ' + many(estimate.days, 'day') : 'Check the route', activate: () => jobForecast(j, estimate, () => job(j, from, news, 'forecast')) }, j.sys !== g.sys && { id: 'where', label: 'Show me where', note: 'Star map and courses', activate: () => star(j.sys, () => job(j, from)) }, mine && L.here(g) === j && { id: 'now', label: 'Do it now', note: 'You are in the right place', activate: () => errand(j) }, mine && { id: 'drop', label: 'Give it up', note: j.kind === 'local' ? 'It goes back on the board' : 'Someone else can do it', activate() { g.jobs.splice(g.jobs.indexOf(j), 1); save(); logbook(); } }, back(from)], { pic: personPic(j.who, 'crew'), keep }); }
// An optional estimate, with separate travel and cash pages to avoid loading
// more information into the contract or adding compulsory scan choices.
function jobForecast(j,q,from,page=0) {
  if(!q.possible)return show('Route forecast',q.reason,[back(from)],{pic: personPic(j.who,'crew')});
  const timing=q.margin<0?many(-q.margin,'day')+' late. Half pay.':q.margin===0?'Arrives on the last day. Full pay.':many(q.margin,'day')+' to spare. Full pay.';
  const gain=q.net<0?'Cash loss: '+num(-q.net)+' marks.':'Cash gain: '+num(q.net)+' marks.';
  const pages=[
    {title:'Route forecast',text:many(q.jumps,'jump')+', about '+many(q.days,'day')+'. Arrive day '+num(q.arrival+1)+'. Due day '+num(j.due+1)+'. '+timing+' Estimate assumes clear sailing, the planned stops and no detours.'},
    {title:'Costs and pay',text:'Delivery pay '+num(q.pay)+' marks. Fuel payments '+num(q.spent)+'. Crew wages '+num(q.wages)+'. '+gain+' Uses '+q.used.toFixed(1)+' fuel (about '+num(Math.ceil(q.used*R.FUEL))+' marks at station rates). Cash estimate excludes fuel already aboard, gear, other jobs, repairs and trouble.'}
  ];
  for(let i=0;i<q.stops.length;i+=2)pages.push({title:'Fuel stops',text:q.stops.slice(i,i+2).map(x=>{
    const place=system(x.sys).name;
    return x.kind==='station'?'Fill up at '+detail(x.sys).stations[x.at].name+', '+place+': '+num(x.cost)+' marks.':x.kind==='ice'?'Gather ice in '+place+': free, takes time.':'Call the fuel boat in '+place+': '+num(x.cost)+' marks, 10 days.';
  }).join(' ')});
  const p=pages[page];
  show(p.title,p.text,[
    page+1<pages.length&&{id:'next',label:page===0?'Costs and pay':'Next fuel stops',activate:()=>jobForecast(j,q,from,page+1)},
    page>0&&{id:'previous',label:'Previous page',activate:()=>jobForecast(j,q,from,page-1)},
    back(from,'Back to job')
  ],{pic:personPic(j.who,'crew')});
}

function jobs(page = 0) { show('My jobs', g.jobs.length ? 'Choose a job to see it again, or to set a course.' : 'You have no jobs. Look at the Notice board in any station.', [...paged(g.jobs.map(j => ({ id: j.id, look: j.id, label: JOB[j.kind](j)[0], note: `${num(j.pay)} marks. ${farOff(j)}. ${A.deadlineNote(g, j)}`, activate: () => job(j, () => jobs(page)) })), page, jobs), back(() => logbook())], g.jobs.length ? { pic: boardPic(g.jobs, page, null) } : { pic: cabinPic }); }
function standing() { const l = Object.entries(A.POWERS).map(([k, p]) => ({ id: k, look: k, label: p.name, note: k === 'free' ? 'Trusts nobody, likes everybody' : `${A.rankName(g, k)}${g.fines[k] ? `. You owe ${num(g.fines[k])}` : ''}`, activate() { const t = `${p.about} ${p.bans.length ? `They ban ${p.bans.map(b => GOOD(b).toLowerCase()).join(', ')}.` : 'They ban nothing.'}`; $('text').textContent = t; speech.speak(t); scan.update(items, { focusId: k }); } })); show('Standing', 'Three powers share the settled stars, and the Free Harbours belong to none of them.', [...l, back(() => logbook())], { pic: ['room', { name: 'standing' }] }); }

// ---- The back door ----
function door(news = '') { const l = A.offersShady(g).filter(o => o.sells || o.held); show('Side door', news || `A quiet room behind the noodle bar. ${A.banned(g).length ? `The ${A.POWERS[A.power(g.sys)].name} bans ${A.banned(g).map(k => GOOD(k).toLowerCase()).join(', ')}. About 1 dealer in 12 is a trap.` : 'Nothing is banned here, so nobody minds.'}`, [...l.map(o => ({ id: o.k, label: o.held && (!o.sells || o.held >= 1) ? `Sell ${many(o.held, 'tonne')} of ${GOOD(o.k).toLowerCase()}` : `Buy ${GOOD(o.k).toLowerCase()}`, note: o.held ? `${num(o.price * o.held)} marks, ${outcome(o.price * o.held - g.hold[o.k].paid)}` : `${num(o.price)} marks a tonne`, activate: () => o.held ? dealt(A.shady(g, o.k, o.held, true)) : deal(o) })), back(() => market('', 'door'))], { pic: personPic(`dealer ${g.sys}/${g.at}`, 'side-door') }); }
function dealt(r) { sound.play(r?.trap ? 'alert' : 'coins'); save(); door(r?.trap ? `It was a trap! You owe a fine of ${num(r.fine)} marks.` : r?.got ? `Sold for ${num(r.got)} marks: ${outcome(r.profit)}.` : r ? `Bought ${many(r.n, 'tonne')} for ${num(r.cost)} marks.` : 'Nothing changed hands.'); }
function deal(o) { const n = Math.min(R.space(g), Math.floor(g.money / o.price)), who = Object.entries(A.POWERS).filter(([, p]) => p.bans.includes(o.k)).map(([, p]) => p.name).join(' and '), b = (id, c) => ({ id, label: `Buy ${many(c, 'tonne')}`, note: `${num(c * o.price)} marks`, activate: () => dealt(A.shady(g, o.k, c)) }); show(GOOD(o.k), `${num(o.price)} marks a tonne. Banned, and dear, wherever the ${who} rule. ${n ? '' : R.space(g) ? 'You cannot afford any.' : 'Your hold is full.'}`, [n > 0 && b('all', n), n > 3 && b('half', n >> 1), n > 1 && b('one', 1), back(() => door())]); }

// ---- Shipyard ----
function yard(news = '') {
  const c = A.repairCost(g), fine = A.fineHere(g), s = R.SHIPS[g.ship], crew = Object.keys(g.crew).length;
  show('Shipyard', `${news ? news + ' ' : ''}Your ${s.name}: hull ${g.hull} of ${R.maxHull(g)}, gear ${R.slotsUsed(g)} of ${s.slots}.${g.wear > 25 ? ' The engine is tired, and jumps may go astray.' : ''}`, [c > 0 && { id: 'fix', label: 'Repair and service', note: `${num(c)} marks`, activate() { const ok = A.repair(g); if (ok) sound.play('fit'); save(); yard(ok ? 'Good as new.' : 'You cannot afford that yet.'); } }, { id: 'fit', label: 'Fit new gear', note: 'Guns, shields, cabins and more', activate: () => gear() }, Object.keys(g.gear).length > 0 && { id: 'out', label: 'Take gear out', note: 'Sells for part of its price', activate: () => strip() }, { id: 'ships', label: 'Other ships', note: 'Look, or swap yours', activate: () => ships() }, { id: 'crew', label: 'Crew', note: crew ? `${crew} aboard` : 'Hire some help', activate: () => crewing() }, fine > 0 && { id: 'fine', label: 'Pay your fine', note: `${num(fine)} marks`, activate() { const n = A.payFine(g); save(); yard(`You paid ${num(n)} marks.`); } }, back(() => home())], { pic: yardPic() });
}
function gear(page = 0) { show('Fit new gear', `Room for ${R.SHIPS[g.ship].slots - R.slotsUsed(g)} more.`, [...paged(Object.entries(R.GEAR).map(([k, x]) => ({ id: k, look: k, label: x.name, note: `${num(x.price)} marks. ${R.has(g, k) ? `You have ${R.has(g, k)}` : `Takes ${x.slots || 'no'} room`}`, activate: () => piece(k, page) })), page, gear), back(() => yard())], { pic: gearPic() }); }
function piece(k, page, news = '') { const x = R.GEAR[k], why = A.fitWhy(g, k); show(x.name, `${news ? news + ' ' : ''}${x.about}${x.power ? ` Does about ${x.power} harm. Replaces your ${A.gunOf(g) ? R.GEAR[A.gunOf(g)].name.toLowerCase() : 'spark lamp'}.` : ''} ${why}`, [!why && { id: 'buy', label: 'Fit it', note: `${num(x.price)} marks`, activate() { A.fit(g, k); sound.play('fit'); save(); piece(k, page, 'Fitted.'); } }, back(() => gear(page))], { pic: gearPic(k) }); }
function strip(page = 0, news = '') { show('Take gear out', news || 'Choose something to sell back.', [...paged(Object.keys(g.gear).map(k => ({ id: k, look: k, label: `${R.GEAR[k].name}${g.gear[k] > 1 ? `, 1 of ${g.gear[k]}` : ''}`, note: `${num(R.GEAR[k].price * .6)} marks back`, activate() { const n = A.unfit(g, k); save(); strip(0, n ? `Sold for ${num(n)} marks.` : 'Somebody is using that cabin.'); } })), page, strip), back(() => yard())], { pic: ['room', { name: 'shipyard-hooks', or: ['yard', { ship: g.ship }] }] }); }
const cafePic = l => ['room', { name: 'crew', who: l[0]?.[1], faces: Object.fromEntries(l), seed: `${g.sys}/${g.at}/${Math.floor(g.day / 7)}`, or: facesPic(l, yardPic()) }];
function crewing(news = '') { const l = A.hiring(g); show('Crew', news || `${Object.entries(g.crew).map(([k, c]) => `${c.who} is your ${k}.`).join(' ')} ${l.length ? 'These people are looking for a ship. Wages are paid each week.' : 'Nobody new is looking for work here this week.'}`, [...l.map(c => ({ id: c.k, look: c.k, label: `Hire ${c.who}`, note: `${c.k}${{ frog: ', frog folk', telly: ', TV-head', far: ', visitor' }[F.kindOf(c.who)] || ''}, ${A.CREW[c.k].wage} marks a week`, activate() { A.hire(g, c); save(); crewing(`${c.who} is aboard. ${A.CREW[c.k].about}`); } })), ...Object.keys(g.crew).map(k => ({ id: 'x' + k, look: 'x' + k, label: `Say goodbye to ${g.crew[k].who}`, note: k, activate() { delete g.crew[k]; save(); crewing('You parted as friends.'); } })), back(() => yard())], { pic: cafePic([...l.map(c => [c.k, c.who]), ...Object.keys(g.crew).map(k => ['x' + k, g.crew[k].who])]) }); }

// ---- Trouble, and fights ----
let onward = null; const pc = p => `${Math.round(p * 100)}%`;
function calm(news) { save(); if (onward && g.hull > 0) { const go = onward; onward = null; $('text').textContent = news; show('All clear', news, [{ id: 'go', label: 'Fly on', activate: go }]); } else home(news); }
function trouble(news = '') {
  aloft = true;
  sound.play('alert');
  const e = g.event, f = e.foes[0], p = A.power(g.sys), fight = (label, note) => ({ id: 'fight', label, note, activate() { A.begin(g); save(); battle(); } }), slip = cost => ({ id: 'run', label: 'Run for it', note: `${pc(A.slip(g))} to get away`, activate() { if (cost) { g.fines[p] = (g.fines[p] || 0) + 300; } if (A.roll(g) < A.slip(g)) { g.event = null; calm(`You were gone before they could turn round.${cost ? ' There will be a fine.' : ''}`); } else { A.begin(g); save(); battle('They stayed with you.'); } } }), leave = label => ({ id: 'leave', label, activate() { g.event = null; calm('You flew on.'); } }), pic = { pic: ['battle', { me: g.ship, foes: e.foes, range: 1, body: R.bodyAt(g), sys: R.here(g) }] };
  if (e.type === 'pirate') return show(f.name, `${news}Pirates! The ${f.name} wants ${num(Math.min(g.money, e.toll))} marks to let you pass.${e.foes.length > 1 ? ' It has brought a friend.' : ''} Its hull is ${Math.ceil(f.max)}; yours is ${g.hull}.`, [{ id: 'pay', label: 'Pay them', note: `${num(Math.min(g.money, e.toll))} marks`, activate() { const n = A.payToll(g); calm(`You paid ${num(n)} marks. They waved.`); } }, slip(), fight('Fight', `Its shots land ${pc(A.odds({ ...g, event: { ...e, fight: { range: 1, edge: 0, heat: 0 } } }).theirs)}`), Object.keys(g.hold).length > 0 && { id: 'dump', label: 'Throw them your cargo', note: 'You lose what is in the hold', activate() { A.dump(g, true); g.event = null; calm('They stopped to pick it up, and you did not stop at all.'); } }], pic);
  if (e.type === 'hunt') return show(f.name, `${news}${f.name} is here, and has seen you. Its hull is ${Math.ceil(f.max)}; yours is ${g.hull}.`, [fight('Fight', 'This is the one you came for'), leave('Leave it for now')], pic);
  if (e.type === 'patrol') { const c = A.suspicious(g), miss = A.missChance(g), bad = miss < 1; return show('Patrol', `${news}A cutter of the ${A.POWERS[p].name} asks to look inside your ship.${bad ? ' You are carrying something banned.' : c ? '' : ' You have nothing to hide.'}`, [{ id: 'look', label: 'Let them look', note: bad ? `${pc(miss)} they miss it` : 'It takes a moment', activate: () => calm(A.inspect(g)) }, c && g.money >= A.bribeCost(g) && { id: 'bribe', label: 'Offer a gift', note: `${num(A.bribeCost(g))} marks, works ${pc(A.BRIBE)}`, activate: () => calm(A.bribe(g)) }, bad && { id: 'dump', label: 'Drop the banned goods', note: 'Then let them look', activate() { A.dump(g, false); calm(A.inspect(g)); } }, slip(true), fight('Attack them', 'They will not forget it')], pic); }
  if (e.type === 'help') return show('A call for help', `${news}A small ship has lost its engine and is drifting. It could be honest. It could be a trick.`, [{ id: 'help', label: 'Help them', note: 'Uses 3 fuel. 1 in 4 is a trap', activate() { const t = A.help(g); if (t) calm(t); else { save(); trouble('It was a trick. '); } } }, leave('Fly on')], pic);
  show(f.name, `${news}${f.name}, a trader, flashes its lamps to say hello.`, [{ id: 'hi', label: 'Say hello', activate() { const [n] = nearest(R.here(g), 6, s => R.settled(s) && R.allowed(g, s.id)).filter(o => detail(o.s.id).stations.length > 1); g.event = null; const w = n && detail(n.s.id).stations[0]; calm(w ? `They say ${w.name}, at ${n.s.name}, is paying well for ${R.TRADES[w.trade].wants.map(k => GOOD(k).toLowerCase()).join(', ')}.` : 'They wish you clear skies.'); } }, leave('Fly on'), fight('Attack them', 'A crime, and unkind')], pic);
}
function battle(news = '', last = null, keep = null) {
  aloft = last?.over !== 'lost';
  const e = last?.over ? null : g.event, foes = e ? e.foes : last.foes, F = e ? e.fight : last.fight, pic = { pic: ['battle', { me: g.ship, foes, log: last?.log || [], range: F.range, body: R.bodyAt(g), sys: R.here(g), over: last?.over }], keep };
  if (!e) return show({ won: 'You won', ran: 'You got away', lost: 'Towed home', spared: 'She let you go' }[last.over], last.text, [{ id: 'on', label: 'Go on', activate: () => last.over === 'lost' ? (onward = null, home()) : calm(last.over === 'won' ? 'The way is clear.' : 'Nothing is following you.') }], pic);
  const o = A.odds(g), f = A.target(g), shot = `It then hits you ${pc(o.theirs)}`, give = (id, label, note) => ({ id, label, note, activate() { foes.forEach(x => { x.last = x === f; }); const r = A.order(g, id); save(); battle('', r, id); sound.round(r.log, A.gunOf(g) || 'spark', f.hull <= 0); if (r.over === 'won' || r.over === 'lost') sound.play(r.over, r.log.length * .95 + .5); } });
  show(f.name, `${news || last?.text || 'It turns towards you.'} ${F.edge ? `You are ${F.edge > 1 ? 'right behind it' : 'partly behind it'}. ` : ''}${foes.filter(x => x.hull > 0 && !x.gone).length > 1 ? 'Two ships are against you. ' : ''}What now?`, [o.fire > 0 && give('fire', 'Fire', `${pc(o.fire)} to hit for about ${o.damage}`), o.engines > 0 && !f.lame && give('engines', 'Aim for its engines', `${pc(o.engines)}. Slows it down`), o.dart > 0 && give('dart', 'Send a dart', `${pc(o.dart)} to hit for about 30. ${R.has(g, 'dart')} left`), F.edge < 2 && give('behind', 'Get behind it', `${pc(o.behind)}. Helps you aim and hide`), give('dodge', 'Dodge and cool', `It then hits you only ${pc(o.dodge)}`), give('move', F.range ? 'Close in' : 'Pull back', F.range ? 'Both of you aim better' : 'Both of you aim worse'), give('run', 'Run for it', `${pc(o.run)} to get away`), give('yield', 'Tell it to give up', `${pc(o.yield)} it does`)], pic);
}

// ---- Start ----
hub.start(); display(hub.display);
const pieces = ['a', 'b', 'c'].flatMap(s => ['plain', 'yellow', 'cyan', 'white', 'pink'].map(m => { const i = new Image(); i.src = `assets/clay/button-${s}-${m}.webp`; return i; })); Promise.all(pieces.map(i => i.decode())).then(() => game.classList.add('clay'), () => {}); // the plain buttons do until then
try { scene = createScene($('view'), $('tag')); } catch { seen(); } // no 3D here: the words and choices still work
function frame(ms) {
  requestAnimationFrame(frame); sound.duck(voice.enabled && !!window.speechSynthesis?.speaking); const dt = Math.min(.1, (ms - last) / 1000); last = ms;
  if (trip && !trip.done) { sound.engine(.25 + .75 * Math.sin(Math.min(1, trip.p) * Math.PI) ** .6); trip.p = Math.min(1, trip.p + dt * trip.rate * trip.fast); if (trip.p >= 1) trip.finish(); }
  if (still && ms - drew < 200) return; drew = ms; sailOn(); if (!tray.hidden) return; if (room.on) { room.draw(ms / 1000, still); if (guest) scene?.draw(ms / 1000, still); } else scene?.draw(ms / 1000, still);
}
title(); requestAnimationFrame(frame); window.farLantern = { get sound() { return sound.state; } }; // for tests
