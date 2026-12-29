// Waterfall Giant (boss, Act 2 Underdocks) - rebuilt from the STS2 art, 2026-12-28. The art (71 x 72 px) shows it from the front
// left at about yaw -55, a little from above; the points below are the ones of that picture taken back into space:
//   * no face at all: a walking cliff. A huge slab of long slanting strata juts forward and up from the shoulders like an open
//     upper jaw, split into thin splinters of different lengths at the front, its tip the highest point of the whole creature;
//   * under it a dark cave, below that a lower ledge; a band of water pours out of the cave, over the ledge and down;
//   * behind the slab a group of upright spires, then the back falls steadily to the rump;
//   * rounded boulders hang along the lower edge, the biggest in the middle of the flank, moss on their undersides;
//   * from under them a curtain of blue water with bright streaks all round, down to the foam on the ground;
//   * front legs of stacked stones that come out of the water in a splash, mossy caps, the shin flaring to a wide foot; much thinner hind legs with small feet;
//   * hanging vines along the edges, a few yellow flowers.
// Bones the animation moves (generic): body, head (slab, cave, ledge, main fall), leg_fl/fr/bl/br, tent_0..4 (the curtain).
const { model, solid, stripe3, fade3, mottle3, topLight, noise3, hash3, smooth, add, sub, scl, dot, norm } = require('../sculpt');

const m = model();
// ---------------------------------------------------------------- stone
// cracks run along the strata on the sides; on tops and fronts they would break up into dots, so those get long lines instead
const flat = n => n[1] > 0.6 || n[2] < -0.6;
const crack = (at, period, width = 0.8, amount = 0.75) => { const side = stripe3('#40545a', { at: p => at(p) + noise3(p, 14, 7) * 5, period, width, soft: 1.3, amount }), top = stripe3('#64797c', { at: p => p[0] + noise3([p[0], p[1] * 0.3, p[2] * 0.3], 9, 4) * 2, period: 5, width: 0.5, soft: 0.9, amount: 0.7 }); return (p, n) => (flat(n) ? top : side)(p, n); };
const STONE = ['#bfc6bf', '#a2aca8', '#82918f', '#64797c', '#496269', '#385058'];
const slabM = solid(STONE, { y: [44, 74], grad: 2.4, start: 0.5, paint: [mottle3(0.9, 7, 3), topLight(0.7), crack(p => (p[1] + p[2] * 0.47) * 0.9 + p[0] * 0.35, 5.6), fade3('#6f8a68', { at: p => p[1] + p[2] * 0.47, from: 48.5, to: 45, amount: 0.55 })] });
const cragM = solid(STONE, { y: [34, 60], grad: 3.0, start: 0.4, paint: [mottle3(1.1, 6, 11), topLight(0.8), crack(p => p[0] * 0.8 + p[2] * 0.75, 7.5, 0.7), fade3('#6e8a66', { at: p => noise3(p, 7, 23) + (46 - p[1]) * 0.02, from: 0.55, to: 0.85, amount: 0.5 })] });
const caveM = solid(['#3d545e', '#304954', '#283b45', '#1f2f38'], { y: [46, 64], grad: 2 });
const boulder = (y, h, seed) => solid(['#bcc1b8', '#a0a9a2', '#838f88', '#647564', '#4c5e4a', '#3f5040'], { y: [y - h / 2, y + h / 2], grad: 3.3, start: 0.3, paint: [mottle3(0.9, 5, seed), topLight(0.5), p => (Math.abs(noise3(p, 8, seed + 5) - 0.5) < 0.012 ? { color: '#4a5b58', t: 0.6 } : 0)] });
const cleftM = solid(['#4d636a', '#3d4f55', '#34454b'], { y: [40, 62], grad: 1.5, paint: mottle3(0.5, 5, 9) }), gapM = solid(['#4a626b', '#3d565f'], { y: [55, 74], grad: 0.6 });
const mossRock = (y, h, seed) => solid(['#a6b5a0', '#86a088', '#73937a', '#637e64', '#4c6a4c', '#3f5040'], { y: [y - h / 2, y + h / 2], grad: 3.2, start: 0.4, paint: [mottle3(0.9, 5, seed), topLight(0.5)] });
const LEG = { y: [0, 34], grad: 1.5, start: 0.5 }, GREYS = ['#b0b8b1', '#98a39d', '#808e89', '#6a7a74', '#52645b'], seam = (p, ys) => { const d = Math.min(...ys.map(y => Math.abs(p[1] - y))); return d < 0.8 ? { color: '#44544f', t: 0.75 * (1 - d / 1.4) } : 0; };
const near = (v, a, b) => smooth((v - a) / (b - a));
const frontLeg = z => solid(GREYS, { ...LEG, paint: [mottle3(0.9, 4, 17), topLight(0.3), p => ({ color: '#5e875a', t: near(p[1] + noise3(p, 4, 5) * 2, 27.4, 31) * 0.8 }), p => ({ color: '#818d7b', t: near(noise3(p, 5, 41), 0.4, 0.6) * near(p[1], 15, 9) * 0.8 }), p => ({ color: '#475946', t: near(p[2] + noise3(p, 3, 6) * 2, z + 1.6, z + 3.4) * near(p[1] + noise3(p, 4, 8) * 3, 12, 8) * 0.85 }), p => seam(p, [23.3, 15.8])] });
const hindLeg = z => solid(GREYS, { ...LEG, y: [0, 24], paint: [mottle3(0.9, 4, 19), topLight(0.3), p => ({ color: '#8d997f', t: near(p[1] + noise3(p, 4, 5) * 4, 14.5, 18.5) * 0.85 }), p => ({ color: '#647152', t: near(p[1], 8, 5) * 0.85 }), p => seam(p, [10.6])] });
/** An irregular rock: two boxes through each other. */
const rock = (name, parent, c, [w, h, d], [rx, ry, rz], mat) => { m.tilt(name, parent, c, [w, h, d], [rx, ry, rz], mat); m.tilt(name + '_b', parent, c, [Math.round(w * 0.86), Math.round(h * 0.9), Math.round(d * 0.86)], [rx + 14, ry + 38, rz - 12], mat); };
/** A rounded stone along a limb: two bars through each other. */
const stone = (name, parent, a, b, w, mat, d = w) => { m.bar(name, parent, a, b, [w, d - 2], mat, { over: 0.4 }); m.bar(name + '_b', parent, a, b, [w - 2, d], mat, { over: 0.8 }); };

m.joint('body', null, [0, 36, 0]);
m.ball('core', 'body', [0, 42, 8], [27, 20, 42], cragM, { cut: 6 });
// ---------------------------------------------------------------- the cliff head
m.joint('head', 'body', [0, 50, -2]);
const line = (z, off = 0) => 52 - z * 0.47 + off;                                 // the slope of the slab
for (const [i, x, w, d, z0, z1, off] of [[0, -10.5, 7, 8, -22, 0, -1], [1, -4, 8, 10, -31, 3, 0.8], [2, 3.5, 9, 10, -28, 3, 0.2], [3, 10.5, 7, 9, -19, 0, -1.6]]) m.bar('slab' + i, 'head', [x, line(z0, off), z0], [x * 0.92, line(z1, off) - 2.6, z1], [w, d], slabM);
// the front splits into thin overlapping sheets of different lengths: each one two flat slabs that lie on each other at the tip and
// spread backward, with their ends cut askew
for (const [n, x, w, z0, y0, z1, y1, roll, yaw] of [['a', -10, 8, -31, 67.2, -12, 58.6, 7, 1.6], ['c', -4.4, 9, -39.6, 71.2, -18, 62, 4, -1.4], ['d', -1.2, 9, -36, 66.2, -16, 57, -3, 1.8], ['e', 4, 9, -36.4, 70.4, -14, 60.2, -5, 1.4], ['f', 6.4, 8, -31.6, 64.4, -13, 55.8, 4, -1.8], ['g', 10.2, 8, -28.6, 65.6, -8, 56.4, -7, -1.6]]) {
  const a = [x, y0, z0], ref = [Math.sin(roll * Math.PI / 180), 1, 0];
  m.bar('split_' + n, 'head', a, [x + yaw, y1 + 1.2, z1], [w, 3], slabM, { ref }); m.bar('splint_' + n, 'head', add(a, [yaw * 0.4, -1, 1.6]), [x - yaw, y1 - 2.6, z1], [w - 1, 3], slabM, { ref: [ref[0] * -0.6, 1, 0] });
}
m.bar('strata_gap', 'head', [-1, 66.6, -27], [-1, 61, -13], [14, 4], gapM);
// long strata on top: they run back almost level to a hump, whose far side slopes down into the big slabs without a step
for (const [i, x, w, z0, y0, z1, y1, roll, yaw] of [[0, -7.2, 7, -34, 70.6, -14, 64.6, 9, 1.2], [1, -0.6, 8, -36, 72.4, -12, 66.4, -3, -1.2], [2, 6.4, 7, -31.6, 70, -13, 64.2, -10, 1]]) {
  const ref = [Math.sin(roll * Math.PI / 180), 1, 0]; m.bar('stratum' + i, 'head', [x, y0, z0], [x + yaw, y1, z1], [w, 4], slabM, { ref }); m.bar('hump' + i, 'head', [x + yaw, y1 - 0.4, z1 - 1.4], [x + yaw * 0.4, 54.4, i === 1 ? 1 : -1], [w, 5], slabM, { ref }); m.bar('hump_b' + i, 'head', [x, 61, -24], [x, 57, -8], [w, 8], slabM);
}
m.bar('slab_low', 'head', [1, line(-28, -4.4), -28], [1, line(-14, -5.4), -14], [18, 3], slabM);
m.tilt('cheek_r', 'head', [9.6, 54, -8], [10, 13, 19], [-18, 6, 4], slabM);
m.tilt('cheek_r2', 'head', [11, 51.5, -7], [8, 10, 14], [-8, -14, -8], slabM);
m.tilt('cheek_l', 'head', [-9.6, 54, -7], [10, 13, 19], [-20, -5, -4], slabM);
m.tilt('cheek_l2', 'head', [-11, 52, -8], [8, 10, 14], [-6, 16, 8], slabM);
m.box('head', [-9, 47, -21], [18, 14, 12], caveM);                                 // the back wall of the cave
m.bar('cave_wall', 'head', [-8.6, 63, -30.6], [-8.6, 53, -23], [5, 8], caveM);
m.bar('cave_wall_r', 'head', [8.6, 61, -27], [8.6, 52, -20], [5, 7], caveM);
m.bar('ledge', 'head', [0, 48.5, -26.5], [0, 46, -3], [17, 7], slabM);
m.bar('ledge_l', 'head', [-9, 49, -28], [-9, 46, -4], [6, 6], slabM);
m.bar('ledge_r', 'head', [9, 46.6, -21], [9, 45, -3], [5, 6], slabM);

// ---------------------------------------------------------------- the back: spires, then the slope to the rump
// tall upright splinters: each a broad leaning block, whose raised corner is its point, and a thinner one behind that leans the other way
for (const [i, a, b, [w, d], lean, mat] of [[0, [10, 40, 7.4], [10.6, 58.4, 3.6], [7, 7], [0, 61.6, 6.4], cragM], [1, [6.4, 42, 13.4], [6, 59.4, 10], [6, 5], [6.6, 62, 13], cleftM], [2, [9, 41, 17.4], [8.2, 57.4, 13.4], [7, 6], [8.6, 60, 16], cragM], [3, [10, 39, 22], [9.4, 53, 16.6], [8, 6], [9.6, 56.6, 19], cragM],
  [4, [-10, 40, 8.4], [-10.4, 56, 4.6], [8, 7], [-9.6, 60, 7.6], cragM], [5, [-6.4, 41, 17], [-6.6, 55.4, 12.4], [8, 7], [-6, 59, 15.6], cragM], [6, [-10, 39, 23], [-9.4, 51, 17.6], [8, 7], [-10, 54.6, 20.6], cragM], [7, [0.4, 42, 12.6], [0, 58, 7.6], [9, 7], [0.6, 61.6, 10.6], cragM]]) {
  const top = i ? lean : [10.2, 61.4, 6.6];
  m.bar('spire' + i, 'body', a, b, [w, d], mat, { ref: [i & 1 ? 0.25 : -0.25, 0, 1] }); m.bar('spike' + i, 'body', add(scl(a, 0.5), scl(b, 0.5)), sub(top, [0, 1.6, 0]), [w - 3, d - 3], mat, { ref: [i & 1 ? -0.4 : 0.4, 0, 1] });
  // a stone standing on its corner ends each of them in a point
  m.tilt('peak' + i, 'body', sub(b, [0, 0.6, 0]), [w - 2, w - 2, d - 2], [40, i & 1 ? 25 : -20, 34], mat); m.tilt('tip' + i, 'body', sub(top, [0, 1.8, 0]), [3, 3, 3], [42, i & 1 ? -15 : 20, 36], mat);
}
m.bar('cleft', 'body', [8.6, 40, 11], [8, 53, 10], [7, 7], cleftM, { ref: [0.2, 0, 1] }); m.bar('cleft_l', 'body', [-8.4, 40, 11], [-8, 51, 10.4], [6, 6], cleftM);
m.bar('slope', 'body', [0, 51, 17], [0, 38.6, 31], [16, 9], cragM);
m.bar('slope_r', 'body', [8, 47.5, 17], [8, 37, 29.5], [9, 8], cragM);
m.bar('slope_l', 'body', [-8, 47, 17.5], [-8, 36.6, 30], [9, 8], cragM);
m.tilt('chest', 'body', [0, 40.5, -13], [20, 10, 12], [14, 0, 0], cragM);
m.ball('neck', 'body', [0, 45.6, -11], [18, 13, 15], cragM, { cut: 4 });                // fills the space under the ledge when the head is thrown up

// ---------------------------------------------------------------- the boulders along the lower edge
m.ball('big_r', 'body', [12.6, 34.8, 7.4], [15, 16, 16], boulder(34.6, 16, 31), { cut: 5 });
m.ball('big_l', 'body', [-11.5, 34, 8], [14, 16, 16], boulder(34, 16, 37), { cut: 5 });
m.ball('rump_r', 'body', [9, 31, 28.5], [14, 13, 15], boulder(31, 13, 41), { cut: 4 });
m.ball('rump_l', 'body', [-9, 31.4, 29.5], [14, 13, 14], boulder(31.4, 13, 43), { cut: 4 });
rock('fore_r', 'body', [10, 38, -13], [9, 9, 10], [10, 20, 8], mossRock(38, 11, 47));
rock('fore_l', 'body', [-8.5, 37.4, -15.5], [9, 11, 9], [-8, -16, 6], mossRock(37.4, 13, 53));
rock('gap_r', 'body', [12, 30.4, 17.5], [8, 8, 8], [10, 24, 0], boulder(30.4, 10, 59));
rock('gap_l', 'body', [-12, 31, 18.6], [8, 8, 8], [-12, 10, 8], boulder(31, 10, 61));
rock('arm_pit_r', 'body', [10.6, 38, -2.6], [10, 8, 10], [0, 14, 8], boulder(37.4, 11, 67));
rock('arm_pit_l', 'body', [-10.6, 38, -9], [10, 8, 10], [6, -14, -8], boulder(37.4, 11, 71));

// ---------------------------------------------------------------- legs
// front: a round capped thigh stone standing out of the water, a knee stone, a shin that flares backward to a wide foot; the art
// catches it in mid-stride, so the near pair stands closer together than the far one. The hidden hip runs inward behind the water.
const FRONT = { r: -2.2, l: -11.4 }, HIND = { r: 26, l: 23.4 };
for (const S of ['r', 'l']) {
  const s = S === 'r' ? 1 : -1, z = FRONT[S], f = 'leg_f' + S, fm = frontLeg(z), at = (x, y, dz) => [s * x, y, z + dz];
  m.joint(f, 'body', at(13, 36, 0.5));
  m.bar(f + '_hip', f, at(12, 25, 0.2), at(4, 31, 1), [5, 5], fm);
  m.ball(f + '_up', f, at(13, 26, 0.2), [8, 11, 8], fm, { cut: 2 });
  m.ball(f + '_knee', f, at(13.5, 19.4, -1.2), [9, 8, 9], fm, { cut: 2 });
  // the shin flares evenly from the knee to the foot, mostly backward: five stones side by side that spread toward the ground
  for (const [k, [x0, z0, x1, z1, w, d]] of [[0.9, -1.4, 2.6, -1, 6, 6], [-0.9, -1.2, -2.4, -0.8, 6, 6], [0.8, 1, 2.4, 5.4, 6, 7], [-0.8, 0.8, -2.2, 5, 6, 7]].entries()) m.bar(f + '_shin' + k, f, at(13.4 + x0, 17, z0 + 0.4), at(13.6 + x1, 2, z1 + 0.2), [w, d], fm, { ref: [s * [0.2, -0.2, -0.25, 0.25][k], 0, 1] });
  m.ball(f + '_foot', f, at(13.5, 3.5, 2.2), [12, 7, 14], fm, { flat: 'down', cut: 3 });
  const h = HIND[S], b = 'leg_b' + S, hm = hindLeg(h), bt = (x, y, dz) => [s * x, y, h + dz];
  m.joint(b, 'body', bt(11, 27, 0));
  m.bar(b + '_hip', b, bt(11, 14.6, 0), bt(4, 20, 0.6), [4, 4], hm);
  m.ball(b + '_thigh', b, bt(11.6, 15.4, 0), [6, 11, 7], hm, { cut: 2 });
  stone(b + '_shin', b, bt(11.6, 11, 0.4), bt(11.8, 3.6, 3.8), 4, hm);
  m.ball(b + '_foot', b, bt(11.8, 2.5, 4.8), [6, 5, 8], hm, { flat: 'down', cut: 2 });
}

// ---------------------------------------------------------------- water: blue at the top, green lower down, streaks of different lengths
const column = p => Math.floor(p[0] + 0.5) * 31 + Math.floor(p[2] + 0.5) * 17;
const streaks = (top, low) => p => { const c = column(p), a = hash3(c, 3, 5, 1), b = hash3(c, 9, 2, 4), y = (top - p[1]) / (top - low); return a > 0.8 && y > b * 0.4 && y < b * 0.4 + 0.25 + hash3(c, 1, 1, 6) * 0.45 ? { color: a > 0.9 ? '#7fe0ea' : '#46b9c6', t: 0.85 } : 0; };
const water = alpha => solid(['#3d9fd0', '#2c8cba', '#1f86a2', '#1b8a90', '#2c9a96'], { y: [4, 38], grad: 3.6, start: 0.1, alpha, paint: [mottle3(0.5, 6, 13), streaks(38, 4)] });
const foam = solid(['#c4f4f0', '#a4e8e4', '#86d8d6'], { y: [0, 9], alpha: 120, paint: mottle3(1, 4, 19) });
const LAYERS = [[water(222), 0, 0.42], [water(168), 0.42, 0.7], [water(96), 0.7, 1]];
/** A sheet of falling water in three layers of clearness. side: it looks sideways (x is fixed), otherwise forward. */
function sheet(bone, at, wide, side, top = 41, low = 3) {
  const h = top - low, face = side ? 'east' : 'north', from = side ? [at, low, wide[0]] : [wide[0], low, at], size = side ? [0, h, wide[1]] : [wide[1], h, 0];
  LAYERS.forEach(([mat, a, b]) => m.box(bone, from, size, mat, { mask: (f, x, y) => { const v = y / h; return f === face && v >= a && v < b && !(side && top - y > 40 - Math.max(0, wide[0] + wide[1] - 1 - x - 17) * 0.8); } }));
  m.box(bone, side ? [at - Math.sign(at) * 0.3, 0, wide[0]] : [wide[0], 0, at - Math.sign(at) * 0.3], side ? [0, 8, wide[1]] : [wide[1], 8, 0], foam, { mask: (f, x, y) => f === face && y >= 3 + Math.round(2.4 * Math.sin(x * 0.55 + at) + 1.4 * Math.sin(x * 0.23 + 2)) });
}
m.joint('tent_0', 'body', [-9.4, 39, 6]); sheet('tent_0', -9.4, [-17, 50], true);
m.joint('tent_1', 'body', [9.4, 39, 6]); sheet('tent_1', 9.4, [-17, 50], true);
m.joint('tent_2', 'body', [0, 40, -17]); sheet('tent_2', -17.2, [-9, 18], false);
m.joint('tent_3', 'body', [0, 34, 32]); sheet('tent_3', 32.6, [-9, 18], false, 36);
m.joint('tent_4', 'body', [0, 40, 8]); sheet('tent_4', 8, [-9, 18], false);
// the splash round the place where a leg comes out of the falling water: one arc close to the stone, a shorter one outside it
const splashM = c => solid([c, c], { y: [12, 34], alpha: 235 }), SPL = [splashM('#46c4be'), splashM('#2fa09e')];
const splash = (bone, n, x, z, y, r) => { m.ring('splash_' + n, bone, [x, y, z], r, 6, [1, 1], SPL[0], { axis: [1, 0, 0], from: 15, to: 165 }); m.ring('splash2_' + n, bone, [x - Math.sign(x) * 0.2, y, z], r + 2, 4, [1, 1], SPL[1], { axis: [1, 0, 0], from: 48, to: 132 }); };
splash('tent_1', 'fr', 10, FRONT.r, 26.4, 5.6); splash('tent_0', 'fl', -10, FRONT.l, 26.4, 5.6); splash('tent_1', 'br', 10, HIND.r, 15.8, 5.2); splash('tent_0', 'bl', -10, HIND.l, 15.8, 5.2);
// the main fall, out of the cave and over the ledge
const fallLow = solid(['#5cc0dc', '#48a9c4', '#3f97ac', '#3a8a94'], { y: [36, 50], grad: 2.4, start: 0, alpha: 226, paint: [mottle3(0.5, 4, 29), (p, n) => (n[1] < 0 ? -1 : 0), p => { const c = Math.floor(p[0] + 0.5), a = hash3(c, 7, 7, 2); return a > 0.6 ? { color: a > 0.8 ? '#8be6ee' : '#55c8d8', t: 0.75 } : 0; }] });
const fall = alpha => solid(['#5cc0dc', '#3f9ec2', '#3581a1', '#39808c', '#3f8a88'], { y: [36, 62], grad: 3, start: 0.6, alpha, paint: [mottle3(0.5, 4, 29), p => { const c = Math.floor(p[0] + 0.5), a = hash3(c, 7, 7, 2); return a > 0.6 ? { color: a > 0.8 ? '#8be6ee' : '#55c8d8', t: 0.75 } : 0; }] });
m.box('head', [-4, 45, -28.6], [10, 17, 2], fall(236));                              // on the head only as far as the ledge
m.bar('fall_low', 'tent_2', [1, 45.6, -23.4], [1, 36, -17.8], [10, 2], fallLow);   // from there it belongs to the curtain
m.tilt('fall_top', 'head', [1, 61.6, -25.4], [10, 2, 7], [6, 0, 0], fall(236));

// ---------------------------------------------------------------- vines and flowers
const vine = solid(['#8ccf78', '#6db45f', '#559650', '#447c45'], { y: [24, 66], start: 0.3, paint: mottle3(1.2, 2, 3) }), leafCut = (u, v, w, h) => (u === (w >> 1) || (u + v * 2) % 3 === 0) && Math.abs(u - (w - 1) / 2) <= (w / 2) * (1 - v / h) + 0.6;
[['a', 'head', [-6, 66.8, -37], 6], ['b', 'head', [-1, 64.4, -34.6], 5], ['c', 'head', [3, 66.4, -33.4], 7], ['d', 'head', [6.6, 62.6, -30.6], 5], ['e', 'head', [-10, line(-25, -4.4), -25.4], 7], ['f', 'head', [11.4, line(-22, -5), -22.4], 7]].forEach(([n, on, p, l]) => m.card('vine_' + n, on, p, [p[0], p[1] - l, p[2] - 0.6], 5, vine, { face: [0.4, 0, -1], mask: leafCut }));
[['g', 'head', [13.6, 58, -20], 6], ['h', 'head', [14.4, 54.6, -21], 7], ['i', 'head', [-13.4, 59.6, -25], 7], ['j', 'body', [14.6, 42, -1], 8], ['k', 'body', [16, 38, 14.6], 8], ['l', 'body', [16.2, 31, 24.4], 7], ['n', 'body', [-15.2, 41, 0], 8], ['o', 'body', [-16, 37, 16], 8], ['q', 'body', [14.2, 41.4, -12], 9]].forEach(([n, on, p, l]) => m.card('vine_' + n, on, p, [p[0] + Math.sign(p[0]) * 0.6, p[1] - l, p[2] + 1], 5, vine, { face: [1, 0, 0.2], mask: leafCut }));
const grass = (n, on, p, l = 5) => m.card('grass_' + n, on, p, [p[0], p[1] + l, p[2] + 1.5], 5, vine, { face: [1, 0, -0.6], mask: (u, v, w, h) => (u % 2 === 0 ? v < h - Math.abs(u - 2) : v < 1) });
grass('a', 'body', [8, 38.5, 33]); grass('b', 'body', [-7, 38.5, 33]); grass('d', 'body', [2, 52.6, 19], 4);
const petal = solid(['#dcc048', '#c0a236', '#9a812a'], { y: [36, 62], start: 0.3, paint: mottle3(1, 2, 8) });
[['a', 'body', [11, 60, 1.6]], ['b', 'body', [14.4, 53, 2.6]], ['c', 'body', [12.4, 52, 14]], ['d', 'body', [14.6, 40.6, -16]], ['e', 'body', [-11.6, 55, 3]], ['f', 'body', [-13, 44, 14]]].forEach(([n, on, p]) => {
  const s = Math.sign(p[0]), PET = ['#.#.#', '.###.', '#.#.#', '#...#'], star = (u, v) => PET[v] !== undefined && PET[v][u] === '#';
  m.card('bloom_' + n, on, [p[0], p[1] + 2, p[2]], [p[0] + s * 1.4, p[1] - 2, p[2]], 5, petal, { face: [s, 0.4, -0.5], mask: star });
  m.card('bloom_' + n + '2', on, [p[0] + s * 0.4, p[1] + 2, p[2]], [p[0] + s * 1.2, p[1] - 2, p[2] - 0.6], 5, petal, { face: [0.2, 0.3, -1], mask: star });
});

// ---- the masses lie deep in one another: leave out the boxes nobody can see
const root = n => { for (; n; n = m.map[n].parent) if (/^(body|head|cape|tent_\d|arm_[lr]|leg_[a-z0-9]+)$/.test(n)) return n; };
const solidBoxes = m.bones.flatMap(b => b.cubes.filter(c => !c.mask && !c.size.includes(0) && !(c.mat && c.mat.alpha)).map(c => { const e = m.map[b.name], g = c.inflate || 0, half = c.size.map(v => v / 2 + g), A = [0, 1, 2].map(i => e.Q.map(r => r[i])), lo = add(sub(c.from, b.pivot), scl(c.size, 0.5)); return { b, c, A, half, root: root(b.name), at: add(e.P, [0, 1, 2].map(k => lo[0] * A[0][k] + lo[1] * A[1][k] + lo[2] * A[2][k])), bulk: half[0] * half[1] * half[2] }; })).sort((p, q) => p.bulk - q.bulk);
for (const q of solidBoxes) {
  const others = solidBoxes.filter(o => o !== q && !o.gone && o.root === q.root), inside = p => others.some(o => { const d = sub(p, o.at); return o.A.every((a, i) => Math.abs(dot(a, d)) <= o.half[i] + 0.12); });
  let seen = 0;
  for (let f = 0; f < 3 && seen < 7; f++) for (const s of [-1, 1]) for (let i = 0; i <= 6 && seen < 7; i++) for (let j = 0; j <= 6 && seen < 7; j++) {
    const k = [0, 0, 0]; k[f] = s; k[(f + 1) % 3] = i / 3 - 1; k[(f + 2) % 3] = j / 3 - 1;
    if (!inside([0, 1, 2].map(x => q.at[x] + q.A.reduce((t, a, n) => t + a[x] * k[n] * q.half[n], 0)))) seen++;
  }
  if (seen < 7) { q.gone = true; q.b.cubes.splice(q.b.cubes.indexOf(q.c), 1); }
}
for (let again = true; again;) { again = false; for (const b of [...m.bones]) if (!b.cubes.length && root(b.name) !== b.name && !m.bones.some(o => o.parent === b.name)) { m.bones.splice(m.bones.indexOf(b), 1); again = true; } }

// the whole head sits 3 px further back than the numbers above say (measured against the art once the front had been thinned)
{ const up = {}; for (const b of m.bones) { up[b.name] = b.name === 'head' || up[b.parent]; if (up[b.name]) { b.pivot[2] += 3; b.cubes.forEach(c => { c.from = [c.from[0], c.from[1], c.from[2] + 3]; }); } } }

module.exports = { waterfall_giant: m.done({ render: 'translucent' }) };
