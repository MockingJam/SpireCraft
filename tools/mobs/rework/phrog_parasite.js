// Phrog Parasite (Act 1 elite, Overgrowth) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 51 px tall, 52 px long:
//   * a frog blown up like a ball: body 38 long, 32 high (y 15-47), carried well off the ground by the worms, not by the frog;
//   * dark olive back, lighter on the flanks, and a big clean bright yellow belly that reaches up the side to y 34, brown only
//     along its lower edge and behind;
//   * the real head: small, almost black, hanging limp at the lower front (y 12-20), a brown throat behind it;
//   * twelve fat segmented worms, olive and tan, with dark rings: four walk as legs, one sticks out in front, two stand up in
//     front and on top, one curls over the flank, two leave at the back, one loops beside the head, one on the belly;
//   * glowing yellow-green boils, domes with a darker crescent below: three big (front, top front, top back), three small ones
//     on the near side;
//   * the frog's own thin dark arms and legs dangle, each with three fingers that end in round pads.
// Bones the animation moves (generic): body, head, tent_0..7 (worms), leg_fl, leg_fr, leg_bl, leg_br (the worms it walks on).
const { model, solid, mottle3, sub, add, scl, dot, cross, norm, len, smooth } = require('../sculpt');

const Z = 30, P = (X, y, x = 0) => [x, y, X - Z];        // a point of the art: X along the picture, y up, x to the side (+ = near)
const C = [0, 31, -0.5], R = [16.5, 16.4, 19];           // the ball: middle and half axes
const m = model();

/** A flat outer face through the given points (in order round the edge): a plate one pixel thick of which only the outside shows. */
function plate(name, parent, pts, mat, out, up) {
  const c = scl(pts.reduce(add), 1 / pts.length);
  let n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
  if (dot(n, out) < 0) n = scl(n, -1);
  const y = norm(sub(up, scl(n, dot(up, n)))), x = cross(y, n), q = pts.map(p => [dot(sub(p, c), x), dot(sub(p, c), y)]);
  const lo = [0, 1].map(k => Math.min(...q.map(p => p[k]))), hi = [0, 1].map(k => Math.max(...q.map(p => p[k]))), W = Math.ceil(hi[0] - lo[0] + 0.2), H = Math.ceil(hi[1] - lo[1] + 0.2), mid = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2];
  const area = q.reduce((s, p, i) => { const r = q[(i + 1) % q.length]; return s + p[0] * r[1] - r[0] * p[1]; }, 0), sg = Math.sign(area);
  const inside = (u, v) => q.every((p, i) => { const r = q[(i + 1) % q.length], l = Math.hypot(r[0] - p[0], r[1] - p[1]); return l < 0.01 || sg * ((r[0] - p[0]) * (v - p[1]) - (r[1] - p[1]) * (u - p[0])) / l > -0.3; });
  const a = add(add(c, add(scl(x, mid[0]), scl(y, mid[1] - H / 2))), scl(n, -0.5));
  m.bar(name, parent, a, add(a, scl(y, H)), [W, 1], mat, { ref: n, mask: (f, px, py, w, h) => f === 'south' && inside(px + 0.5 - w / 2 + mid[0], h - py - 0.5 - h / 2 + mid[1]) });
}
// the art looks at it a little from the front, so what stands out to the side is drawn further back: SHIFT takes that out again
const SHIFT = 0.13, V = (X, y, x = 0) => P(X - SHIFT * x, y, x);
const onBall = (X, y, side = 1) => { let x = 0; const b = (y - C[1]) / R[1]; for (let i = 0; i < 6; i++) { const a = (X - SHIFT * x - Z - C[2]) / R[2]; x = side * R[0] * Math.sqrt(Math.max(0, 1 - a * a - b * b)); } return V(X, y, x); };
const normal = p => norm(sub(p, C).map((v, i) => v / (R[i] * R[i])));

// ---- colours. fit(): takes out the difference between faces that look up and down (the game lights them 1.0 and 0.4), so that
// the plates of the ball run into each other, and keeps a colour below the point where the painter would clip it
const LA = norm([0.2, 1, -0.7]), LB = norm([-0.2, 1, 0.7]), lamp = n => Math.min(1, (Math.max(0, dot(LA, n)) + Math.max(0, dot(LB, n))) * 0.6 + 0.4);
const meanLight = y => { const h = Math.sqrt(Math.max(0, 1 - y * y)); let s = 0; for (let i = 0; i < 16; i++) s += lamp([h * Math.cos(i * Math.PI / 8), y, h * Math.sin(i * Math.PI / 8)]); return s / 16; };
const gain = y => Math.pow(0.8 / (y >= 0 ? 0.62 + 0.38 * y : 0.62 + 0.22 * y), 0.6);
const fit = (c, n, rise = 0.12) => { const y = n[1], k = gain(y), f = gain(0) * 0.625 * (1 + rise * y) / (k * meanLight(y)), v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) * f), top = Math.max(...v) * k / 255; return '#' + v.map(x => Math.round(Math.max(0, top > 1 ? x / top : x)).toString(16).padStart(2, '0')).join(''); };
const mixHex = (a, b, t) => { t = Math.max(0, Math.min(1, t)); return '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join(''); };
const ramp = (list, t) => { t = Math.max(0, Math.min(0.9999, t)) * (list.length - 1); const i = Math.floor(t); return mixHex(list[i], list[i + 1], t - i); };

const boils = [[onBall(40.6, 44, 1), 7], [onBall(18, 42.4, -1), 7], [P(12.4, 35.6, 5), 6], [onBall(26, 39.8), 4], [onBall(31.2, 43), 2], [onBall(20.2, 23.8), 4], [onBall(36, 40, -1), 5], [onBall(27, 33, -1), 3], [onBall(44, 27, -1), 4]];
const roots = [[onBall(12.4, 21), 2], [onBall(21.4, 39), 2], [P(26.4, 46.6, 1), 1.6], [onBall(29.4, 38), 2], [onBall(45, 35.4), 2.2], [onBall(46, 31), 2], [onBall(37.4, 26), 2], [onBall(33, 37, -1), 2], [onBall(23, 20.5), 2], [onBall(37.6, 20), 2]];
const edge = [[-5, -9], [13, 16], [15, 20], [17, 24], [20, 28], [23, 31], [28, 33.8], [33, 34.8], [40, 34.5], [45, 33], [50, 30]];   // where the belly begins: X, y
const bellyTop = X => { for (let i = 0; i + 1 < edge.length; i++) if (X <= edge[i + 1][0]) { const t = (X - edge[i][0]) / (edge[i + 1][0] - edge[i][0]); return edge[i][1] + t * (edge[i + 1][1] - edge[i][1]); } return 30; };
const soft = mottle3(1, 5, 4);
const skinC = p => {
  const X = p[2] + Z + SHIFT * Math.abs(p[0]), y = p[1], wob = soft(p);
  if (y < bellyTop(X) + 0.6 + wob * 0.3) {   // belly: one clean bright area, brown only along the lower edge and behind; a thin brown ring round what grows out of it
    let c = ramp(['#f0de4a', '#e8d244', '#dcbc3e', '#c69a34', '#a27428'], (22 - y) / 9 + Math.max(0, X - 42) / 20 + wob * 0.05);
    for (const [q, w] of boils) { const d = len(sub(p, q)); if (d > w / 2 && d < w / 2 + 0.9) c = mixHex(c, '#8a6420', 0.6); }
    for (const [q, w] of roots) { const d = len(sub(p, q)); if (d > w && d < w + 0.8) c = mixHex(c, '#8a6420', 0.6); }
    return c;
  }
  // back: rim shade on top, in front and behind, clear olive on the flanks
  let c = ramp(['#b4af06', '#a8a204', '#969104', '#787204', '#5f5906', '#4c4606'], 0.98 - 1.0 * Math.abs(p[0]) / R[0] + Math.max(0, y - 41) * 0.03 + Math.max(0, 17 - X) * 0.04 + wob * 0.1);
  for (const [q, w] of boils) { const d = len(sub(p, q)) - w / 2; if (d > 0 && d < 2) c = mixHex(c, '#2a2803', d < 1.1 ? 0.85 : 0.35); }
  for (const [q, w] of roots) { const d = len(sub(p, q)) - w; if (d < 1.5) c = mixHex(c, '#2f2c04', d < 0.7 ? 0.8 : 0.35); }
  return c;
};
const skin = solid(['#8f8a08', '#4e4804'], { grad: 0, start: 0, paint: (p, n) => fit(skinC(p), n) });
// a boil: light, with a darker crescent along its lower and hind edge
const crescent = p => { let b = null, bd = 1e9; for (const e of boils) { const d = len(sub(p, e[0])) / e[1]; if (d < bd) { bd = d; b = e; } } const r = sub(p, b[0]), v = (-r[1] * 0.8 + r[2] * 0.6) / (b[1] / 2); return smooth((v - 0.25) / 0.3); };
const boilM = solid(['#d9e850', '#c8d83c'], { grad: 0, start: 0, glow: true, paint: p => mixHex('#d9e850', '#b0be1a', crescent(p)) }), boilTop = solid(['#e9f474', '#dfec5c'], { grad: 0, start: 0.6, glow: true });
const dark = solid(['#4a4608', '#262402'], { grad: 0, start: 0, paint: (p, n) => fit(ramp(['#545009', '#454107', '#343104', '#262402'], (20.5 - p[1]) / 11 + soft(p) * 0.12), n, 0.3) });
const throat = solid(['#b27a30', '#99662a', '#7d521c', '#654114'], { y: [11, 20], grad: 1.8, start: 0.4, paint: mottle3(0.5, 3, 6) });
const limb = solid(['#5c5906', '#4a4604', '#3f3c04', '#302d03'], { y: [5, 38], grad: 1.6, start: 0.3, paint: mottle3(0.4, 3, 8) }), armM = solid(['#4c4905', '#3f3c04', '#343103'], { y: [20, 33], grad: 1.2, start: 0.6 });
const slit = solid(['#746e10', '#5f590a'], { y: [11, 20] }), black = solid(['#201e03', '#171602'], { y: [11, 20] });
const worm = (c, seed) => solid(c, { y: [0, 50], grad: 0, start: 1, paint: [mottle3(0.9, 4, seed), (p, n) => -0.7 * n[1]] });
const olive = worm(['#d0b43a', '#b59d2c', '#9b8520', '#806b17', '#67540e'], 3), tan = worm(['#e8b562', '#d29b4a', '#b9823b', '#9c6a2f', '#805524'], 5), rust = worm(['#cc943a', '#b77d2d', '#a16a23', '#88561b', '#704615'], 7), pale = worm(['#ecc67e', '#dcb066', '#c4944c', '#a37638'], 9);
// rings round a worm: a dark line with a light one beside it, every three pixels along each piece
const rings = { }; for (const f of ['north', 'south', 'east', 'west']) rings[f] = (x, y, w, h) => (h - 1 - y) % 3 === 1 ? { color: '#3f2e08', t: 0.4 } : (h - 1 - y) % 3 === 2 ? { color: '#f0d070', t: 0.22 } : null;

// ---- the ball: ten plates round, five rows and two caps, meeting at shared corners
m.joint('body', null, P(29.5, 24));
// rows of corners: [height, width], shares of the half axes; the belly wall goes far down nearly upright, so that it catches light
const rows = [[-0.95, 0.36], [-0.8, 0.66], [-0.54, 0.91], [0.27, 0.963], [0.695, 0.719], [0.951, 0.309]], N = 10, at = ([h, r], lo) => { const b = lo * Math.PI / 180; return [C[0] + R[0] * 1.02 * r * Math.sin(b), C[1] + R[1] * 1.02 * h, C[2] - R[2] * 1.02 * r * Math.cos(b)]; };
for (let r = 0; r + 1 < rows.length; r++) for (let i = 0; i < N; i++) {
  const l0 = (i - 0.5) * 360 / N, l1 = (i + 0.5) * 360 / N, q = [at(rows[r], l0), at(rows[r], l1), at(rows[r + 1], l1), at(rows[r + 1], l0)], c = scl(q.reduce(add), 0.25);
  plate(`ball${r}_${i}`, 'body', q, skin, sub(c, C), [0, 1, 0]);
}
for (const s of [-1, 1]) plate(s < 0 ? 'cap_d' : 'cap_u', 'body', Array.from({ length: N }, (_, i) => at(rows[s < 0 ? 0 : 5], (i - 0.5) * 360 / N)), skin, [0, s, 0], [0, 0, -1]);
m.ball('core', 'body', C, [28, 28, 32], skin, { cut: 10 });                                               // well inside, behind the seams

// ---- boils: round domes standing on the skin, a smaller lighter round piece on top
boils.forEach(([c, w], i) => {
  const n = i === 2 ? norm([0.35, 0.2, -1]) : normal(c), a = add(c, scl(n, -1.5)), b = add(c, scl(n, w > 4 ? 1.6 : 0.9)), side = Math.abs(n[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0], t = norm(cross(n, side)), s2 = norm(cross(t, n));
  if (w < 3) { m.bar(`boil${i}`, 'body', a, b, [w, w], boilTop, { ref: s2 }); return; }
  const up = scl(s2, (s2[1] < 0 ? -1 : 1) * 0.5), round = (name, p, q, d, mat) => (d > 3 ? [s2, t, add(s2, t), sub(s2, t)] : [s2, t]).forEach((ref, k) => m.bar(`${name}_${k}`, 'body', add(p, scl(n, k * 0.07)), add(q, scl(n, k * 0.07)), [d, d > 6 ? 3 : d > 3 ? 2 : 1], mat, { ref }));
  round(`boil${i}`, a, b, w, boilM);
  if (w > 4) round(`boil_t${i}`, add(c, up), add(add(b, up), scl(n, 0.9)), w - 3, boilTop); else m.bar(`boil_t${i}`, 'body', add(c, up), add(add(b, up), scl(n, 0.6)), [w - 2, w - 2], boilTop, { ref: s2 });
});

// ---- the limp head: narrow, with a round muzzle
m.joint('head', 'body', P(14.5, 20.5));
m.bar('head_a', 'head', P(15, 21), P(11.8, 17.2), [8, 6], dark, { over: 0.4 });
m.bar('head_b', 'head', P(12.2, 18), P(9.9, 13.8), [6, 5], dark, { over: 0.3 });
m.ball('muzzle', 'head', P(9.2, 13.7), [5, 5, 4], dark, { cut: 1 });
for (const s of [-1, 1]) {
  const e = s < 0 ? '_l' : '_r';
  m.ball('lid' + e, 'head', P(11.6, 18.6, s * 3), [3, 3, 3], dark, { cut: 1 });
  m.tilt('slit' + e, 'head', P(8.85, 16.8, s * 2.5), [1, 2, 1], [-28, 0, 0], slit);
  m.box('head', P(7.1, 14.4, s * 1.2 - 0.5), [1, 1, 1], black);
}
m.box('head', P(7.1, 12.4, -2), [4, 1, 1], black);
m.bar('throat_a', 'head', P(16.6, 19.6), P(15.4, 14.6), [9, 6], throat, { over: 0.4 });
m.bar('throat_b', 'head', P(15.6, 15.6), P(17.2, 11.6), [6, 4], throat, { over: 0.4 });

// ---- worms: the first point sinks into the ball; joint: where the bone turns, if not at the root; tip: false leaves out the rounded end
const W = (name, pts, mat, { w = 3, joint, tip = true, sink = 1.5 } = {}) => {
  const q = pts.map(p => V(...p));
  q[0] = add(q[0], scl(norm(sub(C, q[0])), sink));
  m.joint(name, 'body', joint || q[0]);
  m.chain(name + '_w', name, q, q.slice(1).map(() => [w, w]), mat, { detail: rings });
  const e = q[q.length - 1], d = norm(sub(e, q[q.length - 2]));
  if (tip) m.bar(name + '_tip', `${name}_w_${q.length - 2}`, e, add(e, d), [w - 1, w - 1], mat);
};
W('tent_0', [[16.6, 21.6, 7.4], [13, 20.6, 8.6], [9.6, 19.7, 9.4], [5.6, 20, 10.4], [1.2, 20.3, 11]], olive, { sink: 2.5 });
W('tent_1', [[22.4, 38, 12.2], [18.8, 41, 14], [16, 43.8, 15], [15, 46.8, 15]], rust, { tip: false });
W('tent_2', [[26.7, 45, 1], [24.2, 46.9, 1.2], [23.5, 49.2, 1.2], [25.6, 50.7, 1]], pale, { w: 2, tip: false, sink: 1 });
W('tent_3', [[29, 37.8, 13.6], [31.8, 35.4, 17], [33, 31, 19], [30.8, 27.6, 19.4], [26.6, 26.4, 18.8], [21.8, 27.6, 17.2]], rust);
W('tent_4', [[44.2, 34.4, 6], [48, 37.2, 7.2], [49, 41.4, 7.6], [50.9, 45.2, 7.6]], olive, { tip: false });
W('tent_5', [[45, 31.4, 7], [49.2, 29.8, 8.4], [51, 26.6, 8.8], [51.2, 23.2, 8.8]], tan, { tip: false });
W('tent_6', [[15, 31, -8], [10, 29.6, -9.4], [9.8, 26, -9.8], [13.2, 23.4, -8.4]], olive, { sink: 0 });
W('tent_7', [[36.6, 26.4, 14.6], [38.8, 24, 16], [42.4, 23.2, 14.4], [45.6, 25.2, 10.4]], olive, { tip: false });
W('worm_far', [[33, 37.4, -13], [36, 34.6, -17], [36.4, 30, -18.6], [33.4, 27, -18.8], [29.4, 27.2, -18]], tan);
// the four it walks on: their joints stand nearly over their feet, so that a step does not swing them off the ground
W('leg_fl', [[16.4, 20, -6.6], [12.8, 13.4, -8.4], [13.8, 9.4, -8.8], [14.6, 6, -8.8], [13.4, 3.2, -8.8], [10.4, 1.7, -8.6]], olive, { joint: P(14, 20, -7), tip: false });
W('leg_fr', [[23, 21, 10.6], [20.4, 15.6, 12], [18.8, 10.8, 12], [20.8, 5.8, 11.6], [23, 3, 11.5], [25.6, 1.7, 11.4], [28.4, 2.9, 11.4]], olive, { joint: P(24.5, 21, 10.6), tip: false });
W('leg_bl', [[29.6, 18.4, -7.4], [32.2, 15, -9], [31.2, 9.8, -9.4], [33.2, 5, -9.4], [37.4, 2, -9.4]], tan, { joint: P(34, 19, -8) });
W('leg_br', [[37.4, 20, 9.4], [42.2, 16.8, 11], [44, 11, 11.4], [44, 5.6, 11.2], [47.2, 1.9, 11]], olive, { joint: P(43, 20, 10) });

// ---- the frog's own limbs, hanging
const paw = (name, parent, wrist, tips, mat) => tips.forEach((t, i) => { m.bar(`${name}_f${i}`, parent, wrist, t, [1, 1], mat, { over: 0.2 }); m.tilt(`${name}_p${i}`, parent, t, [2, 2, 2], [0, 0, 0], mat); });
const thin = (name, pts, w, mat) => m.chain(name, 'body', pts.map(p => V(...p)), w.map(v => [v, v]), mat);
// the near arm grows out of the skin, a round elbow, the hand spread over the yellow belly
thin('arm_near', [[21, 32.2, 13], [28.3, 30.5, 17.4], [30.6, 27, 17.4], [31.6, 24.2, 16.8]], [2, 2, 1], armM);
m.ball('elbow_near', 'arm_near_1', V(28.3, 30.5, 17.4), [3, 3, 3], armM, { cut: 1 });
paw('hand_near', 'arm_near_2', V(31.6, 24.2, 16.8), [V(31.4, 21, 17), V(33.4, 20.6, 16.8), V(35, 22.8, 16.6)], armM);
for (const [n, s] of [['hind_r', 1], ['hind_l', -1]]) {
  thin(n, [[34, 37.6, 14 * s], [37.4, 32.4, 17 * s], [40.8, 28, 17.4 * s], [47, 26.2, 14 * s], [48.8, 21, 13.4 * s], [47.6, 17.6, 13.2 * s]], [3, 3, 2, 3, 2], limb);
  paw(n + '_foot', n + '_4', V(47.6, 17.6, 13.2 * s), [V(44.4, 18.2, 13.6 * s), V(45.6, 12.8, 13.4 * s), V(48.2, 13.4, 12.4 * s)], limb);
}
thin('arm_far', [[21, 19, -10], [21.2, 14, -12], [23, 9.8, -12.2]], [3, 2], limb);
paw('hand_far', 'arm_far_1', V(23, 9.8, -12.2), [V(25.8, 11.4, -12.6), V(26.2, 7.8, -12.4), V(24.8, 5.4, -12)], limb);

module.exports = { phrog_parasite: m.done() };
