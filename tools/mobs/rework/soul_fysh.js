// Soul Fysh, Boss rework (Act 1 Underdocks; issue #66).
// STS2 identity: a giant ghostly translucent cyan-teal abyssal sunfish with a deep oval silhouette,
// thick gaping underbite jaws, large glowing golden-ringed side eyes under heavy brows, sweeping rayed
// translucent fins (tall dorsal sail, forked tail fan, pectoral & ventral fins), and clearly readable
// internal organs visible through its glassy body (two-lobed peach stomach, coiled violet gut, glowing
// golden roe cluster, tan tubular rear organs).
//
// Required bones (SpireMobModel.FYSH): body, head, jaw, fin_top, fin_bottom, fin_l, fin_r, tail.
// SpireMobRenderer.FYSH: translucent = true, glow = true (eyes + bioluminescent roe use glow()).
const { S, pat, glow, shine, spots, B, rotBox } = require('../kit2');

// Translucent glassy teal body skin (low alpha so internal organs read crisply from every angle)
const glassBody = { ramp: ['#9cf4e2', '#70dcc8', '#4ec0ae', '#36a294', '#26847a'], smooth: true, alpha: 84 };
const glassRim = { ramp: ['#78e6d2', '#52cab6', '#38ac9c', '#268e82'], smooth: true, alpha: 118 };
// Denser sculpted head & lip skin
const headSkin = pat(S('#92f0de', '#6ad8c4', '#4abca8', '#349e8e', '#247e74'), shine(0.85, 0.3));
const lipSkin = pat(S('#b8f8ec', '#88e4d4', '#60cab8', '#44aa9a'), shine(0.95, 0.25));
const mouthDark = S('#103638', '#0a2628', '#06181a');

// Sweeping translucent rayed fin planes (0-thick planes so mask cleanly cuts curved fin silhouettes with zero box rims!)
const finRays = (f, x, y) => (x % 3 === 0 ? 0.75 : -0.2) + (y < 2 ? -0.45 : 0);
const finM = a => ({ ramp: ['#f2ffb8', '#d0f2a0', '#a4e0b2', '#78c8b0', '#58a89c'], smooth: true, alpha: a, pattern: finRays });
const finSpine = { ramp: ['#e6f8c0', '#b8e8b0', '#86d0ac', '#60b29e'], smooth: true, alpha: 215 };

// Internal organs (bright & solid inside the glass shell)
const stomachM = pat(S('#ffe0cc', '#f8b49e', '#e48e7e', '#c66c64', '#9e504c'), shine(1.05, 0.35));
const gutM = pat(S('#c4b8fc', '#9e92ea', '#7c70cc', '#6054a8', '#483e84'), shine(0.75, 0.3));
const roeGlow = glow(pat(S('#fff89a', '#f6e050', '#dfb82c', '#b89018'), spots('#fffcc8', { cell: 3, r: 1.0, seed: 7, amount: 0.7 })));
const tubeM = pat(S('#f4e6c4', '#dec89c', '#c0a67c', '#9c825e'), shine(0.7, 0.3));

// Emissive glowing side eye (5x5 golden crescent rim, deep abyssal purple-black iris, crisp white glint)
const eyeGlowM = glow(S('#fff6b0', '#f6d448', '#d8a420', '#a87610'));
const eyeDetail = frontRight => (x, y) => {
  const fx = frontRight ? 4 - x : x;
  if (y === 0) return '#226c64';
  const edge = fx === 0 || fx === 4 || y === 4;
  if (edge) return (fx === 0 || fx === 4) && y === 4 ? '#1e5c56' : '#ffe048';
  if (fx === 1 && y === 1) return '#ffffff';
  if (fx === 2 && y === 2) return '#080614';
  return '#261448';
};

// Curved dorsal sail outline mask (mx=w-1 is FRONT -Z, mx=0 is BACK +Z)
const dorsalMask = (f, x, y, w, h) => {
  const t = 1 - x / Math.max(1, w - 1);
  const heightFrac = (t < 0.14 ? 0.5 + 0.5 * (t / 0.14) : 1.0 - 0.72 * Math.pow((t - 0.14) / 0.86, 0.85));
  const scallop = (x % 3 === 1) ? 0 : 0.05;
  return (h - 1 - y) / Math.max(1, h - 1) <= heightFrac - scallop;
};

// Forked caudal tail mask (mx=w-1 is FRONT root, mx=0 is BACK tips)
const tailMask = (f, x, y, w, h) => {
  const backFrac = 1 - x / Math.max(1, w - 1);
  const ny = Math.abs((y - (h - 1) / 2) / ((h - 1) / 2));
  const outerBound = 0.34 + 0.66 * Math.pow(backFrac, 0.68);
  const forkNotch = backFrac > 0.5 ? (backFrac - 0.5) / 0.5 * 0.44 : 0;
  return ny <= outerBound && ny >= forkNotch;
};

// Sweeping pectoral fan mask
const pecMask = (f, x, y, w, h) => {
  const backFrac = 1 - x / Math.max(1, w - 1);
  return Math.abs((y - (h - 1) / 2) / ((h - 1) / 2)) <= 0.32 + 0.68 * Math.sin(Math.PI * Math.min(1, backFrac * 0.85 + 0.12));
};

// Tapered ventral/anal fin mask
const ventralMask = (f, x, y, w, h) => {
  const t = 1 - x / Math.max(1, w - 1);
  return (y / Math.max(1, h - 1)) <= 0.25 + 0.75 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.08));
};

const bones = [
  // Internal organs on body (cleanly inside glass shell; non-coplanar)
  { name: 'body', pivot: [0, 16, 0], cubes: [
    // Two-lobed peach stomach
    B([-3.5, 11.5, -8], [7, 8, 7], stomachM),
    B([-3, 12.5, -0.5], [6, 6, 4], stomachM),
    // Glowing golden roe cluster nestled low-front under stomach
    B([-3, 7.5, -9], [6, 3, 4], roeGlow),
    B([-2.5, 6.5, -4.5], [5, 3, 3], roeGlow),
    B([-2, 9.5, -10.3], [4, 2, 2], roeGlow),
    // Three tan tubular rear organs
    B([-3, 17, 7.5], [2, 6, 2], tubeM),
    B([1, 14.5, 8.5], [2, 6, 2], tubeM),
    B([-1, 12, 6], [2, 4, 2], tubeM),
  ] },
  // Continuous coiled violet intestine wrapping above & behind the stomach (alternating widths 5/4/5/4 -> zero Z-fights)
  rotBox('gut_0', 'body', [0, 21.0, -5.5], [5, 3, 5], [-18, 0, 0], gutM),
  rotBox('gut_1', 'body', [0, 22.6, -1.0], [4, 3, 5], [4, 0, 0], gutM),
  rotBox('gut_2', 'body', [0, 21.6, 3.6], [5, 3, 5], [26, 0, 0], gutM),
  rotBox('gut_3', 'body', [0, 18.2, 6.2], [4, 5, 3], [-14, 0, 0], gutM),
  rotBox('gut_4', 'body', [0, 14.2, 5.2], [5, 5, 3], [22, 0, 0], gutM),
  rotBox('gut_5', 'body', [0, 10.8, 2.2], [4, 3, 5], [-20, 0, 0], gutM),

  // Translucent glassy body shell — cleanly stepped widths (10 -> 9 -> 8) & non-abutting bevels (0 Z-fights!)
  { name: 'shell', parent: 'body', pivot: [0, 16, 0], cubes: [
    B([-5, 6, -10.6], [10, 20, 22], glassBody),
  ] },
  rotBox('shell_back_top', 'shell', [0, 27.3, 0.5], [9, 2, 15], [3, 0, 0], glassRim),
  rotBox('shell_fore_arch', 'shell', [0, 26.2, -8.8], [8, 2, 6], [-28, 0, 0], glassRim),
  rotBox('shell_rear_arch', 'shell', [0, 25.4, 10.2], [8, 2, 5], [32, 0, 0], glassRim),
  rotBox('shell_belly_keel', 'shell', [0, 4.7, -0.5], [9, 2, 15], [-3, 0, 0], glassRim),
  rotBox('shell_belly_rear', 'shell', [0, 6.2, 10.0], [8, 2, 5], [-30, 0, 0], glassRim),
  // Tapered tail peduncle (distinct width & clean offset from shell back wall at z=11.4)
  { name: 'peduncle', parent: 'body', pivot: [0, 16, 11.6], cubes: [
    B([-3.5, 9.5, 11.6], [7, 13, 5], glassRim),
    B([-2.5, 11.5, 16.8], [5, 9, 3], glassRim),
  ] },

  // Sculpted denser abyssal head block (overlaps shell slightly at z=-10.8 without coplanar wall!)
  { name: 'head', parent: 'body', pivot: [0, 16, -11.5], cubes: [
    B([-5.5, 7.5, -17], [11, 18, 7], headSkin),
    B([-3.5, 11, -18.2], [7, 7, 2], mouthDark),
    // Protruding glowing golden-ringed side eyes (z -16.6..-11.6, strictly forward of head back z=-11!)
    B([-6.2, 17, -16.6], [1, 5, 5], eyeGlowM, { detail: { east: eyeDetail(true) } }),
    B([5.2, 17, -16.6], [1, 5, 5], eyeGlowM, { detail: { west: eyeDetail(false) } }),
  ] },
  rotBox('head_forehead', 'head', [0, 25.5, -14.5], [10, 3, 6], [-26, 0, 0], headSkin),
  rotBox('brow_l', 'head', [-5.8, 22.3, -14.1], [1, 1, 6], [-12, 0, 0], lipSkin),
  rotBox('brow_r', 'head', [5.8, 22.3, -14.1], [1, 1, 6], [-12, 0, 0], lipSkin),
  rotBox('gill_l', 'head', [-5.8, 12.5, -12.5], [1, 8, 2], [8, 0, 0], lipSkin),
  rotBox('gill_r', 'head', [5.8, 12.5, -12.5], [1, 8, 2], [8, 0, 0], lipSkin),
  // Curled blunt upper lip
  { name: 'upper_lip', parent: 'head', pivot: [0, 19.5, -17], rot: [-14, 0, 0], cubes: [
    B([-4.5, 17.5, -22.5], [9, 3, 6], lipSkin),
    B([-4, 20.6, -23], [8, 1, 3], lipSkin),
  ] },
  // Protruding underbite lower jaw (animates open when screaming/gazing)
  { name: 'jaw', parent: 'head', pivot: [0, 10.5, -16.5], rot: [10, 0, 0], cubes: [
    B([-4.5, 8.5, -24.5], [9, 3, 8], lipSkin, { faceMat: { up: mouthDark } }),
    B([-4, 7.2, -23], [8, 1, 6], headSkin),
    B([-3.5, 11.6, -24.5], [7, 1, 2], lipSkin),
  ] },

  // Tall swept-back dorsal sail fin: 0-thick masked membrane + solid 3D leading fin spine (0 wireframe artifacts, 0 Z-fights!)
  { name: 'fin_top', parent: 'body', pivot: [0, 28.5, -3], rot: [-10, 0, 0], cubes: [
    B([0, 28.5, -7], [0, 15, 20], finM(190), { mask: dorsalMask }),
  ] },
  rotBox('fin_top_spine', 'fin_top', [0, 34.5, -5.2], [2, 13, 2], [-28, 0, 0], finSpine),

  // Broad graceful forked caudal tail fan: 0-thick masked membrane + tapered upper/lower leading spines
  { name: 'tail', parent: 'body', pivot: [0, 16, 20], cubes: [
    B([0, 3, 20], [0, 26, 11], finM(194), { mask: tailMask }),
  ] },
  rotBox('tail_spine_up', 'tail', [0, 23.2, 24], [1, 2, 10], [38, 0, 0], finSpine),
  rotBox('tail_spine_dn', 'tail', [0, 8.8, 24], [1, 2, 10], [-38, 0, 0], finSpine),

  // Sweeping translucent pectoral fin fans (0-thick masked plane + thin base root)
  ...[['fin_l', -1], ['fin_r', 1]].map(([n, s]) => ({
    name: n, parent: 'body', pivot: [s * 5.6, 12, -7], rot: [16, s * -32, s * 10],
    cubes: [
      B([s * 5.6, 8.5, -7], [0, 7, 11], finM(202), { mask: pecMask }),
      B([s * 5.6 - 0.5, 11, -7.2], [1, 2, 4], finSpine),
    ],
  })),

  // Tapered ventral / anal fin beneath the belly (0-thick masked membrane + leading ray)
  { name: 'fin_bottom', parent: 'body', pivot: [0, 4.5, 1], rot: [14, 0, 0], cubes: [
    B([0, -2.5, -3], [0, 7, 12], finM(198), { mask: ventralMask }),
  ] },
  rotBox('fin_bottom_spine', 'fin_bottom', [0, 1.5, -1.5], [1, 6, 2], [24, 0, 0], finSpine),
];

module.exports = { soul_fysh: { render: 'translucent', scale: 1.8, bones } };
