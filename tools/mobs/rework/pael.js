// Pael, the Forgotten Dragon (Ancient) - rebuilt from the STS2 painting, 2026-12-29. Read off the art (~36 px tall, ~62 wide, ~56 long):
//   * a huge melting wax dragon slumped and lounging on the ground (lying, not standing): warm fleshy peach-pink / candle-wax
//     skin (lit #f2cebc, mid #d19e8e, shade #845850) draped with long soft melting wax folds and drips over back, flanks,
//     shoulders and forelegs, pooling onto the floor;
//   * a long heavy dragon head built from smooth tapering slabs from brow to nose (no ring gaps): half-closed fleshy eyelids
//     over slanted glowing crimson-red eyes, a long curved wavy mouth line with small pale teeth, crisp dark nostrils, soft
//     darker-pink nose-bridge wrinkles, and melting wax drips under the jaw;
//   * two thick curved, transversely ringed tan-ochre horns rising from the brow, sweeping up and back with subtle moss at the bases;
//   * two huge heavy fleshy bat wings arching high behind the shoulders and draping outward-downward as continuous overlapping
//     membranes (zero gaps along the arm or between panels) ending in wax drips of varied lengths;
//   * heavy slumped forelegs resting forward with sagging wax folds, thick elbow drips, and splayed hands ending in curved pale-bone claws;
//   * a long thick melting tail curling forward round the left side, studded with pale bone-ivory conical spines and tapering to a dripping tip.
// Bones: body (root), head (pivot at the neck), wing_l / wing_r, leg_fl / leg_fr, leg_bl / leg_br, tail, tail_1.
const { model, solid, stripe3, fade3, mottle3 } = require('../sculpt');

const liftDown = k => (p, n) => (n[1] < -0.2 ? n[1] * k : 0);

// melting peach-pink candle-wax skin
const wax = solid(['#f2cebc', '#e4b7a4', '#d19e8e', '#bb8678', '#9f6e64', '#845850'], {
  y: [0, 34], grad: 2.0, start: 0.22,
  paint: [
    liftDown(1.0),
    mottle3(0.4, 7, 3),
    fade3('#f7dccb', { at: p => p[1], from: 20, to: 33, amount: 0.35 }),
    fade3('#c89282', { at: p => p[1], from: 4.5, to: 0.5, amount: 0.35 }),
  ],
});

// slightly lighter glossy highlight wax & slightly darker shaded fold wax for sculpted candle-wax ripples and drips
const waxLit = solid(['#f8ddcc', '#ecc4b2', '#dba896', '#c59080', '#aa776c'], {
  y: [0, 34], grad: 1.7, start: 0.16, paint: [liftDown(0.95), mottle3(0.3, 6, 9)],
});
const waxShade = solid(['#e2b2a0', '#cf9a8a', '#ba8375', '#9f6b61', '#82554e'], {
  y: [0, 34], grad: 1.9, start: 0.28, paint: [liftDown(0.9), mottle3(0.35, 6, 11)],
});

// long seamless dragon snout markings: curved wavy mouth line + small pale teeth + dark nostrils + soft darker-pink wrinkles
const mouthY = z => 12.6 + (z + 25.0) * 0.34 + 0.42 * Math.sin((z + 21.0) * 1.15);
const TEETH_Z = [-22.0, -24.6, -27.2, -29.4];
const snoutPaint = (p, n) => {
  const ax = Math.abs(p[0]), y = p[1], z = p[2];
  // long curved wavy mouth line with small pale teeth peeking along the cheeks and front lip
  if (z < -19.2 && z > -32.6 && (Math.abs(n[0]) > 0.42 || n[2] < -0.45)) {
    const d = y - mouthY(z);
    for (const tz of TEETH_Z) {
      if (Math.abs(z - tz) < 0.48 && d > -0.75 && d < 0.25 && Math.abs(n[0]) > 0.45) return '#f0e7c8';
    }
    if (Math.abs(d) < 0.46) return '#753f3d';
    if (Math.abs(d) < 1.0) return { color: '#a86e66', t: 0.45 };
  }
  // 3 soft darker-pink wrinkles curving across the top bridge of the snout
  if (n[1] > 0.52 && z < -20.5 && z > -30.0 && ax < 3.4) {
    const wz = z + 0.09 * ax * ax;
    for (const r of [-22.6, -25.4, -28.0]) {
      const dd = Math.abs(wz - r);
      if (dd < 0.45) return { color: '#aa7169', t: 0.65 };
      if (dd < 0.85) return { color: '#bc847b', t: 0.32 };
    }
  }
  // soft cheek crease above the mouth
  if (Math.abs(n[0]) > 0.55 && z < -20.0 && z > -27.5) {
    const dc = Math.abs(y - (mouthY(z) + 2.2));
    if (dc < 0.4) return { color: '#b47a72', t: 0.45 };
  }
  return 0;
};
const noseTipDetail = {
  north: (x, y, w, h) => {
    if (y === 1 && (x === 1 || x === w - 2)) return '#381b1c';
    return null;
  },
  up: (x, y, w, h) => (y === 0 && (x === 1 || x === w - 2) ? '#5e3230' : null),
};
const snoutMat = solid(['#f2cebc', '#e4b7a4', '#d19e8e', '#bb8678', '#9f6e64', '#845850'], {
  y: [8, 25], grad: 1.75, start: 0.22,
  paint: [liftDown(0.95), mottle3(0.32, 6, 4), snoutPaint],
});

// slightly paler warm-peach fleshy wing membrane with soft fold shading
const wingMat = solid(['#f5d6c6', '#e7bca9', '#d4a393', '#bd8a7c', '#a17066'], {
  y: [6, 35], grad: 1.75, start: 0.22,
  paint: [
    liftDown(0.95),
    mottle3(0.38, 6, 5),
    stripe3('#b27d70', { at: p => Math.abs(p[0]) * 0.65 + p[2] * 0.45, period: 7.0, width: 1.3, soft: 1.1, amount: 0.28 }),
  ],
});

// weathered tan-ochre dragon horns with crisp transverse rings and faint moss near the base
const hornMat = solid(['#ceb48a', '#b5986e', '#987c56', '#7a6242', '#5f4b32'], {
  y: [20, 37], grad: 1.6, start: 0.3,
  paint: [
    stripe3('#5a462e', { at: p => p[1] * 1.1 - p[2] * 0.4, period: 2.0, width: 0.65, soft: 0.3, amount: 0.62 }),
    fade3('#828c58', { at: p => p[1], from: 25.5, to: 21.5, amount: 0.45 }),
    mottle3(0.25, 4, 8),
  ],
});

// pale bone-ivory claws and tail spikes
const clawMat = solid(['#efe8c8', '#dcd2a8', '#c0b68c', '#9e946e'], { y: [0, 16], grad: 1.35, start: 0.28 });

// sleepy slanted glowing crimson-red eye peeking beneath a heavy drooping fleshy eyelid
const eyeDetail = (x, y, w, h) => {
  if (y === 0) return '#562428';
  if (x === 0 || x === w - 1) return '#7c2226';
  return x === 2 || x === 3 ? '#ff584c' : '#e22c2a';
};
const eyeMat = solid(['#ff4c44', '#e02a2a', '#a81c20'], { y: [14, 22], glow: true });

const m = model();
m.joint('body', null, [0, 12, 0]);

// ---------------------------------------------------------------- slumped melting body mound sitting solidly on y = 0
m.ball('base_pool', 'body', [0, 4.5, 0], [34, 9, 36], wax, { cut: 4, flat: 'down' });
m.ball('chest', 'body', [0, 14.0, -6.5], [28, 17, 20], wax, { cut: 5 });
m.tilt('belly_fold', 'body', [0, 7.6, -11.5], [24, 9, 13], [12, 0, 0], wax);
m.ball('hump', 'body', [0, 18.8, -1.0], [22, 13, 19], wax, { cut: 5 });
m.ball('rump', 'body', [0, 11.5, 8.5], [27, 17, 21], wax, { cut: 5, flat: 'down' });
m.taper('spine_br', 'body', [[0, 21.0, 2.0], [0, 18.5, 8.0], [0, 15.0, 13.0]], [18, 10], [14, 8], wax, { ref: [0, 1, 0], parts: 3 });

// long soft candle-wax folds and drips riding proud over the outer surface of back, rump, flanks, and chest (1-2 px thick)
const BODY_FOLDS = [
  // sweeping melting candle-wax drapes across the top of hump, spine_br, and down the rear rump (visible from above, side, and behind)
  ['bk_0', [[0.0, 26.2, -1.0], [-5.8, 25.0, 2.5], [-10.8, 20.4, 6.2], [-13.8, 14.5, 9.2]], [2.2, 1.5], [1.1, 0.9], waxLit, 3],
  ['bk_1', [[1.8, 25.8, 1.2], [7.2, 23.6, 5.2], [11.8, 18.6, 9.0], [14.2, 12.8, 11.8]], [2.2, 1.5], [1.0, 0.9], waxShade, 3],
  ['bk_2', [[-1.5, 24.4, 6.0], [-6.8, 21.2, 10.8], [-11.5, 16.0, 14.8], [-13.2, 9.2, 16.8]], [2.2, 1.5], [1.1, 0.9], waxLit, 3],
  ['bk_3', [[1.8, 23.2, 8.6], [7.0, 19.8, 13.4], [11.0, 14.4, 17.2], [12.0, 7.6, 18.6]], [2.2, 1.5], [1.1, 0.9], waxShade, 3],
  ['bk_4', [[-0.5, 20.4, 13.8], [-1.8, 14.2, 18.6], [-2.2, 7.6, 19.0], [-2.4, 1.0, 19.2]], [2.3, 1.5], [1.1, 0.9], waxLit, 3],
  ['bk_5', [[5.2, 18.6, 15.0], [6.4, 12.2, 18.6], [6.8, 1.2, 18.9]], [2.1, 1.4], [1.0, 0.9], waxLit, 2],
  ['bk_6', [[-6.8, 17.8, 14.6], [-8.4, 11.2, 18.0], [-8.8, 1.2, 18.4]], [2.1, 1.4], [1.0, 0.9], waxShade, 2],
  // horizontal sagging flank wax rolls + vertical oozing drips sitting flush on both sides (SIDE view)
  ['fl_l0', [[-14.2, 16.8, -5.5], [-15.6, 13.8, 0.5], [-15.0, 11.4, 7.5], [-13.6, 9.6, 13.2]], [2.1, 1.5], [1.1, 1.0], waxLit, 3],
  ['fl_r0', [[14.2, 16.8, -5.5], [15.6, 13.8, 0.5], [15.0, 11.4, 7.5], [13.6, 9.6, 13.2]], [2.1, 1.5], [1.1, 1.0], waxLit, 3],
  ['fl_l1', [[-15.4, 11.6, -3.5], [-16.8, 8.6, 2.5], [-16.4, 6.8, 9.2]], [2.0, 1.5], [1.1, 1.0], waxShade, 2],
  ['fl_r1', [[15.4, 11.6, -3.5], [16.8, 8.6, 2.5], [16.4, 6.8, 9.2]], [2.0, 1.5], [1.1, 1.0], waxShade, 2],
  ['bd_l0', [[-15.2, 13.6, 0.5], [-16.6, 6.5, 0.8], [-16.9, 0.8, 1.0]], [2.2, 1.5], [1.1, 0.95], waxLit, 2],
  ['bd_r0', [[15.2, 13.6, 0.5], [16.6, 6.5, 0.8], [16.9, 0.8, 1.0]], [2.2, 1.5], [1.1, 0.95], waxLit, 2],
  ['bd_l1', [[-14.6, 11.2, 7.5], [-16.0, 5.2, 7.8], [-16.4, 0.8, 8.0]], [2.1, 1.5], [1.0, 0.95], waxShade, 2],
  ['bd_r1', [[14.6, 11.2, 7.5], [16.0, 5.2, 7.8], [16.4, 0.8, 8.0]], [2.1, 1.5], [1.0, 0.95], waxShade, 2],
  // front sagging chest/belly wax fold and drips
  ['ch_f', [[-7.0, 9.6, -16.8], [0.0, 8.2, -18.2], [7.0, 9.6, -16.8]], [2.0, 1.5], [1.3, 1.1], waxLit, 2],
  ['bd_c0', [[-4.8, 8.6, -17.6], [-5.0, 0.8, -18.0]], [2.1, 1.5], [1.0, 0.95], waxLit, 2],
  ['bd_c1', [[3.6, 8.6, -17.5], [3.8, 0.8, -17.9]], [2.0, 1.5], [1.0, 0.95], waxShade, 2],
];
BODY_FOLDS.forEach(([nm, pts, w0, w1, mat, parts]) => m.taper(nm, 'body', pts, w0, w1, mat, { parts }));

// ---------------------------------------------------------------- long heavy sloping dragon head built from seamless long slabs
m.joint('head', 'body', [0, 18.5, -10.5]);
// thick sloping neck emerging from shoulders
m.taper('neck', 'head', [[0, 19.5, -7.5], [0, 18.5, -12.5], [0, 17.6, -16.8]], [14.5, 13.0], [11.5, 10.5], wax, { ref: [0, 1, 0], parts: 3 });
// heavy rounded cranium with smoothly domed crown
m.ball('skull', 'head', [0, 18.4, -17.5], [12, 10, 11], wax, { cut: 3 });
m.tilt('crown', 'head', [0, 22.8, -17.2], [10, 3, 9], [14, 0, 0], wax);

// seamless tapering dragon snout: long slabs from brow to nose (zero transverse ring gaps!)
m.tilt('snout_core', 'head', [0, 14.5, -24.4], [6, 5, 13], [19, 0, 0], snoutMat);
m.tilt('snout_top', 'head', [0, 16.4, -24.6], [7, 3, 14], [21, 0, 0], snoutMat);
m.tilt('nose_tip', 'head', [0, 13.7, -29.9], [6, 4, 5], [20, 0, 0], snoutMat, { detail: noseTipDetail });
// long continuous lower jaw running smoothly from throat to chin
m.tilt('l_jaw', 'head', [0, 11.7, -23.8], [7, 3, 12], [16, 0, 0], wax);
// two long inward-tapering cheek slabs carrying the continuous wavy mouth line, small teeth & soft cheek crease
m.tilt('cheek_l', 'head', [-3.2, 14.3, -24.5], [3, 5, 13], [19, -12, 8], snoutMat);
m.tilt('cheek_r', 'head', [3.2, 14.3, -24.5], [3, 5, 13], [19, 12, -8], snoutMat);

// half-closed fleshy eyelids over slanted glowing red eyes, small ears, organic melting jaw drips, and ringed curved horns
for (const side of [-1, 1]) {
  const k = side < 0 ? 'l' : 'r';
  // heavy overhanging brow ridge
  m.taper('brow_' + k, 'head', [[side * 4.3, 20.5, -17.0], [side * 4.4, 18.8, -21.5], [side * 3.2, 17.0, -24.8]], [2.3, 1.9], [1.5, 1.3], wax, { ref: [0, 1, 0], parts: 2 });
  // slanted glowing red eye clearly visible beneath the half-closed upper eyelid
  m.tilt('eye_' + k, 'head', [side * 4.85, 17.15, -21.0], [1, 2, 5], [16, side * 14, side * 6], eyeMat, {
    detail: { east: eyeDetail, west: eyeDetail },
  });
  // sculpted half-closed drooping upper eyelid resting cleanly over the TOP half of the slanted red eye
  m.tilt('lid_u_' + k, 'head', [side * 4.95, 18.2, -21.1], [2, 1, 6], [19, side * 14, side * 8], waxLit);
  // small drooping dragon ear-flap behind the horn
  m.taper('ear_' + k, 'head', [[side * 5.2, 19.6, -14.5], [side * 7.6, 18.5, -13.0], [side * 8.4, 16.8, -12.2]], [2.2, 1.6], [0.9, 0.8], wax, { parts: 2 });
  // soft organic melting wax drips hanging off the lower cheek & jaw corner
  m.taper('jdrp0_' + k, 'head', [[side * 3.6, 12.8, -21.8], [side * 3.7, 9.6, -22.2]], [1.8, 1.5], [0.9, 0.85], waxLit, { parts: 2 });
  m.taper('jdrp1_' + k, 'head', [[side * 2.4, 11.4, -27.4], [side * 2.5, 8.4, -27.8]], [1.6, 1.4], [0.85, 0.8], wax, { parts: 2 });
  // two thick curved, ringed tan-ochre horns in a graceful lyre sweep
  m.taper('horn_' + k, 'head', [
    [side * 3.8, 22.0, -16.8],
    [side * 6.8, 25.0, -18.8],
    [side * 7.6, 29.5, -18.0],
    [side * 6.2, 33.8, -15.6],
    [side * 5.6, 36.6, -13.6],
  ], [3.6, 3.4], [0.45, 0.45], hornMat, { parts: 6, ease: 1.1 });
}
// tiny melting wax drip hanging off the left horn (seen in the painting)
m.taper('horn_drip', 'head', [[-7.2, 30.2, -17.8], [-7.4, 27.6, -18.0]], [1.0, 1.0], [0.45, 0.45], waxLit, { parts: 2 });
// soft melting wax drop hanging from the chin tip
m.taper('chin_drip', 'head', [[0, 10.6, -29.2], [0, 7.6, -29.6]], [2.2, 1.8], [1.0, 0.95], waxLit, { parts: 2 });

// ---------------------------------------------------------------- massive seamless overlapping drooping bat wings (mirrored _l -> _r)
m.joint('wing_l', 'body', [-9.5, 21.5, -1.0]);
// thick fleshy wing arm arching high above the shoulder then draping out and downward
m.taper('w_arm_l', 'wing_l', [
  [-8.0, 21.5, -1.5],
  [-15.2, 29.2, 0.5],
  [-22.5, 32.0, 3.5],
  [-28.8, 27.2, 6.8],
  [-33.0, 18.8, 9.6],
], [5.8, 4.8], [2.8, 2.2], wingMat, { parts: 5, ref: [0, 0, 1] });
// 5 wide overlapping membrane panels rooted UP inside the wing arm centerline (zero grey slits anywhere!)
const WING_LOBES = [
  // [top (inside arm), mid, bottom hem, w0, w1, wax drip length]
  [[-10.8, 25.4, -0.5], [-11.8, 17.5, 1.8], [-12.2, 11.2, 3.4], [9.2, 2.8], [7.8, 2.2], 0],
  [[-15.8, 29.8, 0.8], [-17.0, 21.2, 3.4], [-17.8, 12.6, 5.2], [9.8, 2.6], [8.4, 2.0], 3.2],
  [[-21.2, 32.0, 3.0], [-22.6, 22.0, 5.8], [-23.6, 12.2, 7.8], [10.0, 2.4], [8.4, 1.8], 5.8],
  [[-26.5, 29.6, 5.4], [-28.2, 20.0, 8.2], [-29.2, 11.4, 10.0], [9.6, 2.2], [7.8, 1.6], 3.8],
  [[-30.8, 24.0, 7.8], [-32.4, 16.5, 10.0], [-33.6, 10.6, 11.6], [8.0, 2.0], [6.2, 1.5], 5.6],
];
WING_LOBES.forEach(([a, b, c, w0, w1, dropLen], i) => {
  m.taper('w_mem_l' + i, 'wing_l', [a, b, c], w0, w1, wingMat, { parts: 2, ref: [0.35, 0, 1] });
  if (dropLen > 0) {
    // varied-length melting candle-wax drips rooted 2 px UP inside the lower wing membrane
    const top = [c[0] + 0.3, c[1] + 2.0, c[2] - 0.3];
    const dMat = i % 2 === 0 ? waxLit : wingMat;
    m.taper('w_drp_l' + i, 'wing_l', [top, [c[0] - 0.5, c[1] - dropLen, c[2] + 0.4]], [2.4, 1.8], [1.0, 0.95], dMat, { parts: 2 });
  }
});
// extra smaller intermediate wax drip along the scalloped hem for organic irregular rhythm
m.taper('w_drp_l5', 'wing_l', [[-20.5, 14.2, 6.2], [-20.8, 9.4, 6.8]], [1.8, 1.5], [0.85, 0.8], waxShade, { parts: 2 });

// ---------------------------------------------------------------- heavy slumped forelegs with sagging wax folds, elbow drips & bone claws
m.joint('leg_fl', 'body', [-12.0, 15.0, -7.5]);
m.taper('fleg_l', 'leg_fl', [
  [-11.0, 16.5, -7.0],
  [-15.8, 12.5, -10.2],
  [-16.8, 7.2, -14.5],
  [-15.0, 4.6, -19.2],
  [-12.4, 3.2, -23.0],
], [8.2, 7.4], [4.6, 4.0], wax, { parts: 6, ease: 1.05 });
// soft melting wax folds & drips hugging the outer shoulder, upper arm and forearm
m.taper('afold_l0', 'leg_fl', [[-14.6, 16.8, -7.8], [-18.6, 12.6, -10.8], [-19.2, 8.2, -14.8]], [2.0, 1.5], [1.1, 1.0], waxLit, { parts: 2 });
m.taper('afold_l1', 'leg_fl', [[-18.0, 11.0, -12.0], [-18.4, 7.2, -16.8], [-15.8, 5.2, -21.0]], [1.8, 1.4], [1.0, 0.9], waxShade, { parts: 2 });
// big heavy melting wax drips hanging off the elbow and forearm down to the ground
m.taper('arm_drp_l', 'leg_fl', [[-16.8, 7.8, -14.5], [-17.8, 0.6, -15.0]], [2.6, 2.2], [1.2, 1.1], waxLit, { parts: 2 });
m.taper('arm_drp2_l', 'leg_fl', [[-15.2, 5.4, -18.5], [-15.8, 0.8, -18.8]], [2.0, 1.7], [0.95, 0.9], wax, { parts: 2 });
// heavy splayed dragon hand with 3 fleshy fingers & curved pale bone talons
m.tilt('hand_l', 'leg_fl', [-12.2, 2.4, -23.6], [6, 4, 5], [0, 14, 0], wax);
const FINGERS = [
  [[-13.8, 2.6, -24.2], [-16.0, 2.1, -26.8], [-17.4, 0.5, -28.6]],
  [[-12.0, 2.6, -25.0], [-12.4, 2.1, -28.0], [-12.4, 0.5, -30.2]],
  [[-10.2, 2.6, -24.2], [-9.2, 2.1, -27.0], [-8.4, 0.5, -28.8]],
];
FINGERS.forEach(([p0, p1, p2], i) => {
  m.bar('fing_l' + i, 'leg_fl', p0, p1, [2, 2], wax, { over: 0.4 });
  m.taper('claw_l' + i, 'leg_fl', [p1, [(p1[0] + p2[0]) / 2, p1[1] + 0.5, (p1[2] + p2[2]) / 2], p2], [1.7, 1.5], [0.35, 0.35], clawMat, { parts: 2 });
});

// ---------------------------------------------------------------- slumped hind legs tucked along the rear flanks
m.joint('leg_bl', 'body', [-12.0, 9.0, 10.0]);
m.taper('hind_l', 'leg_bl', [[-11.2, 9.5, 9.5], [-15.8, 6.0, 13.0], [-17.8, 2.4, 15.8]], [7.4, 6.6], [3.6, 3.0], wax, { parts: 3 });
[[-19.8, 0.8, 16.5], [-18.8, 0.8, 18.8], [-16.6, 0.8, 18.5]].forEach((tip, i) => {
  m.bar('htoe_l' + i, 'leg_bl', [-17.5, 2.2, 15.5], tip, [1, 1], wax, { over: 0.3 });
});

// mirror wings, forelegs and hind legs to the right side (_l -> _r)
m.mirror(/^(wing_l|leg_fl|leg_bl)$/);

// ---------------------------------------------------------------- long coiled melting tail with bold pale bone spikes (+x side)
m.joint('tail', 'body', [2.0, 6.5, 16.0]);
const TAIL_A = [[1.5, 6.5, 15.5], [9.5, 5.8, 21.5], [18.8, 4.8, 19.8], [24.2, 3.8, 12.0]];
m.taper('tail_a', 'tail', TAIL_A, [10.8, 9.2], [6.8, 5.8], wax, { parts: 5, ref: [0, 1, 0] });
m.joint('tail_1', 'tail', [24.2, 3.8, 12.0]);
const TAIL_B = [[24.0, 3.8, 12.2], [25.8, 2.8, 4.2], [23.0, 2.0, -3.2], [24.2, 1.4, -9.8], [20.5, 1.0, -14.2]];
m.taper('tail_b', 'tail_1', TAIL_B, [6.6, 5.6], [1.3, 1.2], wax, { parts: 5, ref: [0, 1, 0] });
// bold pale bone-ivory conical spines along the curved tail ridge
const SPIKES = [
  ['tail', [9.0, 8.8, 21.0], [10.2, 13.0, 23.2]],
  ['tail', [15.5, 7.8, 20.5], [17.8, 12.0, 22.4]],
  ['tail', [21.5, 6.4, 16.5], [24.5, 10.4, 17.8]],
  ['tail_1', [25.2, 5.2, 9.2], [28.4, 9.0, 9.8]],
  ['tail_1', [25.0, 4.2, 2.2], [28.0, 7.6, 1.8]],
  ['tail_1', [23.2, 3.2, -4.2], [25.8, 6.0, -4.8]],
];
SPIKES.forEach(([bone, a, b], i) => m.taper('tsp_' + i, bone, [a, b], [2.4, 2.4], [0.35, 0.35], clawMat, { parts: 2 }));

module.exports = { pael: m.done() };
