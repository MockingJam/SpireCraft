// Sneaky Gremlin (Act 1, Underdocks) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 18 units tall, 19 wide:
//   * a tall egg-shaped head, nearly half of the height (y 9.4-17.6), thrust forward and toward the dagger, narrower at the jaw, no
//     neck to be seen;
//   * two big ringed slate-blue horns, smooth crescents that go out from the top of the head and hook down to a point;
//   * two glowing mint eyes, small half circles, cut off flat at the top, no brows; a crescent grin that rises to one side, black in
//     its first third and dark red in the rest, single sharp fangs growing from both lips;
//   * a dark red-brown scarf in two thick turns round the neck, one long end hanging down the front to the ground;
//   * a crystal dagger as long as the head is high, one long triangle, dark upper facet, held out to the front, disc guard;
//   * dusty rose hide, a plain barrel body, thin arms with big fists: the free one bent with the elbow out;
//   * a wide lunging stance: the leg under the dagger in front, broad feet with three round toes.
// All measures below are in units of the art grid; K model pixels make one unit (a small monster needs the finer pixels).
// Bones the animation moves (SpireMobModel.scripted): body, head, arm_l, arm_r, leg_l, leg_r. The strike swings arm_r: that is
// the dagger arm, which the art shows on the left of the picture (x < 0).
const { model, solid, mottle3, sub, add, scl, dot, cross, norm, len } = require('../sculpt');
const K = 1.5, k = v => v.map(x => x * K), Y = (a, b) => [a * K, b * K];

const hide = solid(['#d9788a', '#cb6a7c', '#bc6071', '#ad5767', '#9a4d5b'], { y: Y(2.8, 17.6), grad: 1.2, start: 0.5, paint: mottle3(0.35, 6, 3) });
const limb = solid(['#d37283', '#c46677', '#b45b6b', '#a05160'], { y: Y(0, 10), grad: 0.9, start: 0.5, paint: mottle3(0.3, 5, 6) });
const horn = solid(['#8fabbd', '#7c98aa', '#6e8a9b', '#607a8a'], { y: Y(13, 17.6), grad: 1.3, start: 0.5 });
const eye = solid(['#93efbd', '#8be8b5'], { y: Y(12, 14), glow: true });
const maw = solid(['#0e0606', '#080404'], {}), tongue = solid(['#883632', '#7f332e'], { y: Y(10, 13) }), tooth = solid(['#ead0bb', '#dcbfa9'], { y: Y(10, 13) });
const scarf = solid(['#7d3b21', '#67301b', '#542416', '#441b11'], { y: Y(6.5, 12), grad: 1.5, start: 0.6, paint: mottle3(0.5, 5, 5) }), wool = solid(['#5a2817', '#481e12'], { y: Y(0, 9) });
const tail = solid(['#6a311d', '#562616', '#451d12', '#37150d'], { y: Y(0, 9), grad: 1, start: 0.8, paint: mottle3(0.5, 3, 9) });
const crystal = solid(['#98c0c7', '#86adb4', '#779a9f'], { y: Y(5, 12), grad: 0.8, start: 0.4 }), shade = solid(['#688c91', '#5d7f82', '#527175'], { y: Y(5, 12), grad: 0.8, start: 0.5 });
const guard = solid(['#a9b594', '#8f9c7c', '#707d60'], { y: Y(4, 10) }), grip = solid(['#6d7a58', '#566246'], { y: Y(4, 8) });

const m = model();
/** Whole box sizes and the one inflate that together come nearest to the wanted sizes (weights: what matters most). */
const fit = (dims, weight = [1, 1, 1]) => {
  let best = null;
  for (let g = -0.42; g <= 0.2501; g += 0.01) { const size = dims.map(v => Math.max(1, Math.round(v - 2 * g))), err = dims.reduce((e, v, i) => e + weight[i] * Math.abs(size[i] + 2 * g - v), Math.abs(g) * 0.02); if (!best || err < best.err) best = { size, g: +g.toFixed(3), err }; }
  return best;
};
/** A box of (nearly) any size round C, its length along dir, its thickness along ref: [across, long, thick]. */
const slab = (name, parent, C, dir, ref, dims, mat, weight, extra = {}) => { const { size: [w, h, d], g } = fit(dims, weight), v = scl(norm(dir), h / 2); return m.bar(name, parent, sub(C, v), add(C, v), [w, d], mat, { ref, inflate: g, ...extra }); };
/** Corners of a level [y, width, front z, back z, corner cut, x]: a rectangle with its corners cut off at 45 degrees. */
const section = ([y, w, f, b, c, x = 0]) => { const a = w / 2; return [[-a + c, f], [a - c, f], [a, f + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, f + c]].map(([u, z]) => k([x + u, y, z])); };
/** A solid eight-sided slice of such a body between two heights (pixels), made of four boxes that cross each other. */
const slice = (name, parent, [, w, f, b, c, x = 0], y0, y1, inset, mat) => {
  const W = w * K - 2 * inset, D = (b - f) * K - 2 * inset, q = c * K - inset * 0.59, mid = [x * K, (y0 + y1) / 2, (f + b) / 2 * K], L = (W + D - 2 * q) * Math.SQRT1_2;
  [[W, D - 2 * q, 0], [W - 2 * q, D, 0], [q * Math.SQRT2, L, 45], [q * Math.SQRT2, L, -45]].forEach(([a, d, r], i) => { if (a < 0.4 || d < 0.4) return; const { size, g } = fit([a, y1 - y0, d], [1, 4, 1]); m.tilt(`${name}_c${i}`, parent, mid, size, [0, r, 0], mat, { inflate: g }); });
};
/** A round body in one skin: flat facets from level to level (bottom to top) over a solid core. A facet that narrows is laid out of
 *  boards in one plane: one down its middle and one along each slanting edge, so that every edge is the straight side of a board. */
const loft = (name, parent, L, mat, { lids = [0, 0], hollow } = {}) => {
  const S = L.map(section);
  // a board in the plane with normal n, its outer edge from A to B, `wide` pixels toward `inner`; its length is met exactly
  const plate = (nm, A, B, inner, n, least, most) => {
    const h = len(sub(B, A)), v = norm(sub(B, A)); let best = null;
    for (const N of [Math.floor(h), Math.ceil(h)]) { const g = (h - N) / 2; if (N < 1 || g < -0.42 || g > 0.3) continue; const w = Math.max(1, Math.min(Math.ceil(least - 2 * g - 0.02), Math.floor(most + 0.08 - 2 * g))), miss = Math.max(0, least - w - 2 * g) + 2 * Math.max(0, w + 2 * g - most); if (!best || miss < best.miss) best = { N, g, w, miss }; }
    if (!best || best.miss > 0.8) return;
    const { N, g, w } = best, d = Math.max(1, Math.round(1 - 2 * g)), C = add(add(scl(add(A, B), 0.5), scl(inner, w / 2 + g)), scl(n, -d / 2 - g)), U = scl(v, N / 2);
    m.bar(nm, parent, sub(C, U), add(C, U), [w, d], mat, { ref: n, inflate: +g.toFixed(3) });
  };
  for (let i = 0; i + 1 < L.length; i++) {
    for (let j = 0; j < 8; j++) {
      const [a0, a1, b0, b1] = [S[i][j], S[i][(j + 1) % 8], S[i + 1][j], S[i + 1][(j + 1) % 8]], e = norm(sub(a1, a0)), mid = sub(scl(add(b0, b1), 0.5), scl(add(a0, a1), 0.5)), s = dot(mid, e), up = sub(mid, scl(e, s)), n = cross(norm(up), e), la = len(sub(a1, a0)), lb = len(sub(b1, b0)), nm = `${name}_${i}${j}`;
      const lo = Math.max(0, dot(sub(b0, a0), e)), hi = Math.min(la, dot(sub(b1, a0), e)), narrow = hi - lo, wide = Math.max(la, lb);
      if (narrow > 0.3) plate(nm, add(a0, scl(e, lo)), add(add(a0, scl(e, lo)), up), e, n, narrow, narrow);
      if (wide - narrow < 0.25) continue;
      for (const [q, A, B, sg] of [['l', a0, b0, 1], ['r', a1, b1, -1]]) {
        const lean = Math.abs(dot(sub(B, A), e)); if (lean < 0.12) continue;
        const v = norm(sub(B, A)), inner = scl(norm(sub(e, scl(v, dot(e, v)))), sg), least = Math.min(wide * 0.75, lean + 0.35);
        // near a point the board would reach past the other edge: it ends where the facet is still as wide as the board
        const stop = Math.min(1, Math.max(0.35, (wide - least * 0.8) / Math.max(1e-6, wide - Math.min(la, lb)))), l = len(sub(B, A)), short = Math.min(0.25, least * lean / l * 0.5) / l;
        const [f, t] = la > lb ? [short, stop] : [1 - stop, 1 - short], P = x => add(A, scl(sub(B, A), x));
        if ((t - f) * l > 0.5) plate(nm + q, P(f), P(t), inner, n, least, wide * 0.9);
      }
    }
    if (!hollow) { const [p, q] = [L[i], L[i + 1]], g = x => (p[x] || 0) * 0.5 + (q[x] || 0) * 0.5; slice(name + '_k' + i, parent, [0, Math.min(p[1], q[1]), Math.max(p[2], q[2]), Math.min(p[3], q[3]), Math.max(p[4], q[4]), g(5)], p[0] * K + 0.3, Math.max(p[0] * K + 0.9, q[0] * K - 0.3), 0.6, mat); }
  }
  for (const up of [0, 1]) if (lids[up]) { const l = L[up ? L.length - 1 : 0], y = l[0] * K; slice(name + '_lid' + up, parent, l, up ? y - 0.8 : y, up ? y : y + 0.8, 0.05, mat); }
};
/** A band round such a section: eight straight bars, `thick` deep and `high` (units), their outer edges meeting in the corners. */
const hoop = (name, parent, level, thick, high, mat) => {
  const P = section(level);
  for (let j = 0; j < 8; j++) { const a = P[j], b = P[(j + 1) % 8], e = norm(sub(b, a)), n = cross([0, 1, 0], e); slab(name + j, parent, add(scl(add(a, b), 0.5), scl(n, -thick * K / 2)), e, [0, 1, 0], [thick * K, len(sub(b, a)), high * K], mat, [0.4, 3, 1]); }
};
/** A point on the front of such a body: u runs round it from the middle of its front (> 0 to the right), y upward. */
const at = (L, u, y) => {
  let i = 0; while (i + 2 < L.length && L[i + 1][0] < y) i++;
  const t = (y - L[i][0]) / (L[i + 1][0] - L[i][0]), g = j => (L[i][j] || 0) + ((L[i + 1][j] || 0) - (L[i][j] || 0)) * t, a = g(1) / 2 - g(4), s = Math.sign(u), o = Math.max(0, Math.abs(u) - a) * Math.SQRT1_2;
  return [k([g(5) + s * (Math.min(a, Math.abs(u)) + o), y, g(2) + o]), o ? [s * Math.SQRT1_2, 0, -Math.SQRT1_2] : [0, 0, -1]];
};
/** A flat strip lying on such a body from [u, y] to [u, y], w units wide, `out` pixels proud of it. */
const lay = (name, parent, L, a, b, w, mat, out = 0.1) => {
  const [A, na] = at(L, ...a), [B, nb] = at(L, ...b), v = sub(B, A), l = len(v), d = norm(v), n0 = norm(add(na, nb)), n = norm(sub(n0, scl(d, dot(n0, d)))), W = Math.max(1, Math.ceil(w * K - 0.05)), g = Math.max(-0.4, (w * K - W) / 2), N = Math.max(1, Math.round(l - 2 * g)), C = add(scl(add(A, B), 0.5), scl(n, out - 0.5 - g)), h = scl(d, N / 2);
  m.bar(name, parent, sub(C, h), add(C, h), [W, 1], mat, { ref: n, inflate: +g.toFixed(3) });
};
const rod = (name, parent, pts, w0, w1, mat, o) => m.taper(name, parent, pts.map(k), Array.isArray(w0) ? k(w0) : w0 * K, Array.isArray(w1) ? k(w1) : w1 * K, mat, o);
/** A board between two points with free widths [across, thick]. */
const board = (name, parent, a, b, [w, d], mat, ref, extra) => { const [A, B] = [k(a), k(b)]; return slab(name, parent, scl(add(A, B), 0.5), sub(B, A), ref, [w * K, len(sub(B, A)), d * K], mat, [1, 1.5, 1], extra); };
/** A horn: like m.taper, but the pieces are stepped along the curve by their own exact length, so that their corners meet on the outside of the bend. */
const curl = (name, parent, points, w0, w1, mat, { parts = 8, ease = 1, ...extra } = {}) => {
  const P = points.map(k), last = P.length - 1, fine = [], dist = [0];
  for (let i = 0; i < last; i++) for (let j = 0; j < 40; j++) { const t = j / 40, [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(last, i + 2)]]; fine.push([0, 1, 2].map(x => 0.5 * (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t * t + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t ** 3))); }
  fine.push(P[last]); for (let i = 1; i < fine.length; i++) dist.push(dist[i - 1] + len(sub(fine[i], fine[i - 1])));
  const total = dist[dist.length - 1], step = total / parts, W = s => (w0 + (w1 - w0) * Math.min(1, s / total) ** ease) * K;
  let pieces = [], bends = [];
  for (let pass = 0; pass < 8; pass++) {
    pieces = [];
    for (let i = 0; i < fine.length - 1 && pieces.length < parts + 3;) {
      const q = pieces.length, w = W(dist[i] + step / 2), whole = Math.max(1, Math.ceil(w - 0.05)), g = Math.max(-0.42, (w - whole) / 2), a = fine[i], o0 = q ? bends[q - 1] || 0 : 0, o1 = bends[q] || 0, N = Math.max(1, Math.round(Math.min(step, total - dist[i]) + o0 + o1 - 2 * g)), chord = Math.max(0.3, N + 2 * g - o0 - o1);
      let j = i + 1; while (j < fine.length - 1 && len(sub(fine[j], a)) < chord) j++;
      pieces.push({ a, b: fine[j], w: whole, g, N, o0, o1 }); i = j;
      if (total - dist[i] < 0.35) break;
    }
    bends = pieces.map((p, i) => { const q = pieces[i + 1]; if (!q) return 0; const c = Math.min(1, dot(norm(sub(p.b, p.a)), norm(sub(q.b, q.a)))); return (q.w / 2 + q.g) * Math.sqrt((1 - c) / (1 + c)); });
  }
  pieces.forEach(({ a, b, w, g, N, o0, o1 }, i) => { const v = norm(sub(b, a)), C = add(a, scl(v, (N + 2 * g) / 2 - o0)), h = scl(v, N / 2); m.bar(i ? name + '_' + i : name, parent, sub(C, h), add(C, h), [w, w], typeof mat === 'function' ? mat(i) : mat, { ref: [0, 0, 1], inflate: +g.toFixed(3), ...extra }); });
};

// ---- the barrel body
m.joint('body', null, k([0, 5, 0.4]));
loft('trunk', 'body', [[2.8, 4.2, -1.9, 2.2, 1.2], [3.5, 5.5, -2.45, 2.7, 1.5], [4.8, 5.9, -2.6, 2.9, 1.6], [6.6, 5.5, -2.4, 2.7, 1.5], [8.2, 4.5, -2.0, 2.1, 1.25], [10, 2.8, -1.4, 1.4, 0.8]].map(v => [...v, 0.1]), hide, { lids: [1, 0] });
// the scarf: two thick turns, low in front and high behind, and the hanging end
m.joint('wrap', 'body', k([-0.2, 8.9, -0.4]));
hoop('turn_a', 'wrap', [8.2, 6.0, -3.3, 2.55, 1.75, -0.2], 1.5, 1.2, scarf); hoop('turn_c', 'wrap', [8.9, 5.7, -3.15, 2.4, 1.65, -0.22], 1.3, 0.5, wool); hoop('turn_b', 'wrap', [9.6, 5.8, -3.2, 2.4, 1.68, -0.25], 1.4, 1.2, scarf);
m.map.wrap.bone.rot = [22, 0, -9];
// the long end: it narrows, bends a little and comes apart in three points
board('end_a', 'body', [1.95, 8.2, -3.05], [2.25, 4.4, -3.3], [1.75, 0.6], tail, [0, 0, -1]); board('end_b', 'body', [2.24, 4.7, -3.28], [2.15, 1.3, -3.05], [1.4, 0.55], tail, [0, 0, -1]);
rod('end_t0', 'body', [[1.7, 1.7, -3.08], [1.6, 0.05, -2.95]], [0.65, 0.5], [0.15, 0.3], tail, { parts: 3, ref: [0, 0, -1] }); rod('end_t1', 'body', [[2.2, 1.7, -3.08], [2.15, 0.5, -3.0]], [0.6, 0.5], [0.15, 0.3], tail, { parts: 2, ref: [0, 0, -1] }); rod('end_t2', 'body', [[2.65, 1.8, -3.08], [2.75, 0.9, -3.0]], [0.5, 0.5], [0.15, 0.3], tail, { parts: 2, ref: [0, 0, -1] });
rod('end_f', 'body', [[1.7, 7.9, -3.32], [2.0, 4.6, -3.58], [1.85, 1.2, -3.3]], [0.35, 0.3], [0.2, 0.2], wool, { parts: 4, ref: [0, 0, -1] });

// ---- the egg, over the dagger side and forward; the face is flat enough to carry eyes and mouth in one piece
const X = -1.3, Z = -2.6;
const EGG = [[9.35, 3.0, -1.8, 1.5, 0.9], [10.45, 4.75, -2.6, 2.3, 0.85], [13.6, 6.1, -2.8, 2.85, 1.1], [15.1, 5.75, -2.6, 2.7, 1.5], [16.4, 4.6, -2.0, 2.15, 1.3], [17.2, 3.0, -1.3, 1.4, 0.88], [17.6, 1.7, -0.7, 0.8, 0.5]].map(([y, w, f, b, c]) => [y, w, f + Z, b + Z, c, X]);
m.joint('head', 'body', k([-0.4, 9.8, -1]));
m.joint('egg', 'head', k([X, 12.5, Z]));
loft('skull', 'egg', EGG, hide, { lids: [0, 1] });
const face = (n, a, b, w, mat, out) => lay(n, 'egg', EGG, a, b, w, mat, out);
// eyes: half discs, flat on top, leaning to the middle, each in one plane
for (const [n, s] of [['eye_l', -1], ['eye_r', 1]]) { const p = (u, y) => [s * (1.17 + u), 13.05 + y + u * 0.18]; face(n, p(-0.48, 0.08), p(0.48, 0.08), 0.42, eye, 0.18); face(n + 'b', p(-0.42, -0.12), p(0.42, -0.12), 0.32, eye, 0.19); face(n + 'c', p(-0.3, -0.3), p(0.3, -0.3), 0.26, eye, 0.2); }
// the grin: a half moon, level above, sagging below, its far end drawn up to a point; black in the first third, dark red in the rest
face('grin_0', [-0.9, 11.64], [1.6, 11.74], 0.3, tongue, 0.12); face('grin_1', [-0.9, 11.35], [1.05, 11.4], 0.45, tongue, 0.13); face('grin_2', [-0.85, 11.02], [0.55, 11.02], 0.44, tongue, 0.14); face('grin_3', [0.35, 11.05], [1.52, 11.64], 0.32, tongue, 0.15);
face('grin_4', [-1.52, 11.56], [-0.55, 11.64], 0.36, maw, 0.17); face('grin_5', [-1.28, 11.3], [-0.6, 11.25], 0.44, maw, 0.18);
// fangs: small squares on their corners, half in the lip, so that a point shows; a gap between the rows
const fang = (i, u, y, a) => { const h = a / 2 * Math.SQRT1_2; face('fang_' + i, [u - h, y - h], [u + h, y + h], a, tooth, 0.26); };
[[-1.0, 11.8, 0.32], [0.2, 11.82, 0.36], [1.05, 11.84, 0.3], [-0.68, 10.92, 0.34], [-0.1, 10.84, 0.28], [0.48, 10.9, 0.34], [1.0, 11.2, 0.28]].forEach(([u, y, a], i) => fang(i, u, y, a));
// horns: smooth crescents, out from the top of the head and down to a point, their rings a shade darker
const ringed = solid(['#7f9bad', '#6e8a9c', '#607c8d', '#546e7d'], { y: Y(13, 17.6), grad: 1.3, start: 0.5 });
for (const [n, s] of [['horn_l', -1], ['horn_r', 1]]) curl(n, 'egg', [[1.6, 15.35], [3.0, 16.25], [4.4, 16.0], [5.2, 14.95], [5.05, 13.8]].map(([x, y]) => [X + s * x, y, Z + 0.2]), 2.05, 0.2, i => (i % 2 ? ringed : horn), { parts: 9, ease: 1.2 });
m.map.egg.bone.rot = [5, 0, -9];

// ---- the dagger arm, straight out to the front
const FIST = [-3.9, 6.2, -3.6], DIR = norm([-0.72, 0.33, -0.61]), pt = (t, s = 0) => FIST.map((v, i) => v + DIR[i] * t + UP[i] * s), UP = norm([0, 1, 0].map((v, i) => v - DIR[1] * DIR[i])), SIDE = cross(DIR, UP);
m.joint('arm_r', 'body', k([-2.3, 7.6, -0.6]));
rod('arm_r_up', 'arm_r', [[-1.9, 7.6, -0.5], [-3, 7.1, -1.9], FIST], 1.35, 1.1, limb, { parts: 4 });
// the fist: a palm with its corners cut, four knuckles side by side, each turned a little against the last
board('palm', 'arm_r', pt(-0.8), pt(0.8), [1.75, 1.2], limb, UP); board('palm_b', 'arm_r', pt(-0.8), pt(0.8), [1.2, 1.75], limb, UP);
for (let i = 0; i < 4; i++) { const t = -0.8 + i * 0.52, q = (i - 1.5) * 0.09; board('knuckle' + i, 'arm_r', add(pt(t - q, -0.62), scl(SIDE, -0.55)), add(pt(t + q, 0.62), scl(SIDE, -0.55)), [0.47, 0.95 - Math.abs(i - 1.5) * 0.12], limb, SIDE); }
board('grip', 'arm_r', pt(-1.7), pt(1.8), [0.8, 0.8], grip, UP);
for (const [i, a, b] of [[0, 3.8, 1.9], [1, 2.9, 2.9], [2, 1.9, 3.8]]) board('disc' + i, 'arm_r', pt(1.5 - i * 0.02), pt(1.9 + i * 0.02), [b, a], guard, UP);
// one long triangle: straight edges from the shoulders of the blade to one point, a dark facet above and a light one below. Each
// facet is a strip along the middle line and two boards along its edge, all of one thickness.
const T0 = 3.2, T1 = 10.6, half = t => 1.35 * (T1 - t) / (T1 - T0), when = h => T1 - h / 1.35 * (T1 - T0);
rod('blade_n', 'arm_r', [pt(1.8), pt(T0 + 0.1)], [0.9, 0.6], [2, 0.6], crystal, { parts: 3, ref: SIDE });
for (const [n, s, mat, g] of [['blade_a', -1, crystal, -0.15], ['blade_b', 1, shade, -0.12]]) {
  const w1 = (1 + 2 * g) / K, w2 = (2 + 2 * g) / K, bar = (q, a, b, w) => { const [A, B] = [k(a), k(b)], N = Math.max(1, Math.round(len(sub(B, A)) - 2 * g)), v = scl(norm(sub(B, A)), N / 2 + g); m.bar(n + q, 'arm_r', sub(add(A, v), scl(norm(v), N / 2)), add(add(A, v), scl(norm(v), N / 2)), [w, 1], mat, { ref: SIDE, inflate: g }); };
  bar('m', pt(T0, s * w1 / 2), pt(when(w1 * 0.9), s * w1 / 2), 1);
  const edge = (q, a, b, w, W) => { const e = t => pt(t, s * half(t)), c = norm(cross(sub(e(b), e(a)), SIDE)), i = scl(c, (dot(c, UP) * s > 0 ? -w : w) / 2); bar(q, add(e(a), i), add(e(b), i), W); };
  edge('e0', T0, when(w2 * 0.85), w2, 2); edge('e1', when(w2), when(w1 * 0.9), w1, 1);
}
rod('blade_t', 'arm_r', [pt(when(0.44)), pt(T1)], [0.84, 0.46], [0.1, 0.12], crystal, { parts: 5, ref: SIDE });

// ---- the free arm: elbow out, fist at the hip, air between it and the body
m.joint('arm_l', 'body', k([2.2, 9, 0.2]));
rod('arm_l_up', 'arm_l', [[1.7, 9, 0.1], [3.6, 8.6, 0.6], [4.6, 7.5, 0.5], [4.1, 5.9, -0.3]], 1.4, 1.05, limb, { parts: 7 });
board('palm_l', 'arm_l', [4.05, 6.15, -0.35], [3.85, 4.5, -0.6], [1.6, 1.3], limb, [0, 0, 1]); board('palm_m', 'arm_l', [4.05, 6.15, -0.35], [3.85, 4.5, -0.6], [1.15, 1.9], limb, [0, 0, 1]);
for (let i = 0; i < 4; i++) { const q = (i - 1.5) * 0.1; board('knuckle_l' + i, 'arm_l', [3.0 + Math.abs(i - 1.5) * 0.08, 5.95 - i * 0.44 - q, -0.95 - i * 0.03], [4.35, 5.9 - i * 0.44 + q, -1.1 - i * 0.03], [0.42, 0.95], limb, [0, 0, 1]); }

// ---- legs: a lunge, the leg under the dagger in front; broad feet with three round toes
for (const [n, hip, knee, foot, turnOut] of [['leg_l', [-1.7, 4.2, -0.1], [-2.7, 2.8, -0.9], [-2.8, 0.6, -0.6], -34], ['leg_r', [1.9, 4.2, 0.5], [2.9, 2.8, 0.6], [2.9, 0.6, 1], 16]]) {
  m.joint(n, 'body', k(hip));
  rod(n + '_a', n, [hip, knee, foot], 2.5, 1.35, limb, { parts: 5 });
  const dir = a => [Math.sin(a * Math.PI / 180), 0, -Math.cos(a * Math.PI / 180)], heel = [foot[0], 0.75, foot[2] + 0.35];
  rod(n + '_i', n, [add([foot[0], 1.5, foot[2] + 0.2], scl(dir(turnOut), 0.1)), add([foot[0], 0.75, foot[2] + 0.2], scl(dir(turnOut), 1.4))], [1.5, 1.2], [1.7, 0.8], limb, { parts: 2 });
  for (let i = -1; i < 2; i++) { const d = dir(turnOut + i * 28), r = i ? 2.25 : 2.5; rod(n + '_t' + (i + 1), n, [[heel[0], 0.62, heel[2]], [heel[0] + d[0] * r, 0.4, heel[2] + d[2] * r]], 0.95, 0.72, limb, { parts: 2 }); }
}

module.exports = { sneaky_gremlin: m.done() };
