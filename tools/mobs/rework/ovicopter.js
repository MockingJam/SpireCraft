// Ovicopter (Act 2, Hive) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 32 px tall (seen about 42 degrees from the front):
//   * one big smooth ivory ball, 25 px across and 22 high (y 6.7 - 28.5), that is head and body in one;
//   * on each flank, low, a swollen cluster of teal eggs like a bunch of berries (18 x 14 px, the biggest egg on top), reaching under
//     the ball; every egg is a round berry of its own, with a light spot up in front and a dark crease round it;
//   * four black eyes in raised ivory rims, each with one small teal glint: a big slanted oval on either side, two small ones inside;
//   * two orange nostril curls below them; two long orange mandibles, a thick upper piece and a toothed sickle, points down and in;
//   * four long orange-brown dragonfly wings with dark veins, each growing out of a round ivory socket;
//   * two short brown pointed legs under the belly, nothing else (the game hangs it in the air).
// Bones the animation moves: body, head (the face, turning about the middle of the ball), arm_l/r (the mandibles, they strike),
// wing_l/r (front wings), tent_0/1 (rear wings), leg_l0/r0.
const { model, solid, mottle3, sub, add, scl, norm, dot, cross } = require('../sculpt');

const C = [0, 17.9, 0];
const ivory = solid(['#fcfbdc', '#f4f2cc', '#ece8ba', '#e3dea9', '#dad399'], { y: [6, 29], grad: 1.5, start: 0.1, paint: [mottle3(0.35, 6, 3), (p, n) => (n[1] < -0.2 ? { color: '#cdc584', t: 0.7 } : n[1] < 0.3 ? { color: '#dedab0', t: 0.85 } : 0)] });
const rim = solid(['#fdfce4', '#f3f2d2', '#dedcb6'], { y: [16, 27], grad: 1.4, start: 0.4, paint: (p, n) => (n[1] < 0.5 ? { color: '#e6e3be', t: 0.8 } : 0) });
const orange = solid(['#ffa243', '#fb8e30', '#e67c29', '#bd632a'], { y: [2, 15], grad: 1.4, start: 0.1, paint: mottle3(0.3, 3, 4) });
const curl = solid(['#ff9a3a', '#ff8622', '#f07418'], { y: [14, 18], grad: 1, start: 0.5 });
const sickle = solid(['#ff983c', '#f58632', '#e2772e', '#c4682e'], { y: [2, 9], grad: 1.2, start: 0.1 });
const saw = solid(['#ffa648', '#f59238'], { y: [2, 9], grad: 0.6, start: 0.2 });
const socket = solid(['#4a3630', '#33271f'], { y: [12, 16] });
const leg = solid(['#a0651c', '#8d5614', '#744410', '#5c340c'], { y: [0, 7], grad: 1.6, start: 0.8 });
const under = solid(['#236f62', '#1f6658', '#1c5f55'], { y: [4, 18], grad: 1.6 });
const vein = solid(['#94503e', '#7c4034'], { y: [18, 32] }), ink = solid(['#2b2824', '#1f1d1a'], { y: [16, 24] }), glint = solid(['#66c8b2', '#54b29e'], { y: [16, 24] });
/** One egg: a light spot up in front, darker low and behind, a dark crease where it meets the next one (s = its side). */
const egg = (c, d, s) => { const spot = add(c, scl(norm([s * 0.75, 0.5, -0.55]), d * 0.46)); return solid(['#6bd6bf', '#58c3af', '#4aae9c', '#3a9685', '#2c8474'], { y: [3, 19], grad: 1, start: 0.4, paint: p => {
  const q = sub(p, c), e = Math.hypot(...sub(p, spot));
  if (e < 0.75 + d * 0.06) return { color: '#8debd4', t: 0.75 };
  return Math.hypot(q[1], q[2]) > d / 2 - 0.45 && Math.abs(q[0]) < d * 0.3 ? { color: '#2a7d6e', t: 0.55 } : (-q[1] * 0.9 + q[2] * 0.6) / d * 1.8;
} }); };
const wingMat = solid(['#e8a368', '#d99659', '#c9864c', '#b57344'], { y: [18, 32], alpha: 225, grad: 0.8, start: 0.5 });

const m = model();
/** A flat slab lying on a face: c = its middle, n = where it looks, u = its length direction, L x w its size (fractions allowed when both end in the same one), front = how far its face stands before c. */
function tile(name, parent, c, n, u, L, w, front, mat, { T = 1, ...extra } = {}) {
  n = norm(n);
  const W = Math.max(1, Math.ceil(w - 0.05)), g = Math.max(-0.42, (w - W) / 2), N = Math.max(1, Math.round(L - 2 * g)), h = scl(norm(sub(u, scl(n, dot(u, n)))), N / 2), mid = add(c, scl(n, front - T / 2 - g));
  return m.bar(name, parent, sub(mid, h), add(mid, h), [W, T], mat, { ref: n, inflate: +g.toFixed(3), ...extra });
}
/** A smooth oval disc L long (along u) and w wide: eight straight edges, made of two crossing slabs and one along each slanting edge. */
function oval(name, parent, c, n, u, L, w, front, mat, o = {}) {
  n = norm(n);
  const U = norm(sub(u, scl(n, dot(u, n)))), X = cross(U, n), like = (v, k) => Math.max(0.17, k + Math.round(v - k)), a = L / 2, b = w / 2, c1 = like(w * 0.46, L % 1), c2 = like(L * 0.46, w % 1);
  tile(name, parent, c, n, U, L, c1, front, mat, o); tile(name + '_o1', parent, c, n, U, c2, w, front, mat, o);
  let k = 2;
  for (const s of [1, -1]) for (const q of [1, -1]) {
    const P = [s * a, q * c1 / 2], Q = [s * c2 / 2, q * b], e = Math.hypot(P[0] - Q[0], P[1] - Q[1]), d = [(Q[0] - P[0]) / e, (Q[1] - P[1]) / e], inn = [-s * Math.abs(d[1]), -q * Math.abs(d[0])];
    const need = (L - c2) * (w - c1) / 4 / e, deep = Math.max(0.17, e % 1 + Math.max(0, Math.ceil(need - e % 1 - 0.2))), at = [0, 1].map(i => (P[i] + Q[i]) / 2 + inn[i] * deep / 2);
    tile(name + '_o' + k++, parent, add(c, add(scl(U, at[0]), scl(X, at[1]))), n, add(scl(U, d[0]), scl(X, d[1])), e, deep, front, mat, o);
  }
}
m.joint('body', null, C);
/** The eight open corners of a ball(): three straight-edged slabs in each, one along every side of the triangle, a little sunk. */
function corners(name, parent, c, S, n, mat) {
  let k = 0;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    const s = [sx, sy, sz], N = norm(s), V = [0, 1, 2].map(i => add(c, s.map((v, j) => v * (S[j] / 2 - (i === j ? 0 : n))))), mid = scl(add(add(V[0], V[1]), V[2]), 1 / 3);
    for (let i = 0; i < 3; i++) {
      const a = V[i], b = V[(i + 1) % 3], half = scl(add(a, b), 0.5), q = norm(sub(mid, half)), e = scl(norm(sub(b, a)), n * Math.SQRT2 / 2 - 0.8), o = add(add(half, scl(q, 1.5)), scl(N, -1.17 - i * 0.05));
      m.bar(name + k++, parent, sub(o, e), add(o, e), [3, 2], mat, { ref: N });
    }
  }
}
m.ball('orb', 'body', C, [23, 23, 25], ivory, { cut: 7 });
corners('orb_c', 'orb', C, [23, 23, 25], 7, ivory);

// ---- the face: every eye a black oval with one slanted glint in a thin ivory rim that lies on the facet of the ball behind it
m.joint('head', 'body', C);
const FRONT = [0, 0, -1], SIDE = norm([-1, 0, -1]);
/** at: the middle, on the facet; turn: how far the long axis is turned from upright, in degrees. */
function eyeOval(name, at, n, turn, L, w, rimWide) {
  const x = norm(cross([0, 1, 0], n)), a = turn * Math.PI / 180, dir = t => add(scl(x, Math.sin(t)), scl([0, 1, 0], Math.cos(t)));
  oval(name + '_rim_l', 'head', at, n, dir(a), L + rimWide * 2, w + rimWide * 2, 0.28, rim, { T: 2 });
  oval(name + '_l', 'head', at, n, dir(a), L, w, 0.36, ink);
  tile(name + '_glint_l', 'head', add(at, scl(dir(a), -L * 0.1)), n, dir(a + 0.35), L * 0.5, 0.66, 0.44, glint);
}
eyeOval('eye', [-7.4, 20.4, -9.6], SIDE, 62, 4.6, 3.2, 0.95);
eyeOval('eye_in', [-2.6, 18.95, -12.5], FRONT, 30, 3.3, 2.2, 0.55);
// the nostrils: two curls like a C, open towards the middle, leaning back so that they catch the light
const lean = [0, 0.34, -0.94];
oval('nose_l', 'head', [-2.45, 15.45, -12.5], lean, [-0.12, 1, 0], 2.3, 1.6, 0.6, curl, { T: 2 }); oval('nose_foot_l', 'head', [-1.5, 14.7, -12.7], lean, [1, -0.25, 0], 2, 1.15, 0.55, curl, { T: 2 });
oval('nose_in_l', 'head', [-1.65, 16, -12.5], FRONT, [0.3, 1, 0], 1.5, 1, 0.1, socket);
// mandibles: a thick upper piece, then a sickle that runs out in a point, toothed on its inner edge
m.joint('arm_l', 'head', [-5, 14, -13.2]);
oval('eye_socket_l', 'head', [-5.4, 14.2, -11.6], SIDE, [0, 1, 0], 4, 3.8, 0.05, socket);
m.bar('arm_l_up', 'arm_l', [-5, 14.4, -11], [-4.3, 8.6, -13.2], [3, 3], orange, { over: 0.2 });
const sick = [[-4.3, 9, -13.1], [-4.1, 6.6, -13.2], [-3.3, 4.4, -12.8], [-2, 2.6, -12]];
m.taper('arm_l_low', 'arm_l', sick, [2.2, 2.4], 0.4, sickle, { parts: 5, ease: 1.3 });
[[-3.2, 7.4, -12.7], [-2.9, 6.4, -12.6], [-2.6, 5.5, -12.5], [-2.2, 4.7, -12.3], [-1.8, 3.9, -12]].forEach((p, i) => m.bar('arm_l_saw' + i, 'arm_l', add(p, [-0.7, 0.3, -0.3]), add(p, [0.6, -0.3, 0.3]), [1, 1], saw, { inflate: -0.2, ref: [0, 1, 0] }));

// ---- the eggs of one side: [z, y, diameter]; how far out each one sits follows the swelling of the cluster. Each egg is a round
// ball of nine crossing bars (their ends are the 18 facets), all upright, so that the cluster is lit like a bunch of berries
const DIRS = [[[1, 0, 0], [0, 1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, 0, 1], [0, 1, 0]], [[1, 1, 0], [0, 0, 1]], [[1, -1, 0], [0, 0, 1]], [[1, 0, 1], [0, 1, 0]], [[1, 0, -1], [0, 1, 0]], [[0, 1, 1], [1, 0, 0]], [[0, 1, -1], [1, 0, 0]]];
// [thickness, length, inflate] for a few diameters: with these the ends of the bars meet edge to edge
const FIT = [[2, 4, -0.18], [2, 5, 0], [2, 5, 0.12], [3, 6, -0.3], [2, 6, 0.3], [3, 7, 0]];
function berry(name, parent, c, d, mat) {
  const near = f => Math.abs(f[1] + 2 * f[2] - d), [W, D, inflate] = FIT.reduce((a, b) => (near(b) < near(a) ? b : a));
  DIRS.forEach(([v, ref], i) => { const h = scl(norm(v), D / 2); m.bar(name + i, parent, sub(c, h), add(c, h), [W, W], mat, { ref, inflate }); });
}
const HY = 9.4, HZ = 12.6, swell = (y, z) => Math.sqrt(Math.max(0, 1 - ((y - 10.4) / HY) ** 2 - ((z + 0.3) / HZ) ** 2));
const eggs = [[-2.5, 15.9, 7], [3.4, 15, 5.4], [6.9, 11.3, 6.6], [1.2, 10.9, 5.4], [-3.6, 10.6, 5], [-7.7, 13.1, 5], [-8.4, 8.6, 4.8], [-4.2, 5.9, 5], [0.7, 6.1, 5], [5.3, 6.4, 5.4], [9.4, 7.2, 5], [8.6, 15.6, 5], [-9.6, 10.4, 4.5, 6]];   // z, y, diameter (, x)
for (const s of [-1, 1]) {
  const L = s < 0 ? 'l' : 'r';
  m.box('body', [s < 0 ? -9.8 : 4.8, 5.8, -7.2], [5, 9, 15], under); m.box('body', [s < 0 ? -11 : 7, 7, -5.6], [4, 8, 11], under);
  eggs.forEach(([z, y, d, x], i) => { const c = [s * (x || 7.2 + 4.8 * swell(y, z)), y, z]; berry(`egg${i}_${L}`, 'body', c, d, egg(c, d, s)); });
}

// ---- wings: one slim blade each, narrow at the root, widest at 62 % of the length, running out in a rounded point. It is made of two
// thin strips with straight edges that spread from the root and close again; a dark bar along the front edge, a fine vein in each strip
const wing = (name, socketName, root, tip, face, facet, big) => {
  // the socket: a round ivory button lying flat on the ball, black in the middle
  oval(socketName, 'body', root, facet, [0, 1, 0], big, big - 0.4, 0.25, rim); oval(socketName + '_b', 'body', root, facet, [0, 1, 0], big * 0.52, big * 0.48, 0.33, socket);
  m.joint(name, 'body', root);
  const v = sub(tip, root), d = norm(v), n = norm(sub(face, scl(d, dot(face, d)))); let s = norm(cross(n, d)); if (s[2] > 0) s = scl(s, -1);
  const W = 2.16, E = 0.98, start = add(root, scl(d, -0.5)), M = add(root, scl(v, 0.62)), end = add(root, scl(v, 0.95)), up = k => scl(n, k * 0.03);
  const line = near => { const f = (x, y, w, h) => (near && h - 1 - y < 4 ? { color: '#f6bb7c', t: 1 - (h - 1 - y) * 0.2 } : null); return { north: f, south: f }; };
  const strip = (nm, a, b, near) => m.bar(nm, name, a, b, [3, 1], wingMat, { ref: n, inflate: -0.42, over: 0.65, detail: line(near) });
  for (const q of [1, -1]) {
    const wide = add(M, add(scl(s, q * E), up(q)));
    strip(`${name}_blade${q > 0 ? 0 : 1}`, add(start, up(q)), wide, true); strip(`${name}_blade${q > 0 ? 2 : 3}`, wide, add(end, up(q)), false);
  }
  // fine dark veins from root to tip
  for (const [i, a, b, c] of [[0, 0.35, 1.05, 0.3], [1, 0, 0.1, 0], [2, -0.45, -1.1, -0.4]]) [[root, a, M, b], [M, b, add(root, scl(v, 0.91)), c]].forEach(([A, o, B, q], k) => m.bar(`${name}_vein${i}_${k}`, name, add(A, scl(s, o)), add(B, scl(s, q)), [1, 1], vein, { ref: n, inflate: -0.37, over: 0.35 }));
  tile(name + '_tip', name, end, n, add(d, s), 1.3, 1.3, 0.15, wingMat);
  m.bar(name + '_edge', name, add(start, scl(s, W / 2)), add(M, scl(s, E + W / 2)), [1, 1], vein, { ref: n, inflate: -0.28, over: 0.2 }); m.bar(name + '_edge_b', name, add(M, scl(s, E + W / 2)), add(end, scl(s, W / 2)), [1, 1], vein, { ref: n, inflate: -0.28, over: 0.2 });
};
wing('wing_l', 'knob_l', [-7.7, 26.2, -1.4], [-25.6, 31.6, 3.8], [0.1, 0.75, -0.65], [-1, 1, 0], 5);
wing('tent_0', 'knob_b_l', [-9.7, 23.1, 6.7], [-23, 26.4, 16.6], [0.1, 0.75, -0.65], [-1, 1, 1], 3.8);

// ---- the two legs: broad at the top, pointed below
m.joint('leg_l0', 'body', [-5, 7.6, 3.6]);
m.taper('leg_l0_a', 'leg_l0', [[-5, 8.2, 3.4], [-5.4, 4.6, 4.3], [-4.4, 0.2, 3.2]], [2.8, 3.2], 0.4, leg, { parts: 6, ease: 1.8 });

m.mirror(/^((eye|eye_in|nose|knob|knob_b)(_\w+)?_l|(eye|eye_in|nose|knob|knob_b)(_\w+)?_l_(b|o\d|b_o\d)|arm_l|wing_l|tent_0|leg_l0)$/, s => (s.startsWith('tent_0') ? s.replace('tent_0', 'tent_1') : s.replace(/_l(?=_|\d|$)/, '_r')));

module.exports = { ovicopter: m.done({ render: 'translucent' }) };
