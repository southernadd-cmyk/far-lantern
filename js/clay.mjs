// Which clay model somebody wears. The ten named frog folk and ten TV-heads each have their own; a stranger always borrows the same one.
import { hashText } from './galaxy.mjs'; import { FROGS, TELLIES, kindOf } from './folk.mjs';
const MOVES = [5, 8, 9]; // these frogs were made in four poses
export const POSES = 4;
export const PEOPLE = ['ottoline', 'pim', 'stamp', 'bram', 'tuppence', 'halloway', 'glazier', 'mina', 'sable']; // from the long story
// Townsfolk: who wears which model, chosen to suit what the game says about them. Anybody unnamed borrows one.
export const TOWN = {
  'Ishaan Pell': 0, 'Edmund Flagg': 0,
  'Corin Leek': 1, 'Archie Glint': 1,
  'Rowan Medlar': 2, 'Dizzy Marlowe': 2,
  'Lottie Glare': 3,
  'Hobday Crewe': 4, 'Tobias Wren': 4, 'Maestro Bellini': 4, 'Bosun Oakes': 4,
  'Lord Quillon': 5, 'Commodore Finch': 5, 'Mister Shush': 5, 'Lucan Reed': 5,
  'Old Marrow': 6, 'Old Fenn': 6, 'Thaddeus Rick': 6,
  'Teodor Marsh': 7, 'Mortimer Slab': 7, 'Barley Nock': 7, 'Big Tam Horner': 7,
  'Dov Tansy': 8, 'Gus Tinder': 8, 'Horatio Squash': 8,
  'Nan Whitlow': 9, 'Matron Sill': 34, 'Agnes Thrupp': 9, 'Ma Horner': 9, 'Perpetua Rudge': 9, 'Dorcas Snell': 9,
  'The Widow Pike': 10, 'Augusta Penn': 10, 'Iris Pellow': 10, 'Nanny Cobb': 10, 'Lavinia Rapp': 10, 'Constant Wick': 10,
  'Greta Fallow': 11, 'Aurelia Vane': 11,
  'Clementine Fuss': 12, 'Nurse Amberley': 28,
  'Percy Damp': 13, 'Dr Hale Tempest': 13,
  'Ember Tallis': 14, 'Dr Ulla Frost': 28, 'Marigold Stook': 35,
  'Yusra Holm': 15, 'Nettie Darnell': 32, 'Queenie Marsh': 31,
  'Bettina Crane': 34, 'Constance Peg': 33, 'Hester Quill': 29,
  'Cosmo Tarn': 17, 'Philippa Vast': 28,
  'Femi Larkspur': 32, 'Una Clay': 30, 'Beatrix Crumb': 18,
  'Ama Penhallow': 19, 'Isolde Marl': 31,
  'Hetty Dorn': 35, 'Prudence Early': 33,
  'Posy Gander': 21, 'Coral Bask': 34,
  'Ottavia Brill': 22, 'Mabel Tring': 29, 'Winifred Label': 16,
  'Barnaby Loft': 23, 'Peregrine Zest': 23,
  'Jory Flint': 24, 'Wilf Cinder': 24,
  'Sol Winkle': 25, 'Pip Sorrel': 25,
  'Milo Quist': 26, 'Rufus Prior': 26,
  'Gideon Ash': 27, 'Ambrose Cogg': 27, 'Sergeant Bly': 27,
};
// Ships and stations modelled in clay. Any other ship is drawn in 3D.
export const CLAY_SHIPS = ['wren', 'drover', 'heron', 'ox', 'thistle', 'magpie', 'bellwether', 'kestrel', 'firetail', 'tortoise', 'halberd', 'packhorse', 'cathedral'];
// Everybody else who flies about.
export const OTHER_SHIPS = ['raider', 'jackal', 'hook', 'brute', 'spear', 'finch', 'patrol', 'trader1', 'trader2', 'trader3'];
export const STATIONS = ['grey', 'long', 'three', 'telescope', 'castle', 'tether', 'dome', 'island', 'hammer', 'raft', 'spire', 'wand', 'totem', 'causeway', 'terrace', 'palace', 'parade', 'minarets', 'liner'];
// These belong to one place each. Where there are several, they take turns, as the towns do.
const upTo = (n, name) => Array.from({ length: n }, (_, i) => `${name}-${i + 1}`);
export const OWN_STATIONS = { 'Seven Kettle': upTo(8, 'kettle'), 'Fold and Flock': upTo(6, 'fleece'), 'Patchwork': upTo(11, 'hull'), "Reader's Rest": upTo(7, 'read'), 'Sorting Office': upTo(9, 'post'), 'Clockmaker': upTo(4, 'clock'), 'Lemonade': upTo(2, 'lemon'), 'Blossom Lamp': ['seed-1'], 'Merry-Go': upTo(3, 'apple'), 'Gift Shop': upTo(9, 'gift'), 'Flinch': upTo(2, 'flinch'), 'Russet Quay': ['bake-1'], 'Watchful Eye': upTo(2, 'eye'), 'Long Lunch': ['nap-1'], 'Third Watch': ['watch-1'], 'Many Returns': ['party-1'], 'Ring for the Nose': ['nose-1'], 'Cold Shoulder': ['cold-1'], 'Second Match': ['bath-1'], 'Steady as She Goes': ['rope-1'], 'Sieve': ['sieve-1'], 'Pressed Flower': ['flower-1'], 'Banked Fire': ['ember-1'], 'Stand Well Back': ['bang-1'], 'Brass Compass': ['dial-1'], 'The Press': ['press-1'], 'Quiet Please': ['moss-1'], 'Sandwich Bench': ['cress-1'], 'Marmalade': upTo(4, 'marm'), 'Brass Band': upTo(2, 'brass'), 'Small But Ours': upTo(6, 'flag'), 'Hot Water Bottle': upTo(2, 'bottle'), 'Nightcap': upTo(2, 'cap'), 'One Lit Window': upTo(3, 'lit'), 'The Depot': upTo(3, 'ferry'), 'No Rush': ['snail-1'], 'Second Supper': ['supper-1'], 'Swept Stage': upTo(2, 'dust'), 'Mothball': upTo(2, 'moth'), 'Give or Take': upTo(2, 'about'), 'Mind the Step': ['step-1'], 'Barometer': ['gauge-1'], 'True North': ['north-1'], 'Front Row': ['row-1'], 'Beg Pardon': ['pardon-1'], 'Rota': ['rota-1'], 'Last Kettle': ['saucer-1'], 'Best Side': upTo(4, 'side'), 'Hollow Anchor': ['barley-1'], 'High Regatta': upTo(11, 'regatta'), 'Welcome In': upTo(15, 'jar'), 'Coal Scuttle': upTo(5, 'coal'), 'Folded Corner': upTo(4, 'chart'), 'Grain of Truth': upTo(4, 'wheat'), "Queen's Pudding": upTo(6, 'rhubarb'), 'Parasol': upTo(6, 'sunny'), 'Wisdom Teeth': upTo(6, 'tooth'), 'Careful Hooves': upTo(7, 'hoof'), 'Old Bones': upTo(15, 'bone'), 'Standing Ovation': upTo(2, 'clap'), 'Deep Bell': ['bell-17', ...upTo(16, 'bell'), 'bell-18'], 'Candle End': upTo(2, 'candle'), 'After You': upTo(2, 'door'), 'Eyeshade': upTo(6, 'shade'), 'Take Your Places': upTo(6, 'ball'), 'Weekday': upTo(12, 'day'), 'Heel and Toe': upTo(5, 'reel'), 'Golden Hour': upTo(2, 'six'), 'In My Day': ['elder-1'], 'Drawn Blinds': upTo(5, 'blind'), 'Bright and Early': upTo(3, 'whistle'), 'Further Than That': ['nine-1'], 'And Then What': ['page-1'], 'Napkin': upTo(2, 'table'), 'Dregs': upTo(5, 'dreg'), 'Candle in the Sun': ['sunlamp-2', 'sunlamp-3', 'sunlamp-1'], 'Hearthrug': ['hearth-1'], 'No After You': upTo(2, 'polite'), 'Windward': ['breeze-2', 'breeze-4', 'breeze-5', 'breeze-3', 'breeze-1'], 'Clear Spell': upTo(3, 'calm'), 'Nod and a Wave': ['nod-1'], 'Tail Feather': upTo(6, 'tail'), 'Smoked Glass': upTo(5, 'glass'), 'Preening House': upTo(2, 'preen'), 'Count to Ten': upTo(2, 'crop'), 'Too Hot to Hold': ['hot-1'], 'Long Goodbye': ['long-1'], 'Two Shadows': ['tomato-1'], 'Short Fuse': ['fuse-1'], 'Banked Coals': ['coals-1'], 'Early Bird': ['egg-1'], 'Second Attempt': ['second-1'], "Captain's Table": ['captain-1'], 'Rosy Cheeks': ['rosy-1'], 'Fair Exchange': upTo(2, 'bazaar'), 'Airing Cupboard': ['airing-1'], 'Borrowed Sugar': ['sugar-1'], 'Nearly Done': upTo(2, 'crane'), 'Drumhead': ['drum-1'], 'Loose Jewels': ['bead-1'], 'Lost Umbrella': [1, 2, 3, 4, 5].map(n => `umbrella-${n}`), 'The Dairy': [1, 2, 3, 4].map(n => `goat-${n}`), 'Tidewater': ['tide-1', 'tide-2', 'tide-3', 'tide-4'], 'Behind the Curtain': ['theatre'], 'Loose Thread': ['knot-1', 'knot-2', 'knot-3', 'knot-4'], 'Tangle': ['tangle-1', 'tangle-2', 'tangle-3', 'tangle-4'] };
// Which picture a port gets: neighbours in one system never share one, and it is the same on every visit.
export const WORLDS = ['garden', 'gas', 'rock', 'ocean', 'lava', 'ice', 'desert'];
// How each world looks: the same one every time it is seen. Worlds with a port on the ground have a town all over them.
const LOOKS = { garden: ['', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21], gas: ['', 1, 2, 3, 4, 5, 6, 7, 8], rock: ['', 1, 2, 3, 4, 5], ocean: ['', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], lava: ['', 1, 2, 3], ice: ['', 1, 2, 3, 4, 5, 6, 7], desert: ['', 1, 2, 3, 4, 5] }, TOWNS = { garden: [2, 3, 8, 10, 11, 13, 14, 16], ocean: [4, 5, 7, 9, 12, 15, 17], desert: [6, 18, 12, 21], rock: [1, 16, 19, 20, 21], ice: [1, 7, 17] }, RINGS = ['gas-r1', 'gas-r2'];
export const ALL_WORLDS = [...Object.entries(LOOKS).flatMap(([k, l]) => l.map(n => n ? `${k}-${n}` : k)), ...RINGS, 'earth', ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21].map(n => `city-${n}`)];
export const SPAN = { 'gas-r1': 1.24, 'gas-r2': 1.34, 'city-1': .95, 'city-4': 1.2, 'city-6': 1.25, 'city-8': 1.4 }; // rings and towers stick out: how wide the picture is, against the ball
export function worldOf(b) { if (!b) return null; if (b.name === 'Earth') return 'earth'; const n = (b.seed || 0) >>> 0, l = b.port && TOWNS[b.type]; if (l) return `city-${l[n % l.length]}`; if (b.ring) return RINGS[n % 2]; const k = LOOKS[b.type] || LOOKS.rock, i = k[n % k.length]; return i ? `${b.type}-${i}` : LOOKS[b.type] ? b.type : 'rock'; }
export const starOf = s => ({ O: 'blue', B: 'blue', A: 'white', F: 'white', D: 'white', G: 'yellow', K: 'orange' })[s?.cls?.[0]] || 'red';
const PORTS = { garden: ['town-hill', 'town-ocean', 'town-light', 'town-castles'], ocean: ['town-reef', 'town-light', 'town-ocean', 'town-rocks', 'town-hill'], desert: ['town-yellow', 'town-desert', 'town-rocks', 'town-red'], rock: ['town-street', 'town-towers', 'town-works', 'town-pipes', 'town-grey', 'town-moor', 'town-moons', 'town-desert', 'town-rocks', 'town-candy', 'town-red'], ice: ['town-pipes', 'town-pools', 'town-moons', 'town-rocks', 'town-hill', 'town-candy'] };
// The places with names of their own are dealt their pictures by hand, so that neighbours never look alike.
const SET = Object.fromEntries(Object.entries({
  'town-candy': ["Mustn't Grumble"],
  'town-castles': ["Cracker Cross"],
  'town-grey': ["Paper Hats"],
  'town-desert': ["You Are Here"],
  'town-hill': ["Garden Fence"],
  'town-light': ["Core and Pip"],
  'town-moons': ["Cushion Town"],
  'town-moor': ["Cupped Hands"],
  'town-pipes': ["Windbreak"],
  'town-pools': ["Peace Offering"],
  'town-ocean': ["Keel Common"],
  'town-red': ["Doorstep"],
  'town-street': ["Instruction Manual"],
  'town-towers': ["Hatpin"],
  'town-works': ["Tumbledown"],
  'town-yellow': ["Blindfold Yard"],
  'town-reef': ["Inkpot Lane"],
  'station-legs': ["Slipper Row"],
  'grey': ["No Rush"],
  'telescope': ["Borrowed Sugar","Drawn Blinds"],
  'dome': ["After You"],
  'island': ["Napkin"],
  'wand': ["Mothball"],
  'terrace': ["Long Lunch"],
  'castle': ["Sandwich Bench","No After You"]
}).flatMap(([k, l]) => l.map(n => [n, k])));
// A few towns have more than one picture, and show the next one each time you come back.
export const TURNS = { 'Patch and Darn': Array.from({ length: 14 }, (_, n) => `town-patch-${n + 1}`), 'Sensible Shoes': [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `town-shingle-${n}`), 'Inkwell': [1, 2, 3].map(n => `town-press-${n}`), 'Ticket Hall': [1, 2, 3, 4].map(n => `town-sheds-${n}`), 'Long Table': [1, 2, 3, 4].map(n => `town-table-${n}`), 'Cave Canem': [1, 2, 3].map(n => `town-dog-${n}`), 'High Noon': [1, 2, 3, 4, 5].map(n => `town-noon-${n}`), 'Number One': [1, 2, 3, 4].map(n => `town-one-${n}`), 'Scorch Marks': [1, 2, 3, 4].map(n => `town-scorch-${n}`), 'Powder Flats': [1, 2, 3, 4, 5, 6].map(n => `town-grove-${n}`), 'Toast Rack': [1, 2, 3, 4, 5, 6].map(n => `town-toast-${n}`), 'Guided Tour': [1, 2, 3, 4, 5].map(n => `town-stall-${n}`), 'Boot Scraper': [1, 2, 3, 4, 5, 6, 7, 8].map(n => `town-mud-${n}`), 'Walnut Shore': [1, 2, 3, 4, 5, 6, 7, 8].map(n => `town-orchard-${n}`), Greasepaint: [1, 2, 3, 4, 5].map(n => `town-pigment-${n}`), Pennyweight: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `town-seafarm-${n}`), 'Safe Harbour': [1, 2, 3, 4].map(n => `town-boatyard-${n}`), Curtsey: [1, 2, 3, 4, 5, 6, 7, 8].map(n => `town-cottage-${n}`), 'Building Blocks': [1, 2, 3, 4, 5, 6, 7].map(n => `town-brick-${n}`), Drizzle: [1, 2, 3, 4, 5, 6, 7].map(n => `town-coats-${n}`), 'Mitten Harbour': ['town-gloves'], 'Fish Friday': [1, 2, 3, 4, 5, 6, 7].map(n => `town-barn-${n}`), 'Found You': [1, 2, 3, 4, 5].map(n => `town-library-${n}`), Proof: [1, 2, 3, 4, 5].map(n => `town-hall-${n}`), 'Saltmarsh Field': ['town-geese', 'town-geese-2', 'town-geese-3'], 'Hay Bales': ['town-bales', 'town-bales-2', 'town-bales-3', 'town-bales-4'], 'Steady On': ['town-cafe', 'town-cafe-2'] };
export function portPic(system, at, st, body, visit = 0) {
  const turn = st.ground && TURNS[st.name]; if (turn) return { name: turn[visit % turn.length], flip: false };
  const n = hashText('port' + system) + at, flip = hashText('way' + st.name) % 2 === 1, type = body?.type || 'rock';
  const own = SET[st.name]; if (own && st.ground) return own.startsWith('land-') ? { name: own, station: 'reef', flip } : { name: own, flip };
  if (st.ground) return type === 'gas' || type === 'lava' || n % 4 === 1 ? { name: 'station-legs', flip } : n % 4 !== 3 ? { name: PORTS[type][(n >>> 2) % PORTS[type].length], flip } : { name: `land-${type}`, station: 'reef', flip };
  const all = [...STATIONS, 'pier', ...(type === 'ocean' ? ['planet'] : [])], mine = OWN_STATIONS[st.name], s = mine ? mine[visit % mine.length] : own || all[n % all.length]; return s === 'pier' || s === 'planet' ? { name: `station-${s}`, flip } : { name: `space-${type}`, station: s, world: worldOf(body) || 'rock', flip };
}
// What a place looks like today, in a word, if it is one of those that change. Nothing if it always looks the same.
export const lookNow = (st, visit = 0) => { const l = st.ground ? TURNS[st.name] : OWN_STATIONS[st.name]; return l?.length > 1 ? l[visit % l.length] : ''; };
export const TOWNSFOLK = 36;
export function lookOf(who) {
  if (PEOPLE.includes(who)) return { kind: 'human', i: PEOPLE.indexOf(who), files: [who] };
  const kind = kindOf(who); if (kind === 'human') { const n = TOWN[who] ?? hashText('clay' + who) % TOWNSFOLK; return { kind, i: n, files: [`town${n}`] }; }
  if (kind !== 'frog' && kind !== 'telly') return null;
  const list = kind === 'frog' ? FROGS : TELLIES, i = list.includes(who) ? list.indexOf(who) : hashText('clay' + who) % list.length;
  return { kind, i, files: MOVES.includes(i) && kind === 'frog' ? Array.from({ length: POSES }, (_, n) => `frog${i}-${n}`) : [`${kind === 'frog' ? 'frog' : 'tv'}${i}`] };
}
