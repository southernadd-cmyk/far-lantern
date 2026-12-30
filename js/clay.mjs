// Which clay model somebody wears. The ten named frog folk and ten TV-heads each have their own; a stranger always borrows the same one.
import { hashText } from './galaxy.mjs'; import { FROGS, TELLIES, kindOf } from './folk.mjs';
const MOVES = [5, 8, 9]; // these frogs were made in four poses
export const POSES = 4;
export const PEOPLE = ['ottoline', 'pim', 'stamp', 'bram', 'tuppence', 'halloway', 'glazier', 'mina', 'sable']; // from the long story
export function lookOf(who) {
  if (PEOPLE.includes(who)) return { kind: 'human', i: PEOPLE.indexOf(who), files: [who] };
  const kind = kindOf(who); if (kind !== 'frog' && kind !== 'telly') return null;
  const list = kind === 'frog' ? FROGS : TELLIES, i = list.includes(who) ? list.indexOf(who) : hashText('clay' + who) % list.length;
  return { kind, i, files: MOVES.includes(i) && kind === 'frog' ? Array.from({ length: POSES }, (_, n) => `frog${i}-${n}`) : [`${kind === 'frog' ? 'frog' : 'tv'}${i}`] };
}
