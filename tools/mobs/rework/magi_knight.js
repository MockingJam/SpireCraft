// Magi Knight (Act 3, Glory, elite) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 45 px tall, 28 px wide:
//   1. the head is a slender round brass tower: battlement on top (8 merlons), a flaring foot, and in front a tall arched window
//      (3 px wide, 6 high), black, thin upright bars, and a yellow-green flame burning behind them;
//   2. a heavy red-brown shoulder cape in thick folds that all run to a diamond brooch (gold rim, green stone) under the neck;
//   3. a long grey-brown cloak that widens like a tent to the shins, open in front from the brooch down, black inside, its hem cut
//      into square tabs like the battlement;
//   4. in the opening a dark tunic, a belt with a buckle, orange-brown trousers;
//   5. long thin legs in a wide stance: pointed brass knee plates in two layers, slim greaves, shoes whose toes curl up;
//   6. no arms and no weapon to be seen: they stay under the cloak (thin sleeves with brass gauntlets, seen only when it strikes).
// Bones the animation moves: body, cape (back and sides of the cloak), head, arm_l, arm_r, leg_l, leg_l_low, leg_r, leg_r_low. _l is x < 0.
const { model, solid, mottle3, stripe3, sub, add, scl, norm, cross, dot, len } = require('../sculpt');

// art coordinates -> model: the art shows it turned by YAW; u = across the picture, v = up, w = toward the viewer; K = finer pixels
const K = 1.3, YAW = 14, U0 = 13.2, C = Math.cos(YAW * Math.PI / 180), S = Math.sin(YAW * Math.PI / 180), T = [S, 0, -C], FRONT = [0, 0, -1], up = [0, 1, 0];
const P = (u, v, w = 0) => [((u - U0) * C + w * S) * K, v * K, ((u - U0) * S - w * C) * K];
const m = model();
/** One bar from a to b, widths in art pixels (fractions allowed). */
const rod = (n, par, a, b, [w, d], mat, o = {}) => m.taper(n, par, [a, b], [w * K, d * K], [w * K, d * K], mat, { parts: 1, ref: T, ...o });
const horn = (n, par, pts, w0, w1, mat, o = {}) => { const k = v => (Array.isArray(v) ? v.map(x => x * K) : v * K); return m.taper(n, par, pts, k(w0), k(w1), mat, { ref: T, ...o }); };
/** A shell of N slabs round an axis; prof: [distance along the axis, radius] ... in art pixels; bias: 1 = slabs as wide as the wide end of a row, 0 = as the narrow one. */
const lathe = (n, par, at, dir, prof, N, mat, { th = 1, ref = FRONT, over = 0.1, bias = 0.7 } = {}) => {
  const y = norm(dir), e1 = norm(sub(ref, scl(y, dot(ref, y)))), e2 = cross(y, e1), step = 2 * Math.PI / N, pt = (h, r, g) => add(add(at, scl(y, h * K)), scl(add(scl(e1, Math.cos(g)), scl(e2, Math.sin(g))), r * K));
  for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < N; i++) {
    const [h0, r0] = prof[j], [h1, r1] = prof[j + 1], g = i * step, a = pt(h0, r0, g), b = pt(h1, r1, g), d = norm(sub(b, a)), out = add(scl(e1, Math.cos(g)), scl(e2, Math.sin(g))), nrm = norm(sub(out, scl(d, dot(out, d)))), back = scl(nrm, -th * K / 2);
    rod(n + j + '_' + i, par, add(add(a, back), scl(d, -over * K)), add(add(b, back), scl(d, over * K)), [2 * Math.tan(step / 2) * (bias * Math.max(r0, r1) + (1 - bias) * Math.min(r0, r1)), th], mat, { ref: nrm });
  }
};
/** A round plate: three boxes make a hexagon, four an octagon. */
const disc = (n, par, c, nrm, r, th, mat, k = 3, upv = up) => {
  const d = norm(nrm), a = sub(c, scl(d, th * K / 2)), b = add(c, scl(d, th * K / 2)), u = norm(sub(upv, scl(d, dot(upv, d)))), s = cross(d, u);
  for (let i = 0; i < k; i++) { const g = Math.PI * i / k; rod(n + (i || ''), par, a, b, [r * 2 * Math.tan(Math.PI / 2 / k), r * 2], mat, { ref: add(scl(u, Math.cos(g)), scl(s, Math.sin(g))) }); }
};
const mid = (a, b, t = 0.5) => add(scl(a, 1 - t), scl(b, t));
/** Cloth over a net of points: cols[i][j], j running down; one slab per mesh, its outside away from the axis of the body. */
const HEART = P(13.2, 0, -0.5), away = p => [p[0] - HEART[0], 0, p[2] - HEART[2]];
const skin = (n, par, cols, mat, { th = 0.8 } = {}) => {
  for (let i = 0; i < cols.length; i++) for (let j = 0; j + 1 < cols[i].length; j++) {
    const p = cols[i], q = cols[(i + 1) % cols.length], a = mid(p[j], q[j]), b = mid(p[j + 1], q[j + 1]), g0 = sub(q[j], p[j]), g1 = sub(q[j + 1], p[j + 1]), d = norm(sub(b, a));
    let nrm = norm(cross(add(g0, g1), d)); if (dot(nrm, away(mid(a, b))) < 0) nrm = scl(nrm, -1);
    const side = cross(d, nrm), w0 = Math.abs(dot(g0, side)), w1 = Math.abs(dot(g1, side)), w = 0.7 * Math.max(w0, w1) + 0.3 * Math.min(w0, w1);
    rod(n + i + '_' + j, par, add(a, scl(d, -0.2 * K)), add(b, scl(d, 0.2 * K)), [w / K + 0.3, th], mat, { ref: nrm });
  }
};
const Y = (a, b) => [a * K, b * K];

const BR = ['#d8b87c', '#c0a068', '#a38553', '#83683d', '#654f2d'];
const brass = (y, paint = []) => solid(BR, { y: Y(...y), grad: 1.5, start: 0.5, paint: [mottle3(0.4, 4, 3), ...paint] });
const inside = (p, n) => (dot(n, away(p)) < -0.35 * len(away(p)) ? { color: '#17100a', t: 1 } : 0);   // the lining is black
const wool = lining => solid(['#927555', '#7e6448', '#6a523b', '#54402d'], { y: Y(9, 32), grad: 1, start: 0.7, paint: [mottle3(0.5, 5, 8), ...lining] });
const crease = solid(['#5e4733', '#4e3b2a', '#433323'], { y: Y(9, 32) });
const cape = solid(['#8a5228', '#744420', '#5c3519', '#442711'], { y: Y(28, 39), grad: 1.3, start: 0.5, paint: [mottle3(0.5, 4, 5), inside] });
const roll = solid(['#9a5f2c', '#814c24', '#683d1c', '#4e2c15'], { y: Y(28, 39), grad: 1.2, start: 0.4, paint: mottle3(0.4, 3, 4) }), shade = solid(['#54331a', '#472a14', '#3a210f'], { y: Y(28, 39) });

// ---------------------------------------------------------------- trunk, belt
m.joint('body', null, P(12.2, 24.5));
const tunic = solid(['#4b4130', '#3d3527', '#30291e'], { y: Y(25, 36), paint: mottle3(0.4, 3, 2) }), trews = solid(['#985f2e', '#804d23', '#663b1a', '#4c2b12'], { y: Y(14, 26), grad: 1.2, start: 0.5, paint: mottle3(0.5, 3, 7) });
rod('trunk', 'body', P(12.2, 25), P(12.8, 35.5), [4.6, 4], tunic, { ref: FRONT }); rod('ribs', 'body', P(12.5, 29), P(12.9, 34.5), [6.4, 4.6], tunic, { ref: FRONT });
rod('belt', 'body', P(12.1, 24.6), P(12.2, 25.7), [5, 4.5], solid(['#7a4a20', '#63391a', '#4c2b13'], { y: Y(24, 26) }), { ref: FRONT });
rod('hips', 'body', P(12.1, 22.4), P(12.1, 24.8), [4.7, 4.1], trews, { ref: FRONT });
const metal = solid(['#c9b691', '#a9966f'], { y: Y(24, 26) }), bk = P(11.3, 25.2, 2.2);
for (const [i, a, b] of [[0, [-0.65, 0.35], [0.65, 0.35]], [1, [-0.65, -0.35], [0.65, -0.35]], [2, [-0.6, -0.35], [-0.6, 0.35]], [3, [0.6, -0.35], [0.6, 0.35]]]) rod('buckle' + i, 'body', add(bk, [a[0] * K, a[1] * K, 0]), add(bk, [b[0] * K, b[1] * K, 0]), [0.28, 0.5], metal, { ref: FRONT });

// ---------------------------------------------------------------- the tower
const H0 = P(13.1, 36.3, 0.4), TW = [0, 1, 0], hy = v => add(H0, [0, (v - 36.3) * K, 0]);
m.joint('head', 'body', hy(36.6));
const stone = brass([34, 47]);
lathe('tower', 'head', H0, TW, [[-0.1, 3.4], [1.3, 3.25], [1.9, 2.75], [7.7, 2.42]], 10, stone, { th: 0.9 });
disc('tower_lid', 'head', hy(43.4), up, 2.1, 0.6, solid(['#4a3a22', '#37290f']), 4, FRONT);
disc('tower_foot', 'head', hy(36.6), up, 2.9, 0.5, solid(['#1b140b', '#120d07']), 4, FRONT); rod('neck', 'body', P(12.8, 33, 0.8), hy(36.7), [5.2, 5], solid(['#17110a', '#0f0b06']), { ref: FRONT });
for (let i = 0; i < 8; i++) { const g = (i + 0.5) * Math.PI / 4, o = [Math.sin(g), 0, -Math.cos(g)], c = add(hy(43.8), scl(o, 2.12 * K)); rod('merlon' + i, 'head', c, add(c, [0, 1.15 * K, 0]), [1.05, 0.85], stone, { ref: o }); }
// the window: a black arch, a raised rim, the flame, the bars
const F = (x, v, z) => [H0[0] + x * K, v * K, H0[2] - (z + (43 - v) * 0.055) * K], pitch = solid(['#0d0b07', '#080604']), rim = solid(['#e2c48c', '#c8a972', '#a88b58'], { y: Y(37, 44) });
rod('win', 'head', F(0, 38, 2.2), F(0, 42.3, 2.2), [3.1, 0.9], pitch, { ref: FRONT }); rod('win_b', 'head', F(0, 42.1, 2.2), F(0, 42.9, 2.2), [2.5, 0.9], pitch, { ref: FRONT }); rod('win_c', 'head', F(0, 42.7, 2.2), F(0, 43.4, 2.2), [1.5, 0.9], pitch, { ref: FRONT });
const arch = [[-1.7, 37.9], [-1.7, 41.9], [-1.25, 43], [-0.45, 43.65], [0.45, 43.65], [1.25, 43], [1.7, 41.9], [1.7, 37.9], [-1.7, 37.9]];
arch.slice(1).forEach((q, i) => rod('rim' + i, 'head', F(...arch[i], 2.45), F(...q, 2.45), [0.42, 1.1], rim, { ref: FRONT }));
const flame = (r, y0) => solid(r, { y: Y(y0, 43), glow: true, start: 0.3 }), halo = flame(['#4c7a1c', '#3d6616'], 38), green = flame(['#a6d42a', '#c6ea3c', '#a9d62c'], 39), hot = flame(['#f4ff96', '#fcffc4', '#e6f870'], 39);
horn('halo', 'head', [F(0.05, 39, 2.7), F(0, 40.7, 2.7), F(-0.05, 42.8, 2.6)], [2, 0.2], [0.6, 0.2], halo, { parts: 5, ref: FRONT, ease: 1.8 });
horn('flame', 'head', [F(0.05, 40.3, 2.8), F(0.1, 41.2, 2.8), F(-0.1, 42.4, 2.75)], [1.35, 0.3], [0.2, 0.2], green, { parts: 5, ref: FRONT }); horn('flame_low', 'head', [F(0.05, 40.4, 2.8), F(0.05, 39.4, 2.85)], [1.35, 0.3], [0.5, 0.2], green, { parts: 3, ref: FRONT });
horn('flame_hot', 'head', [F(0.05, 39.8, 2.92), F(0.08, 40.8, 2.92), F(0, 41.8, 2.88)], [0.6, 0.2], [0.15, 0.15], hot, { parts: 3, ref: FRONT });
const barM = solid(['#5d4a2b', '#4a3a21'], { y: Y(38, 44) });
for (const [i, x, t] of [[0, -1.12, 42.7], [1, -0.56, 43.3], [2, 0, 43.5], [3, 0.56, 43.3], [4, 1.12, 42.7]]) rod('bar' + i, 'head', F(x, 38, 3), F(x, t, 2.95), [0.2, 0.2], barM, { ref: FRONT });

// ---------------------------------------------------------------- the shoulder cape: soft cloth, widest below the shoulders, the hem drawn in
const GIRTH = [[28, 6.3, 4.7], [29, 6.7, 4.9], [33.2, 7.2, 5.4], [36, 6.6, 4.9], [37.3, 5.8, 4.2], [38.8, 4, 3]];   // [height, half width, half depth]
const onCape = (g, v, o = 0) => { const q = g * Math.PI / 180; let j = 0; while (j < GIRTH.length - 2 && GIRTH[j + 1][0] < v) j++; const [a, b] = [GIRTH[j], GIRTH[j + 1]], t = (v - a[0]) / (b[0] - a[0]), r = k => a[k] + (b[k] - a[k]) * t + o; return P(13.4 + r(1) * Math.sin(q), v, -0.6 + r(2) * Math.cos(q)); };
skin('cp', 'body', [[P(12.6, 34.3, 4.2), P(12.6, 34, 4.8), P(12.6, 33.2, 5.2), P(12.6, 32.4, 5)], ...[[37, 36, 33, 28.9], [38.4, 37, 33.1, 28.3], [38.6, 37.3, 33.3, 28.2], [38.7, 37.3, 33.2, 28.4], [38.8, 37.4, 33.2, 28], [38.7, 37.3, 33.2, 28.5], [38.6, 37.2, 33.2, 29.2], [38.4, 37, 33.2, 29.6], [37, 36, 33, 30.2]].map((q, i) => q.map(v => onCape((i + 1) * 36, v)))], cape, { th: 1 });
// three long rolls of cloth and the hollows between them: from the brooch over each shoulder, sagging where they meet behind
[[[33.9, 35.4, 36.6, 36.6, 35.9, 35], roll, 1.9], [[33.6, 34.7, 35.4, 35.1, 34.2, 33.3], shade, 0.9], [[33.4, 34, 34, 33.4, 32.4, 31.6], roll, 1.9], [[33.15, 32.8, 32.4, 31.8, 31, 30.3], shade, 0.9], [[32.9, 31.8, 30.9, 30.3, 29.6, 29.2], roll, 1.8]].forEach(([v, mat, w], i) => {
  for (const s of [-1, 1]) horn('fold' + i + (s < 0 ? 'l' : 'r'), 'body', [8, 32, 62, 97, 137, 181].map((g, j) => onCape(s * g, v[j], mat === shade ? 0.12 : 0.25)), [0.6, 0.9], [w, mat === shade ? 1 : 1.2], mat, { parts: 9, ref: FRONT, ease: 0.6 });
});
horn('collar', 'body', [P(12.6, 34.3, 4.5), P(9.7, 36.8, 3.6), P(8.7, 38.2, 0.6), P(10.4, 39, -2.4), P(13.4, 39.2, -3.4), P(16.4, 38.8, -2.4), P(17.6, 38, 0.6), P(16.1, 36.6, 3.5), P(12.6, 34.3, 4.5)], 1.5, 1.5, roll, { parts: 14 });
const bd = norm(T), bc = P(12.7, 33.2, 5.7), diag = add([1, 0, 0], up), gold = solid(['#d9b878', '#b8945a'], { y: Y(31, 35) }), gem = solid(['#c6e052', '#a4c03c', '#86a02e'], { y: Y(32, 34.4), glow: true });
rod('brooch', 'body', add(bc, scl(bd, -0.5 * K)), add(bc, scl(bd, 0.25 * K)), [1.7, 1.7], gold, { ref: diag }); rod('gem', 'body', bc, add(bc, scl(bd, 0.45 * K)), [1.05, 1.05], gem, { ref: diag });

// ---------------------------------------------------------------- the long cloak: narrow strips in one piece from under the cape to the hem, turned against each other; front panels on the body, sides and back on `cape`
m.joint('cape', 'body', P(13.4, 33, -2.5));
const tent = [   // [under the cape, at the hem], from the left edge of the opening round the back to its right edge
  [[10.9, 31.6, 4], [4.9, 9.8, 6.4]], [[8.6, 31, 4], [2.3, 11.8, 5.6]], [[6.9, 31, 2.4], [0.8, 14.2, 2.2]], [[6.7, 31, -1.4], [0.6, 15.2, -2.8]], [[9.2, 31, -4.3], [5.2, 12.8, -7.4]], [[14, 31, -4.9], [13.8, 11.6, -8.8]],
  [[18.8, 31, -3.7], [21.8, 12.4, -7.4]], [[20, 31, -0.4], [27.2, 15, -2.4]], [[19, 31, 2.6], [24.5, 12.2, 3.8]], [[16.6, 31, 4], [20.4, 9.6, 6.4]], [[13.7, 31.8, 4.2], [18.6, 11.4, 6.4]]
];
let strips = 0;
for (let i = 0; i + 1 < tent.length; i++) {
  const [A0, D0] = tent[i].map(p => P(...p)), [A1, D1] = tent[i + 1].map(p => P(...p)), chord = sub(D1, D0), n = Math.max(1, Math.round(len(chord) / (1.9 * K))), par = i > 1 && i < 8 ? 'cape' : 'body', back = i > 2 && i < 7, seen = i === 4 || i === 5;
  for (let k = 0; k < n; k++) {
    const s = strips++, t = (k + 0.5) / n, a = mid(A0, A1, t), b = mid(D0, D1, t), d = norm(sub(b, a)), end = add(b, scl(d, ((s * 7) % 4 - 1.5) * 0.25 * K)), w = len(chord) / n / K + 0.45;
    let nrm = norm(cross(chord, d)); if (dot(nrm, away(b)) < 0) nrm = scl(nrm, -1);
    const side = cross(d, nrm), q = (s % 2 ? 1 : -1) * 13 * Math.PI / 180, face = add(scl(nrm, Math.cos(q)), scl(side, Math.sin(q))), across = cross(d, face);
    // the black lining ends short of the hem, except behind the legs, where the art shows the hem black too
    const lining = back ? (p, m) => (p[1] < 25.5 * K ? inside(p, m) : 0) : (p, m) => (p[1] < 25.5 * K && dot(sub(end, p), d) > 1.4 * K && dot(m, face) < -0.9 ? { color: '#17100a', t: 1 } : 0);
    rod('cl' + s, par, a, end, [w, 0.7], wool([lining]), { ref: face });
    const c = Math.max(1, Math.round((w - 0.3) / 1.3)); for (let j = 0; j < c; j++) { const x = (j - (c - 1) / 2) * 1.3 * K, e = add(end, scl(across, x)); rod('tab' + s + '_' + j, par, add(e, scl(d, -0.4 * K)), add(e, scl(d, 0.85 * K)), [0.8, 0.62], wool(seen ? [inside] : []), { ref: face }); }
    if (s % 2) { const o = scl(face, 0.08 * K), x = scl(across, (s % 4 === 1 ? 0.22 : -0.2) * w * K); rod('crease' + s, par, add(add(add(a, scl(d, 1.5 * K)), o), x), add(add(add(end, scl(d, -0.5 * K)), o), x), [0.4, 0.8], crease, { ref: face }); }
  }
}

// ---------------------------------------------------------------- arms, folded away under the cloak
for (const [n, s, el, ha] of [['arm_l', P(8.2, 33.4, 0), P(7, 27.4, 0.4), P(6.8, 22.4, 1.6)], ['arm_r', P(18.2, 33.2, 0), P(19.6, 27, 0.4), P(20, 22, 1.6)]]) {
  m.joint(n, 'body', s);
  horn(n + '_up', n, [s, el], 2.2, 2, tunic, { parts: 2 }); horn(n + '_low', n, [el, ha], 1.9, 1.7, brass([20, 30]), { parts: 2 }); rod(n + '_cuff', n, mid(el, ha, 0.05), mid(el, ha, 0.3), [2.4, 2.4], brass([20, 30]));
  rod(n + '_hand', n, ha, add(ha, [0, -1.5 * K, 0]), [1.7, 1.5], tunic); for (let i = 0; i < 3; i++) rod(n + '_f' + i, n, add(ha, [(-0.55 + i * 0.55) * K, -1.3 * K, -0.3 * K]), add(ha, [(-0.55 + i * 0.55) * K, -2.6 * K, -0.6 * K]), [0.48, 0.6], tunic);
}

// ---------------------------------------------------------------- legs
const leg = (n, hip, knee, ankle, shoe, out) => {
  m.joint(n, 'body', hip); horn(n + '_th', n, [add(hip, [0, 0.8 * K, 0]), knee], [3.3, 3.5], [2.7, 2.9], trews, { parts: 4 });
  m.joint(n + '_low', n, knee);
  const low = n + '_low', mat = brass([0, 16]), d = norm(sub(ankle, knee)), f = norm(sub(out, scl(d, dot(out, d)))), sd = cross(d, f), L = len(sub(ankle, knee)) / K, at = (h, z = 0) => add(add(knee, scl(d, h * K)), scl(f, z * K));
  rod(low + '_kn', low, at(-0.6), at(2.6), [2.1, 2.1], trews, { ref: f });
  // greave: a calf that swells and narrows, filled; over the knee two overlapping plates close to the leg, each ending in a point
  lathe(low + '_gv', low, at(1), d, [[0, 1.45], [2.4, 1.5], [5.4, 1.2], [L - 1, 0.82]], 6, mat, { th: 0.8, ref: f, bias: 0.55 }); horn(low + '_core', low, [at(0.8), at(3.6), at(6.4), at(L)], 2.2, 1.35, mat, { parts: 6, ref: f });
  for (const [k, h, r] of [[0, -0.9, 1.75], [1, 1.4, 1.75]]) { lathe(low + '_pl' + k, low, at(h), d, [[0, r - 0.15], [1.7, r]], 6, mat, { th: 0.6, ref: f }); const c = at(h + 1.7, r - 0.3), g = norm(add(d, sd)); rod(low + '_tip' + k, low, sub(c, scl(g, 0.62 * K)), add(c, scl(g, 0.62 * K)), [1.24, 0.6], mat, { ref: f }); }
  // the shoe: slim, running into a sharp point that turns up; a round ankle with one seam
  horn(low + '_shoe', low, shoe, [1.8, 1.8], [0.25, 0.25], mat, { parts: 12, ref: up, ease: 1.5 }); horn(low + '_ank', low, [at(L - 0.6), add(shoe[1], [0, 0.1 * K, 0])], 1.75, 1.6, brass([0, 16], [p => (Math.abs(dot(sub(p, ankle), d) / K - 0.3) < 0.25 ? { color: '#5a4526', t: 0.8 } : 0)]), { parts: 2, ref: f });
};
leg('leg_l', P(10.8, 22.8, 0.2), P(8, 14.4, 1.6), P(6.6, 3.4, 0.4), [P(7.6, 1.1, -0.9), P(6.8, 1.1, 0.1), P(4.6, 0.95, 1.6), P(2.6, 1.3, 2.8), P(1, 3.2, 3.4)], [-0.45, 0, -0.9]);
leg('leg_r', P(13.5, 22.8, 0.2), P(16.6, 14, 1.6), P(20.6, 3, 0), [P(21.4, 1.1, -1.2), P(21, 1.1, -0.2), P(20, 0.95, 2.2), P(18.5, 1.1, 4.2), P(17.1, 2.3, 5.6)], [-0.1, 0, -1]);

module.exports = { magi_knight: m.done() };
