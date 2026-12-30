// Places look a little different each time you come back. Somebody ought to say so. Usually it is you, and usually nobody agrees.
import { rng, hash } from './galaxy.mjs';
// Said anywhere.
export const LINES = [
  'You are sure this looked different before. Nobody else seems to think so.',
  'Something has changed. You ask. "No," they say, a little quickly.',
  'It was not like this last time. It was very much not like this.',
  'You could swear that used to be on the left.',
  'Either they have moved everything, or you have been away too long. They say it is you.',
  'You check the name on the sign. It is the right place. You check the sign again.',
  '"Have you done something with it?" you ask. "It has always been like this," they say, wiping off wet paint.',
  'It looked different before. You decide not to bring it up. It is their home, after all.',
  'You remember it another way round. You have been wrong before, but not usually about a whole town\'s worth of things.',
  'They have had the decorators in. They have had the decorators in quite hard.',
  'You were here not long ago, and it was somewhere else. It was here, but it was somewhere else.',
  'A man tells you nothing has changed here in four hundred years. There is dust in his hair.',
  'It is just as you remember it, apart from all of it.',
  'You have a drawing of this place from last time. You turn it upside down. It does not help.',
  'Something is different. You try to work out what, and give up at everything.',
  '"It was like this when I got here," says somebody, who has plainly been here for years.',
  'Did it always look like that? You are told that it did. You are told by three people, at the same time.',
  'You compliment them on the changes. "What changes?" they say. It goes very quiet.',
  'Last time, you left your hat on a hook by the door. There is your hat. There is no door.',
  'They have tidied up. You liked it better before, but you say how nice it is.',
  'You would like it noted that it did not look like this last time. Nobody has a pen.',
  'You feel sure you would have remembered this.',
  'This is the same place. The paperwork is quite firm about it.',
  'The postcard shows it as it was. The man selling the postcards says the camera was new.',
  'You ask if they have rebuilt. "Rebuilt what?" they say, and look worried, and go to check.',
  'You have the odd feeling that it was hurriedly put back just before you came round the corner.',
  'Space plays tricks on the eyes. It has never played one this big.',
  'It has changed since you were here. "So have you," they say, which seems uncalled for.',
  'There is a word for the feeling that you have been somewhere before. This is the other one.',
  'You close your eyes and open them again. No. Still different.',
  'You mention that it looks different. They are delighted. Nobody else has noticed, they say, and it took weeks.',
  'You mention that it looks different. They have been told about you.',
  'It is a different shape. You are almost certain that it used to be a shape you liked less.',
  'A small child agrees with you that it was not like this. The child is sent indoors.',
  'Somebody has moved the whole place slightly to look for something. They have not found it.',
  'The guidebook says it is unchanged. The guidebook has a loose page tucked in, saying SORRY.',
  'You make a note in the log: looks different. The note above it says the same thing.',
  'You wonder if this is a different place with the same name. They wonder if you are a different pilot.',
  'It was all perfectly good before. That has never stopped anybody.',
  'You ask where the old one went. "Which old one?" they say. So there has been more than one.',
  'There is a notice up. It says NOTHING HAS BEEN MOVED. It was not there last time.',
  'You point at a thing that was not there before. They look at it for some time. "Hm," they say.',
  'You remember more of it. Or less of it. You do not remember this of it.',
  'They say it is the light. It would have to have been a great deal of light.',
];
// Said only of towns, and only of stations.
export const GROUND = [
  'You are sure there used to be a street here. The street is sure there used to be a you.',
  'The whole town seems to have shuffled along a bit. Perhaps somebody wanted to sit down.',
  'You go to the house you remember, and it is a different house. They give you tea anyway.',
  'You ask the way. "It is where it was," they say. It is not.',
  'It all looked different before. "That was the back," says a woman with a basket.',
  'They have turned the town round, to wear it evenly.',
];
export const SPACE = [
  'It was another shape the last time you docked. The harbour master says that they all say that.',
  'You are fairly sure that you left by a door which is no longer on this station.',
  'Your chart has a little drawing of the station on it. It is a drawing of some other station.',
  'It has been rebuilt since you left. It is hoped that you did not leave anything in the old one.',
  'You flew round it twice, to be sure. It got no more familiar from behind.',
  'The dock was on the other side. They have moved it, or you have. Both of you apologise.',
];
// Some places have an explanation of their own. It is always the first thing they say.
export const OWN = {
  'Tidewater': 'It looked different before. It has been mended so often that only the dust is original.',
  'Lost Umbrella': 'It looked different before. There is a breeze some mornings, and eleven thousand umbrellas.',
  'The Dairy': 'You are sure it was a different goat. "They take turns," says the farmer.',
  'Loose Thread': 'It was a different knot last time. They undid it to see how it worked, and then had to do another.',
  'Tangle': 'It was a different muddle last time. They are getting better at it.',
  'Seven Kettle': 'It looked different before. This is the next shift. They have brought their own kettles.',
  'Fold and Flock': 'It looked different before. It has been sheared since then, and has grown back crossly.',
  'Patchwork': 'It looked different before. Another ship has retired, and they have found it a corner.',
  "Reader's Rest": 'It looked different before. That one is out on loan. It is due back on Tuesday.',
  'Sorting Office': 'It looked different before. The old one was posted somewhere by mistake. They are expecting it back.',
  'Clockmaker': 'It looked different before. They took it apart to see how it worked, and have some pieces over.',
  'Patch and Darn': 'It looked different before. They have let it out at the sides.',
  'Building Blocks': 'It looked different before. It fell down, and this is how it landed.',
  'Inkwell': 'It looked different before. This is the second edition. They have corrected a chimney.',
  'Long Table': 'It looked different before. Somebody asked for the salt, and everything had to be passed along.',
  'Ticket Hall': 'It looked different before. That one left at four. This is the four fifteen.',
  'Sensible Shoes': 'It looked different before. The beach has been put back by the tide, which was not concentrating.',
  'Cave Canem': 'You are sure that was a different dog. The dog is sure that you are a different postman.',
  'Curtsey': 'It looked different before. It is only being polite. It got up when you came in.',
  'Proof': 'You say that it looked different before. "Can you prove that?" they ask, all at once, reaching for chalk.',
  'Found You': 'It looked different before. It had been hiding.',
  'Hay Bales': 'It looked different before. Somebody has gone through it, looking for a needle.',
  'Drizzle': 'It looked different before. It may have run a little in the wet.',
  'Greasepaint': 'It looked different before. This is its other costume.',
  'High Noon': 'It looked different before. There was a shadow, once. People still talk about it.',
  'Guided Tour': 'It looked different before. That was last season\'s tour. The history has been brought up to date.',
};
const shuffled = (list, seed) => { const l = [...list], r = rng(hash(seed, 77)); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
// Call on arriving. Says nothing the first time, or if the place looks as it did. After that it speaks up at a place's first change, and then every other time.
// Each saved game goes through all the lines in an order of its own before it hears one again.
export function noticed(g, key, name, look, ground) {
  const l = g.looks ||= {}, was = l[key]; if (was?.look === look) return ''; l[key] = { look, n: (was?.n ?? -1) + 1 }; if (!was || l[key].n % 2 === 0) return '';
  if (l[key].n === 1 && OWN[name]) return OWN[name]; const said = g.said ||= [], pool = shuffled([...LINES, ...GROUND, ...SPACE], g.seed), fits = pool.filter(t => !(ground ? SPACE : GROUND).includes(t)), id = t => [...LINES, ...GROUND, ...SPACE].indexOf(t);
  let t = fits.find(x => !said.includes(id(x))); if (!t) { const last = said.slice(-12); g.said = [...last]; t = fits.find(x => !last.includes(id(x))); } g.said.push(id(t)); return t;
}
