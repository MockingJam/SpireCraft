// Warlord's Shrine / Shade (STS2 event) - rebuilt from the STS2 painting, 2026-12-29.
// Read off the painting at 43 px tall (built at K = 1.1, ~47 model px, scaled back by sizes.js):
//   1. Snarling golden dragon-lion idol head with sculpted boxy jaws wide open showing sharp interlocking golden-ivory fangs,
//      raised snout nostril ridges, fierce steeply angled scowling brows, and blazing glowing pale gold-green eyes;
//   2. Dense overlapping pointed sunburst golden mane (14 sharp-tipped leaf-petal plates encircling the head with bronze-olive
//      crevice contrast);
//   3. Twin S-curved hooded segmented golden cobras rising behind the mane between the wings, open-mouthed with fangs and
//      curled tongues;
//   4. Two towering golden blade-wings standing up behind it in a dramatic V: gleaming gold angular leading blade-spars on
//      the inner edge with smooth straight-outlined translucent faceted burnt-orange/copper webbing sweeping outside to sharp tips;
//   5. Heavy crouched lion-dragon body, curved tail, and two massive segmented forelegs with thick 4-clawed golden paws
//      gripping over a craggy olive-grey stone altar inlaid with ancient bronze runes and three round glowing orbs
//      (yellow-green, cyan-blue, crimson-red);
//   6. Rendered as the Warlord's shade: translucent luminous pale gold-green idol & translucent amber webbing (`render: translucent`),
//      with full-bright glowing eyes and glowing shrine gems.
// Bones the animation moves: body, head, wing_l, wing_r, tail, tail_1 (all hanging on body).
'use strict';
const { model, solid, stripe3, fade3, mottle3, topLight } = require('../sculpt');

const K = 1.1;
const P = (x, y, z = 0) => [x * K, y * K, z * K];
const Q = pts => pts.map(q => P(...q));
const k = v => (Array.isArray(v) ? v.map(q => q * K) : v * K);
const ri = v => Math.max(1, Math.round(v * K));

// ---- materials: Warlord's spectral translucent pale gold-green shade with strong golden/bronze sculptural contrast
const shadeGold = solid(['#ffdf7e', '#eeb044', '#c47f2a', '#8a511c', '#542e12'], {
  y: [10 * K, 43 * K], grad: 1.7, start: 0.45, alpha: 214,
  paint: [
    mottle3(0.28, 5, 2),
    topLight(0.55),
    fade3('#ffeeb0', { at: p => p[1], from: 26 * K, to: 42 * K, amount: 0.22 }),
  ],
});
const shadeGoldDark = solid(['#dc9a3a', '#ad6c24', '#75431a', '#472610'], {
  y: [10 * K, 36 * K], grad: 1.65, start: 0.58, alpha: 220,
  paint: [mottle3(0.32, 4.5, 5), topLight(0.42)],
});
const cobraScale = solid(['#ffd873', '#df9c3a', '#a0622a', '#613618'], {
  y: [24 * K, 35 * K], grad: 1.4, start: 0.48, alpha: 218,
  paint: [
    mottle3(0.25, 3, 7),
    stripe3('#5a3214', { at: p => p[1], period: 1.55 * K, width: 0.38 * K, soft: 0.25 * K, amount: 0.65 }),
  ],
});
const bladeGold = solid(['#ffeaa0', '#f8c454', '#cf8a30', '#84501e'], {
  y: [18 * K, 44 * K], grad: 1.25, start: 0.35, alpha: 216,
  paint: [
    topLight(0.6),
    mottle3(0.22, 5, 3),
    fade3('#fff3c4', { at: p => p[1], from: 32 * K, to: 43 * K, amount: 0.38 }),
  ],
});
const wingWeb = solid(['#e4963c', '#ba6922', '#86461a', '#562d14'], {
  y: [19 * K, 42 * K], grad: 1.35, start: 0.48, alpha: 176,
  paint: [
    mottle3(0.32, 5.5, 8),
    stripe3('#462410', { at: p => p[1] * 0.58 - Math.abs(p[0]) * 0.48, period: 5.2 * K, width: 0.34 * K, soft: 0.42 * K, amount: 0.55 }),
    stripe3('#f4ba5e', { at: p => p[1] * 0.44 + Math.abs(p[0]) * 0.62, period: 6.8 * K, width: 0.3 * K, soft: 0.42 * K, amount: 0.34 }),
  ],
});
const mouthDark = solid(['#242c1e', '#141b12', '#0b100b'], {
  y: [17 * K, 33 * K], grad: 0.8, start: 0.6, alpha: 240,
});
const fangIvory = solid(['#f6f9c8', '#dae096', '#a4ae6a'], {
  y: [17 * K, 33 * K], grad: 0.9, start: 0.35, alpha: 240,
});
const eyeGlow = solid(['#faffd8', '#b8ff7a', '#64eb5c'], {
  glow: true, grad: 0.3, start: 0.1,
});
const stoneShrine = solid(['#acb286', '#8b926e', '#687158', '#485043', '#2f3631'], {
  y: [0, 15 * K], grad: 1.55, start: 0.52, alpha: 238,
  paint: [
    mottle3(0.45, 7, 4),
    topLight(0.58),
    fade3('#323a33', { at: p => p[1], from: 4 * K, to: 0, amount: 0.58 }),
  ],
});
const stoneTablet = solid(['#747a5f', '#5a604c', '#41473b', '#2b302a'], {
  y: [2 * K, 12 * K], grad: 1.2, start: 0.52, alpha: 244,
  paint: [mottle3(0.32, 4, 6), topLight(0.35)],
});
const gemGreen = solid(['#e4ff48', '#a8cc16', '#6c820c'], { glow: true, grad: 0.4, start: 0.25 });
const gemBlue = solid(['#80f6ff', '#18d0ff', '#0682bc'], { glow: true, grad: 0.4, start: 0.25 });
const gemRed = solid(['#ff784c', '#ee2816', '#98120a'], { glow: true, grad: 0.4, start: 0.25 });

// Smooth 4x4 round glowing jewel detail (clips only the 4 outermost corners -> crisp round orb, never a + cross!)
const makeRoundGem4 = (spec, bright, mid, rim) => (x, y, w, h) => {
  const corner = (x === 0 || x === w - 1) && (y === 0 || y === h - 1);
  if (corner) return '#272c27'; // dark carved stone socket corner
  if (x === 1 && y === 1) return spec; // glossy upper-left highlight
  if ((x === 1 || x === 2) && (y === 1 || y === 2)) return bright; // luminous glowing core
  if (y === h - 1 || x === w - 1) return rim; // lower-right shaded gem edge
  return mid;
};
const gemGreenDetail = makeRoundGem4('#fbffca', '#daf732', '#a6c412', '#64780b');
const gemBlueDetail = makeRoundGem4('#e0fdff', '#48eaff', '#12b6ed', '#076898');
const gemRedDetail = makeRoundGem4('#ffdac2', '#ff5434', '#de2012', '#840f08');

// Subtle incised ancient bronze-gold runes on the carved stone tablet
const runeTabletDetail = (x, y, w, h) => {
  const u = (x + 0.5) / w;
  const v = (y + 0.5) / h;
  if (v > 0.28 && v < 0.74) {
    if ((Math.abs(u - 0.18) < 0.04 && v > 0.34 && v < 0.68) || (Math.abs(v - 0.44) < 0.07 && u > 0.12 && u < 0.27)) return '#b89b44';
    if (Math.abs(u - 0.38) < 0.035 && v > 0.32 && v < 0.70) return '#a48738';
    if ((Math.abs(u - 0.57) < 0.035 && v > 0.30 && v < 0.68) || (Math.abs(v - 0.54) < 0.06 && u > 0.52 && u < 0.64)) return '#b89b44';
    if (Math.abs(u - 0.78) < 0.04 && v > 0.34 && v < 0.66) return '#c2a54c';
  }
  return null;
};

const m = model();

// ============================= BODY & CRAGGY STONE SHRINE PEDESTAL =============================
m.joint('body', null, P(0, 14, 0));

// Main craggy carved stone altar base resting solidly on y = 0
m.box('body', P(-10.0, 0, -8.5), [ri(20.0), ri(10.5), ri(16.0)], stoneShrine);
m.box('body', P(-8.2, 10.0, -7.2), [ri(16.4), ri(2.6), ri(13.6)], stoneShrine);
// Craggy angled rock shoulders flanking the pedestal
m.tilt('rock_fl_l', 'body', P(-10.4, 5.8, -5.0), [ri(5.6), ri(10.4), ri(7.4)], [8, 22, -16], stoneShrine);
m.tilt('rock_fl_r', 'body', P(10.4, 5.8, -5.0), [ri(5.6), ri(10.4), ri(7.4)], [8, -22, 16], stoneShrine);
m.tilt('rock_bk_l', 'body', P(-8.6, 6.2, 6.4), [ri(6.4), ri(11.2), ri(6.2)], [-12, -18, -14], stoneShrine);
m.tilt('rock_bk_r', 'body', P(8.6, 6.2, 6.4), [ri(6.4), ri(11.2), ri(6.2)], [-12, 18, 14], stoneShrine);
m.tilt('rock_bk_c', 'body', P(0, 5.6, 7.8), [ri(11.5), ri(10.5), ri(4.6)], [-16, 0, 0], stoneShrine);

// Sloped front carved stone altar face with incised rune tablet & three round 4x4 glowing shrine orbs
m.tilt('altar_slope', 'body', P(0, 5.8, -9.4), [ri(13.6), ri(11.2), ri(3.4)], [-22, 0, 0], stoneShrine);
m.tilt('rune_tablet', 'body', P(0, 8.3, -10.3), [ri(9.8), ri(4.2), ri(1.2)], [-22, 0, 0], stoneTablet, { detail: { north: runeTabletDetail } });
[[-3.6, gemGreen, gemGreenDetail, 'g'], [0.0, gemBlue, gemBlueDetail, 'b'], [3.6, gemRed, gemRedDetail, 'r']].forEach(([gx, gmat, gdet, tag]) => {
  m.tilt('sock_' + tag, 'body', P(gx, 3.8, -12.05), [ri(3.2), ri(3.2), ri(1.1)], [-22, 0, 0], stoneTablet);
  m.tilt('gem_' + tag, 'body', P(gx, 3.85, -12.45), [4, 4, 2], [-22, 0, 0], gmat, { inflate: -0.42, detail: { north: gdet } });
});

// ============================= CROUCHED DRAGON-LION IDOL BODY & HAUNCHES =============================
m.box('body', P(-5.8, 12.2, -5.0), [ri(11.6), ri(8.8), ri(9.5)], shadeGold);
m.tilt('chest_arch', 'body', P(0, 17.6, -4.8), [ri(10.4), ri(6.4), ri(4.2)], [14, 0, 0], shadeGold);
m.tilt('back_ridge', 'body', P(0, 19.6, 2.2), [ri(8.6), ri(5.2), ri(7.4)], [-16, 0, 0], shadeGoldDark);
m.tilt('haunch_l', 'body', P(-4.8, 14.8, 4.4), [ri(4.4), ri(6.2), ri(5.6)], [-10, 14, -8], shadeGoldDark);
m.tilt('haunch_r', 'body', P(4.8, 14.8, 4.4), [ri(4.4), ri(6.2), ri(5.6)], [-10, -14, 8], shadeGoldDark);

// Sculpted curved dragon-lion tail anchored solidly inside the hindquarters
m.chain('tail', 'body', Q([[0, 15.2, 4.2], [0, 15.8, 8.6], [0.8, 19.8, 11.2], [1.6, 24.0, 10.6]]), [[ri(2.6), ri(2.6)], [ri(2.1), ri(2.1)], [ri(1.5), ri(1.5)]], shadeGold);
m.taper('tail_tuft', 'tail_1', Q([[1.4, 23.4, 10.8], [2.0, 26.4, 9.8], [2.2, 28.4, 8.5]]), k([2.4, 2.2]), k([0.38, 0.38]), bladeGold, { parts: 3 });

// ============================= MASSIVE SEGMENTED FORELEGS & HEAVY 4-CLAWED PAWS =============================
m.taper('foreleg_l_sh', 'body', Q([[-6.6, 19.8, -1.6], [-7.8, 16.4, -3.2], [-6.1, 13.8, -5.8]]), k([4.6, 4.6]), k([3.7, 3.6]), shadeGold, { parts: 3 });
m.taper('foreleg_l_arm', 'body', Q([[-6.1, 13.8, -5.8], [-4.3, 13.7, -8.5]]), k([3.9, 3.6]), k([4.8, 3.1]), shadeGold, { parts: 2, ref: [0, 1, 0] });
m.tilt('paw_l_base', 'body', P(-4.1, 13.3, -9.0), [ri(6.0), ri(2.8), ri(3.6)], [14, 8, 0], bladeGold);
[[-6.2, -9.2, -11.0], [-4.8, -9.5, -11.5], [-3.3, -9.6, -11.6], [-1.9, -9.4, -11.2]].forEach(([tx, z0, z1], i) => {
  m.taper('claw_l' + i, 'body', Q([[tx, 13.4, z0], [tx - 0.1, 11.7, z1], [tx - 0.15, 9.6, z1 - 0.35]]), k([1.5, 1.55]), k([0.34, 0.4]), i % 2 ? shadeGoldDark : shadeGold, { parts: 3, ref: [0, 0.4, -1] });
});

// ============================= SNARLING DRAGON-LION HEAD, POINTED SUNBURST MANE & HOODED COBRAS =============================
m.joint('head', 'body', P(0, 21.0, -3.0));

// Solid core skull & darker bronze-olive mane collar backing
m.box('head', P(-4.4, 19.6, -7.8), [ri(8.8), ri(6.8), ri(6.8)], shadeGold);
m.box('head', P(-5.0, 19.0, -6.4), [ri(10.0), ri(7.8), ri(4.2)], shadeGoldDark);

// BLAZING GLOWING SPECTRAL EYES under steeply angled fierce scowling V-brows!
// (rz > 0 tips the +x end down, so +16 on left and -16 on right angles the inner brows fiercely downward!)
m.tilt('socket_l', 'head', P(-2.85, 24.0, -9.2), [ri(2.8), ri(1.8), ri(1.3)], [2, 16, 14], mouthDark);
m.tilt('socket_r', 'head', P(2.85, 24.0, -9.2), [ri(2.8), ri(1.8), ri(1.3)], [2, -16, -14], mouthDark);
m.tilt('eye_l', 'head', P(-2.85, 23.95, -9.75), [ri(2.0), ri(1.0), ri(0.9)], [2, 16, 14], eyeGlow);
m.tilt('eye_r', 'head', P(2.85, 23.95, -9.75), [ri(2.0), ri(1.0), ri(0.9)], [2, -16, -14], eyeGlow);
m.tilt('brow_l', 'head', P(-2.95, 25.35, -9.1), [ri(3.5), ri(1.2), ri(2.5)], [12, 16, 18], bladeGold);
m.tilt('brow_r', 'head', P(2.95, 25.35, -9.1), [ri(3.5), ri(1.2), ri(2.5)], [12, -16, -18], bladeGold);

// Sleek sculpted dragon-lion upper snout, curled upper lip, and double nostril ridge
m.box('head', P(-3.4, 21.4, -13.2), [ri(6.8), ri(2.3), ri(5.8)], shadeGold);
m.tilt('snout_bridge', 'head', P(0, 23.9, -10.8), [ri(4.0), ri(1.4), ri(5.4)], [12, 0, 0], bladeGold);
m.box('head', P(-3.7, 21.5, -13.5), [ri(7.4), ri(1.3), ri(2.1)], bladeGold);
m.tilt('nostril_l', 'head', P(-2.0, 23.1, -13.0), [ri(1.5), ri(1.1), ri(2.0)], [10, 8, 0], shadeGoldDark);
m.tilt('nostril_r', 'head', P(2.0, 23.1, -13.0), [ri(1.5), ri(1.1), ri(2.0)], [10, -8, 0], shadeGoldDark);

// Cavernous dark snarling mouth interior + angled square lower jaw & chiseled chin
m.box('head', P(-3.0, 18.8, -12.0), [ri(6.0), ri(2.7), ri(4.8)], mouthDark);
m.tilt('lower_jaw', 'head', P(0, 18.3, -10.3), [ri(6.6), ri(1.5), ri(5.8)], [11, 0, 0], shadeGold);
m.tilt('chin_plate', 'head', P(0, 17.6, -12.7), [ri(5.6), ri(1.3), ri(1.9)], [16, 0, 0], bladeGold);

// Sharp interlocking golden-ivory fangs
[[-2.85, -12.7], [-1.35, -13.15], [0.0, -13.25], [1.35, -13.15], [2.85, -12.7]].forEach(([fx, fz], i) => {
  const big = i === 0 || i === 4;
  m.taper('ufang_' + i, 'head', Q([[fx, 21.7, fz], [fx, big ? 19.6 : 20.4, fz - 0.1]]), k([big ? 0.95 : 0.68, 0.75]), k([0.22, 0.22]), fangIvory, { parts: 2 });
});
[[-2.65, -12.25], [-1.05, -12.75], [1.05, -12.75], [2.65, -12.25]].forEach(([fx, fz], i) => {
  const big = i === 0 || i === 3;
  m.taper('lfang_' + i, 'head', Q([[fx, 18.4, fz], [fx, big ? 20.3 : 19.6, fz - 0.1]]), k([big ? 0.9 : 0.65, 0.72]), k([0.22, 0.22]), fangIvory, { parts: 2 });
});

// DENSE OVERLAPPING POINTED SUNBURST LION MANE (tighter overlap, sharper golden leaf tips)
const maneAngles = [0, 26, -26, 52, -52, 78, -78, 104, -104, 130, -130, 156, -156, 180];
maneAngles.forEach((deg, i) => {
  const a = deg * Math.PI / 180;
  const sx = Math.sin(a), cy = Math.cos(a);
  const rIn = deg === 180 ? 3.2 : 4.0;
  const rOut = Math.abs(deg) > 135 ? 7.3 : Math.abs(deg) < 40 ? 9.3 : 9.8;
  const zRoot = -5.5 + Math.abs(sx) * 1.4;
  const zTip = -4.1 + Math.abs(sx) * 2.0 - (cy > 0 ? 0.5 : -0.7);
  const mat = i % 2 === 0 ? bladeGold : shadeGoldDark;
  m.taper('mane_' + i, 'head', Q([
    [sx * rIn, 22.0 + cy * rIn, zRoot],
    [sx * (rIn + rOut) * 0.54, 22.0 + cy * (rIn + rOut) * 0.54, (zRoot + zTip) * 0.5],
    [sx * rOut, 22.0 + cy * rOut, zTip],
  ]), k([4.4, 1.55]), k([0.16, 0.26]), mat, { parts: 4, ref: [0, 0, -1], ease: 1.35 });
});
[-45, 0, 45].forEach((deg, i) => {
  const a = deg * Math.PI / 180;
  m.taper('mane_bk_' + i, 'head', Q([[Math.sin(a) * 3.0, 22.8 + Math.cos(a) * 2.6, -1.6], [Math.sin(a) * 5.8, 25.0 + Math.cos(a) * 4.6, 2.2]]), k([4.0, 1.6]), k([0.32, 0.38]), shadeGoldDark, { parts: 3, ease: 1.25 });
});

// Twin S-curved HOODED SEGMENTED golden cobras rising proudly behind the upper mane!
const buildCobra = (tag, s) => {
  m.taper('cobra_neck_' + tag, 'head', Q([
    [s * 2.7, 24.4, -2.5],
    [s * 4.1, 28.0, -1.7],
    [s * 4.0, 31.6, -2.3],
    [s * 3.5, 33.8, -3.7],
  ]), k([2.5, 2.4]), k([1.8, 1.8]), cobraScale, { parts: 4 });
  m.tilt('cobra_hood_' + tag, 'head', P(s * 3.6, 33.0, -3.2), [ri(3.6), ri(2.8), ri(1.0)], [16, -s * 14, 0], shadeGoldDark);
  m.taper('cobra_up_' + tag, 'head', Q([[s * 3.5, 34.0, -3.6], [s * 3.5, 33.1, -6.5]]), k([2.6, 1.6]), k([1.1, 0.85]), bladeGold, { parts: 2, ref: [0, 1, 0] });
  m.tilt('cobra_mouth_' + tag, 'head', P(s * 3.5, 32.3, -4.8), [ri(1.8), ri(1.4), ri(1.8)], [16, -s * 10, 0], mouthDark);
  m.taper('cobra_fang_' + tag, 'head', Q([[s * 3.5, 33.2, -5.8], [s * 3.5, 32.1, -6.0]]), k([0.6, 0.6]), k([0.2, 0.2]), fangIvory, { parts: 1 });
  m.taper('cobra_lo_' + tag, 'head', Q([[s * 3.5, 32.1, -3.9], [s * 3.5, 30.8, -5.8]]), k([2.0, 1.0]), k([0.85, 0.55]), shadeGoldDark, { parts: 2, ref: [0, 1, 0] });
  m.taper('cobra_tng_' + tag, 'head', Q([[s * 3.5, 31.6, -5.4], [s * 3.6, 29.8, -6.5], [s * 3.5, 28.4, -5.7]]), k([0.8, 0.45]), k([0.26, 0.26]), bladeGold, { parts: 2 });
};
buildCobra('l', -1);
buildCobra('r', 1);

// ============================= TWO TOWERING V-SWEPT GOLDEN BLADE-WINGS WITH CRISP STRAIGHT-EDGED WEBBING =============================
m.joint('wing_l', 'body', P(-5.4, 21.6, 2.5));

// Inner leading gleaming golden sword-blade spar with crisp angular dragon-wing elbow bend
m.taper('wspar_l_lo', 'wing_l', Q([[-5.4, 21.6, 2.5], [-8.0, 25.4, 3.0], [-8.9, 30.6, 3.6]]), k([2.3, 2.5]), k([2.2, 2.7]), bladeGold, { parts: 3, ref: [0, 0, 1] });
m.taper('wspar_l_hi', 'wing_l', Q([[-8.8, 30.2, 3.6], [-12.5, 36.8, 4.3], [-16.4, 43.4, 5.1]]), k([2.3, 2.7]), k([0.38, 0.55]), bladeGold, { parts: 4, ref: [0, 0, 1], ease: 1.5 });

// Smooth outer translucent burnt-orange faceted wing webbing + straight-edged outer contour rim (zero staircase!)
m.taper('wweb_l_a', 'wing_l', Q([[-7.5, 22.0, 3.1], [-11.5, 30.0, 4.1], [-16.3, 43.2, 5.2]]), k([4.8, 1.0]), k([0.4, 0.35]), wingWeb, { parts: 5, ref: [-0.2, 0, 1], ease: 1.25, curve: false });
m.taper('wweb_l_b', 'wing_l', Q([[-9.6, 21.8, 3.6], [-14.2, 28.6, 4.5], [-16.3, 42.0, 5.2]]), k([4.4, 0.9]), k([0.38, 0.32]), wingWeb, { parts: 4, ref: [-0.28, 0, 1], ease: 1.25, curve: false });
// Straight-edged outer wing rim lying flush along the slanting outer contour up to the sharp tip!
m.taper('wweb_l_rim', 'wing_l', Q([[-14.8, 23.6, 4.6], [-16.3, 29.5, 4.9], [-16.4, 43.1, 5.25]]), k([1.3, 0.9]), k([0.35, 0.35]), wingWeb, { parts: 2, ref: [-0.28, 0, 1], curve: false });
// Lower golden-bronze wing-base border tucking cleanly into the back shoulder
m.taper('wweb_l_base', 'wing_l', Q([[-6.6, 21.4, 2.9], [-11.4, 20.8, 3.9], [-14.8, 23.6, 4.6]]), k([2.6, 1.0]), k([0.6, 0.45]), shadeGoldDark, { parts: 3, ref: [0, 0, 1] });

// Mirror left foreleg, claws, and towering blade-wing cleanly to right side (_l -> _r)
m.mirror(/^(foreleg_l|paw_l|claw_l|wing_l)/);

module.exports = { warlord: m.done({ render: 'translucent' }) };
