// Mawler (Act 1, Overgrowth) - rebuilt from the STS2 art, 2026-12-28/29. Read off the art at 32 px tall, 49 px long:
//   * a hulking teal-blue mole-bear: the highest point of the back over the shoulders (25 px), falling away to small haunches;
//   * a huge head hung low in front: a bump on the nape, a long drooping snout that narrows to a hooked point, no eyes to be
//     seen (only creases and a few fine dots on the brow), one round mass of cheek and neck behind the mouth;
//   * the mouth torn open downward: brown inside, a thin lower lip, long curved white fangs in front, small teeth behind;
//   * two small pointed ears standing out sideways, dark inside;
//   * massive front legs (8 px thick) on broad feet with three pale claws; short bent hind legs, the far one stretched back;
//   * a long bare whip of a tail, looped up and forward over the back, the tip browner and set with pairs of thorny barbs;
//   * four small hooked thorns on a grey-brown speckled spine; two thin faded scars on the shoulder.
// The art is seen from about yaw -60: across = 24 + 0.5 x + 0.87 z.
// Bones the animation moves (scripted): body, head, jaw, leg_fl, leg_fr, leg_bl, leg_br, tail, tail_1.
const { model, solid, spot3, fade3, mottle3, add, sub, scl, norm, cross, dot, len, basis } = require('../sculpt');

/** Fine dots at given places, the same on both sides. */
const dotsAt = list => p => (list.some(([x, y, z]) => Math.hypot(Math.abs(p[0]) - x, p[1] - y, p[2] - z) < 0.62) ? { color: '#28535e', t: 0.75 } : 0);
const TOP = [[-10.3, 24], [-3.4, 25], [4.6, 24.3], [10.3, 22], [13.8, 18.3], [19.5, 16]];   // the line of the back, [z, y]
const topAt = z => { let i = 0; while (i < TOP.length - 2 && z > TOP[i + 1][0]) i++; const [a, b] = [TOP[i], TOP[i + 1]]; return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0]); };

const dots = spot3('#28535e', { cell: 4, r: 0.55, seed: 4, chance: 0.22, amount: 0.65 });
const spine = fade3('#656458', { at: p => topAt(p[2]) - p[1] + Math.abs(p[0]) * 0.35, from: 2.6, to: 0.6, amount: 0.8, where: p => p[2] > -11 && p[2] < 12 });
const under = fade3('#2c565f', { at: p => p[1] - (p[2] + 12) * 0.2, from: 14, to: 9.5, amount: 0.55, where: p => p[2] < 4 });   // the chest lies in shade
const hide = solid(['#58a4b2', '#4a93a2', '#418595', '#367282'], { y: [6, 26], grad: 1.9, start: 0.6, paint: [mottle3(0.5, 6, 3), dots, under, spine] });
const face = solid(['#58a4b2', '#4a93a3', '#408495', '#377484'], { y: [5, 24], grad: 1.5, start: 0.6, paint: [mottle3(0.45, 5, 5), dotsAt([[1, 17, -18.6], [2.4, 16.2, -19], [3.2, 15.4, -18.2], [1.8, 15.6, -20.6], [3.4, 14.6, -20], [0.4, 16, -20.8]])] });
const limb = solid(['#58a4b6', '#4c93a6', '#418497', '#387486'], { y: [0, 24], grad: 1.3, start: 0.6, paint: [mottle3(0.5, 6, 7), dots] });
const scar = solid(['#7d7a70', '#6f6c64'], { y: [14, 22] });
const dark = solid(['#2a5a66', '#1e444e'], { y: [18, 22] });
const tailM = solid(['#56a2ae', '#48919f', '#3f8290'], { y: [12, 32], grad: 1, start: 0.9, paint: [mottle3(0.4, 4, 2), fade3('#6f6450', { at: p => p[2] - (p[1] - 26) * 0.4, from: 17, to: 9, amount: 0.8, where: p => p[1] > 24 })] });
const spike = solid(['#7d6b66', '#6c5b57', '#5e5452'], { y: [23, 27] });
const mouth = solid(['#5a2f14', '#45240d', '#3a1e0b'], { y: [5, 14], grad: 1.6, paint: fade3('#8c4420', { at: p => p[2] + (p[1] - 10) * 0.3, from: -18, to: -15.4 }) });
const ivory = solid(['#fffdf4', '#f3ead2', '#e6d6b2'], { y: [5, 13], grad: 0.8 }), claw = solid(['#f6ead2', '#e0cba4', '#bfa680'], { y: [0, 3] });

const m = model();
/**
 * A round, tapering limb through a row of points: D = how thick it is at each of them (fractions allowed). Every piece is an
 * eight-sided bar (four bars turned by 45 degrees), n pieces follow a smooth curve, so neither edge nor ledge shows.
 */
const tube = (name, parent, pts, D, mat, n) => {
  const J = 12, last = pts.length - 1, four = pts.map((p, i) => [...p, D[i]]), fine = [];
  for (let i = 0; i < last; i++) for (let j = 0; j < J; j++) {
    const t = j / J, [a, b, c, d] = [four[Math.max(0, i - 1)], four[i], four[i + 1], four[Math.min(last, i + 2)]];
    fine.push(b.map((v, q) => 0.5 * (2 * v + (c[q] - a[q]) * t + (2 * a[q] - 5 * v + 4 * c[q] - d[q]) * t * t + (3 * v - a[q] - 3 * c[q] + d[q]) * t ** 3)));
  }
  fine.push(four[last]);
  const dist = [0];
  for (let i = 1; i < fine.length; i++) dist.push(dist[i - 1] + len(sub(fine[i].slice(0, 3), fine[i - 1].slice(0, 3))));
  const at = q => { const w = q * dist[dist.length - 1], i = Math.max(1, dist.findIndex(v => v >= w - 1e-9)), t = (w - dist[i - 1]) / Math.max(1e-9, dist[i] - dist[i - 1]); return fine[i - 1].map((v, c) => v + (fine[i][c] - v) * t); };
  const P = Array.from({ length: n + 1 }, (_, i) => at(i / n)), V = P.slice(1).map((p, i) => sub(p.slice(0, 3), P[i].slice(0, 3)));
  const turn = (i, j, w) => { const c = Math.min(1, dot(norm(V[i]), norm(V[j]))); return w / 2 * Math.sqrt((1 - c) / (1 + c)) + 0.2; };
  for (let i = 0; i < n; i++) {
    const w = (P[i][3] + P[i + 1][3]) / 2, W = Math.ceil(w - 0.02), g = Math.max(-0.42, (w - W) / 2), s = Math.max(1, Math.ceil(w * 0.4142 - 2 * g - 0.2)), l = len(V[i]), lo = i ? turn(i, i - 1, w) : 0, hi = i + 1 < n ? turn(i, i + 1, w) : 0;
    const N = Math.max(1, Math.round(l + lo + hi - 2 * g)), Q = basis(V[i], [1, 0, 0]), [x, y, z] = [0, 1, 2].map(j => Q.map(r => r[j]));
    for (let q = 0; q < 4; q++) {
      const c = Math.cos(q * Math.PI / 4), e = Math.sin(q * Math.PI / 4), X = add(scl(x, c), scl(z, e)), Z = add(scl(z, c), scl(x, -e));
      m._put(m._add(`${name}_${i}${'abcd'[q]}`, parent, P[i].slice(0, 3), [0, 1, 2].map(j => [X[j], y[j], Z[j]])), [-s / 2, (l + hi - lo - N) / 2, -W / 2], [s, N, W], mat, Math.abs(g) > 0.005 ? { inflate: +g.toFixed(3) } : {});
    }
  }
};
m.joint('body', null, [0, 14, 2]);
/**
 * A smooth surface: rows of points (cross-sections), over every facet between two rows a slab whose outer face lies on it, as
 * wide as the wider end (fractions allowed), so that no gap opens.
 */
const skin = (name, parent, rows, mat, { close = false, t = 3, over = 0.3 } = {}) => rows.slice(1).forEach((R1, i) => {
  const R0 = rows[i], n = R0.length, mid = scl([...R0, ...R1].reduce(add), 1 / n / 2);
  for (let j = 0; j < n - (close ? 0 : 1); j++) {
    const q = (j + 1) % n, A = scl(add(R0[j], R0[q]), 0.5), B = scl(add(R1[j], R1[q]), 0.5), y = norm(sub(B, A)), flat = v => sub(v, scl(y, dot(v, y))), a0 = flat(sub(R0[q], R0[j])), a1 = flat(sub(R1[q], R1[j]));
    let z = norm(cross(y, add(a0, a1))); if (dot(z, sub(scl(add(A, B), 0.5), mid)) < 0) z = scl(z, -1);
    const x = cross(y, z), w = Math.min(len(a0), len(a1)) * 0.45 + Math.max(len(a0), len(a1)) * 0.55 + 0.1, W = Math.max(1, Math.ceil(w - 0.05)), g = Math.max(-0.42, (w - W) / 2), l = len(sub(B, A)), N = Math.max(1, Math.round(l + 2 * over - 2 * g));
    m._put(m._add(`${name}${i}${'abcdefgh'[j]}`, parent, A, [0, 1, 2].map(c => [x[c], y[c], z[c]])), [-W / 2, (l - N) / 2, -t - g], [W, N, t], mat, Math.abs(g) > 0.005 ? { inflate: +g.toFixed(3) } : {});
  }
});
/** A ball whose eight corners are closed with a slab each (a deep cut leaves a three-cornered hole there). */
const lump = (name, parent, c, [w, h, d], mat, cut, only = () => true) => {
  m.ball(name, parent, c, [w, h, d], mat, { cut });
  let i = 0;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    if (!only(sx, sy, sz)) continue;
    const z = norm([sx, sy, sz]), y = norm(sub([0, sy, 0], scl(z, dot([0, sy, 0], z)))), x = cross(y, z), a = cut * Math.SQRT2, P = add(c, [sx * (w / 2 - cut * 2 / 3), sy * (h / 2 - cut * 2 / 3), sz * (d / 2 - cut * 2 / 3)]);
    m._put(m._add(name + '_c' + i++, parent, P, [0, 1, 2].map(j => [x[j], y[j], z[j]])), [-Math.round(a * 0.75) / 2, -a * 0.29, -2], [Math.round(a * 0.75), Math.round(a * 0.62), 2], mat, { inflate: -0.02 });
  }
};
/**
 * An eight-sided bar whose upper side runs from A to B (or its centre line, with mid), W wide, H high, the corners cut k deep:
 * two boxes and a slab over each upper (all: every) edge.
 */
const octo = (name, parent, A, B, W, H, k, mat, { all = false, over = 0.5, mid = true, inflate = 0 } = {}) => {
  const v = norm(sub(B, A)), up = norm(cross(v, [1, 0, 0])), U = up[1] < 0 || (Math.abs(up[1]) < 0.3 && up[2] > 0) ? scl(up, -1) : up, t = 2, face_ = Math.ceil(k * 1.42);
  if (!mid) { A = sub(A, scl(U, H / 2)); B = sub(B, scl(U, H / 2)); }
  m.bar(name, parent, A, B, [W, H - 2 * k], mat, { over, ref: U, inflate }); m.bar(name + '_v', parent, A, B, [W - 2 * k, H], mat, { over, ref: U, inflate });
  for (const s of [-1, 1]) for (const q of all ? [1, -1] : [1]) {
    const n = norm(add([s, 0, 0], scl(U, q))), off = sub(add([s * (W - k) / 2, 0, 0], scl(U, q * (H - k) / 2)), scl(n, t / 2));
    m.bar(`${name}_${s < 0 ? 'a' : 'b'}${q < 0 ? 'u' : ''}`, parent, add(A, off), add(B, off), [face_, t], mat, { over, ref: n, inflate });
  }
};
// ---- trunk: eight-sided cross-sections, [z, half as wide, top, bottom], from the withers to the root of the tail
const trunk = [[-11.5, 5.6, 23.4, 10.4], [-7.5, 7.6, 24.5, 8.4], [-2.5, 8.2, 25, 8], [3.5, 8, 24.5, 8], [8.5, 7, 22.8, 8], [12.5, 5.4, 19.6, 9], [16, 3.7, 17.2, 11], [19, 2.3, 16.2, 12.6]];
skin('trunk', 'body', trunk.map(([z, w, t, b]) => { const h = t - b; return [[-w * 0.45, b, z], [-w, b + h * 0.3, z], [-w, t - h * 0.3, z], [-w * 0.45, t, z], [w * 0.45, t, z], [w, t - h * 0.3, z], [w, b + h * 0.3, z], [w * 0.45, b, z]]; }), hide, { close: true });
m.bar('core_a', 'body', [0, 16.4, -11], [0, 16.2, 9], [12, 11], hide); m.bar('core_b', 'body', [0, 15.2, 8], [0, 14.4, 17], [6, 6], hide);
// thorns: hooks with a broad root, bent to the rear, one apart from the other
for (const [i, [z, h]] of [[-9.2, 1.4], [-6.3, 1.8], [-3.1, 1.9], [-0.4, 1.4]].entries()) m.taper('spike' + i, 'body', [[0, topAt(z - 0.6) - 0.5, z - 0.9], [0, topAt(z) + h * 0.6, z - 0.1], [0, topAt(z) + h, z + 1.1]], [1.1, 1.8], [0.3, 0.3], spike, { parts: 4 });

// ---- head: skull, nape, one round mass of cheek
m.joint('head', 'body', [0, 16.5, -9.5]);
// one skin from the bump on the nape over the bulging brow down the drooping snout to its hooked point:
// [y, z] of the top line, how wide, how high, how far the section leans forward, where it is widest
const topline = [[22.8, -7.4, 9, 11, 0, 0.5], [24, -10.4, 10.4, 12, 0, 0.5], [23.6, -13.2, 11.6, 12, 4, 0.5], [21.3, -15.6, 12, 10.4, 14, 0.44], [19.5, -17.8, 10.8, 7.4, 28, 0.4], [17.2, -20.5, 8.6, 5.6, 40, 0.38], [14.6, -23, 6.5, 4.4, 48, 0.38], [11.8, -25.1, 4.6, 3.4, 58, 0.38], [9.4, -26.3, 2.9, 2.3, 68, 0.4], [7.6, -26.9, 1, 1, 75, 0.4]];
skin('skull', 'head', topline.map(([y, z, W, H, g, s]) => {
  const r = g * Math.PI / 180, P = (x, h) => [x * W / 2, y - h * H * Math.cos(r), z + h * H * Math.sin(r)];
  return [P(-0.92, 1), P(-1, s), P(-0.46, 0), P(0.46, 0), P(1, s), P(0.92, 1)];
}), face, { t: 2 });
m.bar('skull_in', 'head', [0, 16.8, -8], [0, 16, -16.6], [10, 9], face); m.bar('nape_in', 'head', [0, 20.6, -8], [0, 20.2, -13.4], [7, 4], face);
m.taper('snout_in', 'head', [[0, 16.9, -16.4], [0, 15.1, -19.4], [0, 12.9, -22], [0, 10.5, -24.5], [0, 9, -25.7]], [9, 3.6], [1.6, 1.2], face, { parts: 7 });
lump('cheek', 'head', [0, 12.2, -11.6], [11, 9, 8], face, 3, (x, y, z) => z < 0);
// the inside of the mouth: one brown wedge behind the lips
m.bar('maw', 'head', [0, 11.2, -14.6], [0, 9.6, -20.4], [7, 5], mouth, { ref: [0, 1, 0] }); m.bar('palate', 'head', [0, 13.8, -16], [0, 11.4, -23], [6, 2], mouth);
m.bar('fold_l', 'head', [-4.2, 14.6, -16.2], [-4.4, 9.4, -14.2], [1, 3], face, { over: 0.6 });   // the lip at the corner of the mouth
// ears: short and pointed, standing out sideways, dark inside
// each is a fan of rods that meet in the tip, so that its edges are straight
[[17.9, -14.8], [19.2, -15.4], [20.5, -15.2]].forEach(([y, z], i) => m.taper('ear_l' + i, 'head', [[-4.2, y, z], [-9, 21.6, -16]], [1.7, 1.3], [0.5, 0.5], face, { ref: [0, 0, 1], parts: 4 }));
[[18.7, -15.9], [19.8, -16]].forEach(([y, z], i) => m.taper('earin_l' + i, 'head', [[-4.8, y, z], [-8.3, 21.2, -16.35]], [1.3, 0.6], [0.4, 0.3], dark, { ref: [0, 0, 1], parts: 3 }));
/** A tooth: a curved dagger. */
const fang = (name, parent, pts, w = 1.1, parts = 3) => m.taper(name, parent, pts, w, 0.25, ivory, { parts, ease: 1.2 });
fang('fang_l', 'head', [[-2.5, 12.4, -22.8], [-2.7, 10.2, -23], [-2.5, 8.1, -21.9]], 1.6, 6);
fang('fore_l', 'head', [[-1.1, 9.6, -25.5], [-1.3, 8.2, -25.3], [-1.2, 6.8, -24.3]], 1.2, 3);
fang('toothu_l', 'head', [[-3.2, 13.4, -20.4], [-3.4, 12, -20.3], [-3.3, 10.8, -19.8]]); fang('toothv_l', 'head', [[-3.6, 14.2, -18.3], [-3.7, 12.5, -18]], 1, 2);

// ---- jaw: a thin lip that falls steeply to a narrow tip
m.joint('jaw', 'head', [0, 11.5, -12.5]);
m.bar('jaw_a', 'jaw', [0, 8.8, -12], [0, 6.3, -18.2], [9, 2], face, { over: 0.4 }); m.bar('jaw_b', 'jaw', [0, 6.4, -17.8], [0, 5.2, -21.2], [6, 2], face, { over: 0.4 });
m.bar('jaw_c', 'jaw', [0, 5.3, -20.8], [0, 4.9, -23], [4, 1], face, { over: 0.4 }); m.bar('jaw_d', 'jaw', [0, 4.9, -22.8], [0, 5, -24.2], [2, 1], face, { over: 0.2 });
m.bar('gum', 'jaw', [0, 9.4, -13.4], [0, 6.6, -20.4], [6, 1], mouth);
fang('tusk_l', 'jaw', [[-1.4, 5, -22.4], [-1.7, 6.3, -23], [-1.5, 7.4, -23.9]], 1.1);
fang('toothx_l', 'jaw', [[-2.7, 5.8, -20], [-2.9, 7.4, -20.1], [-2.7, 8.8, -20.8]], 1.3, 3); fang('toothy_l', 'jaw', [[-3.8, 7.2, -17], [-3.9, 9, -17.3]], 1, 2); fang('toothz_l', 'jaw', [[-3.9, 8.4, -15], [-4, 10, -15.3]], 1, 2);

// ---- front legs: one round run from a big shoulder down to the ankle; the near one stands, the far one is set forward
const paw = (n, tag, [x, z], [w, h, d], side, toe) => {
  m.ball('paw_' + tag, n, [x, h / 2, z], [w, h, d], limb, { cut: Math.min(2, h - 2), flat: 'down' });
  for (let i = -1; i < 2; i++) {
    const a = x + i * w * 0.31 + side * 0.2, f = z - d / 2 - (i ? 0 : 0.5), s = i * 0.35;
    m.taper(`toe_${tag}${i + 1}`, n, [[a, h * 0.56, f + 2.4], [a + s, h * 0.42, f - 0.2], [a + s * 1.5, toe * 0.36, f - toe * 0.7]], toe, toe * 0.65, limb, { parts: 2 });
    m.taper(`claw_${tag}${i + 1}`, n, [[a + s * 1.4, toe * 0.4, f - toe * 0.5], [a + s * 1.8, 0.45, f - toe * 0.5 - 1.9]], toe * 0.5, 0.3, claw, { parts: 2 });
  }
};
const fore = (n, tag, s, elbow, wrist, foot) => {
  m.joint(n, 'body', [s * 7, 19, -5.5]);
  lump('shoulder_' + tag, n, [s * 6.8, 17.8, -5.8], [11, 13, 11], limb, 4, x => x === s);
  tube('arm_' + tag, n, [[s * 7, 17, -5.6], [s * 7.5, 12, (elbow[1] - 5.6) / 2], [s * 7.7, elbow[0], elbow[1]], [s * 7.8, wrist[0], wrist[1]]], [9.7, 9.4, 8.6, 6.8], limb, 5);
  paw(n, tag, [s * 7.9, foot], [8, 4, 7], s, 2.4);
  // two thin faded scars on the outside of the shoulder
  for (const [i, [y, z]] of [[19.6, -7.6], [18.6, -5]].entries()) m.taper(`scar_${tag}${i}`, n, [[s * 12.22, y, z], [s * 12.25, y - 1.8, z + 0.9], [s * 12.22, y - 3.4, z + 1.2]], [0.7, 0.3], [0.3, 0.3], scar, { ref: [1, 0, 0], parts: 3 });
};
fore('leg_fr', 'fr', 1, [7.4, -2.8], [2.6, -2.6], -4.4);
fore('leg_fl', 'fl', -1, [8, -3.4], [2.6, -7], -8.6);
m.mirror(/^(fold_l|ear_l|earin_l|fang_l|fore_l|tusk_l|tooth[a-z]_l)/);

// ---- hind legs: a round haunch, shank turned back, small foot; the far one is stretched out behind
const hind = (n, s, haunch, pts, foot) => {
  m.joint(n, 'body', [s * 5, 12, haunch - 0.4]);
  lump('haunch_' + n, n, [s * 5, 12, haunch], [8, 12, 11], limb, 4, x => x === s);
  tube('shank_' + n, n, pts.map(([y, z], i) => [s * [5.6, 6, 6.2, 6.2][i], y, z]), [6.6, 5, 3.6, 3.3], limb, 4);
  paw(n, n.slice(4), [s * 6.2, foot], [5, 3, 5], s, 1.6);
};
hind('leg_br', 1, 9.4, [[9.6, 8.6], [7, 9.8], [4.6, 11.9], [1.8, 11.4]], 10.2);
hind('leg_bl', -1, 11, [[10, 12.4], [8.2, 16.6], [5.6, 20.6], [1.8, 21.6]], 20.6);

// ---- tail: a whip that loops up and forward; barbs at the tip
m.joint('tail', 'body', [0, 14, 14]);
tube('whip', 'tail', [[0, 14.3, 17], [0, 14.4, 19.6], [0, 15.2, 22.6], [0, 16.8, 25]], [4.6, 3.8, 3.2, 2.8], tailM, 4);
m.joint('tail_1', 'tail', [0, 16.6, 24.8]);
const lash = [[0, 16.6, 24.8], [0, 19.4, 26.8], [0, 22.4, 26.6], [0, 24.8, 24.4], [0, 26.3, 20.6], [0, 27.4, 16.4], [0, 28.6, 12.8], [0, 30, 9.6], [0, 31.4, 7.4], [0, 32.2, 6.4]];
m.taper('lash', 'tail_1', lash, 2.8, 0.5, tailM, { parts: 14, ease: 0.9 });
// pairs of barbs, swept back, growing toward the tip
const P = i => lash[i], on = (i, k) => add(scl(P(i), 1 - k), scl(P(i + 1), k));
for (const [i, [seg, k, r]] of [[5, 0.6, 1.2], [6, 0.4, 1.5], [7, 0, 1.9], [7, 0.9, 2.4]].entries()) {
  const c = on(seg, k), d = norm(sub(P(seg), P(seg + 1))), u = norm(cross(d, [1, 0, 0]));   // d points back along the tail
  for (const [s, w] of [[1, u], [-1, u], ...(i === 3 ? [[1, [1, 0, 0]], [-1, [1, 0, 0]]] : [])]) {
    const mid = add(c, add(scl(w, s * r * 0.6), scl(d, 0.05))), tip = add(c, add(scl(w, s * r), scl(d, r * 0.6))), nm = `barb${i}${s < 0 ? 'a' : 'b'}${w === u ? '' : 'x'}`;
    m.taper(nm, 'tail_1', [c, mid, tip], [0.8, 1.1], 0.25, tailM, { ref: d, parts: 3 });
  }
}
module.exports = { mawler: m.done() };
