// Nonupeipe, Goddess of the Bath (Ancient, docs/design/ancients.md, 2026-12-23).
// STS2 art: a serene green-skinned goddess whose body ends in a long jade serpent tail coiled beneath her; very long
// flowing lavender hair falling past her waist, half-closed eyes, a delicate gold crown with gems, sheer pale-lilac
// sleeves hanging from her arms, gold bands at the wrists and a jewelled collar; marble pillars and silk drapes behind.
//
// Bones: body (the coil), tail, tail_1, torso, head, crown, cape (hair), arm_l, arm_r, sleeve_l, sleeve_r.
const { S, pat, glow, all, shine, stripes, spots, folds, B, rotBox } = require('../kit2');
const { ragged } = require('./helpers');

const skin = pat(S('#c8e8c0', '#aad6a4', '#8cc088', '#70a670', '#588a5a'), shine(0.55, 0.3));
const coil = pat(S('#a8d89e', '#86c280', '#68a866', '#508c52', '#3c7040', '#2c5632'), all(
  stripes('#4a7e4c', { period: 3, width: 1, axis: 'x', amount: 0.3, faces: ['up'] }),
  (f, x, y) => (f !== 'up' && f !== 'down' && (x + y) % 4 === 0 ? 0.35 : 0), shine(0.5, 0.3)));
const scaleBelly = pat(S('#eef0c8', '#d8dcaa', '#bcc28c'), (f, x, y) => (y % 2 === 0 ? 0.3 : 0));
const hair = pat(S('#ecdcfa', '#d6c0f0', '#bca2e2', '#a084cc', '#8268b0'), all(stripes('#9a7cc4', { period: 2, width: 1, axis: 'x', amount: 0.35 }), shine(0.6, 0.25)));
const sheer = { ...pat(S('#f6eefc', '#e6d8f4', '#d2c0ea', '#bca6dc'), folds(3)), alpha: 170 };
const gold = pat(S('#fff0a8', '#f2d26a', '#d6ae40', '#b08a2a'), shine(0.9, 0.3));
const gem = glow(S('#c4f0ff', '#7ad6f6', '#3aaee0'));
const dress = pat(S('#f2ecf8', '#ddd2ec', '#c4b6dc', '#a898c6'), folds(4));

const faceD = (x, y, w) => {
  if (y === 3 && (x === 1 || x === 2 || x === w - 2 || x === w - 3)) return '#5a3a7a';   // half-closed eyes (lids)
  if (y === 4 && (x === 2 || x === w - 3)) return '#3a2650';
  if (y === 6 && (x === 3 || x === 4)) return '#b8607a';                                  // small smile
  return null;
};

const bones = [
  // the coiled serpent tail on the ground
  { name: 'body', pivot: [0, 4, 0], cubes: [
    B([-11, 0, -8], [22, 5, 18], coil),
    B([-9, 5, -6], [18, 4, 14], coil),
    B([-7, 9, -4], [14, 4, 10], coil),
  ] },
  { name: 'tail', parent: 'body', pivot: [9, 2, 6], rot: [0, -40, 0], cubes: [B([7, 0, 4], [6, 4, 14], coil)] },
  { name: 'tail_1', parent: 'tail', pivot: [10, 1, 18], rot: [0, -60, 0], cubes: [B([8.5, 0, 17], [3, 3, 10], coil)] },
  // the goddess rising from the coil
  { name: 'torso', parent: 'body', pivot: [0, 14, 0], cubes: [
    B([-4, 12, -3], [8, 6, 6], dress),
    B([-4, 18, -2.5], [8, 9, 5], skin),
    B([-4.5, 25, -3], [9, 2, 6], gold),                                 // jewelled collar
    B([-1, 24, -3.3], [2, 2, 1], gem),
    B([-1.5, 27, -1.5], [3, 2, 3], skin),                               // neck
  ] },
  { name: 'head', parent: 'torso', pivot: [0, 29, 0], cubes: [
    B([-4, 29, -4], [8, 8, 8], skin, { detail: { north: faceD } }),
    B([-4.5, 34, -4.5], [9, 4, 9], hair),                               // hair over the crown of the head
    B([-4.5, 30, 2], [9, 5, 3], hair),
  ] },
  { name: 'crown', parent: 'head', pivot: [0, 38, 0], cubes: [
    B([-4, 38, -4], [8, 1, 8], gold),
    B([-4, 39, -4], [1, 2, 1], gold), B([3, 39, -4], [1, 2, 1], gold), B([-0.5, 39, -4.2], [1, 3, 1], gem),
  ] },
  // the hair falls down her back past the waist
  { name: 'cape', parent: 'head', pivot: [0, 33, 3], rot: [6, 0, 0], cubes: [B([-5, 12, 2], [10, 22, 3], hair, { mask: ragged(3, 4) })] },
  { name: 'arm_l', parent: 'torso', pivot: [-5, 25, 0], rot: [-20, 0, -12], cubes: [B([-7, 15, -1.5], [3, 10, 3], skin), B([-7.5, 15, -2], [4, 2, 4], gold)] },
  { name: 'arm_r', parent: 'torso', pivot: [5, 25, 0], rot: [-20, 0, 12], cubes: [B([4, 15, -1.5], [3, 10, 3], skin), B([3.5, 15, -2], [4, 2, 4], gold)] },
  { name: 'sleeve_l', parent: 'arm_l', pivot: [-6, 24, 0], cubes: [B([-10, 8, -3], [5, 16, 6], sheer, { mask: ragged(4, 7) })] },
  { name: 'sleeve_r', parent: 'arm_r', pivot: [6, 24, 0], cubes: [B([5, 8, -3], [5, 16, 6], sheer, { mask: ragged(4, 9) })] },
];

module.exports = { nonupeipe: { render: 'translucent', tone: { sat: 0.92, knee: 0.8, keep: 0.6 }, bones } };
