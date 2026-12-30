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
  'Nan Whitlow': 9, 'Matron Sill': 9, 'Agnes Thrupp': 9, 'Ma Horner': 9, 'Perpetua Rudge': 9, 'Dorcas Snell': 9,
  'The Widow Pike': 10, 'Augusta Penn': 10, 'Iris Pellow': 10, 'Nanny Cobb': 10, 'Lavinia Rapp': 10, 'Constant Wick': 10,
  'Greta Fallow': 11, 'Aurelia Vane': 11,
  'Clementine Fuss': 12, 'Nurse Amberley': 12,
  'Percy Damp': 13, 'Dr Hale Tempest': 13,
  'Ember Tallis': 14, 'Dr Ulla Frost': 14, 'Marigold Stook': 14,
  'Yusra Holm': 15, 'Nettie Darnell': 15, 'Queenie Marsh': 15,
  'Bettina Crane': 16, 'Constance Peg': 16, 'Hester Quill': 16,
  'Cosmo Tarn': 17, 'Philippa Vast': 17,
  'Femi Larkspur': 18, 'Una Clay': 18, 'Beatrix Crumb': 18,
  'Ama Penhallow': 19, 'Isolde Marl': 19,
  'Hetty Dorn': 20, 'Prudence Early': 20,
  'Posy Gander': 21, 'Coral Bask': 21,
  'Ottavia Brill': 22, 'Mabel Tring': 22, 'Winifred Label': 22,
  'Barnaby Loft': 23, 'Peregrine Zest': 23,
  'Jory Flint': 24, 'Wilf Cinder': 24,
  'Sol Winkle': 25, 'Pip Sorrel': 25,
  'Milo Quist': 26, 'Rufus Prior': 26,
  'Gideon Ash': 27, 'Ambrose Cogg': 27, 'Sergeant Bly': 27,
};
export const TOWNSFOLK = 28;
export function lookOf(who) {
  if (PEOPLE.includes(who)) return { kind: 'human', i: PEOPLE.indexOf(who), files: [who] };
  const kind = kindOf(who); if (kind === 'human') { const n = TOWN[who] ?? hashText('clay' + who) % TOWNSFOLK; return { kind, i: n, files: [`town${n}`] }; }
  if (kind !== 'frog' && kind !== 'telly') return null;
  const list = kind === 'frog' ? FROGS : TELLIES, i = list.includes(who) ? list.indexOf(who) : hashText('clay' + who) % list.length;
  return { kind, i, files: MOVES.includes(i) && kind === 'frog' ? Array.from({ length: POSES }, (_, n) => `frog${i}-${n}`) : [`${kind === 'frog' ? 'frog' : 'tv'}${i}`] };
}
