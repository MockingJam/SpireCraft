// Entomancer (Act 2, Hive, elite) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 44 px tall, 59 px long:
//   * a tall closed hood of beetle shell instead of a face: narrow at the neck, flaring to an open, dark-rimmed mouth on
//     top (11 px wide at y 42), a pointed flap under the chin;
//   * one enormous arm of the same shell on the side turned to the viewer, trailing behind: a boat-shaped shoulder
//     plate 21 px long with a point at either end, a second plate on the upper arm, a thick forearm, a hand with 4 claws;
//   * yellow-gold shell, clusters of separate dark brown spots, a dark rim along the lower edge of each plate;
//   * a deep lunge, body and hood bent forward; the other arm is a man's bare brown forearm;
//   * it holds a thin black staff low and forward, with a golden ring round a brown ball and a crescent hook at the tip;
//   * grey-green breastplate with three scalloped waist plates, blue-black trousers, flared grey-green greaves, dark shoes.
// The art looks at him from yaw -60: P(s, y, x) turns a point read off the art (s across, y up) into space at the width x.
// Bones the animation moves (SpireMobModel.entomancer): body, head, cloak, arm_l (raised for the bees: the shell arm), arm_r
// (thrusts: the staff arm; in the art it is the far one, so arm_r sits at x < 0 here), spear, leg_l, leg_r.
const { model, solid, fade3, mottle3, hash3, clamp, sub, add, scl, dot, cross, norm, len, basis, fromAngles } = require('../sculpt');

// ---------------------------------------------------------------- tools of this file
const mid = (a, b, t = 0.5) => a.map((v, i) => v + (b[i] - v) * t), pw = v => Math.sign(v) * Math.abs(v) ** 0.92;
const ringAt = ([t, b, w], a) => { const c = pw(Math.cos(a)), m0 = mid(t, b); return [m0[0] + pw(Math.sin(a)) * w / 2, m0[1] + c * (t[1] - b[1]) / 2, m0[2] + c * (t[2] - b[2]) / 2]; };
/** Facet i of n between two cross-sections: the middle of its two ends, the direction it looks, its width at both ends. */
function facet(A, B, n, i) {
  const a0 = (i - 0.5) * 2 * Math.PI / n, a1 = (i + 0.5) * 2 * Math.PI / n, [p0, p1, q0, q1] = [ringAt(A, a0), ringAt(A, a1), ringAt(B, a0), ringAt(B, a1)];
  const a = mid(p0, p1), b = mid(q0, q1), c = mid(mid(A[0], A[1]), mid(B[0], B[1]));
  let N = norm(cross(sub(b, a), add(sub(p1, p0), sub(q1, q0))));
  if (dot(N, sub(mid(a, b), c)) < 0) N = scl(N, -1);
  return { a, b, N, w0: len(sub(p1, p0)), w1: len(sub(q1, q0)) };
}
/** Whole box sizes and one shared shrink that together come nearest to fractional sizes. */
function fit(dims) {
  let best;
  for (let g = 0; g > -0.46; g -= 0.05) {
    const size = dims.map(v => Math.max(1, Math.round(v - 2 * g))), err = size.reduce((s, v, i) => s + Math.abs(v + 2 * g - dims[i]), 0) - g * 0.05;
    if (!best || err < best.err - 1e-9) best = { err, size, inflate: +g.toFixed(3) };
  }
  return best;
}
/** A box of any size (fractions too) round the point c of a bone, along the bone's own axes. */
function put(m, e, c, dims, mat) { const f = fit(dims); m._put(e, c.map((v, i) => v - f.size[i] / 2), f.size, mat, f.inflate ? { inflate: f.inflate } : {}); }
/** Like m.taper, but every piece ends exactly where the next one leaves it and reaches back into the one before: clean edges. */
function spire(m, name, parent, pts, w0, w1, mat, { parts, ref, ease = 1 } = {}) {
  const pair = v => (Array.isArray(v) ? v : [v, v]), a = pair(w0), b = pair(w1), fine = [], last = pts.length - 1;
  for (let i = 0; i < last; i++) for (let j = 0; j < 16; j++) {
    const t = j / 16, [p, q, r, s] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(last, i + 2)]];
    fine.push([0, 1, 2].map(k => (last > 1 ? 0.5 * (2 * q[k] + (r[k] - p[k]) * t + (2 * p[k] - 5 * q[k] + 4 * r[k] - s[k]) * t * t + (3 * q[k] - p[k] - 3 * r[k] + s[k]) * t ** 3) : q[k] + (r[k] - q[k]) * t)));
  }
  fine.push(pts[last]);
  const dist = [0]; for (let i = 1; i < fine.length; i++) dist.push(dist[i - 1] + len(sub(fine[i], fine[i - 1])));
  const total = dist[dist.length - 1], n = parts ?? Math.max(2, Math.round(total / 1.6));
  const at = q => { const D = q * total, i = Math.max(1, dist.findIndex(v => v >= D - 1e-9)); return mid(fine[i - 1], fine[i], (D - dist[i - 1]) / Math.max(1e-9, dist[i] - dist[i - 1])); };
  let z = ref;
  for (let i = 0; i < n; i++) {
    const A0 = at(i / n), v = sub(at((i + 1) / n), A0), l = len(v), Q = basis(v, z), t = ((i + 0.5) / n) ** ease, f = fit([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    z = Q.map(r => r[2]);
    const g = f.inflate, L = Math.max(1, Math.ceil(l + (i ? 0.4 : 0) - 2 * g));
    m._put(m._add(i ? name + '_' + i : name, parent, A0, Q), [-f.size[0] / 2, l + 0.05 - L - g, -f.size[1] / 2], [f.size[0], L, f.size[1]], mat, g ? { inflate: g } : {});
  }
}
function skin(m, name, parent, secs, n, base, { t = 2, over = 0.4, mix = 0.65, skip, turn = 0, mat = () => base } = {}) {
  for (let j = 0; j + 1 < secs.length; j++) for (let i = 0; i < n; i++) {
    if (skip && skip(j, i)) continue;
    const f = facet(secs[j], secs[j + 1], n, i + turn), lo = Math.min(f.w0, f.w1), hi = Math.max(f.w0, f.w1), v = sub(f.b, f.a), l = len(v);
    put(m, m._add(`${name}_${j}_${i}`, parent, add(f.a, scl(f.N, -t / 2)), basis(v, f.N)), [0, l / 2, 0], [lo + (hi - lo) * mix + 0.2, l + over * 2, t], mat(i));
  }
}
/**
 * A round lump: a box with its edges cut n deep, turned by yaw. Two of them in one place, the second turned by 45 degrees, make a
 * smooth globe: the slanted faces of one lie over the open corners of the other. bottom: only the lower half gets slanted faces.
 */
function gem(m, name, parent, c, [w, h, d], n, mat, yaw = 0, { bottom } = {}) {
  const T = fromAngles([0, yaw, 0]), turn = v => T.map(r => dot(r, v)), S = [w, h, d], e = m._add(name, parent, c, T), t = Math.max(1.5, n * 0.75);
  put(m, e, [0, 0, 0], [w, h - 2 * n, d - 2 * n], mat); put(m, e, [0, 0, 0], [w - 2 * n, h - 2 * n, d], mat); put(m, e, [0, 0, 0], [w - 2 * n, h, d - 2 * n], mat);
  let k = 0;
  for (const ax of [1, 0, 2]) for (const s of [-1, 1]) for (const q of [-1, 1]) {
    const [i, j] = [0, 1, 2].filter(v => v !== ax), out = [0, 0, 0], at = [0, 0, 0], along = [0, 0, 0];
    out[i] = s; out[j] = q; at[i] = s * (S[i] - n) / 2; at[j] = q * (S[j] - n) / 2; along[ax] = 1;
    if (bottom && at[1] > 0) continue;
    const z = norm(out), x = cross(along, z);
    put(m, m._add(name + '_e' + k++, name, add(c, turn(sub(at, scl(z, t / 2)))), [0, 1, 2].map(r => [turn(x)[r], turn(along)[r], turn(z)[r]])), [0, 0, 0], [n * Math.SQRT2, S[ax] - 2 * n, t], mat);
  }
}
/** An eight-sided rod through points, w0 thick at the first and w1 at the last: four bars turned by 45 degrees each. */
function rod(m, name, parent, pts, w0, w1, mat, parts = 1) {
  const Q = basis(sub(pts[1], pts[0])), ax = i => Q.map(r => r[i]), x = ax(0), z = ax(2);
  [z, norm(add(x, z)), x, norm(sub(x, z))].forEach((ref, i) => spire(m, name + '_o' + i, parent, pts, [w0, w0 * 0.416], [w1, w1 * 0.416], mat, { ref, parts }));
}
/** A plate of w x h (fractions too) whose front lies exactly at `front` along the bone's z (outside = negative), t thick. */
function plateAt(m, e, front, [w, h], t, mat) { const f = fit([w, h]), D = Math.max(1, Math.ceil(t - 2 * f.inflate)); m._put(e, [-f.size[0] / 2, -f.size[1] / 2, front + f.inflate], [...f.size, D], mat, f.inflate ? { inflate: f.inflate } : {}); }
// ---------------------------------------------------------------- the entomancer


const P = (s, y, x) => [x, y, (s - 31 - 0.5 * x) / 0.866];
const across = p => 31 + 0.5 * p[0] + 0.866 * p[2], VIEW = [0.866, 0, -0.5];   // where a point shows in the art; toward the viewer
const seen = n => (!n[0] && !n[1] && !n[2]) || dot(n, VIEW) > 0.35;
/** A dark line drawn over the parts that face the viewer, through points read off the art. */
const line = (color, pts, width = 1, amount = 0.9) => (p, n) => {
  if (!seen(n)) return 0;
  const s = across(p), y = p[1];
  let best = 99;
  for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], t = clamp(((s - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)); best = Math.min(best, Math.hypot(s - a - t * (c - a), y - b - t * (d - b))); }
  const k = clamp(0.5 - (best - width / 2) / 0.6) * amount;
  return k > 0.03 ? { color, t: k } : 0;
};
// spots: placed by hand where the art shows the shell ([s, y, radius]); on the other sides the same clusters, laid out flat
const MOTIF = [[0, 0], [2.5, 0.4], [-2.4, 0.7], [0.9, 2.5], [-0.7, -2.4], [1.9, -2.2]];
const spots = (list, { cell = 12, seed = 3, r = 0.8, color = '#3a3209' } = {}) => (p, n) => {
  let d = 9;
  if (seen(n)) { const s = across(p); for (const [a, b, q = r] of list) d = Math.min(d, Math.hypot(s - a, p[1] - b) - q); }
  else if (cell) {
    const k = [0, 1, 2].reduce((a, b) => (Math.abs(n[b]) > Math.abs(n[a]) + 0.05 ? b : a), 0), [u, v] = [0, 1, 2].filter(a => a !== k).map(a => p[a]), iu = Math.floor(u / cell), iv = Math.floor(v / cell);
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
      const i = iu + a, j = iv + b, h = q => hash3(i, j, k, seed + q), g = h(0) * 6.28, c = Math.cos(g), s = Math.sin(g), x = (i + 0.35 + 0.3 * h(1)) * cell, y = (j + 0.35 + 0.3 * h(2)) * cell;
      if (h(3) > 0.7) continue;
      MOTIF.forEach(([q, w], m) => { if (hash3(i, j, m, seed + 7) > 0.15) d = Math.min(d, Math.hypot(u - x - q * c + w * s, v - y - q * s - w * c) - r); });
    }
  }
  const t = clamp(0.5 - d / 0.35) * 0.95;
  return t > 0.03 ? { color, t } : 0;
};
// The spots of the shell are thin rounded plates laid on it, so that no edge of a slab cuts them.
let spotCount = 0;
/** A flat pointed flap from a to b, w wide at the root, `t` thick, its flat side along N: tiers of two slanting bars, no steps. */
function flap(m, name, parent, a, b, w, t, N, mat, tiers = 3) {
  const v = sub(b, a), Q = basis(v, N), x = Q.map(r => r[0]), z = Q.map(r => r[2]);
  for (let k = 0; k < tiers; k++) for (const i of [-1, 1]) {
    const h = w / 2 ** (k + 1), p = add(add(a, scl(v, 1 - 0.5 ** k)), scl(x, i * h / 2)), q = add(add(a, scl(v, 1 - 0.5 ** (k + 1))), scl(x, i * 0.02)), l = len(sub(q, p));
    put(m, m._add(`${name}_${k}${i + 1}`, parent, p, basis(sub(q, p), z)), [0, l / 2, 0], [h, l + 0.1, t - k * 0.06], mat);
  }
  const l = len(v) * 0.5 ** tiers, h = w / 2 ** (tiers + 1); put(m, m._add(name, parent, add(a, scl(v, 1 - 0.5 ** tiers)), Q), [0, l * 0.4, 0], [h, l, t - 0.25], mat);
}
/** A smooth four-sided point without ledges: tiers of four slanting bars; in every tier they lean together until they are half as wide. */
function pike(m, name, parent, a, b, w, mat, tiers = 3) {
  const v = sub(b, a), Q = basis(v), x = Q.map(r => r[0]), z = Q.map(r => r[2]), at = (t, i, j, d) => add(add(a, scl(v, t)), add(scl(x, i * d), scl(z, j * d)));
  for (let k = 0; k < tiers; k++) for (const i of [-1, 1]) for (const j of [-1, 1]) {
    const h = w / 2 ** (k + 1), p = at(1 - 0.5 ** k, i, j, h / 2), q = at(1 - 0.5 ** (k + 1), i, j, 0.02 + 0.01 * i), l = len(sub(q, p));
    put(m, m._add(`${name}_t${k}${i + 1}${j + 1}`, parent, p, basis(sub(q, p), z)), [0, l / 2, 0], [h, l, h], mat);
  }
}
/** One spot at the point p of a surface that looks along N: r = [half width, half height], turned a little. */
function spot(m, parent, p, N, [a, b]) {
  const i = spotCount++, g = (hash3(i, 3, 5, 1) - 0.5) * 0.9, up = [0, 1, 0], y0 = norm(sub(up, scl(N, dot(up, N) * 0.999))), x0 = cross(y0, N), y = add(scl(y0, Math.cos(g)), scl(x0, Math.sin(g))), e = m._add('spot' + i, parent, p, basis(y, scl(N, -1)));
  if (Math.min(a, b) < 0.8) { plateAt(m, e, -0.25, [1.8 * a, 1.8 * b], 0.7, spotM); return; }   // a small one: one plate, a little askew
  const e2 = m._add('spot' + i + '_x', parent, p, basis(add(y, cross(y, N)), scl(N, -1))), c = (a + b) / 2;   // an eight-sided plate: four bars crossing
  plateAt(m, e, -0.25, [2 * a, 0.84 * b], 0.7, spotM); plateAt(m, e, -0.24, [0.84 * a, 2 * b], 0.7, spotM); plateAt(m, e2, -0.23, [2 * c, 0.84 * c], 0.7, spotM); plateAt(m, e2, -0.22, [0.84 * c, 2 * c], 0.7, spotM);
}
/** Spots on a skin where the art shows them (s, y, radius), and the same ones on the side the art cannot show. */
function spotsOn(m, parent, secs, list, back = true) {
  for (const [s, y, q = 0.95] of list) {
    let best;
    for (let j = 0; j + 1 < secs.length; j++) for (let k = 0; k <= 8; k++) for (let g = 1; g < 60; g++) {
      const S = [mid(secs[j][0], secs[j + 1][0], k / 8), mid(secs[j][1], secs[j + 1][1], k / 8), secs[j][2] + (secs[j + 1][2] - secs[j][2]) * k / 8], a = g * Math.PI / 60, v = ringAt(S, a), d = Math.hypot(across(v) - s, v[1] - y);
      if (!best || d < best.d) best = { d, S, a, j };
    }
    for (const sign of back ? [1, -1] : [1]) {
      const { S, a: a0, j } = best, a = a0 * sign, v = ringAt(S, a), along = sub(ringAt(secs[j + 1], a), ringAt(secs[j], a)), round = sub(ringAt(S, a + 0.06), ringAt(S, a - 0.06));
      let N = norm(cross(along, round)); if (dot(N, sub(v, mid(S[0], S[1]))) < 0) N = scl(N, -1);
      spot(m, parent, v, N, [q, q * 0.95]);
    }
  }
}
/** Spots on a limb: its axis A-B, its radius at both ends; [s, y, radius] as the art shows them, and turned round to the far side. */
function spotsRound(m, parent, A, B, r0, r1, list) {
  const e = [0.5, 0, 0.866];
  for (const [s, y, q = 0.9] of list) for (const side of [1, -1]) {
    const t = (y - A[1]) / (B[1] - A[1]), c = mid(A, B, t), R = r0 + (r1 - r0) * t, d = Math.max(-0.92 * R, Math.min(0.92 * R, s - across(c))), N = norm(add(scl(e, d), scl(VIEW, side * Math.sqrt(R * R - d * d))));
    spot(m, parent, add(c, scl(N, R)), N, [q, q]);
  }
}
const spotM = solid(['#443a0c', '#3a3209', '#302806'], { y: [8, 42], grad: 0.6, start: 1 });
const GOLD = ['#c09d08', '#a88a05', '#9c8004', '#836b04', '#5d4d04'];
const hoodAt = P(20.7, 38, -2);
const hood = solid(GOLD, { y: [31, 45], grad: 1.2, start: 0.7, paint: [mottle3(0.35, 5, 3), p => { const s = across(p); return s > 21.5 ? { color: '#5d4c06', t: clamp((s - 21.5) / 3) * 0.6 } : 0; },
  (p, n) => (p[1] > 38 && n[0] * (p[0] - hoodAt[0]) + n[2] * (p[2] - hoodAt[2]) < -0.6 * Math.hypot(p[0] - hoodAt[0], p[2] - hoodAt[2]) ? '#3a300c' : 0)] });
const rim = solid(['#7c6606', '#5d4c06', '#4a3c06'], { y: [40, 45], grad: 1, start: 1.2 });
const hollow = solid(['#3a300c', '#2a230a'], { y: [36, 42] });
const EDGE = [[24.2, 35.6, 1.6], [27.4, 31.6, 5], [30.4, 28.3, 9], [33, 27.3, 11.4], [37.2, 27.3, 11.4], [40.4, 29, 9], [43, 32.3, 5], [45.3, 35.2, 1.6]];   // the lower edge of the shoulder: [s, y, how wide there]
const shellPaint = [mottle3(0.35, 6, 5), line('#5d4d04', EDGE.map(([s, y]) => [s, y + 1.3]), 2, 0.75), line('#6a5806', [[27, 35.4], [30, 36], [33, 37.6], [37, 37.8], [40, 36.6], [43, 35.6]], 1.4, 0.6)];
const shellY = { y: [26, 40], grad: 1.2, start: 0.7 };
const plate = solid(GOLD, { ...shellY, paint: shellPaint });
const edge = solid(['#4a3f0c', '#3a3209', '#2c2607'], { y: [22, 38], grad: 0.6, start: 1 });
const arm = solid(GOLD, { y: [8, 34], grad: 0.9, start: 1, paint: [mottle3(0.4, 5, 8), line('#5a4a06', [[39.5, 28.4], [43.4, 31], [45.6, 34]], 1.6, 0.8), p => { const s = across(p); return s > 47.6 && p[1] < 28.6 ? { color: '#5d4d04', t: 0.55 } : 0; }] });
const cap2 = solid(GOLD, { y: [8, 34], grad: 0.9, start: 1, paint: [...arm.solid.paint, line('#5d4d04', [[37, 28.6], [39.6, 26.1], [42.2, 24.6], [44.4, 24.9], [46.8, 26.8], [48.8, 28.6]], 1.6, 0.8), (p, n) => (n[1] < -0.55 ? { color: '#3a3209', t: 0.85 } : 0)] });
const claw = solid(['#a08205', '#8b7106', '#6f5a06', '#4d400a'], { y: [9, 21], grad: 1.4, start: 0.5, paint: mottle3(0.4, 4, 21) });
const mail = solid(['#8a9878', '#737f5c', '#5f6a48', '#454d2e'], { y: [21, 34], grad: 1.7, start: 0.5, paint: [mottle3(0.4, 5, 2), fade3('#6b5a12', { at: across, from: 28.5, to: 34, amount: 0.75 }), line('#3b4227', [[23, 30.2], [25.5, 29.6], [28, 30], [31, 28.6]], 0.9, 0.85), (p, n) => (n[2] < -0.5 && Math.abs(p[1] - 30 - Math.abs(p[0]) * 0.18) < 0.5 ? { color: '#3b4227', t: 0.85 } : 0)] });
// each waist plate: a dark line along its lower edge
const waist = solid(['#7f8a62', '#6b7650', '#56603e'], { y: [21, 27], grad: 0.8, start: 0.5, paint: fade3('#5d4f10', { at: across, from: 31, to: 36, amount: 0.75 }) });
const lip = (x, y, w, h) => (y === h - 1 ? '#434a2d' : null), scallop = { north: lip, south: lip, east: lip, west: lip };
const cloth = solid(['#26332f', '#1d2926', '#161f1c', '#0e1310'], { y: [13, 24], grad: 1.6, start: 0.6, paint: [mottle3(0.5, 5, 6), fade3('#2c2a10', { at: across, from: 34, to: 40, amount: 0.8 }), spots([[24.4, 18.6, 0.8], [25.4, 20.2, 0.5]], { cell: 0, color: '#6b5208' })] });
const shoe = solid(['#2a2414', '#1a160c', '#100d07'], { y: [0, 5] });
const flesh = solid(['#a06544', '#8a4f33', '#6e3a25'], { y: [19, 25], grad: 1.4, start: 0.4 }), sleeve = solid(['#5f6a48', '#4c5638', '#363f28'], { y: [22, 33], paint: mottle3(0.4, 4) });
const pole = solid(['#2a2410', '#1a1709', '#100e06'], { y: [12, 27] });
const ringM = solid(['#f0d850', '#e6c640', '#d9a828', '#c4881c'], { y: [11, 18], grad: 1.6, start: 0.4 }), orb = solid(['#8a5a34', '#6c4224', '#4a2b16'], { y: [13, 17] });

const m = model();
m.joint('body', null, [0, 22, 0]);
// torso: from the hips forward and up
m.bar('torso', 'body', P(31.5, 22.5, 0), P(27, 33, -0.5), [10, 7], mail, { ref: [0, 0.4, -1] });
m.bar('chest', 'body', P(29.5, 25, 0), P(27.4, 30.8, -0.5), [8, 9], mail, { ref: [0, 0.4, -1] });
m.tilt('waist_a', 'body', P(29.6, 25.6, 0), [12, 2, 10], [18, 0, 0], waist, { detail: scallop });
m.tilt('waist_b', 'body', P(30.2, 24, 0), [12, 2, 10], [14, 0, 0], waist, { detail: scallop });
m.tilt('waist_c', 'body', P(30.8, 22.4, 0), [11, 2, 9], [9, 0, 0], waist, { detail: scallop });
m.box('body', [-5, 19, -4], [10, 4, 8], cloth);
m.bar('gorget', 'body', P(28, 31, -1), P(24.4, 33.4, -1.5), [8, 6], solid(GOLD, { y: [28, 38], grad: 1.2, start: 1.5, paint: mottle3(0.4, 4, 2) }), { ref: [0, 1, 0], over: 0.6 });

// the hood: a tube of eight staves that opens in two steps to the mouth, with one thin dark band round it
m.joint('head', 'body', P(24, 32.5, -1.5));
const [hx, , hz] = hoodAt;
rod(m, 'nape', 'head', [P(25.4, 32, -1.5), P(21.4, 34.8, -2)], 5.4, 5.2, hood);
gem(m, 'base', 'head', [hx, 34.4, hz], [5.5, 3.4, 5.5], 1.5, hood);
const HR = [[37.8, 3.45], [40.3, 4.5], [43, 5.1]], side8 = 2 * Math.tan(Math.PI / 8);   // [height, radius] of the funnel
rod(m, 'tube', 'head', [[hx, 34, hz], [hx, 38.1, hz]], 5.5, 7, hood, 3);
// the flare: eight staves as wide as the narrow end, and eight more between them, a hair further in
// the mouth: low at the two corners of the art's view, a little higher in front, highest at the back
const topAt = b => { const f = Math.cos(b) * VIEW[0] + Math.sin(b) * VIEW[2]; return 42 + (f < 0 ? 1.8 : 0.4) * f * f; };
for (let i = 0; i < 16; i++) {
  const a = i * Math.PI / 8, c = Math.cos(a), t = Math.sin(a), sink = i % 2 ? 0.5 + 0.12 : 0.5;
  for (let j = 0; j < 2; j++) {
    const [y0, r0] = HR[j], [y1, r1] = HR[j + 1], A = [hx + c * (r0 - sink), y0, hz + t * (r0 - sink)], B = [hx + c * (r1 - sink), j ? topAt(a) : y1, hz + t * (r1 - sink)], d = sub(B, A), l = len(d);
    put(m, m._add('stave' + j + '_' + i, 'head', A, basis(d, [c, 0, t])), [0, l / 2, 0], [side8 * r0 * (i % 2 ? 0.7 : 1) + 0.1, l + 0.2, 1], hood);
  }
}
for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, v = b => [hx + Math.cos(b) * 5.15, topAt(b) + 0.1, hz + Math.sin(b) * 5.15], A = v(a - Math.PI / 16), d = sub(v(a + Math.PI / 16), A); put(m, m._add('lip' + i, 'head', A, basis(d, [0, 1, 0])), [0, len(d) / 2, 0], [0.75, len(d) + 0.2, 0.75], rim); }
m.box('head', [hx - 1.5, 38.5, hz - 2.5], [3, 1, 5], hollow); m.box('head', [hx - 2.5, 38.4, hz - 1.5], [5, 1, 3], hollow);
// a pointed flap on either side, lying on the funnel
for (const [n, q] of [['f', -1], ['b', 1]]) flap(m, 'petal_' + n, 'head', [hx + q * 1.8, 37.6, hz + q * 3.12], [hx + q * 2.8, 40.8, hz + q * 4.85], 2.6, 0.8, [q * 0.5, -0.4, q * 0.866], hood);
// its spots: [angle from the viewer, y, half width, half height], the same cluster three times round
const hoodR = y => (y < 37.8 ? 2.75 + (y - 34) * 0.2 : 3.45 + (y - 37.8) * 0.32);
for (const k of [0, 120, 240]) for (const [a, y, w, h] of [[-42, 36.6, 0.65, 0.95], [-12, 38.6, 0.7, 0.95], [-12, 36, 0.7, 0.95], [16, 37.2, 0.6, 0.75], [-46, 39.2, 0.55, 0.7], [18, 39.8, 0.5, 0.65]]) {
  const g = (a + k - 30) / 57.3, sl = y < 37.8 ? 0.15 : 0.35; spot(m, 'head', [hx + Math.cos(g) * hoodR(y) * 1.08, y, hz + Math.sin(g) * hoodR(y) * 1.08], norm([Math.cos(g), -sl, Math.sin(g)]), [w, h]);
}
flap(m, 'chin', 'head', P(23.8, 33.6, -1.8), P(18.2, 32.3, -2.4), 4.4, 1.2, [0, 1, 0], hood);

// what lies on the back: a short wing case, spotted like the rest
m.joint('cloak', 'body', P(30, 33.5, -3));
flap(m, 'case', 'cloak', [-2.5, 34.6, -1.6], [-2.5, 28.8, 4.1], 6.4, 1.2, [0, 0.6, 1], plate);

// the shell arm: near side, trailing behind. The shoulder is a boat: a rounded middle that runs out into a point at both ends
m.joint('arm_l', 'body', P(35, 32, 6));
// one closed skin of ten facets through cross-sections [s, top, bottom, width] along the axis of the plate; the ends run out into points
const axisX = s => 3.2 + (s - 24) * 0.257, SEC = ([s, t, b, w]) => [P(s, t + (w ? 0.4 : 0), axisX(s)), P(s, b, axisX(s)), w];
const BOAT = [[26.6, 35.3, 32.4, 4.2], [28.4, 35.5, 30.6, 6.8], [30, 36.4, 29.2, 9], [31.6, 37.3, 28.2, 10.6], [33.4, 38, 27.6, 11.6], [36.4, 38.3, 27.5, 11.7], [38.4, 37.7, 28.1, 10.6], [40, 37, 29, 9], [41.6, 36.2, 30.5, 7], [43.2, 35.7, 32.3, 4.6]];
const boat = BOAT.map(SEC); skin(m, 'boat', 'arm_l', boat, 10, plate, { t: 1.4, over: 0.15 });
skin(m, 'boat_in', 'arm_l', BOAT.map(([s, t, b, w]) => SEC([s, t - 0.5, b + 0.5, w - 1])), 10, plate, { t: 1.2, over: 0.15, turn: 0.5 });
pike(m, 'tip_f', 'arm_l', SEC([28.6, 33.9, 33.9, 0])[0], SEC([23.7, 36.4, 36.4, 0])[0], 3.7, plate); pike(m, 'tip_b', 'arm_l', SEC([41.4, 33.7, 33.7, 0])[0], SEC([45.8, 35.8, 35.8, 0])[0], 3.9, plate);
// its dark lower edge: a narrow keel under the lowest facet
for (let i = 0; i + 1 < BOAT.length; i++) { const w = (BOAT[i][3] + BOAT[i + 1][3]) / 2 * 0.36 + 0.8, a = add(boat[i][1], [0, 0.1, 0]), b = add(boat[i + 1][1], [0, 0.1, 0]), d = sub(b, a); put(m, m._add('rim' + i, 'arm_l', a, basis(d, [0, 1, 0])), [0, len(d) / 2, 0], [w, len(d) + 0.3, 0.9], edge); }
spotsOn(m, 'arm_l', boat, [[30, 33.4], [32.5, 33.5], [29.9, 31.1, 0.9], [32.2, 31], [34.5, 32.1, 0.85], [32.4, 28.9, 0.8], [38.2, 31.3], [40.3, 32.7], [40.1, 30.6, 0.8], [38.3, 33.6, 0.8]]);
spotsOn(m, 'arm_l', boat, [[36.5, 37, 0.85], [38.5, 36.7, 0.85]], false);
// the upper arm plate: a bowl of eight facets [right point, left point, width], its lower edge lined with a thin dark rod
const AX = 10.4, bowl = [[[46.8, 32.3], [43.4, 33.3], 4.6], [[48.6, 31], [41.6, 32.2], 7.4], [[49.1, 29.4], [39.6, 30.4], 8.6], [[48.9, 27.8], [37.6, 28.2], 8.8], [[47, 25.9], [39.6, 26], 8.2], [[44.4, 24.3], [41.2, 24.2], 6.4]].map(([a, b, w]) => [P(...a, AX), P(...b, AX), w]);
skin(m, 'upper', 'arm_l', bowl, 8, cap2, { t: 1.4, over: 0.15 }); m.ball('upper_in', 'arm_l', P(44.4, 29.2, AX), [6, 6, 7], arm, { cut: 2 });
put(m, m._add('upper_u', 'arm_l', mid(bowl[5][0], bowl[5][1]), basis([1, 0, 0], [0, 1, 0])), [0, 0, 0.5], [3, 5.6, 1], cap2);
{ const e = bowl.slice(3).map(([a, b]) => [mid(a, b, 0.6 / len(sub(a, b))), mid(b, a, 0.6 / len(sub(a, b)))]), w = 1.1; for (let i = 0; i < 2; i++) for (const k of [0, 1]) spire(m, `upper_r${i}${k}`, 'arm_l', [e[i][k], e[i + 1][k]], w, w, edge, { parts: 1 }); spire(m, 'upper_r2', 'arm_l', [e[2][0], e[2][1]], w, w, edge, { parts: 1 }); }
spotsOn(m, 'arm_l', bowl, [[43.6, 31.6, 0.85], [45.9, 31.8, 0.85], [44.7, 29.8], [47, 29.9, 0.85], [42.4, 29.8, 0.8], [43.6, 26.6, 0.85]]);
rod(m, 'fore', 'arm_l', [P(46.6, 27.6, 10.8), P(47.1, 22, 11.4), P(48.1, 16, 12)], 7.2, 4.4, arm, 6);
rod(m, 'wrist_l', 'arm_l', [P(48, 16.7, 12), P(48.2, 15.7, 12)], 4.9, 4.9, edge, 1);
spire(m, 'palm', 'arm_l', [P(47.2, 16, 12), P(53, 17.4, 12)], [5, 3.4], [6, 3], claw, { ref: [0, 1, 0], parts: 3 });
spotsRound(m, 'arm_l', P(47.1, 22, 11.4), P(48.1, 16, 12), 2.95, 2.3, [[45.6, 21.3], [47.6, 20.6, 0.8], [46.4, 19, 0.85], [48, 18, 0.75], [49.2, 22.6, 0.75], [49.5, 19.6, 0.7]]); spotsRound(m, 'arm_l', P(47.4, 28, 10.8), P(47.1, 22, 11.4), 3.5, 3, [[49.3, 25.4, 0.8]]);
const talon = (n, pts, w = 2.7) => spire(m, n, 'arm_l', pts, w, 0.4, claw, { parts: 8, ease: 1.2 });
for (const [q, w] of [[P(50.4, 17, 12), 2.6], [P(52.4, 17.4, 12), 2], [P(55.6, 17.2, 12), 1.3], [P(48.2, 14, 13.9), 1.4]]) spot(m, 'arm_l', add(q, scl(VIEW, w)), VIEW, [0.65, 0.6]);
talon('claw_a', [P(51.3, 18.2, 10), P(55.2, 19.4, 9.4), P(58.6, 17.8, 9)]);
talon('claw_b', [P(52.4, 17.4, 12), P(56.6, 16.8, 12), P(59.2, 13.6, 12)]);
talon('claw_c', [P(52.2, 16.2, 14), P(55.8, 14.2, 14.6), P(56.2, 11.8, 14.8), P(58.4, 9.4, 15)]);
talon('claw_d', [P(48.3, 16.2, 13.4), P(48.2, 12.8, 14.2), P(50, 11.8, 14.8), P(52, 10.4, 15)]);

// the man's arm and the staff
m.joint('arm_r', 'body', P(27, 30.5, -6));
m.ball('cap', 'arm_r', P(27, 30.6, -6.6), [5, 5, 6], sleeve, { cut: 1 });
m.bar('sleeve', 'arm_r', P(27, 30, -7), P(28, 24.2, -8.8), [4, 4], sleeve, { over: 0.5 });
rod(m, 'forearm', 'arm_r', [P(28.4, 23.2, -9), P(21.2, 22.6, -9.6)], 3.2, 2, flesh, 4);
put(m, m._add('fist', 'arm_r', P(20.2, 21.7, -9.7), basis(sub(P(28, 24.9, -9.4), P(9, 16.4, -10)))), [0, 0, 0], [2.4, 2.4, 2.4], flesh);
for (const i of [-1, 0, 1]) put(m, m._add('finger' + (i + 1), 'arm_r', add(P(20.2, 21.6, -9.7), scl(norm(sub(P(28, 24.9, -9.4), P(9, 16.4, -10))), i * 0.9)), basis(sub(P(28, 24.9, -9.4), P(9, 16.4, -10)))), [0, 0, 0], [2.9, 0.75, 2.9], flesh);
m.joint('spear', 'arm_r', P(20.4, 21.6, -9.7));
m.bar('pole', 'spear', P(28, 24.9, -9.4), P(9, 16.4, -10), [1, 1], pole);
m.bar('collar', 'spear', P(11.6, 17.5, -10), P(8.4, 16.1, -10), [2, 2], claw);
m.ring('hoop', 'spear', P(5.6, 15.2, -10), 2.9, 10, [1, 1], ringM, { axis: [1, 0, 0.2] });
m.ball('orb', 'spear', P(6.4, 15.1, -10), [3, 3, 3], orb, { cut: 1 });
spire(m, 'hook', 'spear', [P(3.2, 14.6, -10), P(3.3, 12.8, -10), P(2, 11.8, -10), P(-0.2, 12.4, -10)], 1.4, 0.4, ringM, { parts: 6 });
spire(m, 'barb', 'spear', [P(3.3, 13.8, -10), P(1.9, 14.3, -10), P(1, 13, -10)], 1.2, 0.4, ringM, { parts: 4 });

// the lunge: each greave is one flared cuff, one straight shin and a flare over the shoe, with a dark line for the second cuff
const greave = (ramp, knee, ankle, extra = []) => { const d = norm(sub(ankle, knee)); return solid(ramp, { y: [3, 17], grad: 1.5, start: 0.6, paint: [mottle3(0.4, 5, 4), ...extra, p => { const t = dot(sub(p, knee), d); return (t > 1 && t < 2) || (t > 3.4 && t < 4.4) ? { color: ramp[2], t: 0.9 } : 0; }] }); };
for (const [n, hip, knee, ankle, toe, ramp, extra] of [
  ['leg_l', P(29, 21.8, -3), P(21.4, 14.4, -5.5), P(16.8, 3.8, -6.5), P(11.2, 1.5, -7), ['#5c684f', '#455039', '#2c3425', '#242a1c'], []],
  ['leg_r', P(33.6, 21.8, 3.4), P(39.4, 14.4, 6), P(41, 3.8, 7), P(44, 1.3, 11.5), ['#837f3e', '#6a6834', '#45452a', '#37381d'], [spots([[38.2, 9.4, 0.8], [38.2, 8.4, 0.8], [39, 6.8, 0.6]], { cell: 0, color: '#8a6d08' })]]]) {
  m.joint(n, 'body', hip);
  const on = t => knee.map((v, i) => v + (ankle[i] - v) * t), g = greave(ramp, on(-0.12), ankle, extra), d = norm(sub(knee, hip)), end = add(knee, scl(d, -1));
  rod(m, n + '_thigh', n, [hip, end], 7, 5, cloth, 3);
  rod(m, n + '_shin', n, [on(-0.02), on(0.45), on(1)], 4.5, 1.8, g, 7);
  rod(m, n + '_cuff', n, [on(0.1), on(-0.02)], 4.9, 6, g, 2); rod(m, n + '_cuff2', n, [on(0), on(-0.16)], 5.2, 6.4, g, 2);
  rod(m, n + '_ankle', n, [on(0.88), on(1.08)], 2.2, 2.8, g, 2);
  const back = [ankle[0] - (toe[0] - ankle[0]) * 0.22, 1.5, ankle[2] - (toe[2] - ankle[2]) * 0.22];
  spire(m, n + '_shoe', n, [back, [ankle[0], 1.5, ankle[2]], [toe[0], 1, toe[2]]], [3.6, 2.8], [2.2, 1.4], shoe, { ref: [0, 1, 0], parts: 5 });
}

// The model above is measured in pixels of the art. It is built K times as large, so that the spots get enough texture pixels.
const K = 1.5;
function grow(spec) {
  const seenMats = new Map(), big = mat => {
    if (!seenMats.has(mat)) seenMats.set(mat, { ...mat, solid: { ...mat.solid, y: mat.solid.y && mat.solid.y.map(v => v * K), paint: mat.solid.paint.map(q => (p, n) => q(p.map(v => v / K), n)) } });
    return seenMats.get(mat);
  };
  return { ...spec, bones: spec.bones.map(b => ({ ...b, pivot: b.pivot.map(v => v * K), cubes: b.cubes.map(c => {
    const g = c.inflate || 0, t = fit(c.size.map(v => (v + 2 * g) * K)), { inflate, ...rest } = c;
    return { ...rest, mat: big(c.mat), size: t.size, from: c.from.map((v, i) => (v + c.size[i] / 2) * K - t.size[i] / 2), ...(t.inflate ? { inflate: t.inflate } : {}) };
  }) })) };
}
module.exports = { entomancer: grow(m.done()) };
