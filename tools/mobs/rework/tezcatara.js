// Tezcatara (Ancient) - rebuilt from the STS2 scene painting (tezcatara.png), 2026-12-29.
// Model height: 56 px (3.5 blocks in-game). Front faces -z; left side of painting is x < 0, right is x > 0.
// Features from strongest to finest:
//   1. Broad, grounded haystack-witch silhouette: a huge heavy draped amber-ochre cloth cloak flaring out in 360 degrees
//      (wide across x = -29..+29 and sloped front-to-back into a full rounded bell) with smooth sweeping cloth swags;
//   2. Lush, puffy, radiating golden-yellow straw mane framing the oval face, puffing wide over both shoulders like a
//      shaggy lion ruff overhanging the darker cloak, dipping in a dense crescent under the hands and cascading down the
//      back in many thin overlapping tapering strands, accented with delicate S-curved loose wisps;
//   3. Large elongated teardrop-oval weathered charcoal-taupe wood face (clear vertical wood grain) with two large
//      glowing warm-orange almond eyes and a continuous razor-sharp jagged V-shaped glowing jack-o-lantern smile;
//   4. Wide wavy charcoal-black witch hat arching high over the brow, flaring cleanly to the upturned left wing and
//      sweeping smoothly down the sides and back, with a soft slouched crumpled crown and two crooked charcoal-slate
//      twig horns sprouting from the crown sides (left tip at y = 56);
//   5. Slender dark charcoal-grey forearms and delicate curled fingers emerging from shadow under the chin, gripping an
//      unobstructed long diagonal coral-red wooden handle (pommel at lower-left, turned red wooden ferrule at upper-right);
//   6. Mounted perpendicular to the red ferrule: a thick melting ivory-cream wax candle with high-contrast oozing cream
//      wax drips over a warm-shaded wax core, topped with a tiny curved charred black wick.
// Palette: cloak #be7426/#9c591a/#743e12/#4a240b; straw #f0b54a/#d89732/#b47420/#804d14;
//          wood face #685e60/#544b4f/#41393e/#2d272c; glow #ffe566/#ff9422/#e25310;
//          hat #49434b/#363138/#262228/#171419; twigs #5a606e/#3e424e/#262830;
//          hands #5c5661/#46414b/#312d35; rod #e46866/#c94d4e/#943235;
//          wax core #cfc1a8/#b0a087; wax drips #f5eddb/#dfd3bc.
// Bones: body (root), cape (rear cloak & back straw), head (neck pivot, follows player), hands (static grip on rod).
'use strict';
const { model, solid, mottle3, stripe3, fade3, topLight, noise3 } = require('../sculpt');

const deg = p => Math.atan2(p[0], -p[2]) * 180 / Math.PI;

// ---- materials
const cloak = solid(['#be7426', '#a25e1c', '#854915', '#67360f', '#4a240b'], {
  y: [0, 24], grad: 1.5, start: 0.65,
  paint: [
    mottle3(0.45, 7, 3),
    topLight(0.4),
    stripe3('#48220a', { at: p => p[1] + Math.cos(p[0] * 0.1) * 4.2 + p[2] * 0.14, period: 7.0, width: 1.5, soft: 1.9, amount: 0.52 }),
    stripe3('#5a2c0e', { at: deg, period: 25, width: 4.5, soft: 5.5, amount: 0.3, where: p => p[1] < 14 }),
    fade3('#341708', { at: p => p[1], from: 3.2, to: 0, amount: 0.52 }),
  ],
});

const cloakDark = solid(['#945318', '#763f12', '#592d0d', '#3e1e09'], {
  y: [0, 22], grad: 1.3, start: 0.8,
  paint: [mottle3(0.4, 6, 8), fade3('#2c1306', { at: p => p[1], from: 3.2, to: 0, amount: 0.58 })],
});

const straw = solid(['#f0b54a', '#dc9b36', '#c28127', '#9e641c', '#7a4913'], {
  y: [10, 44], grad: 1.05, start: 0.5,
  paint: [
    mottle3(0.35, 5, 11),
    topLight(0.3),
    stripe3('#854f16', { at: p => p[0] * 0.85 + p[1] * 0.4 + p[2] * 0.55, period: 2.8, width: 0.7, soft: 0.55, amount: 0.42 }),
    fade3('#f4c25e', { at: p => Math.hypot(p[0], p[1] - 26), from: 11, to: 23, amount: 0.3 }),
  ],
});

const strawDark = solid(['#d19130', '#b27422', '#8f5818', '#6c3f10'], {
  y: [10, 42], grad: 1.15, start: 0.7,
  paint: [mottle3(0.4, 5, 17), stripe3('#62390f', { at: p => p[0] * 0.7 + p[2] * 0.7, period: 3.1, width: 0.82, soft: 0.65, amount: 0.42 })],
});

const neckShadow = solid(['#262024', '#1b161b', '#120f13'], { grad: 0 });

const woodHead = solid(['#685e60', '#564d51', '#453d42', '#342e33', '#241f24'], {
  y: [21, 43], grad: 1.25, start: 0.55,
  paint: [
    mottle3(0.28, 4, 21),
    stripe3('#2c262b', { at: p => p[0] + (noise3(p, 5, 2) - 0.5) * 0.85, period: 2.2, width: 0.62, soft: 0.48, amount: 0.68 }),
  ],
});

const hatMat = solid(['#49434b', '#373239', '#28242a', '#1d1a1f', '#131116'], {
  y: [33, 55], grad: 1.15, start: 0.6,
  paint: [
    mottle3(0.4, 6, 31),
    topLight(0.5),
    fade3('#151218', { at: p => p[1], from: 40, to: 34, amount: 0.45 }),
  ],
});

const twigMat = solid(['#5a606e', '#414551', '#2c2e38', '#1d1e25'], {
  y: [46, 56], grad: 0.95, start: 0.58,
  paint: [mottle3(0.3, 3, 41), topLight(0.5)],
});

const handMat = solid(['#5e5864', '#49444f', '#36313a', '#252128'], {
  y: [16, 28], grad: 1.0, start: 0.6,
  paint: [mottle3(0.3, 3, 51), topLight(0.35)],
});

const rodMat = solid(['#e66a68', '#cd5051', '#ac3b3f', '#842a2e'], {
  y: [4, 36], grad: 0.8, start: 0.55,
  paint: [mottle3(0.28, 4, 61), topLight(0.45)],
});

// candle core slightly warmer shaded cream-taupe so bright ivory wax drips pop with crisp 3D relief
const waxCore = solid(['#d4c6ad', '#bfb096', '#a4947b', '#867760'], {
  y: [28, 41], grad: 1.1, start: 0.55,
  paint: [mottle3(0.32, 4, 71), topLight(0.35)],
});
const waxDrip = solid(['#f6eedd', '#e5dac4', '#cbbda4', '#ac9d84'], {
  y: [28, 41], grad: 0.95, start: 0.35,
  paint: [mottle3(0.25, 3, 73), topLight(0.45)],
});

const wickMat = solid(['#262328', '#151317', '#0b0a0d'], { grad: 0 });
const glowMat = solid(['#ffe566', '#ff9824', '#e45210'], { glow: true, grad: 0, start: 0.35 });

// ---- face pixel art (14 wide x 20 tall, y=0 top at world y=42.0, y=19 bottom at world y=22.0)
function faceOval(x, y, w, h) {
  const nx = (x + 0.5 - w / 2) / (w / 2);
  const ny = (y + 0.5 - h / 2) / (h / 2);
  const taper = ny > 0 ? 1 - ny * 0.36 : 1 - (-ny) * 0.14;
  return (nx / Math.max(0.30, taper)) ** 2 + ny ** 2 <= 1.02;
}

function faceGlow(x, y, w, h) {
  if (!faceOval(x, y, w, h)) return null;
  const fx = x + 0.5, fy = y + 0.5;
  // two large warm glowing almond/oval eyes (y = 2.4..9.0, soft rounded lantern glow)
  for (const [cx, s] of [[4.2, -1], [9.8, 1]]) {
    const dx = (fx - cx) + s * (fy - 5.6) * 0.15;
    const dy = fy - 5.6;
    const r = Math.hypot(dx / 2.25, dy / 3.25);
    if (r <= 1.0) {
      if (r < 0.42) return '#ffb83c';
      if (r < 0.72) return '#f8861e';
      if (r < 0.89) return '#e55c12';
      return '#bd390c';
    }
  }
  // continuous wide razor-sharp jagged V-shaped glowing jack-o-lantern smile
  const u = Math.abs(fx - 7.0);
  if (u <= 5.4 && fy >= 8.4 && fy <= 17.8) {
    // smooth deep V from cheeks (u=5.1, y=9.9) down to chin point (u=0, y=16.2)
    const vBase = 16.2 - u * 1.22;
    // crisp continuous zig-zag teeth along both arms, guaranteed connected with zero detached corner dots
    const wave = Math.sin(u * 2.55) * 0.52;
    const vCenter = vBase + wave;
    const d = Math.abs(fy - vCenter);
    const halfThick = u < 1.5 ? 1.7 : u < 3.8 ? 1.4 : 1.18;
    if (d <= halfThick) {
      if (d < halfThick * 0.38) return '#ffe868';
      if (d < halfThick * 0.74) return '#ff9220';
      return '#dc4e10';
    }
  }
  return null;
}

function faceWood(x, y, w, h) {
  if (!faceOval(x, y, w, h)) return null;
  if (faceGlow(x, y, w, h)) return '#1c1418';
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    if (x + dx >= 0 && x + dx < w && y + dy >= 0 && y + dy < h && faceGlow(x + dx, y + dy, w, h)) {
      return '#2a2228';
    }
  }
  // clear weathered grey-brown vertical wood-grain streaks
  const g = (x * 3 + Math.floor(y * 0.16)) % 5;
  if (g === 0) return '#383137';
  if (g === 2) return '#665c61';
  if (g === 4) return '#564d52';
  return '#484045';
}

const m = model();

// ====================================================================
// 1. BODY & BROAD ROUNDED HAYSTACK CLOAK MOUND (y = 0..24)
// ====================================================================
m.joint('body', null, [0, 20, 0]);

// broad low grounded internal core dome (now deeper front-to-back so SIDE view is a plush flared bell!)
m.ball('mound_core', 'body', [0, 8.5, 2.0], [46, 17, 30], cloakDark, { cut: 5, flat: 'down' });
// smooth tapering upper chest & shoulder core (4 boxes)
m.taper('torso_core', 'body', [[0, 14, 1.0], [0, 21, 0.2], [0, 27, -1.0], [0, 32, -2.2]], [34, 22], [15, 13], cloakDark, { parts: 4, ease: 0.9 });
// compact dark neck-shadow tucked cleanly behind chin & hands (never pokes below the rod!)
m.tilt('neck_pocket', 'body', [0, 21.8, -7.8], [7, 4, 3], [8, 0, 0], neckShadow);

// cape bone for the rear cloak & rear straw cascade
m.joint('cape', 'body', [0, 22, 8]);

// 16 smooth overlapping conical cloak panels flaring out naturally in BOTH X (58 px wide) and Z (35 px deep!)
for (let i = 0; i < 16; i++) {
  const a = (i / 16) * Math.PI * 2;
  const sx = Math.sin(a), cz = -Math.cos(a);
  const isFront = cz < -0.35;
  const isBack = cz > 0.25;
  const parent = isBack ? 'cape' : 'body';
  // gentle bell slope in front too: top tucked behind hands (z = -9.5), hem flares smoothly forward to z = -15.5!
  const rxTop = 19.0, rzTop = isFront ? 9.2 : 12.8;
  const rxBot = 29.4 + (i % 2) * 0.8;
  const rzBot = isFront ? 15.8 : (18.8 + (i % 2) * 0.8);
  const topY = isFront ? 15.6 : isBack ? 20.5 : 18.4;
  const aPt = [sx * rxTop, topY, cz * rzTop + 1.2];
  const bPt = [sx * rxBot, 0.1, cz * rzBot + 1.8];
  m.bar('skirt_' + i, parent, aPt, bPt, [12, 3], cloak, { ref: [sx, 0.28, cz], over: 0.9 });
}

// smooth sweeping U-draped horizontal cloth swags across front bell & sides (tapered seamlessly into skirt)
m.taper('swag_lo', 'body', [
  [-27.0, 3.8, -3.5], [-18.8, 5.2, -10.8], [-8.8, 3.8, -14.0], [0, 2.5, -14.8], [8.8, 3.8, -14.0], [18.8, 5.2, -10.8], [27.0, 3.8, -3.5],
], [2.6, 2.2], [2.6, 2.2], cloak, { parts: 6, ref: [0, 0.25, -1] });
m.taper('swag_mid', 'body', [
  [-25.0, 10.8, -2.8], [-16.8, 11.4, -8.8], [-7.8, 8.6, -11.6], [0, 7.2, -12.4], [7.8, 8.6, -11.6], [16.8, 11.4, -8.8], [25.0, 10.8, -2.8],
], [2.8, 2.3], [2.8, 2.3], cloak, { parts: 6, ref: [0, 0.25, -1] });
// lush rolled shoulder cloth folds directly below the puffy straw mane (billowing softly outward under the ruff)
for (const s of [-1, 1]) {
  const tag = s < 0 ? 'l' : 'r';
  m.taper('sh_drape_' + tag, 'body', [
    [s * 26.2, 16.8, -0.5], [s * 22.8, 17.8, -5.6], [s * 15.2, 14.4, -9.8], [s * 5.8, 11.2, -11.6],
  ], [4.6, 3.5], [1.9, 1.6], cloak, { parts: 4, ref: [s * 0.35, 0.3, -1] });
}
// rear sweeping drape fold on cape
m.taper('swag_bk', 'cape', [
  [-24.0, 11.0, 6.5], [-14.2, 12.6, 15.2], [0, 11.0, 19.0], [14.2, 12.6, 15.2], [24.0, 11.0, 6.5],
], [3.6, 2.8], [3.6, 2.8], cloak, { parts: 5, ref: [0, 0.2, 1] });

// ====================================================================
// 2. PUFFY RADIATING GOLDEN STRAW MANE & CURLY WISPS (360 degrees)
// ====================================================================
const strawFringe = seed => (u, v, w, h) => {
  const c = ((u * 7 + seed * 13) % 5);
  const tip = h - (c === 0 ? 0 : c === 1 ? 1 : c === 2 ? 2 : c === 3 ? 3 : 1);
  if (v >= tip) return false;
  if (v > h - 4 && ((u + seed) % 3 === 1)) return false;
  return true;
};

// 10 dense inner golden straw fringe cards creating a full flared shoulder-shawl foundation
for (let i = 0; i < 10; i++) {
  const a = (i / 10) * Math.PI * 2;
  const sx = Math.sin(a), cz = -Math.cos(a);
  const isFront = cz < -0.5;
  const isBack = cz > 0.25;
  const parent = isBack ? 'cape' : 'body';
  const yTop = isFront ? 21.8 : isBack ? 36.8 : 33.8;
  const yBot = isFront ? 11.5 : isBack ? 15.5 : 16.5;
  const rTop = isFront ? 8.2 : isBack ? 9.0 : 10.2;
  const rBot = isFront ? 11.8 : isBack ? 20.5 : 23.8;
  m.card('shawl_' + i, parent, [sx * rTop, yTop, cz * rTop - 0.8], [sx * rBot, yBot, cz * rBot], 13, strawDark, { face: [sx, 0.35, cz], mask: strawFringe(i) });
}

// fuller puffy shoulder-ruff straw locks: bulge OUTWARD wide at shoulders (y=24..33) with varied organic hem lengths!
const maneSideSpecs = [
  // [xRoot, yRoot, zRoot, xMid, yMid, zMid, xTip, yTip, zTip, w0]
  [7.0, 36.8, -7.6, 13.8, 33.8, -8.8, 20.4, 28.8, -8.5, 3.2],
  [7.8, 34.0, -6.8, 16.8, 31.2, -8.0, 24.2, 24.6, -7.2, 3.5],
  [8.6, 30.8, -5.4, 18.2, 28.0, -6.5, 25.8, 20.8, -5.5, 3.6],
  [9.0, 27.6, -4.4, 18.4, 23.8, -6.8, 24.2, 16.2, -7.6, 3.4],
  [8.6, 24.8, -6.8, 15.2, 20.2, -9.4, 19.2, 14.2, -10.4, 3.3],
  [9.0, 33.0, -1.2, 18.0, 29.0, -0.2, 25.0, 20.2, 1.6, 3.4],
  [9.2, 29.5, 2.4, 18.0, 25.0, 4.8, 24.0, 15.8, 7.2, 3.4],
  [8.2, 35.8, 1.8, 15.5, 31.8, 4.2, 21.4, 22.8, 7.0, 3.2],
];
for (const s of [-1, 1]) {
  const tag = s < 0 ? 'l' : 'r';
  maneSideSpecs.forEach(([xr, yr, zr, xm, ym, zm, xt, yt, zt, w0], i) => {
    m.taper('mane_' + tag + i, 'body', [
      [s * xr, yr, zr],
      [s * xm, ym, zm],
      [s * xt, yt, zt],
    ], [w0, 1.4], [0.32, 0.32], i % 2 ? strawDark : straw, { parts: 2, ref: [s * 0.45, 0.32, -0.8] });
  });
}

// shaggy crescent straw collar sweeping snugly across front chest RIGHT BELOW the hands & BEHIND the red rod
for (let i = 0; i < 9; i++) {
  const t = (i - 4) / 4; // -1..+1
  const xr = t * 11.2;
  const xt = t * 15.6;
  const yr = 21.8 + Math.abs(t) * 3.4; // rises nicely up behind the wrists so zero black gap shows below the rod!
  const yt = 11.8 + Math.abs(t) * 3.8 + (i % 2) * 1.1;
  const zr = -8.8 + Math.abs(t) * 1.4;
  const zt = -11.6 + Math.abs(t) * 1.8;
  const mid = [(xr + xt) * 0.5, (yr + yt) * 0.52 + 0.6, (zr + zt) * 0.52 - 0.3];
  m.taper('chest_st_' + i, 'body', [[xr, yr, zr], mid, [xt, yt, zt]], [3.1, 1.3], [0.32, 0.32], i % 2 ? straw : strawDark, { parts: 2, ref: [t * 0.25, 0.25, -1] });
}

// lush back golden straw cascade (12 overlapping curved bundles on cape)
for (let i = 0; i < 12; i++) {
  const a = (-0.82 + (i / 11) * 1.64) * Math.PI * 0.55;
  const sx = Math.sin(a), cz = Math.cos(a);
  const r0 = [sx * 8.2, 37.8 - (i % 2) * 2.0, cz * 6.5 + 0.8];
  const mid = [sx * 16.5, 29.0 - (i % 2) * 1.8, cz * 13.5 + 1.5];
  const tip = [sx * 22.8, 16.5 + (i % 2) * 2.2, cz * 18.2 + 1.8];
  m.taper('back_st_' + i, 'cape', [r0, mid, tip], [3.6, 1.5], [0.35, 0.35], i % 2 ? straw : strawDark, { parts: 2, ref: [sx, 0.25, cz] });
}

// 5 graceful S-curved loose straw tendrils clearly visible against the cloak & sky (exact painting placements!)
const wisps = [
  ['wisp_lu', 'body', [[-16.8, 30.8, -8.2], [-20.4, 32.8, -8.8], [-19.2, 35.6, -9.0], [-20.6, 38.0, -8.6]]],
  ['wisp_ll1', 'body', [[-18.8, 19.2, -9.2], [-22.2, 17.5, -11.4], [-19.6, 15.2, -12.6], [-22.6, 13.4, -12.8]]],
  ['wisp_ll2', 'body', [[-13.0, 17.0, -11.2], [-16.2, 15.0, -13.0], [-14.2, 13.4, -13.8], [-16.8, 12.2, -13.9]]],
  ['wisp_r1', 'body', [[17.2, 22.0, -8.8], [20.6, 20.6, -10.2], [22.8, 22.2, -10.4], [23.6, 24.4, -9.8]]],
  ['wisp_b1', 'cape', [[-5.5, 23.5, 14.8], [-8.0, 21.0, 17.2], [-6.2, 18.5, 18.4], [-7.8, 16.2, 18.6]]],
];
for (const [nm, par, pts] of wisps) {
  m.taper(nm, par, pts, 1.05, 0.28, straw, { parts: 4 });
}

// ====================================================================
// 3. HEAD, TEARDROP-OVAL WEATHERED WOOD FACE & GLOWING EYES/GRIN
// ====================================================================
m.joint('head', 'body', [0, 25, -3.5]);

// smooth teardrop-oval wood head core
m.taper('skull', 'head', [
  [0, 22.0, -5.8],
  [0, 27.0, -5.6],
  [0, 34.5, -5.5],
  [0, 40.5, -5.2],
  [0, 42.8, -4.8],
], [5.8, 6.2], [9.5, 9.5], woodHead, { parts: 4, ease: 0.7 });
m.taper('skull_mid', 'head', [
  [0, 23.5, -6.2],
  [0, 30.5, -6.0],
  [0, 37.5, -5.8],
  [0, 42.2, -5.4],
], [7.5, 7.0], [11.6, 9.6], woodHead, { parts: 3, ease: 0.65 });

// flat clean 14x20 oval weathered-wood front face slab
m.box('head', [-7, 22.0, -11.4], [14, 20, 1], woodHead, {
  mask: (f, x, y, w, h) => (f === 'north' || f === 'south') ? faceOval(x, y, w, h) : false,
  detail: { north: faceWood },
});
// flush emissive glowing eyes & razor-sharp jagged V-grin
m.box('head', [-7, 22.0, -11.48], [14, 20, 0], glowMat, {
  mask: (f, x, y, w, h) => f === 'north' && faceGlow(x, y, w, h) !== null,
  detail: { north: faceGlow },
});

// lush golden straw bangs & cheek curtains framing the teardrop face snugly under the hat brim
for (const s of [-1, 1]) {
  const tag = s < 0 ? 'l' : 'r';
  m.taper('bang_t_' + tag, 'head', [[s * 1.4, 43.2, -10.5], [s * 5.8, 41.8, -10.8], [s * 9.2, 37.4, -10.2]], [3.0, 1.8], [0.4, 0.4], straw, { parts: 2, ref: [0, 0.2, -1] });
  m.taper('bang_m_' + tag, 'head', [[s * 6.8, 41.2, -9.8], [s * 8.6, 34.5, -10.2], [s * 9.5, 26.8, -10.0]], [3.2, 2.0], [0.45, 0.45], straw, { parts: 2, ref: [s * 0.45, 0, -1] });
  m.taper('bang_b_' + tag, 'head', [[s * 7.6, 37.0, -8.5], [s * 10.8, 30.2, -9.0], [s * 13.2, 23.0, -9.2]], [3.4, 2.0], [0.45, 0.45], strawDark, { parts: 2, ref: [s * 0.5, 0, -1] });
  m.taper('bang_bk_' + tag, 'head', [[s * 4.8, 40.5, -0.5], [s * 7.2, 34.2, 2.2], [s * 8.8, 27.0, 4.5]], [4.0, 2.0], [0.5, 0.5], strawDark, { parts: 2, ref: [s * 0.3, 0, 1] });
}

// ====================================================================
// 4. SWEEPING WAVY WITCH HAT & TWO CROOKED TWIG HORNS (on head)
// ====================================================================
// inner underside closure around head
m.tilt('brim_core', 'head', [0, 42.8, -4.6], [15, 2, 14], [-4, 0, 0], hatMat);
m.tilt('brim_under', 'head', [0, 42.0, -4.6], [13, 1, 13], [-4, 0, 0], neckShadow);

// 16 smooth continuous wavy brim sectors (zero step-jumps! continuous trigonometric wave all 360 degrees)
const gauss = (a, center, width) => {
  let d = a - center;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.exp(-(d * d) / (2 * width * width));
};
for (let i = 0; i < 16; i++) {
  const a = (i / 16) * Math.PI * 2;
  const sx = Math.sin(a), cz = -Math.cos(a);
  const front = Math.max(0, -cz);
  const side = Math.abs(sx);
  const rxIn = 5.2, rzIn = 4.8;
  // smooth left-wing flare (around a = -1.25 rad / 5.03 rad) and slight taper at back
  const leftWing = gauss(a, Math.PI * 1.56, 0.55);
  const rightDip = gauss(a, Math.PI * 0.44, 0.65);
  const leftBackDroop = gauss(a, Math.PI * 1.24, 0.52);
  const rxOut = 21.4 + leftWing * 2.2 - Math.max(0, cz) * 2.6;
  const rzOut = 14.8 + Math.max(0, cz) * 1.8;
  // continuous wavy height: high arch over forehead (44.2), flared left wing, gentle side-back droop, dips softly behind candle
  const yOut = 39.8 + front * 4.2 - side * 1.1 + leftWing * 2.0 - leftBackDroop * 2.1 - rightDip * 1.8 + Math.sin(a * 2 + 0.5) * 0.8;
  const yIn = 42.8 + front * 1.2;
  const pIn = [sx * rxIn, yIn, cz * rzIn - 4.6];
  const pOut = [sx * rxOut, yOut, cz * rzOut - 4.6];
  const wSec = Math.round(8 + side * 3);
  m.bar('brim_' + i, 'head', pIn, pOut, [wSec, 2], hatMat, { ref: [0, 1, 0], over: 0.9 });
}

// smooth slouched conical witch-hat crown: inner core + 8 wide overlapping sloped felt panels (zero horizontal stair ledges!)
m.taper('crown', 'head', [
  [0, 42.4, -4.6],
  [0.5, 47.0, -4.1],
  [1.2, 51.0, -3.2],
  [0.6, 53.8, -2.2],
], [12.8, 11.8], [1.6, 1.6], hatMat, { parts: 4, ease: 1.25 });

for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2 + 0.2;
  const sx = Math.sin(a), cz = -Math.cos(a);
  m.taper('cr_fold_' + i, 'head', [
    [sx * 7.6, 42.2, cz * 6.9 - 4.6],
    [sx * 4.9 + 0.6, 47.6, cz * 4.5 - 3.9],
    [sx * 0.9 + 0.6, 54.1, cz * 0.9 - 2.2],
  ], [6.4, 1.9], [0.9, 0.9], hatMat, { parts: 2, ref: [sx, 0.35, cz] });
}

// two crooked gnarled charcoal-slate twig horns sprouting from crown sides
// left twig horn (viewer's left, x < 0, sharp gnarled S-bend up to y = 56.0)
m.taper('horn_l', 'head', [
  [-5.2, 47.4, -4.0],
  [-8.6, 48.2, -4.2],
  [-9.6, 51.0, -4.3],
  [-8.4, 53.2, -4.2],
  [-7.2, 54.6, -4.1],
  [-8.8, 56.0, -4.2],
], [2.1, 1.9], [0.3, 0.3], twigMat, { parts: 8, ease: 1.05 });
m.taper('horn_l_spur', 'head', [[-8.8, 48.5, -4.2], [-10.2, 47.9, -4.0], [-11.0, 48.7, -3.9]], 1.05, 0.25, twigMat, { parts: 2 });

// right twig horn (viewer's right, x > 0, crooked elbow up to y = 54.0)
m.taper('horn_r', 'head', [
  [5.2, 46.0, -4.0],
  [9.2, 46.6, -4.2],
  [10.0, 49.2, -4.3],
  [8.4, 51.6, -4.2],
  [7.8, 54.0, -4.1],
], [2.0, 1.8], [0.3, 0.3], twigMat, { parts: 8, ease: 1.05 });
m.taper('horn_r_spur', 'head', [[9.0, 46.8, -4.2], [10.6, 46.4, -4.0], [11.2, 47.3, -3.9]], 1.05, 0.25, twigMat, { parts: 2 });

// ====================================================================
// 5. FOREGROUND DARK ARMS, DELICATE HANDS & RED CANDLE-STICK
// ====================================================================
m.joint('hands', 'body', [0, 22, -13]);

// long unobstructed diagonal coral-red wooden handle in foreground (z = -15.6..-13.0)
const R0 = [-24.8, 4.8, -15.6];
const R1 = [11.8, 31.8, -13.0];
const rodAt = t => [R0[0] + (R1[0] - R0[0]) * t, R0[1] + (R1[1] - R0[1]) * t, R0[2] + (R1[2] - R0[2]) * t];

m.taper('rod_shaft', 'hands', [rodAt(0.0), rodAt(0.5), rodAt(0.95)], [1.4, 1.4], [1.7, 1.7], rodMat, { parts: 3 });
m.tilt('rod_pommel', 'hands', rodAt(-0.025), [2, 2, 2], [0, 0, -37], rodMat, { inflate: 0.15 });
// prominent turned red wooden bulb & flared collar/ferrule clearly visible before joining the white candle!
m.taper('rod_bulb', 'hands', [rodAt(0.90), rodAt(0.97), rodAt(1.04)], [2.0, 2.0], [3.3, 3.1], rodMat, { parts: 2 });
m.taper('rod_collar', 'hands', [rodAt(1.03), rodAt(1.09), rodAt(1.14)], [3.2, 3.0], [3.8, 3.5], rodMat, { parts: 2 });

// giant melting ivory-cream wax candle head shifted cleanly past the red ferrule (x = +13.2..+19.2, y = 30.8..40.4)
const C0 = [13.4, 40.2, -13.2];
const C1 = [19.0, 31.0, -12.5];
const waxAt = t => [C0[0] + (C1[0] - C0[0]) * t, C0[1] + (C1[1] - C0[1]) * t, C0[2] + (C1[2] - C0[2]) * t];

// warm-shaded cream-taupe cylindrical candle core
m.bar('wax_body_a', 'hands', waxAt(0.03), waxAt(0.97), [5, 4], waxCore, { ref: [0, 0, -1], over: 0.2 });
m.bar('wax_body_b', 'hands', waxAt(0.05), waxAt(0.95), [4, 5], waxCore, { ref: [0, 0, -1], over: 0.2 });
m.tilt('wax_top', 'hands', waxAt(0.01), [5, 2, 5], [0, 0, 32], waxDrip, { inflate: -0.08 });
m.tilt('wax_bot', 'hands', waxAt(0.97), [5, 2, 5], [0, 0, 32], waxCore, { inflate: -0.15 });

// 6 high-contrast bright ivory oozing wax drips cascading down the darker cream core!
const dripSpecs = [
  [-1.9, -1.7, 0.03, 0.74, 1.75],
  [-0.2, -2.35, 0.01, 0.92, 1.95],
  [1.5, -2.0, 0.04, 0.66, 1.75],
  [2.35, -0.4, 0.07, 0.82, 1.65],
  [-1.95, 1.55, 0.05, 0.78, 1.65],
  [1.35, 1.85, 0.06, 0.70, 1.65],
];
dripSpecs.forEach(([ox, oz, t0, t1, w0], i) => {
  const p0 = waxAt(t0), p1 = waxAt((t0 + t1) * 0.55), p2 = waxAt(t1);
  m.taper('drip_' + i, 'hands', [
    [p0[0] + ox * 0.86, p0[1], p0[2] + oz * 0.86],
    [p1[0] + ox * 1.06, p1[1], p1[2] + oz * 1.06],
    [p2[0] + ox * 1.0, p2[1] - 0.6, p2[2] + oz * 1.0],
  ], [w0, w0 * 0.85], [0.68, 0.68], waxDrip, { parts: 2 });
});

// curved charred black candle wick poking clearly from top-left center of candle
m.bar('wax_wick', 'hands', [13.2, 40.0, -13.2], [12.3, 41.8, -13.3], [1, 1], wickMat, { inflate: -0.22 });

// left slender dark forearm & delicate gnarled hand (viewer's left, x < 0, gripping rod around t = 0.55)
const gL = rodAt(0.55); // ~[-4.7, 19.6, -14.2]
m.taper('arm_l_fore', 'hands', [[-8.2, 18.2, -9.8], [-6.4, 18.8, -12.2], [gL[0] - 0.6, gL[1] - 0.6, gL[2] + 0.7]], [2.1, 1.9], [1.45, 1.35], handMat, { parts: 2 });
m.taper('palm_l', 'hands', [[gL[0] - 0.8, gL[1] - 0.8, gL[2] + 0.6], [gL[0] + 0.6, gL[1] + 0.1, gL[2] + 0.4]], [2.2, 1.5], [2.0, 1.4], handMat, { parts: 1 });
for (let i = 0; i < 4; i++) {
  const fPt = rodAt(0.51 + i * 0.023);
  m.taper('f_l' + i, 'hands', [
    [fPt[0] - 0.4, fPt[1] - 0.8, fPt[2] + 0.7],
    [fPt[0] - 0.15, fPt[1] + 0.65, fPt[2] - 1.15],
    [fPt[0] + 0.35, fPt[1] - 0.65, fPt[2] - 0.95],
  ], [0.85, 0.8], [0.44, 0.44], handMat, { parts: 2 });
}
m.taper('thumb_l', 'hands', [[gL[0] + 0.4, gL[1] - 0.7, gL[2] + 0.5], [gL[0] + 1.4, gL[1] + 0.5, gL[2] - 0.8], [gL[0] + 1.1, gL[1] + 1.3, gL[2] - 0.9]], 0.85, 0.42, handMat, { parts: 2 });

// right slender dark forearm & delicate gnarled hand (viewer's right, x > 0, wrist tucked neatly back toward neck shadow)
const gR = rodAt(0.76); // ~[3.0, 25.3, -13.6]
m.taper('arm_r_fore', 'hands', [[3.8, 20.8, -9.5], [3.6, 22.8, -11.6], [gR[0] + 0.4, gR[1] - 0.8, gR[2] + 0.7]], [2.0, 1.8], [1.4, 1.3], handMat, { parts: 2 });
m.taper('palm_r', 'hands', [[gR[0] + 0.7, gR[1] - 1.0, gR[2] + 0.6], [gR[0] - 0.4, gR[1] - 0.1, gR[2] + 0.4]], [2.2, 1.5], [2.0, 1.4], handMat, { parts: 1 });
for (let i = 0; i < 4; i++) {
  const fPt = rodAt(0.72 + i * 0.023);
  m.taper('f_r' + i, 'hands', [
    [fPt[0] + 0.4, fPt[1] - 0.8, fPt[2] + 0.7],
    [fPt[0] - 0.15, fPt[1] + 0.65, fPt[2] - 1.15],
    [fPt[0] - 0.5, fPt[1] - 0.55, fPt[2] - 0.95],
  ], [0.85, 0.8], [0.44, 0.44], handMat, { parts: 2 });
}
m.taper('thumb_r', 'hands', [[gR[0] - 0.4, gR[1] - 0.8, gR[2] + 0.5], [gR[0] - 1.4, gR[1] + 0.3, gR[2] - 0.8], [gR[0] - 1.1, gR[1] + 1.1, gR[2] - 0.9]], 0.85, 0.42, handMat, { parts: 2 });

module.exports = { tezcatara: m.done() };
