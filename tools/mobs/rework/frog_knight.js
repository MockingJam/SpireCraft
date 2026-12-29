// Frog Knight (Act 3, Glory) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 48 px tall, 41 px long (built 1.5 times as large):
//   * a frog in plate armour sitting on a purple rhinoceros beetle twice its size;
//   * the beetle's horn: the whole front of the thorax sweeps up and forward into one long curved point (tip at x 1, y 24), and
//     under it a lighter, thinner head horn, straight, forked at the tip (x 0-2, y 18); between the two an open round bite;
//   * a big blunt teal frog head (11 long, 7 high) with dark warts, a tan lip, a dark patch behind the eye and one narrow, slanted,
//     glowing yellow eye with a black slit on each side;
//   * a black trident held slanting forward in the far hand (x < 0, the frog's right), higher than everything else: three pale barbed arrow
//     heads; the near hand holds the reins;
//   * blue-grey plate: a collar that flares up round the jaw, round pauldrons, big cuffs, dark ringed sleeves and hose, bare teal feet;
//   * a quilted brown saddle with a high pommel, red-brown straps with rings, black reins, an olive cloth behind the rider;
//   * six long thin black-violet legs with bent, toothed feet on grey ball joints; a grey belly in plates.
// Bones the animation moves (scripted): body, head (the frog's), arm_r (trident), arm_l, leg_l0..2, leg_r0..2.
// rhino_beetle.js holds a copy of the beetle, frog_trainer.js one of the frog: change them together.
const { model, solid, stripe3, fade3, mottle3, smooth, sub, add, scl, norm, cross, dot, len, basis } = require('../sculpt');

const T3 = q => [0, 1, 2].map(i => q.map(r => r[i]));   // the axes of a turn
const K = 1.5, YAW = 78, PITCH = 8, rad = Math.PI / 180, C = Math.cos(YAW * rad), S = Math.sin(YAW * rad), CP = Math.cos(PITCH * rad), SP = Math.sin(PITCH * rad);
/** The point that lies x pixels to the side (of the 48 px model) and is seen at (gx, gy) on the pixel grid of the art. */
const at = (x, gx, gy) => { const z = (gx - 21 - x * C) / S, near = x * S - z * C; return [x * K, Math.max(0, (gy - 2 + near * SP) / CP) * K, z * K]; };
/** Where the art shows a point of the near side. */
const seen = p => { const x = Math.abs(p[0]) / K, z = p[2] / K; return [21 + z * S + x * C, 2 + p[1] / K * CP - (x * S - z * C) * SP]; };
const VIEW = [S * CP, SP, -C * CP], flip = p => [-p[0], p[1], p[2]], L = (x, gx, gy) => flip(at(x, gx, gy)), mix = (p, q, t) => add(scl(p, 1 - t), scl(q, t));

/** A straight board from a to b, w wide and t thick (fractions allowed). Its outer face looks along n and holds the line a-b: in its middle, or as the edge it spreads from toward s. */
function lath(m, name, parent, a, b, n, w, t, mat, { s, e0 = 0, e1 = 0 } = {}) {
  const v = norm(sub(b, a)), l = len(sub(b, a)) + e0 + e1, W = Math.max(1, Math.ceil(w - 0.05)), g = Math.max(-0.42, (w - W) / 2), D = Math.max(1, Math.round(t - 2 * g)), N = Math.max(1, Math.round(l - 2 * g)), Q = basis(v, n);
  const dir = s ? Math.sign(dot(s, Q.map(r => r[0]))) : 0;
  return m._put(m._add(name, parent, a, Q), [-W / 2 + dir * (W / 2 + g), -e0 + (l - N) / 2, -D - g], [W, N, D], mat, Math.abs(g) > 0.005 ? { inflate: +g.toFixed(3) } : {});
}
/** A flat piece over four corners (a0-a1 one end, b0-b1 the other), looking away from `inside`: one board, or boards along both edges, so that the edges are straight (neat: a middle one on top, which keeps the ends straight too). */
function quad(m, name, parent, a0, a1, b0, b1, t, mat, inside, fan, neat) {
  const w0 = len(sub(a1, a0)), w1 = len(sub(b1, b0)), hi = Math.max(w0, w1), lo = Math.min(w0, w1), ma = mix(a0, a1, 0.5), mb = mix(b0, b1, 0.5);
  if (hi < 0.3 || len(sub(mb, ma)) < 0.2) return;
  let n = norm(cross(sub(b1, a0), sub(b0, a1)));
  if (dot(n, sub(mix(ma, mb, 0.5), inside)) < 0) n = scl(n, -1);
  if (hi - lo < 0.35 + 0.1 * hi || hi < 1.7) { lath(m, name, parent, ma, mb, n, (w0 + w1) / 2 + 0.1, t, mat, { e0: 0.25, e1: 0.25 }); return; }
  const tidy = neat && lo > 0.9, bw = tidy ? (hi - lo) / 2 + 0.7 : Math.min(hi / 2 + 0.25, Math.max(lo, hi * 0.3)), sunk = scl(n, tidy ? -0.07 : 0);
  if (tidy) lath(m, name + '_c', parent, ma, mb, n, lo, t, mat);
  [[a0, b0, a1, b1], [a1, b1, a0, b0]].forEach(([a, b, a_, b_], i) => {
    const v = norm(sub(b, a)); let s = sub(mix(a_, b_, 0.5), mix(a, b, 0.5)); s = norm(sub(s, scl(v, dot(s, v))));
    const slope = r => (len(r) < 0.2 ? 0 : dot(r, v) / Math.max(0.3 * len(r), dot(r, s)));
    lath(m, name + '_' + 'ab'[i], parent, add(a, sunk), add(b, sunk), n, bw, t, mat, { s, e0: fan ? Math.max(0, -slope(sub(a_, a))) * bw : 0, e1: fan ? Math.max(0, slope(sub(b_, b))) * bw : 0 });
  });
  if (!tidy && bw < hi / 2 - 0.2) lath(m, name + '_c', parent, ma, mb, n, Math.min(hi - 2 * bw + 0.6, lo + 0.3), t, mat);
}
/** The eight corners of a cross section: centre c, w wide along X, h high along U, upper and lower corners cut by the fractions t and b. */
function ring8({ c, X = [1, 0, 0], U, w, h, t = [0.29, 0.29], b = [0.29, 0.29] }) {
  const a = w / 2, d = h / 2, P = (x, u) => add(c, add(scl(X, x), scl(U, u)));
  return [P(a - t[0] * w, d), P(a, d - t[1] * h), P(a, b[1] * h - d), P(a - b[0] * w, -d), P(b[0] * w - a, -d), P(-a, b[1] * h - d), P(-a, d - t[1] * h), P(t[0] * w - a, d)];
}
/** A smooth form through cross sections (rows): plates from corner to corner, so that nothing steps. Also finds places on its own surface. */
class Loft {
  constructor(rows) { this.rows = rows; this.rings = rows.map(ring8); }
  build(m, name, parent, mat, { t = 1, caps = [], fan = false, neat = false, skip = [], hollow } = {}) {
    const { rows, rings } = this;
    for (let i = 0; i + 1 < rows.length; i++) {
      const p = rows[i], q = rows[i + 1], f = k => Math.max((p.t || [0.29, 0.29])[k], (q.t || [0.29, 0.29])[k], (p.b || [0.29, 0.29])[k], (q.b || [0.29, 0.29])[k]), W = Math.floor(Math.min(p.w, q.w) * (1 - f(0)) - 1), H = Math.floor(Math.min(p.h, q.h) * (1 - f(1)) - 1), mid = mix(p.c, q.c, 0.5);
      if (W > 0 && H > 0 && !hollow) m.bar(name + i + '_in', parent, p.c, q.c, [W, H], mat, { ref: norm(add(p.U, q.U)) });
      for (let k = 0; k < 8; k++) if (!(typeof skip === 'function' ? skip(i, k, norm(sub(mix(rings[i][k], rings[i][(k + 1) % 8], 0.5), p.c))) : skip.includes(k))) quad(m, name + i + '_' + k, parent, rings[i][k], rings[i][(k + 1) % 8], rings[i + 1][k], rings[i + 1][(k + 1) % 8], t, mat, mid, fan, neat);
    }
    for (const c of caps) {
      const i = c === 'a' ? 0 : rows.length - 1, R = rings[i], n = norm(sub(rows[i].c, rows[c === 'a' ? 1 : i - 1].c));
      for (let k = 0; k < 4; k++) { const e = (a, b) => len(sub(R[a], R[b % 8])), w = Math.min(e(k, k + 1), e(k + 4, k + 5)); if (w > 0.25) lath(m, name + c + k, parent, mix(R[k], R[k + 1], 0.5), mix(R[k + 4], R[(k + 5) % 8], 0.5), n, w, t, mat); }
    }
    return this;
  }
  /** The cross section at s (0 = first row). */
  ring(s) { const i = Math.min(this.rows.length - 2, Math.floor(s)); return this.rings[i].map((p, k) => mix(p, this.rings[i + 1][k], s - i)); }
  /** The place of the near side (x > 0) that the art shows at (gx, gy): p, its normal n, the way v along the form; off: how far the form was moved. */
  hit(gx, gy, off = [0, 0, 0]) {
    let best = { d: 99 };
    for (let i = 0; i + 1 < this.rows.length; i++) for (const k of [7, 0, 1, 2, 3]) {
      const [a, b, c, d] = [this.rings[i][k], this.rings[i][(k + 1) % 8], this.rings[i + 1][k], this.rings[i + 1][(k + 1) % 8]], mid = mix(this.rows[i].c, this.rows[i + 1].c, 0.5);
      if (len(cross(sub(d, a), sub(c, b))) < 0.05) continue;
      let n = norm(cross(sub(d, a), sub(c, b))); if (dot(n, sub(mix(mix(a, b, 0.5), mix(c, d, 0.5), 0.5), mid)) < 0) n = scl(n, -1);
      if (dot(n, VIEW) <= 0.03) continue;
      for (let u = 0; u <= 16; u++) for (let v = 0; v <= 16; v++) { const p = mix(mix(a, b, v / 16), mix(c, d, v / 16), u / 16); if (p[0] < -0.01) continue; const q = seen(sub(p, off)), e = Math.hypot(q[0] - gx, q[1] - gy); if (e < best.d) best = { d: e, p, n, v: norm(sub(mix(c, d, v / 16), mix(a, b, v / 16))) }; }
    }
    return best;
  }
}
/** A round tube with straight sides through [point, width] pairs. */
function tube(m, name, parent, list, mat, o = {}) {
  const pts = list.map(q => q[0]), rows = list.map(([c, w], i) => { const v = norm(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])), X = norm(cross(o.ref || [0, 0, 1], v)); return { c, X, U: cross(v, X), w, h: w }; });
  return new Loft(rows).build(m, name, parent, mat, o);
}
/** A pointed prong with straight edges from a to b, w thick at its root. */
function prong(m, name, parent, a, b, w, mat) {
  const v = norm(sub(b, a)), X = norm(cross(v, [0, 0.3, 1])), U = cross(X, v), o = (w - 1) / 2, tip = sub(b, scl(v, 0.8));
  for (const s of [-1, 1]) for (const q of [-1, 1]) m.bar(name + (s + 1) + (q + 1), parent, add(a, add(scl(X, s * o), scl(U, q * o))), tip, [1, 1], mat, { ref: U });
  m.taper(name + '_t', parent, [sub(b, scl(v, 1.6)), b], 0.7, 0.3, mat, { parts: 1 });
}
/** An eight-sided disc d across that looks along n: four boards crossing. */
function octo(m, name, parent, c, d, t, n, mat) {
  const o = norm(n), a = norm(Math.abs(o[1]) > 0.9 ? cross(o, [1, 0, 0]) : cross(o, [0, 1, 0])), b = cross(o, a), q = add(c, scl(o, t / 2));
  for (let k = 0; k < 4; k++) { const g = k * Math.PI / 4, v = add(scl(a, Math.cos(g) * d / 2), scl(b, Math.sin(g) * d / 2)); lath(m, name + (k ? '_' + 'abc'[k - 1] : ''), parent, sub(q, v), add(q, v), o, d * 0.414, t, mat); }
}
/** A sharp horn through [point, width] pairs: per piece four bars that run from the corners of the wide end to those of the narrow one, so that no edge steps. A width may be half of the one before, not less. */
function spire(m, name, parent, list, mat) {
  for (let i = 0; i + 1 < list.length; i++) {
    const [[a, wa], [b, wb]] = [list[i], list[i + 1]], q = T3(basis(sub(b, a), [0, 1, 0.3])), k = (wa - wb) / 2, W = Math.max(1, Math.ceil(wb - 0.05)), g = Math.max(-0.42, (wb - W) / 2);
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      const c = add(a, add(scl(q[0], x * k), scl(q[2], z * k))), v = sub(b, c), l = len(v), N = Math.max(1, Math.round(l + 0.35 - 2 * g));
      m._put(m._add(name + i + (x + 1) + (z + 1), parent, c, basis(v, q[2])), [-W / 2, (l - N) / 2, -W / 2], [W, N, W], mat, { inflate: +g.toFixed(3) });
    }
  }
}
/** An eight-sided rod d thick from a to b: four boards crossing. */
function rod(m, name, parent, a, b, d, mat, over = 0) {
  const v = norm(sub(b, a)), q = T3(basis(v, [0.05, 0.1, 1])), l = len(sub(b, a)) + 2 * over, D = Math.max(1, Math.round(d)), g = (d - D) / 2, W = Math.max(1, Math.round(d * 0.414 - 2 * g + 0.15)), N = Math.max(1, Math.round(l - 2 * g)), c = mix(a, b, 0.5);
  for (let k = 0; k < 4; k++) { const t = k * Math.PI / 4; m._put(m._add(name + '_' + k, parent, c, basis(v, add(scl(q[0], Math.sin(t)), scl(q[2], Math.cos(t))))), [-W / 2, -N / 2, -D / 2], [W, N, D], mat, { inflate: +g.toFixed(3) }); }
}
/** An open hoop about the point c, seen from the side: n thin bars. */
function hoop(m, name, parent, c, r, n, mat) { const e = j => add(c, [0, Math.sin(j * 2 * Math.PI / n) * r, Math.cos(j * 2 * Math.PI / n) * r]); for (let i = 0; i < n; i++) m.bar(name + i + '_l', parent, flip(e(i)), flip(e(i + 1)), [1, 1], mat, { inflate: -0.18, over: 0.25 }); }
/** A gauntlet closed round a rod through p along v: f = where the knuckles point, o = where the back of the hand looks. Four fingers side by side, a thumb across them; loose: a hand that holds nothing. */
function gauntlet(m, name, bone, p, v, f, o, mat, dark, loose) {
  v = norm(v); f = norm(sub(f, scl(v, dot(f, v)))); const O = cross(v, f), w = scl(O, Math.sign(dot(O, o))), at = (a, b, c) => add(p, add(scl(v, a), add(scl(f, b), scl(w, c))));
  lath(m, name, bone, at(-1.95, 0, 2.0), at(1.95, 0, 2.0), w, 3.6, 1.6, mat);
  lath(m, name + '_k', bone, at(-1.6, -0.1, 2.4), at(1.6, -0.1, 2.4), w, 2.6, 1, mat);
  lath(m, name + '_c', bone, at(-1.95, 0.1, 0.6), at(1.95, 0.1, 0.6), w, 3.2, 2, dark);
  for (let i = 0; i < 4; i++) {
    const a = (i - 1.5) * 1.1, r = [2.1, 2.35, 2.3, 2.0][i];
    lath(m, name + '_a' + i, bone, at(a, r - 0.3, 1.9), at(a, r, -1.5), f, 0.8, 1.1, mat);
    if (loose) lath(m, name + '_b' + i, bone, at(a, r, -1.3), at(a, r - 1.7, -2.6), add(f, scl(w, -1)), 0.8, 1, mat);
    else lath(m, name + '_b' + i, bone, at(a, r, -1.7), at(a, -0.9, -1.8), scl(w, -1), 0.8, 1, mat);
  }
  m.taper(name + '_t', bone, loose ? [at(1.7, -1.5, 1.0), at(2.4, 0, -0.4), at(2.1, 1.5, -1.6)] : [at(1.9, -1.6, 0.8), at(2.1, -1.0, -1.6), at(1.0, 0.9, -2.4)], 1.4, 1, mat, { parts: 2 });
}
/** Takes out boxes that are wholly covered by others (found by casting rays at every side of every box). */
const drop = (m, names) => { const gone = new Set(names.split(' ')); m.bones = m.bones.filter(b => !gone.has(b.name)); };
/** Paint: a line where f(p) is near 0; round soft spots about points of the near side, on both sides. */
const line = (color, f, width, amount = 0.8) => (p, n) => { const t = smooth(1 - Math.abs(f(p, n)) / width) * amount; return t > 0.03 ? { color, t } : 0; };
const round = (color, list, amount = 0.85, soft = 0.7) => p => { let t = 0; for (const [q, r] of list) t = Math.max(t, smooth(0.5 + (r - Math.hypot(Math.abs(p[0]) - q[0], p[1] - q[1], p[2] - q[2])) / soft)); return t > 0.05 ? { color, t: t * amount } : 0; };

// ------------------------------------------------------------------------------------------------ the beetle
/** A cross section of the beetle: upper and lower end read off the art (the lower one xb pixels to the side), w pixels wide. */
const slice = ([tx, ty], [bx, by], w, o = {}) => { const T = at(0, tx, ty), Q = at(o.xb || 0, bx, by), B = [0, Q[1], Q[2]]; return { c: mix(T, B, 0.5), U: norm(sub(T, B)), w: w * K, h: len(sub(T, B)), ...o }; };
const back = { t: [0.27, 0.36], b: [0, 0] }, soft = { t: [0.3, 0.34], b: [0.22, 0.22] };
// the wing cases, a roof with a sharp hem
const caseForm = new Loft([slice([20.4, 19.9], [21, 13.0], 13.2, { ...back, xb: 6 }), slice([27, 20.3], [27.5, 11.9], 14.4, { ...back, xb: 6.8 }), slice([32.6, 20.4], [33.2, 11.5], 14.4, { ...back, xb: 6.8 }), slice([35.0, 19.2], [36.6, 11.6], 13.2, { ...back, xb: 6.4 })]);
// the front of the body and the horn that grows out of it: one form, tip first
const hornForm = new Loft([
  slice([8.5, 25.75], [8.0, 23.9], 2.3, { t: [0.2, 0.2], b: [0.25, 0.22] }), slice([11.2, 24.5], [9.9, 22.1], 3.9, { b: [0.36, 0.3] }),
  slice([13.3, 23.3], [11.2, 20.0], 5.8, { b: [0.38, 0.32] }), slice([15.2, 22.4], [11.7, 17.5], 8.2, { t: [0.29, 0.3], b: [0.38, 0.32] }), slice([17.1, 21.7], [12.6, 14.6], 11.0, { ...soft, b: [0.34, 0.28] }), slice([18.9, 20.9], [16.6, 12.2], 13.8, { ...soft, xb: 3 }), slice([20.2, 20.3], [19.8, 12.3], 14.6, { ...soft, xb: 5 }), slice([20.9, 19.6], [21.9, 14.2], 14.2, { ...soft, xb: 5 })]);
const flap = { b: [0, 0], t: [0.27, 0.25] }, saddleForm = new Loft([slice([21.0, 21.2], [21.4, 15.8], 12.6, flap), slice([23.6, 20.7], [23.8, 15.2], 14.8, flap), slice([27.4, 20.6], [27.4, 15.0], 15, flap), slice([30.0, 21.1], [29.9, 15.6], 14.6, flap), slice([31.4, 21.6], [31.2, 16.4], 13.0, flap), slice([32.5, 20.6], [31.9, 17.0], 10.4, flap)]);
const quilts = [[21.9, 17.1], [23.8, 15.7], [26.2, 15.0], [28.6, 15.3], [30.5, 16.7]].map(([x, y], i) => at(7.35 + i % 2 * 0.2, x, y));

const wall = fade3('#38254a', { at: p => p[1], from: 21, to: 13, amount: 0.3 }), within = (p, n) => -0.9 * Math.max(0, -n[2]) - 0.5 * Math.max(0, -n[1]);
const shell = solid(['#6d4d85', '#5e4273', '#4d3661', '#432e56', '#38254a'], { y: [13, 34], grad: 2.2, start: 0.5, paint: [mottle3(0.3, 8, 4), wall, within, round('#3f2a50', [[12.3, 22.9, 1], [13.7, 22.7, 0.9], [13.2, 21.7, 1], [14.7, 20.8, 0.9]].map(([x, y, r]) => [hornForm.hit(x, y).p, r]), 0.6, 0.5)] });
// the ridge where the outer wing case lies on the inner one; the shell is darker right in front of it
const step = [[28.0, 11.7], [29.4, 12.7], [30.9, 14.4], [32.2, 16.4], [33.4, 18.2], [34.4, 19.1]].map(q => caseForm.hit(...q));
const toStep = p => { let best = 9; for (let i = 0; i + 1 < step.length; i++) { const a = step[i].p, d = sub(step[i + 1].p, a), q = [Math.abs(p[0]), p[1], p[2]], t = Math.max(0, Math.min(1, dot(sub(q, a), d) / dot(d, d))), r = sub(q, add(a, scl(d, t))), l = len(r); if (l < Math.abs(best)) best = (d[1] * r[2] - d[2] * r[1] < 0 ? -1 : 1) * l; } return best; };   // < 0 in front of it
const wing = solid(['#6d4d85', '#5e4273', '#4d3661', '#432e56', '#38254a'], { y: [13, 30], grad: 2.0, start: 0.5, paint: [mottle3(0.3, 8, 9), wall, p => { const d = toStep(p); return d < 0 && d > -2.6 ? { color: '#26182f', t: 0.75 * smooth(1 + d / 2.8) } : 0; },
  round('#3f2a50', [[32.3, 18.4, 1.5], [35, 15, 1.1], [34.4, 13.0, 1.4]].map(([x, y, r]) => [caseForm.hit(x, y).p, r]), 0.65, 0.5), line('#2a1b35', p => p[0], 1.1, 0.95)] });
const edge = solid(['#83629a', '#6d4f82', '#5a4170'], { y: [13, 30], grad: 1.6, start: 0.4 });
const horn2 = solid(['#8a7099', '#775f87', '#624c70', '#4b3957'], { y: [12, 25], grad: 2.2, start: 0.6, paint: [mottle3(0.3, 6, 2), fade3('#4a3758', { at: p => seen(p)[0], from: 13, to: 19, amount: 0.6 })] });
const belly = solid(['#716e74', '#605d63', '#4e4b50', '#3b383d'], { y: [9, 18], grad: 1.6, start: 0.4, paint: [mottle3(0.3, 6, 6), stripe3('#38353a', { at: p => p[2] - p[1] * 0.25, period: 7, width: 0.7, soft: 0.5, amount: 0.65 })] });
const joint = solid(['#85828a', '#77747a', '#68656b', '#5a575c'], { y: [9, 16], grad: 1.6, start: 1.0 });
const leg = solid(['#4b3659', '#33253d', '#261c2d', '#1c151f'], { y: [0, 14], grad: 1.2, start: 1.5, paint: [(p, n) => -0.9 * Math.max(0, n[1])] });
const leather = solid(['#6e5443', '#5c4632', '#4a3727', '#38291e'], { y: [18, 29], grad: 2.0, start: 0.4, paint: [mottle3(0.3, 5, 5),
  (p, n) => { const [a, b] = [at(0, 22.2, 20)[2], at(0, 31.4, 20)[2]], r = Math.hypot(p[0] / 7.6, (p[2] - (a + b) / 2) / ((b - a) / 2)), t = n[1] > 0.45 ? 0.42 * smooth(1.3 - Math.abs(r - 0.93) * 11) : 0; return t > 0.03 ? { color: '#3e2d20', t } : n[1] > 0.45 && r > 0.93 ? 0.5 : 0; }] });   // the seat pad: a seam round it, darker outside
const padded = solid(['#6e5443', '#5c4632', '#4a3727', '#38291e'], { y: [18, 29], grad: 1.4, start: 0.6, paint: [mottle3(0.25, 5, 5), p => { const d = quilts.map(q => Math.hypot(p[1] - q[1], p[2] - q[2])).sort((a, b) => a - b), t = Math.max(0.7 * smooth(1.15 - (d[1] - d[0]) / 1.1), 0.45 * smooth((d[0] - 1.9) / 0.7)); return t > 0.03 ? { color: '#38291e', t } : 0; }] });
const strap = solid(['#7d4d4f', '#693e41', '#522f33', '#3c2226'], { y: [12, 32], grad: 1.4, start: 0.4 });
const iron = solid(['#4e3f50', '#3a2f3c', '#2a222c'], { y: [10, 20], grad: 1, start: 1 });
const black = solid(['#3a403d', '#2a302d', '#1e2321'], { y: [10, 60], grad: 1.2, start: 0.8 });

/** headBone: the joint the thorax with its horns hangs on; hand: where the reins go (nothing: over the pommel). */
function beetle(m, headBone, hand) {
  const B = 'body', H = headBone, under = at(0, 28, 14);
  new Loft([slice([18.4, 13.2], [18.6, 10.8], 8), slice([21, 13.4], [21, 9.6], 10.6), slice([32, 13.4], [32, 9.7], 10.4), slice([35.6, 13], [35.2, 11.2], 7)]).build(m, 'belly', B, belly, { caps: ['b'], skip: (i, k) => [7, 0, 6].includes(k) || (i === 0 && k === 3) });
  // wing cases: hem in a lighter line, the overlapping outer case, the two tails of the coat behind
  caseForm.build(m, 'case', B, wing, { t: 2, caps: ['b'], skip: (i, k) => [2, 3, 4].includes(k) || (i === 0 && [7, 0, 6].includes(k)) });
  for (let i = 0; i < 3; i++) m.bar('hem' + i + '_l', B, flip(caseForm.rings[i][2]), flip(caseForm.rings[i + 1][2]), [1, 1], edge, { over: 0.2 });
  for (let i = 0; i + 1 < step.length; i++) m.bar('ridge' + i + '_l', B, flip(step[i].p), flip(step[i + 1].p), [1, 2], edge, { ref: flip(add(step[i].n, step[i + 1].n)), over: 0.35 });
  const rear = (x, dz, y) => { const t = at(0, 35.0, 19.2), b = at(0, 36.6, 11.6), h = at(0, 36, y)[1], k = (t[1] - h) / (t[1] - b[1]); return [x * K, h, t[2] + (b[2] - t[2]) * k + dz * K]; };
  quad(m, 'tail_l', B, flip(rear(0.1, 0.05, 18.2)), flip(rear(4.6, -0.1, 18.0)), flip(rear(1.0, 0.75, 11.2)), flip(rear(6.9, 0.3, 11.4)), 2, wing, under);
  m.bar('tailhem_l', B, flip(rear(1.0, 0.75, 11.2)), flip(rear(6.9, 0.3, 11.4)), [1, 1], edge);
  // thorax and horn
  hornForm.build(m, 'horn', H, shell, { fan: true, caps: ['b'], skip: (i, k) => i > 4 && k === 3 });
  spire(m, 'tip', H, [[at(0, 8.9, 24.65), 3.0], [at(0, 6.4, 25.45), 2.4], [at(0, 4.2, 25.35), 1.7], [at(0, 2.4, 24.9), 0.9], [at(0, 0.8, 24.1), 0.45]], shell);
  const rim = hornForm.ring(6.95);
  for (const k of [0, 1, 2]) m.bar('rim' + k + '_l', H, flip(rim[k]), flip(rim[k + 1]), [1, 1], edge, { over: 0.3 });
  new Loft([slice([9.5, 14.35], [9.6, 14.1], 1.2), slice([12.2, 14.9], [12.4, 12.7], 8.0), slice([16.6, 14.6], [16.6, 12.0], 12.0)]).build(m, 'lip', H, shell, { skip: (i, k) => k === 3 || (i === 1 && [7, 0, 6].includes(k)) });
  // the head under it, drawn out into the straight forked horn
  const nose = [[[1.6, 15.5], 1.6], [[3.5, 14.55], 2.0], [[6.3, 13.5], 2.9]].map(([p, w]) => [at(0, ...p), w * K / 2]), edgeOf = ([p, w], x) => add(p, [x * w, 0, 0]);
  for (let i = 0; i < 2; i++) quad(m, 'nose' + i, H, edgeOf(nose[i], -1), edgeOf(nose[i], 1), edgeOf(nose[i + 1], -1), edgeOf(nose[i + 1], 1), 1.7, horn2, at(0, 5, 8));
  new Loft([slice([5.6, 14.3], [5.4, 13.0], 2.6), slice([9.4, 14.1], [9.4, 11.5], 4.8), slice([12.4, 13.7], [12.4, 10.3], 7.8), slice([15.8, 13.2], [15.8, 10.6], 10), slice([19.2, 13.2], [19.2, 10.4], 10.4)]).build(m, 'snout', H, horn2, { caps: ['b'], skip: (i, k) => i > 1 && [7, 0, 6].includes(k) });
  prong(m, 'fork_a', H, at(0, 1.8, 15.1), at(-0.8, 0.0, 18.2), 2.2, horn2);
  prong(m, 'fork_b', H, at(0, 1.7, 15.3), at(0.8, 2.5, 17.9), 2.2, horn2);
  // bridle: a strap round the thorax, rings, the strap to the mouth ring, the reins
  const mid = hornForm.rows[4].c, g = [hornForm.ring(3.75), hornForm.ring(4.2)].map(r => r.map(p => add(p, scl(norm(sub(p, mid)), 0.45))));
  for (const k of [7, 0, 1]) quad(m, 'girth' + k, H, g[0][k], g[1][k], g[0][(k + 1) % 8], g[1][(k + 1) % 8], 1, strap, mid);
  quad(m, 'girth5', H, g[0][5], g[1][5], g[0][6], g[1][6], 1, strap, mid); quad(m, 'girth6', H, g[0][6], g[1][6], g[0][7], g[1][7], 1, strap, mid);
  const up = (gx, gy, h) => { const q = hornForm.hit(gx, gy); return add(q.p, scl(q.n, h)); }, ring = up(14.4, 14.0, 0.3), bit = at(4.4, 12.6, 10.7);
  hoop(m, 'ring', H, ring, 1.35, hand ? 6 : 8, iron); hoop(m, 'bit', H, bit, 1.35, hand ? 6 : 8, iron);
  m.bar('cheek_l', H, flip(add(ring, [0, -1.3, 0])), flip(add(bit, [0, 1.3, 0])), [1, 1], strap, { inflate: -0.15 });
  const rein = [add(bit, [0.3, -1.2, 0.4]), at(6.2, 15.4, 9.5), at(7.2, 17.4, 11.0), up(18.3, 13.6, 0.4), up(18.9, 16.4, 0.4)];
  const top = [up(19.1, 18.2, 0.4), up(19.4, 19.4, 0.4), [2.2, at(0, 20.2, 20.8)[1], at(0, 20.2, 20.8)[2]], [0.3, at(0, 20.6, 21.3)[1], at(0, 20.6, 21.3)[2]]];
  if (hand) {   // both reins run into the hand on the near side
    m.taper('rein_near', H, [...rein, up(19.3, 18.4, 0.6), hand], 0.65, 0.65, black, { parts: 8 });
    m.taper('rein_far', H, [...[...rein, ...top.slice(0, 3)].map(flip), hand], 0.65, 0.65, black, { parts: 9 });
  } else m.taper('rein_l', H, [...rein, ...top].map(flip), 0.65, 0.65, black, { parts: 11 });
  // saddle: seat, high pommel, quilted flaps with a scalloped edge, the girth
  saddleForm.build(m, 'seat', B, leather, { t: 2, caps: ['a', 'b'], skip: (i, k) => [2, 3, 4].includes(k) || (hand && k === 7 && i > 0 && i < 4) });
  new Loft([slice([23.8, 20.9], [22.2, 18.6], 7.4), slice([21.6, 22.2], [20.2, 20.6], 3.0)]).build(m, 'pommel', B, leather);
  spire(m, 'pommel_t', B, [[at(0, 21.3, 21.0), 4.0], [at(0, 20.1, 22.9), 2.5], [at(0, 19.4, 24.1), 1.5], [at(0, 19.0, 25.4), 0.8]], leather);
  quilts.forEach((q, i) => {
    octo(m, 'quilt' + i + '_l', B, flip(q), 5, 2, [-1, 0.3, 0], padded);
    if (!hand) for (const [k, u] of [['d', [0, 1.6, 0]], ['e', [0, 1.1, 1.2]], ['f', [0, 1.1, -1.2]]]) lath(m, 'quilt' + i + '_l_' + k, B, sub(add(flip(q), [-1.3, 0, 0]), u), add(add(flip(q), [-1.3, 0, 0]), u), [-1, 0.3, 0], 2, 1, padded);
  });
  m.bar('strap_l', B, L(7.5, 25.4, 14.2), L(6.0, 25.3, 10.4), [3, 1], strap, { ref: [1, 0, 0] });
  // six legs: a round joint in the belly, thigh that widens toward the knee, thin shin, a bent foot with teeth
  const legs = [
    ['leg_l0', [5.5, 20.85, 10.2], [4.6, 0], [[6.0, 20.8, 10], [8.1, 20.7, 5.4]], [[8.1, 20.9, 5.6], [8.3, 16.5, 4.6], [8.5, 12.4, 3.8]], [[8.4, 13.0, 3.7], [8.6, 10.4, 5.1], [8.7, 7.8, 5.0], [8.8, 6.0, 3.0], [8.8, 4.8, 0.6]]],
    ['leg_l1', [5.5, 24.5, 9.75], [3.8, 0], [[6.0, 25.2, 9.6], [10.0, 27.4, 6.6]], [[9.8, 27.2, 7.0], [11.2, 27.0, 4.2]], [[11.1, 26.9, 4.4], [12.4, 28.2, 3.4], [13.6, 28.8, 1.8], [14.6, 29.2, 0]]],
    ['leg_l2', [5.5, 29.3, 10.0], [4, 1.1], [[6.0, 30.2, 10.1], [9.6, 34.4, 7.4]], [[9.4, 34.0, 7.8], [10.9, 35.9, 4.4]], [[10.7, 35.7, 4.8], [11.8, 37.6, 3.6], [12.8, 39.6, 3.0], [13.6, 41.2, 1.2]]],
  ];
  for (const [n, hip, [d, apart], thigh, shin, foot] of legs) {
    const h = L(...hip);
    m.joint(n, B, h);
    for (const z of apart ? [-apart, apart] : [0]) octo(m, n + '_hip' + (z > 0 ? 'b' : ''), n, add(h, [0, 0, z]), d, 3, [-1, -0.12, 0], joint);
    m.taper(n + '_a', n, thigh.map(q => L(...q)), 2.4, 3.2, leg, { parts: 2 });
    m.taper(n + '_b', n, [shin[0], shin[shin.length - 1]].map(q => L(...q)), 2.4, 1.8, leg, { parts: 2 });
    const f = foot.map(q => L(...q));
    m.taper(n + '_c', n, f, 1.9, 0.5, leg, { parts: hand ? 4 : 5 });
    m.tilt(n + '_t', n, add(f[1], [0, 0.6, 0]), [1, 1, 1], [35, 20, 0], leg);
  }
  m.mirror(/^(leg_l\d|hem\d_l|ridge\d_l|tail_l(_[abc])?|tailhem_l|rim\d_l|ring\d_l|bit\d_l|cheek_l|rein_l(_\d+)?|quilt\d_l(_[a-f])?|strap_l)$/);
}

// ------------------------------------------------------------------------------------------------ the frog
/** off: how far the frog of the art is moved (pixels); stand: builds the legs of the frog on foot (nothing: seated on the beetle). */
function frog(m, T, off, stand) {
  const A = (x, a, b) => add(at(x, a, b), off), Z = (x, a, b) => flip(A(x, a, b)), Y = b => (b - 2) * K + off[1];
  // a cross section between two points of the art, w pixels wide; x: how far to the side these points were read
  const cut = (p, q, w, o = {}) => { const P = A(o.x || 0, ...p), Q = A(o.x || 0, ...q); P[0] = Q[0] = 0; return { c: mix(P, Q, 0.5), U: norm(sub(P, Q)), w: w * K, h: len(sub(P, Q)), ...o }; };
  // the head: one blunt dome on a flat jaw, and the lip that runs round under it
  const dome = { t: [0.29, 0.38], b: [0, 0] };
  const skullRow = (gx, top, bot, w, o) => { const P = A(0, gx, top), Q = A(w * 0.42, gx, bot); return { c: [0, (P[1] + Q[1]) / 2, P[2]], U: [0, 1, 0], w: w * K, h: P[1] - Q[1], ...dome, ...o }; };
  const skull = new Loft([skullRow(19.2, 32.2, 29.8, 6.8, { t: [0.27, 0.36] }), skullRow(21.3, 34.3, 29.0, 9.6), skullRow(23.3, 34.9, 28.4, 10.6), skullRow(25.6, 34.9, 28.2, 11), skullRow(27.7, 33.9, 28.4, 10), skullRow(28.9, 32.2, 28.8, 7.6)]);
  const S3 = (x, y) => skull.hit(x, y, off), sp = list => list.map(([x, y, r]) => [S3(x, y).p, r]);
  const skin = solid(['#618d97', '#527d87', '#456d77', '#395d68', '#2f4c56'], { y: [Y(27.5), Y(35)], grad: 2.2, start: 0.4, paint: [mottle3(0.3, 6, 3), round('#335764', sp([[20.9, 32.4, 1.3], [24.7, 33.2, 1.5], [28.2, 30.6, 1.3]]), 0.65, 0.9), round('#2c423e', sp([[23.3, 31.2, 1.1], [24.6, 31.3, 1.6], [25.9, 31.1, 1.9]]), 0.95, 0.35)] });
  const wart = solid(['#467180', '#3a616e', '#30525e'], { y: [Y(31), Y(36)], grad: 1.4, start: 0.4 });
  const lip = solid(['#b5a380', '#a19070', '#87795e', '#6c614c'], { y: [Y(27.4), Y(30.6)], grad: 1.6, start: 0.3, paint: mottle3(0.3, 4, 2) });
  const bare = solid(['#6a9da5', '#588d95', '#48777f', '#3a5f67'], { y: [Y(8), Y(16)], grad: 1.6, start: 0.4 });
  const eye = solid(['#dff06a', '#cbdc55'], { y: [0, 1], glow: true }), slit = solid(['#18231f', '#121b18'], { y: [0, 1] }), lid = solid(['#33555f', '#2c4a53'], { y: [Y(29), Y(32)] });
  const steelRamp = ['#9db2bd', '#889da8', '#708590', '#5a6d78', '#465560'], steel = solid(steelRamp, { y: [Y(20), Y(29.5)], grad: 2.2, start: 0.3, paint: [mottle3(0.35, 5, 5)] });
  const mail = solid(['#7d919d', '#6b7f8b', '#566973', '#465560', '#3a4750'], { y: [Y(23), Y(31)], grad: 1.6, start: 0.6, paint: [mottle3(0.3, 4, 5)] }), glove = solid(['#a3b8c3', '#8da3b0', '#7b909d', '#667a87'], { y: [Y(19), Y(24)], grad: 1.6, start: 0.6, paint: [mottle3(0.3, 4, 5)] }), seam = solid(['#3f4e57', '#36434b'], { y: [Y(19), Y(31)] }), seam2 = solid(['#6d818d', '#5f727e'], { y: [Y(19), Y(24)] });
  const cap = solid(['#a9bfc9', '#92a7b2', '#74899a'], { y: [Y(17), Y(23)], grad: 1.4, start: 0.3 });
  /** Sleeve and hose from a to b: one grey-green stuff with thin seams across. */
  const hose = (a, b) => { const v = norm(sub(b, a)); return solid(['#66746f', '#586560', '#4c5550', '#3d4640'], { y: [Y(15), Y(26)], grad: 1.6, start: 0.4, paint: [mottle3(0.3, 4, 7), stripe3('#333c37', { at: p => dot(sub(p, a), v), period: 3.3, width: 0.7, soft: 0.45, amount: 0.8 })] }); };
  const olive = solid(['#8a863d', '#78743b', '#625f2f', '#4b4925'], { y: [Y(16.5), Y(23)], grad: 1.6, start: 0.3, paint: [stripe3('#535126', { at: p => p[2] * (stand ? 0.2 : 1) + (stand ? p[0] : p[1] * 0.35), period: 3, width: 0.7, soft: 0.6, amount: 0.65 })] });
  const pole = solid(['#3d4541', '#2b322e', '#1f2522'], { y: [Y(8), Y(44)], grad: 1.2, start: 0.8 }), ridge = solid(['#c0cec5', '#a5b4ab', '#87968d'], { y: [Y(41), Y(48)], grad: 1.6, start: 0.4 }), tine = solid(['#b3c2b9', '#9aaaa0', '#7e8d84', '#657269'], { y: [Y(41), Y(48)], grad: 1.8, start: 0.4 });

  // trunk in plate: a breast that comes to a ridge in the middle, a belt rim, the hips
  const trunk = { t: [0.26, 0.26], b: [0.36, 0.24] };
  new Loft([cut([28.7, 21.6], [23.5, 21.0], 8.8, trunk), cut([29.0, 23.7], [22.9, 23.3], 9.4, trunk), cut([28.7, 26.2], [23.3, 25.8], 8.4, trunk)]).build(m, 'chest', T, steel);
  new Loft([cut([28.9, 21.0], [23.3, 20.4], 9.2, trunk), cut([28.8, 21.8], [23.2, 21.2], 9.4, trunk)]).build(m, 'belt', T, cap, { caps: stand ? [] : ['a'] });
  if (stand) new Loft([cut([28.6, 19.2], [23.9, 19.2], 7.4), cut([28.6, 20.9], [23.7, 20.6], 8.4)]).build(m, 'hips', T, hose([0, 1, 0], [0, 0, 0]), { caps: ['a'] });
  // the collar: eight plates that lean outward, higher at the back, with a lighter rim
  const brim = cut([29.1, 30.5], [21.2, 28.0], 11.6, { t: [0.27, 0.27], b: [0.34, 0.27] }), down = norm(cross([1, 0, 0], brim.U));
  const collar = solid(steelRamp, { y: [Y(24), Y(31)], grad: 1.8, start: 0.5, paint: [mottle3(0.3, 5, 6), line('#b3c6d0', p => dot(sub(p, brim.c), down), 1.0, 0.7)] });
  new Loft([cut([28.4, 25.6], [23.1, 25.1], 8.2, { t: [0.27, 0.27], b: [0.34, 0.27] }), brim]).build(m, 'collar', T, collar);

  m.joint('head', T, A(0, 25.8, 27.8));
  skull.build(m, 'skull', 'head', skin, { caps: ['a', 'b'], neat: true, skip: [2, 3, 4] });
  const round2 = { t: [0, 0], b: [0.08, 0.3] };
  new Loft([[19.15, 30.0, 28.8, 6.6], [21.2, 29.3, 27.9, 9.9], [25.0, 28.8, 27.4, 11.2]].map(([x, p, q, w]) => ({ ...skullRow(x, p, q, w, round2), c: [0, (A(w * 0.42, x, p)[1] + A(w * 0.42, x, q)[1]) / 2, A(0, x, p)[2]], h: A(0, 0, p)[1] - A(0, 0, q)[1] }))).build(m, 'mouth', 'head', lip, { caps: ['a', 'b'] });
  // five low warts on the crown
  const bump = (n, q) => octo(m, n, 'head', flip(sub(q.p, scl(q.n, 0.1))), 3, 1, flip(q.n), wart);
  bump('wart0_l', S3(22.2, 33.8)); bump('wart1_l', S3(27.2, 33.4)); octo(m, 'wart2', 'head', [0, skull.rings[2][0][1] - 0.1, skull.rows[2].c[2] + 1.5], 3, 1, [0, 1, 0], wart);
  // the eye: a slanted oval that lies flat in the side of the head, with a thin slit; the nostril
  const e = S3(21.8, 30.5), along = norm(sub(e.v, scl(e.n, dot(e.v, e.n)))), over = scl(cross(e.n, along), Math.sign(cross(e.n, along)[1])), long = add(scl(along, Math.cos(0.5) * Math.sign(along[2])), scl(over, Math.sin(0.5)));
  const oval = (n, h, l, w, mat) => { const c = add(e.p, scl(e.n, h)); lath(m, 'eye' + n + '_l', 'head', flip(sub(c, scl(long, l / 2))), flip(add(c, scl(long, l / 2))), flip(e.n), w, 1, mat); };
  oval('a', 0.12, 6, 2, lid); oval('b', 0.15, 4, 3.6, lid);
  oval('d', 0.36, 5.2, 1, eye); oval('e', 0.38, 4.2, 1.9, eye); oval('f', 0.4, 2.8, 2.7, eye); oval('g', 0.5, 3.4, 0.5, slit);
  const nose = S3(19.9, 30.9); lath(m, 'nostril_l', 'head', flip(add(nose.p, scl(nose.n, 0.12))), flip(add(add(nose.p, scl(nose.n, 0.12)), scl(nose.v, 1))), flip(nose.n), 0.7, 1, lid);
  m.mirror(/^(wart\d_l(_[abc])?|eye[abd-g]_l|nostril_l)$/);

  const elbowCap = (name, bone, p, s) => { m.tilt(name, bone, p, [3, 3, 3], [45, 0, 0], hose([0, 9, 0], [0, 0, 0])); octo(m, name + '_o', bone, add(p, [1.7 * s, -0.2, 0.7]), 3.6, 1.4, [s, -0.15, 0.4], cap); };
  /** The shoulder: a round cap and two more lames under it, each with a dark lower line. */
  const pauldron = (name, bone, P, s) => {
    const a = P(4.9, 27.9, 27.6), b = P(7.3, 27.5, 23.9), v = norm(sub(b, a)), l = len(sub(b, a)), X = norm(cross([0, 0, 1], v)), U = cross(v, X), row = ([t, w]) => ({ c: mix(a, b, t), X, U, w, h: w });
    const plate = solid(steelRamp, { y: [Y(22), Y(29)], grad: 1.6, start: 0.3, paint: [mottle3(0.3, 5, 5), ...[0.36, 0.7, 1.03].map(t => line('#4c5e68', p => dot(sub(p, a), v) - t * l, 0.75, 0.85))] });
    [[[-0.02, 3.4], [0.38, 6.2]], [[0.3, 5.7], [0.72, 6.1]], [[0.64, 5.4], [1.05, 5.8]]].forEach((r, i) => new Loft(r.map(row)).build(m, name + i, bone, plate, { caps: i ? [] : ['a'], skip: (_, k, o) => o[0] * s < -0.6, hollow: i > 0 }));
  };
  const arm = (side, P, s, { el, open, wrist }, stuff) => {
    const bone = 'arm_' + side, from = P(6.0, 27.8, 25.2);
    m.joint(bone, T, P(5.0, 27.9, 25.9));
    pauldron('pauldron_' + side, bone, P, s);
    rod(m, 'sleeve_' + side, bone, from, el, 3.7, hose(from, el));
    elbowCap('elbow_' + side, bone, el, s);
    rod(m, 'fore_' + side, bone, el, mix(open, wrist, 0.2), 3.5, hose(el, open));
    tube(m, 'cuff_' + side, bone, [[open, 5.8], [mix(open, wrist, 0.6), 4.5]], stuff, { caps: ['a'] });
    rod(m, 'wrist_' + side, bone, mix(open, wrist, 0.4), wrist, 3.7, stuff, 0.3);
  };
  // the arm with the trident, on the far side of the art (x < 0), held up in front; the shaft runs along the inside of the cuff
  const far = (x, a, b) => A(-x, a, b), rod_x = 10.0, onPole = u => far(rod_x, 11.3 + (40.3 - u) * 0.496, u), hold = onPole(28.5), up = norm(sub(onPole(40), hold));
  arm('r', Z, -1, { el: far(9.6, 22.4, 22.2), open: far(11.6, 19.2, 24.6), wrist: add(add(hold, scl(up, -1.3)), [-1.5, 0, 0]) }, mail);
  gauntlet(m, 'fist_r', 'arm_r', hold, up, [0, 0, -1], [-1, 0, 0], mail, seam);
  const foot = stand ? 10.3 : 8.6, t0 = -rod_x - 0.1;
  m.bar('pole', 'arm_r', onPole(foot), onPole(40.4), [1, 1], pole, { inflate: -0.04 });
  m.tilt('hub', 'arm_r', A(t0, 11.3, 40.3), [2, 2, 2], [28, 0, 0], pole, { inflate: -0.25 });
  m.taper('prong_a', 'arm_r', [A(t0, 11.3, 40.2), A(t0 - 1.0, 9.2, 40.2), A(t0 - 1.7, 7.7, 41.1), A(t0 - 2.0, 7.0, 42.2)], 1.1, 0.9, pole, { parts: 5 });
  m.taper('prong_b', 'arm_r', [A(t0, 11.2, 40.2), A(t0, 9.2, 44.0)], 1.1, 0.9, pole, { parts: 2 });
  m.taper('prong_c', 'arm_r', [A(t0, 11.3, 40.4), A(t0 + 0.6, 12.3, 42), A(t0 + 0.8, 12.4, 43.4), A(t0 + 0.8, 12.0, 44.6)], 1.1, 0.9, pole, { parts: 4 });
  for (const [k, a, b, w] of [['a', A(t0 - 2.0, 7.1, 41.9), A(t0 - 2.6, 5.4, 45.2), 4], ['b', A(t0, 9.3, 43.6), A(t0 - 0.2, 7.6, 48.1), 4.6], ['c', A(t0 + 0.8, 12.1, 44.1), A(t0 + 0.6, 10.7, 47.4), 4]]) {
    // an arrow head: two edges that lean together and reach past the shaft as barbs, a ridge down the middle
    const v = norm(sub(b, a)), side = norm(cross(v, [0.87, 0.12, -0.45])), flat = cross(v, side), foot = add(a, scl(v, -0.9)), tip = sub(b, scl(v, 0.4));
    m.taper('head_' + k, 'arm_r', [add(foot, scl(v, 0.7)), b], [w - 0.2, 1], [0.5, 0.8], tine, { ref: flat, parts: 5 });
    for (const s of [-1, 1]) m.bar('edge_' + k + (s + 1), 'arm_r', add(foot, scl(side, s * (w / 2 - 0.3))), sub(tip, scl(side, s * -0.2)), [1, 1], tine, { ref: flat });
    m.bar('ridge_' + k, 'arm_r', a, sub(tip, scl(v, 1.4)), [1, 2], ridge, { ref: flat });
  }
  // the arm on the near side: elbow back, the fist in front with the reins (on foot: hanging, half bent)
  if (stand) {
    const wrist = A(7.8, 22.8, 19.5), open = A(8.0, 24.6, 21.2), d = norm(sub(wrist, open));
    arm('l', A, 1, { el: A(7.6, 27.0, 22.6), open, wrist }, glove);
    gauntlet(m, 'fist_l', 'arm_l', add(wrist, add(scl(d, 2.2), [-0.9, 0, 0])), cross(d, [-1, 0, 0]), d, [1, 0, 0], glove, seam2, true);
  } else {
    arm('l', A, 1, { el: A(7.4, 27.0, 22.3), open: A(6.9, 23.1, 21.7), wrist: A(6.0, 20.8, 21.2) }, glove);
    gauntlet(m, 'fist_l', 'arm_l', A(5.7, 19.2, 20.8), [0.86, 0, 0.5], [0.5, -0.12, -0.86], [0, 1, 0], glove, seam2);
  }

  /** A bent leg in hose: thigh, shin, a round cap in front of the knee, the garter behind it. */
  const hoseLeg = (upper, lower, hip, mid, knee, shin, w) => {
    const h1 = hose(hip, knee), h2 = hose(knee, shin), v = norm(sub(shin, knee)), out = norm([-0.35, 0.25, -1]);
    rod(m, 'thigh_l', upper, hip, mid, w, h1, 0.5); rod(m, 'thigh2_l', upper, mid, knee, w - 0.55, h1, 0.5);
    rod(m, 'shin_l', lower, knee, mix(knee, shin, 0.6), w - 0.95, h2, 0.5); m.taper('shin2_l', lower, [mix(knee, shin, 0.4), shin], w - 1.5, w - 1.9, h2, { parts: 1 });
    octo(m, 'knee_l', lower, add(knee, scl(out, w / 2 - 0.4)), 4, 1.4, out, cap);
    rod(m, 'garter_l', lower, add(knee, scl(v, 1.0)), add(knee, scl(v, 2.3)), w - 0.4, cap);
  };
  if (stand) stand({ hoseLeg, bare });
  else {
    const shin = Z(8.7, 26.4, 15.0);
    hoseLeg(T, T, Z(3.6, 28.0, 20.8), Z(6.4, 25.8, 20.4), Z(8.0, 23.8, 18.8), shin, 4.9);
    m.taper('calf_l', T, [Z(8.9, 26.2, 15.6), Z(9.0, 27.3, 13.2)], 3.0, 2.2, bare, { parts: 2 });
    m.taper('foot_l', T, [Z(9.0, 27.4, 13.3), Z(9.2, 26.8, 11.4)], [2.4, 2.4], [2, 4], bare, { parts: 2, ref: [0, 0, 1] });
    [[25.0, 9.3], [25.8, 8.9], [26.6, 9.0], [27.6, 9.6]].forEach(([a, b], i) => m.taper('toe' + i + '_l', T, [Z(9.2, 26.2 + i * 0.35, 12.0), Z(9.5, a, b)], 1.4, 0.7, bare, { parts: 2 }));
    m.mirror(/^(thigh2?_l|knee2?_l|garter_l|shin2?_l|calf_l|foot_l|toe\d_l)(_\w+)?$/);
    // the olive cloth: over the back edge of the saddle, one tail hanging down on each side
    const c = [A(0, 27, 18), A(3.0, 28.3, 22.3), A(3.4, 32.4, 20.7), A(8.3, 29.3, 19.0), A(8.3, 31.7, 18.9), A(8.7, 30.2, 16.2), A(8.7, 30.9, 16.4)];
    quad(m, 'cloth', T, flip(c[1]), c[1], flip(c[2]), c[2], 1, olive, c[0]);
    quad(m, 'cloth_a_l', T, flip(c[1]), flip(c[2]), flip(c[3]), flip(c[4]), 1, olive, c[0]); quad(m, 'cloth_b_l', T, flip(c[3]), flip(c[4]), flip(c[5]), flip(c[6]), 1, olive, c[0]);
    m.mirror(/^cloth_[ab]_l(_[abc])?$/);
  }
  if (stand) {   // the cloth hangs from the belt: a middle strip and two that turn round the hips
    const inside = A(0, 25, 19), q = (x, z, y) => [x * K, Y(y), A(0, z, 20)[2]];
    const rows = [[1.5, 28.7, 3.8, 27.9, 22.0], [1.7, 29.5, 4.3, 28.4, 19.6], [1.7, 29.7, 4.4, 28.5, 16.2]];
    for (let i = 0; i < 2; i++) {
      const [a, z, b, w, y] = rows[i], [a2, z2, b2, w2, y2] = rows[i + 1], end = i ? 0.8 : 0;
      quad(m, 'cloth' + i, T, q(-a, z, y), q(a, z, y), q(-a2, z2, y2), q(a2, z2, y2), 1, olive, inside);
      quad(m, 'cloth_s' + i + '_l', T, q(-a, z, y), q(-b, w, y), q(-a2, z2, y2 + end), q(-b2 + end * 0.8, w2, y2 + end), 1, olive, inside);
    }
    m.mirror(/^cloth_s\d_l(_[abc])?$/);
  }
}

const m = model();
m.joint('body', null, at(0, 25, 13));
m.joint('beetle_front', 'body', at(0, 21, 15.5));
beetle(m, 'beetle_front', at(5.7, 19.3, 20.7));
m.joint('rider', 'body', at(0, 26.4, 20.4));
frog(m, 'rider', [0, 0, 0]);

drop(m, 'bellyb1 case0_1_a case1_7 horn0_in horn2_in horn3_in horn4_in horn4_3_c horn6_in hornb1 snout1_7_a snout1_7_b ring0_l seat0_in seat0_1 seat1_in seat2_in seat3_in seat4_in pommel0_in pommel0_2_a pommel0_3_a pommel0_3_c pommel0_4_b ring0_r belt0_in belt0_0 belt0_1 belt0_5 belt0_6 belt0_7 belta1 belta3 skull1_1_b cuff_r0_in head_a_1 head_a_3 head_b_2 head_b_3 head_c_1 head_c_3 cuff_l0_in');
module.exports = { frog_knight: m.done() };
