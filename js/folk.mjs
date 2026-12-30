// Who is who among the peoples of the lanes. Anyone not listed is human.
import { hashText } from './galaxy.mjs';
export const FROGS = ['Bogwin Plop', 'Marsha Lilypad', 'Old Croaker', 'Reedy Blotch', 'Dame Puddle', 'Tad Mossop', 'Glum Fenwick', 'Wartley Spry', 'Newt Barrow', 'Sedge Hopkin'];
export const TELLIES = ['Channel Nine', 'Aunty Static', 'Vera Tube', 'Dial Hobbs', 'Rerun Joe', 'Signa Flicker', 'Knobs McGee', 'Test Card Tilda', 'Bunny Ayres', 'Late Night Len'];
// Visitors from further out, and the model each one wears.
export const FAR = { 'Captain Ribbit': 'suitFrog', 'Honey Buzzwell': 'suitBee', 'Flora Pinkerton': 'suitFlamingo', 'Gloop': 'gloopBig', 'Little Gloop': 'gloopSmall', 'The Long Gloop': 'gloopTall' };
export const kindOf = who => FAR[who] ? 'far' : FROGS.includes(who) ? 'frog' : TELLIES.includes(who) ? 'telly' : who.startsWith('dealer ') ? ['frog', 'telly', 'human'][hashText(who) % 3] : 'human';
export const about = who => ({ frog: `${who} is one of the frog folk. `, telly: `${who} is a TV-head. `, far: `${who} has come a very long way. ` })[kindOf(who)] || '';
