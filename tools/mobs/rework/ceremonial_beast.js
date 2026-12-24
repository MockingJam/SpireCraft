// Ceremonial Beast, Boss rework (Act 1 Overgrowth; issue #66).
// STS2 identity: a towering, noble alabaster-ice stag spirit with ONE luminous emerald eye centered on a narrow
// wedge-like skull, massive sweeping glowing cyan-blue antlers hung with golden ceremonial bead chains, a lush
// layered leafy-moss mane over a deep broad chest and arched neck, golden chains draped across the pale flanks,
// and four strong stag legs with angled hind hocks and dark cloven hooves grounded solidly at y = 0.
//
// Required bones (SpireMobModel.BEAST): body, neck, head, leg_fl, leg_fr, leg_bl, leg_br.
// SpireMobRenderer.BEAST: cutout, glow = true (antlers + single emerald forehead eye use glow()).
const { S, pat, glow, all, spots, shine, B, rotBox } = require('../kit2');
const { ragged } = require('./helpers');

// Smooth pale-ice alabaster hide with soft sculpted sheen (no pixel noise)
const hide = pat(S('#f2f9ff', '#dceef9', '#c0ddf0', '#9ec4e0', '#7ca6c8', '#5e88ae'), shine(0.85, 0.32));
const hideBelly = S('#d4e8f6', '#b6d2e8', '#94b8d4', '#7498b8');
const skullM = pat(S('#f8fcff', '#e4f2fc', '#c8e0f2', '#a6c6e0', '#84a8c8'), shine(0.95, 0.3));
// Lush layered forest-moss leaf-scale mane (overlapping rounded leaf scallops)
const leafScales = (f, x, y) => {
  if (f === 'up' || f === 'down') return (x + y) % 3 === 0 ? -0.3 : 0.2;
  const row = Math.floor(y / 3), cy = y % 3, cx = ((x + (row % 2) * 2) % 4 + 4) % 4;
  return cy === 2 ? 0.95 : (cx === 1 || cx === 2) ? (cy === 0 ? -0.7 : -0.25) : 0.35;
};
const mossDark = pat(S('#8fc466', '#72ab4c', '#599038', '#437328', '#30581d'), all(leafScales, spots('#3b6822', { cell: 6, r: 1.8, seed: 7, amount: 0.35 })));
const mossBright = pat(S('#b6e084', '#94c864', '#76ae4a', '#5b9236', '#447426'), all(leafScales, shine(0.6, 0.3)));
// Emissive cyan-ice crystal antlers + single glowing emerald eye
const antlerGlow = glow(pat(S('#e2fcff', '#a8ecff', '#72d4f6', '#48b2e2', '#2e8cc4'), shine(0.9, 0.35)));
const antlerTip = glow(S('#f2ffff', '#c6f6ff', '#8ee6ff', '#5ec8f0'));
const eyeGlow = glow(S('#eaffb8', '#74e848', '#34b824', '#1a7c14'));
// Royal ceremonial gold & dark slate hooves
const gold = pat(S('#fff09e', '#f4c84a', '#d69e24', '#a67414', '#78500a'), shine(1.1, 0.28));
const hoof = pat(S('#6c8ea4', '#507086', '#3a5468', '#263a4a'), shine(0.6, 0.3));
const legHide = pat(S('#ebf6ff', '#d2e8f8', '#b4d4ec', '#94bad8', '#749ec2'), shine(0.65, 0.35));

// Gold chain draped in a graceful catenary arc along each flank face
const flankChain = (y0, sag) => (x, y, w) => {
  const t = (x - (w - 1) / 2) / Math.max(1, (w - 1) / 2);
  const cy = Math.round(y0 + sag * (1 - t * t));
  if (y === cy) return x % 2 === 0 ? '#ffe066' : '#c8921c';
  if (y === cy + 1 && x % 4 === 2) return '#f2c440';
  return null;
};

// Unmistakable single luminous emerald eye on the 4x3 forehead plaque (dark orbital frame, bright emerald iris, white glint)
const eyeFace = (x, y) => {
  if ((x === 0 || x === 3) && (y === 0 || y === 2)) return '#264454';
  if (x === 1 && y === 0) return '#f4ffd8';
  if (x === 2 && y === 1) return '#123e0c';
  if (x === 0 || x === 3) return '#248c1a';
  return '#68ea40';
};

// Grand sweeping 3D cyan antler per side: curves outward, slightly forward, then arches majestically upward
// with 3 upward tines and 2 hanging ceremonial gold bead chains with golden bells.
function antler(side) {
  const s = side === 'l' ? -1 : 1;
  const n = 'antler_' + side;
  const bx = s * 2.5, by = 49.2, bz = -14.5;
  return [
    { name: n, parent: 'head', pivot: [bx, by, bz], rot: [-8, 0, s * 24], cubes: [
      B([bx - 1, by, bz - 1], [2, 3, 2], antlerGlow),
    ] },
    { name: n + '_0', parent: n, pivot: [bx, by + 2.5, bz], rot: [-6, 0, s * 42], cubes: [
      B([bx - 1, by + 2, bz - 1], [2, 10, 2], antlerGlow),
    ] },
    { name: n + '_tine0', parent: n + '_0', pivot: [bx, by + 7.5, bz], rot: [22, 0, s * -42], cubes: [
      B([bx - 0.5, by + 7, bz - 0.5], [1, 7, 1], antlerTip),
    ] },
    { name: n + '_bead0', parent: n + '_0', pivot: [bx, by + 10.5, bz], rot: [14, 0, s * -66], cubes: [
      B([bx - 0.5, by + 5.5, bz - 0.5], [1, 5, 1], gold, { detail: {
        north: (_, yy) => (yy % 2 === 1 ? '#8a5a10' : null),
        south: (_, yy) => (yy % 2 === 1 ? '#8a5a10' : null),
      } }),
      B([bx - 1, by + 3.5, bz - 1], [2, 2, 2], gold),
    ] },
    { name: n + '_1', parent: n + '_0', pivot: [bx, by + 11.5, bz], rot: [-4, 0, s * -28], cubes: [
      B([bx - 1, by + 11, bz - 1], [2, 10, 2], antlerGlow),
    ] },
    { name: n + '_tine1', parent: n + '_1', pivot: [bx, by + 16.5, bz], rot: [14, 0, s * -36], cubes: [
      B([bx - 0.5, by + 16, bz - 0.5], [1, 8, 1], antlerTip),
    ] },
    { name: n + '_bead1', parent: n + '_1', pivot: [bx, by + 19.5, bz], rot: [18, 0, s * -38], cubes: [
      B([bx - 0.5, by + 13.5, bz - 0.5], [1, 6, 1], gold, { detail: {
        north: (_, yy) => (yy % 2 === 1 ? '#8a5a10' : null),
        south: (_, yy) => (yy % 2 === 1 ? '#8a5a10' : null),
      } }),
      B([bx - 1, by + 11.5, bz - 1], [2, 2, 2], gold),
    ] },
    { name: n + '_2', parent: n + '_1', pivot: [bx, by + 20.5, bz], rot: [-6, 0, s * -26], cubes: [
      B([bx - 1, by + 20, bz - 1], [2, 8, 2], antlerTip),
    ] },
    { name: n + '_crown_a', parent: n + '_2', pivot: [bx, by + 27.5, bz], rot: [16, 0, s * -16], cubes: [
      B([bx - 0.5, by + 27, bz - 0.5], [1, 7, 1], antlerTip),
    ] },
    { name: n + '_crown_b', parent: n + '_2', pivot: [bx, by + 26.5, bz], rot: [-18, 0, s * 22], cubes: [
      B([bx - 0.5, by + 26, bz - 0.5], [1, 6, 1], antlerTip),
    ] },
  ];
}

// Front legs: inset 0.3 px inside chest side wall (x = ±4.2 -> outer ±6.7 vs chest ±7) so zero coplanar Z-fighting
const frontLeg = (n, s) => ({
  name: n, parent: 'body', pivot: [s * 4.2, 24, -9],
  cubes: [
    B([s * 4.2 - 2.5, 13.5, -11.5], [5, 11, 5], legHide),
    B([s * 4.2 - 2, 2.5, -11], [4, 12, 4], legHide),
    B([s * 4.2 - 2.5, 2, -11.5], [5, 1, 5], gold),
    B([s * 4.2 - 2.5, 0, -12], [5, 2, 6], hoof),
  ],
});

// Hind legs: 6-wide thigh -> 5-wide angled gaskin -> 4-wide vertical cannon -> flat 5-wide hoof at y = 0.01
const backLeg = (n, s) => [
  { name: n, parent: 'body', pivot: [s * 4.2, 25, 9], rot: [-15, 0, 0], cubes: [
    B([s * 4.2 - 3, 14.5, 5.5], [6, 11, 7], hide),
  ] },
  { name: n + '_gaskin', parent: n, pivot: [s * 4.2, 15, 9], rot: [30, 0, 0], cubes: [
    B([s * 4.2 - 2.5, 9.5, 6.5], [5, 6, 5], legHide),
  ] },
  { name: n + '_low', parent: n + '_gaskin', pivot: [s * 4.2, 10, 9], rot: [-15, 0, 0], cubes: [
    B([s * 4.2 - 2, 1.8, 7], [4, 9, 4], legHide),
    B([s * 4.2 - 2.5, 1.5, 6.5], [5, 1, 5], gold),
    B([s * 4.2 - 2.5, -0.5, 6], [5, 2, 6], hoof),
  ] },
];

const bones = [
  // Deep chest, sculpted barrel, noble haunches — every top/bottom/side cleanly offset (0 Z-fights)
  { name: 'body', pivot: [0, 26, 0], cubes: [
    B([-7, 18.5, -13], [14, 15, 11], hide, { faceMat: { down: hideBelly }, detail: { east: flankChain(5, 5), west: flankChain(5, 5) } }),
    B([-6, 20.5, -2.5], [12, 12, 10], hide, { faceMat: { down: hideBelly }, detail: { east: flankChain(3, 4), west: flankChain(3, 4) } }),
    B([-6.5, 21.0, 7], [13, 11, 6], hide, { faceMat: { down: hideBelly } }),
    B([-5, 33, -11.5], [10, 2, 8], hide),
    B([-6.5, 29.5, -1.5], [13, 4, 3], gold, { detail: { up: (x, y) => (y === 1 ? '#fff4b0' : null) } }),
  ] },
  // Lush layered moss leaf-scale mane over chest and shoulders
  { name: 'mane', parent: 'body', pivot: [0, 28, -12], cubes: [
    B([-8, 16, -15], [16, 17, 6], mossDark, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(4, 5)(f, x, y, w, h) }),
    B([-7, 12.5, -16], [14, 16, 3], mossBright, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(4, 11)(f, x, y, w, h) }),
  ] },
  rotBox('mane_shoulder_l', 'mane', [-7.5, 28, -8], [3, 12, 9], [6, 0, -10], mossBright, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(3, 17)(f, x, y, w, h) }),
  rotBox('mane_shoulder_r', 'mane', [7.5, 28, -8], [3, 12, 9], [6, 0, 10], mossBright, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(3, 23)(f, x, y, w, h) }),
  rotBox('mane_chest_crest', 'mane', [0, 19, -17], [9, 10, 2], [-10, 0, 0], mossBright, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(3, 29)(f, x, y, w, h) }),
  // Arched stag neck wrapped in mossy collar ruff + golden neck torque
  { name: 'neck', parent: 'body', pivot: [0, 32, -10.5], rot: [20, 0, 0], cubes: [
    B([-3.5, 30, -14.5], [7, 15, 7], hide),
    B([-5.5, 29.5, -16.5], [11, 11, 7], mossDark, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(3, 3)(f, x, y, w, h) }),
    B([-4.5, 39.5, -15.5], [9, 2, 9], gold),
  ] },
  // Noble alabaster stag skull: broad overhanging brow, golden forehead circlet, ONE glowing emerald eye clearly visible on forehead, wedge muzzle & notched jaw
  { name: 'head', parent: 'neck', pivot: [0, 44.5, -12.5], rot: [-20, 0, 0], cubes: [
    B([-4, 42.5, -18.5], [8, 7, 8], skullM),                        // cranium (y 42.5..49.5)
    B([-4.5, 48.8, -19.2], [9, 2, 7], skullM),                      // proud overhanging brow crest (y 48.8..50.8)
    B([-4.5, 47.6, -19.4], [9, 1, 2], gold),                        // golden ceremonial brow circlet
    // ONE prominent glowing emerald eye centered on the forehead right below the gold circlet!
    B([-2, 44.6, -19.7], [4, 3, 1], eyeGlow, { detail: { north: eyeFace } }),
    // Narrow noble muzzle & lower notched jaw
    B([-2.5, 41.0, -27], [5, 4, 9], skullM, { detail: {
      north: (x, y) => (y === 2 && (x === 1 || x === 3) ? '#446078' : null),
    } }),
    B([-2, 39.2, -25.5], [4, 2, 8], hideBelly, { detail: {
      east: (x, y) => (y === 0 && x % 2 === 0 ? '#ffffff' : y === 0 ? '#4e6c82' : null),
      west: (x, y) => (y === 0 && x % 2 === 0 ? '#ffffff' : y === 0 ? '#4e6c82' : null),
      north: (x, y) => (y === 0 && x % 2 === 0 ? '#ffffff' : y === 0 ? '#4e6c82' : null),
    } }),
    // Sculpted back-swept stag ears
    B([-6, 46.5, -13], [2, 2, 3], skullM),
    B([4, 46.5, -13], [2, 2, 3], skullM),
  ] },
  // Sloped nasal bridge positioned cleanly BELOW the glowing forehead eye so the eye is 100% unobstructed!
  rotBox('snout_bridge', 'head', [0, 44.5, -23.4], [4, 1, 6], [14, 0, 0], skullM),
  ...antler('l'), ...antler('r'),
  // Noble stag tail with soft pale tuft
  { name: 'tail', parent: 'body', pivot: [0, 31, 13], rot: [-38, 0, 0], cubes: [
    B([-1.5, 25, 12.5], [3, 7, 2], hide),
    B([-2, 22, 12], [4, 4, 3], skullM, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(2, 19)(f, x, y, w, h) }),
  ] },
  frontLeg('leg_fl', -1), frontLeg('leg_fr', 1), ...backLeg('leg_bl', -1), ...backLeg('leg_br', 1),
];

module.exports = { ceremonial_beast: { render: 'cutout', scale: 1.4, tone: { sat: 0.9, knee: 0.82, keep: 0.6 }, bones } };   // 2026-12-22: keep the white hide white
