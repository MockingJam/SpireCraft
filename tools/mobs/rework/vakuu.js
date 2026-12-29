// Vakuu, the Contract Devil (Ancient) - rebuilt from the STS2 painting (scene/vakuu.png).
// Measured at ~54 px tall (3.4 blocks in-game, ground y = 0, facing -z, viewer's left = x < 0):
//   1. Gaunt deep slate-navy blue demon crouched/seated low in extreme spidery asymmetry:
//      - viewer's left (right) arm arches up-out to a sharp bony elbow (~y 39), long thin forearm dropping to a huge
//        splayed 5-fingered clawed hand planted flat on the floor with 3 separated antique-gold finger rings;
//      - viewer's right (left) leg is drawn steeply up until the sharp knee rises beside his cheek/collar (~y 36), shin
//        dropping steeply to a bare 5-toed foot on the floor; his other leg folds horizontally along the ground;
//      - viewer's right (left) arm reaches high up-right (~y 51 elbow), long forearm dropping to pin down the rolled
//        top of a large unrolled aged parchment contract scroll ('X _____' signature line + dense script, curling on floor);
//   2. Slender tilted oval blue head with FOUR glowing golden-yellow crescent eyes (two squinting main eyes + two
//      smaller brow eyes above), wide curved open laughing grin with dark interior, pale mauve gums, and sharp teeth;
//   3. Two massive heavy ribbed terracotta/rust-red horns emerging horizontally from temples, sweeping wide out, up,
//      and inward in a smooth crescent before flicking outward at tapered tips;
//   4. Thick braided antique-gold chain looping around the neck with THREE distinct miniature spiky gold crowns;
//   5. Weathered dark maroon-brown tattered shawl draped diagonally over his right shoulder & upper chest (leaving
//      lower chest & pecs visible) with matching tattered back cloak and hip loincloth;
//   6. Huge folded dusty rose-wine leathery bat wings rising behind both shoulders to sharp claw-tipped peaks, smooth
//      continuous angled membrane panels wrapping around his back; slender curled blue demon tail behind.
// Colours sampled from scene/vakuu.png:
//   - Skin:   lit #4e6480, mid #354860, shadow #223044, deep #172130
//   - Horns:  lit #c66242, mid #9e462d, shadow #732e1d, deep #4c1d12
//   - Eyes:   glow #fff176 -> #ffca32 -> #e89518
//   - Wings:  lit #aa5165, mid #893c4f, shadow #642737, deep #431825
//   - Cloth:  lit #84534e, mid #693f3d, shadow #502e2e, deep #341c1d
//   - Gold:   lit #d0b458, mid #ad8e38, shadow #826622, deep #584314
//   - Scroll: lit #967b5e, mid #80674c, shadow #69533c, deep #4c3a29 (ink #342419)
// Bones animated (generic idle): body, head (neck pivot), wing_l, wing_r, cape, tail, tail_1.
const { model, solid, stripe3, fade3, mottle3, topLight } = require('../sculpt');

// ---- materials
const skin = solid(['#4f6582', '#3f536c', '#304157', '#233144', '#182333'], {
  y: [0, 52], grad: 1.65, start: 0.72,
  paint: [
    mottle3(0.4, 7, 3),
    topLight(0.35),
    fade3('#243245', { at: p => p[1], from: 11, to: 1, amount: 0.3 }),
  ],
});
const clawM = solid(['#304054', '#222f3f', '#17202c', '#101620'], {
  y: [0, 7], grad: 1.1, start: 0.8,
  paint: [mottle3(0.3, 3, 5), topLight(0.35)],
});

// Smooth, un-aliased transverse horn growth rings (>= 1.1 texel wide) following each horn's curve center
const hornM = solid(['#c66243', '#ab4f34', '#8d3c26', '#6c2b1b', '#4d1e13'], {
  y: [36, 55], grad: 1.5, start: 0.65,
  paint: [
    mottle3(0.28, 5, 7),
    topLight(0.45),
    stripe3('#521e13', {
      at: p => {
        const isL = p[0] < -3.5;
        const cx = isL ? -12.6 : 6.0, cy = isL ? 46.8 : 48.4;
        const ang = Math.atan2(p[1] - cy, (isL ? -(p[0] - cx) : (p[0] - cx)));
        return ang * 8.5;
      },
      period: 3.4, width: 1.15, soft: 0.85, amount: 0.52,
    }),
  ],
});
const eyeGlow = solid(['#fff482', '#ffcf38', '#ea9a1c'], { y: [38, 47], grad: 0.7, start: 0.4, glow: true });
const cloth = solid(['#865550', '#6f4441', '#583434', '#422526', '#2e1819'], {
  y: [4, 34], grad: 1.45, start: 0.68,
  paint: [
    mottle3(0.42, 6, 4),
    stripe3('#3b2021', { at: p => p[0] * 0.6 + p[1] * 0.35, period: 5.0, width: 1.2, soft: 1.3, amount: 0.38 }),
  ],
});
const gold = solid(['#d2b65a', '#b0913a', '#886c24', '#624b16', '#44340f'], {
  y: [0, 34], grad: 1.0, start: 0.72,
  paint: [mottle3(0.38, 3, 9), topLight(0.45)],
});
const goldDark = solid(['#9a7d2c', '#765d1e', '#523f13'], { y: [20, 34], grad: 0.8, start: 0.7 });
const wingMem = solid(['#ab5165', '#924154', '#793345', '#5f2535', '#441825'], {
  y: [2, 53], grad: 1.75, start: 0.65,
  paint: [
    mottle3(0.42, 10, 6),
    stripe3('#521f2d', { at: p => p[0] * 0.75 + p[2] * 0.3, period: 6.5, width: 1.5, soft: 1.8, amount: 0.35 }),
  ],
});
const wingBone = solid(['#8e3d50', '#732e3f', '#592130', '#3f1622'], {
  y: [4, 54], grad: 1.5, start: 0.7,
  paint: [mottle3(0.3, 5, 2), topLight(0.4)],
});
const wingClaw = solid(['#c2775f', '#9a5844', '#723d2e'], { y: [46, 55], grad: 1.0, start: 0.7 });
const scrollM = solid(['#967b5e', '#82684d', '#6b553e', '#55422f', '#403021'], {
  y: [0, 26], grad: 1.25, start: 0.7,
  paint: [mottle3(0.32, 5, 11), topLight(0.28)],
});
const scrollIn = solid(['#543f2d', '#402f21', '#2c2016'], {
  y: [18, 26], grad: 0.8, start: 0.7,
  paint: stripe3('#1f150e', { at: p => Math.hypot(p[1] - 22.8, p[2] + 13.5), period: 1.2, width: 0.45, soft: 0.2, amount: 0.85 }),
});

// Flush face painting on the 7x8 front of Vakuu's curved head: smooth cheeks + curved U-shaped gleeful laughing grin!
const faceDetail = (x, y, w, h) => {
  // Subtle curved laugh-lines under the eyes (dark slate-blue, not harsh black)
  if (y === 2 && (x === 1 || x === 5)) return '#223044';
  // Gleeful wide smiling mouth curving UP at outer corners (y=3..6)
  if (y === 3 && (x === 0 || x === 6)) return '#3d1d2a';
  if (y === 4 && x >= 0 && x <= 6) {
    if (x === 0 || x === 6) return '#5c2a3a';
    return x % 2 === 1 ? '#e5d1d5' : '#945160'; // upper sharp teeth & mauve gums
  }
  if (y === 5 && x >= 1 && x <= 5) {
    if (x === 1 || x === 5) return '#3b1b28';
    return '#13070f'; // deep dark laughing mouth hollow
  }
  if (y === 6 && x >= 2 && x <= 4) {
    return x === 3 ? '#d8bfc4' : '#804352'; // curved lower lip & teeth arch
  }
  return null;
};

// Top parchment page: crisp 'X' and signature line + fine manuscript lines
const scrollTopDetail = (x, y, w, h) => {
  if ((y === 1 || y === 3) && (x === 2 || x === 4)) return '#2d1e15';
  if (y === 2 && x === 3) return '#2d1e15';
  if (y === 3 && x >= 6 && x <= w - 2) return '#39271c';
  if (y >= 5 && y <= h - 1 && y % 2 === 1 && x >= 2 && x <= w - 2) {
    if ((x + y * 5) % 7 === 0) return null;
    return '#493424';
  }
  return null;
};

// Lower parchment page: fine aged manuscript lines only
const scrollBodyDetail = (x, y, w, h) => {
  if (y >= 1 && y <= h - 2 && y % 2 === 1 && x >= 2 && x <= w - 2) {
    if (x === w - 2 && y % 4 === 1) return null;
    if ((x * 3 + y * 5) % 8 === 0) return null;
    return '#473323';
  }
  return null;
};

const m = model();
m.joint('body', null, [0, 15, 2]);

// ================================================================ 1. PELVIS, TORSO & LOINCLOTH
m.ball('pelvis', 'body', [-1.2, 5.2, 3.2], [13, 9, 10], cloth, { cut: 3, flat: 'down' });
m.tilt('loin_f', 'body', [-1.0, 7.6, -1.7], [11, 5, 2], [-14, 0, -4], cloth);
m.tilt('loin_l', 'body', [-7.2, 6.4, 2.4], [3, 6, 8], [0, 12, 16], cloth);
m.tilt('loin_r', 'body', [5.0, 6.2, 2.4], [3, 6, 8], [0, -12, -14], cloth);
m.tilt('loin_b', 'body', [-1.2, 6.8, 8.0], [12, 6, 3], [16, 0, 0], cloth);

// Gaunt blue torso leaning subtly forward & slightly angled to viewer's left
m.taper('spine', 'body', [[-1.2, 8.5, 3.6], [-1.7, 16.5, 2.6], [-2.3, 24.2, 1.3], [-2.6, 29.8, 0.7]], [9.4, 6.2], [11.2, 7.2], skin, { parts: 4, ease: 1.1 });
m.tilt('chest_u', 'body', [-2.2, 24.4, 0.2], [12, 9, 6], [10, 0, -4], skin);
m.tilt('pec_l', 'body', [-4.8, 21.4, -2.5], [5, 5, 2], [14, 14, -6], skin);
m.tilt('pec_r', 'body', [0.6, 21.4, -2.5], [5, 5, 2], [14, -14, 6], skin);
m.tilt('scap_l', 'body', [-5.0, 25.4, 4.2], [5, 8, 2], [-8, -14, -8], skin);
m.tilt('scap_r', 'body', [1.2, 25.4, 4.2], [5, 8, 2], [-8, 14, 8], skin);
m.bar('clavicle', 'body', [-9.8, 28.4, 0.9], [5.8, 28.0, 1.1], [4, 5], skin, { over: 0.6 });

// ================================================================ 2. TATTERED MAROON MANTLE & BACK CAPE
const tornMask = seed => (f, x, y, w, h) => {
  if (f === 'up') return false;
  const r = (Math.imul(x + 3 + seed * 11, 2654435761) >>> 10) % 6;
  return y >= (r < 2 ? 0 : r < 4 ? 1 : r === 4 ? 2 : 3);
};
// Sweeping diagonal shoulder shawl over right shoulder (viewer's left) & across upper chest
m.tilt('shawl_sh_l', 'body', [-8.6, 29.8, 0.8], [9, 4, 8], [8, 8, -18], cloth);
m.tilt('shawl_chest', 'body', [-5.0, 26.2, -2.8], [11, 6, 2], [15, 14, -26], cloth);
m.tilt('shawl_chest2', 'body', [-1.2, 28.0, -2.5], [7, 4, 2], [12, -10, 20], cloth);
// Smooth overlapping ragged drape down viewer's left chest/armpit
m.bar('shawl_hang_a', 'body', [-10.8, 29.2, -1.6], [-12.6, 15.8, -2.6], [8, 2], cloth, { ref: [-0.42, 0, -1], mask: tornMask(1) });
m.bar('shawl_hang_b', 'body', [-7.2, 27.6, -2.9], [-9.2, 18.2, -3.5], [7, 2], cloth, { ref: [-0.18, 0, -1], mask: tornMask(2) });
m.bar('shawl_side_l', 'body', [-11.5, 28.8, 2.0], [-13.8, 16.0, 3.0], [6, 2], cloth, { ref: [-1, 0, 0.25], mask: tornMask(3) });
m.tilt('shawl_sh_r', 'body', [6.0, 29.0, 1.5], [7, 4, 7], [6, -12, 20], cloth);
m.bar('shawl_side_r', 'body', [7.8, 28.2, 2.6], [10.0, 19.4, 3.8], [5, 2], cloth, { ref: [0.85, 0, 0.5], mask: tornMask(4) });
m.bar('shawl_collar', 'body', [-6.5, 30.8, 4.1], [4.5, 30.4, 4.3], [4, 3], cloth, { ref: [0, 0.3, 1] });

// Curved tattered back mantle on 'cape' bone
m.joint('cape', 'body', [-2, 29.4, 4.9]);
m.bar('cape_c', 'cape', [-2.0, 29.5, 5.1], [-1.5, 14.5, 7.5], [9, 2], cloth, { ref: [0, 0.15, 1], mask: tornMask(5) });
m.bar('cape_l', 'cape', [-7.2, 29.0, 4.3], [-9.2, 15.2, 6.2], [7, 2], cloth, { ref: [-0.5, 0.1, 0.86], mask: tornMask(6) });
m.bar('cape_r', 'cape', [3.4, 28.8, 4.5], [5.4, 16.2, 6.4], [7, 2], cloth, { ref: [0.5, 0.1, 0.86], mask: tornMask(7) });

// ================================================================ 3. ANTIQUE-GOLD CHAIN & THREE MINIATURE CROWNS
m.taper('chain_f', 'body', [
  [-6.2, 31.2, -0.7], [-5.8, 27.6, -3.9], [-4.2, 25.0, -5.0],
  [-1.6, 24.3, -5.3], [1.2, 25.1, -4.8], [2.8, 28.0, -3.1], [3.3, 31.0, -0.4],
], 1.45, 1.45, i => (i % 2 ? goldDark : gold), { parts: 10 });
m.taper('chain_b', 'body', [
  [-6.2, 31.2, -0.7], [-5.2, 31.8, 3.1], [-1.5, 32.0, 4.5], [2.2, 31.8, 3.1], [3.3, 31.0, -0.4],
], 1.35, 1.35, i => (i % 2 ? goldDark : gold), { parts: 6 });

// Three crisp miniature golden crowns threaded onto the chain (compact ring bands with short crown points!)
const miniCrown = (name, cx, cy, cz, rz, ry) => {
  m.tilt(name + '_b', 'body', [cx, cy, cz], [2, 2, 2], [12, ry, rz], gold, { inflate: -0.1 });
  // Compact top/bottom crown points (short sharp regal points, not long legs)
  for (const [j, dx] of [-0.6, 0, 0.6].entries()) {
    m.taper(name + '_p' + j, 'body', [
      [cx + dx, cy - 0.8, cz - 0.55], [cx + dx * 1.15, cy - 1.65, cz - 0.85],
    ], 0.55, 0.2, gold, { parts: 1 });
  }
};
miniCrown('crown_a', -4.4, 24.6, -5.3, -26, 24);
miniCrown('crown_b', -1.6, 23.9, -5.7, -4, 4);
miniCrown('crown_c', 1.3, 24.8, -5.2, 22, -20);

// ================================================================ 4. OVAL TILTED HEAD, ALL 4 GLOWING EYES, CURVED GRIN & HEAVY HORNS
m.joint('head', 'body', [-2.3, 30.8, 0.4]);
m.taper('neck', 'head', [[-2.3, 29.8, 0.5], [-2.8, 33.0, -0.5], [-3.3, 36.2, -1.5]], [5.8, 5.4], [5.0, 4.8], skin, { parts: 3 });

// Smooth egg/oval demonic skull (beveled dome forehead naturally rounded with cut: 3, NO boxy brow_cap!)
m.ball('skull', 'head', [-3.6, 41.2, -2.0], [10, 12, 10], skin, { cut: 3 });
// Sleek tapered jaw & rounded chin curving smoothly into the oval skull
m.tilt('jaw_core', 'head', [-3.6, 36.4, -2.7], [6, 4, 6], [-14, 0, -4], skin);
m.tilt('chin_tip', 'head', [-3.6, 35.1, -3.5], [4, 2, 4], [-18, 0, -4], skin);
// Small cupped demon ears tucked under the horn roots
m.tilt('ear_l', 'head', [-8.5, 39.2, -1.6], [2, 3, 2], [0, -22, -16], skin);
m.tilt('ear_r', 'head', [1.3, 39.2, -1.6], [2, 3, 2], [0, 22, 16], skin);

// Thin flush curved face panel nested INSIDE the rounded oval skull (zero overhanging box corners!)
m.tilt('face_front', 'head', [-3.6, 39.8, -6.45], [7, 8, 1], [-11, 0, -4], skin, { detail: { north: faceDetail } });

// ALL FOUR GLOWING GOLDEN-YELLOW CRESCENT EYES cleanly visible on the front contour!
// Lower main squinting gleeful eyes (curved slightly up at outer corners)
m.tilt('eye_ml', 'head', [-5.5, 42.1, -7.25], [2, 1, 1], [-10, 18, 16], eyeGlow, { inflate: -0.22 });
m.tilt('eye_mr', 'head', [-1.7, 42.3, -7.25], [2, 1, 1], [-10, -18, -16], eyeGlow, { inflate: -0.22 });
// Upper smaller glowing brow eyes resting cleanly on the sloped rounded forehead (in front of skull surface!)
m.tilt('eye_ul', 'head', [-5.3, 44.8, -6.35], [2, 1, 1], [-36, 16, 20], eyeGlow, { inflate: -0.3 });
m.tilt('eye_ur', 'head', [-1.9, 45.0, -6.35], [2, 1, 1], [-36, -16, -20], eyeGlow, { inflate: -0.3 });

// TWO MASSIVE HEAVY RIBBED TERRACOTTA-RED HORNS (silky smooth wide C/S-curves, crisp bull-horn tips!)
// Viewer's left horn (x < 0)
m.taper('horn_l', 'head', [
  [-7.2, 41.2, -1.6], [-12.4, 40.2, -2.0], [-17.6, 41.2, -1.8],
  [-20.4, 44.2, -1.6], [-18.8, 47.8, -1.8], [-15.0, 50.6, -2.2],
  [-13.0, 52.6, -2.6], [-15.2, 54.0, -3.0], [-17.8, 54.2, -3.3],
], [6.4, 5.8], [0.55, 0.55], hornM, { parts: 12, ease: 1.35 });
// Viewer's right horn (x > 0) - rises slightly higher and bolder as in painting
m.taper('horn_r', 'head', [
  [0.1, 41.8, -1.5], [5.4, 41.8, -1.9], [10.6, 43.8, -1.7],
  [13.8, 47.4, -1.5], [12.0, 51.0, -1.7], [8.0, 53.2, -2.1],
  [5.8, 54.8, -2.5], [7.8, 56.0, -2.9], [10.4, 56.2, -3.2],
], [6.6, 6.0], [0.55, 0.55], hornM, { parts: 12, ease: 1.35 });

// ================================================================ 5. RIGHT ARM (VIEWER'S LEFT, x < 0): WIDE HIGH ELBOW + SPLAYED HAND WITH 3 GOLD RINGS
// Smoothly arched bony elbow (no protruding square cap) dropping to the planted wrist
m.taper('r_uarm', 'body', [
  [-8.6, 28.4, 0.6], [-14.2, 32.2, -0.4], [-19.6, 36.6, -1.8], [-23.4, 39.4, -3.1], [-24.1, 38.4, -3.5],
], [4.2, 4.0], [3.2, 3.2], skin, { parts: 6, ease: 1.1 });
m.taper('r_farm', 'body', [
  [-24.0, 38.8, -3.4], [-23.4, 29.4, -6.2], [-21.8, 19.0, -9.8], [-19.8, 7.6, -13.4],
], [3.4, 3.4], [2.8, 2.8], skin, { parts: 6, ease: 1.0 });

// Arched hand flowing naturally from wrist down into wide knuckles on the floor
m.taper('r_wrist_arch', 'body', [
  [-19.8, 7.8, -13.4], [-19.6, 5.2, -15.4], [-19.6, 3.1, -17.4],
], [4.2, 3.2], [8.2, 2.4], skin, { parts: 3 });

const finger = (name, pts, clawPts, w0 = 2.0) => {
  m.taper(name, 'body', pts, [w0, w0 * 0.88], [w0 * 0.72, w0 * 0.66], skin, { parts: 3 });
  m.taper(name + '_cl', 'body', clawPts, [w0 * 0.74, w0 * 0.68], [0.25, 0.25], clawM, { parts: 2, ease: 0.9 });
};
finger('rf_0', [[-23.2, 3.1, -16.8], [-26.2, 2.0, -18.8], [-28.4, 1.3, -20.4]], [[-28.2, 1.3, -20.2], [-31.4, 0.3, -23.0]], 1.7);
finger('rf_1', [[-21.5, 3.3, -17.6], [-23.1, 2.2, -20.7], [-24.3, 1.4, -23.1]], [[-24.2, 1.4, -22.9], [-25.8, 0.25, -27.1]], 2.0);
finger('rf_2', [[-19.4, 3.4, -18.0], [-19.6, 2.3, -21.5], [-19.8, 1.5, -24.3]], [[-19.8, 1.5, -24.1], [-20.0, 0.25, -28.9]], 2.1);
finger('rf_3', [[-17.1, 3.3, -17.6], [-16.1, 2.2, -20.9], [-15.3, 1.4, -23.5]], [[-15.4, 1.4, -23.3], [-14.0, 0.25, -27.7]], 2.0);
finger('rf_4', [[-15.8, 2.8, -15.6], [-13.4, 1.8, -16.8], [-11.5, 1.2, -17.8]], [[-11.7, 1.2, -17.7], [-8.4, 0.3, -18.8]], 1.8);

// THREE SLEEK, SEPARATED ANTIQUE-GOLD RINGS (band, ornate crest, miniature crown)
m.tilt('ring_1', 'body', [-22.5, 2.7, -19.5], [2, 2, 2], [22, 26, -12], gold, { inflate: 0.15 });
m.tilt('ring_2', 'body', [-19.6, 2.9, -20.0], [2, 2, 2], [22, 4, 0], gold, { inflate: 0.24 });
m.tilt('ring_2c', 'body', [-19.6, 4.1, -19.7], [2, 1, 2], [12, 4, 0], gold, { inflate: -0.1 });
m.tilt('ring_3', 'body', [-16.4, 2.8, -19.5], [2, 2, 2], [20, -20, 10], gold, { inflate: 0.2 });
m.taper('ring_3p', 'body', [[-16.5, 3.8, -19.4], [-16.3, 4.7, -19.2]], 0.65, 0.22, gold, { parts: 1 });

// ================================================================ 6. LEGS (RIGHT FOLDED ON FLOOR, LEFT DRAWN UP CLOSE BESIDE FLANK)
m.taper('r_thigh', 'body', [
  [-4.2, 5.6, 2.2], [-10.0, 5.4, -2.0], [-15.8, 5.0, -6.2],
], [5.8, 5.4], [4.2, 4.0], skin, { parts: 4 });
m.taper('r_shin', 'body', [
  [-15.6, 4.7, -6.4], [-10.0, 3.7, -8.4], [-4.2, 2.7, -9.8], [0.8, 2.1, -10.4],
], [4.2, 4.0], [2.7, 2.5], skin, { parts: 4 });

// Drawn-up left leg tucked slightly closer to his right flank, curving smoothly over the pointed knee apex
m.taper('l_thigh', 'body', [
  [2.4, 6.6, 2.2], [4.6, 16.5, 0.2], [5.7, 26.8, -2.1], [5.3, 35.2, -4.2], [5.8, 34.4, -5.0],
], [5.8, 5.6], [3.9, 4.1], skin, { parts: 6 });
m.taper('l_shin', 'body', [
  [5.6, 34.8, -4.8], [6.5, 25.0, -6.9], [6.8, 14.8, -8.9], [6.0, 4.4, -10.6],
], [3.9, 4.1], [2.6, 2.6], skin, { parts: 6 });
// Bare blue foot resting flat on ground; all 4 toes cleanly attached into l_foot (zero loose parts!)
m.tilt('l_foot', 'body', [4.6, 2.1, -12.6], [5, 3, 6], [10, 22, 0], skin);
[[-1.2, -0.3], [-0.2, -0.7], [0.8, -0.6], [1.7, -0.2]].forEach(([dx, dz], i) => {
  m.taper('l_toe' + i, 'body', [
    [4.4 + dx, 1.5, -14.0 + dz], [3.2 + dx * 1.15, 0.7, -16.6 + dz],
  ], [1.2, 1.0], [0.6, 0.55], skin, { parts: 1 });
});

// ================================================================ 7. LEFT ARM (VIEWER'S RIGHT, x > 0): HIGH SWEEPING ELBOW + HAND ON CONTRACT SCROLL
m.taper('l_uarm', 'body', [
  [5.4, 28.0, 1.4], [10.4, 36.0, 0.4], [15.4, 44.2, -1.0], [19.4, 50.6, -2.5], [20.1, 49.4, -3.3],
], [4.2, 4.0], [3.1, 3.2], skin, { parts: 6 });
m.taper('l_farm', 'body', [
  [19.9, 50.0, -3.0], [20.0, 41.8, -6.0], [19.4, 33.6, -8.8], [18.2, 25.8, -11.4],
], [3.3, 3.3], [2.7, 2.7], skin, { parts: 6 });
m.tilt('l_hand', 'body', [18.0, 24.8, -13.2], [5, 3, 5], [32, -8, 6], skin);
for (let i = 0; i < 4; i++) {
  const fx = 16.0 + i * 1.3;
  m.taper('lf_' + i, 'body', [
    [fx, 24.2, -15.2], [fx + 0.1, 22.7, -16.1], [fx + 0.1, 21.4, -15.5],
  ], [1.15, 1.05], [0.8, 0.75], skin, { parts: 2 });
}

// ================================================================ 8. CONTRACT SCROLL (SILKY CONTINUOUS S-CURVE, SINGLE 'X', AGED SCRIPT)
m.bar('scroll_roll_a', 'body', [9.8, 22.4, -13.4], [24.8, 23.0, -13.4], [4, 5], scrollM, { ref: [0, 1, 0], over: 0.2 });
m.bar('scroll_roll_b', 'body', [9.8, 22.4, -13.4], [24.8, 23.0, -13.4], [5, 3], scrollM, { ref: [0, 1, 0], over: 0.2 });
m.tilt('scroll_cap_l', 'body', [9.6, 22.4, -13.4], [1, 4, 4], [0, 0, -2], scrollIn);
m.tilt('scroll_cap_r', 'body', [25.0, 23.0, -13.4], [1, 4, 4], [0, 0, -2], scrollIn);

// Smoothly overlapping curved parchment segments (1+ px overlap everywhere so side view is one seamless S-curve)
m.tilt('scroll_p1', 'body', [17.2, 16.2, -13.1], [14, 11, 1], [-8, -6, -3], scrollM, { detail: { north: scrollTopDetail } });
m.tilt('scroll_p2', 'body', [16.8, 8.2, -14.1], [14, 10, 1], [-14, -5, -2], scrollM, { detail: { north: scrollBodyDetail } });
m.tilt('scroll_p3', 'body', [16.6, 2.7, -15.3], [14, 6, 1], [-28, -5, -1], scrollM, { detail: { north: scrollBodyDetail } });
m.tilt('scroll_c1', 'body', [16.6, 1.5, -17.6], [14, 1, 5], [22, -5, 0], scrollM);
m.tilt('scroll_c2', 'body', [16.8, 2.7, -20.6], [14, 1, 5], [-10, -5, 0], scrollM);
m.tilt('scroll_c3', 'body', [17.0, 1.6, -23.0], [14, 1, 4], [-48, -5, 0], scrollM);

// ================================================================ 9. SHARP-PEAKED ROSE-WINE BAT WINGS (wing_l, wing_r)
// Outer and inner membrane slabs align directly parallel to the diagonal wing bones so the peak comes to a crisp
// gothic point with zero overhanging flat roofs!
function buildWing(name, side, peak, outer, midLow, innerLow) {
  const s = side;
  const sh = [s * 3.5, 26.5, 5.4];
  m.joint(name, 'body', sh);
  // Leading arched wing arm from shoulder up to sharp peak
  m.taper(name + '_arm', name, [
    sh, [s * 10.2, 35.0, 7.0], [s * 15.2, 43.0, 7.6], peak,
  ], [3.2, 3.0], [2.0, 2.0], wingBone, { parts: 5 });
  // Sharp curved bone claw perched at the peak
  m.taper(name + '_claw', name, [
    peak, [peak[0] + s * 0.6, peak[1] + 2.3, peak[2] - 0.6], [peak[0] + s * 1.5, peak[1] + 3.7, peak[2] - 1.8],
  ], [1.5, 1.3], [0.3, 0.3], wingClaw, { parts: 2 });

  // Outer wing bone & internal finger ribs
  m.taper(name + '_f1', name, [
    peak, [peak[0] + s * 8.2, peak[1] * 0.68, peak[2] + 0.6], outer,
  ], [2.1, 1.9], [1.0, 1.0], wingBone, { parts: 5 });
  m.taper(name + '_f2', name, [
    peak, [(peak[0] + midLow[0]) * 0.52, (peak[1] + midLow[1]) * 0.54, peak[2] + 1.5], midLow,
  ], [1.6, 1.5], [0.85, 0.85], wingBone, { parts: 4 });
  m.taper(name + '_f3', name, [
    peak, [(peak[0] + innerLow[0]) * 0.5, (peak[1] + innerLow[1]) * 0.54, peak[2] + 1.8], innerLow,
  ], [1.5, 1.4], [0.85, 0.85], wingBone, { parts: 4 });

  // Clean diagonal membrane bars:
  // 1) Outer strip runs PARALLEL to peak -> outer, shifted inward so its outer edge hugs _f1 cleanly with zero roof overhang!
  const dx = outer[0] - peak[0], dy = outer[1] - peak[1], dl = Math.hypot(dx, dy);
  const inX = (dy / dl) * s, inY = -(dx / dl) * s; // inward unit perpendicular in XY
  const outOff = 4.6;
  const outTop = [peak[0] + dx * 0.14 + inX * outOff, peak[1] + dy * 0.14 + inY * outOff, peak[2] + 0.7];
  const outBot = [outer[0] + inX * outOff, midLow[1] + 0.6, outer[2] + 0.3];
  m.bar(name + '_m_out', name, outTop, outBot, [9, 1], wingMem, { ref: [s * 0.42, 0, -0.91] });
  // Narrow peak-tip wedge tucked right inside the upper 25% of the peak so the triangle closes cleanly to a point
  const tipOff = 2.0;
  m.bar(name + '_m_tip', name,
    [peak[0] + dx * 0.04 + inX * tipOff, peak[1] + dy * 0.04 + inY * tipOff, peak[2] + 0.75],
    [peak[0] + dx * 0.36 + inX * (tipOff + 1.5), peak[1] + dy * 0.36 + inY * (tipOff + 1.5), peak[2] + 1.0],
    [5, 1], wingMem, { ref: [s * 0.25, 0, -0.97] });
  // 2) Middle lower fan panel filling cleanly between outer & inner webs
  m.bar(name + '_m_mid', name,
    [peak[0] - s * 1.2, peak[1] - 7.5, peak[2] + 1.3],
    [(midLow[0] + outer[0]) * 0.46, midLow[1] + 0.5, midLow[2] + 0.4],
    [13, 1], wingMem, { ref: [s * 0.22, 0, -0.98] });
  // 3) Inner vertical-slanted curtain behind torso/ribs
  m.bar(name + '_m_in', name,
    [peak[0] - s * 4.2, peak[1] - 9.5, peak[2] + 1.6],
    [innerLow[0] + s * 1.2, innerLow[1] + 0.4, innerLow[2] + 0.3],
    [13, 1], wingMem, { ref: [s * 0.02, 0, -1.0] });
  // 4) Inner shoulder bridge filling smoothly behind the shoulder arm bone
  m.bar(name + '_m_sh', name,
    [s * 10.5, 34.5, 7.6],
    [s * 6.5, 5.2, 10.6],
    [11, 1], wingMem, { ref: [-s * 0.14, 0, -0.99] });
}

buildWing('wing_l', -1, [-22.0, 47.8, 7.2], [-36.0, 4.0, 4.8], [-25.5, 3.4, 8.6], [-13.5, 4.0, 10.2]);
buildWing('wing_r', 1, [12.5, 51.5, 7.6], [31.5, 4.8, 5.8], [21.5, 4.0, 9.2], [10.5, 4.4, 10.4]);

// ================================================================ 10. SLENDER CURLED DEMON TAIL BEHIND (tail, tail_1)
m.joint('tail', 'body', [-1.2, 5.2, 8.0]);
m.taper('tail_seg', 'tail', [
  [-1.2, 5.2, 8.0], [-2.8, 3.0, 13.5], [-7.0, 2.0, 17.4], [-12.5, 1.9, 18.0],
], [2.5, 2.3], [1.4, 1.4], skin, { parts: 5 });
m.joint('tail_1', 'tail', [-12.5, 1.9, 18.0]);
m.taper('tail_end', 'tail_1', [
  [-12.5, 1.9, 18.0], [-17.4, 2.4, 16.2], [-20.8, 4.0, 13.4],
], [1.4, 1.4], [0.55, 0.55], skin, { parts: 3 });
m.taper('tail_tip_a', 'tail_1', [[-20.0, 3.6, 14.0], [-22.8, 5.3, 11.4]], [2.2, 0.8], [0.3, 0.3], skin, { parts: 2 });

module.exports = { vakuu: m.done() };
