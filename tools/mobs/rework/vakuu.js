// Vakuu, the Contract Devil (Ancient, docs/design/ancients.md, 2026-12-23).
// STS2 art: a tall lanky blue demon lounging cross-legged on a huge rolled-up contract scroll on piles of gold - long
// thin limbs, long fingers, a narrow head with a sharp chin, a wide sly grin of pointed teeth, narrow glowing yellow
// eyes, two big red horns curling back and out, dark leathery bat wings, a heavy gold chain necklace, a thin tail with
// an arrowhead tip. Laughs at a fight. Pink sky behind.
//
// Bones: body (the scroll seat), torso, head, horn_l_*, horn_r_*, arm_l, arm_r, leg_l, leg_r, wing_l, wing_r, tail, tail_1.
const { S, pat, glow, all, shine, stripes, folds, B, rotBox } = require('../kit2');
const { horn } = require('./helpers');

const skin = pat(S('#a6cdf2', '#86b2e6', '#6a96d4', '#527cbc', '#3e62a0', '#2e4c84'), shine(0.6, 0.3));
const hornM = pat(S('#f0827a', '#d8605a', '#bc4442', '#9a3032', '#782226'), (f, x, y) => (y % 2 === 0 ? 0.4 : 0));
const wingM = pat(S('#5a4a78', '#463a62', '#34294e', '#251c3a'), (f, x, y) => (x % 5 === 0 ? -0.5 : 0));
const gold = pat(S('#fff2a8', '#f6d468', '#dcb040', '#b88a28', '#8e6618'), shine(0.9, 0.3));
const paper = pat(S('#fbf2da', '#f0e2be', '#dcc89c', '#c2aa7c'), (f, x, y) => (f !== 'up' && f !== 'down' && y % 3 === 1 && x % 7 > 1 ? 0.5 : 0));   // lines of small print
const seal = S('#d8504a', '#b8383a', '#922a2c');
const cloth = pat(S('#3a2e4a', '#2c2238', '#201828'), folds(3));

const faceD = (x, y, w) => {
  if (y === 2 && (x === 1 || x === w - 2)) return '#ffe048';                                  // narrow glowing eyes
  if (y === 2 && (x === 2 || x === w - 3)) return '#fff6a0';
  if (y === 1 && (x === 1 || x === 2 || x === w - 2 || x === w - 3)) return '#24386a';        // sly brows
  if (y === 5 && x > 0 && x < w - 1) return '#1a1830';                                        // the wide grin
  if (y === 4 && x > 0 && x < w - 1 && x % 2 === 1) return '#f6f2e6';                          // pointed teeth
  if (y === 4 && (x === 0 || x === w - 1)) return '#1a1830';
  return null;
};

const bones = [
  // the seat: a huge rolled contract on a pile of gold
  { name: 'body', pivot: [0, 6, 0], cubes: [
    B([-12, 0, -8], [24, 3, 16], gold),
    B([-9, 3, -6], [18, 2, 12], gold),
    B([-10, 5, -5], [20, 8, 9], paper),                                 // the roll
    B([-11, 5.5, -4.5], [1, 7, 8], paper), B([10, 5.5, -4.5], [1, 7, 8], paper),
    B([-6, 1, -9], [12, 9, 0], paper, { mask: (f, x, y, w, h) => y < h - (x % 3 === 0 ? 1 : 0) }),   // the unrolled end hanging down
    B([3, 2, -9.2], [3, 3, 0], seal),
  ] },
  { name: 'torso', parent: 'body', pivot: [0, 14, 0], cubes: [
    B([-3, 13, -2], [6, 4, 4], cloth),                                  // loincloth
    B([-3.5, 17, -2], [7, 11, 4], skin),                                // long thin torso
    B([-4.5, 25, -2.5], [9, 3, 5], skin),                               // narrow shoulders
    B([-4, 23, -2.7], [8, 1, 1], gold), B([-1, 21, -2.8], [2, 2, 1], gold),   // the gold chain
  ] },
  { name: 'head', parent: 'torso', pivot: [0, 28, 0], cubes: [
    B([-3.5, 29, -3.5], [7, 8, 7], skin, { detail: { north: faceD } }),
    B([-2, 27, -3], [4, 2, 4], skin),                                   // the sharp chin
    B([-4.5, 33, -1], [1, 2, 2], skin), B([3.5, 33, -1], [1, 2, 2], skin),   // pointed ears
  ] },
  ...horn('horn_l', 'head', [-2.5, 36, -1], [[4, 3, -20, -40], [4, 2, -40, -30], [3, 2, -60, 10], [2, 1, -50, 30]], hornM),
  ...horn('horn_r', 'head', [2.5, 36, -1], [[4, 3, -20, 40], [4, 2, -40, 30], [3, 2, -60, -10], [2, 1, -50, -30]], hornM),
  // long thin arms: one draped over a knee, one raised with the contract quill
  { name: 'arm_l', parent: 'torso', pivot: [-4.5, 26, 0], rot: [-30, 0, -10], cubes: [B([-6.5, 14, -1], [2, 12, 2], skin), B([-7, 11, -1.5], [3, 3, 3], skin)] },
  { name: 'arm_r', parent: 'torso', pivot: [4.5, 26, 0], rot: [-70, 0, 20], cubes: [B([4.5, 14, -1], [2, 12, 2], skin), B([4, 11, -1.5], [3, 3, 3], skin)] },
  // legs crossed: thighs forward, shins down over the scroll
  { name: 'leg_l', parent: 'body', pivot: [-2, 14, 0], cubes: [B([-4, 13, -12], [3, 3, 12], skin), B([-4, 3, -13], [3, 11, 3], skin), B([-4.5, 2, -15], [4, 2, 4], skin)] },
  { name: 'leg_r', parent: 'body', pivot: [2, 14, 0], cubes: [B([1, 13, -12], [3, 3, 12], skin), B([1, 3, -13], [3, 11, 3], skin), B([0.5, 2, -15], [4, 2, 4], skin)] },
  // bat wings folded half open behind
  { name: 'wing_l', parent: 'torso', pivot: [-3, 25, 2], rot: [10, -30, 20], cubes: [B([-17, 12, 2], [14, 15, 0], wingM, { mask: (f, x, y, w, h) => y < h - 1 - Math.abs(((x % 5) - 2)) * 1.5 })] },
  { name: 'wing_r', parent: 'torso', pivot: [3, 25, 2], rot: [10, 30, -20], cubes: [B([3, 12, 2], [14, 15, 0], wingM, { mask: (f, x, y, w, h) => y < h - 1 - Math.abs(((x % 5) - 2)) * 1.5 })] },
  { name: 'tail', parent: 'body', pivot: [0, 13, 3], rot: [30, 0, 0], cubes: [B([-0.5, 12.5, 3], [1, 1, 12], skin)] },
  { name: 'tail_1', parent: 'tail', pivot: [0, 13, 15], rot: [-40, 0, 0], cubes: [B([-0.5, 12.5, 15], [1, 1, 8], skin), B([-1.5, 12, 22], [3, 2, 3], hornM)] },
];

module.exports = { vakuu: { render: 'cutout', bones } };
