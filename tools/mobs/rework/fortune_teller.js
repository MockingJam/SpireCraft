// Fortune Teller (STS2 event NPC, Crystal Sphere) - rebuilt from the STS2 scene painting, 2026-12-29.
// Read off the painting at 36 design units tall (2.1 blocks in game; built at K = 1.4 for crisp face/hands):
//   1. Wide dark indigo-violet hooded cloak: tall sleek pointed hood whose tip hooks cleanly to her right (-x), broad
//      sweeping A-line draped shoulders flowing seamlessly into wide open hanging sleeves with sharp pointed hems;
//   2. Ornate dark iron-pewter ladder/chain trim: two parallel metallic rails joined by rungs forming a sharp pointed
//      Gothic arch proud of the hood opening, and running down the front opening edges of both wide sleeves;
//   3. Shadowed face inside the hood: four narrow glowing lavender-white slanting eyes in two pairs (upper pair longer,
//      lower pair slimmer directly beneath), a delicate silver V-shaped brow ornament with tiny center pendant above,
//      a deep slate-violet pleated face veil covering the lower face/chin, and grey wisps with pewter ear pendants;
//   4. Big glowing violet-blue crystal ball held directly in front of the chest (front within 12 design px so she
//      stands cleanly behind a table): smooth swirling deep indigo-violet core, electric blue-violet glow, thin icy rim;
//   5. Slender dark blue hands (lit bright electric sky-blue by the orb) with long pointed claw-like fingers rising
//      vertically on either side of the crystal ball;
//   6. Full lower dark indigo pleated robe to the floor and a continuous sculpted curved back cape for all-around views.
// Colours: cloak #5d52a8 / #3b2d80 / #26195e / #180f44 / #0f082c; veil #5a5e8c / #342f60 / #201a3e / #130f28;
// pewter trim #6c7480 / #4e5662 / #323842 / #1d2228; hands #cfe2ff / #4a80ec / #203476 / #101638;
// eyes #ffffff / #ebe4ff / #c4b4ff (glow); orb #eef5ff / #9298fc / #4d3de8 / #241086 / #14064e (glow).
// Bones: body (root), head (neck pivot), arm_l, arm_r, cape (back cloak), orbit (crystal ball slow spin).
const { model, solid, fade3, mottle3, topLight, noise3, smooth, clamp } = require('../sculpt');

const K = 1.4;
const P = (x, y, z = 0) => [x * K, y * K, z * K];
const Q = pts => pts.map(q => P(...q));
const deg = p => Math.atan2(p[0], -p[2]) * 180 / Math.PI;
const mixHex = (a, b, t) => {
  t = clamp(t);
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = s => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * t).toString(16).padStart(2, '0');
  return '#' + ch(16) + ch(8) + ch(0);
};

// ---- colours sampled from fortune_teller.png
const pleat = (color, period, width, amount, maxY = 23 * K) => p => {
  const v = ((deg(p) % period) + period) % period;
  const d = Math.abs(v - period / 2) - width / 2;
  const low = smooth((maxY - p[1]) / (7 * K));
  const t = smooth(0.5 - d / 2.2) * amount * low;
  return t > 0.03 ? { color, t } : 0;
};

const cloak = solid(['#5a50a6', '#3b2d80', '#271a60', '#191046', '#10092e'], {
  y: [0, 36 * K], grad: 1.5, start: 0.9,
  paint: [
    mottle3(0.4, 7, 3),
    topLight(0.55),
    pleat('#0d0726', 18, 3.2, 0.72, 23 * K),
    pleat('#43378e', 36, 3.0, 0.32, 23 * K),
    (p, n) => (p[1] > 21 * K && p[0] < -2.0 * K && n[1] > 0.2 ? -0.75 : 0),
  ],
});

const hoodMat = solid(['#6b62b8', '#463890', '#2d1f6a', '#1c124c', '#120a34'], {
  y: [25 * K, 37 * K], grad: 1.65, start: 0.75,
  paint: [
    mottle3(0.36, 5, 6),
    topLight(0.45),
    (p, n) => (p[0] < -0.3 * K && n[0] < -0.18 ? -0.8 : 0),
  ],
});

const sleeveDark = solid(['#150d36', '#0d0724', '#070416'], { y: [3 * K, 26 * K], grad: 1.0 });
const robeInner = solid(['#281c5e', '#1c1248', '#130b34', '#0b0622'], {
  y: [0, 24 * K], grad: 1.3, start: 0.65,
  paint: [mottle3(0.38, 6, 9), pleat('#09051c', 14, 2.5, 0.75, 20 * K)],
});

const voidMat = solid(['#0d0a15', '#07050d', '#040308'], { grad: 0 });
const veilMat = solid(['#5a608e', '#353062', '#211c42', '#14102a'], {
  y: [24.5 * K, 28.8 * K], grad: 1.5, start: 0.8,
  paint: [
    mottle3(0.3, 3, 4),
    p => (p[1] > 27.95 * K ? { color: '#6e76aa', t: 0.7 } : 0),
    p => (Math.abs(p[0]) < 0.55 * K && p[1] < 27.95 * K ? -0.6 : Math.abs(Math.abs(p[0]) - 1.15 * K) < 0.42 * K ? 0.7 : 0),
  ],
});

const pewter = solid(['#68727e', '#4c5460', '#333944', '#1f242c'], {
  y: [8 * K, 34 * K], grad: 0.6, start: 0.65,
  paint: [mottle3(0.38, 3, 2), topLight(0.45)],
});
const silver = solid(['#c2ccd8', '#98a2b2', '#707a8a'], { y: [26 * K, 33 * K], grad: 0.4, start: 0.35 });
const wispMat = solid(['#5a6070', '#3e4454', '#262a36'], { y: [25 * K, 31 * K], grad: 0.8 });

const eyeGlow = solid(['#ffffff', '#f0eaff', '#cabaff'], {
  y: [28 * K, 31 * K], grad: 0.5, start: 0.25, glow: true,
});

// Blue hands lit intensely on the inner (orb-facing) side, deep indigo-blue on outer wrist/back
const ORB_Y = 21.2, ORB_Z = -6.0;
const ORB_C = P(0, ORB_Y, ORB_Z);
const handMat = solid(['#d6e6ff', '#6294f4', '#3054be', '#192662', '#0f1436'], {
  y: [17 * K, 26 * K], grad: 0.5, start: 1.5,
  paint: [
    mottle3(0.3, 3, 5),
    (p, n) => {
      const dx = -p[0], dy = ORB_C[1] - p[1], dz = ORB_C[2] - p[2];
      const l = Math.hypot(dx, dy, dz) || 1;
      const facing = (dx * n[0] + dy * n[1] + dz * n[2]) / l;
      const prox = smooth((6.8 * K - l) / (2.6 * K));
      if (facing > 0.2 && prox > 0.1) return { color: '#d4e4ff', t: smooth((facing - 0.15) / 0.7) * prox * 0.92 };
      if (facing > -0.15 && prox > 0.2) return { color: '#4c82ee', t: prox * 0.6 };
      return 0;
    },
    fade3('#111438', { at: p => p[1], from: 19.2 * K, to: 17.2 * K, amount: 0.78 }),
  ],
});
const clawTip = solid(['#eef4ff', '#b4d0ff', '#6c98f2'], { y: [22 * K, 26 * K], grad: 0.4, start: 0.15 });

// Crystal ball (12x12x12, cut: 3 -> front at z = -10.3 <= 12 design px):
// Continuous smooth 3D cosmic gradient with organic swirling nebula clouds (zero square seam, zero hard pinwheel hooks!)
const ORB_R = 5.95;
const orbMat = solid(['#eef5ff', '#9aa4ff', '#5242ea', '#2b169e', '#160654'], {
  y: [17 * K, 25.5 * K], grad: 0, start: 2, glow: true,
  paint: (p, n) => {
    const dx = p[0] - ORB_C[0], dy = p[1] - ORB_C[1], dz = p[2] - ORB_C[2];
    const r3d = Math.hypot(dx, dy, dz) || 1;
    // Smooth angular distance from the nearest cardinal axis (0 at center of each flat face, 1 on diagonal bevel corners)
    const maxAxis = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) / r3d;
    // Continuous radial coordinate: 0 at face centers, ~0.5 at flat-face rim, ~0.85..1.0 across outer bevels
    const rad = clamp(Math.sqrt(Math.max(0, 1 - maxAxis * maxAxis)) * 1.18, 0, 1);

    // Organic soft nebula swirl in 3D (smooth warped noise, no symmetric straight-line artifacts)
    const wx = p[0] + (noise3(p, 3.6, 5) - 0.5) * 3.0;
    const wy = p[1] + (noise3(p, 3.6, 17) - 0.5) * 3.0;
    const wz = p[2] + (noise3(p, 3.6, 29) - 0.5) * 3.0;
    const cloud = noise3([wx, wy, wz], 3.1, 41);
    const fine = noise3(p, 1.8, 73);
    const star = noise3(p, 1.1, 97);

    // Core-to-rim continuous color blend:
    // 0.00..0.46: deep cosmic indigo vortex (#14064e <-> #2c169c)
    // 0.46..0.72: vivid electric violet-blue (#3d2ad8 -> #6a66f6)
    // 0.72..0.88: luminous periwinkle halo (#8892fc -> #c6d4ff)
    // 0.88..1.00: bright icy-white outer rim (#e6f0ff -> #f6faff)
    const rWarped = clamp(rad + (cloud - 0.5) * 0.16, 0, 1);
    let c;
    if (rWarped < 0.48) {
      const k1 = smooth((cloud * 0.75 + fine * 0.25 - 0.25) / 0.55);
      c = mixHex('#14064e', '#2d18a2', k1);
      if (rWarped > 0.30) c = mixHex(c, '#3e2cd8', smooth((rWarped - 0.30) / 0.18) * 0.7);
    } else if (rWarped < 0.72) {
      c = mixHex('#3c2ad6', '#7272f8', smooth((rWarped - 0.48) / 0.24));
      c = mixHex(c, '#5444ec', (1 - cloud) * 0.3);
    } else if (rWarped < 0.88) {
      c = mixHex('#787cfa', '#c4d2ff', smooth((rWarped - 0.72) / 0.16));
    } else {
      c = mixHex('#cad8ff', '#f4f8ff', smooth((rWarped - 0.88) / 0.12));
    }
    // Delicate pinpoint star sparkles in the mid-inner nebula
    if (star > 0.84 && rWarped < 0.68) c = mixHex(c, '#dce8ff', 0.65);
    return c;
  },
});

const ladderDetail = (x, y, w) => {
  if (x === 0 || x === w - 1) return (y % 2 === 0 ? '#5c6470' : '#3c434e');
  return (y % 3 === 0 ? '#545c68' : '#110a2a');
};
const ladderFace = { detail: { north: ladderDetail, south: ladderDetail } };

const m = model();
m.joint('body', null, P(0, 16, 0));

// ---- internal torso & lower robe core
m.box('body', [-6.5, 18.0 * K, -3.5 * K], [13, 12, 8], cloak);
m.box('body', [-5.5, 7.0 * K, -3.2 * K], [11, 16, 7], robeInner);

const torn = seed => (f, x, y) => {
  if (f === 'up') return false;
  const c = (Math.imul(x + 3 + seed * 11, 2654435761) >>> 10) % 5;
  return y >= (c === 0 ? 0 : c < 3 ? 1 : 2);
};
const roundPt = (a, y, rx, rz, cz = 0.2) => P(Math.sin(a * Math.PI / 180) * rx, y, cz - Math.cos(a * Math.PI / 180) * rz);

// Lower pleated oracle robe (10 panels reaching the ground y = 0)
for (let i = 0; i < 10; i++) {
  const a = -162 + i * 36;
  const isFront = Math.abs(a) < 75;
  const topR = isFront ? [4.2, 3.2] : [4.7, 3.8];
  const hemR = isFront ? [7.1, 5.4] : [7.9, 6.1];
  m.bar('robe_' + i, 'body',
    roundPt(a, 20.0, topR[0], topR[1], 0.3),
    roundPt(a, 0.2, hemR[0], hemR[1], 0.5),
    [7, 1], isFront ? robeInner : cloak,
    { ref: [Math.sin(a * Math.PI / 180), 0, -Math.cos(a * Math.PI / 180)], mask: torn(i + 2) });
}

// Smooth A-line draped shoulder mantle flowing seamlessly out from the hood base into the sleeves
for (const s of [-1, 1]) {
  const tag = s < 0 ? '_l' : '_r';
  m.taper('shld_top' + tag, 'body', Q([[s * 2.2, 27.9, -0.2], [s * 6.4, 25.9, -0.35], [s * 10.1, 22.3, -0.9]]), [6.6, 7.6], [6.2, 6.6], cloak, { parts: 2, ref: [0, 0, 1] });
  m.bar('shld_bk' + tag, 'body', P(s * 3.6, 27.3, 2.5), P(s * 9.8, 21.6, 2.2), [7, 4], cloak, { ref: [s * 0.25, 0.2, 1], over: 0.6 });
  m.bar('lapel' + tag, 'body', P(s * 3.4, 26.4, -2.5), P(s * 5.4, 15.8, -3.4), [4, 2], cloak, { ref: [s * 0.35, 0, -1], over: 0.3 });
}

// ---- sculpted curved back cape (7 overlapping curved panels, zero shoulder-blade gaps)
m.joint('cape', 'body', P(0, 26.8, 2.0));
const capeAngles = [-102, -128, -155, 180, 155, 128, 102];
capeAngles.forEach((a, i) => {
  const radA = a * Math.PI / 180;
  const isOuter = Math.abs(a) < 115;
  const topRx = isOuter ? 7.6 : 5.8, topRz = isOuter ? 3.2 : 4.2;
  const hemRx = isOuter ? 11.0 : 9.6, hemRz = isOuter ? 5.8 : 7.4;
  const hemY = 0.8 + (i % 2) * 0.7;
  m.bar('cape_' + i, 'cape',
    roundPt(a, isOuter ? 25.0 : 27.2, topRx, topRz, 0.9),
    roundPt(a, hemY, hemRx, hemRz, 1.4),
    [8, 1], cloak,
    { ref: [Math.sin(radA), 0, -Math.cos(radA)], mask: torn(i + 17) });
});
m.bar('cape_yoke', 'cape', P(0, 27.6, 2.6), P(0, 20.0, 5.2), [14, 2], cloak, { ref: [0, 0.2, 1], over: 0.5 });

// ---- head: tall sleek hooked hood, proud Gothic pewter ladder-arch, dark void, 4 eyes, silver V, pleated veil
m.joint('head', 'body', P(0, 25.5, 0.2));

m.ball('hood_dome', 'head', P(0, 29.0, 0.7), [11, 9, 11], hoodMat, { cut: 3 });
m.box('head', [-4.5, 25.4 * K, -3.5 * K], [9, 9, 6], voidMat);

// Tall smooth sloping hood cone converging cleanly to a sharp hooked point at (-2.4, 36.4, 1.1)
const APEX = [-0.45, 36.7, 0.4];
m.taper('hood_slp_l', 'head', Q([[-4.2, 29.8, -1.4], [-2.4, 33.6, -0.45], APEX]), [3.0, 6.0], [1.0, 1.6], hoodMat, { parts: 3, ease: 1.0 });
m.taper('hood_slp_r', 'head', Q([[4.0, 29.8, -1.4], [2.1, 33.6, -0.45], APEX]), [3.0, 6.0], [1.0, 1.6], hoodMat, { parts: 3, ease: 1.0 });
m.taper('hood_slp_f', 'head', Q([[0, 31.8, -3.15], [-0.2, 34.4, -1.25], APEX]), [4.8, 2.3], [1.1, 1.1], hoodMat, { parts: 2, ease: 1.0 });
m.taper('hood_slp_b', 'head', Q([[0, 29.0, 4.35], [-0.25, 33.2, 2.55], APEX]), [7.2, 3.2], [1.2, 1.2], hoodMat, { parts: 3, ease: 1.0 });
// Sharp slender hooked tip curving left (-x) and gently down like the painting
m.taper('hood_hook', 'head', Q([[-0.45, 36.3, 0.38], [-1.35, 37.55, 0.78], [-2.4, 36.45, 1.15]]), [1.85, 1.85], [0.36, 0.42], hoodMat, { parts: 3 });
m.taper('hood_fold_r', 'head', Q([[3.0, 30.5, -0.2], [2.15, 33.1, 0.28], [1.05, 34.6, 0.6]]), [1.7, 2.4], [0.4, 0.6], hoodMat, { parts: 2 });

for (const s of [-1, 1]) {
  const tag = s < 0 ? '_l' : '_r';
  m.bar('hood_side' + tag, 'head', P(s * 3.8, 31.0, -2.0), P(s * 4.5, 25.0, -1.3), [3, 6], hoodMat, { ref: [s, 0, -0.2], over: 0.4 });
  m.bar('hood_brim' + tag, 'head', P(s * 0.2, 32.9, -2.9), P(s * 4.0, 29.8, -2.7), [3, 3], hoodMat, { ref: [s * 0.4, 0.6, -1], over: 0.4 });
}
m.bar('hood_nape', 'head', P(0, 29.6, 4.1), P(0, 24.4, 4.6), [11, 3], hoodMat, { ref: [0, 0, 1], over: 0.4 });

// Signature dark pewter ladder/chain Gothic arch proud of hood opening, tucking neatly inward at lower cheeks
const archOuter = Q([
  [-4.1, 26.2, -3.1], [-4.55, 28.9, -3.95], [-3.3, 31.15, -4.42], [-1.55, 32.55, -4.68],
  [0, 33.85, -4.85],
  [1.55, 32.55, -4.68], [3.3, 31.15, -4.42], [4.55, 28.9, -3.95], [4.1, 26.2, -3.1],
]);
const archInner = Q([
  [-3.4, 26.5, -3.0], [-3.65, 28.75, -3.78], [-2.55, 30.55, -4.22], [-1.15, 31.75, -4.48],
  [0, 32.75, -4.62],
  [1.15, 31.75, -4.48], [2.55, 30.55, -4.22], [3.65, 28.75, -3.78], [3.4, 26.5, -3.0],
]);
m.taper('arch_out', 'head', archOuter, 0.72, 0.72, pewter, { parts: 8, curve: false });
m.taper('arch_in', 'head', archInner, 0.66, 0.66, pewter, { parts: 8, curve: false });
for (let i = 0; i < archOuter.length; i++) {
  m.taper('arch_rung_' + i, 'head', [archInner[i], archOuter[i]], 0.56, 0.56, pewter, { parts: 1 });
}

// Flat dark void slab behind the eyes
m.box('head', [-4, 27.6 * K, -3.7 * K], [8, 6, 2], voidMat);

// Delicate silver V-shaped brow ornament with tiny center pendant drop
for (const s of [-1, 1]) {
  const tag = s < 0 ? '_l' : '_r';
  m.taper('brow_v' + tag, 'head', Q([[s * 1.45, 31.45, -3.72], [0, 30.55, -3.8]]), 0.40, 0.38, silver, { parts: 1 });
}
m.taper('brow_drop', 'head', Q([[0, 30.55, -3.82], [0, 29.85, -3.82]]), 0.46, 0.32, silver, { parts: 1 });

// Four sleek glowing lavender-white slanting eyes
for (const s of [-1, 1]) {
  const tag = s < 0 ? '_l' : '_r';
  m.taper('eye_u' + tag + '_a', 'head', Q([[s * 2.45, 30.35, -3.72], [s * 1.35, 29.92, -3.82]]), [0.34, 0.4], [0.80, 0.42], eyeGlow, { parts: 2 });
  m.taper('eye_u' + tag + '_b', 'head', Q([[s * 1.35, 29.92, -3.82], [s * 0.48, 29.48, -3.84]]), [0.80, 0.42], [0.30, 0.4], eyeGlow, { parts: 1 });
  m.taper('eye_d' + tag + '_a', 'head', Q([[s * 1.85, 29.22, -3.75], [s * 1.12, 28.95, -3.82]]), [0.28, 0.38], [0.60, 0.4], eyeGlow, { parts: 1 });
  m.taper('eye_d' + tag + '_b', 'head', Q([[s * 1.12, 28.95, -3.82], [s * 0.48, 28.68, -3.84]]), [0.60, 0.4], [0.26, 0.38], eyeGlow, { parts: 1 });
}

// Pleated dark slate-violet face veil covering chin & lower face
m.bar('veil_front', 'head', P(0, 28.35, -3.8), P(0, 24.8, -4.0), [5, 2], veilMat, { ref: [0, 0, -1], over: 0.2 });
for (const s of [-1, 1]) {
  const tag = s < 0 ? '_l' : '_r';
  m.bar('veil_side' + tag, 'head', P(s * 1.85, 28.3, -3.45), P(s * 2.05, 25.0, -3.5), [2, 2], veilMat, { ref: [s * 0.6, 0, -0.8], over: 0.2 });
  m.taper('wisp' + tag, 'head', Q([[s * 2.55, 30.8, -3.65], [s * 2.8, 28.9, -3.55], [s * 2.5, 27.0, -3.5]]), 0.42, 0.28, wispMat, { parts: 2 });
  m.taper('earring' + tag, 'head', Q([[s * 2.95, 28.5, -3.48], [s * 3.02, 26.6, -3.48]]), 0.64, 0.42, silver, { parts: 2 });
}

// ---- arms: sleek sweeping wide cloak sleeves tapering to sharp pointed hems + pewter ladder borders + blue clawed hands
const buildArm = s => {
  const tag = s < 0 ? '_l' : '_r';
  const arm = 'arm' + tag;
  m.joint(arm, 'body', P(s * 6.4, 25.6, -0.3));

  // Smooth continuous sweeping outer sleeve curve from shoulder down to sharp pointed tail (zero boxy elbow step!)
  m.taper('slv_outer' + tag, arm, Q([
    [s * 7.6, 25.0, -0.5],
    [s * 10.6, 21.1, -1.15],
    [s * 11.6, 14.5, -1.45],
    [s * 11.3, 8.2, -1.4],
    [s * 10.3, 2.6, -1.2],
  ]), [6.8, 7.2], [0.65, 0.85], cloak, { parts: 5, ease: 1.25, ref: [s * 0.75, 0.15, -0.5] });

  // Front sleeve fold draping beside forearm + back sleeve wrap closing cleanly to the cape
  m.bar('slv_fr' + tag, arm, P(s * 7.8, 23.6, -3.0), P(s * 9.5, 9.2, -4.3), [6, 2], cloak, { ref: [s * 0.42, 0, -0.9], mask: torn(s < 0 ? 41 : 47) });
  m.bar('slv_bk' + tag, arm, P(s * 8.4, 23.8, 2.2), P(s * 10.2, 10.2, 2.7), [6, 2], cloak, { ref: [s * 0.5, 0, 0.85], mask: torn(s < 0 ? 53 : 59) });
  m.bar('slv_in' + tag, arm, P(s * 6.8, 22.0, -2.5), P(s * 8.3, 12.2, -3.3), [5, 3], sleeveDark, { ref: [s * 0.3, 0, -1], over: 0.3 });

  // Dark pewter ladder-trim flush along the inner front sleeve edge
  m.bar('slv_trim' + tag, arm, P(s * 5.65, 19.4, -4.45), P(s * 8.05, 8.8, -4.95), [3, 1], pewter, { ref: [s * 0.38, 0, -0.92], over: 0.2, ...ladderFace });

  // Slender blue-lit forearm & upright palm placed cleanly outside the crystal ball bevel (zero finger clipping!)
  m.taper('fore' + tag, arm, Q([[s * 6.85, 17.0, -3.7], [s * 5.75, 18.2, -4.95], [s * 5.05, 19.3, -5.85]]), [2.5, 2.5], [1.8, 1.8], handMat, { parts: 3 });
  m.bar('palm' + tag, arm, P(s * 5.0, 19.1, -6.0), P(s * 4.72, 22.3, -6.08), [2, 3], handMat, { ref: [0, 0, 1], over: 0.25 });

  // Four slender clawed fingers rising gracefully along the orb sides, curling sharply up with bright icy tips
  const fingers = [
    [0.68, 24.55, 0.14],
    [0.20, 25.65, 0.05],
    [-0.28, 26.15, 0.0],
    [-0.74, 25.4, 0.06],
  ];
  fingers.forEach(([dz, topY, extraX], fi) => {
    m.taper('fing' + tag + fi, arm, Q([
      [s * (4.82 + extraX), 22.1, -6.0 + dz],
      [s * (4.62 + extraX * 0.7), (22.1 + topY) * 0.52, -6.0 + dz * 0.95],
      [s * (4.26 + extraX * 0.4), topY, -6.0 + dz * 0.85],
    ]), [0.88, 0.88], [0.28, 0.28], fi >= 1 && fi <= 2 ? clawTip : handMat, { parts: 2 });
  });
  m.taper('thumb' + tag, arm, Q([
    [s * 4.88, 20.2, -6.55],
    [s * 4.48, 21.4, -7.38],
    [s * 4.12, 22.35, -7.75],
  ]), [0.92, 0.88], [0.32, 0.32], handMat, { parts: 2 });
};
buildArm(-1);
buildArm(1);

// ---- glowing crystal ball on 'orbit' bone (12x12x12, front at z = -10.3 <= 12 design px)
m.joint('orbit', 'body', ORB_C);
m.ball('crystal_ball', 'orbit', ORB_C, [12, 12, 12], orbMat, { cut: 3 });

module.exports = { fortune_teller: m.done() };
