import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import * as K from '../js/keepsakes.mjs'; import * as R from '../js/rules.mjs'; import { LOCAL } from '../js/local.mjs'; import { SCENES } from '../js/story.mjs';
test('every special job leaves one keepsake, with a shape to draw', () => {
  const art = readFileSync(new URL('../js/shelf-art.mjs', import.meta.url), 'utf8'), names = new Set(); assert.deepEqual(Object.keys(K.KEEPSAKES).sort(), LOCAL.map(j => j.id).sort());
  for (const [name, shape, colour, words] of [...Object.values(K.KEEPSAKES), ...K.STORY.map(s => s[1])]) { assert.ok(name.length <= 26 && words.length <= 120, name); assert.ok(!names.has(name), name); names.add(name); assert.match(colour, /^#[0-9a-f]{6}$/); assert.match(art, new RegExp(`\\b${shape}: c =>`), shape); }
});
test('the shelf fills from what has already been done', () => {
  const g = R.newGame(); assert.equal(K.shelf(g).length, 0); g.locals = { tea: 1, chess: 2 }; g.story.step = 3; assert.deepEqual(K.shelf(g).map(k => k.id), ['s2', 's3', 'tea', 'chess']); g.story.end = 'The Open Road'; for (const j of LOCAL) g.locals[j.id] = 1; assert.equal(K.shelf(g).length, LOCAL.length + K.STORY.length); assert.equal(K.fromStory(99).name, 'The third cup'); assert.ok(!K.fromStory(1));
});
test('each scene has a footnote, hung on a page that exists', () => { for (const s of SCENES) { assert.ok(s.footnote[0] < s.pages.length, s.id); assert.ok(s.footnote[1].length <= 300); } });
