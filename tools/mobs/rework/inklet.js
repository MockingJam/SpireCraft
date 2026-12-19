// Inklet — Act 1 Overgrowth / Ink Spring Caves rework (Issue #64)
// STS2 art: a sleek, mischievous little glossy jet-black ink-cat imp — compact plump torso, oversized
// expressive round cat-head wider than its shoulders, two tall perky pointed cat ears angled outward,
// one bright glowing chartreuse/yellow-green curved eye-slit across its face, stubby swinging ink arms,
// distinct separated little ink feet, and a cheeky curling glossy ink tail.
//
// Required animated bones (SpireMobModel.scripted): body (root), head, arm_l, arm_r, leg_l, leg_r, tail.
// Size target: STS2 [174, 106] -> ~0.87 tall x 0.53 wide blocks (~15.5 px tall x 10 px wide at ~0.9x scale).
const { S, pat, glow, shine, B, rotBox } = require('../kit2');
const { horn } = require('./helpers');

// Glossy liquid-obsidian ink material: cool slate-indigo wet sheen -> deep velvety pitch black
const ink = pat(
  S('#5e5a78', '#403d54', '#292738', '#181622', '#0d0c14'),
  shine(1.15, 0.25)
);
const inkTip = pat(S('#726e90', '#4d4a66', '#302e42', '#1c1a28'), shine(0.9, 0.3));
// Emissive chartreuse/acid-lime glowing cat-imp eye visor (auto-generates inklet_glow.png!)
const eyeGlow = glow(S('#ffffd8', '#eeff8a', '#c8eb4c', '#98c428'));

// Expressive curved yellow-green visor eye on the 8x2 front glow plate (tapered feline corners + bright center gleam)
const visorMask = (f, x, y, w, h) => !(y === 0 && (x === 0 || x === w - 1));
const visorDetail = (x, y) => {
  if (y === 1 && (x === 2 || x === 5)) return '#ffffff';      // twin subtle glowing gleam dots
  if (y === 0 && (x === 1 || x === 6)) return '#c4e848';
  if (y === 1 && (x === 0 || x === 7)) return '#a8d434';      // tapered outer feline corners
  return null;
};

const bones = [
  // Compact pear-shaped glossy ink torso (root)
  {
    name: 'body',
    pivot: [0, 5, 0],
    cubes: [
      // Rounded compact torso (narrower than the oversized cat-head!)
      B([-3, 2.5, -2.5], [6, 5, 5], ink),
      B([-2.5, 7, -2], [5, 1, 4], ink),
      B([-2.5, 2, -2], [5, 1, 4], ink),
    ],
  },
  // Big expressive glossy ink cat-head wider than shoulders + glowing chartreuse visor slit
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 7.5, 0],
    cubes: [
      // Wide plump rounded-cuboid cat skull (NO octo prism!)
      B([-4.5, 7.5, -3.5], [9, 6, 7], ink),
      B([-4, 13.3, -3], [8, 1, 6], ink),
      B([-3.5, 7.2, -3], [7, 1, 6], ink),
      // Glowing curved cat-imp eye visor set cleanly 0.15px proud of the face (zero Z-fighting!)
      B([-4, 9.5, -3.65], [8, 2, 0], eyeGlow, { mask: visorMask, detail: { north: visorDetail } }),
    ],
  },
  // Tall perky pointed cat ears angled jauntily outward (clean straight triangular taper!)
  ...[['ear_l', -1], ['ear_r', 1]].map(([n, s]) => ({
    name: n,
    parent: 'head',
    pivot: [s * 3.1, 13.5, -0.3],
    rot: [0, 0, s * 14],
    cubes: [
      B([s * 3.1 - 1.5, 13, -1.3], [3, 3, 2], ink),
      B([s * 3.1 - 1, 16, -1.3], [2, 2, 2], inkTip),
      B([s * 3.1 - 0.5, 17.5, -0.8], [1, 1, 1], inkTip),
    ],
  })),
  // Cute stubby swinging ink arms hanging cleanly slightly outward & forward
  ...[['arm_l', -1], ['arm_r', 1]].map(([n, s]) => ({
    name: n,
    parent: 'body',
    pivot: [s * 3, 6.8, 0],
    rot: [-10, 0, -s * 22],
    cubes: [
      B([s * 3 - (s < 0 ? 2 : 0), 3.2, -1], [2, 4, 2], ink),
    ],
  })),
  // Separated cute stubby ink legs/feet planted cleanly at y = 0 (stacked flush at y = 1, zero Z-fighting!)
  ...[['leg_l', -1], ['leg_r', 1]].map(([n, s]) => ({
    name: n,
    parent: 'body',
    pivot: [s * 1.8, 3, 0],
    cubes: [
      B([s * 1.8 - 1, 1, -1], [2, 3, 2], ink),
      B([s * 1.8 - 1, 0, -2], [2, 1, 3], inkTip),
    ],
  })),
  // Cheeky curling glossy liquid-ink cat tail (auto-wags in SpireMobModel.scripted!)
  {
    name: 'tail',
    parent: 'body',
    pivot: [0, 3.5, 2.5],
    rot: [-55, 0, 0],
    cubes: [B([-0.5, 3, 2], [1, 4, 1], ink)],
  },
  {
    name: 'tail_1',
    parent: 'tail',
    pivot: [0, 7, 2.5],
    rot: [38, 0, 0],
    cubes: [
      B([-0.5, 6.5, 2], [1, 4, 1], inkTip),
      B([-1, 9.5, 1.5], [2, 2, 2], inkTip),
    ],
  },
];

module.exports = { inklet: { render: 'cutout', glow: true, bones } };
