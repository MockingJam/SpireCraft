// Spirit Grafter (STS2 event) - rebuilt from the STS2 painting, 2026-12-29.
// Read off the painting at 31 px tall (built at K = 1.45, ~45 model px, scaled back by sizes.js):
//   1. Organic teardrop striped crimson-plum / burgundy chrysalis cocoon hanging above (head), topped with a slender curled
//      golden stem hook and wrapped in curved rose-terracotta layered scales that split vertically down the front with blazing
//      fiery-orange edges;
//   2. Volumetric floating river of molten orange-to-bright-yellow gold light pouring smoothly out of the cracked cocoon,
//      widening dramatically like a river in a graceful S-curve before splitting into sweeping tapered flame-stream ribbons,
//      carved with slender dark ember streaks and wrapped in a translucent golden light veil;
//   3. Lush sweeping dark bronze-umber gnarled feather-branches fanning wide and high behind (wing_l, wing_r), tapering into
//      windswept curved organic plume tips and cradling 8 true oval-masked peacock-eye ocelli in antique gold, glowing teal,
//      and deep sapphire blue;
//   4. Floats freely without legs; all parts hang on body (`body`, `head`, `wing_l`, `wing_r`).
'use strict';
const { model, solid, stripe3, spot3, fade3, mottle3, topLight, leaf } = require('../sculpt');

const K = 1.45;
const P = (x, y, z = 0) => [x * K, y * K, z * K];
const Q = pts => pts.map(q => P(...q));
const k = v => (Array.isArray(v) ? v.map(q => q * K) : v * K);
const ri = v => Math.max(1, Math.round(v * K));

// ---- materials sampled from spirit_grafter.png
const cocoonCap = solid(['#963c54', '#6d263b', '#491627', '#2e0c18'], {
  y: [20 * K, 31.5 * K], grad: 1.45, start: 0.48,
  paint: [
    mottle3(0.28, 3.5, 2),
    topLight(0.42),
    stripe3('#260913', { at: p => p[1] + p[2] * 0.14, period: 1.5 * K, width: 0.4 * K, soft: 0.25 * K, amount: 0.78 }),
    fade3('#cf6b7a', { at: p => p[1], from: 26 * K, to: 30 * K, amount: 0.35 }),
  ],
});
const cocoonPetal = solid(['#e88058', '#bc4b48', '#822638', '#4d1424'], {
  y: [19 * K, 29 * K], grad: 1.4, start: 0.45,
  paint: [
    mottle3(0.3, 3, 5),
    stripe3('#421220', { at: p => p[1] * 0.75 + Math.abs(p[0]) * 0.55, period: 2.0 * K, width: 0.36 * K, soft: 0.28 * K, amount: 0.6 }),
    fade3('#ff9836', { at: p => -p[2], from: 0.4 * K, to: 3.4 * K, amount: 0.58 }),
  ],
});
const stemGold = solid(['#fff48a', '#f8ab34', '#ba4e20'], {
  glow: true, grad: 0.85, start: 0.25,
});
const crackGlow = solid(['#ffe268', '#ff9226', '#ea4c16'], {
  glow: true, grad: 0.55, start: 0.28,
  paint: [mottle3(0.22, 2.5, 3)],
});

// Blazing molten-gold flowing spirit river: fiery orange at cocoon split -> rich amber -> luminous pale yellow as it widens!
const moltenRiver = solid(['#fffcb0', '#feea6e', '#febf42', '#fe7c24', '#e44c16'], {
  y: [0.5 * K, 26 * K], grad: -2.8, start: 3.15, glow: true,
  paint: [
    mottle3(0.22, 5, 4),
    fade3('#fffdc4', { at: p => p[1], from: 11 * K, to: 1.5 * K, amount: 0.72 }),
  ],
});
// Translucent luminous golden aura shroud hugging the widening river of light
const moltenAura = solid(['#fff698', '#ffc648', '#ff7c24'], {
  y: [0.5 * K, 24 * K], grad: -2.1, start: 2.5, glow: true, alpha: 96,
  paint: [mottle3(0.28, 5, 7)],
});
// Slender dark burnt-amber / charred flame-shaped ember streaks carving fluidly along the S-curve
const flameStreak = solid(['#943614', '#5c1d0c', '#2e0d06'], {
  y: [1.5 * K, 25 * K], grad: 1.2, start: 0.5,
  paint: [mottle3(0.28, 3.5, 9)],
});

// Dark bronze-umber gnarled woody feather-branches with subtle warm fire-glow near the cocoon
const branchWood = solid(['#725828', '#523e1a', '#362811', '#21190b', '#131008'], {
  y: [11 * K, 33.5 * K], grad: 1.45, start: 0.55,
  paint: [
    mottle3(0.4, 4.5, 6),
    topLight(0.48),
    stripe3('#18130a', { at: p => p[1] * 0.45 - Math.abs(p[0]) * 0.65, period: 2.1 * K, width: 0.34 * K, soft: 0.35 * K, amount: 0.52 }),
    fade3('#c87626', { at: p => Math.hypot(p[0], p[1] - 21 * K), from: 9.5 * K, to: 2.2 * K, amount: 0.55 }),
  ],
});
// Subtle golden-lit honeycomb bark texture tucked behind the pouring neck (echoes the honeycomb cells beneath the stream!)
const honeyBark = solid(['#8f6224', '#634116', '#3d280e', '#241809'], {
  y: [14 * K, 23 * K], grad: 1.3, start: 0.5,
  paint: [
    mottle3(0.3, 3.5, 3),
    spot3('#1d1307', { cell: 1.8 * K, r: 0.68 * K, seed: 5, chance: 0.9, soft: 0.25, amount: 0.72 }),
    fade3('#d88228', { at: p => -p[2], from: -1 * K, to: 2.5 * K, amount: 0.45 }),
  ],
});
const eyePlaqueMat = solid(['#966c26', '#5e4216', '#33240d'], {
  y: [12 * K, 33 * K], grad: 1.0, start: 0.45,
});

// TRUE CLEAN OVAL ALPHA MASK for peacock-eye ocelli:
// Masks out ALL 4 thin rim sides (up/down/east/west) so ZERO rectangular wireframe border ever shows around the oval!
const peacockOvalMask = (f, x, y, w, h) => {
  if (f !== 'north' && f !== 'south') return false;
  const u = (x + 0.5) / w * 2 - 1;
  const v = (y + 0.5) / h * 2 - 1;
  const taper = v < 0 ? 1.0 - v * 0.16 : 1.0;
  return Math.hypot(u * taper * 1.04, v * 0.98) <= 0.96;
};
// Vivid peacock-eye ocellus painting: antique gold halo -> luminous teal-emerald ring -> deep royal sapphire core -> aqua glint!
const peacockEyeDetail = (x, y, w, h) => {
  const u = (x + 0.5) / w * 2 - 1;
  const v = (y + 0.5) / h * 2 - 1;
  const taper = v < 0 ? 1.0 - v * 0.16 : 1.0;
  const r = Math.hypot(u * taper * 1.04, v * 0.98);
  if (r > 0.76) return '#cc9634'; // warm antique-gold peacock feather halo
  if (r > 0.50) return v < 0 ? '#30aa90' : '#1f7d70'; // vivid glowing teal-emerald iris ring!
  const rc = Math.hypot(u * 1.12, (v + 0.1) * 1.05);
  if (Math.hypot(u + 0.24, v - 0.18) < 0.24) return '#7ef8df'; // crisp aqua specular jewel glint!
  if (rc < 0.44) return '#12346e'; // deep royal sapphire-blue eye core!
  return '#216786';
};
const peacockAllFaces = { north: peacockEyeDetail, south: peacockEyeDetail };

const m = model();

// ============================= BODY: WIDENING FLOATING MOLTEN-GOLD LIGHT RIVER =============================
m.joint('body', null, P(0, 16, 0));

// Organic braided gnarled woody branch knot & recessed honeycomb-bark accent behind the cocoon (zero front overhang!)
m.taper('knot_l', 'body', Q([[-3.8, 22.8, 2.5], [-1.2, 21.8, 2.2], [1.2, 20.0, 2.2]]), k([2.4, 2.1]), k([2.0, 1.9]), branchWood, { parts: 3 });
m.taper('knot_r', 'body', Q([[3.8, 22.8, 2.5], [1.2, 21.8, 2.2], [-1.2, 20.0, 2.2]]), k([2.4, 2.1]), k([2.0, 1.9]), branchWood, { parts: 3 });
m.tilt('bark_comb', 'body', P(0.4, 18.6, 1.55), [ri(4.2), ri(3.8), ri(2.2)], [14, -6, -8], honeyBark);

// Primary volumetric sinuous molten-gold river: pours narrow & fiery orange out of the cocoon,
// WIDENS DRAMATICALLY across the sweeping lower river belly, then splits organically into sweeping tapered flame-streams!
m.taper('river_up', 'body', Q([
  [0.0, 22.2, -1.6],
  [1.4, 18.8, -2.4],
  [3.0, 14.6, -3.0],
  [2.5, 10.4, -3.2],
]), k([2.8, 3.0]), k([7.6, 3.4]), moltenRiver, { parts: 5, ref: [0, 0.2, -1], ease: 0.85 });

// Wide sweeping lower-left primary golden river stream tapering dynamically to a flowing flame tip
m.taper('river_tail_main', 'body', Q([
  [2.4, 11.4, -3.2],
  [0.0, 7.2, -3.6],
  [-3.8, 3.6, -4.1],
  [-7.4, 1.4, -4.6],
  [-9.8, 0.5, -4.9],
]), k([8.2, 3.1]), k([0.45, 0.5]), moltenRiver, { parts: 6, ref: [0, 0.2, -1], ease: 1.55 });

// Wide sweeping right-side split golden light stream (creates the lush wide river flare before tapering into flame!)
m.taper('river_tail_r', 'body', Q([
  [4.2, 13.4, -3.1],
  [4.6, 8.6, -3.5],
  [2.4, 4.4, -3.9],
  [-1.4, 1.6, -4.3],
  [-4.2, 0.6, -4.6],
]), k([4.4, 2.3]), k([0.38, 0.42]), moltenRiver, { parts: 5, ref: [0, 0.2, -1], ease: 1.4 });

// Left-flank curling flame-stream flaring out wide on the inner curve
m.taper('river_tail_l', 'body', Q([
  [0.0, 13.4, -2.9],
  [-2.0, 9.0, -3.4],
  [-5.2, 5.4, -4.0],
  [-7.8, 3.0, -4.5],
]), k([3.6, 2.0]), k([0.32, 0.36]), moltenRiver, { parts: 4, ref: [0, 0.2, -1], ease: 1.25 });

// Translucent glowing spectral light shroud hugging the widening molten river
m.taper('river_aura', 'body', Q([
  [0.4, 21.4, -1.6],
  [2.8, 14.6, -3.0],
  [1.6, 9.2, -3.4],
  [-2.8, 4.2, -4.0],
  [-8.2, 0.9, -4.7],
]), k([4.2, 3.8]), k([1.4, 1.2]), moltenAura, { parts: 6, ref: [0, 0.2, -1], ease: 1.55 });

// Slender, unbroken brush-like dark flame-shaped ember streaks riding cleanly along the S-curve contour (front & back!)
m.taper('streak_1', 'body', Q([[0.6, 20.8, -3.55], [2.4, 16.8, -4.45], [4.0, 12.2, -4.95]]), k([0.62, 0.42]), k([0.18, 0.18]), flameStreak, { parts: 4 });
m.taper('streak_2', 'body', Q([[2.0, 17.4, -4.35], [1.5, 12.8, -5.05], [-1.1, 8.0, -5.35]]), k([0.58, 0.4]), k([0.18, 0.18]), flameStreak, { parts: 4 });
m.taper('streak_3', 'body', Q([[3.5, 11.4, -5.0], [0.8, 7.0, -5.45], [-4.2, 2.8, -5.85]]), k([0.68, 0.42]), k([0.18, 0.18]), flameStreak, { parts: 4 });
m.taper('streak_bk', 'body', Q([[0.6, 20.0, -0.3], [2.6, 14.2, -1.4], [0.2, 7.8, -2.1], [-4.4, 2.8, -3.2]]), k([0.85, 0.55]), k([0.2, 0.2]), flameStreak, { parts: 5 });

// Peeling golden flame-lick spark wisps curling off the outer S-curve of the river
m.taper('wisp_r1', 'body', Q([[4.4, 15.0, -3.1], [7.0, 13.0, -3.4], [7.9, 10.2, -3.5]]), k([1.15, 0.65]), k([0.2, 0.2]), moltenRiver, { parts: 4 });
m.taper('wisp_r2', 'body', Q([[5.2, 9.8, -3.4], [7.0, 7.4, -3.7], [5.8, 4.6, -3.9]]), k([1.05, 0.6]), k([0.2, 0.2]), moltenRiver, { parts: 4 });
m.taper('wisp_l1', 'body', Q([[-0.2, 12.6, -3.1], [-3.0, 10.2, -3.5], [-4.2, 7.4, -3.8]]), k([1.05, 0.6]), k([0.2, 0.2]), moltenRiver, { parts: 4 });

// ============================= HEAD: ORGANIC STRIPED CRIMSON-PLUM TEARDROP COCOON =============================
m.joint('head', 'body', P(0, 21.8, -0.4));

// Pure blazing liquid molten gold swelling seamlessly out of the cracked chrysalis opening down into river_up!
m.taper('molten_pour', 'head', Q([[0, 27.1, -1.3], [0.1, 24.0, -2.0], [0.4, 20.2, -2.1]]), k([2.4, 2.2]), k([3.4, 2.9]), moltenRiver, { parts: 4 });
// Graceful sweeping molten streamline flowing smoothly out of the upper-left cocoon shadow straight into streak_1!
m.taper('pour_stream', 'head', Q([[-0.8, 26.2, -2.85], [-0.1, 23.6, -3.4], [0.6, 20.8, -3.55]]), k([0.48, 0.32]), k([0.28, 0.24]), flameStreak, { parts: 3 });

// Smooth organic striped burgundy-plum teardrop chrysalis dome tapering cleanly into the curled golden apex hook
m.taper('cocoon_apex', 'head', Q([
  [0, 30.2, 0.0],
  [0, 28.4, 0.1],
  [0, 25.6, 0.6],
  [0, 21.8, 0.8],
]), k([1.4, 1.4]), k([5.8, 5.4]), cocoonCap, { parts: 5, ease: 0.72 });
m.taper('cocoon_stem', 'head', Q([[0, 29.8, 0.0], [-0.35, 31.3, -0.2], [0.55, 32.3, -0.5], [1.15, 31.6, -0.7]]), k([1.0, 1.0]), k([0.26, 0.26]), stemGold, { parts: 4 });

// Overlapping curved rose-terracotta chrysalis shell petals hugging the teardrop contour & splitting open down the front!
[-1, 1].forEach(s => {
  const tag = s < 0 ? 'l' : 'r';
  m.taper('hood_' + tag, 'head', Q([
    [0, 29.8, -0.2],
    [s * 2.1, 28.2, -1.3],
    [s * 3.4, 25.8, -1.5],
  ]), k([2.0, 2.0]), k([2.8, 2.2]), cocoonCap, { parts: 3 });
  m.taper('valve_' + tag, 'head', Q([
    [s * 2.6, 27.6, -1.0],
    [s * 3.7, 24.8, -1.0],
    [s * 3.1, 21.8, -1.4],
    [s * 1.4, 20.4, -1.8],
  ]), k([2.5, 2.8]), k([1.5, 1.7]), cocoonPetal, { parts: 4 });
  m.taper('scale_' + tag, 'head', Q([
    [s * 2.4, 26.2, 0.9],
    [s * 3.9, 23.4, 0.5],
    [s * 2.5, 20.8, -0.6],
  ]), k([2.3, 2.4]), k([0.9, 1.1]), cocoonCap, { parts: 3 });
  m.taper('crack_' + tag, 'head', Q([
    [0, 27.8, -2.1],
    [s * 2.1, 26.0, -2.5],
    [s * 2.4, 23.0, -2.7],
    [s * 1.3, 20.8, -2.5],
  ]), k([0.72, 0.8]), k([0.45, 0.55]), crackGlow, { parts: 4 });
});

// ============================= WINGS: LUSH SWEEPING PEACOCK-EYE FEATHER-BRANCHES (wing_l mirrored to wing_r) =============================
m.joint('wing_l', 'body', P(-2.2, 21.6, 2.2));

// Four lush sweeping windswept dark bronze-wood feather-branch plumes curving upward & outward!
m.taper('wing_l_b1', 'wing_l', Q([
  [-2.2, 21.6, 2.2],
  [-4.2, 25.8, 2.9],
  [-6.8, 30.2, 3.7],
  [-7.6, 34.0, 4.3],
]), k([3.0, 1.5]), k([0.28, 0.28]), branchWood, { parts: 5, ref: [0, 0, 1], ease: 1.25 });
m.taper('wing_l_b2', 'wing_l', Q([
  [-2.4, 21.6, 2.2],
  [-6.8, 25.0, 3.1],
  [-11.8, 29.0, 4.3],
  [-14.8, 32.8, 5.4],
]), k([3.2, 1.5]), k([0.28, 0.28]), branchWood, { parts: 5, ref: [0, 0, 1], ease: 1.25 });
m.taper('wing_l_b3', 'wing_l', Q([
  [-2.6, 21.0, 2.2],
  [-7.8, 22.2, 3.4],
  [-13.2, 24.6, 4.8],
  [-17.0, 27.6, 6.0],
]), k([3.0, 1.4]), k([0.28, 0.28]), branchWood, { parts: 5, ref: [0, 0, 1], ease: 1.25 });
m.taper('wing_l_b4', 'wing_l', Q([
  [-2.6, 20.4, 2.3],
  [-7.0, 18.8, 3.4],
  [-11.8, 18.8, 4.6],
  [-15.2, 21.4, 5.6],
]), k([2.6, 1.3]), k([0.26, 0.26]), branchWood, { parts: 4, ref: [0, 0, 1], ease: 1.2 });

// Broad curved dark-bronze organic feather-vane webs cradling the peacock eyes
m.card('wing_l_vane1', 'wing_l', P(-3.6, 23.0, 2.8), P(-9.6, 32.6, 4.2), ri(6.4), branchWood, { face: [0.25, 0, 1], shape: leaf });
m.card('wing_l_vane2', 'wing_l', P(-4.4, 21.6, 3.0), P(-15.2, 30.0, 5.2), ri(7.0), branchWood, { face: [0.3, 0, 1], shape: leaf });
m.card('wing_l_vane3', 'wing_l', P(-4.2, 20.4, 3.0), P(-15.8, 23.0, 5.5), ri(6.6), branchWood, { face: [0.32, 0, 1], shape: leaf });

// FOUR CLEAN OVAL-MASKED PEACOCK-EYE OCELLI per wing (zero rectangular rim artifacts!)
const wingLeftEyes = [
  [-5.8, 28.6, 3.35, 7, 8, -6, 15, 16],
  [-10.4, 27.6, 4.15, 7, 8, -4, 20, 26],
  [-12.2, 23.0, 4.65, 7, 8, 4, 22, 16],
  [-8.6, 19.2, 3.85, 6, 7, 6, 18, 8],
];
wingLeftEyes.forEach(([ex, ey, ez, ew, eh, rx, ry, rz], i) => {
  m.tilt('wing_l_eye' + i, 'wing_l', P(ex, ey, ez), [ew, eh, 1], [rx, ry, rz], eyePlaqueMat, { mask: peacockOvalMask, detail: peacockAllFaces });
});

// Mirror entire peacock-eye feather wing cleanly to right side (wing_l -> wing_r!)
m.mirror(/^wing_l/);

module.exports = { spirit_grafter: m.done({ render: 'translucent' }) };
