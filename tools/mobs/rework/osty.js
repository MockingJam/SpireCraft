// Osty (the Necrobinder's hand) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 22 px tall, 21 px long (it faces right):
//   * a giant skeleton hand that walks on its fingertips: four fingers forward, the thumb a hind leg at the back;
//   * a high arch: the wrist stump (two cut bones, y 10.5-14, duller than the rest) at the top, the hand sloping down to the front;
//   * chunky cream bones, each a block of its own with a thin dark line to the next: a tall wrist block and the block at the root of
//     the thumb (the brightest two), long hand bones, thick first finger bones, narrower ones that drop steeply, and smooth
//     pointed claws;
//   * a flame out of the wrist, as high as the hand itself: black up to y 16.5, patchy dark blue up to y 19, bright blue above and at
//     the edges, turquoise at its ragged tongues, streaming up and back;
//   * everything lined with black that glows blue at the edge: here the dark underside, the gaps, and the blue rim behind the wrist.
// All points are in pixels of the art and drawn K times as large (sizes.js scales the model back), for smooth claws and joints.
// Bones the animation moves (SpireMobModel.osty): palm, finger_0 .. finger_3 (from the thumb side, pivot at the knuckle), thumb.
const { model, solid, noise3, smooth, add, sub, scl, dot, cross, norm, len } = require('../sculpt');
const K = 1.35, k3 = p => scl(p, K), at = f => (p, n) => f(scl(p, 1 / K), n), Y = (a, b) => [a * K, b * K];

const lit = (p, n) => -0.55 * n[1] + 0.2 * Math.abs(n[2]), patches = (amount, size, seed) => at(p => (noise3(p, size, seed) - 0.5) * 2 * amount);   // the art is lit from the thumb side and above
const bone = solid(['#f0f4ba', '#dee3a8', '#c2c78f', '#999d74'], { y: Y(0, 13), grad: 1.1, start: 0.8, paint: [patches(0.75, 2.6, 4), lit] });
const far = solid(['#ced39b', '#b6ba88', '#999d78', '#7b7f5f'], { y: Y(0, 13), grad: 0.8, start: 0.95, paint: [patches(0.4, 3, 7), lit] });
const tipLit = (p, n) => 0.5 * n[1], nail = solid(['#fdffd6', '#e2e6b6', '#c9cd9d', '#a5a982'], { y: Y(0, 5), grad: 0.5, start: 1.3, paint: tipLit }), nailFar = solid(['#dfe3b4', '#d2d6a8', '#b6ba90', '#93976f'], { y: Y(0, 5), grad: 0.5, start: 1, paint: tipLit });
const stump = solid(['#b0b48a', '#989c75', '#7e8262', '#686d53'], { y: Y(9, 14), grad: 1.2, start: 0.3, paint: patches(0.5, 3, 2) });
const cut = solid(['#7f8363', '#5f634b'], { y: Y(13, 15) });
const gap = solid(['#0a1c30', '#07121f', '#040b14'], { y: Y(0, 12), grad: 1, start: 0.5 });
/** The flame: black round the wrist, dark blue patches up to y 19.5, bright blue above and toward its front and back edge. */
const heart = at(p => { const k = (p[1] - 14.9) / 4.6 + (noise3(p, 1.9, 11) - 0.5) * 0.85; return k < 0.3 ? '#050e1c' : k < 0.95 ? { color: k < 0.6 ? '#143350' : '#2465a2', t: 0.95 - smooth((k - 0.7) / 0.25) * 0.6 } : 0; });
const flame = solid(['#3fa8f5', '#2f97ee', '#2a86d6', '#256fb4'], { y: Y(14, 23), grad: 0.8, start: 0.4, glow: true, paint: [patches(0.8, 2.5, 3), heart] });
const tongue = solid(['#46b4f5', '#319cee', '#2b8ae0'], { y: Y(14, 23), glow: true, paint: at(p => (noise3(p, 1.2, 5) > 0.66 ? { color: '#5cc9dc', t: 0.9 } : 0)) });
const rimBlue = solid(['#2f97ee', '#2a86d6'], { y: Y(8, 16), glow: true });

const m = model(), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), dist = (a, b) => len(sub(a, b)), along = (a, b, d) => mix(a, b, d / dist(a, b)), low = (p, k) => [p[0], p[1] - k, p[2] + 0.2];
/** Whole box sizes and one `inflate` that come closest to the wanted sizes. */
const fit = want => { let best = [1e9]; for (let g = -0.42; g <= 0.3; g += 0.02) { let c = 0; const S = want.map(v => { const n = Math.max(1, Math.round(v - 2 * g)); c += Math.abs(n + 2 * g - v); return n; }); if (c < best[0] - 1e-6) best = [c, g, S]; } return { S: best[2], inflate: +best[1].toFixed(3) }; };
/** A box turned about its centre, any size. */
const block = (name, parent, c, size, rot, mat) => { const { S, inflate } = fit(k3(size)); m.tilt(name, parent, k3(c), S, rot, mat, { inflate }); };
/** A bar from exactly a to exactly b, [across, deep], any width. */
const seg = (name, parent, a, b, [w, d], mat, extra) => { a = k3(a); b = k3(b); const l = len(sub(b, a)), { S, inflate } = fit([w * K, l, d * K]), c = mix(a, b, 0.5), h = scl(norm(sub(b, a)), S[1] / 2); m.bar(name, parent, sub(c, h), add(c, h), [S[0], S[2]], mat, { inflate, ...extra }); };
/** A bone from a to b out of pieces: [where it begins, where it ends (0..1), width]. End faces inside the bone are left out: no ledge lines across it. */
const bar = (name, parent, a, b, pieces, mat) => pieces.forEach(([s, e, w], i) => seg(name + (i || ''), parent, mix(a, b, s), mix(a, b, e), Array.isArray(w) ? w : [w, w], mat, { mask: f => (f !== 'up' || e === 1) && (f !== 'down' || s === 0) }));

m.joint('palm', null, k3([0, 9, 0]));
// the dark core the bones lie on
seg('core', 'palm', [0, 9.1, 2.6], [0, 7.7, -5], [7.4, 1.8], gap);
block('core_b', 'palm', [0, 10.4, 0.6], [6, 3.6, 3.8], [0, 0, 0], gap);
/** A slab whose outer side lies on the four points a0 a1 (one edge) b0 b1 (the other). Only that side is drawn and it is as wide as its
 * wider edge, so that no thin side of a slab shows as a crack or a splinter. */
const quad = (name, parent, a0, a1, b0, b1, mid, t, mat) => {
  [a0, a1, b0, b1, mid] = [a0, a1, b0, b1, mid].map(k3);
  const half = (p, q) => scl(add(p, q), 0.5), L = sub(half(b0, b1), half(a0, a1)), V = norm(L), E = add(scl(sub(a1, a0), 0.5), scl(sub(b1, b0), 0.5)), c = scl(add(add(a0, a1), add(b0, b1)), 0.25);
  let X = norm(sub(E, scl(V, dot(E, V)))), Z = cross(X, V); if (dot(Z, sub(c, mid)) < 0) { X = scl(X, -1); Z = scl(Z, -1); }
  const wide = Math.max(len(sub(a1, a0)), len(sub(b1, b0))), w = Math.min(wide, len(E) + 0.3) + 0.1, l = len(L) + 0.2, one = (v, g) => { const n = Math.max(1, Math.round(v - 2 * g)), o = n + 2 * g - v; return [n, o < 0 ? -8 * o : o]; };
  let best = [1e9]; for (let g = -0.42; g <= 0.25; g += 0.02) { const [W, e] = one(w, g), [H, f] = one(l, g); if (e + f < best[0]) best = [e + f, g, W, H]; }
  const [, g, W, H] = best, e = m._add(name, parent, sub(c, scl(Z, t / 2 + g)), [0, 1, 2].map(r => [X[r], V[r], Z[r]]));
  m._put(e, [-W / 2, -H / 2, -t / 2], [W, H, t], mat, { mask: f => f === 'south', ...(Math.abs(g) > 0.005 ? { inflate: +g.toFixed(3) } : {}) });
};
/** Slabs between level rings [height, middle x, middle z, half width, half depth], n round; only(k) picks some of them (k = 0 at +x, a quarter on is the front). */
const tower = (name, parent, rings, n, t, mat, only = () => true) => { const P = ([y, x, z, rx, rz], k) => { const g = (k + 0.5) / n * Math.PI * 2; return [x + Math.cos(g) * rx, y, z - Math.sin(g) * rz]; }; for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < n; k++) if (only(k)) quad(name + i + '_' + k, parent, P(rings[i], k), P(rings[i], k + 1), P(rings[i + 1], k), P(rings[i + 1], k + 1), [(rings[i][1] + rings[i + 1][1]) / 2, (rings[i][0] + rings[i + 1][0]) / 2, (rings[i][2] + rings[i + 1][2]) / 2], t, mat); };

// the wrist stump: two cut bones, wide at the foot, narrower at the cut
tower('radius', 'palm', [[9.6, -1, 0.7, 3.6, 3.1], [12, -1.1, 0.7, 3.5, 3], [13.9, -1.2, 0.8, 2.7, 2.4]], 8, 2, stump);
tower('ulna', 'palm', [[9.6, 3.1, 0.8, 1.6, 2.3], [12.2, 3, 0.8, 1.6, 2.2], [13.6, 2.6, 0.8, 1.1, 1.7]], 6, 2, stump);
block('cut_a', 'palm', [-1.2, 13.2, 0.8], [3.8, 1, 3.4], [0, 0, 0], cut); block('cut_b', 'palm', [2.6, 12.9, 0.8], [1.3, 1, 2.2], [0, 0, 0], cut);
// the wrist: a tall block on the thumb side, two lower ones beside it
block('carpal_a', 'palm', [-3.1, 9.6, -1.3], [2.8, 4.4, 2.6], [-14, 8, 2], bone); block('carpal_a2', 'palm', [-3.1, 9.55, -1.3], [2.6, 3.6, 3.1], [-14, 8, 2], bone);
block('carpal_b', 'palm', [0.1, 9.9, -1.7], [3.2, 3.2, 3], [9, 0, 0], bone); block('carpal_c', 'palm', [3.2, 9.8, -1.1], [2.7, 3.2, 3], [9, -6, -3], far);
block('carpal_d', 'palm', [1.7, 11.3, -1.2], [2.6, 2.4, 1.9], [6, 0, 0], stump);
// the root of the thumb: one large bright block, a dark line between it and the wrist
block('ball_g', 'palm', [-3.1, 9.1, 0.6], [2.2, 3, 3.6], [-14, 8, 4], gap);
block('ball_a', 'palm', [-4.4, 9, 1.9], [2.7, 3.8, 2.7], [-22, 8, 6], bone); block('ball_b', 'palm', [-4.4, 9, 1.9], [2.5, 3, 3.5], [-22, 8, 6], bone);

// fingers: root, knuckle, middle joint, last joint, tip; fanned out so that black shows between them
const F = [
  [[-2.8, 9.6, -2.4], [-3.9, 8.2, -5.8], [-5, 6, -10.8], [-5.2, 2.6, -12.2], [-5.4, 0.1, -14.3], bone],
  [[-0.7, 10, -2.6], [-1.2, 8.8, -6.6], [-1.7, 6.8, -12.2], [-1.8, 2.9, -13.5], [-1.8, 0.1, -15.7], bone],
  [[1.4, 9.9, -2.6], [1.6, 8.7, -6.2], [1.8, 7, -11.8], [1.9, 2.9, -13], [2, 0.1, -15.1], far],
  [[3.4, 9.3, -2.2], [4.3, 8.1, -5], [5.2, 6.4, -9.8], [5.4, 2.7, -10.8], [5.6, 0.1, -12.7], far]];
/** A pointed claw from the last joint to the tip, a thin dark line where it begins; it thins out in steps too fine to see, their end faces left out. face = the way its front looks. */
const claw = (n, from, a, b, mat, face) => {
  // the dark line: four hair-thin bars round the joint, in the plane halfway between the bone and the claw
  const N = norm(add(norm(sub(a, from)), norm(sub(b, a)))), X = norm(cross(N, face)), D = cross(X, N), pt = (x, d) => add(a, add(scl(X, x), scl(D, d)));
  [[[-1.06, 1.13], [1.06, 1.13]], [[-1.06, -1.13], [1.06, -1.13]], [[-1.04, -1.13], [-1.04, 1.13]], [[1.04, -1.13], [1.04, 1.13]]].forEach(([p, q], i) => seg(n + '_cg' + i, n, pt(...p), pt(...q), [0.15, 0.15], gap));
  const s = along(a, b, -0.4), parts = 12, at = t => add(mix(s, b, t), scl(norm(face), 0.55 * t * (1 - t)));   // bulging a little to the front
  for (let i = 0; i < parts; i++) { const w = 2.05 + (0.22 - 2.05) * (i + 0.5) / parts; seg(n + '_c' + (i || ''), n, at(Math.max(0, i - 0.35) / parts), at(Math.min(parts, i + 1.35) / parts), [w, w], mat === far ? nailFar : nail, { ref: face, mask: f => f !== 'up' && f !== 'down' }); }
};
F.forEach(([root, k1, k2, k3_, tip, mat], i) => {
  const n = 'finger_' + i;
  // the hand bone, thicker at the knuckle
  bar('meta' + i, 'palm', root, along(k1, root, 0.1), [[0, 0.74, 2.2], [0.64, 1, 2.42]], mat);
  seg('meta_g' + i, 'palm', low(root, 0.9), low(k1, 0.9), [1.7, 1.8], gap);
  m.joint(n, 'palm', k3(k1));
  seg(n + '_g1', n, along(k1, root, 0.4), along(k1, k2, 0.4), [2.1, 2.1], gap);
  // first finger bone: the thickest, swelling in the middle; then the next one, which drops steeply, its head filling the bend
  bar(n + '_a', n, along(k1, k2, 0.1), along(k2, k1, 0.1), [[0, 1, 2.64], [0.14, 0.86, 2.86]], mat);
  seg(n + '_ag', n, low(mix(k1, k2, 0.1), 0.85), low(mix(k1, k2, 0.85), 0.85), [2, 1.9], gap);
  seg(n + '_g2', n, along(k2, k1, 0.4), along(k2, k3_, 0.4), [2.2, 2.2], gap);
  bar(n + '_b', n, along(k2, k3_, -0.6), along(k3_, k2, -0.36), [[0, 0.46, 2.3], [0.36, 1, 2.1]], mat);
  claw(n, k2, k3_, tip, mat, [0, 0.3, -1]);
});

// the thumb: the hind leg
const T = [[-4.4, 7.6, 2.8], [-4.9, 5.3, 5.7], [-4.7, 2.3, 5.6], [-4.8, 0.1, 7.5]];
m.joint('thumb', 'palm', k3(T[0]));
seg('thumb_g', 'thumb', mix(T[0], T[1], -0.25), mix(T[0], T[1], 0.2), [2, 2], gap);
bar('thumb_a', 'thumb', along(T[0], T[1], 0.2), along(T[1], T[0], -0.45), [[0, 0.45, 2.45], [0.35, 1, 2.25]], bone); seg('thumb_ag', 'thumb', low(T[0], 0.7), low(T[1], 0.5), [1.6, 1.8], gap);
seg('thumb_g2', 'thumb', along(T[1], T[2], -0.3), along(T[1], T[2], 0.9), [1.9, 1.9], gap);
bar('thumb_b', 'thumb', along(T[1], T[2], -0.1), along(T[2], T[1], -0.36), [[0, 0.45, 2.25], [0.35, 1, 2]], bone);
claw('thumb', T[1], T[2], T[3], bone, [0, 0.3, 1]);

// the flame. Round the back of the stump a black shroud that runs down to the root of the thumb, with a blue edge
m.joint('fire', 'palm', k3([0, 13.6, 1]));
tower('soot', 'fire', [[8.2, -1.2, 2.4, 2.8, 2.2], [10, -0.2, 1.8, 4.4, 3.4], [12.4, 0, 1.5, 4.7, 3.7], [14.4, 0, 1.2, 4.1, 3.4]], 8, 2, gap, k => k > 3 && k < 7);
// above it one body, eight-sided, drawn in and streaming back: no steps, only slopes
tower('fire', 'fire', [[13.8, 0, 1.1, 3.8, 3.4], [15, 0, 0.7, 3.7, 3.4], [16.4, 0, 0.3, 2.9, 2.6], [17.4, 0.1, 0.1, 2.3, 2.1], [18.5, 0.2, 0.8, 2.1, 2.1], [19.6, 0.1, 2.3, 1.6, 1.8], [20.6, 0, 3.4, 1, 1.1], [21.4, 0, 3.7, 0.5, 0.6]], 8, 2, flame);
seg('fire_in', 'fire', [0, 13.7, 0.9], [0.1, 17.6, 0.3], [4, 3.6], flame);
// tongues: the tip, one back, one front, one on each side
const lick = (name, pts, w) => m.taper(name, 'fire', pts.map(k3), w * 0.85 * K, 0.22 * K, tongue, { parts: 4 });
lick('lick_t', [[0, 20.6, 3.4], [0, 21.6, 3.9], [-0.1, 22.8, 3.3]], 1.4); lick('lick_b', [[0.3, 18.2, 2.2], [0.4, 18.9, 4], [0.3, 19, 5.6]], 1.6); lick('lick_f', [[-0.5, 16.8, -0.9], [-0.5, 17.8, -1.7], [-0.2, 19, -1.7]], 1.7);
lick('lick_l', [[-1.8, 16.6, 0.4], [-2.8, 17.6, 0.8], [-2.7, 18.9, 1.5]], 1.6); lick('lick_r', [[1.8, 17.4, 0.6], [2.6, 18.6, 1.4], [2.4, 19.8, 2.4]], 1.6);
// the blue edge of the shroud: thin lines down its two front seams and round its foot
for (const s of [-1, 1]) m.taper('rim' + (s + 1), 'fire', [[s * 4.1 - 0.2, 10, 3.2], [s * 4.45, 12.4, 3], [s * 3.9, 14.4, 2.6], [s * 3.3, 15.8, 1.8]].map(k3), 0.5 * K, 0.35 * K, rimBlue, { parts: 5 });
m.taper('rim_b', 'fire', [[-4.2, 10, 3.2], [-3.2, 8.4, 4], [-0.6, 8.4, 4.8], [2, 9.2, 4.9], [3.9, 10, 3.2]].map(k3), 0.45 * K, 0.45 * K, rimBlue, { parts: 9 });

module.exports = { osty: m.done() };
