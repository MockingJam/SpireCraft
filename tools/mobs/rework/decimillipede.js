// Decimillipede (Act 2 Hive Elite) - round 3 (2026-12-22, user: "还是和原版杀戮尖塔不够像，特征没突出").
// STS2 art: a FAT grub-like millipede, its body arched up in a hump - thick overlapping dark navy armour plates on top,
// a ribbed orange belly underneath, and at BOTH ends a round orange fleshy knob (head and tail look alike, lumpy, no
// face plate), with many thin orange legs hanging from the belly. The old model was a long flat low centipede.
//
// SCRIPTED bones: body (root), head, seg_1..6 (wave in yRot), tail, leg_l0..3 / leg_r0..3 (animated).
const { S, pat, all, spots, shine, B, rotBox, rounded } = require('../kit2');

const navy = pat(S('#58688a', '#465674', '#36445e', '#283248', '#1c2434'), all(
  (f, x, y, w, h) => (f !== 'up' && f !== 'down' && y === 0 ? -0.6 : 0),   // lit rim along each plate's top edge
  shine(0.3, 0.3),
));
const belly = pat(S('#eca468', '#d48a4e', '#b66e3a', '#90542a'), (f, x, y) => (f !== 'down' && y % 2 === 0 ? 0.4 : 0));
const flesh = pat(S('#ffc0a0', '#f8a07c', '#e48460', '#c26848', '#9a5036'), all(spots('#f8c8a4', { cell: 3, r: 1.1, seed: 9, amount: 0.5 }), shine(0.3, 0.3)));
const legM = S('#e09a62', '#c47e4a', '#a06238');

// The hump: segment centre heights and tilts along the body (front -Z to back +Z)
const SEGS = [
  { z: -13, y: 9, rx: -24 },
  { z: -8, y: 13, rx: -14 },
  { z: -2.5, y: 15, rx: -4 },
  { z: 3, y: 15, rx: 6 },
  { z: 8.5, y: 13, rx: 16 },
  { z: 13.5, y: 9.5, rx: 26 },
];
const segBones = SEGS.flatMap((s, i) => [
  { name: 'seg_' + (i + 1), parent: 'body', pivot: [0, s.y, s.z], cubes: [] },
  rotBox('seg_' + (i + 1) + '_plate', 'seg_' + (i + 1), [0, s.y + 1.5, s.z], [14, 11, 7], [s.rx, 0, 0], navy),
  rotBox('seg_' + (i + 1) + '_plate_s', 'seg_' + (i + 1), [0, s.y + 1, s.z], [16, 7, 6], [s.rx, 0, 0], navy),
  rotBox('seg_' + (i + 1) + '_belly', 'seg_' + (i + 1), [0, s.y - 4.6, s.z], [11, 3, 6], [s.rx, 0, 0], belly),
]);

// thin orange legs hanging from the belly: 4 animated pairs + 2 still pairs
const leg = (name, parent, z, side, top) => [
  { name, parent, pivot: [side * 4, top, z], cubes: [] },
  rotBox(name + '_a', name, [side * 6.4, top - 1, z], [4, 1, 1], [0, 0, side * -30], legM),
  rotBox(name + '_b', name, [side * 8.2, (top - 2) / 2, z], [1, Math.round(top - 2), 1], [0, 0, side * -8], legM),
];
const legPlan = [[0, 1], [1, 2], [2, 3], [3, 4]];   // leg pair i under segment n
const legs = [
  ...legPlan.flatMap(([i, n]) => [...leg('leg_l' + i, 'seg_' + n, SEGS[n - 1].z, -1, SEGS[n - 1].y - 5), ...leg('leg_r' + i, 'seg_' + n, SEGS[n - 1].z, 1, SEGS[n - 1].y - 5)]),
  ...leg('leg_lx', 'seg_5', SEGS[4].z, -1, SEGS[4].y - 5), ...leg('leg_rx', 'seg_5', SEGS[4].z, 1, SEGS[4].y - 5),
  ...leg('leg_ly', 'seg_6', SEGS[5].z, -1, SEGS[5].y - 5), ...leg('leg_ry', 'seg_6', SEGS[5].z, 1, SEGS[5].y - 5),
];

// a lumpy round fleshy knob (the same at both ends)
const knob = (name, parent, c) => [
  rounded(name + '_ball', parent, c, [12, 11, 9], 1, flesh),
  rotBox(name + '_lump_a', parent, [c[0] - 3.5, c[1] + 2.5, c[2]], [4, 4, 4], [20, 0, 20], flesh),
  rotBox(name + '_lump_b', parent, [c[0] + 3.5, c[1] - 1.5, c[2]], [4, 4, 4], [-15, 0, -20], flesh),
];

const bones = [
  { name: 'body', pivot: [0, 8, 0], cubes: [] },
  ...segBones,
  { name: 'head', parent: 'seg_1', pivot: [0, 6.5, -16], cubes: [] },
  ...knob('head', 'head', [0, 5.5, -18.5]),
  { name: 'tail', parent: 'seg_6', pivot: [0, 6.5, 16.5], cubes: [] },
  ...knob('tail', 'tail', [0, 5.5, 19]),
  ...legs,
];

module.exports = { decimillipede: { render: 'cutout', bones } };
