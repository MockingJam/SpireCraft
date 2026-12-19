// Byrdonis, rework 2026-12-17 (docs/REWORK.md M12; workflow D:/Downloads/mob_model_advice.md).
// Blueprint: ChatGPT turnaround sheet (scratchpad mob/bp/byrdonis/sheet.png) from the STS2 art.
// User notes: eyes were too small; wings were straight strips - feathers must layer and overlap; head and beak need
// menace; the tail should be a few long feathers sticking out, not an odd joint.
// GREY=1 renders the greybox.
//
// Bone tree (animation needs body neck head crest wing_l wing_r tail leg_l leg_r):
//   body (0,24,0)            fluffy egg body + chest ruff + belly
//   ├─ neck (0,29,-5)        thick shaggy neck, tilted forward
//   │   └─ neck_high → head (0,39,-7)   grey face mask, big side eyes
//   │        ├─ beak          long pink upper beak, drooping, + hooked tip; lower beak
//   │        └─ crest + crest_b..e   thin feather plates fanning up and back
//   ├─ wing_l / wing_r (±6,30,-4)   three overlapping feather layers, each longer and lighter-tipped
//   ├─ tail (0,24,8)          three long tail feathers going back and down, the middle one with a hooked fan
//   └─ leg_l / leg_r (±3.5,20,1) thigh → leg_*_shank (long, angled back) → leg_*_foot (toes + black claws)
//
// Size table (model px, scale 1.4):   from               size          rot
//   body core                        [-6, 18, -7]       [12, 13, 15]
//   chest ruff                       [-5, 19, -9]       [10, 10, 2]
//   back hump                        [-5, 31, -5]       [10, 2, 11]
//   neck                             [-3, 27, -9]       [6, 9, 6]      rx 14
//   neck_high                        [-2.5, 35, -9]     [5, 4, 5]
//   skull                            [-3.5, 38, -11]    [7, 7, 7]
//   upper beak                       [-2, 40, -20]      [4, 3, 9]      rx 12
//   beak hook                        [-1.5, 37.5, -20]  [3, 3, 2]
//   lower beak                       [-1.5, 38.5, -17]  [3, 1, 6]
//   crest plates                     1 x 6..8 x 1       fanned rx -20..-60
//   wing layers                      1 x 5 x 14 / 1 x 5 x 13 / 1 x 4 x 11, x steps out 0.5 per layer
//   tail feathers                    2 x 1 x 14, 1 x 1 x 12 (two)   rx -18, ry ±12
//   thigh / shank / foot             4x8x5 / 2x11x2 (rx -12) / 4x2x6 + claws
// Anti z-fighting: stacked wing layers each sit 0.5 px further out; the chest ruff and the back hump get inflate 0.02.
const { S, pat, all, stripes, shine, B, rotBox } = require('../kit2');
const GREY = !!process.env.GREY;
const G = { body: S('#c8c8c8', '#b0b0b0', '#989898', '#808080'), head: S('#e8e0d0', '#d0c8b8', '#b8b0a0', '#a09888'), limb: S('#a0a0a0', '#888888', '#707070', '#585858'), app: S('#b8c8e0', '#a0b0c8', '#8898b0', '#708098') };
const M = (m, k = 'body') => (GREY ? G[k] : m);
const D = d => (GREY ? {} : { detail: d });

// feathers: scalloped rows (darker every 3rd row, offset) and a top-left shine
const scallop = (f, x, y) => (f === 'up' || f === 'down' ? 0 : ((y + (x % 4 < 2 ? 0 : 1)) % 3 === 0 ? 0.9 : 0));
const plumage = M(pat(S('#b6ee74', '#98dc56', '#7cc642', '#62aa34', '#4a8c28', '#367020'), all(scallop, shine(0.6))));
const ruff = M(pat(S('#c6f486', '#a8e464', '#8ad04c', '#70b63c'), all(scallop, shine(0.8))));
const face = M(S('#9aa894', '#82907c', '#6a7866', '#545f52'), 'head');
const beakM = M(pat(S('#f6b0ae', '#e88c90', '#d26c76', '#b4505e', '#8e3a48'), shine(0.9, 0.25)), 'head');
const crestM = M(S('#c8f27a', '#a4dc58', '#82c03e', '#62a02e'), 'app');
const wingA = M(pat(S('#9cde5a', '#80c844', '#66ae34', '#4e9228'), shine(0.7)), 'app');
const wingB = M(S('#b8ea80', '#98d462', '#7cbc4a', '#629e38'), 'app');
const wingC = M(S('#eef8dc', '#d4ecb8', '#b4d896', '#94be78'), 'app');
const legM = M(S('#8eaa6e', '#76925a', '#5e7a48', '#486238', '#364c2a'), 'limb');
const claw = M(S('#4a4a4a', '#323232', '#202020', '#141414'), 'limb');
const tailM = M(S('#9ee45c', '#7ecc44', '#62b034', '#4a9228'), 'app');

// a big round eye: 3x3, pale-pink ring, dark pupil, white glint; x0 = column of the eye on the face
const eye = x0 => (x, y) => {
  const u = x - x0, v = y - 1;
  if (u < 0 || u > 2 || v < 0 || v > 2) return null;
  if (u === 1 && v === 1) return '#1a0c10';
  if (u === 0 && v === 0) return '#ffffff';
  return v === 0 ? '#5a2a30' : '#e86a78';      // heavy brow on top = angry look
};

const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => [
  { name: n, parent: 'body', pivot: [s * 3.5, 20, 1], cubes: [B([s * 3.5 - 2.5, 12, -2], [5, 8, 6], plumage)] },
  { name: n + '_shank', parent: n, pivot: [s * 3.5, 13, 1], rot: [12, 0, 0], cubes: [B([s * 3.5 - 1.5, 3, -0.5], [3, 10, 3], legM)] },
  { name: n + '_foot', parent: n + '_shank', pivot: [s * 3.5, 3, 1], rot: [-12, 0, 0], cubes: [
    B([s * 3.5 - 2, 1, -3], [4, 2, 5], legM),
    // three front claws and a back spur, black, curling down at the tips
    ...[-1.5, 0, 1.5].map(dx => B([s * 3.5 + dx - 0.5, 0, -5], [1, 2, 2], claw)),
    B([s * 3.5 - 0.5, 0, 2], [1, 1, 2], claw)] },
]);

const wing = (n, s) => ({ name: n, parent: 'body', pivot: [s * 7, 30, -4], rot: [8, 0, s * 6], cubes: [
  // three overlapping layers from the shoulder backwards: coverts on top, then secondaries, then pale primaries
  B([s * 7 - 0.5, 24, -6], [1, 7, 14], wingA),
  B([s * 7.5 - 0.5, 20, -4], [1, 6, 16], wingB),
  B([s * 8 - 0.5, 17, -1], [1, 5, 17], wingC)] });

const crest = [
  ['crest', [0, 47, -7], [-20, 0, 0], 8], ['crest_b', [-1.5, 46, -5], [-45, 0, -15], 7], ['crest_c', [1.5, 46, -5], [-45, 0, 15], 7],
  ['crest_d', [-2, 44.5, -3], [-70, 0, -25], 6], ['crest_e', [2, 44.5, -3], [-70, 0, 25], 6],
].map(([n, c, r, h]) => rotBox(n, 'head', c, [1, h, 1], r, crestM));

const bones = [
  { name: 'body', pivot: [0, 24, 0], cubes: [
    B([-7, 18, -7], [14, 13, 15], plumage),
    B([-6, 19, -9], [12, 10, 2], ruff, { inflate: 0.02 }),
    B([-6, 31, -5], [12, 2, 11], plumage, { inflate: 0.02 }),
    B([-4, 16, -4], [8, 2, 9], plumage)] },
  { name: 'neck', parent: 'body', pivot: [0, 29, -5], rot: [14, 0, 0], cubes: [B([-4, 27, -10], [8, 9, 7], ruff)] },
  { name: 'neck_high', parent: 'neck', pivot: [0, 36, -6], cubes: [B([-3, 35, -9.5], [6, 4, 6], ruff)] },
  { name: 'head', parent: 'neck_high', pivot: [0, 39, -7], rot: [-14, 0, 0], cubes: [
    B([-3.5, 38, -11], [7, 7, 7], face, D({ east: eye(1), west: eye(3) }))] },
  { name: 'beak', parent: 'head', pivot: [0, 41, -11], rot: [12, 0, 0], cubes: [
    B([-2, 40, -20], [4, 3, 9], beakM),
    B([-1.5, 37.5, -20], [3, 3, 2], beakM),            // the hooked tip
    B([-1.5, 38.5, -17], [3, 1, 6], beakM)] },          // the lower beak
  ...crest,
  wing('wing_l', -1), wing('wing_r', 1),
  { name: 'tail', parent: 'body', pivot: [0, 25, 8], rot: [-28, 0, 0], cubes: [B([-1, 24, 8], [2, 1, 14], tailM)] },
  { name: 'tail_0', parent: 'tail', pivot: [-1, 25, 8], rot: [-4, 12, 0], cubes: [B([-1.5, 25, 8], [1, 1, 12], tailM)] },
  { name: 'tail_1', parent: 'tail', pivot: [1, 25, 8], rot: [-4, -12, 0], cubes: [B([0.5, 25, 8], [1, 1, 12], tailM)] },
  // the hooked fan at the end of the middle feather: a crescent of three prongs
  { name: 'tail_2', parent: 'tail', pivot: [0, 24.5, 21], cubes: [
    B([-0.5, 20, 21], [1, 9, 1], tailM), B([-0.5, 27, 18], [1, 1, 3], tailM), B([-0.5, 24, 18.5], [1, 1, 3], tailM), B([-0.5, 21, 18], [1, 1, 3], tailM)] },
  ...legs,
];
module.exports = { byrdonis: { render: 'cutout', scale: 1.4, bones } };
