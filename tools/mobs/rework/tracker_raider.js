// Ruby Raider, Tracker (Act 1, Overgrowth) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 30 px tall, 37 px long
// (seen from about yaw -45, a little from above). Two creatures: the tracker and, beside and ahead of him, his boar.
//   Tracker: * squats with his knees far apart, bent so deep that the head hangs in front of the knees, lower than his back;
//     * a huge brown fur mane over back and shoulders, one smooth dome - the highest point of him; darker tufts hang at the back;
//     * a round pale bone helmet: heavy brow, a visor set back in its shade with 7 small holes close together, a big smooth chin
//       with a notch; long drooping leaf-shaped ears, pink along the lower edge, stick out left and right;
//     * orange-brown shirt with wide sleeves, to be seen below the fur; bright angular orange bracers, thin grey clawed hands; one
//       hangs to the ground, the other lies on the boar; dark red belt; a brown fur rag between the legs;
//     * thighs wrapped in pale bandages, a pad with a spike on the knee; bare grey-green bird legs, two claws in front, one behind.
//   Boar: * black, bristly, one smooth line from the forehead over the hump, long low head; blue-grey snout, blue-grey crescent
//     tusks, small yellow-green eyes, pointed ears, thin legs.
// Bones the animation moves: body, head, arm_l (on the boar), arm_r (strikes), leg_l, leg_l_low, leg_r, leg_r_low; the boar walks
// on leg_fl, leg_fr, leg_bl, leg_br and wags tail.
const { model, solid, stripe3, fade3, mottle3, noise3, add, sub, scl, dot, cross, norm, len } = require('../sculpt');

const hair = (color, seed, at) => stripe3(color, { at: p => at(p) + noise3(p, 9, seed) * 2.4, period: 2.8, width: 0.7, soft: 0.8, amount: 0.45 });
const FUR = ['#6d573d', '#5c4934', '#4c3c2a', '#3a2f22', '#29211a'];
// long strands that run down the slope: on the flanks by z, on the back and in front by x
const down = p => (Math.abs(p[0] - 6) > 6 ? p[2] : p[0]);
const fur = solid(FUR, { y: [13, 29], grad: 2.0, start: 0.9, paint: [mottle3(0.3, 6, 3), hair('#4a3926', 4, down), fade3('#30261a', { at: p => p[2], from: 7, to: 13, amount: 0.6 })] });
const furDark = solid(['#41331f', '#30261a', '#231b12'], { y: [15, 25], grad: 1.8, start: 0.4, paint: mottle3(0.7, 3, 6) });
// fur along the slope: strands run down it
const furHang = solid(FUR, { y: [13, 29], grad: 2.3, start: 1.0, paint: [mottle3(0.3, 6, 9), hair('#4a3926', 5, down)] });
const helm = solid(['#a6a184', '#918d73', '#7c7861', '#64614d', '#4e4b3c'], { y: [17, 27], grad: 2.0, start: 0.8, paint: [mottle3(0.7, 4, 6), fade3('#8a7a55', { at: p => noise3(p, 5, 12), from: 0.62, to: 0.85, amount: 0.6 })] });
const helmEdge = solid(['#a39e82', '#8b876e', '#706c57'], { y: [17, 27], grad: 1.6, start: 0.5 });
const visor = solid(['#5d5947', '#4a4738', '#36352c'], { y: [20, 25], grad: 1.6, start: 0.6, paint: mottle3(0.5, 3, 4) });
const ear = solid(['#77756a', '#646258', '#4e4c44'], { y: [18, 24], grad: 1.4, start: 0.5 }), pink = solid(['#94665c', '#7c5049', '#6a423a'], { y: [18, 24] });
const shirtOf = paint => solid(['#a47a42', '#946d38', '#7f5c2f', '#654825', '#4c351c'], { y: [12, 24], grad: 1.4, start: 0.5, paint }), shirt = shirtOf([]);
// a sleeve has two unbroken folds across it, not far above the elbow
const sleeve = (sh, el) => { const d = norm(sub(sh, el)), at = p => dot(sub(p, el), d); return shirtOf(stripe3('#6b4c27', { at, period: 2, width: 0.95, soft: 0.15, amount: 0.65, where: p => at(p) > 0.4 && at(p) < 4.4 })); };
// the bracer has one bright face and one dark one
const brace = s => solid(['#a87024', '#9c671f'], { y: [8, 18], grad: 0.8, start: 0.2, paint: (p, n) => (n[0] * s + n[2] * 0.5 > 0.45 ? '#744c16' : 0) });
const belt = solid(['#6e4035', '#5c332a', '#4e3424'], { y: [14, 18], paint: mottle3(0.7, 3, 5) });
// bandages: pale, with thin, slightly darker lines across the limb; one axis for a whole limb
const wrap = (a, b, period = 2.6) => { const d = norm(sub(b, a)); return solid(['#a29e81', '#989478', '#838067', '#6e6b56'], { y: [6, 17], grad: 1.3, start: 0.8, paint: [mottle3(0.25, 4, 7), stripe3('#6f6b52', { at: p => dot(sub(p, a), d), period, width: 0.95, soft: 0.15, amount: 0.45 })] }); };
const cloth = solid(['#a29e81', '#8e8a70', '#757259'], { y: [6, 17], grad: 1.4, start: 0.5, paint: mottle3(0.5, 3, 7) });
const skin = solid(['#625e4b', '#53503f', '#454234', '#363429'], { y: [0, 14], grad: 1.4, start: 0.6, paint: mottle3(0.7, 3, 9) });
const claw = solid(['#a9a584', '#8e8a6a', '#6f6b50'], { y: [0, 10] });
const hog = solid(['#262d32', '#1d2327', '#161a1d', '#0f1214'], { y: [3, 13], grad: 1.8, start: 0.5, paint: [mottle3(0.4, 6, 5), hair('#0c0f11', 7, p => p[1] * 0.9 + p[2] * 0.45)] });
const hogLeg = solid(['#1b2024', '#14181b', '#0c0e10'], { y: [0, 7], grad: 1.6 }), snout = solid(['#4a5a64', '#3a4851', '#2a343b'], { y: [2, 9] }), tusk = solid(['#71848e', '#5a6c76', '#46555e'], { y: [3, 8] });
const eye = solid(['#a9ad55'], { y: [6, 10], glow: true });

const m = model();
const M = (x, y, z) => [x + 6, y, z];   // the tracker's own middle line
// the boar's: it is turned a little to its right, away from the tracker, as in the art
const TURN = 22, GC = Math.cos(TURN * Math.PI / 180), GS = Math.sin(TURN * Math.PI / 180), G = (x, y, z) => [-13 + x * GC + (z + 4) * GS, y, -1.5 - x * GS + (z + 4) * GC];
const UP = [0, 1, 0], FWD = [0, 0, 1];
/**
 * A wedge without a single step, for horns, beaks and limbs: from one cross-section [across, deep] to the next, no less than half
 * as big, four bars run along the four edges and lie on top of each other at the thin end, so that their own sides are the outline.
 */
const loft = (name, parent, pts, ws, mat, ref) => {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [w0, d0] = ws[i], [w1, d1] = ws[i + 1], y = norm(sub(pts[i + 1], pts[i])), r = typeof ref === 'function' ? ref(y) : ref, z = norm(sub(r, scl(y, dot(r, y)))), x = cross(y, z);
    const bw = Math.max(Math.min(w0, w1), Math.max(w0, w1) / 2), bd = Math.max(Math.min(d0, d1), Math.max(d0, d1) / 2), W = Math.max(1, Math.ceil(bw - 0.05)), D = Math.max(1, Math.ceil(bd - 0.05)), g = Math.max(-0.42, (bw - W) / 2, (bd - D) / 2);
    const off = (v, s) => Math.max(0, (v - s - 2 * g) / 2), u = [off(w0, W), off(w1, W)], v = [off(d0, D), off(d1, D)], both = q => (Math.max(...q) < 0.1 ? [0] : [-1, 1]), l = len(sub(pts[i + 1], pts[i])), o = (Math.max(1, Math.round(l + 0.45 - 2 * g)) - l) / 2;
    let n = 0;
    for (const a of both(u)) for (const b of both(v)) m.bar(name + '_' + i + 'abcd'[n++], parent, add(pts[i], add(scl(x, a * u[0]), scl(z, b * v[0]))), add(pts[i + 1], add(scl(x, a * u[1]), scl(z, b * v[1]))), [W, D], mat, { ref: z, over: o, inflate: +g.toFixed(3) });
  }
};
m.joint('body', null, [0, 12, 2]);

// ---- tracker: trunk leaning forward, hips, belt
m.bar('trunk', 'body', M(0, 14.5, 4), M(0, 22, 1.2), [13, 9], shirt); m.bar('trunk2', 'body', M(0, 14.5, 4), M(0, 22, 1.2), [11, 11], shirt);
// the belt sits on the trunk's own axis, half a pixel proud of it all round
const waist = t => M(0, 14.5 + 0.937 * t, 4 - 0.35 * t);
m.bar('belt', 'body', waist(0.4), waist(3.4), [14, 10], belt); m.bar('belt2', 'body', waist(0.4), waist(3.4), [12, 12], belt);
m.box('body', M(-5, 12.6, 0), [10, 2, 8], cloth);
// the mane: one high dome, falling away to the neck in front and to the tail behind, fur lying on its slopes like shingles
m.ball('mane', 'body', M(0, 23.4, 3), [16, 12, 13], fur, { cut: 4 });
m.ball('mane_t', 'body', M(0, 28.2, 2.6), [11, 4, 10], fur, { cut: 2 });
m.ball('mane_b', 'body', M(0, 21.8, 6), [14, 10, 11], fur, { cut: 4 });
m.bar('mane_f', 'body', M(0, 24.8, 1.4), M(0, 21.4, -6.2), [14, 6], fur); m.bar('mane_f2', 'body', M(0, 24.8, 1.4), M(0, 21.4, -6.6), [11, 8], fur, { inflate: 0.07 });
m.bar('mane_r', 'body', M(0, 24.3, 5), M(0, 19.5, 9), [12, 6], fur, { inflate: 0.06 });
const rag = seed => (u, v, w, h) => v < h - 1 - ((u * 7 + seed * 3) % 4) || (v < h && (u * 5 + seed) % 7 === 0);
// a strip of fur is a hair-thin slab, not a flat card: the two sides of a card lie in one plane and flicker through each other
const strip = (name, a, b, w, mat, face, mask) => m.bar(name, 'body', M(...a), M(...b), [w + 1, 1], mat, { ref: face, inflate: -0.4, over: 0.4, mask: (f, x, y, W, h) => (f === 'up' ? false : f === 'down' ? true : f === 'east' || f === 'west' ? y > 1 : mask(f === 'south' ? W - 1 - x : x, h - 1 - y, W, h)) });
const shag = (name, a, b, w, seed, face, mat = furHang) => strip(name, a, b, w, mat, face, rag(seed));
// a soft edge: neighbouring strands differ by one or two pixels
const soft = seed => (u, v, w, h) => v < h - ((u * 5 + seed) % 3);
for (const s of [-1, 1]) {
  const q = s < 0 ? 'l' : 'r', side = (name, a, b, w, seed, face) => strip(name + q, a, b, w, furHang, face, soft(seed));
  // the lower row hangs down the flank, the upper row lies on the bevel of the dome over its roots, close to the ball everywhere
  side('shag_s', [7.5 * s, 23.8, -3.4], [8.2 * s, 18.2, -4.2], 5, 3, [s, 0.1, -0.1]); side('shag_s1', [8.35 * s, 25, 0.8], [8.8 * s, 19, 0.8], 6, 1, [s, 0.1, 0]); side('shag_s2', [8.3 * s, 25, 5.2], [8.6 * s, 18.6, 5.6], 6, 2, [s, 0.1, 0.2]);
  side('shag_a', [6.9 * s, 26.8, -3], [7.9 * s, 22, -3.8], 5, 1, [s, 0.25, -0.1]); side('shag_a1', [4.5 * s, 29.6, 0.6], [9 * s, 24.7, 0.6], 6, 4, [0.72 * s, 0.68, 0]); side('shag_a2', [4.5 * s, 29.6, 5], [8.9 * s, 24.6, 5.4], 6, 2, [0.72 * s, 0.68, 0.05]);
  side('shag_e', [5.5 * s, 26.6, 8], [6.9 * s, 19.8, 10], 6, 5, [0.7 * s, 0.3, 0.7]);
  shag('tuft_a' + q, [4.6 * s, 22, 10.2], [5 * s, 17, 11], 5, 2, [0.4 * s, 0.2, 1], furDark);
  // fur falling over the shoulder in two layers, the sleeve comes out from under it
  side('shag_g', [7.4 * s, 24.4, -1.1], [10.2 * s, 19.9, -1.6], 7, 2, [0.85 * s, 0.5, -0.1]); side('shag_h', [7.4 * s, 25.2, -1], [10.2 * s, 21, -1.4], 7, 0, [0.85 * s, 0.5, -0.1]);
}
shag('shag_t', [0, 30, 5.2], [0, 24.6, 10.4], 9, 2, [0, 0.8, 0.6]); shag('shag_b', [0, 23.6, 10.8], [0, 18, 11.8], 10, 4, [0, 0.2, 1]); shag('shag_c', [0, 21, 10.4], [0, 16.4, 11.2], 8, 1, [0, 0.1, 1], furDark);
strip('shag_n', [0, 30, 0.2], [0, 25.7, -7], 9, furHang, [0, 0.9, -0.4], soft(3));
m.bar('rag', 'body', M(0, 14.6, -1.4), M(0, 5.6, -2), [4, 2], fur); m.card('rag_t', 'body', M(0, 7, -1.9), M(0, 3.6, -2.3), 4, fur, { face: [0, 0, -1], mask: rag(0) });

// ---- helmet
m.joint('head', 'body', M(0, 21, -5.4));
// one round egg: the skull behind, the visor set 1 px back in a band across the face, a rolled brow above it, the chin below
m.ball('helm', 'head', M(0, 21.6, -8.6), [11, 9, 8], helm, { cut: 3 });
m.ball('dome', 'head', M(0, 25.1, -9.7), [11, 4, 11], helm, { cut: 3, flat: 'down' });
const holes = (x, y) => (y === 0 && [1, 3, 5].includes(x)) || (y === 2 && [0, 2, 4, 6].includes(x)) ? '#14120c' : null;
m.box('head', M(-3.5, 18.9, -14.2), [7, 4, 4], visor, { detail: { north: holes }, inflate: 0.05 });
for (const s of [-1, 1]) {
  const q = s < 0 ? 'l' : 'r';
  // one dark band round the side; the edge of the chin climbs to the ear in front of it, so that it runs out to a point there
  m.bar('visor_' + q, 'head', M(3.9 * s, 21.6, -13.7), M(4.95 * s, 21.6, -11.4), [1, 3], visor, { ref: UP }); m.bar('visor_' + q + '1', 'head', M(4.95 * s, 21.6, -11.6), M(5.05 * s, 21.9, -7.4), [1, 3], visor, { ref: UP });
  m.bar('jowl_' + q, 'head', M(5.1 * s, 18.9, -13), M(5.15 * s, 21.2, -6.8), [1, 2], helm, { ref: UP });
  // the rolled edge of the brow
  m.bar('brow_' + q, 'head', M(2.6 * s, 23.45, -15.1), M(5.4 * s, 23.45, -12.3), [1, 1], helmEdge, { ref: UP, over: 0.2 });
  m.bar('brow_' + q + '1', 'head', M(5.4 * s, 23.45, -12.3), M(5.4 * s, 23.9, -5.6), [1, 1], helmEdge, { ref: UP });
}
m.bar('brow', 'head', M(-2.6, 23.45, -15.1), M(2.6, 23.45, -15.1), [1, 1], helmEdge, { ref: UP, inflate: 0.03 });
m.ball('chin', 'head', M(0, 17.85, -10), [11, 4, 10], helm, { cut: 2, flat: 'up' });
m.box('head', M(-1.5, 18.9, -15.05), [2, 1, 1], visor); m.box('head', M(-1, 18.1, -15.05), [1, 1, 1], visor);   // the edge of the visor dips into the chin in a small V
for (const s of [-1, 1]) {   // a long leaf, broad in the middle, running to a point, its lower edge pink
  const n = s < 0 ? 'ear_l' : 'ear_r';
  loft(n, 'head', [M(4.6 * s, 22.8, -9.8), M(7.4 * s, 22, -9.2), M(10 * s, 20.6, -8.2), M(11.7 * s, 19.3, -7.3)], [[1.2, 1.8], [1.2, 3], [0.9, 2.1], [0.6, 1.1]], ear, UP);
  m.taper(n + '_tip', 'head', [M(11.5 * s, 19.45, -7.4), M(13 * s, 18, -6.5)], [0.65, 1.1], 0.2, ear, { parts: 4, ref: UP });
  loft(n + 'p', 'head', [M(6.4 * s, 21.2, -10), M(9 * s, 20.1, -9.1), M(11.4 * s, 18.7, -7.9)], [[0.8, 0.8], [0.8, 1.4], [0.5, 0.7]], pink, UP);
}

// ---- arms
const hand = (n, wrist, dir, side) => {   // a narrow palm and four long fingers
  const e = add(wrist, scl(dir, 2));
  m.bar(n + '_palm', n, wrist, e, [3, 2], skin, { over: 0.4 });
  for (let i = 0; i < 4; i++) m.taper(n + '_f' + i, n, [add(e, scl(side, (i - 1.5) * 0.8)), add(add(e, scl(dir, 1.6)), scl(side, (i - 1.5) * 1.3)), add(add(e, scl(dir, 3.2 + (i % 2) * 0.6)), scl(side, (i - 1.5) * 1.5))], 1, 0.35, skin, { parts: 2 });
};
/** Sleeve from the shoulder to the elbow, thinner downward, and a bracer like a wedge from the elbow to the wrist. */
const arm = (n, sh, el, wr) => {
  const t = (a, b, k) => add(a, scl(sub(b, a), k));
  const cloth = sleeve(sh, el);
  loft(n + '_up', n, [sh, el], [[4.6, 5], [3.8, 4]], cloth, FWD); loft(n + '_upr', n, [sh, el], [[4.2, 4.2], [3.4, 3.4]], cloth, y => add([1, 0, 0], norm(cross([1, 0, 0], y))));
  // widest just below the elbow, then one wedge without a seam to the wrist
  const mat = brace(n === 'arm_l' ? -1 : 1);
  loft(n + '_cap', n, [t(el, wr, -0.22), t(el, wr, 0.14)], [[2.6, 2.8], [3.6, 3.8]], mat, FWD); loft(n + '_low', n, [t(el, wr, 0.06), wr], [[3.6, 3.8], [2, 2]], mat, FWD);
};
m.joint('arm_r', 'body', M(7.4, 21.6, -0.4));
arm('arm_r', M(6.2, 20.6, -0.2), M(9.2, 14.8, -2.6), M(9.6, 9.8, -6.2));
hand('arm_r', M(9.6, 10, -6.1),[-0.1, -0.95, -0.25], [0.6, 0, 0.8]);
m.joint('arm_l', 'body', M(-7.4, 21, -0.6));
arm('arm_l', M(-6, 20.6, -0.6), M(-10.4, 17, -3.8), M(-13.2, 14.6, -6));
hand('arm_l', M(-13, 14.7, -5.9), [-0.85, -0.4, -0.35], [0.4, 0, -0.9]);

// ---- legs: wrapped thigh going forward and out, bare bird shank
for (const s of [-1, 1]) {
  const n = s < 0 ? 'leg_l' : 'leg_r', X = 7.6 * s, dz = s < 0 ? 2.5 : 4.5, knee = M(X, 8.8, -4 + dz), hip = M(3.6 * s, 14.6, 5.4), w1 = wrap(hip, knee);
  m.joint(n, 'body', M(4 * s, 14.4, 5));
  loft(n + '_th', n, [hip, add(knee, [0, -0.1, 0.3])], [[5.6, 6], [4.4, 4.4]], w1, FWD);   // one straight limb, so that the wrapping runs through
  m.joint(n + '_low', n, knee);
  const c0 = add(knee, [0, 0.8, 1]), c1 = add(knee, [0, -2.6, 1.7]);
  loft(n + '_cuff', n + '_low', [c0, c1], [[4.4, 4], [3.6, 3.4]], wrap(c0, c1, 1.9), FWD);   // the loose end below the knee
  // a round cap in two steps with a raised rim, a pale cone on it
  for (const [i, size, z, d, mat] of [[0, 5, -1.8, 2, helmEdge], [1, 4, -2.6, 2, helm]]) for (let j = 0; j < 4; j++) m.tilt(n + '_pad' + i + j, n + '_low', add(knee, [0, 0, z + j * 0.012]), [size, 2, d], [0, 0, 45 * j], mat);
  loft(n + '_spike', n + '_low', [add(knee, [0, 0.1, -3.2]), add(knee, [0, 0.5, -5]), add(knee, [0, 1, -6.8])], [[2, 2], [1.1, 1.1], [0.55, 0.55]], claw, UP);
  loft(n + '_shank', n + '_low', [M(X, 8.6, 0.6 + dz), M(X, 4.6, 1.5 + dz), M(X, 1.4, 1.4 + dz)], [[3.2, 3.8], [2.4, 2.8], [3, 3.6]], skin, FWD);
  loft(n + '_heel', n + '_low', [add(knee, [0, -1.2, 0.6]), M(X, 7.4, 1.8 + dz)], [[3, 3], [3, 3]], skin, UP);
  loft(n + '_foot', n + '_low', [M(X, 1.7, 2.4 + dz), M(X, 1.4, -3 + dz)], [[3.2, 3], [4, 2.4]], skin, UP);
  for (const t of [-1, 1]) {
    const i = t < 0 ? 0 : 1;
    loft(n + '_toe' + i, n + '_low', [M(X + t * 0.9, 1.4, -2.4 + dz), M(X + t * 1.9, 1.1, -6.8 + dz)], [[2, 2.4], [1.6, 1.8]], skin, UP);
    loft(n + '_claw' + i, n + '_low', [M(X + t * 1.9, 1.1, -6.6 + dz), M(X + t * 2.1, 0.5, -9 + dz)], [[1.2, 1.2], [0.6, 0.6]], claw, UP);
  }
  loft(n + '_back', n + '_low', [M(X, 1.8, 2 + dz), M(X, 1, 5 + dz)], [[2.4, 2.8], [1.4, 1.6]], skin, UP); loft(n + '_backc', n + '_low', [M(X, 1, 4.9 + dz), M(X, 0.4, 6.8 + dz)], [[1.1, 1.1], [0.6, 0.6]], claw, UP);
}

// ---- the boar: one smooth body, highest at the hump, running down into a long wedge of a head
const hogLine = [[8.6, 8.6, 4.6, 4.8], [3, 8.9, 7, 6.8], [-4, 9.1, 8, 8.4], [-10, 8.6, 6.8, 7], [-14.4, 6.3, 4.6, 5], [-18.6, 4.7, 3, 3.2]], hogPts = hogLine.map(([z, y]) => G(0, y, z));
loft('hog_w', 'body', hogPts, hogLine.map(([, , w, d]) => [w, d * 0.68]), hog, UP); loft('hog_h', 'body', hogPts, hogLine.map(([, , w, d]) => [w * 0.66, d]), hog, UP);
m.tilt('hog_disc', 'body', G(0, 4.5, -18.9), [4, 4, 1], [12, TURN, 0], snout, { detail: { north: (x, y) => (y === 1 || y === 2) && (x === 0 || x === 3) ? '#161c20' : null } });
m.tilt('hog_lip', 'body', G(0, 4.6, -17.8), [4, 3, 2], [12, TURN, 0], snout, { inflate: -0.15 });
// bristles along the back, lying backwards
[[-11.4, 11.4], [-9, 12.2], [-6.6, 12.9], [-4, 13], [-1.2, 12.7], [1.6, 12.2], [4.6, 11.4]].forEach(([z, y], i) => m.taper('comb' + i, 'body', [G(0, y - 0.6, z), G(0, y + 0.3, z + 1.8), G(0, y + 0.7 + (i % 2) * 0.4, z + 3.6)], [1.4, 1.6], [0.3, 0.3], hog, { parts: 3, ref: UP }));
for (const s of [-1, 1]) {
  const q = s < 0 ? 'l' : 'r';
  loft('hog_ear' + q, 'body', [G(2.4 * s, 10.4, -11), G(3.8 * s, 12.8, -11), G(4.9 * s, 15, -11.8)], [[2.6, 1], [1.8, 1], [0.7, 0.6]], hog, [0, 0.3, -1]);
  loft('hog_tusk' + q, 'body', [[1.8, 4.2, -17.4], [3.2, 4.3, -16.4], [3.6, 5.8, -15.5], [3.3, 8, -15.3]].map(p => G(p[0] * s, p[1], p[2])), [[1.2, 1.2], [1.3, 1.3], [1.1, 1.1], [0.6, 0.6]], tusk, [1, 0, 0.2]);
  m.tilt('hog_eye' + q, 'body', G(2.75 * s, 8.7, -12.2), [1, 1, 2], [28, TURN, 0], eye, { inflate: -0.2 });
  for (const [n, z, y] of [['leg_f' + q, -6, 6], ['leg_b' + q, 5, 6.4]]) {
    const bk = n[4] === 'b' ? 1.5 : 0;
    m.joint(n, 'body', G(2.6 * s, y, z));
    loft(n + '_a', n, [G(2.5 * s, y + 0.8, z), G(2.7 * s, 3.1, z + 0.6 + bk * 1.2), G(2.7 * s, 0, z - 0.5 + bk * 0.5)], [[2.2, 3], [1.4, 1.7], [1.5, 1.9]], hogLeg, [GS, 0, GC]);
  }
}
m.joint('tail', 'body', G(0, 9.6, 7.6));
m.taper('hog_tail', 'tail', [G(0, 9.6, 7.6), G(0, 9, 9.6), G(0, 5.6, 10.2)], 1.4, 0.4, hog, { parts: 5 });

module.exports = { tracker_raider: m.done() };
