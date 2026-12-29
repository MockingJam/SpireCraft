// Kin Priest (Act 1 boss, Overgrowth) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 42 px tall, 47 px wide (it
// looks to the left and down, about 50 degrees to the side):
//   * a hunched little figure under a huge cloak of palm fronds (long ragged leaves with a rib and veins, olive yellow above,
//     dark olive below, some tips blue-green) that falls to the ground and trails far behind;
//   * a crest of five tall fronds sweeping up and back from the forehead (the highest to 36 px);
//   * a pale bone bird mask, the long beak narrowing evenly to a point on the chest, a slanting dark eye slit inside the bone
//     on each side with one small glowing teal eye, a nostril near the tip;
//   * a staff of tied straw as thick as an arm, bent like an S, frayed at both ends, five brown bands, a white and teal flame
//     hovering over its top;
//   * sea-green skin: a fist round the staff, a thin arm behind it, the other hand hanging limp in front of the chest, two bare
//     feet with long toes;
//   * a ragged black robe with a red-brown sash wound across.
// Bones the animation moves: body, head (mask and crest), cape (the fronds at the back), tent_0..7 (the fronds at the sides),
// arm_l (staff), arm_r (limp hand), leg_l, leg_r.
const { model, solid, fade3, mottle3, topLight, smooth, sub, add, scl, dot, cross, norm, len, hash3, fromAngles } = require('../sculpt');

// the art is seen from yaw -50: a point of the art (sx, y) at the width x -> the model
const P = (sx, y, x) => [x, y, (sx - 25 - 0.643 * x) / 0.766];
const m = model();
m.joint('body', null, [0, 10, 0]);

// ---------------------------------------------------------------- fronds
const TONES = {
  gold: ['#9c9640', '#8c8638', '#7a7434', '#66622e'], olive: ['#6e6a31', '#5d5b2b', '#4e4d27', '#404020'], dark: ['#43451f', '#33361c', '#2a2d18', '#212114'], deep: ['#383b1c', '#2b2e18', '#262916', '#212114'],
};
/**
 * A palm leaf through the points: flat pieces along a smooth curve. Below the shoulder it has two halves that slope away from the
 * rib and run together in a point: their own straight edges are the outline. rib: a dark rib lies on it; big: one piece more.
 * faces: where its flat side looks at each piece of the row.
 */
function frond(name, parent, pts, width, tone, faces, { tip, seed = 1, y = [0, 32], peak = 0.4, rib = true, big = rib } = {}) {
  const K = 12, last = pts.length - 1, F = Array.isArray(faces[0]) ? faces : [faces], row = [], look = [];
  for (let i = 0; i < last; i++) for (let j = 0; j < K + (i === last - 1 ? 1 : 0); j++) {
    const t = j / K, [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(last, i + 2)]];
    row.push([0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)));
    const g = Math.max(0, Math.min(F.length - 1, i + t - 0.5)), g0 = Math.floor(g), g1 = Math.min(F.length - 1, g0 + 1); look.push(add(scl(norm(F[g0]), 1 - g + g0), scl(norm(F[g1]), g - g0)));
  }
  const dist = [0]; for (let i = 1; i < row.length; i++) dist.push(dist[i - 1] + len(sub(row[i], row[i - 1])));
  const total = dist[dist.length - 1];
  const at = (list, D) => { const i = Math.max(1, dist.findIndex(v => v >= D - 1e-9)), t = (D - dist[i - 1]) / Math.max(1e-9, dist[i] - dist[i - 1]); return add(list[i - 1], scl(sub(list[i], list[i - 1]), t)); };
  // half the width along the leaf: a narrow root, broad at the shoulder, then straight edges down to the point
  const H = big ? [[0, 0.34], [0.3 * peak / 0.4, 0.5], [0.62 + (peak - 0.4) * 0.6, 0.42], [0.86, 0.2], [1, 0]] : [[0, 0.36], [0.5, 0.48], [0.8, 0.24], [1, 0]], line = tone === 'dark' || tone === 'deep' ? '#1b1c10' : '#4d502c';
  const seg = [], cut = (t0, t1) => { const a = at(row, total * t0), b = at(row, total * t1), d = norm(sub(b, a)), f0 = at(look, total * (t0 + t1) / 2), f = norm(sub(f0, scl(d, dot(f0, d)))); return { a, b, d, f, l: len(sub(b, a)), from: total * t0, side: norm(cross(d, f)) }; };
  for (let i = 0; i + 1 < H.length; i++) seg.push({ ...cut(H[i][0], H[i + 1][0]), h0: H[i][1] * width, h1: H[i + 1][1] * width });
  const n = seg.length, end = seg[n - 1], veins = p => {
    let best = 1e9, along = 0, side = 0, half = 0;
    for (const s of seg) { const q = sub(p, s.a), k = Math.max(0, Math.min(s.l, dot(q, s.d))), dd = len(sub(q, scl(s.d, k))); if (dd < best) { best = dd; along = s.from + k; side = dot(q, s.side); half = s.h0 + (s.h1 - s.h0) * k / s.l; } }
    const across = Math.abs(side);
    if (!rib && across < 0.5) return { color: line, t: 0.5 };
    if (across > half - 0.9) return 0.4;                                                          // a darker edge: each leaf stands out from the next
    return (((along - across * 0.8) % 6) + 6) % 6 < 1 ? { color: line, t: 0.2 } : 0;             // veins slanting to the tip
  };
  const tipTint = tip ? p => { const k = smooth((dot(sub(p, end.b), end.d) / total + 0.36) / 0.3) * 0.8; return k > 0.03 ? { color: tip, t: k } : 0; } : () => 0;
  const mat = solid(TONES[tone], { y, grad: 1.5, start: 0.45, paint: [mottle3(0.2, 7, seed), tipTint, veins] }), ribM = solid([line, line], { y });
  const FOLD = 0.2;                                                                               // the two halves slope away from the rib
  seg.forEach((s, i) => {
    const nm = name + (i ? '_p' + i : ''), whole = i === 0 || !big && i === 1, last = i === n - 1, off = (p, x) => add(add(p, scl(s.side, x)), scl(s.f, -Math.abs(x) * FOLD)), ext = (a, b, e = 0.4) => [sub(a, scl(s.d, i ? e : 0)), add(b, scl(s.d, last ? 0 : e))];
    if (whole) { const w = Math.max(1, Math.round((s.h0 + s.h1) * 0.96)); m.bar(nm, parent, ...ext(sub(s.a, scl(s.f, 0.5)), sub(s.b, scl(s.f, 0.5)), 1), [w, 1], mat, { ref: s.f }); return; }
    // two halves whose outer edges are the outline, and what is left open between them
    const W = last ? 1 : Math.max(1, Math.round(s.h1 + 0.4)), gap = s.h0 - W;
    for (const q of [-1, 1]) m.bar(nm + (q < 0 ? 'x' : 'y'), parent, ...ext(off(s.a, q * (s.h0 - W / 2)), off(s.b, q * Math.max(0, s.h1 - W / 2))), [W, 1], mat, { ref: norm(add(s.f, scl(s.side, q * FOLD))) });
    if (gap > 0.3) m.taper(nm, parent, ext(sub(s.a, scl(s.f, 0.15)), sub(s.b, scl(s.f, 0.15)), 0.2), [gap * 2 + 1, 1], [last ? 0.5 : Math.min(gap * 2 + 1, s.h1 * 1.6), 1], mat, { parts: last ? 3 : 1, ref: s.f });
  });
  if (rib) seg.slice(0, big ? 3 : 2).forEach((s, i) => m.taper(name + '_r' + i, parent, [add(s.a, scl(s.f, 0.45)), add(s.b, scl(s.f, 0.45))], [0.9, 0.9], [0.9, 0.9], ribM, { parts: 1, ref: s.f }));
}

// ---------------------------------------------------------------- robe
const cloth = solid(['#26261c', '#1d1d17', '#161612', '#10100d'], { y: [2, 22], grad: 1.8, start: 0.5, paint: [mottle3(0.7, 4, 3), (p, n) => (Math.abs(n[1]) < 0.7 && Math.sin((p[0] - p[2]) * 1.1 + p[1] * 0.25) > 0.72 ? { color: '#33332a', t: 0.6 } : 0)] });
const sash = solid(['#8a5238', '#74432e', '#5c3525'], { y: [6, 14], grad: 1.6, start: 0.3, paint: [mottle3(0.6, 3, 5), p => (Math.floor((p[1] * 1.6 + p[0] * 0.7) % 3) === 0 ? 0.8 : 0)] });
m.ball('robe', 'body', [0, 11, -1.6], [14, 14, 13], cloth, { cut: 3 }); m.box('body', [-6.5, 3.4, -7.4], [13, 5, 11], cloth);
m.ball('hump', 'body', [0, 18.6, 1.6], [15, 9, 12], cloth, { cut: 3 });
for (const [i, a, b, w, f] of [[0, [-3.4, 5.6, -7.5], [-3.6, 1.8, -7.9], 6, [0, 0, -1]], [1, [3, 5.6, -7.5], [3.2, 2, -8], 7, [0, 0, -1]], [2, [6.6, 5.6, -3.6], [7, 1.8, -3.4], 7, [1, 0, 0]], [3, [-6.6, 5.6, -3.6], [-7, 1.8, -3.4], 7, [-1, 0, 0]]])
  m.card('rag' + i, 'body', a, b, w, cloth, { face: f, mask: (u, v, W, h) => v < h - Math.floor(hash3(u, i, 1, 4) * 3) });
m.bar('sash_a', 'body', [-6, 13.6, -8], [6.4, 8, -8.2], [2, 3], sash, { ref: [0, 1, 0] }); m.bar('sash_b', 'body', [6.6, 8.6, -8], [7.2, 7.4, 2], [2, 3], sash, { ref: [0, 1, 0] }); m.bar('sash_c', 'body', [-6.8, 13.4, -7.6], [-7, 11, 1], [2, 3], sash, { ref: [0, 1, 0] });
for (const [i, y, r] of [[0, 15.6, 8], [1, 13.6, -6]]) m.tilt('scarf' + i, 'body', [0.4, y, -7.6], [12 - i * 2, 2, 3], [0, 0, r], cloth);

// ---------------------------------------------------------------- cloak: a dark dome, the fronds over it
const under = solid(['#484a24', '#383a1d', '#2c2f19', '#212114'], { y: [3, 30], grad: 2.6, start: 0.2, paint: [mottle3(0.8, 5, 6), (p) => (((p[1] + Math.hypot(p[0], p[2] - 5) * 0.9) % 4 + 4) % 4 < 0.9 ? 0.8 : 0)] });
m.ball('dome', 'body', [0, 20.4, 5.6], [19, 17, 17], under, { cut: 5 });
m.ball('train', 'body', [0, 9.4, 8.6], [22, 14, 18], under, { cut: 4 });
m.joint('cape', 'body', [0, 26, 5]);
const GREEN = '#5f7f4c';
// the side the art shows; the far side gets the same ones
const side = [
  ['tent_0', [P(28, 25.5, 6), P(27.6, 17, 10.4), P(29.6, 8.6, 11)], 5, 'gold', [[0.8, 0.5, -0.5], [1, 0.1, -0.5]], { tip: GREEN, seed: 2 }],
  ['tent_1', [P(29, 26.4, 6), P(30.4, 16.6, 12), P(31.6, 8, 13.4), P(35.4, 2, 13.6)], 9, 'olive', [[0.8, 0.5, -0.1], [1, 0.12, -0.15], [1, 0.3, 0]], { seed: 3 }],
  ['tent_2', [P(29.4, 28.4, 3.4), P(34, 21.4, 10.6), P(36.4, 13.4, 13), P(40.4, 7.6, 12.6)], 11, 'gold', [[0.6, 0.8, 0], [1, 0.25, 0], [1, 0.35, 0]], { tip: GREEN, seed: 4 }],
  ['tent_3', [P(33, 14, 11.6), P(36, 6.6, 13.2), P(41, 2.8, 12.6), P(46.4, 5, 11)], 8, 'olive', [[1, 0.2, 0], [0.9, 0.5, -0.1], [0.8, 0.7, -0.2]], { seed: 5 }],
];
for (const [n, pts, w, tone, f, o] of side) {
  m.joint(n, 'body', pts[0]); frond(n + '_leaf', n, pts, w, tone, f, o);
  const far = 'tent_' + (+n.slice(5) + 4), flip = v => [-v[0], v[1], v[2]];
  m.joint(far, 'body', flip(pts[0])); frond(far + '_leaf', far, pts.map(flip), w, tone, f.map(flip), { ...o, seed: o.seed + 7 });
}
for (const s of [1, -1]) {
  const q = pts => pts.map(p => [p[0] * s, p[1], p[2]]), F = f => f.map(v => [v[0] * s, v[1], v[2]]), k = s > 0 ? 'a' : 'b';
  frond('top_' + k, 'cape', q([P(29.6, 29, 2), P(33.2, 26.4, 5.2), P(37.2, 21, 7.4), P(43, 17.6, 8.6)]), 11, 'gold', F([[0.3, 1, 0], [0.75, 0.8, 0.1], [0.85, 0.5, 0]]), { tip: '#6d8450', seed: 11 + s });
  frond('cap_' + k, 'cape', q([[2.4, 29.6, -0.6], [8, 27.4, 3], [11.8, 21, 6.4]]), 9, 'olive', F([[0.5, 1, 0], [0.9, 0.6, -0.1]]), { seed: 50 + s, rib: false });
  frond('wing_' + k, 'cape', q([P(35.4, 17, 9), P(39.6, 11.8, 10), P(43.8, 9.6, 9.4), P(48.6, 11.2, 7.6)]), 8, 'dark', F([[0.9, 0.4, 0], [0.9, 0.5, -0.1], [0.88, 0.45, -0.2]]), { seed: 14 + s, peak: 0.58 });
  frond('trail_' + k, 'cape', q([P(36, 15, 6), P(40.4, 7, 7), P(46, 4.6, 6)]), 9, 'deep', F([[0.7, 0.5, 0.5], [0.7, 0.8, 0.2]]), { seed: 17 + s });
  frond('back_' + k, 'cape', q([[2, 28.4, 5], [5, 24.4, 13], [6.6, 14.6, 17.4], [8.5, 3.8, 23.6]]), 9, 'olive', F([[0.2, 1, 0.3], [0.3, 0.5, 1], [0.3, 0.25, 1]]), { seed: 26 + s, tip: GREEN });
  frond('flank_' + k, 'cape', q([[6.4, 26, 7], [10.4, 19.5, 12], [11.4, 11, 14.6], [14.5, 3.5, 20]]), 11, 'olive', F([[0.7, 0.7, 0.3], [0.9, 0.3, 0.45]]), { seed: 61 + s, tip: GREEN });
  frond('collar_' + k, 'body', q([[4, 24, 1], [8.4, 21.6, -2.6], [11.4, 18.8, -5.4]]), 8, 'dark', F([[0.6, 1, -0.4], [0.6, 0.8, -0.5]]), { seed: 20 + s, rib: false });
  frond('collar2_' + k, 'body', q([[5, 21.4, -2], [8.4, 18.4, -5], [10.6, 14.8, -6.4]]), 7, 'dark', F([[0.6, 0.8, -0.6], [0.7, 0.5, -0.7]]), { seed: 23 + s, rib: false });
}
frond('spine', 'cape', [[0, 28.8, 4], [0, 25.6, 13.4], [0, 16, 17.6], [0, 8.4, 21.6], [0, 6.6, 26.6]], 10, 'gold', [[0, 1, 0.3], [0, 0.5, 1], [0, 0.3, 1], [0, 0.8, 1]], { seed: 31, tip: GREEN });
frond('curl', 'cape', [P(31, 28.6, 1.4), P(36.6, 27.2, 2), P(41.4, 29.2, 2.6)], 5, 'olive', [[0.8, 0.6, 0], [0.9, 0.5, 0]], { tip: '#4f7048', seed: 33, rib: false });
// two that stick out low on the far side, in front
frond('low_a', 'body', [[-7, 7.4, -3], [-12, 5, -8], [-15.6, 6.4, -9.6]], 5, 'deep', [[-0.5, 1, -0.5]], { seed: 35, rib: false }); frond('low_b', 'body', [[-6, 9.6, -4], [-10, 7.2, -7.4], [-12.4, 4.8, -9]], 6, 'dark', [[-0.6, 1, -0.6]], { seed: 36, rib: false });

// ---------------------------------------------------------------- head
const bone = solid(['#cfc6ba', '#b8aea2', '#9d9288', '#80776e'], { y: [9, 23], grad: 1.9, start: 0.2, paint: [mottle3(0.4, 4, 4), fade3('#8b8580', { at: p => p[2], from: -8.5, to: -4, amount: 0.7 })] });
const hole = solid(['#33341c', '#25260f'], { y: [10, 22] }), eye = solid(['#7dffe4', '#35e8c4'], { y: [16, 19], glow: true });
const hx = 1.6;
m.joint('head', 'body', [hx, 19, -3]);
m.ball('skull', 'head', [hx, 19.2, -5.2], [6, 5, 6], bone, { cut: 2 });
// the long beak: its sides are bars that run together, so that it narrows evenly from the front and from the side
const front = (y, x = 0, back = 0) => [hx + x, y, -9.6 - (21 - y) * 0.22 + back];
for (const s of [-1, 1]) {
  const k = s < 0 ? '_l' : '_r';
  m.bar('beak_a' + k, 'head', front(19.6, s * 1.45, 1), front(10.4, s * 0.02, 1), [2, 2], bone); m.bar('beak_b' + k, 'head', front(20, s * 1.6, 2.9), front(11.6, s * 0.3, 1.4), [2, 2], bone);
}
m.bar('ridge', 'head', front(19.8, 0, 0.8), front(12.6, 0, 0.8), [1, 2], bone); m.bar('tip', 'head', front(11.6, 0, 0.9), front(9.2, 0, 0.8), [1, 1], bone);
for (const s of [-1, 1]) {
  const k = s < 0 ? '_l' : '_r';
  // the cheek runs from the outer brow slanting down into the beak; the dark almond lies along it, the eye in its lower half
  const a = [hx + s * 0.9, 12.2, -9.8], b = [hx + s * 4.5, 20.6, -5.8], d = norm(sub(b, a)), out = norm(sub([s * 0.75, 0, -0.66], scl(d, dot([s * 0.75, 0, -0.66], d)))), e0 = cross(d, out), e = e0[1] < 0 ? scl(e0, -1) : e0, on = (u, v, o) => add(add(a, scl(d, u)), add(scl(e, v), scl(out, o)));
  m.bar('cheek' + k, 'head', on(2.6, 0.2, 0), on(9, 0.2, 0), [4, 2], bone, { ref: out }); m.bar('jowl' + k, 'head', on(0.4, 0.8, -0.8), on(8.2, -0.9, 0), [3, 2], bone, { ref: out }); m.bar('brow' + k, 'head', on(3.4, 1.8, 0), on(7.8, 2.3, 0), [4, 2], bone, { ref: out });
  // one clean slanting almond inside the bone, the eye in its lower half
  for (const [i, v] of [0.35, 1.45].entries()) m.bar('slit' + k + i, 'head', on(3.8, v, 0.75 + i * 0.03), on(8.8, 1.3 + (v - 0.9) * 0.2, 0.75 + i * 0.03), [1, 1], hole, { ref: out }); m.bar('eye' + k, 'head', on(5, 0.95, 1), on(6.1, 1.05, 1), [1, 1], eye, { ref: out });
  m.tilt('nostril' + k, 'head', [hx + s * 1, 13, -10.7], [1, 2, 1], [-12, 0, 0], hole);
}
// the crest
const crest = (n, pts, w, tone, f, seed, tip) => frond(n, 'head', pts, w, tone, f, { seed, tip, y: [16, 38], rib: seed < 44, big: false });
m.ball('brow', 'head', [hx, 22, -4.4], [8, 4, 7], solid(TONES.olive, { y: [16, 30], paint: mottle3(0.7, 3) }), { cut: 1 });
crest('crest_0', [P(17.6, 19, 1), P(22.4, 28, 1), P(27.2, 36.8, 1.4)], 6, 'gold', [[1, 0, -0.3], [1, 0, -0.4]], 41);
crest('crest_1', [P(16.8, 19, -0.8), P(20.2, 27, -1.4), P(23.6, 32.6, -2)], 5, 'gold', [[0.9, 0.1, -0.6], [0.8, 0.2, -0.6]], 42);
crest('crest_2', [P(19.4, 19, 3.2), P(27, 27, 4), P(34, 31, 4.4)], 6, 'gold', [[0.9, 0.5, -0.3], [0.8, 0.6, -0.3]], 43);
crest('crest_3', [P(17, 20.4, -2.4), P(19.4, 24.4, -5), P(23.4, 27.6, -6.4)], 5, 'olive', [[-0.9, 0.5, -0.1], [-0.7, 0.8, 0]], 44);
crest('crest_4', [[hx, 19.2, -10], [hx, 24, -7], [hx + 0.4, 27.4, -3]], 6, 'olive', [[0, 0.4, -1], [0, 0.7, -1]], 45);
crest('crest_5', [P(21, 20.6, 4.4), P(25.6, 23, 5.8), P(29.4, 22.4, 6.4)], 5, 'olive', [[0.8, 0.7, -0.2]], 46); crest('crest_6', [[-2.4, 20.6, -8], [-4.8, 23, -3], [-6, 22.2, 1]], 5, 'olive', [[-0.8, 0.7, -0.2]], 47);

// ---------------------------------------------------------------- limbs
const skin = solid(['#6fae85', '#5e9a75', '#4d8263', '#3c6a50'], { y: [0, 23], grad: 0.8, start: 0.9, paint: [mottle3(0.5, 3, 4), topLight(0.6), (p) => (Math.sin(p[1] * 2.3 + p[0]) > 0.86 ? 0.6 : 0)] });
const claw = solid(['#477c60', '#38664e'], { y: [0, 12] });
for (const [n, hip, ankle, toe] of [['leg_l', [-3.4, 7, -3], [-4, 3, -5], [-6, 1, -8.4]], ['leg_r', [5, 7, -1.6], [7.4, 2.8, -2.8], [11, 1, -4.4]]]) {
  m.joint(n, 'body', hip); m.bar(n + '_shin', n, hip, ankle, [4, 4], skin, { over: 0.5 });
  const v = sub(toe, ankle), f = norm([v[0], 0, v[2]]), r = [-f[2], 0, f[0]];
  m.bar(n + '_foot', n, add(ankle, [0, -0.7, 0]), add(toe, [0, 0.2, 0]), [4, 2], skin, { over: 0.5 });
  for (const i of [-1, 0, 1]) { const a = add(toe, scl(r, i * 1.5)); m.bar(n + '_toe' + (i + 1), n, add(a, [0, 0.2, 0]), add(add(a, scl(f, 2.2)), [0, -0.5, 0]), [1, 1], i ? skin : claw, { over: 0.2 }); }
}
m.bar('hem_r', 'leg_r', [5.2, 8, -1.8], [6.9, 3.6, -2.7], [6, 6], cloth); m.card('hem_f', 'leg_r', [6.4, 5, -5.9], [7, 2.4, -6], 6, cloth, { face: [0.3, 0, -1], mask: (u, v, W, h) => v < h - (u % 3 === 1 ? 2 : u % 2) });
// the limp hand
m.joint('arm_r', 'body', [7, 17, -2]);
m.bar('sleeve_r', 'arm_r', [7, 17, -2], [8.4, 11.6, -6], [5, 5], cloth, { over: 0.5 }); m.bar('sleeve_h', 'arm_r', [8.6, 12.6, -5.4], [8.8, 5.6, -4.6], [2, 4], cloth);
m.bar('wrist_r', 'arm_r', [8.4, 11, -6], [8, 10.2, -9.6], [3, 3], skin, { over: 0.4 }); m.bar('hand_r', 'arm_r', [8.2, 10.4, -8.8], [7.4, 9.2, -11.4], [4, 3], skin, { over: 0.3 });
for (const [i, x, l] of [[0, 5.6, 2.2], [1, 6.8, 3], [2, 8, 3], [3, 9.2, 2.2]]) m.bar('finger' + i, 'arm_r', [x, 9.3, -11.7 + Math.abs(i - 1.5) * 0.5], [x - 0.3, 9.3 - l, -12.5], [1, 1], i & 1 ? skin : claw, { over: 0.4 });

// the arm with the staff
const FX = -12.2, FZ = -11.8;
m.joint('arm_l', 'body', [-6.4, 17, -3]);
m.bar('sleeve_l', 'arm_l', [-6.4, 16.4, -3], [-8, 14.6, -6], [5, 5], cloth, { over: 0.5 }); m.bar('fore_l', 'arm_l', [-7.6, 14.6, -5.6], [-11.4, 17.8, -11], [4, 4], skin, { over: 0.6 });
// closed: a palm behind the staff, four fingers laid over it on the side away from the arm, the thumb upright beside them
const palm = solid(['#5e9a75', '#4d8263', '#477c60', '#3c6a50'], { y: [0, 23], grad: 0.8, start: 1.2, paint: mottle3(0.4, 3, 4) }), fing = [solid(['#7ab890', '#6fae85', '#5e9a75'], { y: [17, 23], paint: topLight(0.4) }), solid(['#6fae85', '#5e9a75', '#4d8263'], { y: [17, 23], paint: topLight(0.4) })];
// turned with the staff, which runs through its middle
const fist = [FX - 0.39, 20.2, FZ - 0.46], /* r: toward the viewer of the art, o: to the left in the art */ onFist = (r, y, o) => [fist[0] + 0.766 * r - 0.643 * o, y, fist[2] - 0.643 * r - 0.766 * o];
m.tilt('fist_l', 'arm_l', fist, [5, 5, 5], [0, 40, 0], palm);
[18.4, 19.6, 20.8, 22].forEach((y, i) => m.tilt('fing_l' + i, 'arm_l', onFist(0.9, y, 0.7), [5, 1, 5], [0, 40, 0], fing[i & 1]));
m.tilt('thumb_l', 'arm_l', onFist(2.9, 20.8, -2), [2, 4, 2], [0, 40, 0], fing[0]);
const straw = solid(['#b8903e', '#9f7a33', '#86662b', '#6a5022'], { y: [0, 34], grad: 1.2, start: 0.8, paint: [mottle3(0.8, 3, 7), p => { const v = hash3(Math.floor(p[0] * 1.2 + p[1] * 0.3), Math.floor(p[1] / 5), Math.floor(p[2] * 1.2), 4); return v > 0.7 ? 0.9 : v < 0.2 ? -0.7 : 0; }] });
const rope = solid(['#77503c', '#5e3d2f'], { y: [0, 30] });
// the staff bends in the plane the art shows
const S = (sx, y) => [FX + (sx - 8.8) * 0.643, y, FZ + (sx - 8.8) * 0.766], R = [0.766, 0, -0.643];
const rod = [[12.8, 1], [11.3, 5.6], [9.6, 10], [8, 14], [8.2, 17.4], [8.2, 23], [7.9, 24.4], [6.6, 27.2], [4.6, 29.6], [1.8, 31]];
m.chain('staff', 'arm_l', rod.map(([a, b]) => S(a, b)), [[5, 5], [4, 4], [4, 4], [4, 4], [4, 4], [4, 4], [3, 3], [4, 4], [4, 4]], straw, { ref: R });
for (const [i, a, b, w] of [[0, [10.9, 6.7], [10.5, 7.7], 5], [1, [9.7, 9.7], [9.3, 10.7], 5], [2, [7.9, 15], [7.8, 16], 5], [3, [8, 24.2], [7.5, 25.2], 4], [4, [7.1, 26.2], [6.6, 27.2], 5]]) m.bar('band' + i, 'arm_l', S(...a), S(...b), [w, w], rope, { ref: R });
// frayed ends and loose straws
const fray = (n, a, b, w, f) => m.bar(n, 'arm_l', a, b, [w, 0], straw, { ref: f, mask: (g, u, py, W, h) => g !== 'north' && h - 1 - py < h - Math.floor(hash3(u, n.length, w, n.charCodeAt(n.length - 1)) * h * 0.6) });
[[3.4, 30, -0.6, 32.8], [4, 29.8, 1.6, 33.6], [4.6, 29.4, 4.2, 33.2], [5.8, 28, 6.2, 31.8]].forEach(([a, b, c, d], i) => { fray('fray_t' + i, S(a, b), S(c, d), 5, R); fray('fray_u' + i, add(S(a, b), scl(R, i & 1 ? 1.4 : -1.4)), add(S(c, d), scl(R, i & 1 ? 2.6 : -2.6)), 4, [0.643, 0.3, 0.766]); });
[[11.6, 4.8, 9.8, 0.8], [12, 4.6, 13, 0.4], [12.4, 5, 15.6, 1.2]].forEach(([a, b, c, d], i) => { fray('fray_b' + i, S(a, b), S(c, d), 4, R); fray('fray_c' + i, add(S(a, b), scl(R, i & 1 ? 1.8 : -1.8)), add(S(c, d), scl(R, i & 1 ? 3 : -3)), 4, [0.643, 0.2, 0.766]); });
[[6.8, 16.4, 5, 13.4], [8.8, 13.6, 10.6, 10.8], [8.8, 26.4, 9.2, 23], [10.6, 9.4, 12.4, 6.4]].forEach(([a, b, c, d], i) => fray('fray_s' + i, S(a, b), S(c, d), 3, R));
// the flame over it
// a white heart that narrows upward, drawn on every upright face; the bevels, the licks round it and the tongue stay teal
const flameAt = S(2.5, 36), white = (p, n) => { const lat = Math.abs(n[1]) > 0.8 ? 9 : Math.abs((p[0] - flameAt[0]) * n[2] - (p[2] - flameAt[2]) * n[0]), y = p[1], r = y < 33.4 ? 0 : y < 35.5 ? 1.2 + (y - 33.4) * 0.5 : y < 37.5 ? 2.25 - (y - 35.5) * 0.5 : 1.25 - (y - 37.5) * 0.85, k = smooth(r - lat + 0.5); return k > 0.03 ? { color: '#ecfffe', t: k } : 0; };
const fire = solid(['#5ff2bc', '#49e6b0', '#5fd8d0'], { y: [33, 42], grad: 1.2, glow: true, paint: white }), teal = solid(['#5ff2bc', '#49e6b0', '#5fd8d0'], { y: [33, 42], grad: 1.2, glow: true });
m.tilt('flame', 'arm_l', flameAt, [5, 4, 3], [0, 40, 0], fire); m.tilt('flame_a', 'arm_l', flameAt, [3, 4, 5], [0, 40, 0], fire); m.tilt('flame_m', 'arm_l', flameAt, [4, 5, 4], [0, 40, 0], fire); m.taper('flame_b', 'arm_l', [S(2.5, 34.4), S(2.5, 32.9)], 3.6, 1.6, fire, { ref: R, parts: 2 });
// one narrow tongue, and licks all round that give the white heart its teal rim
m.taper('flame_c', 'arm_l', [S(2.6, 37.4), S(3.2, 39.6), S(4.5, 42.2)], 3.6, 0.5, fire, { ref: R, parts: 5 });
const lick = (n, g, h) => { const v = [R[0] * Math.cos(g) + 0.643 * Math.sin(g), 0, R[2] * Math.cos(g) + 0.766 * Math.sin(g)], q = (r, y) => add([flameAt[0], y, flameAt[2]], scl(v, r)); m.taper(n, 'arm_l', [q(1, 33.1), q(3, 34.6), q(3.4, 36.6), q(2.2, h)], [1.6, 1.6], [0.4, 0.4], teal, { ref: v, parts: 5 }); };
lick('lick_a', Math.PI / 2, 39.6); lick('lick_b', -Math.PI / 2, 38.4);

// ---- the masses lie deep in one another: leave out the boxes nobody can see
const root = n => { for (; n; n = m.map[n].parent) if (/^(body|head|cape|tent_\d|arm_[lr]|leg_[a-z0-9]+)$/.test(n)) return n; };
const solidBoxes = m.bones.flatMap(b => b.cubes.filter(c => !c.mask && !c.size.includes(0) && !(c.mat && c.mat.alpha)).map(c => { const e = m.map[b.name], g = c.inflate || 0, half = c.size.map(v => v / 2 + g), A = [0, 1, 2].map(i => e.Q.map(r => r[i])), lo = add(sub(c.from, b.pivot), scl(c.size, 0.5)); return { b, c, A, half, root: root(b.name), at: add(e.P, [0, 1, 2].map(k => lo[0] * A[0][k] + lo[1] * A[1][k] + lo[2] * A[2][k])), bulk: half[0] * half[1] * half[2] }; })).sort((p, q) => p.bulk - q.bulk);
for (const q of solidBoxes) {
  const others = solidBoxes.filter(o => o !== q && !o.gone && o.root === q.root), inside = p => others.some(o => { const d = sub(p, o.at); return o.A.every((a, i) => Math.abs(dot(a, d)) <= o.half[i] + 0.12); });
  let seen = 0;
  for (let f = 0; f < 3 && seen < 18; f++) for (const s of [-1, 1]) for (let i = 0; i <= 6 && seen < 18; i++) for (let j = 0; j <= 6 && seen < 18; j++) {
    const k = [0, 0, 0]; k[f] = s; k[(f + 1) % 3] = i / 3 - 1; k[(f + 2) % 3] = j / 3 - 1;
    if (!inside([0, 1, 2].map(x => q.at[x] + q.A.reduce((t, a, n) => t + a[x] * k[n] * q.half[n], 0)))) seen++;
  }
  if (seen < 18) { q.gone = true; q.b.cubes.splice(q.b.cubes.indexOf(q.c), 1); }
}
for (let again = true; again;) { again = false; for (const b of [...m.bones]) if (!b.cubes.length && root(b.name) !== b.name && !m.bones.some(o => o.parent === b.name)) { m.bones.splice(m.bones.indexOf(b), 1); again = true; } }

module.exports = { kin_priest: m.done() };
