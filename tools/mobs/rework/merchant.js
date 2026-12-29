// The Merchant (STS / STS2 Shopkeeper NPC) - rebuilt from scene/merchant.png and scene/merchant_2.png (Round 2).
// Built at K = 1.45 (~39.5 px tall, 1.6 blocks in-game via sizes.js, ground y = 0, facing -z, viewer's left = x < 0):
//   1. Voluminous royal-blue blanket-cloak sitting cross-legged with wide rounded arched sleeve hems over both arms,
//      a delicate thin violet rim glint strictly along the upper shoulder ridges, diagonal front drapes, and a curved
//      7-panel back draping smoothly onto the rug;
//   2. Smooth rounded royal-blue hood (highest above the ears, sloping down smoothly to the brow in front, narrower
//      toward the chin, running continuously into the drooping pointed 'hood_tip') with a thin 2.1 px cloth rim and
//      dark void showing ONLY below the mask between chin and collar;
//   3. Sculpted 3D egg-oval cream-ivory mask (m.ball cut: 3) standing ~1.3 px in front of the thin rim and covering
//      its inner edge across the top and sides, painted with two clean chasing commas: a curved coral-red arch from
//      left up over the top tapering right, and a curved pointed sage-teal comma from right sweeping to lower middle;
//   4. Pale icy-cyan cross-legged legs & bare foot beneath the cloak, with both slender pale-cyan forearms emerging in
//      one unbroken piece from under the wide round sleeve hems and drooping into long tapering spidery fingers;
//   5. Worn olive-forest green rug (42 x 32 px) with curled front-left corner, staggered mustard-yellow polka dots
//      across the right half, orange 'FOR SALE' side tab, fanned red '%' tags, tagger gun, snips, and wooden awl.
// Colours sampled from scene/merchant_2.png and scene/merchant.png:
//   - Cloak:   lit #3f70c6, mid #2d57a6, shadow #1f3f7e, deep #132856 (thin violet shoulder rim #8e78cc)
//   - Void:    #0a1830 -> #050c1a
//   - Mask:    cream #efe8d0 -> #dcd5bc -> #c5bca1, red arch #d46e6a, teal comma #7ab2ac
//   - Skin:    pale icy cyan #97dce9 -> #7ec7d9 -> #64b0c5 -> #4c94ab
//   - Rug:     olive green #627d52 -> #556f47 -> #405636, mustard-yellow dots #b4be52
//   - Wares:   tags #b25645 (% #cdd668), 'FOR SALE' #d6a168, tag gun #58707b, awl wood #8e7b58
// Bones required by SpireMobModel.merchant(): body, head, hood_tip (plus stationary ground root 'rug').
const { model, solid, stripe3, mottle3, topLight } = require('../sculpt');

const MX = -2.0;
const MASK_CY = 31.3;

// ---- materials
const cloak = solid(['#3f70c6', '#325cb2', '#264a95', '#1b3775', '#122553'], {
  y: [1, 40], grad: 1.5, start: 0.7,
  paint: [
    mottle3(0.35, 6, 3),
    topLight(0.32),
    stripe3('#162c60', { at: p => (p[0] - MX) * 0.65 + p[1] * 0.52, period: 6.4, width: 1.4, soft: 1.8, amount: 0.34, where: p => p[1] < 24 }),
    // Delicate thin violet rim glint strictly along the outer upper shoulder silhouette ridge (zero chest patches or side squares!)
    (p, n) => {
      const ax = Math.abs(p[0] - MX);
      if (p[1] > 17.5 && p[1] < 23.2 && ax > 6.0 && ax < 9.2 && Math.abs(p[2] + 1.0) < 1.4 && n[2] < -0.15 && n[1] > 0.1) {
        return { color: '#7872c6', t: 0.42 };
      }
      return 0;
    },
  ],
});
const hoodVoid = solid(['#0b1a34', '#071225', '#040b18'], { y: [18, 36], grad: 1.0, start: 0.5 });
const skin = solid(['#97dce9', '#7ec7d9', '#64b0c5', '#4c94ab', '#38768c'], {
  y: [1, 14], grad: 1.3, start: 0.62,
  paint: [mottle3(0.26, 5, 7), topLight(0.38)],
});

// Smooth cream backing for the 3D oval mask rim (brightened on underside so chin edge stays warm ivory)
const maskRimMat = solid(['#ebe4cc', '#dcd5bc', '#cac1a6', '#b7ae93'], {
  y: [25, 37], grad: 0.75, start: 0.35,
  paint: [mottle3(0.08, 5, 2), (p, n) => (n[1] < -0.25 ? -1.1 : 0)],
});

// Crisp flat 10 x 12 oval front face with two clean chasing commas (red arch + pointed teal comma, zero bevel seams!)
const maskFaceMat = solid(['#f2ebd4', '#e6dfc7', '#d6cdb2', '#c4bba0'], {
  y: [25, 37], grad: 0.8, start: 0.32,
  paint: [
    mottle3(0.08, 5, 2),
    (p) => {
      const u = (p[0] - MX) / 4.8;          // -1 left .. +1 right across 10 px oval
      const v = (MASK_CY - p[1]) / 5.8;     // -1 top  .. +1 bottom across 12 px oval
      const r = Math.hypot(u, v);
      if (r > 0.90) return { color: '#cfc6ab', t: 0.55 }; // soft curved porcelain rim shading

      let ang = Math.atan2(v, u) * 180 / Math.PI;
      if (ang < 0) ang += 360;

      // 1) CORAL-RED ARCH: starts cleanly at mid-left (162 deg), runs up over top, tapers smoothly to a point at upper-right (316 deg)!
      if (ang >= 158 && ang <= 320) {
        const s = (ang - 158) / (320 - 158);
        const rMid = 0.67 - 0.05 * s;
        const halfW = 0.21 * Math.sin(Math.PI * Math.pow(s, 0.78));
        const d = Math.abs(r - rMid);
        if (d < halfW) {
          return { color: d < halfW * 0.6 ? '#d6706c' : '#be5c58', t: 0.96 };
        }
      }

      // 2) SAGE-TEAL COMMA: starts cleanly at right edge (-18 deg), swells smoothly down-right & sweeps to a pointed end at lower-middle (122 deg)!
      const tAng = ang >= 325 ? ang - 360 : ang;
      if (tAng >= -20 && tAng <= 126) {
        const s = (tAng + 20) / (126 + 20);
        const rMid = 0.67 - 0.14 * Math.sin(Math.PI * Math.pow(s, 0.88)) + 0.05 * s;
        const halfW = 0.25 * Math.sin(Math.PI * Math.pow(s, 0.85));
        const d = Math.abs(r - rMid);
        if (d < halfW) {
          if (u < 0.06 && v > 0.14 && v < 0.48 && r < 0.48) return 0; // crisp inner comma curve
          return { color: d < halfW * 0.6 ? '#7eb6b0' : '#639791', t: 0.96 };
        }
      }
      return 0;
    },
  ],
});

// Olive-green woven rug with crisp staggered mustard-yellow polka dots across the RIGHT HALF (x > 1.2)
const rugMat = solid(['#627d52', '#556f47', '#485f3c', '#3b4f31'], {
  y: [0, 2], grad: 0.85, start: 0.5,
  paint: [
    mottle3(0.34, 8, 5),
    (p, n) => {
      if (n[1] < 0.5) return 0;
      if (Math.abs(p[0]) > 19.8 || Math.abs(p[2]) > 14.8) return 0.7;
      if (p[0] > 1.2 && p[0] < 19.4 && Math.abs(p[2]) < 14.2) {
        const sx = 4.2, sz = 3.6;
        const row = Math.round(p[2] / sz);
        const cx = Math.round((p[0] - (row & 1) * (sx * 0.5)) / sx) * sx + (row & 1) * (sx * 0.5);
        const cz = row * sz;
        if (cx > 1.8 && cx < 19.0 && Math.abs(cz) < 13.8) {
          const d = Math.hypot(p[0] - cx, p[2] - cz);
          if (d < 1.38) return { color: '#b4be52', t: d < 1.05 ? 0.96 : 0.6 };
        }
      }
      return 0;
    },
  ],
});
const tagRed = solid(['#b25645', '#994537', '#7c352a'], { y: [1, 3], grad: 0.65, start: 0.5 });
const forSaleM = solid(['#d6a168', '#be8b54', '#9e703f'], { y: [0, 2], grad: 0.6, start: 0.5 });
const gunGrey = solid(['#657e89', '#516772', '#3d4f59', '#2a3840'], { y: [1, 4], grad: 1.0, start: 0.5, paint: mottle3(0.28, 4, 3) });
const gunDark = solid(['#2e3a42', '#1d262c'], { y: [1, 4], grad: 0.6, start: 0.5 });
const steel = solid(['#bccad0', '#96a6ae', '#6f7f88'], { y: [1, 3], grad: 0.8, start: 0.5 });
const bronze = solid(['#927a54', '#756140', '#59482e'], { y: [1, 3], grad: 0.8, start: 0.5 });
const awlWood = solid(['#8e7b58', '#756447', '#5a4d34'], { y: [1, 4], grad: 1.0, start: 0.5, paint: mottle3(0.28, 3, 9) });

const pctDetail = (x, y) => {
  if ((x === 1 && y === 1) || (x === 2 && y === 3)) return '#cdd668';
  if ((x === 2 && y === 1) || (x === 1 && y === 2) || (x === 2 && y === 2) || (x === 1 && y === 3)) {
    return (x + y === 3) ? '#bfc85a' : null;
  }
  return null;
};
const forSaleDetail = (x, y) => ((x === 1 || x === 2) && (y === 1 || y === 2) ? '#5e3c20' : null);

const m = model();

// ================================================================ 1. OLIVE-GREEN POLKA-DOT RUG & SHOP WARES (GROUND ROOT)
m.joint('rug', null, [0, 0, 0]);
m.box('rug', [-21, 0, -16], [42, 1, 32], rugMat);
m.tilt('rug_curl', 'rug', [-19.8, 1.3, -14.6], [4, 1, 4], [-26, 18, -24], rugMat);
m.tilt('for_sale', 'rug', [22.2, 0.6, -2.0], [3, 1, 4], [0, -10, 0], forSaleM, { detail: { up: forSaleDetail } });

m.tilt('tag_1', 'rug', [-17.0, 1.4, -3.2], [4, 1, 5], [0, 28, 0], tagRed, { detail: { up: pctDetail } });
m.tilt('tag_2', 'rug', [-15.6, 1.7, -5.0], [4, 1, 5], [0, 14, 0], tagRed, { detail: { up: pctDetail } });
m.tilt('tag_3', 'rug', [-13.6, 1.4, -7.8], [4, 1, 5], [0, -24, 0], tagRed, { detail: { up: pctDetail } });

m.tilt('gun_body', 'rug', [-15.6, 2.0, 8.2], [5, 2, 7], [0, -32, 0], gunGrey);
m.tilt('gun_grip', 'rug', [-17.0, 2.0, 11.8], [4, 2, 4], [0, -12, 0], gunGrey);
m.taper('gun_noz', 'rug', [[-13.6, 1.8, 5.8], [-11.4, 1.5, 3.8]], [1.6, 1.4], [0.9, 0.9], gunDark, { parts: 2 });

m.taper('snip_b1', 'rug', [[15.2, 1.4, 9.8], [12.4, 1.4, 12.0]], [1.1, 0.6], [0.3, 0.3], steel, { parts: 2 });
m.taper('snip_b2', 'rug', [[15.6, 1.4, 9.4], [13.2, 1.4, 12.8]], [1.1, 0.6], [0.3, 0.3], steel, { parts: 2 });
m.taper('snip_h1', 'rug', [[15.2, 1.4, 9.8], [18.0, 1.4, 7.4]], [1.0, 0.7], [0.9, 0.7], bronze, { parts: 2 });
m.taper('snip_h2', 'rug', [[15.6, 1.4, 9.4], [18.6, 1.4, 8.0]], [1.0, 0.7], [0.9, 0.7], bronze, { parts: 2 });

m.taper('awl_h', 'rug', [[13.2, 1.9, -12.6], [15.0, 1.8, -10.8], [16.4, 1.5, -9.4]], [3.4, 2.6], [1.5, 1.4], awlWood, { parts: 3 });
m.taper('awl_pt', 'rug', [[16.2, 1.4, -9.6], [19.0, 1.2, -6.6]], [0.85, 0.8], [0.22, 0.22], steel, { parts: 3 });

// ================================================================ 2. SEATED ROYAL-BLUE CLOAK BODY & WIDE ROUND SLEEVE HEMS
m.joint('body', null, [MX, 1.0, 0]);

m.taper('cloak_core', 'body', [
  [MX, 1.2, 1.4], [MX, 8.8, 1.2], [MX, 17.5, 0.8], [MX, 23.6, 0.5],
], [18.5, 13.0], [11.6, 9.4], cloak, { parts: 4, ease: 1.05 });

m.taper('sh_l', 'body', [[MX - 4.4, 22.8, -0.2], [MX - 8.2, 16.5, -1.6], [MX - 10.8, 8.4, -2.6], [MX - 11.4, 2.0, -3.2]], [5.4, 8.4], [6.6, 10.6], cloak, { parts: 4 });
m.taper('sh_r', 'body', [[MX + 4.4, 22.8, -0.2], [MX + 8.2, 16.5, -1.6], [MX + 10.8, 8.4, -2.6], [MX + 11.4, 2.0, -3.2]], [5.4, 8.4], [6.6, 10.6], cloak, { parts: 4 });

// Heavy diagonal chest blanket folds kept cleanly ABOVE/BEHIND the emerging pale-cyan forearms
m.bar('drape_l', 'body', [MX - 6.0, 21.8, -3.4], [MX - 10.6, 6.4, -6.0], [7, 2], cloak, { ref: [-0.36, 0.1, -0.93] });
m.bar('drape_c1', 'body', [MX - 4.2, 21.4, -4.2], [MX + 1.4, 6.2, -6.8], [9, 2], cloak, { ref: [-0.14, 0.14, -0.98] });
m.bar('drape_c2', 'body', [MX + 4.8, 21.6, -3.8], [MX - 2.6, 6.4, -6.4], [9, 2], cloak, { ref: [0.18, 0.14, -0.97] });
m.bar('drape_r', 'body', [MX + 6.2, 21.8, -3.2], [MX + 11.0, 5.4, -5.6], [7, 2], cloak, { ref: [0.36, 0.1, -0.93] });

// WIDE ROUND ARCHED SLEEVE HEMS overhanging each emerging cyan arm (with dark sleeve interiors!)
m.taper('slv_hem_l', 'body', [
  [MX - 12.2, 4.4, -6.0], [MX - 11.6, 9.0, -7.3], [MX - 8.6, 11.0, -8.0], [MX - 5.2, 8.6, -7.4],
], [2.7, 2.8], [2.5, 2.6], cloak, { parts: 4 });
m.box('body', [MX - 10.6, 5.2, -7.2], [4, 4, 3], hoodVoid);

m.taper('slv_hem_r', 'body', [
  [MX + 12.0, 4.2, -5.8], [MX + 10.8, 9.4, -7.3], [MX + 6.8, 11.4, -8.4], [MX + 2.6, 9.4, -7.8],
], [2.7, 2.8], [2.5, 2.6], cloak, { parts: 4 });
m.box('body', [MX + 3.6, 5.6, -7.6], [6, 4, 3], hoodVoid);

// Smooth 7-panel curved BACK & FLANK cloak draping seamlessly onto the rug behind him
const backAngles = [-78, -52, -26, 0, 26, 52, 78];
backAngles.forEach((deg, i) => {
  const rad = deg * Math.PI / 180, sx = Math.sin(rad), cz = Math.cos(rad);
  m.bar('back_' + i, 'body',
    [MX + sx * 6.4, 22.8 - Math.abs(sx) * 2.0, 1.4 + cz * 4.4],
    [MX + sx * 12.0, 1.3, 1.0 + cz * 9.8],
    [7, 2], cloak, { ref: [sx * 0.95, 0.22, cz * 0.95] });
});

// ================================================================ 3. PALE ICY-CYAN CROSS-LEGGED LEGS & CLEAN UNBROKEN DROOPING ARMS
m.box('body', [MX - 8, 1.2, -6.8], [16, 5, 4], hoodVoid);

m.taper('c_leg_l', 'body', [
  [MX - 7.8, 5.2, -4.8], [MX - 9.2, 4.8, -7.4], [MX - 4.8, 3.6, -9.2], [MX + 1.6, 3.0, -9.0],
], [4.2, 3.8], [2.8, 2.6], skin, { parts: 5 });
m.taper('c_leg_r', 'body', [
  [MX + 7.8, 5.2, -4.8], [MX + 9.2, 4.6, -7.2], [MX + 4.0, 3.4, -9.6], [MX - 2.0, 3.8, -9.8],
], [4.2, 3.8], [2.8, 2.6], skin, { parts: 5 });
m.tilt('c_foot', 'body', [MX - 3.2, 4.0, -10.1], [4, 2, 3], [0, -14, 8], skin);

// --- Right arm & hand (viewer's left): emerges cleanly from under slv_hem_l onto right knee
m.taper('arm_l', 'body', [
  [MX - 8.2, 8.6, -6.4], [MX - 8.8, 7.6, -8.4], [MX - 8.8, 6.4, -9.9], [MX - 8.8, 5.4, -10.5],
], [2.7, 2.4], [2.4, 1.4], skin, { parts: 4 });
[[-1.0, -0.25, 3.9], [-0.35, -0.45, 4.6], [0.35, -0.4, 4.3], [1.0, -0.15, 3.5]].forEach(([dx, dz, lenY], i) => {
  m.taper('lf_' + i, 'body', [
    [MX - 8.8 + dx, 5.3, -10.6 + dz],
    [MX - 9.0 + dx * 1.15, 5.3 - lenY * 0.45, -11.2 + dz],
    [MX - 8.9 + dx * 1.2, 5.3 - lenY * 0.8, -10.9 + dz],
    [MX - 8.7 + dx * 1.15, 5.3 - lenY, -10.4 + dz],
  ], [0.75, 0.7], [0.22, 0.22], skin, { parts: 3 });
});
m.taper('l_thumb', 'body', [[MX - 7.6, 6.0, -10.1], [MX - 6.7, 4.8, -10.5], [MX - 6.6, 3.6, -10.1]], [0.75, 0.7], [0.24, 0.24], skin, { parts: 2 });

// --- Left arm & hand (viewer's right): emerges IN ONE UNBROKEN PIECE cleanly from UNDER slv_hem_r
m.taper('arm_r', 'body', [
  [MX + 6.4, 8.4, -6.8], [MX + 4.0, 7.8, -8.6], [MX + 1.4, 6.8, -10.4], [MX - 0.1, 5.5, -11.2],
], [2.8, 2.5], [2.4, 1.4], skin, { parts: 4 });
[[-1.0, -0.2, 4.1], [-0.35, -0.45, 4.8], [0.35, -0.4, 4.5], [1.0, -0.15, 3.7]].forEach(([dx, dz, lenY], i) => {
  m.taper('rf_' + i, 'body', [
    [MX - 0.1 + dx, 5.4, -11.3 + dz],
    [MX - 0.3 + dx * 1.15, 5.4 - lenY * 0.45, -11.9 + dz],
    [MX - 0.35 + dx * 1.15, 5.4 - lenY * 0.8, -11.6 + dz],
    [MX - 0.2 + dx * 1.1, 5.4 - lenY, -11.1 + dz],
  ], [0.75, 0.7], [0.22, 0.22], skin, { parts: 3 });
});
m.taper('r_thumb', 'body', [[MX + 1.1, 6.0, -10.9], [MX + 1.9, 4.8, -11.2], [MX + 2.0, 3.6, -10.8]], [0.75, 0.7], [0.24, 0.24], skin, { parts: 2 });

// ================================================================ 4. ROUNDED ORGANIC HOOD, THIN CLOTH RIM, EGG-OVAL 3D MASK & HOOD_TIP
m.joint('head', 'body', [MX, 22.8, -0.2]);

// Smooth organic hood shell: narrower at neck/chin, widest & highest soft rounded crown above the ears (y ~ 38.4),
// curving softly forward to a rounded brow arch (rounded in BOTH front FACE view and SIDE view!)
m.taper('hood_shell', 'head', [
  [MX, 21.8, 1.6], [MX, 27.0, 1.6], [MX, 33.0, 1.4], [MX, 38.3, 0.4], [MX, 38.0, -2.4], [MX, 36.8, -4.6],
], [8.8, 7.6], [5.8, 3.2], cloak, { parts: 6, ease: 0.85 });
// Rounded temple/cheek swells tapering cleanly narrower toward the chin
m.taper('hood_side_l', 'head', [
  [MX - 3.0, 22.2, -1.8], [MX - 5.2, 27.8, -2.1], [MX - 5.8, 33.4, -1.3], [MX - 3.6, 37.2, -1.0],
], [3.6, 6.2], [3.8, 6.8], cloak, { parts: 4 });
m.taper('hood_side_r', 'head', [
  [MX + 3.0, 22.2, -1.8], [MX + 5.2, 27.8, -2.1], [MX + 5.8, 33.4, -1.3], [MX + 3.6, 37.2, -1.0],
], [3.6, 6.2], [3.8, 6.8], cloak, { parts: 4 });

// Dark hollow throat cavity strictly BELOW the mask (between chin y~25.0 and collar y~21.5!)
m.box('head', [MX - 3.5, 22.0, -5.0], [7, 7, 4], hoodVoid);

// THIN CLOTH RIM (2.1 px wide) hugging snugly behind the mask's top/side edges & curving down to the narrow U-collar!
m.taper('hood_rim_l', 'head', [
  [MX, 37.8, -4.7], [MX - 3.8, 36.4, -5.0], [MX - 5.0, 31.4, -5.1], [MX - 4.2, 26.2, -5.1], [MX - 2.3, 22.4, -5.1],
], [2.1, 2.3], [2.0, 2.2], cloak, { parts: 5 });
m.taper('hood_rim_r', 'head', [
  [MX, 37.8, -4.7], [MX + 3.8, 36.4, -5.0], [MX + 5.0, 31.4, -5.1], [MX + 4.2, 26.2, -5.1], [MX + 2.3, 22.4, -5.1],
], [2.1, 2.3], [2.0, 2.2], cloak, { parts: 5 });
m.taper('hood_collar', 'head', [
  [MX - 2.6, 22.6, -5.1], [MX - 1.2, 21.5, -5.3], [MX, 21.2, -5.4], [MX + 1.2, 21.5, -5.3], [MX + 2.6, 22.6, -5.1],
], [2.1, 2.2], [2.1, 2.2], cloak, { parts: 4 });

// PROTRUDING TRUE-OVAL 3D CREAM MASK:
// Nested rounded cream oval backing (z = -7.2..-5.0, standing ~1.3 px IN FRONT of the thin cloth rim at -5.9 and
// covering its inner top & side edges completely!) + crisp 10x12 oval cutout front card holding both chasing commas!
m.box('head', [MX - 2.0, MASK_CY - 6.0, -7.2], [4, 12, 2], maskRimMat);
m.box('head', [MX - 4.0, MASK_CY - 5.0, -7.2], [8, 10, 2], maskRimMat, { inflate: -0.15 });
m.box('head', [MX - 5.0, MASK_CY - 3.0, -7.2], [10, 6, 2], maskRimMat, { inflate: -0.15 });
m.box('head', [MX - 3.5, MASK_CY - 4.5, -5.6], [7, 9, 2], maskRimMat);
m.card('mask_face', 'head', [MX, MASK_CY - 6.0, -7.28], [MX, MASK_CY + 6.0, -7.28], 10, maskFaceMat, {
  face: [0, 0, -1],
  mask: (u, v, w, h) => {
    const nx = (u + 0.5 - w / 2) / (w / 2), ny = (v + 0.5 - h / 2) / (h / 2);
    return nx * nx + ny * ny <= 0.96;
  },
});

// LONG DROOPING POINTED HOOD TIP ('hood_tip' bone required & animated by SpireMobModel.merchant()!)
m.joint('hood_tip', 'head', [MX, 34.6, 3.8]);
m.taper('tip_curve', 'hood_tip', [
  [MX, 34.2, 0.8], [MX, 35.0, 5.4], [MX, 33.8, 10.0],   // its top runs on level with the crown of the hood
  [MX, 30.6, 13.0], [MX, 26.2, 14.2], [MX, 21.8, 13.4],
], [8.4, 6.6], [0.4, 0.4], cloak, { parts: 10, ease: 1.15 });

module.exports = { merchant: m.done() };
