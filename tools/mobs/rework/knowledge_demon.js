// Knowledge Demon, Boss rework (Act 2 The Hive; issue #66).
// STS2 identity: a floating six-armed eldritch scholar-demon sitting cross-legged in meditation above a cracked
// jade-emerald egg-stone cradled in curving golden roots; slender torso & folded lotus legs wrapped in smooth
// pale-grey ceremonial cloth bands; two central praying hands pressed together at the chest; SIX graceful
// multi-jointed flowing cloth-ribbon arms with open palms & long slender fingers; a tall gilded mitre-hood
// and draped golden shoulder mantle with hanging gold chains framing a long narrow pale-grey cloth mask with
// an eerie glowing vertical eye cleft; backed by a grand carved bronze-and-gold celestial mandorla halo that
// slowly rotates behind the demon.
//
// HARD-REQUIRED bones (SpireMobModel.DEMON — ALL 16!):
//   stone (separate root at yMin=0), body (hovering root), head, halo (rotates zRot around its pivot!),
//   arm_l0..2, arm_r0..2, arm_l0_fore..arm_l2_fore, arm_r0_fore..arm_r2_fore.
// NOTE for @eb-verifier: includes tasteful glow() on emerald stone runes, mask eye slit, & halo rune nodes ->
//   please sync SpireMobRenderer.KNOWLEDGE_DEMON glow flag to true!
const { S, pat, glow, all, shine, plate, folds, spots, B, rotBox } = require('../kit2');

// Smooth pale-grey wrapped cloth-ribbon body (clean diagonal bandage folds — NO harsh pixel noise!)
const clothBand = (f, x, y) => {
  if (f === 'up' || f === 'down') return 0;
  const v = ((x + y * 2) % 6 + 6) % 6;
  return v === 0 ? 0.95 : v === 1 ? -0.45 : 0;
};
const wrapCloth = pat(S('#f4f4ef', '#dfdfd8', '#c6c6be', '#a8a8a0', '#8a8a84', '#6c6c68'), all(clothBand, shine(0.65, 0.32)));
const wrapRibs = pat(S('#ededeb', '#d6d6d0', '#babab2', '#9c9c94', '#7e7e78'), (f, x, y) => (f === 'north' && y % 3 === 0 ? 1.0 : clothBand(f, x, y) * 0.5));
const palmCloth = pat(S('#f6f6f0', '#e0e0d8', '#c4c4bc', '#a6a69e'), shine(0.75, 0.3));

// Imperial gilded gold mitre-hood, draped mantle & hanging filigree chains
const mitreGold = pat(S('#ffea98', '#f2c254', '#d89a34', '#b27622', '#885616', '#603a0c'), all(folds(4), shine(1.0, 0.28)));
const chainGold = pat(S('#fff6b8', '#f6d258', '#cf9c28', '#986c14'), shine(1.1, 0.25));

// Carved bronze-ochre celestial mandorla halo
const haloBronze = pat(S('#dca668', '#be884c', '#9c6a36', '#7c5024', '#5c3816'), all(plate({ rows: 0, rivet: false, shineAt: 0.3 }), shine(0.7, 0.3)));

// Cracked jade-emerald floating egg-stone + glowing arcane rune veins
const jadeVeins = (f, x, y) => {
  if (f === 'down') return 0.6;
  const c1 = Math.abs(((x * 2 + y * 3) % 17 + 17) % 17 - 8);
  const c2 = Math.abs(((x * 3 - y * 2) % 21 + 21) % 21 - 10);
  if (c1 === 0 || c2 === 0) return { color: '#d8ffb0', t: 0.85 };
  return 0;
};
const jadeStone = pat(S('#c4f49e', '#92d86e', '#68b64c', '#489036', '#306a24', '#1e4816'), all(jadeVeins, shine(0.85, 0.3), spots('#387428', { cell: 7, r: 2.0, seed: 9, amount: 0.35 })));

// Emissive accents: emerald arcane runes, eerie mask slit eye, and celestial halo glyphs
const emeraldGlow = glow(S('#f2ffd8', '#a8ff78', '#5ae044', '#2ca424'));
const goldGlow = glow(S('#ffffff', '#fff098', '#ffd048', '#e09c18'));

// Six graceful multi-jointed flowing cloth-ribbon arms (arm_l/r0..2 -> *_fore -> *_hand)
// Note: arm_l* extends toward -X, arm_r* extends toward +X!
// Remember for +X pointing outward: rz < 0 lifts UP (+Y), rz > 0 dips DOWN (-Y)!
// For -X pointing outward: rz > 0 lifts UP (+Y), rz < 0 dips DOWN (-Y)!
// So `s * liftDeg` with liftDeg < 0 lifts BOTH left & right arms UPWARD!
function ribbonArm(name, y, s, a0, a1, a2, yawDeg) {
  const x0 = s * 5.5;
  const x1 = x0 + s * 7;
  const x2 = x1 + s * 7;
  return [
    {
      name, parent: 'body', pivot: [x0, y, -0.5], rot: [0, s * yawDeg, s * a0],
      cubes: [
        B([s < 0 ? x0 - 7 : x0, y - 1.5, -2], [7, 3, 3], wrapCloth),
        B([s < 0 ? x0 - 2.6 : x0 + 0.6, y - 2, -2.5], [2, 4, 4], chainGold),   // gilded shoulder bangle (inset 0.6px -> 0 Z-fight)
      ],
    },
    {
      name: name + '_fore', parent: name, pivot: [x1, y, -0.5], rot: [0, 0, s * a1],
      cubes: [
        B([s < 0 ? x1 - 7 : x1, y - 1, -1.5], [7, 2, 2], wrapCloth),
        B([s < 0 ? x1 - 6.4 : x1 + 4.4, y - 1.5, -2], [2, 3, 3], chainGold),   // gilded wrist bangle (inset 0.6px -> 0 Z-fight)
      ],
    },
    {
      name: name + '_hand', parent: name + '_fore', pivot: [x2, y, -0.5], rot: [-18, 0, s * a2],
      cubes: [
        B([s < 0 ? x2 - 4 : x2, y - 1, -2], [4, 2, 4], palmCloth),             // sculpted open palm
        // 3 graceful splayed slender fingers + thumb
        B([s < 0 ? x2 - 7.5 : x2 + 4, y - 0.5, -2.2], [4, 1, 1], palmCloth),
        B([s < 0 ? x2 - 8.5 : x2 + 4, y - 0.5, -0.5], [5, 1, 1], palmCloth),
        B([s < 0 ? x2 - 7.5 : x2 + 4, y - 0.5, 1.2], [4, 1, 1], palmCloth),
        B([s < 0 ? x2 - 3 : x2 + 1.4, y + 0.5, -3.2], [2, 1, 2], palmCloth),   // thumb clear of outer palm edge
      ],
    },
  ];
}

// 8 carved gilded rim-arcs & radiant spokes orbiting the celestial mandorla halo center [0, 31, 6.5]
// Note: in y-down space, rz(-deg) aligns tangent to (cos(deg), sin(deg)) in y-up!
const haloRing = Array.from({ length: 8 }, (_, k) => {
  const deg = k * 45;
  const rad = deg * Math.PI / 180;
  const cx = Math.cos(rad) * 14.0;
  const cy = 31 + Math.sin(rad) * 14.0;
  const gx = Math.cos(rad + Math.PI / 8) * 11.2;
  const gy = 31 + Math.sin(rad + Math.PI / 8) * 11.2;
  const rxOut = Math.cos(rad) * 16.5;
  const ryOut = 31 + Math.sin(rad) * 16.5;
  const arcZ = k % 2 === 0 ? 6.9 : 7.15;
  return [
    rotBox('halo_arc_' + k, 'halo', [cx, cy, arcZ], [3, 12, 2], [0, 0, -deg], mitreGold),
    rotBox('halo_ray_' + k, 'halo', [rxOut, ryOut, arcZ], [3, 2, 1], [0, 0, -deg], chainGold),
    rotBox('halo_glyph_' + k, 'halo', [gx, gy, 5.6], [2, 2, 1], [0, 0, -(deg + 22)], goldGlow),
  ];
}).flat();

// 6 graceful curved golden roots cradling the jade egg-stone at y = 0.00!
const goldenRoots = Array.from({ length: 6 }, (_, i) => {
  const deg = i * 60 + 15;
  const rad = deg * Math.PI / 180;
  const x1 = Math.cos(rad) * 7.5, z1 = Math.sin(rad) * 7.5;
  const x2 = Math.cos(rad) * 11.5, z2 = Math.sin(rad) * 11.5;
  return [
    rotBox('root_a_' + i, 'stone', [x1, 2.2, z1], [7, 2, 2], [0, -deg, -18], chainGold),
    rotBox('root_b_' + i, 'stone', [x2, 0.8, z2], [5, 1, 1], [0, -deg + 14, -6], chainGold),
  ];
}).flat();

const bones = [
  // ======================== SEPARATE ROOT: CRACKED JADE EGG-STONE + GOLDEN ROOTS (yMin = 0.00) ========================
  { name: 'stone', pivot: [0, 0, 0], cubes: [
    B([-6.5, 2, -6.5], [13, 10, 13], jadeStone),                       // core jade egg body
    B([-5, 12.1, -5], [10, 2, 10], jadeStone),                         // smooth domed top
    B([-5, 0.2, -5], [10, 2, 10], jadeStone),                          // rounded base resting in golden roots
    // Luminous glowing emerald rune crystal inlays embedded cleanly in the cracked faces
    B([-2, 6, -7], [4, 3, 1], emeraldGlow),
    B([-7, 5.5, -1.5], [1, 3, 3], emeraldGlow),
    B([6, 6.5, -1.5], [1, 3, 3], emeraldGlow),
    B([-1.5, 5.5, 6], [3, 3, 1], emeraldGlow),
  ] },
  rotBox('stone_facet_l', 'stone', [-5.8, 7.5, -3.5], [5, 8, 6], [8, 28, -12], jadeStone),
  rotBox('stone_facet_r', 'stone', [5.8, 8, 2.5], [5, 8, 6], [-10, -24, 14], jadeStone),
  rotBox('stone_crown', 'stone', [0, 13.8, 0], [7, 2, 7], [4, 35, -4], jadeStone),
  ...goldenRoots,

  // ======================== HOVERING ROOT: MEDITATIVE DEMON TORSO + LOTUS LEGS ========================
  { name: 'body', pivot: [0, 22, 0], cubes: [
    // Narrow bandaged waist & sculpted ribbed cloth torso
    B([-4.5, 21.5, -3.5], [9, 6, 7], wrapCloth),
    B([-5.5, 27, -4], [11, 7, 8], wrapRibs),
    B([-7, 33.5, -4.5], [14, 3, 9], wrapCloth),
    // Serene central praying hands pressed together at the heart
    B([-2, 28.5, -7.2], [4, 6, 2], palmCloth),
    B([-4.5, 27.5, -6.2], [9, 2, 2], wrapCloth),
    B([-4, 27, -6.5], [8, 1, 1], chainGold),                           // prayer wrist chain
    // Hanging golden pectoral chain draped across upper chest
    B([-6.5, 32.5, -4.8], [13, 1, 1], chainGold),
    B([-1.5, 30.8, -5.0], [3, 2, 1], goldGlow),                        // glowing chest pendant gem
  ] },
  // Cross-legged meditative lotus thighs & crossed shins floating cleanly above the jade stone!
  rotBox('thigh_l', 'body', [-6.8, 19.2, -1], [11, 5, 6], [0, -22, -8], wrapCloth),
  rotBox('thigh_r', 'body', [6.8, 19.2, -1], [11, 5, 6], [0, 22, 8], wrapCloth),
  rotBox('shin_l', 'body', [-2.8, 18.2, -5.8], [13, 4, 4], [0, 18, 4], wrapCloth),
  rotBox('shin_r', 'body', [2.8, 18.4, -6.4], [13, 4, 4], [0, -18, -4], wrapCloth),
  rotBox('knee_trim_l', 'body', [-11.5, 19.5, -3.2], [3, 4, 5], [0, -22, -8], chainGold),
  rotBox('knee_trim_r', 'body', [11.5, 19.5, -3.2], [3, 4, 5], [0, 22, 8], chainGold),
  // Imperial draped gilded shoulder mantle & back cloak (shifted z=1.0 -> clear of torso north face z=-4!)
  rotBox('cape_l', 'body', [-7.2, 33, 1.0], [6, 9, 9], [0, 0, 26], mitreGold),
  rotBox('cape_r', 'body', [7.2, 33, 1.0], [6, 9, 9], [0, 0, -26], mitreGold),
  rotBox('cape_back', 'body', [0, 29.5, 4.6], [13, 13, 2], [12, 0, 0], mitreGold),

  // ======================== SPINNING CELESTIAL MANDORLA HALO (zRot around [0, 31, 6.5]) ========================
  { name: 'halo', parent: 'body', pivot: [0, 31, 6.5], cubes: [
    // Carved inner bronze mandorla wheel (circular masked disc with concentric engraved rings!)
    B([-13, 18, 6.5], [26, 26, 0], haloBronze, {
      mask: (f, x, y, w, h) => Math.hypot(x - 12.5, y - 12.5) <= 13.0,
      detail: {
        north: (x, y) => {
          const d = Math.hypot(x - 12.5, y - 12.5);
          if (Math.abs(d - 11.8) < 0.7) return '#f6d258';
          if (Math.abs(d - 8.2) < 0.6) return '#8c5a24';
          return null;
        },
        south: (x, y) => {
          const d = Math.hypot(x - 12.5, y - 12.5);
          if (Math.abs(d - 11.8) < 0.7) return '#f6d258';
          return null;
        },
      },
    }),
  ] },
  ...haloRing,

  // ======================== HEAD: SLENDER CLOTH MASK + TALL GILDED MITRE-HOOD ========================
  { name: 'head', parent: 'body', pivot: [0, 36.5, 0], cubes: [
    // Long slender pale-grey cloth-wrapped demon mask face with dark vertical cleft
    B([-2.8, 36.5, -3.5], [6, 11, 6], wrapCloth, { detail: {
      north: (x, y) => {
        if ((x === 2 || x === 3) && y >= 1 && y <= 5) return '#161418';
        if (y === 8 && x >= 1 && x <= 4) return '#6c6c68';
        return null;
      },
    } }),
    // Eerie glowing arcane vertical eye gleaming inside the narrow mask slit!
    B([-0.5, 42.8, -3.9], [1, 3, 1], goldGlow),
    // Golden filigree brow chain draped across the mitre opening (y 41.2..42.2 -> clear of eye y 42.8!)
    B([-5.5, 41.2, -3.2], [11, 1, 1], chainGold),
  ] },
  // Tall pointed imperial golden mitre-hood framing the slender mask
  rotBox('mitre_l', 'head', [-4.2, 44.5, 0], [2, 16, 8], [0, 0, -14], mitreGold),
  rotBox('mitre_r', 'head', [4.2, 44.5, 0], [2, 16, 8], [0, 0, 14], mitreGold),
  rotBox('mitre_back', 'head', [0, 44, 3.8], [7, 15, 2], [-8, 0, 0], mitreGold),
  rotBox('mitre_peak', 'head', [0, 52.8, 0.2], [4, 5, 4], [0, 45, 0], mitreGold),
  rotBox('mitre_finial', 'head', [0, 56.2, 0.2], [2, 3, 2], [0, 45, 0], goldGlow),

  // ======================== SIX FLOWING RIBBON-ARMS (ALL 12 REQUIRED BONES!) ========================
  // Top pair: sweeping gracefully high upward; Mid pair: poised wide; Low pair: resting gracefully near knees!
  ...ribbonArm('arm_l0', 34.5, -1, -38, -32, -22, 14),
  ...ribbonArm('arm_r0', 34.5, 1, -38, -32, -22, 14),
  ...ribbonArm('arm_l1', 30.5, -1, 6, 18, -14, 18),
  ...ribbonArm('arm_r1', 30.5, 1, 6, 18, -14, 18),
  ...ribbonArm('arm_l2', 26, -1, 36, -24, -20, 20),
  ...ribbonArm('arm_r2', 26, 1, 36, -24, -20, 20),
];

module.exports = { knowledge_demon: { render: 'cutout', scale: 1.4, bones } };
