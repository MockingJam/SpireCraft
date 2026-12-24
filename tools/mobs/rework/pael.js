// Pael, the Forgotten Dragon (Ancient, docs/design/ancients.md, 2026-12-23).
// STS2 art: a huge soft pink dragon asleep on a stepped dais in an overgrown greenhouse - a body that seems to be
// melting: rose-pink flesh running down in thick drips over the dais edge, paler belly, a heavy rounded head resting
// low with the eyes shut, two long swept-back cream horns, small folded leathery wings on the back, a long tail
// curled round the front.
//
// Bones: body, head, horn_l_*, horn_r_*, wing_l, wing_r, tail, tail_1, tail_2, leg_fl, leg_fr.
const { S, pat, all, shine, spots, B, rotBox } = require('../kit2');
const { horn, ragged } = require('./helpers');

const flesh = pat(S('#f8d0dc', '#eeb0c4', '#de90aa', '#c87290', '#ac5876', '#8c425e'), all(
  spots('#d27a98', { cell: 10, r: 3, seed: 9, amount: 0.35 }), shine(0.55, 0.3)));
const drip = pat(S('#e89ab4', '#d27a98', '#b85e7e', '#9a4664'), (f, x, y) => (y > 3 ? 0.4 : 0));
const belly = pat(S('#fbe6ea', '#f2ccd6', '#e4aec0', '#d092aa'), (f, x, y) => (f !== 'up' && f !== 'down' && y % 3 === 0 ? 0.3 : 0));
const hornM = pat(S('#f8f0e0', '#e6dac2', '#cebd9e', '#b09c7c'), (f, x, y) => (y % 2 === 0 ? 0.3 : 0));
const wingM = pat(S('#e6a2ba', '#cc829e', '#b06684', '#904c6a'), (f, x, y) => (x % 4 === 0 ? 0.6 : 0));
const lid = (x, y, w) => {
  if (y === 4 && ((x >= 1 && x <= 3) || (x >= w - 4 && x <= w - 2))) return '#7a3450';   // shut eyes
  if (y === 5 && (x === 1 || x === w - 2)) return '#9a4664';
  return null;
};
const snout = (x, y, w) => {
  if (y === 1 && (x === 1 || x === w - 2)) return '#7a3450';   // nostrils
  if (y === 4 && x > 0 && x < w - 1) return '#9a4664';          // mouth line
  return null;
};

const bones = [
  { name: 'body', pivot: [0, 8, 0], cubes: [
    B([-11, 0, -8], [22, 13, 22], flesh),
    B([-10, 13, -6], [20, 3, 18], flesh),
    B([-12, 0, -6], [24, 10, 18], flesh),
    B([-9, -0.5, -7], [18, 1, 20], belly),
    // the melt: thick drips running down the flanks
    B([-12.5, 1, -4], [1, 10, 14], drip, { mask: ragged(6, 3) }),
    B([11.5, 1, -4], [1, 10, 14], drip, { mask: ragged(6, 5) }),
    B([-10, 1, 14.5], [20, 11, 1], drip, { mask: ragged(5, 8) }),
  ] },
  { name: 'head', parent: 'body', pivot: [0, 8, -8], rot: [6, 0, 0], cubes: [
    B([-8, 1, -22], [16, 12, 15], flesh, { detail: { north: lid } }),
    B([-6, 1, -29], [12, 8, 7], flesh, { detail: { north: snout } }),
    B([-7, 0, -28], [14, 2, 20], belly),
    B([-8.5, 2, -21], [1, 7, 10], drip, { mask: ragged(4, 11) }),
    B([7.5, 2, -21], [1, 7, 10], drip, { mask: ragged(4, 13) }),
  ] },
  ...horn('horn_l', 'head', [-5, 12, -12], [[6, 3, -30, -25], [6, 2, -40, -5], [4, 2, -20, 0]], hornM),
  ...horn('horn_r', 'head', [5, 12, -12], [[6, 3, -30, 25], [6, 2, -40, 5], [4, 2, -20, 0]], hornM),
  rotBox('leg_fl', 'body', [-8, 2, -18], [5, 4, 9], [0, 15, 0], flesh),
  rotBox('leg_fr', 'body', [8, 2, -18], [5, 4, 9], [0, -15, 0], flesh),
  rotBox('wing_l', 'body', [-11, 13, 3], [10, 1, 16], [0, 0, -40], wingM),
  rotBox('wing_r', 'body', [11, 13, 3], [10, 1, 16], [0, 0, 40], wingM),
  // the tail sweeps back and curls round to the front on her right
  { name: 'tail', parent: 'body', pivot: [6, 4, 14], rot: [0, -50, 0], cubes: [B([2, 0, 13], [8, 8, 14], flesh)] },
  { name: 'tail_1', parent: 'tail', pivot: [6, 3, 27], rot: [0, -70, 0], cubes: [B([3, 0, 26], [6, 6, 12], flesh)] },
  { name: 'tail_2', parent: 'tail_1', pivot: [6, 2, 38], rot: [0, -60, 0], cubes: [B([4, 0, 37], [4, 4, 10], flesh), B([3.5, 0, 46], [5, 3, 3], drip)] },
];

module.exports = { pael: { render: 'cutout', tone: { sat: 0.92, knee: 0.8, keep: 0.6 }, bones } };
