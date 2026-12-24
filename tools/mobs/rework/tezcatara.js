// Tezcatara, the Harvest Witch (Ancient, docs/design/ancients.md, 2026-12-23).
// STS2 art: a tall scarecrow - a carved pumpkin head with a glowing yellow-orange grin and eyes, a wide-brimmed black
// witch's hat with a bent tip, a big golden straw cloak falling in layers to the ground with straw ends sticking out at
// the hem and the shoulders, thin stick arms with straw tufts at the wrists, holding a long wooden spoon (ladle).
// Ghost wisps and an orange harvest moon behind her.
//
// Bones: body, cape, head, hat, hat_tip, arm_l, arm_r, spoon.
const { S, pat, glow, all, shine, stripes, B, rotBox } = require('../kit2');
const { ragged, tufts } = require('./helpers');

const straw = pat(S('#f2dc94', '#e2c470', '#cca854', '#b08c40', '#8e6e30'), all(
  stripes('#a88436', { period: 2, width: 1, axis: 'x', amount: 0.45 }), shine(0.5, 0.3)));
const strawDark = pat(S('#d4b05e', '#bc964a', '#9e7a38', '#7e5e2a'), stripes('#7a5a26', { period: 2, width: 1, axis: 'x', amount: 0.5 }));
const pumpkin = pat(S('#f6a856', '#e88a36', '#d06e24', '#ae5418', '#8a4012'), all(
  stripes('#b65a1c', { period: 3, width: 1, axis: 'x', amount: 0.55, faces: ['north', 'south', 'east', 'west'] }), shine(0.55, 0.3)));
const stem = S('#8aa04a', '#6c8436', '#526a28');
const hatM = pat(S('#4a4058', '#3a3246', '#2c2636', '#201c28', '#16131c'), shine(0.5, 0.25));
const band = S('#b8862e', '#9a6c22', '#7a5418');
const stick = pat(S('#9c7a52', '#82623e', '#684c2e', '#503a22'), (f, x, y) => (y % 3 === 0 ? 0.4 : 0));
const spoonM = pat(S('#c8a476', '#ae8a5c', '#927046', '#765834'), shine(0.6, 0.3));
const glowFace = glow(S('#ffe27a', '#ffb43a', '#e87a1c'));
const lit = '#ffe27a', litMid = '#ffb43a', litDeep = '#e87a1c';

// the carved face: triangle eyes and a jagged grin, lit from inside
const carved = (x, y, w) => {
  const c = (w - 1) / 2;
  for (const ex of [c - 2.5, c + 2.5]) {
    const dx = Math.abs(x - ex);
    if (y === 2 && dx <= 0.5) return lit;
    if (y === 3 && dx <= 1.5) return dx <= 0.5 ? lit : litMid;
  }
  if (y === 6 && Math.abs(x - c) <= 3.5) return (x % 2 === 0) ? litMid : lit;
  if (y === 7 && Math.abs(x - c) <= 3 && x % 2 === 1) return litDeep;
  if (y === 5 && Math.abs(x - c) <= 3.5 && x % 2 === 0) return litDeep;
  return null;
};

const bones = [
  { name: 'body', pivot: [0, 24, 0], cubes: [
    B([-1, 0, -1], [2, 22, 2], stick),                                    // the post she is built on
    B([-4, 22, -3], [8, 10, 6], straw),                                   // stuffed chest
  ] },
  { name: 'cape', parent: 'body', pivot: [0, 32, 0], cubes: [
    B([-8, 2, -6], [16, 12, 12], straw, { mask: ragged(3, 4) }),          // the cloak, layered, wider at the hem
    B([-7, 13, -5], [14, 10, 10], straw, { mask: ragged(2, 6) }),
    B([-6, 22, -4], [12, 10, 8], strawDark, { mask: ragged(2, 9) }),
    B([-9, 29, -4], [18, 4, 8], straw, { mask: ragged(3, 2) }),           // straw shoulders sticking out
  ] },
  { name: 'head', parent: 'body', pivot: [0, 33, 0], cubes: [
    B([-5, 33, -5], [10, 9, 10], pumpkin, { detail: { north: carved } }),
    B([-0.5, 42, -0.5], [1, 1, 1], stem),
    B([-5, 33, -5.2], [10, 9, 0], glowFace, { mask: (f, x, y, w) => carved(x, y, w) !== null, detail: { north: carved, south: carved } }),   // the candle light
  ] },
  { name: 'hat', parent: 'head', pivot: [0, 42, 0], rot: [0, 0, -6], cubes: [
    B([-9, 41, -9], [18, 1, 18], hatM),
    B([-5, 42, -5], [10, 2, 10], band),
    B([-4.5, 44, -4.5], [9, 5, 9], hatM),
  ] },
  { name: 'hat_tip', parent: 'hat', pivot: [0, 49, 0], rot: [0, 0, -30], cubes: [B([-3, 49, -3], [6, 4, 6], hatM), B([-1.5, 52.5, -1.5], [3, 4, 3], hatM)] },
  // stick arms reaching out sideways, straw tufts at the wrists
  { name: 'arm_l', parent: 'body', pivot: [-8, 30, 0], rot: [0, 0, -20], cubes: [B([-18, 29, -1], [10, 2, 2], stick), B([-21, 27, -2], [3, 5, 4], straw, { mask: tufts(1, 5) })] },
  { name: 'arm_r', parent: 'body', pivot: [8, 30, 0], rot: [-30, 0, 30], cubes: [B([8, 29, -1], [10, 2, 2], stick), B([18, 27, -2], [3, 5, 4], straw, { mask: tufts(1, 8) })] },
  // the long spoon, held upright in her right hand
  { name: 'spoon', parent: 'arm_r', pivot: [19, 29, 0], rot: [30, 0, -30], cubes: [
    B([18.5, 10, -0.5], [1, 34, 1], spoonM),
    B([17, 44, -2], [4, 1, 4], spoonM),
    B([16.5, 45, -2.5], [5, 3, 5], spoonM),
  ] },
];

module.exports = { tezcatara: { render: 'cutout', bones } };
