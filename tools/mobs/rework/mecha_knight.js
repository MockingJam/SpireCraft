// Mecha Knight (Act 3, Glory, elite) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 64 px tall, 65 px wide:
//   1. a brass bowl of a torso (18 px wide, tipped forward, open at the top, dark inside) with a grey steel band round its middle;
//   2. a green glass jar (6.5 px wide, 8 high) standing in it: steel collar, black cap, and in the jar a goblin with two pointed ears,
//      a pale mask with two slits and a jagged mouth;
//   3. a square brass housing on the belly with a glowing cyan ball in it; two small cyan lamps on the chest;
//   4. two huge barrel pauldrons, as high as the jar's middle, with one seam round them and stitches;
//   5. thin grey corrugated hoses for upper arms, thighs, shins and waist, joined by brass axles with round bolted discs;
//   6. a very wide stance, three flaring plates over each thigh, long pointed brass shoes turned out;
//   7. a steel sword (32 px of blade, 3.5 wide) held upright in the hand on the left of the picture; the other hand hangs, three claws;
//   8. thin blue and teal cables looping from the shoulders to the elbows.
// Bones the animation moves: body, head, arm_l, arm_r, leg_l, leg_l_low, leg_r, leg_r_low. The sword is in its right hand, on the
// left of the picture, so here _r is x < 0 (the strike swings arm_r).
const { model, solid, mottle3, stripe3, fade3, sub, add, scl, norm, cross, dot, len } = require('../sculpt');

// art coordinates -> model: the art shows it turned by YAW; u = across the picture, v = up, w = toward the viewer; K = finer pixels
const K = 1.25, YAW = 13, U0 = 35.3, C = Math.cos(YAW * Math.PI / 180), S = Math.sin(YAW * Math.PI / 180), T = [S, 0, -C];
const P = (u, v, w = 0) => [((u - U0) * C + w * S) * K, v * K, ((u - U0) * S - w * C) * K];
const m = model();
/** One bar from a to b, widths in art pixels (fractions allowed). */
const rod = (n, par, a, b, [w, d], mat, o = {}) => m.taper(n, par, [a, b], [w * K, d * K], [w * K, d * K], mat, { parts: 1, ref: T, ...o });
const horn = (n, par, pts, w0, w1, mat, o = {}) => { const k = v => (Array.isArray(v) ? v.map(x => x * K) : v * K); return m.taper(n, par, pts, k(w0), k(w1), mat, { ref: T, ...o }); };
/** A shell of N slabs round an axis; prof: [distance along the axis, radius] ... in art pixels; bias: 1 = slabs as wide as the wide end of a row, 0 = as the narrow one. */
const lathe = (n, par, at, dir, prof, N, mat, { th = 1.2, ref = [0, 0, -1], over = 0.15, bias = 0.7 } = {}) => {
  const y = norm(dir), e1 = norm(sub(ref, scl(y, dot(ref, y)))), e2 = cross(y, e1), step = 2 * Math.PI / N;
  const pt = (h, r, g) => add(add(at, scl(y, h * K)), scl(add(scl(e1, Math.cos(g)), scl(e2, Math.sin(g))), r * K));
  for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < N; i++) {
    const [h0, r0] = prof[j], [h1, r1] = prof[j + 1], g = i * step, a = pt(h0, r0, g), b = pt(h1, r1, g), d = norm(sub(b, a)), out = add(scl(e1, Math.cos(g)), scl(e2, Math.sin(g)));
    const nrm = norm(sub(out, scl(d, dot(out, d)))), back = scl(nrm, -th * K / 2), w = 2 * Math.tan(step / 2) * (bias * Math.max(r0, r1) + (1 - bias) * Math.min(r0, r1));
    rod(n + j + '_' + i, par, add(add(a, back), scl(d, -over * K)), add(add(b, back), scl(d, over * K)), [w, th], typeof mat === 'function' ? mat(j, i) : mat, { ref: nrm });
  }
};
/** A round hose or cuff: a six-sided pipe from a to b. */
const tube = (n, par, a, b, w0, w1, mat, N = 6) => lathe(n, par, a, sub(b, a), [[0, w0 / 2], [len(sub(b, a)) / K, w1 / 2]], N, mat, { th: Math.min(w0, w1) * 0.42, ref: T });
/** A round plate: three boxes make a hexagon, four an octagon. */
const disc = (n, par, c, nrm, r, th, mat, k = 3, up = [0, 1, 0]) => {
  const d = norm(nrm), a = sub(c, scl(d, th * K / 2)), b = add(c, scl(d, th * K / 2)), u = norm(sub(up, scl(d, dot(up, d)))), s = cross(d, u);
  for (let i = 0; i < k; i++) { const g = Math.PI * i / k; rod(n + (i || ''), par, a, b, [r * 2 * Math.tan(Math.PI / 2 / k), r * 2], mat, { ref: add(scl(u, Math.cos(g)), scl(s, Math.sin(g))) }); }
};
/** Dark seams round an axis at the given distances. */
const seams = (at, dir, list, color = '#6d5227', t = 0.75, half = 0.4) => { const y = norm(dir); return p => { const h = dot(sub(p, at), y) / K; return list.some(v => Math.abs(h - v) < half) ? { color, t } : 0; }; };

const BR = ['#f6d68e', '#e4c176', '#cfa962', '#b08b4a', '#8a6b36'];
const brass = (paint = [], y = [0, 64], o = {}) => solid(BR, { y: y.map(v => v * K), grad: 2, start: 0.3, paint: [mottle3(0.4, 5, 3), ...paint], ...o });
const hose = (a, b, o = {}) => { const d = norm(sub(b, a)); return solid(o.ramp || ['#b4b4b7', '#9e9ea1', '#868689', '#707074'], { y: o.y || [0, 40 * K], grad: 1.2, start: 0.8, paint: [mottle3(0.25, 4, 2), stripe3('#3f3f42', { at: p => dot(sub(p, a), d), period: 2.5, width: 0.5, soft: 0.6, amount: o.amount || 0.4 })] }); };
const bolt = solid(['#5a4420', '#45341a']), dark = solid(['#4a3818', '#382a12', '#2a1f0d'], { y: [40 * K, 48 * K] });
const cyan = solid(['#1cb6cc'], { glow: true, paint: p => { const r = Math.hypot(p[0] - CT[0] + 0.4, p[1] - 34.6 * K) / K; return { color: '#9afcff', t: Math.max(0, Math.min(1, 1.25 - r * 0.62)) }; } }), lamp = solid(['#58c8d4', '#3aa9b8'], { glow: true });

// ---------------------------------------------------------------- torso: a bowl tipped forward
m.joint('body', null, P(35.8, 28));
const TILT = 0.18, AX = [0, Math.cos(TILT), -Math.sin(TILT)], CT = P(35.4, 39), at = (h, r, g) => { const q = g * Math.PI / 180, f = [0, -Math.sin(TILT), -Math.cos(TILT)]; return add(add(CT, scl(AX, h * K)), scl(add(scl(f, Math.cos(q)), [Math.sin(q), 0, 0]), r * K)); };
const chest = paint => solid(['#f4dba4', '#e8ca8e', '#d8b678', '#be9b60', '#9a7b49'], { y: [34 * K, 46 * K], grad: 1.6, start: 0.35, paint: [mottle3(0.35, 5, 4), ...paint, (p, n) => { const q = sub(p, CT), h = dot(q, AX), out = sub(q, scl(AX, h)); return h > 1.6 * K && dot(out, n) < -0.5 * len(out) ? { color: '#5a431c', t: 0.9 } : 0; }] });
const panel = p => (p[2] < -3 * K && Math.abs(Math.abs(p[0] - CT[0]) - 3.1 * K) < 0.5 ? { color: '#957644', t: 0.7 } : 0);
const steelBand = solid(['#e2e2e4', '#d0d0d3', '#bcbcc0', '#a4a4a8'], { y: [33 * K, 41 * K], paint: [mottle3(0.35, 4, 6), seams(CT, AX, [-3.3, -0.1], '#66666a', 0.75, 0.3)] });
const upper = chest([panel, seams(CT, AX, [2.9], '#9a7b48', 0.6, 0.3)]), lower = solid(['#ffd38a', '#fcc67c', '#f0b66c', '#dca45c'], { y: [29 * K, 36 * K], grad: 1, start: 0.3, paint: mottle3(0.5, 4, 4) });
lathe('bowl', 'body', CT, AX, [[-3.3, 8.8], [-0.1, 8.9], [2.9, 8.3], [4, 7.4]], 10, j => [steelBand, upper, upper][j], { th: 1.5 });
// the round belly under the band stands upright (faces that look down go dark), only its last part closes
const CB = add(CT, [0, -1.6 * K, 0.35 * K]), DOWN = [0, -1, 0];
lathe('belly', 'body', CB, DOWN, [[0, 8.2], [5.2, 7.6], [6.9, 5.2]], 10, lower, { th: 1.3 }); disc('belly_core', 'body', add(CB, [0, -3.4 * K, 0]), DOWN, 7.1, 3.4, lower, 4, [0, 0, 1]); disc('belly_bot', 'body', add(CB, [0, -5.9 * K, 0]), DOWN, 5.2, 1.8, lower, 4, [0, 0, 1]);
disc('bowl_in', 'body', add(CT, scl(AX, 1.6 * K)), AX, 7.2, 0.9, dark, 4, [0, 0, 1]);
for (const [s, g] of [['l', 35], ['r', -35]]) { const c = at(2.3, 8.3, g), nn = add(norm(sub(c, at(2.3, 0, g))), scl(AX, 0.2)); disc('lamp_ring_' + s, 'body', c, nn, 1.05, 0.7, brass([], [20, 60]), 4); disc('lamp_' + s, 'body', c, nn, 0.68, 1.1, lamp, 4); }
// the housing with the glowing ball
const HB = [CT[0], 34.3 * K, -8.4 * K], hs = K, box = (n, x, y, z, w, h, d, mat) => rod(n, 'body', [HB[0] + x * hs, HB[1] + (y - h / 2) * hs, HB[2] - z * hs], [HB[0] + x * hs, HB[1] + (y + h / 2) * hs, HB[2] - z * hs], [w, d], mat, { ref: [0, 0, -1] });
const house = solid(['#f6dda6', '#e4c68a', '#cba96c', '#a68453'], { y: [30 * K, 38 * K], paint: mottle3(0.3, 3, 7) });
box('hb_l', -2.8, 0, 0, 0.8, 6.4, 4.4, house); box('hb_r', 2.8, 0, 0, 0.8, 6.4, 4.4, house); box('hb_t', 0, 2.8, 0, 5.2, 0.8, 4.4, house); box('hb_b', 0, -2.8, 0, 5.2, 0.8, 4.4, house);
box('hb_in', 0, 0, -1.2, 5.2, 5.2, 1.2, dark);
m.tilt('hb_roof', 'body', [HB[0], HB[1] + 3.9 * K, HB[2] - 0.2 * K], [7, 2, 5], [30, 0, 0], house);
disc('core', 'body', [HB[0], HB[1], HB[2] - 0.8 * K], [0, 0, -1], 1.9, 1.6, cyan, 4); disc('core_f', 'body', [HB[0], HB[1], HB[2] - 1 * K], [0, 0, -1], 1.35, 2.2, cyan, 4);
const wire = solid(['#4f545c', '#3d4148']);
for (const [i, x, y] of [[0, -2.1, 1.7], [1, 2.1, 1.7], [2, 2.1, -1.5], [3, -2.1, -1.5]]) rod('wire' + i, 'body', [HB[0] + x * K * 0.45, HB[1] + y * K * 0.5, HB[2] - 0.8 * K], [HB[0] + x * K, HB[1] + y * K, HB[2] - 0.6 * K], [0.55, 0.55], wire);
// the waist (ribs in a V, one seam down the middle), the pelvis, two hoses behind
const WX = P(35.8, 0)[0], ribs = solid(['#b2b2b5', '#9e9ea1', '#8a8a8d', '#77777a'], { y: [26 * K, 32 * K], paint: [mottle3(0.25, 4, 2), stripe3('#5a5a5d', { at: p => p[1] - Math.abs(p[0] - WX) * 0.4, period: 2.2, width: 0.45, soft: 0.6, amount: 0.6 }), p => (p[2] < 0 && Math.abs(p[0] - WX) < 0.4 ? { color: '#5a5a5d', t: 0.6 } : 0)] });
lathe('waist', 'body', P(35.8, 32.5), [0, -1, 0], [[0, 4.3], [3, 3.7], [6, 2.7]], 8, ribs, { th: 1.4, bias: 0.55 }); horn('waist_core', 'body', [P(35.8, 32.5), P(35.8, 26.6)], 6.6, 4.4, ribs, { parts: 4, ref: [0, 0, -1] });
m.tilt('pelvis', 'body', P(35.8, 26.8, 0.2), [6, 4, 7], [0, 0, 0], brass([], [22, 28])); m.tilt('pelvis_b', 'body', P(35.8, 25.5, 0.2), [4, 3, 6], [0, 0, 0], brass([], [22, 28]));
for (const [s, k] of [['l', 1], ['r', -1]]) { const q = [[k * 4.6, 36, 5], [k * 6.4, 33, 5], [k * 4, 28.5, 2.5]].map(p => [CT[0] + p[0] * K, p[1] * K, p[2] * K]); horn('backhose_' + s, 'body', q, 1.6, 1.6, hose(q[0], q[2], { ramp: ['#6a6a6d', '#57575a', '#454548'] }), { parts: 4 }); }

// ---------------------------------------------------------------- the jar and the goblin
const J0 = P(35.6, 42.3, 1.2), J1 = P(35, 51.4, 1.2), JD = norm(sub(J1, J0));
m.joint('head', 'body', J0);
const twoTone = (light, black) => solid(light, { y: [41 * K, 53 * K], paint: p => { const t = Math.max(0, Math.min(1, (p[0] - J0[0]) / (1.2 * K) + 0.5)); return { color: black, t: t * 0.95 }; } });
lathe('collar', 'head', J0, JD, [[-0.6, 4.3], [1.3, 3.3]], 8, twoTone(['#94949a', '#7c7c82', '#66666c'], '#3a3a3e'), { th: 1.2 });
disc('collar_in', 'head', add(J0, scl(JD, 0.2 * K)), JD, 3.3, 1, solid(['#2c5a24', '#234a1d']), 4, [0, 0, 1]);
const glass = solid(['#c6ff8a', '#a8fa6c', '#8cea54', '#74d644'], { y: [43 * K, 51 * K], alpha: 70, start: 0.2, paint: [p => (Math.abs(p[0] - J0[0] + 1.9 * K) < 0.6 ? { color: '#dcffc0', t: 0.7 } : 0)] });
lathe('glass', 'head', J0, JD, [[0.9, 3.25], [8.9, 3.05]], 8, glass, { th: 0.3, over: 0 });
const cap = twoTone(['#8c8c90', '#76767b', '#5f5f64'], '#28282b');
disc('cap_top', 'head', add(J0, scl(JD, 9.5 * K)), JD, 3.5, 1.9, cap, 4, [0, 0, 1]);
rod('cap_nub_r', 'head', P(31.2, 51.3, 1.2), P(32.2, 51.6, 1.2), [1.1, 1.4], cap); rod('cap_nub_l', 'head', P(38, 52.1, 1.2), P(39, 52.1, 1.2), [1.1, 1.4], cap);
// the goblin: a round pale-green skull turned to its right, two big ears standing out, one mint mask with two slits, a thin dark zigzag, two fangs
const gob = solid(['#4fc068', '#43b25c', '#37a050', '#2c8c44'], { y: [45 * K, 50 * K], glow: true }), earM = solid(['#1f7a3a', '#196a31'], { y: [46 * K, 50 * K], glow: true }), robe = solid(['#47762f', '#3b6428', '#2f5320'], { y: [42 * K, 46 * K], glow: true });
const HC = P(34.9, 47.6, 1.2), HA = -10 * Math.PI / 180, on = (x, y, z = 2.15) => add(HC, [(x * Math.cos(HA) + z * Math.sin(HA)) * K, y * K, (x * Math.sin(HA) - z * Math.cos(HA)) * K]);
const HF = sub(on(0, 0, 1), on(0, 0, 0)), mint = solid(['#b4ffe2', '#9cf4d2'], { glow: true }), ink = solid(['#0e3a22', '#0b301b'], { glow: true });
disc('goblin', 'head', on(0, -0.3, 0), [0, 1, 0], 1.65, 3, gob, 3, HF); disc('gob_crown', 'head', on(0, 1.7, 0), [0, 1, 0], 1.3, 1.2, gob, 3, HF); disc('gob_chin', 'head', on(0, -1.9, 0), [0, 1, 0], 1.3, 0.9, gob, 3, HF);
horn('gob_ear_r', 'head', [P(33.7, 47, 1), P(32.3, 49.5, 1)], [2, 0.8], [0.3, 0.4], earM, { parts: 9 }); horn('gob_ear_l', 'head', [P(36.1, 47, 1), P(37.9, 49.7, 1)], [2.2, 0.8], [0.3, 0.4], earM, { parts: 9 });
horn('gob_mask', 'head', [on(-0.25, -0.15, 1.6), on(-0.25, 1.85, 1.6)], [2, 0.5], [0.5, 0.5], mint, { parts: 7, ref: HF }); for (const s of [-1, 1]) rod('gob_slit' + s, 'head', on(-0.25 + s * 0.55, 0.15, 1.85), on(-0.25 + s * 0.24, 1.15, 1.85), [0.36, 0.3], ink, { ref: HF });
[[-1.05, -0.55], [-0.7, -1.05], [-0.35, -0.6], [0, -1.05], [0.35, -0.6], [0.7, -1.05], [1.05, -0.55]].forEach((p, i, q) => { if (i) rod('gob_grin' + i, 'head', on(...q[i - 1], 1.7), on(...p, 1.7), [0.3, 0.35], ink, { ref: HF }); });
for (const s of [-1, 1]) horn('gob_fang' + s, 'head', [on(s * 0.62, -1, 1.6), on(s * 0.62, -1.95, 1.45)], [0.5, 0.35], [0.25, 0.25], mint, { parts: 2, ref: HF });
horn('gob_robe', 'head', [P(35.6, 42.7, 1.2), P(35.2, 44.3, 1.2), P(35, 46, 1.2)], [4.9, 3.6], [3, 2.8], robe, { parts: 4 });
for (const [i, u, v] of [[0, 34.2, 43.8], [1, 36.4, 44]]) { disc('gob_spot' + i, 'head', P(u, v, 2.9), T, 0.5, 0.5, gob, 3); rod('gob_drip' + i, 'head', P(u + 0.1, v + 0.2, 3.2), P(u + 0.1, v + 1, 3), [0.3, 0.3], solid(['#1c3412'], { glow: true })); }

// ---------------------------------------------------------------- shoulders and arms
const pauldron = (arm, a, b, flip) => {
  const d = sub(b, a), y = norm(d), mat = brass([seams(a, d, [5.6])], [36, 50]), sew = solid(['#5a4320', '#4a3719']);
  lathe(arm + '_pd', arm, a, d, [[0, 2.8], [2.3, 5], [5.6, 5.9], [10.6, 4.7]], 8, mat, { th: 1.3, ref: T });
  // three stitches low on the front, across one long scar
  const f = norm(sub(T, scl(y, dot(T, y)))), sd = norm(cross(y, f)), k = Math.sign(sd[1]) * -1, on = (h, x) => add(add(a, scl(y, h * K)), add(scl(f, (5.9 - (h - 5.6) * 0.24) * K), scl(sd, x * k * K)));
  rod(arm + '_scar', arm, on(8.4, 0.4), on(8.4, 2.2), [0.35, 0.7], sew, { ref: f }); for (const i of [0, 1]) rod(arm + '_sew' + i, arm, on(7.6, 0.8 + i * 0.9), on(9.2, 0.8 + i * 0.9), [0.35, 0.7], sew, { ref: f });
  disc(arm + '_pd_cap', arm, add(a, scl(norm(d), 0.4 * K)), d, 2.7, 1, mat, 4); disc(arm + '_pd_in', arm, add(a, scl(norm(d), 8.6 * K)), d, 4.4, 1, dark, 4);
};
const elbow = (n, par, a, b, lampOn) => { const d = norm(add(sub(b, a), scl(T, 3 * K))), mat = brass([], [30, 40]); rod(n + '_axle', par, a, b, [1.9, 1.9], mat); disc(n + '_da', par, a, d, 1.55, 0.9, mat); disc(n + '_db', par, b, d, 1.55, 0.9, mat); rod(n + '_bolt', par, add(b, scl(d, 0.2 * K)), add(b, scl(d, 0.62 * K)), [1.1, 1.1], lampOn ? lamp : bolt); };
const cable = (n, par, pts, color) => horn(n, par, pts, 0.36, 0.36, color, { parts: 4 });
const blue = solid(['#5a7ce0', '#4562c0']), teal = solid(['#4fb0b4', '#3a9298']);

m.joint('arm_r', 'body', P(29, 44));
pauldron('arm_r', P(30.8, 46.4, -2), P(23, 38.2, -0.2));
const er = P(18.6, 34.6, 2);
tube('arm_r_up', 'arm_r', P(25, 42, -1), er, 3.2, 2.9, hose(P(23, 40), er));
elbow('arm_r_el', 'arm_r', P(16.9, 35.9, 0.8), P(20, 32.8, 3.2));
tube('arm_r_fore', 'arm_r', er, P(14.5, 32.5, 3), 2.7, 2.7, hose(er, P(14, 32.4, 3)));
const cuffA = P(15.6, 32.9, 2.8), cuffB = P(9.4, 30.5, 3.6), cuffR = brass([seams(cuffA, sub(cuffB, cuffA), [3.9])], [24, 38]);
tube('arm_r_cuff', 'arm_r', cuffA, cuffB, 5.4, 4, cuffR, 6);
// the fist: palm, four fingers round the grip, the thumb
const hand = brass([], [24, 33]), G0 = P(7.3, 23, 3.8), G1 = P(5.9, 32.4, 3.8), GD = norm(sub(G1, G0));
rod('palm', 'arm_r', P(9.8, 29.6, 3.6), P(5.6, 28.4, 3.4), [3.8, 3.2], hand);
for (let i = 0; i < 4; i++) { const y = 30.3 - i * 1.25, x = 0.35 * i; horn('fing' + i, 'arm_r', [P(9 - x * 0.4, y - 0.2, 5.3), P(5.8, y - 0.3, 6), P(3.3 + x * 0.4, y - 0.7, 4.8), P(3.9 + x * 0.4, y - 0.8, 2.6)], 1.35, 1.05, hand, { parts: 3 }); }
horn('claw_low', 'arm_r', [P(4.6, 26.2, 4.2), P(7.4, 26.5, 4.8), P(10.4, 26.9, 4.4)], 1.3, 0.3, hand, { parts: 4 });
// the sword
const iron = solid(['#84848a', '#6e6e73', '#58585c'], { y: [21 * K, 33 * K], paint: stripe3('#3a3a3d', { at: p => p[1], period: 2.6, width: 0.7, amount: 0.5 }) }), ironPlain = solid(['#84848a', '#6e6e73', '#58585c'], { y: [30 * K, 34 * K] });
rod('weapon', 'arm_r', P(7.2, 23.2, 3.8), G1, [1.9, 1.9], iron); disc('pommel', 'arm_r', P(7.15, 23.2, 3.8), GD, 1.35, 1, ironPlain, 3, [0, 0, 1]); horn('pommel_tip', 'arm_r', [P(7.2, 23, 3.8), P(7.35, 21.7, 3.8)], 1.3, 0.5, ironPlain, { parts: 2 });
rod('guard', 'arm_r', P(1.9, 31.5, 3.8), P(10.1, 32.5, 3.8), [1.1, 2.2], ironPlain);
// the blade: diamond in section, its left half light, its right half darker, one straight ridge between them, a clean two-slope point
const BA = P(5.85, 32.3, 3.8), BB = P(1.85, 61.2, 3.8), BT = P(1.35, 64, 3.8), BD = norm(sub(BB, BA)), BX = scl(norm(sub(sub(P(1, 0), P(0, 0)), scl(BD, dot(sub(P(1, 0), P(0, 0)), BD)))), 1), BN = norm(cross(BX, BD)), BL = len(sub(BB, BA)) / K;
const steel = r => solid(r, { y: [30 * K, 64 * K], grad: 1, start: 0.4, paint: mottle3(0.35, 8, 5) }), lightS = steel(['#ffffff', '#fafafa', '#f0f0f0', '#e4e4e4']), greyS = steel(['#c4c4c6', '#b8b8ba', '#aeaeb0', '#a2a2a4']);
const bl = (a, h, z = 0) => add(add(add(BA, scl(BD, h * K)), scl(BX, a * K)), scl(BN, z * K)), bn = Math.sign(dot(BN, T)) || 1;
for (const s of [-1, 1]) {
  const mat = s < 0 ? lightS : greyS, h = 0.875, a = 0.24;
  for (const f of [-1, 1]) rod('blade' + (s < 0 ? 'l' : 'r') + (f < 0 ? 'b' : 'f'), 'arm_r', bl(s * h, 0, f * 0.16), bl(s * h, BL, f * 0.16), [1.78, 0.42], mat, { ref: add(scl(BN, f), scl(BX, s * a)) });
  // the point: a narrowing half, its outer edge one straight bar
  horn('tip' + (s < 0 ? 'l' : 'r'), 'arm_r', [bl(s * 0.78, BL - 0.2), bl(s * 0.12, BL + 2.3)], [1.6, 0.62], [0.24, 0.4], mat, { parts: 5, ref: BN }); rod('tip_edge' + (s < 0 ? 'l' : 'r'), 'arm_r', bl(s * 1.53, BL - 0.2), bl(s * 0.12, BL + 2.7), [0.5, 0.56], mat, { ref: BN });
}
{ const q = [[-1.7, 24.9], [-0.75, 24.9], [-0.75, 23.4], [0.75, 23.4], [0.75, 24.9], [1.7, 24.9]]; for (const f of [-1, 1]) q.forEach((p, i) => { if (i) rod('inlay' + (f < 0 ? 'b' : 'f') + i, 'arm_r', bl(...q[i - 1], f * 0.42), bl(...p, f * 0.42), [0.26, 0.4], solid(['#8a8a8a', '#7e7e7e']), { ref: BN }); }); }
cable('cable_ra', 'arm_r', [P(21, 42.6, 1), P(18, 41.6, 1.4), P(15.8, 38.6, 1.4), P(16.6, 35.8, 1)], blue); cable('cable_rb', 'arm_r', [P(21, 42, -0.4), P(18.6, 40.6, 0), P(16.4, 37.6, 0), P(16.8, 36, 0.4)], teal);

m.joint('arm_l', 'body', P(42, 44.5));
pauldron('arm_l', P(42.3, 46.7, -1.2), P(50, 38.3, 0.4));
const el = P(56.3, 34.6, 2), w1 = P(57.6, 31, 3);
tube('arm_l_up', 'arm_l', P(48.2, 42.3, 0.2), el, 3.2, 2.9, hose(P(50, 40), el));
elbow('arm_l_el', 'arm_l', P(54.3, 34, 0.8), P(57.9, 35.2, 3.2), true);
tube('arm_l_fore', 'arm_l', el, w1, 2.8, 2.8, hose(el, w1));
const cl0 = P(57.4, 31.6, 2.9), cl1 = P(58.4, 26, 3.6), cl2 = P(59.2, 21.6, 4), cuffL = brass([seams(cl0, sub(cl1, cl0), [5.4])], [18, 36]);
tube('arm_l_cuff', 'arm_l', cl0, cl1, 5.9, 4.6, cuffL); tube('arm_l_wrist', 'arm_l', cl1, cl2, 3.7, 2.7, cuffL);
disc('palm_l', 'arm_l', P(59.2, 21.2, 4), T, 1.75, 2.8, hand, 4);
for (const [i, a, b, c] of [[0, [58.2, 20.7, 4.6], [55.4, 18.8, 6], [54.6, 16, 6.2]], [1, [59.6, 20, 4.8], [60.9, 18, 6.4], [60.6, 15.1, 6.8]], [2, [60.4, 21, 3.8], [63.9, 19.4, 3], [64.3, 15.6, 3.2]]]) { horn('fl' + i, 'arm_l', [P(...a), P(...b)], 1.5, 1.35, hand, { parts: 2 }); horn('fc' + i, 'arm_l', [P(...b), P(...c)], 1.5, 0.35, hand, { parts: 4 }); }
cable('cable_la', 'arm_l', [P(52.4, 43, 0.6), P(55, 41.4, 1.4), P(57.8, 39.6, 1.6), P(58.2, 36.2, 1.4)], teal); cable('cable_lb', 'arm_l', [P(51.8, 42.4, 0), P(53.4, 40, 0.4), P(56.4, 39, 0.4), P(57.2, 36.2, 1)], blue);

// ---------------------------------------------------------------- legs
const LG = ['#8c8c8e', '#7a7a7c', '#6a6a6c', '#58585a'];
const leg = (n, hip, knee, ankle, heel, toe, ax, kd) => {
  m.joint(n, 'body', hip);
  tube(n + '_th', n, hip, knee, 5.4, 4.9, hose(hip, knee, { y: [5 * K, 32 * K], ramp: LG, amount: 0.3 }));
  const [t0, t1] = ax, d = sub(t1, t0), plates = brass([seams(t0, d, [3.2, 5.9, 8.3], '#efd49a', 0.6, 0.35)], [20, 33]);
  for (const [i, p] of [[[0, 2.5], [3.4, 3.9]], [[2.5, 2.9], [6.1, 4.2]], [[5.1, 3.3], [8.5, 4.4]]].entries()) lathe(n + '_tas' + i, n, t0, d, p, 7, plates, { th: 0.9, ref: T });
  disc(n + '_tas_cap', n, add(t0, scl(norm(d), 0.3 * K)), d, 2.4, 0.9, plates, 4);
  m.joint(n + '_low', n, knee);
  const low = n + '_low', mat = brass([], [0, 22]);
  rod(low + '_axle', low, kd[0], kd[1], [2.1, 2.1], mat); disc(low + '_da', low, kd[0], T, 1.5, 1, mat); disc(low + '_db', low, kd[1], T, 1.6, 1.2, mat); rod(low + '_bolt', low, kd[1], add(kd[1], scl(T, 0.75 * K)), [1, 1], bolt);
  tube(low + '_sh', low, knee, ankle, 4.2, 2.3, hose(knee, ankle, { y: [-5 * K, 28 * K], ramp: LG, amount: 0.3 }));
  const ad = add(add(heel, scl(sub(ankle, heel), 0.72)), scl(T, 1.9 * K)), f = sub(toe, heel);
  disc(low + '_ad', low, ad, T, 1.6, 1, mat, 4); rod(low + '_ab', low, ad, add(ad, scl(T, 0.62 * K)), [1, 1], bolt);
  const boot = brass([seams(heel, f, [2.7, 5.4])], [0, 9]);
  // a six-sided cone from the heel, filled, and one tapering point
  const L = len(f) / K, fd = norm(f), fp = h => add(heel, scl(fd, h * K));
  lathe(low + '_foot', low, heel, f, [[-1.2, 2.4], [2.4, 2.75], [5.2, 2.1], [L - 2.2, 1.05]], 6, boot, { th: 1.1, ref: [0, 1, 0], bias: 0.5 }); disc(low + '_heel', low, fp(-0.7), f, 2.3, 1, boot);
  horn(low + '_fill', low, [fp(-0.5), fp(2.7), fp(L - 2.4)], 3.8, 1.7, boot, { parts: 5, ref: [0, 1, 0] }); horn(low + '_toe', low, [fp(L - 4), fp(L)], 2.5, 0.35, boot, { parts: 7, ref: [0, 1, 0] });
};
leg('leg_r', P(31.6, 28), P(22.4, 18.3, 2), P(18.7, 6, 0.6), P(18.2, 3.5, 0), P(8.4, 1.4, 3.5), [P(32.4, 30.6), P(27.4, 23.2, 1)], [P(20.4, 19.8, 0.4), P(23.9, 17, 3.8)]);
leg('leg_l', P(40.2, 28), P(49, 18.2, 1.4), P(48.2, 6, 0), P(48.2, 3.5, -0.6), P(55.6, 0.6, 4.5), [P(39.3, 30.6), P(44.8, 23.4, 1)], [P(50.6, 18.4, -0.4), P(46.8, 16.4, 3.4)]);

module.exports = { mecha_knight: m.done({ render: 'translucent' }) };
