// The Forgotten (STS2 event NPC) - rebuilt from the STS2 painting (scene/forgotten.png), 2026-12-29.
// Built at ~40 px tall (floating ~1.5 px above ground, flames tapering off below; sizes.js scales it to 2.2 blocks).
// Strongest identifying features (measured from the painting + brief):
//   * ancient weathered purple-grey gravestone (#746684 -> #352a46) worn solid like a breastplate across the warrior's chest,
//     tapered toward a pointed arch apex, split by ONE clean unbroken glowing cyan-white lightning crack (#e0ffff -> #18f6ff);
//   * ornate antique-gold outline frame (#fae07a -> #b8842a -> #5e3c10) running up both slanted sides to a pointed chevron peak,
//     resting on a wide stepped golden waist ledge with a small central gold arch emblem and cracked dark-stone plinth blocks beneath;
//   * heroic spectral warrior sculpted from layered translucent glowing cyan-blue soul fire (render: 'translucent'):
//     blinding cyan-white aura (#deffff -> #1cf6ff) flaring out behind the gravestone & waist ledge, vivid azure mid-flames (#08a8ff),
//     deep cobalt outer tongues (#0866f2 -> #1236b4), broad armored fiery pauldrons and sculpted spectral warrior arms bearing the stone;
//   * noble gothic spectral knight helm above the golden peak with V-brow, dark cobalt nasal bar dividing two blazing ice-white warrior
//     eye slits, crowned by tall cobalt-blue flames ending in ONE long sinuous tip;
//   * no legs: beneath the cracked stone waist blocks the blue fire tapers smoothly down into curling flame wisps hovering above the ground,
//     backed by a broad overlapping 3-strip translucent flame cloak and rising cobalt ember flecks.
// Bones (generic animation): body (root), head (pivot at neck), arm_l, arm_r, tail, tail_1, cape, orbit.
'use strict';
const { model, solid, mottle3, noise3, smooth, clamp } = require('../sculpt');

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

// Soul-fire palette sampled directly from scene/forgotten.png: white-cyan inner glow -> blazing cyan -> electric azure -> deep cobalt tip
const SOUL_STOPS = [
  [0.00, hexToRgb('#deffff')],   // blazing pale white-cyan inner aura
  [0.22, hexToRgb('#1ef6ff')],   // electric cyan hugging gravestone
  [0.48, hexToRgb('#08b2ff')],   // vivid turquoise-sky soul fire
  [0.74, hexToRgb('#0870f4')],   // electric cobalt blue
  [1.00, hexToRgb('#1236b4')],   // deep royal sapphire outer tips
];

// ---------------------------------------------------------------- materials
// 1. Opaque ancient weathered purple-grey gravestone stone
const stoneMat = solid(['#746684', '#5d506e', '#483c5a', '#352a46', '#241c34'], {
  y: [11, 29], grad: 1.8, start: 0.25,
  paint: [
    mottle3(0.45, 3.4, 6),
    (p, n) => (Math.abs(p[0]) > 3.6 && p[1] < 16 && Math.abs(n[0]) > 0.5) ? { color: '#24e8ff', t: 0.30 } : 0,
  ],
});

// 2. Opaque antique hammered gold gravestone border, pointed arch & wide waist ledge
const goldMat = solid(['#fae07a', '#dfb448', '#b8842a', '#8c5e1a', '#5e3c10'], {
  y: [14, 30], grad: 1.7, start: 0.2,
  paint: [
    mottle3(0.32, 3.0, 11),
    (p, n) => (Math.abs(n[0]) > 0.65 && Math.abs(p[0]) > 3.2) ? { color: '#9cf8ff', t: 0.26 } : 0,
  ],
});

// 3. Layered translucent glowing cyan-blue soul fire materials
const soulCoreMat = solid(['#deffff', '#24f6ff', '#08b4ff', '#0872f4'], {
  y: [2, 38], grad: 0.5, start: 0.2, glow: true, alpha: 232,
  paint: [
    p => {
      const d = Math.hypot(p[0] * 0.85, (p[1] - 21.5) * 0.52, (p[2] - 0.5) * 0.75);
      const w = (noise3(p, 4.2, 3) - 0.5) * 0.14;
      const t = clamp((d - 2.2) / 7.8 + w, 0, 0.88);
      return { color: rgbToHex(...sampleGrad(SOUL_STOPS, t)), t: 1 };
    },
  ],
});

const soulCyanAuraMat = solid(['#e6ffff', '#28faff', '#08c8ff'], {
  y: [10, 28], grad: 0.4, start: 0.15, glow: true, alpha: 224,
  paint: [
    p => {
      const r = clamp((Math.hypot(p[0], p[1] - 18) - 4.0) / 6.0, 0, 0.55);
      return { color: rgbToHex(...sampleGrad(SOUL_STOPS, r)), t: 1 };
    },
  ],
});

const soulArmMat = solid(['#9efeff', '#12dcff', '#0896ff', '#0a60ee', '#1238b8'], {
  y: [12, 31], grad: 0.6, start: 0.2, glow: true, alpha: 214,
  paint: [
    (p, n) => {
      const out = clamp((Math.abs(p[0]) - 5.5) / 5.2, 0, 1);
      const down = clamp((26 - p[1]) / 12, 0, 1);
      const shade = n[1] < -0.2 ? 0.18 : (n[1] > 0.35 ? -0.14 : 0);
      const t = clamp(0.18 + out * 0.45 + down * 0.35 + shade, 0.08, 0.96);
      return { color: rgbToHex(...sampleGrad(SOUL_STOPS, t)), t: 1 };
    },
  ],
});

const soulMidMat = solid(['#72fbff', '#10dcff', '#0894ff', '#0a5ce8', '#1236b4'], {
  y: [1, 42], grad: 0.8, start: 0.25, glow: true, alpha: 194,
  paint: [
    p => {
      const h = clamp((p[1] - 20) / 21, 0, 1);
      const r = clamp((Math.hypot(p[0], p[2]) - 4.2) / 7.2, 0, 1);
      const low = clamp((13 - p[1]) / 11, 0, 1);
      const w = (noise3(p, 4.2, 9) - 0.5) * 0.12;
      const t = clamp(0.16 + h * 0.68 + r * 0.32 + low * 0.52 + w, 0.08, 1);
      return { color: rgbToHex(...sampleGrad(SOUL_STOPS, t)), t: 1 };
    },
  ],
});

const soulOuterMat = solid(['#1ae4ff', '#0898ff', '#0864f0', '#1236b8'], {
  y: [1, 42], grad: 0.9, start: 0.3, glow: true, alpha: 158,
  paint: [
    p => {
      const h = clamp((p[1] - 18) / 23, 0, 1);
      const low = clamp((12 - p[1]) / 10, 0, 1);
      const back = clamp((p[2] - 2.5) / 5.5, 0, 1);
      const t = clamp(0.30 + h * 0.58 + low * 0.42 + back * 0.22, 0.24, 1);
      return { color: rgbToHex(...sampleGrad(SOUL_STOPS, t)), t: 1 };
    },
  ],
});

const helmMat = solid(['#b8ffff', '#1eeeff', '#08a4ff', '#0a64ee'], {
  y: [28, 36], grad: 0.7, start: 0.2, glow: true, alpha: 228,
  paint: [
    (p, n) => {
      const top = clamp((p[1] - 29.2) / 6.2, 0, 1);
      const side = clamp(Math.abs(p[0]) / 3.5, 0, 1);
      const shade = n[1] < -0.25 ? 0.22 : (n[2] < -0.4 ? -0.10 : 0.08);
      const t = clamp(0.18 + top * 0.48 + side * 0.25 + shade, 0.08, 0.90);
      return { color: rgbToHex(...sampleGrad(SOUL_STOPS, t)), t: 1 };
    },
  ],
});
const nasalMat = solid(['#0e68e8', '#0a48ba', '#08328c'], { y: [29, 34], grad: 0.8, start: 0.3, glow: true, alpha: 238 });
const visorMat = solid(['#07143e', '#050e2c', '#03081c'], { y: [29, 34], grad: 1.0, start: 0.4, alpha: 252 });
const sparkBlueMat = solid(['#68f8ff', '#08a4ff', '#0a5ef0'], { y: [10, 42], grad: 0.8, start: 0.2, glow: true, alpha: 208 });

const m = model();
m.joint('body', null, [0, 20, 0]);

// ---------------------------------------------------------------- 1. SOLID WEATHERED GRAVESTONE BREASTPLATE (clean single glowing fissure!)
// Clean weathered purple-grey stone face with ONE unbroken luminous cyan-white diagonal crack + short right fork (ZERO noisy checkers!)
const graveStoneFace = (x, y, w, h) => {
  // x = 0..6, y = 0..7 (y=0 top, y=7 bottom) - seamless continuous purple-grey weathered stone into the upper arch!
  if ((x === 0 && y < 2) || (x === 6 && y < 2)) return '#322844';
  // ONE clean unbroken glowing diagonal crack from upper-right (5,1) -> (4,2) -> (4,3) -> (3,4) -> (2,5) -> (1,6)
  // plus short fork down-right (4,5) -> (5,6) matching ref_forgotten_crop.png!
  const onMain = (x === 5 && y === 1) || (x === 4 && y === 2) || (x === 4 && y === 3)
              || (x === 3 && y === 4) || (x === 2 && y === 5) || (x === 1 && y === 6);
  const onFork = (x === 4 && y === 5) || (x === 5 && y === 6);
  if (onMain) return (y === 3 || y === 4) ? '#dcffff' : '#24f4ff';
  if (onFork) return '#1ae6ff';
  // Subtle single weathered slate shadow below the main crack
  if ((x === 3 && y === 5) || (x === 2 && y === 6)) return '#392e4c';
  if (x === 2 && y === 2) return '#413556';
  return null;
};

m.box('body', [-3.5, 17.6, -3.4], [7, 8, 3], stoneMat, { detail: { north: graveStoneFace } });
m.box('body', [-2.5, 25.2, -3.3], [5, 3, 3], stoneMat);
m.bar('stone_sl', 'body', [-4.3, 17.6, -2.0], [-2.9, 26.2, -2.0], [2, 3], stoneMat, { ref: [0, 0, 1], over: 0.3 });
m.bar('stone_sr', 'body', [ 4.3, 17.6, -2.0], [ 2.9, 26.2, -2.0], [2, 3], stoneMat, { ref: [0, 0, 1], over: 0.3 });

// Ornate antique-gold pointed-arch outline frame
m.bar('gold_fl', 'body', [-4.9, 17.4, -2.9], [-3.5, 26.4, -2.9], [1, 2], goldMat, { ref: [0, 0, 1], over: 0.4 });
m.bar('gold_fr', 'body', [ 4.9, 17.4, -2.9], [ 3.5, 26.4, -2.9], [1, 2], goldMat, { ref: [0, 0, 1], over: 0.4 });
m.bar('gold_top_l', 'body', [-3.7, 26.2, -2.9], [0.0, 29.2, -2.9], [1, 2], goldMat, { ref: [0, 0, 1], over: 0.5 });
m.bar('gold_top_r', 'body', [ 3.7, 26.2, -2.9], [0.0, 29.2, -2.9], [1, 2], goldMat, { ref: [0, 0, 1], over: 0.5 });
// Carved golden apex gable keystone tucked neatly inside the peak
m.box('body', [-1.5, 26.4, -3.5], [3, 2, 1], goldMat, { detail: { north: (x, y) => (x === 1 && y === 1 ? '#6e4c18' : null) } });

// Wide stepped golden waist ledge / plinth + small central golden arch ornament
m.box('body', [-6.0, 15.8, -4.2], [12, 2, 5], goldMat);
m.box('body', [-5.0, 15.0, -3.8], [10, 1, 4], goldMat);
m.bar('gold_key_l', 'body', [-1.4, 17.4, -3.9], [-0.5, 19.6, -3.7], [1, 1], goldMat, { ref: [0, 0, 1], over: 0.3 });
m.bar('gold_key_r', 'body', [ 1.4, 17.4, -3.9], [ 0.5, 19.6, -3.7], [1, 1], goldMat, { ref: [0, 0, 1], over: 0.3 });
m.box('body', [-1.0, 19.0, -4.2], [2, 1, 1], goldMat);

// Stacked cracked dark purple-grey stone blocks beneath the golden ledge with subtle thin cyan fissure gleam
const plinthDetail = (x, y, w, h) => {
  if (y === 0 && (x === 3 || x === 4)) return '#251d36';                         // dark stone block notch
  if (y === 1 && (x === 4 || x === 5)) return '#1ef4ff';                         // clean thin cyan crack gleaming between blocks
  return null;
};
m.box('body', [-4.5, 13.4, -3.4], [9, 2, 4], stoneMat, { detail: { north: plinthDetail } });
m.box('body', [-3.5, 11.7, -2.9], [7, 2, 3], stoneMat);

// Back stone dorsal brace tucked cleanly inside the fiery back torso (no bright bar poking through cape!)
m.box('body', [-3.0, 17.0, 1.5], [6, 6, 2], stoneMat);

// ---------------------------------------------------------------- 2. TRANSLUCENT BLAZING CYAN-BLUE SOUL TORSO & WRAPPING FLAMES
m.ball('soul_chest', 'body', [0, 22.0, 0.8], [10, 11, 6], soulCoreMat, { cut: 2 });
m.ball('soul_waist', 'body', [0, 15.6, 0.8], [9, 6, 5], soulCoreMat, { cut: 1 });

// Bright blinding cyan-white lower-flank flares bursting out from behind the golden waist plinth (iconic glow in ref_forgotten_crop.png!)
m.taper('aura_l', 'body', [[-5.6, 13.8, -2.2], [-7.8, 15.8, -1.6], [-7.1, 19.6, -1.2]], [2.4, 1.4], [0.25, 0.25], soulCyanAuraMat, { parts: 3 });
m.taper('aura_r', 'body', [[ 5.6, 13.8, -2.2], [ 8.0, 15.8, -1.6], [ 7.1, 19.8, -1.2]], [2.4, 1.4], [0.25, 0.25], soulCyanAuraMat, { parts: 3 });

// Jagged cyan-to-cobalt soul flames licking tightly UP around BOTH sides of the gravestone breastplate
const SIDE_FLAMES = [
  [[-5.2, 15.6, -1.5], [-7.0, 19.6, -1.3], [-6.2, 24.2, -0.9], [-4.8, 28.0, -0.5], [-3.4, 31.2, -0.1]],
  [[-4.2, 26.0, -1.1], [-5.2, 29.8, -0.7], [-3.8, 33.6, -0.1]],
  [[-5.8, 17.6,  1.6], [-7.6, 22.0,  2.4], [-6.2, 27.2,  2.2], [-4.2, 31.2,  1.4]],
];
SIDE_FLAMES.forEach((pts, i) => {
  const mat = i === 0 ? soulMidMat : soulOuterMat;
  m.taper('fl_l' + i, 'body', pts, [2.3 - i * 0.2, 1.4], [0.22, 0.22], mat, { parts: pts.length - 1, ease: 0.8 });
  const ptsR = pts.map(([x, y, z], k) => [-x + (k % 2 ? 0.25 : -0.2), y + (k === pts.length - 1 ? (i % 2 ? 0.8 : -0.5) : 0), z]);
  m.taper('fl_r' + i, 'body', ptsR, [2.3 - i * 0.2, 1.4], [0.22, 0.22], mat, { parts: ptsR.length - 1, ease: 0.8 });
});

// ---------------------------------------------------------------- 3. NO LEGS: TAPERING 3D SPECTRAL FLAME LOWER BODY (`tail`, `tail_1`)
m.joint('tail', 'body', [0, 12.6, 0.6]);
m.taper('flame_lower', 'tail', [
  [ 0.0, 13.0,  0.5],
  [ 0.2,  9.6,  0.8],
  [-0.3,  6.4,  1.2],
  [ 0.3,  3.6,  1.7],
], [7.6, 5.8], [1.8, 1.6], soulCoreMat, { parts: 5, ease: 0.88 });

m.joint('tail_1', 'tail', [0.2, 6.4, 1.2]);
m.taper('flame_tip_c', 'tail_1', [
  [-0.2,  6.6,  1.2],
  [ 0.4,  4.2,  1.7],
  [-0.3,  2.3,  2.3],
  [ 0.2,  1.4,  2.8],
], [2.5, 2.2], [0.22, 0.22], soulMidMat, { parts: 4, ease: 0.85 });

m.taper('flame_wisp_l', 'tail', [[-3.6, 12.2, 0.0], [-5.4, 9.0, 0.6], [-4.4, 5.6, 1.4], [-2.6, 3.0, 2.0]], [2.2, 1.2], [0.2, 0.2], soulOuterMat, { parts: 4, ease: 0.82 });
m.taper('flame_wisp_r', 'tail', [[ 3.6, 12.2, 0.0], [ 5.4, 8.8, 0.8], [ 4.4, 5.4, 1.6], [ 2.8, 2.8, 2.2]], [2.2, 1.2], [0.2, 0.2], soulOuterMat, { parts: 4, ease: 0.82 });
m.taper('flame_wisp_f', 'tail', [[ 0.0, 11.8, -1.6], [-1.2, 8.6, -1.2], [-0.4, 5.4, -0.2], [0.4, 3.2, 0.8]], [2.0, 1.1], [0.2, 0.2], soulMidMat, { parts: 4, ease: 0.82 });

// ---------------------------------------------------------------- 4. NOBLE GOTHIC SPECTRAL KNIGHT HELM & ONE TALL SINUOUS FLAME TIP (`head`)
m.joint('head', 'body', [0, 28.8, 0.6]);

m.ball('helm_skull', 'head', [0, 32.1, 0.6], [6, 7, 6], helmMat, { cut: 2 });
// Raised fierce V-shaped gothic brow ridge framing the dark visor WITHOUT hiding the blazing warrior eyes!
m.taper('helm_brow_l', 'head', [[-3.0, 34.0, -1.5], [-1.5, 33.4, -2.5], [0.0, 32.9, -2.8]], [1.4, 1.5], [1.2, 1.3], helmMat, { parts: 2 });
m.taper('helm_brow_r', 'head', [[ 3.0, 34.0, -1.5], [ 1.5, 33.4, -2.5], [0.0, 32.9, -2.8]], [1.4, 1.5], [1.2, 1.3], helmMat, { parts: 2 });
// Sleek sculpted knight cheek-guards & tapered chin bevor
m.tilt('helm_cheek_l', 'head', [-2.25, 30.8, -1.7], [2, 3, 3], [4, 22, -14], helmMat);
m.tilt('helm_cheek_r', 'head', [ 2.25, 30.8, -1.7], [2, 3, 3], [4, -22, 14], helmMat);
m.tilt('helm_chin', 'head', [0, 29.4, -1.9], [3, 2, 2], [-18, 0, 0], soulMidMat);
// Deep cobalt-blue vertical nasal guard splitting the dark visor cleanly into TWO blazing ice-white warrior eye slits!
m.bar('helm_nasal', 'head', [0, 32.8, -2.75], [0, 29.8, -2.45], [1, 1], nasalMat, { ref: [0, 0, 1], over: 0.15 });

// Crisp deep-indigo visor recess with TWO unmistakable blazing white-cyan warrior eyes!
const knightVisorPx = (x, y, w, h) => {
  // x = 0..5: eyes cleanly at x=1 and x=4 (with faint cyan glow at x=0 and x=5), deep dark visor separating them around nasal bar x=2..3!
  if (y === 1 && (x === 1 || x === 4)) return '#f4ffff';                         // blazing pure white-cyan eye core!
  if (y === 1 && (x === 0 || x === 5)) return '#44f6ff';                         // fiery outer eye trail
  return null;
};
m.box('head', [-3.0, 30.2, -2.45], [6, 3, 1], visorMat, { detail: { north: knightVisorPx } });

// THE ONE LONG TALL ICONIC BLUE FLAME TIP soaring straight up in a sleek sinuous curve above the helm!
m.taper('crown_spire', 'head', [
  [ 0.0, 34.4,  0.6],
  [-0.5, 36.6,  0.7],
  [ 0.5, 38.8,  0.9],
  [-0.2, 40.8,  1.1],
  [ 0.3, 42.8,  1.2],
], [3.8, 3.4], [0.16, 0.16], soulMidMat, { parts: 7, ease: 0.76 });
m.taper('crown_lick_l', 'head', [[-1.8, 33.8, 0.6], [-2.9, 36.2, 1.0], [-2.0, 38.4, 1.4]], [1.8, 1.3], [0.18, 0.18], soulOuterMat, { parts: 3 });
m.taper('crown_lick_r', 'head', [[ 1.8, 33.8, 0.6], [ 3.0, 36.0, 0.8], [ 2.2, 38.0, 1.2]], [1.8, 1.3], [0.18, 0.18], soulOuterMat, { parts: 3 });

// ---------------------------------------------------------------- 5. DISTINCT SCULPTED SPECTRAL WARRIOR ARMS & PAULDRONS (`arm_l`, `arm_r`)
for (const s of [-1, 1]) {
  const tag = s < 0 ? 'l' : 'r';
  const name = 'arm_' + tag;
  m.joint(name, 'body', [s * 6.8, 25.4, 0.6]);
  // Layered curved knight shoulder pauldron
  m.tilt('pauldron_top_' + tag, name, [s * 7.6, 26.8, 0.5], [4, 3, 6], [0, 0, s * -28], soulArmMat);
  m.tilt('pauldron_low_' + tag, name, [s * 8.6, 24.8, 0.5], [3, 3, 5], [0, 0, s * -16], soulArmMat);
  m.taper('pauldron_fl_' + tag, name, [[s * 8.0, 27.2, 0.5], [s * 10.0, 29.4, 0.9], [s * 9.4, 32.0, 1.4]], [2.0, 1.2], [0.18, 0.18], soulMidMat, { parts: 3 });
  // Sculpted muscular spectral warrior arm posed slightly wider & nobly forward, cradling the gravestone edges!
  m.taper('arm_up_' + tag, name, [
    [s * 8.0, 25.0,  0.6],
    [s * 9.2, 21.4,  1.4],
  ], [3.0, 3.0], [2.4, 2.4], soulArmMat, { parts: 3 });
  m.taper('arm_low_' + tag, name, [
    [s * 9.2, 21.4,  1.4],
    [s * 8.8, 18.2, -0.8],
    [s * 7.8, 16.4, -3.2],
  ], [2.5, 2.5], [1.7, 1.6], soulArmMat, { parts: 4 });
  // Tapered spectral gauntlet fingers poised boldly forward on either side of the golden waist ledge
  m.taper('hand_a_' + tag, name, [[s * 7.8, 16.4, -3.2], [s * 6.8, 15.0, -4.6]], [1.1, 0.85], [0.18, 0.18], soulCoreMat, { parts: 2 });
  m.taper('hand_b_' + tag, name, [[s * 8.2, 16.2, -3.0], [s * 8.5, 14.5, -4.2]], [1.0, 0.80], [0.18, 0.18], soulMidMat, { parts: 2 });
  m.taper('elbow_fl_' + tag, name, [[s * 9.2, 21.4, 1.6], [s * 11.0, 23.2, 2.8], [s * 10.4, 25.8, 3.4]], [1.7, 0.9], [0.18, 0.18], soulOuterMat, { parts: 3 });
}

// ---------------------------------------------------------------- 6. BROAD OVERLAPPING CURVED 3-STRIP FLAME CLOAK (`cape` bone)
m.joint('cape', 'body', [0, 27.6, 3.2]);
m.taper('cape_c', 'cape', [
  [0, 27.6, 3.2],
  [0, 21.8, 4.8],
  [0, 15.2, 5.8],
  [0,  9.2, 6.4],
  [0,  4.8, 7.2],
], [6.8, 1.1], [1.4, 0.35], soulOuterMat, { parts: 6, ref: [0, 0, 1], ease: 0.78 });
for (const s of [-1, 1]) {
  const tag = s < 0 ? 'l' : 'r';
  m.taper('cape_' + tag, 'cape', [
    [s * 3.8, 27.0, 2.8],
    [s * 4.8, 21.2, 4.0],
    [s * 4.6, 15.0, 4.9],
    [s * 3.6,  9.4, 5.5],
    [s * 2.2,  5.4, 6.2],
  ], [4.8, 1.0], [0.5, 0.25], soulOuterMat, { parts: 5, ref: [s * 0.42, 0, 0.9], ease: 0.78 });
}

// ---------------------------------------------------------------- 7. FLOATING COBALT-BLUE SOUL EMBERS (`orbit` bone)
m.joint('orbit', 'body', [0, 26, 0.4]);
const EMBERS = [
  [[-7.8, 30.2, -2.0], [-7.5, 31.4, -1.8]],
  [[ 7.6, 27.6, -2.4], [ 7.9, 28.8, -2.2]],
  [[-3.6, 37.8, -1.2], [-3.2, 39.0, -1.0]],
  [[ 3.2, 39.6,  1.4], [ 2.8, 40.8,  1.5]],
  [[-6.8, 19.6,  3.8], [-7.0, 20.8,  4.0]],
  [[ 7.2, 22.4,  3.6], [ 7.4, 23.6,  3.8]],
];
EMBERS.forEach(([a, b], i) => {
  m.taper('ember_' + i, 'orbit', [a, b], [0.85, 0.65], [0.2, 0.2], sparkBlueMat, { parts: 1 });
});

module.exports = { forgotten: m.done({ render: 'translucent' }) };
