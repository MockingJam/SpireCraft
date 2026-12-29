// Nonupeipe, Goddess of the Bath (Ancient) - rebuilt from scene/nonupeipe.png (Round 2 overhaul).
// Measured at ~54 px tall (3.4 blocks in-game, ground y = 0, facing -z, viewer's left = x < 0):
//   1. Huge, soft, full wavy pale-lilac hair mass (rounded m.ball dome, ~1.8x face width bulging beside her cheeks,
//      eye-covering parted bangs hugging the horn with no gap, two big front S-curves tapering to single fine points,
//      and broad overlapping back/floor cascades ending at staggered heights);
//   2. Broad expressive sage-green oval face (8-9 px wide) tilted gently down and to viewer's right, soft rounded chin,
//      tiny close dark slit nostrils right under her bangs, thin curved dark closed smile line with delicate coral lip
//      tint, smooth wavy green forehead horn with gold root charms, broad leaf-shaped green ears (darker inner hollow
//      + lower-edge gold rings), and a delicate open golden lattice halo crown behind;
//   3. Big, broad, heavy sage-green goddess build (~1.4x broader shoulders, wide bare chest with sweeping gold-trimmed
//      scoop neckline, full round belly in a deep emerald-teal dress with wide gold waistband & waist chain, sculpted
//      two-leaf gold throat collar with a hanging purple bead and fine beaded chain);
//   4. Two soft rounded translucent pale ice-blue balloon puffs per arm (m.ball with beveled corners) gathered at the
//      elbow and wrist with gold bands (right hand on gold-ankleted foot, left hand raised delicately by her horn),
//      plus straight-edged gossamer overskirt veils;
//   5. Seated cross-legged on a low round slate-blue cushion with a massive coiled sage-green-to-lilac serpent tail
//      sweeping across the front floor into broad silky pale-lilac tapering tail plumes.
// Colours sampled from scene/nonupeipe.png:
//   - Skin:    lit #7ea98a, mid #679276, shadow #4e755e, deep #385847 (inner ear #3c5f4c)
//   - Dress:   lit #215f6e, mid #184c5a, shadow #113945, deep #082028
//   - Hair:    lit #dce0f6, mid #c4c0e5, shadow #a89ecc, deep #877db0
//   - Gold:    lit #e4c86e, mid #c5a549, shadow #9e7f2e, deep #6d541a
//   - Veil:    translucent ice-blue #e2f6fc -> #b2dceb -> #82b8ca (alpha 72-80)
//   - Cushion: lit #587594, mid #46607d, shadow #344a63, deep #25364a
//   - Tail:    sage-green fading into dusty lilac #bcb1d6, silky plumes #e4e6fa -> #bebae0
// Bones animated (generic idle): body, head (neck pivot), cape (back hair cascade), tail, tail_1.
const { model, solid, stripe3, fade3, mottle3, topLight } = require('../sculpt');

// ---- materials
const skin = solid(['#7fa98b', '#6a9578', '#567d64', '#436551', '#314c3d'], {
  y: [4, 53], grad: 1.4, start: 0.72,
  paint: [mottle3(0.28, 7, 3), topLight(0.35)],
});
const earIn = solid(['#4a705a', '#3b5e4a', '#2c4939'], {
  y: [38, 53], grad: 1.2, start: 0.6,
  paint: mottle3(0.24, 4, 5),
});
const dress = solid(['#215f6e', '#194d5b', '#123c48', '#0c2c36', '#071e26'], {
  y: [4, 38], grad: 1.45, start: 0.7,
  paint: [
    mottle3(0.35, 8, 5),
    stripe3('#0a242c', { at: p => Math.atan2(p[0], -p[2]) * 18, period: 16, width: 3.2, soft: 3.5, amount: 0.42, where: p => p[1] < 22 }),
  ],
});
const hair = solid(['#dde0f7', '#c7c3e6', '#afa5d1', '#9489ba', '#7a70a0'], {
  y: [0, 52], grad: 1.3, start: 0.62,
  paint: [
    mottle3(0.28, 8, 8),
    topLight(0.35),
    stripe3('#988dbc', { at: p => p[0] * 0.75 + Math.sin(p[1] * 0.2) * 1.5, period: 4.4, width: 1.1, soft: 1.2, amount: 0.24 }),
  ],
});
const hairFin = solid(['#e4e6fa', '#cecaee', '#b5add8', '#988dbe'], {
  y: [0, 10], grad: 1.1, start: 0.58,
  paint: [mottle3(0.28, 6, 4), topLight(0.35)],
});
const gold = solid(['#e6ca70', '#c7a74b', '#a08130', '#775d1e', '#554113'], {
  y: [6, 55], grad: 0.95, start: 0.72,
  paint: [mottle3(0.26, 4, 2), topLight(0.45)],
});
const goldBand = solid(['#dabc60', '#ba9a41', '#937529', '#6c5319'], {
  y: [16, 36], grad: 0.9, start: 0.7,
  paint: [
    mottle3(0.22, 4, 6),
    stripe3('#6e551a', { at: p => p[0] + p[1] * 0.8, period: 3.4, width: 1.1, soft: 0.6, amount: 0.36 }),
  ],
});
const gemPurple = solid(['#c67aee', '#964cc2', '#682d8c'], { y: [30, 42], grad: 0.8, start: 0.5 });
const cushion = solid(['#5a7898', '#496380', '#384e68', '#293b50'], {
  y: [0, 9], grad: 1.5, start: 0.65,
  paint: [mottle3(0.38, 8, 9), topLight(0.4)],
});
const sheerSleeve = solid(['#e6f8fd', '#c2e6f2', '#9bcbd9', '#79aec2'], {
  y: [14, 42], grad: 1.0, start: 0.48, alpha: 72,
  paint: [mottle3(0.2, 7, 7), topLight(0.35)],
});
const sheerVeil = solid(['#def4fa', '#b7dfec', '#8ec1d2', '#6ca0b4'], {
  y: [0, 26], grad: 1.3, start: 0.48, alpha: 80,
  paint: [mottle3(0.22, 9, 11), fade3('#ebf9fd', { at: p => p[1], from: 10, to: 1, amount: 0.3 })],
});
const tailM = solid(['#78a483', '#648f71', '#50775e', '#3e5f4b', '#2e493a'], {
  y: [0, 12], grad: 1.3, start: 0.65,
  paint: [
    mottle3(0.38, 6, 5),
    topLight(0.4),
    fade3('#beb2d8', { at: p => p[0], from: 4, to: 18, amount: 0.9 }),
  ],
});

// Delicate lower-face detail on the 8 x 8 flush oval face slab (eyes veiled by bangs above!):
// soft close slit nostrils right below the bangs, thin curved closed smile line, compact coral lower-lip center!
const faceDetail = (x, y, w, h) => {
  // Subtle close nostril slits right under the bang fringe on the flat nose bridge (y = 3)
  if (y === 3 && (x === 3 || x === 4)) return '#3b5f4c';
  // Delicate pale cheek highlights / freckles
  if (y === 4 && (x === 1 || x === 6)) return '#93be9e';
  if (y === 3 && (x === 1 || x === 6)) return '#89b495';
  // Thin dark closed smile line curving subtly upward at outer ends (y = 4..5)
  if (y === 4 && (x === 2 || x === 5)) return '#476d58';
  if (y === 5 && (x >= 2 && x <= 5)) return (x === 3 || x === 4) ? '#3a5d4a' : '#4a705b';
  // Compact warm coral-orange lower lip ONLY right at center (y = 6, 2 px wide, never a wide bar!)
  if (y === 6 && (x === 3 || x === 4)) return x === 3 ? '#c6825e' : '#b47454';
  // Soft rounded chin edge shading on bottom corners
  if (y === 7 && (x <= 1 || x >= 6)) return '#4a705a';
  return null;
};

const m = model();
m.joint('body', null, [0, 16, 0]);

// ================================================================ 1. SLATE-BLUE CUSHION & CROSS-LEGGED GREEN LEGS
m.box('body', [-13, 0, -9], [26, 7, 18], cushion);
m.box('body', [-15, 0, -6], [30, 7, 12], cushion);
m.box('body', [-10, 0, -11], [20, 7, 22], cushion);

// Broad heavy seated hips & full emerald-teal draped skirt
m.box('body', [-13, 7, -7], [26, 11, 14], dress);
m.tilt('hip_l', 'body', [-12.5, 13.0, -1.0], [7, 11, 12], [0, 16, 12], dress);
m.tilt('hip_r', 'body', [12.5, 13.0, -1.0], [7, 11, 12], [0, -16, -12], dress);
m.bar('skirt_r1', 'body', [13.0, 17.5, -3.5], [18.0, 3.6, -5.2], [9, 2], dress, { ref: [0.8, 0, -0.6] });
m.bar('skirt_r2', 'body', [12.0, 17.2, 2.8], [16.5, 4.0, 5.8], [10, 2], dress, { ref: [0.7, 0, 0.7] });
m.bar('skirt_b1', 'body', [0, 18.0, 6.8], [0, 4.8, 11.4], [20, 2], dress, { ref: [0, 0.2, 1] });
m.bar('skirt_l1', 'body', [-12.5, 17.0, 1.8], [-16.0, 5.0, 4.4], [9, 2], dress, { ref: [-0.75, 0, 0.65] });

// Plump green cross-legged thigh & shin sloping down to gold-ankleted bare foot
m.taper('leg_r_th', 'body', [
  [3.5, 11.4, -1.8], [8.8, 13.8, -5.2], [11.2, 13.8, -8.2], [10.0, 13.4, -9.0],
], [9.4, 7.6], [6.8, 6.0], skin, { parts: 3 });
m.taper('leg_r_sh', 'body', [
  [10.2, 13.6, -8.8], [3.6, 12.8, -10.8], [-4.4, 11.0, -11.4], [-11.6, 10.2, -10.6],
], [6.8, 6.0], [3.6, 3.6], skin, { parts: 3 });
m.tilt('foot_l', 'body', [-14.4, 10.2, -10.6], [5, 3, 4], [4, 12, 8], skin);
for (let i = 0; i < 3; i++) {
  m.taper('ftoe_' + i, 'body', [
    [-16.0, 9.8 + i * 0.5, -11.5 + i * 0.85], [-18.0, 9.6 + i * 0.45, -11.9 + i * 0.9],
  ], [1.1, 0.95], [0.55, 0.55], skin, { parts: 1 });
}
m.tilt('anklet', 'body', [-10.0, 10.4, -11.0], [1, 4, 4], [0, 10, 6], gold, { inflate: 0.14 });

m.taper('leg_l_th', 'body', [
  [-4.6, 10.8, -1.8], [-10.8, 11.0, -5.2], [-14.2, 10.8, -8.0],
], [8.2, 6.6], [5.4, 4.8], skin, { parts: 2 });

// ================================================================ 2. BROAD HEAVY TORSO, ROUND BELLY, DRESS & TWO-LEAF GOLD COLLAR
m.taper('torso', 'body', [
  [0, 16.5, 0.4], [0, 23.0, -0.4], [0, 30.4, -0.6], [0, 36.2, -0.2],
], [23.0, 14.2], [19.2, 11.6], dress, { parts: 3, ease: 1.0 });
m.tilt('belly_f', 'body', [0, 22.8, -6.2], [18, 9, 4], [-10, 0, 0], dress);
m.tilt('bust_l', 'body', [-5.8, 29.0, -6.2], [9, 7, 4], [14, 16, -6], dress);
m.tilt('bust_r', 'body', [5.8, 29.0, -6.2], [9, 7, 4], [14, -16, 6], dress);

// Broad bare sage-green upper chest, plush shoulders & upper back (tucked cleanly behind back hair cascade!)
m.tilt('decollete', 'body', [0, 34.4, -2.0], [21, 8, 9], [6, 0, 0], skin);
m.tilt('shoulder_l', 'body', [-11.8, 34.4, -0.4], [8, 6, 8], [4, 12, 18], skin);
m.tilt('shoulder_r', 'body', [11.8, 34.4, -0.4], [8, 6, 8], [4, -12, -18], skin);
m.tilt('back_upper', 'body', [0, 34.6, 3.0], [18, 7, 5], [-8, 0, 0], skin);

// Wide sweeping gold scoop-neckline trim lowered slightly so chest jewelry & bare green chest shine clearly!
m.taper('trim_neck_f', 'body', [
  [-11.8, 34.0, -2.4], [-7.4, 31.2, -7.0], [0, 30.2, -8.0], [7.4, 31.2, -7.0], [11.8, 34.0, -2.4],
], [1.4, 1.2], [1.4, 1.2], goldBand, { parts: 4 });
m.taper('trim_neck_b', 'body', [
  [-11.8, 34.0, -2.4], [-9.2, 33.6, 4.2], [0, 33.2, 5.8], [9.2, 33.6, 4.2], [11.8, 34.0, -2.4],
], [1.4, 1.2], [1.4, 1.2], goldBand, { parts: 3 });

m.taper('waist_f', 'body', [
  [-12.6, 22.8, 0.2], [-8.8, 21.2, -6.8], [0, 20.2, -8.5], [8.8, 21.2, -6.8], [12.6, 22.8, 0.2],
], [2.3, 1.4], [2.3, 1.4], goldBand, { parts: 4 });
m.taper('waist_b', 'body', [
  [-12.6, 22.8, 0.2], [-9.4, 22.0, 6.2], [0, 21.6, 7.6], [9.4, 22.0, 6.2], [12.6, 22.8, 0.2],
], [2.3, 1.4], [2.3, 1.4], goldBand, { parts: 3 });
m.taper('waist_chain', 'body', [
  [-10.6, 21.6, -5.2], [-5.2, 18.4, -8.4], [0, 17.6, -9.0], [5.2, 18.4, -8.4], [10.6, 21.6, -5.2],
], [0.8, 0.8], [0.8, 0.8], gold, { parts: 4 });

// SCULPTED TWO-LEAF GOLD THROAT COLLAR + HANGING PURPLE BEAD + FINE BEAD CHAIN UNDER IT
m.taper('leaf_col_l', 'body', [[-0.2, 37.0, -6.4], [-2.6, 38.4, -5.8], [-4.4, 40.2, -4.4]], [2.2, 1.0], [0.45, 0.5], gold, { parts: 2 });
m.taper('leaf_col_r', 'body', [[0.2, 37.0, -6.4], [3.2, 38.0, -5.8], [5.4, 39.6, -4.2]], [2.2, 1.0], [0.45, 0.5], gold, { parts: 2 });
m.taper('collar_drop', 'body', [[-0.2, 36.8, -6.5], [-0.4, 35.0, -6.9]], [0.6, 0.6], [0.5, 0.5], gold, { parts: 1 });
m.tilt('collar_gem', 'body', [-0.4, 34.4, -7.1], [1, 2, 1], [10, 0, 0], gemPurple, { inflate: 0.18 });
m.taper('bead_neck', 'body', [
  [-6.0, 36.8, -3.6], [-3.4, 33.4, -7.0], [0.4, 32.4, -7.8], [4.2, 33.4, -7.0], [6.4, 36.6, -3.6],
], [0.6, 0.6], [0.6, 0.6], gold, { parts: 3 });

// ================================================================ 3. BROAD TILTED FACE, SMOOTH WAVY HORN, BROAD LEAF EARS & HALO CROWN
m.joint('head', 'body', [0.2, 37.8, -0.6]);
m.taper('neck', 'head', [[0.2, 36.6, -0.6], [0.6, 39.6, -1.2]], [6.4, 5.8], [5.8, 5.4], skin, { parts: 2 });

// Wide rounded oval head (flat: 'up' hidden inside hair_dome saves 4 boxes while keeping jaw & chin 100% rounded!)
m.ball('skull', 'head', [0.8, 43.2, -1.8], [11, 11, 10], skin, { cut: 3, flat: 'up' });
// Flush 8x8 lower-face slab nested smoothly inside the oval cheeks & rounded chin (tilted down & to viewer's right!)
m.tilt('face_front', 'head', [0.7, 41.3, -6.15], [8, 8, 1], [6, 0, 15], skin, { detail: { north: faceDetail } });
m.tilt('chin_soft', 'head', [0.0, 38.0, -4.3], [5, 2, 5], [4, 0, 15], skin);

// BROAD LEAF-SHAPED GREEN EARS (4.5-5 px wide near head, darker inner hollow, tapering to fine tips, gold rings!)
m.taper('ear_l_up', 'head', [
  [-4.2, 46.2, -1.6], [-8.4, 48.2, -1.0], [-12.6, 50.2, -0.2], [-16.2, 52.0, 0.4],
], [2.8, 1.4], [0.3, 0.3], skin, { parts: 3, ease: 1.05 });
m.taper('ear_l_lo', 'head', [
  [-4.4, 44.0, -1.5], [-8.4, 45.6, -0.9], [-12.4, 48.0, -0.1], [-16.0, 51.8, 0.4],
], [3.0, 1.3], [0.3, 0.3], skin, { parts: 3, ease: 1.0 });
m.taper('ear_l_in', 'head', [
  [-5.2, 45.2, -2.15], [-9.2, 47.0, -1.55], [-13.4, 49.6, -0.6],
], [2.4, 0.6], [0.4, 0.4], earIn, { parts: 2 });
m.taper('ering_l1', 'head', [[-8.6, 45.2, -1.0], [-8.8, 42.8, -1.1]], [0.55, 0.55], [0.5, 0.5], gold, { parts: 1 });
m.taper('ering_l2', 'head', [[-10.8, 46.5, -0.6], [-11.2, 44.0, -0.7]], [0.55, 0.55], [0.5, 0.5], gold, { parts: 1 });
m.taper('ering_l3', 'head', [[-13.0, 48.0, -0.1], [-13.4, 45.8, -0.2]], [0.55, 0.55], [0.5, 0.5], gold, { parts: 1 });

m.taper('ear_r_up', 'head', [
  [5.4, 43.2, -1.4], [9.4, 42.4, -0.6], [13.2, 41.2, 0.2], [16.2, 40.0, 0.8],
], [2.6, 1.4], [0.3, 0.3], skin, { parts: 3, ease: 1.05 });
m.taper('ear_r_lo', 'head', [
  [5.2, 41.2, -1.3], [9.2, 40.2, -0.5], [13.0, 39.6, 0.3], [16.0, 39.8, 0.8],
], [2.8, 1.3], [0.3, 0.3], skin, { parts: 3, ease: 1.0 });
m.taper('ear_r_in', 'head', [
  [6.4, 42.2, -1.9], [11.4, 41.0, -0.7],
], [2.1, 0.6], [0.5, 0.4], earIn, { parts: 1 });
m.taper('ering_r1', 'head', [[10.8, 39.8, -0.2], [11.0, 37.8, -0.3]], [0.55, 0.55], [0.5, 0.5], gold, { parts: 1 });

// ONE SMOOTH WAVY GREEN FOREHEAD HORN emerging seamlessly through the bangs up-right to a needle point!
m.taper('horn', 'head', [
  [0.8, 44.0, -5.4], [2.4, 46.6, -6.3], [4.4, 48.4, -6.8],
  [6.4, 50.6, -7.1], [9.0, 52.5, -7.2], [11.6, 54.4, -7.3],
], [2.9, 2.6], [0.28, 0.28], skin, { parts: 8, ease: 0.95 });
m.taper('horn_chain', 'head', [
  [2.0, 45.8, -7.1], [4.5, 46.0, -7.8], [6.6, 48.0, -7.9], [7.2, 50.2, -7.6],
], [0.5, 0.5], [0.45, 0.45], gold, { parts: 3 });

// DELICATE GOLDEN LATTICE HALO CROWN
m.taper('halo_in', 'head', [
  [-6.4, 47.4, 1.4], [-3.4, 50.6, 1.2], [0.8, 51.8, 1.0], [5.2, 50.6, 1.2], [8.2, 47.4, 1.4], [9.4, 43.2, 1.6],
], [0.55, 0.55], [0.55, 0.55], gold, { parts: 4 });
m.taper('halo_out', 'head', [
  [-8.0, 48.4, 1.6], [-4.4, 52.4, 1.4], [0.9, 53.8, 1.2], [6.4, 52.4, 1.4], [10.0, 48.4, 1.6], [11.2, 43.4, 1.8],
], [0.55, 0.55], [0.55, 0.55], gold, { parts: 4 });
[
  [[-4.4, 46.4, 1.2], [-7.8, 48.6, 1.6]],
  [[-2.0, 48.2, 1.1], [-4.2, 52.8, 1.4]],
  [[0.8, 48.8, 1.0], [0.9, 54.3, 1.2]],
  [[3.6, 48.2, 1.1], [6.2, 52.8, 1.4]],
  [[6.0, 46.4, 1.2], [9.8, 48.6, 1.6]],
].forEach(([a, b], i) => m.taper('halo_sp' + i, 'head', [a, b], [0.52, 0.52], [0.45, 0.45], gold, { parts: 1 }));

// ================================================================ 4. ONE FULL, ROUND, SOFT LILAC HAIR MASS (NO FLAT TOP, NO PLANKS, NO PARTING HOLE!)
// Rounded lilac crown dome shifted cleanly behind face_front (z = +1.4 -> front at -4.6) so it crowns the head without blocking her face!
m.ball('hair_dome', 'head', [0.8, 46.2, 1.4], [15, 9, 12], hair, { cut: 3, flat: 'down' });

// Soft straight-draping eye-covering bangs hugging snugly against BOTH sides of the horn root down to nose-bridge level!
m.taper('bang_l', 'head', [[-0.6, 48.6, -4.4], [-1.4, 46.2, -6.2], [-2.0, 43.3, -6.6]], [4.6, 2.0], [4.2, 1.5], hair, { parts: 2 });
m.taper('bang_r', 'head', [[2.4, 48.2, -4.4], [3.4, 45.8, -6.2], [4.2, 42.8, -6.5]], [4.6, 2.0], [4.2, 1.5], hair, { parts: 2 });

// TWO HUGE SOFT CHEEK BULGES (~1.8x face width framing her 8-9 px face!) -> TWO SINGLE GRACEFUL S-CURVES ENDING IN FINE POINTS!
m.taper('h_fl1', 'head', [
  [-2.0, 47.6, -3.0], [-7.8, 44.0, -4.6], [-10.2, 38.8, -5.8], [-6.4, 33.0, -7.2],
  [-10.2, 27.6, -8.2], [-6.2, 22.2, -8.8], [-9.2, 16.8, -8.8], [-6.0, 12.6, -8.6],
], [6.4, 3.6], [0.35, 0.35], hair, { parts: 9, ease: 1.35 });
m.taper('h_fl_bulge', 'head', [
  [-4.0, 46.8, -1.2], [-9.8, 42.4, -2.6], [-12.2, 37.2, -4.4], [-7.8, 33.0, -6.6],
], [6.2, 3.2], [2.4, 1.6], hair, { parts: 4, ease: 1.1 });

m.taper('h_fr1', 'head', [
  [3.8, 47.4, -3.0], [8.8, 42.6, -4.8], [10.4, 36.6, -6.4], [7.8, 30.8, -7.6],
  [10.4, 25.0, -8.4], [7.4, 19.6, -8.8], [10.4, 14.4, -8.6], [8.0, 10.4, -8.4],
], [6.4, 3.6], [0.35, 0.35], hair, { parts: 9, ease: 1.35 });
m.taper('h_fr_bulge', 'head', [
  [5.4, 46.0, -0.8], [10.8, 40.8, -2.6], [12.0, 34.8, -4.8], [9.4, 29.8, -6.8],
], [5.8, 3.0], [2.2, 1.6], hair, { parts: 4, ease: 1.1 });

// BROAD OVERLAPPING BACK HAIR WATERFALL ON 'cape' BONE (drapes cleanly OVER veil_b so zero gaps & sharp staggered tips!)
m.joint('cape', 'body', [0.6, 42.0, 4.4]);
const backStrands = [
  { n: 'hb_c', pts: [[0.6, 44.0, 6.6], [-0.4, 34.2, 7.8], [1.2, 24.0, 9.2], [-0.4, 13.0, 12.0], [1.4, 3.4, 15.2], [3.6, 0.9, 17.8]], w: [8.6, 2.6], p: 6, e: 2.2 },
  { n: 'hb_l1', pts: [[-3.6, 43.8, 6.2], [-5.2, 34.2, 7.4], [-4.6, 24.0, 8.8], [-6.8, 14.2, 11.4], [-8.0, 6.2, 13.6]], w: [8.0, 2.4], p: 5, e: 2.2 },
  { n: 'hb_r1', pts: [[4.6, 43.8, 6.2], [6.0, 34.2, 7.4], [5.4, 23.8, 8.8], [7.8, 13.2, 11.4], [9.2, 3.8, 14.2]], w: [8.0, 2.4], p: 5, e: 2.2 },
  { n: 'hb_l2', pts: [[-7.4, 43.0, 4.0], [-11.2, 33.8, 5.6], [-12.6, 23.2, 6.8], [-14.8, 12.0, 7.6], [-18.4, 3.2, 5.2], [-24.6, 0.9, 1.8]], w: [7.6, 2.2], p: 6, e: 1.9 },
  { n: 'hb_r2', pts: [[8.2, 43.0, 4.0], [12.2, 33.6, 5.6], [13.8, 23.0, 6.8], [16.2, 11.8, 7.4], [20.2, 3.4, 3.8], [26.4, 0.9, -0.4]], w: [7.6, 2.2], p: 6, e: 1.9 },
  { n: 'hb_fl', pts: [[-13.8, 8.2, 2.6], [-18.8, 3.8, -0.8], [-24.4, 1.4, -4.6], [-30.0, 0.8, -6.2]], w: [3.6, 1.1], p: 3, e: 1.25 },
  { n: 'hb_fr', pts: [[14.8, 8.2, 2.4], [20.0, 4.0, -1.4], [25.6, 1.6, -5.6], [31.2, 0.8, -7.6]], w: [3.6, 1.1], p: 3, e: 1.25 },
];
for (const s of backStrands) {
  m.taper(s.n, 'cape', s.pts, s.w, [0.35, 0.35], hair, { parts: s.p, ease: s.e });
}

// ================================================================ 5. ARMS, HANDS, GOLD GATHER BANDS & SOFT ROUND m.ball PUFF SLEEVES
// --- Right Arm (viewer's left, x < 0): resting gently on her gold-ankleted bare foot
m.taper('arm_l_up', 'body', [[-13.2, 34.0, -0.8], [-15.8, 25.4, -4.2]], [4.0, 3.8], [3.2, 3.2], skin, { parts: 2 });
m.taper('arm_l_lo', 'body', [[-15.8, 25.6, -4.2], [-15.4, 19.6, -7.2], [-13.6, 14.2, -9.8]], [3.2, 3.2], [2.4, 2.2], skin, { parts: 2 });
m.tilt('hand_l', 'body', [-13.2, 12.6, -10.5], [3, 3, 2], [35, 16, -12], skin);
m.tilt('elb_band_l', 'body', [-15.8, 25.4, -4.4], [5, 1, 5], [18, 12, -16], gold, { inflate: 0.1 });
m.tilt('cuff_l', 'body', [-14.0, 14.6, -9.6], [4, 1, 4], [22, 14, -18], gold, { inflate: 0.1 });
m.taper('hchain_l', 'body', [[-14.0, 14.6, -10.9], [-13.8, 11.8, -11.6]], [0.55, 0.55], [0.5, 0.5], gold, { parts: 1 });
// TWO SOFT ROUND TRANSLUCENT BALLOON PUFFS (upper puff rises softly up to her lush shoulder!)
m.ball('slv_l1', 'body', [-14.8, 31.8, -2.2], [9, 10, 9], sheerSleeve, { cut: 3 });
m.ball('slv_l2', 'body', [-15.4, 20.4, -6.8], [9, 9, 9], sheerSleeve, { cut: 3 });

// --- Left Arm (viewer's right, x > 0): elbow out-right, slender green hand raised cleanly beside her horn charms!
m.taper('arm_r_up', 'body', [[13.2, 34.0, -0.8], [18.6, 28.4, -3.2]], [4.0, 3.8], [3.2, 3.2], skin, { parts: 2 });
m.taper('arm_r_lo', 'body', [[18.6, 28.6, -3.2], [17.6, 35.8, -5.2], [15.4, 43.0, -7.0]], [3.2, 3.2], [2.4, 2.2], skin, { parts: 2 });
m.tilt('hand_r', 'body', [13.8, 45.2, -7.8], [3, 4, 2], [-14, -22, 30], skin);
m.taper('rf_1', 'body', [[13.0, 46.6, -8.1], [10.6, 47.6, -8.2], [8.8, 47.0, -8.0]], [0.95, 0.85], [0.42, 0.42], skin, { parts: 2 });
m.taper('rf_2', 'body', [[13.4, 45.6, -8.1], [11.0, 46.2, -8.3], [9.2, 45.4, -8.1]], [0.95, 0.85], [0.42, 0.42], skin, { parts: 2 });
m.tilt('elb_band_r', 'body', [18.4, 28.6, -3.3], [5, 1, 5], [-10, -10, 32], gold, { inflate: 0.1 });
m.tilt('cuff_r1', 'body', [15.6, 41.8, -6.8], [4, 1, 4], [-10, -10, 14], gold, { inflate: 0.1 });
m.tilt('cuff_r2', 'body', [16.2, 39.8, -6.4], [4, 1, 4], [-10, -10, 14], gold, { inflate: 0.12 });
// TWO SOFT ROUND TRANSLUCENT BALLOON PUFFS
m.ball('slv_r1', 'body', [15.6, 31.6, -2.0], [9, 9, 9], sheerSleeve, { cut: 3 });
m.ball('slv_r2', 'body', [17.8, 34.4, -5.0], [10, 10, 10], sheerSleeve, { cut: 3 });

// ================================================================ 6. STRAIGHT-EDGED GOSSAMER TRANSLUCENT OVERSKIRT VEILS
m.card('veil_l1', 'body', [-12.6, 21.8, -3.8], [-25.6, 1.8, -7.2], 9, sheerVeil, { face: [-0.48, 0.36, -0.8] });
m.card('veil_l2', 'body', [-12.8, 21.8, 2.2], [-24.4, 2.0, 5.8], 10, sheerVeil, { face: [-0.74, 0.34, 0.58] });
m.card('veil_r1', 'body', [12.6, 21.8, -3.8], [26.6, 1.6, -8.0], 10, sheerVeil, { face: [0.48, 0.36, -0.8] });
m.card('veil_r2', 'body', [12.8, 21.8, 2.2], [25.6, 1.8, 6.2], 10, sheerVeil, { face: [0.74, 0.34, 0.58] });
m.card('veil_b', 'body', [0, 21.8, 6.4], [0, 2.0, 14.0], 18, sheerVeil, { face: [0, 0.38, 0.92] });

// ================================================================ 7. HUGE COILED GREEN-TO-LILAC SERPENT TAIL & SILKY PLUMES (tail, tail_1)
m.joint('tail', 'body', [-2.2, 4.6, 9.2]);
m.taper('tail_a', 'tail', [
  [-2.2, 4.6, 9.2], [-11.8, 4.8, 8.4], [-18.4, 4.8, 1.8],
  [-19.8, 4.2, -6.2], [-15.2, 3.6, -13.4], [-6.8, 3.2, -16.2],
], [6.4, 5.8], [5.2, 4.8], tailM, { parts: 7, ease: 1.0 });
m.taper('tfur_1', 'tail', [[-17.8, 5.4, -8.8], [-13.6, 7.6, -12.6]], [2.2, 0.9], [0.3, 0.3], tailM, { parts: 1 });
m.taper('tfur_2', 'tail', [[-11.2, 4.8, -14.8], [-5.8, 6.8, -16.2]], [2.2, 0.9], [0.3, 0.3], tailM, { parts: 1 });

m.joint('tail_1', 'tail', [-6.8, 3.2, -16.2]);
m.taper('tail_b', 'tail_1', [
  [-6.8, 3.2, -16.2], [2.8, 4.2, -15.6], [12.0, 3.8, -14.0], [20.0, 2.6, -12.6], [27.4, 1.2, -11.4],
], [5.2, 4.8], [0.65, 0.65], tailM, { parts: 6, ease: 1.05 });

m.taper('tfin_1', 'tail_1', [
  [1.2, 3.8, -15.6], [7.2, 2.4, -16.6], [13.2, 1.3, -17.0], [18.4, 0.7, -17.2],
], [4.8, 0.65], [0.4, 0.35], hairFin, { parts: 3, ref: [0, 0.52, -0.85], ease: 1.2 });
m.taper('tfin_2', 'tail_1', [
  [8.6, 3.6, -14.4], [15.8, 2.3, -15.6], [23.0, 1.2, -16.0], [29.4, 0.7, -16.2],
], [5.4, 0.65], [0.4, 0.35], hairFin, { parts: 3, ref: [0, 0.52, -0.85], ease: 1.2 });
m.taper('tfin_3', 'tail_1', [
  [16.0, 2.8, -13.2], [21.6, 4.0, -12.8], [26.8, 5.4, -12.2], [30.6, 6.6, -11.8],
], [3.8, 0.65], [0.35, 0.35], hairFin, { parts: 2, ref: [0, 0.45, -0.88], ease: 1.15 });

module.exports = { nonupeipe: m.done({ render: 'translucent' }) };
