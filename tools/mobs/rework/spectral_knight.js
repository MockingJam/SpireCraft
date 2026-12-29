// Spectral Knight (Act 3, Glory, elite) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 48 px tall, 47 px wide:
//   1. a tall pointed-off hood of a helmet in dark sea green, turned to its right, with a dark see-through window and ONE upright glowing yellow eye
//      in it, bright bars beside the eye;
//   2. everything see-through: blue cloak, sea-green armour with bright turquoise edges, white bones;
//   3. one huge armoured arm (its left, on the right of the picture): round pauldron, ringed sleeve, funnel gauntlet, big fist;
//   4. the fist rests on a very broad notched sword, point down, wide guard, round pommel;
//   5. a blue cloak thrown over the other shoulder, folds running from the big shoulder down to the lower left, long torn tails behind;
//   6. under the cloak a bare skeleton arm, its long fingers across the belly; the leg on that side is bare bone too;
//   7. the other leg: three layers of ragged plates over the hip, a wrapped shin and foot; a double belt with a buckle.
// Bones the animation moves: body, cape (the torn tails), head, arm_l, arm_r, leg_l, leg_l_low, leg_r, leg_r_low. The sword arm is arm_r (x > 0).
const { model, solid, mottle3, stripe3, fade3, sub, add, scl, norm, cross, dot, len } = require('../sculpt');

// art coordinates -> model: the art shows it turned by YAW; u = across the picture, v = up, w = toward the viewer; K = finer pixels
const K = 1.25, YAW = 20, U0 = 20, C = Math.cos(YAW * Math.PI / 180), S = Math.sin(YAW * Math.PI / 180), T = [S, 0, -C], FRONT = [0, 0, -1];
const P = (u, v, w = 0) => [((u - U0) * C + w * S) * K, v * K, ((u - U0) * S - w * C) * K];
const m = model();
/** One bar from a to b, widths in art pixels (fractions allowed). */
const rod = (n, par, a, b, [w, d], mat, o = {}) => m.taper(n, par, [a, b], [w * K, d * K], [w * K, d * K], mat, { parts: 1, ref: T, ...o });
const horn = (n, par, pts, w0, w1, mat, o = {}) => { const k = v => (Array.isArray(v) ? v.map(x => x * K) : v * K); return m.taper(n, par, pts, k(w0), k(w1), mat, { ref: T, ...o }); };
/** A shell of N slabs round an axis; prof: [distance along the axis, radius] ... in art pixels; side: how much wider it is across than along `ref`; jag(i) makes a ragged end, hem: a shining line along each slab's end. */
const lathe = (n, par, at, dir, prof, N, mat, { th = 1, ref = FRONT, over = 0.1, side = 1, jag, hem } = {}) => {
  const y = norm(dir), e1 = norm(sub(ref, scl(y, dot(ref, y)))), e2 = scl(cross(y, e1), side), step = 2 * Math.PI / N;
  const pt = (h, r, g) => add(add(at, scl(y, h * K)), scl(add(scl(e1, Math.cos(g)), scl(e2, Math.sin(g))), r * K));
  for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < N; i++) {
    const [h0, r0] = prof[j], [h1, r1] = jag ? prof[j + 1].map((v, k) => v + jag(i) * (k ? 0.25 : 1)) : prof[j + 1], g = i * step, a = pt(h0, r0, g), b = pt(h1, r1, g), d = norm(sub(b, a)), rm = (0.7 * Math.max(r0, r1) + 0.3 * Math.min(r0, r1)) / Math.cos(step / 2), chord = sub(pt(0, rm, g + step / 2), pt(0, rm, g - step / 2));
    let nrm = norm(cross(chord, d)); if (dot(nrm, add(scl(e1, Math.cos(g)), scl(e2, Math.sin(g)))) < 0) nrm = scl(nrm, -1);
    const back = scl(nrm, -th * K / 2);
    rod(n + j + '_' + i, par, add(add(a, back), scl(d, -over * K)), add(add(b, back), scl(d, over * K)), [len(chord) / K, th], typeof mat === 'function' ? mat(j, i) : mat, { ref: nrm });
    if (hem && j + 2 === prof.length) rod(n + 'hem_' + i, par, add(b, scl(chord, -0.5)), add(b, scl(chord, 0.5)), [0.4, 0.5], hem, { ref: nrm });
  }
};
/** A flat piece whose outer face lies exactly between a and b (its end at b is exact, or with pinA the one at a), w wide and th thick in pixels: slabs beside each other are flush. */
const slab = (n, par, a, b, w, th, mat, nrm, pinA) => {
  const d = norm(sub(b, a)), W = Math.max(1, Math.ceil(w - 0.05)), g = Math.max(-0.42, (w - W) / 2), D = Math.max(1, Math.round(th - 2 * g)) + 2 * g, N = Math.max(1, Math.round(len(sub(b, a)) - 2 * g + 0.1)), c = add(add(pinA ? a : b, scl(d, (pinA ? 1 : -1) * (N / 2 + g))), scl(nrm, -D / 2));
  m.taper(n, par, [add(c, scl(d, -N / 2 - g)), add(c, scl(d, N / 2 + g))], [w, th], [w, th], mat, { parts: 1, ref: nrm });
};
const mix = (a, b, t) => add(scl(a, 1 - t), scl(b, t));
/** A plate between four corners (A0 A1 its upper edge, B0 B1 its lower one), in strips that follow both slanting sides; `heart` lies behind it. parts 0: as many as the slant needs. */
const quad = (n, par, A0, A1, B0, B1, th, mat, parts, heart, pinA, bias = 0.95) => {
  parts = parts || Math.min(3, Math.max(1, Math.ceil(Math.abs(len(sub(A1, A0)) - len(sub(B1, B0))) / 1.5)));
  for (let k = 0; k < parts; k++) {
    const [l0, r0, l1, r1] = [mix(A0, B0, k / parts), mix(A1, B1, k / parts), mix(A0, B0, (k + 1) / parts), mix(A1, B1, (k + 1) / parts)], a = mix(l0, r0, 0.5), b = mix(l1, r1, 0.5), e = norm(sub(r1, l1)), v = sub(b, a), h = sub(v, scl(e, dot(v, e))), d = norm(h), w0 = len(sub(r0, l0)), w1 = len(sub(r1, l1)), pin = pinA && !k;
    let nrm = norm(cross(e, d)); if (dot(nrm, sub(a, heart)) < 0) nrm = scl(nrm, -1);
    slab(n + '_' + k, par, sub(sub(b, h), scl(d, pin ? 0 : 0.3)), b, bias * Math.max(w0, w1) + (1 - bias) * Math.min(w0, w1), th, mat, nrm, pin);
  }
};
/** A smooth shell of N such plates round an axis; prof as in lathe(). */
const shell = (n, par, at, dir, prof, N, mat, { th = 1.2, ref = FRONT, side = 1 } = {}) => {
  const y = norm(dir), e1 = norm(sub(ref, scl(y, dot(ref, y)))), e2 = scl(cross(y, e1), side), f = 1 / Math.cos(Math.PI / N);
  const pt = (h, r, i) => { const g = (i - 0.5) * 2 * Math.PI / N; return add(add(at, scl(y, h * K)), scl(add(scl(e1, Math.cos(g)), scl(e2, Math.sin(g))), r * f * K)); };
  for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < N; i++) { const [h0, r0] = prof[j], [h1, r1] = prof[j + 1]; quad(n + j + '_' + i, par, pt(h0, r0, i), pt(h0, r0, i + 1), pt(h1, r1, i), pt(h1, r1, i + 1), th * K, mat, 0, add(at, scl(y, (h0 + h1) / 2 * K)), !j); }
};
/** A round plate: three boxes make a hexagon, four an octagon. */
const disc = (n, par, c, nrm, r, th, mat, k = 3, up = [0, 1, 0]) => {
  const d = norm(nrm), a = sub(c, scl(d, th * K / 2)), b = add(c, scl(d, th * K / 2)), u = norm(sub(up, scl(d, dot(up, d)))), s = cross(d, u);
  for (let i = 0; i < k; i++) { const g = Math.PI * i / k; rod(n + (i || ''), par, a, b, [r * 2 * Math.tan(Math.PI / 2 / k), r * 2], mat, { ref: add(scl(u, Math.cos(g)), scl(s, Math.sin(g))) }); }
};
const hexrod = (n, par, a, b, w, mat) => disc(n, par, scl(add(a, b), 0.5), sub(b, a), w / 2, len(sub(b, a)) / K, mat, 3, T);
/** Cloth or plates over a net of points: cols[i][j], j running down; one slab per mesh, its outside away from `heart`. */
const skin = (n, par, cols, mat, { th = 0.8, heart, closed, extra, wide = 0.55 } = {}) => {
  const N = cols.length - (closed ? 0 : 1);
  for (let i = 0; i < N; i++) for (let j = 0; j + 1 < cols[i].length; j++) {
    const q = cols[(i + 1) % cols.length], p = cols[i], mid = (a, b) => scl(add(a, b), 0.5), a = mid(p[j], q[j]), b = mid(p[j + 1], q[j + 1]), w0 = len(sub(p[j], q[j])), w1 = len(sub(p[j + 1], q[j + 1]));
    let nrm = norm(cross(add(sub(q[j], p[j]), sub(q[j + 1], p[j + 1])), sub(b, a))); if (dot(nrm, sub(mid(a, b), heart)) < 0) nrm = scl(nrm, -1);
    const d = norm(sub(b, a)), side = cross(d, nrm), g = add(sub(q[j], p[j]), sub(q[j + 1], p[j + 1])), w = Math.abs(dot(g, side)) / 2 / Math.max(w0 + w1, 1e-6) * 2 * (wide * Math.max(w0, w1) + (1 - wide) * Math.min(w0, w1));
    const m0 = typeof mat === 'function' ? mat(i, j) : mat; if (!m0) continue;
    rod(n + i + '_' + j, par, add(a, scl(d, -0.15 * K)), add(b, scl(d, 0.15 * K)), [w / K + 0.25, th], m0, { ref: nrm, ...(extra ? extra(i, j) : {}) });
  }
};
/** Teeth cut into the free end of a card. */
const torn = (seed, depth = 3) => (x, y, w, h) => h - 1 - y >= [0, 2, 1, 3, 1][((x >> 1) + seed) % 5] * depth / 3;

const EDGE = '#48f0c4';
const Y = v => v.map(k => k * K);
const armour = (y, paint = [], o = {}) => solid(o.ramp || ['#84fcdc', '#64f0ca', '#4adeb6', '#36c8a0'], { y: Y(y), grad: 1.4, start: 0.6, alpha: o.alpha || 225, paint: [mottle3(0.45, 5, 3), ...paint] });
const bright = solid(['#4be8c0', '#3fdcb4'], { y: Y([0, 48]), glow: true }), pale = solid(['#9cecf4', '#7fd4e0'], { y: Y([0, 24]), glow: true });   // the shining outlines
/** A thin shining hoop round a lathe. */
const hoop = (n, par, at, dir, h, r, N, o = {}) => lathe(n, par, at, dir, [[h - 0.22, r + 0.12], [h + 0.22, r + 0.12]], N, bright, { th: 0.5, over: 0, ...o });
const cloak = (ramp = ['#74dcea', '#5accdc', '#4abccc', '#3aaabc'], alpha = 245) => solid(ramp, { y: Y([16, 40]), grad: 1, start: 0.6, alpha, paint: [mottle3(0.35, 6, 7), fade3('#84d8e4', { at: p => p[1] / K, from: 28, to: 17, amount: 0.5 })] });
const bone = solid(['#ffffff', '#f6fbf9', '#e2ece8', '#c8d4d0'], { y: Y([3, 32]), grad: 0.6, start: 0.6, alpha: 240, paint: mottle3(0.4, 3, 5) });

// ---------------------------------------------------------------- torso, belts
const up = [0, 1, 0];
m.joint('body', null, P(20.4, 20));
const chestA = P(20.8, 21.5, 0), chestB = P(19.4, 35, 0);
lathe('chest', 'body', chestA, sub(chestB, chestA), [[0, 4.1], [6, 4.5], [11, 4.4], [14.5, 2.8]], 8, solid(['#bcdccc', '#a4c6b6', '#8cae9e', '#749686'], { y: Y([21, 36]), alpha: 205, paint: mottle3(0.5, 4, 2) }), { side: 1.2, th: 1.2 });
const BD = sub(P(-0.2, 1), P(0, 0)), beltAt = P(20.4, 17.2, 0);
const beltIn = p => { const h = dot(sub(p, beltAt), norm(BD)) / K; return Math.min(Math.abs(h - 0.1), Math.abs(h - 1.3), Math.abs(h - 3.6), Math.abs(h - 5.6)) < 0.33 ? { color: EDGE, t: 0.85 } : 0; };
lathe('belt', 'body', beltAt, BD, [[0, 4.6], [3.5, 4.6], [5.8, 5.2]], 8, armour([15, 25], [beltIn]), { side: 1.1, th: 1.2 });
hoop('belt_a', 'body', beltAt, BD, 1.3, 4.6, 8, { side: 1.1 }); hoop('belt_b', 'body', beltAt, BD, 5.7, 5.2, 8, { side: 1.1 });
rod('hips', 'body', P(20.2, 15.5), P(20.6, 22), [6.5, 5], armour([15, 25]), { ref: FRONT });
{ const c = P(19.6, 17.7, 4.8); for (const [i, a, b] of [[0, [-1.1, -0.7], [1.1, -0.45]], [1, [1.1, -0.45], [1, 0.8]], [2, [1, 0.8], [-1.2, 0.55]], [3, [-1.2, 0.55], [-1.1, -0.7]]]) rod('buckle' + i, 'body', add(c, sub(P(a[0], a[1]), P(0, 0))), add(c, sub(P(b[0], b[1]), P(0, 0))), [0.5, 0.6], bright, { ref: FRONT }); }

// ---------------------------------------------------------------- the cloak: strips of thin cloth that fan out from the knot by the pauldron
// one sheet of cloth in three parts that share their edges: the front, the side, the back; a rolled hem runs down its slanting edge, three soft folds sag from the knot
const drape = cloak(), deepCloth = cloak(['#62cede', '#50bccc', '#42aabc', '#369aac']);
const dF = (u, v) => 1.2 + 6 * Math.sqrt(Math.max(0.03, 1 - ((u - 11.5) / 10.4) ** 2)) * Math.min(1, Math.sqrt(Math.max(0.1, (41 - v) / 6)));
const sheet = (n, par, cols, mat, heart, th = 1, parts = 0) => { for (let i = 0; i + 1 < cols.length; i++) for (let j = 0; j + 1 < cols[i].length; j++) quad(n + i + '_' + j, par, cols[i][j], cols[i + 1][j], cols[i][j + 1], cols[i + 1][j + 1], th, mat, parts || (j ? 0 : 3), heart, false, 1.08); };
const inside = P(11.5, 27, -0.5), on3 = (u, v, o = 0) => P(u, v, dF(u, v) + o);
// the front: rows from the shoulder line down to the hem, [left end, right end]
const ROWS = [[[3, 33.8], [20.2, 39.2]], [[1.5, 28.8], [16.6, 28.8]], [[2.8, 23], [13.1, 23]], [[3.2, 17.6], [9.1, 17.5]]], frontC = [0, 0.24, 0.5, 0.76, 1].map(t => ROWS.map(([a, b]) => on3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)));
sheet('drape', 'body', frontC, drape, inside);
horn('drape_hem', 'body', [[20.8, 37.6], [19.4, 32.8], [16.4, 28.2], [12.9, 23.2], [9.8, 19.2], [7, 17.3], [3.4, 17.6]].map(([u, v]) => on3(u, v, 0.1)), [2.2, 1.2], [1.4, 1], drape, { parts: 12 });
const ridge = cloak(['#7ce4f4', '#62d4e6', '#52c4d6', '#42b2c6']);
[[[19.4, 38.2], [12, 34], [3.4, 31.6]], [[19.4, 37.6], [12.6, 31], [4.4, 25]], [[19.6, 36.8], [14, 29], [8, 19.4]]].forEach((q, i) => horn('fold' + i, 'body', q.flatMap(([u, v], k) => (k < 2 ? [[u, v], [(u + q[k + 1][0]) / 2 - 0.3, (v + q[k + 1][1]) / 2 - 0.4]] : [[u, v]])).map(([u, v]) => on3(u, v, -0.05)), [1.3, 1], [0.3, 0.7], ridge, { parts: 9 }));
const front = frontC[0], sideB = [[4, 34.5, -2.2], [2.2, 28.8, -3], [2.8, 23, -3.2], [3.4, 17.8, -3]].map(p => P(...p));
sheet('drape_side', 'body', [front, [[3.1, 34.3, 1], [1.3, 28.8, 0.7], [2.2, 23, 0.6], [3, 17.6, 0.8]].map(p => P(...p)), sideB], drape, inside);
const back = [sideB, ...[[[8.4, 35.6, -3.9], [7.8, 28.8, -5.6], [7.7, 23, -5.9], [7.7, 17.4, -6]], [[13.4, 36.3, -4.7], [13.4, 28.8, -6.5], [13.4, 23, -6.8], [13.4, 17.7, -6.9]], [[18.3, 36.6, -4], [18.9, 28.8, -5.5], [19, 23, -5.8], [19, 17.4, -5.9]], [[22, 36.4, -2], [23.4, 28.8, -3.3], [23.5, 23, -3.6], [23.5, 18, -3.7]]].map(q => q.map(p => P(...p)))];
sheet('back', 'body', back, drape, inside);
// the shoulder: from the upper edge of the front over to the back
sheet('drape_top', 'body', [0, 1, 2, 3].map(i => [on3(...[[3, 33.8], [8.6, 35.5], [14.2, 37.3], [20.2, 39.2]][i]), P(...[[3.6, 34.9, 0.8], [8.8, 37.4, 0.8], [14, 38.6, 0.4], [19.8, 39.7, -0.6]][i]), back[i][0]]), drape, P(11.5, 31, 0));
horn('scarf', 'body', [P(8.6, 36.6, 3.6), P(13.4, 34.8, 6), P(18, 36.6, 5), P(20.4, 38.6, 1.8), P(20.6, 38.2, -2)], [1.4, 1.2], [2.3, 2], deepCloth, { parts: 8 });
// the torn tails behind: one long point, one broad strip with a notched end, and a pale veil
m.joint('cape', 'body', P(13, 34, -5));
const tail = cloak(['#58ccdc', '#46bccc', '#38acbc', '#2c9cac']), veil = solid(['#86bcc8', '#78aeba'], { alpha: 90 }), behind = P(11, 16, 0);
rod('cape_top', 'cape', P(11, 33, -5), P(8.4, 19, -5.2), [6.6, 0.8], tail);
horn('tail_a', 'cape', [P(5.6, 20.5, -3.6), P(4.6, 13.6, -4), P(0.3, 5, -4.6)], [4.4, 0.8], [0.3, 0.4], tail, { parts: 12 });
sheet('tail_b', 'cape', [[P(6, 21, -4.8), P(6.4, 13, -5.4), P(7, 7.1, -5.7)], [P(11, 21, -5.4), P(10.3, 13, -6), P(9.3, 7.5, -6)]], tail, behind);
horn('tail_c', 'cape', [P(6.6, 14.6, -5), P(6.1, 12, -5.2), P(5.4, 9.3, -5.3)], [2.6, 0.8], [0.4, 0.4], tail, { parts: 5 });
sheet('veil', 'cape', [[P(10.6, 22, -5.6), P(10.6, 11, -6)], [P(15.2, 22, -6), P(14.8, 10.6, -6.5)], [P(20, 22, -5.4), P(19.2, 11.4, -5.8)]], veil, behind, 0.6, 1);

// ---------------------------------------------------------------- the helmet, turned further to its right than the body
const HY = 42 * Math.PI / 180, HF = [-(Math.sin(HY) * C - Math.cos(HY) * S), 0, -(Math.sin(HY) * S + Math.cos(HY) * C)], HR = [-HF[2], 0, HF[0]];   // where the face looks; its left
const HC = P(14, 0, 0.6), H = (r, f, v) => add([HC[0], v * K, HC[2]], add(scl(HR, r * K), scl(HF, f * K)));
m.joint('head', 'body', H(0, 0, 36.6));
const hood = solid(['#5ae8c4', '#46d2ac', '#38b896', '#2c9e80', '#24866c'], { y: Y([34, 48]), grad: 1.2, start: 0.6, alpha: 235, paint: [mottle3(0.5, 3, 4), fade3('#58e0bc', { at: p => p[1] / K, from: 39.5, to: 35, amount: 0.7 })] });
// rows: [height, half width, half depth, how far the middle lies to the front]: a hood that leans forward, its back one long slope, the chin pointing down and forward
const rows = [[48.2, 1.8, 1.9, 1.2], [44, 2.5, 2.5, 0.5], [40, 3.1, 3.3, -0.6], [38.2, 3.6, 3.7, -0.7], [36.3, 4, 4, -0.2], [34.6, 2.9, 3, 0.7]], cut = 0.52;
const oct = [[0.8, 1], [1, 0.7], [1, -cut], [cut, -1], [-cut, -1], [-1, -cut], [-1, 0.7], [-0.8, 1]], hp = (i, j) => { const [v, a, b, z] = rows[j], [r, f] = oct[i]; return H(r * a, f * b + z, v); };
skin('hood', 'head', oct.map((o, i) => rows.map((q, j) => hp(i, j))), (i, j) => (((i === 7 || i === 0 || i === 6) && (j === 1 || j === 2)) || (i === 1 && j === 1) ? null : hood), { th: 0.9, heart: H(0, 0, 42), closed: true });
rod('hood_top', 'head', H(0, -0.8, 48.2), H(0, 3, 48.2), [2.8, 0.7], hood, { ref: up }); rod('hood_top2', 'head', H(-1.6, 1.3, 48.15), H(1.6, 1.3, 48.15), [2.6, 0.7], hood, { ref: up });
// the opening: dark see-through green, bright bars across it, the eye like a fat glowing drop
const dusk = solid(['#4c9c8a', '#3f8a78', '#337868'], { y: Y([37, 45]), alpha: 225 }), eye = solid(['#f0e640', '#f8f052', '#fdf67a'], { y: Y([40.4, 44]), glow: true, start: 0, grad: 2 }), hot = solid(['#fffde0', '#fffbd0'], { glow: true });
rod('inner', 'head', H(0, -0.6, 36.6), H(0, 0.6, 45), [4.2, 4.2], dusk, { ref: HF }); rod('gorget_in', 'head', H(0, 0.1, 35), H(0, -0.4, 37.9), [5.8, 5.8], hood, { ref: HF });
const row = v => { let j = 0; while (j < rows.length - 2 && rows[j + 1][0] > v) j++; const t = (rows[j][0] - v) / (rows[j][0] - rows[j + 1][0]); return [1, 2, 3].map(k => rows[j][k] * (1 - t) + rows[j + 1][k] * t); };
const onF = (r, v, o = 0) => { const [, b, z] = row(v); return H(r, b + z + o - 0.25, v); }, onS = (f, v, o = 0) => { const [a, , z] = row(v); return H(a + o - 0.25, f + z, v); };
horn('eye', 'head', [onF(0.5, 41.4, 0.4), onF(0.2, 42.7, 0.4), onF(-0.4, 44.1, 0.3)], [2.3, 0.6], [0.3, 0.5], eye, { parts: 10, ref: HF, ease: 0.85 }); horn('eye_low', 'head', [onF(0.48, 41.6, 0.4), onF(0.65, 40.3, 0.4)], [2.3, 0.6], [1, 0.5], eye, { parts: 4, ref: HF }); horn('eye_hot', 'head', [onF(0.42, 42.3, 0.66), onF(0.62, 40.7, 0.66)], [1.3, 0.5], [1, 0.4], hot, { parts: 2, ref: HF });
for (const [i, a, b, w] of [[0, [-2, 44], [-1.6, 40.9], 0.6], [1, [1.8, 44], [2.1, 38.3], 0.6], [2, [-1.6, 37.6], [-1.6, 39.4], 0.65], [3, [0.7, 37.6], [0.7, 39.1], 0.65], [4, [-2.1, 44.1], [2.1, 44.1], 0.45], [5, [-3, 38.1], [3, 38.1], 0.45]]) rod('bar' + i, 'head', onF(...a), onF(...b), [w, 0.5], bright, { ref: HF });
for (const [i, a, b, w] of [[0, [1.5, 44], [1.5, 39.8], 0.55], [1, [-0.1, 43.6], [0, 39.6], 0.55], [2, [0.75, 41.2], [0.8, 39], 0.45], [3, [1.7, 44.1], [-1.2, 44.1], 0.4], [4, [2.2, 39.9], [-1.6, 39.9], 0.4]]) rod('side_bar' + i, 'head', onS(...a), onS(...b), [w, 0.5], bright, { ref: HR });
// the shining outline of the hood, on its outer corners
const ho = (i, j) => { const [v, a, b, z] = rows[j], [r, f] = oct[i]; return H(r * a + Math.sign(r) * 0.42, f * b + z + Math.sign(f) * 0.42, v); };
for (const [n, i, j0, j1] of [['f', 7, 0, 1], ['g', 0, 0, 1], ['b', 2, 0, 4], ['c', 5, 0, 4]]) for (let j = j0; j < j1; j++) rod('edge_' + n + j, 'head', ho(i, j), ho(i, j + 1), [0.35, 0.35], bright, { ref: HF });
for (const i of [5, 6, 7, 0, 1]) rod('edge_h' + i, 'head', ho(i, 5), ho((i + 1) % 8, 5), [0.35, 0.35], bright);

// ---------------------------------------------------------------- the sword arm (x > 0, on the right of the picture)
m.joint('arm_r', 'body', P(25, 36.4, 2.4));
// the pauldron: a rounded cap that leans toward the head, its rim rising in front; one smooth sleeve comes out under it; funnel cuff
const PD = add(sub(P(-0.1, 1), P(0, 0)), scl(T, -0.22 * K)), pdAt = P(25.3, 34.4, 2.6), padH = p => dot(sub(p, pdAt), norm(PD)) / K;
const pad = armour([32, 41], [p => (Math.abs(padH(p) - 3.6) < 0.35 ? { color: EDGE, t: 0.6 } : 0)], { alpha: 235 });
shell('pauldron', 'arm_r', pdAt, PD, [[0, 5.1], [3.4, 5], [5, 4.1], [5.9, 2.4]], 8, pad, { th: 1.1 }); disc('pauldron_top', 'arm_r', add(pdAt, scl(norm(PD), 5.6 * K)), PD, 2.4, 0.8, pad, 4, FRONT);
hoop('pad_a', 'arm_r', pdAt, PD, 0.1, 5.1, 8);
const sA = P(25.2, 35, 2.6), sB = P(32, 28.1, 4), sd = norm(sub(sB, sA)), sleeve = armour([26, 37], [stripe3('#a4ecdc', { at: p => dot(sub(p, sA), sd) + 0.5 * K, period: 2.4 * K, width: 0.9, soft: 1.4, amount: 0.5 })], { alpha: 230 });
shell('sleeve', 'arm_r', sA, sd, [[0, 4.3], [3, 4.5], [6, 4.2], [9.2, 3.7]], 8, sleeve, { th: 1.1, ref: T });
const gA = P(30.7, 28.8, 3.8), gB = P(37.5, 25.6, 5), gd = norm(sub(gB, gA)), cuffP = armour([23, 32], [], { alpha: 230 });
shell('cuff', 'arm_r', gA, gd, [[0, 3.9], [3.6, 3], [7.3, 2.1]], 8, cuffP, { th: 1, ref: T }); hoop('cuff_a', 'arm_r', gA, gd, 0.1, 3.9, 8, { ref: T }); hoop('cuff_b', 'arm_r', gA, gd, 1.5, 3.55, 8, { ref: T }); disc('cuff_in', 'arm_r', add(gA, scl(gd, 0.9 * K)), gd, 3.2, 0.8, cuffP, 3, T);
const fistM = armour([21, 29], [], { ramp: ['#8cfadc', '#70e6c6', '#5ad0b0', '#48b89a'], alpha: 235 });
rod('palm', 'arm_r', P(38.4, 27.4, 5), P(39, 22.6, 5), [4, 3], fistM);
for (let i = 0; i < 4; i++) { const y = 27.2 - i * 1.4, x = i * 0.12; horn('finger' + i, 'arm_r', [P(37.6 + x, y - 0.3, 6.6), P(39.6 + x, y + 0.1, 7.6), P(41.6 + x - (i === 0 ? 0.5 : 0), y + 0.2, 6.6), P(41.7 + x - (i === 0 ? 0.5 : 0), y, 4.6)], 1.55, 1.4, fistM, { parts: 3 }); if (i) rod('knuckle' + i, 'arm_r', P(37.6 + x, y + 0.5, 7.7), P(41.2 + x, y + 0.85, 8.2), [0.32, 0.6], bright); }
// the sword, point down
const blueS = (paint = []) => solid(['#4a9cb0', '#5eaabc', '#82bfcc', '#acd8e0'], { y: Y([0, 24]), grad: 3, start: 0, alpha: 225, glow: true, paint: [mottle3(0.4, 5, 8), ...paint] });   // the ghostly blade shines, paler toward the point
const hilt = solid(['#4aa9c2', '#3d98b4', '#33839c'], { y: Y([20, 31]), alpha: 235 });
rod('weapon', 'arm_r', P(38.5, 28.6, 5), P(40.1, 21.6, 5), [1.7, 1.7], hilt); disc('pommel', 'arm_r', P(38.3, 29.3, 5), T, 1.7, 1.9, hilt, 4); disc('pommel_b', 'arm_r', P(38.3, 29.3, 5), up, 1.6, 2, hilt, 4, FRONT); rod('pommel_ring', 'arm_r', P(37, 27.8, 5), P(39.8, 28.2, 5), [0.8, 2], hilt);
rod('guard', 'arm_r', P(35.7, 21.3, 5), P(43.5, 23.2, 5), [1.6, 2.6], hilt);
const B0 = P(40.4, 22, 5), B1 = P(44.6, 2.4, 5), bd = norm(sub(B1, B0)), bx = norm(sub(P(1, 0), scl(bd, dot(P(1, 0), bd)))), across = sub(P(1, 0), P(0, 0)), cr = norm(sub(across, scl(bd, dot(across, bd))));
const on = (a, h) => add(add(B0, scl(bd, h * K)), scl(cr, a * K));
const steel = blueS();
rod('blade_a', 'arm_r', on(-1.05, 0), on(-0.85, 18.2), [3.4, 1.2], steel);
rod('blade_b0', 'arm_r', on(1.45, 0), on(1.4, 6.6), [2.3, 1], steel); rod('blade_b1', 'arm_r', on(1.55, 7.4), on(1.5, 14.2), [2.5, 1], steel); rod('blade_b2', 'arm_r', on(1.4, 15), on(1.35, 20.2), [2.1, 1], steel); rod('blade_core', 'arm_r', on(0.7, 0.2), on(0.6, 19), [2, 0.9], steel);
rod('blade_tip', 'arm_r', on(-2.1, 17), on(1.6, 21), [2.4, 1.1], steel); rod('blade_tip2', 'arm_r', on(0.9, 17.8), on(1.8, 21.8), [1.4, 1], steel);
[[[-2.75, 0.2], [-2.55, 17.2]], [[-2.55, 17.2], [1.4, 21.4]], [[-0.1, 0.4], [0.3, 19.4]], [[2.6, 0.2], [2.5, 6.6]], [[2.75, 7.4], [2.7, 14.2]], [[2.4, 15], [2.3, 21]]].forEach(([a, b], i) => rod('blade_line' + i, 'arm_r', on(...a), on(...b), [0.36, 1.4], pale));

// ---------------------------------------------------------------- the skeleton arm, under the cloak and out of it
m.joint('arm_l', 'body', P(7.8, 32, 0.5));
const el = P(10.4, 23.4, 4.6), wr = P(15.8, 16.9, 8);
rod('collarbone', 'arm_l', P(7.8, 32.4, 0.5), P(16.4, 33.6, 0.3), [1.1, 1.1], bone); disc('ball_l', 'arm_l', P(7.8, 32, 0.5), T, 1.2, 2, bone, 3); horn('humerus', 'arm_l', [P(7.8, 31.6, 0.6), el], 1.5, 1.3, bone, { parts: 3 }); disc('elbow_l', 'arm_l', el, T, 1.15, 1.8, bone, 3);
horn('ulna', 'arm_l', [add(el, P(U0 - 0.5, -0.3)), P(10.8 + 4.6, 16.9, 7.9)], 0.95, 0.8, bone, { parts: 2 }); horn('radius', 'arm_l', [add(el, P(U0 + 0.7, 0.3)), P(16.4, 17.6, 8)], 0.95, 0.8, bone, { parts: 2 });
rod('wrist_l', 'arm_l', P(15.2, 17.6, 8), P(17.4, 15.7, 8.2), [2.2, 1], bone);
for (const [i, a, b, c] of [[0, [17.4, 16.6, 8.2], [19.2, 15.8, 8.6], [21, 15.1, 8.2]], [1, [17.4, 16, 8.4], [19.4, 14.5, 9], [21.5, 13.1, 8.6]], [2, [17.2, 15.6, 8.4], [19.2, 13.7, 9], [21.6, 12.1, 8.6]], [3, [16.8, 15.3, 8.2], [18.9, 13, 8.8], [21.4, 11.1, 8.4]], [4, [15.6, 17.2, 8.6], [16.8, 15.2, 9.6], [17.4, 13.8, 9.6]]]) horn('fing_l' + i, 'arm_l', [P(...a), P(...b), P(...c)], 0.8, 0.4, bone, { parts: 4 });

// ---------------------------------------------------------------- legs: bare bone (x < 0), wrapped (x > 0)
m.joint('leg_l', 'body', P(16.8, 16.8, 0.4));
const kn = P(12.9, 13.7, 2.4), an = P(13.5, 7, 1.4);
horn('femur', 'leg_l', [P(17, 16.6, 0.4), P(14.4, 15.6, 1.6), kn], 1.7, 1.5, bone, { parts: 4 });
m.joint('leg_l_low', 'leg_l', kn);
disc('knee_l', 'leg_l_low', add(kn, [0, -0.1 * K, 0]), T, 1.15, 2, bone, 3); rod('knee_l_x', 'leg_l_low', P(12, 13.4, 2.6), P(14, 13.5, 2.2), [1.1, 1.5], bone);
horn('tibia', 'leg_l_low', [P(13.1, 13.4, 2.2), P(13.2, 10, 1.9), P(13.6, 7, 1.4)], 1.5, 1.35, bone, { parts: 3 }); horn('fibula', 'leg_l_low', [P(13.9, 13, 1.2), P(14.3, 7.4, 0.6)], 0.6, 0.6, bone, { parts: 1 });
disc('ankle_l', 'leg_l_low', an, T, 1.15, 1.9, bone, 3); horn('heel_l', 'leg_l_low', [P(13.6, 6.8, 1.2), P(14.4, 5.6, 0.4)], 1.7, 1.3, bone, { parts: 2 });
for (let i = 0; i < 4; i++) horn('toe_l' + i, 'leg_l_low', [P(13.6, 6.4, 0.6 + i * 0.55), P(11.6, 5.6, 1.2 + i * 0.95), P(9.9 + i * 0.25, 4.2, 1.4 + i * 1.15)], 1.05, 0.7, bone, { parts: 3 });

m.joint('leg_r', 'body', P(23, 18, 0.6));
const LD = sub(P(0.3, -1), P(0, 0)), LA = P(22.2, 19.6, 0.6);
// three layers of torn plates: every lower edge slants from a long point to a short one, a thin bright line follows it
{
  const y = norm(LD), e1 = norm(sub(T, scl(y, dot(T, y)))), e2 = cross(y, e1), N = 8, heart = add(LA, scl(y, 4 * K));   // e1 toward the viewer, the plates start at the right of the picture
  const s = dot(e2, P(1, 0)) - dot(e2, P(0, 0)) < 0 ? -1 : 1, pt = (h, r, g) => add(add(LA, scl(y, h * K)), scl(add(scl(e1, Math.cos(g)), scl(e2, s * Math.sin(g))), r * K));
  // [upper end, radius there, how it widens, how far down the N corners of the hem hang: corner 0 in front, then to the right of the picture]
  [[0, 3.9, 0.26, [3.4, 4.4, 3.4, 4.5, 3.6, 4.4, 3.4, 4.6]], [2.9, 4.2, 0.24, [6.8, 5.8, 6.9, 5.8, 6.8, 5.8, 6.9, 5.9]], [5.4, 4.5, 0.24, [8.1, 9.2, 8.6, 9.7, 8.4, 9.2, 8.2, 9.3]]].forEach(([h0, r0, k0, hem], l) => hem.forEach((h, i) => {
    const g = k => (k - 0.35 + l * 0.2) * 2 * Math.PI / N, q = hem[(i + 1) % N], at = (H, k) => pt(H, r0 + (H - h0) * k0, g(k)), B = [at(h, i), at(q, i + 1)], e = norm(sub(B[1], B[0]));
    const mat = armour([10, 21], [p => { const v = sub(p, B[0]); return len(sub(v, scl(e, dot(v, e)))) < 0.62 ? { color: EDGE, t: 0.95 } : 0; }], { alpha: 225 });
    quad('tasset' + l + '_' + i, 'leg_r', pt(h0, r0, g(i)), pt(h0, r0, g(i + 1)), ...B, 1, mat, 3, heart, false, 1);
  }));
}
const wrapM = (a, b) => { const d = norm(sub(b, a)); return armour([2, 13], [stripe3(EDGE, { at: p => dot(sub(p, a), d), period: 2, width: 1, soft: 0.1, amount: 0.95 })], { ramp: ['#a4e4d4', '#92d2c2', '#82c0b0', '#72ae9e'], alpha: 235 }); };
const k2 = P(24.4, 11.8, 1.6), a2 = P(27.4, 6, 1.6), toe = P(26.9, 3.1, 4.4);
hexrod('thigh_r', 'leg_r', P(23.2, 17.5, 0.6), k2, 4.6, armour([10, 21]));
m.joint('leg_r_low', 'leg_r', k2);
shell('shin_r', 'leg_r_low', add(k2, scl(norm(sub(k2, a2)), 0.8 * K)), sub(a2, k2), [[0, 1.9], [7.2, 1.45]], 6, wrapM(k2, a2), { th: 1, ref: T });
horn('foot_r', 'leg_r_low', [P(27.9, 6.8, 0.8), P(28, 5.2, 1.8), P(27.6, 3.9, 2.8), P(27, 2.7, 3.6)], [2.9, 2.6], [1.3, 1.1], wrapM(P(28, 6.8, 1), P(27, 2.7, 2.6)), { parts: 6, ease: 1.4 });

module.exports = { spectral_knight: m.done({ render: 'translucent' }) };
