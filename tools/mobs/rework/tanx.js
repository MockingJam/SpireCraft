// Tanx (Ancient, the War Chimera) - rebuilt from the STS2 scene painting (tanx.png), 2026-12-29.
// Model height: 52 px (3.4 blocks in-game). Front faces -z; left is x < 0, right is x > 0.
// Features from strongest to finest:
//   1. Majestic wide-arched pale blush-pink / rose-white eagle wings (wing_l, wing_r) rising to a high curved wrist
//      and sweeping gracefully outward to y = 52, with lush overlapping secondary/covert feathers and sculpted 3D
//      tapering splayed primary finger-feathers at the wingtips;
//   2. Lush 3D sculptural multi-layered golden sunflower mane: 28 broad overlapping 3-segment curved tapering solid
//      petals (outer blooming crown, staggered forward-cupped inner petals, rear nape petals) that overlap densely at
//      their roots and taper smoothly to crisp pointed tips, plus golden petal flecks flush on chest and shoulders;
//   3. Fierce roaring reptilian-lion head: sleek tawny-orange snout, wide-open (~42 deg) jaw outlined by bold
//      steel-blue lips, cleanly separated sharp white teeth, arching crimson tongue in a deep dark throat, and glowing
//      golden-yellow goat-slit eyes rimmed in black under fierce arched brow ridges;
//   4. Proud chest-up muscular tawny-orange lion body standing on four dynamic angled legs (leg_fl/fr/bl/br) tapering
//      smoothly into pale cream-yellow banded scaly raptor shins and huge splayed four-toed dark-clawed eagle talons;
//   5. Twin coiled snake tails emerging cleanly from the tawny rump: an upper slate-blue viper with beige ribbed belly
//      (tent_0) and a lower moss-green viper with pale cream ribbed belly (tail/tail_1), both with open crimson mouths,
//      fangs, and forked tongue.
// Palette: lion body #da905c/#b66f40/#8e502a/#69381c; bird shins #f1e2b6/#c8b282/#9e8960; talons #455066/#202430;
//          sunflower petals #ffe054/#f2bc30/#d48e1a/#9e5b10; blue lips #6b98bf/#466a8c/#2b4660;
//          eye #ffea56/#f5b220 (glow) + #140f12 goat slit; wings #f4d5d1/#d8aeaa/#b6888a/#8f6468;
//          green snake #74a152/#486d31 + #e5cfa2 belly; blue snake #5a82a2/#35536d + #d2ac85 belly.
// Bones: body (root), head (neck pivot, follows player), wing_l, wing_r (drift), leg_fl, leg_fr, leg_bl, leg_br,
//        tail, tail_1 (green snake, drift), tent_0 (blue snake, drift).
'use strict';
const { model, solid, mottle3, stripe3, fade3, topLight } = require('../sculpt');

// ---- materials
const lionFur = solid(['#da905c', '#c37a49', '#ab6539', '#8f502b', '#6f3c1e'], {
  y: [6, 42], grad: 1.35, start: 0.56,
  paint: [
    mottle3(0.38, 5, 3),
    topLight(0.4),
    fade3('#e8a36c', { at: p => p[1] - Math.abs(p[0]) * 0.35, from: 17, to: 30, amount: 0.24, where: p => p[2] < 2 }),
    fade3('#7a4324', { at: p => p[1], from: 14, to: 8, amount: 0.3 }),
  ],
});

const birdShin = solid(['#f1e2b6', '#dcc99a', '#c1ab7e', '#a08b62'], {
  y: [0, 10], grad: 0.95, start: 0.42,
  paint: [
    mottle3(0.26, 3, 7),
    stripe3('#968158', { at: p => p[1], period: 1.75, width: 0.46, soft: 0.35, amount: 0.68 }),
  ],
});

const talonMat = solid(['#455066', '#31394a', '#212633', '#141720'], {
  y: [0, 4], grad: 0.8, start: 0.48,
  paint: [mottle3(0.25, 2, 11), topLight(0.45)],
});

const blueLip = solid(['#6b98bf', '#527ca2', '#3d6182', '#2c4863'], {
  y: [28, 42], grad: 1.0, start: 0.48,
  paint: [mottle3(0.28, 3, 13), topLight(0.42)],
});

const throatDark = solid(['#241624', '#160e18', '#0d0810'], { grad: 0 });
const tongueMat = solid(['#d84c5a', '#b33644', '#882330'], { y: [29, 37], paint: topLight(0.38) });
const toothMat = solid(['#f6eedb', '#ded2ba'], { grad: 0 });

// sculpted broad 3D sunflower petal materials (rich deep amber-gold base -> radiant sunlit yellow-gold tips!)
const petalOuter = solid(['#ffe052', '#f5be32', '#dc981d', '#b67013', '#8a4e0c'], {
  y: [20, 51], grad: 0.85, start: 0.4,
  paint: [
    mottle3(0.24, 4, 17),
    topLight(0.36),
    fade3('#b86b11', { at: p => Math.hypot(p[0], p[1] - 36.2), from: 10.8, to: 4.8, amount: 0.72 }),
  ],
});

const petalInner = solid(['#ffe662', '#f8c63a', '#e09e20', '#bb7615'], {
  y: [22, 50], grad: 0.75, start: 0.32,
  paint: [
    mottle3(0.22, 4, 19),
    topLight(0.32),
    fade3('#c67814', { at: p => Math.hypot(p[0], p[1] - 36.2), from: 9.0, to: 4.4, amount: 0.62 }),
  ],
});

const ruffCore = solid(['#b06d1c', '#8e5314', '#693b0e'], { y: [24, 43], paint: mottle3(0.35, 3, 23) });

// pale blush-pink / rose-white feathered eagle wings catching warm volcanic light
const wingLight = solid(['#f4d5d1', '#e5beb9', '#d0a3a1', '#b48687', '#93686c'], {
  y: [18, 52], grad: 1.15, start: 0.42,
  paint: [
    mottle3(0.28, 6, 29),
    topLight(0.45),
    stripe3('#a27579', { at: p => Math.abs(p[0]) * 0.48 + p[1] * 0.42, period: 4.4, width: 0.7, soft: 0.95, amount: 0.25 }),
  ],
});

const wingCovert = solid(['#e8c1bc', '#d4a8a5', '#ba8c8c', '#9a6e72'], {
  y: [22, 48], grad: 1.05, start: 0.52,
  paint: [mottle3(0.32, 5, 31), topLight(0.4)],
});

// twin snake materials (bold dorsal scales + crisp pale ribbed ventral belly scales!)
const snakeGreen = solid(['#74a152', '#5e8840', '#486d31', '#355223'], {
  y: [14, 36], grad: 1.0, start: 0.48,
  paint: [
    mottle3(0.3, 4, 37),
    (p, n) => {
      if (n[1] < -0.18 || (p[0] < 11.5 && n[0] < -0.28)) {
        const rib = ((Math.floor(p[1] * 0.9 + p[2] * 0.9) % 2) === 0);
        return { color: rib ? '#e5cfa2' : '#c2aa7d', t: 0.92 };
      }
      return 0;
    },
  ],
});

const snakeBlue = solid(['#5a82a2', '#476b89', '#35536d', '#263e54'], {
  y: [18, 41], grad: 1.0, start: 0.48,
  paint: [
    mottle3(0.3, 4, 41),
    (p, n) => {
      if (n[1] < -0.15 || n[2] < -0.32) {
        const rib = ((Math.floor(p[1] * 0.9 + p[2] * 0.9) % 2) === 0);
        return { color: rib ? '#d2ac85' : '#af8a65', t: 0.92 };
      }
      return 0;
    },
  ],
});

const snakeEye = solid(['#ffe246', '#f2a81e'], { glow: true, grad: 0 });
const snakeTongue = solid(['#ea688a', '#c8486a'], { grad: 0 });

// fierce glowing golden goat-slit eye with thick black eyeliner frame
const chimeraEye = (x, y, w, h) => {
  const cx = (w - 1) / 2, cy = (h - 1) / 2;
  const dx = (x - cx) / (w / 2), dy = (y - cy) / (h / 2);
  if (dx * dx + dy * dy > 1.05) return '#181214';
  if (Math.abs(y - cy) <= 0.45 && Math.abs(x - cx) <= w * 0.36) return '#120d10';
  if (Math.abs(x - cx) <= 0.52 && Math.abs(y - cy) <= 0.8) return '#120d10';
  return dy < 0 ? '#ffea56' : '#f5b220';
};
const eyeGlowMat = solid(['#ffea56', '#f5b220'], { glow: true, grad: 0 });

const toothMaskUp = (u, v, w, h) => v === 0 || (v === 1 && (u % 2 === 0));
const toothMaskDn = (u, v, w, h) => v === 0 || (v === 1 && (u % 2 === 1));
const featherShape = t => t < 0.14 ? 0.7 + t * 2.1 : t < 0.82 ? 1.0 : Math.max(0.22, ((1 - t) / 0.18) ** 0.7);

const m = model();

// ====================================================================
// 1. PROUD CHEST-UP MUSCULAR TAWNY-ORANGE LION BODY (body)
// ====================================================================
m.joint('body', null, [0, 21, 0]);

// proud raised barrel chest sloping smoothly back into lean athletic waist & rounded rump!
m.taper('spine_body', 'body', [
  [0, 28.4, -10.2],
  [0, 26.2, -3.2],
  [0, 23.8, 4.8],
  [0, 22.8, 13.0],
], [15.4, 13.8], [12.2, 10.8], lionFur, { parts: 4, ref: [0, 1, 0], ease: 0.9 });
m.taper('belly_body', 'body', [
  [0, 19.6, -10.2],
  [0, 18.6, -2.5],
  [0, 19.4, 5.5],
  [0, 19.8, 12.6],
], [13.4, 9.2], [10.6, 7.8], lionFur, { parts: 3, ref: [0, 1, 0] });
// smoothly tucked muscular pectorals (zero boxy chest protrusion in SIDE view!) & rounded hind haunches
for (const s of [-1, 1]) {
  const tag = s < 0 ? 'l' : 'r';
  m.taper('pec_' + tag, 'body', [[s * 4.2, 26.6, -8.8], [s * 6.4, 23.2, -8.2], [s * 4.8, 19.4, -9.6]], [6.2, 5.8], [5.0, 4.6], lionFur, { parts: 2 });
  m.taper('haunch_' + tag, 'body', [[s * 5.6, 23.8, 8.6], [s * 6.4, 20.6, 11.4]], [5.6, 7.8], [4.8, 6.6], lionFur, { parts: 1 });
}
// rounded tawny tail-root tuft blending BOTH twin snake tails smoothly out of the muscular rump!
m.taper('tail_root', 'body', [[0, 22.8, 11.2], [0, 22.3, 14.4]], [9.6, 8.2], [7.0, 6.4], lionFur, { parts: 1, ref: [0, 1, 0] });

// strong proud muscular neck rising up-forward into the blooming sunflower mane
m.taper('neck', 'body', [
  [0, 28.2, -8.8],
  [0, 32.5, -11.6],
  [0, 36.2, -13.4],
], [10.8, 10.4], [8.8, 8.6], lionFur, { parts: 2, ref: [0, 0, -1] });

// 6 sculpted golden petal flecks seated FLUSH onto the chest & shoulders (ZERO LOOSE!)
const chestFlecks = [
  [-5.2, 26.2, -12.0, -6.8, 23.6, -12.2],
  [-3.2, 23.6, -12.4, -4.6, 21.0, -12.4],
  [5.2, 26.2, -12.0, 6.8, 23.6, -12.2],
  [3.2, 23.6, -12.4, 4.6, 21.0, -12.4],
  [-6.0, 27.8, -3.5, -7.8, 25.6, -2.5],
  [6.0, 27.8, -3.5, 7.8, 25.6, -2.5],
];
chestFlecks.forEach(([x0, y0, z0, x1, y1, z1], i) => {
  m.taper('ch_pet_' + i, 'body', [[x0, y0, z0], [x1, y1, z1]], [2.0, 0.9], [0.35, 0.35], petalInner, { parts: 1, ref: [x0 * 0.15, 0.2, z0 < -8 ? -1 : 0.4] });
});

// ====================================================================
// 2. FOUR DYNAMIC MUSCULAR LEGS -> SCALY RAPTOR SHINS & EAGLE TALONS
// ====================================================================
function chimeraLeg(name, s, front) {
  const hipZ = front ? -8.6 : 10.2;
  const hipY = front ? 23.6 : 21.8;
  const hipX = s * (front ? 7.6 : 6.8);
  const kneeX = s * (front ? 8.8 : 7.8);
  const kneeY = front ? 13.6 : 12.8;
  const kneeZ = front ? -9.6 : 13.4;
  const ankX = s * (front ? 8.2 : 7.4);
  const ankZ = front ? -11.4 : 11.0;

  m.joint(name, 'body', [hipX, hipY, hipZ]);
  m.taper(name + '_up', name, [
    [hipX * 0.92, hipY + 0.8, hipZ],
    [kneeX, (hipY + kneeY) * 0.5, (hipZ + kneeZ) * 0.5 + (front ? 0.6 : 0.8)],
    [kneeX, kneeY, kneeZ],
  ], [6.6, 7.8], [4.5, 5.2], lionFur, { parts: 2, ease: 1.08 });
  m.taper(name + '_mid', name, [
    [kneeX, kneeY + 0.4, kneeZ],
    [(kneeX + ankX) * 0.5, 10.2, (kneeZ + ankZ) * 0.5],
    [ankX, 7.6, ankZ],
  ], [4.4, 4.8], [3.3, 3.5], lionFur, { parts: 2 });
  m.taper(name + '_shin', name, [
    [ankX, 8.0, ankZ],
    [ankX, 4.8, ankZ - 0.5],
    [ankX, 1.7, ankZ - 0.8],
  ], [3.5, 3.6], [2.9, 2.9], birdShin, { parts: 2 });
  m.box(name, [ankX - 2.0, 0.2, ankZ - 2.8], [4, 2, 4], birdShin);
  // 3 long splayed eagle toes + 1 rear spur claw with fiercer curved dark blue-black sickle talons!
  const toes = [
    [-2.7, -5.0, -3.5, -7.4],
    [0.0, -5.7, 0.0, -8.3],
    [2.7, -5.0, 3.5, -7.4],
    [0.0, 2.3, 0.0, 4.2],
  ];
  toes.forEach(([mx, mz, tx, tz], i) => {
    m.taper(name + '_toe' + i, name, [
      [ankX + mx * 0.45, 1.5, ankZ - 0.8 + mz * 0.35],
      [ankX + mx, 1.5, ankZ - 0.8 + mz],
      [ankX + tx, 0.2, ankZ - 0.8 + tz],
    ], [1.7, 1.5], [0.3, 0.35], k => (k === 0 ? birdShin : talonMat), { parts: 2, ref: [0, 1, 0], ease: 1.1 });
  });
}
chimeraLeg('leg_fl', -1, true);
chimeraLeg('leg_fr', 1, true);
chimeraLeg('leg_bl', -1, false);
chimeraLeg('leg_br', 1, false);

// ====================================================================
// 3. ROARING BLUE-LIPPED CHIMERA HEAD & BROAD 3D SUNFLOWER PETAL MANE
// ====================================================================
m.joint('head', 'body', [0, 35.2, -13.2]);

// ---- fierce roaring reptilian-lion head & wide-open (~42 deg) jaw
m.taper('head_upper', 'head', [
  [0, 37.8, -13.4],
  [0, 39.2, -18.2],
  [0, 39.2, -22.8],
  [0, 38.4, -26.8],
], [8.6, 6.6], [4.4, 3.2], lionFur, { parts: 3, ref: [0, 1, 0], ease: 1.15 });
m.tilt('throat_cav', 'head', [0, 34.8, -18.4], [6, 6, 5], [16, 0, 0], throatDark);
m.taper('tongue', 'head', [[0, 33.4, -18.0], [0, 33.2, -21.2], [0, 31.2, -23.6]], [3.4, 1.4], [1.6, 0.9], tongueMat, { parts: 2, ref: [0, 1, 0] });

m.taper('jaw_lower', 'head', [
  [0, 33.4, -15.6],
  [0, 30.8, -20.2],
  [0, 28.6, -24.4],
], [7.0, 3.4], [3.6, 2.0], lionFur, { parts: 2, ref: [0, 1, 0] });

// striking steel-blue lips outlining the wide-open roaring mouth
m.bar('lip_uf', 'head', [-2.4, 37.0, -26.9], [2.4, 37.0, -26.9], [1, 1], blueLip, { ref: [0, 1, 0], inflate: 0.14 });
m.bar('lip_df', 'head', [-1.9, 29.6, -24.5], [1.9, 29.6, -24.5], [1, 1], blueLip, { ref: [0, 1, 0], inflate: 0.12 });
for (const s of [-1, 1]) {
  const tag = s < 0 ? 'l' : 'r';
  m.bar('lip_u_' + tag, 'head', [s * 3.7, 36.8, -17.0], [s * 2.3, 37.0, -26.6], [1, 1], blueLip, { ref: [0, 1, 0], inflate: 0.14 });
  m.bar('lip_d_' + tag, 'head', [s * 3.7, 35.0, -17.0], [s * 1.9, 29.6, -24.2], [1, 1], blueLip, { ref: [0, 1, 0], inflate: 0.12 });
  m.card('teeth_u_' + tag, 'head', [s * 3.1, 36.8, -21.8], [s * 2.9, 34.8, -21.8], 9, toothMat, { face: [s, 0, 0], mask: toothMaskUp });
  m.card('teeth_d_' + tag, 'head', [s * 2.8, 30.8, -21.0], [s * 2.7, 32.8, -21.0], 8, toothMat, { face: [s, 0, 0], mask: toothMaskDn });
  // fierce glowing golden goat-slit eyes angled slightly forward so they blaze in FACE & 3/4 views + visible dark nostrils!
  m.tilt('eye_' + tag, 'head', [s * 3.35, 39.8, -18.8], [1, 3, 4], [-6, s * 18, 0], eyeGlowMat, { detail: { east: chimeraEye, west: chimeraEye } });
  m.tilt('brow_' + tag, 'head', [s * 3.1, 41.3, -18.8], [2, 1, 5], [-10, s * 16, s * 16], lionFur, { inflate: 0.1 });
  m.tilt('nostril_' + tag, 'head', [s * 1.25, 39.3, -27.0], [1, 1, 1], [-8, 0, 0], throatDark, { inflate: -0.25 });
}
m.card('teeth_uf', 'head', [0, 36.8, -26.7], [0, 35.0, -26.7], 5, toothMat, { face: [0, 0, -1], mask: toothMaskUp });
m.card('teeth_df', 'head', [0, 29.8, -24.3], [0, 31.6, -24.3], 4, toothMat, { face: [0, 0, -1], mask: toothMaskDn });

// ---- BROAD, LUSH, POINTED 3-SLAT 3D SUNFLOWER PETAL MANE (left/right angled leaf edges + pointed center keel!)
// Every petal is 5+ px wide across its plump belly, slopes smoothly inward with straight diagonal edges, and meets at
// a crisp pointed sunflower apex — zero skinny fry-sticks, zero pixel stairs, full 3D depth from every angle!
m.tilt('ruff_top', 'head', [0, 38.2, -14.4], [10, 6, 4], [0, 0, 0], ruffCore);
m.tilt('ruff_bot', 'head', [0, 34.0, -14.4], [10, 6, 4], [0, 0, 0], ruffCore);

function sunflowerPetal(prefix, a, r0, lenP, zRoot, zTip, wide, thick, mat, faceZ, threeSlat = true) {
  const sx = Math.sin(a), cy = Math.cos(a);
  // radial unit vector along petal & tangential unit vector across petal width
  const tx = -cy, ty = sx;
  const cx = 0, cy0 = 36.2;
  const pt = (r, tOff, z) => [cx + sx * r + tx * tOff, cy0 + cy * r + ty * tOff, z];
  const ref = [sx * 0.25, cy * 0.25, faceZ];
  const shR = r0 + lenP * 0.81;
  const shZ = zRoot + (zTip - zRoot) * 0.81;
  // left & right converging broad petal edges meeting smoothly toward the pointed tip
  m.taper(prefix + '_l', 'head', [pt(r0, -wide * 0.28, zRoot), pt(shR, -wide * 0.03, shZ)], [wide * 0.44, thick], [wide * 0.34, thick * 0.85], mat, { parts: 1, ref });
  m.taper(prefix + '_r', 'head', [pt(r0, wide * 0.28, zRoot), pt(shR, wide * 0.03, shZ)], [wide * 0.44, thick], [wide * 0.34, thick * 0.85], mat, { parts: 1, ref });
  if (threeSlat) {
    // sleek sharp center midrib apex tapering cleanly to ~1 px point!
    m.taper(prefix + '_c', 'head', [pt(r0 + lenP * 0.22, 0, zRoot + faceZ * 0.16), pt(r0 + lenP, 0, zTip + faceZ * 0.1)], [wide * 0.22, thick * 1.0], [wide * 0.16, thick * 0.65], mat, { parts: 1, ref });
  }
}

// Tier 1: 12 LARGE BROAD POINTED OUTER SUNFLOWER PETALS (top crown reaches y = 51.0, full overlapping bloom!)
for (let i = 0; i < 12; i++) {
  const a = (i / 12) * Math.PI * 2;
  const cy = Math.cos(a);
  const lenP = 9.0 + (cy > 0.3 ? 1.8 : 0) + (i % 2 === 0 ? 0.8 : -0.4);
  const zTip = -14.4 - 1.3 + (i % 2) * 1.8 + (cy < -0.5 ? -1.4 : 0);
  sunflowerPetal('pet_o_' + i, a, 4.2, lenP, -14.4, zTip, 5.4, 1.15, petalOuter, -1, true);
}

// Tier 2: 10 STAGGERED INNER FORWARD-CUPPING BROAD POINTED PETALS (lush 3D overlap around cheeks & brow!)
for (let i = 0; i < 10; i++) {
  const a = ((i + 0.5) / 10) * Math.PI * 2;
  const cy = Math.cos(a);
  const r0 = cy < -0.4 ? 5.0 : 4.0;
  const lenP = (cy < -0.4 ? 6.4 : 7.4) + (i % 2) * 0.6;
  const zTip = -17.4 + (cy > 0.4 ? 0.8 : 0);
  sunflowerPetal('pet_i_' + i, a, r0, lenP, -15.3, zTip, 4.6, 1.05, petalInner, -1, true);
}

// Tier 3: 6 BROAD REAR-SWEEPING PETALS blooming back over the nape (360-degree fullness!)
for (let i = 0; i < 6; i++) {
  const a = ((i + 0.25) / 6) * Math.PI * 2;
  const cy = Math.cos(a);
  const lenP = 8.2 + (cy > 0.2 ? 1.0 : 0);
  sunflowerPetal('pet_b_' + i, a, 4.4, lenP, -12.8, -8.8, 5.4, 1.15, petalOuter, 1, false);
}

// ====================================================================
// 4. MAJESTIC HIGH-ARCHED BLUSH-PINK EAGLE WINGS (wing_l, wing_r)
// ====================================================================
function eagleWing(name, s) {
  m.joint(name, 'body', [s * 6.6, 30.2, -4.0]);

  const W0 = [s * 6.2, 30.2, -4.0];
  const W1 = [s * 16.0, 40.2, -2.2];
  const W2 = [s * 27.5, 45.2, -0.2];
  const W3 = [s * 36.5, 46.2, 2.0];
  const armAt = (t) => {
    if (t < 0.33) { const u = t / 0.33; return W0.map((v, k) => v + (W1[k] - v) * u); }
    if (t < 0.67) { const u = (t - 0.33) / 0.34; return W1.map((v, k) => v + (W2[k] - v) * u); }
    const u = (t - 0.67) / 0.33; return W2.map((v, k) => v + (W3[k] - v) * u);
  };
  m.taper(name + '_arm', name, [W0, W1, W2, W3], [4.2, 3.6], [1.4, 1.3], wingCovert, { parts: 4, ease: 1.05 });

  // 7 SCULPTED 3D TAPERING PRIMARY FLIGHT FEATHERS (broader overlapping web at roots -> graceful splayed finger wingtips!)
  const primaries = [
    [0.98, 5.5, 3.4, 10.6, 5.8, 1.4, 3.3],
    [0.95, 6.2, 1.8, 11.8, 2.2, 2.0, 3.5],
    [0.90, 6.2, 0.0, 11.4, -1.6, 2.4, 3.6],
    [0.84, 5.6, -1.8, 10.2, -5.2, 2.6, 3.8],
    [0.76, 4.6, -3.6, 8.4, -8.6, 2.6, 3.9],
    [0.68, 3.4, -5.2, 6.2, -11.4, 2.5, 4.1],
    [0.58, 2.0, -6.4, 3.8, -13.4, 2.3, 4.3],
  ];
  primaries.forEach(([t, dxm, dym, dxt, dyt, dzt, w0], i) => {
    const r = armAt(t);
    const mid = [r[0] + s * dxm, r[1] + dym, r[2] + dzt * 0.5];
    const tip = [r[0] + s * dxt, r[1] + dyt, r[2] + dzt];
    m.taper(name + '_p' + i, name, [r, mid, tip], [w0, 0.85], [0.55, 0.35], wingLight, {
      parts: 2, ref: [s * 0.14, 0.25, -1], ease: 1.35,
    });
  });

  // 8 FULL OVERLAPPING SECONDARY FLIGHT FEATHERS (width = 5 -> seamless lush eagle wing canopy, zero slits!)
  for (let i = 0; i < 8; i++) {
    const t = 0.08 + (i / 7) * 0.50;
    const r = armAt(t);
    const lenF = 13.2 + Math.sin((i / 7) * Math.PI) * 3.8;
    const tip = [r[0] + s * (1.2 + t * 2.2), r[1] - lenF, r[2] + 2.2 + (i % 2) * 0.4];
    m.card(name + '_s' + i, name, r, tip, 5, i % 2 ? wingLight : wingCovert, {
      face: [s * 0.16, 0.22, -1],
      shape: featherShape,
    });
  }

  // 6 FULL UPPER COVERT FEATHERS overlapping front & back of wing arch (width = 5!)
  for (let i = 0; i < 6; i++) {
    const t = 0.06 + (i / 5) * 0.68;
    const r = armAt(t);
    const frontSide = i % 2 === 0 ? -1 : 1;
    const tip = [r[0] + s * (2.6 + t * 2.0), r[1] - (6.8 + t * 1.4), r[2] + frontSide * 1.15];
    m.card(name + '_c' + i, name, [r[0], r[1] + 0.4, r[2] + frontSide * 0.55], tip, 5, wingCovert, {
      face: [s * 0.15, 0.3, frontSide],
      shape: featherShape,
    });
  }

  // 3 WIDE INNER SHOULDER PLUMES seamlessly bridging lion back into wing root
  for (let i = 0; i < 3; i++) {
    const f = i / 2;
    const r = [s * (5.6 + f * 3.4), 30.8 + f * 3.2, -4.4 + f * 2.2];
    const tip = [s * (7.6 + f * 4.8), 22.0 + f * 2.5, -1.6 + f * 3.0];
    m.card(name + '_sh' + i, name, r, tip, 5, wingCovert, {
      face: [s * 0.32, 0.25, i % 2 ? -1 : 1],
      shape: featherShape,
    });
  }
}
eagleWing('wing_l', -1);
eagleWing('wing_r', 1);

// ====================================================================
// 5. TWIN COILED SNAKES TAIL (Green snake on tail/tail_1, Blue snake on tent_0!)
// ====================================================================
// ---- LOWER MOSS-GREEN SNAKE (tail -> tail_1, clean root out of right tail_root tuft!)
m.joint('tail', 'body', [1.8, 21.4, 13.4]);
m.taper('sn_g_base', 'tail', [
  [1.6, 21.6, 12.6],
  [5.2, 19.6, 17.2],
  [10.0, 18.2, 22.0],
  [14.0, 20.2, 26.4],
], [4.4, 4.2], [3.7, 3.5], snakeGreen, { parts: 6, ref: [0, 1, 0] });

m.joint('tail_1', 'tail', [14.0, 20.2, 26.4]);
m.taper('sn_g_coil', 'tail_1', [
  [14.0, 20.2, 26.4],
  [15.6, 24.4, 29.4],
  [14.4, 29.4, 29.2],
  [11.0, 32.0, 26.6],
  [7.6, 30.8, 23.4],
], [3.7, 3.5], [2.5, 2.3], snakeGreen, { parts: 6, ref: [0, 1, 0], ease: 1.05 });

m.taper('sn_g_uhead', 'tail_1', [[7.6, 31.0, 23.4], [5.0, 31.2, 20.8], [3.4, 30.6, 19.4]], [3.1, 2.0], [1.6, 1.2], snakeGreen, { parts: 2, ref: [0, 1, 0] });
m.taper('sn_g_ljaw', 'tail_1', [[7.4, 29.5, 23.0], [5.4, 27.2, 21.6]], [2.5, 1.4], [1.2, 0.9], tongueMat, { parts: 1, ref: [0, 1, 0] });
m.tilt('sn_g_mouth', 'tail_1', [6.2, 29.6, 22.0], [2, 2, 2], [0, 42, 0], throatDark);
m.taper('sn_g_fang1', 'tail_1', [[4.2, 30.4, 20.2], [4.0, 28.8, 20.0]], 0.55, 0.2, toothMat, { parts: 1 });
m.tilt('sn_g_eye', 'tail_1', [5.5, 31.7, 21.6], [1, 1, 1], [0, 45, 0], snakeEye, { inflate: -0.1 });

// ---- UPPER SLATE-BLUE SNAKE (tent_0, nested cleanly inside left tail_root tuft, rising high & roaring!)
m.joint('tent_0', 'body', [-1.8, 22.4, 12.8]);
m.taper('sn_b_body', 'tent_0', [
  [-1.6, 22.4, 11.4],
  [-5.6, 24.8, 16.8],
  [-9.8, 29.4, 21.6],
  [-11.2, 34.8, 23.8],
  [-8.8, 38.6, 22.4],
  [-5.4, 38.4, 19.4],
], [4.6, 4.4], [2.7, 2.5], snakeBlue, { parts: 9, ref: [0, 1, 0], ease: 1.05 });

m.taper('sn_b_uhead', 'tent_0', [[-5.4, 38.6, 19.4], [-3.0, 39.6, 17.2], [-1.6, 39.2, 16.0]], [3.5, 2.2], [1.8, 1.3], snakeBlue, { parts: 2, ref: [0, 1, 0] });
m.taper('sn_b_ljaw', 'tent_0', [[-5.2, 37.0, 19.0], [-3.2, 35.0, 17.4]], [2.8, 1.5], [1.4, 1.0], tongueMat, { parts: 1, ref: [0, 1, 0] });
m.tilt('sn_b_mouth', 'tent_0', [-4.1, 37.4, 18.0], [2, 2, 2], [0, -45, 0], throatDark);
m.taper('sn_b_fang', 'tent_0', [[-2.4, 38.8, 16.8], [-2.2, 37.2, 16.6]], 0.55, 0.2, toothMat, { parts: 1 });
m.taper('sn_b_tongue', 'tent_0', [[-3.4, 37.0, 17.6], [-1.4, 36.8, 15.8], [-0.2, 37.2, 14.8]], 0.45, 0.2, snakeTongue, { parts: 2 });
m.tilt('sn_b_eye', 'tent_0', [-3.6, 40.0, 17.8], [1, 1, 1], [0, -45, 0], snakeEye, { inflate: -0.1 });

module.exports = { tanx: m.done() };
