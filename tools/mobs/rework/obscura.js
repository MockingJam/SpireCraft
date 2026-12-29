// The Obscura (Act 2, Hive) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 31 px tall, 38 px long:
//   * a thick pale blue neck that rises straight up out of the front of the body (u 7..14, y 5..30), thicker at the top; no face;
//   * cream glass lenses all over the neck and the front of the body: oval, white rim, tan inside with a darker lower part, gold
//     edge; the largest one (7 x 9 px) on the front of the head, eleven more on each side, one lying under the neck;
//   * cyan light coming out of the top of the large lens, a short beam forward;
//   * a round dark blue body behind (u 16..33, y 2..16), darkest at the back;
//   * two folded wings: a light blue arm back to the elbow, down to a wrist on the ground and a clawed hand pointing back; from
//     the elbow two cream prongs that meet in one long point up and back;
//   * a tiny crooked second arm, small ragged tatters on the neck, a short dark blue tail with its tip curled up.
// Bones the animation moves: body, seg_1, seg_2, head, wing_l, wing_r, tail. The game lifts it off the ground.
// The numbers below are those of the art; the model is built Z times as large, so that the lenses get enough texture pixels.
const { model, solid, stripe3, fade3, mottle3 } = require('../sculpt');

// ---------------------------------------------------------------- tools of this file
// The art is seen from (yaw, pitch): art(u, v, x) = the real point drawn at pixel (u, v) of the grid whose sideways place is x;
// the near side of the art is x > 0. Bodies are skins: slabs laid through cross-sections [top point, bottom point, width].
const { basis, sub, add, scl, dot, cross, norm, len, noise3, fromAngles, clamp } = require('../sculpt');
const Z = 1.4;
function camera(yaw, pitch, u0, k) {
  const r = Math.PI / 180, c = Math.cos(yaw * r), d = Math.sin(yaw * r), q = Math.cos(pitch * r), s = Math.sin(pitch * r);
  return {
    art: (u, v, x = 0) => { const z = (u - u0 - c * x) / d; return scl([x, (v - k - s * (z * c - x * d)) / q, z], Z); },
    see: P => { const p = scl(P, 1 / Z); return [u0 + p[0] * c + p[2] * d, k + q * p[1] + s * (p[2] * c - p[0] * d)]; }, eye: [d * q, s, -c * q],
  };
}
const mid = (a, b, t = 0.5) => a.map((v, i) => v + (b[i] - v) * t), pw = v => Math.sign(v) * Math.abs(v) ** 0.86;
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
/** A plate of w x h (fractions too) whose front lies exactly at `front` along the bone's z (outside = negative), t thick. */
function plate(m, e, [x, y], front, [w, h], t, mat) { const f = fit([w, h]), D = Math.max(1, Math.ceil(t - 2 * f.inflate)); m._put(e, [x - f.size[0] / 2, y - f.size[1] / 2, front + f.inflate], [...f.size, D], mat, f.inflate ? { inflate: f.inflate } : {}); }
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
function skin(m, name, parent, secs, n, mat, { t = 3, over = 0.6, skip } = {}) {
  for (let j = 0; j + 1 < secs.length; j++) for (let i = 0; i < n; i++) {
    if (skip && skip(j, i)) continue;
    const f = facet(secs[j], secs[j + 1], n, i), lo = Math.min(f.w0, f.w1), hi = Math.max(f.w0, f.w1), v = sub(f.b, f.a), l = len(v);
    put(m, m._add(`${name}_${j}_${i}`, parent, add(f.a, scl(f.N, -t / 2)), basis(v, f.N)), [0, l / 2, 0], [lo + (hi - lo) * 0.65 + 0.2, l + over * 2, t], mat);
  }
}
/** Closes the end of a skin: an eight-sided plate in the plane of the cross-section. */
function cap(m, name, parent, [t, b, w], mat, thick = 2) {
  const h = len(sub(t, b)), r = Math.round, e = m._add(name, parent, mid(t, b), basis(sub(t, b), [0, 0, 1]));
  for (const [a, c] of [[1, 0.45], [0.8, 0.8], [0.45, 1]]) { const W = Math.max(1, r(w * a)), H = Math.max(1, r(h * c)); m._put(e, [-W / 2, -H / 2, -thick / 2], [W, H, thick], mat); }
}
/** The place on a skin that is drawn at (u, v), on the side that looks at the viewer. */
function onSkin(secs, cam, u, v) {
  let best = null;
  for (let j = 0; j + 1 < secs.length; j++) for (let k = 0; k <= 12; k++) {
    const S = [mid(secs[j][0], secs[j + 1][0], k / 12), mid(secs[j][1], secs[j + 1][1], k / 12), secs[j][2] + (secs[j + 1][2] - secs[j][2]) * k / 12];
    for (let g = 0; g < 90; g++) {
      const a = g * Math.PI / 45, p = ringAt(S, a), e = cam.see(p), d = Math.hypot(e[0] - u, e[1] - v);
      if (best && d >= best.d) continue;
      const along = sub(ringAt(secs[j + 1], a), ringAt(secs[j], a)), round = sub(ringAt(S, a + 0.05), ringAt(S, a - 0.05));
      let N = cross(along, round); if (len(N) < 1e-6) continue; N = norm(N);
      if (dot(N, sub(p, mid(S[0], S[1]))) < 0) N = scl(N, -1);
      if (dot(N, cam.eye) > 0) best = { d, p, N };
    }
  }
  return best;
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
/** `up` laid flat into the surface that looks along N. */
const tangent = (N, up) => { const q = sub(up, scl(N, dot(up, N))); return len(q) > 0.08 ? norm(q) : norm(sub([0, 0, 1], scl(N, N[2]))); };
/**
 * A lens: one flat oval plate w x h lying in a surface at p, `out` pixels proud of it and `deep` in it. Its outline is a polygon
 * of n sides: an upright and a lying box, and one slab along every slanting side. It is painted as a whole: white rim, glass, pool.
 */
function lensAt(m, name, parent, p, N, up, w, h, { out = 0.4, deep = 2, n = 8, look, bed = '#7cc4ec' } = {}) {
  if (N[1] > -0.5 && N[1] < 0.8 && look !== 'slit') { const k = N[1] < 0 ? 0.32 : 0.18; N = norm([N[0], N[1] + k, N[2]]); p = add(p, scl(N, h * 0.4 * k)); }   // a little up, into the light
  const Y = tangent(N, up), Q = basis(Y, scl(N, -1)), X = Q.map(r => r[0]), W = Q.map(r => r[2]), e = m._add(name, parent, p, Q);
  const poly = (key, w, h, out, T, mat, sides) => {
    const a = w / 2, b = h / 2, k = Math.tan(Math.PI / n);
    plate(m, e, [0, 0], -out, [2 * a * k, h], T, mat); plate(m, e, [0, 0], -out - 0.02, [w, 2 * b * k], T, mat);
    if (n > 8) plate(m, e, [0, 0], -out - 0.05, [w * 0.7, h * 0.7], T, mat);
    if (!sides) return;
    const pt = i => { const g = (i + 0.5) * 2 * Math.PI / n, c = 1 / Math.cos(Math.PI / n); return [Math.cos(g) * a * c, Math.sin(g) * b * c]; };
    for (let i = 0; i < n; i++) {
      if (i % (n / 4) === n / 4 - 1) continue;   // the four straight sides
      const A = pt(i), B = pt(i + 1), at = q => add(p, add(scl(X, q[0]), scl(Y, q[1]))), L = Math.hypot(B[0] - A[0], B[1] - A[1]), D = Math.min(a, b) * 0.62;
      const v = sub(at(B), at(A)), Qs = basis(v, W), x = Qs.map(r => r[0]), s = Math.sign(dot(x, sub(p, at(A)))) || 1;
      plate(m, m._add(name + key + i, name, at(A), Qs), [s * D / 2, L / 2], 0.03 + 0.012 * (i % 4) - out, [D, L], T, mat);
    }
  };
  const small = Math.min(w, h) < 4.2, r = look === 'slit' ? 0.75 : n > 8 ? 1.5 : small ? 0.8 : 1.15;
  poly('_s', w, h, out, out + deep, rimMat(p, N, bed), true);
  const gw = w - 2 * r, gh = h - 2 * r, G = glassMat(p, X, Y, gw / 2, gh / 2, look);
  if (look === 'slit') [[1.1, 0.35], [0.95, 0.65], [0.75, 0.95], [0.5, 1.2]].forEach(([k, q], j) => plate(m, e, [0, 0], -out - 0.28 - j * 0.01, [gw * q, gh * k], 0.8, G));
  else if (Math.min(gw, gh) < 2) plate(m, e, [0, 0], -out - 0.3, [gw, gh * 0.86], 0.8, G); else poly('_g', gw, gh, out + 0.3, 0.8, G, true);
  if (n > 8) {   // laid on: the pool, a slanting kidney with round ends; a white gleam on the rim; the glow where the beam starts
    const at = (x, y) => add(p, add(scl(X, x * look * gw / 2), scl(Y, y * gh / 2))), flatM = c => solid([c, c], { y: [0, 50] });
    const a = at(-0.3, -0.52), b = at(0.56, 0.2), pool = flatM(POOL), W = 2.7;
    plate(m, m._add(name + '_pool', name, mid(a, b), basis(sub(b, a), scl(N, -1))), [0, 0], -out - 0.4, [W, len(sub(b, a))], 0.5, pool);
    disc(m, name + '_pa', name, a, N, sub(b, a), W, out + 0.4, 0.1, pool); disc(m, name + '_pb', name, b, N, sub(b, a), W, out + 0.4, 0.1, pool);
    disc(m, name + '_gleam', name, at(-0.84, 0.5), N, Y, 1.7, out + 0.45, 0.1, flatM('#fffdf4')); disc(m, name + '_shine', name, at(0.42, 1.06), N, Y, 3, out + 0.3, 0.1, solid(['#e4fffa', '#d6fbf6'], { y: [0, 50], glow: true }));
  }
}
/** A flat eight-sided disc (diameter w), `out` in front of the point p and `deep` behind it, looking along N. */
function disc(m, name, parent, p, N, up, w, out, deep, mat) {
  const y = tangent(N, up), x = cross(y, N);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; plate(m, m._add(name + i, parent, p, basis(add(scl(y, Math.cos(a)), scl(x, Math.sin(a))), scl(N, -1))), [0, 0], i * 0.006 - out, [w * 0.414, w], out + deep, mat); }
}
/** An eight-sided rod through points, w0 thick at the first and w1 at the last: four bars turned by 45 degrees each. */
function rod(m, name, parent, pts, w0, w1, mat, parts = 1) {
  const Q = basis(sub(pts[1], pts[0])), ax = i => Q.map(r => r[i]), x = ax(0), z = ax(2);
  [z, norm(add(x, z)), x, norm(sub(x, z))].forEach((ref, i) => spire(m, name + '_o' + i, parent, pts, [w0, w0 * 0.416], [w1, w1 * 0.416], mat, { ref, parts }));
}
const RIM = '#fff4d0', GLASS = '#f6e3b0', POOL = '#d2b87c';
/** The rim: cream, its wall a little deeper; below it the swelling of the skin the lens sits in. */
const rimMat = (p, N, bed) => solid(['#fdf3d6', '#f3e4bd'], { y: [0, 40], grad: 0.4, paint: (q, n) => (dot(n, N) > 0.6 ? RIM : bed) });
/** The glass: tan, darker in the lower part; in the large ones a gleam and a slanted oval pool. */
const glassMat = (p, X, Y, a, b, look) => (look === 'slit' ? solid(['#b79a50', '#a88a42'], { y: [0, 40] }) : solid([GLASS, GLASS], { y: [0, 40], paint: q => {
  const d = sub(q, p), x = dot(d, X) / a, y = dot(d, Y) / b;
  if (Math.min(a, b) < 3.5) return { color: POOL, t: clamp((0.25 - y) * 1.1) * 0.8 };
  return 0;
} }));

// ---------------------------------------------------------------- the obscura
const cam = camera(77, 12, 22, 2.3), A = cam.art, S3 = secs => secs.map(([a, b, w]) => [a, b, w * Z]);
// cross-sections of the neck from the top down: [back point, front point, width]; the body from front to back: [top, bottom, width]
const K = S3([[A(10, 29.9), A(5.6, 30), 5], [A(12.2, 28), A(4, 27.8), 8], [A(13.6, 24.5), A(4, 23.4), 8.5], [A(13.6, 19.5), A(5, 18.4), 8.5], [A(13.8, 15), A(7.6, 14.4), 7.5], [A(14.8, 11.2), A(7.8, 9), 8], [A(16.6, 9.6), A(9.6, 5), 9.5], [A(18.6, 11), A(13.6, 2.3), 12]]);
const T = S3([[A(16.8, 11.6), A(16.4, 2.2), 12], [A(20.5, 15.2), A(20, 1.8), 15], [A(25, 16.4), A(25, 1.8), 17], [A(29.2, 14.9), A(29.4, 1.9), 16], [A(31.1, 12.2), A(31, 2.4), 12], [A(32, 9.4), A(31.9, 4.1), 7]]);

const pale = solid(['#a4e6ff', '#8ad6fc', '#74c5f1', '#60aede', '#5098c8'], { y: [2 * Z, 29 * Z], grad: 0.6, start: 0.8, paint: [mottle3(0.7, 5, 3), stripe3('#5d8eb2', { at: p => p[1] + noise3(p, 5.6, 9) * 5.6, period: 7, width: 0.9, soft: 1, amount: 0.35 })] });
const deep = solid(['#86b4e2', '#709fd0', '#608bbf', '#5178ae', '#4466a4', '#395694'], { y: [0, 15 * Z], grad: 2, start: 0.6, paint: [mottle3(0.45, 7, 13), fade3('#3c5a9a', { at: p => (p[2] - p[1] * 0.35) / Z, from: -2, to: 8, amount: 0.75 }), fade3('#7fb3d0', { at: p => p[2] / Z, from: -2, to: -6, amount: 0.8 })] });
const arm = solid(['#a4e0fa', '#90d4f6', '#80c6ee', '#6eb4e0', '#5e9fce'], { y: [0, 14 * Z], grad: 1.2, start: 0.3, paint: mottle3(0.45, 5, 5) });
const web = solid(['#84c6ea', '#76b6da', '#69a8cc'], { y: [8 * Z, 16 * Z], grad: 1.4, start: 0.5 });
const tailC = solid(['#4a69a6', '#3b5796', '#314a88', '#2c4280'], { y: [0, 7 * Z], grad: 1.2, start: 0.5, paint: mottle3(0.4, 4, 6) });
const prong = solid(['#fff3cc', '#f8e9bc', '#f0deac', '#e2cc92'], { y: [6 * Z, 17 * Z], grad: 1, start: 0.3, paint: mottle3(0.4, 4, 8) }), slot = solid(['#b89a54', '#ac8c46'], { y: [6 * Z, 17 * Z] });
const glow = solid(['#d8ffff', '#a4f6f6', '#6eeaec'], { y: [26 * Z, 31 * Z], glow: true });

const m = model();
m.joint('body', null, A(24, 8));
skin(m, 'trunk', 'body', T, 10, deep, { over: 0.3 }); { const [t, b, w] = T[5]; cap(m, 'rump', 'body', [add(mid(t, b, 0.1), [0, 0, -0.85]), add(mid(b, t, 0.1), [0, 0, -0.85]), w * 0.8], deep, 2); }
m.box('body', add(A(24, 8.6), [-6 * Z, -5 * Z, -5 * Z]).map(Math.round), [16, 14, 14], deep);   // behind the seams
m.box('body', add(A(28.4, 8.2), [-6, -5, -3]).map(Math.round), [12, 9, 5], deep);
m.joint('seg_1', 'body', A(16, 7.5)); skin(m, 'neck_a', 'seg_1', K.slice(5), 8, pale);
m.joint('seg_2', 'seg_1', A(11.3, 10)); skin(m, 'neck_b', 'seg_2', K.slice(3, 6), 8, pale);
m.joint('head', 'seg_2', A(9.3, 19)); skin(m, 'neck_c', 'head', K.slice(0, 4), 8, pale);
cap(m, 'crown', 'head', K[0], pale, 3);

/** One lens on both sides, drawn at (u, v), w x h, leaning by `lean` degrees (top to the right in the art). */
const under = parent => (parent === 'body' ? '#5b82b8' : '#7cc4ec');
const pair = (name, parent, p, N, up, w, h, o = {}) => { for (const [n, s] of [[name + '_r', 1], [name + '_l', -1]]) lensAt(m, n, parent, [s * p[0], p[1], p[2]], [s * N[0], N[1], N[2]], up, w * Z, h * Z, { bed: under(parent), out: Math.min(w, h) > 3.7 ? 0.65 : 0.4, ...o, look: o.look === 'big' ? s : o.look }); };
const lens = (name, parent, secs, u, v, w, h, lean = 0) => { const r = onSkin(secs, cam, u, v), a = lean * Math.PI / 180; pair(name, parent, r.p, r.N, [0, Math.cos(a), Math.sin(a)], w, h); };
// the largest pair is the front of the head: it looks forward and out, a finger's breadth of blue between the two
const bigN = norm([0.75, 0.05, -0.66]), bigP = A(5.9, 25.5, 3.4);
pair('big', 'head', bigP, bigN, [0, 1, 0.16], 8, 9, { n: 12, out: 0.7, deep: 3, look: 'big' });
m.tilt('bridge', 'head', scl([0, A(5, 25.4)[1] / Z, -18], Z), [3, 11, 4], [0, 0, 0], pale);
lens('lens_b', 'head', K, 11.1, 27.9, 2.4, 3.8, -8);
lens('lens_c', 'head', K, 11.8, 23, 3.8, 6, 20);
lens('lens_d', 'head', K, 6.9, 18.2, 5.6, 5, 0);
lens('lens_e', 'seg_2', K, 11.8, 15.6, 4, 7.4, 0);
lens('lens_g', 'seg_2', K, 8.5, 10.7, 2.7, 5, 0);
lens('lens_h', 'seg_1', K, 13.2, 8.7, 3.8, 5.2, -8);
lens('lens_j', 'seg_1', K, 10.3, 5.8, 2.7, 3.6, -25);
lens('lens_k', 'seg_1', K, 15.2, 3.9, 5.5, 3.4, 0);
lens('lens_m', 'body', T, 17.3, 7.7, 2.7, 3.7, -15);
lens('lens_n', 'body', T, 17.8, 10.9, 2.5, 3.3, 32);
lens('lens_p', 'body', T, 21, 13, 2.3, 3.7, 55);
// single ones on the middle line: on the back, up the nape, under the breast, between the front lenses
const mid1 = (n, par, u, v, N, w, h, up) => lensAt(m, n, par, A(u, v), norm(N), up, w * Z, h * Z, { bed: under(par), deep: 3 });
mid1('lens_q', 'body', 22.6, 16.1, [0, 1, -0.12], 4.6, 4.2, [0, 0.1, 1]);
mid1('lens_i', 'seg_2', 14.3, 13, [0, 0.1, 1], 3.6, 4.8, [0, 1, 0]);
mid1('lens_l', 'seg_1', 12.4, 3, [0, -0.75, -0.7], 5.4, 4, [0, 0.7, -0.75]);
mid1('lens_f', 'head', 2.9, 21.6, [0, -0.1, -1], 3.6, 4.2, [0, 1, 0]);
mid1('lens_o', 'seg_2', 7.6, 13.5, [0, 0, -1], 3.2, 4.4, [0, 1, 0]);

// the light: a glow on the crown over the two big lenses, a beam that thins out forward
m.tilt('light', 'head', A(5.8, 29.9), [6, 1, 6], [-10, 0, 0], glow);
spire(m, 'beam', 'head', [A(5.6, 30.3), A(-0.4, 30.8)], [3.4, 1.6], [1.4, 0.5], glow, { parts: 4 });
// tatters
[[12.8, 27, 2.5, 14.6, 26.2, 3.2, 'head', 1.8], [13, 19, 3, 14.6, 17.2, 3.8, 'head', 1.8], [13.4, 18.4, 1, 14.4, 16.2, 1.4, 'seg_2', 1.2], [8, 14.8, -1.5, 5.8, 13.4, -2.4, 'seg_2', 1.8], [8.4, 8, 2, 7.8, 5.4, 2.4, 'seg_1', 1.6], [9.4, 6, -1, 8.8, 4.2, -1, 'seg_1', 1.6]].forEach(([u, v, x, a, b, X, par, w], i) => spire(m, 'tatter' + i, par, [A(u, v, x), A(a, b, X)], w * Z, 0.5, pale, { parts: 4 }));

// wings, folded: a round arm back to the elbow, sweeping down to a round wrist, a flat hand; two prongs that meet behind the elbow
const S = A(19.6, 9, 6), E = A(28.8, 12.1, 10.5), W = A(22.4, 1.9, 11.5);
m.joint('wing_r', 'body', S);
rod(m, 'wing_a', 'wing_r', [S, A(24, 10.8, 9), E], 2.4 * Z, 2.6 * Z, arm, 3);
rod(m, 'wing_b', 'wing_r', [E, A(28, 8.6, 11), A(25, 5, 11.3), W], 3.2 * Z, 3.2 * Z, arm, 5);
gem(m, 'elbow', 'wing_r', E, [4.9, 4.9, 4.9], 1.4, arm); gem(m, 'wrist', 'wing_r', W, [4.9, 4.9, 4.9], 1.4, arm);
spire(m, 'hand', 'wing_r', [A(22.4, 1.4, 11.5), A(27.6, 1.7, 12.2), A(33, 1.8, 13.2)], [3 * Z, 2 * Z], [0.8, 0.8], arm, { ref: [0, 1, 0], parts: 7 });
// two pointed fins on the hand, each a front and a back edge that meet in the tip
[[28.4, 30.6, 28.1, 4.7, 12.6], [30.8, 32.4, 31, 3.9, 13]].forEach(([a, b, c, v, x], i) => { spire(m, 'fin_f' + i, 'wing_r', [A(a, 1.4, x), A(c, v, x)], [1, 1.1], [0.6, 0.6], arm, { ref: [0, 0, 1], parts: 2 }); spire(m, 'fin_b' + i, 'wing_r', [A(b, 1.6, x), A(c + 0.1, v - 0.2, x)], [1, 1.6], [0.6, 0.8], arm, { ref: [0, 0, 1], parts: 2 }); spire(m, 'fin_m' + i, 'wing_r', [A((a + b) / 2, 1.4, x), A(c * 0.85 + b * 0.15, v * 0.85, x)], [0.8, (b - a) * 1.1], [0.8, 0.8], arm, { ref: [0, 0, 1], parts: 4 }); });
// the prongs: thin upright blades: a long one, widest in the middle, from the root at (29.4, 9) to the rounded point, a slim one along the top
const bladeUp = { ref: [0, 1, 0] };
// straight slabs laid along the outline of the blade: [from, to, width there, width at the end]
const bx = u => 10.2 + (u - 27) * 0.38, bladeP = ([u, v]) => A(u, v, bx(u)), bladeN = norm(cross(sub(bladeP([36, 13]), bladeP([30, 13])), [0, -1, 0]));
[[[31.2, 14.3], [37.3, 16.15], 1.3, 1.1], [[33, 12.4], [37.2, 15.8], 1.7, 0.9], [[31.8, 12.6], [36.4, 15.3], 2.3, 1.5], [[29.3, 8.9], [31.6, 11.5], 0.7, 1.3], [[31, 10.8], [34.4, 14.1], 1.5, 1.9], [[27, 12.9], [29.2, 14.25], 0.8, 1.1], [[28.6, 14.1], [32.4, 14.8], 1.1, 1.2]].forEach(([a, b, w0, w1], i) => {
  const t = 1.7 - i * 0.03; spire(m, 'prong_' + i, 'wing_r', [bladeP(a), bladeP(b)], [t, w0 * Z], [t, w1 * Z], prong, { ...bladeUp, parts: Math.abs(w0 - w1) > 0.35 ? 3 : 1 });
});
disc(m, 'prong_t', 'wing_r', bladeP([37.35, 16.1]), bladeN, [0, 1, 0], 1.15 * Z, 0.8, 0.8, prong);
// the long hollows: spindles lying on the blade, on both of its sides
[[[33.6, 13.4], [36.4, 15], 0.9], [[30.2, 10.2], [32.8, 12.6], 1], [[30.2, 14.1], [31.7, 14.25], 0.6]].forEach(([a, b, w], i) => {
  for (const s of [1, -1]) {
    const A0 = bladeP(a), B0 = bladeP(b), l = len(sub(B0, A0)), n = scl(bladeN, s), e = m._add(`slot${i}${s > 0 ? 'o' : 'i'}`, 'wing_r', add(mid(A0, B0), scl(n, 0.85)), basis(sub(B0, A0), scl(n, -1)));
    [[1, 0.3], [0.86, 0.55], [0.68, 0.8], [0.46, 1]].forEach(([k, q], j) => plate(m, e, [0, 0], -0.25 - j * 0.01, [w * Z * q, l * k], 0.6, slot));
  }
});
m.tri('web', 'wing_r', A(27.8, 13.2, 10.6), A(29.8, 9.6, 11), A(33.4, 14, 12.2), web);
const wingN = norm([1, 0.1, -0.35]);
lensAt(m, 'slit_a', 'wing_r', A(30, 7.4, 12.6), wingN, [0, 0.45, 0.9], 1.9 * Z, 4.8 * Z, { look: 'slit', deep: 1, bed: '#e0cf9f' }); lensAt(m, 'slit_b', 'wing_r', A(24.6, 12, 10.2), wingN, [0, 0.5, 0.86], 1.8 * Z, 3.8 * Z, { look: 'slit', deep: 1, bed: '#e0cf9f' });
// the tiny second arm
gem(m, 'small_s', 'body', A(22.9, 7, 7.9), [2.8, 2.8, 2.8], 0.8, arm); rod(m, 'small_a', 'body', [A(22.9, 7, 7.9), A(20.2, 4.8, 9.2)], 1.9, 1.8, arm); rod(m, 'small_b', 'body', [A(20.3, 4.9, 9.2), A(22, 3.6, 9.6)], 1.8, 0.8, arm, 3);
m.mirror(/^(wing_r|small_.*)$/, s => (s === 'wing_r' ? 'wing_l' : s + '_l'));

m.joint('tail', 'body', A(31.5, 4.4));
spire(m, 'tail_s', 'tail', [A(30.6, 4.6), A(33, 3.5), A(35.6, 3), A(37.3, 4), A(37.9, 5.5), A(37.5, 7)], 3.6 * Z, 0.5, tailC, { parts: 10 });

module.exports = { obscura: m.done() };
