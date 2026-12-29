// Wisp (STS2 event NPC) - rebuilt from the STS2 painting (scene/wisp.png), 2026-12-29.
// Floating whirling fire spirit (~23 px tall geometry hovering ~3 px off the ground; sizes.js scales it to 0.8 blocks).
// Strongest identifying features (measured from the painting):
//   * radiant faceted yellow-white starburst heart (#fffee8 -> #ffe47c -> #ff9a42, glowing) with 6 curved golden pinwheel rays bursting from center;
//   * dense swirling corona of curled orange-to-magenta-to-violet flame tongues (#ff9044 -> #e23c92 -> #6a1486) backed by deep royal-violet
//     vortex hollows (#3c0860) for striking fiery contrast from every angle;
//   * circling luminous orange-pink flame wisps and tiny glowing ember shards turning continuously on the `orbit` bone;
//   * three long, silky-smooth undulating flat violet ribbon trails (#e03c94 -> #74188e -> #340858) with feathery magenta flame licks:
//     upper-right ascending whip, wide left-and-down arch, and a bold golden-orange-crested lower-right plume cascading into deep violet.
// Bones (generic animation): body (root), orbit (circling flames & sparks), tent_0 / tent_1 / tent_2 (three drifting violet ribbon trails).
'use strict';
const { model, solid, noise3, smooth, clamp, sub, len } = require('../sculpt');

const C = [0, 14.5, 0];
const hexToRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgbToHex = (r, g, b) => '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
const sampleGrad = (stops, t) => {
  t = clamp(t);
  for (let i = 0; i + 1 < stops.length; i++) {
    if (t <= stops[i + 1][0]) {
      const f = smooth((t - stops[i][0]) / Math.max(1e-6, stops[i + 1][0] - stops[i][0]));
      const a = stops[i][1], b = stops[i + 1][1];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
    }
  }
  return [...stops[stops.length - 1][1]];
};

// Palette sampled from scene/wisp.png
const FIRE_STOPS = [
  [0.00, hexToRgb('#fffeea')],   // pure incandescent yellow-white core
  [0.24, hexToRgb('#ffe682')],   // bright warm gold
  [0.46, hexToRgb('#ff9442')],   // fiery orange tongue
  [0.68, hexToRgb('#e43c92')],   // electric magenta-pink curl
  [0.86, hexToRgb('#841a96')],   // vivid orchid-violet edge
  [1.00, hexToRgb('#440a6a')],   // deep royal purple
];
const RIBBON_STOPS = [
  [0.00, hexToRgb('#ff9e48')],   // fiery orange root
  [0.14, hexToRgb('#e63e94')],   // electric magenta-pink
  [0.36, hexToRgb('#941e9e')],   // luminous violet
  [0.64, hexToRgb('#5c1282')],   // rich deep royal violet
  [1.00, hexToRgb('#300650')],   // dark midnight purple tip
];

// ---------------------------------------------------------------- materials
// Radiant incandescent core: pure yellow-white face centers blazing cleanly into warm gold along edges!
const heartMat = solid(['#fffeea', '#fff2a6', '#ffd868'], {
  y: [11, 18], grad: 0.15, start: 0.05, glow: true,
  paint: [
    p => {
      const d = len(sub(p, C));
      const t = clamp((d - 2.05) / 1.6, 0, 0.26);
      return { color: rgbToHex(...sampleGrad(FIRE_STOPS, t)), t: 1 };
    },
  ],
});

// Blazing yellow-white-to-gold-to-orange starburst rays radiating directly from the incandescent heart
const rayMat = solid(['#fffeea', '#ffe47c', '#ff9644', '#e43e92'], {
  y: [9, 20], grad: 0.15, start: 0.08, glow: true,
  paint: [
    p => {
      const d = len(sub(p, C));
      const t = clamp((d - 1.9) / 3.2, 0, 0.68);
      return { color: rgbToHex(...sampleGrad(FIRE_STOPS, t)), t: 1 };
    },
  ],
});

// Glowing curled inner flame tongues: gold root -> fiery orange -> electric magenta -> vivid orchid-violet tips
const flameGlowMat = solid(['#fffce0', '#ffd668', '#ff8244', '#df3890', '#7c1892'], {
  y: [6, 22], grad: 0.2, start: 0.15, glow: true,
  paint: [
    p => {
      const d = len(sub(p, C));
      const w = (noise3(p, 4.0, 7) - 0.5) * 0.10;
      const t = clamp((d - 2.4) / 4.8 + w, 0, 0.88);
      return { color: rgbToHex(...sampleGrad(FIRE_STOPS, t)), t: 1 };
    },
  ],
});

// Orbiting fiery orange-to-magenta flame wisps (stay bright luminous coral/magenta, never cutting a dark line across the heart!)
const orbitFireMat = solid(['#ffdc74', '#ff8e44', '#e63e94', '#a4229e'], {
  y: [6, 22], grad: 0.2, start: 0.15, glow: true,
  paint: [
    p => {
      const d = len(sub(p, C));
      const t = clamp((d - 3.6) / 3.8, 0.25, 0.82);
      return { color: rgbToHex(...sampleGrad(FIRE_STOPS, t)), t: 1 };
    },
  ],
});

// Deep luminous violet-magenta outer vortex cups (non-emissive -> bold dark purple contrast framing the blazing core!)
const swirlVioletMat = solid(['#df4094', '#9e2098', '#6a1486', '#420a64', '#280646'], {
  y: [4, 24], grad: 1.1, start: 0.25,
  paint: [
    p => {
      const d = len(sub(p, C));
      const t = clamp((d - 2.5) / 5.6, 0.16, 1);
      return { color: rgbToHex(...sampleGrad(RIBBON_STOPS, t)), t: 0.88 };
    },
  ],
});

// Long undulating silk-like violet ribbons
const ribbonMat = solid(['#e03e94', '#941c9c', '#621284', '#400a64', '#260644'], {
  y: [3, 26], grad: 0.8, start: 0.3,
  paint: [
    (p, n) => {
      const d = len(sub(p, C));
      const edgeLit = n[1] > 0.35 ? -0.10 : 0.05;
      const m = (noise3(p, 5.0, 13) - 0.5) * 0.08;
      const t = clamp((d - 4.0) / 11.4 + edgeLit + m, 0.12, 1);
      return { color: rgbToHex(...sampleGrad(RIBBON_STOPS, t)), t: 0.94 };
    },
  ],
});

// Bold blazing golden-orange flame cascade riding seamlessly along the outer curve of the lower-right plume!
const cascadeFireMat = solid(['#fffee4', '#ffe074', '#ff9042', '#e43e90'], {
  y: [6, 16], grad: 0.2, start: 0.1, glow: true,
  paint: [
    p => {
      const d = len(sub(p, [5.6, 11.4, -2.5]));
      const t = clamp(d / 6.0, 0.04, 0.62);
      return { color: rgbToHex(...sampleGrad(FIRE_STOPS, t)), t: 1 };
    },
  ],
});

const sparkGoldMat = solid(['#fffee6', '#ffe074', '#ff9444'], { y: [6, 22], grad: 0.4, start: 0.2, glow: true });
const sparkPinkMat = solid(['#ff74ba', '#de3692', '#921c96'], { y: [6, 22], grad: 0.4, start: 0.2, glow: true });

const m = model();
m.joint('body', null, C);

// ---------------------------------------------------------------- 1. Organic tilted faceted starburst heart (NO flat white square!)
// Two crossing rotated glowing diamonds form an organic multi-faceted blazing star core from every angle!
m.tilt('heart_a', 'body', C, [4, 4, 4], [24, 34, 42], heartMat);
m.tilt('heart_b', 'body', C, [4, 4, 4], [-30, -22, 18], heartMat);

// 6 razor-sharp curved golden-white starburst flame spikes bursting right out of the heart center in a swirling pinwheel!
for (let i = 0; i < 6; i++) {
  const a = (i * Math.PI) / 3 + 0.28;
  const da = 0.42;                                                               // dynamic pinwheel curve!
  const zFront = (i % 2 === 0 ? -1.8 : 1.4);
  const p0 = [C[0] + Math.cos(a) * 0.5, C[1] + Math.sin(a) * 0.5, C[2] + zFront * 0.45];
  const p1 = [C[0] + Math.cos(a + da * 0.48) * 2.6, C[1] + Math.sin(a + da * 0.48) * 2.6, C[2] + zFront];
  const p2 = [C[0] + Math.cos(a + da) * 4.7, C[1] + Math.sin(a + da) * 4.7, C[2] + zFront * 0.65];
  m.taper('ray_' + i, 'body', [p0, p1, p2], [1.65, 0.85], [0.16, 0.16], rayMat, { parts: 3, ease: 0.82 });
}

// 6 curled orange-pink-violet flame tongues spinning cleanly AROUND the starburst perimeter
const INNER_SWIRLS = [
  [[[ 1.6, 16.4, -1.0], [ 3.7, 18.2, -0.5], [ 5.0, 16.8,  1.0], [ 3.8, 14.6,  2.4]], [1.9, 0.72], [0.18, 0.18], flameGlowMat],
  [[[-1.5, 16.6, -1.0], [-3.7, 18.0, -0.4], [-5.0, 15.8,  1.0], [-3.8, 13.2,  2.2]], [1.9, 0.72], [0.18, 0.18], flameGlowMat],
  [[[-2.2, 13.2, -1.2], [-4.5, 11.4, -0.4], [-2.6,  9.6,  1.0], [ 0.4, 10.0,  2.2]], [1.85, 0.72], [0.18, 0.18], flameGlowMat],
  [[[ 2.0, 12.4, -1.2], [ 3.9, 10.6, -0.4], [ 5.0, 12.4,  1.0], [ 3.6, 14.6,  2.2]], [1.85, 0.72], [0.18, 0.18], flameGlowMat],
  [[[-0.6, 16.6,  2.0], [-3.4, 17.8,  2.8], [-4.8, 15.0,  1.6], [-3.0, 12.0,  0.2]], [1.9, 0.82], [0.18, 0.18], flameGlowMat],
  [[[ 1.2, 12.6,  2.2], [ 3.8, 11.6,  2.8], [ 4.8, 14.4,  1.6], [ 2.6, 17.0,  0.2]], [1.9, 0.82], [0.18, 0.18], flameGlowMat],
];
INNER_SWIRLS.forEach(([pts, w0, w1, mat], i) => {
  m.taper('core_curl_' + i, 'body', pts, w0, w1, mat, { parts: 5, ease: 0.85 });
});

// Deep royal-violet vortex shadow crescents cupping the outer perimeter (framing the glowing starburst without blocking it!)
m.taper('shell_bl', 'body', [[-1.8, 10.6, -0.5], [-4.6, 10.8, 0.2], [-6.0, 13.4, 0.8], [-4.8, 16.8, 1.4]], [2.1, 0.95], [0.22, 0.22], swirlVioletMat, { parts: 4 });
m.taper('shell_top', 'body', [[-3.6, 17.0, 0.8], [-0.8, 19.0, 1.4], [2.4, 18.6, 1.0], [4.6, 16.2, 0.2]], [2.0, 0.95], [0.22, 0.22], swirlVioletMat, { parts: 4 });
m.taper('shell_back', 'body', [[-3.2, 11.8, 2.8], [0.0, 10.6, 3.6], [3.4, 12.0, 2.8], [4.4, 15.6, 2.0]], [2.0, 0.90], [0.22, 0.22], swirlVioletMat, { parts: 4 });

// ---------------------------------------------------------------- 2. Wide-orbiting luminous flame wisps & ember shards (`orbit` bone spins forever!)
m.joint('orbit', 'body', C);

// 4 glowing orange-pink flame wisps arcing high & low around the perimeter (clear of the central starburst!)
for (let i = 0; i < 4; i++) {
  const a0 = (i * Math.PI) / 2 + 0.35;
  const tiltY = i % 2 === 0 ? 1 : -1;
  const pt = (r, da, dy) => [C[0] + Math.cos(a0 + da) * r, C[1] + dy, C[2] + Math.sin(a0 + da) * r];
  const pts = [
    pt(4.6, 0.00,  2.0 * tiltY),
    pt(5.8, 0.42,  2.9 * tiltY),
    pt(6.6, 0.92,  2.8 * tiltY),
    pt(5.9, 1.40,  1.6 * tiltY),
  ];
  m.taper('orb_flame_' + i, 'orbit', pts, [1.35, 0.48], [0.16, 0.16], orbitFireMat, { parts: 5, ease: 0.82 });
}

// 6 delicate tiny ember flecks orbiting around the fiery corona
const SPARK_SLIVERS = [
  [[ 5.0, 17.8, -2.4], [ 5.5, 18.3, -1.9], sparkGoldMat],
  [[-5.0, 11.8, -2.4], [-5.5, 11.4, -1.8], sparkGoldMat],
  [[ 3.0, 10.2, -3.2], [ 3.6,  9.9, -2.7], sparkPinkMat],
  [[-4.0, 18.2,  2.8], [-4.5, 18.6,  2.2], sparkPinkMat],
  [[ 5.4, 13.8,  3.0], [ 5.8, 14.3,  2.4], sparkGoldMat],
  [[-2.2, 19.0, -2.2], [-1.6, 19.4, -2.4], sparkGoldMat],
];
SPARK_SLIVERS.forEach(([a, b, mat], i) => {
  m.taper('mote_' + i, 'orbit', [a, b], [0.54, 0.44], [0.15, 0.15], mat, { parts: 1 });
});

// ---------------------------------------------------------------- 3. Three silky-smooth undulating 3D violet ribbons (`tent_0`, `tent_1`, `tent_2`)
// Ribbon 0 (`tent_0`): UPPER-RIGHT ascending twisting violet whip with feathery magenta flame wisps
m.joint('tent_0', 'body', [1.8, 16.5, 0.2]);
const RIB0 = [
  [ 1.5, 16.2,  0.0],
  [ 3.1, 18.8, -0.4],
  [ 4.7, 21.4,  0.9],
  [ 6.8, 22.8,  2.6],
  [ 8.8, 22.6,  4.2],
  [10.6, 24.4,  5.4],
  [12.0, 26.4,  6.2],
];
m.taper('rib_up', 'tent_0', RIB0, [2.0, 0.48], [0.20, 0.16], ribbonMat, { parts: 12, ref: [0, 0, 1], ease: 0.76 });
m.taper('rib_up_fire', 'tent_0', [[1.7, 16.4, -0.4], [3.2, 19.0, -0.8], [4.4, 21.0, 0.2]], [1.45, 0.48], [0.18, 0.18], flameGlowMat, { parts: 4, ref: [0, 0, 1] });
m.taper('rib_up_lick', 'tent_0', [[3.6, 19.6, 0.0], [5.4, 20.6, -0.6], [6.2, 22.0, -0.2]], [1.1, 0.40], [0.16, 0.16], swirlVioletMat, { parts: 3, ref: [0, 0, 1] });

// Ribbon 1 (`tent_1`): LEFT-AND-DOWN sweeping violet silk arch with hot magenta upper-crest lick
m.joint('tent_1', 'body', [-2.6, 15.2, -0.2]);
const RIB1 = [
  [ -2.2, 15.2, -0.2],
  [ -5.8, 16.2, -2.0],
  [ -9.0, 14.2, -3.0],
  [-10.4, 10.8, -1.2],
  [ -9.8,  7.2,  1.0],
  [-11.0,  4.8,  2.8],
  [-12.8,  3.6,  4.0],
];
m.taper('rib_left', 'tent_1', RIB1, [2.2, 0.50], [0.22, 0.18], ribbonMat, { parts: 12, ref: [0, 0, 1], ease: 0.78 });
m.taper('rib_left_crest', 'tent_1', [[-2.8, 15.5, -0.5], [-6.0, 16.5, -2.2], [-8.4, 15.1, -3.0]], [1.3, 0.42], [0.18, 0.18], flameGlowMat, { parts: 4, ref: [0, 0, 1] });
m.taper('rib_left_flick', 'tent_1', [[-8.6, 14.4, -2.8], [-10.4, 12.6, -3.5], [-10.6, 10.4, -3.0]], [1.1, 0.40], [0.16, 0.16], swirlVioletMat, { parts: 3, ref: [0, 0, 1] });

// Ribbon 2 (`tent_2`): LOWER-RIGHT bold fiery golden-orange-crested plume sweeping smoothly into an undulating deep violet tail!
m.joint('tent_2', 'body', [2.2, 13.6, -0.8]);
const RIB2 = [
  [ 2.0, 13.8, -0.8],
  [ 5.2, 14.2, -2.2],
  [ 6.2, 11.4, -2.6],
  [ 5.6,  8.0, -2.0],
  [ 8.2,  6.8, -0.6],
  [10.8,  6.0,  1.6],
  [11.6,  4.6,  3.4],
  [12.4,  3.6,  4.8],
];
m.taper('rib_right', 'tent_2', RIB2, [2.4, 0.62], [0.24, 0.18], ribbonMat, { parts: 12, ref: [0, 0, 1], ease: 0.78 });
m.taper('rib_right_fire', 'tent_2', [
  [2.5, 14.1, -1.3],
  [5.7, 14.3, -2.7],
  [6.8, 11.4, -3.0],
  [6.2,  8.1, -2.4],
  [8.4,  7.0, -1.0],
  [9.8,  7.6, -0.2],
], [2.1, 0.68], [0.18, 0.16], cascadeFireMat, { parts: 9, ref: [0, 0, 1], ease: 0.8 });

module.exports = { wisp: m.done() };
