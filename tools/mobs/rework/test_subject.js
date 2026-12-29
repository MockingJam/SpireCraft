// Test Subject (Act 3 boss, Glory) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 50 px tall, 80 px long, the
// beast turned 60 degrees and seen from a little above:
//   * a pale green, smooth-skinned lizard-hound, sprawling on four bent legs; the front half is a different animal:
//   * a huge lemon-yellow grub neck in folds with a big hooded head - the upper jaw a downcurved beak with a jagged edge, the
//     lower one short and upturned, wide open; pink tongue hanging out with a lime green tip; NO eyes but a cluster of seven
//     black freckles on each side above the mouth;
//   * two closed buds on the neck with freckles of their own: they are the heads it grows in its second and third form;
//   * a tan leather collar round the chest, zipped in front, with a dial, a blue display and a stud; two ribbed black hoses with
//     pale blue rims stand out of its top; thin wires run to a leather pouch on the back with a blue and a red clamp;
//   * a yellow belly bulging out behind the collar;
//   * a very thick tail in segments that curls up and forward over the back; eight golden, forked, flame-shaped spikes from the
//     rump to the tip of the tail; golden forked claws, two in front and one behind on each foot.
// The skin is made of slabs whose edges meet (tube), freckles and teeth are small pieces of their own, not paint.
// Bones the animation moves (data-driven): body, head, jaw, head_2, head_3 (shown from the 2nd / 3rd form), tail, tail_1,
// leg_fl, leg_fr, leg_bl, leg_br.
const { model, solid, stripe3, fade3, mottle3, topLight, clamp, add, sub, scl, cross, norm, dot, len, basis } = require('../sculpt');

const rad = d => d * Math.PI / 180, C = 0.5, S = Math.sin(rad(60)), S12 = Math.sin(rad(12)), C12 = Math.cos(rad(12));
/** The real point that the art shows at (u, v) of its grid, for a given x. */
const P = (u, v, x = 0) => { const z = (u - 45.75 - x * C) / S, w = x * S - z * C; return [x, (v - 6.6 + w * S12) / C12, z]; };

const GREEN = ['#c4e08c', '#aecd72', '#98b85e', '#7b984b', '#60773a'], YELLOW = ['#eef06a', '#dfe35a', '#cfd34d', '#bdc044', '#a7a83c'];
const seam = stripe3('#74905a', { at: p => Math.atan2(p[1] - 27, p[2] - 17) * 13, period: 6.4, width: 1, soft: 2, amount: 0.5, where: p => p[2] > 5 && (p[2] > 21 || p[1] > 28) });
// faces that look down stay light: the game darkens them already
const under = k => (p, n) => (n[1] < 0 ? n[1] * k : 0);
// (yellow and gold turn olive in the shade: their undersides are painted lighter still)
const lit = color => (p, n) => (n[1] < -0.25 ? { color, t: Math.min(1, (-n[1] - 0.25) * 1.8) } : 0);
const hide = solid(GREEN, { y: [8, 40], grad: 1.2, start: 0.2, paint: [under(1), mottle3(0.4, 6, 3), topLight(0.3), fade3('#c6cb62', { at: p => p[1], from: 14, to: 10, amount: 0.8, where: p => p[2] > 14 }), seam] });
const limb = solid(GREEN, { y: [0, 22], grad: 1.1, start: 0.3, paint: [under(1), mottle3(0.4, 5, 8), topLight(0.3)] });
const belly = solid(YELLOW, { y: [6, 22], grad: 1, start: 0.2, paint: [under(1.6), mottle3(0.35, 5, 4), lit('#fbfb8c')] });
const gold = solid(['#ffd02c', '#ffc81a', '#f8bd16', '#eeb014'], { y: [0, 50], grad: 0.3, start: 0.4, paint: [mottle3(0.4, 3, 2), topLight(0.3), lit('#ffdf5c')] });
const tan = solid(['#d6a55c', '#c08c47', '#a27236', '#7f5627'], { y: [8, 35], grad: 1.6, start: 0.3, paint: [mottle3(0.4, 4, 6), topLight(0.3)] });
const hose = solid(['#5c5c5e', '#474749', '#343436'], { y: [28, 45], grad: 0.8, paint: topLight(0.4) }), hole = solid(['#29292b', '#1e1e20'], { y: [28, 45] });
const rim = solid(['#c4dcea', '#a3bfd0', '#84a0b2'], { y: [28, 45], grad: 0.6 }), wire = solid(['#a9c0cc', '#91a9b6'], { y: [20, 45] });
const blue = solid(['#62b8f4', '#3d97dc', '#2c78b8'], { y: [10, 40], grad: 0.6 }), redMat = solid(['#f2484a', '#d92f33', '#a92327'], { y: [20, 32], grad: 0.8 }), black = solid(['#1b1a10', '#17160c'], { y: [0, 50] }), dial = solid(['#f2f7fa', '#d8e4ea'], { y: [8, 20] });

// ---- the head, given in the place of the first one; the others are smaller copies, moved and turned
const FRECKLES = [[-44.9, 42.7, 0.9, 1.9, -25], [-46.3, 40.9, 0.7, 1.6, -65], [-47, 42.8, 0.6, 1.1, 45], [-48, 41.4, 0.55, 1.1, 60], [-49.3, 40.6, 0.65, 1.5, 45], [-47.7, 39.9, 0.5, 0.9, 65]];   // [z, y, width, length, slant] on the side of the head
const hub = [0, 36, -38], headAt = [0, 34.7, -35.8];   // the place of the head's own measures, and where the first head sits
const m = model();
/**
 * A block from A to B whose sides run straight from w0 to w1 (a number or [across, deep], neither more than twice the other):
 * rods half as thick as the wide end that close up like a fan. No ledges.
 */
const pair = v => (Array.isArray(v) ? v : [v, v]);
const frus = (name, parent, A, B, w0, w1, mat, { ref, back = 0.3, skin = false } = {}) => {   // skin: A and B lie on the outer face
  const p0 = pair(w0), p1 = pair(w1), [, , z] = axes(sub(B, A), ref), x = axes(sub(B, A), ref)[0];
  const one = [0, 1].map(j => Math.abs(p0[j] - p1[j]) < 0.05), t = [0, 1].map(j => (one[j] ? p0[j] : Math.max(p0[j], p1[j]) / 2));
  const W = Math.max(1, Math.ceil(t[0] - 0.05)), g = Math.max(-0.45, (t[0] - W) / 2), D = Math.max(1, one[1] ? Math.round(t[1] - 2 * g) : Math.ceil(t[1] - 2 * g - 0.15)), dd = D + 2 * g;
  let k = 0;
  for (const i of one[0] ? [0] : [-1, 1]) for (const j of one[1] ? [0] : [-1, 1]) {
    const q = (p, w) => add(p, add(scl(x, i * (w[0] - t[0]) / 2), scl(z, skin ? -dd / 2 : j * Math.max(0, w[1] - dd) / 2))), a = q(A, p0), v = sub(q(B, p1), a), l = len(v), N = Math.max(1, Math.ceil(l + back - 2 * g));
    m._put(m._add(name + '_' + k++, parent, a, basis(v, z)), [-W / 2, l - N - g, -D / 2], [W, N, D], mat, Math.abs(g) > 0.005 ? { inflate: +g.toFixed(3) } : {});
  }
};
const axes = (d, ref) => { const y = norm(d), r = ref || (Math.abs(y[2]) > 0.8 ? [0, 1, 0] : [0, 0, 1]), z = norm(sub(r, scl(y, dot(r, y)))); return [cross(y, z), y, z]; };
/** A smooth four-sided horn or claw from a over the control point b to the tip c: its width halves from stop to stop. */
const fang = (name, parent, [a, b, c], w0, mat, { ref, stops = [0, 0.54, 0.77, 0.9, 1] } = {}) => {
  const at = t => add(add(scl(a, (1 - t) ** 2), scl(b, 2 * t * (1 - t))), scl(c, t * t));
  stops.slice(1).forEach((t, i) => { const w = pair(w0).map(v => v / 2 ** i); frus(name + i, parent, at(stops[i]), at(t), w, i === stops.length - 2 ? [w[0] / 2, w[1]] : w.map(v => v / 2), mat, { ref }); });
};
/**
 * A round skin through stations [point, half width, half height]: eight slabs per piece (or only the sides in `keep`, 0 = +x,
 * 2 = top, 4 = -x, 6 = bottom) whose edges meet exactly, so that outlines and seams stay straight. X: the direction of the
 * width; fx, fy: how much of the width / height the flat faces take; slabs whose ends differ by less than tol are one box.
 */
const tube = (name, parent, st, mat, { keep = [0, 1, 2, 3, 4, 5, 6, 7], X = [1, 0, 0], core = false, fx = 0.414, fy = 0.414, fb = fx, tol = 1.2 } = {}) => {
  const n = st.length, corner = [[1, -fy], [1, fy], [fx, 1], [-fx, 1], [-1, fy], [-1, -fy], [-fb, -1], [fb, -1], [1, -fy]];
  const fr = st.map((q, i) => { const d = norm(sub(st[Math.min(n - 1, i + 1)][0], st[Math.max(0, i - 1)][0])), x = norm(sub(X, scl(d, dot(X, d)))); return [x, cross(x, d)]; });
  const at = (i, k) => add(st[i][0], add(scl(fr[i][0], corner[k][0] * st[i][1]), scl(fr[i][1], corner[k][1] * st[i][2])));
  for (let i = 0; i + 1 < n; i++) {
    const t = Math.max(1, Math.min(3, Math.round(Math.min(st[i][1], st[i][2], st[i + 1][1], st[i + 1][2]) * 0.6)));
    for (const k of keep) {
      const [a0, a1, b0, b1] = [at(i, k), at(i, k + 1), at(i + 1, k), at(i + 1, k + 1)], pa = scl(add(a0, a1), 0.5), pb = scl(add(b0, b1), 0.5);
      let nn = norm(cross(sub(pb, pa), add(sub(a1, a0), sub(b1, b0)))), wa = len(sub(a1, a0)) + 0.2, wb = len(sub(b1, b0)) + 0.2;
      if (dot(nn, sub(pa, st[i][0])) < 0) nn = scl(nn, -1);
      if (Math.abs(wa - wb) < tol) wa = wb = (wa + wb) / 2;
      frus(name + i + '_' + k, parent, pa, pb, [wa, t], [wb, t], mat, { ref: nn, skin: true, back: i ? 0.3 : 0 });
    }
    if (core) { const cw = j => Math.max(1, Math.round(Math.min(st[i][j], st[i + 1][j]) * 1.3)); m.bar(name + i + '_c', parent, st[i][0], st[i + 1][0], [cw(1), cw(2)], mat, { ref: fr[i][1] }); }
  }
};
/** A dark freckle: a small plate on the skin at c, z = its normal, turned by g degrees from `up`. */
let marks = 0;
const mark = (parent, c, z, up, w, l, g) => {
  const y0 = norm(sub(up, scl(z, dot(up, z)))), y = add(scl(y0, Math.cos(rad(g))), scl(cross(z, y0), Math.sin(rad(g)))), W = Math.max(1, Math.ceil(w - 0.05)), k = (w - W) / 2, N = Math.max(1, Math.round(l - 2 * k));
  m._put(m._add('mark_' + marks++, parent, c, basis(y, z)), [-W / 2, -N / 2, 0.22 - 1 - k], [W, N, 1], black, Math.abs(k) > 0.005 ? { inflate: +k.toFixed(3) } : {});
};
/** A round joint: a disc d across and t wide whose axis is the axis of the bend a-c-b. */
const knuckle = (name, parent, a, c, b, d, t, mat) => { const x = norm(cross(sub(a, c), sub(b, c))), u = norm(sub(a, c)), v = cross(x, u); for (let i = 0; i < 4; i++) { const g = i * Math.PI / 4, e = scl(add(scl(u, Math.cos(g)), scl(v, Math.sin(g))), d / 2); frus(name + 'abcd'[i], parent, sub(c, e), add(c, e), [d * 0.414, t], [d * 0.414, t], mat, { ref: x, back: 0 }); } };
/** An upright octagon of thickness th whose outer face lies `out` from c along z: w wide, l long along y. */
const oval = (name, parent, c, y, z, w, l, th, out, mat) => {
  const side = w * 0.24, t = w / 2, g = Math.max(-0.45, (t - Math.max(1, Math.ceil(t - 0.05))) / 2), N = Math.max(1, Math.round(Math.hypot(w * 0.42, side) - 2 * g)), e = Math.sqrt((N + 2 * g - 0.01) ** 2 - side ** 2), q = l / 2 - e, at = j => add(c, add(scl(y, j), scl(z, out)));
  frus(name, parent, at(-q), at(q), [w, th], [w, th], mat, { ref: z, skin: true, back: 0 });
  for (const h of [-1, 1]) frus(name + (h < 0 ? 'a' : 'b'), parent, at(h * q), at(h * (q + e)), [w, th], [w * 0.52, th], mat, { ref: z, skin: true, back: 0 });
};
/** A smooth ball of slabs round the axis d: a cap and rings of n slabs. */
const dome = (name, parent, c, d, r, mat) => {
  const e1 = norm(cross([0, 1, 0], d)), e2 = cross(d, e1);
  for (const g of [0, 45]) { const y = add(scl(e1, Math.cos(rad(g))), scl(e2, Math.sin(rad(g)))), q = add(c, scl(d, r - 1)); m.bar(name + '_c' + g, parent, sub(q, scl(y, r * 0.34)), add(q, scl(y, r * 0.34)), [4, 2], mat, { ref: d }); }
  m.tilt(name + '_core', parent, c, [6, 6, 6], [20, 0, 0], mat);
  for (const [th, n] of [[36, 8], [72, 10]]) for (let i = 0; i < n; i++) {
    const f = 2 * Math.PI * i / n, a = add(scl(e1, Math.cos(f)), scl(e2, Math.sin(f))), out = add(scl(d, Math.cos(rad(th))), scl(a, Math.sin(rad(th)))), up = sub(scl(a, Math.cos(rad(th))), scl(d, Math.sin(rad(th)))), q = add(c, scl(out, r - 1));
    m.bar(name + th + '_' + i, parent, sub(q, scl(up, r * 0.34)), add(q, scl(up, r * 0.34)), [th < 50 ? 3 : 4, 2], mat, { ref: out, inflate: th < 50 ? 0 : -0.12 });
  }
};
function grubHead(name, jaw, joint, k, at, yaw, pitch, full, ramp = YELLOW, throat = '#fbfb8c') {
  const cy = Math.cos(rad(yaw)), sy = Math.sin(rad(yaw)), cp = Math.cos(rad(pitch)), sp = Math.sin(rad(pitch));   // yaw > 0: looks toward +x; pitch > 0: down
  const turn = ([x, y, z]) => { const y1 = y * cp + z * sp, z1 = z * cp - y * sp; return [x * cy - z1 * sy, y1, z1 * cy + x * sy]; };
  const back = ([x, y, z]) => { const x1 = x * cy + z * sy, z1 = z * cy - x * sy; return [x1, y * cp - z1 * sp, z1 * cp + y * sp]; };
  const T = p => add(at, scl(turn(sub(p, hub)), k)), L = p => add(hub, scl(back(sub(p, at)), 1 / k)), up = turn([0, 1, 0]), px = v => Math.max(1, Math.round(v * k));
  const local = f => (p, n) => f(L(p), back(n));
  // the folds behind the corner of the mouth and at the back of the skull: thin straight lines across the cheek
  const fold = local((q, n) => (Math.abs(n[0]) > 0.35 && ((q[1] > 30 && [41, 38.6].some(v => Math.abs(q[1] * 0.14 - q[2] * 0.99 - 4.9 - v) < 0.5)) || Math.abs(q[1] * 0.575 - q[2] * 0.818 - 41.6) < 0.5) ? { color: '#a7a33b', t: 0.6 } : 0));
  const skin = solid(ramp, { y: [at[1] - 12 * k, at[1] + 10 * k], grad: 1.3, start: 0, paint: [mottle3(0.35, 6, 5), under(1.8), lit(throat), ...(full ? [fold] : [])] });
  const inside = solid(['#6b6a26', '#54531d', '#403f17'], { y: [at[1] - 8 * k, at[1] + 5 * k] });
  const tongue = solid(['#ffb0c6', '#f49ab4', '#e2809f'], { y: [at[1] - 6 * k, at[1] + 3 * k], grad: 1, start: 0.4, paint: [lit('#ffc4d6'), local(q => { const t = clamp((-49.4 - q[2]) / 0.9); return t > 0.05 ? { color: '#93d95c', t } : 0; })] });
  const X = turn([1, 0, 0]), st = a => a.map(([p, w, h]) => [T(p), w * k, h * k]), W = v => (Array.isArray(v) ? v.map(q => q * k) : v * k);
  m.joint(name, 'body', joint);
  // neck and skull: one line from the collar up over the dome and down to the beak
  tube(name + '_skull', name, st(full ? [[[0, 29.2, -25.2], 8.4, 8.2], [[0, 33.6, -31.5], 8.3, 7.9], [[0, 36.6, -38], 8.2, 9.6], [[0, 37.6, -44.2], 7.7, 8.2]] : [[[0, 34.4, -31.6], 7.4, 7.6], [[0, 37.6, -44.2], 7.7, 8.4]]), skin, { X, fx: 0.5, fy: 0.55, fb: 0.28, core: true, tol: full ? 1.7 : 3 });
  // the upper jaw: a hood in one line with the skull, its sides flat and upright, running out into one smooth hooked beak
  const hood = [[[0, 41.4, -43.6], 7.6, 4.1], [[0, 41, -47], 6, 3.5], [[0, 39.6, -50], 4.6, 2.6], [[0, 38.7, -51.6], 2.7, 1.7]];
  tube(name + '_hood', name, st(full ? hood : [hood[0], hood[3]]), skin, { X, keep: [0, 1, 2, 3, 4], fx: 0.55, fy: 0.7, tol: full ? 1.2 : 2 });
  const beak = [[0, 39.2, -50.4], [0, 38, -52.9], [0, 35.4, -53.2]].map(T);
  frus(name + '_beak', name, beak[0], beak[1], W([5, 3.4]), W([2.5, 2]), skin, { ref: up }); m.taper(name + '_beak_t', name, [scl(add(beak[1], scl(beak[0], 0.1)), 1 / 1.1), beak[1], beak[2]], W([2.5, 2]), 0.1, skin, { ref: up, parts: 5 });
  const slope = full ? 0.468 : 0.6, nx = norm([1, 0, -slope]);   // the side of the hood, a flat upright wall
  const wall = (s, z, y, out) => { const x = 7.6 + (z + 43.6) * slope; return T([s * (x + out * nx[0]), y, z + out * nx[2]]); }, side = s => turn([s * nx[0], 0, nx[2]]);
  for (const f of full ? FRECKLES : [0, 1, 3, 4].map(i => FRECKLES[i]).map(([z, y, w, l, g]) => [z, y - (43.6 + z) * -0.1, w * 1.1, l, g])) for (const s of [-1, 1]) mark(name, wall(s, f[0], f[1], 0.1), side(s), up, f[2], f[3], f[4] * s);
  if (full) m.bar(name + '_palate', name, T([0, 39.2, -43.8]), T([0, 38.9, -49.4]), [px(8), px(1)], inside, { ref: up });
  m.bar(name + '_gullet', name, T([0, 32, -44.1]), T([0, 41, -44.1]), [px(13), 1], inside, { ref: turn([0, 0, -1]) });
  // the lower jaw: short, wide open, its chin turned up
  m.joint(jaw, name, T([0, 32.6, -42.6]));
  tube(jaw + '_shell', jaw, st([[[0, 32.3, -43], 6.9, 3.6], ...(full ? [[[0, 30.6, -48], 4.4, 1.9]] : []), [[0, 30.7, -49.8], 2.7, 1.5]]), skin, { X, keep: [4, 5, 6, 7, 0], fy: 0.7, tol: full ? 1.7 : 3 });
  m.taper(jaw + '_lip', jaw, [[0, 30.2, -48.8], [0, 30.8, -49.9], [0, 33, -50.4]].map(T), W([4.8, 1.9]), W([2.2, 0.9]), skin, { ref: up, parts: 3 });
  m.bar(jaw + '_floor', jaw, T([0, 31.4, -42.8]), T([0, 30.6, -47.6]), [px(9), px(2)], inside, { ref: up });
  const TP = [[0, 35.2, -43], [0, 36.4, -45.6], [0, 36, -48.4], [0, 34, -50.8], [0, 31.2, -51.8]].map(T);
  if (full) { [[4.8, 4.8, 1.9], [4.8, 3.4, 1.7], [3.4, 2, 1.4]].forEach(([w0, w1, d], i) => frus(jaw + '_tongue' + i, jaw, TP[i], TP[i + 1], [w0, d], [w1, d], tongue, { ref: up })); m.taper(jaw + '_tongue_t', jaw, [TP[3], TP[4]], W([2, 1]), 0.3, tongue, { ref: up, parts: 3 }); } else m.taper(jaw + '_tongue', jaw, TP, W([4.6, 1.9]), 0.3, tongue, { ref: up, parts: 5 });
  // the edges of the mouth: on each side one flat upright strip with a row of clean triangles, in the colour of the skin
  // (a tooth is a flat square standing on its corner, its upper half in the strip, all in the plane of the strip)
  const strip = (n, par, a, b, z, count, w, dir) => {
    const v = sub(b, a), A = add(a, scl(z, -0.4)), B = add(b, scl(z, -0.4)), y = norm(v), x = cross(y, z), q = W(w) / Math.SQRT2, g = (q - 2) / 2, d45 = norm(add(y, x));
    if (full) m.bar(n, par, A, B, [1, 1], skin, { ref: z, inflate: 0.1 });
    for (let i = 0; i < count; i++) { const c = add(add(a, scl(v, (i + 0.5) / count)), scl(up, dir * 0.35 * k)); m._put(m._add(n + '_t' + i, par, c, basis(d45, z)), [-1, -1, -0.95 - g], [2, 2, 1], skin, Math.abs(g) > 0.02 ? { inflate: +g.toFixed(3) } : {}); }
  };
  // the lips run on round the front, up to the beak and the chin
  if (full) for (const s of [-1, 1]) {
    m.bar(name + '_lip' + (s < 0 ? 'l' : 'r'), name, wall(s, -49.5, 37.95, -0.35), T([s * 2, 37.8, -51.8]), [1, 1], skin, { ref: up, inflate: 0.1, over: 0.2 });
    m.bar(jaw + '_lip' + (s < 0 ? 'l' : 'r'), jaw, T([s * 3.95, 31.9, -48.2]), T([s * 1.6, 32.3, -50.1]), [1, 1], skin, { ref: up, inflate: 0.1, over: 0.2 });
  }
  for (const s of [-1, 1]) {
    const c = s < 0 ? 'l' : 'r', low = (z, y) => T([s * (6.9 + (z + 43) * (full ? 0.5 : 0.62) + 0.15), y, z]);
    strip(`${name}_teeth${c}`, name, wall(s, -44.2, 38.3, 0.08), wall(s, full ? -49.7 : -50.2, 37.9, 0.08), side(s), full ? 5 : 3, full ? 2 : 2.8, -1);
    strip(`${jaw}_teeth${c}`, jaw, low(-44, 34.4), low(-48.4, 31.9), turn(norm([s, 0, full ? -0.5 : -0.62])), full ? 4 : 2, full ? 1.9 : 2.7, 1);
  }
}

// ---- the green trunk, the yellow belly
m.joint('body', null, [0, 18, 0]);
tube('trunk', 'body', [[[0, 21.4, -19], 10.6, 11], [[0, 20.6, -10], 9.4, 9.8], [[0, 18.2, 1], 6.8, 6.4], [[0, 17.8, 18], 7, 6.6]], hide, { tol: 2.8 });
tube('belly', 'body', [[[0, 14.6, -17], 8.4, 6.6], [[0, 14, -10], 8.8, 7], [[0, 15.4, -4], 6, 4.6]], belly, { keep: [4, 5, 6, 7, 0], tol: 3 });
// ---- the neck in folds: one skin with thin lines round it, then the head
m.joint('neck', 'body', [0, 24, -18]);
const AX = norm([0, 0.6, -0.8]), ROLL = [0, 22.4, -17.6], along = p => dot(sub(p, ROLL), AX);
const roll = solid(YELLOW, { y: [10, 38], grad: 1.3, start: 0.1, paint: [mottle3(0.4, 5, 5), under(1.8), lit('#fbfb8c'), p => { const v = along(p); return v < 14 && [4.1, 8.2].some(e => Math.abs(v - e) < 0.5) ? { color: '#a7a33b', t: 0.75 } : 0; }] });
tube('neck_a', 'body', [[ROLL, 10.5, 10.5], [add(ROLL, scl(AX, 4.1)), 9.9, 9.9], [[0, 27.5, -23.5], 9.2, 9.2], [[0, 30, -26.6], 7.7, 7.6]], roll, { fb: 0.28, tol: 1.8 });
grubHead('head', 'jaw', [0, 27.6, -22], 1, headAt, 0, 0, true);
// the buds, asleep: two soft swellings, a light one at the side and a dark one below, freckles on them
const budA = solid(YELLOW, { y: [17, 34], grad: 0.9, start: 0, paint: [mottle3(0.3, 4, 9), under(1.2), lit('#fbfb8c')] }), budB = solid(['#b2b748', '#a4a940', '#959a39', '#898e35'], { y: [11, 24], grad: 1.2, start: 0.3, paint: [mottle3(0.3, 4, 11), under(1.2), lit('#c2c758')] });
const BA = [9.9, 26.1, -28], bn = norm([1, -0.06, -0.16]), by = norm(sub([0, 12, 2.6], scl(bn, dot([0, 12, 2.6], bn))));
oval('bud_a', 'body', BA, by, bn, 6.6, 13.6, 3, 0, budA); oval('bud_a2', 'body', BA, by, bn, 5, 11.4, 1, 0.5, budA);
for (const [y, z, l, g] of [[29.6, -27.2, 1.7, -35], [28.6, -28.8, 1.6, -25], [27.2, -27.8, 1.5, -25], [26.6, -29.6, 1.9, -20], [24.9, -28.6, 1.5, -30], [23.4, -30, 1.3, -35]]) mark('body', [BA[0] + 0.55 + (y - BA[1]) * 0.06 + (z - BA[2]) * 0.16, y, z], bn, [0, 1, 0], 0.9, l, g);
const BB = [2.4, 17.6, -26.5];
dome('bud_b', 'body', BB, norm([0.3, -0.2, -1]), 5.8, budB);
for (const [a, b, l, g] of [[-3.7, -1.9, 1.4, 30], [-3.5, 0.6, 1.5, 20], [-1.9, -1.1, 1.5, 30], [-1.6, 1.5, 1.4, 25], [0.2, 0.2, 1.3, 30]]) { const c = Math.sqrt(5.8 ** 2 - a * a - b * b), n = norm([a * 0.5 + b * -0.18 + c * 0.847, b * 0.978 + c * 0.208, a * 0.866 + b * 0.1 - c * 0.489]); mark('body', add(BB, scl(n, 5.95)), n, [0, 1, 0], 0.7, l, g); }
// the two heads that come later: smaller, one beside the first, one low down and darker, with room between the faces
const OLIVE = ['#c0c44e', '#b2b646', '#a4a83e', '#92963a', '#7e8232'], oliveSkin = solid(OLIVE, { y: [8, 26], grad: 1.2, start: 0.2, paint: [mottle3(0.35, 5, 5), under(1.8), lit('#ccd05c')] });
grubHead('head_2', 'head_2_jaw', [8.4, 24, -22], 0.85, [16.6, 24.4, -38], 14, 4, false);
tube('head_2_neck', 'head_2', [[[7.4, 23.4, -20], 5, 6], [[14.4, 22.4, -32], 6.3, 6.4]], roll, { tol: 3 });
grubHead('head_3', 'head_3_jaw', [0, 17, -22], 0.85, [-7.6, 16.6, -37.4], -12, 2, false, OLIVE, '#ccd05c');
tube('head_3_neck', 'head_3', [[[0, 17.6, -20], 5.4, 5.8], [[-6, 14.7, -31.4], 6.3, 6.4]], oliveSkin, { tol: 3 });

// ---- the leather collar, its top leaning back
const rc = [0, 21.7, -18.2], ax = norm([0, -0.21, 0.978]), uv = norm([0, 0.978, 0.21]);
const belt = (g, r, out = 0) => add(rc, add(add([Math.cos(rad(g)) * r, 0, 0], scl(uv, Math.sin(rad(g)) * r)), scl(ax, out)));
m.ring('collar', 'body', rc, 12, 13, [2, 5], { ...tan, solid: { ...tan.solid, paint: [...tan.solid.paint, (p, n) => (dot(n, ax) < -0.5 && len(sub(p, add(rc, scl(ax, -2.5)))) < 12.1 ? { color: '#93a7ba', t: 1 } : 0)] } }, { axis: ax });
const on = (name, g, out, [w, h, t], mat, lift = 0) => { const n = sub(belt(g, 1), rc), up = norm(cross(ax, n)), c = add(belt(g, 13 + lift + t / 2 - 0.3), scl(ax, out)); return m.bar(name, 'body', sub(c, scl(up, h / 2)), add(c, scl(up, h / 2)), [w, t], mat, { ref: n }); };
const stud = solid(['#c4c8cc', '#8d9196', '#4a4c50'], { y: [10, 24], paint: stripe3('#2d2e31', { at: p => p[1], period: 1.9, width: 0.8 }) });
on('dial', -34, 0, [3, 3, 1], hole); on('dial_face', -34, 0, [2, 2, 1], dial, 0.3);
on('display', -52, 0, [3, 2, 1], blue); on('stud', -16, 0.6, [4, 3, 2], stud); on('pouch', 6, 0.4, [4, 5, 1], tan); on('flap', 13, 0.4, [5, 2, 2], tan);
for (const s of [-1, 1]) on('buckle' + s, 90 + s * 40, 0, [6, 2, 1], tan);
on('panel_l', 186, 0, [4, 5, 1], tan); on('stud_l', 208, 0, [4, 3, 2], stud);
// the ribbed hoses
const tubeHose = (name, a, b) => {
  const v = norm(sub(b, a)), l = Math.hypot(...sub(b, a));
  m.bar(name, 'body', a, b, [3, 3], hose);
  for (let i = 0; i < 4; i++) { const q = add(a, scl(v, 0.6 + i * (l - 1.4) / 3.6)); m.bar(name + '_rib' + i, 'body', q, add(q, v), [4, 4], hose); }
  m.bar(name + '_rim', 'body', add(b, scl(v, -0.4)), add(b, scl(v, 0.6)), [5, 5], rim); m.bar(name + '_hole', 'body', b, add(b, scl(v, 0.9)), [3, 3], hole);
};
const topR = P(40, 40.8, 11), topL = P(29.6, 44.4, -7);
tubeHose('hose_r', P(34.8, 33.6, 8), topR); tubeHose('hose_l', P(31.2, 37, -5), topL);
m.bar('plug_a', 'body', P(33.2, 36.6, 0), P(33, 39.4, 0), [1, 1], blue); m.bar('plug_b', 'body', P(35, 35.8, 2), P(34.6, 38.4, 2), [1, 1], blue);
// the pouch on the back with its clamps, and the wires
m.tilt('bag', 'body', [4, 22.6, 0.6], [5, 5, 5], [0, 0, -28], tan); m.tilt('bag_flap', 'body', [4.8, 22.4, 0.6], [5, 3, 4], [0, 0, -28], tan);
const clamp3 = (name, foot, mat) => { m.bar(name, 'body', foot, add(foot, [0, 2, 0]), [2, 1], hole); for (const s of [-1, 1]) m.bar(name + (s < 0 ? 'a' : 'b'), 'body', add(foot, [0, 1.6, s * 0.3]), add(foot, [0, 5, s * 1.2]), [1, 1], mat); };
clamp3('clip_b', [3.4, 24.4, -0.8], blue); clamp3('clip_r', [4.4, 23.8, 2], redMat);
const cable = (name, pts) => m.taper(name, 'body', pts, 0.2, 0.2, wire, { parts: 3 });
cable('wire_a', [topR, [9.6, 38.6, -8], [6, 33, -3], [3.4, 29, -0.8]]); cable('wire_b', [topR, [10.4, 38.6, -5], [7.4, 33.6, 1], [4.4, 28.4, 2]]);

// ---- spikes: slim forked flames; b: the root on the skin, c: where the flame bends, t1: its tip, t2: the tip of the second tongue
const spike = (name, parent, b, c, t1, t2, w) => {
  const root = sub(b, scl(norm(sub(c, b)), 0.8)), ref = [1, 0, 0];
  if (w > 2.4) {   // its edges run straight from piece to piece
    const e = add(c, scl(sub(t1, c), 0.45));
    frus(name, parent, root, c, [w, w * 0.75], [w / 2, w * 0.75], gold, { ref }); frus(name + '_m', parent, c, e, [w / 2, w * 0.5], [w / 4, w * 0.5], gold, { ref }); m.taper(name + '_t', parent, [e, t1], [w / 4, w * 0.3], 0.1, gold, { parts: 2, ref });
    const p = add(b, scl(sub(c, b), 0.35)), q = add(p, scl(sub(t2, p), 0.6));
    frus(name + '_b', parent, p, q, [w * 0.56, w * 0.55], [w * 0.28, w * 0.55], gold, { ref }); m.taper(name + '_bt', parent, [q, t2], [w * 0.28, w * 0.35], 0.1, gold, { parts: 1, ref });
    return;
  }
  m.taper(name, parent, [root, c, t1], [w, w * 0.8], 0.1, gold, { parts: 4, ref });
  m.taper(name + '_b', parent, [add(b, scl(sub(c, b), 0.3)), t2], [w * 0.62, w * 0.6], 0.1, gold, { parts: 2, ref });
};
// ---- the tail, up and forward over the back
const TAIL = [[0, 17.8, 17], P(67.5, 26.4), P(71.6, 29), P(72.8, 35), P(71.6, 40.4), P(68, 43.2), P(60.6, 45), P(50.6, 43.6)];
m.joint('tail', 'body', TAIL[0]);
const R = [6.9, 6.8, 6.5, 5.9, 5.2, 4.4, 3.3, 1.7], tailSt = TAIL.map((p, i) => [p, R[i], R[i]]);
tube('tail_a', 'tail', tailSt.slice(0, 5), hide, { tol: 1.6 });
m.joint('tail_1', 'tail', TAIL[4]);
tube('tail_b', 'tail_1', tailSt.slice(4), hide, { tol: 1.6 });
m.taper('tail_tip', 'tail_1', [P(50.8, 43.7), P(49.6, 43.4)], 2, 1, hide, { parts: 2 });
spike('spike_1', 'body', P(57.4, 29.8), P(58.2, 33), P(55.3, 37.4), P(59.2, 35.8), 3);
spike('spike_2', 'body', P(65.4, 31), P(65.2, 33.6), P(67.4, 37.2), P(64, 35.6), 3);
spike('spike_3', 'tail', P(72.4, 35.4, 5.7), P(72.6, 37.8, 6.6), P(72, 41, 7.2), P(74.5, 39.4, 7), 2.5); spike('spike_4', 'tail_1', P(73, 42.4, 4.6), P(72.8, 45, 5.6), P(71.8, 48.4, 6), P(75, 46.6, 5.8), 2.6);
spike('spike_5', 'tail_1', P(66.2, 46.6), P(66, 48), P(64.6, 50), P(67.2, 49.4), 2.2); spike('spike_6', 'tail_1', P(59.4, 46.6), P(59.4, 48.2), P(58.5, 50.4), P(60.4, 49.8), 2.2);
spike('spike_7', 'tail_1', P(55.2, 46), P(55, 47), P(54, 48.4), P(55.8, 47.9), 1.5); spike('spike_8', 'tail_1', P(51.6, 44.4), P(51, 45), P(49.7, 45.8), P(51.6, 46.2), 1.4);

// ---- legs: bent, sprawling, on golden claws
const foot = (n, a, z, x, out) => {   // the paw under the ankle a; x, z: its middle; out: +1 right, -1 left
  frus(n + '_paw', n, a, [x, 2.2, z], [3.8, 3.4], [5.8, 5], limb, { ref: [0, 0, 1] });
  // two claws in front, one behind, each a single smooth taper out of its own green toe
  [[-0.48, 4.6], [0.56, 4.6], [2.4, 3.8]].forEach(([g, r], i) => {
    const d = [Math.sin(g) * out, 0, -Math.cos(g)], q = (k, y) => [x + d[0] * k, y, z + d[2] * k], l = i === 2 ? 4.2 : 5.4;
    m.bar(`${n}_toe${i}`, n, q(0.6, 1.8), q(r, 1.7), [3, 3], limb, { ref: [0, 1, 0], inflate: -0.05 });
    const mid = q(r + l * 0.45, 1.7);
    frus(`${n}_claw${i}`, n, q(r - 0.7, 1.9), mid, [2.5, 2.4], [1.25, 1.2], gold, { ref: [0, 1, 0] }); m.taper(`${n}_claw${i}_t`, n, [mid, q(r + l * 0.8, 1), q(r + l, 0.1)], [1.25, 1.2], 0.1, gold, { parts: 2, ref: [0, 1, 0] });
  });
};
const front = (n, s, hip, elbow, wrist, z) => {
  m.joint(n, 'body', hip);
  tube(n + '_up', n, [[hip, 4.3, 5.8], [elbow, 3, 3.6]], limb, { tol: 2.6, keep: [0, 1, 2, 3, 4, 5, 6, 7].filter(k => k !== (s > 0 ? 4 : 0)) });
  knuckle(n + '_elbow', n, hip, elbow, wrist, 6, 5, limb);
  const thin = add(elbow, scl(sub(wrist, elbow), 0.72));
  frus(n + '_low', n, elbow, thin, [4, 5.4], [4, 3.2], limb); frus(n + '_wrist', n, thin, wrist, [3.9, 3.2], [3.9, 3.2], limb);
  foot(n, wrist, z, wrist[0], s);
};
front('leg_fr', 1, [6.4, 21, -11.6], [13.2, 15.6, -6.4], [14, 6.4, -14], -16.6);
front('leg_fl', -1, [-6.4, 20.8, -13.6], [-13.2, 15, -10], [-14.2, 6.4, -20.6], -23.6);
const hind = (n, s, hip, knee, hock, ankle, z) => {
  m.joint(n, 'body', hip);
  tube(n + '_up', n, [[hip, 4.2, 5.8], [knee, 3.3, 4]], limb, { tol: 2.6, keep: [0, 1, 2, 3, 4, 5, 6, 7].filter(k => k !== (s > 0 ? 4 : 0)) });
  knuckle(n + '_knee', n, hip, knee, hock, 6, 5, limb);
  frus(n + '_mid', n, knee, hock, [4.4, 5.6], [4.4, 3.8], limb);
  knuckle(n + '_hock', n, knee, hock, ankle, 5, 4, limb);
  frus(n + '_low', n, hock, ankle, [4, 4.4], [4, 3], limb);
  foot(n, ankle, z, ankle[0], s);
};
hind('leg_br', 1, [4.4, 18.8, 4.4], [12.6, 11.6, 7], [12, 15.2, 17.6], [13.4, 6, 22.8], 23);
hind('leg_bl', -1, [-4.4, 18.8, 3], [-12.6, 11, 4.4], [-12, 13.4, 13.4], [-13.4, 5.8, 18.2], 18.4);

module.exports = { test_subject: m.done() };
