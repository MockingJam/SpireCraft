// Devoted Sculptor (Act 3, Glory) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 51 px tall, 33.5 px long:
//   * a hunched bird-man in a long blue robe, striding: far leg well in front, near leg behind, bare grey human feet;
//   * a pale cyan bird's head in a wide blue hood: a long hooked beak, open, dark red inside, small round black eye, a fringe
//     of pale feathers on the cheek and pale feather flecks on the hood; black shadow in the wide collar under it;
//   * on his back two huge carved wooden wings, higher than his head, wide and round at the top, spread like a V, the lighter
//     one running down into a curved tail; leaf carvings; bound with dark brown rope;
//   * the near arm bent up before the chest: grey fist with a dark steel mallet, pale bandage on the forearm; the far arm
//     stretched out to the front, a shaggy dark blue feather sleeve, grey fist with a short thick chisel, point down;
//   * a pleated skirt that widens to a ragged hem at y 7; brown straps across the chest and waist with little carved bone dolls
//     on them; a sickle at the hip.
// The art looks at it from the front three-quarter (yaw -60): `art(x, y)` finds the point of the model at a place of the art.
// Bones the animation moves (scripted): body, head, jaw, arm_r (mallet), arm_l (chisel), leg_l, leg_l_low, leg_r, leg_r_low.
const { model, solid, mottle3, smooth, sub, add, scl, dot, cross, norm, len } = require('../sculpt');

const RAD = Math.PI / 180, T3 = q => [0, 1, 2].map(i => q.map(r => r[i])), app = (Q, v) => Q.map(r => dot(r, v)), mid = (a, b) => scl(add(a, b), 0.5);
const m = model();

/** A slab whose outer face runs from A to B (its middle line), `w` wide (fractions allowed), `d` deep, looking along `out`. */
function slab(name, parent, A, B, w, d, out, mat, over = 0.3) {
  const y = norm(sub(B, A)), z = norm(sub(out, scl(y, dot(out, y)))), l = len(sub(B, A)) + 2 * over, W = Math.max(1, Math.ceil(w - 0.05)), g = Math.max(-0.45, (w - W) / 2), N = Math.max(1, Math.round(l - 2 * g));
  return m._put(m._add(name, parent, A, T3([cross(y, z), y, z])), [-W / 2, (len(sub(B, A)) - N) / 2, -g - d], [W, N, d], mat, Math.abs(g) > 0.005 ? { inflate: +g.toFixed(3) } : {});
}
/** A skin of slabs over a row of rings; a ring is { c: centre, at: angle => point }. */
function skin(name, parent, R, n, d, mat, { over = 0.1, fit = -0.1, more = 0.2, skip = () => false } = {}) {
  const h = Math.PI / n;
  for (let i = 0; i + 1 < R.length; i++) for (let k = 0; k < n; k++) {
    if (skip(i, k)) continue;
    const a = k * 2 * h, p = [R[i].at(a - h), R[i].at(a + h), R[i + 1].at(a - h), R[i + 1].at(a + h)], A = mid(p[0], p[1]), B = mid(p[2], p[3]), w1 = len(sub(p[1], p[0])), w2 = len(sub(p[3], p[2]));
    let out = norm(cross(add(sub(p[1], p[0]), sub(p[3], p[2])), sub(B, A)));
    if (dot(out, sub(mid(A, B), mid(R[i].c, R[i + 1].c))) < 0) out = scl(out, -1);
    slab(name + '_' + i + '_' + k, parent, A, B, (w1 + w2) * (1 - fit) / 2 + Math.max(w1, w2) * fit + more, d, out, mat, over);
  }
}
/** Rings round a path (arms): [point, half width in the plane of the path, half depth]. */
const along = P => P.map(([c, r, rz], i) => { const t = norm(sub(P[Math.min(P.length - 1, i + 1)][0], P[Math.max(0, i - 1)][0])), z = norm(sub([0, 0, 1], scl(t, t[2]))), x = cross(t, z); return { c, at: a => add(c, add(scl(x, r * Math.sin(a)), scl(z, -rz * Math.cos(a)))) }; });
/** A straight look from o along v: the point where it meets what is built so far (parts whose bone name passes `only`). */
function ray(o, v0, only) {
  let best = 1e9;
  for (const e of Object.values(m.map)) if (!only || only.test(e.bone.name)) for (const c of e.bone.cubes) {
    const q = T3(e.Q), a0 = app(q, sub(o, e.P)), v = app(q, v0), g = c.inflate || 0, lo = sub(c.from, e.bone.pivot);
    let t0 = -1e9, t1 = 1e9;
    for (let i = 0; i < 3; i++) {
      const a = lo[i] - g, b = lo[i] + c.size[i] + g;
      if (Math.abs(v[i]) < 1e-9) { if (a0[i] < a || a0[i] > b) t1 = -1e9; continue; }
      const s = (a - a0[i]) / v[i], t = (b - a0[i]) / v[i]; t0 = Math.max(t0, Math.min(s, t)); t1 = Math.min(t1, Math.max(s, t));
    }
    if (t0 <= t1) best = Math.min(best, t0);
  }
  return best > 1e8 ? null : add(o, scl(v0, best));
}
const RIGHT = [0.5, 0, 0.866], LOOK = [-0.866, 0, 0.5], TO_US = scl(LOOK, -1);
const art = (x, y, only) => ray(add(add(scl(RIGHT, x - 20), [0, y, 0]), scl(LOOK, -200)), LOOK, only);
/** A line drawn on the model through places of the art: thin slabs that follow the surface. */
let ln = 0;
const line = (parent, pts, w, mat, only, out = TO_US, lift = 0.2, look = art) => { const P = []; for (let i = 0; i + 1 < pts.length; i++) { const n = Math.max(1, Math.round(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) / 2.5)); for (let j = 0; j < n; j++) P.push([0, 1].map(k => pts[i][k] + (pts[i + 1][k] - pts[i][k]) * j / n)); } P.push(pts[pts.length - 1]);
  const Q = P.map(([x, y]) => look(x, y, only)); for (let i = 0; i + 1 < Q.length; i++) if (Q[i] && Q[i + 1] && len(sub(Q[i], Q[i + 1])) < 6) slab('line' + ln++, parent, add(Q[i], scl(out, lift)), add(Q[i + 1], scl(out, lift)), w, 1, out, mat, 0.2); };
const behind = (x, y, only) => ray([x, y, 200], [0, 0, -1], only);

// ---- colours
const down = (p, n) => (n[1] < 0 ? -0.5 * n[1] : 0);
const robe = solid(['#4e87b6', '#4479a6', '#39668e', '#2d5071'], { y: [6, 40], grad: 1.6, start: 0.5, paint: [mottle3(0.6, 6, 3), down] });
const pleat = solid(['#467ca8', '#3c6c95', '#325a7e', '#274764'], { y: [6, 40], grad: 1.6, start: 0.6, paint: [mottle3(0.5, 6, 5), down] });
const hoodM = solid(['#5089b8', '#457aa7', '#3a688f', '#2e5274'], { y: [28, 43], grad: 1.8, start: 0.4, paint: [mottle3(0.6, 5, 7), down] });
const plume = solid(['#3a5a8a', '#304c77', '#273f64', '#1f3350'], { y: [21, 33], grad: 1.8, start: 0.4, paint: mottle3(0.7, 3, 4) });
const plumeN = solid(['#4a80ad', '#3d6e99', '#325b81', '#284a69'], { y: [23, 36], grad: 1.8, start: 0.4, paint: mottle3(0.7, 3, 4) });
const shade = solid(['#27343c', '#1c272e', '#141c22'], { y: [27, 38] });
const skin1 = solid(['#c2c0ce', '#b0aebd', '#9896a6', '#7f7c8d'], { y: [0, 34], grad: 0.8, start: 0.8, paint: [mottle3(0.6, 4, 2), down] });
const gapM = solid(['#8b889a', '#797688'], { y: [18, 36] });
const foot = solid(['#c2c0ce', '#b0aebd', '#9896a6', '#7f7c8d'], { y: [0, 9], grad: 1.6, start: 0.4, paint: mottle3(0.5, 3, 2) });
const face = solid(['#a4e6ee', '#92dbe6', '#7ccbd8', '#62b0c0'], { y: [31, 41], grad: 1.4, start: 0.4, paint: [mottle3(0.4, 3, 2), down] });
const maw = solid(['#7c3a42', '#6a2e37', '#54242c'], { y: [31, 37] }), black = solid(['#10181c', '#0a1013'], { y: [30, 40] });
const wood = solid(['#d8b08c', '#cda17b', '#bc8d67', '#a67852'], { y: [20, 51], grad: 1.4, start: 0.4, paint: [mottle3(0.7, 6, 3), down] });
const wood2 = solid(['#b88c66', '#a87c57', '#946a48', '#7f593b'], { y: [30, 51], grad: 1.4, start: 0.4, paint: [mottle3(0.7, 6, 8), down] });
const carve = solid(['#9a6f4c', '#87603f'], { y: [20, 51] }), carve2 = solid(['#7c563a', '#6b4930'], { y: [30, 51] });
const rope = solid(['#74463a', '#633a30', '#502d25'], { y: [20, 45] }), strap = solid(['#87513c', '#744333', '#603628'], { y: [12, 34] });
const steel = solid(['#6a6a76', '#565661', '#45454f', '#383840'], { y: [18, 39], grad: 1, start: 0.4, paint: mottle3(0.4, 3, 3) });
const wrap = solid(['#d6d2ac', '#c6c19a', '#b0ab86'], { y: [25, 31] }), doll = solid(['#dcb48e', '#cda17c', '#b68b67'], { y: [20, 28] }), fleck = solid(['#8fd6e4', '#7ac6d6'], { y: [30, 43] });

m.joint('body', null, [0, 14, 0]);
/** Upright ovals: [y, centre x, half width, half depth, centre z]. */
const ovals = L => L.map(([y, x, rx, rz, z = 0]) => ({ c: [x, y, z], at: a => [x + rx * Math.sin(a), y, z - rz * Math.cos(a)] }));

// ---- the robe: waist to hem, pleated, the hem torn to different lengths
const NS = 16, SK = ovals([[25.6, 0, 5.4, 5, 1.2], [21.4, 0, 6.7, 6.3, 1.1], [16.6, 0, 7.9, 9, 0.6], [11.6, 0, 8.8, 10.9, 0.9], [9, 0, 9.4, 11.9, 1.5]]);
{
  const h = Math.PI / NS, hem = [2.4, 1, 0.3, 1.8, 2.6, 0.8, 1.6, 2.8, 1.2, 2.2, 0.6, 2.4, 1.4, 0.4, 2, 1];
  for (let k = 0; k < NS; k++) {
    const a = k * 2 * h, P = SK.map(q => mid(q.at(a - h), q.at(a + h))), W = SK.map(q => len(sub(q.at(a - h), q.at(a + h)))), out0 = norm([Math.sin(a) / 8, 0, -Math.cos(a) / 9]), sink = k % 2 ? -0.7 : 0;
    for (let i = 0; i + 1 < P.length; i++) slab('skirt_' + i + '_' + k, 'body', add(P[i], scl(out0, sink)), add(P[i + 1], scl(out0, sink)), Math.max(W[i], W[i + 1]) * 0.9 + (k % 2 ? 1.6 : 0.2), 2, norm(add(out0, [0, 0.2, 0])), k % 2 ? pleat : robe, 0.3);
    const e = P.length - 1, v = norm(sub(P[e], P[e - 1])), w = W[e];
    // the torn strip under it: two uneven pieces
    for (const s of [-1, 1]) { const side = norm(sub(SK[e].at(a + h), SK[e].at(a - h))), l = hem[(k * 2 + s + 16) % 16] + 0.4, A = add(add(P[e], scl(out0, sink - 0.05)), scl(side, s * w / 4)); slab('hem_' + k + (s > 0 ? 'b' : 'a'), 'body', add(A, scl(v, -0.6)), add(A, scl(v, l)), w / 2 + 0.3, 1, norm(add(out0, [0, 0.2, 0])), k % 2 ? pleat : robe, 0); }
  }
}
m.box('body', [-5, 13, -4], [10, 12, 10], pleat);
// the bent back
skin('torso', 'body', ovals([[24.6, 0, 5.6, 5.2, 1.2], [28.4, 0, 7, 5.9, 0.4], [32.4, 0, 7.6, 6.3, -0.8], [36, 0, 6.4, 5.8, -2], [38.4, 0, 3.6, 3.6, -3]]), 12, 3, robe);
for (const [w, h, d, y, z] of [[11, 12, 7, 24, -3], [7, 12, 10, 24, -4.4], [8, 4, 6, 34.4, -5]]) m.box('body', [-w / 2, y, z], [w, h, d], robe);

// ---- the collar: a wide cowl that hangs open in front, black shadow in it
skin('cowl', 'body', [{ c: [0, 36.4, -5], at: a => [6.2 * Math.sin(a), 36.8 - 0.6 * Math.cos(a), -5 - 5.4 * Math.cos(a)] }, { c: [0, 31.6, -5.4], at: a => [6.3 * Math.sin(a), 32.2 - 1.2 * Math.cos(a), -5.2 - 6.2 * Math.cos(a)] }, { c: [0, 28.6, -4.8], at: a => [4.4 * Math.sin(a), 30 - 2.2 * Math.cos(a), -4.4 - 4.8 * Math.cos(a)] }], 12, 2, hoodM, { skip: (i, k) => i === 0 && (k < 2 || k > 10) });
m.box('body', [-4, 30, -9.6], [8, 6, 6], shade); m.box('body', [-3, 29.2, -10], [6, 6, 5], shade);

// ---- the head
m.joint('head', 'body', [0, 34, -4.6]);
/** Rings across a line in the middle plane: [y, z, half width, half height, how far the upper end leans forward]. */
const hr = (y, z, rx, ry, lean, x = 0) => ({ c: [x, y, z], at: a => { const u = ry * Math.cos(a); return [x + rx * Math.sin(a), y + u * Math.cos(lean * RAD), z - u * Math.sin(lean * RAD)]; } });
const HOOD = [hr(36.6, 0.6, 1.8, 1.8, -8), hr(36.8, -0.6, 4.2, 4, -6), hr(37.2, -3.2, 5.7, 5.4, 0), hr(37.4, -6.6, 6, 5.7, 6), hr(37, -9.8, 5.4, 5.1, 14), hr(36.6, -11.4, 4.9, 4.7, 18)];
skin('hood', 'head', HOOD, 10, 2, hoodM, { fit: 0.1 });
m.box('head', [-2, 34.8, -1.2], [4, 4, 2], hoodM);
m.box('head', [-3.5, 34, -9.4], [7, 6, 6], shade); m.box('head', [-2.5, 33.4, -9], [5, 7, 6], shade);
// the skull and its feather fringe
skin('skull', 'head', [hr(36.4, -7, 3.4, 3.6, 10), hr(36.5, -10, 3.5, 3.6, 14), hr(36.4, -12.4, 2.9, 3, 20), hr(36.1, -13.8, 2.2, 2.3, 26)], 10, 2, face);
m.box('head', [-2, 34.4, -13.4], [4, 4, 6], face);
// the beak: smooth rings that bend down to a hooked point; the mouth stands wide open
skin('beak', 'head', [hr(36.6, -12.6, 2.3, 1.8, 20), hr(36, -14.6, 1.8, 1.3, 28), hr(34.9, -16.3, 1.25, 0.95, 40), hr(33.4, -17.5, 0.75, 0.6, 54), hr(31.7, -18.2, 0.2, 0.2, 66)], 8, 1, face, { fit: 0, more: 0.15 });
m.taper('gum', 'head', [[0, 35.8, -11.4], [0, 34.8, -13.8], [0, 33.9, -15.6]], [2.8, 2], [1, 0.8], maw, { parts: 4, ref: [0, 1, 0.3] });
m.joint('jaw', 'head', [0, 33.6, -10.8]);
skin('jaw_a', 'jaw', [hr(33.7, -10.4, 2, 1, 14), hr(32.9, -13, 1.5, 0.75, 20), hr(31.9, -15.9, 0.35, 0.3, 24)], 8, 1, face, { fit: 0, more: 0.15 });
m.taper('jaw_t', 'jaw', [[0, 34.3, -11], [0, 33.6, -12.8], [0, 32.8, -14.6]], [2.6, 1.4], [0.9, 0.7], maw, { parts: 4, ref: [0, 1, 0.3] });
for (const s of [-1, 1]) {
  const e = s > 0 ? 'r' : 'l', p = [s * 3.05, 37.2, -11.8];
  const q = ray([s * 40, p[1], p[2]], [-s, 0, 0], /^skull/), n = [s, 0.1, -0.35];
  slab('eye_' + e, 'head', add(q, [s * 0.2, -0.7, 0]), add(q, [s * 0.2, 0.7, 0]), 1, 1, n, black, 0); slab('eye_' + e + '_b', 'head', add(q, [s * 0.18, -0.4, 0]), add(q, [s * 0.18, 0.4, 0]), 1.7, 1, n, black, 0);
  for (const [i, [y, z, l]] of [[33.6, -11.4, 2.4], [33.2, -10.2, 2.6], [33.4, -9, 2.6], [34.2, -8, 2.4], [35.4, -7.4, 2.4]].entries()) m.taper('fringe_' + e + i, 'head', [[s * 3.1, y + 1.2, z], [s * 3.5, y - l * 0.6, z + l * 0.55]], [1.8, 1], [0.5, 1], face, { parts: 2, ref: [s, 0, 0] });
  // pale flecks on the hood
  for (const [i, [y, z, l]] of [[39.6, -9.4, 1.6], [38, -8.4, 1.8], [36.4, -7.6, 1.8], [37.6, -6.4, 1.5], [35.4, -5.8, 1.6], [40.8, -4.4, 1.8], [39.6, -3.2, 1.4], [41.6, -8, 1.5]].entries()) { const c = ray([s * 40, y, z], [-s, 0, 0], /^hood/); if (c) slab('fleck_' + e + i, 'head', add(c, [s * 0.15, l / 2, -l * 0.2]), add(c, [s * 0.15, -l / 2, l * 0.2]), 0.7, 1, [s, y > 40 ? 0.6 : 0.1, 0], fleck, 0); }
}
for (const [i, x] of [-1.6, 0, 1.5].entries()) m.taper('tuft' + i, 'head', [[x, 42.2, -7.6 + i * 0.4], [x * 1.2, 43.6, -6]], [1, 0.8], [0.4, 0.4], fleck, { parts: 2 });

// ---- the carved wings on his back
const W1 = [[[-7.4, 49.4, 4.6], 5.2, 3.7], [[-6.8, 45, 4.8], 5.9, 3.8], [[-4.6, 39.6, 5.4], 5.5, 3.6], [[-1.2, 34, 7.2], 4.2, 3.2], [[0.6, 29, 9], 3.3, 2.9], [[1.8, 24.6, 10.2], 3, 2.6]];
const W2 = [[[6.6, 51, 6.2], 4.5, 3.4], [[5.8, 45.6, 6.4], 4.8, 3.5], [[4.2, 40, 6.9], 3.5, 3], [[2.4, 34, 7.6], 2.5, 2.5], [[1.4, 31, 8], 2, 2.2]];
for (const [n, P, mat] of [['wing_a', W1, wood], ['wing_b', W2, wood2]]) {
  skin(n, 'body', along(P), 8, 2, mat, { fit: 0, more: 0.3 });
  for (let i = 0; i + 1 < P.length; i++) m.bar(n + '_k' + i, 'body', P[i][0], P[i + 1][0], [Math.round(P[i][1] * 1.4), Math.round(P[i][2] * 1.2)], mat, { ref: [0, 0, 1], over: 0.2 });
  // the rounded upper end
  const t = norm(sub(P[0][0], P[1][0])), [c, rx, rz] = P[0], x = norm(cross(t, [0, 0, 1])), up = (o, k) => add(c, add(scl(t, o), scl(x, k)));
  for (const [i, [w, dd, h]] of [[1.62, 1.2, 0.5], [1.2, 1.62, 0.5], [1.1, 1.1, 1]].entries()) m.bar(n + '_t' + i, 'body', up(-1, 0), up(h, 0), [Math.round(rx * w), Math.round(rz * dd)], mat, { ref: [0, 0, 1] });
}
// the tail of the light one: a curved horn
skin('wing_tail', 'body', [hr(26, 9.8, 3.1, 2.7, 80, 1.6), hr(23.8, 10.5, 3, 2.5, 120, 2), hr(22.7, 12.2, 2.6, 1.9, 160, 2.5), hr(23.1, 14.2, 1.8, 1.2, 205, 3.1), hr(25, 15.9, 0.3, 0.3, 230, 3.7)], 8, 2, wood, { fit: 0, more: 0.2 });
// carvings: a middle seam with leaves, on the side of the art and on the back
line('body', [[19.4, 49.6], [20.4, 45], [21.8, 40]], 0.5, carve, /^wing_a/);
for (const [a, b, c] of [[[18, 44.8], [19.6, 43.8], [20.6, 41.4]], [[23, 46], [21.8, 44], [21.6, 41.6]]]) line('body', [a, b, c], 0.5, carve, /^wing_a/);
line('body', [[28.6, 46], [29.4, 43.6], [28.4, 41.4], [28, 44], [28.6, 46]], 0.5, carve2, /^wing_b/);
const B = [0, 0, 1];
line('body', [[-7.2, 49], [-5, 42.4], [-2.6, 36]], 0.5, carve, /^wing_a/, B, 0.2, behind); line('body', [[6.4, 49.4], [5, 43], [3.2, 37]], 0.5, carve2, /^wing_b/, B, 0.2, behind);
for (const [y, k] of [[45.6, 0], [42.6, 1], [39.6, 2]]) { const xa = -7.4 + (49.8 - y) * 0.37, xb = 6.5 - (49.8 - y) * 0.24; for (const s of [-1, 1]) { line('body', [[xa, y - 1.6], [xa + s * 2.6, y + 1.2]], 0.5, carve, /^wing_a/, B, 0.2, behind); line('body', [[xb, y - 1.6], [xb + s * 2, y + 1.2]], 0.5, carve2, /^wing_b/, B, 0.2, behind); } }
// rope round both, twice, crossing
/** A band round the two wings at height y, leaning by `tilt`. */
const band = (n, c, rx, rz, tilt, count = 12) => { const at = a => [c[0] + rx * Math.sin(a), c[1] + tilt * Math.sin(a), c[2] - rz * Math.cos(a)]; for (let i = 0; i < count; i++) { const a = i * 2 * Math.PI / count, b = (i + 1) * 2 * Math.PI / count, A = at(a), D = at(b); m.bar(n + i, 'body', A, D, [1, 1], rope, { ref: norm(sub(mid(A, D), c)), over: 0.35, inflate: 0.05 }); } };
band('rope_a', [0.6, 38.4, 6.4], 7.9, 4.5, -0.9); band('rope_b', [0.6, 37.2, 6.6], 7.4, 4.5, 0.9); band('rope_c', [0.8, 33.4, 7.6], 5.4, 4.2, 1.2);

// ---- straps across the chest and round the waist, bone dolls, the sickle
const cloth = /^(torso|skirt|cowl)/;
/** A strap right round the bent back, leaning by `rise` from side to side; the torso ovals give its distance. */
const TORSO = [[24.6, 5.6, 5.2, 1.2], [28.4, 7, 5.9, 0.4], [32.4, 7.6, 6.3, -0.8], [36, 6.4, 5.8, -2]];
const sash = (n, y0, rise, sway, w) => { const at = a => { const y = y0 + rise * Math.sin(a) - sway * Math.cos(a); let i = 0; while (i < 2 && TORSO[i + 1][0] < y) i++; const t = (y - TORSO[i][0]) / (TORSO[i + 1][0] - TORSO[i][0]), [rx, rz, z] = [1, 2, 3].map(k => TORSO[i][k] + (TORSO[i + 1][k] - TORSO[i][k]) * t); return [(rx + 0.25) * Math.sin(a), y, z - (rz + 0.25) * Math.cos(a)]; }; for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7, b = a + Math.PI / 7; m.bar(n + i, 'body', at(a), at(b), [w, 1], strap, { ref: [Math.sin(a + 0.22), 0, -Math.cos(a + 0.22)], over: 0.3, inflate: -0.05 }); } };
sash('sash_a', 29, 4, -0.4, 1); sash('sash_b', 28, -2.8, 0.6, 1);
skin('belt', 'body', ovals([[25.4, 0, 6, 5.7, 1.2], [24.2, 0, 6.3, 5.9, 1.2]]), 14, 2, strap, { fit: 0.2 });
for (const [i, x, y] of [[0, 16.8, 23.4], [1, 18.8, 23.8], [2, 21.2, 24]]) {
  const p = art(x, y, cloth), n = 'doll' + i; if (!p) continue;
  const c = add(p, scl(TO_US, 0.6));
  m.bar(n + '_c', 'body', add(c, [0, 0.8, 0]), add(c, [0, -0.6, 0]), [1, 1], rope, { ref: TO_US, inflate: -0.3 });
  m.bar(n, 'body', add(c, [0, -0.5, 0]), add(c, [0, -1.6, 0]), [2, 1], doll, { ref: TO_US, inflate: -0.2 });
  m.bar(n + '_b', 'body', add(c, [0, -1.6, 0]), add(c, [0, -3.2, 0]), [1, 1], doll, { ref: TO_US, inflate: i ? -0.1 : 0.2 });
}
m.taper('sickle', 'body', [[7.4, 24.6, 0.8], [9.4, 20, 0.4], [10.4, 15, 0.2]], [1.2, 1.2], [0.9, 0.9], strap, { parts: 3 });
m.taper('sickle_h', 'body', [[9.8, 18.8, 0.4], [10.2, 18, 2.8], [10.7, 15.6, 4], [10.9, 13.2, 3.2], [10.9, 12, 0.6]], [1.3, 1.3], [0.4, 0.4], strap, { parts: 10 });

// ---- arms
/** A fist: a round lump about `ax`, the thing it holds, with three lines between the fingers and a thumb. */
function fist(n, parent, c, ax, fwd) {
  const y = norm(ax), z = norm(sub(fwd, scl(y, dot(fwd, y)))), x = cross(y, z), pt = (h, r, a, k = 0) => add(c, add(scl(y, h), add(scl(x, (r + k) * Math.sin(a)), scl(z, (r + k) * Math.cos(a))))), ring = (h, r) => ({ c: pt(h, 0, 0), at: a => pt(h, r, a) });
  m.bar(n, parent, pt(-2.4, 0, 0), pt(2.4, 0, 0), [4, 4], skin1, { ref: z, inflate: -0.15 });
  skin(n + '_s', parent, [ring(-2.6, 1.9), ring(-1.3, 2.7), ring(1.3, 2.7), ring(2.6, 1.9)], 8, 2, skin1, { fit: 0 });
  // the gaps between the fingers, on the side that closes round the handle
  for (const h of [-1.3, 0, 1.3]) for (let i = -2; i < 2; i++) { const a = i * Math.PI / 4, b = a + Math.PI / 4, R = 2.6; slab(n + '_g' + h * 10 + '_' + (i + 2), parent, pt(h, R, a, 0.1), pt(h, R, b, 0.1), 0.35, 1, add(scl(x, Math.sin(a + 0.39)), scl(z, Math.cos(a + 0.39))), gapM, 0.05); }
  m.taper(n + '_t', parent, [pt(2, 2.4, -2.4), pt(1.4, 3, -1.4), pt(0.6, 3, -0.6)], [1.5, 1.4], [1.1, 1.1], skin1, { parts: 3, ref: z });
}
/** Feathers hanging round a sleeve: rows of pointed slabs from A to B, r = how far out. */
function plumes(n, parent, A, D, rows, count, r0, r1, l, mat) {
  const t = norm(sub(D, A)), x = norm(cross(t, [0.3, 0, 1])), z = cross(x, t);
  for (let i = 0; i < rows; i++) for (let k = 0; k < count; k++) {
    const a = (k + (i % 2) * 0.5) * 2 * Math.PI / count, q = i / Math.max(1, rows - 1), o = add(scl(x, Math.cos(a)), scl(z, Math.sin(a))), r = r0 + (r1 - r0) * q, p = add(add(A, scl(sub(D, A), q * 0.78)), scl(o, r - 0.8));
    m.taper(n + '_' + i + '_' + k, parent, [p, add(add(p, scl(t, l)), scl(o, 1.3))], [2.6, 1], [0.6, 1], mat, { parts: 2, ref: o });
  }
}
// near arm: bent up before the chest, the mallet over the shoulder
m.joint('arm_r', 'body', [7, 33.4, 0.4]);
m.taper('arm_r_up', 'arm_r', [[6.4, 33.8, 0.2], [8.4, 30.4, 1.6], [9, 26.4, 2.4]], [6, 6.4], [4.6, 5], robe, { parts: 5 });
plumes('pl_r', 'arm_r', [6.8, 33.8, 0.6], [8.9, 28, 2.2], 3, 7, 3.2, 3, 3.6, plumeN);
m.joint('arm_r_low', 'arm_r', [9, 26, 2.2]);
m.taper('arm_r_fore', 'arm_r_low', [[9.2, 25.8, 2.4], [9.4, 27.6, 0], [9, 30.4, -2.6]], [3.8, 4], [3, 3.2], skin1, { parts: 6 });
m.ball('elbow', 'arm_r_low', [9.1, 25.8, 2.8], [5, 5, 5], skin1, { cut: 2 });
m.bar('arm_r_wrap', 'arm_r_low', [9.45, 27, 0.9], [9.3, 28.8, -1.2], [4, 4], wrap, { inflate: 0.15 });
const H0 = [9, 27, -6.8], H1 = [9.4, 37, -1.6], hd = norm(sub(H1, H0));
fist('fist_r', 'arm_r_low', [9.1, 31.6, -4.2], hd, [-0.2, -0.3, -1]);
m.bar('mallet_h', 'arm_r_low', H0, H1, [1, 1], strap, { inflate: 0.3, ref: [0, 0, 1] });
{ const L = norm(cross([1, 0, 0], hd)), c = add(H0, scl(hd, 9.4)), at = k => add(c, scl(L, k)); m.bar('mallet', 'arm_r_low', at(-3), at(3), [4, 4], steel, { ref: hd }); for (const s of [-1, 1]) m.bar('mallet_e' + (s + 1), 'arm_r_low', at(s * 2.4 - 0.5), at(s * 2.4 + 0.5), [4, 4], steel, { ref: hd, inflate: 0.18 }); }
// far arm: stretched out to the front, shaggy sleeve, the chisel point down
m.joint('arm_l', 'body', [-6.6, 32.4, -1.4]);
m.taper('arm_l_up', 'arm_l', [[-6, 32.6, -1.2], [-8, 29.4, -4.4], [-9, 26.4, -7.6]], [6, 6], [4.6, 4.6], plume, { parts: 5 });
plumes('pl_l', 'arm_l', [-6.8, 31.8, -2], [-9.2, 26, -8.4], 4, 7, 3.2, 3.2, 3.8, plume);
m.joint('arm_l_low', 'arm_l', [-9, 26.4, -7.6]);
m.taper('arm_l_fore', 'arm_l_low', [[-9, 26, -8], [-9.4, 24.8, -11], [-9.4, 24.8, -13]], [3.6, 3.8], [2.8, 3], skin1, { parts: 5 });
const C0 = [-9.4, 28.4, -13], C1 = [-9.4, 19.6, -16.6], cd = norm(sub(C1, C0));
fist('fist_l', 'arm_l_low', [-9.4, 24.8, -14.5], scl(cd, -1), [0, -0.2, -1]);
m.bar('chisel_t', 'arm_l_low', C0, add(C0, scl(cd, 2)), [3, 3], steel, { inflate: 0.1 }); m.bar('chisel', 'arm_l_low', C0, add(C0, scl(cd, 7)), [2, 2], steel);
m.taper('chisel_b', 'arm_l_low', [add(C0, scl(cd, 5.4)), C1], [2.4, 2], [1.8, 0.5], steel, { parts: 4 });

// ---- legs: bare human feet, the left well in front, the right behind
for (const [n, hip, knee, ankle, dir] of [['leg_l', [-3.6, 16, -2], [-4, 9.4, -5], [-4.4, 2.8, -6.2], -1], ['leg_r', [3.6, 16, 2.4], [3.8, 8.6, 5], [4.8, 3, 11.6], 1]]) {
  m.joint(n, 'body', hip); m.taper(n + '_up', n, [hip, knee], [4.4, 4.4], [3.6, 3.6], skin1, { parts: 4 });
  m.joint(n + '_low', n, knee); m.taper(n + '_sh', n + '_low', [knee, mid(knee, ankle), ankle], [3.6, 3.8], [2.7, 2.9], foot, { parts: 5 });
  const [x, , z] = ankle;
  m.taper(n + '_ft', n + '_low', [[x, 1.9, z + 1.2], [x, 1.7, z - 2], [x + dir * 0.4, 1.1, z - 5.6]], [3.2, 3.4], [4.6, 1.8], foot, { parts: 5, ref: [0, 1, 0] });
  m.ball(n + '_heel', n + '_low', [x, 1.5, z + 1.1], [3, 3, 3], foot, { cut: 1, flat: 'down' });
  for (let i = 0; i < 5; i++) { const u = (i - 2) * 0.95 * -dir; m.taper(n + '_to' + i, n + '_low', [[x + dir * 0.4 + u, 0.9, z - 5], [x + dir * 0.4 + u * 1.1, 0.6, z - 7.9 + i * 0.35]], [i ? 0.95 : 1.4, 1.3], [0.7, 0.8], foot, { parts: 2, ref: [0, 1, 0] }); }
}

// the whole head sits a little higher than it is written above: pushed up, everything on it goes along
{ const up = new Set(['head']); for (const b of m.bones) if (up.has(b.name) || up.has(b.parent)) { up.add(b.name); b.pivot = add(b.pivot, [0, 1.3, 0]); for (const c of b.cubes) c.from = add(c.from, [0, 1.3, 0]); } }

module.exports = { devoted_sculptor: m.done() };
