// Darv (Ancient, the Hoarder) - rebuilt from the STS2 scene painting (darv.png), 2026-12-29.
// Model height: 54 px (3.2 blocks in-game). Front faces -z; left is x < 0, right is x > 0.
// Features from strongest to finest:
//   1. Big grey-green bipedal pack-lizard mount: smooth rounded muscular chest & deep belly, heavy drumsticks/thighs
//      with two walking legs (leg_l/leg_r) and three-toed clawed feet, tall proud curved neck, rounded goofy smiling
//      snout with clear pale pinkish-cream eyeballs under brow ridges and two cute downward fangs, and a long upturned
//      dark-striped tail wrapped in a pale linen bandage with a dangling wooden sign;
//   2. Festive lizard tack: continuous 8-flap brick-red scalloped neck collar, gleaming outer silver metal chain,
//      flanking olive-ochre fringed neck flaps framing a gold-and-red 8-point sun medallion on the chest, brown leather
//      bridle with cheek rings and sweeping U-curved leather reins;
//   3. Darv the purple ogre hoarder perched high astride the leather saddle (with olive saddlecloth, dark riding boots
//      in stirrups, and hanging brick-red scroll-holster saddlebags stuffed with rolled parchment scrolls): plum vest,
//      spiky lavender muscular arms gripping the reins, vibrant magenta-purple wrapped headscarf-hood tied in a top
//      bunny-ear knot with a flowing purple back cape;
//   4. Darv's unmistakable roaring head: round cheeks framed by coiled purple headscarf folds, two huge smooth curved
//      cream bull horns bursting sideways out of the hood, and a sculpted 3D wide-open roaring mouth lined front and
//      sides with pointed ivory, gold, emerald, ruby and sapphire jewel teeth;
//   5. Peaked lashed wooden-pole tent frame framing Darv's face cleanly in profile (front poles angling well forward
//      with rope-strung colorful pennants and a ribbed glowing red-orange lantern dangling from the front tip; rear
//      poles cradling a low-scooped tan canvas cargo hammock behind Darv);
//   6. Merchant hoard overflowing from the canvas hammock behind Darv: iron-banded wooden barrel-chest, plump tied
//      cream loot sacks, purple and red crates, blue pottery jug, and a large dusty-blue feather poking high up.
// Palette: lizard #718b83/#5a726b/#405550/#2b3c38; bridle/saddle #9e643c/#683c21/#422515; red collar/bags #ac4030/#78291e;
//          olive bib #988f48/#68622e; Darv skin #a86eb6/#885196/#5d316a; purple hood #942895/#6c1870/#450c49;
//          horns #eee3ca/#c4b594/#8b7c60; trousers #685a80/#433956; canopy #a88060/#7c5b41/#583e2a;
//          lantern #ff9e34/#ff541c (glow); loot sacks #e6dab8/#b4a682; blue feather #789ec6/#4d6f96.
// Bones: body (root, lizard), head (lizard neck pivot, follows player), leg_l, leg_r (lizard walking legs),
//        tail, tail_1 (lizard upturned tail), darv, darv_head, pack (canopy & hoard).
'use strict';
const { model, solid, mottle3, stripe3, fade3, topLight } = require('../sculpt');

// ---- materials
const hide = solid(['#728c84', '#607972', '#506761', '#40544f', '#2f403c'], {
  y: [0, 42], grad: 1.35, start: 0.58,
  paint: [
    mottle3(0.36, 6, 3),
    topLight(0.36),
    // dark grey-green dorsal tiger stripes along the upturned tail (z > 9)
    stripe3('#283935', { at: p => p[2] * 0.85 + p[1] * 0.48, period: 4.5, width: 1.6, soft: 0.85, amount: 0.78, where: p => p[2] > 9 && p[1] > 14 }),
    // gentle horizontal throat wrinkles down the long neck
    stripe3('#344642', { at: p => p[1] + p[2] * 0.2, period: 3.1, width: 0.65, soft: 0.7, amount: 0.42, where: p => p[2] < -14 && p[1] > 21 && p[1] < 36 }),
    fade3('#829c93', { at: p => p[1], from: 17, to: 10, amount: 0.24, where: p => p[2] > -16 && p[2] < 12 }),
  ],
});

const clawMat = solid(['#5a564c', '#454139', '#302d27'], { y: [0, 4], paint: mottle3(0.3, 2, 5) });
const bandage = solid(['#d0d4cb', '#b2b7ad', '#8f948b'], { y: [18, 29], paint: [mottle3(0.28, 3, 7), stripe3('#7d8279', { at: p => p[2] + p[1] * 0.45, period: 2.0, width: 0.45, amount: 0.55 })] });

const leather = solid(['#9e643c', '#824f2d', '#663c20', '#492a16'], { y: [10, 40], grad: 1.1, start: 0.58, paint: [mottle3(0.36, 4, 11), topLight(0.32)] });
const saddleDark = solid(['#764b2e', '#5d3922', '#452917', '#301c0f'], { y: [16, 29], paint: [mottle3(0.38, 4, 13), topLight(0.3)] });
const redCloth = solid(['#ac4030', '#8f3225', '#72251b', '#541a13'], { y: [4, 36], grad: 1.2, start: 0.58, paint: [mottle3(0.38, 5, 17), topLight(0.32)] });
const oliveCloth = solid(['#988f48', '#7e773a', '#655f2c', '#4b4620'], { y: [10, 29], grad: 1.1, start: 0.52, paint: [mottle3(0.38, 4, 19), topLight(0.3)] });
const chainMat = solid(['#c8ced6', '#a0a7b2', '#78808b', '#545a64'], { y: [24, 32], paint: [mottle3(0.35, 2, 23), topLight(0.5)] });
const goldMat = solid(['#e6b55a', '#c89541', '#a0722b'], { y: [18, 30], paint: topLight(0.45) });
const scrollMat = solid(['#e4cd9e', '#cab282', '#aa9264', '#89744d'], { y: [5, 16], paint: [mottle3(0.28, 3, 27), stripe3('#786240', { at: p => p[1], period: 2.4, width: 0.45, amount: 0.5 })] });

// Darv ogre materials
const darvSkin = solid(['#a86eb6', '#90579e', '#764385', '#5d316a'], { y: [25, 45], grad: 1.1, start: 0.52, paint: [mottle3(0.36, 4, 31), topLight(0.35)] });
const purpleHood = solid(['#962997', '#7d1f80', '#631567', '#490d4d', '#330737'], {
  y: [26, 48], grad: 1.3, start: 0.58,
  paint: [
    mottle3(0.38, 5, 37),
    topLight(0.42),
    stripe3('#3f0a42', { at: p => p[1] + p[2] * 0.35, period: 3.3, width: 0.8, soft: 0.8, amount: 0.55 }),
  ],
});
const plumVest = solid(['#7e3a54', '#652c43', '#4c2032', '#361523'], { y: [25, 37], paint: mottle3(0.35, 4, 41) });
const trouserMat = solid(['#685a80', '#54486a', '#403654', '#2e263d'], { y: [15, 27], paint: [mottle3(0.36, 4, 43), topLight(0.28)] });
const bootMat = solid(['#3e3454', '#2e2642', '#201a2e'], { y: [10, 18], paint: topLight(0.32) });
const hornMat = solid(['#efe4cb', '#dacbb1', '#bca98a', '#97876b', '#736650'], {
  y: [34, 46], grad: 1.15, start: 0.48,
  paint: [mottle3(0.28, 3, 47), stripe3('#7c6e55', { at: p => Math.abs(p[0]) * 0.9 + p[1] * 0.4, period: 2.3, width: 0.48, soft: 0.5, amount: 0.45 })],
});
const wartMat = solid(['#e8da9e', '#caba7a', '#a2925a'], { grad: 0 });
const mouthDark = solid(['#481522', '#2e0b14', '#1a050b'], { grad: 0 });
const tongueMat = solid(['#922e40', '#6e1f2e'], { grad: 0 });

// canopy & merchant hoard materials
const woodPole = solid(['#9a6039', '#7e4b2a', '#61381e', '#462714'], { y: [20, 54], grad: 1.0, start: 0.58, paint: [mottle3(0.36, 4, 53), topLight(0.32)] });
const ropeMat = solid(['#d4ba88', '#b59a6a', '#917950'], { grad: 0 });
const canvasMat = solid(['#a88060', '#8f6a4e', '#74543c', '#593e2b'], {
  y: [30, 53], grad: 1.2, start: 0.58,
  paint: [mottle3(0.42, 6, 59), topLight(0.36), stripe3('#5d412c', { at: p => p[0] * 0.5 + p[2] * 0.6, period: 5.5, width: 1.0, soft: 1.2, amount: 0.42 })],
});
const barrelMat = solid(['#ac673a', '#8f522c', '#703e20', '#512b15'], {
  y: [35, 49], grad: 1.1, start: 0.52,
  paint: [mottle3(0.35, 4, 61), stripe3('#3a251c', { at: p => p[2], period: 4.5, width: 0.85, amount: 0.85 }), stripe3('#5d331b', { at: p => p[1], period: 2.2, width: 0.4, amount: 0.45 })],
});
const sackMat = solid(['#e8dcb9', '#cfc29f', '#b3a583', '#908365'], { y: [34, 52], grad: 1.1, start: 0.48, paint: [mottle3(0.38, 4, 67), topLight(0.35)] });
const purpleCrate = solid(['#726880', '#5b5268', '#443c50'], { y: [42, 52], paint: [mottle3(0.3, 3, 71), stripe3('#383142', { at: p => p[1], period: 2.5, width: 0.5, amount: 0.6 })] });
const redBox = solid(['#c84434', '#a43426', '#7e241a'], { y: [40, 50], paint: [mottle3(0.3, 3, 73), topLight(0.35)] });
const jugMat = solid(['#6c7c90', '#546274', '#3d4958'], { y: [36, 46], paint: topLight(0.42) });
const featherMat = solid(['#7aa0c8', '#5f84ad', '#47698f'], { y: [39, 53], paint: [mottle3(0.28, 3, 79), stripe3('#3c5b7d', { at: p => p[1] + p[2] * 0.6, period: 1.9, width: 0.4, amount: 0.55 })] });

const flagOrange = solid(['#e05c2f', '#bc4720'], { grad: 0 });
const flagOchre = solid(['#d2923a', '#ac7427'], { grad: 0 });
const flagBlack = solid(['#38333a', '#242126'], { grad: 0 });
const flagRed = solid(['#c6352e', '#9e2521'], { grad: 0 });
const lanternGlow = solid(['#ff9e34', '#ff581e', '#d63210'], {
  glow: true, grad: 0, start: 0.45,
  paint: [stripe3('#b8280c', { at: p => p[0] * 0.9 + p[2] * 0.9, period: 1.6, width: 0.35, amount: 0.65 })],
});
const toothMat = solid(['#f4ead0', '#d6caac'], { grad: 0 });

// clean round goofy pale pink-cream eye material (zero clipping! crisp round pupil + soft pink eyelid rim)
const lizEye = (side) => solid(['#f6eae2', '#e6d2c8', '#ccb4aa'], {
  y: [36, 42], grad: 0.85, start: 0.25,
  paint: (p) => {
    const cx = side * 3.45, cy = 38.5, cz = -24.5;
    const dx = (p[0] - cx) * side, dy = p[1] - cy, dz = p[2] - cz;
    const dPupil = Math.hypot(dy - 0.12, dz + 0.52);
    if (dx > 0.2 && dPupil < 0.5) return '#221214';
    if (dx > 0.1 && dPupil < 0.82) return '#c27770';
    return 0;
  },
});
const eyeL = lizEye(-1), eyeR = lizEye(1);

// colorful jewel-tooth strips for Darv's sculpted 3D open roaring mouth (sharp alternating ivory + gem teeth!)
const jewelPalette = ['#f5e9cc', '#f6c632', '#f2e4c2', '#3cd674', '#f5e9cc', '#ec4448', '#f6c632', '#4cb0f5', '#f5e9cc'];
const teethMask = (up) => (f, x, y, w, h) => {
  if (up) return y === 0 || (y === 1 && (x % 2 === 0));
  return y === h - 1 || (y === h - 2 && (x % 2 === 1));
};
const teethDetail = (offset) => (x, y, w, h) => jewelPalette[(x + offset) % jewelPalette.length];

const m = model();

// ====================================================================
// 1. GIANT GREY-GREEN BIPEDAL LIZARD MOUNT (body, head, leg_l/r, tail)
// ====================================================================
m.joint('body', null, [0, 18, 0]);

// smooth rounded muscular dinosaur torso (sleek layered tapers -> plump chest, deep belly, zero seams, saves 12 boxes!)
m.taper('torso_arch', 'body', [
  [0, 18.8, 12.0],
  [0, 20.8, 4.5],
  [0, 20.6, -3.5],
  [0, 19.6, -12.5],
], [15.5, 11.2], [14.8, 11.4], hide, { parts: 4, ref: [0, 1, 0], ease: 0.95 });
m.taper('chest_swell', 'body', [
  [0, 16.0, -15.4],
  [0, 15.2, -9.2],
  [0, 14.8, -1.5],
], [12.4, 10.6], [16.6, 12.0], hide, { parts: 3, ref: [0, 1, 0] });
m.taper('belly_curve', 'body', [
  [0, 14.2, 10.0],
  [0, 11.6, 0.8],
  [0, 12.2, -7.8],
  [0, 14.8, -15.0],
], [14.0, 9.2], [10.8, 8.0], hide, { parts: 4, ref: [0, 1, 0] });

// tall proud thick muscular curved neck rising smoothly from the plump chest (y = 18..35.5)
m.taper('neck', 'body', [
  [0, 18.5, -12.5],
  [0, 23.8, -16.8],
  [0, 29.8, -19.4],
  [0, 35.5, -20.8],
], [12.4, 11.6], [8.0, 7.8], hide, { parts: 4, ref: [0, 0, -1], ease: 0.95 });

// festive lizard neck tack: continuous 8-flap red scalloped collar, gleaming outer silver chain, flanking olive flaps & sun medallion
for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2;
  const sx = Math.sin(a), cz = -Math.cos(a);
  m.bar('collar_' + i, 'body',
    [sx * 4.3, 32.0 - cz * 0.7, -19.6 + cz * 4.1],
    [sx * 7.0, 28.2 - cz * 0.7, -19.0 + cz * 6.6],
    [5, 1], redCloth, { ref: [sx, 0.32, cz], over: 0.45 });
}
// gleaming chunky silver chain hanging cleanly OUTSIDE the neck directly below the red collar!
m.ring('neck_chain', 'body', [0, 26.6, -18.5], 6.8, 8, [1, 1], chainMat, { axis: [0, 0.93, -0.36], inflate: 0.15 });
// 6 clean tapering olive-ochre apron flaps flanking left & right of the center chest so the sun medallion shines clear!
[-0.86, -0.58, -0.32, 0.32, 0.58, 0.86].forEach((f, i) => {
  const a = f * Math.PI * 0.65;
  const sx = Math.sin(a), cz = -Math.cos(a);
  const yBot = 17.4 + (i % 2) * 2.0;
  m.taper('bib_' + i, 'body', [
    [sx * 6.0, 25.2, -17.0 + cz * 5.2],
    [sx * 7.8, (25.2 + yBot) * 0.5, -16.0 + cz * 6.8],
    [sx * 8.6, yBot, -15.2 + cz * 7.8],
  ], [2.9, 0.9], [1.5, 0.7], oliveCloth, { parts: 1, ref: [sx, 0.2, cz] });
});
// thin gold necklace chain & prominent red-and-gold 8-point sun medallion seated solidly on the chain (zero LOOSE!)
m.taper('med_chain', 'body', [[-6.4, 25.2, -17.8], [-3.2, 22.6, -21.8], [0, 21.4, -23.0], [3.2, 22.6, -21.8], [6.4, 25.2, -17.8]], 0.65, 0.65, goldMat, { parts: 4 });
m.tilt('sun_med_a', 'body', [0, 21.4, -22.95], [3, 3, 1], [12, 0, 0], redCloth, { inflate: 0.12 });
m.tilt('sun_med_b', 'body', [0, 21.4, -23.1], [3, 3, 1], [12, 0, 45], goldMat, { inflate: -0.02 });

// ---- lizard head (bone 'head', pivot at upper neck -> follows the player! ZERO eye clipping!)
m.joint('head', 'body', [0, 35.0, -20.6]);
// smooth curved dinosaur cranium & blunt smiling snout (clean tapered profile, zero blocky cube or bevel clipping!)
m.taper('liz_head_main', 'head', [
  [0, 35.5, -20.2],
  [0, 37.2, -23.8],
  [0, 38.6, -27.4],
  [0, 39.2, -30.2],
], [8.2, 7.0], [4.6, 3.4], hide, { parts: 4, ref: [0, 1, 0], ease: 1.15 });
// smooth rounded crown cap curving softly over top of skull & brow
m.taper('liz_crown', 'head', [
  [0, 38.8, -21.2],
  [0, 40.0, -24.5],
  [0, 40.1, -28.0],
], [6.2, 2.4], [3.8, 1.6], hide, { parts: 2, ref: [0, 1, 0] });
// plump smiling lower jaw & throat chin curving gracefully into the upper lip
m.taper('liz_jaw', 'head', [
  [0, 33.8, -21.2],
  [0, 35.0, -25.2],
  [0, 36.8, -28.6],
], [6.8, 4.4], [4.2, 2.6], hide, { parts: 2, ref: [0, 1, 0] });
// clean unobstructed pale pinkish-cream eyeballs nestled snugly under angled brow ridges + cute downward fangs + nostrils!
for (const s of [-1, 1]) {
  const tag = s < 0 ? 'l' : 'r';
  // smooth rounded eye nestled flush on side of cranium (completely unclipped!)
  m.tilt('liz_eye_' + tag, 'head', [s * 3.45, 38.5, -24.5], [2, 3, 3], [-8, s * 10, 0], s < 0 ? eyeL : eyeR, { inflate: -0.18 });
  m.tilt('liz_lid_' + tag, 'head', [s * 3.15, 39.9, -24.4], [2, 1, 3], [-12, s * 8, s * 14], hide, { inflate: 0.08 });
  // clearly visible cute blunt ivory little fang peeking downward over the smiling lip + sculpted nostrils on snout tip!
  m.taper('liz_fang_' + tag, 'head', [[s * 2.45, 37.3, -27.6], [s * 2.6, 35.1, -28.0]], 1.15, 0.36, toothMat, { parts: 1 });
  m.tilt('liz_nostril_' + tag, 'head', [s * 1.25, 39.8, -31.15], [1, 1, 1], [-12, 0, 0], mouthDark, { inflate: -0.24 });
}
m.tilt('liz_nose_tip', 'head', [0, 39.0, -30.4], [4, 3, 2], [-12, 0, 0], hide, { inflate: -0.15 });
// brown leather bridle strap wrapping over snout + round dark cheek bit rings
m.bar('bridle_nose', 'head', [-3.1, 36.6, -25.6], [3.1, 36.6, -25.6], [1, 2], leather, { ref: [0, 1, 0] });
for (const s of [-1, 1]) {
  const tag = s < 0 ? 'l' : 'r';
  m.bar('bridle_s_' + tag, 'head', [s * 3.4, 38.0, -24.8], [s * 3.6, 35.4, -26.4], [1, 1], leather);
  m.tilt('bit_ring_' + tag, 'head', [s * 3.6, 35.2, -26.6], [2, 2, 2], [0, 0, 0], saddleDark, { inflate: 0.08 });
}

// ---- lizard thick muscular walking legs (leg_l, leg_r -> walk animation!)
function lizardLeg(name, s) {
  m.joint(name, 'body', [s * 8.4, 16.5, 0.5]);
  m.taper(name + '_thigh', name, [
    [s * 8.0, 18.2, 2.2],
    [s * 9.8, 13.4, 0.2],
    [s * 9.2, 8.6, -1.8],
  ], [8.2, 10.6], [5.8, 6.6], hide, { parts: 3, ease: 1.1 });
  m.taper(name + '_shin', name, [
    [s * 9.2, 9.0, -1.6],
    [s * 8.8, 5.0, 0.4],
    [s * 8.6, 1.8, 0.8],
  ], [5.6, 6.0], [5.0, 5.2], hide, { parts: 3 });
  m.box(name, [s * 8.6 - 3.0, 0, -2.2], [6, 2, 5], hide);
  [[-2.2, -4.6], [0, -5.5], [2.2, -4.6]].forEach(([ox, tz], i) => {
    m.taper(name + '_toe' + i, name, [
      [s * 8.6 + ox * 0.75, 1.5, -1.8],
      [s * 8.6 + ox, 1.1, tz + 1.2],
      [s * 8.6 + ox * 1.05, 0.48, tz],
    ], [2.2, 2.0], [0.45, 0.5], clawMat, { parts: 2, ref: [0, 1, 0] });
  });
}
lizardLeg('leg_l', -1);
lizardLeg('leg_r', 1);

// ---- long upturned dark-striped tail with pale linen bandage wrap & dangling wooden sign (tail, tail_1)
m.joint('tail', 'body', [0, 17.5, 11.2]);
m.taper('tail_base', 'tail', [
  [0, 18.0, 10.0],
  [0, 18.4, 14.5],
  [0, 19.2, 19.0],
  [0, 20.8, 23.0],
], [12.0, 10.8], [7.4, 7.2], hide, { parts: 4, ref: [0, 1, 0], ease: 1.05 });

m.joint('tail_1', 'tail', [0, 20.6, 22.6]);
m.taper('tail_tip', 'tail_1', [
  [0, 20.6, 22.4],
  [0, 23.0, 26.6],
  [0, 26.8, 29.8],
  [0, 30.8, 31.8],
  [0, 34.8, 32.0],
], [7.4, 7.2], [0.6, 0.6], hide, { parts: 6, ref: [0, 1, 0], ease: 1.15 });
m.taper('tail_wrap', 'tail_1', [[0, 21.6, 24.2], [0, 23.6, 27.0]], [7.0, 6.8], [6.0, 5.8], bandage, { parts: 2, ref: [0, 1, 0] });
m.bar('tag_rope', 'tail_1', [0, 20.2, 25.4], [0, 15.8, 25.6], [1, 1], ropeMat, { inflate: -0.35 });
m.tilt('tag_ring', 'tail_1', [0, 15.8, 25.6], [1, 1, 1], [0, 0, 0], chainMat, { inflate: -0.15 });
m.tilt('tag_sign', 'tail_1', [0, 13.0, 25.8], [1, 5, 6], [0, 0, 6], woodPole);

// ====================================================================
// 2. LEATHER SADDLE, SWOOPING REINS & RED SCROLL-STUFFED SADDLEBAGS
// ====================================================================
m.tilt('saddle_seat', 'body', [0, 24.0, -1.5], [14, 3, 14], [0, 0, 0], saddleDark);
m.tilt('saddle_pommel', 'body', [0, 27.2, -8.5], [11, 5, 3], [-22, 0, 0], leather);
m.tilt('saddle_cantle', 'body', [0, 27.6, 5.2], [13, 6, 3], [22, 0, 0], saddleDark);

for (const s of [-1, 1]) {
  const tag = s < 0 ? 'l' : 'r';
  m.card('scloth_' + tag, 'body', [s * 9.2, 23.2, -1.0], [s * 10.4, 10.5, -0.5], 9, oliveCloth, { face: [s, 0, 0] });
  m.taper('bag_strap_' + tag, 'body', [[s * 8.0, 24.8, 3.0], [s * 10.0, 19.6, 4.8], [s * 10.8, 12.4, 6.2]], [5.0, 1.8], [3.6, 1.8], redCloth, { parts: 3, ref: [s, 0, 0] });
  m.tilt('bag_pouch_' + tag, 'body', [s * 11.0, 9.2, 6.6], [3, 6, 6], [8, 0, s * -6], redCloth);
  for (let j = 0; j < 3; j++) {
    const oz = 4.8 + j * 1.7;
    m.taper('scroll_' + tag + j, 'body', [
      [s * 11.4, 11.2, oz],
      [s * 11.8, 15.4 + (j % 2) * 1.2, oz + 0.3],
    ], 1.45, 1.35, scrollMat, { parts: 1 });
  }
  // swooping U-curved brown leather rein from cheek bit ring down to y=20.6 and up cleanly into Darv's purple fist!
  m.taper('rein_' + tag, 'body', [
    [s * 3.6, 35.0, -26.4],
    [s * 7.8, 25.4, -20.5],
    [s * 10.2, 20.6, -13.5],
    [s * 6.4, 28.4, -8.8],
  ], 0.9, 0.9, leather, { parts: 4 });
}

// ====================================================================
// 3. DARV THE PURPLE HOARDER OGRE (framed cleanly between the poles!)
// ====================================================================
m.joint('darv', 'body', [0, 26.2, -1.5]);

m.taper('darv_torso', 'darv', [
  [0, 26.0, -1.5],
  [0, 30.8, -2.4],
  [0, 35.8, -3.4],
], [10.8, 9.0], [11.8, 9.6], plumVest, { parts: 3, ref: [0, 0, -1] });
m.bar('harness_f', 'darv', [-5.8, 33.4, -7.4], [5.8, 33.4, -7.4], [2, 1], leather, { ref: [0, 0, -1] });
m.tilt('harness_ring', 'darv', [0, 33.4, -7.8], [2, 2, 1], [0, 0, 0], chainMat, { inflate: -0.2 });

// lush vibrant magenta-purple headscarf-cape flowing wide over his hunched shoulders & back
for (let i = 0; i < 5; i++) {
  const t = (i - 2) / 2;
  const sx = t * 7.0;
  m.taper('hood_cape_' + i, 'darv', [
    [sx * 0.65, 40.4, -2.8 + Math.abs(t) * 1.4],
    [sx * 1.18, 36.2, 2.0 - Math.abs(t) * 1.4],
    [sx * 1.35, 29.8, 5.4 - Math.abs(t) * 2.0],
  ], [4.6, 2.0], [5.2, 1.5], purpleHood, { parts: 2, ref: [t * 0.55, 0.3, 1] });
}

// riding legs, dark pointed boots in stirrups & muscular spiky lavender arms
for (const s of [-1, 1]) {
  const tag = s < 0 ? 'l' : 'r';
  m.taper('dleg_up_' + tag, 'darv', [[s * 6.0, 26.6, -1.5], [s * 9.0, 25.0, -6.2]], [4.6, 4.8], [4.0, 4.2], trouserMat, { parts: 2 });
  m.taper('dleg_lo_' + tag, 'darv', [[s * 9.2, 24.8, -6.2], [s * 9.8, 18.2, -5.8]], [4.0, 4.2], [3.2, 3.4], trouserMat, { parts: 2 });
  m.bar('dboot_a_' + tag, 'darv', [s * 9.8, 18.2, -5.8], [s * 10.0, 13.8, -5.6], [3, 3], bootMat, { over: 0.3 });
  m.bar('dboot_f_' + tag, 'darv', [s * 10.0, 14.0, -5.4], [s * 10.2, 13.4, -8.8], [3, 2], bootMat, { ref: [0, 1, 0] });
  m.bar('stirrup_s_' + tag, 'darv', [s * 8.8, 24.0, -5.6], [s * 10.4, 13.0, -6.6], [1, 1], leather, { inflate: -0.25 });
  m.tilt('stirrup_b_' + tag, 'darv', [s * 10.2, 12.8, -6.8], [3, 1, 2], [0, 0, 0], leather);

  m.taper('darm_up_' + tag, 'darv', [[s * 6.8, 34.4, -2.2], [s * 9.4, 30.0, -3.5]], [4.3, 4.1], [3.6, 3.5], darvSkin, { parts: 2 });
  m.taper('darm_lo_' + tag, 'darv', [[s * 9.2, 30.0, -3.5], [s * 6.6, 28.6, -8.6]], [3.6, 3.5], [2.9, 2.8], darvSkin, { parts: 2 });
  m.tilt('dfist_' + tag, 'darv', [s * 6.0, 28.6, -9.2], [3, 3, 3], [0, 0, s * -12], darvSkin);
  m.taper('dwart_e_' + tag, 'darv', [[s * 9.6, 30.0, -2.8], [s * 10.7, 29.5, -2.0]], 0.9, 0.25, wartMat, { parts: 1 });
  m.taper('dwart_k_' + tag, 'darv', [[s * 6.0, 29.2, -10.0], [s * 6.2, 29.6, -11.0]], 0.85, 0.25, wartMat, { parts: 1 });
}

// ---- Darv's head: rounded coiled purple headscarf framing a chubby round roaring face + giant horns!
m.joint('darv_head', 'darv', [0, 36.8, -5.0]);

// smooth rounded purple hood dome & coiled scarf neck folds (replaces 15-box ball -> rounder oval framing, saves 10 boxes!)
m.taper('hood_neck', 'darv_head', [[0, 33.4, -5.4], [0, 36.2, -5.8]], [10.4, 9.8], [11.8, 10.8], purpleHood, { parts: 2 });
m.taper('hood_dome', 'darv_head', [
  [0, 36.2, -5.4],
  [0, 39.8, -5.0],
  [0, 43.2, -4.8],
  [0, 44.8, -4.6],
], [11.8, 10.6], [7.2, 6.8], purpleHood, { parts: 3, ease: 1.25 });
// curved purple scarf side-drapes framing his face in a round oval (zero boxy TV outline!)
for (const s of [-1, 1]) {
  m.taper('hood_cheek_' + (s < 0 ? 'l' : 'r'), 'darv_head', [
    [s * 4.4, 43.4, -8.8],
    [s * 5.6, 39.0, -8.8],
    [s * 4.2, 34.4, -9.2],
  ], [2.4, 2.8], [2.2, 2.6], purpleHood, { parts: 2, ref: [s, 0, -0.5] });
}
// cute tied purple bandana bunny-ear knot right on top of the hood!
m.taper('knot_l', 'darv_head', [[-0.5, 44.2, -4.6], [-1.8, 46.0, -4.0], [-2.5, 47.4, -3.6]], 1.9, 0.4, purpleHood, { parts: 2 });
m.taper('knot_r', 'darv_head', [[0.5, 44.2, -4.6], [1.6, 45.8, -4.2], [2.4, 47.0, -3.8]], 1.8, 0.4, purpleHood, { parts: 2 });

// 3D SCULPTED ROARING JEWEL-TOOTHED MOUTH CAVITY (readable from front, 3/4, AND side!)
m.box('darv_head', [-4.2, 35.8, -9.8], [8, 7, 3], mouthDark);
m.tilt('dtongue', 'darv_head', [0, 36.4, -10.0], [5, 2, 3], [14, 0, 0], tongueMat);
// rounded lavender upper snout/brow overhang + protruding roaring lower chin
m.tilt('dupper_lip', 'darv_head', [0, 42.1, -9.8], [8, 2, 4], [-10, 0, 0], darvSkin);
m.bar('hood_brow', 'darv_head', [-4.8, 43.4, -9.4], [4.8, 43.4, -9.4], [2, 2], purpleHood, { ref: [0, 1, 0], over: 0.3 });
for (const s of [-1, 1]) {
  m.tilt('dbrow_' + (s < 0 ? 'l' : 'r'), 'darv_head', [s * 2.0, 42.8, -10.6], [2, 1, 2], [-15, 0, 0], darvSkin);
  m.bar('dcheek_' + (s < 0 ? 'l' : 'r'), 'darv_head', [s * 4.3, 41.8, -9.4], [s * 4.1, 35.8, -9.8], [1, 2], darvSkin, { ref: [s, 0, 0] });
}
m.tilt('dlower_jaw', 'darv_head', [0, 35.4, -10.2], [8, 2, 4], [18, 0, 0], darvSkin);
// FRONT & SIDE ROWS OF POINTED IVORY + COLORFUL JEWEL TEETH (gold, emerald, ruby, sapphire!)
m.box('darv_head', [-4, 39.8, -11.3], [8, 2, 0], toothMat, { mask: teethMask(true), detail: { north: teethDetail(0), south: teethDetail(0) } });
m.box('darv_head', [-4, 36.2, -11.5], [8, 2, 0], toothMat, { mask: teethMask(false), detail: { north: teethDetail(3), south: teethDetail(3) } });
for (const s of [-1, 1]) {
  const tag = s < 0 ? 'l' : 'r';
  m.card('stooth_u_' + tag, 'darv_head', [s * 4.2, 41.4, -9.4], [s * 4.2, 39.6, -11.1], 3, toothMat, { face: [s, 0, 0], mask: (u, v, w, h) => v < 2 || u % 2 === 0, detail: { east: teethDetail(2), west: teethDetail(2) } });
  m.card('stooth_d_' + tag, 'darv_head', [s * 4.2, 36.0, -9.6], [s * 4.2, 37.8, -11.3], 3, toothMat, { face: [s, 0, 0], mask: (u, v, w, h) => v < 2 || u % 2 === 1, detail: { east: teethDetail(5), west: teethDetail(5) } });
}

// TWO HUGE SMOOTH CURVED CREAM BULL HORNS bursting sideways out of the purple hood & curving boldly UP!
for (const s of [-1, 1]) {
  const tag = s < 0 ? 'l' : 'r';
  m.taper('dhorn_' + tag, 'darv_head', [
    [s * 4.6, 39.2, -6.0],
    [s * 8.4, 38.6, -7.2],
    [s * 11.8, 39.8, -7.6],
    [s * 13.6, 42.2, -7.0],
    [s * 12.6, 44.8, -6.0],
  ], [4.0, 3.8], [0.42, 0.42], hornMat, { parts: 6, ease: 1.2 });
}

// ====================================================================
// 4. PEAKED WOODEN TENT-FRAME, LOW-SCOOPED CARGO HAMMOCK & HOARD
// ====================================================================
m.joint('pack', 'body', [0, 26, 2]);

// authentic painting pole-frame geometry (slightly wider front poles so Darv's face & horns read unobstructed in 3/4!):
const FL_B = [-9.2, 25.8, -6.5], FL_T = [-10.4, 50.6, -15.4];
const FR_B = [9.2, 25.8, -6.5], FR_T = [10.4, 50.6, -15.4];
const ML_B = [-8.4, 25.5, 1.5], ML_T = [-9.4, 53.8, 0.2];
const MR_B = [8.4, 25.5, 1.5], MR_T = [9.4, 53.8, 0.2];
const BL_B = [-8.0, 24.8, 6.5], BL_T = [-9.8, 44.6, 17.0];
const BR_B = [8.0, 24.8, 6.5], BR_T = [9.8, 44.6, 17.0];

m.taper('pole_fl', 'pack', [FL_B, FL_T], 1.4, 1.0, woodPole, { parts: 2 });
m.taper('pole_fr', 'pack', [FR_B, FR_T], 1.4, 1.0, woodPole, { parts: 2 });
m.taper('pole_ml', 'pack', [ML_B, ML_T], 1.5, 1.1, woodPole, { parts: 2 });
m.taper('pole_mr', 'pack', [MR_B, MR_T], 1.5, 1.1, woodPole, { parts: 2 });
m.taper('pole_bl', 'pack', [BL_B, BL_T], 1.4, 1.0, woodPole, { parts: 2 });
m.taper('pole_br', 'pack', [BR_B, BR_T], 1.4, 1.0, woodPole, { parts: 2 });

m.bar('pole_top_f', 'pack', [-11.0, 49.8, -15.0], [11.0, 49.8, -15.0], [1, 1], woodPole, { ref: [0, 1, 0], inflate: 0.08 });
m.bar('pole_top_m', 'pack', [-10.2, 53.0, 0.2], [10.2, 53.0, 0.2], [1, 1], woodPole, { ref: [0, 1, 0], inflate: 0.1 });
m.bar('pole_top_b', 'pack', [-10.2, 43.2, 16.2], [10.2, 43.2, 16.2], [1, 1], woodPole, { ref: [0, 1, 0], inflate: 0.08 });
for (const [nm, pt] of [['tie_fl', [-10.3, 49.8, -15.0]], ['tie_fr', [10.3, 49.8, -15.0]], ['tie_ml', [-9.4, 53.0, 0.2]], ['tie_mr', [9.4, 53.0, 0.2]], ['tie_bl', [-9.6, 43.2, 16.2]], ['tie_br', [9.6, 43.2, 16.2]]]) {
  m.tilt(nm, 'pack', pt, [2, 2, 2], [0, 0, 0], ropeMat, { inflate: -0.05 });
}

// clean stretched tan canvas awning over Darv's head + low-scooped bulging cargo hammock behind him!
m.bar('canopy_front', 'pack', [0, 49.8, -14.8], [0, 52.8, 0.2], [20, 1], canvasMat, { ref: [0, 1, 0] });
m.taper('sling_bot', 'pack', [
  [0, 52.4, 0.2],
  [0, 41.2, 4.0],
  [0, 35.8, 10.2],
  [0, 42.6, 16.2],
], [18.4, 2.2], [18.4, 2.2], canvasMat, { parts: 4, ref: [0, 1, 0] });
// LOW scooped side sling flaps (y = 35..41 ONLY -> barrel, red box, cream sack, blue jug & giant feather shine in FULL VIEW!)
for (const s of [-1, 1]) {
  m.card('sling_s_' + (s < 0 ? 'l' : 'r'), 'pack', [s * 9.2, 41.6, 7.2], [s * 8.8, 35.8, 9.6], 13, canvasMat, {
    face: [s, 0.25, 0],
    mask: (u, v, w, h) => {
      const k = Math.abs(u + 0.5 - w / 2) / (w / 2);
      return v >= Math.round((1 - k * k) * 2.5);
    },
  });
}

// sagging bunting string connecting BOTH front poles & all 5 front pennants (ZERO LOOSE PARTS!)
m.taper('bunt_rope_f', 'pack', [[-10.3, 49.8, -15.0], [0, 48.4, -15.1], [10.3, 49.8, -15.0]], 0.55, 0.55, ropeMat, { parts: 3 });
const flagSpecs = [
  [-7.2, flagOrange, 'f0'], [-3.6, flagOchre, 'f1'], [0, flagBlack, 'f2'], [3.6, flagRed, 'f3'], [7.2, flagOrange, 'f4'],
];
flagSpecs.forEach(([fx, fmat, nm], i) => {
  const yTop = 48.4 + (fx * fx) / 76;
  m.card('pennant_' + nm, 'pack', [fx, yTop + 0.2, -15.1], [fx, yTop - 3.5, -15.2], 3, fmat, {
    face: [0, 0, -1],
    mask: (u, v, w, h) => i % 2 === 0 ? Math.abs(u + 0.5 - w / 2) <= (1 - v / h) * (w / 2) + 0.3 : v < h - (u === 1 ? 1 : 0),
  });
});
// side bunting string & 3 colorful pennants per side sweeping up from front pole to center peak (EXACT darv.png silhouette!)
for (const s of [-1, 1]) {
  const tag = s < 0 ? 'l' : 'r';
  m.taper('bunt_rope_' + tag, 'pack', [[s * 10.3, 49.8, -15.0], [s * 9.8, 50.6, -7.5], [s * 9.4, 53.0, 0.2]], 0.55, 0.55, ropeMat, { parts: 2 });
  [[-11.8, flagOrange], [-7.5, flagOchre], [-3.2, flagBlack]].forEach(([fz, fmat], j) => {
    const t = (fz + 15.0) / 15.2;
    const fx = s * (10.3 - t * 0.9);
    const fy = 49.8 + t * 3.2 - Math.sin(t * Math.PI) * 0.9;
    m.card('spen_' + tag + j, 'pack', [fx, fy + 0.2, fz], [fx, fy - 3.5, fz], 3, fmat, {
      face: [s, 0, 0],
      mask: (u, v, w, h) => j % 2 === 0 ? Math.abs(u + 0.5 - w / 2) <= (1 - v / h) * (w / 2) + 0.3 : v < h - (u === 1 ? 1 : 0),
    });
  });
}

// ribbed glowing red-orange paper lantern dangling cleanly WELL IN FRONT of Darv's face/horn at the front-right (+x) pole tip!
m.bar('lamp_cord', 'pack', [10.4, 49.8, -15.2], [10.8, 46.2, -16.6], [1, 1], ropeMat, { inflate: -0.35 });
m.tilt('lamp_cap_t', 'pack', [10.8, 46.0, -16.6], [2, 1, 2], [0, 0, 0], goldMat);
m.tilt('lamp_body', 'pack', [10.8, 44.6, -16.6], [3, 3, 3], [0, 20, 0], lanternGlow, { inflate: -0.05 });
m.tilt('lamp_cap_b', 'pack', [10.8, 43.2, -16.6], [2, 1, 2], [0, 0, 0], goldMat);

// ---- MERCHANT TREASURE HOARD piled proudly & visibly in the scooped rear canvas hammock (ZERO roof clipping!)
// iron-banded wooden barrel-chest nestled prominently in the hammock valley (clearly visible from side & back!)
m.tilt('barrel_a', 'pack', [0.4, 44.6, 6.6], [11, 7, 8], [14, 6, -4], barrelMat);
m.tilt('barrel_b', 'pack', [0.4, 45.4, 6.6], [10, 6, 9], [14, 6, -4], barrelMat);
// small purple crate & front cream loot sack stacked cleanly behind the peak ridge (zero clipping through canopy_front!)
m.tilt('crate_p', 'pack', [4.2, 50.6, 1.4], [5, 4, 5], [-8, 16, 8], purpleCrate);
m.tilt('sack1_body', 'pack', [-2.8, 50.4, 1.8], [5, 5, 5], [8, 12, -6], sackMat);
m.taper('sack1_tie', 'pack', [[-2.8, 52.4, 1.8], [-3.0, 54.0, 1.7]], 1.6, 2.5, sackMat, { parts: 1 });
// crimson red treasure box sitting between the ridge and barrel!
m.tilt('box_red', 'pack', [-2.6, 47.6, 4.6], [5, 4, 4], [14, -15, -10], redBox);
// plump cream loot sack #2 overflowing out of the rear cargo sling!
m.tilt('sack2_body', 'pack', [2.6, 43.2, 12.2], [7, 6, 7], [-14, -10, 6], sackMat);
m.taper('sack2_tie', 'pack', [[2.8, 46.0, 12.4], [3.2, 48.4, 12.8]], 2.1, 3.5, sackMat, { parts: 2 });
// blue pottery jug resting beside rear loot sack + GIANT DUSTY-BLUE FEATHER poking boldly up!
m.tilt('jug_body', 'pack', [5.8, 42.2, 13.4], [3, 4, 3], [-8, 0, 10], jugMat);
m.tilt('jug_neck', 'pack', [6.0, 44.4, 13.6], [2, 2, 2], [-8, 0, 10], jugMat);
m.taper('feather_quill', 'pack', [[1.6, 45.4, 10.6], [2.6, 49.6, 12.0], [4.0, 53.8, 13.8]], 0.7, 0.25, featherMat, { parts: 3 });
m.card('feather_vane1', 'pack', [2.0, 46.0, 10.8], [4.2, 54.0, 14.0], 4, featherMat, { face: [1, 0, -0.3], shape: t => Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.85)) ** 0.7 });
m.card('feather_vane2', 'pack', [2.0, 46.0, 10.8], [4.2, 54.0, 14.0], 4, featherMat, { face: [0.2, 0, 1], shape: t => Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.85)) ** 0.7 });
// strapped wooden cargo board leaning behind Darv's back
m.tilt('rear_crate', 'pack', [0, 31.8, 9.2], [11, 7, 4], [-35, 0, 0], woodPole);

module.exports = { darv: m.done() };
