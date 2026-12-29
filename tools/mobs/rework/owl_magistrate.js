// Owl Magistrate (Act 3, Glory) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 48 px tall, 67 px long (built 1.25 times as large):
//   * a huge owl stooping forward: the head hangs low in front (y 14-34), the back rises behind it, everything sweeps back to the tail;
//   * a red-brown helmet over the whole head: a smooth dome with a ridge down the middle that ends in a crest point, cheek guards
//     that run out into points beside the beak;
//   * two dark grey-green eye holes, in each a narrow slanted glowing yellow eye; a hooked orange-brown beak between them;
//   * two hoods of plate behind the helmet, each with a point on top, then the pale feathers of the neck, a dark breastplate below;
//   * tall pointed shoulder shells on both sides, a small light one over a bigger dark one - the highest points (y 48);
//   * broad wings in layers of pale mint feathers: round coverts, long bright flight feathers, darker ones above and below;
//   * a long tail of straight grey-mint feathers, drooping to the ground end (x 67, y 13-25);
//   * strong orange legs, mid-stride, each with three thick toes (two forward, one back) and pale claws; a shaggy hem over the thighs.
// Bones the animation moves (scripted): body, head, wing_l, wing_r, tail, leg_l, leg_r.
const { model, solid, stripe3, mottle3, sub, add, scl, norm, cross, dot, len, basis } = require('../sculpt');

const K = 1.25, YAW = 62, PITCH = 8, rad = Math.PI / 180, C = Math.cos(YAW * rad), S = Math.sin(YAW * rad), CP = Math.cos(PITCH * rad), SP = Math.sin(PITCH * rad);
/** The point that lies x pixels to the side (of the 48 px model) and is seen at (gx, gy) on the pixel grid of the art. */
const at = (x, gx, gy) => { const z = (gx - 33 - x * C) / S, near = x * S - z * C; return [x * K, Math.max(0, (gy - 1.2 + near * SP) / CP) * K, z * K]; };
/** Where the art shows a point of the near side. */
const seen = p => { const x = Math.abs(p[0]) / K, z = p[2] / K; return [33 + z * S + x * C, 1.2 + p[1] / K * CP - (x * S - z * C) * SP]; };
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
  if (hi - lo < 0.35 + 0.1 * hi || hi < 1.7) { lath(m, name, parent, ma, mb, n, (w0 + w1) / 2, t, mat); return; }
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
  build(m, name, parent, mat, { t = 1, caps = [], fan = false, neat = false, skip = [] } = {}) {
    const { rows, rings } = this;
    for (let i = 0; i + 1 < rows.length; i++) {
      const p = rows[i], q = rows[i + 1], f = k => Math.max((p.t || [0.29, 0.29])[k], (q.t || [0.29, 0.29])[k], (p.b || [0.29, 0.29])[k], (q.b || [0.29, 0.29])[k]), W = Math.floor(Math.min(p.w, q.w) * (1 - f(0)) - 1), H = Math.floor(Math.min(p.h, q.h) * (1 - f(1)) - 1), mid = mix(p.c, q.c, 0.5);
      if (W > 0 && H > 0) m.bar(name + i + '_in', parent, p.c, q.c, [W, H], mat, { ref: norm(add(p.U, q.U)) });
      for (let k = 0; k < 8; k++) if (!skip.includes(k)) quad(m, name + i + '_' + k, parent, rings[i][k], rings[i][(k + 1) % 8], rings[i + 1][k], rings[i + 1][(k + 1) % 8], t, mat, mid, fan, neat);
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

/** A rounded body piece from a (wa wide, da high) to b (wb, db): eight plates round a core, the long edges cut by c. */
function hull(name, parent, a, [wa, da], b, [wb, db], c, mat, plate = 3) {
  const v = norm(sub(b, a)), X = [1, 0, 0], U = norm(cross(X, v)), f = Math.ceil(c * Math.SQRT2), t = Math.max(1, Math.ceil(c * 0.75)), w = Math.ceil((wa + wb) / 2), d = Math.ceil((da + db) / 2);
  m.bar(name, parent, a, b, [Math.min(wa, wb) - c, Math.min(da, db) - c], mat, { ref: U });
  let k = 0;
  for (const s of [-1, 1]) {
    m.bar(name + '_u' + (s + 1), parent, add(a, scl(U, s * (da - plate) / 2)), add(b, scl(U, s * (db - plate) / 2)), [w - 2 * c, plate], mat, { ref: U, over: 0.3 });
    m.bar(name + '_x' + (s + 1), parent, add(a, scl(X, s * (wa - plate) / 2)), add(b, scl(X, s * (wb - plate) / 2)), [plate, d - 2 * c], mat, { ref: U, over: 0.3 });
    for (const q of [-1, 1]) {
      const z = norm(add(scl(X, s), scl(U, q))), o = (W, D) => add(add(scl(X, s * (W - c) / 2), scl(U, q * (D - c) / 2)), scl(z, -t / 2));
      m.bar(name + '_c' + k++, parent, add(a, o(wa, da)), add(b, o(wb, db)), [f, t], mat, { ref: z, over: 0.3 });
    }
  }
}
/** A cross section between two points of the middle plane read off the art (rear or upper end first), w pixels wide. */
const slice = (p, q, w, o = {}) => { const T = at(0, ...p), B = at(0, ...q); return { c: mix(T, B, 0.5), U: norm(sub(T, B)), w: w * K, h: len(sub(T, B)), ...o }; };

const helm = solid(['#985034', '#854328', '#6f3720', '#552715', '#3d1b0e'], { y: [16, 42], grad: 2.0, start: 0.4, paint: [mottle3(0.35, 7, 3)] });
const ridge = solid(['#ae5e3a', '#994d2c', '#7e3d1d', '#5c2911'], { y: [16, 44], grad: 2, start: 0.4 });
const hood = solid(['#87401f', '#743216', '#5a2610', '#3c170a'], { y: [20, 46], grad: 2.0, start: 0.4, paint: mottle3(0.35, 7, 5) });
const hoodDark = solid(['#622b13', '#4e220f', '#3b170a', '#280e05'], { y: [22, 50], grad: 1.8, start: 0.4, paint: mottle3(0.35, 7, 6) });
const breast = solid(['#672d15', '#542410', '#401a0c', '#2d1107'], { y: [16, 38], grad: 2.0, start: 0.6, paint: mottle3(0.4, 6, 7) });
const shellA = solid(['#96492b', '#844021', '#70341a', '#582713'], { y: [36, 60], grad: 1.8, start: 0.3, paint: mottle3(0.3, 7, 8) }), rimA = solid(['#a85835', '#944a2a', '#783819'], { y: [36, 60], grad: 1.6, start: 0.3 });
const shellB = solid(['#6b3017', '#5a2812', '#471d0c', '#351306'], { y: [32, 60], grad: 1.8, start: 0.5, paint: mottle3(0.3, 7, 9) }), rimB = solid(['#733419', '#622c14', '#4e220f'], { y: [32, 60], grad: 1.6, start: 0.4 });
const down = solid(['#bdd5c7', '#aac3b5', '#93ac9e', '#7a9084', '#65796e'], { y: [12, 50], grad: 2.8, start: 0.4, paint: mottle3(0.4, 5, 2) });
const shag = solid(['#cce2d5', '#bad1c3', '#a3b7ad', '#889e92'], { y: [11, 26], grad: 1.2, start: 0.3, paint: [mottle3(0.4, 4, 4)] });
const vane = seed => stripe3('#7d9488', { at: p => p[2] * 0.5 - p[1] + seed, period: 7, width: 0.9, soft: 0.8, amount: 0.3 });
const pale = [0, 1].map(i => solid(i ? ['#c6e4d4', '#b5d4c4', '#a2c2b2', '#8ead9d'] : ['#cdebdb', '#bfdccd', '#abc8ba', '#97b3a4'], { y: [22, 44], grad: 1.8, start: 0.2 }));
const mid = [0, 1].map(i => solid(i ? ['#b2ccbe', '#a1bbad', '#8ea79a', '#7a9186'] : ['#c2dbce', '#b0c9bc', '#9bb4a6', '#879f92'], { y: [40, 58], grad: 1.6, start: 0.5 }));
const low = [0, 1].map(i => solid(i ? ['#8fa399', '#7d9187', '#6c7f76', '#5b6c64'] : ['#a1b6ab', '#8ea298', '#7b8e83', '#687970'], { y: [16, 34], grad: 1.6, start: 0.5 }));
const under = [solid(['#86a293', '#758f82', '#647c70'], { y: [22, 44], grad: 1.4 }), solid(['#55665d', '#4a5952', '#404d47'], { y: [16, 34], grad: 1.4 })];   // the darker line round every covert
const quill = [0, 1].map(i => solid(i ? ['#a7c2b4', '#98b2a4', '#869f92', '#748c80'] : ['#b7d1c3', '#a5c0b2', '#92ad9f', '#7f988b'], { y: [14, 46], grad: 1.8, start: 0.6, paint: vane(i * 3) }));
const socket = solid(['#53625b', '#48554d', '#3a4741'], { y: [20, 32], grad: 1.4, start: 0.6 }), eye = solid(['#e4ee5a', '#d6e04c'], { y: [0, 1], glow: true });
const beak = solid(['#bd7a38', '#a0672f', '#7a4c21', '#5a3717'], { y: [14, 24], grad: 1.6, start: 0.3 });
const skin = solid(['#ad7a4a', '#98683d', '#7f5431', '#664227'], { y: [0, 17], grad: 1.8, start: 0.3, paint: mottle3(0.4, 3, 3) }), claw = solid(['#d8ab7e', '#bd8d60', '#9a7049'], { y: [0, 4], grad: 1.4, start: 0.4 });

/** A feather from a to b: a flat vane whose end is rounded in three pieces. */
const feather = (name, bone, a, b, w, mat, ref, t = 1) => { const v = norm(sub(b, a)); [[2.2, w], [1, w * 0.72], [0, w * 0.4]].forEach(([e, W], i) => lath(m, name + (i ? '_' + 'ab'[i - 1] : ''), bone, a, sub(b, scl(v, e)), ref, W, t, mat)); };

const m = model();
m.joint('body', null, at(0, 32, 22));
// trunk: neck, chest, belly, rump
hull('neck', 'body', at(0, 14.5, 31.0), [14, 15], at(0, 21.5, 31), [18, 21], 5, down);
hull('chest', 'body', at(0, 19.5, 28.2), [17, 22], at(0, 30, 25.6), [19, 27], 5, down);
hull('trunk', 'body', at(0, 29, 25.6), [19, 27], at(0, 43, 27.2), [12, 17], 5, down);
// the neck feathers stand up a little
[[14.2, 39.4, 0.7], [15.2, 40.0, 2.4], [16.6, 40.9, 1.4]].forEach(([a, b, x], i) => feather('ruff' + i + '_l', 'body', L(x, a + 0.8, b - 5), L(x * 1.2, a, b), 3, i % 2 ? shag : down, [0.2, 0.4, -1]));
// breastplate: a dark shell round the front of the chest that comes to a point below
hull('plate', 'body', at(0, 14.6, 21.2), [13, 12], at(0, 21.4, 23.0), [20, 19], 5, breast);
m.bar('plate_s_l', 'body', L(7.0, 18.6, 28.6), L(7.6, 22.6, 17.2), [8, 2], breast, { ref: [-1, 0, -0.25], over: 0.5 });
m.taper('plate_p_l', 'body', [L(7.4, 21.4, 19.4), L(5.4, 20.9, 14.9)], [7, 2], [1.2, 1], breast, { parts: 4, ref: [-1, -0.3, 0] });

// ---- head: the helmet, one dome with a keel in front
m.joint('head', 'body', at(0, 14, 29));
const FW = 0.8, hs = (p, q, w, o) => slice([p[0] - FW, p[1]], [q[0] - FW, q[1]], w, o), atH = (x, gx, gy) => at(x, gx - FW, gy), LH = (x, gx, gy) => L(x, gx - FW, gy);   // the head reaches a little further forward
const face = { t: [0.28, 0.26], b: [0.42, 0.26] };
const dome = new Loft([hs([10.6, 17.2], [5.1, 16.2], 9.4, face), hs([13.2, 20.4], [3.3, 19.2], 13.2, face), hs([14.4, 25.4], [1.5, 24.0], 14.4, face), hs([13.6, 29.2], [1.3, 27.6], 13.2, face), hs([10.8, 32.0], [2.1, 30.8], 9.4, face), hs([7.8, 33.2], [3.0, 32.4], 5.4, face)]);
dome.build(m, 'dome', 'head', helm, { caps: ['a', 'b'], neat: true });
const spike = (name, bone, rows, mat, sl = slice) => new Loft(rows.map(([p, q, w]) => sl(p, q, w, { t: [0.3, 0.3], b: [0.36, 0.3] }))).build(m, name, bone, mat, {});
spike('crest', 'head', [[[7.6, 32.4], [1.95, 30.6], 5.6], [[4.4, 33.6], [1.9, 32.8], 2.2], [[2.3, 35.7], [1.8, 35.6], 0.5]], helm, hs);
[[2.0, 31.0], [1.25, 27.7], [1.4, 24.0], [3.2, 19.4], [4.8, 16.6]].forEach((q, i, a) => i && m.bar('keel' + i, 'head', atH(0, ...a[i - 1]), atH(0, ...q), [2, 1], ridge, { over: 0.3 }));
// a hood that belongs to the helmet, a darker one behind it that belongs to the neck: rings that lean forward and come to a point on top
const ring = { t: [0.4, 0.24], b: [0.26, 0.24] };
new Loft([slice([5.4, 33.2], [12.4, 18.4], 13, ring), slice([8.0, 34.9], [16.4, 20.6], 14.8, ring)]).build(m, 'hood_a', 'head', hood, { caps: ['b'], neat: true });
spike('hood_ap', 'head', [[[11.0, 34.2], [6.2, 32.8], 6.4], [[8.6, 35.6], [5.8, 34.9], 2.6], [[5.9, 37.6], [5.4, 37.5], 0.5]], hood);
new Loft([slice([8.4, 35.6], [15.4, 19.6], 14.4, ring), slice([12.0, 37.6], [18.4, 21.0], 16.2, ring)]).build(m, 'hood_b', 'body', hoodDark, { caps: ['b'], neat: true });
spike('hood_bp', 'body', [[[15.0, 36.8], [10.2, 35.6], 6.4], [[12.4, 38.4], [9.7, 37.7], 2.6], [[9.7, 40.5], [9.2, 40.4], 0.5]], hoodDark);
// eye holes: upright ovals sunk into the slanting faces beside the keel, in each a slanted eye that is pointed at both ends
const eyeRing = s => { const R = dome.ring(s); return mix(R[2], R[3], 0.3); }, sideR = dome.ring(1.4), upF = sub(eyeRing(1.8), eyeRing(1)), E = { p: eyeRing(1.4), n: norm(cross(upF, sub(sideR[2], sideR[3]))) }; if (E.n[2] > 0) E.n = scl(E.n, -1);
const upE = norm(sub([0, 1, 0], scl(E.n, E.n[1]))), outE = scl(cross(upE, E.n), Math.sign(cross(upE, E.n)[0])), on = (u, v, h) => flip(add(E.p, add(scl(outE, u), add(scl(upE, v), scl(E.n, h)))));
[['a', 7, 2.8, 0.2], ['b', 5.8, 4.6, 0.23], ['c', 3.6, 5.8, 0.26]].forEach(([n, l, w, h]) => lath(m, 'socket_' + n + '_l', 'head', on(0, -l / 2, h), on(0, l / 2, h), flip(E.n), w, 1, socket));
[['a', 5.8, 0.7, 0.5], ['b', 4.4, 1.4, 0.53], ['c', 2.6, 2.1, 0.56]].forEach(([n, l, w, h]) => lath(m, 'eye_' + n + '_l', 'head', on(-l * 0.14 - 0.3, -l / 2, h), on(l * 0.14 - 0.3, l / 2, h), flip(E.n), w, 1, eye));
// the down of the cheeks, the guards that run out into points beside it, the hooked beak
m.ball('cheek_l', 'head', LH(3.0, 8.0, 16.5), [5, 6, 5], down, { cut: 2 });
const guard = [[LH(5.9, 9.6, 18.4), LH(6.5, 14.0, 20.0)], [LH(5.5, 9.6, 15.8), LH(5.8, 11.8, 16.2)], [LH(4.5, 8.0, 12.9), LH(4.5, 8.3, 13.0)]];
for (let i = 0; i < 2; i++) quad(m, 'guard' + i + '_l', 'head', ...guard[i], ...guard[i + 1], 2, helm, at(0, 10, 17));
m.taper('hook_l', 'head', [LH(6.5, 12.6, 19.8), LH(6.9, 14.8, 20.6), LH(7.1, 15.8, 22.4)], [1.6, 1.4], 0.5, ridge, { parts: 3 });
new Loft([hs([7.2, 18.4], [3.6, 17.6], 4, { b: [0.36, 0.3] }), hs([7.4, 15.6], [4.4, 15.0], 3.2, { b: [0.36, 0.3] }), hs([7.7, 13.4], [6.0, 13.0], 1.9), hs([8.2, 11.7], [7.8, 11.6], 0.5)]).build(m, 'beak', 'head', beak);

// ---- wings with the shoulder shells: bands of boards from the front edge to the rear one, both edges in a rim
m.joint('wing_l', 'body', L(6.5, 23, 33));
const bend = y => (y < 36 ? 9.2 - (y - 28) * 0.1 : 8.4 - (y - 36) * 0.37), heart = at(0, 27, 34);   // the shells lean in over the back toward their tips
function shell(name, front, rear, off, mat, rim) {
  const q = ([a, b], o = off) => L(bend(b) + o, a, b);
  const inner = ([a, b], [c, d]) => { const l = Math.hypot(c - a, d - b); return l < 2.4 ? [a, b] : [a + (c - a) / l, b + (d - b) / l]; };   // the boards end under the rim
  for (let i = 0; i + 1 < front.length; i++) quad(m, name + i + '_l', 'wing_l', q(inner(front[i], rear[i])), q(inner(front[i + 1], rear[i + 1])), q(inner(rear[i], front[i])), q(inner(rear[i + 1], front[i + 1])), 2, mat, heart);
  const edge = [...front].reverse().concat(rear);
  for (let i = 0; i + 1 < edge.length; i++) if (Math.hypot(edge[i + 1][0] - edge[i][0], edge[i + 1][1] - edge[i][1]) > 0.5) m.bar(name + 'r' + i + '_l', 'wing_l', q(edge[i], off - 0.55), q(edge[i + 1], off - 0.55), [3, 2], rim, { ref: [-1, 0.35, 0], over: 0.5 });
}
shell('sb', [[27, 46.2], [25.8, 41], [24, 36.4], [21.8, 32], [20.4, 28.4]], [[36.2, 47.6], [35.3, 43.4], [32.7, 38.2], [28.8, 32.3], [23, 26.9]], -0.4, shellB, rimB);
shell('sa', [[17, 40.2], [18.4, 37.2], [19.5, 34], [20, 31.2], [20.4, 28.6]], [[28.6, 47.7], [28.7, 43.5], [27.2, 38.6], [24.6, 34], [21.2, 29.4]], 0.7, shellA, rimA);
/** A covert: a feather with a darker one just under it that shows as a line along its lower edge and round its tip. */
const covert = (name, a, b, w, mat, line, ref) => { feather(name, 'wing_l', a, b, w, mat, ref); const v = norm(sub(b, a)), o = [0.2, -0.95, 0]; [[1.8, w], [0, w * 0.62]].forEach(([e, W], i) => lath(m, name + '_u' + (i ? '_a' : ''), 'wing_l', add(a, o), add(sub(b, scl(v, e - 0.5)), o), ref, W, 1, line)); };
const flat = [-1, 0.16, 0.05];
// upper feathers behind the shells, bright flight feathers, dark ones below, then the two rows of coverts on top
[[40.0, 45.9], [41.1, 43.7], [42.0, 41.5], [42.8, 39.4], [43.3, 37.3], [43.8, 35.2]].forEach(([a, b], i) => feather('fu' + i + '_l', 'wing_l', L(5.0 + i * 0.3, 29, 40 - i * 1.0), L(3.4 + i * 0.65, a, b), 5, mid[i % 2], [-1, 0.4, 0.05]));
quad(m, 'lining_l', 'wing_l', L(4.4, 28, 41.5), L(5.6, 28, 33), L(3.0, 38.6, 45.0), L(5.8, 42.0, 34.6), 1, mid[1], at(0, 34, 38));
[[52.8, 19.2], [54.4, 16.8], [50.6, 14.9]].forEach(([a, b], i) => feather('fl' + i + '_l', 'wing_l', L(6.9 - i * 0.2, 28, 24 - i * 1.5), L(6.9 - i * 0.3, a, b), 5, low[i % 2], flat));
[[44.2, 33.8], [45.0, 31.6], [46.3, 29.4], [47.9, 27.0], [49.6, 24.5], [51.2, 21.8]].forEach(([a, b], i) => feather('fp' + i + '_l', 'wing_l', L(7.8 - i * 0.06, 29, 31 - i * 1.2), L(7.5 - i * 0.03, a, b), 5, pale[i % 2], flat));
[[35.6, 28.6], [38.6, 25.8], [39.4, 23.0], [38.9, 20.2], [38.4, 17.6], [36.6, 15.3]].forEach(([a, b], i) => covert('cb' + i + '_l', L(8.8 - i * 0.3, 27, 28.5 - i * 1.6), L(8.9 - i * 0.3, a, b), 5, i < 3 ? pale[(i + 1) % 2] : low[i % 2], under[i < 3 ? 0 : 1], flat));
[[33.2, 29.4], [33.4, 26.8], [33.0, 24.2], [32.4, 21.4], [31.6, 18.4], [30.8, 15.2]].forEach(([a, b], i) => covert('ca' + i + '_l', L(Math.min(8.3, 9.7 - i * 0.3), 23.6, 28.4 - i * 1.05), L(10.0 - i * 0.3, a, b), 5, i < 3 ? pale[i % 2] : low[(i + 1) % 2], under[i < 3 ? 0 : 1], flat));

// ---- tail: a long roof of straight feathers, the middle one on top
m.joint('tail', 'body', at(0, 41, 29));
const plume = (name, a, b, w, mat, ref) => { const v = norm(sub(b, a)); [[3, w], [1.4, w - 2], [0, w - 4]].forEach(([e, W], i) => m.bar(name + (i ? '_' + 'ab'[i - 1] : ''), 'tail', a, sub(b, scl(v, e)), [W, 1], mat, { ref })); };
plume('plume', at(0, 38, 35.9), at(0, 66.4, 24.7), 8, quill[0], [0, 1, 0]);
m.bar('plume_root', 'tail', at(0, 31.5, 33.6), at(0, 39, 35.5), [8, 1], quill[0], { ref: [0, 1, 0] });
m.bar('plume_core', 'tail', at(0, 38, 34.4), at(0, 62, 25.0), [6, 2], quill[1], { ref: [0, 1, 0] });
[[2.6, 38.5, 34.0, 3.6, 66.4, 22.6, 7, -0.45], [4.2, 39.5, 31.0, 6.2, 66.0, 19.0, 7, -0.7], [5.2, 41, 27.0, 7.6, 63.6, 16.2, 6, -0.9], [5.6, 42, 23.0, 7.8, 60.0, 13.6, 6, -1.2]].forEach(([x0, a0, b0, x1, a1, b1, w, k], i) => plume('plume' + i + '_l', L(x0, a0, b0), L(x1, a1, b1), w, quill[(i + 1) % 2], [k, 1, 0]));

// ---- a shaggy apron under the belly
const G = (x, gx, y) => [x * K, y * K, (gx - 33) * K];   // grid units, not turned to the view
for (let i = 0; i < 18; i++) { const a = (i + 0.5) / 18 * 2 * Math.PI, c = Math.sin(a), d = Math.cos(a), y = 9.6 + (i * 7 % 5) * 0.55; m.taper('apron' + i, 'body', [G(c * 5.8, 29.6 + d * 8.8, 17), G(c * 6.6, 29.6 + d * 9.6, 13.4), G(c * 7.0, 29.6 + d * 10.2, y)], [6, 2], [1, 1], shag, { parts: 5, ref: [c, 0, d], ease: 1.5 }); }
// ---- legs in mid-stride: the near one (_r) under the body, the other one a step ahead
for (const [n, s, dz] of [['leg_r', 1, 0], ['leg_l', -1, -10.5 * K]]) {
  const P = (x, y, z) => [s * x * K, y * K, z * K + dz], thighZ = s > 0 ? -1.5 : 1.5;   // grid units from here, z = 0 under the body
  m.joint(n, 'body', P(5, 17, thighZ));
  m.ball(n + '_thigh', n, P(3.8, 15.4, thighZ), [8, 11, 11], shag, { cut: 3 });
  m.taper(n + '_shank', n, [P(4.6, 12.4, thighZ + 0.3), P(4.9, 7.5, 0.4), P(5.2, 3.6, 0)], 5.8, 4.4, skin, { parts: 4 });
  m.tilt(n + '_ankle', n, P(5.2, 3.2, 0), [6, 4, 6], [0, 0, 0], skin); m.tilt(n + '_ankle_b', n, P(5.2, 3.4, 0), [5, 5, 5], [0, 45, 0], skin);
  [[1.6, -7.2], [8.6, -5.6], [6.6, 7.2]].forEach(([x, z], i) => {
    const mx = 5.2 + (x - 5.2) * 0.55, mz = z * 0.55, ex = 5.2 + (x - 5.2) * 0.95, ez = z * 0.95;
    m.taper(n + '_toe' + i, n, [P(5.2, 3.4, 0), P(mx, 4.0, mz), P(5.2 + (x - 5.2) * 0.85, 2.0, z * 0.85), P(ex, 0.9, ez)], 4, 2.2, skin, { parts: 4 });
    m.taper(n + '_claw' + i, n, [P(ex, 1.2, ez), P(5.2 + (x - 5.2) * 1.12, 0.35, z * 1.12)], 1.9, 0.6, claw, { parts: 2 });
  });
}
m.mirror(/^(ruff\d_l(_[ab])?|plate_[sp]_l|socket_[abc]_l|eye_[abc]_l|cheek_l|guard\d_l(_[abc])?|hook_l|wing_l|plume\d_l(_[ab])?)(_\d+)?$/);

module.exports = { owl_magistrate: m.done() };
