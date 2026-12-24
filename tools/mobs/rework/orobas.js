// Orobas, Living Rainbow (Ancient, docs/design/ancients.md, 2026-12-23).
// STS2 art: a small floating pale-lavender axolotl whose whole face is ONE huge eye - a glossy white eyeball with an
// orange iris and a black slit pupil, ringed by a lavender lid; a crown of long frilly gill feathers fanning back from
// the head in pastel rainbow colours (pink, lilac, sky blue, mint, lemon); a plump body with four little peach hands,
// and a tail with a mint-to-lemon fin. He floats in a teal underwater cave.
//
// Bones: body (root), head, gill_0..7, leg_fl/fr/bl/br, tail, tail_1.
const { S, pat, glow, all, shine, stripes, B, rotBox } = require('../kit2');
const { jelly } = require('./helpers');

const skin = pat(S('#f6f0fc', '#e6daf6', '#d2c2ec', '#bba6de', '#a08ac8', '#8470ae'), shine(0.6, 0.3));
const lid = pat(S('#e2d2f4', '#cab6e8', '#b29ad8', '#9880c2'), shine(0.4, 0.3));
const paw = pat(S('#ffd8b8', '#f6bc96', '#e49e76', '#c88058'), shine(0.4, 0.3));
const gillCols = [
  ['#ffd0e8', '#f6aed2', '#e48cbc', '#c86ea0'], ['#e8d0ff', '#d0b0f6', '#b690e4', '#9a74c8'],
  ['#c8e4ff', '#a6ccf6', '#84b0e4', '#6894c8'], ['#c8f6e8', '#a2e6d2', '#7ed2b8', '#5cb69a'],
  ['#fff4c0', '#f6e298', '#e6ca70', '#c8aa50'],
];
const gillMat = i => pat(S(...gillCols[i % gillCols.length]), stripes(gillCols[i % gillCols.length][3], { period: 2, width: 1, axis: 'x', amount: 0.25 }));
const fin = jelly(200, '#eafcd8', '#d2f4b8', '#b8e498', '#9ccc7c');
const eyeM = glow(S('#ffffff', '#f6f4f0', '#e6e2da', '#cfc8bc'));

// the eye, drawn on the 10x10 front of the eyeball: white, an orange iris ring and a black slit
const eyeFace = (x, y, w, h) => {
  const cx = (w - 1) / 2, cy = (h - 1) / 2, d = Math.hypot(x - cx, y - cy);
  if (d > 4.9) return null;
  if (Math.abs(x - cx) <= 0.5 && Math.abs(y - cy) <= 3.2) return '#141014';            // the slit
  if (d <= 3.4) return d <= 2.2 ? '#f6a028' : '#e07a18';                                 // the iris
  if (x === 2 && y === 2) return '#ffffff';
  return d > 4.2 ? '#d8cfc4' : null;
};

const bones = [
  { name: 'body', pivot: [0, 14, 4], cubes: [
    B([-4, 10, 3], [8, 8, 14], skin),
    B([-3, 9, 4], [6, 1, 12], lid),
  ] },
  { name: 'head', parent: 'body', pivot: [0, 15, 2], cubes: [
    B([-7, 8, -6], [14, 14, 9], lid),
    B([-6, 7, -6], [12, 16, 9], lid),
    B([-5, 9, -7], [10, 10, 1], eyeM, { detail: { north: eyeFace } }),   // the eye fills the face
    B([-6, 9, -6.5], [12, 10, 1], eyeM),
  ] },
  ...Array.from({ length: 8 }, (_, i) => {
    const a = (i / 7) * 180 - 90;                       // a fan from the left over the top to the right
    const r = a * Math.PI / 180, x = Math.sin(r) * 7, y = 15 + Math.cos(r) * 8;
    return rotBox('gill_' + i, 'head', [x, y, 2.5], [2, 9, 1], [-35, 0, -a * 0.9], gillMat(i));
  }),
  rotBox('leg_fl', 'body', [-4.5, 9, 5], [2, 4, 2], [20, 0, -25], paw),
  rotBox('leg_fr', 'body', [4.5, 9, 5], [2, 4, 2], [20, 0, 25], paw),
  rotBox('leg_bl', 'body', [-4.5, 9, 15], [2, 4, 2], [-20, 0, -25], paw),
  rotBox('leg_br', 'body', [4.5, 9, 15], [2, 4, 2], [-20, 0, 25], paw),
  { name: 'tail', parent: 'body', pivot: [0, 14, 17], rot: [-10, 0, 0], cubes: [B([-2.5, 11, 17], [5, 6, 8], skin)] },
  { name: 'tail_1', parent: 'tail', pivot: [0, 14, 25], rot: [-10, 0, 0], cubes: [
    B([-1.5, 12, 25], [3, 4, 7], skin),
    B([0, 9, 24], [0, 11, 12], fin),
  ] },
];

module.exports = { orobas: { render: 'translucent', tone: { sat: 0.92, knee: 0.8, keep: 0.6 }, bones } };
