// Relic Trader (STS2 event NPC) - rebuilt from the painting, 2026-12-29. Model 37 px tall, built 1.3 times as large (48 px).
// What makes him this character, strongest first:
//   * a tall figure in a deep dark indigo-violet hooded cloak, the hood high and pointed, overhanging the face;
//   * the face lost in pitch-black shadow inside the hood, only a sinister curved grin of golden-ochre teeth;
//   * he holds one side of the cloak wide open with a bandaged, brown-gloved hand at shoulder height: its inside is a dark
//     stitched pocket grid hung with colourful miniature relics (blue feather, silver shuriken/kunai, red-white jar, cracked
//     gold orb, blue beads, green sprout, meat on bone, horn, spool, green fang);
//   * the other arm, wrapped in silver-grey bandage cuffs with an open brown hand, reaches across from the left gesturing palm-up;
//   * the cloak falls in heavy dark folds and ends in broad dramatic jagged points, longest on the far side.
// Colours: cloak #564488 / #35275c / #1b1334 / #120c24; inside #2d253c / #161120; bandage #98a8bc / #5e6e82;
// glove #9e6e36 / #5c3c1c; teeth #c89c4e / #8c662a.
// Bones: body, head (the hood, pivot at the neck), cape (the back of the cloak). The open side hangs on body.
const { model, solid, mottle3, topLight, hash3, add, scl } = require('../sculpt');

const folds = (p, n) => (Math.sin(p[0] * 1.2 + p[2] * 0.85 + p[1] * 0.1) > 0.58 ? 0.55 : 0);
const cloak = solid(['#564488', '#453572', '#35275c', '#261b46', '#1b1334', '#120c24'], { y: [0, 50], grad: 2.1, start: 0.3, paint: [mottle3(0.45, 5, 3), folds] });
const hood = solid(['#5e4b92', '#4c3b7c', '#3b2c66', '#2b1f4e', '#1c1438'], { y: [32, 51], grad: 1.5, start: 0.2, paint: [mottle3(0.4, 4, 5), folds] });
const shadow = solid(['#120c1a', '#0a0710'], { y: [34, 46] });
const core = solid(['#181124', '#100b18'], { y: [0, 34] });
const inside = solid(['#2d253c', '#251e32', '#1d1728', '#161120'], { y: [6, 38], grad: 1, start: 0.3 });
const grinMat = solid(['#120c1a', '#0c0812'], { y: [35, 39] });
const band = solid(['#a4b4c8', '#8c9cb0', '#748498', '#5c6c80'], {
  y: [18, 34], grad: 1, start: 0.25,
  paint: [p => (Math.sin(p[0] * 3.0) > 0.72 ? { color: '#384252', t: 0.72 } : 0)],
});
const glove = solid(['#a8763c', '#92622e', '#764c22', '#563618'], { y: [18, 40], grad: 1.4, start: 0.3, paint: [mottle3(0.35, 2, 4), topLight(0.45)] });
const C = c => solid([c, c], { y: [0, 50], paint: topLight(0.5) });
const RELIC = {
  gold: C('#e0b038'), teal: C('#34a09a'), red: C('#c83838'), green: C('#6cb840'), blue: C('#3478d8'),
  silver: C('#c8ced8'), tan: C('#b88844'), mush: C('#9e5450'), bead: C('#5ca8e0'), dkgreen: C('#428e38'), grey: C('#707888'),
};

const m = model();
const lump = (bone, c, size, mat, k = 0) => { for (const a of [0, 1, 2]) { const s = size.map((v, i) => (i === a ? v : v - 1)); m.box(bone, c.map((v, i) => v - s[i] / 2), s, mat, { inflate: k }); } };
// broad triangular Gothic cloak points (no noisy 1px comb fringe)
const jagged = (phase, deep = 1.2) => (u, v, w, h) => v < h - Math.floor(Math.abs(((u + phase) % 6) - 3) * deep);
m.joint('body', null, [0, 18, 0]);

// ---------------------------------------------------------------- the dark violet robe + broad jagged hem
m.taper('robe_a', 'body', [[0, 34, -0.6], [0, 4.5, 1.4]], [15, 11], [20, 15], cloak, { parts: 4 });
m.taper('robe_b', 'body', [[0, 34, -0.6], [0, 4.5, 1.4]], [11, 14], [16, 18], cloak, { parts: 4 });
m.box('body', [1, 6, -6.6], [6, 26, 2], core);
for (let i = 0; i < 8; i++) {
  const a = i / 8 * Math.PI * 2, s = Math.sin(a), k = Math.cos(a), r = [9.5, 7.3];
  const top = [s * r[0], 7.5, 1.4 - k * r[1]], low = [s * (r[0] + 1.4), 0, 1.4 - k * (r[1] + 1.2)];
  m.card('hem' + i, 'body', top, low, 8, cloak, { face: [s, 0.15, -k], mask: jagged(i * 2, 1.3) });
}
// heavy sweeping folds on the viewer's left hanging into long sharp tails
for (const [i, a, b, w, f] of [
  [0, [-6.8, 33, -1.6], [-13.0, 5, -3.4], 7, [-0.6, 0.1, -1]],
  [1, [-8.4, 31, 1.0], [-14.6, 8, 0.4], 7, [-1, 0.1, -0.3]],
  [2, [-6.2, 30, -3.8], [-9.8, 1.5, -6.2], 6, [-0.3, 0.1, -1]],
  [3, [-8.0, 29, 3.4], [-12.2, 4, 5.4], 7, [-1, 0.1, 0.5]],
]) m.card('drape' + i, 'body', a, b, w, cloak, { face: f, mask: jagged(i * 3, 3) });
m.ball('mantle', 'body', [-0.6, 32.4, 0.4], [19, 6, 13], cloak, { cut: 2 });

// ---------------------------------------------------------------- back of the cloak: curved 3-panel cape
m.joint('cape', 'body', [0, 33, 5]);
for (const [i, x, ry] of [[0, -5.6, -24], [1, 0, 0], [2, 5.6, 24]]) {
  const top = [x * 0.9, 33.6, 6], low = [x * 1.35, 1, 9.4 + (i === 1 ? 0.8 : 0)];
  m.card('back' + i, 'cape', top, low, 8, cloak, { face: [Math.sin(ry * Math.PI / 180), 0, Math.cos(ry * Math.PI / 180)], mask: jagged(i * 2 + 1, 2) });
}

// ---------------------------------------------------------------- open cloak flap lined with stitched pockets & painted STS2 relics
const O = [5.2, 7, -1.6], U = [0.94, 0, -0.34], N = [-0.34, 0, -0.94], at = (u, v, o = 0) => add(add(O, scl(U, u)), add([0, v, 0], scl(N, o)));
const ROT = [0, 20, 0];
m.tilt('flap', 'body', at(7.5, 14.5, -0.5), [15, 29, 1], ROT, cloak, { mask: (f, x, y, w, h) => y < h - 1 - Math.abs((x % 5) - 2) || f === 'up' });
m.tilt('board', 'body', at(7.5, 15.5, 0.5), [14, 27, 1], ROT, inside, {
  mask: (f, x, y, w, h) => y < h - Math.floor(hash3(x, 5, 1, 2) * 2),
  detail: { north: (x, y) => (x % 3 === 1 ? '#120d1a' : (y + 1) % 4 === 0 ? '#120d1a' : (y + 1) % 4 === 1 ? '#3c3252' : null) },
});
m.bar('flap_top', 'body', at(-0.5, 29.6, -0.2), at(15.4, 29.2, 0.2), [2, 2], cloak, { ref: N });

// recognizable miniature relics in the pockets: [u, v, size, matKey, optional north pixel detail]
const RELICS = [
  [2.2, 26.6, [2, 2, 1], 'silver', (x, y) => (x === 0 && y === 0 ? '#251e32' : x === 1 && y === 1 ? '#eef2f8' : null)],             // kunai
  [5.2, 27.0, [2, 3, 1], 'blue', (x, y) => (x === 1 && y === 1 ? '#80c8ff' : x === 0 && y === 2 ? '#1e4288' : null)],               // blue feather
  [8.2, 26.8, [2, 2, 1], 'green', (x, y) => (x === 0 && y === 1 ? '#251e32' : x === 1 && y === 0 ? '#a8e868' : null)],              // sprout
  [11.4, 26.6, [3, 2, 1], 'silver', (x, y) => (x === 1 && y === 1 ? '#586070' : y === 0 && x === 1 ? '#251e32' : null)],             // shuriken
  [4.4, 22.4, [2, 3, 1], 'red', (x, y) => (y === 0 ? '#e6b840' : y === 1 ? '#eae4d8' : null)],                                       // red-white jar
  [7.4, 22.4, [2, 2, 1], 'gold', (x, y) => (x === 1 && y === 1 ? '#8c6018' : x === 0 && y === 0 ? '#fff098' : null)],               // cracked egg
  [11.6, 22.4, [3, 1, 1], 'bead', (x) => (x === 1 ? '#a0dcff' : null)],                                                              // prayer beads
  [1.8, 18.4, [2, 2, 1], 'teal', (x, y) => (x === 0 && y === 0 ? '#78e0d8' : null)],                                                 // teal relic
  [5.4, 18.4, [2, 2, 1], 'green', (x, y) => (x === 1 && y === 0 ? '#c4d858' : null)],                                                // pear/stone
  [8.6, 18.4, [2, 2, 1], 'gold', (x, y) => (x === 0 && y === 1 ? '#251e32' : '#ffe048')],                                            // glowing orb
  [11.8, 18.4, [2, 1, 1], 'dkgreen', (x) => (x === 0 ? '#90dc60' : null)],                                                           // emerald tablet
  [3.4, 14.4, [3, 2, 1], 'tan', (x, y) => (x === 2 && y === 0 ? '#251e32' : x === 0 ? '#7c5624' : null)],                            // curved horn
  [9.4, 14.4, [3, 2, 1], 'mush', (x, y) => (x === 2 && y === 0 ? '#ece6da' : x === 0 ? '#6e3430' : null)],                           // meat on bone
  [6.4, 10.4, [2, 2, 1], 'grey', (x, y) => (x === 1 && y === 1 ? '#b88844' : null)],                                                 // thread spool
  [13.0, 11.2, [2, 4, 1], 'dkgreen', (x, y) => (x === 0 && y >= 2 ? '#251e32' : y === 0 ? '#76c848' : null)],                        // lizard tail/fang
];
RELICS.forEach(([u, v, s, c, d], i) => m.tilt('relic' + i, 'body', at(u, v, 1.35), s, ROT, RELIC[c], d ? { detail: { north: d } } : {}));

// upper arm holding the cloak corner: violet sleeve -> silver bandage cuff -> gripping brown glove
m.taper('sleeve_up', 'body', [[5.6, 32, -0.6], at(8.2, 30.2, -0.5), at(12.2, 29.6, -0.3)], [4.2, 4.2], [3.2, 3.2], cloak, { parts: 3 });
m.taper('band_up', 'body', [at(11.8, 29.6, -0.2), at(14.5, 29.5, 0.2)], [3.0, 3.0], [2.8, 2.8], band, { parts: 2 });
lump('body', at(15.6, 29.4, 0.4), [3, 4, 3], glove);
m.taper('glove_f', 'body', [at(15.8, 31, 0.2), at(17.2, 30.6, -0.4), at(17.6, 29, -0.8)], 1.6, 1, glove, { parts: 3 });

// lower gesturing arm emerging from the left folds across the body, wrapped in silver-grey bands, palm-up open hand
m.taper('arm_low', 'body', [[-4.0, 26.8, -4.4], [-1.6, 23.0, -7.2], [2.4, 22.2, -8.2]], [4.4, 4.2], [3.2, 3.2], cloak, { parts: 3 });
m.taper('bandage', 'body', [[1.8, 22.2, -8.2], [7.2, 21.8, -8.0]], [3.0, 3.0], [2.6, 2.6], band, { parts: 3 });
lump('body', [8.6, 21.6, -7.8], [3, 2, 3], glove);
for (let i = 0; i < 3; i++) m.taper('finger' + i, 'body', [[9.8, 21.8, -8.6 + i * 0.9], [11.6, 22.2, -8.8 + i * 0.85]], 1.0, 0.65, glove, { parts: 1 });
m.taper('thumb', 'body', [[8.8, 22.4, -9.0], [9.8, 23.4, -9.4]], 1.0, 0.65, glove, { parts: 1 });

// ---------------------------------------------------------------- smooth pointed cowl: slanted side walls + sleek overhanging peak
m.joint('head', 'body', [0, 34, -0.6]);
m.ball('hood', 'head', [0, 39.6, 1.0], [12, 11, 12], hood, { cut: 2 });
// two wide slanted hood roof/cheek panels leaning INWARD to form a clean pointed ridge without gaps or stair-steps
for (const s of [-1, 1]) {
  m.tilt('cowl' + (s < 0 ? '_l' : '_r'), 'head', [s * 3.0, 41.8, 0.2], [3, 10, 12], [10, s * 6, s * -26], hood);
}
m.taper('peak', 'head', [[0, 44.0, 2.8], [0, 46.8, -1.6], [0, 45.2, -7.8]], [6.0, 6.0], [1.4, 1.2], hood, { parts: 4, ease: 1.1 });
// deep black inner void, narrow pointed top, wider jaw
m.box('head', [-4, 34.2, -6.5], [8, 6, 3], shadow);
m.box('head', [-3, 39.8, -6.3], [6, 3, 3], shadow);
m.box('head', [-2, 42.6, -6.1], [4, 2, 3], shadow);
// thick side rims sweeping smoothly up into the overhanging front tip
for (const s of [-1, 1]) {
  m.taper('rim' + (s < 0 ? '_l' : '_r'), 'head', [[s * 0.7, 44.8, -7.5], [s * 3.6, 41.2, -7.2], [s * 5.0, 37.2, -6.9], [s * 5.2, 33.6, -6.4]], [2.8, 2.8], [3.2, 2.8], hood, { parts: 4 });
}
// sinister upward-curving grin of vertically aligned golden-ochre teeth (no checkerboard)
const GRIN = [
  'M.....M',
  'MTMTMTM',
  '.MTMTM.',
];
const GC = { T: '#caa052', M: '#9c7634' };
m.box('head', [-3.5, 35.6, -6.85], [7, 3, 1], grinMat, { detail: { north: (x, y) => GC[GRIN[y][x]] || null } });

module.exports = { relic_trader: m.done() };
