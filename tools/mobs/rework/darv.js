// Darv the Hoarder (Ancient, docs/design/ancients.md, 2026-12-23).
// STS2 art: a small purple furry imp - big round head, a huge underbite jaw with a row of blunt teeth, small yellow
// eyes, two short curved pale horns, stubby arms - perched on the back of a big grey-green bipedal lizard (heavy thighs,
// three-toed feet, long tail, blunt snout), which carries his whole collection: a rolled tent, packs and a crate tied on,
// a pole with a little pennant and a hanging lantern.
//
// Bones: body (the lizard), head, leg_l, leg_r, tail, tail_1, darv, darv_head, horn_l_*, horn_r_*, arm_l, arm_r, pole.
const { S, pat, glow, all, shine, stripes, folds, plate, B, rotBox } = require('../kit2');
const { horn, tufts } = require('./helpers');

const scales = pat(S('#b6c4a4', '#98aa88', '#7c9070', '#62765a', '#4c5e46', '#3a4836'), all(
  stripes('#58704e', { period: 4, width: 1, axis: 'x', amount: 0.35, faces: ['up', 'east', 'west'] }), shine(0.5, 0.3)));
const belly = pat(S('#e0dcbc', '#c8c4a0', '#acaa86', '#90906c'), (f, x, y) => (f !== 'up' && f !== 'down' && y % 2 === 0 ? 0.3 : 0));
const claw = S('#5a564c', '#46423a', '#34302a', '#24221e');
const fur = pat(S('#c6a8e6', '#a888d2', '#8c6cba', '#72549e', '#5a4084', '#44306a'), all(
  (f, x, y) => ((x * 7 + y * 3) % 5 === 0 ? 0.6 : 0), shine(0.5, 0.3)));
const hornM = pat(S('#f0e6d0', '#dccfb2', '#c2b394', '#a29274'), (f, x, y) => (y % 2 === 0 ? 0.35 : 0));
const cloth = pat(S('#d89a6a', '#bc7c50', '#9c603c', '#7c4a2e'), folds(4));
const canvas = pat(S('#e6dcc0', '#cfc3a2', '#b4a684', '#968866'), folds(3));
const wood = pat(S('#b48a58', '#986f44', '#7a5634', '#5e4028'), plate({ rows: 3, rivet: false }));
const rope = S('#d8c08a', '#b89e6a', '#94784c');
const flag = pat(S('#e06a5a', '#c44c40', '#a0382e'), stripes('#f2d27a', { period: 4, width: 1, axis: 'y', amount: 0.9 }));
const lampM = glow(S('#fff2b0', '#ffd668', '#f0a838', '#c87a20'));
const metal = S('#a09a8c', '#807a6e', '#625e54', '#46423c');

const lizardFace = (x, y, w) => {
  if (y === 2 && (x === 1 || x === w - 2)) return '#e8c040';     // eyes on the sides of the snout
  if (y === 2 && (x === 2 || x === w - 3)) return '#2a2010';
  if (y === 5 && x > 0 && x < w - 1) return '#3a3426';           // mouth line
  return null;
};
// Darv's face: small yellow eyes over a wide underbite of blunt teeth
const darvFace = (x, y, w) => {
  if (y === 3 && (x === 2 || x === w - 3)) return '#f6d84a';
  if (y === 3 && (x === 3 || x === w - 4)) return '#1c1420';
  if (y === 2 && (x === 1 || x === 2 || x === w - 2 || x === w - 3)) return '#4a3466';   // heavy brows
  return null;
};
const jawFace = (x, y, w) => {
  if (y === 0 && x > 0 && x < w - 1) return x % 2 === 1 ? '#f2ecd8' : '#cfc6ac';   // teeth along the top of the jaw
  if (y === 1 && x > 1 && x < w - 2) return '#3a2030';
  return null;
};

const bones = [
  // ---- the lizard
  { name: 'body', pivot: [0, 15, 0], cubes: [
    B([-6, 10, -8], [12, 10, 18], scales),
    B([-5, 9, -7], [10, 1, 16], belly),
    B([-5, 12, -12], [10, 9, 5], scales),                     // chest rising into the neck
  ] },
  { name: 'head', parent: 'body', pivot: [0, 18, -12], rot: [8, 0, 0], cubes: [
    B([-4, 15, -22], [8, 7, 11], scales, { detail: { north: lizardFace } }),
    B([-3.5, 13, -21], [7, 2, 9], belly),                     // lower jaw
    B([-3, 21, -18], [6, 2, 5], scales),                      // brow ridge
  ] },
  { name: 'leg_l', parent: 'body', pivot: [-6, 13, 2], cubes: [
    B([-9, 6, -1], [5, 9, 7], scales),
    B([-8.5, 0, 0], [4, 7, 4], scales),
    B([-9, 0, -3], [5, 2, 4], claw),
  ] },
  { name: 'leg_r', parent: 'body', pivot: [6, 13, 2], cubes: [
    B([4, 6, -1], [5, 9, 7], scales),
    B([4.5, 0, 0], [4, 7, 4], scales),
    B([4, 0, -3], [5, 2, 4], claw),
  ] },
  { name: 'tail', parent: 'body', pivot: [0, 14, 10], rot: [-12, 0, 0], cubes: [B([-4, 10, 10], [8, 7, 10], scales)] },
  { name: 'tail_1', parent: 'tail', pivot: [0, 13, 20], rot: [-10, 0, 0], cubes: [B([-2.5, 10, 20], [5, 5, 10], scales), B([-1.5, 10.5, 30], [3, 3, 7], scales)] },
  // ---- the load on its back
  { name: 'pack', parent: 'body', pivot: [0, 20, 2], cubes: [
    B([-7, 20, -3], [14, 1, 14], cloth),                      // saddle blanket
    B([-5, 21, 3], [10, 7, 7], wood),                         // the crate
    B([-6, 28, 2], [12, 4, 4], canvas),                       // rolled tent across the top
    B([-9, 17, 1], [3, 6, 6], canvas),                        // side packs
    B([6, 17, 1], [3, 6, 6], cloth),
    B([-7.5, 20.5, 5], [15, 1, 1], rope),
  ] },
  { name: 'pole', parent: 'pack', pivot: [5, 28, 9], rot: [-8, 0, 6], cubes: [
    B([4.5, 21, 8.5], [1, 22, 1], wood),
    B([5.5, 37, 9], [7, 4, 0], flag),
    B([4, 32, 8], [3, 1, 3], metal),
  ] },
  rotBox('lamp', 'pole', [3, 30, 9], [2, 3, 2], [0, 0, 0], lampM),
  // ---- Darv, perched at the front of the load
  { name: 'darv', parent: 'body', pivot: [0, 22, -4], cubes: [
    B([-4, 21, -7], [8, 7, 6], fur, { mask: tufts(1, 3) }),
    B([-3, 20, -8], [6, 2, 3], fur),                          // little legs tucked over the lizard's shoulders
  ] },
  { name: 'darv_head', parent: 'darv', pivot: [0, 28, -4], cubes: [
    B([-5, 28, -9], [10, 8, 8], fur, { detail: { north: darvFace }, mask: tufts(1, 7) }),
    B([-5.5, 25, -10], [11, 4, 8], fur, { detail: { north: jawFace } }),   // the big underbite jaw
  ] },
  ...horn('horn_l', 'darv_head', [-4, 35, -5], [[3, 2, 0, -45], [3, 2, 0, 50]], hornM),
  ...horn('horn_r', 'darv_head', [4, 35, -5], [[3, 2, 0, 45], [3, 2, 0, -50]], hornM),
  rotBox('arm_l', 'darv', [-5, 24, -6], [2, 5, 2], [-30, 0, -15], fur),
  rotBox('arm_r', 'darv', [5, 24, -6], [2, 5, 2], [-30, 0, 15], fur),
];

module.exports = { darv: { render: 'cutout', bones } };
