// Axebot (Act 3, Glory) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 50 px tall, 43 px wide, the robot
// turned 50 degrees and seen from a little above:
//   * the head is an ANVIL: a long pointed horn jutting forward (24 px from tip to heel in the art), a square block, a flat
//     heel undercut at the back; three + three glowing slits on each side; it lies nose-down on a round tilted collar;
//   * the body is one big rust-red ball, 23 px across, with a round furnace mouth glowing in its belly;
//   * four round sockets in the ball (two shoulders, two hips): rust hood, burning rim, grey joint ball, a plain rod coming out;
//   * forearms are sleeves that open toward the hand; out of the right one comes a double-bitted grey axe, out of the left
//     one a heavy eight-sided stone hammer;
//   * thin thigh rods, round knees, shins like bells (6 px wide at the knee, 13 at the hem) with a wavy red hem and three
// Bones the animation moves (data-driven): body, head, arm_l; big grey claws, three in front and one behind;
//   * rust red lit from the front, nearly black at the back.
// Bones the animation moves (data-driven): body, head, arm_l, arm_r, leg_l, leg_r.
const { model, solid, stripe3, mottle3, topLight, clamp, add, sub, scl, cross, norm, dot, len, basis } = require('../sculpt');

const rad = d => d * Math.PI / 180, C50 = Math.cos(rad(50)), S50 = Math.sin(rad(50)), S12 = Math.sin(rad(12)), C12 = Math.cos(rad(12));
/** The real point that the art shows at (u, v) of its grid, for a given x. */
const P = (u, v, x = 0) => { const z = (u - 27 - x * C50) / S50, w = x * S50 - z * C50; return [x, (v - 2 + w * S12) / C12, z]; };

const RUST = ['#784438', '#62372e', '#4e2c27', '#3b2220', '#291919'];
const back = p => clamp((p[2] + 2) / 13) * 0.9;                       // the light comes from the front
const rust = solid(RUST, { y: [16, 42], grad: 2.8, start: 0.9, paint: [mottle3(0.45, 5, 3), back] });
const plate = solid(['#8c4839', '#773c30', '#5f3129', '#492723'], { y: [36, 48], grad: 1.6, start: 1.2, paint: [mottle3(0.4, 4, 7), topLight(0.5), p => clamp((p[2] + 2) / 10) * 0.6] });
const hood = solid(['#8c4839', '#773c30', '#5f3129', '#492723'], { y: [18, 42], grad: 1.4, start: 0.3, paint: [mottle3(0.4, 4, 7), topLight(0.4), p => clamp(p[2] / 10) * 0.5] });
const rod = solid(['#784237', '#62352d', '#4d2a25', '#3a211f'], { y: [18, 38], grad: 1.4, start: 1, paint: [mottle3(0.35, 4, 11), topLight(0.4)] });
const shin = solid(['#6d3f35', '#58322b', '#452824', '#34201e', '#261919'], { y: [4, 19], grad: 1.2, start: 1.5, paint: [mottle3(0.45, 4, 5), topLight(0.3)] });
const hem = solid(['#944534', '#7d392c', '#632e26'], { y: [3, 9], grad: 1, start: 0.5, paint: mottle3(0.3, 3, 2) });
const steel = solid(['#878180', '#706a69', '#5a5554', '#454141'], { y: [20, 41], grad: 1.0, start: 1.0, paint: [mottle3(0.5, 4, 9), topLight(0.3)] });
const edge = solid(['#a8a19f', '#918a88', '#79736f'], { y: [20, 41], grad: 0.8, start: 0.6, paint: mottle3(0.4, 3, 4) });
const stone = solid(['#75706e', '#5f5a59', '#4c4847', '#3a3737'], { y: [27, 43], grad: 1.4, start: 0.7, paint: [mottle3(0.6, 4, 21), topLight(0.3)] });
const claw = solid(['#8a827f', '#736b69', '#5c5654', '#464140'], { y: [0, 6], grad: 1.6, start: 0.3, paint: mottle3(0.4, 3, 13) });
const dark = solid(['#2c1a19', '#211413'], { y: [0, 45] });
const slit = solid(['#ffb163', '#ff9148', '#f27a36'], { y: [38, 48], glow: true }), line = solid(['#ff9f55', '#f58540'], { y: [6, 16], glow: true });
const fire = solid(['#ff9a3e', '#f7812f', '#e56a28'], { y: [22, 40], grad: 1.4, start: 0.2, glow: true });
const furnace = solid(['#ff9a3e', '#f7812f', '#e56a28'], { y: [22, 34], grad: 1.4, start: 0.2, glow: true, paint: stripe3('#ffd07a', { at: p => p[0] + 1.35, period: 2.7, width: 1.1, soft: 0.6, amount: 0.9 }) });

const m = model();
/** Two directions across an axis. */
const across = a => { const u = norm(cross(Math.abs(a[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], a)); return [u, cross(a, u)]; };
const around = ([u, v], g) => add(scl(u, Math.cos(rad(g))), scl(v, Math.sin(rad(g))));
/** A round disc of four crossing bars: diameter d, side = d * 0.41, t thick along the axis. */
const disc = (name, parent, c, axis, d, side, t, mat) => { const a = norm(axis), uv = across(a); for (let i = 0; i < 4; i++) { const e = scl(around(uv, i * 45), d / 2); m.bar(name + i, parent, sub(c, e), add(c, e), [side, t], mat, { ref: a }); } };
/** A round (eight-sided) rod or cone through pts, d0 thick at the start and d1 at the end: four flat tapers crossing. */
const oct = (name, parent, pts, d0, d1, mat, o = {}) => { const uv = across(norm(sub(pts[pts.length - 1], pts[0]))); for (let i = 0; i < 4; i++) m.taper(name + 'abcd'[i], parent, pts, [d0, d0 * 0.41], [d1, d1 * 0.41], mat, { ...o, ref: around(uv, i * 45) }); };
/**
 * A block from A to B whose sides run straight from w0 to w1 (a number or [across, deep], neither more than twice the other):
 * rods half as thick as the wide end that close up like a fan. No ledges.
 */
const pair = v => (Array.isArray(v) ? v : [v, v]);
const frus = (name, parent, A, B, w0, w1, mat, { ref, back = 0.3 } = {}) => {
  const p0 = pair(w0), p1 = pair(w1), [, , z] = axes(sub(B, A), ref), x = axes(sub(B, A), ref)[0];
  const one = [0, 1].map(j => Math.abs(p0[j] - p1[j]) < 0.05), t = [0, 1].map(j => (one[j] ? p0[j] : Math.max(p0[j], p1[j]) / 2));
  const W = Math.max(1, Math.ceil(t[0] - 0.05)), g = Math.max(-0.45, (t[0] - W) / 2), D = Math.max(1, one[1] ? Math.round(t[1] - 2 * g) : Math.ceil(t[1] - 2 * g - 0.15)), dd = D + 2 * g;
  let k = 0;
  for (const i of one[0] ? [0] : [-1, 1]) for (const j of one[1] ? [0] : [-1, 1]) {
    const q = (p, w) => add(p, add(scl(x, i * (w[0] - t[0]) / 2), scl(z, j * Math.max(0, w[1] - dd) / 2))), a = q(A, p0), v = sub(q(B, p1), a), l = len(v), N = Math.max(1, Math.ceil(l + back - 2 * g));
    m._put(m._add(name + '_' + k++, parent, a, basis(v, z)), [-W / 2, l - N - g, -D / 2], [W, N, D], mat, Math.abs(g) > 0.005 ? { inflate: +g.toFixed(3) } : {});
  }
};
const axes = (d, ref) => { const y = norm(d), r = ref || (Math.abs(y[2]) > 0.8 ? [0, 1, 0] : [0, 0, 1]), z = norm(sub(r, scl(y, dot(r, y)))); return [cross(y, z), y, z]; };
/** A smooth four-sided horn or claw from a over the control point b to the tip c: its width halves from stop to stop. */
const fang = (name, parent, [a, b, c], w0, mat, { ref, stops = [0, 0.54, 0.77, 0.9, 1] } = {}) => {
  const at = t => add(add(scl(a, (1 - t) ** 2), scl(b, 2 * t * (1 - t))), scl(c, t * t));
  stops.slice(1).forEach((t, i) => { const w = pair(w0).map(v => v / 2 ** i); frus(name + i, parent, at(stops[i]), at(t), w, i === stops.length - 2 ? [w[0] / 2, w[1]] : w.map(v => v / 2), mat, { ref }); });
};
/** A round knob without notches at its corners. */
const knob = (name, parent, c, d, mat, cut = 2) => { m.ball(name, parent, c, [d, d, d], mat, { cut }); const k = d - 2 * cut + 1; m.tilt(name + '_in', parent, c, [k, k, k], [0, 0, 0], mat, { inflate: 0.3 }); };
/** A ball: rows of slabs that touch it. */
const globe = (name, parent, c, R, rows, t, mat) => rows.forEach(([lat, n, w, h], r) => {
  for (let i = 0; i < n; i++) {
    const f = 2 * Math.PI * (i + (r % 2) * 0) / n, d = [Math.sin(f) * Math.cos(rad(lat)), Math.sin(rad(lat)), -Math.cos(f) * Math.cos(rad(lat))], up = [-Math.sin(f) * Math.sin(rad(lat)), Math.cos(rad(lat)), Math.cos(f) * Math.sin(rad(lat))], q = add(c, scl(d, R - t / 2));
    m.bar(name + r + '_' + i, parent, sub(q, scl(up, h / 2)), add(q, scl(up, h / 2)), [w, t], mat, { ref: d });
  }
});

// ---- the ball
const mid = [0, 28.5, 0], R = 11.6;
m.joint('body', null, mid);
globe('ball', 'body', mid, R, [[0, 12, 6, 6], [30, 12, 6, 6], [-30, 12, 6, 6], [-62, 6, 7, 6]], 3, rust);
m.box('body', [-4, 17, -4], [8, 1, 8], rust);
m.box('body', [-5, 20, -5], [10, 17, 10], rust);
disc('crown', 'body', [0, 36.6, 0], [0, 1, 0], 17, 7, 3, rust);
m.box('body', [-4.5, 37, -4.5], [9, 2, 9], rust);
// the furnace mouth
m.box('body', [-4, 24, -12.4], [8, 8, 1], furnace);
m.ring('mouth', 'body', [0, 28, -12], 5, 10, [2, 4], rust, { axis: [0, 0, 1] });
// the collar under the head
const lean = norm([0, 10.5, -4.8]);
disc('collar_a', 'body', add(mid, scl(lean, 10.2)), lean, 14, 6, 4, plate);
disc('collar_b', 'body', add(mid, scl(lean, 13)), lean, 12, 5, 4, plate);

// ---- the anvil, nose down by 8 degrees
const N = 8, hub = [0, 41, -5];
m.joint('head', 'body', hub);
const H = (x, y, z) => [x, hub[1] + (y - 41) * Math.cos(rad(N)) + (z + 5) * Math.sin(rad(N)), hub[2] + (z + 5) * Math.cos(rad(N)) - (y - 41) * Math.sin(rad(N))];
const slab = (name, x, y, z, size, mat, more = 0) => m.tilt(name, 'head', H(x, y, z), size, [N + more, 0, 0], mat, more ? { inflate: -0.17 } : {});
slab('block_a', 0, 43.8, -9.3, [9, 7, 7], plate);
slab('block_b', 0, 44.1, -3, [8, 7, 7], plate);
slab('band_a', 0, 43.4, -13.2, [10, 7, 2], plate);
slab('band_b', 0, 42.9, -14.7, [8, 6, 2], plate);
slab('heel_top', 0, 46.4, 3, [8, 2, 9], plate);
slab('heel_mid', 0, 45, 1.6, [7, 3, 5], plate);
m.bar('heel_low', 'head', H(0, 42.4, -0.6), H(0, 45.8, 6.4), [7, 2], plate);
slab('neck', 0, 40.6, -6, [8, 3, 8], plate);
fang('horn', 'head', [[0, 42.5, -14.6], [0, 42.6, -21], [0, 41.7, -28.4]], [7.6, 6], plate, { stops: [0, 0.52, 0.76, 0.9, 1] });
for (const s of [-1, 1]) {
  const n = s < 0 ? 'l' : 'r';
  [-11.2, -9.4, -7.6].forEach((z, i) => slab(`slit_${n}${i}`, s * 4.3, 43.6, z, [1, 4, 1], slit, 9));
  [-4.8, -3.1, -1.4].forEach((z, i) => slab(`slit_${n}${i + 3}`, s * 3.8, 44.2, z, [1, 4, 1], slit, 9));
}

// ---- sockets: a round burning hole, a hood round it (a thicker lid over the upper half), and in it the grey joint ball of the
// limb, set back and up so that a crescent of fire stays open below and in front
const limb = (name, d0, r, hole, ballD) => {
  const d = norm(d0), c = add(mid, scl(d, R - 0.3)), n = name.replace('_', 'sock_'), u0 = norm(cross([0, 1, 0], d)), v0 = cross(d, u0), aft = scl(u0, u0[2] > 0 ? 1 : -1);
  disc(n + '_fire', 'body', c, d, hole, Math.round(hole * 0.41), 1, fire);
  m.ring(n + '_hood', 'body', add(c, scl(d, r > 5 ? 0.2 : 0)), r, 12, [2, r > 5 ? 3 : 2], hood, { axis: d });
  const at = add(c, scl(d, 0.6));
  m.joint(name, 'body', at);
  knob(name + '_ball', name, add(add(c, scl(d, -0.8)), add(scl(v0, 0.8), scl(aft, 0.7))), ballD, steel, ballD > 5 ? 2 : 1);
  return at;
};
const sr = limb('arm_r', [0.78, 0.6, -0.1], 5.3, 9, 7), sl = limb('arm_l', [-0.78, 0.6, -0.1], 5.3, 9, 7);
const hr = limb('leg_r', [0.9, -0.36, 0.08], 4.7, 8, 5), hl = limb('leg_l', [-0.9, -0.36, 0.0], 4.7, 8, 5);

// ---- arms: rod, elbow, sleeve
const arm = (name, S, elbow, tail, mouth, r) => {
  const a = norm(sub(mouth, tail)), uv = across(a), q = k => sub(mouth, scl(a, k));
  oct(name + '_rod', name, [S, elbow], 3.2, 3.2, rod, { parts: 1 });
  knob(name + '_elbow', name, scl(add(tail, elbow), 0.5), 4, rod, 1);
  for (let i = 0; i < 4; i++) frus(name + '_sleeve' + i, name, sub(tail, scl(a, 0.8)), q(1.6), [3.6, 1.5], [r * 2 - 0.3, r * 0.82], rod, { ref: around(uv, i * 45) });
  // the open mouth: a rim round a dark hole
  for (let i = 0; i < 8; i++) { const e = around(uv, i * 45); m.bar(name + '_rim' + i, name, add(q(2), scl(e, r - 0.55)), add(mouth, scl(e, r - 0.45)), [3, 1], rod, { ref: e }); }
  disc(name + '_dark', name, q(1.6), a, r * 2 - 1.2, 2, 1, dark);
};
const mr = [9.5, 30, -19], ml = [-8.4, 31, -17];
arm('arm_r', sr, [13.6, 28.6, -11.6], [14, 27.2, -9.6], mr, 3.3);
arm('arm_l', sl, [-13.6, 29, -9.5], [-14, 28, -8], ml, 3.2);

// the axe: a shaft, two bits that are narrow at the shaft and flare in a hollow curve to a long bright edge with sharp corners
const hx = P(12.4, 30.2, 7), sa = norm(sub(hx, mr)), up = norm(sub([0, 1, 0], scl(sa, sa[1]))), flat = norm(cross(sa, up));
m.bar('axe_shaft', 'arm_r', sub(mr, scl(sa, 3)), add(hx, scl(sa, 4)), [2, 2], steel, { ref: flat });
m.bar('axe_eye', 'arm_r', sub(hx, scl(sa, 1.5)), add(hx, scl(sa, 1.5)), [3, 3], steel, { ref: flat });
for (const s of [1, -1]) {
  const n = 'axe_' + (s > 0 ? 'a' : 'b'), at = (r, g) => add(hx, add(scl(up, s * r * Math.cos(rad(g))), scl(sa, r * Math.sin(rad(g)))));
  frus(n + '_root', 'arm_r', at(0.6, 0), at(4, 0), [2.4, 2], [3.6, 2], steel, { ref: flat });
  frus(n + '_bit', 'arm_r', at(3.8, 0), at(7.4, 0), [3.6, 1], [7.2, 1], steel, { ref: flat });
  for (const k of [-1, 1]) {
    const q = [-3, 14, 26, 35, 43].map((g, i) => at([7.3, 7.5, 7.8, 8.2, 8.7][i], k * g));
    frus(n + '_edge' + (k < 0 ? 'f' : 'g') + 0, 'arm_r', q[0], q[1], [2, 1.4], [2, 1.4], edge, { ref: flat }); frus(n + '_edge' + (k < 0 ? 'f' : 'g') + 1, 'arm_r', q[1], q[2], [2, 1.4], [1.4, 1.4], edge, { ref: flat });
    frus(n + '_edge' + (k < 0 ? 'f' : 'g') + 2, 'arm_r', q[2], q[3], [1.4, 1.2], [0.8, 1.2], edge, { ref: flat }); frus(n + '_edge' + (k < 0 ? 'f' : 'g') + 3, 'arm_r', q[3], q[4], [0.8, 1], [0.4, 1], edge, { ref: flat });
  }
}
// the hammer: an eight-sided block of stone across its handle
const hc = P(4.6, 34.2, -6), hd = norm(sub(P(6.9, 40, -6), P(3, 28.3, -6))), grip = P(6, 32.4, -6.2), ha = norm(sub(grip, ml));
m.bar('ham_shaft', 'arm_l', sub(ml, scl(ha, 3)), grip, [2, 2], steel);
m.bar('ham_mid', 'arm_l', sub(hc, scl(hd, 4)), add(hc, scl(hd, 4)), [7, 7], stone, { ref: ha });
for (const s of [1, -1]) frus('ham_' + (s > 0 ? 'a' : 'b'), 'arm_l', add(hc, scl(hd, s * 3.4)), add(hc, scl(hd, s * 6.9)), 7, 4.2, stone, { ref: ha });

// ---- legs: rod, knee, bell, hem, claws
const leg = (name, S, knee, top, foot, rt, rb, kd) => {
  oct(name + '_rod', name, [S, knee], 3.2, 3.2, rod, { parts: 1 });
  // the knee: one round ball with a seam, sunk into the top of the bell
  knob(name + '_knee', name, knee, kd, { ...rod, solid: { ...rod.solid, paint: [...rod.solid.paint, (p, n) => (n[1] < -0.3 ? -0.9 : 0), (p, n) => (Math.abs(n[0]) < 0.6 && n[1] > -0.3 && p[1] > knee[1] - 1.5 && Math.abs(p[0] - knee[0] - (kd % 2 ? 0 : 0.5)) < 0.5 ? { color: '#341d1b', t: 0.7 } : 0)] } });
  const a = sub(foot, top), uv = across(norm(a));
  for (let i = 0; i < 4; i++) frus(name + '_bell' + i, name, top, foot, [rt * 2, rt * 0.83], [rb * 2, rb * 0.83], shin, { ref: around(uv, i * 45) });
  // three glowing lines on the two front corners
  for (const s of [-1, 1]) [0.42, 0.58, 0.74].forEach((t, i) => {
    const e = norm([s, 0, -1]), r = rt + (rb - rt) * t, q = add(add(top, scl(a, t)), scl(e, r + 0.1)), v = [e[2] * 1.5, 0, -e[0] * 1.5];
    m.bar(`${name}_line${s < 0 ? 'a' : 'b'}${i}`, name, sub(q, v), add(q, v), [1, 1], line, { ref: [0, 1, 0], inflate: -0.2 });
  });
  // the hem dips between the claws
  const ring = [...Array(8).keys()].map(i => { const g = rad(i * 45), y = [1.5, 0.4, -0.7, 0.2, 1.2, 0.2, -0.7, 0.4][i]; return add(foot, [Math.sin(g) * (rb + 0.4), y, -Math.cos(g) * (rb + 0.4)]); });
  ring.forEach((q, i) => m.bar(`${name}_hem${i}`, name, q, ring[(i + 1) % 8], [2, 2], hem, { over: 0.4 }));
  m.box(name, [foot[0] - 3, 1, foot[2] - 3], [6, 4, 6], claw);
  // claws: smooth cones, the back in one line from under the hem to a point on the ground
  [[0, 13.2, 5.8], [48, 12.4, 5.6], [-48, 12.4, 5.6], [180, 11, 4.6]].forEach(([g, r, w], i) => {
    const d = [Math.sin(rad(g)), 0, -Math.cos(rad(g))], q = (k, y) => add([foot[0], y, foot[2]], scl(d, k));
    fang(`${name}_claw${i}`, name, [q(2.5, w * 0.56), q(8.4, w * 0.5), q(r, 0.25)], w, claw, { ref: [0, 1, 0] });
  });
};
leg('leg_r', hr, P(29.2, 18.8, 11), P(30.8, 17.2, 11.3), P(33.4, 6, 12), 3.4, 6.3, 7);
leg('leg_l', hl, P(12.7, 19.4, -11), P(13.8, 17.8, -11.2), P(14.3, 6.8, -12), 3.3, 6, 6);

module.exports = { axebot: m.done() };
