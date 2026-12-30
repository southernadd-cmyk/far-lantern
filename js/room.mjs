// The painted rooms: a clay picture filling the stage, with light, dust and small moving things drawn on top.
// Every place below is in the picture's own terms, 768 across, so it stays put however the picture is trimmed.
import { lookOf, CLAY_SHIPS, WORLDS } from './clay.mjs'; import { hashText } from './galaxy.mjs'; import { createSail } from './sail.mjs';
const WIDE = 768, FIRE = '#ff9a3c', LAMP = '#ffc873', COLD = '#cfe6ff';
// fy: which part to keep when a wide screen trims the top and bottom, 0 the top and 1 the bottom.
export const ROOMS = {
  'market-farm': { fy: .25, lights: [[104, 78, 70, LAMP], [261, 98, 80, LAMP], [458, 74, 70, LAMP], [571, 120, 85, LAMP]], dust: ['#e9f7b0', 14] },
  'market-mine': { fy: .62, lights: [[180, 90, 190, LAMP]], dust: ['#ffdf9a', 26] },
  'market-works': { fy: .55, lights: [[250, 285, 120, FIRE, 1], [625, 272, 130, FIRE, 1]], dust: ['#ffb45e', 16, -1] },
  'market-science': { fy: .72, lights: [[405, 80, 190, COLD]], dust: ['#ffffff', 18] },
  'market-port': { fy: .5, lights: [[50, 155, 75], [127, 155, 60], [214, 165, 50], [250, 176, 40], [529, 180, 45], [604, 182, 55], [709, 167, 80]].map(l => [...l, LAMP]), dust: ['#ffd999', 10] },
  'market-outpost': { fy: .08, lights: [[418, 120, 150, LAMP]], dust: ['#ffffff', 30, 2] },
  shipyard: { fy: .62, lights: [[330, 30, 190, LAMP]], dust: ['#ffd999', 16] },
  gear: { fy: .74, lights: [[414, 66, 240, '#eaf6d8']], dust: ['#fff3cf', 8] },
  cabin: { fy: .2, high: 502, lights: [[232, 60, 170, COLD]], dust: ['#dff0ff', 12] },
  standing: { fy: .4, lights: [[384, 30, 260, '#dfe9cf']], dust: ['#f4f0d0', 16], arms: true },
  // Outside. ship: the middle of the square your own ship is drawn in, and how big it is; how: the way it hangs there.
  'station-pier': { fy: .3, high: 467, ship: [505, 130, 250], how: 'hover', lights: [[595, 38, 170, '#9fe6e6'], [257, 185, 60, '#6fb6ff']], dust: ['#cfe8ea', 22] },
  'station-legs': { fy: .8, high: 461, ship: [592, 345, 250], how: 'park', lights: [[664, 205, 80, '#8fe0c0']], dust: ['#e8d8c0', 16] },
  'station-planet': { fy: .22, ship: [430, 108, 190], how: 'hover', lights: [[150, 165, 150, '#7fd0ff']], dust: ['#e8d8c0', 18] },
  // Skies for the clay stations, one for each kind of world. place: the station and your ship are set out to suit the size of the screen.
  ...Object.fromEntries(WORLDS.map(k => [`space-${k}`, { pic: `sky-${k}`, fy: .18, place: 'space', how: 'hover', lights: [[190, 160, 230, '#bfe0ea']], dust: ['#e6eef0', 18] }])),
  'land-bushes': { fy: .62, place: 'land', how: 'park', lights: [[330, 122, 130, LAMP]], dust: ['#f0e2c4', 18] },
  'land-volcano': { fy: .5, place: 'land', how: 'park', lights: [[250, 170, 90, FIRE], [510, 190, 90, FIRE]], dust: ['#f0d2c4', 18] },
  'town-hill': { fy: .42, ship: [560, 292, 355], how: 'park', lights: [[390, 230, 190, LAMP]], dust: ['#f0e2c4', 16] },
  'town-rocks': { fy: .62, ship: [560, 338, 355], how: 'park', lights: [[400, 270, 170, LAMP]], dust: ['#f0e2c4', 16] },
  'town-castles': { fy: .62, ship: [625, 335, 355], how: 'park', lights: [[390, 270, 210, LAMP]], dust: ['#f0d2c4', 16] },
  'town-candy': { fy: .62, ship: [330, 339, 355], how: 'park', lights: [[390, 280, 200, LAMP]], dust: ['#f0d2c4', 16] },
  'town-red': { fy: .6, ship: [400, 335, 355], how: 'park', lights: [[400, 230, 200, LAMP]], dust: ['#f0e2c4', 16] },
  'land-pink': { fy: .6, place: 'land', how: 'park', lights: [[370, 215, 130, COLD]], dust: ['#f0d2c4', 18] },
  'town-light': { fy: .5, ship: [360, 303, 355], how: 'park', lights: [[590, 215, 150, LAMP], [215, 235, 110, LAMP]], dust: ['#f0e2c4', 16] },
  'orbit-green': { fy: .3, sail: true, lights: [], dust: ['#e6eef0', 10] },
  'town-moons': { fy: .85, ship: [395, 403, 334], how: 'park', lights: [[385, 270, 170, COLD]], dust: ['#f0d2c4', 16] },
  'land-pebbles': { fy: .7, place: 'land', how: 'park', lights: [[480, 115, 120, LAMP]], dust: ['#f0d2c4', 18] },
  'land-mushrooms': { fy: .62, place: 'land', how: 'park', lights: [[380, 200, 140, COLD]], dust: ['#f0e2c4', 18] },
  'town-reef': { fy: .7, ship: [330, 357, 355], how: 'park', lights: [[446, 255, 90, FIRE], [320, 205, 120, COLD]], dust: ['#f0d2c4', 16] },
  'town-yellow': { fy: .85, ship: [400, 400, 345], how: 'park', lights: [[368, 215, 150, LAMP]], dust: ['#f0e2c4', 16] },
  'town-pools': { fy: .72, ship: [350, 361, 355], how: 'park', lights: [[395, 205, 140, COLD], [580, 200, 110, LAMP]], dust: ['#f0d2c4', 16] },
  'town-street': { fy: .62, ship: [395, 341, 355], how: 'park', lights: [[330, 330, 130, LAMP], [520, 320, 120, LAMP]], dust: ['#f0d2c4', 16] },
  'town-towers': { fy: .34, ship: [425, 274, 345], how: 'park', lights: [[410, 220, 170, LAMP]], dust: ['#f0d2c4', 16] },
  'town-works': { fy: .72, ship: [560, 365, 345], how: 'park', lights: [[330, 385, 120, LAMP], [480, 380, 120, LAMP]], dust: ['#f0d2c4', 16] },
  'town-pipes': { fy: .76, ship: [560, 373, 345], how: 'park', lights: [[375, 370, 130, LAMP], [620, 400, 100, LAMP]], dust: ['#f0d2c4', 16] },
  'town-grey': { fy: .42, ship: [440, 293, 345], how: 'park', lights: [[340, 150, 190, LAMP]], dust: ['#f0e2c4', 16] },
  'town-moor': { fy: .5, ship: [330, 313, 345], how: 'park', lights: [[320, 270, 170, LAMP]], dust: ['#e6eef0', 16] },
  'town-geese': { fy: .72, ship: [405, 373, 319], how: 'park', lights: [], dust: ['#f0e2c4', 16] },
  'town-geese-2': { fy: .33, ship: [428, 264, 312], how: 'park', lights: [], dust: ['#f0e2c4', 16] },
  'town-geese-3': { fy: .66, ship: [425, 372, 270], how: 'park', lights: [], dust: ['#f0e2c4', 16] },
  'town-bales': { fy: .6, ship: [500, 336, 355], how: 'park', lights: [], dust: ['#f0e2c4', 16] },
  'town-bales-2': { fy: .66, ship: [520, 362, 300], how: 'park', lights: [], dust: ['#f0e2c4', 16] },
  'town-bales-3': { fy: .6, ship: [385, 316, 355], how: 'park', lights: [], dust: ['#f0e2c4', 16] },
  'town-bales-4': { fy: .6, ship: [622, 329, 345], how: 'park', lights: [], dust: ['#f0e2c4', 16] },
  'town-library-1': { fy: .7, ship: [190, 358, 355], how: 'park', lights: [], dust: ['#e6eef0', 14] },
  'town-library-2': { fy: .78, ship: [575, 388, 320], how: 'park', lights: [], dust: ['#e6eef0', 14] },
  'town-library-3': { fy: .74, ship: [384, 378, 320], how: 'park', lights: [], dust: ['#e6eef0', 14] },
  'town-library-4': { fy: .72, ship: [205, 366, 355], how: 'park', lights: [], dust: ['#e6eef0', 14] },
  'town-library-5': { fy: .76, ship: [610, 380, 334], how: 'park', lights: [], dust: ['#e6eef0', 14] },
  'town-barn-1': { fy: .72, ship: [205, 375, 312], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-barn-2': { fy: .74, ship: [500, 378, 320], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-barn-3': { fy: .68, ship: [600, 363, 320], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-barn-4': { fy: .58, ship: [440, 340, 312], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-barn-5': { fy: .62, ship: [235, 349, 312], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-barn-6': { fy: .5, ship: [400, 319, 320], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-barn-7': { fy: .66, ship: [639, 358, 320], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-cottage-1': { fy: .85, ship: [640, 395, 312], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-cottage-2': { fy: .6, ship: [400, 342, 312], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-cottage-3': { fy: .72, ship: [440, 370, 320], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-cottage-4': { fy: .6, ship: [395, 340, 320], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-cottage-5': { fy: .62, ship: [305, 347, 320], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-cottage-6': { fy: .68, ship: [450, 363, 320], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-cottage-7': { fy: .6, ship: [410, 335, 345], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-brick-1': { fy: .86, ship: [398, 402, 312], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-brick-2': { fy: .74, ship: [570, 375, 320], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-cottage-8': { fy: .62, ship: [395, 347, 320], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-gloves': { fy: .72, lights: [], dust: ['#dfeaf0', 12] },
  'town-coats-1': { fy: .9, ship: [440, 418, 319], how: 'park', lights: [], dust: ['#dfeaf0', 14] },
  'town-coats-2': { fy: .62, ship: [235, 350, 312], how: 'park', lights: [], dust: ['#dfeaf0', 14] },
  'town-coats-3': { fy: .62, ship: [440, 347, 320], how: 'park', lights: [], dust: ['#dfeaf0', 14] },
  'town-coats-4': { fy: .64, ship: [370, 355, 312], how: 'park', lights: [], dust: ['#dfeaf0', 14] },
  'town-coats-5': { fy: .62, ship: [290, 350, 312], how: 'park', lights: [], dust: ['#dfeaf0', 14] },
  'town-coats-6': { fy: .74, ship: [170, 378, 320], how: 'park', lights: [], dust: ['#dfeaf0', 14] },
  'town-coats-7': { fy: .8, ship: [625, 395, 312], how: 'park', lights: [], dust: ['#dfeaf0', 14] },
  'town-seafarm-1': { fy: .75, ship: [500, 370, 320], how: 'hover', lights: [], dust: ['#dfeaf0', 14] },
  'town-seafarm-2': { fy: .62, ship: [160, 350, 312], how: 'hover', lights: [], dust: ['#dfeaf0', 14] },
  'town-seafarm-3': { fy: .7, ship: [395, 322, 230], how: 'hover', lights: [], dust: ['#dfeaf0', 14] },
  'town-seafarm-4': { fy: .8, ship: [590, 395, 312], how: 'hover', lights: [], dust: ['#dfeaf0', 14] },
  'town-seafarm-5': { fy: .66, ship: [565, 355, 312], how: 'hover', lights: [], dust: ['#dfeaf0', 14] },
  'town-seafarm-6': { fy: .78, ship: [560, 390, 312], how: 'hover', lights: [], dust: ['#dfeaf0', 14] },
  'town-seafarm-7': { fy: .5, ship: [139, 293, 345], how: 'hover', lights: [], dust: ['#dfeaf0', 14] },
  'town-seafarm-8': { fy: .3, ship: [642, 271, 312], how: 'hover', lights: [], dust: ['#dfeaf0', 14] },
  'town-seafarm-9': { fy: .68, ship: [640, 365, 312], how: 'hover', lights: [], dust: ['#dfeaf0', 14] },
  'town-boatyard-1': { fy: .74, ship: [200, 380, 319], how: 'park', lights: [], dust: ['#dfeaf0', 14] },
  'town-boatyard-2': { fy: .74, ship: [370, 380, 312], how: 'park', lights: [], dust: ['#dfeaf0', 14] },
  'town-boatyard-3': { fy: .7, ship: [510, 370, 312], how: 'park', lights: [], dust: ['#dfeaf0', 14] },
  'town-boatyard-4': { fy: .72, ship: [240, 375, 312], how: 'park', lights: [], dust: ['#dfeaf0', 14] },
  'town-orchard-1': { fy: .72, ship: [560, 375, 312], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-orchard-2': { fy: .6, ship: [190, 346, 300], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-orchard-3': { fy: .62, ship: [400, 348, 320], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-orchard-4': { fy: .75, ship: [330, 382, 312], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-orchard-5': { fy: .62, ship: [400, 348, 320], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-orchard-6': { fy: .58, ship: [560, 338, 320], how: 'hover', lights: [], dust: ['#f0e2c4', 14] },
  'town-orchard-7': { fy: .66, ship: [385, 358, 320], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-orchard-8': { fy: .64, ship: [350, 353, 320], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-pigment-1': { fy: .55, ship: [625, 333, 312], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-pigment-2': { fy: .5, ship: [570, 319, 320], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-pigment-3': { fy: .58, ship: [440, 338, 320], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-pigment-4': { fy: .4, ship: [365, 295, 312], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-pigment-5': { fy: .6, ship: [500, 345, 312], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-mud-1': { fy: .35, ship: [420, 281, 320], how: 'park', lights: [], dust: ['#f0d2c4', 14] },
  'town-mud-2': { fy: .4, ship: [370, 295, 312], how: 'park', lights: [], dust: ['#f0d2c4', 14] },
  'town-mud-3': { fy: .4, ship: [290, 292, 312], how: 'park', lights: [], dust: ['#f0d2c4', 14] },
  'town-mud-4': { fy: .4, ship: [520, 295, 312], how: 'park', lights: [], dust: ['#f0d2c4', 14] },
  'town-mud-5': { fy: .4, ship: [545, 295, 312], how: 'park', lights: [], dust: ['#f0d2c4', 14] },
  'town-mud-6': { fy: .5, ship: [545, 312, 312], how: 'park', lights: [], dust: ['#f0d2c4', 14] },
  'town-mud-7': { fy: .5, ship: [425, 310, 320], how: 'park', lights: [], dust: ['#f0d2c4', 14] },
  'town-mud-8': { fy: .45, ship: [400, 308, 312], how: 'park', lights: [], dust: ['#f0d2c4', 14] },
  'town-brick-3': { fy: .7, ship: [560, 365, 319], how: 'park', lights: [], dust: ['#f0d2c4', 14] },
  'town-brick-4': { fy: .62, ship: [150, 347, 319], how: 'park', lights: [], dust: ['#f0d2c4', 14] },
  'town-brick-5': { fy: .74, ship: [545, 377, 319], how: 'park', lights: [], dust: ['#f0d2c4', 14] },
  'town-brick-6': { fy: .7, ship: [185, 367, 319], how: 'park', lights: [], dust: ['#f0d2c4', 14] },
  'town-brick-7': { fy: .8, ship: [610, 387, 319], how: 'park', lights: [], dust: ['#f0d2c4', 14] },
  'town-hall-1': { fy: .8, ship: [610, 393, 319], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-hall-2': { fy: .86, ship: [245, 408, 319], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-hall-3': { fy: .84, ship: [570, 403, 319], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-hall-4': { fy: .86, ship: [590, 408, 319], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-hall-5': { fy: .8, ship: [620, 393, 319], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-stall-1': { fy: .76, ship: [430, 383, 319], how: 'park', lights: [], dust: ['#ffdf9a', 14] },
  'town-stall-2': { fy: .62, ship: [525, 350, 312], how: 'park', lights: [], dust: ['#ffdf9a', 14] },
  'town-stall-3': { fy: .68, ship: [240, 363, 319], how: 'park', lights: [], dust: ['#ffdf9a', 14] },
  'town-stall-4': { fy: .72, ship: [240, 373, 319], how: 'park', lights: [], dust: ['#ffdf9a', 14] },
  'town-stall-5': { fy: .66, ship: [400, 359, 319], how: 'park', lights: [], dust: ['#ffdf9a', 14] },
  'town-toast-1': { fy: .45, ship: [410, 297, 319], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-toast-2': { fy: .4, ship: [440, 285, 319], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-toast-3': { fy: .25, ship: [400, 150, 319], how: 'hover', lights: [], dust: ['#f0e2c4', 14] },
  'town-toast-4': { fy: .5, ship: [330, 317, 319], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-toast-5': { fy: .4, ship: [370, 294, 319], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-toast-6': { fy: .85, ship: [150, 405, 319], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-dog-1': { fy: .62, ship: [668, 366, 240], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-dog-2': { fy: .75, ship: [382, 400, 230], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-dog-3': { fy: .5, ship: [640, 338, 245], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-noon-1': { fy: .7, ship: [380, 376, 300], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-noon-2': { fy: .66, ship: [390, 367, 300], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-noon-3': { fy: .7, ship: [330, 376, 300], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-noon-4': { fy: .62, ship: [480, 357, 300], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-noon-5': { fy: .7, ship: [400, 376, 300], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-one-1': { fy: .06, ship: [600, 150, 290], how: 'hover', lights: [], dust: ['#f0e2c4', 14] },
  'town-one-2': { fy: .15, ship: [600, 140, 290], how: 'hover', lights: [], dust: ['#f0e2c4', 14] },
  'town-one-3': { fy: .1, ship: [610, 150, 290], how: 'hover', lights: [], dust: ['#f0e2c4', 14] },
  'town-one-4': { fy: .2, ship: [570, 150, 290], how: 'hover', lights: [], dust: ['#f0e2c4', 14] },
  'town-scorch-1': { fy: .7, ship: [390, 376, 310], how: 'park', lights: [], dust: ['#8d9aa3', 14] },
  'town-scorch-2': { fy: .7, ship: [390, 376, 310], how: 'park', lights: [], dust: ['#8d9aa3', 14] },
  'town-scorch-3': { fy: .6, ship: [385, 350, 310], how: 'park', lights: [], dust: ['#8d9aa3', 14] },
  'town-scorch-4': { fy: .7, ship: [385, 376, 310], how: 'park', lights: [], dust: ['#8d9aa3', 14] },
  'town-grove-1': { fy: .7, ship: [430, 376, 310], how: 'park', lights: [], dust: ['#f3dc8c', 14] },
  'town-grove-2': { fy: .6, ship: [540, 350, 310], how: 'park', lights: [], dust: ['#f3dc8c', 14] },
  'town-grove-3': { fy: .6, ship: [385, 350, 310], how: 'park', lights: [], dust: ['#f3dc8c', 14] },
  'town-grove-4': { fy: .75, ship: [560, 388, 300], how: 'park', lights: [], dust: ['#f3dc8c', 14] },
  'town-grove-5': { fy: .72, ship: [330, 380, 300], how: 'park', lights: [], dust: ['#f3dc8c', 14] },
  'town-grove-6': { fy: .7, ship: [370, 376, 310], how: 'park', lights: [], dust: ['#f3dc8c', 14] },
  'town-table-1': { fy: 0.4, ship: [400, 190, 280], how: 'park', lights: [], dust: ['#e9b98a', 14] },
  'town-table-2': { fy: 0.3, ship: [530, 275, 230], how: 'park', lights: [], dust: ['#ffd9a0', 14] },
  'town-table-3': { fy: 0.35, ship: [610, 160, 260], how: 'hover', lights: [], dust: ['#e8d8c0', 14] },
  'town-table-4': { fy: 0.5, ship: [440, 288, 270], how: 'park', lights: [], dust: ['#ffb27a', 14] },
  'town-press-1': { fy: 0.7, ship: [590, 372, 240], how: 'park', lights: [], dust: ['#cfd6d2', 14] },
  'town-press-2': { fy: 0.15, ship: [670, 105, 215], how: 'hover', lights: [], dust: ['#e8d8c0', 14] },
  'town-press-3': { fy: 0.45, ship: [490, 235, 280], how: 'park', lights: [], dust: ['#cfd6d2', 14] },
  'town-sheds-1': { fy: 0.65, ship: [345, 325, 250], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-sheds-2': { fy: 0.95, ship: [385, 440, 270], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-sheds-3': { fy: 0.85, ship: [400, 420, 250], how: 'park', lights: [], dust: ['#f0e2c4', 14] },
  'town-sheds-4': { fy: 0.9, ship: [140, 425, 250], how: 'park', lights: [], dust: ['#e8e4d8', 14] },
  'town-patch-1': { fy: 0.8, ship: [370, 400, 260], how: 'park', lights: [], dust: ['#e6e2cc', 14] },
  'town-patch-2': { fy: 0.85, ship: [400, 415, 290], how: 'park', lights: [], dust: ['#e6e2cc', 14] },
  'town-patch-3': { fy: 0.9, ship: [450, 435, 270], how: 'park', lights: [], dust: ['#e6e2cc', 14] },
  'town-patch-4': { fy: 0.85, ship: [400, 420, 280], how: 'park', lights: [], dust: ['#e6e2cc', 14] },
  'town-patch-5': { fy: 0.9, ship: [450, 430, 260], how: 'park', lights: [], dust: ['#e6e2cc', 14] },
  'town-patch-6': { fy: 0.9, ship: [400, 432, 250], how: 'park', lights: [], dust: ['#e6e2cc', 14] },
  'town-patch-7': { fy: 0.85, ship: [340, 420, 260], how: 'park', lights: [], dust: ['#e6e2cc', 14] },
  'town-patch-8': { fy: 0.9, ship: [390, 432, 260], how: 'park', lights: [], dust: ['#e6e2cc', 14] },
  'town-patch-9': { fy: 0.9, ship: [400, 432, 260], how: 'park', lights: [], dust: ['#e6e2cc', 14] },
  'town-patch-10': { fy: 0.95, ship: [360, 445, 260], how: 'park', lights: [], dust: ['#e6e2cc', 14] },
  'town-patch-11': { fy: 0.95, ship: [370, 447, 230], how: 'park', lights: [], dust: ['#e6e2cc', 14] },
  'town-patch-12': { fy: 0.9, ship: [400, 442, 250], how: 'park', lights: [], dust: ['#e6e2cc', 14] },
  'town-patch-13': { fy: 1, ship: [400, 450, 250], how: 'park', lights: [], dust: ['#e6e2cc', 14] },
  'town-patch-14': { fy: 0.9, ship: [590, 432, 270], how: 'park', lights: [], dust: ['#e6e2cc', 14] },
  'town-shingle-1': { fy: 0.5, ship: [260, 320, 290], how: 'park', lights: [], dust: ['#e6e2cc', 14] },
  'town-shingle-2': { fy: 0.55, ship: [400, 300, 300], how: 'park', lights: [], dust: ['#e6e2cc', 14] },
  'town-shingle-3': { fy: 0.2, ship: [330, 235, 290], how: 'park', lights: [], dust: ['#dfe6e6', 14] },
  'town-shingle-4': { fy: 0.5, ship: [330, 310, 290], how: 'park', lights: [], dust: ['#dfe6e6', 14] },
  'town-shingle-5': { fy: 0.5, ship: [420, 300, 290], how: 'park', lights: [], dust: ['#dfe6e6', 14] },
  'town-shingle-6': { fy: 0.3, ship: [400, 250, 280], how: 'park', lights: [], dust: ['#dfe6e6', 14] },
  'town-shingle-7': { fy: 0.3, ship: [400, 260, 290], how: 'park', lights: [], dust: ['#dfe6e6', 14] },
  'town-shingle-8': { fy: 0.75, ship: [540, 380, 290], how: 'park', lights: [], dust: ['#dfe6e6', 14] },
  'town-shingle-9': { fy: 0.4, ship: [480, 280, 290], how: 'park', lights: [], dust: ['#dfe6e6', 14] },
  // The café at Steady On, seen from inside, so no ship.
  'town-cafe': { fy: .5, lights: [[382, 154, 90, LAMP]], dust: ['#dfeaf0', 14] },
  'town-cafe-2': { fy: .5, lights: [[172, 66, 90, LAMP], [392, 100, 60, LAMP], [672, 74, 70, LAMP]], dust: ['#ffd999', 14] },
  orbit: { fy: .3, sail: true, lights: [], dust: ['#e6eef0', 10] },
  'lantern-dark': { fy: .3, high: 265, place: 'space', how: 'hover', lights: [[384, 67, 70, '#5fb8ff']], dust: ['#dfe8f0', 14] },
  'lantern-lit': { fy: .3, high: 265, place: 'space', how: 'hover', lights: [[384, 67, 230, LAMP], [384, 67, 90, LAMP]], dust: ['#ffe2b0', 18] },
  // shelf: the middle of the ledge, how wide the things on it may spread, how tall that box is for its width, and how far down it the ledge comes.
  'shelf-long': { fy: .5, shelf: [384, 334, 474, .38, .82], lights: [[384, 180, 260, '#9fc4e8']], dust: ['#e6eef0', 12] },
  'shelf-round': { fy: .92, shelf: [372, 459, 240, 1, .9], lights: [[372, 360, 200, LAMP]], dust: ['#e6eef0', 12] },
  title: { fy: .24, sail: true, lights: [[390, 150, 260, '#7fd0ff']], dust: ['#e6eef0', 14] },
  'town-desert': { fy: .62, ship: [585, 338, 355], how: 'park', lights: [[320, 270, 220, LAMP]], dust: ['#f0d2c4', 16] },
  'town-ocean': { fy: .5, ship: [600, 309, 355], how: 'park', lights: [[300, 230, 200, LAMP]], dust: ['#e6eef0', 16] },
  ...Object.fromEntries(WORLDS.map(k => [`sky-${k}`, { fy: .4, sail: true, lights: [], dust: ['#e6eef0', 8] }])),
  ...Object.fromEntries(WORLDS.filter(k => k !== 'gas').map(k => [`land-${k}`, { fy: .8, place: 'land', how: 'park', lights: [[430, 330, 230, LAMP]], dust: ['#f0e2c4', 18] }])),
  hangar: { fy: .66, ship: [424, 335, 350], how: 'hang', ropes: [[307, 224], [540, 268]], lights: [[70, 272, 70, LAMP], [122, 277, 60, LAMP], [298, 291, 50, LAMP], [429, 287, 70, LAMP], [671, 282, 60, LAMP]], dust: ['#ffe0b0', 16] },
  keys: { pic: 'hangar', fy: .66, ship: [262, 345, 300], how: 'hang', ropes: [[241, 236], [306, 196]], hand: 'keys', lights: [[70, 272, 70, LAMP], [122, 277, 60, LAMP], [298, 291, 50, LAMP], [429, 287, 70, LAMP], [671, 282, 60, LAMP]], dust: ['#ffe0b0', 16] },
  'shipyard-hooks': { fy: .35, lights: [[60, 150, 200, '#6fb6c0']], dust: ['#dfe8e6', 12] },
  'notice-board': { fy: .46, lights: [[380, 150, 260, LAMP]], dust: ['#dfeaf0', 10], board: true },
  // Rooms for talking in. eye: where to look, and how much closer. seat: where a frog sits on the table, and where a TV-head rests both hands.
  crew: { fy: .5, eye: [410, 262, 1.3], seat: { frog: [410, 356, 182], telly: [407, 337, 168], human: [410, 331, 196] },
    behind: [284, 338, 290, 330, 300, 324, 320, 319, 336, 316, 337, 287, 357, 284, 361, 300, 361, 316, 375, 315, 375, 292, 392, 292, 393, 314, 420, 314, 462, 318, 463, 304, 481, 304, 481, 319, 500, 323, 520, 332, 520, 345, 400, 370, 290, 350], lights: [[395, 57, 110, LAMP]], dust: ['#fff3cf', 10], small: [[243, 300, 44], [612, 424, 74], [186, 398, 70]],
    // The clutter on the table, which belongs in front of anybody sitting behind it; and the square a 3D guest is drawn in.
    front: [[336, 287, 356, 284, 361, 300, 360, 328, 334, 328, 333, 300], [375, 291, 393, 291, 393, 328, 402, 330, 395, 344, 330, 344, 332, 330, 375, 328], [463, 304, 481, 304, 480, 326, 488, 330, 460, 331]], guest: [227.2, 62.1, 355.7] },
  'side-door': { fy: .5, eye: [352, 250, 1.3], seat: { frog: [340, 335, 158], telly: [338, 331, 146], human: [328, 330, 168] },
    behind: [180, 324, 290, 318, 292, 299, 325, 299, 326, 308, 345, 308, 347, 318, 405, 317, 407, 332, 400, 342, 340, 350, 180, 352], lights: [[314, 27, 120, LAMP], [553, 35, 120, LAMP]], dust: ['#ffd999', 12] },
  story: { fy: .35, eye: [405, 222, 1.25], hats: 26, seat: { frog: [432, 294, 172], telly: [432, 292, 158], human: [432, 284, 184] },
    // People have no legs, so they stand behind the table: its top and the plates on it.
    behind: [180, 313, 180, 287, 200, 277, 253, 277, 316, 268, 328, 259, 348, 256, 370, 263, 384, 252, 414, 257, 432, 246, 468, 243, 477, 259, 494, 270, 560, 271, 584, 286, 584, 313], lights: [[145, 125, 150, FIRE], [362, 185, 150, '#7fd0d8']], dust: ['#bfe6ea', 12] },
};
// Each power's badge, 24 across, and where its banner hangs. The one you are on also lights up over the door.
const ARMS = { league: ['M12 6v15M8 10h8M12 6a2 2 0 1 0-.01 0M4.500 14c1 5 4.500 7 7.500 7s6.500-2 7.500-7', 66, 215, 1.9], orchard: ['M12 8c-3-3-8-1-8 4 0 5 4 9 6 9 1 0 1-.6 2-.6s1 .6 2 .6c2 0 6-4 6-9 0-5-5-7-8-4zM12 8c0-2 .5-4 2.500-5', 202, 280, 1.25], keepers: ['M12 3v2M8 8h8l1.500 9h-11zM7 20h10M12 10.500c1.800 1.800 1.600 4 0 4s-1.800-2.200 0-4z', 559, 280, 1.25], free: ['M12 3v13M12 5l7 10h-7M10 8l-5 7h5M3 18c2 3 4 3 6 0 2 3 4 3 6 0 2 3 4 3 6 0', 700, 215, 1.9] };
const DOOR = [380, 238, 3.1];

// Gear on the workbench, modelled from a few lumps of clay in a box 100 across that stands on y = 100.
const C = { teal: '#3f8f86', brass: '#d29a4a', rust: '#c8603c', cream: '#ecd9b4', dark: '#4b5558', plum: '#8a5570', glass: '#ffd98a' };
const ITEMS = {
  lance: a => { a.bar(50, 91, 54, 17, 8, C.dark); a.bar(50, 76, 14, 28, 6, C.brass); a.bar(50, 58, 84, 20, 10, C.teal, -.3); a.ball(88, 46, 12, 14, C.brass); a.ball(91, 45, 6, 8, C.glass); },
  thunder: a => { a.bar(50, 64, 66, 62, 14, C.rust); a.ball(50, 34, 35, 11, C.cream); a.bar(50, 88, 72, 12, 6, C.brass); a.bar(74, 18, 44, 7, 4, C.dark, -.6); a.ball(56, 30, 8, 7, C.brass); },
  sunline: a => { a.bar(50, 90, 60, 18, 8, C.dark); a.bar(50, 72, 12, 30, 5, C.brass); a.ball(50, 40, 34, 34, C.brass); a.ball(50, 40, 25, 25, C.glass); a.ball(50, 40, 11, 11, C.rust); },
  coat: a => { a.lump('M50 6C64 16 78 18 90 18 90 60 76 86 50 100 24 86 10 60 10 18 22 18 36 16 50 6Z', C.teal); a.lump('M50 22C59 29 68 31 76 31 75 58 66 74 50 84 34 74 25 58 24 31 32 31 41 29 50 22Z', C.cream); a.ball(50, 50, 10, 10, C.brass); },
  plate: a => { a.bar(50, 90, 90, 18, 6, C.dark); a.bar(52, 70, 86, 18, 6, C.brass, .04); a.bar(47, 50, 86, 18, 6, C.teal, -.05); for (const x of [16, 78]) a.ball(x, 50, 4, 4, C.cream); },
  dart: a => { a.bar(50, 78, 10, 30, 4, C.brass); a.lump('M6 88L26 62 34 74 24 96Z', C.rust); a.bar(48, 60, 72, 20, 10, C.cream, -.6); a.ball(78, 39, 12, 12, C.rust); a.bar(50, 93, 40, 12, 5, C.dark); },
  tinsel: a => { a.lump('M28 40L72 40 64 98 36 98Z', C.plum); a.ball(50, 40, 25, 9, C.dark); for (const [x, y, c] of [[30, 20, 'glass'], [44, 8, 'rust'], [56, 24, 'cream'], [70, 10, 'teal'], [80, 28, 'glass'], [18, 34, 'cream']]) a.ball(x, y, 5, 5, C[c]); },
  scope: a => { for (const r of [-.35, 0, .35]) a.bar(50 - r * 48, 76, 6, 50, 3, C.dark, r); a.bar(46, 46, 62, 20, 8, C.brass, -.35); a.bar(78, 34, 22, 28, 8, C.teal, -.35); a.ball(88, 30, 6, 12, C.glass); },
  scoop: a => { a.bar(68, 36, 9, 72, 4, C.brass, .6); a.lump('M6 56C20 62 44 62 60 52 62 82 46 98 28 96 12 94 4 78 6 56Z', C.teal); a.ball(33, 57, 26, 7, C.dark); },
  cabin: a => { a.bar(50, 66, 88, 66, 12, C.teal); a.ball(68, 56, 15, 15, C.brass); a.ball(68, 56, 10, 10, C.glass); a.bar(34, 82, 44, 14, 6, C.rust); a.ball(20, 72, 9, 7, C.cream); },
  drill: a => { a.lump('M4 62L40 46 40 78Z', C.dark); a.bar(60, 62, 46, 34, 12, C.rust); a.bar(70, 84, 16, 30, 7, C.teal, -.2); a.ball(56, 40, 9, 8, C.brass); },
  digger: a => { a.bar(48, 88, 72, 20, 10, C.dark); for (const x of [24, 48, 72]) a.ball(x, 88, 7, 7, C.brass); a.bar(42, 60, 44, 36, 10, C.brass); a.ball(42, 54, 9, 9, C.glass); a.bar(76, 48, 8, 44, 4, C.teal, .8); a.ball(91, 38, 9, 11, C.rust); a.bar(24, 32, 5, 24, 2, C.cream); },
  locker: a => { a.bar(50, 78, 90, 42, 8, C.dark); a.bar(50, 52, 92, 14, 6, C.brass, -.12); a.bar(50, 80, 60, 22, 5, C.plum); a.ball(50, 80, 5, 5, C.brass); },
  wick: a => { a.bar(50, 90, 60, 18, 8, C.brass); a.bar(50, 60, 22, 56, 9, C.cream); a.lump('M50 2C64 18 62 34 50 36 38 34 36 18 50 2Z', C.rust); a.lump('M50 14C57 22 56 32 50 33 44 32 43 22 50 14Z', C.glass); },
  boat: a => { a.lump('M4 60L96 60C92 88 76 98 50 98 24 98 8 88 4 60Z', C.rust); a.bar(50, 60, 94, 10, 5, C.cream); a.bar(50, 34, 6, 46, 3, C.dark); a.lump('M55 14L82 50 55 50Z', C.cream); },
};
function clay(c) {
  // Lit from the strip light above: a rounded edge, a soft sheen, a darker underside and a few thumb marks.
  const lump = (p, col) => {
    c.fillStyle = col; c.fill(p); c.save(); c.clip(p); const g = c.createLinearGradient(35, 0, 65, 100); g.addColorStop(0, '#fff4'); g.addColorStop(.4, '#fff0'); g.addColorStop(1, '#140804a0'); c.fillStyle = g; c.fillRect(-20, -20, 140, 140);
    for (const [w, a] of [[13, '1c'], [8, '2c'], [4, '55']]) { c.strokeStyle = '#1c0c06' + a; c.lineWidth = w; c.stroke(p); } c.save(); c.translate(1.6, 3); c.strokeStyle = '#fff2d840'; c.lineWidth = 1.6; c.stroke(p); c.restore();
    for (let i = 0; i < 26; i++) { const u = Math.sin(i * 91.7) * 9e3, v = Math.sin(i * 47.3) * 7e3; c.fillStyle = i % 2 ? '#fff1' : '#2a100824'; c.beginPath(); c.ellipse((u - Math.floor(u)) * 100, (v - Math.floor(v)) * 100, 5 + i % 4, 1.6 + i % 3, i, 0, 7); c.fill(); } c.restore();
  };
  return { lump: (d, col) => lump(new Path2D(d), col), ball(x, y, rx, ry, col) { const p = new Path2D(); p.ellipse(x, y, rx, ry, 0, 0, 7); lump(p, col); }, bar(x, y, w, h, r, col, turn = 0) { const a = new Path2D(), p = new Path2D(); a.roundRect(-w / 2, -h / 2, w, h, r); p.addPath(a, new DOMMatrix().translate(x, y).rotate(turn * 57.3)); lump(p, col); } };
}
export const HAS_MODEL = Object.keys(ITEMS), drawModel = (c, id) => ITEMS[id](clay(c));

// Pictures are kept once fetched, and drawn as soon as they are ready.
const held = new Map(), model = n => { let m = held.get(n); if (!m) { m = new Image(); m.src = `assets/clay/${n}.webp`; held.set(n, m); } return m.complete && m.naturalWidth ? m : null; };

// guest(who) is called when somebody with no clay model should sit at the table, and with null when nobody should.
const mirror = s => ({ ...s, fy: s.fy, ship: s.ship && [WIDE - s.ship[0], ...s.ship.slice(1)], lights: s.lights.map(([x, ...l]) => [WIDE - x, ...l]) });
export function createRoom(stage, guest = () => {}) {
  const img = document.createElement('img'), air = document.createElement('canvas'), c = air.getContext('2d'), front = document.getElementById('view'); img.id = 'room'; air.id = 'air'; img.alt = ''; img.draggable = false; img.hidden = air.hidden = true; air.setAttribute('aria-hidden', 'true'); stage.append(img, air);
  let name = null, spec = null, args = {}, on = null, who = null, clay_ = null, pose = 0, turn = 0, laid = '', moored = null, afloat = false, made = false, coming = false; const ahead = new Set(), url = n => `assets/rooms/${ROOMS[n]?.pic || n}.webp`;
  const seat = w => { if (w === who) return; who = w; clay_ = w ? lookOf(w) : null; clay_?.files.forEach(model); const g = w && !clay_ && spec.guest ? w : null; stage.classList.toggle('guest', !!g); if (!g) front.style.cssText = ''; laid = ''; guest(g); };
  const moor = id => { id = id && (spec.ship || spec.place) ? id : null; if (id === moored) return; moored = id; made = CLAY_SHIPS.includes(id); if (made) model(`ship-${id}`); const deep = id && !made; stage.classList.toggle('guest', !!deep); if (!deep) front.style.cssText = ''; laid = ''; afloat = !!guest(null, deep && { ship: id, how: spec.how }); };
  let stocked = false; const stock = more => { const want = !!(more && spec.shelf); if (!want && !stocked) return; stocked = want && !!guest(null, null, { things: more.things || [], close: more.close }); stage.classList.toggle('guest', stocked); if (!stocked) front.style.cssText = ''; laid = ''; };
  // Where the ship goes, as the middle and size of a square; and where a clay station goes, as its middle, its foot and the room it has.
  const across = (u, x0, W) => x0 + W * (args.flip ? 1 - u : u), berth = (x0, y0, W, H) => spec.ship || (spec.place === 'land' ? [across(args.station ? .17 : .6, x0, W), y0 + H * .72, Math.min(W * .42, H * 1.1)] : [across(.86, x0, W), y0 + H * .34, Math.min(W * .38, H)]);
  const sail = createSail(c, model);
  function dock(t, x0, y0, W, H) { // the world below, the clay station, and a clay ship beside it
    if (args.world) sail.world(args.world, args.flip ? WIDE - 194 : 194, 164, 340);
    const m = spec.place && args.station && model(`station-${args.station}`); if (m) { const land = spec.place === 'land', p = m.naturalWidth / m.naturalHeight, tall = Math.min(H * (land ? .9 : .92), W * (land ? .66 : .6) / p), wide = tall * p, x = across(land ? .62 : .47, x0, W), y = land ? y0 + H * .98 - tall / 2 : y0 + H * .5 + Math.sin(t * .35) * 1.6; if (land) { c.fillStyle = '#120a0866'; c.beginPath(); c.ellipse(x, y + tall * .43, wide * .53, tall * .1, 0, 0, 7); c.fill(); } c.save(); c.translate(x, y); if (args.flip) c.scale(-1, 1); c.drawImage(m, -wide / 2, -tall / 2, wide, tall); c.restore(); }
    const s = moored && made && model(`ship-${moored}`); if (!s) return; const [X, Y, Z] = berth(x0, y0, W, H), p = s.naturalWidth / s.naturalHeight, wide0 = Math.min(Z * (spec.how === 'hang' ? .76 : .78), Z * .62 * p), still = spec.how === 'park';
    // come: how far in it is, from 0 far off to 1 in its place. It lands straight down, and glides in to a station from the near side.
    const k = args.come ? Math.max(0, Math.min(1, args.come())) : 1, far = (1 - k) ** 2 * (1 + .6 * k), side = X > x0 + W / 2 ? 1 : -1, x = Math.max(x0 + wide0 * .52, Math.min(x0 + W - wide0 * .52, X)) + (still ? 0 : far * ((side > 0 ? x0 + W - X : X - x0) + wide0 * 1.1)) * side, y = Y - (still ? far * (Y - y0 + wide0 / p * .7) : -far * H * .2), z = Z, wide = wide0 * (1 + far * (still ? .35 : 1.1)), tall = wide / p, left = spec.how !== 'hang' && side > 0;
    if (still) { c.save(); c.globalAlpha = Math.max(0, 1 - far * 1.5); c.fillStyle = '#120a0877'; c.beginPath(); c.ellipse(x, Y + wide0 / p * .46, wide0 * .46, wide0 / p * .13, 0, 0, 7); c.fill(); c.restore(); } if (k < 1) sail.glow(x + (left ? 1 : -1) * wide * .45, y, wide * .24, '#ffb45e', Math.min(1, (1 - k) * 4) * .4); c.save(); c.translate(x, y + (still ? 0 : Math.sin(t * .6) * z * .012)); c.rotate(still ? 0 : Math.sin(t * .5) * .018); if (left) c.scale(-1, 1); c.drawImage(s, -wide / 2, -tall / 2, wide, tall); c.restore();
  }
  const off = () => { if (name && spec) { seat(null); moor(null); stock(null); } name = null; coming = false; img.hidden = air.hidden = true; stage.classList.remove('room'); };
  // What part of the picture shows: how big one of its steps is, and its top left corner.
  function view(w, h) {
    const high = spec.high || 512, cover = Math.max(w / WIDE, h / high), k = spec.eye ? Math.max(cover, Math.min(cover * spec.eye[2], h / 205)) : cover, W = w / k, H = h / k; if (!spec.eye) return [k, (WIDE - W) / 2, (high - H) * spec.fy];
    const s = Object.values(spec.seat), top = Math.min(...s.map(([, y, tall]) => y - tall)) - (spec.hats || 6); return [k, Math.max(0, Math.min(WIDE - W, spec.eye[0] - W / 2)), Math.max(0, Math.min(high - H, spec.eye[1] - H / 2, top))];
  }
  function stand(m, x, y, tall, t, i = 0) { // a model on its own small shadow, breathing a little
    const w = tall * m.naturalWidth / m.naturalHeight, g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, '#160a04b0'); g.addColorStop(1, '#160a0400'); c.save(); c.translate(x, y - tall * .01); c.scale(w * .56, tall * .06); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore();
    c.save(); c.translate(x, y); c.rotate(.008 * Math.sin(t * .8 + i)); c.scale(1, 1 + .006 * Math.sin(t * 1.5 + i)); c.drawImage(m, -w / 2, -tall, w, tall); c.restore(); return w;
  }
  const cover = p => { c.save(); c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.clip(); c.drawImage(img, 0, 0, WIDE, spec.high || 512); c.restore(); }; // part of the room again, in front of whoever is there
  function notice(n, i, many) { // a slip of paper on the cork; the one you are on lifts off a little
    const row = many > 3 ? [195, 304] : [250], inRow = many > 3 && i > 2 ? many - 3 : Math.min(3, many), x = 380 + (i % 3 - (inRow - 1) / 2) * 93, y = row[i / 3 | 0], lit = n.id === on, s = lit ? 1.16 : 1; c.save(); c.translate(x, y); c.rotate([-.05, .03, -.02, .04, -.03, .05][i] * (lit ? .3 : 1)); c.scale(s, s);
    c.shadowColor = '#1a0c05b0'; c.shadowBlur = lit ? 26 : 9; c.shadowOffsetY = lit ? 12 : 4; c.fillStyle = lit ? '#fff6dc' : '#dfcba4'; c.beginPath(); c.moveTo(-39, -49); c.lineTo(38, -50); c.lineTo(40, 48); c.lineTo(-37, 50); c.closePath(); c.fill(); c.shadowColor = 'transparent'; if (lit) { c.strokeStyle = '#ffcf3f'; c.lineWidth = 3.5; c.stroke(); }
    const look = lookOf(n.who), m = look && model(look.files[0]); c.save(); c.beginPath(); c.roundRect(-29, -38, 58, 58, 5); c.fillStyle = '#8a6a4a55'; c.fill(); c.clip(); if (m) { const w = m.naturalWidth, q = Math.min(m.naturalHeight, w * (w < 400 ? 1.25 : 1)), f = Math.min(56 / w, 56 / q); c.drawImage(m, 0, 0, w, q, -w * f / 2, 20 - q * f, w * f, q * f); } else if (!look) { c.fillStyle = '#5b3a28'; c.beginPath(); c.arc(0, -13, 12.5, 0, 7); c.fill(); c.beginPath(); c.ellipse(0, 24, 23, 21, 0, 0, 7); c.fill(); } c.restore();
    c.strokeStyle = '#6a4a36'; c.lineWidth = 2.4; c.lineCap = 'round'; for (const [a, b] of [[28, 50], [35, 38], [42, 44]]) { c.beginPath(); c.moveTo(-26, a); c.lineTo(-26 + b, a); c.stroke(); }
    c.fillStyle = n.special ? '#ffc93c' : '#b8402c'; c.strokeStyle = '#3a130c99'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, -46, n.special ? 7 : 5, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff9'; c.beginPath(); c.arc(-1.7, -48, 1.6, 0, 7); c.fill(); c.restore();
  }
  return {
    get on() { return !!name; },
    ready(list) { list.filter(Boolean).forEach(model); },
    fetch(list) { for (const n of list) if (!ahead.has(n)) { ahead.add(n); const i = new Image(); i.fetchPriority = 'low'; i.src = url(n); } },
    // Resolves false if the picture could not be had, so the caller can show something else.
    show(n, more = {}) {
      on = null; if (n === name && !more.flip === !args.flip) { args = more; if (more.who && more.who === who) pose++; else { pose = 0; seat(more.who || null); } if (!spec.sail) moor(more.ship); if (spec.shelf) stock(more); if (spec.sail) sail.needs(more).forEach(model); return Promise.resolve(true); }
      if (name) { seat(null); moor(null); stock(null); } const mine = ++turn; coming = true; name = n; spec = more.flip ? mirror(ROOMS[n]) : ROOMS[n]; args = more; pose = 0; laid = ''; if (more.station) model(`station-${more.station}`); more.notes?.forEach(x => lookOf(x.who)?.files.slice(0, 1).forEach(model)); const p = new Image(), soon = f => f && (model(f), held.get(f).decode().catch(() => {})); p.fetchPriority = 'high'; p.src = url(n); stage.classList.add('room'); // nothing else shows while it loads
      return Promise.all([p.decode(), ...(ROOMS[n].sail ? sail.needs(more).map(soon) : []), soon(more.station && `station-${more.station}`), soon(more.world && `planet-${more.world}`), soon(ROOMS[n].hand), soon(CLAY_SHIPS.includes(more.ship) && ROOMS[n].how && `ship-${more.ship}`)]).then(() => { if (mine !== turn) return true; coming = false; img.src = p.src; img.classList.toggle('flip', !!more.flip); laid = ''; img.hidden = air.hidden = false; stage.classList.add('room'); if (!who) seat(args.who || null); if (!spec.sail) moor(args.ship); if (spec.shelf) stock(args); return true; }, () => { if (mine !== turn) return true; off(); return false; });
    },
    hide() { turn++; off(); },
    look(id) { on = id; if (args.ships?.includes(id)) { args.ship = id; if (name && !img.hidden) moor(id); } const w = args.faces?.[id]; if (w && name && !img.hidden) seat(w); else if (w) args.who = w; },
    draw(t, still) {
      const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h || img.hidden || coming) return; /* the last picture waits, whole, until the next is ready */ if (still) t = 6; const ratio = Math.min(devicePixelRatio || 1, 1.6), W = Math.round(w * ratio), H = Math.round(h * ratio); if (air.width !== W || air.height !== H) { air.width = W; air.height = H; }
      const [k, x0, y0] = view(w, h), high = spec.high || 512, now = [k, x0, y0].join(); if (now !== laid) { laid = now; const box = (el, x, y, a, b) => { el.style.cssText = `left:${(x - x0) * k}px;top:${(y - y0) * k}px;width:${a * k}px;height:${b * k}px`; }; box(img, 0, 0, WIDE, high); if (stocked) { const [sx, sy, sw, r, d] = spec.shelf, a = Math.min(sw, w / k * .97), mid = Math.max(x0 + a / 2, Math.min(x0 + w / k - a / 2, sx)); box(front, mid - a / 2, sy - a * r * d, a, a * r); } else if (moored && !made) { const [a, b, z] = berth(x0, y0, w / k, h / k); box(front, a - z / 2, b - z / 2, z, z); } else if (stage.classList.contains('guest')) box(front, spec.guest[0], spec.guest[1], spec.guest[2], spec.guest[2]); }
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(k * ratio, 0, 0, k * ratio, -x0 * k * ratio, -y0 * k * ratio);
      if (spec.small && args.seed) { const r = hashText('table' + args.seed); spec.small.forEach(([x, y, tall], i) => { const m = i !== r % 4 && model(`small${(r + i * 2) % 5}`); if (m) stand(m, x, y, tall, t, i + 2); }); }
      if (moored && (afloat || made && model(`ship-${moored}`)) && spec.ropes) { const [a, b, z] = spec.ship; for (const [w, col] of [[4.5, '#2b2320'], [2.4, '#a98c66']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; spec.ropes.forEach(([x, y], i) => { c.beginPath(); c.moveTo(x, y); c.lineTo(a + (i ? 1 : -1) * z * .12, b - z * .1); c.stroke(); }); } }
      if (spec.sail) sail.draw({ x0, y0, W: w / k, H: h / k }, t, args, still, on); else if (!spec.eye) dock(t, x0, y0, w / k, h / k);
      const held_ = spec.hand && model(spec.hand); if (held_) { const V = w / k, U = h / k, p = held_.naturalWidth / held_.naturalHeight, wide = Math.min(V * .66, U * 1.55), x = x0 + V - wide + 4; c.drawImage(held_, x + Math.sin(t * .5) * 2, y0 + U * .56 - wide / p / 2 + Math.sin(t * .8) * 2, wide, wide / p); } // someone's hand, reaching in from the right
      if (spec.front && stage.classList.contains('guest')) spec.front.forEach(cover);
      let shine = null; if (clay_ && spec.seat?.[clay_.kind]) { const m = model(clay_.files[pose % clay_.files.length]), [x, y, tall] = spec.seat[clay_.kind]; if (m) { const wide = stand(m, x, y, clay_.kind === 'human' ? tall * m.naturalHeight / 600 : tall, t); // a tall hat adds to a person's height
        if (clay_.kind === 'human' && spec.behind) cover(spec.behind); if (clay_.kind === 'telly') shine = [x - wide * .06, y - tall * .52, tall * .55]; } }
      if (spec.board) { const see = h / k, f = Math.min(1, (see - 8) / 236), mid = y0 + see / 2; c.save(); if (f < 1) { c.translate(380, mid); c.scale(f, f); c.translate(-380, -247); } (args.notes || []).slice(0, 6).map((n, i, l) => [n, i, l.length]).sort((a, b) => (a[0].id === on) - (b[0].id === on)).forEach(a => notice(...a)); c.restore(); }
      const item = args.item; if (name === 'gear' && (ITEMS[item] || ITEMS[on])) { const s = 1.05; c.save(); c.translate(315 - 50 * s, 408 - 100 * s); c.scale(s, s); c.fillStyle = '#1a0c0666'; c.beginPath(); c.ellipse(54, 99, 52, 8, 0, 0, 7); c.fill(); drawModel(c, ITEMS[on] ? on : item); c.restore(); }
      if (spec.arms) { c.lineCap = c.lineJoin = 'round'; const badge = ([d, x, y, s], lit) => { c.save(); c.translate(x - 12 * s, y - 12 * s); c.scale(s, s); const p = new Path2D(d); c.strokeStyle = '#3a130c'; c.lineWidth = 3.4; c.stroke(p); c.strokeStyle = lit ? '#fff1c4' : '#e8c79a'; c.lineWidth = 1.9; c.stroke(p); c.restore(); }; for (const id in ARMS) badge(ARMS[id], id === on); if (ARMS[on]) { const [x, y, s] = DOOR; c.fillStyle = '#5b2a1eee'; c.strokeStyle = '#d9a35a'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 56, 0, 7); c.fill(); c.stroke(); badge([ARMS[on][0], x, y, s], true); } }
      c.globalCompositeOperation = 'lighter'; // slow, small changes of light: nothing here flashes
      const glow = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, '#0000'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
      spec.lights.forEach(([x, y, r, col, fire], i) => glow(x, y, r, col, fire ? .26 + .07 * Math.sin(t * 2.3 + i * 2) + .04 * Math.sin(t * 3.7 + i) : .2 + .045 * Math.sin(t * .7 + i * 1.7)));
      if (shine) glow(...shine, '#cfe6ff', .13 + .02 * Math.sin(t * 1.9) + .015 * Math.sin(t * 5.1));
      if (ARMS[on] && spec.arms) glow(ARMS[on][1], ARMS[on][2], 130, LAMP, .4);
      const [col, n, way = 0] = spec.dust; c.fillStyle = col; for (let i = 0; i < n; i++) { const a = Math.sin(i * 127.1) * 43758.5, b = Math.sin(i * 311.7) * 24634.6, u = a - Math.floor(a), v = b - Math.floor(b), fall = way === 2 ? 14 + 10 * u : way ? -9 - 9 * u : 2 + 3 * u, x = (u * 900 + t * (way === 2 ? 5 : 3) + 14 * Math.sin(t * .3 + i)) % 800 - 16, y = ((v * 540 + t * fall) % 540 + 540) % 540 - 14; c.globalAlpha = .28 + .22 * Math.sin(t * .5 + i * 2.4); c.beginPath(); c.arc(x, y, way === 2 ? 1.2 + 1.5 * v : .8 + 1.1 * v, 0, 7); c.fill(); }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    },
  };
}
