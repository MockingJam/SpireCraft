// Hunter Killer (Act 2, Hive) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 32 px tall, 61 px long (seen about 70 degrees
// from the front):
//   * a long scarlet beast prowling low: the head hangs forward and down (z -24, y 19 - 29), the back line falls from the shoulders
//     (y 31) to the root of the tail (y 21), the tail drops to the ground behind;
//   * four big pointed back plates like roof tiles, each with a tip on the spine pointing back and a light rim; a darker row below them;
//   * a smooth helmet of a head: two horns swept back, a pink ear fin on each side, black slanted eyes, two tiny slits above each;
//   * a pair of huge chartreuse pincers curving out, down and in again, toothed on the inside; two small fangs;
//   * four narrow see-through wings, pale brown, lying back over the plates;
//   * long legs with three long curved ivory-green claws: one front leg raised, the other planted, one hind leg stretched back;
//   * a thick dull red tail, ribbed underneath, with a row of nine yellow spikes; a ribbed rosy belly.
// Bones the animation moves: body, head, wing_l/r, leg_fl/fr/bl/br, tail, tail_1.
const { model, solid, stripe3, mottle3, sub, add, scl, norm, cross, dot, len } = require('../sculpt');

const RED = ['#f4503c', '#e63a28', '#cc3122', '#a8281c', '#7e1d15'];
const plate = solid(RED, { y: [15, 31], grad: 1.7, start: 0.5, paint: mottle3(0.4, 6, 3) });
const low = solid(['#9a281c', '#7e1f16', '#631811'], { y: [14, 24], grad: 1.8, start: 0.4, paint: mottle3(0.3, 4, 5) });
const flesh = solid(['#b02c20', '#8c2218', '#681811'], { y: [12, 28], grad: 1.6, start: 0.5 });
const head = solid(RED, { y: [18, 30], grad: 2.2, start: 0.3, paint: mottle3(0.35, 5, 8) });
const horn = solid(['#f0604c', '#dc3c2a', '#b52c1e', '#8e2218'], { y: [26, 33], grad: -1.4, start: 2, paint: mottle3(0.3, 3, 2) });
const ear = solid(['#e07b6a', '#cf6456', '#b04a3c'], { y: [22, 30], grad: 1.4, start: 0.3 });
const leg = solid(['#f04c38', '#e03826', '#c42e20', '#9c251a'], { y: [3, 20], grad: 1.8, start: 0.4, paint: mottle3(0.45, 4, 6) });
const ribbed = solid(['#f04c38', '#e03826', '#c42e20', '#9c251a'], { y: [3, 20], grad: 1.8, start: 0.4, paint: [mottle3(0.3, 4, 6), stripe3('#8a2218', { at: p => p[1] - p[2] * 0.55, period: 2, width: 0.6, soft: 0.8, amount: 0.6, where: p => p[1] > 12.6 && p[1] < 16.4 })] });
const belly = solid(['#b8706a', '#a35d57', '#8f4a45', '#7a3d39'], { y: [10, 21], grad: 1.3, start: 0.3, paint: [mottle3(0.2, 5, 4), stripe3('#6a302c', { at: p => p[2], period: 3, width: 0.8, soft: 1, amount: 0.45 })] });
const tailMat = solid(['#c24438', '#aa382e', '#8f2e26', '#702520'], { y: [0, 21], grad: 0.6, start: 0.7, paint: [mottle3(0.3, 5, 7), stripe3('#7e2a21', { at: p => p[2] * 0.8 - p[1] * 0.7, period: 4, width: 0.9, soft: 1.4, amount: 0.25 })] });
const tailLow = solid(['#94524a', '#784038', '#5e2f2a'], { y: [0, 18], grad: 0.6, start: 0.7, paint: stripe3('#4e221d', { at: p => p[2] - p[1], period: 1.8, width: 0.5, amount: 0.7 }) });
const lime = solid(['#fbff86', '#eaf066', '#cdd34e', '#a9ae3a'], { y: [13, 21], grad: 1.4, start: 0.4, paint: mottle3(0.3, 3, 4) });
const claw = solid(['#ccd4a8', '#b0b98c', '#8f986e', '#6c7452'], { y: [0, 15], grad: 0.8, start: 0.8, paint: mottle3(0.3, 2, 4) });
const ink = solid(['#1a0f0d', '#0e0807'], { y: [18, 28] });
const wingMat = solid(['#f4b8a4', '#e8a08c', '#d88a78'], { y: [22, 32], alpha: 72, grad: 0.8, start: 0.4 });

const m = model();
/** A flat plate with any outline: pts are its corners in space (they must lie about in one plane), d = 0 or 1 thick; under = edges that end hidden under a rim bar. */
function plane(name, parent, pts, mat, face, d = 0, under = []) {
  const y = norm(sub(pts[1], pts[0])); let n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]))); if (dot(n, face) < 0) n = scl(n, -1);
  const x = cross(y, n), q = pts.map(p => [dot(sub(p, pts[0]), x), dot(sub(p, pts[0]), y)]), lo = [0, 1].map(k => Math.min(...q.map(v => v[k]))), hi = [0, 1].map(k => Math.max(...q.map(v => v[k])));
  const w = Math.ceil(hi[0] - lo[0]), mid = (lo[0] + hi[0]) / 2, a = add(add(pts[0], scl(x, mid)), scl(y, lo[1])), l = hi[1] - lo[1], N = Math.max(1, Math.ceil(l - 0.3));
  const inside = (u, v) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > v) !== (q[j][1] > v) && u < (q[j][0] - q[i][0]) * (v - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };
  const gap = (u, v) => Math.min(...under.map(i => { const [a, b] = [q[i], q[(i + 1) % q.length]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return Math.abs((b[0] - a[0]) * (v - a[1]) - (b[1] - a[1]) * (u - a[0])) / l; }), 9);
  const near = (u, v) => (under.length && gap(u, v) < 1.6 ? inside(u, v) && gap(u, v) > 0.8 : [[0, 0], [0.35, 0], [-0.35, 0], [0, 0.35], [0, -0.35]].some(([i, j]) => inside(u + i, v + j)));
  return m.bar(name, parent, a, add(a, scl(y, l)), [w, d], mat, { ref: n, mask: (f, px, py, W, H) => (f === 'north' || f === 'south') && near(mid + px + 0.5 - W / 2, lo[1] + (l - N) / 2 + H - py - 0.5) });
}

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
/** A round limb or body: rings [middle, radius or [across, up]] with eight smooth facets between each two. */
function tube(name, parent, rings, mat) {
  const ax = norm(sub(rings[rings.length - 1][0], rings[0][0])), p = norm(cross(ax, Math.abs(ax[2]) > 0.75 ? [0, 1, 0] : [0, 0, 1])), q = cross(ax, p), at = ([c, r], a) => add(c, add(scl(p, Math.cos(a) * (r[0] ?? r)), scl(q, Math.sin(a) * (r[1] ?? r))));
  rings.slice(1).forEach((R, i) => {
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, h = Math.PI / 8, [a0, a1, b0, b1] = [at(rings[i], a - h), at(rings[i], a + h), at(R, a - h), at(R, a + h)], A = scl(add(a0, a1), 0.5), B = scl(add(b0, b1), 0.5), v = norm(sub(B, A)), e = add(sub(b1, b0), sub(a1, a0)), mid = scl(add(A, B), 0.5);
      let n = norm(cross(v, e)); if (dot(n, sub(mid, scl(add(rings[i][0], R[0]), 0.5))) < 0) n = scl(n, -1);
      tile(`${name}${i}_${k}`, parent, mid, n, v, len(sub(B, A)) + 0.3, len(e) / 2 + 0.2, 0, mat);
    }
  });
}
/** A straight horn with clean edges: four thin rods that run together from the corners of its root (w thick) and one fine point. */
function spike(name, parent, a, b, w, mat) {
  const d = norm(sub(b, a)), p = norm(cross(d, [0, 0.3, 1])), q = cross(d, p), c = add(a, scl(sub(b, a), 0.72)), o = (w - 1.16) / 2;
  m.bar(name, parent, a, add(a, scl(sub(b, a), 0.3)), [Math.max(1, Math.round(w - 1)), Math.max(1, Math.round(w - 1))], mat, { ref: q });
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([i, j], k) => m.bar(name + '_o' + k, parent, add(a, add(scl(p, i * o), scl(q, j * o))), add(c, add(scl(p, i * 0.12), scl(q, j * 0.12))), [2, 2], mat, { ref: q, inflate: -0.42, over: 0.4 }));
  m.taper(name + '_tip', parent, [add(c, scl(d, -0.3)), b], 1.2, 0.25, mat, { parts: 4, ref: q });
}
/** A flat pointed leaf with straight edges: strips that run together from its root points, and one fine point (ref n = where its flat side looks). */
const leaf = (name, parent, roots, tip, n, w, mat) => {
  const mid = scl(roots.reduce(add), 1 / roots.length), c = add(mid, scl(sub(tip, mid), 0.74));
  roots.forEach((r, i) => m.bar(name + (i ? '_o' + i : ''), parent, r, add(c, scl(sub(r, mid), 0.12)), [Math.ceil(w), 1], mat, { ref: n, inflate: (w - Math.ceil(w)) / 2, over: 0.2 }));
  m.taper(name + '_tip', parent, [add(c, scl(sub(mid, tip), 0.05)), tip], [w + 0.3, 0.7], [0.3, 0.3], mat, { parts: 4, ref: n });
};

m.joint('body', null, [0, 15, 0]);
// ---- the trunk: a ridge under the plates, a deep ribbed belly
const spine = [[-13, 27.6], [-3, 28.2], [6, 26.6], [13, 23.6], [18, 21]];
for (let i = 0; i < 4; i++) {
  const [[z0, y0], [z1, y1]] = [spine[i], spine[i + 1]];
  m.bar('back_a' + i, 'body', [0, y0 - 3.6, z0], [0, y1 - 3.6, z1], [3, 4], flesh, { over: 0.4 }); m.bar('back_b' + i, 'body', [0, y0 - 6.4, z0], [0, y1 - 6.4, z1], [i === 3 ? 5 : 6, 5], flesh, { over: 0.4 });
  if (i > 0 && i < 3) m.bar('back_c' + i, 'body', [0, y0 - 9, z0], [0, y1 - 8.6, z1], [8, 5], flesh, { over: 0.4 });
}
// the belly and the underside of the neck: one smooth ribbed form
tube('belly', 'body', [[[0, 22.4, -16.5], [2.8, 2]], [[0, 20.9, -11.8], [3.4, 2.8]], [[0, 17.6, -7.4], [4.6, 5]], [[0, 15.9, -2.4], [5.2, 5.8]], [[0, 15.5, 3], [5.2, 5.4]], [[0, 16.4, 8.4], [4.4, 4.2]]], belly);
m.bar('rump', 'body', [0, 16.8, 6], [0, 16.6, 13], [6, 6], flesh);

// ---- back plates, front to back: ridge front, tip, lower corner, lower front (the right one; x is turned round for the left)
const tiles = [
  [[0, 28.8, -14], [0, 32.6, -3], [6.6, 21.6, -12], [5.4, 22.2, -16]],
  [[0, 30.2, -7], [0, 29.8, 6.6], [8.2, 20.4, -5.8], [6.4, 23, -11.8]],
  [[0, 28.9, 0.5], [0, 25.9, 14.4], [8.4, 18, 0.6], [7.2, 21.4, -4.8]],
  [[0, 26.4, 8.5], [0, 21.6, 21], [8, 15.4, 6.6], [7.3, 19.2, 0]],
];
const lowTiles = [[[5.9, 23.4, -13.4], [6.4, 21, -4.8], [6.1, 17.9, -11]], [[6.7, 21.6, -7], [7, 18.4, 2], [6.5, 16.3, -4.6]], [[7.1, 19.4, -1], [7.2, 16.4, 7.4], [6.6, 14, 1.8]]];
// Every plate is made of long strips that run beside its rear edge, from the ridge down to the lower corner, so that this edge is one
// clean line: a hairline rim, then bright red, darker towards the plate that lies over it
const tileMat = (at, u) => solid(RED, { y: [15, 31], grad: 1.5, start: 0.4, paint: [mottle3(0.3, 7, 3), p => { const d = dot(sub(p, at), u); return d < 0.9 ? { color: '#f4604a', t: 0.85 } : { color: '#8e2015', t: Math.max(0, Math.min(0.7, (d - 3) / 7)) }; }] });
for (const [side, s] of [['l', -1], ['r', 1]]) {
  tiles.forEach((t, i) => {
    const [A, B, C, D] = t.map(p => [p[0] * s, p[1], p[2]]), L = len(sub(C, B)), v = norm(sub(C, B));
    let n = norm(cross(sub(B, A), sub(C, B))); if (n[1] < 0) n = scl(n, -1);
    let u = cross(n, v); if (dot(u, sub(A, B)) < 0) u = scl(u, -1);
    const [vA, sA, vD, sD] = [dot(sub(A, B), v), dot(sub(A, B), u), dot(sub(D, B), v), dot(sub(D, B), u)], mat = tileMat(B, u);
    plane(`plate${i}_${side}`, 'body', [A, B, C, D], mat, [s, 1, 0], 1, [1, 2]);
    for (let k = 0; k < 3; k++) {
      const w = 2.6, s0 = k * w, s1 = s0 + w, from = Math.max(0, vA * s0 / sA, vA * Math.min(1, s1 / sA)), to = Math.min(...[s0, s1].map(x => L + (vD - L) * Math.min(1, x / sD)));
      if (s0 > sA || to - from < 2) continue;
      tile(`strip${i}_${k}_${side}`, 'body', add(B, add(scl(v, (from + to) / 2), scl(u, s0 + w / 2))), n, v, to - from, w, 0.55 - k * 0.015, mat);
    }
    const e = norm(sub(D, C)); let inn = cross(n, e); if (dot(inn, sub(B, C)) < 0) inn = scl(inn, -1);
    tile(`edge${i}_${side}`, 'body', add(add(scl(add(C, D), 0.5), scl(e, -0.3)), scl(inn, 0.8)), n, e, len(sub(D, C)) - 2, 1.6, 0.58, mat);
  });
  // the ridge between the two halves of a plate
  if (s > 0) tiles.forEach((t, i) => m.bar('ridge' + i, 'body', add(t[0], [0, -0.35, 0]), add(t[1], [0, -0.3, 0]), [2, 1], plate, { ref: [0, 1, 0] }));
  // the dark points below them: a triangle with a straight slab along each lower edge
  lowTiles.forEach((t, i) => {
    const [P, Q, T] = t.map(p => [p[0] * s, p[1], p[2]]);
    plane(`tile${i}_${side}`, 'body', [P, Q, T], low, [s, 0, 0], 1, [1, 2]);
    let n = norm(cross(sub(Q, P), sub(T, P))); if (n[0] * s < 0) n = scl(n, -1);
    const angle = Math.acos(dot(norm(sub(P, T)), norm(sub(Q, T)))), back = 1.7 / Math.tan(angle);
    [[P, Q], [Q, P]].forEach(([a, other], k) => { const e = norm(sub(a, T)); let inn = cross(n, e); if (dot(inn, sub(other, T)) < 0) inn = scl(inn, -1); tile(`tile${i}_e${k}_${side}`, 'body', add(add(scl(add(a, T), 0.5), scl(e, back / 2)), scl(inn, 0.85)), n, e, len(sub(a, T)) - back, 1.7, 0.55 + k * 0.01, low); });
  });
}

// ---- neck and head
m.bar('neck', 'body', [0, 24.4, -16], [0, 24.4, -8], [7, 5], plate);
m.joint('head', 'body', [0, 24.5, -14.5]);
// a smooth egg of a helmet; its eight open corners are closed by three-cornered facets
const H = [0, 23.4, -19.6], HS = [9, 10, 11], HN = 3;
m.ball('skull', 'head', H, HS, head, { cut: HN });
{
  let k = 0;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    const q = [sx, sy, sz], N = norm(q), V = [0, 1, 2].map(i => add(H, q.map((v, j) => v * (HS[j] / 2 - (i === j ? 0 : HN))))), mid = scl(add(add(V[0], V[1]), V[2]), 1 / 3);
    for (let i = 0; i < 3; i++) { const a = V[i], b = V[(i + 1) % 3], half = scl(add(a, b), 0.5), d = scl(norm(sub(b, a)), 1.35), o = add(add(half, scl(norm(sub(mid, half)), 1)), scl(N, -1.08 - i * 0.04)); m.bar('skull_c' + k++, 'skull', sub(o, d), add(o, d), [2, 2], head, { ref: N }); }
  }
}
m.taper('snout', 'head', [[0, 22, -23.5], [0, 18.6, -22.8]], 4.2, 3, head, { parts: 4 });
// long slanted almond eyes, the outer end high; above each two small slits lying the same way
const bevel = norm([-1, 0, -1]), slant = add(scl(norm([-1, 0, 1]), 0.76), [0, 0.65, 0]);
oval('eye_l', 'head', [-3.05, 22.5, -23.55], bevel, slant, 4.1, 1.7, 0.12, ink);
tile('dot0_l', 'head', [-1.05, 24.1, -25.1], [0, 0, -1], [-0.72, 0.7, 0], 1.5, 0.5, 0.12, ink); tile('dot1_l', 'head', [-1.45, 26.2, -24.3], [0, 0.7, -0.7], [-0.72, 0.5, 0.5], 1.5, 0.5, 0.12, ink);
// horns swept back, a pink pointed ear on each side
spike('horn_l', 'head', [-2.6, 26.6, -20.9], [-3.5, 33.6, -15], 3.1, horn);
leaf('ear_l', 'head', [[-4.2, 23.2, -16.8], [-4.3, 24.4, -17], [-4.4, 25.6, -17.2]], [-7.2, 30, -12.2], [-1, 0.25, -0.35], 1.5, ear);
m.taper('fang_l', 'head', [[-1.5, 19.4, -23.9], [-1.8, 18.2, -24.5], [-1.3, 17.2, -24.5]], 1.3, 0.4, lime, { parts: 3 });
// the pincers: out, forward, down and in again, two hooks with a gap between their points
const hook = [[-2.6, 19.8, -22.4], [-5.8, 20.6, -25.4], [-8, 19.2, -28.2], [-7.6, 16.4, -30.2], [-5.2, 14.9, -31], [-2.7, 15.8, -31.2]];
m.taper('pincer_l', 'head', hook, 2.1, 0.5, lime, { parts: 7, ease: 1.5 });
// teeth: small points on the inner edge
[[2, 0.2], [2, 0.85], [3, 0.55], [4, 0.15]].forEach(([k, t], i) => {
  const along = norm(sub(hook[k + 1], hook[k])), p = add(hook[k], scl(sub(hook[k + 1], hook[k]), t)), c = sub([-2.6, 18, -28.4], p), inn = norm(sub(c, scl(along, dot(c, along))));
  m.taper(`tooth${i}_l`, 'head', [add(p, scl(inn, 0.3)), add(p, scl(inn, 1.8))], 1, 0.3, lime, { parts: 3, ref: along });
});

// ---- wings: smooth glass blades lying back, a point at the root, widest beyond the middle, running out in a point: two thin strips with
// straight edges that spread and close again
m.joint('wing_l', 'body', [-3, 26.6, 0]);
[['a', [-2.6, 27, -0.5], [-12.6, 30.2, 20.5], 4.4], ['b', [-4, 24, 3], [-13.2, 25, 22.5], 4]].forEach(([k, a, b, wide]) => {
  const v = sub(b, a), d = norm(v), f = [-0.6, 0.8, 0], n = norm(sub(f, scl(d, dot(f, d)))), side = cross(n, d), M = add(a, scl(v, 0.58)), end = add(a, scl(v, 0.95)), E = (wide - 2.16) / 2;
  for (const q of [1, -1]) {
    const o = scl(n, q * 0.1), far = add(M, add(scl(side, q * E), o));
    [[add(a, o), far], [far, add(end, o)]].forEach(([p, r], i) => m.bar(`wing_${k}${q > 0 ? i : i + 2}_l`, 'wing_l', p, r, [3, 1], wingMat, { ref: n, inflate: -0.42, over: 0.6 }));
  }
  tile(`wing_${k}_tip_l`, 'wing_l', end, n, add(d, side), 1.16, 1.16, 0.08, wingMat);
});

// ---- legs. Three long curved claws from the front of a foot at p; reach = how far they go forward, drop = down
const claws = (n, bone, p, reach, drop, rise = 0.6) => [-1, 0, 1].forEach(k => {
  const r = reach * (k ? 0.88 : 1), x = p[0] + k * 1.1, X = p[0] + k * 2;
  m.taper(`${n}_claw${k + 1}`, bone, [[x, p[1], p[2] + 0.6], [X, p[1] + rise, p[2] - r * 0.55], [X, p[1] - drop * 0.35, p[2] - r * 0.92], [X, p[1] - drop, p[2] - r]], [1.4, 1.5], 0.4, claw, { parts: 5, ease: 1.2 });
});
// right front: raised, a ribbed ring above the elbow, a pointed elbow blade, the forearm level
m.joint('leg_fr', 'body', [5.4, 18.4, -2]);
tube('fr_up', 'leg_fr', [[[5.6, 19, -2.8], [2, 2.6]], [[6, 15.2, -0.6], [2, 2.4]], [[6.4, 11.6, 1.6], [1.9, 2.2]]], ribbed);
tube('fr_fore', 'leg_fr', [[[6.4, 11.4, 3.8], 0.8], [[6.4, 11.4, 2.4], [1.9, 2.3]], [[6.3, 11.8, -2.6], [1.7, 1.9]], [[6.2, 12.2, -7.6], [1.5, 1.3]]], leg);
spike('fr_spike', 'leg_fr', [6.4, 11.6, 1], [6.6, 9.2, 6.6], 3.4, leg);
claws('fr', 'leg_fr', [6.2, 12.2, -7.4], 7.6, 2.4, 1.4);
/** A flat foot from the ankle to the toes. */
const foot = (n, bone, a, b) => m.taper(n, bone, [a, b], [3.4, 2.8], [3.4, 1.8], leg, { parts: 3 });
// left front: planted
m.joint('leg_fl', 'body', [-5.4, 18, -5]);
tube('fl_up', 'leg_fl', [[[-5.3, 19, -5.6], [2, 2.6]], [[-6.2, 11.8, -2.8], [1.9, 2.1]]], leg);
tube('fl_fore', 'leg_fl', [[[-6.2, 13.4, -1.6], 0.9], [[-6.2, 12.4, -2.6], [1.9, 2.1]], [[-6.3, 8.2, -6.2], [1.8, 1.9]], [[-6.4, 4.1, -9.4], [1.6, 1.4]]], leg); spike('fl_spike', 'leg_fl', [-6.2, 12.2, -3], [-6.3, 11.2, 1.6], 3, leg);
foot('fl_foot', 'leg_fl', [-6.4, 4.2, -8.4], [-6.4, 3.7, -12]); m.taper('fl_spur', 'leg_fl', [[-6.4, 4, -8.8], [-6.4, 3.4, -6.6]], 1.6, 0.5, claw, { parts: 3 });
claws('fl', 'leg_fl', [-6.4, 3.8, -11.4], 6.8, 3.2);
// the thigh of both hind legs is a pointed blade, broad under the plates
const thigh = (n, bone, s) => { tube(n, bone, [[[s * 5.8, 17.8, 7.2], [1.7, 3.3]], [[s * 6.3, 13.4, 7.5], [1.7, 3]], [[s * 6.8, 9.6, 7.8], [1.2, 1.8]], [[s * 7, 6.4, 8], [0.4, 0.3]]], leg); };
// right hind: stretched back, knee high
m.joint('leg_br', 'body', [5.4, 16, 7]);
thigh('br_blade', 'leg_br', 1);
tube('br_knee', 'leg_br', [[[6, 11, 8.4], [1.6, 2.4]], [[6.1, 13.4, 15], [1.8, 1.9]], [[6.1, 13.8, 16.4], 0.7]], leg);
tube('br_shin', 'leg_br', [[[6.1, 13.6, 13], 0.8], [[6.1, 13.5, 14.4], [1.8, 2]], [[6.2, 11.7, 19.4], [1.7, 1.9]], [[6.2, 7.6, 24.2], [1.5, 1.6]]], leg);
m.taper('br_foot', 'leg_br', [[6.2, 8, 25], [6.2, 5, 20.6]], [3.4, 3.4], [3.2, 2.2], leg, { parts: 4 }); m.taper('br_spur', 'leg_br', [[6.2, 7.4, 24.6], [6.2, 6, 26.8]], 1.6, 0.5, claw, { parts: 3 });
claws('br', 'leg_br', [6.2, 5, 21], 6, 4.8, -0.6);
// left hind: under the body
m.joint('leg_bl', 'body', [-5.4, 16, 7]);
thigh('bl_blade', 'leg_bl', -1);
tube('bl_shin', 'leg_bl', [[[-6, 13, 9.4], [1.7, 2.4]], [[-6.3, 9, 9.8], [1.7, 2]], [[-6.4, 4.4, 8.8], [1.6, 1.6]]], leg);
foot('bl_foot', 'leg_bl', [-6.4, 4.4, 9.8], [-6.4, 3.9, 5.4]); m.taper('bl_spur', 'leg_bl', [[-6.4, 4.2, 9.4], [-6.4, 3.4, 11.8]], 1.6, 0.5, claw, { parts: 3 });
claws('bl', 'leg_bl', [-6.4, 4, 6], 6.4, 3.4);

// ---- the tail
m.joint('tail', 'body', [0, 18, 12]);
m.joint('tail_1', 'tail', [0, 15.8, 24.6]);
const tail = [[0, 18, 11.5], [0, 17.2, 18.5], [0, 15.6, 24.6], [0, 12.6, 28.8], [0, 8.8, 30.6], [0, 4.6, 30.2], [0, 1, 28.8]], tw = [[6, 6], [5, 5], [5, 4], [4, 4], [3, 3], [2, 2]];
for (let i = 0; i < 6; i++) {
  const [a, b] = [tail[i], tail[i + 1]], bone = i < 2 ? 'tail' : 'tail_1', v = norm(sub(b, a)), inner = [0, -Math.abs(v[2]), -Math.abs(v[1])], shift = scl(norm(inner), tw[i][1] / 2);
  if (i === 5) { m.taper('tail_tip', bone, [a, b], 2.8, 0.7, tailMat, { parts: 3 }); break; }
  m.bar('tail_s' + i, bone, a, b, tw[i], tailMat, { ref: inner, over: 0.7 }); m.bar('tail_u' + i, bone, add(a, shift), add(b, shift), [Math.max(1, tw[i][0] - 2), 1], tailLow, { ref: inner, over: 0.4 });
}
[[20.4, 19.8, 0.4], [23, 18.9, 0.5], [25.6, 17.7, 0.6], [28, 16, 0.75], [30.6, 13.4, 1], [32.2, 10.4, 1.3], [32, 7, 1.6], [31.2, 4.4, 1.7], [30, 2.2, 1.8]].forEach(([z, y, g], i) => {
  const o = [0, Math.cos(g), Math.sin(g)], p = [0, y, z], bone = i < 2 ? 'tail' : 'tail_1';
  // a cone leaning back
  const lean = norm(add(o, [0, 0.5 * -Math.sin(g), 0.5 * Math.cos(g)])), big = i > 0 && i < 7 ? 1 : 0.75;
  m.taper('thorn' + i, bone, [add(p, scl(lean, -0.7)), add(p, scl(lean, 1.9 * big))], 1.7 * big, 0.3, lime, { parts: 4 });
});

m.mirror(/^((eye|horn|ear|fang|pincer|tooth\d)_l(_\w+)?|dot\d_l|wing_l)$/, s => s.replace(/_l(?=_|\d|$)/, '_r'));

module.exports = { hunter_killer: m.done({ render: 'translucent' }) };
