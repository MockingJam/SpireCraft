// Wongo (STS2 event NPC, the clerk of Wongo's Bargain Bin) - rebuilt from the painting, 2026-12-29. Model 32 px tall, built
// 1.4 times as large (45 px). What makes him this character, strongest first:
//   * a chubby dark-brown capybara clerk: broad flat-topped head, shaggy brown bangs over tired half-closed amber eyes,
//     broad dusty-plum nose with dark nostrils, warm pinkish-tan upper lip, sulky mouth, curved drooping pale whiskers;
//   * swept-back dark brown ears with muted mauve inner ear, thick neck and double chin;
//   * a snug peaked grey-blue diner/clerk side-cap with a green stripe, small front visor and dark badge;
//   * a blue-grey collared work shirt (separate sleeve material so arms stay blue-grey), dark grey apron with a khaki-tan
//     chest bib, dark straps, tilted white-outlined red "W" emblem and green button;
//   * arms folded across his lower belly below the bib; short legs.
// Colours: fur #7c5634 / #583b22 / #342212; muzzle #a8826a / #88644e; nose #74546e / #52384e; shirt #6c869c / #4c6478 / #2e3e4e;
// apron #5c626c / #424750; bib #a49470; cap #8c969e / #626c74, band #469658.
// Bones: body, head (pivot at the neck), leg_l, leg_r. The folded arms hang on body.
const { model, solid, mottle3, topLight } = require('../sculpt');

// apron + rounded khaki-tan bib painted only on the torso (NOT on sleeves!)
const apron = p => {
  const ax = Math.abs(p[0]);
  if (p[2] > -4.4) return 0;
  if (p[1] > 21.0 && p[1] < 28.0 && ax < 5.4) return ax > 4.6 || p[1] > 27.2 ? '#8e7e5c' : '#a69672';
  return p[1] < 22.0 && p[1] > 7.0 && ax < 7.6 ? (ax > 6.8 ? '#464c56' : '#5c626c') : 0;
};
const shirt = solid(['#6c869c', '#5c768c', '#4c6478', '#3c5064', '#2e3e4e'], { y: [6, 30], grad: 1.8, start: 0.4, paint: [mottle3(0.45, 4, 3), apron] });
const sleeve = solid(['#6c869c', '#5c768c', '#4c6478', '#3c5064', '#2e3e4e'], { y: [6, 30], grad: 1.8, start: 0.4, paint: [mottle3(0.45, 4, 4), topLight(0.3)] });
const collarM = solid(['#9cb0c0', '#7e94a6'], { y: [28, 31], paint: p => (p[1] < 29.2 ? '#b8ae88' : 0) });
const strapM = solid(['#505660', '#3e444e'], { y: [26, 31] });
const fur = solid(['#7c5634', '#6a482a', '#583b22', '#462e1a', '#342212'], { y: [28, 44], grad: 1.7, start: 0.3, paint: [mottle3(0.5, 3, 5), p => (Math.sin(p[0] * 1.9 + p[1] * 2.1) > 0.84 ? 0.35 : 0)] });
const paw = solid(['#6e4c2e', '#5a3d24', '#442d18'], { y: [14, 24], grad: 1, start: 0.4, paint: [mottle3(0.35, 2, 6), topLight(0.35)] });
const muzzle = solid(['#a8826a', '#98725c', '#825e4a', '#6c4c3a'], { y: [29, 36], grad: 1.3, start: 0.25, paint: mottle3(0.25, 2, 4) });
const nose = solid(['#7a5a74', '#664860', '#50364c'], { y: [33, 38], paint: topLight(0.45) });
const dark = solid(['#26180e', '#1a1008'], { y: [30, 38] });
const lid = solid(['#725030', '#5a3e24'], { y: [36, 39] });
const white = solid(['#dedad0', '#c0bcb2'], { y: [29, 35] });
const cap = solid(['#929ca4', '#808a92', '#6e7880', '#5c666e'], { y: [40, 46], grad: 1.2, start: 0.2, paint: [mottle3(0.25, 3, 2), topLight(0.45)] });
const band = solid(['#4ea060', '#3e8a4e', '#30703e'], { y: [40, 43] });
const badge = solid(['#3c424a', '#2c3038'], { y: [41, 45] });
const tag = solid(['#f2eee4', '#dedad0'], { y: [22, 28] });
const pin = solid(['#4aa854', '#34883e'], { y: [24, 28], paint: topLight(0.5) });
const trousers = solid(['#3e4654', '#303844', '#242a34'], { y: [0, 9] });
const feet = solid(['#5a3d24', '#462e1a', '#342212'], { y: [0, 3] });
const W = [
  '.......',
  '.R...R.',
  '.R.R.R.',
  '.R.R.R.',
  '..R.R..',
  '.......',
];

const m = model();
const lump = (bone, c, size, mat, k = 0) => { for (const a of [0, 1, 2]) { const s = size.map((v, i) => (i === a ? v : v - 1)); m.box(bone, c.map((v, i) => v - s[i] / 2), s, mat, { inflate: k }); } };
m.joint('body', null, [0, 9, 0]);

// ---------------------------------------------------------------- chubby torso in work shirt + dark grey apron & khaki bib
m.ball('belly', 'body', [0, 17.6, 0.2], [20, 20, 17], shirt, { cut: 5, flat: 'down' });
m.ball('chest', 'body', [0, 25.4, 0.6], [19, 8, 14], shirt, { cut: 3 });
m.box('body', [-5.5, 21.4, -8.55], [11, 6, 1], shirt);                                       // raised khaki bib
for (const s of [-1, 1]) m.bar('strap' + (s < 0 ? '_l' : '_r'), 'body', [s * 4.8, 27.4, -8.1], [s * 6.2, 30.2, -3], [2, 1], strapM, { ref: [0, 0.8, -0.6] });
// crisp tilted red "W" badge with full white margin on all 4 sides + round green button on right of bib
m.tilt('tag', 'body', [-2.6, 24.8, -8.85], [7, 6, 1], [0, 0, 12], tag, { inflate: -0.25, detail: { north: (x, y) => (W[y][x] === 'R' ? '#cc2e2e' : null) } });
m.box('body', [3.0, 25.4, -8.95], [2, 2, 1], pin, { inflate: -0.15 });
// collared neckline with pale trim
for (const s of [-1, 1]) m.tilt('collar' + (s < 0 ? '_l' : '_r'), 'body', [s * 2.6, 29.4, -5.4], [4, 1, 3], [30, s * 20, s * -20], collarM);

// ---------------------------------------------------------------- short legs
for (const [n, x] of [['leg_l', -4.4], ['leg_r', 4.4]]) {
  m.joint(n, 'body', [x, 8, 0]);
  m.taper(n + '_leg', n, [[x, 8.5, 0], [x, 2.4, -0.2]], 6, 5, trousers, { parts: 2 });
  lump(n, [x, 1.5, -1.2], [5, 3, 7], feet);
}

// ---------------------------------------------------------------- blue-grey sleeves folded cleanly across lower belly below the bib
for (const s of [-1, 1]) {
  const k = s < 0 ? '_l' : '_r', y = s < 0 ? 15.8 : 17.8, z = s < 0 ? -9.4 : -10.2;
  m.ball('shoulder' + k, 'body', [s * 9.2, 26.0, 0.6], [6, 7, 8], sleeve, { cut: 2 });
  m.taper('upper' + k, 'body', [[s * 10, 26, 0.4], [s * 11.2, 21.0, -1.6], [s * 10.2, y, -4.4]], [5.4, 5.4], [4.6, 4.6], sleeve, { parts: 3 });
  m.taper('fore' + k, 'body', [[s * 10, y + 0.2, -4.6], [s * 5, y, z], [s * -3.4, y + 0.3, z - 0.2]], [4.6, 4.2], [4, 3.6], sleeve, { parts: 3 });
  lump('body', [s * -5.4, y + 0.3, z + 0.2], [4, 4, 4], paw);
}

// ---------------------------------------------------------------- capybara head: dark brown fur, shaggy bangs, plum nose, drooping whiskers
m.joint('head', 'body', [0, 29, -1]);
m.ball('neck', 'head', [0, 30.8, -1.4], [14, 6, 12], fur, { cut: 2 });
m.ball('skull', 'head', [0, 36.2, -0.6], [13, 11, 12], fur, { cut: 3 });
m.ball('snout', 'head', [0, 33.6, -6.2], [10, 7, 8], fur, { cut: 2 });
// subtle warm pinkish-tan philtrum & lip under broad dusty-plum nose
m.box('head', [-3.0, 30.6, -10.4], [6, 4, 3], muzzle, { detail: { north: (x, y) => (x === 2 && y >= 2 ? '#583b22' : null) } });
m.box('head', [-2.5, 34.4, -10.8], [5, 2, 2], nose, { detail: { north: (x, y) => (y === 1 && (x === 1 || x === 3) ? '#2a1822' : null) } });
m.box('head', [-2.5, 34.0, -9.2], [5, 1, 3], nose);
m.box('head', [-3.0, 29.8, -9.9], [6, 1, 1], dark, { inflate: -0.1 });
// shaggy brown bangs falling over the brow + tired half-closed amber eyes
m.tilt('bangs_c', 'head', [0, 39.2, -6.8], [7, 2, 2], [18, 0, 0], fur);
for (const s of [-1, 1]) {
  const k = s < 0 ? '_l' : '_r';
  m.tilt('bang' + k, 'head', [s * 3.6, 38.8, -6.7], [3, 2, 2], [14, s * -10, s * 16], fur);
  m.box('head', [s * 4.2 - 1, 36.8, -6.7], [2, 1, 1], dark, { detail: { north: x => (x === (s < 0 ? 1 : 0) ? '#d0a240' : null) } });
  m.box('head', [s * 4.2 - 1.5, 37.6, -6.9], [3, 1, 1], lid);
  m.box('head', [s * 4.2 - 1.5, 36.0, -6.6], [3, 1, 1], lid, { inflate: -0.08 });
  // dark brown swept-back ears with subtle mauve inner face
  m.tilt('ear' + k, 'head', [s * 6.0, 39.0, 0.8], [2, 2, 4], [8, s * -20, s * -16], fur, { detail: { north: () => '#6c4c5c' } });
  // delicate pale whiskers curving outward and gracefully DOWNWARD
  for (let i = 0; i < 3; i++) {
    m.taper('whisker' + k + i, 'head', [
      [s * 2.8, 32.8 - i * 0.5, -9.6],
      [s * 5.8, 32.1 - i * 0.85, -9.0 + i * 0.3],
      [s * 8.2, 30.2 - i * 1.15, -8.0 + i * 0.5],
    ], 0.52, 0.25, white, { parts: 2 });
  }
}

// ---------------------------------------------------------------- smooth folded grey-blue diner side-cap with green stripe (no stair-steps)
m.box('head', [-4.5, 40.6, -5.2], [9, 2, 9], cap);
m.box('head', [-4.5, 41.2, -5.5], [9, 1, 9], band, { inflate: 0.16 });
m.box('head', [-2.5, 42.0, -4.6], [5, 3, 8], cap);
for (const s of [-1, 1]) m.tilt('cap_side' + (s < 0 ? '_l' : '_r'), 'head', [s * 2.4, 43.2, -0.8], [2, 4, 8], [0, 0, s * -26], cap);
m.tilt('cap_front', 'head', [0, 43.4, -4.6], [6, 3, 2], [-18, 0, 0], cap);
m.tilt('visor', 'head', [0, 40.7, -6.4], [7, 1, 2], [-16, 0, 0], cap);
m.box('head', [-1, 42.9, -5.7], [2, 2, 1], badge, { inflate: -0.1 });

module.exports = { wongo: m.done() };
