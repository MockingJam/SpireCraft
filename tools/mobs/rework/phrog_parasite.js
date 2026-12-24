// Phrog Parasite (Act 1 Overgrowth Elite — #65 rework)
// STS2 art: massive bloated, sagging yellow-chartreuse amphibian host bursting with writhing orange-ochre segmented
// Wriggler worms — lumpy bulbous parasite sac patterned with soft dark olive-brown blotches and dark burst-craters,
// overgrown frog face & glowing bulbous amber amphibian eyes peering from beneath the front overhang, splayed muscular
// dark-green webbed frog legs planted firmly on the ground, and a writhing tangle of curving multi-segment orange
// worms (continuous curving chains — NO floating voxels, NO octagonal prisms!) erupting in every direction.
//
// SCRIPTED bones: body (root), head, leg_l, leg_r, tent_0..7 (8 animated writhing worms + 4 secondary bursting worms).
// Render: cutout + glow (auto-detected). Grounded at yMin = 0.
const { S, pat, glow, all, spots, stripes, shine, B, rotBox } = require('../kit2');

const sacM = pat(
  S('#fff07a', '#f2d64c', '#dcb632', '#bc9224', '#906c18', '#644a10'),
  all(
    spots('#d2dc5a', { cell: 6, r: 2.0, seed: 12, amount: 0.8 }),   // 2026-12-22: STS2 spots are light lime rings, not dark
    spots('#888a28', { cell: 5, r: 1.6, seed: 29, amount: 0.45 }),
    shine(0.75, 0.32)
  )
);
const sacDark = pat(
  S('#cfd04e', '#b0ac32', '#8c8822', '#686418', '#484410'),
  all(spots('#3c3810', { cell: 5, r: 1.7, seed: 41, amount: 0.75 }), shine(0.5))
);
const frogM = pat(
  S('#6c844a', '#546a38', '#40522a', '#2e3c1e', '#1e2814'),
  all(spots('#243016', { cell: 5, r: 1.6, seed: 7, amount: 0.65 }), shine(0.55, 0.35))
);
const bellyM = pat(S('#d6e098', '#b8c47a', '#96a45e', '#748248'), shine(0.5));
const craterM = S('#382e12', '#241c0a', '#140e04');
const wormM = pat(
  S('#f4dc98', '#e2c070', '#c8a050', '#a8803a', '#806028'),
  all(stripes('#884018', { period: 3, width: 1, axis: 'y', amount: 0.75 }), shine(0.75, 0.3))
);
const wormTip = S('#b88a40', '#94682c', '#6e4c1e');
const eyeGlow = S('#5a6e3c', '#46582e', '#344222');   // 2026-12-22: no glowing frog eyes in STS2

const frogEye = (x, y) => {
  if (y === 1 && (x === 1 || x === 2)) return '#180c02';
  if (x === 0 && y === 0) return '#ffffff';
  return null;
};

function burstWorm(name, parent, pos, baseRot, segs) {
  const [x, y, z] = pos;
  const bones = [
    { name, parent, pivot: pos, rot: baseRot, cubes: [
      B([x - 1.5, y - 0.8, z - 1.5], [3, 2, 3], craterM),
    ] },
  ];
  let cy = y + 0.5, prev = name;
  segs.forEach(([len, w, rx, rz], i) => {
    const bn = name + '_s' + i;
    const isTip = i === segs.length - 1;
    bones.push({
      name: bn, parent: prev, pivot: [x, cy, z], rot: [rx, 0, rz],
      cubes: [B([x - w / 2, cy - 0.8, z - w / 2], [w, len + 1, w], isTip ? wormTip : wormM)],
    });
    cy += len;
    prev = bn;
  });
  return bones;
}

const worms = [
  ...burstWorm('tent_0', 'body', [-8.5, 16.5, -5.5], [28, 0, -56], [[4, 3, 10, -14], [4, 2, 22, 18], [3, 2, 18, 28], [3, 1, 15, 22]]),
  ...burstWorm('tent_1', 'body', [8.5, 17.5, -4.5], [24, 0, 52], [[5, 3, 12, 10], [4, 2, 20, -22], [3, 2, 14, -26], [2, 1, 10, -18]]),
  ...burstWorm('tent_2', 'body', [-9.8, 11.5, 0.5], [6, 0, -78], [[4, 3, -10, -6], [4, 2, -16, 26], [4, 2, -12, 34], [3, 1, -8, 28]]),
  ...burstWorm('tent_3', 'body', [9.8, 12.0, 1.5], [-8, 0, 76], [[5, 3, 10, 8], [4, 2, 14, -24], [3, 2, 12, -32], [3, 1, 8, -24]]),
  ...burstWorm('tent_4', 'body', [-4.5, 22.8, 2.5], [-20, 0, -26], [[5, 3, -16, -12], [4, 2, -20, 14], [3, 1, -18, 20]]),
  ...burstWorm('tent_5', 'body', [4.2, 23.2, -2.2], [22, 0, 22], [[5, 3, 18, 8], [4, 2, 22, -18], [3, 1, 20, -22]]),
  ...burstWorm('tent_6', 'body', [-7.5, 14.5, 7.2], [-46, 0, -42], [[4, 3, -18, -10], [4, 2, -20, 16], [3, 2, -14, 24], [3, 1, -10, 18]]),
  ...burstWorm('tent_7', 'body', [7.2, 15.2, 7.0], [-48, 0, 44], [[5, 3, -16, 12], [4, 2, -22, -16], [3, 2, -18, -24], [2, 1, -12, -18]]),
  ...burstWorm('worm_a', 'body', [-3.2, 20.5, -7.8], [52, 0, -18], [[4, 2, 18, -8], [3, 2, 24, 16], [3, 1, 18, 20]]),
  ...burstWorm('worm_b', 'body', [3.8, 19.5, -8.0], [56, 0, 20], [[4, 2, 20, 10], [3, 1, 26, -18]]),
  ...burstWorm('worm_c', 'body', [0, 23.8, 4.8], [-34, 0, 6], [[4, 2, -24, 10], [4, 2, -26, -12], [3, 1, -20, -16]]),
  ...burstWorm('worm_d', 'body', [0.5, 13.5, 9.2], [-72, 0, -8], [[4, 3, -14, -6], [4, 2, 20, 14], [3, 1, 24, 18]]),
];

const bones = [
  { name: 'body', pivot: [0, 13, 0], cubes: [
    // 2026-12-22 round 3 (STS2): one big ROUND sac, not a stepped stack
    B([-10, 6, -8], [20, 14, 16], sacM),
    B([-8, 4, -10], [16, 18, 20], sacM),
    B([-9, 5, -9], [18, 16, 18], sacM),
    B([-6.5, 22, -6.5], [13, 1, 13], sacM),
    B([-7.5, 3.8, -6.5], [15, 2, 13], sacDark),
    B([-5.5, 3.6, -10.2], [11, 2, 3], bellyM),
    B([-10.2, 10.5, -4.5], [1, 3, 3], craterM),
    B([9.2, 11.2, -3.5], [1, 3, 3], craterM),
    B([-3.5, 16.5, -8.4], [3, 3, 1], craterM),
  ] },
  rotBox('bulge_fl', 'body', [-8.4, 10.8, -5.8], [7, 8, 7], [12, 22, -14], sacM),
  rotBox('bulge_fr', 'body', [8.2, 11.2, -5.2], [7, 7, 7], [10, -24, 12], sacM),
  rotBox('bulge_bl', 'body', [-7.8, 12.2, 6.2], [8, 9, 7], [-14, -18, -10], sacDark),
  rotBox('bulge_br', 'body', [7.8, 11.6, 5.8], [8, 8, 8], [-12, 20, 14], sacDark),
  rotBox('bulge_top', 'body', [-1.8, 22.8, -1.2], [8, 4, 8], [8, 16, -10], sacM),
  { name: 'head', parent: 'body', pivot: [0, 9.5, -9.5], cubes: [
    B([-6.2, 9.2, -11.4], [4, 3, 4], frogM),
    B([-5.8, 9.6, -11.9], [3, 2, 1], eyeGlow, { detail: { north: frogEye } }),
    B([2.2, 9.2, -11.4], [4, 3, 4], frogM),
    B([2.8, 9.6, -11.9], [3, 2, 1], eyeGlow, { detail: { north: frogEye } }),
  ] },

  ...worms,

  // ---- Muscular Splayed Webbed Frog Legs (toes start cleanly in front of foot pad -> ZERO coplanar overlap!) ----
  ...[['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
    const lx = s * 7.2;
    return [
      { name: n, parent: 'body', pivot: [lx, 7.5, 1.5], rot: [0, s * -16, 0], cubes: [
        B([s < 0 ? lx - 3.5 : lx - 1.5, 3.2, -2.5], [5, 6, 8], frogM),
        B([s < 0 ? lx - 3 : lx - 1, 0.8, -4.5], [4, 4, 4], frogM),
        // wide webbed frog foot pad raised slightly (y=0.2..1.2) while toes touch ground (y=0..1) -> ZERO Z-fighting!
        B([s < 0 ? lx - 4 : lx - 2, 0.2, -7.2], [6, 1, 6], frogM),
        B([s < 0 ? lx - 4.8 : lx + 2.8, 0, -9.6], [2, 1, 3], bellyM),
        B([lx - 1, 0, -10.4], [2, 1, 4], bellyM),
        B([s < 0 ? lx + 1.5 : lx - 3.5, 0, -9.4], [2, 1, 3], bellyM),
      ] },
    ];
  }),
];

module.exports = { phrog_parasite: { render: 'cutout', glow: true, scale: 1.2, bones } };
