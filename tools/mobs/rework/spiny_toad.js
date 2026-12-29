// Spiny Toad (Act 2, Hive) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 41 px tall, 53 px wide (the art looks at
// it from the front left corner, about 45 degrees, a little from above):
//   * a big squatting horned toad, propped up on two straight thick arms, the back one steep arch down to a low rump;
//   * a huge pale cream throat sack hanging from the mouth to the ground (y 7..27), ochre at the belly; the lip line rises to a
//     point under the nose;
//   * bulging round orange eyes with a flat black pupil in dark red sockets, a dark red band running back and down from each;
//   * black horns: two thick long ones curving out and up beside the eyes (y 31..41), two smaller ones between them, eight
//     fangs standing up from the lower lip, the outer ones large;
//   * black spikes: a row of eleven down the back that get smaller, three big and several small ones on each shoulder and arm,
//     torn orange-pink skin round their roots; dark red blotches;
//   * blue-green hide, lit #5b8a7c, shaded #324943; three round black claws on each hand, thin black claws on the long hind
//     feet; a short thin tail with a saw edge, curling up at the tip.
// Bones the animation moves: body, head, jaw, leg_fl, leg_fr, leg_bl, leg_br, tail, tail_1.
const { model, solid, fade3, mottle3 } = require('../sculpt');

// ---------------------------------------------------------------- tools of this file
// The art is seen from (yaw, pitch): art(u, v, x) = the real point drawn at pixel (u, v) of the grid whose sideways place is x;
// the near side of the art is x > 0. Bodies are skins: slabs laid through cross-sections [top point, bottom point, width].
const { basis, sub, add, scl, dot, cross, norm, len, noise3, fromAngles } = require('../sculpt');
function camera(yaw, pitch, u0, k) {
  const r = Math.PI / 180, c = Math.cos(yaw * r), d = Math.sin(yaw * r), q = Math.cos(pitch * r), s = Math.sin(pitch * r);
  return {
    art: (u, v, x = 0) => { const z = (u - u0 - c * x) / d; return [x, (v - k - s * (z * c - x * d)) / q, z]; },
    see: p => [u0 + p[0] * c + p[2] * d, k + q * p[1] + s * (p[2] * c - p[0] * d)], eye: [d * q, s, -c * q],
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
/** A straight cone: a row of boxes in one bone, each a little thinner than the one before (ledges of a fraction of a pixel). */
function cone(m, name, parent, a, b, w0, w1, mat, parts) {
  const v = sub(b, a), l = len(v), e = m._add(name, parent, a, basis(v));
  for (let i = 0; i < parts; i++) {
    const w = w0 + (w1 - w0) * (i + 0.5) / parts, f = fit([w, w]), g = f.inflate, L = Math.max(1, Math.ceil(l / parts + (i ? 0.4 : 0) - 2 * g));
    m._put(e, [-f.size[0] / 2, l * (i + 1) / parts - L - g, -f.size[1] / 2], [f.size[0], L, f.size[1]], mat, g ? { inflate: g } : {});
  }
}
/** A smooth four-sided spike without ledges: tiers of four slanting bars; in every tier they lean together until they are half as wide. */
function pike(m, name, parent, a, b, w, mat, tiers = 3) {
  const v = sub(b, a), Q = basis(v), x = Q.map(r => r[0]), z = Q.map(r => r[2]), at = (t, i, j, d) => add(add(a, scl(v, t)), add(scl(x, i * d), scl(z, j * d)));
  m._add(name, parent, a, Q);
  for (let k = 0; k < tiers; k++) for (const i of [-1, 1]) for (const j of [-1, 1]) {
    const h = w / 2 ** (k + 1), p = at(k ? 1 - 0.5 ** k : -0.05, i, j, h / 2), q = at(1 - 0.5 ** (k + 1), i, j, 0.02 + 0.01 * i), l = len(sub(q, p));
    put(m, m._add(`${name}_t${k}${i + 1}${j + 1}`, name, p, basis(sub(q, p), z)), [0, l / 2, 0], [h, l, h], mat);
  }
  const l = len(v), t = 1 - 0.5 ** tiers; put(m, m.map[name], [0, l * (t + 0.02), 0], [w / 2 ** (tiers + 1), l * (1 - t) * 0.8, w / 2 ** (tiers + 1)], mat);
}
/** A flat strip lying on a surface from a to b, w wide, its face `out` pixels along N in front of the line. */
function strip(m, name, parent, a, b, N, w, out, mat, over = 0.3) {
  const v = sub(b, a), l = len(v), t = 1.4;
  put(m, m._add(name, parent, add(a, scl(N, out - t / 2)), basis(v, N)), [0, l / 2, 0], [w, l + over * 2, t], mat);
}
function skin(m, name, parent, secs, n, mat, { t = 2, over = 0.4, skip, turn = 0, lap = 0 } = {}) {
  for (let j = 0; j + 1 < secs.length; j++) for (let i = 0; i < n; i++) {
    if (skip && skip(j, i)) continue;
    const f = facet(secs[j], secs[j + 1], n, i + turn), lo = Math.min(f.w0, f.w1), hi = Math.max(f.w0, f.w1), v = sub(f.b, f.a), l = len(v);
    put(m, m._add(`${name}_${j}_${i}`, parent, add(f.a, scl(f.N, -t / 2)), basis(v, f.N)), [0, l / 2 + lap, 0], [lo + (hi - lo) * 0.65 + 0.2, l + over * 2, t], mat);   // lap > 0: every ring hangs over the one below, so that no lit upper edge shows
  }
}
/** Closes the end of a skin: an eight-sided plate in the plane of the cross-section. */
function cap(m, name, parent, [t, b, w], mat, thick = 2) {
  const h = len(sub(t, b)), r = Math.round, e = m._add(name, parent, mid(t, b), basis(sub(t, b), [0, 0, 1]));
  for (const [a, c] of [[1, 0.45], [0.8, 0.8], [0.45, 1]]) { const W = Math.max(1, r(w * a)), H = Math.max(1, r(h * c)); m._put(e, [-W / 2, -H / 2, -thick / 2], [W, H, thick], mat); }
}
/** An eight-sided rod through points, w0 thick at the first and w1 at the last: four bars turned by 45 degrees each. */
function rod(m, name, parent, pts, w0, w1, mat, parts = 1) {
  const Q = basis(sub(pts[1], pts[0])), ax = i => Q.map(r => r[i]), x = ax(0), z = ax(2);
  [z, norm(add(x, z)), x, norm(sub(x, z))].forEach((ref, i) => spire(m, name + '_o' + i, parent, pts, [w0, w0 * 0.416], [w1, w1 * 0.416], mat, { ref, parts }));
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
/** A flat eight-sided disc (diameter w, from `out` in front of the surface to `deep` behind it) on the axes Q of a bone. */
function disc(m, name, parent, p, N, up, w, out, deep, mat) {
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 4, y = tangent(N, up), x = cross(y, N), dir = add(scl(y, Math.cos(a)), scl(x, Math.sin(a)));
    plate(m, m._add(name + '_d' + i, parent, p, basis(dir, scl(N, -1))), [0, 0], i * 0.012 - out, [w * 0.414, w], out + deep, mat);
  }
}

/** `up` laid flat into the surface that looks along N. */
const tangent = (N, up) => { const q = sub(up, scl(N, dot(up, N))); return len(q) > 0.08 ? norm(q) : norm(sub([0, 0, 1], scl(N, N[2]))); };
/**
 * A smooth dome lying on a surface (point p, looks along N, `up` = which way its height runs), standing t out of it: a front
 * plate, a rim plate and slabs at 45 degrees over the edges; n = how deep the edges are cut, `deep` pixels lie in the surface.
 */
function lump(m, name, parent, p, N, up, [w, h, t], mat, { n = 1, deep = 1 } = {}) {
  const y = tangent(N, up), Q = basis(y, scl(N, -1)), ax = Q.map(r => r[0]), at = (a, b, c) => add(p, add(add(scl(ax, a), scl(y, b)), scl(N, c)));
  const e = m._add(name, parent, p, Q), low = t - n, box = (W, H, out, D) => m._put(e, [-W / 2, -H / 2, -out], [W, H, D], mat);
  const D = Math.max(1, Math.round(low + deep));
  box(w, h - 2 * n, low, D); box(w - 2 * n, h, low, D); box(w - 2 * n, h - 2 * n, t, D + n);
  const f = Math.max(1, Math.round(n * Math.SQRT2)), T = 1;
  const slab = (k, c, along, out, L) => { if (L <= 0) return; const z = norm(out), C = sub(c, scl(z, T / 2)); m._put(m._add(name + '_e' + k, name, C, basis(along, z)), [-f / 2, -L / 2, -T / 2], [f, L, T], mat); };
  let k = 0;
  for (const s of [-1, 1]) {
    slab(k++, at(s * (w - n) / 2, 0, t - n / 2), y, add(scl(ax, s), N), h - 2 * n);
    slab(k++, at(0, s * (h - n) / 2, t - n / 2), ax, add(scl(y, s), N), w - 2 * n);
  }
  return name;
}

// ---------------------------------------------------------------- the toad
const cam = camera(45, 10, 20.9, 2.05), A = cam.art, side = p => [Math.abs(p[0]), p[1], p[2]];
// the hide: blotches and torn skin are put down as lists of points, the same on both sides
const wounds = [];   // roots of the big spikes
// [centre, half sizes along x, y, z]: near side of the art first, then a few where the art cannot look
const blots = [[[18.3, 12.9, 0.2], [3, 2.7, 2]], [[18.4, 15.8, 1.6], [3, 1.1, 0.9]], [[16.8, 21.4, -3.6], [2, 1.7, 1]], [[16.6, 24.2, -3.2], [2, 0.7, 0.9]], [[15.4, 5.4, -5], [1.2, 1.3, 3]], [[14.8, 28.8, -2.4], [2.4, 1.9, 1.6]], [[15.8, 26.8, 1.8], [2, 0.7, 1.6]],
  [[17, 15.8, 17.8], [2.4, 1.2, 1.5]], [[16.6, 18.2, 18], [2.4, 0.8, 0.8]], [[16.6, 17, 20], [2.4, 1, 0.7]], [[17.4, 12, 19], [2, 0.7, 0.8]], [[16.6, 14.6, 26.4], [3, 1.5, 1.7]], [[9, 25, 19], [1.8, 1.8, 1.6]], [[6, 31, 10], [1.6, 2, 1.3]], [[2.2, 34, -6], [1.7, 2, 1.1]], [[4.4, 33.4, -13], [1, 2, 0.8]]];
const blot = p => {
  const q = side(p), wob = (noise3(p, 1.8, 6) - 0.5) * 0.5;
  for (const [c, r] of blots) if (Math.hypot(...sub(q, c).map((v, i) => v / r[i])) + wob < 1) return { color: '#64282e', t: 0.92 };
  return 0;
};
const torn = p => { let d = 99; for (const [c, r] of wounds) d = Math.min(d, len(sub(p, c)) - r); return d + (noise3(p, 1.3, 4) - 0.5) * 1.8 < 0.35 ? { color: '#cf8c6e', t: 0.8 } : 0; };
const warts = p => { const v = noise3(p, 1.7, 44); return v > 0.76 ? 0.5 : v < 0.2 ? -0.35 : 0; };
const hide = solid(['#82c2af', '#70b19e', '#60a08e', '#508b7a', '#417566', '#345f54'], { y: [2, 36], grad: 2.3, start: 0.6, paint: [mottle3(0.5, 7, 3), warts, blot, torn] });
const skin2 = solid(['#84c5b2', '#73b4a1', '#63a391', '#558f7e', '#477b6b'], { y: [0, 34], grad: 1.8, start: 0.5, paint: [mottle3(0.45, 6, 13), warts, blot, torn] });
// the throat: pale all the way down (faces that look down are painted lighter, against the light of the game), one faint fold
const lift = color => (p, n) => (n[1] < -0.2 ? { color, t: Math.min(1, -n[1] * 1.5) } : 0);
const cream = solid(['#f2f4d8', '#e6e8c8', '#dadcb6', '#cfd1a8', '#c2c49a'], { y: [5, 26], grad: 0.3, start: 1.9, paint: [mottle3(0.25, 8, 21), fade3('#f8f6c0', { from: 19, to: 12 }), lift('#fff79a'), (p, n) => (n[1] > 0.55 && p[1] < 22 ? '#a3a37c' : 0)] });
const bandM = solid(['#6a3138', '#57272d', '#4c2127'], { y: [18, 32], grad: 0.8, start: 0.7, paint: mottle3(0.4, 3, 9) }), bandE = solid(['#b4b38a', '#a3a279'], { y: [18, 32] });
const belly = solid(['#e2d496', '#cfbf7c', '#bba968', '#a39158'], { y: [3, 18], grad: 1.2, start: 0.6, paint: [mottle3(0.4, 3.5, 25), lift('#dcc880')] });
const black = solid(['#4b444d', '#3a343c', '#2c272e', '#201d22'], { y: [0, 42], grad: 0.8, start: 0.6, paint: [mottle3(0.5, 4, 31), (p, n) => Math.max(0, n[1]) * 1.6] });
const claw = solid(['#3c3a3a', '#2b2a29', '#1e1d1c'], { y: [0, 6], grad: 1.4, start: 0.3, paint: mottle3(0.5, 3, 33) });
const socket = solid(['#6a2d34', '#5c292f', '#4a2026'], { y: [24, 34], grad: 1.4, start: 0.6, paint: mottle3(0.4, 3, 2) });
const lid = solid(['#bcbc94', '#b0b088'], { y: [28, 34] });
const orange = solid(['#ff9c3c', '#fb8420', '#f27a18', '#dd690f'], { y: [26, 32.5], grad: 2.6, start: 0.6, glow: true }), pupil = solid(['#14100e', '#0c0a09'], { y: [26, 32] });

const turnY = ry => basis([0, 1, 0], [-Math.sin(ry * Math.PI / 180), 0, Math.cos(ry * Math.PI / 180)]);
const app = (Q, v) => Q.map(r => dot(r, v));
const m = model(), N = 10;
/** A sharp cone that thins out evenly. */
const thorn = (name, parent, a, b, w, mat = black) => (w === 3 ? pike(m, name, parent, a, b, 3.8, mat) : cone(m, name, parent, a, b, 2.2, 0.25, mat, 6));
/** A black spike with torn skin round its root. */
const spike = (name, parent, a, b, w, sore = true) => { thorn(name, parent, a, b, w); if (sore) wounds.push([a, w * 0.5]); };
m.joint('body', null, [0, 9, 8]);
// trunk: [top, bottom, width], front to back
const T = [[[0, 33.8, -11], [0, 13, -9], 23], [[0, 35, -4], [0, 7, -3], 27], [[0, 35.6, 5], [0, 5, 5], 28], [[0, 31.6, 14.8], [0, 4.5, 13], 26], [[0, 23.4, 26], [0, 4, 25], 21.5], [[0, 14.8, 32.4], [0, 5, 32], 13]];
skin(m, 'trunk', 'body', T, N, hide, { skip: (j, i) => j < 2 && i === 5 });
m.box('body', [-9, 9, -5], [18, 21, 18], hide); m.box('body', [-7, 8, 12], [14, 12, 14], hide);   // behind the seams
cap(m, 'rump', 'body', T[5], hide, 2);
gem(m, 'gut', 'body', [0, 11.4, -1.5], [19, 10.4, 21], 3.6, belly);
m.ball('crop', 'body', [0, 16.8, -9], [19, 17, 17], cream, { cut: 5 });   // the throat behind the sack: still there when the head bows

// head: flat wedge with the lip rising to a point under the nose
m.joint('head', 'body', [0, 27, -8]);
const H = [[[0, 31, -19], [0, 26.6, -19], 11], [[0, 33, -16], [0, 25, -16], 19], [[0, 34.2, -9.5], [0, 23, -9], 23.5]];
skin(m, 'skull', 'head', H, N, hide, { skip: (j, i) => i === 5 });
cap(m, 'snout', 'head', H[0], hide, 2);
m.box('head', [-9, 24.6, -16.5], [18, 4, 9], hide);
for (const s of [-1, 1]) m.tilt(s < 0 ? 'nostril_l' : 'nostril_r', 'head', [s * 1.6, 29.3, -20], [1, 2, 1], [0, 0, s * 25], solid(['#1b2523', '#131a18'], { y: [28, 31] }));
// eyes: round red socket, a thin pale rim over it, a bulging orange ball with a flat pupil lying across it
const eyeN = norm([0.52, 0.08, -0.85]), eyeP = [8.3, 29.2, -16.4], eyeUp = tangent(eyeN, [0, 1, 0]), eyeX = cross(eyeUp, eyeN), eyeAt = (x, y, z) => add(eyeP, add(add(scl(eyeX, x), scl(eyeUp, y)), scl(eyeN, z)));
m.joint('eye_r', 'head', eyeP);
disc(m, 'eye_r_ring', 'eye_r', eyeP, eyeN, [0, 1, 0], 7, 1, 5, socket);
[[-3.6, 1.7], [-1.6, 3.6], [1.6, 3.6], [3.6, 1.7]].forEach((p, i, l) => { if (i < 3) spire(m, 'eye_r_lid' + i, 'eye_r', [eyeAt(p[0] * 0.95, p[1] * 0.95, 0.2), eyeAt(l[i + 1][0] * 0.95, l[i + 1][1] * 0.95, 0.2)], [0.6, 0.8], [0.6, 0.8], lid, { ref: eyeN, parts: 1 }); });
disc(m, 'eye_r_ball', 'eye_r', eyeP, eyeN, [0, 1, 0], 5.6, 2.2, 0, orange); disc(m, 'eye_r_front', 'eye_r', eyeP, eyeN, [0, 1, 0], 4.2, 2.9, 0, orange);
plate(m, m._add('eye_r_pupil', 'eye_r', eyeP, basis(norm(add(eyeUp, scl(eyeX, 0.12))), scl(eyeN, -1))), [0, 0.1], -3.15, [2.8, 1], 1, pupil);
// horns: the long pair curves out and back in, the short pair stands between
spire(m, 'horn_r', 'head', [[8.2, 30.6, -12.8], [11.4, 32.8, -12.8], [13, 35.8, -12.8], [12.6, 39, -12.6], [9, 43, -12.2]], 4.9, 0.3, black, { ease: 1.25, parts: 13 });
spire(m, 'horn_r2', 'head', [[3.4, 31.4, -15.4], [5.5, 33.2, -15.4], [5.9, 35.6, -15.2], [4.4, 38.2, -15]], 3.1, 0.3, black, { parts: 7 });

// the dark red band from the eye back and down over the neck: flat strips end to end on the skin, a thin cream edge along the top
const sideX = (secs, y, z) => {
  for (let k = 0; k + 1 < secs.length; k++) {
    const [p, q] = [secs[k], secs[k + 1]], t = (z - p[0][2]) / (q[0][2] - p[0][2]); if (t < 0 || t > 1) continue;
    const S = [mid(p[0], q[0], t), mid(p[1], q[1], t), p[2] + (q[2] - p[2]) * t], c = (y - (S[0][1] + S[1][1]) / 2) / ((S[0][1] - S[1][1]) / 2);
    if (Math.abs(c) >= 1) continue; const a = Math.acos(Math.sign(c) * Math.abs(c) ** (1 / 0.86)); return pw(Math.sin(a)) * S[2] / 2;
  }
  return 0;
};
const neckX = (y, z) => Math.max(sideX(H, y, z), sideX(T, y, z)), neckN = (y, z) => norm([1, neckX(y - 1, z) - neckX(y, z), Math.max(-0.7, Math.min(0.2, neckX(y, z - 1) - neckX(y, z)))].map((v, i) => (i === 1 ? Math.max(-0.4, Math.min(0.5, v)) : v)));
[[29.4, -14.6, 3], [28.2, -12, 2.8], [25.4, -10.7, 2.4], [23, -9.1, 2], [20.8, -6.7, 1.5]].map(([y, z, w]) => ({ p: [neckX(y, z), y, z], N: neckN(y, z), w })).forEach((q, i, l) => {
  if (!i) return; const o = l[i - 1], N = norm(add(q.N, o.N)), v = sub(q.p, o.p), w = (q.w + o.w) / 2; let up = norm(cross(v, N)); if (up[1] < 0) up = scl(up, -1);
  const par = i < 3 ? 'head' : 'body', e = scl(up, w / 2 + 0.15); strip(m, 'band_r' + i, par, o.p, q.p, N, w, 0.6 + i * 0.03, bandM, 0.5); strip(m, 'band_re' + i, par, add(o.p, e), add(q.p, e), N, 0.7, 0.5 + i * 0.03, bandE, 0.4);
});
m.mirror(/^band_r/, s => s.replace(/_r/, '_l'));

// throat: one smooth sack from the lower lip down to the belly
m.joint('jaw', 'head', [0, 24.5, -6]);
// one closed skin through level rings [height, depth of the middle, width, depth], a flat facet straight ahead: a big bulge, a shallow
// fold, a second bulge that runs back and down
const ringY = ([y, z, w, d]) => [[0, y, z - d / 2], [0, y, z + d / 2], w];
const SACK = [[25, -11.4, 19.6, 17.2], [22.6, -11.7, 22.2, 18.6], [18.2, -11.7, 22.8, 19], [16.2, -11.5, 21.8, 18.2], [13, -11.3, 22.2, 18.6], [10.4, -11, 21.2, 17.8], [8.3, -10.2, 17, 14], [7.2, -9.4, 12, 9.6]];
skin(m, 'throat', 'jaw', SACK.map(ringY), 12, cream, { over: 0.1, lap: 0.22 });
skin(m, 'throat_in', 'jaw', SACK.map(([y, z, w, d]) => ringY([y, z, w - 0.7, d - 0.7])), 12, cream, { over: 0.1, lap: 0.22, turn: 0.5 });
cap(m, 'throat_u', 'jaw', ringY([24.2, -11.6, 18.6, 16.2]), cream); cap(m, 'throat_d', 'jaw', ringY([8.1, -9.4, 12, 9.6]), cream);
m.box('jaw', [-8, 23, -17.8], [16, 2, 11], cream);
m.tilt('lip', 'head', [0, 26.2, -19.4], [7, 2, 2], [0, 0, 0], hide);
// the point of the lip under the nose: two straight slabs that meet
for (const s of [-1, 1]) m.bar(s < 0 ? 'lip_l' : 'lip_r', 'jaw', [s * 5.2, 24.4, -20.3], [s * 0.4, 27.4, -20.3], [2, 1], cream);
m.box('jaw', [-2, 24, -20.7], [4, 2, 1], cream);
// fangs up from the lower lip
const fang = (n, x, z, h) => pike(m, n, 'jaw', [x, 23.6, z], [x, 24 + h, z], 2.3, black, 2);
fang('fang_ra', 4, -20.6, 3.4); fang('fang_rb', 6.7, -19.4, 3.4); fang('fang_rc', 9, -17.2, 3.4);
spire(m, 'fang_rd', 'jaw', [[9.4, 22.8, -15], [11.6, 23.8, -15.2], [12.4, 25.8, -15.2], [11.8, 28.4, -15]], 3.2, 0.3, black, { parts: 10 });
m.mirror(/^(eye_r|horn_r|fang_r)/, s => s.replace(/_r/, '_l'));

// arms: the shoulder belongs to the trunk, the arm turns under it: a round elbow, a forearm that widens to a broad hand
const SH = [10.2, 27.6, 1.6], EL = [13.6, 22, 2];
gem(m, 'shoulder', 'body', SH, [13.6, 13.6, 13.6], 4, hide);
m.joint('leg_fr', 'body', [12.5, 20, 2.5]);
rod(m, 'upper', 'leg_fr', [[11.6, 27, 2], EL], 9, 9, skin2, 1);
m.ball('elbow', 'leg_fr', EL, [11, 10, 11], skin2, { cut: 3 });
const ARM = [[14.2, 19, 2], [14.8, 0.6, -1.8]], armAt = y => mid(ARM[0], ARM[1], (19 - y) / 18.4), armR = y => 3.7 + (19 - y) * 0.105;
rod(m, 'forearm', 'leg_fr', ARM, 7.2, 11.4, skin2, 6);
m.box('leg_fr', [8.8, 0, -5.8], [12, 2, 8], skin2); m.box('leg_fr', [9.8, 0, -6.4], [10, 2, 9], skin2);
// three separate round claws that slope down to a blunt point
[[-4.8, -4.9, -22], [0.8, -5.9, 0], [5.4, -1.9, 62]].forEach(([dx, dz, ry], i) => {
  const N = norm(app(turnY(ry), [0, -0.42, -1]));
  lump(m, 'claw_f' + i, 'leg_fr', [14.8 + dx, 2.6, -1.8 + dz], N, [0, 1, 0], [i === 1 ? 5 : 4, 4, 3], claw, { n: 1, deep: 2 });
});
// spikes of the shoulder (on the trunk) and of the arm
[[A(27.8, 31.8, 10), A(28.6, 37, 10.5), 3], [A(30.4, 27.6, 13.5), A(33.6, 32.4, 16), 3], [A(33.6, 21.4, 16), A(37, 25.8, 19.5), 3], [A(24.9, 31, 9), A(24, 33, 9.4), 2], [A(27.8, 26.8, 13), A(26.8, 28.8, 14), 2], [A(32.6, 27.5, 12.5), A(33.8, 29.2, 13.4), 2],
  [A(30.2, 12.6, 14), A(29, 14.2, 14), 2], [A(34, 12.4, 18), A(35.4, 14, 19.6), 2], [A(28.2, 8.6, 13), A(26.6, 10.2, 13), 2], [A(33, 8.4, 18), A(35, 9.2, 20), 2], [A(26.4, 5.2, 12.5), A(24.8, 6, 12.5), 2], [A(31.8, 5, 18.4), A(33.4, 5.4, 20.4), 2]].forEach(([a, b, w], i) => {
  const onBody = i < 2 || (i > 2 && i < 6), c = i < 6 ? SH : armAt(a[1]), dir = norm(sub(a, c)), r = onBody ? 6.6 : armR(a[1]) - 0.3, root = i === 2 ? add(EL, scl(norm(sub(a, EL)), 5)) : add(c, scl(dir, r));
  spike(onBody ? 'spike_r' + i : 'arm_spike' + i, onBody ? 'body' : 'leg_fr', root, add(root, scl(norm(add(norm(sub(b, a)), scl(norm(sub(root, c)), 0.9))), Math.max(3.2, len(sub(b, a)) * 1.2))), w);
});
// hind legs: a round thigh, the shin folded back to the heel, a long foot with thin claws
m.joint('leg_br', 'body', [10, 13, 24]);
rod(m, 'thigh', 'leg_br', [[7, 12, 26], [15, 11, 23.5]], 15.4, 14.6, hide);
rod(m, 'thigh2', 'leg_br', [[6.5, 12, 26], [16.8, 10.8, 23]], 12, 10.6, hide);
rod(m, 'shin', 'leg_br', [[15, 9.5, 17.5], [15.2, 2.8, 31]], 7, 5, skin2, 2);
m.taper('foot', 'leg_br', [[14.9, 1.6, 33.2], [15.4, 1.5, 19]], [6, 3], [7, 3], skin2, { parts: 2, ref: [0, 1, 0] }); m.taper('foot2', 'leg_br', [[14.9, 2.3, 32.6], [15.2, 2, 20]], [4.6, 4], [5, 3], skin2, { parts: 2, ref: [0, 1, 0] });
[-2.4, 0.2, 2.8].forEach((x, i) => spire(m, 'claw_b' + i, 'leg_br', [[15.2 + x, 1.4, 19.8], [15.1 + x * 1.25, 1.5, 17], [15 + x * 1.5, 0.4, 14.2]], 2.2, 0.3, claw, { parts: 7 }));
m.mirror(/^(leg_[fb]r|shoulder|spike_r\d(_\d+)?)$/, s => (/_[fb]r$/.test(s) ? s.replace(/r$/, 'l') : s + '_l'));
for (const [c, r] of [...wounds]) wounds.push([[-c[0], c[1], c[2]], r]);

// the row of spikes down the back: [z, height, thickness], standing on the top line of the trunk
const topY = z => { const k = Math.max(0, Math.min(T.length - 2, T.findIndex(t => t[0][2] > z) - 1)), [p, q] = [T[k][0], T[k + 1][0]]; return p[1] + (q[1] - p[1]) * (z - p[2]) / (q[2] - p[2]); };
[[-12.4, 7.8, 3, 'head'], [-7, 6.6, 3], [-1.6, 5.6, 2], [3, 5, 2], [7.2, 4.6, 2], [11.4, 4.4, 2], [15.2, 4.2, 2], [18.8, 4, 2], [22.2, 3.8, 2], [25.4, 3.6, 2], [28.6, 3.4, 2]].forEach(([z, h, w, par = 'body'], i) => {
  const lean = i < 3 ? 0.25 : 0.5, y = par === 'head' ? 32.6 : topY(z) - 1.1; spike('spine' + i, par, [0, y, z], [0, y + h * Math.cos(lean), z + h * Math.sin(lean)], w);
});
// two loose rows beside it
[[7.5, 31.6, 8, 3.2], [7, 26.6, 17, 3.2], [6.5, 21.4, 25.6, 3.2]].forEach(([x, y, z, h], i) => { for (const s of [-1, 1]) spike(`row${i}_${s < 0 ? 'l' : 'r'}`, 'body', [s * x, y, z], [s * (x + h * 0.5), y + h * 0.8, z + h * 0.35], 2); });

// tail: thin, hanging, its tip curled up, a saw edge on top
const tail = [[0.4, 8.5, 30.5], ...[A(44.6, 9.6, 1), A(46.8, 7.8, 3.4), A(49.2, 7.2, 6), A(51.6, 7.8, 8.4), A(53.2, 9.6, 10)].map(p => add(p, [0, 0.4, 3]))];
m.joint('tail', 'body', tail[0]); m.joint('tail_1', 'tail', tail[3]);
spire(m, 'tail_a', 'tail', tail.slice(0, 4), 5, 2.4, skin2, { parts: 7 }); spire(m, 'tail_b', 'tail_1', tail.slice(3), 2.4, 0.4, skin2, { parts: 5 });
[[mid(tail[1], tail[2], 0.5), 1.4, 'tail'], [mid(tail[2], tail[3], 0.3), 1.1, 'tail'], [mid(tail[2], tail[3], 0.9), 1, 'tail'], [mid(tail[3], tail[4], 0.6), 0.8, 'tail_1'], [mid(tail[4], tail[5], 0.3), 0.6, 'tail_1']].forEach(([p, r, par], i) => spire(m, 'saw' + i, par, [add(p, [0, r - 0.5, 0]), add(p, [0, r + 1.7, 0.6])], 1.3, 0.3, skin2, { parts: 2 }));
module.exports = { spiny_toad: m.done() };
