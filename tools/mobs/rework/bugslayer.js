// Bugslayer (The Mighty Rugged Warrior-Man, STS2 event) - rebuilt from the STS2 painting, 2026-12-29.
// Read off the painting at 37 px tall (built at K = 1.5, ~55 model px, scaled back by sizes.js):
//   1. Bright red-orange chitin insect mask: sleek pointed diamond silhouette with curved top crest horn (thin neon-green glowing
//      outer edge), flaring brow points, two tilted glossy black almond compound eyes with subtle glints, four individual tiny
//      ocelli flanking the central chitin bridge ridge, and two curved golden-tan mandibles below the cheeks;
//   2. Deep-purple cloth hood/turban drooping asymmetrically to the viewer-left (-x), studded on top with two dark emerald-jade
//      gems and thin green highlight rim; shaggy silver-grey hair sweeping out around the cheeks and nape;
//   3. Thick slate-blue wrapped neck scarf; heroic V-tapered segmented purple carapace breastplate (and curved 3-panel backplate)
//      with three glossy dark emerald-jade gems and a compact rust-copper shield codpiece;
//   4. Viewer-left arm (-x, arm_l): curved golden-tan honeycomb chitin pauldron with fang rim and inner circular rivet boss,
//      bulging bare crimson muscular arm, and upturned open red hand pooling and dripping bright glowing neon-green slime;
//   5. Viewer-right arm (+x, arm_r): layered golden-brown chitin armored shoulder/arm ending in a raised golden armored fist
//      gripping tied orange-brown stalks topped with curved bright green leaves, holding a plump cluster of glossy round teal
//      insect eggs backed by a curved pale tan bone shell with dark teal eye-spots and thin glowing green rim;
//   6. Clusters of dark blue-teal round eggs hanging at both hips over dark plum trousers and dark warrior boots;
//   7. Broad solid dark navy-blue notched crescent scythe blade anchored at the back waist harness, curving smoothly around
//      the left flank and forward across the thighs to a broad tapered crescent point on the right.
// Bones the animation moves: body, head, arm_l, arm_r, leg_l, leg_r (all hanging on body).
'use strict';
const { model, solid, stripe3, spot3, fade3, mottle3, topLight } = require('../sculpt');

const K = 1.5;
const P = (x, y, z = 0) => [x * K, y * K, z * K];
const Q = pts => pts.map(q => P(...q));
const k = v => (Array.isArray(v) ? v.map(q => q * K) : v * K);
const ri = v => Math.max(1, Math.round(v * K));

// ---- materials sampled from the painting
const maskRed = solid(['#ff8664', '#eb4b38', '#c62928', '#8a171c'], {
  y: [27.5 * K, 37.5 * K], grad: 1.35, start: 0.45,
  paint: [
    mottle3(0.2, 3, 2),
    topLight(0.35),
    fade3('#ffa07e', { at: p => -Math.abs(p[0]), from: -1.8 * K, to: 0, amount: 0.32 }),
  ],
});
const mandibleMat = solid(['#e4be6a', '#c49242', '#8e6022', '#583814'], {
  y: [27 * K, 30 * K], grad: 1.3, start: 0.4, paint: mottle3(0.25, 2, 7),
});
const hoodPurple = solid(['#7c418c', '#612c70', '#451c52', '#2b1236'], {
  y: [28 * K, 37 * K], grad: 1.5, start: 0.55,
  paint: [
    mottle3(0.4, 4, 3),
    stripe3('#32153d', { at: p => p[0] * 0.65 + p[1] * 0.55, period: 3.6 * K, width: 0.55 * K, soft: 0.85 * K, amount: 0.5 }),
  ],
});
const hairGrey = solid(['#7e828c', '#5b5e68', '#3b3c44', '#24242a'], {
  y: [26 * K, 33 * K], grad: 1.4, start: 0.48,
  paint: [
    mottle3(0.35, 3, 5),
    stripe3('#26262d', { at: p => p[0] * 1.4 + p[2] * 0.8, period: 1.6 * K, width: 0.45 * K, soft: 0.4 * K, amount: 0.62 }),
  ],
});
const scarfBlue = solid(['#586792', '#404c72', '#2b3352', '#1b2036'], {
  y: [25 * K, 29 * K], grad: 1.4, start: 0.45,
  paint: [
    mottle3(0.3, 4, 6),
    stripe3('#212740', { at: p => p[1] + p[0] * 0.16, period: 1.75 * K, width: 0.45 * K, soft: 0.5 * K, amount: 0.55 }),
  ],
});
const chestPurple = solid(['#ae6cba', '#8e529b', '#6c3a7a', '#4b2459', '#31143d'], {
  y: [15 * K, 27 * K], grad: 1.45, start: 0.58,
  paint: [
    mottle3(0.32, 5, 4),
    topLight(0.4),
    stripe3('#3a1848', { at: p => p[1] + Math.abs(p[0]) * 0.2, period: 4.0 * K, width: 0.35 * K, soft: 0.65 * K, amount: 0.42 }),
  ],
});
const gemEmerald = solid(['#4eb89d', '#248065', '#155442', '#0c3429'], {
  y: [16 * K, 37 * K], grad: 0.7, start: 0.85,
  paint: [
    (p, n) => (n[1] > 0.45 ? -1.0 : n[2] < -0.6 ? -0.35 : 0.45),
    mottle3(0.22, 2.5, 9),
  ],
});
const pauldronGold = solid(['#e6be6a', '#c6933d', '#926022', '#5d3714'], {
  y: [22 * K, 28 * K], grad: 1.4, start: 0.45,
  paint: [
    mottle3(0.28, 3, 2),
    topLight(0.45),
    spot3('#744718', { cell: 1.9 * K, r: 0.7 * K, seed: 4, chance: 0.9, soft: 0.25, amount: 0.72 }),
  ],
});
const armCrimson = solid(['#e8444a', '#c82b36', '#961c26', '#621017'], {
  y: [16 * K, 25 * K], grad: 1.5, start: 0.52,
  paint: [mottle3(0.38, 3.5, 8), topLight(0.35)],
});
const slimeGreen = solid(['#8aff24', '#62ff00', '#38cc00'], {
  glow: true, grad: 0.45, start: 0.35,
  paint: [mottle3(0.28, 2.5, 3)],
});
const chitinArm = solid(['#c49032', '#9c6b1d', '#6e4515', '#442511'], {
  y: [17 * K, 28 * K], grad: 1.5, start: 0.58,
  paint: [
    mottle3(0.32, 3.5, 7),
    stripe3('#381c0d', { at: p => p[1] - p[0] * 0.32, period: 1.85 * K, width: 0.45 * K, soft: 0.35 * K, amount: 0.78 }),
  ],
});
const fistGold = solid(['#e4ba3e', '#bc8c20', '#865c14', '#56380d'], {
  y: [22 * K, 27 * K], grad: 1.2, start: 0.42, paint: [mottle3(0.25, 2.5, 2), topLight(0.4)],
});
const stalkOrange = solid(['#e26826', '#b84218', '#7c2810'], {
  y: [19 * K, 28 * K], grad: 1.3, start: 0.45, paint: mottle3(0.28, 2, 5),
});
const leafGreen = solid(['#9ef028', '#68bd18', '#3c7a10'], {
  y: [24 * K, 29 * K], grad: 1.1, start: 0.35, paint: topLight(0.45),
});
const eggTeal = solid(['#62cfc4', '#37a095', '#216c6b', '#143c4a'], {
  y: [11 * K, 21 * K], grad: 1.0, start: 0.55,
  paint: [topLight(0.55), mottle3(0.2, 3, 6)],
});
const eggCoreMat = solid(['#1e575c', '#143b45', '#0d2632'], { y: [11 * K, 21 * K], grad: 1.0, start: 0.5 });
const hipEggMat = solid(['#4e8488', '#325f69', '#1e3e4c', '#122532'], {
  y: [9 * K, 19 * K], grad: 1.1, start: 0.6,
  paint: [topLight(0.45), mottle3(0.22, 2.5, 1)],
});
const sacTan = solid(['#d4cfaf', '#b5ae8c', '#857e63', '#56513e'], {
  y: [12 * K, 22 * K], grad: 1.45, start: 0.52,
  paint: [
    mottle3(0.35, 4, 4),
    stripe3('#665f4b', { at: p => p[1] * 0.7 - p[0] * 0.3, period: 3.4 * K, width: 0.4 * K, soft: 0.6 * K, amount: 0.38 }),
  ],
});
const codpieceRust = solid(['#a85038', '#7d3024', '#521c18', '#34100f'], {
  y: [11 * K, 17 * K], grad: 1.4, start: 0.5, paint: [mottle3(0.38, 3, 2), topLight(0.4)],
});
const pantsPlum = solid(['#5a2072', '#411257', '#2b0b3c', '#1b0628'], {
  y: [3 * K, 16 * K], grad: 1.5, start: 0.62,
  paint: [mottle3(0.38, 4, 3), stripe3('#21082e', { at: p => p[1] * 0.9 + p[0] * 0.35, period: 2.8 * K, width: 0.48 * K, soft: 0.6 * K, amount: 0.52 })],
});
const bootDark = solid(['#3c2b3e', '#2a1d2d', '#1b121e', '#110b14'], {
  y: [0, 7 * K], grad: 1.4, start: 0.5, paint: [mottle3(0.32, 3, 7), topLight(0.35)],
});
const bladeBlue = solid(['#586998', '#33406d', '#1b2450', '#0e1436'], {
  y: [4 * K, 18 * K], grad: 0.85, start: 0.55,
  paint: [
    topLight(0.75),
    mottle3(0.22, 5, 9),
    fade3('#6e80b4', { at: p => p[1], from: 9 * K, to: 16 * K, amount: 0.35 }),
  ],
});
const bladeEdge = solid(['#2a3666', '#172048', '#0c1130'], {
  y: [3 * K, 17 * K], grad: 0.7, start: 0.55,
  paint: [topLight(0.45), mottle3(0.22, 4.5, 5)],
});
const strapDark = solid(['#4a3228', '#33201a', '#1f1310'], {
  y: [12 * K, 26 * K], grad: 1.2, start: 0.5,
});

// Soft organic glossy egg shading for 4x4 faces (reads as plump glossy turquoise orbs!)
const makeSoftOrbDetail = (hi, light, mid, corner) => (x, y, w, h) => {
  const u = (x + 0.5) / w * 2 - 1;
  const v = (y + 0.5) / h * 2 - 1;
  const r = Math.hypot(u, v);
  if (r > 1.05) return corner;
  if (Math.hypot(u + 0.28, v + 0.30) < 0.44) return hi;
  if (r < 0.62) return light;
  if (r < 0.88) return mid;
  return corner;
};
const tealOrb = makeSoftOrbDetail('#7ae3d6', '#4ab8ac', '#2b8681', '#1a5057');
const hipOrb = makeSoftOrbDetail('#609ca0', '#41767f', '#27505c', '#16313e');
const eggAllFaces = { north: tealOrb, south: tealOrb, east: tealOrb, west: tealOrb, up: tealOrb, down: tealOrb };
const hipAllFaces = { north: hipOrb, south: hipOrb, east: hipOrb, west: hipOrb, up: hipOrb, down: hipOrb };

// Faceted glossy dark emerald teardrop jewel detail
const gemDetail = (x, y, w, h) => {
  const u = (x + 0.5) / w * 2 - 1;
  const v = (y + 0.5) / h * 2 - 1;
  const widthScale = v > 0 ? 1.0 + v * 0.45 : 1.05;
  const r = Math.hypot(u * widthScale, v * 0.96);
  if (r > 0.96) return '#4b2459';
  if (r > 0.74) return '#0f3d2f';
  if (Math.hypot(u - 0.22, v + 0.32) < 0.34) return '#7ef2d2';
  if (r < 0.48) return '#27876b';
  return '#175a46';
};

const m = model();

// ============================= BODY & TORSO =============================
m.joint('body', null, P(0, 14, 0));

// Pelvis, cinched waist, heroic broad V-tapered armored torso
m.box('body', P(-3.5, 13.0, -2.4), [ri(7.0), ri(3.6), ri(4.8)], pantsPlum);
m.box('body', P(-3.3, 16.0, -2.4), [ri(6.6), ri(3.6), ri(4.8)], chestPurple);
m.box('body', P(-4.5, 19.2, -2.9), [ri(9.0), ri(3.9), ri(5.8)], chestPurple);
m.box('body', P(-5.3, 22.6, -3.0), [ri(10.6), ri(3.5), ri(6.0)], chestPurple);

// Sculpted faceted front breastplate
m.tilt('chest_f_up', 'body', P(0, 23.4, -3.15), [ri(9.2), ri(3.5), ri(1.5)], [-12, 0, 0], chestPurple);
m.tilt('chest_f_mid', 'body', P(0, 20.1, -3.25), [ri(7.6), ri(3.2), ri(1.4)], [8, 0, 0], chestPurple);
m.tilt('chest_f_low', 'body', P(0, 17.3, -2.75), [ri(5.6), ri(2.6), ri(1.3)], [16, 0, 0], chestPurple);

// Curved purple carapace backplate (3 angled strips + central ridge)
m.tilt('back_c', 'body', P(0, 21.8, 3.2), [ri(5.6), ri(7.4), ri(1.5)], [-6, 0, 0], chestPurple);
m.tilt('back_l', 'body', P(-3.6, 22.0, 2.6), [ri(3.6), ri(6.8), ri(1.4)], [-5, 28, 0], chestPurple);
m.tilt('back_r', 'body', P(3.6, 22.0, 2.6), [ri(3.6), ri(6.8), ri(1.4)], [-5, -28, 0], chestPurple);
m.taper('back_spine', 'body', Q([[0, 25.4, 3.5], [0, 21.8, 4.0], [0, 17.4, 3.4]]), k([1.3, 0.9]), k([0.7, 0.6]), gemEmerald, { parts: 3 });

// Glossy dark-emerald faceted teardrop gems inset on breastplate & backplate (both front gems clearly visible!)
m.tilt('gem_chest_big', 'body', P(1.0, 23.1, -3.75), [ri(2.8), ri(3.2), ri(1.0)], [-12, -6, -4], gemEmerald, { detail: { north: gemDetail } });
m.tilt('gem_chest_low', 'body', P(-2.1, 20.5, -3.65), [ri(2.1), ri(2.0), ri(0.9)], [6, 14, 10], gemEmerald, { detail: { north: gemDetail } });
m.tilt('gem_chest_side', 'body', P(4.2, 21.8, -2.4), [ri(1.1), ri(2.0), ri(1.2)], [0, -35, 0], gemEmerald);
m.tilt('gem_back_c', 'body', P(0, 23.4, 3.85), [ri(2.2), ri(2.4), ri(0.9)], [0, 0, 0], gemEmerald, { detail: { south: gemDetail } });

// Waist belt & compact sculpted rust-copper shield codpiece
m.box('body', P(-3.7, 15.1, -2.9), [ri(7.4), ri(1.2), ri(5.8)], strapDark);
m.tilt('cod_top', 'body', P(0, 14.4, -3.0), [ri(3.2), ri(2.3), ri(1.2)], [10, 0, 0], codpieceRust);
m.taper('cod_tip', 'body', Q([[0, 13.7, -3.15], [0, 11.8, -2.75]]), k([2.6, 1.0]), k([0.6, 0.6]), codpieceRust, { parts: 2 });

// Hip egg clusters (plump organically staggered orbs packed snugly at both hips)
const leftHipEggs = [
  [-4.6, 16.0, -1.7], [-5.5, 14.5, -1.2], [-4.0, 14.1, -2.1], [-4.9, 12.8, -1.7],
];
leftHipEggs.forEach(([x, y, z]) => {
  m.box('body', P(x - 1.0, y - 1.0, z - 1.0), [3, 3, 3], hipEggMat, { inflate: -0.05, detail: hipAllFaces });
});
const rightHipEggs = [
  [3.9, 15.2, -0.9], [4.3, 13.6, -0.4], [4.1, 11.9, 0.0],
];
rightHipEggs.forEach(([x, y, z]) => {
  m.box('body', P(x - 1.0, y - 1.0, z - 1.0), [3, 3, 3], hipEggMat, { inflate: -0.05, detail: hipAllFaces });
});

// Thick slate-blue wrapped neck scarf / cowl
m.ring('scarf_ring', 'body', P(0, 26.9, -0.2), 3.15 * K, 6, [ri(1.6), ri(2.3)], scarfBlue, { axis: [0.06, 1, -0.05] });
m.tilt('scarf_fold', 'body', P(0.2, 27.6, -2.8), [ri(5.2), ri(1.6), ri(1.6)], [-8, 0, -5], scarfBlue);
m.box('body', P(-2.3, 25.8, -2.1), [ri(4.6), ri(2.6), ri(4.2)], scarfBlue);

// ============================= HEAD, MASK, HOOD & HAIR =============================
m.joint('head', 'body', P(0, 28.2, -0.2));

// Compact inner head core
m.box('head', P(-2.1, 28.8, -2.1), [ri(4.2), ri(4.8), ri(4.2)], hairGrey);

// Symmetric 9x8 exact-pixel insect mask face:
// x = 4 is the crisp 1-px central nose bridge ridge, separating 4 individual tiny ocelli dots at x = 3,5 (y = 2,4)
// and sleek inward-slanted almond compound eyes at x = 1..2 & x = 6..7!
const maskFaceDetail = (x, y, w) => {
  const cx = Math.floor(w / 2); // 4 on a 9-wide face
  const dx = Math.abs(x - cx);  // 0 at center, 1..4 outward
  // Tapered bottom-outer corners shaded dark to emphasize pointed beetle shield
  if (y >= 7 && dx >= 3) return '#781418';
  if (y === 6 && dx === 4) return '#901a1e';
  // True 1-px bright central chitin ridge down the bridge
  if (dx === 0 && y >= 0 && y <= 7) return y < 4 ? '#ffa88a' : '#ff7e5c';
  // Four individual tiny dark spider ocelli flanking the central bridge ridge (separated cleanly by dx = 0!)
  if (dx === 1 && (y === 2 || y === 4)) return '#23090e';
  // Two sleek inward-tilted almond compound eyes (outer high at dx=3,y=4..5; inner low at dx=2,y=5..6)
  if (dx === 3 && y === 4) return '#98aebc'; // crisp upper-outer specular glint on glossy eye
  if ((dx === 3 && y === 5) || (dx === 2 && y === 5) || (dx === 2 && y === 6)) return '#0b0a10';
  // Subtle dark crimson socket shadow framing the almond eye
  if ((dx === 2 && y === 4) || (dx === 3 && y === 6)) return '#8a171c';
  // Cheekbone ridge highlight above outer eye
  if (dx === 3 && y === 3) return '#ff9878';
  return null;
};

// Sleek pointed insect mask: exact 9x8 front plate + tapered pointed chin + angled cheekbones + curved horn crest
m.box('head', [-4.5, 29.0 * K, -3.7 * K], [9, 8, ri(1.7)], maskRed, { detail: { north: maskFaceDetail } });
m.taper('mask_chin', 'head', Q([[0, 29.7, -3.5], [0, 27.8, -3.3]]), k([3.0, 1.4]), k([0.5, 0.7]), maskRed, { parts: 3 });
m.tilt('mask_cheek_l', 'head', P(-2.6, 31.6, -2.5), [ri(1.1), ri(4.0), ri(2.0)], [0, 30, 14], maskRed);
m.tilt('mask_cheek_r', 'head', P(2.6, 31.6, -2.5), [ri(1.1), ri(4.0), ri(2.0)], [0, -30, -14], maskRed);
// Curved top horn crest tapering cleanly to sharp tip
m.taper('mask_crest', 'head', Q([[0, 33.8, -3.35], [-0.25, 35.6, -2.9], [-0.8, 37.3, -2.0]]), k([3.2, 1.4]), k([0.3, 0.45]), maskRed, { parts: 4, ease: 1.05 });
// Razor-thin neon-green glowing outer rim hugging tightly along the viewer-right crest silhouette
m.taper('mask_rim_g', 'head', Q([[2.05, 33.6, -3.2], [1.1, 35.3, -2.85], [-0.2, 37.1, -2.1]]), k([0.3, 0.3]), k([0.2, 0.2]), slimeGreen, { parts: 3 });
// Two crisp flaring upper-brow horns
m.taper('mask_ear_l', 'head', Q([[-2.2, 33.4, -3.05], [-3.3, 34.4, -2.4]]), k([1.2, 1.0]), k([0.28, 0.32]), maskRed, { parts: 2 });
m.taper('mask_ear_r', 'head', Q([[2.2, 33.4, -3.05], [3.1, 34.3, -2.4]]), k([1.2, 1.0]), k([0.28, 0.32]), maskRed, { parts: 2 });
// Two curved golden-tan mandibles hanging below lower cheeks
m.taper('mandible_l', 'head', Q([[-1.65, 29.9, -3.4], [-1.45, 28.7, -3.8], [-0.7, 27.6, -3.55]]), k([1.05, 0.95]), k([0.28, 0.28]), mandibleMat, { parts: 3 });
m.taper('mandible_r', 'head', Q([[1.65, 29.9, -3.4], [1.45, 28.7, -3.8], [0.7, 27.6, -3.55]]), k([1.05, 0.95]), k([0.28, 0.28]), mandibleMat, { parts: 3 });

// Asymmetrical drooping purple hood/turban: tucked snug behind +x crest, draping heavily to viewer-left (-x)
m.taper('hood_drape', 'head', Q([[0.6, 33.8, -0.5], [-1.4, 35.6, 0.2], [-4.0, 34.9, 0.7], [-5.8, 32.2, 1.1], [-6.1, 29.5, 1.1]]), k([4.4, 4.5]), k([1.3, 1.6]), hoodPurple, { parts: 5, ease: 1.15 });
m.tilt('hood_back', 'head', P(-0.6, 32.2, 1.85), [ri(4.8), ri(4.6), ri(2.6)], [10, 0, 12], hoodPurple);
// Two glossy dark emerald-jade chitin gems sitting flush on the hood + thin glowing green top rim
m.tilt('hood_gem_top', 'head', P(-1.4, 35.85, -1.05), [ri(2.3), ri(1.2), ri(1.9)], [16, 12, 18], gemEmerald, { detail: { up: gemDetail, north: gemDetail } });
m.tilt('hood_gem_side', 'head', P(-3.7, 34.35, -1.05), [ri(1.4), ri(1.0), ri(1.3)], [10, 28, 30], gemEmerald, { detail: { north: gemDetail } });
m.taper('hood_glow_rim', 'head', Q([[-0.2, 36.6, -1.2], [-1.9, 36.5, -0.6], [-3.5, 35.5, 0.0]]), k([0.32, 0.32]), k([0.24, 0.24]), slimeGreen, { parts: 3 });

// Flat layered shaggy silver-grey hair locks framing the cheeks and nape
const hairLocks = [
  [[-2.2, 31.4, -1.5], [-3.6, 29.3, -1.4], [-4.1, 27.6, -0.7], 2.0, [-0.8, 0, -0.6]],
  [[-2.1, 31.2, 0.4], [-3.5, 28.9, 1.1], [-3.8, 27.0, 1.7], 2.4, [-0.7, 0, 0.7]],
  [[0.0, 31.0, 2.0], [0.0, 28.7, 2.7], [0.0, 26.8, 2.9], 3.2, [0, 0, 1]],
  [[2.0, 31.1, 0.8], [3.1, 28.9, 1.3], [3.3, 27.1, 1.6], 2.2, [0.7, 0, 0.7]],
  [[2.2, 31.3, -1.1], [3.3, 29.3, -1.2], [3.6, 27.8, -0.9], 1.8, [0.8, 0, -0.6]],
];
hairLocks.forEach(([a, b, c, w, ref], i) => {
  m.taper('hair_' + i, 'head', Q([a, b, c]), k([w, 0.75]), k([0.55, 0.35]), hairGrey, { parts: 2, ref });
});

// ============================= VIEWER-LEFT ARM (-x, arm_l): HONEYCOMB PAULDRON + CRIMSON MUSCLE + SLIME HAND =============================
m.joint('arm_l', 'body', P(-5.8, 24.8, 0));

// Curved golden-tan honeycomb carapace pauldron capping the shoulder
m.tilt('pauldron_top', 'arm_l', P(-6.9, 26.1, -0.1), [ri(4.6), ri(2.3), ri(5.0)], [0, 0, -26], pauldronGold);
m.tilt('pauldron_out', 'arm_l', P(-8.4, 24.4, -0.1), [ri(2.0), ri(3.4), ri(4.8)], [0, 0, -12], pauldronGold);
m.tilt('pauldron_f', 'arm_l', P(-6.8, 24.8, -2.35), [ri(4.0), ri(2.8), ri(1.3)], [-14, 18, -14], pauldronGold);
m.tilt('pauldron_b', 'arm_l', P(-6.8, 24.8, 2.15), [ri(4.0), ri(2.8), ri(1.3)], [14, -18, -14], pauldronGold);
// Jagged fang-like lower trim on pauldron
[[-8.7, -1.3], [-9.0, 0.3], [-7.2, -2.5]].forEach(([x, z], i) => {
  m.taper('pfang_' + i, 'arm_l', Q([[x, 23.6, z], [x - 0.35, 22.0, z * 1.04]]), k([1.4, 0.85]), k([0.3, 0.3]), pauldronGold, { parts: 2 });
});
// Circular mechanical/chitin rivet boss at upper-inner pauldron corner
m.tilt('pauldron_rivet', 'arm_l', P(-4.7, 26.8, -2.2), [ri(1.5), ri(1.5), ri(1.1)], [0, 15, 0], pauldronGold, {
  detail: { north: (x, y, w, h) => (Math.hypot((x + 0.5) / w - 0.5, (y + 0.5) / h - 0.5) < 0.28 ? '#2b1b15' : null) },
});

// Bulging bare crimson muscular bicep, elbow, forearm
m.taper('arm_l_up', 'arm_l', Q([[-6.6, 24.5, -0.2], [-7.5, 21.5, -0.3], [-7.0, 18.8, -0.8]]), k([3.9, 3.7]), k([2.9, 2.8]), armCrimson, { parts: 3 });
m.taper('arm_l_low', 'arm_l', Q([[-7.0, 19.0, -0.8], [-5.7, 18.2, -2.8], [-4.1, 18.3, -4.6]]), k([3.0, 2.9]), k([2.1, 1.9]), armCrimson, { parts: 3 });

// Upturned open crimson hand + articulated red fingers + pooling/dripping bright glowing neon-green slime
m.tilt('hand_l_palm', 'arm_l', P(-2.7, 18.0, -5.4), [ri(3.2), ri(1.0), ri(2.8)], [10, -14, 10], armCrimson);
m.taper('hand_l_thumb', 'arm_l', Q([[-3.9, 18.3, -5.0], [-4.4, 19.8, -5.3], [-3.9, 21.0, -5.6]]), k([1.05, 0.85]), k([0.4, 0.4]), armCrimson, { parts: 2 });
[[-1.7, -6.1, -0.1, 18.6], [-1.4, -5.3, 0.3, 18.4], [-1.6, -4.6, -0.1, 18.1]].forEach(([x0, z0, x1, y1], i) => {
  m.taper('hand_l_f' + i, 'arm_l', Q([[x0, 17.95, z0], [x1, y1, z0 - 0.5]]), k([0.85, 0.7]), k([0.38, 0.38]), armCrimson, { parts: 2 });
});
m.tilt('slime_pool', 'arm_l', P(-2.5, 18.55, -5.45), [ri(2.7), ri(0.55), ri(2.2)], [10, -14, 10], slimeGreen);
m.taper('slime_thumb', 'arm_l', Q([[-3.7, 18.7, -5.2], [-4.1, 20.0, -5.45]]), k([0.45, 0.4]), k([0.26, 0.26]), slimeGreen, { parts: 2 });
m.taper('slime_drip', 'arm_l', Q([[-2.1, 18.1, -5.95], [-2.1, 16.3, -6.0], [-2.1, 14.7, -6.0]]), k([0.65, 0.5]), k([0.25, 0.25]), slimeGreen, { parts: 3 });

// ============================= VIEWER-RIGHT ARM (+x, arm_r): CHITIN ARMORED ARM + HELD LEAFY EGG-SAC CLUSTER =============================
m.joint('arm_r', 'body', P(5.6, 24.8, 0));

// Segmented golden-brown chitin shoulder & arm plates
m.taper('arm_r_sh', 'arm_r', Q([[5.2, 27.1, -0.3], [6.6, 25.0, -0.2], [6.9, 22.0, -0.2], [6.6, 19.6, -0.6]]), k([2.9, 3.8]), k([2.8, 3.0]), chitinArm, { parts: 4 });
m.taper('arm_r_sp1', 'arm_r', Q([[5.4, 26.8, -0.7], [6.5, 28.2, -1.1]]), k([1.3, 1.3]), k([0.32, 0.35]), chitinArm, { parts: 2 });
m.taper('arm_r_sp2', 'arm_r', Q([[6.6, 25.2, -0.7], [7.8, 26.1, -0.9]]), k([1.2, 1.2]), k([0.32, 0.35]), chitinArm, { parts: 2 });
// Armored forearm rising to raised fist
m.taper('arm_r_low', 'arm_r', Q([[6.6, 19.8, -0.6], [8.1, 22.0, -2.0], [9.3, 24.4, -3.6]]), k([3.0, 2.9]), k([2.1, 2.0]), chitinArm, { parts: 3 });
// Raised golden armored fist gripping the stalks prominently
m.tilt('fist_r', 'arm_r', P(9.6, 25.2, -4.0), [ri(2.5), ri(2.6), ri(2.4)], [8, -16, -10], fistGold);
m.tilt('fist_r_thumb', 'arm_r', P(8.7, 25.8, -4.8), [ri(1.2), ri(1.0), ri(1.2)], [0, 20, -24], fistGold);

// Tied orange-brown stalks flaring out cleanly above fist + curved arched bright green leaves
m.taper('stalk_l', 'arm_r', Q([[9.3, 26.0, -3.8], [8.0, 27.6, -3.9], [6.4, 27.9, -3.8]]), k([0.95, 0.85]), k([0.38, 0.38]), stalkOrange, { parts: 3 });
m.taper('stalk_r', 'arm_r', Q([[9.8, 26.0, -3.8], [11.0, 27.6, -3.9], [12.3, 27.1, -3.7]]), k([0.95, 0.85]), k([0.38, 0.38]), stalkOrange, { parts: 3 });
m.taper('leaf_l', 'arm_r', Q([[8.3, 27.2, -4.0], [7.2, 26.8, -4.2], [6.5, 25.3, -4.3]]), k([1.45, 0.48]), k([0.28, 0.28]), leafGreen, { parts: 3, ref: [0, 0, -1] });
m.taper('leaf_r', 'arm_r', Q([[10.9, 27.3, -3.9], [12.0, 26.8, -3.9], [12.5, 25.2, -3.8]]), k([1.5, 0.48]), k([0.28, 0.28]), leafGreen, { parts: 3, ref: [0, 0, -1] });
// Lower tied straps dropping cleanly into the egg-sac bundle
m.taper('tie_l', 'arm_r', Q([[9.3, 24.0, -3.8], [8.6, 20.1, -3.9]]), k([0.95, 0.78]), k([0.85, 0.72]), stalkOrange, { parts: 2 });
m.taper('tie_r', 'arm_r', Q([[9.9, 24.0, -3.8], [10.6, 20.1, -3.7]]), k([0.95, 0.78]), k([0.85, 0.72]), stalkOrange, { parts: 2 });

// Curved pale tan/bone papery egg-sac dome tucked neatly behind & cupping the outer (+x) curve of the eggs
const sacSpotDetail = (x, y, w, h) => {
  const u = (x + 0.5) / w;
  const v = (y + 0.5) / h;
  if (Math.hypot((u - 0.50) / 0.18, (v - 0.34) / 0.11) < 1.0) return '#154e45';
  if (Math.hypot((u - 0.54) / 0.13, (v - 0.62) / 0.08) < 1.0) return '#185a50';
  return null;
};
m.tilt('sac_dome', 'arm_r', P(10.0, 16.9, -3.0), [ri(4.2), ri(5.6), ri(3.6)], [8, -22, -14], sacTan);
m.tilt('sac_outer', 'arm_r', P(11.3, 17.2, -3.5), [ri(1.6), ri(4.0), ri(2.6)], [10, -32, -20], sacTan, { detail: { north: sacSpotDetail, west: sacSpotDetail } });
m.taper('sac_rim_g', 'arm_r', Q([[10.5, 19.9, -4.0], [11.9, 18.4, -3.9], [12.2, 15.9, -3.7]]), k([0.32, 0.32]), k([0.22, 0.22]), slimeGreen, { parts: 3 });
// Two small rust-brown spines rooted solidly inside the lower egg-sac dome (zero loose parts!)
[[8.4, -4.2], [10.1, -3.8]].forEach(([x, z], i) => {
  m.taper('sac_sp' + i, 'arm_r', Q([[x, 14.5, z], [x + (i ? 0.35 : -0.35), 12.4, z]]), k([0.85, 0.65]), k([0.25, 0.25]), stalkOrange, { parts: 2 });
});

// Dark-teal core inside the egg cluster + 10 plump organically staggered 4x4x4 glossy teal spheres
m.box('arm_r', P(7.0, 14.0, -5.0), [ri(4.2), ri(4.6), ri(2.8)], eggCoreMat);
const handEggs = [
  [8.1, 18.7, -4.6], [10.3, 18.5, -4.5],
  [6.9, 16.8, -4.7], [9.1, 17.0, -5.4], [11.1, 16.5, -4.7],
  [7.6, 14.9, -5.2], [9.8, 15.0, -5.4],
  [8.6, 13.5, -4.6],
  [7.8, 16.4, -2.9], [9.4, 15.2, -2.4],
];
handEggs.forEach(([x, y, z]) => {
  m.box('arm_r', [x * K - 2, y * K - 2, z * K - 2], [4, 4, 4], eggTeal, { inflate: -0.15, detail: eggAllFaces });
});

// ============================= LEGS & WARRIOR BOOTS =============================
const buildLeg = (name, xSign) => {
  const hipX = xSign * 2.25;
  const kneeX = xSign * 2.75;
  const ankleX = xSign * 3.05;
  m.joint(name, 'body', P(hipX, 13.5, 0));
  m.taper(name + '_thigh', name, Q([[hipX, 13.7, 0], [kneeX, 8.2, -0.25]]), k([4.1, 4.1]), k([3.0, 3.1]), pantsPlum, { parts: 2 });
  m.taper(name + '_shin', name, Q([[kneeX, 8.4, -0.25], [ankleX, 2.8, 0.2]]), k([2.9, 3.0]), k([2.2, 2.4]), bootDark, { parts: 2 });
  m.tilt(name + '_knee', name, P(kneeX, 8.2, -0.35), [ri(3.2), ri(1.4), ri(3.2)], [0, 0, xSign * 4], strapDark);
  m.box(name, P(ankleX - 1.35, 0, -1.6), [ri(2.7), ri(2.8), ri(3.2)], bootDark);
  m.taper(name + '_foot', name, Q([[ankleX, 1.25, -1.0], [ankleX + xSign * 0.4, 0.85, -3.5]]), k([2.5, 1.9]), k([1.4, 1.0]), bootDark, { parts: 2, ref: [0, 1, 0] });
};
buildLeg('leg_l', -1);
buildLeg('leg_r', 1);

// ============================= HUGE SOLID BROAD CURVED DARK-BLUE NOTCHED SCYTHE BLADE =============================
// Anchored securely to body back waist belt; spine ridge hugs the upper edge of the broad blade all the way to the tip (zero slits!)
m.taper('blade_anchor', 'body', Q([[-2.2, 16.0, 2.6], [-5.6, 16.2, 3.4], [-8.8, 15.8, 2.7]]), k([1.5, 1.2]), k([1.3, 1.0]), strapDark, { parts: 2 });

const bladeCenterPts = [
  [-8.6, 15.3, 2.7],
  [-11.8, 14.8, 0.2],
  [-12.6, 12.8, -3.5],
  [-9.8, 10.0, -7.2],
  [-4.2, 7.8, -9.3],
  [2.5, 6.8, -9.3],
  [9.2, 6.3, -7.3],
  [14.8, 6.5, -3.0],
];
// Upper spine ridge stays tightly overlapped along the entire arc into the tip
const spineRidgePts = [
  [-8.6, 16.1, 2.7],
  [-11.8, 15.7, 0.2],
  [-12.5, 13.8, -3.4],
  [-9.8, 11.1, -7.1],
  [-4.2, 8.9, -9.2],
  [2.5, 7.8, -9.2],
  [9.2, 7.0, -7.3],
  [14.6, 6.65, -3.1],
];
m.taper('scythe_blade', 'body', Q(bladeCenterPts), k([0.85, 3.8]), k([0.32, 0.5]), bladeEdge, { parts: 9, ref: [0, 1, 0], ease: 2.2 });
m.taper('scythe_spine', 'body', Q(spineRidgePts), k([1.15, 1.4]), k([0.4, 0.4]), bladeBlue, { parts: 9, ref: [0, 1, 0], ease: 2.2 });
m.taper('scythe_n1', 'body', Q([[-11.6, 15.3, -1.7], [-12.5, 16.6, -2.0]]), k([0.8, 1.4]), k([0.32, 0.32]), bladeBlue, { parts: 1 });
m.taper('scythe_n2', 'body', Q([[-6.8, 10.2, -8.1], [-7.2, 11.6, -8.5]]), k([0.8, 1.6]), k([0.32, 0.35]), bladeBlue, { parts: 1 });

module.exports = { bugslayer: m.done() };
