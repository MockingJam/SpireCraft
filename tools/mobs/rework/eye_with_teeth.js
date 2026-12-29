// Eye With Teeth (summoned by the Fogmog, Act 1) - rebuilt from the STS2 art, 2026-12-28/29. The full picture (398 x 381 px) is a
// ghost flower, seen from the front, with five long vines; the review shows only the flower, cut out. Read off both:
//   * one big round eyeball, a little left of the middle, with a dark green pupil shaped like a leaf, leaning, and in it a
//     bright mint slit that glows;
//   * eight broad pointed leaves for petals, mint with a bright rim; the top one and the two on the left carry small triangular
//     teeth on the inside of the rim, one more petal, nearly solid, lies over the lower right of the eye and bites into it;
//   * five long thin thorny vines, each growing out of the tip of a petal, that wind away from the flower;
//   * all of it see-through mint green.
// 7 px of the picture = 1 px of the numbers below; the vines are pulled in beyond the flower, so that the flower stays the main
// thing. The model is 1.5 times as large (K), so that the outlines of petals and teeth have enough pixels.
// Compare the flower with --view=0,3 (the vines are not in the review's cut-out).
// Bones the animation moves (scripted, it hovers): body, tent_0..4 (the vines).
const { model, solid, mottle3, clamp, norm, cross, dot, add, scl, sub, len, fromAngles } = require('../sculpt');

const K = 1.5, k = p => p.map(v => v * K), art = f => (p, n) => f(p.map(v => v / K), n);
const mat = (ramp, { y, paint = [], ...o }) => solid(ramp, { ...o, y: y.map(v => v * K), paint: [].concat(paint).map(art) });
const O = [0, 17, 0], V = (x, y, z) => [O[0] + x, O[1] + y, O[2] + z], EYE = V(-2, 0.2, -1.5), E = (x, y, z) => [EYE[0] + x, EYE[1] + y, z];
const near = p => Math.hypot(p[0] - EYE[0], p[1] - EYE[1]);
const petalM = mat(['#92bca9', '#86b09e', '#7ba593'], { y: [5, 29], grad: 0.8, start: 0.5, alpha: 150, paint: [mottle3(0.4, 4, 3), p => ({ color: '#6b9685', t: 0.5 * clamp(1 - (near(p) - 5) / 3) })] });
const rimM = mat(['#90c8b2', '#89c0aa', '#80b69f'], { y: [5, 29], grad: 0.8, start: 0.5, alpha: 235, glow: true });
const toothM = mat(['#93d2ba', '#8acab2'], { y: [5, 29], grad: 0.8, start: 0.4, alpha: 235, glow: true });
const biteM = mat(['#89c4ac', '#82c4ab', '#7abda3'], { y: [7, 18], grad: 1, start: 0.4, alpha: 240, glow: true, paint: mottle3(0.3, 4, 6) });
const biteEdge = mat(['#86c6ad', '#80c0a7'], { y: [7, 18], grad: 1, start: 0.2, alpha: 240, glow: true }), biteRim = mat(['#93d2ba', '#8ccab2'], { y: [7, 18], grad: 1, start: 0.2, alpha: 240, glow: true });
const biteTooth = mat(['#92e0c4', '#8edbc0'], { y: [7, 18], grad: 1, start: 0.2, alpha: 245, glow: true });
/** The angle in degrees between the line of sight (straight from the front) and the way to p from the middle of the eye. */
const turned = p => { const v = norm(sub(p, EYE)); return Math.acos(clamp(-v[2], -1, 1)) * 180 / Math.PI; };
const ball = mat(['#9fbbae', '#94b1a4', '#8aa89a'], { y: [12, 22], grad: 1, start: 0.4, glow: true, paint: [mottle3(0.25, 4, 5), p => ({ color: '#8cb5a3', t: 0.7 * clamp((p[0] - EYE[0] - 1.8) / 1.6) }), p => ({ color: '#86c0a9', t: clamp((turned(p) - 70) / 10) })] });
const pupil = mat(['#547459', '#4a6950', '#42604a'], { y: [13, 21], grad: 1, glow: true }), slit = mat(['#8df0ae', '#7aca95'], { y: [14, 20], glow: true });
const cup = mat(['#8fbcaa', '#82ae9c', '#779f8f'], { y: [11, 23], alpha: 215, glow: true });
const vine = mat(['#90c8b2', '#89c0aa', '#80b69f'], { y: [0, 34], grad: 0.8, start: 0.5, alpha: 225, glow: true });

const m = model();
m.joint('body', null, k(O));
/**
 * A petal lying in one plane. Its outline is measured on the picture (x, y from the middle of the eye): left and right edge, each
 * from the root to the tip. z0 / z1: depth at the root and at the tip. The skin is a cut-out that ends under the rim; the rim is a
 * thin rod that follows the outline and thins out to the tip. teeth: [base x, y, tip x, y]: clean triangles, each
 * made of two thin rods that run from the ends of its base to the tip, so that both edges are straight. rims: [material, width] of
 * the left and the right edge.
 */
const petal = (name, left, right, tip, [z0, z1], { teeth = [], fang = toothM, skin = petalM, rim = rimM, w = 0.65, rims = [[rim, w], [rim, w]], parts = 5, front = 0, inset = 0.3 } = {}) => {
  const root = scl(add(left[0], right[0]), 0.5), L2 = len([...sub(tip, root), 0]), ax = scl(sub(tip, root), 1 / L2), slope = (z1 - z0) / L2;
  const D = ([x, y], out = 0) => E(x, y, z0 + ((x - root[0]) * ax[0] + (y - root[1]) * ax[1]) * slope - out);
  const Y = norm(sub(D(tip), D(root))), X = [ax[1], -ax[0], 0], Q = [0, 1, 2].map(i => [X[i], Y[i], cross(X, Y)[i]]), C = D(root);
  const uv = p => { const d = sub(D(p), C); return [dot(d, X) * K, dot(d, Y) * K]; };
  /** The outline as a smooth row of points. */
  const curve = pts => pts.flatMap((b, i) => { if (i === pts.length - 1) return [b]; const [a, c, d] = [pts[Math.max(0, i - 1)], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]]; return [0, 0.25, 0.5, 0.75].map(t => b.map((v, q) => 0.5 * (2 * v + (c[q] - a[q]) * t + (2 * a[q] - 5 * v + 4 * c[q] - d[q]) * t * t + (3 * v - a[q] - 3 * c[q] + d[q]) * t ** 3))); });
  const poly = [...curve([...left, tip]), ...curve([...right, tip]).reverse().slice(1)].map(uv), U = poly.map(p => p[0]), T = poly.map(p => p[1]), W = Math.ceil(Math.max(...U) - Math.min(...U)), H = Math.ceil(Math.max(...T) - Math.min(...T)), u0 = Math.min(...U), v0 = Math.min(...T);
  const within = (u, v) => {
    let inside = false, gap = 9;
    poly.forEach(([a, b], i) => { const [c, d] = poly[(i + 1) % poly.length]; if ((b > v) !== (d > v) && u < (c - a) * (v - b) / (d - b) + a) inside = !inside; if (i < poly.length - 1) { const e = [c - a, d - b], t = clamp(((u - a) * e[0] + (v - b) * e[1]) / Math.max(1e-6, e[0] ** 2 + e[1] ** 2)); gap = Math.min(gap, Math.hypot(u - a - e[0] * t, v - b - e[1] * t)); } });
    return inside ? gap > inset : gap < -inset;
  };
  m._put(m._add(name, 'body', k(C), Q), [u0, v0, 0], [W, H, 0], skin, { mask: (f, x, y) => within(u0 + x + 0.5, v0 + H - y - 0.5) });
  [left, right].forEach((side, i) => { const [mt, rw] = rims[i]; m.taper(`${name}_rim${'ab'[i]}`, 'body', [...side, tip].map(p => k(D(p, 0.05 + front))), [rw * K, 0.6 * K], [Math.min(rw, 0.4) * K, 0.4 * K], mt, { ref: [0, 0, -1], parts }); });
  const out = cross(X, Y);
  teeth.forEach(([bx, by, tx, ty], i) => {
    const b = k(D([bx, by], 0.34 + front)), t = k(D([tx, ty], 0.34 + front)), e = norm(cross(sub(t, b), out)), n = 3;
    for (const s of [-1, 1]) for (let j = 0; j < n; j++) {
      const at = q => add(add(scl(b, 1 - q), scl(t, q)), scl(e, s * 0.6 * (1 - q))), A = at(j / n), B = at((j + 1) / n), y = norm(sub(B, A)), x = cross(y, out), l = len(sub(B, A)), w = 1.25 - 1.05 * (j + 0.5) / n, W = Math.round(w + 0.6), g = Math.max(-0.42, (w - W) / 2), N = Math.max(1, Math.round(l + 0.3 - 2 * g));
      m._put(m._add(`${name}_tooth${i}${s < 0 ? 'a' : 'b'}${j}`, 'body', A, [0, 1, 2].map(c => [x[c], y[c], out[c]])), [-W / 2, (l - N) / 2, -0.5], [W, N, 1], fang, { inflate: +g.toFixed(3) });
    }
  });
};
// left edge, right edge (from root to tip), tip, depth: roots behind the ball, the biting ones lean forward
petal('petal_back', [[0.4, 4], [-0.6, 5.8], [-0.4, 8.4]], [[3.4, 4], [2.8, 7], [2, 9]], [0.8, 10.3], [2.6, 1.8], { parts: 4 });
petal('petal_ru', [[4, 3.4], [6.9, 6.7], [9.4, 7.9]], [[6.4, 0.6], [8.8, 2.3], [11, 4.7]], [12.6, 8.4], [2.2, 0.4]);
petal('petal_r', [[4.4, 1.2], [8.2, 1.9], [11.8, 1.5]], [[4.4, -2.2], [7.9, -2.7], [11.8, -1.9]], [14.8, 0], [2.8, 1.4]);
petal('petal_rd', [[5, -1.4], [7.9, -2.7], [10.9, -4.4]], [[3.6, -4.6], [6.4, -6.9], [9.9, -7.6]], [13.4, -7], [2.2, 0.2]);
petal('petal_b', [[0.2, -5], [0.9, -8.4], [2.5, -10.7]], [[4.6, -4], [5.6, -7.1], [5.5, -10.1]], [4.7, -12.5], [2.8, 1]);
petal('petal_bl', [[-3.2, -4.4], [-3.8, -8], [-3.5, -10]], [[0.4, -5.4], [0.1, -8.6], [-1.2, -10.2]], [-3, -11.7], [2.4, 0.8], { parts: 4 });
petal('petal_l', [[-3.4, -2.2], [-5.2, -2.4], [-7.6, -3.1], [-9.5, -4.8], [-10.4, -6.6]], [[0.2, -5.2], [-2.1, -8.2], [-5.1, -9], [-8.1, -8.3]], [-10.6, -7.9], [1.2, -1.6], { parts: 6,
  teeth: [[-5.6, -2.6, -5.9, -4.5], [-7.7, -3.3, -7.2, -5], [-9.4, -4.9, -8.2, -5.9], [-3.4, -8.7, -3.2, -6.9], [-5.4, -8.9, -5.6, -7.1], [-7.5, -8.4, -7.8, -6.9]] });
petal('petal_lu', [[-4.2, -1.2], [-6.9, -0.3], [-8.4, 1.6], [-9.5, 3.9]], [[-2, 4.6], [-5.1, 6.1], [-8.1, 6.3]], [-11, 5.7], [1.2, -1.6], { parts: 6,
  teeth: [[-8.3, 6.1, -8.1, 4.5], [-6.4, 6.1, -6.1, 4.4], [-4.5, 5.8, -4.4, 4.1], [-9, 3, -7.4, 3.1], [-8, 1, -6.4, 1.5], [-6.5, -0.4, -5.6, 0.8]] });
petal('petal_top', [[0.8, 3.4], [0.1, 5.6], [0.4, 8], [1.8, 10.5]], [[6.2, -0.6], [7.6, 1.6], [7.4, 4.2], [5.9, 7.2], [3.8, 10.4]], [3, 13], [1, -1.8], { w: 1, parts: 6,
  teeth: [[0.5, 5.9, 2.3, 6.2], [0.7, 8, 2.5, 7.7], [1.8, 10, 3, 9], [4.7, 8.8, 3.6, 7.6], [6, 6.6, 4.2, 5.8], [7, 4.2, 5.2, 3.9]] });
// ---- eyeball (two turned lumps: its outline has sixteen sides), pupil and slit in front of it, a flat cup behind
const c0 = k(EYE);
m.ball('eye', 'body', c0, [15, 15, 15], ball, { cut: 4 });
m.ball('eye2', 'body', c0, [15, 15, 14], ball, { cut: 4 });
{ // the second lump is turned about the line of sight
  const R = fromAngles([0, 0, 22.5]), turn = v => R.map(r => dot(r, v));
  for (const n of Object.keys(m.map).filter(n => /^eye2(_e\d+)?$/.test(n))) { const e = m.map[n], cols = [0, 1, 2].map(j => turn(e.Q.map(r => r[j]))); e.P = add(c0, turn(sub(e.P, c0))); e.Q = [0, 1, 2].map(i => cols.map(q => q[i])); }
  m.map.eye2.bone.rot = [0, 0, 22.5];
}
const F = EYE[2] - 5;
// the pupil bends back with the ball: its upper and lower end lie on the sloping surface
const onBall = (x, y, out) => k(E(x, y, F + 0.6 * Math.max(0, Math.abs(y) - 2, Math.abs(x) - 2.2) - out));
[[[-0.2, -3.6], [-1.6, -2.9], [-2.6, -1.4], [-2.95, 0.4], [-2.7, 2], [-2.05, 3.1]], [[-0.2, -3.6], [0.35, -2.2], [0.3, -0.6], [-0.3, 1], [-1.1, 2.4], [-2.05, 3.1]]].forEach((side, i) => m.taper('pupil_' + 'ab'[i], 'body', side.map(([x, y]) => onBall(x, y, 0.24)), [0.75 * K, 0.4], [0.7 * K, 0.4], pupil, { ref: [0, 0, -1], parts: 8 }));
m.taper('pupil_c', 'body', [onBall(-1.28, -0.3, 0.3), onBall(-1, -1.6, 0.3), onBall(-0.5, -3, 0.3)], [2.45 * K, 0.4], [1 * K, 0.4], pupil, { ref: [0, 0, -1], parts: 5 });
m.taper('pupil_d', 'body', [onBall(-1.28, -0.3, 0.3), onBall(-1.6, 1.2, 0.3), onBall(-2, 2.6, 0.3)], [2.45 * K, 0.4], [1 * K, 0.4], pupil, { ref: [0, 0, -1], parts: 5 });
m.taper('slit', 'body', [onBall(-2, 1.6, 0.6), onBall(-1.4, -0.3, 0.6), onBall(-0.6, -2.2, 0.6)], [0.6 * K, 0.5], [0.55 * K, 0.5], slit, { ref: [0, 0, -1], parts: 3 });
// a round calyx behind the ball, with the stub of a stem
m.ball('cup', 'body', k(V(-1.6, 0.2, 2.7)), [11, 11, 7], cup, { cut: 3 }); m.tilt('cup_b', 'body', k(V(-1.6, 0.2, 5.4)), [4, 4, 2], [0, 0, 0], rimM);
// ---- the petal that curls round the lower right of the eye, lies flat over it and bites into it; a stem holds it from behind
petal('bite', [[5.3, -0.6], [4.4, -2.1], [3.1, -4.1], [2.5, -6.2]], [[5.6, -0.4], [6.9, -2.6], [6.9, -4.6], [5.6, -6.8], [4, -7.7]], [2.5, -8.8], [F + 0.6, F - 0.9], { skin: biteM, fang: biteTooth, rims: [[biteEdge, 0.35], [biteRim, 0.45]], parts: 7, inset: 0.1,
  teeth: [[4.85, -2, 4.2, -0.5], [3.8, -3.2, 2.5, -2.1], [2.95, -4.7, 1.35, -3.9], [2.55, -6.4, 0.9, -5.9], [2.55, -7.9, 1, -7.5]] });
m.taper('stem', 'body', [k(E(5.5, -0.7, F + 0.6)), k(E(6.2, 0.4, F + 2.6)), k(E(5.4, 1, F + 5.4)), k(E(3.6, 0.8, F + 7.6))], [1 * K, 0.8 * K], [1.4 * K, 0.7 * K], rimM, { ref: [0, 0, -1], parts: 5 });

// ---- vines: a thin stem out of the tip of a petal, thorns left and right in turn. x, y from the middle of the eye, as in the picture
const pull = v => (Math.abs(v) > 12.4 ? Math.sign(v) * (12.4 + (Math.abs(v) - 12.4) * 0.42) : v), pullX = v => (Math.abs(v) > 13 ? Math.sign(v) * (13 + (Math.abs(v) - 13) * 0.7) : v);
const vines = [
  [[3, 12.6, -1.8], [1.8, 16, -2.6], [-0.6, 18.6, -2.4], [-3.8, 19.6, -1], [-7.4, 19.4, 1], [-10.8, 20.2, 2.4], [-13.4, 22.6, 2.2], [-15.2, 25, 0.8], [-14.8, 27.4, -0.6]],
  [[14.4, 0, 1.4], [16, 2.2, 2.6], [17.4, 5, 3.2], [17.2, 8.4, 2.6], [16.2, 11.6, 1.2], [16.4, 15.6, -0.2], [18, 19, -0.6], [20, 20.4, 0], [22, 18.6, 0.6]],
  [[4.8, -12.2, 1], [8, -14.4, 2.6], [11.8, -15.6, 3.2], [15.2, -14.6, 2.6], [18.8, -12.2, 1], [22.4, -9.6, -0.4], [25.8, -8.6, -0.8], [28.2, -9.8, 0], [29.2, -13, 1]],
  [[-10.4, -7.8, -1.6], [-10.8, -10.6, -2.6], [-10.2, -13.8, -3], [-8, -17, -2.2], [-4.6, -18.8, -0.6], [-1.6, -20.4, 1], [0.2, -23.4, 1.8], [0.6, -27, 1.4]],
  [[-10.8, 5.7, -1.6], [-13, 7, -2.8], [-15.8, 6, -3.2], [-18, 3.4, -2.4], [-19.2, 0.4, -0.8], [-20.4, -2.4, 0.8], [-22, -5, 1.6], [-24.4, -6, 1.2], [-26.8, -5.8, 0]],
].map(l => l.map(([x, y, z]) => E(pullX(x), pull(y), z)));
vines.forEach((pts, i) => {
  const T = 'tent_' + i;
  m.joint(T, 'body', k(pts[0]));
  const names = m.taper('vine_' + i, T, pts.map(k), 0.85 * K, 0.35 * K, vine, { ref: [0, 0, -1], parts: 12 });
  // a thorn is half a square on its corner, standing on the stem
  names.slice(0, -1).forEach((nm, j) => {
    const e = m.map[nm], d = [0, 1, 2].map(q => e.Q[q][1]), side = scl(norm(cross(d, [0, 0, 1])), j % 2 ? 1 : -1), b = add(e.P, scl(d, 0.8)), P = norm(add(side, d)), S = norm(sub(side, d)), n = 2;
    m._put(m._add(`thorn_${i}${'abcdefghijkl'[j]}`, T, add(b, scl(side, 0.2)), [0, 1, 2].map(q => [P[q], S[q], cross(P, S)[q]])), [-n / 2, -n / 2, 0], [n, n, 0], vine, { mask: (f, x, y) => x + (n - 1 - y) >= n - 1 });
  });
});

module.exports = { eye_with_teeth: m.done({ render: 'translucent' }) };
