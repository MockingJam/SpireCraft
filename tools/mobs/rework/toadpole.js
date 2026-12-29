// Toadpole (Act 2, Underdocks) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 18 px tall, 54.5 px long:
//   * a long slender teal tadpole: round head (12 px high) without a neck, plump belly, then a thin muscle to the tail tip;
//   * a huge round orange eye on each side of the head (6 px, right behind the snout) with a slanted black pupil, set in a
//     dark maroon ring that runs out backwards into a point, like a teardrop;
//   * behind it a broken maroon line along the flank, five dashes, turning rust red towards the tail;
//   * see-through fins above and below: they start behind the head and at the throat, are highest over the belly and meet
//     round the blunt tail tip; greyish teal, speckled orange-brown towards the edge, with a thin bright teal rim;
//   * one smooth round snout with a small black slit on each side, a yellowish band along the lower belly, a few orange freckles.
// Bones the animation moves (SpireMobModel.toadpole): body, tail, tail_tip (they swing sideways, so the fins are cut there).
const { model, solid, spot3, fade3, mottle3, smooth, noise3, sub, add, scl, cross, norm, len, dot, basis } = require('../sculpt');

/** A flat piece with the outline pts (convex), facing away from `inside`; only its outer face is drawn. along: its pixel rows. */
const facet = (m, name, parent, pts, mat, inside, along, g = 0.35) => {
  const k = pts.length, c = scl(pts.reduce((a, b) => add(a, b)), 1 / k);
  let n = [0, 0, 0];
  pts.forEach((p, i) => { n = add(n, cross(sub(p, c), sub(pts[(i + 1) % k], c))); });
  n = norm(n); if (dot(n, sub(c, inside)) < 0) n = scl(n, -1);
  const Q = basis(sub(along, scl(n, dot(along, n))), scl(n, -1)), q = pts.map(p => [0, 1].map(i => dot(sub(p, c), Q.map(r => r[i])))), xs = q.map(p => p[0]), ys = q.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = Math.max(1, Math.ceil(x1 - x0 - 0.1)), h = Math.max(1, Math.ceil(y1 - y0 - 0.1)), lx = (x0 + x1 - w) / 2, ly = (y0 + y1 - h) / 2;
  const turn = Math.sign(q.reduce((s, a, i) => s + a[0] * q[(i + 1) % k][1] - a[1] * q[(i + 1) % k][0], 0));
  m._put(m._add(name, parent, c, Q), [lx, ly, 0], [w, h, 1], mat, { mask: (f, px, py, W, H) => f === 'north' && q.every((a, i) => {
    const b = q[(i + 1) % k], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = px + 0.5 + lx, v = H - py - 0.5 + ly;
    return l < 0.05 || turn * ((b[0] - a[0]) * (v - a[1]) - (b[1] - a[1]) * (u - a[0])) / l >= -g;
  }) });
};

// markings are laid on in the view of the art (yaw -70, level): u to the right, v up
const view = p => [0.94 * (p[2] + 24) + 0.34 * Math.abs(p[0]), p[1]];
const streak = (pts, color, soft = 1) => p => {      // pts: [u, v, half width]
  const [u, v] = view(p);
  let best = 9;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b, r] = pts[i], [c, d, s] = pts[i + 1], t = Math.max(0, Math.min(1, ((u - a) * (c - a) + (v - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
    best = Math.min(best, Math.hypot(u - a - (c - a) * t, v - b - (d - b) * t) - (r + (s - r) * t));
  }
  const k = smooth(0.5 - best / soft);
  return k > 0.03 ? { color, t: k } : 0;
};
const maroon = '#50282c', rust = '#963f1e';
// hard-edged marks: the teardrop behind the eye and the dashes, [from u, to u, lowest and highest y at both ends, colour]
const DASH = [[15, 22.6, 7.2, 9.3, 7.2, 9.3, maroon], [23.7, 27, 7.3, 8.5, 7.6, 8.9, '#6b2f27'], [28.4, 33.3, 8.2, 9.3, 8.4, 9.5, '#86391f'], [35, 36.5, 8.3, 9.3, 8, 9, rust], [38.4, 46.8, 7.4, 8.6, 5.3, 6.5, rust]];
const dashes = p => { const [u, v] = view(p); for (const [a, b, l0, h0, l1, h1, c] of DASH) if (u >= a && u <= b) { const t = (u - a) / (b - a); if (v >= l0 + (l1 - l0) * t && v <= h0 + (h1 - h0) * t) return c; } return 0; };
const drop = p => { const [u, v] = view(p); if (u < 6 || u > 13.9 || Math.abs(p[0]) < 1.5) return 0; const t = Math.max(0, (u - 9.4) / 4.4); return Math.abs(v - (9.3 - 1.4 * Math.min(1, t))) <= 3.1 * (1 - t) ** 1.4 + 0.75 ? maroon : 0; };
const hide = solid(['#70c6a7', '#5db195', '#54a28a', '#4c937e', '#468573'], { y: [2, 15], grad: 2.8, start: 0.3, paint: [
  mottle3(0.5, 5, 3), streak([[13, 4.4, 0.2], [17.5, 3.2, 0.8], [22, 4.2, 0.8], [27, 6.6, 0.5]], '#8f9f7c', 1.6),
  streak([[17.5, 11.9, 0.1], [20.8, 10.8, 0.3]], '#74c8ab', 1.4), streak([[10, 12.4, 0.1], [12.4, 11, 0.3]], '#6fc2a5', 1.4),
  spot3('#d98a35', { cell: 4.5, r: 0.5, seed: 21, chance: 0.4, soft: 0.5, where: p => p[1] < 6.4 || p[2] > -4 }), drop, dashes] });
const muscle = solid(['#5fb498', '#4f9c86', '#478a78'], { y: [4, 11], grad: 2.2, start: 0.6, paint: [mottle3(0.6, 2.5, 3), fade3('#8a9a74', { at: p => p[2], from: 14, to: 28, amount: 0.45 }), dashes] });
const rim = solid(['#66c9a8', '#62c4a4', '#5fbfa2'], { y: [0, 18], grad: 1.4, start: 0.6, alpha: 180, paint: fade3('#8aa57f', { at: p => p[2], from: 12, to: 32 }) });
// fins: teal-grey near the body, orange-brown freckles towards the edge and the tail
const freckle = p => { const k = smooth((Math.abs(p[1] - 8.6) - 3.2) / 5) * 0.55 + smooth((p[2] - 6) / 26) * 0.35 + (noise3(p, 1.3, 7) - 0.5) * 0.7; return k > 0.05 ? { color: '#b5803f', t: Math.min(0.8, k) } : 0; };
const fin = solid(['#7fa890', '#739c88', '#698f7e'], { y: [0, 18], grad: 1.4, start: 0.6, alpha: 165, paint: [mottle3(0.8, 4, 6), freckle] });
const C = [5.2, 9.7, -19.1];                          // the middle of the eye
const iris = solid(['#ffa23c', '#fb861f', '#ef7213', '#cc5a0c'], { y: [6.6, 12.8], grad: 3, start: 0.3, paint: p => (len(sub([0, p[1], p[2]], [0, 11.5, -20.6])) < 0.9 ? { color: '#ffc285', t: 0.8 } : 0) });
const socket = solid(['#5c3034', '#50282c', '#46232a'], { y: [5, 14] });
const black = solid(['#141014', '#0a080a'], { y: [6, 13] });

const m = model();
m.joint('body', null, [0, 8.5, -6]);
m.joint('tail', 'body', [0, 8.6, 2]);
m.joint('tail_tip', 'tail', [0, 8.0, 16]);

// head and belly: eight-sided cross-sections, [z, lowest, highest, half width]; the front closes as a blunt dome
const S = [[-24.3, 6.4, 10.6, 2.2], [-23.4, 4.9, 12.0, 3.7], [-21.2, 3.7, 13.3, 4.8], [-17.5, 3.0, 14.0, 5.4], [-11, 2.6, 14.4, 5.6], [-4.5, 2.2, 14.1, 5.2], [0.5, 3.5, 12.6, 3.9], [6.5, 6.7, 10.9, 2.1]];
const ring = ([z, lo, hi, w]) => { const k = Math.min(w, (hi - lo) / 2) * 0.6, half = [[-(w - k), lo, z], [-w, lo + k, z], [-w, hi - k, z], [-(w - k), hi, z]]; return [...half, ...half.map(([x, y]) => [-x, y, z]).reverse()]; };
for (let i = 0; i + 1 < S.length; i++) {
  const a = ring(S[i]), b = ring(S[i + 1]), core = [0, (S[i][1] + S[i][2] + S[i + 1][1] + S[i + 1][2]) / 4, (S[i][0] + S[i + 1][0]) / 2];
  for (let j = 0; j < 8; j++) { const t = (j + 1) % 8; facet(m, `skin${i}_${j}`, 'body', [a[j], a[t], b[t], b[j]], hide, core, sub(add(b[j], b[t]), add(a[j], a[t]))); }
}
facet(m, 'snout', 'body', ring(S[0]), hide, [0, 8.5, -20], [0, 1, 0]);
// the filling, a pixel under the skin
m.box('body', [-3, 6, -23.4], [6, 5, 3], hide); m.box('body', [-4, 4.4, -21], [8, 8, 20], hide); m.box('body', [-3, 3.4, -18], [6, 10, 15], hide);
m.bar('taper', 'body', [0, 8.2, -2], [0, 8.8, 3], [5, 6], hide); m.bar('taper_b', 'body', [0, 8.7, 2.5], [0, 8.8, 6], [3, 3], hide);
// the slit of the mouth, one on each side of the snout, lying on the skin
{ const q = norm([-0.62, 0, -0.78]), c = add([-2.95, 7.8, -23.85], scl(q, -0.35)); m.bar('slit_l', 'body', add(c, [0.1, 0.6, 0]), add(c, [-0.1, -0.6, 0]), [1, 1], solid(['#141014', '#0a080a']), { ref: q }); }
m.mirror(/^slit_l/);

// the eye: an eight-sided disc, a smaller dome on it, the slanted pupil
const ax = norm([1, 0.12, -0.24]), at = k => add(C, scl(ax, k)), up = norm(cross(ax, [0, 0, 1])), fw = cross(ax, up);
const turn = d => add(scl(up, Math.cos(d * Math.PI / 180)), scl(fw, Math.sin(d * Math.PI / 180)));
const L = v => [-v[0], v[1], v[2]];
[0, 45, 90, 135].forEach(d => m.bar('eye_l_' + d, 'body', L(at(-1.4)), L(at(0.6)), [6, 2], iris, { ref: L(turn(d)) }));
[0, 90].forEach(d => m.bar('eye_l_t' + d, 'body', L(at(0.2)), L(at(1.2)), [4, 2], iris, { ref: L(turn(d)) }));
[0, 45, 90, 135].forEach(d => m.bar('eye_l_r' + d, 'body', L(at(-2.2)), L(at(-0.2)), [8, 3], socket, { ref: L(turn(d)) }));   // the maroon ring
{ const a = at(1.0), q = L([a[0], a[1] + 0.55, a[2] - 0.8]), r = L([a[0], a[1] - 0.55, a[2] + 0.8]); m.bar('eye_l_p', 'body', q, r, [1, 1], black, { ref: L(ax), over: 0.5 }); }
m.mirror(/^eye_l_/);

// the muscle of the tail
const MID = [[8.8, 1], [8.8, 10], [8.2, 16], [6.7, 22.4], [5.5, 30]];
[['tail', 4, 4], ['tail', 3, 4], ['tail_tip', 2, 3], ['tail_tip', 1, 2]].forEach(([b, w, h], i) => m.bar('tail_' + 'abcd'[i], b, [0, MID[i][0], MID[i][1]], [0, MID[i + 1][0], MID[i + 1][1]], [w, h], muscle, { over: 0.5 }));

// the fins: see-through sheets in the middle plane, cut at the joints, with a rim that follows the outline
const TOP = [[-11.6, 14.0], [-8, 16.9], [-2.6, 17.7], [2, 17.5], [6, 16.6], [11, 14.4], [16, 12.1], [20, 10.2], [24, 8.4], [29.4, 7.3], [32.6, 6.7], [33.8, 5.4]];
const LOW = [[-12.8, 2.9], [-8, 1.2], [-0.8, 0.5], [2, 0.7], [6, 1.6], [10, 2.7], [16, 2.8], [20, 2.4], [24, 1.9], [29.4, 2.5], [32.6, 3.9], [33.8, 5.4]];
const line = (P, z) => { for (let i = 0; i + 1 < P.length; i++) if (z <= P[i + 1][0]) { const t = Math.max(0, (z - P[i][0]) / (P[i + 1][0] - P[i][0])); return P[i][1] + (P[i + 1][1] - P[i][1]) * t; } return 5.4; };
const owner = z => (z < 2 ? 'body' : z < 16 ? 'tail' : 'tail_tip');
for (const [n, P] of [['top', TOP], ['low', LOW]]) for (let i = 0; i + 1 < P.length; i++) m.bar('rim_' + n + i, owner(P[i][0]), [0, P[i][1], P[i][0]], [0, P[i + 1][1], P[i + 1][0]], [1, 1], rim, { over: 0.2 });
for (const [z0, z1] of [[-13, 2], [2, 16], [16, 34]]) m.card('fin_' + owner(z0), owner(z0), [0, 9, z0], [0, 9, z1], 18, fin, { face: [1, 0, 0], mask: (a, v) => { const z = z0 + v + 0.5, y = a + 0.5; return y < line(TOP, z) && y > line(LOW, z) && (z > -11.6 || y < 9); } });

module.exports = { toadpole: m.done({ render: 'translucent' }) };
