// Louse Progenitor (Act 2, Hive) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 39 px tall, 62 px long:
//   * a huge woodlouse, one high arch: highest point (y 37) at the middle, nose blunt and low (y 5..14) at the front, the bare
//     tail end low at the back;
//   * a thick shaggy coat in three bold patches with ragged edges that point back: bright blue head (u 5..27), golden orange
//     (u 16..36, a crest standing up at the top), bright blue again (u 31..48); each patch lies over the next one;
//   * behind the coat four bare golden brown rings with dark seams (seams at u 51, 56, 60), under it a dark brown belly;
//   * no face at all: no eyes, no mouth;
//   * three pairs of thin, pale green, curling feelers out of small black pits: low on the head (long, with a loop), above it
//     (short), on the gold patch (short);
//   * six legs: plain pointed spikes, horn coloured, out of black round sockets; the hind ones slant back.
// Bones the animation moves: body, head, leg_l0..2, leg_r0..2.
const { model, solid, stripe3, fade3, mottle3 } = require('../sculpt');

// ---------------------------------------------------------------- tools of this file
// The art is seen from (yaw, pitch): art(u, v, x) = the real point drawn at pixel (u, v) of the grid whose sideways place is x;
// the near side of the art is x > 0. Bodies are skins: slabs laid through cross-sections [top point, bottom point, width].
const { basis, sub, add, scl, dot, cross, norm, len, noise3, hash3 } = require('../sculpt');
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
function skin(m, name, parent, secs, n, mat, { t = 2, over = 0.4, skip } = {}) {
  for (let j = 0; j + 1 < secs.length; j++) for (let i = 0; i < n; i++) {
    if (skip && skip(j, i)) continue;
    const f = facet(secs[j], secs[j + 1], n, i), lo = Math.min(f.w0, f.w1), hi = Math.max(f.w0, f.w1), off = scl(f.N, -t / 2);
    m.bar(`${name}_${j}_${i}`, parent, add(f.a, off), add(f.b, off), [Math.max(1, Math.round(lo + (hi - lo) * 0.6 + 0.4)), t], mat, { ref: f.N, over });
  }
}
/** Closes the end of a skin: an eight-sided plate in the plane of the cross-section. */
function cap(m, name, parent, [t, b, w], mat, thick = 2) {
  const h = len(sub(t, b)), r = Math.round, e = m._add(name, parent, mid(t, b), basis(sub(t, b), [0, 0, 1]));
  for (const [a, c] of [[1, 0.45], [0.8, 0.8], [0.45, 1]]) { const W = Math.max(1, r(w * a)), H = Math.max(1, r(h * c)); m._put(e, [-W / 2, -H / 2, -thick / 2], [W, H, thick], mat); }
}
/** Tufts of fur along the last edge of a skin, pointing on in its direction and standing off a little. */
function fringe(m, name, parent, A, B, n, mat, { length = 5, lift = 1, seed = 1, tooth = 6, back = 1, base = -0.7, skip } = {}) {
  for (let i = 0; i < n; i++) {
    if (skip && skip(i)) continue;
    const f = facet(A, B, n, i), dir = norm(sub(f.b, f.a)), w = Math.max(2, Math.round(Math.max(f.w0, f.w1) + 1)), a = add(sub(f.b, scl(dir, back)), scl(f.N, base)), l = length * (0.85 + 0.3 * hash3(i, seed, 3));
    const teeth = Math.max(1, Math.round(w / tooth)), T = w / teeth;
    // one pixel thick, only its two broad sides drawn: two faces of a flat card would share one plane
    m.bar(`${name}_${i}`, parent, a, add(add(f.b, scl(dir, l)), scl(f.N, lift)), [w, 1], mat, { ref: f.N, mask: (side6, px, py, W, H) => {
      if (side6 !== 'north' && side6 !== 'south') return false;
      const u = side6 === 'south' ? W - 1 - px : px, v = H - 1 - py;
      const k = Math.floor((u + 0.5) / T), x = (u + 0.5) / T - k, deep = 0.72 + 0.28 * hash3(k, i, seed, 5), at = 0.35 + 0.3 * hash3(k, i, seed, 6), side = x < at ? x / at : (1 - x) / (1 - at);
      return (v + 0.5) / H < 0.22 + (deep - 0.12) * side;
    } });
  }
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
/** A round flat lump lying on a surface (looks along N, `up` = which way its height runs): blister, sucker, eye. */
function disc(m, name, parent, p, N, up, [w, h, t], mat, { sink = 1, dome = 1, round, detail } = {}) {
  const e = m._add(name, parent, p, basis(up, scl(N, -1))), c = Math.min(w, h) < 4 ? 0 : Math.max(1, Math.round(Math.min(w, h) * 0.22));
  const put = (W, H, out) => { if (W > 0 && H > 0) m._put(e, [-W / 2, -H / 2, -out], [W, H, out + sink], mat, detail ? { detail: { north: (x, y) => detail(x + (w - W) / 2, y + (h - H) / 2, w, h) } } : {}); };
  put(w, h - 2 * c, t); if (c) put(w - 2 * c, h, t); if (round) put(w - 2, h - 2, t);
  if (dome && c && w > 2 * c && h > 2 * c) { const g = Math.max(1, Math.round(c * 0.5)); put(w - 2 * g, h - 2 * g, t + (dome === 1 ? 0.5 : dome) - 0.5); if (dome > 0.5) put(w - 2 * c, h - 2 * c, t + dome); }
}
/** A pointed thing from its root a to its tip b, w thick at the root. */
function cone(m, name, parent, a, b, w, mat, { ref } = {}) {
  const l = len(sub(b, a)), e = m._add(name, parent, a, basis(sub(b, a), ref));
  for (let k = w; k >= 1; k--) { const n = Math.max(1, Math.round(l * (w - k + 1) / w)); m._put(e, [-k / 2, 0, -k / 2], [k, n, k], mat); }
}
/** Distance of p from the line through the points in the plane of the side view: seams and rims along a cross-section. */
const planeDist = ([t, b]) => { const d = norm([0, b[1] - t[1], b[2] - t[2]]); return p => (p[2] - t[2]) * d[1] - (p[1] - t[1]) * d[2]; };

// ---------------------------------------------------------------- the louse
const cam = camera(75, 8, 33, 2), A = cam.art;
// strokes of the fur: long along the body, narrow across it
const strokes = (amount, seed) => p => (noise3([p[0], p[1], p[2] * 0.22], 1.6, seed) - 0.5) * 2 * amount;
const Y = [6, 34];
const blue = solid(['#74bdff', '#60adfc', '#509ff2', '#418fde', '#3274b8', '#275e9c'], { y: [0, 30], grad: 2.2, start: 0.5, paint: [strokes(0.7, 3), mottle3(0.4, 6, 5), p => Math.max(0, Math.min(1.6, (p[2] + 15 - Math.max(0, p[1] - 6) * 0.9) * 0.25))] });
const blue2 = solid(['#6ab5ff', '#57a5f5', '#4796e6', '#3a82cb', '#2b67a3', '#1f4f84'], { y: Y, grad: 3.0, start: 0.4, paint: [strokes(0.7, 9), mottle3(0.45, 6, 8), fade3('#2f6fb0', { at: p => p[2] + (p[1] - 20) * 0.12, from: 5, to: 1.5, amount: 0.75 })] });
const gold = solid(['#eab040', '#dda236', '#cc932b', '#b68123', '#966b1c', '#775415'], { y: Y, grad: 3.0, start: 0.3, paint: [strokes(0.7, 14), mottle3(0.45, 6, 11)] });
const R = [[A(44, 32.6), A(41, 6.3), 28], [A(51.4, 26.8), A(46.6, 5.8), 26.5], [A(55, 24.8), A(49.6, 5), 25], [A(57.4, 21.6), A(52.6, 4.6), 23], [A(60, 17.6), A(55.5, 4.2), 19.5], [A(61.2, 15), A(57.8, 3.8), 17], [A(62.6, 10.4), A(62.2, 4), 11]];
const seam = S => { const d = planeDist(S); return p => (Math.abs(d(p)) < 0.8 ? { color: '#4a340e', t: 0.8 } : 0); };
const husk = solid(['#cb932d', '#b98327', '#a47422', '#89611c', '#694a16', '#513a10'], { y: [2, 26], grad: 2.6, start: 0.2, paint: [mottle3(0.5, 6, 21), seam(R[1]), seam(R[3]), seam(R[5])] });
const belly = solid(['#6b501b', '#594215', '#463410', '#36280c'], { y: [3, 10], grad: 2, start: 0.4, paint: [mottle3(0.4, 5, 2), stripe3('#241a07', { at: p => p[2] + 6, period: 11.5, width: 0.8, soft: 0.5 })] });
const horn = solid(['#a98a40', '#94773a', '#7c6330', '#5f4b24', '#463718'], { y: [0, 11], grad: 2.2, start: 0.5, paint: mottle3(0.4, 3, 4) });
const pit = solid(['#15110a', '#0b0905'], { y: [0, 30] });
const feeler = solid(['#b3c973', '#9db55c', '#86a04a', '#6f883c'], { y: [12, 34], grad: 1.5, start: 0.5, paint: mottle3(0.5, 3, 6) });

const m = model(), N = 10;
m.joint('body', null, [0, 13, 0]);
// the bare hind part: overlapping rings that shrink to a blunt end
skin(m, 'ring_a', 'body', R.slice(0, 2), N, husk);
skin(m, 'ring_b', 'body', [[mid(R[1][0], R[1][1], 0.05), mid(R[1][0], R[1][1], 0.96), 23.5], R[2], R[3]], N, husk);
skin(m, 'ring_c', 'body', [[mid(R[3][0], R[3][1], 0.07), mid(R[3][0], R[3][1], 0.96), 20.5], R[4], R[5]], 8, husk);
skin(m, 'ring_d', 'body', [[mid(R[5][0], R[5][1], 0.1), mid(R[5][0], R[5][1], 0.95), 14.5], R[6]], 8, husk);
cap(m, 'end', 'body', R[6], husk, 3);
// the brown underside
for (const [w, d] of [[21, 3], [15, 5]]) m.bar('under' + w, 'body', A(18, 8.6), A(49, 8.4), [w, d], belly, { over: 0 });
// the coat: gold over blue
const B2 = [[A(30, 36.2), A(32, 10), 30], [A(36, 36.9), A(38, 9.6), 32], [A(43.5, 33.2), A(43, 10.5), 30.5]];
const G = [[A(15.5, 28), A(21, 8.5), 24.5], [A(22, 33.9), A(27, 9.5), 30], [A(30, 37), A(31, 10.2), 33]];
skin(m, 'coat_b', 'body', B2, N, blue2);
fringe(m, 'tuft_b', 'body', B2[1], B2[2], N, blue2, { length: 5, lift: 0.8, seed: 4, tooth: 5 });
fringe(m, 'tuft_b2', 'body', B2[1], B2[2], N, blue2, { length: 2.5, lift: 1.2, seed: 7, tooth: 5, back: 4, base: -0.4, skip: i => i > 3 && i < 7 });
skin(m, 'coat_g', 'body', G, N, gold);
fringe(m, 'tuft_g', 'body', G[1], G[2], N, gold, { length: 6, lift: 0.8, seed: 2, tooth: 6 });
fringe(m, 'tuft_g2', 'body', G[1], G[2], N, gold, { length: 2.5, lift: 1.4, seed: 6, tooth: 5, back: 4, base: -0.4, skip: i => i > 3 && i < 7 });
const tuft = (name, a, b, w, face) => m.bar(name, 'body', a, b, [w, 1], gold, { ref: face, mask: (f, x, y, W, H) => (f === 'north' || f === 'south') && Math.abs(x + 0.5 - W / 2) <= Math.max(0.5, Math.sqrt((y + 0.5) / H) * W / 2) });
tuft('crest_a', A(26, 35.4), A(31, 39.2), 7, [0, 1, -0.6]);
tuft('crest_b', A(27, 34.9, 4), A(31.8, 37.6, 4.8), 6, [0.3, 1, -0.4]);
tuft('crest_c', A(27, 34.9, -4), A(31.8, 37.6, -4.8), 6, [-0.3, 1, -0.4]);

// the head: a blunt faceless wedge of blue fur
const H = [[A(5.9, 13.4), A(6.6, 5.9), 11], [A(7.3, 17.4), A(9.2, 4.9), 16], [A(10.6, 23.2), A(14, 5), 21], [A(15.2, 29), A(20.5, 7.2), 26]];
m.joint('head', 'body', A(20, 16));
skin(m, 'fur_h', 'head', H, 8, blue);
cap(m, 'muzzle', 'head', H[0], blue, 3);
fringe(m, 'tuft_h', 'head', H[2], H[3], 8, blue, { length: 6.5, lift: 1, seed: 3, tooth: 5 });
fringe(m, 'tuft_h2', 'head', H[2], H[3], 8, blue, { length: 3, lift: 1.6, seed: 8, tooth: 5, back: 4, base: -0.4, skip: i => i > 2 && i < 6 });

// three pairs of thin curling feelers, each out of a dark pit; [u, v, x] read off the art, near side and far side
const curl = (name, parent, pts) => m.chain(name, parent, pts.map(q => A(...q)), [1], feeler, { over: 0.3 });
const root = (secs, u, v) => onSkin(secs, cam, u, v);
const hole = (name, parent, r) => disc(m, name, parent, r.p, r.N, [0, 1, 0], [3, 3, 0], pit, { dome: 0, sink: 1 });
const r1 = root(H, 12.3, 14.3), r2 = root(H, 14, 20.6), r3 = root(G, 20.5, 29.4), out = (r, k) => add(r.p, scl(r.N, k)), flipX = p => [-p[0], p[1], p[2]];
for (const [n, r, par] of [['pit_l0', r1, 'head'], ['pit_l1', r2, 'head'], ['pit_l2', r3, 'body']]) { hole(n, par, { p: flipX(r.p), N: flipX(r.N) }); hole(n.replace('_l', '_r'), par, r); }
const x1 = r1.p[0], x2 = r2.p[0], x3 = r3.p[0];
m.chain('feel_r0', 'head', [out(r1, -0.5), A(12.7, 18.5, x1 + 2), A(14.3, 21, x1 + 3), A(16.8, 21.4, x1 + 4), A(19.4, 19.9, x1 + 4.5), A(17.8, 18, x1 + 5), A(16, 19.6, x1 + 5), A(17, 23.4, x1 + 4.5), A(18.8, 25.3, x1 + 4), A(21.3, 25.6, x1 + 4), A(23, 23.8, x1 + 4.5), A(22, 22, x1 + 5)], [1], feeler, { over: 0.3 });
m.chain('feel_r1', 'head', [out(r2, -0.5), A(13.4, 23.6, x2 + 1.5), A(12.3, 25, x2 + 1.5), A(10.9, 26.3, x2 + 1)], [1], feeler, { over: 0.3 });
m.chain('feel_r2', 'body', [out(r3, -0.5), A(20.3, 32, x3 + 1), A(21, 33.6, x3 + 1), A(22.6, 35.2, x3)], [1], feeler, { over: 0.3 });
m.chain('feel_l0', 'head', [flipX(out(r1, -0.5)), A(3.6, 17, -x1 - 4), A(1.8, 19.6, -x1 - 5), A(2, 21.8, -x1 - 5), A(4, 23.6, -x1 - 5), A(5.4, 21.7, -x1 - 5), A(3.6, 20.2, -x1 - 5.5), A(0.8, 22.6, -x1 - 6), A(0.4, 24.8, -x1 - 6), A(2.6, 26.3, -x1 - 6), A(4.2, 28.6, -x1 - 6), A(3, 31.3, -x1 - 6)], [1], feeler, { over: 0.3 });
m.chain('feel_l1', 'head', [flipX(out(r2, -0.5)), A(9.3, 23.6, -x2 - 1), A(10.3, 26, -x2 - 1.5)], [1], feeler, { over: 0.3 });
m.chain('feel_l2', 'body', [flipX(out(r3, -0.5)), A(16.9, 32.6, -x3 - 1), A(17.8, 33.7, -x3), A(19.6, 33.5, -x3 + 1)], [1], feeler, { over: 0.3 });

// six spike legs out of black sockets
[[24, 9.4, 22.4, 11.2, 20.2, 0], [33.2, 9.6, 34.9, 11, 35.7, 0.8], [44.2, 9.6, 44.9, 11.8, 52, 2.9]].forEach(([su, sv, u, v, tu, tv], i) => {
  const n = 'leg_r' + i, hip = A(u, v, 11), tip = A(tu, tv, 15);
  tip[1] = 0;
  m.joint(n, 'body', hip);
  cone(m, n + '_spike', n, add(hip, [0.5, 0.6, 0]), tip, 4, horn, { ref: [1, 0, 0] });
  const s = A(su, sv, 11.2); m.box('body', [10.2, s[1] - 1.5, s[2] - 1.5], [1, 3, 3], pit); m.box('body', [-11.2, s[1] - 1.5, s[2] - 1.5], [1, 3, 3], pit);
});
m.mirror(/^leg_r\d$/, s => s.replace(/_r(\d)/, '_l$1'));

module.exports = { louse_progenitor: m.done() };
