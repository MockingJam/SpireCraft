// Slimed Berserker (Act 3, Glory) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 46 px tall, 87 px wide:
//   * a huge heap of teal slime, almost twice as wide as high: a tall central hump (28 wide at half height, 40 at the foot,
//     narrowing to a round top), ONE soft mass whose sagging lobes lie over each other, with no face;
//   * two thick arms that leave it at half height, run out like arches and stand on the ground as pillars, the left one a heavy
//     slab, their feet spread out into webbed toes; a thin spur on each elbow; daylight between arms and body;
//   * two thin little arms higher up with two or three fingers, and two little legs with splayed feet in front;
//   * eleven sleepy eyes all over it, pointed dark almonds between swollen lids with a round orange iris, some half shut: one in
//     the brow, two in the middle, three along the foot, two on each arm;
//   * light blue bubbles everywhere, a few thin red veins, the very tips turning green.
// The hump is a single skin: its radius is the largest of a plain body and the lobes (ellipsoids), so that the folds are
// creases of one surface; only the three long creases of the art are painted as well, soft and unbroken.
// Bones the animation moves (scripted): body, head (the top of the hump), arm_l, arm_r (the standing arms), tent_0..2 (little arms).
const { model, solid, mottle3, noise3, smooth, sub, add, scl, dot, cross, norm, len } = require('../sculpt');

const RAD = Math.PI / 180, T3 = q => [0, 1, 2].map(i => q.map(r => r[i])), app = (Q, v) => Q.map(r => dot(r, v)), mid = (a, b) => scl(add(a, b), 0.5);
const m = model();

/** A slab whose outer face runs from A to B (its middle line), `w` wide (fractions allowed), `d` deep, looking along `out`. */
function slab(name, parent, A, B, w, d, out, mat, over = 0.3) {
  const y = norm(sub(B, A)), z = norm(sub(out, scl(y, dot(out, y)))), l = len(sub(B, A)) + 2 * over, W = Math.max(1, Math.ceil(w - 0.05)), g = Math.max(-0.45, (w - W) / 2), N = Math.max(1, Math.round(l - 2 * g));
  return m._put(m._add(name, parent, A, T3([cross(y, z), y, z])), [-W / 2, (len(sub(B, A)) - N) / 2, -g - d], [W, N, d], mat, Math.abs(g) > 0.005 ? { inflate: +g.toFixed(3) } : {});
}
/** One slab over the four corners p0 p1 (one end) and p2 p3 (the other end), looking away from `from`. */
function patch(name, parent, p, from, d, mat, { over = 0.3, fit = 0.1, more = 0.3 } = {}) {
  const A = mid(p[0], p[1]), B = mid(p[2], p[3]), w1 = len(sub(p[1], p[0])), w2 = len(sub(p[3], p[2]));
  let out = norm(cross(add(sub(p[1], p[0]), sub(p[3], p[2])), sub(B, A)));
  if (dot(out, sub(mid(A, B), from)) < 0) out = scl(out, -1);
  slab(name, parent, A, B, (w1 + w2) * (1 - fit) / 2 + Math.max(w1, w2) * fit + more, d, out, mat, over);
}
/** A skin of slabs over a row of rings; a ring is { c: centre, at: angle => point }. */
function skin(name, parent, R, n, d, mat, { skip = () => false, ...o } = {}) {
  const h = Math.PI / n;
  for (let i = 0; i + 1 < R.length; i++) for (let k = 0; k < n; k++) if (!skip(i, k)) { const a = k * 2 * h; patch(name + '_' + i + '_' + k, parent, [R[i].at(a - h), R[i].at(a + h), R[i + 1].at(a - h), R[i + 1].at(a + h)], mid(R[i].c, R[i + 1].c), d, mat, o); }
}
/** Rings round a path (arms): [point, half width in the plane of the path, half depth]. */
const along = P => P.map(([c, r, rz], i) => { const t = norm(sub(P[Math.min(P.length - 1, i + 1)][0], P[Math.max(0, i - 1)][0])), z = norm(sub([0, 0, 1], scl(t, t[2]))), x = cross(t, z); return { c, at: a => add(c, add(scl(x, r * Math.sin(a)), scl(z, -rz * Math.cos(a)))) }; });
/** A straight look from the front at (x, y): the point where it meets what is built so far (dir 1), or from behind (dir -1). */
function hit(x, y, dir = 1) {
  let best = 1e9;
  for (const e of Object.values(m.map)) for (const c of e.bone.cubes) {
    const q = T3(e.Q), o = app(q, sub([x, y, -200 * dir], e.P)), v = app(q, [0, 0, dir]), g = c.inflate || 0, lo = sub(c.from, e.bone.pivot);
    let t0 = -1e9, t1 = 1e9;
    for (let i = 0; i < 3; i++) {
      const a = lo[i] - g, b = lo[i] + c.size[i] + g;
      if (Math.abs(v[i]) < 1e-9) { if (o[i] < a || o[i] > b) t1 = -1e9; continue; }
      const s = (a - o[i]) / v[i], t = (b - o[i]) / v[i]; t0 = Math.max(t0, Math.min(s, t)); t1 = Math.min(t1, Math.max(s, t));
    }
    if (t0 <= t1) best = Math.min(best, t0);
  }
  return best > 1e8 ? null : [x, y, -200 * dir + best * dir];
}
/** The way the surface looks there, from three looks beside each other. */
function facing(x, y, dir = 1, e = 1.2) {
  const p = [hit(x - e, y, dir), hit(x + e, y, dir), hit(x, y - e, dir), hit(x, y + e, dir)];
  if (p.some(q => !q)) return [0, 0, -dir];
  const n = norm(cross(sub(p[1], p[0]), sub(p[3], p[2])));
  return n[2] * dir > 0 ? scl(n, -1) : n;
}

// ---- the shape of the hump: [y, middle x, half width, depth to the front, depth to the back] and the lobes that bulge out of it
const BASE = [[0, 0, 19.2, 15, 16], [3.4, -0.2, 19, 14.4, 15], [8, 0, 17.8, 13.4, 14.2], [12, 0.2, 15.8, 13.2, 13.2], [18, -0.2, 14.6, 12.6, 12.2], [24, 0, 14.2, 11.6, 11.6], [29, 0.7, 13.8, 10.2, 11], [34.5, 0.8, 12.9, 10, 10.4], [38.6, 0.6, 11, 8.8, 9], [42, 0.4, 7.8, 6.6, 6.8], [43.8, 0.2, 4.4, 3.9, 3.9]];
const baseAt = y => { let i = 0; while (i < BASE.length - 2 && y > BASE[i + 1][0]) i++; const [a, b] = [BASE[i], BASE[i + 1]], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return a.map((v, k) => v + (b[k] - v) * t); };
const LOBES = [   // centre, half axes, lean (degrees, > 0: the top leans to +x)
  [[1.6, 34.8, -1.4], [12.8, 9.2, 12], 0],                  // the brow, hanging over the middle
  [[-8, 23.6, -2.4], [6.8, 12.6, 10], 12],                  // the long one on the left
  [[2, 26, -2.2], [10, 7.6, 10.2], 0],                     // the upper middle
  [[9.6, 21.4, -2.6], [5.6, 9, 10.6], -8],                    // the drop on the right
  [[0.4, 17, -3.2], [9.6, 9.8, 11.6], 0],                         // the middle
  [[-8.6, 4.8, -4.6], [11, 12.6, 13.2], 14],                // the belly on the left
  [[9.4, 4.8, -4.2], [10.4, 12.4, 12.8], -16],               // and on the right
  [[5.6, 20, 3.4], [8.6, 10.6, 10.4], 8], [[-7, 7.4, 3.8], [11.6, 12.2, 12.6], -6], [[8.4, 4.6, 3.6], [10.8, 9.8, 12.4], 0],   // the back
].map(([c, r, lean]) => ({ c, r, s: Math.sin(lean * RAD), k: Math.cos(lean * RAD) }));
/** How far the surface is from the axis at height y in direction a (0 = front), and how much nearer the second lobe is. */
function reach(a, y) {
  const [, cx, rx, rf, rb] = baseAt(y), sn = Math.sin(a), cs = Math.cos(a), all = [1 / Math.hypot(sn / rx, cs / (cs > 0 ? rf : rb))];
  for (const { c, r, s, k } of LOBES) {
    const to = ([x, h, z]) => [(x * k - h * s) / r[0], (x * s + h * k) / r[1], z / r[2]], o = to([cx - c[0], y - c[1], -c[2]]), d = to([sn, 0, -cs]);
    const A = dot(d, d), B = dot(o, d), D = B * B - A * (dot(o, o) - 1);
    if (D > 0) all.push((-B + Math.sqrt(D)) / A);
  }
  all.sort((p, q) => q - p);
  return { r: all.reduce((t, v) => t + (v / all[0]) ** 14, 0) ** (1 / 14) * all[0], fold: all[0] - (all[1] ?? 0), cx };
}
const on = (a, y) => { const { r, cx } = reach(a, y); return [cx + r * Math.sin(a), y, -r * Math.cos(a)]; };

// ---- slime: an even teal; the sides darker and greener, green only at the very tips, a violet breath here and there. The
// game's light is taken out again (faces that look up get darker, those that look down lighter), so that the mass stays soft
const even = (p, n) => (n[1] > 0 ? 1.5 : 2.4) * n[1];
const TEAL = ['#74e6f0', '#69d0da', '#5fbdc6', '#56aab2', '#4d989f', '#43858b'];
const side = (p, n) => { const k = Math.abs(n[0]), t = smooth((k - 0.6) / 0.35) * (n[1] < 0 ? 0.95 : 0.8); return t > 0.02 ? { color: n[1] < -0.03 ? '#86ece8' : '#72d6d4', t } : 0; };   // the game's light hardly reaches faces that look straight sideways
const violet = p => { const t = smooth((noise3(p, 9, 14) - 0.55) / 0.2) * 0.3; return t > 0.02 ? { color: '#7ba2c8', t } : 0; };
const slimeOf = (o = {}) => solid(TEAL, { y: [0, 44], grad: 0.5, start: 0.8, ...o, paint: [even, mottle3(0.5, 7, 3), side, violet].concat(o.paint || []) });
/** The three long creases of the art, seen from the front: under the brow, down the inner edge of the long left lobe, between the bellies. */
const CREASE = [[[-6, 32.4], [-2, 30.6], [3, 29.2], [8, 29], [13, 30.2]], [[-4.4, 31.4], [-3.4, 28], [-3.2, 24.6], [-4.6, 20.6], [-7, 17]], [[1, 14.4], [1.3, 10], [2, 5.6]]];
const folds = p => { if (p[2] > 0) return 0; let d = 9; for (const L of CREASE) for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], v = [b[0] - a[0], b[1] - a[1]], q = [p[0] - a[0], p[1] - a[1]], t = Math.max(0, Math.min(1, (q[0] * v[0] + q[1] * v[1]) / (v[0] ** 2 + v[1] ** 2))); d = Math.min(d, Math.hypot(q[0] - v[0] * t, q[1] - v[1] * t)); } const t = smooth((1.7 - d) / 1.5) * 0.26; return t > 0.03 ? { color: '#3f8088', t } : 0; };
const slime = slimeOf({ paint: folds }), limb = slimeOf({ y: [0, 30], start: 1.1 });
const tip = at => slimeOf({ y: [0, 40], start: 1.2, paint: [p => { const t = smooth(1.2 - len(sub(p, at)) / 4.6) * 0.85; return t > 0.02 ? { color: '#4fd0ae', t } : 0; }] });
const bubble = solid(['#7ee6f6', '#6cdaea', '#58c6d6'], { y: [0, 44], grad: 0.6, start: 0.4, paint: even });
const dark = solid(['#41767e', '#3a6a72', '#335e65'], { y: [0, 40], paint: even }), rimM = slimeOf({ start: 2.3 }), lidM = slimeOf({ start: 2.9 }), iris = solid(['#f0b05c', '#e6a24c', '#cf8c3c'], { y: [0, 40], grad: 0.6, start: 0.4 });
const red = solid(['#d87c74', '#c86e68'], { y: [0, 44] }), pale = solid(['#a88f9a', '#9a828e'], { y: [0, 44] });

m.joint('body', null, [0, 6, 0]);
m.joint('head', 'body', [1, 27, 0]);

// ---- the hump: twelve columns in front, eight behind
for (const [w, h, d, y] of [[34, 6, 18, 0.2], [24, 6, 24, 0.2], [27, 12, 15, 5], [18, 12, 20, 5], [23, 14, 12, 16], [16, 14, 17, 16]]) m.box('body', [0.3 - w / 2, y, -d / 2], [w, h, d], slime);
for (const [w, h, d, y] of [[20, 9, 11, 29], [14, 9, 15, 29], [15, 5, 9, 36], [10, 5, 12, 36]]) m.box('head', [1 - w / 2, y, -d / 2], [w, h, d], slime);
m.ball('neck', 'body', [1, 28, 0], [24, 9, 19], slime);                       // round slime under the head, seen when the head tips back
const COLS = [...Array.from({ length: 11 }, (_, i) => -90 + i * 18), ...Array.from({ length: 8 }, (_, i) => 112.5 + i * 22.5)].map(v => v * RAD);
/** Y: the rows in front, Z: the longer rows of the eight columns behind. */
const hump = (name, parent, F, Z) => { for (let k = 0; k + 1 < COLS.length; k++) for (let Y = k < 10 ? F : Z, i = 0; i + 1 < Y.length; i++) patch(name + '_' + i + '_' + k, parent, [on(COLS[k], Y[i]), on(COLS[k + 1], Y[i]), on(COLS[k], Y[i + 1]), on(COLS[k + 1], Y[i + 1])], [0.5, (Y[i] + Y[i + 1]) / 2, 0], 3, slime, { over: 0.35, more: 0.4 }); };
hump('hump', 'body', [0.1, 4.4, 8.6, 12.4, 16, 20, 24.6, 29.4], [0.1, 3.6, 8.4, 13.4, 18.6, 24, 29.4]);
hump('top', 'head', [28.8, 31.6, 35, 38.8, 42], [28.8, 34.4, 38.8, 42]);
skin('crown', 'head', [42, 43.7].map(y => ({ c: [0.4, y, 0], at: a => on(a, y) })), 8, 3, slime, { over: 0.4 });
m.box('head', [-3.8, 41, -2], [8, 3, 4], slime); m.box('head', [-1.8, 41, -4], [4, 3, 8], slime, { inflate: -0.02 }); m.box('head', [-2.8, 41, -3], [6, 3, 6], slime, { inflate: 0.02 });

m.ball('puddle', 'body', [5.2, 2.5, -15.4], [11, 5, 8], slimeOf({ start: 0.9 }), { cut: 2, flat: 'down' });   // a small lobe that lies on the ground in front

// ---- the standing arms
m.joint('arm_l', 'body', [-12, 24, 0.5]); m.joint('arm_r', 'body', [12, 22.5, -0.5]);
const AL = [[[-10, 23.2, 0.5], 3.8, 4], [[-16.4, 24.6, 1], 3.2, 3.8], [[-22, 23, 1.6], 4.9, 4.6], [[-25.2, 18.6, 2], 5.8, 5.2], [[-26.8, 12.6, 2], 6.3, 5.6], [[-27.8, 6.4, 2], 7.2, 6.4], [[-27.8, 1.9, 2], 9.9, 8.3]];
const AR = [[[10, 21.5, -0.5], 4, 4], [[18, 24, -1.6], 3.7, 3.9], [[25.6, 22.6, -3], 3.4, 3.7], [[30, 17.6, -4], 3.5, 3.8], [[31.4, 11.4, -4.7], 4, 4.2], [[32, 5.4, -5], 5.6, 5.2], [[32, 1.9, -5], 9.3, 7.7]];
for (const [n, P] of [['arm_l', AL], ['arm_r', AR]]) {
  skin(n + '_s', n, along(P), 8, 3, limb, { fit: 0, more: 0.4, skip: i => i === 0 });
  const pivot = m.map[n].P;                                                      // a round shoulder on the pivot, so that no flat end swings out of the body
  m.ball(n + '_ball', n, pivot, n === 'arm_l' ? [9, 9, 9] : [8, 8, 8], limb);
  for (let i = 0; i + 3 < P.length; i++) m.bar(n + '_k' + i, n, i ? P[i][0] : pivot, P[i + 1][0], i ? [Math.round(P[i][1] * 1.2), Math.round(P[i][2] * 1.2)] : [6, 6], limb, { ref: [0, 0, 1], over: i ? 0.6 : 0.3 });
}
// flat soles flush with the rim, seen when the arms go up (the painter lifts faces that look down, so they start darker)
const sole = solid(['#4a929a', '#44888f'], { y: [0, 40], paint: mottle3(0.8, 6, 3) });
for (const [n, x, z, S] of [['arm_l', -27.8, 2, [[19, 6, 0], [8, 16, 0], [17, 6, 50], [17, 6, -50]]], ['arm_r', 32, -5, [[18, 6, 0], [7, 15, 0], [16, 6, 50], [16, 6, -50]]]]) S.forEach(([w, d, turn], i) => m.tilt(n + '_sole' + i, n, [x, 2 - i * 0.02, z], [w, 4, d], [0, turn, 0], limb, { faceMat: { down: sole } }));   // four crossing boxes: an even eight-sided sole
/** Toes and fingers: root, bend, tip; few long pieces, only the very tip is green. */
const digit = (n, parent, pts, w0, w1, parts) => m.taper(n, parent, pts, w0, w1, tip(pts[pts.length - 1]), { parts, ref: [0, 0, 1], ease: parts === 3 ? 1.5 : 1 });
/** A thick toe: a six-sided cone of slabs, so that it runs out without ledges. */
const cone = (n, parent, P) => skin(n, parent, along(P), 6, 2, tip(P[P.length - 1][0]), { fit: 0, more: 0.3, over: 0.2 });
cone('toe_la', 'arm_l', [[[-29, 6.4, 1], 5, 4.6], [[-35, 5, -0.4], 3.5, 3.4], [[-40.2, 3.8, -1.4], 1.3, 1.4]]);
cone('toe_lb', 'arm_l', [[[-29, 2.8, -1], 3, 3.8], [[-34.4, 2.2, -4], 2.1, 2.6], [[-38.8, 1.3, -6], 1.1, 1.1]]);
digit('toe_lc', 'arm_l', [[-25, 2.6, 1], [-20.8, 1.7, -0.5], [-16.4, 0.7, -1]], [5, 7], [0.5, 0.6], 5);
digit('toe_ld', 'arm_l', [[-28, 2.4, 4], [-30.4, 1.5, 9], [-31.4, 0.7, 13.6]], [6.4, 4.6], [0.5, 0.5], 5);
digit('toe_ra', 'arm_r', [[29, 2.6, -6], [24.5, 1.7, -8], [18.8, 0.7, -9]], [5, 7], [0.5, 0.6], 5);
cone('toe_rb', 'arm_r', [[[34, 3.4, -5.6], 3.6, 4], [[40.4, 2.1, -7], 2.1, 2.4], [[46.2, 1.2, -8], 1.1, 1.1]]);
digit('toe_rc', 'arm_r', [[34, 2.4, -7], [38, 1.4, -11], [41.4, 0.7, -14]], [5, 7], [0.5, 0.6], 5);
digit('toe_rd', 'arm_r', [[34, 2.4, -3], [36, 1.5, 2], [37, 0.7, 6.4]], [6.4, 4.6], [0.5, 0.5], 5);
digit('spur_l', 'arm_l', [[-21, 24.4, 1.6], [-25, 26.8, 1.2], [-29.4, 28.8, 0.6]], [4.4, 3.8], [0.6, 0.6], 5);
digit('spur_r', 'arm_r', [[31, 18.4, -4.4], [34.4, 15.4, -5], [38, 15.4, -5.4], [41.6, 17.4, -5.6]], [4, 3.6], [0.7, 0.7], 6);
cone('skirt_r', 'body', [[[13, 8.4, -3], 5.6, 6.4], [[19.4, 5.6, -5], 3.4, 4], [[24.8, 3.4, -6], 0.7, 0.8]]);     // the belly runs out into a long pointed lobe on both sides
cone('skirt_l', 'body', [[[-13, 6, -4], 4.8, 6], [[-18.4, 3.6, -5.6], 2.8, 3.4], [[-23, 1.8, -6.8], 0.7, 0.8]]);

// ---- the little arms, the little legs
m.joint('tent_0', 'body', [-10.5, 29.6, 0]);
digit('fin_a', 'tent_0', [[-9.5, 32.4, 0], [-14, 30.2, -0.6], [-19, 31.2, -1.2]], [3.8, 3.8], [2.4, 2.4], 5);
digit('fin_b', 'tent_0', [[-17.6, 31, -1], [-20.4, 32.6, -1.4], [-23.6, 32.6, -1.6]], [2.4, 2.4], [0.45, 0.45], 3); digit('fin_c', 'tent_0', [[-17.6, 30.8, -1], [-21, 30, -1.6], [-24.4, 28.2, -2]], [2.4, 2.4], [0.45, 0.45], 3); digit('fin_d', 'tent_0', [[-18, 30.8, -1], [-20.4, 28.8, -1.4], [-21.4, 26, -1.6]], [2.4, 2.4], [0.45, 0.45], 3);
m.joint('tent_1', 'body', [9.5, 34.4, 0]);
digit('fin_e', 'tent_1', [[8.4, 37.4, 0], [14.4, 36.6, -0.6], [20, 38.8, -1.2], [23.6, 38.6, -1.6]], [4.2, 4.2], [2.8, 2.8], 6);
digit('fin_f', 'tent_1', [[22, 39, -1.4], [24.6, 39, -1.8], [26.8, 36.2, -2]], [2.8, 2.8], [0.45, 0.45], 3); digit('fin_g', 'tent_1', [[21.6, 38.2, -1.4], [23.4, 36, -1.8], [25.4, 34.2, -2]], [2.6, 2.6], [0.45, 0.45], 3);
m.joint('tent_2', 'body', [4, 25, 10]);
digit('fin_h', 'tent_2', [[4, 25, 9], [6, 24.4, 15], [5, 27.4, 19]], [4.2, 4.2], [2.4, 2.4], 5); digit('fin_i', 'tent_2', [[5.2, 26.4, 18], [3.4, 29, 19.6], [3.4, 32, 19.4]], [2.6, 2.6], [0.45, 0.45], 3); digit('fin_j', 'tent_2', [[5.2, 26.4, 18], [7.4, 28.4, 20], [8.8, 31.2, 20.4]], [2.6, 2.6], [0.45, 0.45], 3);
digit('leg_a', 'body', [[-1.6, 10, -13.6], [-1, 6, -19.4], [-1, 1.2, -21.4]], [4.2, 4], [2.6, 2.8], 4);
for (const [i, t] of [[0, [-7.2, 0.6, -23]], [1, [-1.4, 0.5, -25.8]], [2, [4.4, 0.6, -23]]]) digit('leg_at' + i, 'body', [[-1, 1.5, -20.8], t], [3.4, 2.8], [0.45, 0.45], 4);
digit('leg_b', 'body', [[-9, 7, -12], [-9, 4, -18.6], [-9.2, 0.9, -20.2]], [2.8, 2.8], [1.8, 1.8], 3);
for (const [i, t] of [[0, [-12.2, 0.5, -21]], [1, [-7.8, 0.5, -22.6]]]) digit('leg_bt' + i, 'body', [[-9.2, 1, -19.8], t], [2, 2], [0.4, 0.4], 2);

// ---- eyes: a dark flat almond, framed by swollen lids whose inner edge is its outline, and a round iris that stands upright.
// lean: the long axis, degrees; r: how wide the iris is; half: the upper lid hangs down to the middle
function eye(name, parent, x, y, w, h, lean, { r = 1.6, off = 0, half = 0, dir = 1, seg = 3 } = {}) {
  const n = norm(add(facing(x, y, dir, 1.6), [0, 0, -0.35 * dir])), p = hit(x, y, dir), X0 = scl(norm(cross([0, 1, 0], n)), -dir), U0 = norm(sub([0, 1, 0], scl(n, n[1]))), k = lean * RAD, X = add(scl(X0, Math.cos(k)), scl(U0, Math.sin(k))), U = add(scl(X0, -Math.sin(k)), scl(U0, Math.cos(k)));
  const at = (a, b, o) => add(p, add(scl(n, o), add(scl(X, a), scl(U, b)))), up = (a, b, o) => add(at(off, 0, o), add(scl(X0, a), scl(U0, b)));
  const plate = (nm, a, b0, b1, pw, o, mat) => slab(name + nm, parent, at(a, b0, o), at(a, b1, o), pw, 2, n, mat, 0);
  plate('_d0', 0, -h / 2, h / 2, w * 0.6, 0.4, dark); if (h > 3.2) plate('_d1', 0, -h * 0.28, h * 0.28, w * 0.92, 0.38, dark);
  const lw = Math.min(1.1, 0.5 + h * 0.15);
  for (const s of [-1, 1]) for (let i = 0; i < seg; i++) { const q = t => at(t * (w / 2 + 0.25), s * (h / 2 * (1 - Math.abs(t) ** 1.7) + lw / 2 - 0.1), 0.85), t0 = -1 + 2 * i / seg; slab(name + '_l' + (s + 1) + i, parent, q(t0), q(t0 + 2 / seg), lw, 2, n, half && s > 0 ? lidM : rimM, 0.25); }
  if (half) {   // the lid fills the upper half, its lower edge is straight
    plate('_h0', 0, 0, h * 0.28, w * 0.9, 0.95, lidM); plate('_h1', 0, 0.2, h * 0.52, w * 0.6, 0.93, lidM);
    slab(name + '_i', parent, up(0, -h * 0.2, 0.62), up(0, 0, 0.62), r, 1, n, iris, 0); slab(name + '_j', parent, up(0, -h * 0.34, 0.6), up(0, 0, 0.6), r * 0.6, 1, n, iris, 0);
  } else {
    slab(name + '_i', parent, up(0, -r / 2, 0.62), up(0, r / 2, 0.62), r * 0.72, 1, n, iris, 0); slab(name + '_j', parent, up(-r / 2, 0, 0.6), up(r / 2, 0, 0.6), r * 0.72, 1, n, iris, 0);
  }
}
eye('eye_0', 'head', 4, 32.8, 5.8, 4.2, -4, { r: 2.4, off: -1.1, half: 1 });
eye('eye_1', 'body', 3, 17.6, 4.8, 3, -30, { r: 1.7 });
eye('eye_2', 'body', 8.4, 21.4, 4.8, 2.9, -58, { r: 1.7 });
eye('eye_3', 'body', -12, 6.8, 5.8, 4.2, 0, { r: 2.2, half: 1 });
eye('eye_4', 'body', 15.8, 9.4, 4.2, 2.2, 0, { r: 1.7 });
eye('eye_5', 'body', 5.2, 1.9, 4, 1.4, 4, { r: 1.1 });
eye('eye_6', 'body', -11.6, 26.4, 5, 2.4, 80, { r: 1.3 });
eye('eye_7', 'arm_l', -19, 24, 3.4, 1.9, 10, { r: 1.3 });
eye('eye_8', 'arm_l', -24.8, 12, 3.6, 2.2, 66, { r: 1.5 });
eye('eye_9', 'arm_r', 29.2, 19.8, 2.6, 1.6, -24, { r: 1.1 });
eye('eye_10', 'arm_r', 31, 9.6, 4.4, 2.6, 42, { r: 1.8 });
eye('eye_11', 'body', 6.6, 21, 4.8, 2.9, 20, { r: 1.7, dir: -1, seg: 2 }); eye('eye_12', 'body', -8, 10.6, 5.6, 3.8, 0, { r: 2.2, half: 1, dir: -1 }); eye('eye_13', 'head', -3, 34, 4.2, 2.6, 12, { r: 1.6, dir: -1, seg: 2 });

// ---- bubbles, half sunk; veins, lines of thin slabs that follow the surface
let bn = 0;
const blob = (parent, x, y, r, dir = 1) => { const p = hit(x, y, dir); if (!p) return; const c = add(p, [0, 0, 0.2 * dir]), nm = 'bub' + bn++; for (let i = 0; i < 2; i++) m.tilt(nm + '_' + i, parent, c, i ? [r, Math.max(1, r - 2 || 1), r - 1] : [Math.max(1, r - 2 || 1), r, r - 1], [0, 0, 0], bubble, { inflate: r === 2 ? -0.05 - 0.02 * i : -0.05 * i }); if (r > 2) m.tilt(nm + '_2', parent, c, [r - 1, r - 1, r - 1], [0, 0, 0], bubble, { inflate: 0.15 }); };
for (const [q, x, y, r] of [['head', -2, 37, 3], ['head', -7.4, 38.6, 2], ['head', 8.6, 38.2, 2], ['body', -7.8, 29, 2], ['body', -5, 14.6, 2], ['body', -4.6, 10.6, 4], ['body', -12.6, 15, 2], ['body', 10.8, 26, 2],
  ['arm_l', -30, 15.8, 2], ['arm_l', -17, 26, 2], ['arm_r', 17.4, 24.2, 3], ['arm_r', 34, 5, 4]]) blob(q, x, y, r);
for (const [q, x, y, r] of [['head', 3, 37, 3], ['body', -8, 22, 3], ['body', 12, 12, 3]]) blob(q, x, y, r, -1);
let vn = 0;
const vein = (parent, mat, pts, dir = 1) => { for (let i = 0; i + 1 < pts.length; i++) { const a = hit(...pts[i], dir), b = hit(...pts[i + 1], dir); if (a && b && len(sub(a, b)) < 6) { const n = facing((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2, dir, 0.6); slab('vein' + vn++, parent, add(a, scl(n, 0.12)), add(b, scl(n, 0.12)), 0.3, 1, n, mat, 0.12); } } };
vein('head', red, [[2.4, 40], [4.8, 39.7], [7, 38.4], [8.8, 36.4], [9.8, 34]]); vein('head', red, [[7, 38.4], [7.4, 36.6], [8.2, 35]]);
vein('body', pale, [[-12.4, 22.6], [-11.4, 19.4], [-12.2, 16]]); vein('body', pale, [[-11.4, 19.4], [-9.8, 17]]);
vein('body', pale, [[10.8, 14.8], [9.6, 12], [9.8, 8.8], [9, 6]]); vein('body', pale, [[9.6, 12], [7.8, 9]]);
vein('arm_l', pale, [[-21.4, 21], [-23.6, 18], [-26, 15], [-26.8, 12]]); vein('arm_l', pale, [[-23.6, 18], [-22.8, 15.4]]);
vein('arm_r', pale, [[29.4, 17], [31, 14], [32, 11.4]]); vein('arm_r', pale, [[31, 14], [32.8, 13]]);

module.exports = { slimed_berserker: m.done() };
