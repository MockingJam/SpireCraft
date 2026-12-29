// Two-Tailed Rat (Act 2, Underdocks) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 25 px tall, 31.5 px long:
//   * a rat on its hind legs, bent over like a hook: the back is one high round arch (top at 25 px), the neck comes down in
//     front and the long head hangs straight down from it, open air between head and chest up to 17.7 px;
//   * the head is one long smooth wedge, 4.5 px deep under the neck, 1 px at the snout, 10 px above the ground;
//   * shaggy grey-purple fur with ragged edges along the whole back, at the rump and at the ends of the "trousers";
//   * the end of the snout is a bare orange hook; a thin purple mouth line with a few tiny ivory teeth;
//   * slanted dark almond eyes with a small white glint; narrow pointed ears laid back along the head;
//   * thin arms: furry to the elbow, then bare orange forearms held in front of the chest, purple-grey fingers hanging;
//   * two fat furry drumsticks with a gap between them, thin bare orange shanks, very long flat feet with three dark purple toes;
//   * one bare ringed orange tail, 15 px, that splits into two thin whips, dark towards the end, with a small knob each.
// Bones the animation moves (SpireMobModel.rat): body, head, arm_l, arm_r, leg_l, leg_l_shin, leg_r, leg_r_shin, tail.
const { model, solid, stripe3, fade3, mottle3, noise3, hash3, sub, add, scl, cross, norm, dot, basis } = require('../sculpt');

// All points and paint are in the units of the art grid (25 tall); the model is built K times as large, because face, hands
// and whips need the pixels (the size in the game comes from sizes.js). Widths and thicknesses are model pixels.
const K = 1.5, big = p => scl(p, K), px = v => Math.max(1, Math.round(v * K));
const coat = (ramp, o) => solid(ramp, { ...o, y: o.y.map(v => v * K), paint: [].concat(o.paint || []).map(f => (p, n) => f(scl(p, 1 / K), n)) });
const m = model();
const joint = (n, p, at) => m.joint(n, p, big(at)), rod = (n, p, pts, w0, w1, mat, o) => m.taper(n, p, pts.map(big), w0, w1, mat, o), bar = (n, p, a, b, w, mat, o) => m.bar(n, p, big(a), big(b), w, mat, o), chain = (n, p, pts, w, mat, o) => m.chain(n, p, pts.map(big), w, mat, o);

/** A flat piece with the outline pts (convex), facing away from `inside`; only its outer face is drawn. along: its pixel rows. */
const facet = (name, parent, pts, mat, inside, along, g = 0.15) => {
  pts = pts.map(big); inside = big(inside);
  const k = pts.length, c = scl(pts.reduce((a, b) => add(a, b)), 1 / k);
  let n = [0, 0, 0];
  pts.forEach((p, i) => { n = add(n, cross(sub(p, c), sub(pts[(i + 1) % k], c))); });
  n = norm(n); if (dot(n, sub(c, inside)) < 0) n = scl(n, -1);
  const Q = basis(sub(along, scl(n, dot(along, n))), scl(n, -1)), q = pts.map(p => [0, 1].map(i => dot(sub(p, c), Q.map(r => r[i])))), xs = q.map(p => p[0]), ys = q.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = Math.max(1, Math.ceil(x1 - x0 - 0.1)), h = Math.max(1, Math.ceil(y1 - y0 - 0.1)), lx = (x0 + x1 - w) / 2, ly = (y0 + y1 - h) / 2;
  const turn = Math.sign(q.reduce((s, a, i) => s + a[0] * q[(i + 1) % k][1] - a[1] * q[(i + 1) % k][0], 0));
  m._put(m._add(name, parent, c, Q), [lx, ly, 0], [w, h, 1], mat, { mask: (f, px, py, W, H) => {
    if (f !== 'north') return false;
    // inside the outline, or no further than g from it (no long slivers at sharp corners)
    const u = px + 0.5 + lx, v = H - py - 0.5 + ly;
    let far = 99, within = true;
    q.forEach((a, i) => { const b = q[(i + 1) % k], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy; if (l2 < 0.003) return; if (turn * (dx * (v - a[1]) - dy * (u - a[0])) < 0) within = false; const t = Math.max(0, Math.min(1, ((u - a[0]) * dx + (v - a[1]) * dy) / l2)); far = Math.min(far, Math.hypot(u - a[0] - dx * t, v - a[1] - dy * t)); });
    return within || far <= g;
  } });
};
const mean = R => scl(R.reduce((a, b) => add(a, b)), 1 / R.length);
/** The skin between closed rings of points, both ends shut. */
const hull = (name, parent, rings, mat, reach = () => 0.15) => {
  const last = rings.length - 1;
  for (let i = 0; i < last; i++) {
    const A = rings[i], C = rings[i + 1], k = A.length, inside = scl(add(mean(A), mean(C)), 0.5);
    for (let j = 0; j < k; j++) {
      // a piece that is twisted is laid as two triangles, so that its corners do not stand out
      const t = (j + 1) % k, q = [A[j], A[t], C[t], C[j]], dir = sub(add(C[j], C[t]), add(A[j], A[t])), nn = cross(sub(q[2], q[0]), sub(q[3], q[1])), twist = Math.abs(dot(nn, sub(q[1], q[0]))) / Math.hypot(...nn);
      if (twist < 0.04 * K) facet(name + i + '_' + j, parent, q, mat, inside, dir, reach(j));
      else { const s = Math.hypot(...sub(q[0], q[2])) < Math.hypot(...sub(q[1], q[3])) ? 0 : 1; facet(name + i + '_' + j, parent, [q[s], q[s + 1], q[s + 2]], mat, inside, dir, reach(j)); facet(name + i + '_' + j + 'b', parent, [q[s + 2], q[(s + 3) % 4], q[s]], mat, inside, dir, reach(j)); }
    }
  }
  facet(name + '_capa', parent, rings[0], mat, mean(rings[1]), [0, 0, 1]); facet(name + '_capz', parent, rings[last], mat, mean(rings[last - 1]), [0, 0, 1]);
};

// points are given as in the art (yaw -75): u to the right, y up, and how far to the side (x > 0 is the near side)
const P = (u, y, x = 0) => [x, y, (u - 0.26 * x - 10) / 0.97], uOf = p => 10 + 0.97 * p[2] + 0.26 * Math.abs(p[0]);
/** An eight-sided ring from its front [u, y] to its back [u, y], hw to each side of cx; six-sided with flat = the side (-1 or 1) that nobody sees. */
const ring = (f, b, hw, cx = 0, flat = 0) => {
  const A = P(...f, cx), C = P(...b, cx), l = Math.hypot(...sub(C, A)), e = norm(sub(C, A)), c = Math.min(hw, l / 2) * 0.55, at = (x, t) => add([cx + x, A[1], A[2]], scl(e, t));
  if (flat) return [at(flat * (hw - 1.1), 0), at(-flat * (hw - c), 0), at(-flat * hw, c), at(-flat * hw, l - c), at(-flat * (hw - c), l), at(flat * (hw - 1.1), l)];
  return [at(-hw + c, 0), at(hw - c, 0), at(hw, c), at(hw, l - c), at(hw - c, l), at(-hw + c, l), at(-hw, l - c), at(-hw, c)];
};
const strand = p => (noise3([p[0] * 1.5, p[1] * 0.45, p[2] * 1.5], 1.4, 5) - 0.5) * 1.9;
const fur = coat(['#9d888c', '#83706f', '#725f62', '#5f4f53', '#4a3c40'], { y: [6, 25], grad: 3.0, start: 0.2, paint: [mottle3(0.5, 5, 3), strand] });
const furLeg = coat(['#8b777a', '#76646a', '#655458', '#4f4246'], { y: [4, 13], grad: 2.2, start: 0.4, paint: [mottle3(0.4, 4, 9), strand] });
const furHead = coat(['#8d797d', '#786668', '#6a595c', '#5c4c50'], { y: [12, 21], grad: 2.0, start: 0.5, paint: [mottle3(0.4, 3, 2), strand] });
const ear = coat(['#9d888c', '#8a767a'], { y: [17, 21], paint: (p, n) => (Math.abs(n[0]) > 0.7 && n[0] * p[0] > 0 ? '#7f6b70' : 0) });
const skin = coat(['#d9a384', '#cd9472', '#b57c5e'], { y: [10, 16], grad: 1.4, start: 0.4, paint: [mottle3(0.6, 2.5, 4), (p, n) => (n[1] < -0.3 ? '#a26d53' : 0)] });
const palm = coat(['#d9a78b', '#c5947b', '#a98072'], { y: [11, 15], grad: 2, start: 0.6 });
const finger = coat(['#a18a94', '#86707c', '#6e5a68'], { y: [10.5, 14], grad: 2.4, start: 0.5 });
const shank = coat(['#e8ae8c', '#d89a78', '#c2825f', '#a0624a'], { y: [0, 9], grad: 1.4, start: 0.6, paint: [mottle3(0.7, 2.5, 4), stripe3('#a9684c', { at: p => p[1], period: 1.7, width: 0.35, soft: 0.5, amount: 0.45 })] });
const tailSkin = coat(['#ebb391', '#db9f7f', '#c07f62'], { y: [8, 11], grad: 3, start: 0.6, paint: [stripe3('#a9684c', { at: p => p[2], period: 1.7, width: 0.35, soft: 0.5, amount: 0.55 })] });
const whip = coat(['#8a6660', '#71535a', '#5c434c'], { y: [5, 10], grad: 2.4, start: 0.4, paint: fade3('#d29677', { at: p => p[2], from: 20, to: 17, amount: 1 }) });
const toe = coat(['#8d7384', '#735c6d', '#584657'], { y: [0, 2], grad: 1, start: 1 });
const snout = coat(['#d28e5e', '#c98455', '#a8643f'], { y: [10, 13], grad: 3, start: 0.4 });
const ivory = coat(['#e4d6ae', '#d8c9a0'], { y: [9, 15] });
const eye = coat(['#1f2530', '#1f2530'], { y: [13, 18] }), glint = coat(['#f4f6f8', '#f4f6f8'], { y: [13, 18] }), gum = coat(['#4a3363', '#3f2b55'], { y: [13, 16] });

/** A lock of fur: a slab one pixel thick with a ragged end, w units wide (any fraction); only its outer face shows. */
const lock = (name, parent, a, b, w, mat, face, seed = 1, deep = 2) => {
  const W = Math.max(1, Math.ceil(w * K - 0.05)), g = Math.max(-0.3, (w * K - W) / 2);
  return bar(name, parent, a, b, [W, 1], mat, { ref: face, ...(g < -0.01 ? { inflate: +g.toFixed(3) } : {}), mask: (f, x, y) => f === 'south' && (y >= Math.floor(hash3(x, seed, 3, 7) * (deep + 1)) + ((x + seed) % 2)) });
};

joint('body', null, [0, 9.5, 2.4]);
joint('head', 'body', P(4.6, 19.8));
joint('arm_r', 'body', P(11.4, 17, 3.8)); joint('arm_l', 'body', P(8.6, 17, -3.8));
joint('leg_r', 'body', P(14, 11, 2.8)); joint('leg_l', 'body', P(8.6, 11.2, -2.8));
joint('tail', 'body', P(16, 9.4));

// the arch from the neck to the rump: rings that fan out from the inside of the bend [inner u, y, outer u, y, half width]
const ARCH = [[5.1, 18.0, 4.5, 22.7, 2.9], [6.5, 18.0, 7.6, 24.3, 3.5], [7.9, 17.6, 11, 24, 4], [8.7, 16.4, 14.2, 21.9, 4.4], [9, 14.8, 16.1, 18.9, 4.6], [9, 12.8, 16.8, 15.3, 4.6], [9.2, 10.8, 16.8, 11.5, 4.3], [10, 9, 16, 8.8, 3.3]];
const arch = ARCH.map(([a, b, c, d, w]) => ring([a, b], [c, d], w));
hull('trunk', 'body', arch, fur, j => (j === 1 || j === 7 ? -0.3 : 0.4));   // the flank reaches over the slanting faces under the arch, not the other way round
ARCH.slice(1).forEach((r, i) => { const q = ARCH[i], a = mean(arch[i]), b = mean(arch[i + 1]), w = Math.min(q[4], r[4]), d = Math.min(Math.hypot(q[2] - q[0], q[3] - q[1]), Math.hypot(r[2] - r[0], r[3] - r[1])); bar('in' + i, 'body', a, b, [Math.floor((w * 2 - 2.6) * K), Math.floor((d - (i < 4 ? 2.6 : 1.4)) * K)], fur, { over: 0.4 }); });
// rows of ragged fur lying down the back like shingles: along the flat top and on both slanting faces beside it, every row only
// as wide as its face, so that the fur runs round the back without an edge
const wide = (R, j) => Math.hypot(...sub(R[(j + 1) % 8], R[j])), half = (R, j) => scl(add(R[j], R[(j + 1) % 8]), 0.5), blend = (a, b, t) => add(scl(a, 1 - t), scl(b, t));
for (let i = 0; i < 7; i++) for (const t of [0, 0.5]) for (const j of [4, 3, 5]) {
  const A = arch[i], C = arch[i + 1], n = i * 2 + t * 2, a = blend(half(A, j), half(C, j), t), d = norm(sub(half(C, j), half(A, j))), across = norm(sub(blend(A[(j + 1) % 8], C[(j + 1) % 8], t), blend(A[j], C[j], t)));
  let o = cross(across, d); const c = blend(mean(A), mean(C), t); if (dot(o, sub(a, c)) < 0) o = scl(o, -1);
  const w = wide(A, j) * (1 - t) + wide(C, j) * t + 0.35, k = j === 4 ? 0 : 0.03;
  if (i === 6 && t && j !== 4) continue;
  lock('fur_b' + n + (j === 4 ? '' : j === 3 ? 'r' : 'l'), 'body', add(a, scl(o, 0.02 - k)), add(add(a, scl(d, 2.9)), scl(o, 0.42 - k)), w, fur, o, n * 3 + j);
}
for (const [i, t] of [[4, 0.42], [5, 0.42], [6, 0.5]]) for (const s of [-1, 1]) {      // the flank
  const [f, b] = s > 0 ? [2, 3] : [7, 6], a = add(scl(arch[i][f], 1 - t), scl(arch[i][b], t)), g = arch[i + 1], e = add(scl(g[f], 1 - t), scl(g[b], t)), d = norm(sub(e, a));
  lock('fur_f' + (s < 0 ? 'l' : 'r') + i, 'body', add(a, [s * -0.05, 0, 0]), add(add(a, scl(d, 3.2)), [s * 0.4, 0, 0]), 4.6, fur, [s, 0, 0], i * 5 + s);
}
// ragged hem of the rump and the front of the chest
for (const [n, a, b, w, f] of [['rump', P(16.4, 10.4), P(17.4, 7.9), 6, [0, 0.3, 1]], ['rump_a', P(15.3, 9.8), P(15.8, 7.4), 6, [0, 0.2, 1]]]) lock('hem_' + n, 'body', a, b, w, fur, f, w + n.length);

// the head, hanging down: one wedge from the neck to a straight edge at the snout, then the bare hook
const HEAD = [ring([4.4, 22.4], [6.9, 19.1], 2.45), ring([2, 20.8], [5.4, 17.7], 2.8), ring([0.4, 17.9], [4.3, 15.8], 2.3), ring([0.15, 15], [2.9, 13.8], 1.6), ring([0.35, 13], [1.9, 12.8], 0.95)];
hull('skull', 'head', HEAD, furHead);
bar('skull_in', 'head', P(4.6, 20.2), P(2.4, 16.4), [6, 4], furHead); bar('muzzle_in', 'head', P(2.3, 16.6), P(1.3, 13.4), [3, 2], furHead);
rod('snout', 'head', [P(1.1, 13.6), P(0.78, 12), P(0.95, 10.9), P(1.35, 9.95)], [2.3, 2.6], [0.6, 0.6], snout, { parts: 5 });
/** The point of the near side of the head that the art shows at [u, y]. */
const onHead = (u, y) => {
  const i = y > 13.8 ? 2 : 3, A = HEAD[i], C = HEAD[i + 1], inside = scl(add(mean(A), mean(C)), 0.5);
  const planes = A.map((a, j) => { const t = (j + 1) % 8, q = [a, A[t], C[t], C[j]], c = mean(q); let n = [0, 0, 0]; q.forEach((p, k) => { n = add(n, cross(sub(p, c), sub(q[(k + 1) % 4], c))); }); n = norm(n); return { c, n: dot(n, sub(c, inside)) < 0 ? scl(n, -1) : n }; });
  for (let x = 3.2; x > 0; x -= 0.05) { const p = P(u, y, x); if (planes.every(q => dot(q.n, sub(p, q.c)) <= 0)) return p; }
  return P(u, y, 0);
};
for (const s of [-1, 1]) {
  const n = s < 0 ? '_l' : '_r', side = p => [p[0] * s, p[1], p[2]], [i, j] = s > 0 ? [1, 2] : [0, 7], [a, b, c, d] = [HEAD[2][i], HEAD[2][j], HEAD[3][i], HEAD[3][j]];
  // the eye lies flush in the slanted face between brow and cheek: a dark almond, pointed above and below, a small glint in it
  let o = norm(cross(sub(b, a), sub(c, a))); if (o[0] * s < 0) o = scl(o, -1);
  const on = (h, t, k = -0.1) => add(add(scl(add(scl(a, 1 - t), scl(b, t)), h), scl(add(scl(c, 1 - t), scl(d, t)), 1 - h)), scl(o, k / K));
  rod('eye_up' + n, 'head', [on(0.38, 0.5), on(0.88, 0.84)], [1.5, 0.7], [0.4, 0.7], eye, { ref: o, parts: 3 });
  rod('eye_low' + n, 'head', [on(0.46, 0.55), on(0.02, 0.3)], [1.5, 0.7], [0.4, 0.7], eye, { ref: o, parts: 3 });
  rod('glint' + n, 'head', [on(0.24, 0.42, 0.02), on(0.58, 0.6, 0.02)], [0.7, 0.7], [0.6, 0.7], glint, { ref: o, parts: 1 });
  // the mouth: one thin purple line, a few tiny single teeth below it
  rod('mouth' + n, 'head', [[3.35, 15.2], [2.6, 14.2], [1.95, 13.2]].map(q => side(onHead(...q))), 0.8, 0.7, gum, { parts: 3 });
  [[2.95, 14.15], [2.5, 13.6], [2.1, 13.05]].forEach(([u, y], k) => { const p = onHead(u, y); rod('tooth' + k + n, 'head', [side(p), side(add(p, [0.12, -0.4, 0.12]))], 0.6, 0.4, ivory, { parts: 1 }); });
  // the ear: a narrow leaf laid back along the head
  rod('ear' + n, 'head', [[s * 2.35, 17.5, -8.3], [s * 2.65, 18.6, -8]], [0.7, 0.6], [1.7, 0.9], ear, { ref: [s, 0, 0], parts: 2 }); rod('ear_t' + n, 'head', [[s * 2.6, 18.4, -8.05], [s * 2.85, 19.7, -7.6], [s * 3.1, 21.3, -6.9]], [1.8, 0.9], [0.3, 0.4], ear, { ref: [s, 0, 0], parts: 5 });
}
[[1.45, 12.4], [1.4, 11.7], [1.5, 11]].forEach(([u, y], k) => rod('tooth_f' + k, 'head', [P(u - 0.25, y + 0.05), P(u + 0.3, y - 0.15)], 0.6, 0.4, ivory, { parts: 1 }));

// arms: furry upper arm, bare forearm in one bent piece, a bare palm, three separate fingers hanging from it
const arm = (n, s, sh, cuff, el, wr, hd, spread) => {
  hull(n + '_up', n, sh.map(([a, b, y, hw, cx]) => ring([a, y], [b, y], hw, cx)), fur);
  const mid = ([a, b, y, hw, cx]) => P((a + b) / 2, y, cx), hs = sh.map(q => q[3]);
  rod(n + '_in', n, sh.map(mid), [Math.min(...hs) * 1.5 * K, 1.5 * K], [Math.min(...hs) * 1.5 * K, 1 * K], fur, { parts: 3 });
  const tip = norm(sub(hd, wr));
  rod(n + '_low', n, [cuff, el, scl(add(el, wr), 0.5), wr], 1.12 * K, 0.85 * K, skin, { parts: 8 });
  const across = norm(sub(spread, scl(tip, dot(spread, tip))));
  rod(n + '_palm', n, [sub(wr, scl(tip, 0.1)), hd], [0.9 * K, 0.75 * K], [1.25 * K, 0.7 * K], palm, { ref: cross(across, tip), parts: 2 });
  [-1, 0, 1].forEach((k, i) => rod(n + '_finger' + i, n, [add(hd, add(scl(across, k * 0.52), scl(tip, -0.25))), add(hd, add(scl(across, k * 0.85), [0, -0.75 + Math.abs(k) * 0.15, 0])), add(hd, add(scl(across, k * 1.05), [0, -1.9 + Math.abs(k) * 0.25, 0]))], 0.55 * K, 0.27 * K, finger, { parts: 4 }));
};
arm('arm_r', 1, [[10.2, 12.8, 17.6, 0.7, 3.9], [9.9, 12.9, 15.9, 1.15, 4.3], [10.3, 12.7, 14.2, 1.15, 4.8], [10.8, 12.3, 12.6, 0.8, 5.3]], P(11.6, 13.3, 5.2), P(11.45, 12, 5.7), P(8.9, 13.1, 6), P(7.9, 12.5, 6), [0.15, 0, 1]);
arm('arm_l', -1, [[8, 10.4, 17.6, 0.7, -3.7], [7.5, 10, 16.2, 1.05, -4.2], [7.5, 9.1, 14.7, 0.8, -4.9]], P(8.3, 15.1, -4.9), P(8.1, 14.5, -5.1), P(7.6, 14.1, -5.2), P(7.1, 13.5, -5.2), [0.1, 0, 1]);

// legs: the near one behind, the far one ahead; each thigh a fat drumstick that narrows to a ragged cuff
const leg = (n, s, rings, knee, heel, toes) => {
  const cx = s * 3.2, R = rings.map(([a, b, y, hw]) => ring([a, y], [b, y], hw, cx, -s)), [a, b, y, hw] = rings[rings.length - 1], A = P(a, y, cx), C = P(b, y, cx), zc = (A[2] + C[2]) / 2, dz = (C[2] - A[2]) / 2;
  hull(n + '_thigh', n, R, furLeg);
  bar(n + '_in', n, P((rings[2][0] + rings[2][1]) / 2, rings[2][2], cx), P((a + b) / 2, y + 1, cx), [5, 5], furLeg);
  joint(n + '_shin', n, knee);
  rod(n + '_shank', n + '_shin', [add(knee, [0, 0.1, 0]), add(scl(knee, 0.45), scl(heel, 0.55)), add(heel, [0, -0.3, 0])], 2 * K, 1.15 * K, shank, { parts: 6 });
  // ragged fur running off the lower end of the thigh, one lock on every face of it
  for (const [q, from, long] of [[R.length - 2, 0.1, 1.3]]) R[0].forEach((_, j) => {
    const t = (j + 1) % R[0].length, a1 = scl(add(R[q][j], R[q][t]), 0.5), c1 = scl(add(R[q + 1][j], R[q + 1][t]), 0.5), d = sub(c1, a1), a = add(a1, scl(d, from)), e = norm(d), o0 = cross(norm(sub(R[q][t], R[q][j])), e), o = dot(o0, sub(a, mean(R[q]))) < 0 ? scl(o0, -1) : o0;
    lock(n + '_cuff' + q + '_' + j, n, add(a, scl(o, -0.22)), add(add(c1, scl(e, long)), scl(o, -0.12)), Math.hypot(...sub(R[q][t], R[q][j])) * (1 - from) + Math.hypot(...sub(R[q + 1][t], R[q + 1][j])) * from + 0.3, furLeg, o, 3 + j * 2 + q);
  });
  rod(n + '_heel', n + '_shin', [[heel[0], 0.95, heel[2]], [heel[0], 0.8, heel[2] + 1.05]], [1.3 * K, 1.4 * K], [0.9 * K, 0.9 * K], shank, { parts: 2 });
  const ball = add(heel, scl(sub(toes, heel), 0.6));
  rod(n + '_foot', n + '_shin', [[heel[0], 0.85, heel[2] + 0.55], [(heel[0] + ball[0]) / 2, 0.75, (heel[2] + ball[2]) / 2], [ball[0], 0.6, ball[2]]], [2, 2], [3, 1.4], shank, { parts: 3 });
  [-1, 0, 1].forEach((k, i) => rod(n + '_toe' + i, n + '_shin', [[ball[0] + k * 0.5, 0.65, ball[2] + 0.4], [ball[0] + k * 1.15, 0.6, (ball[2] + toes[2]) / 2], [toes[0] + k * 1.6, 0.2, toes[2] + Math.abs(k) * 0.7]], 1.3, 0.45, toe, { parts: 2 }));
};
leg('leg_r', 1, [[12.8, 14.8, 13.7, 0.9], [12, 15.5, 12.8, 2.1], [11, 15.9, 11.2, 2.8], [10, 15.2, 8.6, 2.9], [11.1, 15, 7, 2.35], [12.4, 14.9, 5.8, 1.7]], P(13.7, 6.6, 3.2), P(16.2, 1.2, 3.4), P(10, 0.5, 3.6));
leg('leg_l', -1, [[8, 10.4, 13.5, 0.9], [6.8, 10.8, 12.7, 2.1], [5.1, 10.1, 11.3, 2.8], [4.75, 9.1, 9.7, 2.8], [5.2, 8.6, 8.6, 2.3], [5.8, 7.9, 7.6, 1.65]], P(6.8, 8.2, -3.2), P(6.6, 1.2, -3.2), P(0.8, 0.5, -3.4));

// one tail that splits in two
rod('tail_r', 'tail', [P(15.6, 9.3), P(18.6, 8.9), P(21.2, 9.1), P(23.2, 9.6), P(25.4, 9.65)], 2.4, 1.4, tailSkin, { parts: 7 });
for (const [n, pts] of [['whip_a', [P(24.8, 9.75), P(27.4, 9.2, -1), P(29.6, 8, -2), P(31.1, 7.6, -2.6)]], ['whip_b', [P(24.8, 9.6), P(27.6, 8.7, 1), P(29.6, 6.7, 2), P(31.1, 5.8, 2.6)]]]) {
  rod(n, 'tail', pts, 0.7 * K, 0.38 * K, whip, { parts: 6 });
  const e = norm(sub(pts[3], pts[2])), k = t => add(pts[3], scl(e, t));
  rod(n + '_knob', 'tail', [k(-0.3), k(0.12)], 0.4 * K, 0.6 * K, whip, { parts: 2 }); rod(n + '_end', 'tail', [k(0.08), k(0.42)], 0.6 * K, 0.36 * K, whip, { parts: 2 });
}

module.exports = { two_tailed_rat: m.done() };
