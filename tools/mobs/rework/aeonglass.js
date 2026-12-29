// Aeonglass (Act 3, boss) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 70 px tall, 63 px wide (seen from the front):
//   1. an hourglass of clear teal glass, two round bulbs 25 px wide on a neck of 4, hanging tilted (its top 22 degrees to the left);
//   2. luminous teal sand: the lower half of the top bulb and the bottom of the lower one, both surfaces askew, a ragged gush between;
//   3. a big golden ring (outside 63 px, 5 px thick), broken in three places: upper left with a loose piece in the gap, left, right;
//   4. inside it a second ring, darker bronze, deeper, turned about 28 degrees, broken into three pieces and a splinter at the bottom;
//   5. on top of the big ring a gold collar with a shining teal ball;
//   6. small gold splinters adrift round it.
// Nothing else: no eye, no pillars, no base. Bones the animation moves: body, orbit (the bronze ring and the splinters, turning for
// ever inside the golden one), head (the ball).
const { model, solid, mottle3, basis, sub, add, scl, dot, norm, len, smooth } = require('../sculpt');

const X = u => u - 31.5, rad = d => d * Math.PI / 180, m = model();
m.joint('body', null, [0, 31.5, 0]);

// ---- metal: brushed gold with a light ridge and a dark groove that follow the ring
const line = (r, at, w, color, t) => { const d = 1 - Math.abs(r - at) / w; return d > 0 ? { color, t: Math.min(1, d * 1.6) * t } : 0; };
const goldRing = solid(['#eac75e', '#d2ad4c', '#b7943f', '#967833', '#735b26'], { grad: 0, start: 1, paint: [mottle3(0.7, 7, 3), p => line(Math.hypot(p[0], p[1] - 31.5), 30.1, 1, '#f0d06e', 0.7), p => line(Math.hypot(p[0], p[1] - 31.5), 27.4, 0.9, '#85692c', 0.7), (p, n) => Math.abs(n[2]) < 0.6 ? 0.7 : 0] });
const collar = solid(['#e0bd5b', '#c7a54b', '#a5883d', '#806830'], { grad: 0, start: 0.9, paint: [mottle3(0.6, 4, 5), p => (p[1] > 65 ? { color: '#d8bb68', t: 0.6 } : 0)] });
const TURN = rad(28), AX = [Math.sin(TURN), 0, Math.cos(TURN)], IN = [X(31), 31.5, 0];
const bronze = solid(['#b58a3e', '#9b7432', '#7f5e29', '#614820', '#4b381b'], { grad: 0, start: 0.9, paint: [mottle3(0.6, 6, 8), (p, n) => (Math.abs(dot(n, AX)) < 0.7 ? 1.8 : 0), (p, n) => (Math.abs(dot(n, AX)) >= 0.7 ? line(len(sub(p, IN)), 24.9, 0.9, '#b38c46', 0.7) : 0)] });
const chip = solid(['#d2b25a', '#b99b48', '#957c3c'], { grad: 0, start: 0.8, paint: mottle3(0.8, 2, 3) });

// ---- the golden ring: angles off the art, 0 = right, 90 = up. A flat hoop and a narrower one standing proud of it
const arc = (n, parent, c, r, from, to, size, mat, axis, step = 12) => m.ring(n, parent, c, r, Math.max(1, Math.round((to - from) / step)), size, mat, { axis, from, to });
[['a', 18.5, 121], ['b', 133, 195], ['c', 202, 371.5]].forEach(([n, a, b]) => { arc('gold_' + n, 'body', [0, 31.5, 0], 29, a, b, [5, 4], goldRing); arc('ridge_' + n, 'body', [0, 31.5, 0], 29, a + 0.7, b - 0.7, [3, 6], goldRing); });
m.tilt('gold_bit', 'body', [X(14.7), 55.4, -0.5], [5, 4, 5], [6, 0, 38], goldRing);                  // the piece in the gap, slipped out a little

// ---- the bronze ring, turned inside it, and the splinters
m.joint('orbit', 'body', IN);
[['a', 51, 155], ['b', -41, 40], ['c', 164, 288]].forEach(([n, a, b]) => { arc('bronze_' + n, 'orbit', IN, 23.6, a, b, [4, 6], bronze, AX); });
arc('bronze_d', 'orbit', IN, 23.4, -66, -48, [4, 5], bronze, AX, 9);
[[[52.2, 61.6], [54.6, 59], 2.2], [[55, 57.3], [56.4, 56.8], 1.2], [[6.4, 8.8], [8.6, 6.6], 1.9], [[9.4, 5.9], [11.2, 4.6], 1.4], [[8.2, 41.4], [9.4, 40.8], 1.3]].forEach(([a, b, w], i) => m.taper('chip' + i, 'orbit', [[X(a[0]), a[1], -1], [X(b[0]), b[1], -1]], w, 0.5, chip, { parts: 2 }));

// ---- the hourglass: a turned body, [distance from the neck, radius], the same both ways, drawn as thin panes
const LEAN = rad(23), N = [X(30.8), 31, 0], A = [-Math.sin(LEAN), Math.cos(LEAN), 0], E1 = [Math.cos(LEAN), Math.sin(LEAN), 0], E2 = [0, 0, 1], SIDES = 12;
const prof = [[0, 2], [2.6, 3.2], [6.4, 8.8], [11, 12.4], [15.8, 12.3], [20, 8.7], [22.2, 4]], half = Math.tan(Math.PI / SIDES);
const radius = h => { h = Math.abs(h); for (let i = 0; i + 1 < prof.length; i++) if (h <= prof[i + 1][0]) return prof[i][1] + (prof[i + 1][1] - prof[i][1]) * (h - prof[i][0]) / (prof[i + 1][0] - prof[i][0]); return 0; };
const polar = p => { const q = sub(p, N), h = dot(q, A), a = dot(q, E1), b = dot(q, E2); return { h, r: Math.hypot(a, b), g: Math.atan2(b, a) * 180 / Math.PI }; };
// the sand lies askew in both bulbs: how far a point is above its surface
const SLOPE = Math.tan(rad(14)), LEVEL = { u: [X(25.5), 39.8], d: [X(36), 19] };
const above = (p, k) => p[1] - LEVEL[k][1] - SLOPE * (p[0] - LEVEL[k][0]);

const shine = p => {   // light along the edges that the front and the back show, two streaks on the left shoulder
  const { h, g } = polar(p), edge = Math.min(Math.abs(g), 180 - Math.abs(g));
  const streak = Math.max(...[[14, 4.2], [8.6, 1.4], [-10, 3]].map(([c, l]) => 1.5 - Math.hypot((h - c) / l, (Math.abs(g) - 142 + h) / 8)));
  if (streak > 0.1) return { color: '#b8f7e8', t: Math.min(1, streak) * 0.75 };
  return { color: '#92eeda', t: 0.8 * (1 - smooth((edge - 4) / 26)) };
};
const glass = solid(['#8ebdb2', '#7ca99f', '#6a948b'], { alpha: 105, grad: 0, start: 1, paint: [mottle3(0.5, 8, 2), shine] });
const sand = k => solid(['#8fe9d5', '#79d5c0', '#69c1ad', '#59a997'], { glow: true, grad: 0, start: 0.9, paint: [mottle3(0.6, 7, 4), p => Math.max(0, -above(p, k) - 2) * 0.13, p => { const { g } = polar(p), e = Math.min(Math.abs(g), 180 - Math.abs(g)); return { color: '#96f0dc', t: 0.45 * (1 - smooth(e / 24)) }; }] });
const sands = { u: sand('u'), d: sand('d') }, surface = solid(['#b6fbec', '#9ff3e0', '#8ee8d4'], { glow: true, grad: 0, start: 1, paint: mottle3(0.7, 6, 6) });
const gush = solid(['#6fc0ae', '#5fa99a', '#509586'], { glow: true, grad: 0, start: 1, paint: mottle3(0.7, 4, 3) });

// the gush from the neck to the lower sand
m.taper('gush_a', 'body', [[X(30.4), 32.4, 0], [X(31.8), 28.8, 0], [X(35.4), 26.8, 0]], 3, 5, gush, { parts: 4 });
m.taper('gush_b', 'body', [[X(35.6), 27.4, 0], [X(33.4), 24.6, 0], [X(32.6), 22.4, 0]], 4.8, 3.6, gush, { parts: 3 });
m.taper('gush_c', 'body', [[X(32.4), 23.4, 0], [X(33.6), 20.6, 0], [X(35.4), 17.4, 0]], 3.6, 7.6, gush, { parts: 4 });

/** A flat pane from a to b; keep(point, distance along it, distance from its middle line) says which pixels stay. Left out when empty. */
const pane = (name, a, b, w, face, mat, keep) => {
  const v = sub(b, a), l = len(v), n = Math.max(1, Math.ceil(l - 0.3)), y = norm(v), x = basis(v, face).map(r => r[0]);
  const ok = (u, q) => { const s = (l - n) / 2 + q + 0.5, t = u + 0.5 - w / 2; return keep(add(a, add(scl(y, s), scl(x, t))), s / l, t); };
  let any = false;
  for (let u = 0; u < w && !any; u++) for (let q = 0; q < n && !any; q++) any = ok(u, q);
  // one face only: it is drawn from both sides anyway, and two see-through faces in one place would flicker
  if (any) m.bar(name, 'body', a, b, [w, 0], mat, { ref: face, mask: (f, u, q, W, H) => f === 'north' && ok(u, H - 1 - q) });
};
for (const [k, s] of [['u', 1], ['d', -1]]) {
  const [px, py] = LEVEL[k], D = [Math.cos(rad(14)), Math.sin(rad(14)), 0];
  pane('level_' + k, add([px, py, 0], scl(D, -15)), add([px, py, 0], scl(D, 15)), 28, [-D[1], D[0], 0], surface, p => { const q = polar(p); return q.r < radius(q.h) - 0.2 && q.h * s > 0; });
  // a bright line round the edge of the sand, straight along every pane
  const edge = Array.from({ length: SIDES + 1 }, (_, j) => {
    const g = j * 2 * Math.PI / SIDES, d = add(scl(D, Math.cos(g)), scl(E2, Math.sin(g)));
    let t = 0;
    while (t < 20) { const q = polar(add([px, py, 0], scl(d, t))); if (q.r > radius(q.h) * 1.02) break; t += 0.05; }
    return add([px, py, 0], scl(d, t));
  });
  m.taper('edge_' + k, 'body', edge, 1, 1, surface, { parts: SIDES, curve: false, ref: [-D[1], D[0], 0] });
}
for (const kind of ['sand', 'glass']) for (const [k, s] of [['u', 1], ['d', -1]]) {
  for (let i = 0; i + 1 < prof.length; i++) for (let j = 0; j < SIDES; j++) {
    const g = (j + 0.5) * 2 * Math.PI / SIDES, R = add(scl(E1, Math.cos(g)), scl(E2, Math.sin(g))), [[h0, r0], [h1, r1]] = [prof[i], prof[i + 1]];
    const at = (h, r) => add(N, add(scl(A, h * s), scl(R, r))), w = Math.ceil(2 * Math.max(r0, r1) * half) + 1;
    pane(kind + '_' + k + i + '_' + j, at(h0, r0), at(h1, r1), w, R, kind === 'sand' ? sands[k] : glass, (p, t, x) => Math.abs(x) <= (r0 + (r1 - r0) * t) * half + 0.2 && (above(p, k) < 0) === (kind === 'sand'));
  }
  const [h, r] = prof[prof.length - 1], c = add(N, scl(A, h * s));                                      // the end of the bulb
  pane(kind + '_' + k + '_end', add(c, scl(E1, -r)), add(c, scl(E1, r)), 9, scl(A, s), kind === 'sand' ? sands[k] : glass, p => len(sub(p, c)) < r + 0.3 && (above(p, k) < 0) === (kind === 'sand'));
}

// ---- the ball on top
m.joint('head', 'body', [X(34), 62.4, 0]);
m.ball('socket', 'head', [X(34), 64, 0], [8, 4, 8], collar, { cut: 2, flat: 'down' });
const gem = solid(['#d6fff6', '#96f7e2', '#56e2c4', '#35c6a6', '#27a88c'], { glow: true, grad: 0, start: 0, paint: [p => Math.hypot(p[0] - X(33.4), p[1] - 67.4) * 0.5 + (p[0] > X(35.4) ? 1 : 0)] });
m.ball('gem', 'head', [X(34), 66.4, 0], [7, 7, 7], gem, { cut: 2 });

module.exports = { aeonglass: m.done({ render: 'translucent' }) };
