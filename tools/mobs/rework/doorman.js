// Doorman (STS2 event NPC, Doors of Light and Dark) - built from the STS2 scene painting, 2026-12-29.
// Read off the painting at 41 design units tall (2.4 blocks in game; built at K = 1.5 for crisp marbled mask & pinstripes):
//   1. Arched doorway-shaped surreal mask face: single flat arched glowing portal slab split cleanly down the center —
//      flowing marbled pearlescent white-blue light ribbons on the left (-x) half and flowing marbled electric violet
//      dark ribbons on the right (+x) half, framed by a sleek glowing icy-white-blue arched border & slender top spire;
//   2. Smooth rounded midnight-indigo starry hood/cowl seamlessly cradling the mask back inside a tall winged collar;
//   3. Tall, slim aristocratic figure in a grey-lilac pinstriped tailored robe/coat (unbroken vertical pinstripes per
//      slab) over a starry midnight-indigo vest, slim dark trousers and pointed shoes, with curved swallowtail back cape;
//   4. Flared wide grey-lilac pinstriped sleeves with folded cuffs and crisp pale icy-white inner shirt cuffs;
//   5. Expressive dusky rose-crimson hands with long slender curved fingers and sharp black pointed nails: left (-x)
//      hand angled gracefully out-forward open palm-up in the painting's inviting gesture, right (+x) poised downward.
// Colours: white light door #ffffff / #d2e0f6 / #8faed8; violet dark door #bc4cff / #7c16f6 / #3a10b4 / #160440;
// door rim glow #f4f9ff / #b8d2f8; pinstriped robe #a0a4b4 / #82879c / #5d6588 / #384062; midnight starry lining
// #252942 / #1b1e34 / #121424; dusky rose-pink hands #ce7d8c / #a6526c / #7e3452 / #4a1a32; nails #140e18.
// Bones: body (root), head (neck pivot), arm_l, arm_r, leg_l, leg_r, cape (back coat-tails).
const { model, solid, mottle3, topLight, noise3, clamp } = require('../sculpt');

const K = 1.5;
const P = (x, y, z = 0) => [x * K, y * K, z * K];
const Q = pts => pts.map(q => P(...q));
const mixHex = (a, b, t) => {
  t = clamp(t);
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = s => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * t).toString(16).padStart(2, '0');
  return '#' + ch(16) + ch(8) + ch(0);
};

// ---- colours sampled from doorman.png
const coatMat = solid(['#a0a4b4', '#84899e', '#636b8c', '#454d72', '#2d3454'], {
  y: [0, 34 * K], grad: 1.25, start: 0.6,
  paint: [
    mottle3(0.3, 8, 3),
    topLight(0.42),
    (p, n) => (n[0] < -0.55 ? -0.55 : 0),
  ],
});
const pinV = x => (x % 3 === 1 ? { color: '#384062', t: 0.62 } : x % 3 === 0 ? { color: '#b4b9c8', t: 0.14 } : null);
const pinstripe = { detail: { north: pinV, south: pinV, east: pinV, west: pinV } };
const cuffBand = {
  detail: {
    north: (x, y) => (y === 0 ? '#2f3654' : x % 3 === 1 ? '#40496e' : null),
    south: (x, y) => (y === 0 ? '#2f3654' : x % 3 === 1 ? '#40496e' : null),
    east: (x, y) => (y === 0 ? '#2f3654' : x % 3 === 1 ? '#40496e' : null),
    west: (x, y) => (y === 0 ? '#2f3654' : x % 3 === 1 ? '#40496e' : null),
  },
};
const shirtCuff = solid(['#e4eef8', '#c0cfe4', '#96a6c4'], { y: [18 * K, 26 * K], grad: 0.6, start: 0.35 });

const midnight = solid(['#262a44', '#1d2036', '#16182a', '#101220'], {
  y: [0, 42 * K], grad: 1.0, start: 0.6,
  paint: [
    mottle3(0.35, 7, 7),
    p => (noise3(p, 1.5, 53) > 0.86 ? { color: '#d0dcf6', t: 0.85 } : 0),
  ],
});
const shoeMat = solid(['#2c2d40', '#1d1e2d', '#12131f'], { y: [0, 5 * K], grad: 0.9, paint: topLight(0.45) });

const handMat = solid(['#ce7d8c', '#a6526c', '#823654', '#5c233e', '#3c1528'], {
  y: [14 * K, 28 * K], grad: 0.5, start: 0.85,
  paint: [
    mottle3(0.35, 3, 5),
    topLight(0.55),
    (p, n) => (p[0] < -5 * K && n[0] < -0.4 && n[1] > 0.1 ? { color: '#cdebf6', t: 0.5 } : 0),
  ],
});
const nailMat = solid(['#241a2a', '#140e18', '#09060c'], { grad: 0.4 });

const frameGlow = solid(['#f4f9ff', '#cde2fc', '#8cb6f0'], {
  y: [31 * K, 44 * K], grad: 0.4, start: 0.15, glow: true,
});

// ---- High-contrast Flowing Marbled Arched Portal Mask Face (glow: true):
// Distinct sweeping diagonal S-ribbons on BOTH halves so white-light and violet-dark marble patterns read at a glance!
const maskPortal = solid(['#eef2fa', '#b8c8e8', '#6830d8', '#1d0652'], {
  y: [31 * K, 42 * K], grad: 0, start: 1, glow: true,
  paint: p => {
    const x = p[0] / K, y = p[1] / K;
    if (Math.abs(x) < 0.2) return '#e2efff';
    // Sweeping diagonal marble flow (higher contrast & 2.5 ripples across the mask height like doorman.png!)
    const warp = (noise3([p[0] * 0.52, p[1] * 0.42, p[2] * 0.4], 3.4, 27) - 0.5) * 3.8;
    const flow = Math.sin((y * 1.28 - x * 1.38) + warp);
    const vein = Math.sin((y * 2.15 + x * 0.85) - warp * 0.7);
    const f = clamp(flow * 0.68 + vein * 0.32, -1, 1) * 0.5 + 0.5;
    if (x < 0) {
      // Flowing pearl-white light crossed by crisp cool sky-lilac marble ribbons
      if (f > 0.56) return mixHex('#edf3fd', '#ffffff', (f - 0.56) / 0.44);
      if (f > 0.32) return mixHex('#adc3e6', '#e2ebf9', (f - 0.32) / 0.24);
      return mixHex('#89a8d6', '#b6c2e2', f / 0.32);
    }
    // Flowing glowing electric magenta-violet ribbons swirling across deep cosmic dark violet
    if (f > 0.64) return mixHex('#8a26ff', '#c65cff', (f - 0.64) / 0.36);
    if (f > 0.36) return mixHex('#3f12c2', '#8218f8', (f - 0.36) / 0.28);
    return mixHex('#14033e', '#320b90', f / 0.36);
  },
});

const m = model();
m.joint('body', null, P(0, 19, 0));

// ---- Slim aristocratic torso: midnight starry inner vest + tailored pinstriped coat jacket
m.box('body', [-4.0 * K, 20.5 * K, -2.5 * K], [12, 19, 8], midnight);
for (const s of [-1, 1]) {
  const tag = s < 0 ? '_l' : '_r';
  m.bar('shld' + tag, 'body', P(s * 1.8, 30.8, 0.1), P(s * 5.9, 29.5, 0.0), [5, 6], coatMat, { ref: [0, 0, 1], over: 0.4, ...pinstripe });
  m.bar('chest' + tag, 'body', P(s * 3.1, 30.2, -2.2), P(s * 2.1, 21.6, -2.5), [5, 2], coatMat, { ref: [s * 0.25, 0, -1], over: 0.3, ...pinstripe });
  m.bar('side' + tag, 'body', P(s * 4.5, 29.6, 0.2), P(s * 3.4, 21.2, 0.2), [6, 2], coatMat, { ref: [s, 0, 0], over: 0.3, ...pinstripe });
  // Tall crisp winged aristocratic collar wrapping seamlessly into collar_bk (zero side/back gaps!)
  m.bar('collar' + tag, 'body', P(s * 2.45, 30.1, 0.25), P(s * 3.65, 33.6, 1.45), [5, 1], coatMat, { ref: [s * 0.72, 0.08, -0.68], over: 0.45, ...pinstripe });
}
m.bar('collar_bk', 'body', P(0, 29.3, 2.4), P(0, 33.7, 2.9), [11, 1], coatMat, { ref: [0, 0, 1], over: 0.45, ...pinstripe });
// Refined tall split light/dark waist clasp tucked cleanly where the coat lapels meet
m.box('body', [-1, 22.8 * K, -2.75 * K], [2, 4, 1], maskPortal);

// ---- Tailored slim pinstriped floor-length robe skirt (split cleanly in front, swallowtail longer in back)
const roundPt = (a, y, rx, rz, cz = 0.2) => P(Math.sin(a * Math.PI / 180) * rx, y, cz - Math.cos(a * Math.PI / 180) * rz);
for (const s of [-1, 1]) {
  const tag = s < 0 ? '_l' : '_r';
  m.bar('skirt_f' + tag, 'body', P(s * 2.1, 22.0, -2.5), P(s * 4.3, 1.8, -4.1), [6, 1], coatMat, { ref: [s * 0.25, 0, -1], ...pinstripe });
  m.bar('skirt_s' + tag, 'body', P(s * 3.6, 22.0, -0.4), P(s * 6.4, 1.4, -0.8), [7, 1], coatMat, { ref: [s * 0.9, 0, -0.35], ...pinstripe });
}
m.bar('under_front', 'body', P(0, 21.8, -1.8), P(0, 4.2, -2.5), [7, 2], midnight, { ref: [0, 0, -1] });

// ---- Sculpted curved pinstriped swallowtail back cape (on 'cape' bone)
m.joint('cape', 'body', P(0, 29.8, 2.2));
[-118, -148, 180, 148, 118].forEach((a, i) => {
  const radA = a * Math.PI / 180;
  const topY = i === 2 ? 30.0 : 29.4;
  const hemY = i === 2 ? 0.5 : i === 1 || i === 3 ? 0.9 : 1.5;
  m.bar('cape_' + i, 'cape',
    roundPt(a, topY, 4.4, 2.8, 0.4),
    roundPt(a, hemY, 6.7, 4.7, 0.8),
    [7, 1], coatMat,
    { ref: [Math.sin(radA), 0, -Math.cos(radA)], ...pinstripe });
});
m.bar('back_yoke', 'cape', P(0, 30.2, 2.3), P(0, 21.6, 3.0), [11, 2], coatMat, { ref: [0, 0, 1], over: 0.4, ...pinstripe });

// ---- Slim dark midnight trousers & slender pointed shoes (rooted solidly into body torso at y = 22.2 -> ZERO LOOSE!)
for (const s of [-1, 1]) {
  const tag = s < 0 ? '_l' : '_r';
  const leg = 'leg' + tag;
  m.joint(leg, 'body', P(s * 1.9, 21.5, 0.0));
  m.taper('thigh' + tag, leg, Q([[s * 1.9, 22.2, 0.0], [s * 2.1, 11.5, -0.2], [s * 2.2, 2.0, 0.0]]), [3.4, 3.4], [2.2, 2.2], midnight, { parts: 3 });
  m.bar('shoe' + tag, leg, P(s * 2.2, 1.2, 0.8), P(s * 2.3, 0.7, -4.4), [3, 2], shoeMat, { ref: [0, 1, 0] });
  m.taper('shoe_tip' + tag, leg, Q([[s * 2.3, 0.8, -3.5], [s * 2.4, 0.5, -5.5]]), [2.2, 1.5], [0.6, 0.5], shoeMat, { parts: 2, ref: [0, 1, 0] });
}

// ---- HEAD: Single Flat Arched Doorway Mask + Sleek Glowing Frame + Smooth Rounded Starry Midnight Cowl!
m.joint('head', 'body', P(0, 30.8, 0.0));

// Smooth rounded starry midnight cowl seated cleanly behind the flat arched portal mask (zero poke-through!)
m.box('head', [-5, 31.2 * K, -2.5 * K], [10, 10, 6], midnight);
m.ball('head_dome', 'head', P(0, 37.8, 0.1), [10, 10, 8], midnight, { cut: 3 });
m.bar('neck_core', 'head', P(0, 32.0, 0.1), P(0, 29.8, 0.1), [6, 6], midnight);

// SINGLE FLAT 10x15 ARCHED PORTAL MASK SLAB (5 px white light + 5 px violet dark, smooth semicircular arch)
const archMask = (f, x, y, w, h) => {
  if (f === 'up') return false;
  if (f === 'down') return true;
  if (f === 'east' || f === 'west') return y >= 5;
  const cx = x + 0.5 - w / 2, cy = 5.0 - (y + 0.5);
  return cy <= 0 || (cx * cx + cy * cy) <= 5.25 * 5.25;
};
m.box('head', [-5, 31.2 * K, -3.25 * K], [10, 15, 2], maskPortal, { mask: archMask });

// Sleek glowing icy-white-blue Arched Doorway Frame hugging the exact circular arch perimeter
const archPts = [];
archPts.push(P(-3.42, 31.2, -3.32));
archPts.push(P(-3.42, 34.6, -3.32));
for (let i = 0; i <= 10; i++) {
  const a = Math.PI - (i / 10) * Math.PI;
  archPts.push(P(Math.cos(a) * 3.42, 37.85 + Math.sin(a) * 3.42, -3.32));
}
archPts.push(P(3.42, 34.6, -3.32));
archPts.push(P(3.42, 31.2, -3.32));
m.taper('door_frame', 'head', archPts, 0.78, 0.78, frameGlow, { parts: 14, curve: false });
m.taper('door_sill', 'head', Q([[-3.42, 31.2, -3.32], [3.42, 31.2, -3.32]]), 0.72, 0.72, frameGlow, { parts: 1 });
m.taper('door_spire', 'head', Q([[0, 41.25, -3.32], [0, 42.3, -3.32], [0, 43.4, -3.32]]), [1.05, 0.72], [0.28, 0.28], frameGlow, { parts: 3 });

// ---- ARMS: Flared wide grey-lilac pinstriped sleeves with continuous lengthwise stripes, cuffs & rose-pink clawed hands!
// Left arm (arm_l, x < 0): angled gracefully ~18° outward-forward so both sleeve stripes AND upturned rose palm shine from FACE too!
m.joint('arm_l', 'body', P(-5.4, 29.6, 0.0));
m.bar('slv_lu', 'arm_l', P(-5.5, 29.6, 0.0), P(-6.8, 22.4, -0.7), [5, 5], coatMat, { ref: [-1, 0, 0], over: 0.4, ...pinstripe });
m.taper('slv_lf', 'arm_l', Q([[-6.8, 22.5, -0.7], [-8.5, 23.3, -5.5]]), [4.2, 4.2], [5.8, 5.8], coatMat, { parts: 2, ref: [0, 1, 0], ...pinstripe });
m.bar('cuff_l', 'arm_l', P(-8.35, 23.22, -5.1), P(-8.7, 23.4, -6.15), [6, 6], coatMat, { ref: [0, 1, 0], ...cuffBand });
m.bar('shirt_l', 'arm_l', P(-8.65, 23.38, -5.95), P(-8.9, 23.52, -6.75), [4, 4], shirtCuff, { ref: [0, 1, 0] });

// Expressive dusky rose-crimson upturned welcoming hand with cleanly rooted black claws (ZERO LOOSE!)
m.taper('wrist_l', 'arm_l', Q([[-8.85, 23.5, -6.6], [-9.15, 23.75, -7.85]]), [2.4, 1.9], [2.6, 1.7], handMat, { parts: 2, ref: [0, 1, 0] });
m.bar('palm_l', 'arm_l', P(-9.1, 23.7, -7.65), P(-9.35, 24.15, -9.55), [4, 2], handMat, { ref: [0.15, 0.9, -0.4], over: 0.15 });
// Thumb rising proudly up-inward with sharp curved black nail (rooted inside tip)
m.taper('thumb_l', 'arm_l', Q([[-8.25, 23.95, -8.25], [-7.5, 25.1, -8.9], [-7.3, 26.15, -9.1]]), [1.15, 1.05], [0.5, 0.5], handMat, { parts: 2 });
m.taper('nail_tl', 'arm_l', Q([[-7.32, 25.85, -9.08], [-7.35, 26.95, -9.2]]), [0.5, 0.48], [0.18, 0.18], nailMat, { parts: 1 });
// Four slender gently curled fingers reaching forward-inward & curving up with sharp black pointed claws!
const lfings = [
  [-8.35, 24.3, -11.15, 25.4],
  [-8.95, 24.2, -11.55, 25.6],
  [-9.55, 24.1, -11.35, 25.3],
  [-10.15, 24.1, -10.75, 24.9],
];
lfings.forEach(([fx, midY, tipZ, tipY], fi) => {
  const rootX = -8.6 - fi * 0.46;
  const rootZ = -9.45;
  m.taper('fing_l' + fi, 'arm_l', Q([
    [rootX, 24.1, rootZ],
    [(rootX + fx) * 0.5, midY, (rootZ + tipZ) * 0.5],
    [fx, tipY, tipZ],
  ]), [0.92, 0.84], [0.44, 0.42], handMat, { parts: 2 });
  m.taper('nail_l' + fi, 'arm_l', Q([
    [fx, tipY - 0.25, tipZ + 0.25],
    [fx + 0.08, tipY + 0.65, tipZ - 0.55],
  ]), [0.44, 0.4], [0.16, 0.16], nailMat, { parts: 1 });
});

// Right arm (arm_r, x > 0): poised elegantly outward-downward in a stately usher gesture toward the violet door
m.joint('arm_r', 'body', P(5.4, 29.6, 0.0));
m.bar('slv_ru', 'arm_r', P(5.5, 29.6, 0.0), P(6.7, 22.0, -0.5), [5, 5], coatMat, { ref: [1, 0, 0], over: 0.4, ...pinstripe });
m.taper('slv_rf', 'arm_r', Q([[6.7, 22.1, -0.5], [7.8, 17.5, -4.1]]), [4.2, 4.2], [5.8, 5.8], coatMat, { parts: 2, ref: [0.6, 0.8, 0], ...pinstripe });
m.bar('cuff_r', 'arm_r', P(7.65, 17.8, -3.75), P(8.0, 16.9, -4.6), [6, 6], coatMat, { ref: [0.6, 0.8, 0], ...cuffBand });
m.bar('shirt_r', 'arm_r', P(7.9, 17.1, -4.45), P(8.2, 16.45, -5.15), [4, 4], shirtCuff, { ref: [0.6, 0.8, 0] });

// Poised dusky rose-crimson right hand with slender curled black-clawed fingers
m.taper('wrist_r', 'arm_r', Q([[8.1, 16.55, -5.0], [8.5, 15.85, -6.1]]), [2.5, 2.0], [2.6, 1.7], handMat, { parts: 2 });
m.bar('palm_r', 'arm_r', P(8.4, 15.95, -5.9), P(8.85, 14.8, -7.45), [4, 2], handMat, { ref: [0.5, 0.7, -0.5], over: 0.15 });
m.taper('thumb_r', 'arm_r', Q([[8.15, 15.45, -6.55], [7.4, 15.1, -7.65], [7.0, 14.55, -8.15]]), [1.1, 0.95], [0.46, 0.44], handMat, { parts: 2 });
m.taper('nail_tr', 'arm_r', Q([[7.12, 14.7, -8.0], [6.65, 14.05, -8.65]]), [0.46, 0.44], [0.16, 0.16], nailMat, { parts: 1 });
const rfings = [
  [8.45, 12.85, -8.55],
  [8.95, 12.45, -8.65],
  [9.45, 12.75, -8.35],
  [9.9,  13.35, -7.85],
];
rfings.forEach(([fx, tipY, tipZ], fi) => {
  const rootX = 8.45 + fi * 0.4;
  const rootZ = -7.25;
  m.taper('fing_r' + fi, 'arm_r', Q([
    [rootX, 14.9, rootZ],
    [(rootX + fx) * 0.5, (14.9 + tipY) * 0.5, (rootZ + tipZ) * 0.5 - 0.15],
    [fx, tipY, tipZ],
  ]), [0.9, 0.84], [0.42, 0.4], handMat, { parts: 2 });
  m.taper('nail_r' + fi, 'arm_r', Q([
    [fx, tipY + 0.25, tipZ + 0.18],
    [fx, tipY - 0.72, tipZ - 0.35],
  ]), [0.42, 0.4], [0.16, 0.16], nailMat, { parts: 1 });
});

module.exports = { doorman: m.done() };
