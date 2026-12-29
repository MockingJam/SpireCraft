// Fat Gremlin (Act 1, Underdocks) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 22 units tall, 9 wide:
//   * a tan money sack as big as the gremlin itself (y 12.7-22): a heavy pear with a broad round bottom, one long even slope to
//     the tie, the open end flopping over to one side;
//   * a red rune on the front of the sack (an upright stroke crossed by an open angle);
//   * both long arms straight up, the hands with spread fingers on the sides of the sack;
//   * a coral-red body like a pear, widest low down (y 4), head and belly one mass, no neck; the round head askew;
//   * two mint-green horns that curl out, down and up again at the sides of the head, tapering evenly;
//   * two blank mint eyes, set wide and at different heights; the mouth a slanted leaf-shaped hole in the round face, black at the
//     upper left, dark red in the rest, small pointed teeth along the lower lip and tiny ones above;
//   * a slate-teal bandolier across the chest and round the back, on it a gold key, a chain of gold rings and a dark diamond;
//   * thin bent legs set wide apart, flat feet pointing outwards.
// All measures below are in units of the art grid; K model pixels make one unit (a small monster needs the finer pixels).
// Bones the animation moves (SpireMobModel.scripted): body, head, leg_l, leg_r. The arms carry the sack and are part of the body
// (hold_l / hold_r): the walk swings arm_l / arm_r by 45 degrees, which would pull the hands off the sack.
const { model, solid, mottle3, stripe3, sub, add, scl, dot, cross, norm, len } = require('../sculpt');
const K = 1.5, k = v => v.map(x => x * K), Y = (a, b) => [a * K, b * K];

const skin = solid(['#ff886a', '#f8785a', '#ed6b4f', '#e16046', '#cd543d'], { y: Y(1.5, 12.5), grad: 0.9, start: 0.6, paint: mottle3(0.35, 6, 3) });
const limb = solid(['#ff886a', '#f37558', '#e4684d', '#d65d45'], { y: Y(0, 15), grad: 0.8, start: 0.5, paint: mottle3(0.3, 5, 6) });
const cloth = solid(['#e2cf88', '#d6c27b', '#c9b470', '#baa565', '#a8955c'], { y: Y(12.7, 22), grad: 1, start: 0.4, paint: mottle3(0.45, 6, 7) });
const crease = solid(['#978550', '#8a7947'], { y: Y(16, 20) });
const tie = solid(['#85764a', '#6f6138'], { y: Y(18, 20) }), fold = solid(['#6b5f36', '#544a2b'], { y: Y(18, 22) });
const rune = solid(['#cf5054', '#bd4347', '#a5383d'], { y: Y(13, 17) });
const mint = solid(['#97ecbd', '#88ddb0', '#7dcaa0', '#74b490'], { y: Y(9.4, 12.6), grad: 2, start: 0.3 });
const eye = solid(['#93efbd', '#8be8b5'], { y: Y(8, 11), glow: true });
const maw = solid(['#0c0506', '#080304'], {}), deep = solid(['#45191a', '#3d1716'], {}), tongue = solid(['#8a3633', '#7c2f2d'], { y: Y(7, 9.5) }), tooth = solid(['#e0bfaa', '#cda894'], { y: Y(7, 10) });
const strap = solid(['#547380', '#456069', '#364c55', '#2a3b43'], { y: Y(4, 8), grad: 1.6, start: 0.8 }), gem = solid(['#4a6670', '#364c55'], { y: Y(3.3, 6) });
const gold = solid(['#e6d594', '#cdb978', '#a5935a'], { y: Y(2, 5), grad: 1.2, start: 0.4 });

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
/** A small square standing on its corner. */
const dia = (name, parent, L, u, y, side, mat, out) => { const h = side / 2 * Math.SQRT1_2; lay(name, parent, L, [u - h, y - h], [u + h, y + h], side, mat, out); };

// ---- the pear
const BODY = [[1.9, 3.6, -1.6, 1.7, 1], [2.7, 5.4, -2.4, 2.4, 1.4], [4.1, 6.2, -2.8, 2.7, 1.6], [6.1, 5.7, -2.55, 2.5, 1.5], [7.9, 4.8, -2.1, 2.1, 1.2]];
m.joint('body', null, k([0, 5, 0]));
loft('pear', 'body', BODY, skin, { lids: [1, 0] });
m.joint('strap', 'body', k([-0.15, 6, 0]));
hoop('band', 'strap', [6, 6.6, -2.95, 2.85, 1.6, -0.15], 0.7, 0.7, strap);
m.map.strap.bone.rot = [0, 0, -22];
// what hangs on it: the key, the chain of rings, the diamond
lay('key_c', 'body', BODY, [-2.35, 5.0], [-2.35, 4.5], 0.25, strap, 0.15);
for (const [i, a, b] of [[0, [-2.7, 4.2], [-2.7, 4.6]], [1, [-2, 4.2], [-2, 4.6]], [2, [-2.7, 4.65], [-2, 4.65]], [3, [-2.7, 4.12], [-2, 4.12]], [4, [-2.35, 4.1], [-2.35, 2.7]], [5, [-2.7, 3.2], [-2.35, 3.2]], [6, [-2.7, 2.8], [-2.35, 2.8]]]) lay('key_' + i, 'body', BODY, a, b, 0.27, gold, 0.2);
lay('cord', 'body', BODY, [0.35, 6], [0.35, 4.2], 0.22, strap, 0.12); lay('cord_b', 'body', BODY, [0.35, 4.2], [0.35, 2.4], 0.22, strap, 0.12);
[4.75, 4.15, 3.55, 2.95, 2.4].forEach((y, i) => { for (const s of [-1, 1]) lay('ring' + i + (s + 1), 'body', BODY, [0.35 + s * 0.17 - 0.2, y], [0.35 + s * 0.17 + 0.2, y], 0.42 - i * 0.02, gold, 0.24 + s * 0.01); lay('hole' + i, 'body', BODY, [0.25, y], [0.45, y], 0.17, gem, 0.3); });
lay('gem_c', 'body', BODY, [2.55, 6.7], [2.55, 5.3], 0.22, strap, 0.12); dia('gem_o', 'body', BODY, 2.55, 5.85, 0.52, gem, 0.2);
for (const s of [-1, 1]) for (const v of [-1, 1]) lay(`gem_${s + 1}${v + 1}`, 'body', BODY, [2.55 + s * 0.02, 4.4 + v * 0.85], [2.55 + s * 0.44, 4.4 + v * 0.06], 0.3, gem, 0.2);
[[0, 0.66], [0.36, 0.42], [-0.36, 0.42]].forEach(([d, s], i) => dia('gem_f' + i, 'body', BODY, 2.55, 4.4 + d, s, gem, 0.22 - i * 0.01));

// ---- the round head, askew, its face flat enough to carry the mouth in one piece
const HEAD = [[7.05, 4.0, -1.8, 1.7, 1.0], [7.65, 5.4, -2.6, 2.4, 0.95], [10.5, 6.2, -2.8, 2.7, 1.05], [11.4, 5.5, -2.35, 2.4, 1.4], [12.1, 3.9, -1.55, 1.7, 1.1], [12.4, 2.4, -0.9, 1, 0.7]].map(v => [...v, 0.2]);
m.joint('head', 'body', k([0, 7.2, 0]));
m.joint('skull', 'head', k([0.2, 9.6, 0]));
loft('dome', 'skull', HEAD, skin, { lids: [0, 1] });
const face = (n, a, b, w, mat, out) => lay(n, 'skull', HEAD, a, b, w, mat, out);
// the mouth: a leaf with pointed corners, black at the upper left, dark red in the rest, all of it on the one flat front slab
face('maw_r0', [-0.9, 8.2], [0.95, 8.2], 0.62, tongue, 0.22); face('maw_r1', [-1.55, 8.62], [-0.6, 8.18], 0.46, tongue, 0.24); face('maw_r2', [0.7, 8.22], [1.7, 8.6], 0.42, tongue, 0.25); face('maw_r3', [-1.1, 8.55], [1.3, 8.52], 0.5, tongue, 0.23);
face('maw_b0', [-1.75, 8.84], [-0.9, 8.93], 0.36, maw, 0.3); face('maw_b1', [-1.2, 8.86], [0.3, 8.86], 0.56, maw, 0.31); face('maw_b2', [0.2, 8.82], [1.1, 8.68], 0.34, deep, 0.29);
[[-1.45, 8.42], [-1.08, 8.06], [-0.62, 7.86], [-0.1, 7.82], [0.42, 7.84], [0.9, 7.96], [1.32, 8.22]].forEach(([u, y], i) => dia('tooth_' + i, 'skull', HEAD, u, y, 0.32, tooth, 0.4));
[[-1.35, 9.05], [-0.75, 9.18], [-0.1, 9.16], [0.55, 8.96], [1.1, 8.86]].forEach(([u, y], i) => dia('tooth_u' + i, 'skull', HEAD, u, y, 0.25, tooth, 0.4));
// blank eyes: a wide and a high plate crossed, so that their corners are cut
for (const [n, u, y, t] of [['eye_l', -1.38, 9.95, 0.12], ['eye_r', 1.38, 9.65, -0.1]]) { face(n, [u - 0.5, y - t], [u + 0.5, y + t], 0.5, eye, 0.2); face(n + 'b', [u - 0.32, y - t * 0.6], [u + 0.32, y + t * 0.6], 0.8, eye, 0.22); }
// horns: rooted high at the sides, thick all the way out and down, only the last upward piece runs to a point
for (const [n, s] of [['horn_l', -1], ['horn_r', 1]]) curl(n, 'skull', [[1.9, 11.1], [2.8, 11.3], [3.5, 10.75], [3.95, 9.9], [4.55, 9.5], [5.1, 9.95], [5.35, 11.2]].map(([x, y]) => [0.2 + s * x, y, 0.4]), 1.7, 0.2, mint, { parts: 11, ease: 1.9 });
m.map.skull.bone.rot = [0, 0, 10];

// ---- the sack: a broad round bottom, one slope up to the tie, the open end flopping over to +x
const SACK = [[12.6, 3, -1.4, 1.5, 0.9, 0.8], [13.0, 5.0, -2.3, 2.4, 1.45, 0.8], [13.7, 6.4, -2.9, 2.9, 1.75, 0.8], [15.1, 7, -3.1, 3.1, 1.9, 0.8], [16.35, 6.2, -2.75, 2.8, 1.7, 1.05], [17.7, 4.2, -1.85, 1.9, 1.2, 1.65], [19.2, 1.9, -0.9, 0.95, 0.55, 2.6]];
m.joint('sack', 'body', k([0.8, 13, 0]));
loft('bag', 'sack', SACK, cloth, { lids: [1, 0] });
for (const [i, a, b, c] of [[0, -0.45, -0.75, -1.1], [1, 0.1, 0.25, 0.3], [2, 0.5, 1.0, 1.35]]) { lay('crease' + i, 'sack', SACK, [a, 18.95], [b, 17.7], 0.2, crease, 0.12); lay('crease_b' + i, 'sack', SACK, [b, 17.75], [c, 16.5], 0.17, crease, 0.1); }
m.joint('neck', 'sack', k([2.6, 19.1, 0]));
hoop('tie', 'neck', [19.05, 2.2, -1.08, 1.12, 0.64, 2.6], 0.6, 0.45, tie); hoop('tie_b', 'neck', [19.3, 2.05, -1, 1.04, 0.6, 2.6], 0.5, 0.4, tie);
// the open end: broad overlapping flaps from the tie to the lip, a tall peak on the left, a long lip bent over to the right, dark inside
const flap = (n, a, b, w, ref, mat = cloth) => board(n, 'neck', a, b, [w, 0.6], mat, ref);
flap('flap_f0', [2.15, 19.1, -0.65], [3, 21.7, -0.75], 1.3, [0, 0, -1]); flap('flap_f1', [2.65, 19.05, -0.85], [3.55, 20.3, -1.05], 1.5, [0, 0, -1]); flap('flap_f2', [3, 18.95, -0.8], [4.85, 19.35, -1.0], 1.1, [0, 0, -1]);
flap('flap_l', [2, 19.1, 0.05], [2.95, 21.95, 0.05], 1.6, [-1, 0.3, 0]);
flap('flap_b0', [2.2, 19.1, 0.7], [3.25, 21.8, 0.8], 1.3, [0, 0, 1]); flap('flap_b1', [2.7, 19.05, 0.9], [4.5, 20.75, 1.1], 1.7, [0, 0, 1]); flap('flap_b2', [3, 18.95, 0.8], [5.4, 20.0, 0.95], 1.3, [0, 0, 1]);
flap('flap_u', [2.9, 18.75, 0.05], [4.95, 19.05, 0.05], 2.0, [0.1, -1, 0]);
flap('gape', [2.6, 19.4, 0.3], [4.3, 20.3, 0.45], 1.8, [0.4, -0.6, -0.7], fold); flap('gape_b', [2.6, 19.5, 0.1], [3.2, 21.2, 0.25], 1.1, [0, 0, -1], fold);
// the rune: three unbroken strokes, laid well clear of the cloth
const mark = (n, a, b, o = 0) => lay(n, 'sack', SACK, a, b, 0.32, rune, 0.45 + o);
mark('rune_0', [-0.78, 13.75], [-0.64, 15.2]); mark('rune_1', [-0.66, 15.0], [-0.52, 16.45], 0.02); mark('rune_2', [-0.54, 16.25], [-0.46, 16.95], 0.04);
mark('rune_3', [-1.6, 15.25], [0.35, 16.3], 0.06); mark('rune_4', [-1.62, 15.4], [-1.2, 14.95], 0.08); mark('rune_5', [-1.4, 15.12], [0.3, 13.95], 0.1);

// ---- arms: straight up at the sides, hands on the sack
for (const [n, sh, palm, tip, away] of [['hold_l', [[-2.4, 6.7, -0.5], [-3.3, 9.2, -1], [-3.45, 11.3, -1.3], [-2.35, 13.1, -1.5]], [-2.1, 13.3, -1.6], [-2.65, 14.7, -1.75], [-0.6, 0, 0.8]], ['hold_r', [[2.4, 6.7, -0.5], [3.6, 9.2, -1], [3.85, 11.3, -1.4], [3.55, 13.1, -1.8]], [3.45, 13.3, -1.8], [4, 14.7, -2], [0.7, 0, 0.7]]]) {
  m.joint(n, 'body', k(sh[0]));
  rod(n + '_arm', n, sh, 1.15, 0.85, limb);
  rod(n + '_palm', n, [sh[3], add(palm, [0, 0.5, 0])], 1.2, 1.3, limb, { parts: 1 });
  for (let i = -1; i < 2; i++) rod(n + '_f' + (i + 1), n, [add(palm, add(scl(away, i * 0.4), [0, 0.3, 0])), add(tip, add(scl(away, i * 1.05), [0, -Math.abs(i) * 0.3, 0]))], 0.62, 0.42, limb, { parts: 2 });
}

// ---- legs: hips wide apart, thin at the ankle, knees out, flat feet with three toes
for (const [n, s] of [['leg_l', -1], ['leg_r', 1]]) {
  m.joint(n, 'body', k([s * 1.6, 3, 0]));
  rod(n + '_a', n, [[s * 1.5, 3.1, 0.1], [s * 2.6, 2, -0.3], [s * 2.6, 0.5, 0.2]], 1.9, 0.85, limb, { parts: 5 });
  for (let i = -1; i < 2; i++) { const a = (s * 38 + i * 24) * Math.PI / 180, r = i ? 1.75 : 2; rod(n + '_t' + (i + 1), n, [[s * 2.6, 0.5, 0.35], [s * 2.6 + Math.sin(a) * r, 0.36, 0.35 - Math.cos(a) * r]], 0.95, 0.68, limb, { parts: 2 }); }
}

module.exports = { fat_gremlin: m.done() };
