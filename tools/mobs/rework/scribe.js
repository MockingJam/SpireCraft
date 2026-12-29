// Scribe (STS2 event NPC, Waterlogged Scriptorium) - rebuilt from the STS2 scene painting, 2026-12-29.
// Read off the painting at 36 design units tall (2.1 blocks in game; built at K = 1.4 for crisp coral eyes/kelp/fingers):
//   1. Massive tall cylindrical curtain-head made of 8 distinct vertical wet pine-green kelp/bark strips hanging over
//      the face and chest with deep dark vertical crevices between them; one front-left strip curls gracefully outward
//      and drapes over his raised hand;
//   2. Pale sage-cream porous coral/fungus crown cap crowning the kelp curtain: organic mounded porous crest with a
//      dramatic wavy scalloped overhanging brow brim, dark sockets, and 11 glowing amber-gold, orange, and ruby-red
//      eyes peeking from the upper sockets and cleanly beneath every wavy brim arch;
//   3. Thick ribbed waterlogged dark olive-brown monk's hood curving smoothly down over the back of the coral crown;
//   4. Heavy hunched soaked dark brown monastic robe falling to a damp algae-stained floor hem, with smooth slumped
//      shoulders, wide draped sleeves, and a sculpted curved back cloak for all-around views;
//   5. Slender dusky slate-blue hands with segmented knuckled fingers and dark pointed claws: left (-x) hand raised by
//      the chest delicately pinching/lifting the curling green kelp strip, right (+x) hand extended outward with open
//      upturned palm, thumb splayed out, and long fingers gesturing downward.
// Colours: coral cap #c4cc8e / #98a264 / #6b7342 / #3b4022; kelp strips #266c52 / #1a4f3a / #113424 / #071910;
// hood #525838 / #3a3d25 / #262516 / #16150c; robe #423722 / #2f2515 / #1f180e / #120e08;
// hands #6272bc / #46549a / #2e3870 / #1a2044; coral eyes #ffe058 / #f49024 / #d63030 (glow).
// Bones: body (root), head (neck pivot), arm_l, arm_r, cape (back robe).
const { model, solid, fade3, mottle3, spot3, topLight, noise3, smooth } = require('../sculpt');

const K = 1.4;
const P = (x, y, z = 0) => [x * K, y * K, z * K];
const Q = pts => pts.map(q => P(...q));
const deg = p => Math.atan2(p[0], -p[2]) * 180 / Math.PI;

// ---- colours sampled from scribe.png
const pleat = (color, period, width, amount, maxY = 23 * K) => p => {
  const v = ((deg(p) % period) + period) % period;
  const d = Math.abs(v - period / 2) - width / 2;
  const low = smooth((maxY - p[1]) / (7 * K));
  const t = smooth(0.5 - d / 2.2) * amount * low;
  return t > 0.03 ? { color, t } : 0;
};

const robe = solid(['#443a24', '#312717', '#221a0f', '#16110a', '#0d0a06'], {
  y: [0, 30 * K], grad: 1.5, start: 0.75,
  paint: [
    mottle3(0.45, 7, 3),
    topLight(0.5),
    pleat('#0c0905', 19, 3.6, 0.74, 22 * K),
    fade3('#14281c', { at: p => p[1], from: 6.5 * K, to: 0.4 * K, amount: 0.62 }),
  ],
});

const hoodMat = solid(['#545a3a', '#3d4027', '#2a2918', '#1a180e', '#100e08'], {
  y: [24 * K, 36 * K], grad: 1.5, start: 0.7,
  paint: [
    mottle3(0.42, 5, 8),
    topLight(0.5),
    p => (Math.sin((p[2] * 0.55 - p[1] * 0.35) * 1.4) > 0.78 ? 0.85 : 0),
  ],
});

// Wet dark moss-pine kelp-bark strips (richer pine-emerald than cyan, vertical grain, dark shadow under coral brim)
const kelp = solid(['#266c50', '#1a503a', '#113626', '#0a2217', '#06140d'], {
  y: [16 * K, 31 * K], grad: 1.25, start: 0.72,
  paint: [
    mottle3(0.42, 4.5, 5),
    topLight(0.32),
    p => (noise3([p[0] * 1.65, p[1] * 0.25, p[2] * 1.65], 2.3, 19) > 0.7 ? 0.78 : 0),
    fade3('#06120b', { at: p => p[1], from: 29.0 * K, to: 30.8 * K, amount: 0.82 }),
  ],
});
const stripEdge = (x, y, w) => (w >= 3 && (x === 0 || x === w - 1) ? { color: '#081a10', t: 0.52 } : null);
const stripDetail = { detail: { north: stripEdge, south: stripEdge, east: stripEdge, west: stripEdge } };
const kelpDark = solid(['#08170f', '#040e09', '#020805'], { grad: 0 });

// Pale sage-cream porous coral/fungus crown crust
const coral = solid(['#c6ce8e', '#9ca668', '#707845', '#474e29', '#292d17'], {
  y: [29.5 * K, 36 * K], grad: 1.5, start: 0.45,
  paint: [
    mottle3(0.55, 3.0, 11),
    topLight(0.55),
    spot3('#13160b', { cell: 2.8, r: 1.02, seed: 23, chance: 0.74, amount: 0.94 }),
    (p, n) => (n[1] < -0.25 ? { color: '#12150a', t: 0.82 } : 0),
  ],
});
const socketMat = solid(['#101208', '#080904'], { grad: 0 });
const amberEye = solid(['#ffe25a', '#f8b024', '#df6c18'], { y: [29 * K, 36 * K], grad: 0.35, start: 0.12, glow: true });
const orangeEye = solid(['#ffa83e', '#ee6620', '#bc321c'], { y: [29 * K, 36 * K], grad: 0.35, start: 0.15, glow: true });
const rubyEye = solid(['#f85446', '#d42a2c', '#981a20'], { y: [29 * K, 36 * K], grad: 0.35, start: 0.18, glow: true });

// Dusky slate-blue hands with brighter knuckle highlights and dark shadowed joints
const skin = solid(['#6676c2', '#4958a0', '#313c76', '#1f2652', '#131634'], {
  y: [13 * K, 24 * K], grad: 0.58, start: 0.72,
  paint: [
    mottle3(0.4, 3, 4),
    topLight(0.6),
    p => (Math.sin(p[1] * 2.0 + p[0] * 1.1) > 0.82 ? 0.6 : 0),
  ],
});
const claw = solid(['#323c74', '#1e244c', '#121530'], { grad: 0.4 });
const sleeveVoid = solid(['#120e08', '#0a0704'], { grad: 0 });

const m = model();
m.joint('body', null, P(0, 16, 0));

// ---- heavy hunched waterlogged brown monastic robe
m.box('body', [-6.4, 17.5 * K, -3.4 * K], [13, 12, 9], robe);
m.box('body', [-5.8, 5.5 * K, -3.4 * K], [12, 16, 8], robe);

const dampHem = seed => (f, x, y) => {
  if (f === 'up') return false;
  const c = (Math.imul(x + 5 + seed * 13, 2654435761) >>> 10) % 5;
  return y >= (c === 0 ? 0 : c < 3 ? 1 : 2);
};
const roundPt = (a, y, rx, rz, cz = 0.5) => P(Math.sin(a * Math.PI / 180) * rx, y, cz - Math.cos(a * Math.PI / 180) * rz);

for (let i = 0; i < 10; i++) {
  const a = -162 + i * 36;
  m.bar('robe_' + i, 'body',
    roundPt(a, 19.8, 4.9, 3.9, 0.6),
    roundPt(a, 0.2, 7.9, 6.3, 0.8),
    [8, 1], robe,
    { ref: [Math.sin(a * Math.PI / 180), 0, -Math.cos(a * Math.PI / 180)], mask: dampHem(i + 3) });
}

// Smooth slumped hunched monk shoulders flowing straight into the sleeves (zero shoulder step!)
for (const s of [-1, 1]) {
  const tag = s < 0 ? '_l' : '_r';
  m.taper('shld' + tag, 'body', Q([[s * 2.0, 27.6, 0.9], [s * 5.6, 25.5, 0.45], [s * 8.2, 22.8, -0.05]]), [6.6, 7.6], [6.0, 6.4], robe, { parts: 2, ref: [0, 0, 1] });
  m.bar('chest_fold' + tag, 'body', P(s * 4.4, 25.4, -2.5), P(s * 5.9, 15.8, -3.1), [4, 2], robe, { ref: [s * 0.4, 0, -0.9], over: 0.3 });
}

// Sculpted curved waterlogged back cape/mantle (on 'cape' bone)
m.joint('cape', 'body', P(0, 26.8, 2.8));
[-110, -138, -166, 166, 138, 110].forEach((a, i) => {
  const radA = a * Math.PI / 180;
  m.bar('cape_' + i, 'cape',
    roundPt(a, 26.4, 6.2, 4.6, 1.2),
    roundPt(a, 0.6 + (i % 2) * 0.6, 9.5, 7.6, 1.8),
    [8, 1], robe,
    { ref: [Math.sin(radA), 0, -Math.cos(radA)], mask: dampHem(i + 21) });
});
m.bar('hunch_back', 'cape', P(0, 27.8, 3.4), P(0, 20.4, 5.9), [14, 3], robe, { ref: [0, 0.25, 1], over: 0.6 });

// ---- head: tall cylindrical curtain of distinct wet green kelp strips + scalloped coral crown with 11 glowing eyes + smooth ribbed hood
m.joint('head', 'body', P(0, 26.2, 0.2));

m.box('head', [-5.0, 17.8 * K, -4.4 * K], [10, 17, 6], kelpDark);
m.ball('head_back', 'head', P(0, 29.8, 1.35), [12, 10, 10], hoodMat, { cut: 3 });

// Smoothly rounded ribbed waterlogged olive-brown monk hood hugging down the back of the coral crown (no boxy sticking-up top ridge!)
const ribSpec = [
  [0.15, 34.15, 5.1],
  [1.65, 33.75, 5.45],
  [3.05, 32.75, 5.65],
];
ribSpec.forEach(([dz, topY, rx], r) => {
  m.taper('cowl_rib_' + r, 'head', Q([
    [-rx, 27.2 - r * 0.45, dz - 0.55],
    [-rx * 0.85, topY - 1.1, dz],
    [-rx * 0.25, topY + 0.3, dz + 0.2],
    [rx * 0.3, topY + 0.15, dz + 0.2],
    [rx * 0.85, topY - 1.15, dz],
    [rx, 27.2 - r * 0.45, dz - 0.55],
  ]), [2.1, 2.2], [2.1, 2.2], hoodMat, { parts: 5 });
});
// Curved nape wrap tapering cleanly down into hunch_back
m.taper('hood_nape', 'head', Q([[0, 31.6, 4.35], [0, 28.4, 5.1], [0, 24.4, 5.3]]), [11.5, 3.0], [12.5, 3.2], hoodMat, { parts: 2, ref: [0, 0, 1] });

// ---- 8 Distinct Vertical Wet Green Kelp-Bark Strips with organic uneven lengths & deep crevices
const HCZ = -1.1;
const strips = [
  // [angleDeg, topY, botY, wPx, rx, rz, curl]
  [-86, 29.9, 19.2, 2, 4.85, 4.35, false],
  [-62, 30.2, 18.4, 2, 4.8,  4.55, false],
  [-38, 30.3, 18.0, 3, 4.75, 4.75, true],   // front-left strip curls gracefully into arm_l's raised blue fingers!
  [-15, 30.4, 16.7, 3, 4.65, 4.85, false],
  [9,   30.4, 16.3, 3, 4.65, 4.75, false],
  [33,  30.3, 17.3, 3, 4.75, 4.65, false],
  [57,  30.1, 18.1, 2, 4.85, 4.5,  false],
  [82,  29.8, 19.0, 2, 4.85, 4.3,  false],
];
strips.forEach(([ang, topY, botY, wPx, rx, rz, curl], i) => {
  const r = ang * Math.PI / 180;
  const sx = Math.sin(r), sz = -Math.cos(r);
  const depthBump = (i % 2 === 0 ? 0.18 : -0.06);
  const topPt = P(sx * (rx + depthBump), topY, HCZ + sz * (rz + depthBump));
  if (curl) {
    // Upper half hangs straight; lower half curves softly down-then-outward-then-curls smoothly over arm_l's fingers!
    const midPt = P(sx * (rx + 0.15), 23.4, HCZ + sz * (rz + 0.18));
    m.bar('kelp_' + i, 'head', topPt, midPt, [wPx, 2], kelp, { ref: [sx, 0, sz], over: 0.2, ...stripDetail });
    m.taper('kelp_curl', 'head', Q([
      [sx * (rx + 0.15), 23.6, HCZ + sz * (rz + 0.18)],
      [-3.3, 22.0, -5.5],
      [-4.15, 21.1, -6.35],
      [-4.85, 20.6, -6.45],
    ]), [2.9, 1.2], [2.1, 0.9], kelp, { parts: 3, ref: [-0.45, 0.35, -0.8] });
    m.bar('kelp_under', 'head', P(sx * (rx - 0.55), 24.0, HCZ + sz * (rz - 0.55)), P(sx * (rx - 0.55), 17.5, HCZ + sz * (rz - 0.55)), [2, 2], kelp, { ref: [sx, 0, sz] });
  } else {
    const botPt = P(sx * (rx + depthBump + 0.1), botY, HCZ + sz * (rz + depthBump + 0.1));
    m.bar('kelp_' + i, 'head', topPt, botPt, [wPx, 2], kelp, { ref: [sx, 0, sz], over: 0.2, ...stripDetail });
  }
});

// ---- Pale sage-cream porous Coral / Fungus Crown Cap (organic rounded mound + smooth high-arched wavy brim)
m.ball('coral_dome', 'head', P(0, 32.5, -1.6), [10, 5, 9], coral, { cut: 2 });
m.taper('coral_peak', 'head', Q([[0, 32.9, -1.5], [0, 34.4, -2.0], [0, 35.3, -2.25]]), [5.4, 4.8], [1.4, 1.5], coral, { parts: 3 });

// High-amplitude sinusoidal wavy coral overhang brim: smooth 12-part wave curving cleanly over the under-brim eyes
const brimWave = [
  [-5.35, 30.85, -1.1],
  [-4.85, 31.95, -3.15], // arch L2
  [-3.55, 30.65, -4.9],  // dip L2
  [-2.15, 31.95, -5.95], // arch L1
  [-1.05, 30.75, -6.3],  // dip L1
  [0.0,   32.0,  -6.5],  // center arch
  [1.05,  30.75, -6.3],  // dip R1
  [2.15,  31.95, -5.95], // arch R1
  [3.55,  30.65, -4.9],  // dip R2
  [4.85,  31.95, -3.15], // arch R2
  [5.35,  30.85, -1.1],
];
m.taper('coral_brim', 'head', Q(brimWave), [1.7, 1.75], [1.7, 1.75], coral, { parts: 12 });

for (const [tag, pts] of [
  ['l', [[-4.1, 31.4, -3.8], [-2.1, 33.0, -3.5], [-0.4, 34.5, -2.7]]],
  ['r', [[4.1, 31.4, -3.8], [2.1, 33.0, -3.5], [0.4, 34.5, -2.7]]],
  ['c', [[0.0, 31.9, -5.8], [0.0, 33.3, -4.3], [0.0, 34.7, -2.7]]],
]) {
  m.taper('coral_ridge_' + tag, 'head', Q(pts), [2.1, 1.9], [1.4, 1.4], coral, { parts: 2 });
}

// ---- Recessed coral sockets + 11 glowing amber-gold, orange, and ruby-red eyes!
m.tilt('sock_l', 'head', P(-1.25, 33.55, -4.0), [2, 2, 1], [-22, 16, 0], socketMat, { inflate: -0.1 });
m.tilt('sock_r', 'head', P(1.35, 33.4, -3.95), [2, 2, 1], [-22, -16, 0], socketMat, { inflate: -0.1 });
m.tilt('ceye_ul', 'head', P(-1.28, 33.5, -4.35), [1, 1, 1], [-22, 16, 0], amberEye, { inflate: -0.14 });
m.tilt('ceye_ur', 'head', P(1.38, 33.35, -4.3), [1, 1, 1], [-22, -16, 0], rubyEye, { inflate: -0.14 });

// Top crest twin tiny ruby eyelets + upper-left & upper-right side ruby eyelets
m.tilt('ceye_t1', 'head', P(-0.42, 34.72, -3.12), [1, 1, 1], [-24, 8, 0], rubyEye, { inflate: -0.18 });
m.tilt('ceye_t2', 'head', P(0.58, 34.68, -3.08), [1, 1, 1], [-24, -8, 0], rubyEye, { inflate: -0.18 });
m.tilt('ceye_sl', 'head', P(-2.6, 33.85, -3.4), [1, 1, 1], [-14, 34, 0], rubyEye, { inflate: -0.15 });
m.tilt('ceye_sr', 'head', P(2.6, 33.75, -3.4), [1, 1, 1], [-14, -34, 0], rubyEye, { inflate: -0.15 });

// 5 BOLD, CLEARLY VISIBLE glowing amber/orange/red eyes nestled inside dark shadow arches right under the wavy coral brim!
const brimEyes = [
  [-4.65, 30.65, -3.55, orangeEye],
  [-2.2,  30.62, -6.05, rubyEye],
  [0.0,   30.58, -6.52, amberEye],
  [2.2,   30.62, -6.05, orangeEye],
  [4.65,  30.65, -3.55, rubyEye],
];
brimEyes.forEach(([ex, ey, ez, mat], i) => {
  m.tilt('esock_b' + i, 'head', P(ex * 0.96, ey + 0.35, ez + 0.3), [2, 2, 1], [0, 0, 0], socketMat, { inflate: -0.12 });
  m.tilt('ceye_b' + i, 'head', P(ex, ey, ez), [1, 1, 1], [6, 0, 0], mat, { inflate: -0.06 });
});

// ---- arms: smooth hunched soaked sleeves & expressive slender dark-blue clawed hands
// Left arm of painting (arm_l, x < 0): bent up by chest, fingers delicately pinching/lifting the curling green kelp ribbon!
m.joint('arm_l', 'body', P(-6.6, 24.4, 0.2));
m.taper('slv_l', 'arm_l', Q([[-6.4, 24.7, 0.2], [-8.9, 19.6, -0.7], [-7.4, 19.8, -3.8]]), [5.6, 5.8], [4.6, 4.8], robe, { parts: 3 });
m.bar('slv_l_hang', 'arm_l', P(-8.5, 20.2, -1.6), P(-9.0, 13.8, -2.0), [5, 2], robe, { ref: [-0.7, 0, -0.7], mask: dampHem(31) });
m.bar('slv_l_void', 'arm_l', P(-7.8, 19.8, -2.8), P(-7.0, 19.8, -4.1), [4, 4], sleeveVoid, { ref: [0, 1, 0] });

m.taper('fore_l', 'arm_l', Q([[-7.0, 19.8, -4.0], [-5.95, 20.3, -5.25], [-5.1, 20.85, -6.05]]), [2.3, 2.1], [1.65, 1.55], skin, { parts: 2 });
m.bar('palm_l', 'arm_l', P(-5.25, 20.65, -5.95), P(-4.45, 21.45, -6.5), [2, 2], skin, { ref: [0, 1, 0], over: 0.2 });
m.taper('fing_l0', 'arm_l', Q([[-4.5, 21.4, -6.5], [-3.8, 21.95, -6.65], [-3.3, 21.3, -6.4]]), [0.84, 0.84], [0.28, 0.28], skin, { parts: 2 });
m.taper('fing_l1', 'arm_l', Q([[-4.6, 21.05, -6.55], [-3.95, 21.4, -6.9], [-3.5, 20.8, -6.65]]), [0.80, 0.80], [0.28, 0.28], skin, { parts: 2 });
m.taper('fing_l2', 'arm_l', Q([[-4.75, 20.65, -6.45], [-4.2, 20.5, -6.75], [-3.9, 19.9, -6.5]]), [0.76, 0.76], [0.28, 0.28], claw, { parts: 2 });
m.taper('thumb_l', 'arm_l', Q([[-4.85, 20.4, -6.1], [-4.25, 20.15, -5.8], [-3.75, 20.55, -5.8]]), [0.84, 0.84], [0.30, 0.30], skin, { parts: 2 });

// Right arm of painting (arm_r, x > 0): extended slightly wider outward with expressive open upturned palm & splayed thumb
m.joint('arm_r', 'body', P(6.6, 24.4, 0.2));
m.taper('slv_r', 'arm_r', Q([[6.4, 24.7, 0.2], [9.0, 19.8, -0.7], [9.9, 18.8, -3.6]]), [5.6, 5.8], [4.6, 4.8], robe, { parts: 3 });
m.bar('slv_r_hang', 'arm_r', P(8.9, 20.0, -1.7), P(9.7, 13.8, -2.3), [5, 2], robe, { ref: [0.7, 0, -0.7], mask: dampHem(37) });
m.bar('slv_r_void', 'arm_r', P(9.3, 19.0, -2.7), P(9.8, 18.7, -4.0), [4, 4], sleeveVoid, { ref: [0, 1, 0] });

m.taper('fore_r', 'arm_r', Q([[9.6, 18.8, -3.7], [10.45, 18.65, -4.95], [11.2, 18.6, -5.8]]), [2.3, 2.1], [1.65, 1.45], skin, { parts: 2 });
m.bar('palm_r', 'arm_r', P(10.95, 18.55, -5.7), P(12.25, 18.4, -6.3), [3, 2], skin, { ref: [0, 0.78, -0.62], over: 0.2 });
m.taper('thumb_r', 'arm_r', Q([[11.9, 18.6, -6.1], [13.2, 18.75, -6.25], [14.15, 18.25, -6.15]]), [0.95, 0.85], [0.28, 0.28], skin, { parts: 2 });
m.taper('fing_r0', 'arm_r', Q([[12.1, 18.3, -6.4], [12.35, 16.65, -6.85], [12.05, 14.8, -6.65]]), [0.88, 0.86], [0.26, 0.26], skin, { parts: 3 });
m.taper('fing_r1', 'arm_r', Q([[11.55, 18.2, -6.4], [11.65, 16.35, -6.8], [11.25, 14.4, -6.55]]), [0.88, 0.86], [0.26, 0.26], skin, { parts: 3 });
m.taper('fing_r2', 'arm_r', Q([[11.0, 18.25, -6.2], [10.85, 16.75, -6.45], [10.55, 15.25, -6.15]]), [0.80, 0.80], [0.26, 0.26], claw, { parts: 2 });

module.exports = { scribe: m.done() };
