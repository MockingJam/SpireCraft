// Tanx, the War Chimera (Ancient, docs/design/ancients.md, 2026-12-23).
// STS2 art: a proud lion-like chimera standing in red volcanic ruins - tawny gold body with powerful forelegs and big
// paws, a mane shaped like a sunflower (a ring of bright yellow petals around the face over a brown inner ruff), a broad
// muzzle with a grin, fierce amber eyes; great white eagle wings raised from the shoulders; the tail is a green snake
// with its own head. Laughs at a fight.
//
// Bones: body, head, jaw, mane, petal_0..11, wing_l, wing_r, leg_fl/fr/bl/br, tail, tail_1, tail_2.
const { S, pat, glow, all, shine, stripes, B, rotBox } = require('../kit2');

const fur = pat(S('#f2d498', '#e2b874', '#cc9a56', '#b07e40', '#8e6230', '#6e4a24'), shine(0.6, 0.3));
const ruff = pat(S('#b07a40', '#94622e', '#784c22', '#5c3818'), (f, x, y) => ((x * 3 + y) % 4 === 0 ? 0.5 : 0));
const petal = pat(S('#fff0a0', '#ffd860', '#f0b830', '#d09420'), (f, x, y) => (x % 3 === 1 ? -0.3 : 0.2));
const muzzle = pat(S('#fcecd0', '#f0d6b0', '#dcbc90'), shine(0.5, 0.3));
const claw = S('#3e3630', '#2c2622', '#1e1a18');
const feather = pat(S('#ffffff', '#f2f0ea', '#dcd8ce', '#c0baae', '#a09a8e'), (f, x, y) => ((x % 3 === 0) ? 0.45 : 0));
const snake = pat(S('#a6d27a', '#86b85e', '#6a9c48', '#507e36', '#3c6228'), stripes('#3c6228', { period: 3, width: 1, axis: 'x', amount: 0.4 }));

const faceD = (x, y, w) => {
  if (y === 2 && (x === 1 || x === 2 || x === w - 2 || x === w - 3)) return '#4a2a14';   // heavy brows
  if (y === 3 && (x === 2 || x === w - 3)) return '#ffb020';                               // amber eyes
  if (y === 3 && (x === 1 || x === w - 2)) return '#2a1a0c';
  return null;
};
const muzzleD = (x, y, w) => {
  if (y === 0 && (x === Math.floor(w / 2) || x === Math.floor(w / 2) - 1)) return '#4a2a20';   // nose
  if (y === 3 && x > 0 && x < w - 1) return '#5a2a20';                                          // the grin
  if (y === 2 && (x === 1 || x === w - 2)) return '#5a2a20';
  return null;
};

const PETALS = 12;
const bones = [
  { name: 'body', pivot: [0, 18, 2], cubes: [
    B([-7, 14, -8], [14, 12, 12], fur),          // deep chest
    B([-6, 15, 4], [12, 10, 12], fur),           // narrower hind body
    B([-5, 13, -6], [10, 1, 18], muzzle),
  ] },
  { name: 'head', parent: 'body', pivot: [0, 26, -8], cubes: [
    B([-5, 24, -15], [10, 10, 8], fur, { detail: { north: faceD } }),
    B([-3.5, 24, -18], [7, 5, 3], muzzle, { detail: { north: muzzleD } }),
    B([-6, 32, -11], [2, 3, 2], fur), B([4, 32, -11], [2, 3, 2], fur),     // ears
  ] },
  { name: 'jaw', parent: 'head', pivot: [0, 24, -12], cubes: [B([-3, 22, -17], [6, 2, 5], muzzle)] },
  { name: 'mane', parent: 'head', pivot: [0, 29, -9], cubes: [B([-8, 20, -10], [16, 16, 5], ruff)] },
  ...Array.from({ length: PETALS }, (_, i) => {
    const a = (i / PETALS) * Math.PI * 2, r = 9.5;
    return rotBox('petal_' + i, 'mane', [Math.sin(a) * r, 28 + Math.cos(a) * r, -9], [4, 6, 1], [0, 0, -(i / PETALS) * 360], petal);
  }),
  // the great white wings, raised
  { name: 'wing_l', parent: 'body', pivot: [-6, 25, -2], rot: [-10, 20, 40], cubes: [
    B([-26, 24, -4], [20, 2, 9], feather), B([-24, 20, -3], [16, 4, 8], feather), B([-30, 23, -3], [5, 2, 7], feather)] },
  { name: 'wing_r', parent: 'body', pivot: [6, 25, -2], rot: [-10, -20, -40], cubes: [
    B([6, 24, -4], [20, 2, 9], feather), B([8, 20, -3], [16, 4, 8], feather), B([25, 23, -3], [5, 2, 7], feather)] },
  { name: 'leg_fl', parent: 'body', pivot: [-4.5, 16, -4], cubes: [B([-7, 2, -7], [5, 14, 5], fur), B([-7.5, 0, -8.5], [6, 3, 6], fur), B([-7.5, 0, -9], [6, 1, 1], claw)] },
  { name: 'leg_fr', parent: 'body', pivot: [4.5, 16, -4], cubes: [B([2, 2, -7], [5, 14, 5], fur), B([1.5, 0, -8.5], [6, 3, 6], fur), B([1.5, 0, -9], [6, 1, 1], claw)] },
  { name: 'leg_bl', parent: 'body', pivot: [-4, 16, 12], cubes: [B([-6.5, 2, 10], [5, 14, 5], fur), B([-7, 0, 9], [6, 2, 6], fur)] },
  { name: 'leg_br', parent: 'body', pivot: [4, 16, 12], cubes: [B([1.5, 2, 10], [5, 14, 5], fur), B([1, 0, 9], [6, 2, 6], fur)] },
  // the snake tail rises behind and looks forward
  { name: 'tail', parent: 'body', pivot: [0, 22, 16], rot: [50, 0, 0], cubes: [B([-1.5, 20.5, 16], [3, 3, 10], snake)] },
  { name: 'tail_1', parent: 'tail', pivot: [0, 22, 26], rot: [25, 0, 0], cubes: [B([-1.5, 20.5, 26], [3, 3, 8], snake)] },
  { name: 'tail_2', parent: 'tail_1', pivot: [0, 22, 34], rot: [-50, 0, 0], cubes: [
    B([-2, 20, 33], [4, 4, 6], snake, { detail: { up: (x, y, w) => (y === 1 && (x === 0 || x === w - 1) ? '#ffcc30' : null) } })] },
];

module.exports = { tanx: { render: 'cutout', bones } };
