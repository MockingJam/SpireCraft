// Flail Knight (Act 3, Glory, elite), read off the STS2 art at 50 units tall, 53 wide (rebuilt 2026-12-29 with smooth hulls and real
// cones: the version of plain boxes had frayed spikes, saw-tooth plates and pale, square balls). What makes it this knight:
//   1. a round helmet like the head of a mace: clean cone spikes round the crown, a raised visor with a ridge, ten glowing slits;
//   2. two domed pauldrons set with cones, the near one 9 x 11 units and higher, the far one seen edge-on;
//   3. a flail in each hand, held upright: brown haft (20 units), pale steel socket with an eye, two chains, two smooth slate-blue balls (5-6 units);
//   4. a dark ribbed cowl that runs from the chin down over the shoulders, in front to a point on the breastplate;
//   5. a breastplate with a ridge and a line under the chest, its lower edge an arch with a light rim, over a dark ribbed waist;
//   6. two layers of skirt plates that flare out at the sides; the upper ones open in front in an arch;
//   7. funnel gauntlets with a band at the elbow, puffed dark trousers, greaves wide at the knee, small pointed shoes, a wide stance;
//   8. he leans forward, chest over the front foot, the near shoulder higher; everything in dusty mauve-brown.
// Bones the animation moves: body, head, arm_l, arm_r, leg_l, leg_l_low, leg_r, leg_r_low. _r is x < 0, the far arm on the left of the picture.
const { model, section, solid, mottle3, stripe3, fade3, sub, add, scl, norm, cross, dot, len } = require('../sculpt');

// art units -> model: the art shows it turned by 30 degrees; u = across the picture, v = up, w = toward the viewer; K = pixels per unit
const K = 1.25, U0 = 25, C = Math.cos(Math.PI / 6), S = 0.5, T = [S, 0, -C], UP = [0, 1, 0];
const P = (u, v, w = 0) => [((u - U0) * C + w * S) * K, v * K, ((u - U0) * S - w * C) * K];
const px = r => (Array.isArray(r) ? r.map(v => v * K) : r * K), rad = g => g * Math.PI / 180, facing = g => [Math.sin(rad(g)), 0, -Math.cos(rad(g))];
/** For a number per angle that is the same on both sides unless the left one (negative) is listed too. */
const by = table => g => table[g] ?? table[Math.abs(g)] ?? 0;
const m = model();
/** A hull along a line of [point, radius or [across, deep]], in art units; an edge of it faces the viewer unless `front` says otherwise. */
const hull = (n, par, rows, mat, { front = T, lift, ...o } = {}) => m.tube(n, par, rows.map(([p, r]) => [p, px(r)]), mat, { front, lift: lift && ((g, i) => lift(g, i) * K), ...o });
/** Gathered cloth: every fold is a band that is wider at its first end; the other one is in the shadow of the next band. */
const folds = (n, par, rows, y, { amount = 0.8, ...o } = {}) => {
  const more = (r, k) => (Array.isArray(r) ? r.map(v => v + k) : r + k), bands = rows.slice(1).map(([b], i) => { const a = rows[i][0], d = sub(b, a); return cloth(y, [fade3('#2a2025', { at: p => dot(sub(p, a), d) / dot(d, d), from: 0.3, to: 1, amount })]); });
  hull(n, par, bands.flatMap((c, i) => [[add(rows[i][0], scl(sub(rows[i + 1][0], rows[i][0]), i ? 0.03 : 0)), more(rows[i][1], 0.3)], [rows[i + 1][0], more(rows[i + 1][1], -0.08)]]), j => (j % 2 ? inside : bands[j / 2]), { ends: [true, false], cap: inside, ...o });
};
/** A bar of any thickness between two points. */
const bar = (n, par, a, b, w, mat, ref) => m.spike(n, par, a, b, px(w), px(w), mat, { ref });
/** A cone from its foot (w wide) to its tip, sunk a little into what carries it. */
const thorn = (n, par, foot, tip, w, mat) => { const v = sub(tip, foot), L = len(v), sunk = 0.7 * K; m.tube(n, par, [[sub(foot, scl(v, sunk / L)), w / 2 * K * (1 + sunk / L)], [tip, 0]], mat, { front: Math.abs(dot(T, v)) > 0.97 * L ? UP : T, n: 6, ends: [false, false] }); };

// the light of the art falls on its front, and the game's from straight above
const MV = ['#a98e9c', '#927a87', '#7a6671', '#63525c', '#4d4048'], lit = (p, n) => n[2] * 0.45 + Math.max(0, n[1]) * 0.5;
const plate = (y, paint = [], ramp = MV) => solid(ramp, { y: px(y), grad: 2.2, start: 0.45, paint: [mottle3(0.45, 5, 3), lit, ...paint] }), darker = k => () => k;
const cloth = (y, paint = []) => solid(['#5e4e56', '#4f4148', '#43373d', '#372c31'], { y: px(y), grad: 1.6, start: 0.4, paint: [mottle3(0.4, 4, 6), lit, ...paint] });
const inside = solid(['#4a3e45', '#3a3036']), rim = solid(['#b69caa', '#a08795']), groove = solid(['#4a3d45', '#3f343b']), cone = y => solid(['#b096a3', '#957e8b', '#786570'], { y: px(y), grad: 1.2, start: 0.4, paint: [mottle3(0.3, 3, 2), lit] });

// ---------------------------------------------------------------- torso: its axis leans forward, so every line round it drops toward the front as in the art
const A0 = P(25.7, 22.2, 0), AX = norm(sub(P(22.4, 40, 2.6), A0)), ax = t => add(A0, scl(AX, t * K)), FT = facing(6);
m.joint('body', null, P(25.6, 23, 0));
const girth = (t, r, { lift, ...o } = {}) => section(ax(t), AX, FT, px(r), { ...o, lift: lift && (g => lift(g) * K) });
m.skin('waist', 'body', [[-0.7, [4.6, 4]], [0.9, [5.55, 4.75]], [1.7, [5.3, 4.5]], [2.8, [5.95, 5.05]], [3.7, [5.6, 4.75]], [6.4, [5.5, 4.4]]].map(([t, r]) => girth(t, r)), cloth([21, 29]), { ends: [false, false] });
// the breastplate: its lower edge rises to an arch in front, with a light rim along it
const edge = { n: 16, k: by({ 0: 1.03, 22.5: 1, 45: 0.98, '-45': 0.95, 67.5: 1, 90: 1, 112.5: 1.02, 135: 1.03, 157.5: 1.01, 180: 0.97 }), lift: by({ 0: 1.48, 22.5: 0.84, '-22.5': 0.72, 45: 0.2, '-45': -0.5, 67.5: 0.15, '-67.5': -0.3, '-90': -0.2 }) };
const chest = { k: by({ 0: 1.03, 45: 1.07, 90: 1, 135: 1.07, 180: 0.97 }) }, chest16 = { n: 16, k: by({ 0: 1.03, 22.5: 0.985, 45: 1.06, 67.5: 0.975, 90: 1, 112.5: 0.975, 135: 1.06, 157.5: 0.965, 180: 0.97 }) };
m.skin('chest', 'body', [girth(4.1, [6.45, 4.95], edge), girth(9.95, [7.35, 5.65], chest16)], plate([24, 33]), { ends: [false, false] });
m.skin('chest_rim', 'body', [girth(3.9, [6.62, 5.12], edge), girth(4.4, [6.53, 5.03], edge)], rim, { ends: [true, false], cap: inside });
m.skin('chest_up', 'body', [girth(9.7, [7.65, 5.95], chest), girth(13.1, [5.75, 4.55], chest), girth(14.2, [3.6, 2.6])], plate([29, 38]), { ends: [true, false], cap: inside });
const keel = (t, b) => add(ax(t), scl(norm(sub(FT, scl(AX, dot(FT, AX)))), b * 1.03 * K));
bar('keel', 'body', keel(5.7, 5.16), keel(9.8, 5.66), 0.3, groove, FT); bar('keel_up', 'body', keel(9.8, 5.93), keel(12.6, 5), 0.3, groove, FT);
// the cowl: bands of cloth from the shoulders to the chin; the lowest lies on the breastplate and ends in a point
const NECK = [[24, 36.9, 2.1], [23.45, 38.4, 2.45], [22.95, 39.7, 2.8], [22.4, 40.9, 3.05], [21.7, 42.2, 3.3]].map(p => P(...p));
m.skin('bib', 'body', [girth(14, [5.3, 4.4], { k: by({ 0: 1.3, 45: 1.23, 90: 1.07, 135: 1.12, 180: 1.05 }), lift: by({ 0: -1.75, 45: -0.15, 90: 1.1, 135: 1, 180: 0.6 }) }), section(P(23.7, 37.6, 2.2), sub(NECK[1], NECK[0]), FT, px([5.2, 4.5]))],
  cloth([33, 43], [fade3('#2a2025', { at: p => p[1], from: 35.6 * K, to: 37.8 * K, amount: 0.5 })]), { ends: [true, false], cap: inside });
folds('cowl', 'body', NECK.map((p, i) => [p, [[5.4, 4.6], [4.65, 4], [3.85, 3.4], [2.95, 2.7], [2.1, 2.05]][i]]), [33, 43], { front: FT, amount: 0.6 });
// the shoulders under the pauldrons, which swing with the arms
hull('shoulder_l', 'body', [[P(27.4, 35.4, 3.4), 2.5], [P(30.6, 35.5, 4.4), 2.8]], cloth([29, 39]), { ends: [false, true] }); hull('shoulder_r', 'body', [[P(21.4, 34.4, -0.6), 2.5], [P(18.8, 33, -2.6), 2.7]], cloth([29, 39]), { ends: [false, true] });

// ---------------------------------------------------------------- the helmet, a little bent forward
const HU = 21.5, HX = norm([0, 1, -0.1]), H = (v, u = HU) => add(P(u, 45, 3.4), scl(HX, (v - 45) * K)), FRONT = facing(0), HF = norm(sub(FRONT, scl(HX, dot(FRONT, HX)))), HR = cross(HF, HX);
m.joint('head', 'body', P(21.7, 41.5, 3.2));
const helm = plate([41, 50]), ringAt = (v, r, u, bend = 0) => section(H(v, u), HX, FRONT, r * K, { lift: g => -bend * K * Math.cos(rad(g)) });
m.skin('chin', 'head', [ringAt(41.5, 2.85, 21.85, 0.35), ringAt(42.4, 2.58, 21.8, 0.15), ringAt(43.2, 2.68, 21.65)], helm, { ends: [true, false], cap: inside });
m.skin('helm', 'head', [[42.8, 2.85], [44.2, 3.35], [46, 3.35], [47.2, 2.85], [48, 1.8], [48.5, 0]].map(([v, r]) => ringAt(v, r)), helm, { ends: [true, false] });
// the visor: four plates that meet in a ridge in front; every slit is a dark hole with light in it
const vis = (g, v, r) => add(H(v), scl(add(scl(HR, Math.sin(rad(g))), scl(HF, Math.cos(rad(g)))), r * K)), brim = { 0: [46.75, 43.35, 3.95], 45: [46.4, 43.3, 3.78], 90: [45.9, 43.9, 3.5] };
const glow = solid(['#f4ee72', '#e6df4e', '#cfc73a'], { y: px([43.8, 45.6]), glow: true, start: 0.2 }), hole = solid(['#40343b', '#352b31']);
for (const s of [-1, 1]) for (const [k, g0, g1, slits] of [['a', 0, 45, [[0.22, 1.6], [0.5, 1.42], [0.78, 1.28]]], ['b', 45, 90, [[0.08, 1.08], [0.35, 0.92]]]]) {
  const n = k + (s < 0 ? 'r' : 'l'), [a, b] = s < 0 ? [g1, g0] : [g0, g1], q = [[a, 0], [b, 0], [b, 1], [a, 1]].map(([g, i]) => vis(s * g, brim[g][i], brim[g][2])), out = norm(cross(sub(q[2], q[0]), sub(q[3], q[1])));
  const on = (x, y, up) => { const e = s < 0 ? 1 - x : x; return add(add(scl(add(scl(q[0], 1 - e), scl(q[1], e)), 1 - y), scl(add(scl(q[3], 1 - e), scl(q[2], e)), y)), scl(out, up * K)); };
  const wide = len(sub(q[1], q[0])) / K, tall = (len(sub(q[3], q[0])) + len(sub(q[2], q[1]))) / 2 / K;
  m.plate('visor_' + n, 'head', q, 0.6 * K, helm);
  slits.forEach(([x, h], i) => { for (const [name, dx, dy, up, mat] of [['hole', 0.29, 0.1, 0.05, hole], ['slit', 0.21, 0, 0.1, glow]]) { const X = dx / wide, Y = (h / 2 + dy) / tall, c = [[-X, -Y], [X, -Y], [X, Y], [-X, Y]].map(([e, f]) => on(x + e * s, 0.5 + f, up)); m.plate(name + '_' + n + i, 'head', c, 0.35 * K, mat); } });
}
// the cones of the crown: foot and tip as they stand in the picture, w from the middle of the head; the last four are on the back
[[[20.45, 48, 0.8], [20.3, 50, 1.2], 1.6], [[21.9, 47.8, -1.2], [22.1, 49.15, -2.5], 1.4], [[23.1, 47.2, 0.3], [24.1, 48.8, 0.6], 1.6], [[23.8, 45.95, -1.3], [24.95, 45.9, -2.2], 1.4], [[23.7, 44.3, 0.5], [25.15, 43.8, 0.8], 1.45],
  [[18.7, 46.85, 0.6], [17.4, 48, 1], 1.6], [[18.8, 43.3, -0.4], [17.6, 42.45, -0.7], 1.3], [[19.9, 47.3, -1.5], [19.2, 48.3, -3], 1.4], [[22.4, 47, -2], [22.8, 48.1, -3.7], 1.4], [[21.8, 45.2, -3.1], [22.2, 45.1, -5.1], 1.5], [[23.3, 43.9, -2.2], [24.3, 43.2, -3.7], 1.4], [[19.3, 45, -2.6], [18.3, 44.9, -4.2], 1.4],
].forEach(([a, b, w], i) => thorn('crown' + i, 'head', P(a[0] + 0.4, a[1], 3.4 + a[2]), P(b[0] + 0.4, b[1], 3.4 + b[2]), w * 1.22, cone([42, 50])));

// ---------------------------------------------------------------- arms
/** A pauldron round the axis d: flat toward the body, a band, and the dome (`deep`: how far it bulges); cones: [foot, tip] in the picture, w from the middle. */
const pauldron = (arm, [u, v, w], d, r, deep, cones) => {
  const c = P(u, v, w), at = h => add(c, scl(d, h * K)), y = [v - 7, v + 6], s = r / 5.3 * deep, shell = [plate(y), plate(y, [darker(0.35)])];
  hull(arm + '_pad', arm, [[at(-3.8), r * 0.45], [at(-1.6 * deep), r * 0.62]], cloth(y), { front: UP, ends: [false, false] });
  hull(arm + '_dome', arm, [[-2.5 * deep * deep, 0.5], [-1.6 * deep * deep, 0.82], [-0.6, 0.96], [-0.56, 1], [0.4, 1.02], [0.44, 0.985], [2.3 * s, 0.93], [3.9 * s, 0.69], [4.85 * s, 0.38], [5.2 * s, 0]].map(([h, k]) => [at(h), r * k]),
    j => shell[j < 2 ? 1 : 0], { front: UP, n: 12, k: g => (g === 0 || Math.abs(g) === 180 ? 1.05 : 1), ends: [true, false], cap: inside });
  cones.forEach(([a, b, wide = 1.8], i) => thorn(arm + '_cone' + i, arm, P(a[0], a[1], w + a[2]), P(b[0], b[1], w + b[2]), wide, cone([v - 6, v + 7])));
};
/** A gauntlet from the elbow a to the wrist b: a band, then a funnel, dark where the sleeve goes in. */
const gauntlet = (arm, a, b, r0, r1, dark = 0) => {
  const L = len(sub(b, a)) / K, at = h => add(a, scl(sub(b, a), h / L)), y = [Math.min(a[1], b[1]) / K - 3, Math.max(a[1], b[1]) / K + 4], cuff = plate(y, [], MV.map((c, i) => MV[Math.max(0, i - 1)])), glove = plate(y, [darker(dark)]);
  hull(arm + '_glove', arm, [[at(-0.6), r0 * 0.98], [at(0.6), r0], [at(0.66), r0 * 0.93], [at(L * 0.52), (r0 * 0.93 + r1) / 2 * 1.06], [at(L), r1]], j => (j < 2 ? cuff : glove), { ends: [true, false], cap: inside });
};
const SKIN = ['#b2939f', '#a08591', '#8a727e', '#725e68'];
/** A fist round a haft that runs along d: four fingers, and the back of the hand from the wrist. */
const fist = (arm, c, d, wrist, dark = 0) => {
  const mat = plate([c[1] / K - 3, c[1] / K + 3], [darker(dark)], SKIN), at = h => add(c, scl(d, h * K));
  [2.1, 2.3, 2.35, 2.15].forEach((r, i) => hull(arm + '_finger' + i, arm, [[at(i * 1.02 - 2.04), r * 0.94], [at(i * 1.02 - 1.02), r]], mat, { n: 6, ends: [i === 0, true] }));
  hull(arm + '_hand', arm, [[wrist, 1.75], [at(0), 1.9]], mat, { n: 6, ends: [false, false] });
};
const steel = solid(['#a9bfc2', '#8fa6aa', '#768d92', '#5f757a'], { y: px([29, 41]), grad: 1.4, start: 0.3, paint: [mottle3(0.35, 4, 5), lit] }), wood = solid(['#935840', '#7c4833', '#643928', '#502c1f'], { y: px([12, 36]), grad: 1.2, start: 0.7, paint: [mottle3(0.4, 4, 9), lit] });
const iron = v => solid(['#8ba1a8', '#728890', '#5b7078', '#485a61'], { y: px([v - 3, v + 3]), grad: 2.4, start: 0.3, paint: [mottle3(0.3, 4, 8), lit] }), links = solid(['#8aa4ac', '#70898f'], { paint: mottle3(0.3, 3, 4) });
/** A flail: haft, socket, eye, and the balls, each [middle, radius, w of the middle] on its chain. */
const flail = (arm, a, b, eye, balls) => {
  const n = arm + '_f', d = norm(sub(b, a)), at = h => add(b, scl(d, h * K)), side = norm(cross(d, T));
  hull(n + '_haft', arm, [[a, 0.95], [b, 1.05]], wood, { n: 6, ends: [true, false] });
  hull(n + '_sock', arm, [[-0.4, 1.32], [0.25, 1.45], [2.6, 1.28], [3.5, 0.88], [4, 0]].map(([h, r]) => [at(h), r]), steel, { ends: [true, false], cap: inside });
  for (let i = 0; i < 6; i++) { const q = g => add(eye, add(scl(side, Math.cos(rad(g)) * 0.52 * K), scl(d, Math.sin(rad(g)) * 0.62 * K))); bar(n + '_eye' + i, arm, q(i * 60 - 4), q(i * 60 + 64), 0.36, steel, T); }
  balls.forEach(([[u, v, w], r], i) => {
    const c = P(u, v, w), top = add(c, [0, (r + 0.75) * K, 0]), way = sub(top, add(eye, scl(d, -0.45 * K))), from = add(sub(top, way), scl(side, (dot(way, side) < 0 ? -0.3 : 0.3) * K)), y = norm(sub(top, from)), L = len(sub(top, from)), count = Math.round(L / K / 1.32), step = L / count;
    m.tube(n + '_ball' + i, arm, [[-1, 0], [-0.83, 0.56], [-0.43, 0.9], [0, 1], [0.43, 0.9], [0.83, 0.56], [1, 0]].map(([h, k]) => [add(c, [0, h * r * K, 0]), k * r * K]), iron(v), { front: T, n: 10, ends: [false, false] });
    m.spike(n + '_lug' + i, arm, add(c, [0, (r - 0.3) * K, 0]), top, px(1.15), px(0.85), iron(v + 3), { ref: T });
    // links with a hole toward the viewer; the ones between, seen edge-on, are solid and keep the chain together from afar
    for (let j = 0; j < count; j++) {
      const mid = add(from, scl(y, (j + 0.5) * step)), open = j % 2 === 0, f = open ? T : cross(y, T), x = scl(norm(cross(f, y)), 0.48 * K), h = scl(y, 0.84 * K), up = scl(f, 0.16 * K);
      m.plate(n + '_link' + i + '_' + j, arm, [sub(sub(mid, x), h), sub(add(mid, x), h), add(add(mid, x), h), add(sub(mid, x), h)].map(p => add(p, up)), 0.32 * K, links, open ? { px: [3, 5], mask: (q, X, Y, W, Z) => !(W === 3 && Z === 5 && X === 1 && Y > 0 && Y < 4) } : {});
    }
  });
};
// the near arm, on the right of the picture
m.joint('arm_l', 'body', P(31.2, 35.6, 4.6));
pauldron('arm_l', [31.65, 35.9, 4.8], norm([0.9, 0.2, -0.39]), 5.3, 1, [[[30.5, 38.5, 4.4], [29.8, 41.2, 5.3], 1.9], [[29.7, 35.7, 4.7], [28.9, 36.9, 6.3]], [[32.6, 35.6, 4.9], [33.4, 37.3, 6.4]], [[31.5, 33.3, 4.3], [31.6, 33.9, 5.9]], [[34.6, 33.8, 3.7], [34.8, 34.4, 5.3]],
  [[32.8, 40.2, 2.6], [34.2, 42.1, 3.8], 1.9], [[35.1, 38, 3], [36.75, 39.1, 4.5], 1.9], [[36.2, 34.8, 1.8], [38, 35.1, 2.8]], [[35.6, 37.6, -0.6], [37.4, 38.9, -1.4]], [[35.6, 33.4, -1], [37.4, 32.7, -1.9]], [[32.6, 40.3, -0.8], [33.2, 42.3, -1.7]]]);
folds('arm_l_sleeve', 'arm_l', [[P(32.2, 34.4, 4.7), 3.1], [P(33.7, 31.7, 4.9), 3.35], [P(35, 29.4, 5.1), 3.4], [P(36.5, 27, 5.4), 3]], [25, 35]);
const wl = P(42.4, 22.1, 6.3), gl = P(44.35, 20.5, 6.4), topL = P(46.55, 34.9, 6.4), lowL = P(43.4, 14.4, 6.4);
gauntlet('arm_l', P(35.8, 27.8, 5.3), wl, 4.7, 1.8);
fist('arm_l', gl, norm(sub(topL, lowL)), wl);
flail('arm_l', lowL, topL, P(47.3, 39.3, 6.4), [[[45.5, 16.4, 10], 2.95], [[50.6, 16.5, 6.8], 2.8]]);
// the far arm, in the shade
m.joint('arm_r', 'body', P(18.9, 32.8, -2.9));
pauldron('arm_r', [18.6, 33, -2.9], norm([-0.9, 0.2, -0.39]), 4.95, 0.8, [[[15.2, 36.3, 0], [13.6, 36.85, 0]], [[15, 32.5, 0], [13, 32.3, 0]], [[16.1, 29.8, 0.3], [14.3, 28, 0.2], 1.9], [[16.6, 36.1, 2.6], [16.65, 38, 3.3]], [[16.3, 32.7, 3.6], [15.5, 33.2, 4.9]], [[17.2, 29.8, 2.5], [16.9, 29, 3.9]],
  [[16.4, 35, -2.9], [15.4, 35.9, -4.3]], [[16.2, 31.2, -2.8], [15, 30.5, -4.2]], [[17.9, 37.2, -1], [17.7, 39.1, -1.7]]]);
folds('arm_r_sleeve', 'arm_r', [[P(18.2, 32, -2.9), 2.7], [P(18.4, 28.8, -2.7), 2.75], [P(18.9, 25.6, -2.3), 2.5]], [23, 33]);
const wr = P(14.3, 20, -0.1), gr = P(12.6, 18.3, 0.3), topR = P(6.55, 31, 0.3), lowR = P(14.55, 12.4, 0.3);
gauntlet('arm_r', P(18.8, 25.5, -2.2), wr, 3.45, 1.6, 0.45);
fist('arm_r', gr, norm(sub(topR, lowR)), wr, 0.35);
flail('arm_r', lowR, topR, P(4.75, 35, 0.3), [[[6.1, 14.55, 2.4], 2.6], [[2.6, 14.55, -1.6], 2.55]]);

// ---------------------------------------------------------------- hips and skirt
hull('hips', 'body', [[P(26, 22.6, 0), [5.2, 4.6]], [P(26.2, 20, 0), [4.9, 4.5]], [P(26.5, 17.9, 0), [2.9, 2.7]], [P(26.5, 17.4, 0), 0]], cloth([14, 24]), { front: facing(0), ends: [false, false] });
const AS = norm([-0.05, 1, -0.16]), FS = norm(sub(facing(13), scl(AS, dot(facing(13), AS)))), RS = cross(FS, AS), CS = P(26.2, 22.3, 0);
/** A point of the skirt: angle from its front, height along its axis, distance from it. */
const sk = (g, [h, r]) => add(add(CS, scl(AS, h * K)), scl(add(scl(RS, Math.sin(rad(g))), scl(FS, Math.cos(rad(g)))), r * K));
/** A layer of plates as one hull with a light edge that turns in at its hem: [angle, [height, distance] above, the same at the hem], from the front to the back. */
const layer = (n, rows, mat) => {
  const all = [...rows, ...rows.slice(1, -1).reverse().map(([g, ...r]) => [-g, ...r])].map(([g, a, b]) => {
    const tall = Math.hypot(a[0] - b[0], a[1] - b[1]), s = tall ? 1 : 0, e = tall ? Math.min(0.8, 0.45 / tall) : 0;   // no height: no plate there
    return [a, [b[0] + (a[0] - b[0]) * e, b[1] + (a[1] - b[1]) * e], b, [b[0] - 0.1 * s, b[1] - 0.7 * s], [a[0], a[1] - 0.45 * s]].map(q => sk(g, q));
  });
  m.skin(n, 'body', [0, 1, 2, 3, 4].map(j => all.map(q => q[j])), j => [mat, rim, inside, inside][j], { ends: [false, false], hollow: true });
};
const belt = g => [0.55, 5.95 * 5.15 / Math.hypot(5.15 * Math.sin(rad(g)), 5.95 * Math.cos(rad(g)))];
layer('skirt_up', [[0, -0.1, 5.35], [11, -0.2, 5.8], [22, -0.8, 6.3], [33, -2.15, 7], [43, -4.3, 7.7], [56, -3.05, 8.7], [70, -2.1, 9.9], [97, -1.95, 11.4], [125, -3, 9.4], [152, -4, 7.8], [180, -4.3, 7.3]].map(([g, h, r]) => [g, belt(g), [h, r]]), plate([15, 25]));
layer('skirt_low', [[0, [-2.2, 6], [-2.2, 6]], [50, [-2, 6.7], [-2, 6.7]], [60, [-1.9, 7.3], [-7.2, 9.7]], [78, [-1.5, 8.5], [-6.6, 12]], [100, [-1.3, 8.8], [-5.4, 13.6]], [122, [-1.8, 7.8], [-6.3, 11]], [146, [-2.5, 6.6], [-7.2, 9]], [165, [-2.9, 6.1], [-7.5, 8.2]], [180, [-3, 6], [-7.6, 8]]],
  plate([13, 21], [fade3('#4a3d45', { at: p => p[1], from: 16 * K, to: 20.3 * K, amount: 0.85 })]));

// ---------------------------------------------------------------- legs
/** top: how much higher the upper edge of the greave is in front and on the right of the picture. */
const leg = (n, hip, knee, thigh, greave, top, heel, toe) => {
  const low = n + '_low', g = plate([0, 17]), a = P(...hip), way = norm(sub(P(...knee), a));
  m.joint(n, 'body', a);
  // puffed trousers with a few soft creases across
  hull(n + '_th', n, thigh.map(([u, v, w, r]) => [P(u, v, w), r]), cloth([11, 23], [stripe3('#2c2228', { at: p => dot(sub(p, a), way) + Math.sin(p[0] * 0.55 + p[2] * 0.4) * 1.1, period: 3.1 * K, width: 0.5, soft: 1.8, amount: 0.45 })]), { ends: [false, false] });
  m.joint(low, n, P(...knee));
  hull(low + '_gv', low, greave.map(([u, v, w, r]) => [P(u, v, w), r]), g, { lift: (b, i) => (i ? 0 : top[0] * Math.cos(rad(b)) + top[1] * Math.sin(rad(b))), ends: [true, true], cap: inside });
  // the shoe: flat below, from the heel to one point
  const h0 = P(...heel), F = norm(sub(P(...toe), h0)), L = len(sub(P(...toe), h0)) / K, R = cross(UP, F);
  m.skin(low + '_shoe', low, [[-1.5, 0.95, 1.9], [0, 1.45, 3.1], [1.5, 1.55, 2.6], [L * 0.52, 1.45, 1.55], [L * 0.78, 0.95, 0.9], [L, 0.1, 0.25]].map(([s, w, h]) => [[-0.5, 1], [0.5, 1], [1.04, 0.36], [0.96, 0], [-0.96, 0], [-1.04, 0.36]].map(([x, y]) => add([h0[0], y * h * K, h0[2]], add(scl(F, s * K), scl(R, x * w * K))))), plate([0, 5]));
};
leg('leg_r', [23.4, 21.3, -1.6], [20, 13.6, -1.3], [[23.7, 21.6, -1.5, 3.4], [22.8, 18.6, -1.6, 4.05], [21.8, 15.6, -1.4, 3.75], [20.5, 12.8, -1.2, 2.7]],
  [[18.65, 13.7, -1.1, 3.6], [18.75, 11.6, -1.1, 3.62], [19.15, 9.5, -1.3, 3], [19.67, 6.9, -1.5, 2.15], [19.68, 6.85, -1.5, 2.34], [20.1, 3, -1.7, 1.6]], [0.5, -1.1], [20.6, 0, -1.9], [14.6, 0, 1.2]);
leg('leg_l', [28.4, 21.3, 1.6], [35.2, 14, 3], [[28.2, 21.4, 1.4, 3.4], [30.5, 18.5, 1.7, 3.85], [32.8, 15.9, 2.1, 3.35], [35.6, 13.4, 2.6, 2.2]],
  [[36.05, 15.2, 3, 2.75], [36.4, 13.4, 3, 3.45], [36.75, 11.7, 3, 3.7], [37.7, 8.9, 2.9, 2.9], [38.6, 6.35, 2.7, 2.1], [38.62, 6.3, 2.7, 2.3], [39.75, 2.9, 2.5, 1.55]], [0.4, 0], [39.6, 0, 2.3], [44.4, 0, 6.6]);

module.exports = { flail_knight: m.done() };
