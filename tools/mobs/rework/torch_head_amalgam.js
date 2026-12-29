// Torch Head Amalgam (Act 3, called by the Queen) - rebuilt from the STS2 art and its idle / buff / attack frames, 2026-12-29.
// Read off the art at 58 px tall (the topmost pixel is a spark), 51 px long; everything about it comes in threes:
//   1. three torches in place of heads: grey iron cages - a round cap, two curved claws, two long blades with a spear point, thin
//      hoops - with a fire in each: white-hot in the middle, yellow round it and up its tail, a green rim below and behind; it blows
//      back over the cap and breaks up into pointed tongues in a dark green smoke;
//   2. they hang on wires from three thin crooked arms: one straight out in front, one in a high arch over the back, one that
//      comes round the flank from an elbow behind;
//   3. no head: a dark trunk of seven thick strands wound round each other like a rope (they rise to the right on the side of the
//      picture), broad at the shoulders, cut off flat on top;
//   4. a wide crouch on three long bent legs: one stretched out to the front, one out to the side, one far behind;
//   5. grey-green hide, the ends of the arms and the clawed toes going over to a dull yellow.
// Bones the animation moves: body, head (the arm that arches over the top: the strike throws it forward), tent_0 (the arm in front),
// tent_1 (the arm round the flank), tent_2, tent_3, tent_4 (the three cages on their wires), leg_fl (front), leg_fr (side), leg_bl (behind).
const { model, solid, mottle3, fade3, add, scl, sub, dot, cross, norm, basis, smooth } = require('../sculpt');

// art coordinates -> model: seen from yaw -70; u = across the picture, y = up, w = toward the viewer
const YAW = 70 * Math.PI / 180, C = Math.cos(YAW), S = Math.sin(YAW), U0 = 31;
const P = (u, y, w = 0) => [(u - U0) * C + w * S, y, (u - U0) * S - w * C], Q = pts => pts.map(q => P(...q)), dir = (u, y, w) => [u * C + w * S, y, u * S - w * C];

// ---- colours
const hide = ['#8b9587', '#747e71', '#5f685c', '#4b5349', '#3a4139'];
const rough = [mottle3(0.55, 4, 3)];
const leg = solid(hide, { y: [0, 19], grad: 1.5, start: 0.6, paint: [...rough, fade3('#7d7c46', { from: 5, to: 1, amount: 0.8 })] });
const toe = solid(['#a3a062', '#8b894f', '#6f6d3f'], { y: [0, 4], paint: mottle3(0.4, 3, 6) });
// the trunk: rings of an oval barrel, and the strands wound round it. TURN = how far a strand has gone round (degrees) at height y:
// flat windings at the waist, steeper ones at the shoulders
const rings = [[12, 29, 5.6, 5], [16, 30.4, 7.6, 6.3], [24.5, 33.6, 7.8, 7], [30, 32.1, 9.8, 7.9], [34, 31.2, 10, 8], [36.4, 31.8, 8.6, 7.2], [38, 32.4, 6.8, 6]];   // y, middle, half length, half width
const ringAt = y => { let i = 0; while (i < rings.length - 2 && y > rings[i + 1][0]) i++; const [a, b] = [rings[i], rings[i + 1]], t = (y - a[0]) / (b[0] - a[0]); return a.map((v, k) => v + (b[k] - v) * t); };
const surf = (y, g, off = 0) => { const [, mid, a, b] = ringAt(y), r = g * Math.PI / 180; return P(mid + Math.cos(r) * (a + off), y, Math.sin(r) * (b + off)); };
const STRANDS = 7, STEP = 360 / STRANDS, K0 = 0.075, K1 = 0.0026, PHASE = 20;
const turn = y => Math.log((K0 + K1 * (y - 12.4)) / K0) / K1, heightAt = g => 12.4 + K0 * (Math.exp(K1 * g) - 1) / K1;
// painted along the strands themselves: lighter toward the lip, shaded where they go under the next one and on the edge that looks down
const across = (p, n) => {
  const y = Math.max(12.4, Math.min(38, p[1])), [, mid, a, b] = ringAt(y), g = Math.atan2((p[0] * S - p[2] * C) / b, (p[0] * C + p[2] * S + U0 - mid) / a) * 180 / Math.PI, v = (g + turn(y) - PHASE) / STEP + 20, f = v - Math.floor(v);
  const along = norm(sub(surf(y + 0.05, PHASE - turn(y + 0.05) + v * STEP), surf(y, PHASE - turn(y) + v * STEP)));
  if (dot(n, along) < -0.75) return -1.3;   // the small end faces that look down along the strand: the game darkens them, so they get a lighter colour
  return n[1] < -0.35 ? 1.1 : smooth((f - 0.35) / 0.6) * 1.4 - 0.5;
};
const trunk = solid(['#767d6c', '#5f6558', '#4d5249', '#3d423b', '#2f3430'], { y: [12, 40], grad: 0.4, start: 1.2, paint: [mottle3(0.35, 6, 7), across] });
const top = solid(['#565b4f', '#484c43', '#3c4039'], { grad: 0, start: 0.8, paint: mottle3(0.5, 6, 7) });
const gap = solid(['#666b60', '#3a3f38', '#33372f'], { y: [12, 40], grad: 0.4, start: 1, paint: (p, n) => (Math.abs(n[1]) > 0.8 ? -1 : 0) });
const limb = (yellow, from, to) => solid(['#929b92', '#7b847b', '#666e66', '#525952'], { grad: 0, start: 1, paint: [mottle3(0.5, 3, 4), fade3('#b0ac62', { at: p => Math.hypot(...sub(p, yellow)), from, to, amount: 0.95 })] });
const iron = solid(['#ccd6d2', '#b0bbb8', '#949f9d', '#788281'], { grad: 0, start: 1, paint: [mottle3(0.5, 3, 9), (p, n) => (n[1] > 0 ? -n[1] * 0.6 : 0)] });
const wire = solid(['#b8b35e', '#a39e50'], { grad: 0 });
const smoke = c => solid(['#5a863c', '#4f7538', '#547345', '#5c7453', '#62715f'], { grad: 0, start: 0, paint: [p => Math.max(0, p[1] - c[1] - 4) * 0.6, mottle3(0.35, 3, 5)] });
// white in the heart of the cage, yellow round it and all the way up the tail, green under it, along the back edge and at the tips
const U = dir(1, 0, 0);
const fire = (c, k) => solid(['#ffffd4', '#fdfda6', '#fcfc3a', '#d4f43c', '#8beb3f', '#74d43c'], { glow: true, grad: 0, start: 0, paint: [p => {
  const q = scl(sub(p, c), 1 / k), u = dot(q, U), y = q[1], back = (u - 0.3 - Math.max(0, y - 0.6) * 0.55) * 0.88;
  const hot = Math.min(2, Math.max(0, (Math.hypot(u, q[0] * S - q[2] * C) - 2.9) * 1.1 + Math.max(0, Math.abs(y + 1.2) - 1.1) * 1.7)), rim = Math.max(smooth((-3 - y) / 1.1), smooth((back - 1.6) / 0.9) * smooth((y + 1) / 2.5), smooth((y - 6) / 2) * 0.9);
  return hot + (4.2 - hot) * rim;
}, mottle3(0.2, 4, 8)] });
const spark = solid(['#e8e04a', '#dcd23e'], { glow: true, grad: 0 });

const m = model();
m.joint('body', null, P(32, 16));

// ---- trunk: a plain dark core, and the strands on it like windings of cloth: every slab goes under the strand above it and stands out
// at its lower lip, so that the furrows are real edges that run on without a step
const round8 = (n, a, b, hl, hw, mat, over) => [[0.93, 0.38], [0.7, 0.7], [0.38, 0.93]].forEach(([p, q], i) => m.bar(n + i, 'body', a, b, [Math.round(hw * 2 * q), Math.round(hl * 2 * p)], mat, { ref: dir(1, 0, 0), over }));
[[12.8, 17], [17, 24], [24, 30], [30, 34.5], [34.5, 36.6]].forEach(([y0, y1], i) => { const A = ringAt(y0), B = ringAt(y1); round8('core' + i + '_', P(A[1], y0), P(B[1], y1), (A[2] + B[2]) / 2 - 1.5, (A[3] + B[3]) / 2 - 1.5, gap, 0.2); });
round8('lid', P(32.4, 37.3), P(32.4, 38.3), 6.8, 6, top, 0);
/** A slab along a-b, its outer face (looking along nf) exactly through that line; it reaches `down` past it on one side and w - down toward `side`. */
const slab = (n, a, b, side, nf, w, down, mat) => {
  const v = sub(b, a), l = Math.hypot(...v), W = Math.ceil(w - 0.05), g = (w - W) / 2, N = Math.max(1, Math.ceil(l + 0.7 - 2 * g)), B = basis(v, nf), s = Math.sign(dot([B[0][0], B[1][0], B[2][0]], side));
  m._put(m._add(n, 'body', a, B), [s * (w / 2 - down) - W / 2, (l - N) / 2, -2 - g], [W, N, 2], mat, { inflate: +g.toFixed(3) });
};
const SEG = 20, END = turn(37.9), LEAN = 1.5, MID = 0.4;   // LEAN: how much farther out the lip is than the upper edge; MID: where on its width a strand is joined to its next piece
for (let i = 0; i < STRANDS; i++) for (let j = 0; j < SEG; j++) {
  const line = (t, d = 0) => surf(heightAt(t), PHASE + (i + MID) * STEP - t + d, 0.5 - LEAN * MID), t0 = END * j / SEG, t1 = END * (j + 1) / SEG, tm = (t0 + t1) / 2, A = line(t0), B = line(t1), t = norm(sub(B, A));
  const next = sub(line(tm, STEP / 2), line(tm, -STEP / 2)), side = sub(next, scl(t, dot(next, t))), w = Math.hypot(...side), up = scl(side, 1 / w);   // toward the strand above
  let n = cross(up, t); if (dot(n, sub(A, P(ringAt(A[1])[1], A[1]))) < 0) n = scl(n, -1);
  const c = Math.sqrt(1 - (LEAN / w) ** 2), k = LEAN / w;
  slab('strand' + i + '_' + j, A, B, sub(scl(up, c), scl(n, k)), add(scl(n, c), scl(up, k)), w + 0.6, w * MID, trunk);
}
// the strand that is slung round the hip, under the front thigh
m.taper('sling', 'body', Q([[24.2, 19, 1.5], [22.6, 16, 2.6], [23.4, 13.4, 4], [27, 12.2, 5.6], [31.5, 13.4, 6.4]]), [3, 2], [2, 1.6], trunk, { parts: 7 });

// ---- a cage: c = its middle, in art coordinates; top = where its wire begins
const cage = (n, parent, top, c, k = 1) => {
  const at = (u, y, w = 0) => P(c[0] + u, c[1] + y, c[2] + w), j = m.joint(n, parent, P(...top));
  m.taper(n + '_wire', j, [P(...top), at(0, 6)], 0.6, 0.5, wire, { parts: 2 });
  m.tilt(n + '_loop', j, at(0, 5.8), [1, 1, 1], [0, 20, 0], iron);
  m.tilt(n + '_knob', j, at(0, 5), [2, 1, 2], [0, 20, 0], iron);
  // the cap: eight-sided, a brim and a dome
  for (const a of [0, 45, 90, 135]) { m.tilt(n + '_brim' + a, j, at(0, 2.7), [7, 1, 3], [0, a + 20, 0], iron, { inflate: 0.15 }); m.tilt(n + '_cap' + a, j, at(0, 4), [5, 2, 2], [0, a + 20, 0], iron); }
  for (const s of [-1, 1]) {
    const e = s < 0 ? '_a' : '_b', o = { ref: dir(0, 0, s) }, on = (u, y) => at(u, y, s * 3.75);
    m.taper(n + '_claw' + e, j, [at(s * 3, 2.5), at(s * 3.9, 1.2), at(s * 3.6, -2.4), at(s * 5.6, -5), at(s * 4.6, -7.4)], [1.6, 1.6], [0.3, 0.3], iron, { parts: 10, ease: 1.9 });
    // the blade: a shaft that narrows, and a spear point whose slanting edges are straight slabs
    m.taper(n + '_blade' + e, j, [at(0, 2.6, s * 3.4), on(0, -2.2), on(0, -5.6)], [2, 0.9], [1.3, 0.9], iron, { parts: 3, ...o });
    for (const h of [-1, 1]) {
      const x = h < 0 ? 'l' : 'r';
      m.taper(n + '_flare' + e + x, j, [on(h * 0.35, -2.3), on(h * 0.85, -4.75)], [1, 1], [1, 1], iron, { parts: 1, ...o });
      m.taper(n + '_point' + e + x, j, [on(h * 0.85, -4.5), on(h * 0.08, -7.7)], [1, 1], [0.3, 0.6], iron, { parts: 3, ...o });
    }
  }
  for (const y of [0.6, -1.7]) m.taper(n + (y > 0 ? '_hoop_u' : '_hoop_d'), j, Array.from({ length: 7 }, (_, i) => at(Math.cos(i * Math.PI / 3) * 3.9, y, Math.sin(i * Math.PI / 3) * 3.9)), 0.5, 0.5, iron, { parts: 6, curve: false });
  // the fire: eight-edged pieces along a line that bends back over the cap, then pointed tongues in a dark smoke
  const f = fire(at(0, 0), k), K = pts => pts.map(q => q.map((v, i) => (i < 2 && q[1] > 0 ? v * k : v))), line = K([[0.1, -4.4], [0.1, -3], [0.2, 0.6], [1.6, 2.5], [2.8, 4.4], [3.5, 6]]);
  [...line.slice(1).map((q, i) => [line[i], q, [4, 5.1, 5, 4.7, 3.7][i]]), [[0.1, 0.3], [0, 2.4], 4.8]].forEach(([q0, q1, w], i) => { const a = at(...q0), b = at(...q1), v = scl(norm(sub(b, a)), 0.3); for (const r of [0, 1]) m.taper(n + '_fire' + i + 'ab'[r], j, [sub(a, v), add(b, v)], w, w, f, { parts: 1, ref: r ? add(dir(1, 0, 0), dir(0, 0, 1)) : dir(0, 0, 1) }); });
  [[[3, 5, 0.3], [3.5, 7, 0.9], [4.6, 9, 1.2], 2.6], [[3.2, 3.2, -0.5], [5, 4.4, -1.2], [6, 6.6, -1.9], 2.4], [[2.4, 4, 0.7], [2, 5.8, 1.2], [2.8, 7.4, 1.3], 2]].forEach(([a, b, d, w], i) => m.taper(n + '_tongue' + i, j, K([a, b, d]).map(q => at(...q)), w, 0.4, f, { parts: 4 }));
  const haze = smoke(at(0, 0));
  [[[5, 5.6, -0.3], 3.2], [[5.6, 7.6, 0.2], 3], [[6.4, 9.2, -0.3], 2.4], [[7.1, 10.8, 0.1], 1.6]].forEach(([q, s], i) => [[15, 25, 10], [50, 60, 35]].forEach((r, h) => { const W = Math.ceil(s); m.tilt(n + '_smoke' + i + 'ab'[h], j, at(...K([q])[0]), [W, W, W], r.map((v, a) => v + i * [37, 20, 29][a]), haze, { inflate: (s - W) / 2 }); }));
};

// ---- the arm in front
m.joint('tent_0', 'body', P(22, 33, 2));
m.taper('arm_a', 'tent_0', Q([[24.5, 31.5, 2], [20, 34, 3], [14.5, 35.6, 5], [10, 37.3, 6], [7, 36.6, 7], [4.4, 33.7, 7]]), 3.6, 1.6, limb(P(5, 35, 7), 11, 3), { parts: 10 });
m.taper('arm_a_t', 'tent_0', Q([[4.3, 34, 7], [5, 33, 7], [6, 32.6, 7]]), 1.5, 0.7, limb(P(5, 35, 7), 11, 3), { parts: 3 });
cage('tent_2', 'tent_0', [5.9, 32.8, 7], [6, 23.8, 7]);

// ---- the arm that arches over the top
m.joint('head', 'body', P(30, 34, 6.5));
const over = limb(P(25, 50, 9), 13, 4);
// its root winds round the edge of the trunk, thinning, and goes under the next strand
m.taper('arm_b_r', 'head', [surf(24.8, 196, -1.6), surf(25.4, 172, -0.3), surf(27.4, 134, 0.6), P(30.4, 32, 8.2)], 1.2, 2.7, over, { parts: 7 });
m.taper('arm_b', 'head', Q([[29.6, 30.8, 8.3], [30.4, 32, 8.2], [32.6, 38.8, 7], [35.6, 41.8, 5], [38.5, 43, 4], [38, 47, 4], [36.4, 50.6, 5], [33, 51.9, 6], [27.6, 51.2, 8], [22.6, 48.7, 10]]), 2.7, 1.1, over, { parts: 16 });
m.taper('arm_b_s', 'head', Q([[34.8, 33, 6.8], [34.6, 38, 6], [36.4, 41.4, 4.8], [38.3, 43.4, 4]]), 2.2, 1.9, over, { parts: 5 });
cage('tent_3', 'head', [22.5, 48.9, 10], [22.4, 39, 10], 1.05);

// ---- the arm round the flank
m.joint('tent_1', 'body', P(38, 36, 1));
const flank = limb(P(31, 31, 14), 9, 3);
m.taper('arm_c', 'tent_1', Q([[37, 35.4, 1], [39.4, 38.8, 2.5], [42.6, 42, 4]]), 2.6, 1.9, flank, { parts: 4 });
m.taper('arm_c_e', 'tent_1', Q([[42.4, 42.3, 4], [42.6, 38.4, 6], [42, 34.8, 9]]), 1.9, 1.7, flank, { parts: 4 });
m.taper('arm_c_f', 'tent_1', Q([[42.4, 34.5, 8.6], [38, 34.1, 11.5], [34, 34.7, 13], [31.4, 32.7, 14], [30.3, 29.6, 14]]), 1.7, 0.9, flank, { parts: 8 });
cage('tent_4', 'tent_1', [30.3, 30, 14], [30.1, 20.8, 14], 1.05);

// ---- legs: six-sided limbs, thick at the hip, a hard knee, a shin that thins to the ankle, a foot of clawed toes
const hex = (n, bone, pts, w0, w1, o) => {
  const v = norm(sub(pts[pts.length - 1], pts[0])), a = norm(cross(v, Math.abs(v[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0])), b = cross(v, a);
  for (let i = 0; i < 3; i++) m.taper(n + '_h' + i, bone, pts, [w0, w0 * 0.577], [w1, w1 * 0.577], leg, { ...o, ref: add(scl(a, Math.cos(i * Math.PI / 3)), scl(b, Math.sin(i * Math.PI / 3))) });
};
const legOf = (n, hip, thigh, knee, shin, toes) => {
  m.joint(n, 'body', P(...hip));
  hex(n + '_thigh', n, Q(thigh), 5.5, 4.1, { parts: 5 });
  m.ball(n + '_knee', n, P(...knee), [4, 4, 4], leg, { cut: 1 });
  hex(n + '_shin', n, Q(shin), 4.2, 2.6, { parts: 5, ease: 0.85 });
  toes.forEach((t, i) => m.taper(n + '_toe' + i, n, Q(t), [2.6, 2.2], [0.5, 0.5], toe, { parts: 4 }));
};
legOf('leg_fl', [25, 14.6, -1], [[27.5, 13.6, 0], [21, 13.6, -1.5], [15, 13.9, -2.5], [10.6, 12.9, -3]], [10.4, 12.8, -3], [[10.2, 13, -3], [10.9, 9.6, -3], [11.6, 5.6, -3], [11.8, 1.3, -3]],
  [[[12, 1.3, -2.6], [8.6, 2.4, -1.4], [6, 0.6, -0.4]], [[12, 1.3, -3.4], [8.8, 2.2, -4.8], [6.4, 0.5, -6]], [[11.2, 1.2, -3], [13.2, 1.2, -2.8], [14.4, 0.5, -2.8]]]);
m.taper('leg_fl_thorn', 'leg_fl', Q([[17.6, 15.3, -2], [16.6, 16.6, -2], [16.4, 17.6, -2]]), 1.7, 0.4, leg, { parts: 3 });
legOf('leg_fr', [27, 14.4, 4], [[27.4, 14.4, 2.4], [30, 13.9, 7], [33.6, 14.4, 11], [37.4, 12.6, 13]], [37.6, 12, 13.1], [[37.6, 12.8, 13], [38.1, 10.2, 13.3], [37, 7, 13.6], [34.6, 4.2, 13.8], [33.4, 1.3, 14]],
  [[[33.6, 1.3, 14.4], [31.6, 2, 16], [29.8, 0.4, 16.8]], [[33.2, 1.3, 14], [36.4, 1.8, 15.4], [39.6, 0.5, 16.2]], [[33.4, 1.2, 14.6], [34, 1.9, 17], [34.2, 0.4, 19]], [[33.4, 1.2, 14], [33.4, 1.2, 12], [33.4, 0.5, 10.8]]]);
legOf('leg_bl', [36, 17, -3], [[34, 16, -2], [38.6, 17.8, -6], [43, 18.2, -9.5], [47, 14.8, -12]], [47, 14.4, -12], [[47.4, 14.6, -12.2], [46.6, 10, -12.6], [44.6, 5.6, -13], [44.6, 1.3, -13]],
  [[[44.4, 1.3, -12.6], [48, 2.4, -11.6], [51.2, 1.4, -11]], [[44.4, 1.3, -13.4], [47.6, 2.2, -15.2], [50, 0.6, -16.4]], [[44.8, 1.2, -13], [43, 1.3, -13.2], [41.8, 0.5, -13.4]]]);

// sparks in the air above it, as tiny as in the art (the topmost one sets its height)
for (const [i, q] of [[26, 57.7, 8], [27, 53.2, 7.6], [12.2, 33.6, 7], [37, 24, 15]].entries()) m.tilt('spark' + i, 'body', P(...q), [1, 1, 1], [0, 20, 0], spark, { inflate: -0.22 });

module.exports = { torch_head_amalgam: m.done() };
