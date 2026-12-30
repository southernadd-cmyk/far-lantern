// All the sound, made here as it plays. No recordings. Two sets of tunes: classical pieces long out of copyright,
// in simple arrangements made for this game, and tunes written for it.
// `build` works on any audio context, so a test can listen to everything without a speaker.
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = s => 12 * (+s.at(-1) + 1) + N[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0), hz = m => 440 * 2 ** ((m - 69) / 12);
const CH = { D: 'D3 A3 F#4', A: 'A2 E3 C#4', Bm: 'B2 F#3 D4', G: 'G2 D3 B3', 'F#m': 'F#2 C#3 A3', Em: 'E2 B2 G3', F: 'F2 C3 A3', C: 'C3 G3 E4', Am: 'A2 E3 C4', Dm: 'D3 A3 F4', Bb: 'Bb2 F3 D4', Gm: 'G2 D3 Bb3', B: 'B2 F#3 D#4', E: 'E2 B2 G#3', 'C#m': 'C#3 G#3 E4', 'G#': 'G#2 D#3 C4', Fm: 'F2 C3 G#3', GM7: 'G2 B3 F#4', DM7: 'D2 A3 F#4' };
// Each line of a tune is one bar: note/length. A dash is a rest.
export const TUNES = {
  title: { beats: 4, tempo: 74, lead: 'glass', second: 'reed', style: 'roll', chords: 'D A Bm G D F#m G A Bm G D A Em Bm G D', bars: ['D4/1 A4/1.5 F#4/.5 E4/1', 'E4/2 C#4/1 E4/1', 'F#4/1 B4/1.5 A4/.5 F#4/1', 'G4/3 -/1', 'A4/1 D5/1.5 C#5/.5 A4/1', 'F#4/2 A4/1 C#5/1', 'B4/1.5 A4/.5 G4/1 E4/1', 'E4/3 -/1', 'B4/1.5 C#5/.5 D5/2', 'D5/1 B4/1 G4/2', 'A4/1.5 F#4/.5 D4/2', 'E4/3 F#4/1', 'G4/1 B4/1 E5/2', 'D5/1.5 C#5/.5 B4/2', 'G4/1 A4/1 B4/1 C#5/1', 'D5/3 -/1'] },
  station: { beats: 6, tempo: 186, lead: 'reed', second: 'pluck', style: 'skip', chords: 'G F C G Em C D G Em Bm C G Am Em C D', bars: ['G4/2 B4/1 D5/2 B4/1', 'C5/2 A4/1 F4/3', 'E4/1 G4/1 C5/1 E5/2 D5/1', 'B4/3 G4/2 -/1', 'E5/2 D5/1 B4/2 G4/1', 'A4/1 C5/1 E5/1 D5/2 C5/1', 'B4/2 A4/1 F#4/2 A4/1', 'G4/5 -/1', 'G4/1 A4/1 B4/1 E5/3', 'D5/2 B4/1 F#4/3', 'G4/2 E4/1 C5/2 B4/1', 'D5/3 -/3', 'C5/1 B4/1 A4/1 E4/3', 'G4/2 B4/1 E4/3', 'E4/1 G4/1 A4/1 C5/2 E5/1', 'D5/4 -/2'] },
  ground: { beats: 4, tempo: 92, lead: 'pluck', second: 'glass', style: 'walk', chords: 'C G Am F C Em F G Am Em F C Dm Am F G', bars: ['E4/.5 G4/.5 C5/1.5 B4/.5 G4/1', 'D5/1 B4/1 G4/2', 'A4/.5 C5/.5 E5/1 D5/.5 C5/.5 A4/1', 'A4/3 -/1', 'G4/.5 A4/.5 C5/1 E5/2', 'D5/.5 B4/.5 G4/1 E4/2', 'F4/1 A4/.5 C5/.5 A4/2', 'B4/3 -/1', 'C5/1.5 D5/.5 E5/2', 'B4/1 G4/1 E4/2', 'F4/.5 G4/.5 A4/1 C5/2', 'G4/3 -/1', 'F4/1 A4/1 D5/2', 'C5/1 B4/.5 A4/.5 E4/2', 'A4/1 C5/1 D5/1 C5/1', 'D5/3 -/1'] },
  space: { beats: 8, tempo: 60, lead: 'glass', second: 'glass', style: 'drift', chords: 'Dm Bb F C Gm Dm Bb C', bars: ['A4/3 D5/5', '-/2 F5/2 D5/4', 'C5/4 A4/4', '-/3 G4/1 E4/4', 'Bb4/3 D5/1 G4/4', '-/2 A4/2 F4/4', 'D5/3 C5/1 Bb4/4', '-/4 G4/4'] },
  wild: { beats: 8, tempo: 54, lead: 'glass', second: 'pluck', style: 'drift', chords: 'Em C Em Am C G Am B', bars: ['B4/2 -/2 E5/4', '-/4 G4/4', '-/2 F#4/2 B4/4', 'C5/3 -/5', '-/4 E4/2 G4/2', 'D5/4 -/4', '-/2 C5/2 A4/4', 'F#4/4 -/4'] },
  battle: { beats: 5, tempo: 138, lead: 'reed', second: 'pluck', style: 'drive', chords: 'Em Em C D Em Em Am B', bars: ['E4/1 -/.5 E4/.5 G4/1 B4/2', 'A4/1 G4/.5 F#4/.5 E4/3', 'C5/1.5 B4/.5 G4/3', 'A4/1 F#4/1 D4/3', 'E4/1 -/.5 E4/.5 B4/1 D5/2', 'C#5/1 B4/1 G4/3', 'C5/1 A4/1 E4/1 A4/2', 'B4/2 D#5/1 F#4/2'] },
};
const LARGO = ['F#4/1.5 A4/.5 A4/2', 'F#4/1.5 E4/.5 D4/2', 'E4/1.5 F#4/.5 A4/1.5 F#4/.5', 'E4/4', 'F#4/1.5 A4/.5 A4/2', 'F#4/1.5 E4/.5 D4/2', 'E4/1.5 F#4/.5 E4/1.5 D4/.5', 'D4/4'], MIDDLE = ['B4/1.5 D5/.5 D5/2', 'C#5/1 A4/1 B4/2', 'B4/1 D5/1 C#5/1 A4/1', 'B4/4'];
const TURN = ['C5/1 -/1 D5/.5 C5/.5 B4/.5 C5/.5', 'E5/1 -/1 F5/.5 E5/.5 D#5/.5 E5/.5', 'B5/.5 A5/.5 G#5/.5 A5/.5 B5/.5 A5/.5 G#5/.5 A5/.5', 'C6/2 A5/1 C6/1', 'B5/1 A5/1 G5/1 A5/1', 'B5/1 A5/1 G5/1 A5/1', 'B5/1 A5/1 G5/1 F#5/1'], CS = 'G#3 C#4 E4';
Object.assign(TUNES, {
  // Dvorak, Largo from the New World Symphony, 1893
  'c-title': { beats: 4, tempo: 58, lead: 'reed', second: 'glass', style: 'roll', chords: 'D D A A D D A D Bm F#m Bm Bm Bm F#m Bm Bm D D A A D D A D', bars: [...LARGO, ...MIDDLE, ...MIDDLE, ...LARGO] },
  // Petzold, Minuet in G, from Anna Magdalena Bach's notebook, 1725
  'c-station': { beats: 3, tempo: 116, lead: 'pluck', second: 'glass', style: 'step', chords: 'G G C G Am G D D G G C G Am G D G', bars: ['D5/1 G4/.5 A4/.5 B4/.5 C5/.5', 'D5/1 G4/1 G4/1', 'E5/1 C5/.5 D5/.5 E5/.5 F#5/.5', 'G5/1 G4/1 G4/1', 'C5/1 D5/.5 C5/.5 B4/.5 A4/.5', 'B4/1 C5/.5 B4/.5 A4/.5 G4/.5', 'F#4/1 G4/.5 A4/.5 B4/.5 G4/.5', 'A4/3', 'D5/1 G4/.5 A4/.5 B4/.5 C5/.5', 'D5/1 G4/1 G4/1', 'E5/1 C5/.5 D5/.5 E5/.5 F#5/.5', 'G5/1 G4/1 G4/1', 'C5/1 D5/.5 C5/.5 B4/.5 A4/.5', 'B4/1 C5/.5 B4/.5 A4/.5 G4/.5', 'A4/1 B4/.5 A4/.5 G4/.5 F#4/.5', 'G4/3'] },
  // Grieg, Morning Mood from Peer Gynt, 1875
  'c-ground': { beats: 6, tempo: 158, lead: 'reed', second: 'glass', style: 'dawn', chords: 'E E C#m E G# G# Fm G#', bars: ['B4/1 G#4/1 F#4/1 E4/1 F#4/1 G#4/1', 'B4/1 G#4/1 F#4/1 E4/1 F#4/.5 G#4/.5 F#4/.5 G#4/.5', 'B4/1 G#4/1 B4/1 C#5/1 G#4/1 C#5/1', 'B4/1 G#4/1 F#4/1 E4/3', 'D#5/1 C5/1 A#4/1 G#4/1 A#4/1 C5/1', 'D#5/1 C5/1 A#4/1 G#4/1 A#4/.5 C5/.5 A#4/.5 C5/.5', 'D#5/1 C5/1 D#5/1 F5/1 C5/1 F5/1', 'D#5/1 C5/1 A#4/1 G#4/3'] },
  // Satie, Gymnopedie No. 1, 1888
  'c-space': { beats: 3, tempo: 70, lead: 'glass', second: 'glass', level: true, style: 'float', chords: 'GM7 DM7 GM7 DM7 GM7 DM7 GM7 DM7 GM7 DM7 GM7 DM7 GM7 DM7 GM7 DM7', bars: ['-/3', '-/3', '-/3', '-/3', '-/1 F#5/1 A5/1', 'G5/1 F#5/1 C#5/1', 'B4/1 C#5/1 D5/1', 'A4/3', 'F#4/3', '-/3', '-/3', '-/3', '-/1 F#5/1 A5/1', 'G5/1 F#5/1 C#5/1', 'B4/1 C#5/1 D5/1', 'A4/3'] },
  // Beethoven, Moonlight Sonata, first movement, 1801
  'c-wild': { beats: 4, tempo: 52, lead: 'glass', second: 'glass', level: true, style: 'moon', chords: 'C#m C#m C#m G# C#m G# C#m E E', low: ['C#2', 'B1', 'A1', 'G#1', 'C#2', 'C2', 'C#2', 'E2', 'E2'], bars: ['-/4', '-/4', '-/4', '-/4', '-/3 G#4/.75 G#4/.25', 'G#4/3 G#4/.75 G#4/.25', 'G#4/2 A4/2', 'G#4/2 F#4/1 B4/1', 'E4/4'],
    trip: [[CS, CS, CS, CS], [CS, CS, CS, CS], ['A3 C#4 E4', 'A3 C#4 E4', 'A3 D4 F#4', 'A3 D4 F#4'], ['G#3 C4 F#4', CS, 'G#3 C#4 D#4', 'F#3 C4 D#4'], ['E3 G#3 C#4', CS, CS, CS], Array(4).fill('G#3 D#4 F#4'), [CS, CS, 'A3 C#4 F#4', 'A3 C#4 F#4'], ['G#3 B3 E4', 'G#3 B3 E4', 'A3 B3 D#4', 'A3 B3 D#4'], Array(4).fill('G#3 B3 E4')] },
  // Mozart, Rondo alla Turca, about 1783
  'c-battle': { beats: 4, tempo: 252, lead: 'pluck', second: 'reed', level: true, style: 'march', chords: 'Am Am Am Am Am Em Em B Em Am Am Am Am Em Em B Em', bars: ['-/2 B4/.5 A4/.5 G#4/.5 A4/.5', ...TURN, 'E5/2 B4/.5 A4/.5 G#4/.5 A4/.5', ...TURN, 'E5/4'] },
});
for (const t of Object.values(TUNES)) { t.chordList = t.chords.split(' '); t.notes = t.bars.map(b => { let at = 0; return b.split(' ').map(x => { const [n, l] = x.split('/'), o = { at, len: +l, m: n === '-' ? null : midi(n) }; at += +l; return o; }); }); }
const LEADS = { league: 'reed', orchard: 'pluck', keepers: 'glass', free: 'reed' }, KEYS = { league: 0, orchard: 2, keepers: -2, free: -4 }; // each power plays the station tune its own way

export function build(ctx) {
  const out = ctx.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 6; out.connect(ctx.destination);
  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, music = gain(1, out), fx = gain(1, out);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); { const d = noise.getChannelData(0); let s = 1; for (let i = 0; i < d.length; i++) { s = Math.imul(s, 48271) % 2147483647; d[i] = s / 1073741823.5; if (Math.abs(d[i]) > 1) d[i] %= 1; } }
  const hall = ctx.createConvolver(); { const len = Math.floor(ctx.sampleRate * 2.4), b = ctx.createBuffer(2, len, ctx.sampleRate), src = noise.getChannelData(0); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = src[(i * (c + 1) + c * 991) % src.length] * (1 - i / len) ** 3; } hall.buffer = b; } hall.connect(gain(.32, music)); const hallFx = ctx.createConvolver(); hallFx.buffer = hall.buffer; hallFx.connect(gain(.25, fx));
  const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const osc = (type, f, t, end, to, detune = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune; o.connect(to); o.start(t); o.stop(end); return o; };
  const hiss = (t, len, type, f, q, peak, to, slide, a = .005) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = gain(0, to); s.buffer = noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (slide) b.frequency.exponentialRampToValueAtTime(slide, t + len); s.connect(b).connect(g); env(g, t, a, peak, Math.max(.01, len - a)); s.start(t); s.stop(t + len + .05); };
  const PLAY = {
    glass(f, t, len, v, to) { for (const [k, w, d] of [[1, 1, 2.2], [2.01, .3, 1.1], [3.98, .13, .5]]) { const g = gain(0, to); env(g, t, .008, v * w, d + len * .3); osc('sine', f * k, t, t + d + len * .3 + .1, g); } },
    reed(f, t, len, v, to) { const g = gain(0, to), b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = Math.min(3200, f * 3.5); b.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .55, t + .05); g.gain.setValueAtTime(v * .5, t + Math.max(.06, len - .06)); g.gain.linearRampToValueAtTime(0, t + len + .07); for (const d of [-6, 5]) osc(d > 0 ? 'triangle' : 'sawtooth', f, t, t + len + .1, b, d); },
    pluck(f, t, len, v, to) { const g = gain(0, to), b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.setValueAtTime(f * 7, t); b.frequency.exponentialRampToValueAtTime(f * 1.6, t + .3); b.connect(g); env(g, t, .004, v, .5 + len * .35); osc('triangle', f, t, t + 1.2 + len * .4, b); osc('sine', f * 2, t, t + .9, b); },
    pad(f, t, len, v, to) { const g = gain(0, to), b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = 620; b.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .5, t + len * .35); g.gain.linearRampToValueAtTime(0, t + len * 1.25); for (const d of [-8, 7]) osc('sawtooth', f, t, t + len * 1.3, b, d); },
    bass(f, t, len, v, to) { const g = gain(0, to); env(g, t, .01, v, Math.min(1.2, len * .9)); osc('triangle', f, t, t + len + .3, g); },
  };
  const thump = (t, v, to, f = 95) => { const g = gain(0, to), o = osc('sine', f, t, t + .3, g); o.frequency.exponentialRampToValueAtTime(38, t + .18); env(g, t, .003, v, .24); };

  // One bar of a tune. pass counts the times through: every other time a second instrument takes the lead.
  function bar(name, i, pass, t, to = music, power = null) {
    const T = TUNES[name], beat = 60 / T.tempo, move = power ? KEYS[power] : 0, c = CH[T.chordList[i]].split(' ').map(n => midi(n) + move), wet = gain(1, to); wet.connect(hall); const ins = pass % 2 ? T.second : power ? LEADS[power] : T.lead, len = T.beats * beat, v = { drift: .13, drive: .15 }[T.style] || .17;
    for (const n of T.notes[i]) if (n.m !== null) PLAY[ins](hz(n.m + move + (pass % 2 && T.style !== 'drive' && !T.level ? 12 : 0)), t + n.at * beat, n.len * beat * .94, ins === 'reed' ? v * .8 : v, wet);
    const S = T.style; if (S === 'roll') for (let k = 0; k < 8; k++) PLAY.pluck(hz(c[[0, 1, 2, 1, 0, 1, 2, 1][k]]), t + k * beat / 2, beat / 2, .07, wet);
    if (S === 'skip') for (const [k, x] of [[0, 0], [2, 2], [3, 1], [5, 2]]) PLAY[k ? 'pluck' : 'bass'](hz(c[x] - (k ? 0 : 0)), t + k * beat, beat, k ? .06 : .2, wet); if (S === 'skip') for (const k of [2, 5]) hiss(t + k * beat, .05, 'highpass', 6500, 1, .025, to);
    if (S === 'walk') { for (const [k, x] of [[0, 0], [2, 1]]) PLAY.bass(hz(c[x]), t + k * beat, beat * 1.4, .19, wet); for (const k of [1, 1.5, 3, 3.5]) PLAY.pluck(hz(c[2]), t + k * beat, beat * .5, .05, wet); }
    if (S === 'roll' || S === 'drift') for (const n of c) PLAY.pad(hz(n), t, len, S === 'drift' ? .085 : .04, wet);
    if (S === 'step') { PLAY.bass(hz(c[0]), t, beat * 2.4, .17, wet); PLAY.pluck(hz(c[1]), t + beat, beat, .06, wet); PLAY.pluck(hz(c[2]), t + 2 * beat, beat, .06, wet); }
    if (S === 'dawn') { PLAY.bass(hz(c[0]), t, beat * 5, .13, wet); for (const n of c) PLAY.pad(hz(n), t, len, .06, wet); }
    if (S === 'float') { PLAY.bass(hz(c[0]), t, beat * 2.8, .2, wet); for (const n of c.slice(1)) PLAY.glass(hz(n), t + beat, beat * 2, .055, wet); PLAY.pad(hz(c[1]), t, len, .05, wet); }
    if (S === 'moon') { PLAY.bass(hz(midi(T.low[i]) + 12), t, len, .17, wet); T.trip[i].forEach((g, q) => g.split(' ').forEach((n, k) => PLAY.pluck(hz(midi(n)), t + (q + k / 3) * beat, beat / 3, .075, wet))); }
    if (S === 'march') { PLAY.bass(hz(c[0]), t, beat, .22, wet); thump(t, .28, to); for (const k of [1, 2, 3]) { PLAY.pluck(hz(c[1]), t + k * beat, beat * .5, .06, wet); PLAY.pluck(hz(c[2]), t + k * beat, beat * .5, .06, wet); } hiss(t + 2 * beat, .05, 'highpass', 5200, 1, .04, to); }
    if (S === 'drive') { for (const k of [0, 1.5, 3, 4]) PLAY.bass(hz(c[k === 4 ? 1 : 0]), t + k * beat, beat * .7, .22, wet); for (const k of [0, 3]) thump(t + k * beat, .4, to); for (let k = 0; k < 10; k++) hiss(t + k * beat / 2, .04, 'highpass', 5200, 1, k % 3 ? .02 : .045, to); }
    return len;
  }

  const bus = (to, wet = true) => { const g = gain(1, to); if (wet) g.connect(hallFx); return g; };
  const FX = {
    tap(t, to) { PLAY.pluck(620, t, .05, .06, to); },
    coins(t, to) { [1568, 2093, 2637].forEach((f, i) => PLAY.glass(f, t + i * .07, .05, .07, to)); },
    job(t, to) { ['D5', 'A5', 'F#5'].forEach((n, i) => PLAY.glass(hz(midi(n)), t + i * .13, .2, .12, to)); },
    fit(t, to) { for (const d of [0, .16, .32]) { hiss(t + d, .06, 'bandpass', 2400, 5, .4, to); PLAY.pluck(300 + d * 300, t + d, .05, .12, to); } },
    alert(t, to) { for (const d of [0, .34]) { PLAY.reed(392, t + d, .13, .3, to); PLAY.reed(554, t + d + .14, .13, .3, to); } },
    launch(t, to) { hiss(t, 2.2, 'lowpass', 200, 1, .5, to, 1300, .5); thump(t, .45, to, 70); hiss(t, .5, 'highpass', 3000, 1, .08, to); },
    dock(t, to) { hiss(t, .8, 'highpass', 2600, 1, .1, to); thump(t + .5, .6, to, 110); hiss(t + .5, .14, 'bandpass', 700, 3, .5, to); PLAY.glass(330, t + .55, .2, .08, to); ['G4', 'D5'].forEach((n, i) => PLAY.glass(hz(midi(n)), t + 1 + i * .2, .3, .1, to)); },
    land(t, to) { hiss(t, 1.4, 'lowpass', 900, 1, .4, to, 120, .05); thump(t + .35, .6, to, 80); hiss(t + 1.1, .9, 'highpass', 3500, 1, .05, to); },
    jump(t, to) { const g = gain(0, to), o = osc('sawtooth', 55, t, t + 3.3, g), b = osc('sine', 110, t, t + 3.3, g); o.frequency.exponentialRampToValueAtTime(440, t + 2.8); b.frequency.exponentialRampToValueAtTime(1320, t + 2.8); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.09, t + 2.4); g.gain.exponentialRampToValueAtTime(.0001, t + 3.2); hiss(t + .4, 3, 'bandpass', 300, 2, .35, to, 5000, 2.3); },
    arrive(t, to) { thump(t, .5, to, 60); hiss(t, 1.8, 'lowpass', 3000, 1, .25, to, 150); ['D4', 'A4', 'E5'].forEach((n, i) => PLAY.glass(hz(midi(n)), t + .1 + i * .1, 1, .11, to)); },
    spark(t, to) { const g = gain(0, to), o = osc('square', 1500, t, t + .25, g); o.frequency.exponentialRampToValueAtTime(260, t + .2); env(g, t, .004, .13, .2); },
    lance(t, to) { const g = gain(0, to); osc('sawtooth', 740, t, t + .5, g); osc('sawtooth', 747, t, t + .5, g); env(g, t, .02, .11, .42); hiss(t, .4, 'bandpass', 3800, 4, .12, to); },
    thunder(t, to) { thump(t, .75, to, 170); hiss(t, .45, 'lowpass', 1400, 1, .6, to, 160); },
    sunline(t, to) { for (const f of [523, 784, 1046]) { const g = gain(0, to); osc('sawtooth', f, t, t + .7, g, f / 80); env(g, t, .05, .06, .55); } hiss(t, .5, 'highpass', 4200, 1, .1, to); },
    foe(t, to) { const g = gain(0, to), o = osc('sawtooth', 620, t, t + .3, g); o.frequency.exponentialRampToValueAtTime(120, t + .26); env(g, t, .004, .15, .25); },
    dart(t, to) { hiss(t, .65, 'bandpass', 700, 3, .4, to, 3200, .08); },
    hit(t, to) { hiss(t, .3, 'lowpass', 1800, 1, .5, to, 250); thump(t, .4, to, 130); },
    coat(t, to) { PLAY.glass(880, t, .1, .13, to); PLAY.glass(1244, t + .02, .1, .09, to); },
    miss(t, to) { hiss(t, .4, 'bandpass', 2600, 3, .12, to, 700, .1); },
    boom(t, to) { thump(t, .9, to, 120); hiss(t, 1.9, 'lowpass', 2600, 1, .8, to, 70); hiss(t + .1, .6, 'bandpass', 900, 2, .3, to, 200); },
    won(t, to) { ['D4', 'F#4', 'A4', 'D5'].forEach((n, i) => PLAY.reed(hz(midi(n)), t + i * .16, i === 3 ? .7 : .15, .2, to)); },
    lost(t, to) { ['A4', 'F4', 'D4'].forEach((n, i) => PLAY.glass(hz(midi(n)), t + i * .4, .6, .16, to)); },
    drill(t, to) { for (let i = 0; i < 7; i++) hiss(t + i * .13, .1, 'bandpass', 420 + (i % 2) * 160, 5, .8, to); },
  };
  // Set by measuring each one, so that nothing is lost and nothing makes anyone jump.
  for (const [k, v] of Object.entries({ spark: 3.6, foe: 3.4, lance: 2.6, sunline: 2.8, dart: 3, miss: 3.5, drill: 2.6, jump: 1.6, launch: 1.5, coat: 1.4, tap: 1.3, boom: .8 })) { const f = FX[k]; FX[k] = (t, to) => f(t, gain(v, to)); }
  // The engine: a low hum and rushing air. set(0 to 1) follows the journey.
  function engine() { const g = gain(0, fx), b = ctx.createBiquadFilter(), s = ctx.createBufferSource(); b.type = 'lowpass'; b.frequency.value = 180; s.buffer = noise; s.loop = true; s.connect(b).connect(g); s.start(); const h = gain(.16, g), o = [ctx.createOscillator(), ctx.createOscillator()]; o.forEach((x, i) => { x.type = 'triangle'; x.frequency.value = 52 + i * .7; x.connect(h); x.start(); }); return { set(v) { const t = ctx.currentTime; g.gain.setTargetAtTime(v * .16, t, .18); b.frequency.setTargetAtTime(150 + v * 620, t, .25); o.forEach((x, i) => x.frequency.setTargetAtTime(46 + v * 34 + i * .7, t, .3)); } }; }
  return { music, fx, bar, FX, bus, engine, gain };
}

const LOUD = [0, .3, .6, 1]; export const WORDS = ['off', 'quiet', 'medium', 'loud'];
// prefs: { music: 0 to 3, fx: 0 to 3 }, read each time, so changes count at once.
export function createSound(prefs) {
  let ctx = null, K = null, eng = null, mood = null, power = null, group = null, next = 0, i = 0, pass = 0, round = null, ducked = false, speed = -1;
  const Ctx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  const tune = () => (prefs.set === 'own' ? '' : 'c-') + mood;
  const level = () => { if (K) { const t = ctx.currentTime; K.music.gain.setTargetAtTime(LOUD[prefs.music] * (ducked ? .28 : 1) * .8, t, .12); K.fx.gain.setTargetAtTime(LOUD[prefs.fx] * (ducked ? .5 : 1), t, .08); } };
  function start() { if (group) { const old = group; old.gain.setTargetAtTime(0, ctx.currentTime, .5); setTimeout(() => old.disconnect(), 6000); } group = mood ? K.gain(1, K.music) : null; next = ctx.currentTime + .7; i = pass = 0; }
  function tick() { // write a little ahead, a bar at a time
    if (!ctx || ctx.state !== 'running' || !mood || !prefs.music || document.hidden) return; if (next < ctx.currentTime) next = ctx.currentTime + .1;
    while (next < ctx.currentTime + 1.6) { next += K.bar(tune(), i, pass, next, group, power); if (++i >= TUNES[tune()].bars.length) { i = 0; pass++; if (pass % 2 === 0 && mood !== 'battle') next += 14; } } // twice through, then a rest
  }
  const safe = f => (...a) => { try { return f(...a); } catch { /* the game never needs sound */ } };
  if (Ctx) setInterval(safe(tick), 400);
  return {
    // Browsers allow sound only after a press, so every press calls this.
    wake: safe(() => { if (!Ctx || (!prefs.music && !prefs.fx)) return; if (!ctx) { ctx = new Ctx(); K = build(ctx); K.music.gain.value = K.fx.gain.value = 0; eng = K.engine(); level(); start(); } if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); }),
    mood: safe((m, p = null) => { if (m === mood && p === power) return; mood = m; power = p; if (ctx) start(); }),
    play: safe((name, wait = 0) => { if (ctx && prefs.fx && ctx.state === 'running') K.FX[name](ctx.currentTime + .02 + wait, K.bus(K.fx)); }),
    // A round of a fight, in time with the picture. Giving the next order cuts the last one short.
    round: safe((log, gun, died) => { if (round) { round.disconnect(); round = null; } if (!ctx || !prefs.fx || ctx.state !== 'running') return; round = K.bus(K.fx); const t = ctx.currentTime + .05; log.forEach((l, n) => { const at = t + n * .95; K.FX[l.kind === 'dart' ? 'dart' : l.by === 'me' ? gun : 'foe'](at, round); const land = at + (l.kind === 'dart' ? .6 : .15); K.FX[!l.hit ? 'miss' : l.by !== 'me' && l.coat ? 'coat' : 'hit'](land, round); }); if (died) K.FX.boom(t + Math.max(.3, log.length * .52), round); }),
    engine: safe(v => { if (eng && Math.abs(v - speed) > .01) { speed = v; eng.set(v); } }),
    duck: safe(on => { if (on !== ducked) { ducked = on; level(); } }), changed: safe(() => { level(); if (ctx) start(); }),
    hidden: safe(h => { if (ctx) h ? ctx.suspend() : ctx.resume(); }), get state() { return { mood, power, tune: tune(), on: ctx?.state || 'none', bar: i, pass }; },
  };
}
