// Byrdonis (Act 1 Overgrowth Elite — #65 rework)
// STS2 art: towering emerald-lime terror bird — plump scalloped feather torso with fluffy chest ruff, S-curved
// shaggy neck, small predatory slate-grey bare face with glaring crimson-pink eyes under heavy dark brows, spiky
// fanned head crest, massive drooping coral-pink hooked raptor beak, layered overlapping wings (dark coverts,
// scalloped secondaries, pale cream-white trailing primaries), fanned long tail feathers with a crescent tip plume,
// and powerful reverse-knee legs with curved black talons.
//
// Required bones (SpireMobModel.byrdonis): body, neck, head, crest, wing_l, wing_r, tail, leg_l, leg_r.
// Render: cutout, glow=false (SpireMobRenderer.BYRDONIS). Grounded at yMin ≈ 0.
const { S, pat, all, shine, B, rotBox } = require('../kit2');
const { ragged } = require('./helpers');

// Soft staggered scalloped plumage (gentle row shading + alternating feather tongues, not harsh horizontal bars)
const scallop = (f, x, y) => {
  if (f === 'up' || f === 'down') return (Math.floor(y / 2) % 2 === 0 ? -0.2 : 0.2);
  const row = Math.floor(y / 3), cy = y % 3;
  const cx = ((x + (row % 2) * 2) % 4 + 4) % 4;
  const rim = cy === 2 && (cx === 0 || cx === 3) ? 0.65 : cy === 2 ? 0.35 : cy === 0 && (cx === 1 || cx === 2) ? -0.35 : 0;
  return rim + (cx === 1 || cx === 2 ? -0.15 : 0.2);
};
const quillPat = (f, x, y) => {
  if (f === 'up' || f === 'down') return 0;
  const c = ((x % 3) + 3) % 3;
  return (c === 1 ? -0.5 : 0.3) + (y < 2 ? 0.35 : 0);
};

const plumage = pat(S('#baf278', '#9cde58', '#7ec642', '#62aa34', '#488a28', '#346c1e'), all(scallop, shine(0.65, 0.3)));
const plumageDark = pat(S('#92d250', '#74b83c', '#5a9c2e', '#447e24', '#30601a'), all(scallop, shine(0.5)));
const ruff = pat(S('#d0fa8c', '#b0ea68', '#90d44e', '#72b83c', '#589a2e'), all(scallop, shine(0.75, 0.35)));
const faceM = pat(S('#98a692', '#7e8d78', '#667562', '#505c4e', '#3c463b'), shine(0.5, 0.3));
const browM = S('#586454', '#424c3e', '#2e362c');
const beakM = pat(S('#fcbab6', '#ee9296', '#d8707a', '#ba5260', '#923a48'), shine(0.95, 0.28));
const beakDark = pat(S('#dc7c82', '#be5a64', '#983e4a', '#742c38'), shine(0.6));
const crestM = pat(S('#d4fa80', '#aee258', '#88c43e', '#64a02c'), shine(0.7));
const wingA = pat(S('#a0e25c', '#82ca44', '#66ae34', '#4c9026', '#38721e'), all(scallop, shine(0.7)));
const wingB = pat(S('#c0ee86', '#9cd864', '#7ebe4a', '#62a036', '#4a8228'), all(quillPat, shine(0.6)));
const wingC = pat(S('#f6fce8', '#dfefc8', '#bedea0', '#9ac27e', '#7aa462'), all(quillPat, shine(0.85, 0.35)));
const legM = pat(S('#8ca86c', '#728e56', '#5a7444', '#445c34', '#324626'), (f, x, y) => (f !== 'up' && f !== 'down' && y % 3 === 0 ? 0.6 : 0));
const clawM = S('#4a4c52', '#32343a', '#202228', '#121418');
const tailM = pat(S('#a8e860', '#84ce46', '#66b234', '#4c9226', '#38721e'), all(quillPat, shine(0.65)));
const tailTipM = pat(S('#d4f890', '#aee262', '#86c444', '#62a230'), shine(0.8));

// Glaring angry raptor eye (3x3) on head east/west faces
const raptorEye = (x0, frontDir) => (x, y) => {
  const u = x - x0, v = y - 1;
  if (u < 0 || u > 2 || v < 0 || v > 3) return null;
  if (v === 0) return '#3a4236';
  if (v === 1 && ((frontDir > 0 && u === 2) || (frontDir < 0 && u === 0))) return '#3a4236';
  if (u === 1 && v === 2) return '#1a060c';
  if (v === 1 && u === 1) return '#fff2f4';
  return v === 3 ? '#9a3646' : '#f05e78';
};
const beakNostril = (nx) => (x, y) => (y === 1 && x === nx ? '#6e2834' : null);

// Reverse-knee legs cleanly planted flat at yMin ≈ 0 (body rot -6 + leg -14 + shank +28 + foot -8 = 0 net!)
const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
  const lx = s * 3.8;
  return [
    { name: n, parent: 'body', pivot: [lx, 20, 0.5], rot: [-14, 0, 0], cubes: [
      B([lx - 2.5, 11.5, -2.5], [5, 9, 6], plumage),
      B([lx - 2, 10.4, -2], [4, 2, 5], plumageDark, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(1, s + 3)(f, x, y, w, h) }),
    ] },
    { name: n + '_shank', parent: n, pivot: [lx, 12.2, 0.5], rot: [28, 0, 0], cubes: [
      B([lx - 1.5, 2.5, -1], [3, 10, 3], legM),
    ] },
    { name: n + '_foot', parent: n + '_shank', pivot: [lx, 3, 0.5], rot: [-8, 0, 0], cubes: [
      B([lx - 2, 0.2, -2.8], [4, 2, 5], legM),
      // three spreading front toes + curved black talons cleanly flat on ground
      B([lx - 2.3, 0, -5.2], [1, 2, 3], clawM),
      B([lx - 0.5, 0, -5.8], [1, 2, 3], clawM),
      B([lx + 1.3, 0, -5.2], [1, 2, 3], clawM),
      // rear spur talon
      B([lx - 0.5, 0, 1.8], [1, 1, 3], clawM),
    ] },
  ];
});

// Layered sculpted folded wings: each tier cleanly stepped outward by 0.6 px (ZERO coplanar overlap!)
const wing = (n, s) => {
  const sx = s * 7.2;
  return {
    name: n, parent: 'body', pivot: [sx, 29, -4], rot: [10, s * 6, s * 7],
    cubes: [
      // rounded shoulder covert cushion (x span: [-8.7..-6.7] / [6.7..8.7])
      B([s < 0 ? sx - 1.5 : sx - 0.5, 24.5, -6.5], [2, 6, 8], wingA),
      // mid scalloped flight-feather tier (x span: [-9.3..-7.3] / [7.3..9.3])
      B([s < 0 ? sx - 2.1 : sx + 0.1, 21, -4.5], [2, 7, 13], wingA),
      // long secondary layer (x span: [-9.9..-7.9] / [7.9..9.9])
      B([s < 0 ? sx - 2.7 : sx + 0.7, 18.5, -1], [2, 6, 15], wingB),
      // pale cream-white trailing primaries stepped cleanly further out (x span: [-10.4..-9.4] / [9.4..10.4])
      B([s < 0 ? sx - 3.2 : sx + 2.2, 17.2, 3.8], [1, 5, 13], wingC),
      // secondary inner pale feather tip for stepped feathered outline
      B([s < 0 ? sx - 2.6 : sx + 1.6, 18.4, 10.5], [1, 4, 8], wingC),
    ],
  };
};

// Dramatic fanned crest feathers rising up and sweeping back
const crest = [
  ['crest', [0, 47.5, -7.2], [-18, 0, 0], [1, 9, 2]],
  ['crest_b', [-1.8, 46.8, -5.8], [-38, -10, -18], [1, 8, 2]],
  ['crest_c', [1.8, 46.8, -5.8], [-38, 10, 18], [1, 8, 2]],
  ['crest_d', [-2.6, 45.2, -4.2], [-64, -14, -28], [1, 7, 1]],
  ['crest_e', [2.6, 45.2, -4.2], [-64, 14, 28], [1, 7, 1]],
].map(([n, c, r, sz]) => rotBox(n, 'head', c, sz, r, crestM));

const bones = [
  { name: 'body', pivot: [0, 23, 0], rot: [-6, 0, 0], cubes: [
    B([-6.5, 17.5, -7.5], [13, 13, 15], plumage),
    B([-5.5, 29.8, -5.5], [11, 3, 12], plumage),
    B([-4.5, 15.8, -4.5], [9, 3, 10], plumageDark),
    B([-5.5, 18.5, -9.8], [11, 11, 3], ruff, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(2, 7)(f, x, y, w, h) }),
    B([-5, 19.5, 6.8], [10, 9, 4], plumageDark),
  ] },
  { name: 'neck', parent: 'body', pivot: [0, 28.5, -5.5], rot: [16, 0, 0], cubes: [
    B([-4, 26.5, -9.8], [8, 9, 7], ruff),
    B([-4.6, 26, -10.5], [9, 4, 8], ruff, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(2, 11)(f, x, y, w, h) }),
  ] },
  { name: 'neck_high', parent: 'neck', pivot: [0, 35.5, -6.5], rot: [-6, 0, 0], cubes: [
    B([-3, 34, -9.5], [6, 5, 6], plumage),
  ] },
  { name: 'head', parent: 'neck_high', pivot: [0, 39, -7], rot: [-10, 0, 0], cubes: [
    B([-3.5, 38, -11.5], [7, 7, 8], faceM, { detail: { east: raptorEye(3, 1), west: raptorEye(2, -1) } }),
    // green feathered crown cap inset cleanly in Z (south at -3.9 vs skull south at -3.5)
    B([-3.2, 44.3, -10.9], [6, 2, 7], plumage),
    B([-4, 43.2, -11.2], [1, 1, 5], browM),
    B([3, 43.2, -11.2], [1, 1, 5], browM),
  ] },
  { name: 'beak', parent: 'head', pivot: [0, 41, -11.5], rot: [14, 0, 0], cubes: [
    // heavy arched upper culmen (south at -10.5)
    B([-2, 40.5, -19.5], [4, 4, 9], beakM, { detail: { east: beakNostril(6), west: beakNostril(2) } }),
    B([-1.5, 43.8, -18.5], [3, 1, 7], beakM),
    B([-1.5, 37.2, -21.3], [3, 6, 3], beakDark),
    B([-1, 36.2, -21.8], [2, 2, 2], beakDark),
    // recessed lower mandible (south at -11.0, never coplanar with upper culmen south -10.5!)
    B([-1.5, 38.6, -18], [3, 2, 7], beakDark),
  ] },
  ...crest,
  wing('wing_l', -1),
  wing('wing_r', 1),
  // Lush fanned tail feathers with sculpted crescent plume (distinct X widths so ZERO coplanar faces!)
  { name: 'tail', parent: 'body', pivot: [0, 24.5, 9.5], rot: [-26, 0, 0], cubes: [
    B([-2.5, 22.8, 9.2], [5, 3, 4], plumageDark),
    B([-1, 23.8, 12.5], [2, 1, 13], tailM),
  ] },
  { name: 'tail_l1', parent: 'tail', pivot: [-1.2, 24.3, 12], rot: [-6, 16, -6], cubes: [B([-2.2, 23.6, 12], [2, 1, 13], tailM)] },
  { name: 'tail_r1', parent: 'tail', pivot: [1.2, 24.3, 12], rot: [-6, -16, 6], cubes: [B([0.2, 23.6, 12], [2, 1, 13], tailM)] },
  { name: 'tail_l2', parent: 'tail', pivot: [-1.8, 24.1, 11.5], rot: [-12, 32, -12], cubes: [B([-2.8, 23.3, 11.5], [2, 1, 10], wingB)] },
  { name: 'tail_r2', parent: 'tail', pivot: [1.8, 24.1, 11.5], rot: [-12, -32, 12], cubes: [B([0.8, 23.3, 11.5], [2, 1, 10], wingB)] },
  // Hooked crescent plume at tip of central feather (cleanly staggered X widths: 3, 2 @ inflate 0.04, 1)
  rotBox('tail_fan_c', 'tail', [0, 24.3, 26.4], [3, 2, 4], [10, 0, 0], tailTipM),
  rotBox('tail_fan_u', 'tail', [0, 27.1, 25.6], [1, 5, 2], [-34, 0, 0], tailTipM),
  rotBox('tail_fan_d', 'tail', [0, 21.4, 25.6], [1, 5, 2], [34, 0, 0], tailTipM),
  ...legs,
];

module.exports = { byrdonis: { render: 'cutout', scale: 1.4, bones } };
