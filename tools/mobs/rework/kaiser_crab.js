// Kaiser Crab (Act 2, The Hive; boss) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 72 px tall, 205 px wide
// (seen from the front and about 12 degrees above: the claws stand well before the body, so they reach lower in the picture):
//   * a huge dark violet shell, wide and flat like a roof, a hump at each end (the one on its left higher), one seam down the middle;
//   * its right arm (left in the picture) is a machine: dark steel shoulder with a bolted block, ribbed pipe, thin elbow, and a
//     giant steel-blue egg of a claw with two crossed screws, lying across the front - "the Crusher";
//   * its left arm is flesh: a thick violet tube with a bump, a trumpet-shaped forearm and a slim lilac pincer - "the Rocket";
//   * a low face: two round pale green eyes with a small one beside each, between them an upright split mouth with ivory teeth;
//   * its right cheek is steel with a cannon barrel and three green lamps, its left cheek a flap with two slanted green eyes;
//   * thorn tufts over both cheeks, pointed knobs on the forehead; under the shell a fringe of fourteen short, knotty, drooping
//     legs of different length (eight of them walk); the front of the shell is a hollow under a thick rim.
// Bones (SpireMobModel.crab): body face eye_l eye_r leg_l0..3 leg_r0..3 (+ _tip) claw_crusher claw_rocket.
// The crusher is on the crab's right (x < 0), as in the art and as KaiserCrab.crusherSide counts the hits.
const { model, solid, mottle3, topLight, smooth, sub, add, scl, norm, cross, dot, len } = require('../sculpt');

// ---- from the picture (x to the right, s up, both in pixels of the art grid) and a depth z to a point of the model
const SIN = 0.2079, COS = 0.9781, OFF = 12.6;
const P = (x, s, z) => [x - 100, (s - OFF - z * SIN) / COS, z];
const art = p => [p[0] + 100, p[1] * COS + OFF + p[2] * SIN];
/** Long thin lines drawn on the front, given in picture coordinates. */
const line = (color, rows, { width = 0.8, amount = 0.8, where = () => true } = {}) => (p, n) => {
  if (n[2] > 0.3 || !where(p)) return 0;
  const [x, y] = art(p);
  let d = 9;
  for (const r of rows) for (let i = 0; i + 1 < r.length; i++) {
    const [ax, ay] = r[i], [bx, by] = r[i + 1], l2 = (bx - ax) ** 2 + (by - ay) ** 2, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l2));
    d = Math.min(d, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)));
  }
  const t = smooth((width - d) / 0.7 + 0.5) * amount;
  return t > 0.03 ? { color, t } : 0;
};
const dish = [[99.5, 57], [93, 60.5], [84, 62.4], [62, 63], [50, 62], [45, 57.5], [43, 52]], flipX = r => r.map(([x, y]) => [199 - x, y]);
const seam = (p, n) => (n[2] < 0.95 && Math.abs(p[0] + 0.5) < 0.6 && p[1] > 34 ? { color: '#2c2439', t: 0.6 } : 0);
// plates of the back: grooves that run from the middle of the front edge to the rim, then down over the ends and the back
const groove = (p, n) => {
  if (p[2] < -6 || n[2] < -0.5 || n[1] < -0.7) return 0;
  const o = Math.max(0, 46 - p[1]), side = Math.abs(n[0]) > Math.abs(n[2]), x = Math.abs(p[0]) + (n[1] < 0.6 && side ? o : 0), z = p[2] + (n[1] < 0.6 && !side ? o : 0);
  const r = Math.hypot(x * 0.62, z + 14), d = Math.abs(((r + 5) % 13) - 6.5);
  return { color: '#0a0711', t: smooth(1.2 - d) * 0.42 };
};
const shellPaint = [mottle3(0.55, 9, 3), topLight(0.35), groove, seam];
const dark = solid(['#251e32', '#1c1528', '#181223', '#151020', '#120d1b'], { y: [20, 60], grad: 1.9, start: 0.8, paint: shellPaint });
// the hollow under the rim is darkest right below it; the walls behind and below are painted lighter, as little light falls on them
const under = p => { const [x, y] = art(p), d = Math.abs(x - 99.5), e = d < 15 ? 57 + d * 0.37 : d < 49 ? 62.6 : 62.6 - (d - 49) * 0.9; return y > e + 1 ? 0 : { color: '#0c0913', t: 0.62 * smooth(1 - (e - y) / 11) }; };
const slope = solid(['#251e32', '#1c1528', '#181223', '#151020', '#120d1b'], { y: [20, 60], grad: 1.9, start: 0.8, paint: [mottle3(0.55, 9, 3), topLight(0.35), seam, under] });
const wall = solid(['#322a41', '#2a2338', '#251e32', '#1f182b'], { y: [18, 50], grad: 1.4, start: 0.4, paint: shellPaint });
const face = solid(['#2a2236', '#1e1729', '#161020', '#100b18'], { y: [18, 46], grad: 1.6, start: 0.6, paint: [mottle3(0.5, 6, 5), seam] });
const belly = solid(['#23172f', '#1b1125', '#140c1c'], { y: [16, 40], grad: 1.4, start: 0.4, paint: mottle3(0.4, 7, 7) });
const legs = solid(['#33213f', '#271a33', '#1c1226', '#150d1d'], { y: [0, 26], grad: 1.2, start: 0.8, paint: mottle3(0.5, 4, 9) });
const thorn = solid(['#483b5c', '#3a2f4b', '#2b2239'], { y: [28, 56], grad: 1.2, start: 0.3 });
const knob = solid(['#342a44', '#2d243b', '#231b30'], { y: [28, 52], grad: 0.8, start: 0.6 });
const lilac = solid(['#5a4b6c', '#44375a', '#31273f', '#241c31'], { y: [16, 34], grad: 1.6, start: 0.4, paint: mottle3(0.3, 3, 4) });
// the living arm: dark at the shell, lilac at the pincer
const arm = solid(['#43385a', '#352b48', '#2a2139', '#1f182b'], { y: [4, 48], grad: 1.5, start: 0.6, paint: [mottle3(0.45, 6, 12), topLight(0.3)] });
const pincer = solid(['#786f96', '#635979', '#4d4264', '#3a304c'], { y: [2, 20], grad: 1.8, start: 0.3, paint: [mottle3(0.4, 5, 14), topLight(0.3)] });
const hole = solid(['#0b0910', '#07060b'], { y: [0, 40] }), rimdark = solid(['#1b1424', '#17121f'], { y: [0, 40] });
const wristy = solid(['#665b81', '#564c65', '#473c57', '#392f4a'], { y: [2, 20], grad: 1.4, start: 0.4, paint: [mottle3(0.35, 4, 16), topLight(0.3)] });
// the machine arm: dark steel; the claw is lighter, blue
const steel = solid(['#26384a', '#1c2b3a', '#15212d', '#0f1821'], { y: [8, 54], grad: 1.5, start: 0.7, paint: [mottle3(0.3, 6, 21), topLight(0.3)] });
const rib = solid(['#2c4054', '#1a2836'], { y: [14, 40] });
const claw = solid(['#586d89', '#465870', '#374658', '#293643', '#1f2935'], { y: [0, 34], grad: 2.6, start: 0.5, paint: [mottle3(0.4, 8, 23), line('#1b2530', [[[13, 21], [25, 20.5], [29, 13], [33, 11], [41, 9.5]], [[41.5, 33], [39.5, 27], [41, 21], [43, 16]]], { width: 0.9, amount: 0.5 })] });
const finger = solid(['#647a96', '#50647e', '#3f4f63', '#2e3b4a'], { y: [0, 30], grad: 2.2, start: 0.3, paint: mottle3(0.35, 6, 25) });
const gap = solid(['#222b36', '#161d25'], { y: [0, 24] });
const EYES = [P(91.5, 33.5, -41), P(108, 33.5, -41)];
const glint = p => { for (const e of EYES) { if (Math.hypot(p[0] - e[0] - 1.2, p[1] - e[1] - 1.3) < 0.9) return { color: '#b9dcb4', t: 0.8 }; if (Math.hypot(p[0] - e[0], p[1] - e[1]) > 2.75) return Math.hypot(p[0] - e[0], p[1] - e[1]) < 4 ? { color: '#4c7050', t: 0.45 } : 0; } return 0; };
const glow = solid(['#7aa47b', '#638d67', '#4b7151'], { y: [EYES[0][1] - 3, EYES[0][1] + 3], grad: 2, start: 0, glow: true, paint: glint }), lamp = solid(['#86b487', '#6a946d'], { y: [22, 40], glow: true });
const brass = solid(['#6b5a4c', '#5a4c42', '#443a32'], { y: [26, 42], paint: topLight(0.5) });

const ivory = solid(['#d6c3a2', '#c9b494', '#a8947a'], { y: [16, 28], grad: 0.6, start: 0.4 }), stained = solid(['#8d7c66', '#73644f'], { y: [16, 28] });

const m = model();
m.joint('body', null, [0, 26, 6]);

// ---- the shell. A loaf: a long bar with cut edges, running from front to back
const loaf = (n, a, b, w, h, c, mat) => {
  const v = norm(sub(b, a)), x = norm(cross([0, 1, 0], v)), u = norm(cross(v, x)), f = Math.round(c * Math.SQRT2) + 1;
  const lift = scl(u, h / 2 - c / 2 - 1), drop = scl(u, -c / 2);
  const cap = add(drop, scl(u, (h - c) / 2 - 2)); m.bar(n + '_a', 'body', add(a, cap), add(b, cap), [w, 4], mat, { ref: u });   // the walls below it are the slabs of the ends, the brow and the rump
  m.bar(n + '_b', 'body', add(a, lift), add(b, lift), [w - 2 * c, c + 2], mat, { ref: u });
  for (const s of [-1, 1]) {
    const out = norm(add(scl(x, s), u)), k = add(add(scl(x, s * (w - c) / 2), scl(u, (h - c) / 2)), scl(out, -2));
    m.bar(n + (s < 0 ? '_c' : '_d'), 'body', add(a, k), add(b, k), [f, 4], mat, { ref: out });
  }
};
loaf('hump_r', [-46.5, 45.8, -7], [-46.5, 38.6, 30], 44, 26, 5, dark);
loaf('hump_l', [48.5, 47.5, -9], [48.5, 40, 31], 48, 28, 6, dark);
// the ends bulge: an upper and a lower slab that lean toward each other, and the front edge is turned away
for (const [n, s, a, b, w] of [['end_r', -1, [-46.5, 45, -5], [-46.5, 38, 29], 20.4], ['end_l', 1, [48.5, 47.5, -7], [48.5, 40, 30], 22.4]]) {
  m.bar(n + '_u', 'body', add(a, [s * w, 4, 0]), add(b, [s * w, 4, 0]), [14, 4], wall, { ref: [s * 0.92, 0.39, 0] });
  m.bar(n + '_d', 'body', add(a, [s * (w - 0.6), -7.6, 0]), add(b, [s * (w - 0.6), -7.6, 0]), [14, 4], wall, { ref: [s * 0.86, -0.5, 0] });
}
m.tilt('fore_r', 'body', [-63.4, 37, -5.6], [13, 14, 5], [0, 42, 0], dark); m.tilt('fore_l', 'body', [67.4, 38, -7.6], [13, 15, 5], [0, -42, 0], dark);
// the edge of the shell: it curves in under the rim, and the back is rounded off
m.bar('under_r', 'body', [-61, 31.5, -6], [-61, 28.6, 21.5], [16, 5], wall, { ref: [-0.8, -0.6, 0] }); m.bar('under_l', 'body', [65.5, 32, -8], [65.5, 28.6, 22], [17, 5], wall, { ref: [0.8, -0.6, 0] });
m.tilt('heel_r', 'body', [-46, 45.2, 29.8], [38, 11, 5], [47, -7, 0], dark); m.tilt('heel_l', 'body', [48, 47.8, 30.6], [42, 12, 5], [47, 7, 0], dark); m.tilt('heel', 'body', [0, 44, 33], [56, 10, 5], [47, 0, 0], dark);
m.tilt('corner_r', 'body', [-59, 38, 25], [15, 14, 5], [-6, -45, 0], wall); m.tilt('corner_l', 'body', [63, 39.5, 25.6], [15, 15, 5], [-6, 45, 0], wall);
m.bar('roof', 'body', [0, 54.5, -8], [0, 48, 34], [54, 4], dark);
m.tilt('rump', 'body', [0, 32.5, 32.4], [50, 20, 4], [-20, 0, 0], wall);
m.tilt('rump_r', 'body', [-42, 33, 28.6], [40, 21, 4], [-18, -15, 0], wall);
m.tilt('rump_l', 'body', [44, 34, 29.6], [44, 23, 4], [-18, 15, 0], wall);
m.bar('belly_a', 'body', [0, 23, -8], [0, 23, 27], [54, 2], belly); m.bar('belly_b', 'body', [-45, 22.5, -5], [-45, 22.5, 21], [38, 2], belly); m.bar('belly_c', 'body', [47, 21.5, -6], [47, 21.5, 22], [42, 2], belly);
// the brow leans back from the face to the top edge
// the brow stops lower than the humps, so that both stand out above it
m.tilt('brow_a', 'body', [-28.4, 47.3, -11.5], [59, 20, 4], [-34, 6, 0], slope);
m.tilt('brow_b', 'body', [28.4, 47.3, -11.5], [59, 20, 4], [-34, -6, 0], slope);
// a thick rim along its top edge, standing proud of the slope: straight at the edge, below it dipping to the middle
const NB = norm([0, 0.559, -0.829]), onBrow = (x, s) => { let z = -13; for (let i = 0; i < 20; i++) { const y = P(x, s, z)[1]; z = -13.2 + (Math.abs(x - 100) - 28.4) * 0.105 + (y - 48.4) * 0.674; } return add(P(x, s, z), scl(NB, 0.6)); };
const rimBar = (n, a, b, w) => m.bar(n, 'body', onBrow(...a), onBrow(...b), [w, 4], dark, { ref: NB, over: 0.6 });
for (const s of [-1, 1]) {
  const t = s < 0 ? 'a' : 'b', X = d => 99.5 + s * d;
  rimBar('rim_' + t, [X(0), 64.9], [X(50), 64.7], 5); rimBar('rim_v' + t, [X(0), 60.4], [X(15), 64.4], 5);
  rimBar('rim_c' + t, [X(47), 64.6], [X(55.5), 57.6], 6); rimBar('rim_d' + t, [X(54.6), 59], [X(57.5), 51], 5);
}
// growths on the back
[[-52, 52, 14, 5], [-34, 52, 20, 4], [-14, 51.5, 16, 4], [18, 52, 14, 5], [40, 53.5, 24, 4], [58, 54, 20, 5], [8, 49, 26, 3]].forEach(([x, y, z, w], i) => m.taper('wart' + i, 'body', [[x, y - 2, z], [x * 1.02, y + w * 0.25, z + 0.5]], w + 1, w * 0.5, dark, { parts: 2 }));

// ---- the face
m.joint('face', 'body', [0, 32, -20]);
m.box('face', [-21, 23, -38], [42, 12, 9], face); m.box('face', [-28, 23.5, -32], [56, 11, 7], face);
for (const s of [-1, 1]) m.tilt(s < 0 ? 'muzzle_a' : 'muzzle_b', 'face', [s * 23.6, 29, -33.6], [9, 11, 4], [0, s * -45, 0], face);
m.tilt('muzzle_c', 'face', [0, 26.2, -34.6], [52, 8, 4], [45, 0, 0], face);
m.box('face', [-46, 25, -22], [28, 16, 8], face); m.box('face', [18, 25, -22], [28, 16, 8], face);
m.tilt('cheek_a', 'face', [-32, 40.5, -19.5], [27, 9, 4], [-45, 0, 0], dark); m.tilt('cheek_b', 'face', [32, 40.5, -19.5], [27, 9, 4], [-45, 0, 0], dark);
m.tilt('jowl_a', 'face', [-36, 32, -23.6], [20, 18, 6], [0, 34, 0], face); m.tilt('jowl_b', 'face', [36, 32, -23.6], [20, 18, 6], [0, -34, 0], face);
// the forehead runs back in one slope from over the eyes into the brow, its sides turned away
m.bar('front', 'face', [0, 32.6, -36.6], [0, 50.5, -9.4], [36, 5], dark, { ref: [0, 0.84, -0.55] });
for (const s of [-1, 1]) {
  m.bar(s < 0 ? 'front_a' : 'front_b', 'face', [s * 22.5, 31.4, -33.4], [s * 21, 49, -8.6], [18, 6], dark, { ref: [s * 0.42, 0.76, -0.5] });
  m.bar(s < 0 ? 'front_c' : 'front_d', 'face', [s * 32, 29, -27], [s * 31, 46, -7.6], [16, 6], dark, { ref: [s * 0.6, 0.62, -0.5] });
}
// blunt knobs on the slope
const upN = norm([0, 0.829, 0.559]);
[[92.5, 50.5, 4], [104.5, 50, 4], [87.5, 43.8, 3], [108.5, 44, 4], [90.5, 39.6, 2], [107, 39.6, 2], [97.2, 45, 2], [98.5, 57, 2]].forEach(([x, s, w], i) => {   // a block on its corner, the upper corner lifted off the slope
  const z = (s - 69.65) / 0.8476, c = add(P(x, s, z), scl(NB, -0.2)), v = scl(norm(add([1, 0, 0], upN)), w / 2); m.bar('knob' + i, 'face', sub(c, v), add(c, v), [w, w], knob, { ref: norm(add(NB, scl(upN, -0.45))) });
});
// two round eyes, eight-sided discs, and a small one beside each
for (const [n, i, x] of [['eye_l', 0, 86], ['eye_r', 1, 113.5]]) {
  m.joint(n, 'face', add(EYES[i], [0, 0, 3]));
  [0, 45, 90, 135].forEach(g => m.tilt(n + '_d' + g, n, add(EYES[i], [0, 0, 1.5]), [6, 3, 3], [0, 0, g], glow));
  m.tilt(n + '_dot', 'face', P(x, 35, -38.6), [2, 1, 3], [0, 0, 0], lamp); m.tilt(n + '_dot2', 'face', P(x, 35, -38.6), [1, 2, 3], [0, 0, 0], lamp);
}
// the mouth: two smooth flaps that part downward over a black gap, ivory teeth in a curved row at its lower edge
m.tri('gullet', 'face', P(94.6, 25.8, -39.4), P(104.4, 25.8, -39.4), P(99.5, 37, -39.4), hole);
m.box('face', add(P(99.5, 26, -36.6), [-4, 0, -2.4]), [8, 5, 4], hole); m.box('face', add(P(99.5, 30, -36.6), [-2.5, 0, -2.4]), [5, 4, 4], hole);
for (const s of [-1, 1]) {
  m.taper(s < 0 ? 'flap_l' : 'flap_r', 'face', [P(99.5 + s * 0.5, 37.6, -39.6), P(99.5 + s * 3.4, 31, -40.4), P(99.5 + s * 5.9, 25.2, -40.8)], [1.6, 3], [3.2, 3], lilac, { parts: 5 });
}
[[-3.7, 29.3, 0.8, 0], [-2.8, 27.6, 0.9, -0.4], [-1.5, 26.6, 0.6, -0.7], [0, 26.2, 0, -0.8], [1.5, 26.6, -0.6, -0.7], [2.8, 27.6, -0.9, -0.4], [3.7, 29.3, -0.8, 0]].forEach(([dx, s, ox, oz], i) => {
  const a = P(99.5 + dx, s, -39.4 + oz * 0.2); m.taper('tooth' + i, 'face', [a, add(a, [ox, 1.9 - Math.abs(ox) * 0.7, -0.5])], [1.3, 1.2], [0.6, 0.6], ivory, { parts: 2 });
});
[[-2.2, 30.4], [-0.8, 29.8], [0.8, 29.8], [2.2, 30.4]].forEach(([dx, s], i) => { const a = P(99.5 + dx, s, -39.6); m.taper('tooth_b' + i, 'face', [a, add(a, [0, 1.1, -0.2])], 0.7, 0.4, stained, { parts: 1 }); });
// jaw plates under the eyes with a thin fang each
for (const [n, s] of [['l', -1], ['r', 1]]) {
  m.taper('plate_' + n, 'face', [P(99.5 + s * 8.4, 28.2, -36.5), P(99.5 + s * 11.6, 25, -38.4), P(99.5 + s * 12.6, 19.6, -38)], [7, 6], [3, 2], lilac, { parts: 6, ease: 1.5 });
  m.taper('fang_' + n, 'face', [P(99.5 + s * 7, 27, -40), P(99.5 + s * 10.4, 23.4, -41.5), P(99.5 + s * 14.4, 19, -41)], 1.4, 0.3, thorn, { parts: 5 });
}
// steel cheek with the barrel
const M = (n, x, s, z, size, rot, mat = steel, o) => m.tilt(n, 'face', P(x, s, z), size, rot, mat, o);
M('iron_a', 78, 35.5, -35, [12, 12, 6], [-8, 14, 8]); M('iron_b', 82, 28, -37, [12, 8, 5], [6, 10, -18]); M('iron_c', 73, 30, -33, [8, 9, 5], [0, 22, 20]);
m.taper('iron_d', 'face', [P(73, 37, -33), P(66, 37.5, -31), P(59, 39.5, -27)], [8, 6], [1, 1], steel, { parts: 6 });
// the barrel: eight-sided, a brown rim round a black opening, looking out to the side
const muzzleA = P(76.5, 40.4, -34), muzzleB = P(70.4, 37, -46), tube = norm(sub(muzzleB, muzzleA));
for (const g of [0, 45, 90, 135]) {
  const r = [Math.sin(g * Math.PI / 180), Math.cos(g * Math.PI / 180), 0];
  m.bar('barrel' + g, 'face', add(muzzleA, scl(tube, 5)), muzzleB, [7, 3], brass, { ref: r }); m.bar('housing' + g, 'face', muzzleA, add(muzzleA, scl(tube, 8.6)), [8, 3], g % 90 ? steel : brass, { ref: r });
  m.bar('bore' + g, 'face', add(muzzleB, scl(tube, -2.4)), add(muzzleB, scl(tube, 0.6)), [5, 2], hole, { ref: r });
}
for (const [i, x, s, z] of [[0, 77.6, 35.2, -41.4], [1, 82.6, 30, -42]]) {   // lamp ports: a dark ring, the lamp in it
  for (const g of [0, 45, 90, 135]) m.tilt('port' + i + '_' + g, 'face', P(x, s, z + 2), [5, 2, 4], [0, 0, g], i ? rib : steel);
  for (const g of [0, 90]) m.tilt('pit' + i + '_' + g, 'face', P(x, s, z + 1.7), [4, 2, 4], [0, 0, g], hole);
  m.tilt('lamp' + i, 'face', P(x - 0.3, s, z + 1.4), [2, 2, 4], [0, 0, 20], lamp);
}
M('lamp2', 65, 37.2, -34, [4, 1, 3], [0, 18, 4], lamp);
// flesh cheek: a skin flap with two slanted eyes
M('flap_a', 121, 33, -36.2, [12, 10, 5], [0, -18, -20], face); M('flap_b', 117, 28, -36, [9, 7, 4], [8, -14, -26], thorn);
m.taper('flap_c', 'face', [P(121, 31, -34), P(127, 28, -33), P(130, 25.5, -31)], [7, 4], [1, 1], thorn, { parts: 4 });
M('slit_a', 116.7, 31, -40.8, [2, 5, 2], [0, -14, 38], lamp); M('slit_b', 122.3, 36.4, -39.8, [2, 5, 2], [0, -18, 26], lamp);
// thorn tufts: a dense fan of long curved thorns over each cheek, standing clear of the brow
const tuft = (n, root, tips) => tips.forEach(([x, s], i) => {
  const a = P(root[0] + (x - root[0]) * 0.16, root[1] + (s - root[1]) * 0.1, root[2] + (i % 2)), b = P(x, s, -22 - (62 - s) * 0.45 - (i % 3)), bow = scl(sub(b, a), 0.5), out = [Math.sign(x - root[0]) * 1.4, 0.6, -2.4];
  m.taper(n + i, 'face', [a, add(add(a, bow), out), b], 2.5, 0.35, thorn, { parts: 5, ease: 0.9 });
});
tuft('tuft_a', [75, 44.5, -31], [[60.5, 48.5], [60.5, 55], [64.5, 60.5], [69, 56], [73, 61.5], [77.5, 57.5], [81, 61], [84.5, 54.5], [88, 50.5]]);
tuft('tuft_b', [127, 40.5, -31], [[112.5, 48], [114.5, 54.5], [119, 58], [122.5, 53], [126, 60], [130.5, 55.5], [135, 58.5], [139.5, 52], [144.5, 46]]);

// ---- legs: a fringe of short, knotty, drooping ones: thin at the belly, thick at the knee, tips bent back inward. Eight that
// ---- walk (placed so that in the picture their tips fall where the art has them), and six stiff ones along the front edge
[[-15.5, -18.6, -17.6, 0.3, 5], [-26, -33.4, -28.4, 0.3, 17], [-34, -41.5, -37, 0.3, 26], [-45, -52.5, -48.6, 5.5, -5]].forEach(([x, kx, tx, ty, z], i) => {
  const n = 'leg_l' + i, k = [kx, ty + 12, z - 1];
  m.joint(n, 'body', [x, 25, z]);
  m.taper(n + '_a', n, [[x, 26, z], [(x + kx) / 2 - 1, (26 + k[1]) / 2 + 1, z], k], 3.4, 5.6, legs, { parts: 3 });
  m.joint(n + '_tip', n, k);
  m.taper(n + '_b', n + '_tip', [add(k, [0, 1.8, 0]), [kx + 0.4, ty + 7.5, z - 1.4], [(kx + tx) / 2 + 0.6, ty + 3.5, z - 2], [tx, ty, z - 2.6]], 5.6, 1.7, legs, { parts: 5, ease: 0.75 });
});
m.mirror(/^leg_l\d$/);
[[71.5, 34, 66.4, 31, 64.6, 25, -20, 3.2], [79, 32, 78.6, 25.5, 77, 20.8, -25, 3.6], [96.5, 29, 95, 25, 93.4, 21, -33, 3.4], [103, 29, 104.4, 25, 106.6, 21, -33, 3.4], [121, 32, 123, 26, 125, 20.4, -25, 3.6], [131, 34, 135, 30, 136, 24.4, -20, 3.2]].forEach(([x0, s0, x1, s1, x2, s2, z, w], i) => {
  m.taper('stub' + i, 'body', [P(x0, s0, z + 2), P(x1, s1, z)], w * 0.8, w * 1.1, legs, { parts: 2 }); m.taper('stub_t' + i, 'body', [P(x1, s1 + 0.8, z), P((x1 + x2) / 2 + 0.3, (s1 + s2) / 2, z - 0.4), P(x2, s2, z - 0.6)], w * 1.1, w * 0.45, legs, { parts: 3 });
});
// ---- a rounded, flattened shape from its outline in the picture: a rim and two slanting faces per edge
/**
 * A smooth horn, egg or trumpet: rings of points round a bending axis, one slab laid over every facet between two rings, so
 * that the edges run on without ledges. rows: [x, s, radius in the picture, radius in depth]; zf(x) = depth of the axis; tip: a last point.
 */
function facets(name, parent, rows, sides, zf, N, mat, tip) {
  const C = rows.map(([x, s]) => P(x, s, zf(x))), n = rows.length;
  const ring = C.map((c, i) => { const t = norm(sub(C[Math.min(n - 1, i + 1)], C[Math.max(0, i - 1)])), u = norm(cross(N, t)); return Array.from({ length: sides + 1 }, (_, j) => { const g = (j + 0.5) * 2 * Math.PI / sides; return add(c, add(scl(u, Math.cos(g) * rows[i][2]), scl(N, Math.sin(g) * (rows[i][3] ?? rows[i][2])))); }); });
  for (let i = 0; i + 1 < n; i++) for (let j = 0; j < sides; j++) {
    const [a0, a1, b0, b1] = [ring[i][j], ring[i][j + 1], ring[i + 1][j], ring[i + 1][j + 1]], A = scl(add(a0, a1), 0.5), B = scl(add(b0, b1), 0.5), w = (len(sub(a1, a0)) + len(sub(b1, b0))) / 2 + 0.15, v = scl(norm(sub(B, A)), 0.15);
    let out = norm(cross(sub(a1, a0), sub(B, A))); if (dot(out, sub(add(A, B), add(C[i], C[i + 1]))) < 0) out = scl(out, -1);
    const th = Math.min(2, w * 0.8), k = scl(out, -th / 2); m.taper(`${name}_${i}_${j}`, parent, [add(sub(A, v), k), add(add(B, v), k)], [w, th], [w, th], mat, { parts: 1, ref: out });
  }
  if (tip) { const r = rows[n - 1][2]; m.taper(name + '_tip', parent, [add(C[n - 1], scl(norm(sub(C[n - 2], C[n - 1])), 0.5)), P(tip[0], tip[1], zf(tip[0]))], r * 1.75, tip[2] ?? 0.6, mat, { parts: 3, ref: N }); }
}
// ---- the Crusher: the machine arm on the crab's right
m.joint('claw_crusher', 'body', P(46, 55, -8));
const C = 'claw_crusher';
m.taper('mount', C, [P(52, 57, -6), P(38, 53, -12), P(25, 45.5, -20)], [22, 20], [10, 10], steel, { parts: 3, ease: 1.1 });
m.tilt('block', C, P(31.5, 56.5, -14), [13, 8, 13], [0, 20, 32], steel); m.tilt('block_b', C, P(43, 62, -10), [14, 6, 14], [0, 10, 40], steel);
const pa = P(27, 46.5, -19), pb = P(4, 28.5, -40), along = t => add(pa, scl(sub(pb, pa), t));
m.bar('pipe', C, pa, pb, [7, 7], steel, { over: 1 });
[0.1, 0.2, 0.3, 0.4].forEach((t, i) => m.bar('rib' + i, C, along(t - 0.025), along(t + 0.025), [9, 9], rib));
m.bar('collar', C, along(0.53), along(0.66), [11, 11], steel);
m.tilt('elbow', C, P(4.8, 28, -40), [9, 9, 9], [0, 0, 20], steel); m.tilt('elbow_b', C, P(4.8, 28, -40), [9, 9, 9], [45, 0, 20], steel);
m.taper('lower', C, [P(4.5, 27, -40), P(9, 21, -46), P(14, 17, -50)], 7, 9, steel, { parts: 3 });
m.bar('cuff', C, P(10.5, 19.5, -47), P(13.5, 17, -49.5), [12, 12], rib);
const zc = x => -50 - (x - 12) * 0.22, kc = -0.22;
const nc = norm([kc, 0, -1]);
facets('egg', C, [[11.5, 17, 4, 5], [17.4, 19.4, 9.6, 8.6], [25, 20.6, 14.4, 11.2], [33.5, 19.8, 16.8, 12.2], [42, 17.6, 16, 11.4], [47.5, 16, 12.5, 9]], 12, zc, nc, claw);
m.bar('egg_cap', C, P(45, 7, zc(45)), P(45, 24, zc(45)), [2, 12], gap, { ref: nc });
facets('thumb', C, [[42, 26.8, 7, 7.6], [50, 23.4, 6.2, 7], [57, 18.6, 4.8, 5.4], [63, 13.8, 3, 3.4], [67, 10.4, 1.5, 1.8]], 8, zc, nc, finger, [69.4, 8.5]);
facets('palm', C, [[42, 8.8, 7.4, 8], [50, 6.9, 6.4, 7], [57.5, 5.6, 4.5, 5.2], [63.5, 6.2, 2.8, 3.2], [67, 7.5, 1.4, 1.7]], 8, zc, nc, claw, [69.2, 8.9]);
m.taper('throat', C, [P(42, 16, zc(42)), P(52, 13.5, zc(52)), P(62, 9.5, zc(62))], [13, 9], [3, 3], gap, { ref: nc, parts: 3 });
[[52, 17.5], [56, 15.5], [60, 12.5]].forEach(([x, s], i) => m.taper('saw' + i, C, [P(x, s + 1.5, zc(x)), P(x + 0.8, s - 2, zc(x))], [3, 7], [0.6, 3], finger, { ref: nc, parts: 3 }));
// two screws lying on its surface: a dark ring round a plain head
const SCREW = (x, y) => { const d = Math.hypot(x - 2, y - 2); return d > 2.6 ? null : d > 1.8 ? '#2c3a4a' : '#4c5f76'; };
const screw = (n, x, s, off, [a, b, c]) => { const N = norm(add(scl(nc, c), [a, b, 0])), v = norm(sub([-1, 1, 0], scl(N, dot([-1, 1, 0], N)))), q = add(P(x, s, zc(x)), scl(nc, off)); m.bar(n, C, sub(q, scl(v, 2.5)), add(q, scl(v, 2.5)), [5, 1], claw, { ref: N, detail: { south: SCREW } }); };
screw('screw_a', 19.5, 14.8, 8, [-0.5, -0.36, 0.79]); screw('screw_b', 43.6, 21.5, 10.7, [0.2, 0.2, 0.96]);

// ---- the Rocket: the living arm on the crab's left
const R = 'claw_rocket';
m.joint(R, 'body', P(158, 46, -8));
m.taper('sleeve', R, [P(150, 48, -4), P(158, 47, -8), P(165, 45.5, -12)], [24, 22], [20, 19], dark, { parts: 1 });
m.taper('upper', R, [P(160, 46, -9), P(175, 43.5, -18), P(188, 40, -28), P(196, 33, -38), P(197, 28, -42)], [18.9, 18], [15, 16], arm, { parts: 4 });
m.ball('bump', R, P(187.2, 49, -27), [12, 10, 12], arm, { cut: 4 }); m.taper('bump_b', R, [P(181, 50, -22), P(182.4, 54, -22)], 3, 0.5, thorn, { parts: 3 });
const zr = x => -44 - (200 - x) * 0.3, kr = 0.3, nr = norm([kr, 0, -1]);
facets('horn', R, [[202.5, 34.5, 4, 7], [198.6, 28.6, 9, 10], [192.4, 21.6, 10.6, 10.8], [184, 15.8, 11.4, 10.6]], 10, zr, nr, arm);
// inside its mouth the dark socket, and the wrist growing out of that
m.taper('socket', R, [P(190, 20.4, zr(190)), P(184.4, 16.4, zr(184.4))], [14, 14], [14, 14], rimdark, { ref: nr, parts: 1 });
facets('wrist', R, [[185.5, 17, 8.6, 8], [178, 14, 8.8, 8], [171.5, 12.8, 6.4, 6.2], [167.5, 12.4, 2.4, 3]], 8, zr, nr, wristy);
facets('pinch_a', R, [[176.5, 18.2, 5.6, 6.4], [168, 17.9, 5.3, 6], [160, 15.8, 4.2, 4.8], [152.5, 12.3, 2.7, 3.2], [147.6, 10, 1.4, 1.7]], 8, zr, nr, pincer, [143.7, 8.2]);
facets('pinch_b', R, [[176.5, 8.2, 4.7, 5.8], [168, 6.3, 4.6, 5.6], [160, 5, 3.4, 4.4], [153.6, 4.5, 2.1, 2.8], [150, 4.8, 1.3, 1.6]], 8, zr, nr, pincer, [146.4, 5.8]);
[[167, 9.6], [162, 8.2], [157, 7]].forEach(([x, s], i) => m.taper('nip' + i, R, [P(x, s - 2, zr(x)), P(x - 0.8, s + 1.4, zr(x))], [3, 4], [0.5, 1.4], pincer, { ref: nr, parts: 3 }));
module.exports = { kaiser_crab: m.done() };
