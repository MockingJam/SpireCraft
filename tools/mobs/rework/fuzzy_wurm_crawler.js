// Fuzzy Wurm Crawler (Act 1, Overgrowth) - rebuilt from the STS2 art, 2026-12-28/29. Read off the art at 19 px tall, 31.6 px long:
//   * a round gaping mouth, 10 px across, tipped up at the sky and the viewer: an orange hoop of a lip, dark wine-red inside, a
//     full ring of small pointed teeth, the five along the lower lip big;
//   * a bare peach neck under it, creased into rings, that curves down to the ground and back under the fur;
//   * a pale lilac tuft: one smooth crest swept forward over the mouth, running out to a point, two wisps curling up;
//   * a big haystack of purple fur behind, as high as the head, falling away to the back in big pointed locks;
//   * four slim curved pale green quills, two on each side, one high and one low, pointed at both ends.
// The art is seen from about yaw -50: across = 14.8 + 0.64 x + 0.77 z.
// Bones the animation moves (SpireMobModel.wurm): body_3 (root), body_2, body_1, head, hair.
const { model, solid, fade3, mottle3, noise3, add, sub, scl, dot, cross, norm, len, basis } = require('../sculpt');

// fur: long streaks running down and back
const strands = (k, seed) => p => (noise3([p[0] * 2, (p[1] + p[2] * 0.6) * 1.5, (p[2] - p[1]) * 0.4], 3, seed) - 0.5) * 2 * k;
const pocket = fade3('#7c628a', { at: p => p[2] + Math.max(0, Math.abs(p[0]) - 6) * 1.5, from: -1.5, to: -4, amount: 0.7 });
const fur = solid(['#bd9cd8', '#ac8cc6', '#967aae', '#866b98'], { y: [0, 17], grad: 1.5, start: 0.8, paint: [strands(0.5, 3), mottle3(0.4, 6, 2), pocket] });
const lockM = solid(['#c2a2de', '#b294cc', '#9c80b4', '#8a709e'], { y: [0, 17], grad: 1.5, start: 0.7, paint: strands(0.6, 5) });
const fringeM = solid(['#9c82ab', '#8d749c', '#7c6488'], { y: [1, 12], grad: 1.4, start: 0.4, paint: strands(0.6, 6) });
const tuft = solid(['#e6c6fc', '#d8b6f0', '#c4a2de', '#ac8ec4'], { y: [12.2, 18.4], grad: 2.8, start: 0.1, paint: strands(0.5, 9) });
const skin = solid(['#dcaa8a', '#daa686', '#d49e7e', '#c89272'], { y: [0, 8], grad: 1, start: 0.3, paint: [mottle3(0.3, 4, 4), fade3('#cc7455', { at: p => p[1] - p[2] * 0.2, from: 7, to: 8.8, amount: 0.9 })] });
const fold = solid(['#a87c60', '#9c7055'], { y: [0, 8], grad: 1 });
const lip = solid(['#e8896a', '#dc7a5a', '#cf6e4f', '#c2623f'], { y: [6, 15], grad: 1, start: 0.4, paint: [mottle3(0.6, 2.2, 6), (p, n) => (n[1] < 0 ? { color: '#c86e50', t: Math.min(0.9, -n[1] * 2) } : 0)] });
const tooth = solid(['#ffeaae', '#f8da94', '#eac67c'], { y: [6, 15], grad: 1 });
const quill = solid(['#ecedd2', '#dcdebe', '#ccd0ae', '#b2b996'], { y: [3, 16], grad: 1.2, start: 0.3 });
const quillFar = solid(['#a4b484', '#90a270', '#7c8e5e', '#68784e'], { y: [3, 11], grad: 1.2, start: 0.5 });

const C = [0, 10, -7.6], TILT = 42 * Math.PI / 180, N = [0, Math.sin(TILT), -Math.cos(TILT)], UP = [0, Math.cos(TILT), Math.sin(TILT)];
const maw = solid(['#4a1f20', '#3f1a1b', '#2c1012'], { y: [6, 15], paint: p => ({ color: '#180808', t: Math.max(0, 0.9 - Math.hypot(p[0], p[1] - C[1] + 0.6, p[2] - C[2]) / 4) }) });

const m = model();
/**
 * A smooth surface: rows of points (cross-sections), over every facet between two rows a slab whose outer face lies on it. wide:
 * 0 = as wide as the narrower end (no corner stands out), 1 = as the wider end (no gap). close: the row is a ring.
 */
const hull = (name, parent, rows, mat, { t = 2, over = 0.3, wide = 0.85, close = false, skip = () => false } = {}) => rows.slice(1).forEach((R1, i) => {
  const R0 = rows[i], n = R0.length, mid = scl([...R0, ...R1].reduce(add), 1 / n / 2);
  for (let j = 0; j < n - (close ? 0 : 1); j++) {
    if (skip(j)) continue;
    const e = (j + 1) % n, A = scl(add(R0[j], R0[e]), 0.5), B = scl(add(R1[j], R1[e]), 0.5), y = norm(sub(B, A)), flat = v => sub(v, scl(y, dot(v, y))), a0 = flat(sub(R0[e], R0[j])), a1 = flat(sub(R1[e], R1[j]));
    let z = norm(cross(y, add(a0, a1))); if (dot(z, sub(scl(add(A, B), 0.5), mid)) < 0) z = scl(z, -1);
    const x = cross(y, z), w = Math.min(len(a0), len(a1)) * (1 - wide) + Math.max(len(a0), len(a1)) * wide + 0.1, W = Math.max(1, Math.ceil(w - 0.05)), g = Math.max(-0.42, (w - W) / 2), l = len(sub(B, A)), N = Math.max(1, Math.round(l + 2 * over - 2 * g));
    m._put(m._add(`${name}${i}${'abcdefgh'[j]}`, parent, A, [0, 1, 2].map(c => [x[c], y[c], z[c]])), [-W / 2, (l - N) / 2, -t - g], [W, N, t], mat, Math.abs(g) > 0.005 ? { inflate: +g.toFixed(3) } : {});
  }
});
/** The same rows drawn n times as fine, along a smooth curve; and rows moved d inward. */
const finer = (rows, n) => Array.from({ length: n + 1 }, (_, q) => {
  const L = rows.length - 1, f = q / n * L, i = Math.min(L - 1, Math.floor(f)), t = f - i, R = c => rows[Math.max(0, Math.min(L, c))];
  return rows[0].map((_, j) => [0, 1, 2].map(k => { const [a, b, c, d] = [-1, 0, 1, 2].map(o => R(i + o)[j][k]); return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); }));
});
const inward = (rows, d) => rows.map(R => { const c = scl(R.reduce(add), 1 / R.length); return R.map(p => sub(p, scl(norm(sub(p, c)), Math.min(d, len(sub(p, c)) * 0.6)))); });
/** A flat leaf along a smooth curve: size(t) = how wide it is from root 0 to tip 1 (it is 0.2 to 0.7 px thick), n pieces that grow into each other. */
const rod = (name, parent, pts, size, n, mat, ref) => {
  const P = finer(pts.map(p => [p]), n * 8).map(r => r[0]), dist = [0]; for (let i = 1; i < P.length; i++) dist.push(dist[i - 1] + len(sub(P[i], P[i - 1])));
  const at = q => { const D = q * dist[dist.length - 1], i = Math.max(1, dist.findIndex(v => v >= D - 1e-9)); return add(P[i - 1], scl(sub(P[i], P[i - 1]), (D - dist[i - 1]) / (dist[i] - dist[i - 1]))); };
  for (let i = 0; i < n; i++) {
    const a = at(i / n), b = at((i + 1) / n), w = size((i + 0.5) / n), v = sub(b, a), l = len(v), W = Math.max(1, Math.round(w + 0.6)), g = Math.max(-0.42, (w - W) / 2), N = Math.max(1, Math.round(l + 0.5 - 2 * g));
    m._put(m._add(i ? name + '_' + i : name, parent, a, basis(v, ref)), [-W / 2, (l - N) / 2, -0.5], [W, N, 1], mat, { inflate: +g.toFixed(3) });
  }
};
/** An eight-sided piece from A to B, D across: four bars turned by 45 degrees. lo / hi: how far it reaches past A and B. */
const drum = (name, parent, A, B, D, mat, lo = 0, hi = 0) => {
  const v = sub(B, A), l = len(v), Q = basis(v, [1, 0, 0]), [x, y, z] = [0, 1, 2].map(j => Q.map(r => r[j]));
  const W = Math.ceil(D - 0.01), g = Math.max(-0.42, (D - W) / 2), n = Math.max(1, Math.round(l + lo + hi - 2 * g)), s = Math.max(1, Math.round(D * 0.4142 - 2 * g));
  for (let k = 0; k < 4; k++) {
    const c = Math.cos(k * Math.PI / 4), q = Math.sin(k * Math.PI / 4), X = add(scl(x, c), scl(z, q)), Z = add(scl(z, c), scl(x, -q));
    m._put(m._add(name + 'abcd'[k], parent, A, [0, 1, 2].map(i => [X[i], y[i], Z[i]])), [-s / 2, (l + hi - lo - n) / 2, -W / 2], [s, n, W], mat, g ? { inflate: +g.toFixed(3) } : {});
  }
};

m.joint('body_3', null, [0, 3, 12]);
m.joint('body_2', 'body_3', [0, 3, 4]);
m.joint('body_1', 'body_2', [0, 3, -2]);
m.joint('head', 'body_1', [0, 7, -6.6]);
m.joint('hair', 'body_3', [0, 1, 6]);

// ---- the bare neck: a round pillar that bends back along the ground, a dark fold at every joint
drum('gullet', 'head', add(C, scl(N, -3.4)), add(C, scl(N, -0.7)), 7.6, skin);
// it spreads and runs back toward the foot; [y, z, across]: a thin dark fold lies at every ring but the first and the last
const rings = [[8, -7, 7], [7, -6.95, 7.1], [5.9, -6.8, 7.15], [3.7, -6.15, 8.1], [2.3, -5.5, 8.9], [1.2, -5, 9.3], [0.05, -4.6, 9.4]];
const ringAt = ([y, z, D]) => Array.from({ length: 8 }, (_, i) => { const a = (i * 45 + 22.5) * Math.PI / 180, r = D / 2 / Math.cos(Math.PI / 8); return [Math.cos(a) * r, y, z + Math.sin(a) * r]; });
hull('nape', 'head', rings.slice(0, 3).map(ringAt), skin, { close: true, skip: j => j === 1, wide: 0.8, over: 0.2 });
hull('neck', 'body_1', rings.slice(2).map(ringAt), skin, { close: true, skip: j => j === 1, wide: 0.8, over: 0.2 });
drum('gorge', 'head', [0, 8, -7], [0, 5.6, -6.8], 6.4, skin); drum('gorge_b', 'body_1', [0, 6, -6.7], [0, 0.3, -4.6], 7, skin);
rings.slice(1, -1).forEach(([y, z, D], i) => drum('fold' + i, i < 2 ? 'head' : 'body_1', [0, y + 0.12, z], [0, y - 0.12, z], [7.25, 7.25, 8.25, 9.04, 9.45][i], fold));
m.box('body_2', [-3.5, 0, -3.4], [7, 4, 9], skin);
m.box('body_3', [-3.5, 0.2, 5], [7, 3, 10], skin);

// ---- mouth: a hoop of a lip round a dark throat
m.ring('lip', 'head', C, 4.8, 14, [2, 2], lip, { axis: N });
const deep = add(C, scl(N, -0.7)), tiltDeg = -42;
m.tilt('maw_a', 'head', deep, [8, 6, 1], [tiltDeg, 0, 0], maw); m.tilt('maw_b', 'head', deep, [6, 8, 1], [tiltDeg, 0, 0], maw);
const at = (deg, r, out) => add(add(add(C, scl([-1, 0, 0], Math.cos(deg * Math.PI / 180) * r)), scl(UP, Math.sin(deg * Math.PI / 180) * r)), scl(N, out));
// a tooth is a little square on its corner, the outer half inside the lip: a clean triangle shows, and only in the hole
const toothAt = (name, g, r, s, out) => { const c = at(g, r, out), inn = norm(sub(at(g, 0, 0), at(g, 1, 0))), side = norm(cross(inn, N)), d = norm(add(inn, side)); m.bar(name, 'head', sub(c, scl(d, s / 2)), add(c, scl(d, s / 2)), [s, 1], tooth, { ref: N }); };
for (let i = 0; i < 5; i++) toothAt('fang_' + i, 270 + (i - 2) * 33, 3.85, 2, 0.2);
for (let i = 0; i < 11; i++) toothAt('tooth_' + i, 270 + 88 + i * 184 / 10, 3.72, 1, 0.25);

// ---- the pale tuft: one smooth crest, thrown forward over the mouth and running out to an upturned point
const sect = ([z, hx, tx, top, mid, bot]) => [[-hx, bot, z], [-hx, mid, z], [-tx, top, z], [tx, top, z], [hx, mid, z], [hx, bot, z]];
/** The point of a hull at z and j (0 .. 5 along the cross-section), and the way out from there. */
const onHull = (rows, z, j, cy) => {
  const Z = rows.map(r => r[0][2]);
  let i = 0; while (i < rows.length - 2 && z > Z[i + 1]) i++;
  const k = (z - Z[i]) / (Z[i + 1] - Z[i]), f = Math.min(4, Math.floor(j)), mix = (a, b, t) => add(scl(a, 1 - t), scl(b, t)), p = mix(mix(rows[i][f], rows[i][f + 1], j - f), mix(rows[i + 1][f], rows[i + 1][f + 1], j - f), k);
  return { p, n: norm([p[0], p[1] - cy, 0]) };
};
const crest = [[1.4, 3.2, 1.6, 15.6, 14.4, 13], [-2, 5, 2.4, 17.9, 15.5, 13.4], [-5.5, 5.8, 2.8, 18.2, 15.5, 13.4], [-9, 5.3, 2.5, 17.6, 15, 12.8], [-12, 4.1, 1.9, 16.8, 14.6, 12.6], [-14.4, 2.6, 1.1, 15.6, 14.2, 12.9], [-16.4, 0.9, 0.4, 14.9, 14.3, 13.8]].map(sect), tress = crest.slice().reverse();
hull('crest', 'head', finer(crest, 9), tuft, { wide: 0.4 });
hull('crestin', 'head', inward(crest, 0.4), tuft, { wide: 0.75 });   // the same colour just under it, so that no seam shows dark
m.bar('crest_in', 'head', [0, 15, 0.2], [0, 14.7, -7.4], [8, 2], tuft); m.bar('crest_low', 'head', [0, 14.6, -8], [0, 14.1, -14.4], [4, 1], tuft);
// combed forward: thin flat locks that lie on the crest and end in points along the hem; the middle one stands clear, turned up
[[0.5, -5, [4.7, 12.2, -11.4]], [1.2, -7.4, [3.5, 12.5, -14.6]], [1.8, -10, [1.7, 13, -16.7]]].forEach(([j, z0, tip], i) => { for (const s of [-1, 1]) {
  const J = s < 0 ? j : 5 - j, on = (z, lift) => { const { p, n } = onHull(tress, z, J, 13); return add(p, scl(n, lift)); }, z1 = tip[2], zm = z0 * 0.45 + z1 * 0.55;
  rod('tress_' + i + (s < 0 ? 'l' : 'r'), 'head', [on(z0, -0.35), on(zm, 0.02), [s * tip[0], tip[1], tip[2]]], t => 2.4 - 2.25 * t ** 1.1, 7, tuft, onHull(tress, zm, J, 13).n);
} });
rod('tip_m', 'head', [[-0.1, 14.7, -13], [-0.3, 14.5, -15.6], [-0.7, 15, -17.4], [-0.9, 16, -18.8]], t => 1.8 - 1.65 * t, 8, tuft, [1, 0.3, 0]);
m.taper('wisp_a', 'head', [[-1.4, 17.4, -6.6], [-1.9, 17.6, -9], [-2.3, 18.5, -10.4], [-2.5, 19.4, -10.8]], [0.95, 0.6], 0.2, tuft, { parts: 7 });
m.taper('wisp_b', 'head', [[0.9, 17.6, -5.4], [0.6, 17.8, -7.6], [0.4, 18.7, -8.8], [0.3, 19.5, -9.1]], [0.95, 0.6], 0.2, tuft, { parts: 6 });

// ---- the haystack of fur
const stack = [[-3.6, 6.2, 3, 14.4, 9, 0], [0, 7.2, 3.2, 16, 9.6, 0], [5, 7.9, 3.4, 16.1, 9, 0], [9.6, 7.5, 3, 13.9, 7.6, 0], [14, 6.4, 2.4, 9.8, 5.6, 0], [18.5, 4.4, 1.6, 6, 3.4, 0], [22.5, 2, 0.8, 3, 1.8, 0]].map(sect);
hull('fur', 'hair', stack, fur);
m.bar('core_a', 'hair', [0, 7, -2.6], [0, 7, 9], [8, 14], fur); m.bar('core_b', 'hair', [0, 5, -2.6], [0, 5, 10], [13, 9], fur); m.bar('core_c', 'hair', [0, 5.4, 8], [0, 3, 18], [6, 7], fur); m.bar('core_d', 'hair', [0, 3.4, 8], [0, 2, 18], [9, 4], fur);
// big pointed locks lie over it like shingles: broad and flat at the root, the tips standing off
[[-1, [0.9, 1.9, 3.1, 4.1]], [3, [0.4, 1.4, 2.5, 3.6, 4.6]], [7.4, [0.9, 1.9, 3.1, 4.1]], [11.6, [0.4, 1.5, 2.5, 3.5, 4.6]], [16, [1, 2.5, 4]]].forEach(([z0, js], r) => js.forEach((j, i) => {
  const L = 8.6 + ((r * 3 + i * 5) % 4) * 0.5 - (r > 3 ? 1.6 : 0), on = (d, lift) => { const { p, n } = onHull(stack, Math.min(z0 + d, 22), j, 3), q = add(add(p, scl(n, lift)), [0, (j < 1 || j > 4) ? -d * 0.15 : 0, Math.max(0, z0 + d - 22)]); return [q[0], Math.max(0.7, q[1]), q[2]]; };
  m.taper(`lock_${r}${'abcdef'[i]}`, 'hair', [on(0, -0.9), on(L * 0.5, 0.3), on(L, Math.abs(j - 2.5) < 1 ? 2.6 : 2)], [4.6, 1.4], [0.3, 0.3], lockM, { ref: onHull(stack, z0 + 2, j, 3).n, parts: 5 });
}));
// one more row hangs down the lower flank: the hem of the fur is ragged
for (const s of [-1, 1]) [[-3, 0.9], [0.2, 1.7], [3.6, 0.8], [7, 1.6], [10.4, 0.9]].forEach(([z, y], i) => {
  const X = d => s * (onHull(stack, Math.max(-3.5, z + d), 4.4, 3).p[0]);
  m.taper(`hem_${s < 0 ? 'l' : 'r'}${i}`, 'hair', [[X(0) - s * 0.6, 7.2 - i * 0.6, z], [X(2.4) + s * 0.5, 4 - i * 0.2, z + 2.2], [X(5) + s * 1.3, y, z + 5.4]], [4, 1.3], [0.3, 0.3], lockM, { ref: [s, 0, 0], parts: 5 });
});
m.taper('train', 'hair', [[0, 2.4, 20], [0.3, 1.5, 24], [0.9, 2.3, 27.6]], [4.4, 2], [0.4, 0.4], lockM, { ref: [0, 1, 0], parts: 5 });
// the ragged fringe beside the neck
[[4.9, 11, -3.8, 5.6, 2, -4.6], [6.6, 10, -3.2, 7.6, 1, -3.9]].forEach(([x, y, z, a, b, c], i) => m.taper('fringe_l' + i, 'hair', [[-x, y, z], [-(x + a) / 2 - 0.4, (y + b) / 2, (z + c) / 2 - 0.3], [-a, b, c]], [2.8, 1], [0.3, 0.3], fringeM, { ref: [-0.4, 0, -1], parts: 6 }));
m.mirror(/^fringe_l/);

// ---- quills: slim leaves, pointed at both ends; up and back on the near side, forward and out on the far one, as in the art
const q = (name, pts, ref, mat) => rod(name, 'hair', pts, t => { const f = Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.92)) ** 1; return 0.25 + 1.2 * f; }, 9, mat, ref);
const NEAR = [0.77, 0, -0.64], FAR = [0.3, 0.15, -1];   // the flat side looks at the viewer of the art
q('quill_a', [[5.6, 9.2, -4.9], [6.2, 11, -5.1], [7.1, 12.6, -4.6], [8.2, 13.5, -3.7], [9.2, 14.2, -2.85], [9.75, 14.9, -2.25], [9.95, 15.8, -2.05]], NEAR, quill);
q('quill_b', [[5.4, 5.6, -5], [7.2, 5.6, -4.4], [9, 4.7, -2.7], [10.3, 4.3, -1.15], [11.4, 5, 0.5], [11.9, 6, 1.4], [12.1, 7.1, 1.9]], NEAR, quill);
q('quill_c', [[-6, 8.3, -3.6], [-8, 8.2, -5.2], [-9.6, 8.8, -6.2], [-11, 10, -7], [-12.4, 10.7, -7.6], [-14.2, 10.6, -8]], FAR, quillFar);
q('quill_d', [[-6.2, 5.4, -3.8], [-8.2, 5.3, -5.4], [-9.9, 4.6, -6.4], [-11.2, 3.9, -7.2], [-12.6, 3.7, -7.8], [-14.2, 4.5, -8.2]], FAR, quillFar);

module.exports = { fuzzy_wurm_crawler: m.done() };
