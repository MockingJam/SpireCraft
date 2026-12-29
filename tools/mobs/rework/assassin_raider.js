// Ruby Raider (Assassin) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 33 px tall, 28 px wide:
//   1. a small pointed helmet like two pyramids set base to base: a wide brim whose corners rise to thin points at the sides,
//      under it one black slit that dips to a V in front, below that a shallow chin;
//   2. a long thin neck of plate rings, 2.4 px wide, 4 px high, which makes it look like a wading bird;
//   3. a large dark blue cloak pinned on one side (x > 0) with a round cream clasp, over that shoulder and arm; its upper layer ends
//      in a slanting hem at the height of the knees, a nearly black one goes on to the ankles; it also shows behind the other side;
//   4. a big plain shoulder plate over the cloak, a small one on the sword side, a plate collar;
//   5. a grey bodice with thin blue stripes, a rose rope belt, a short flared peplum ending in a point;
//   6. a long lilac-grey skirt in folds, widening to 11 px, its hem torn and stained rust brown;
//   7. a long thin rapier pointing down and forward out of a round cup guard, black inside;
//   8. slim plate legs with pointed shoes, one ahead, one turned out.
// Bones the animation moves: body, head, cape, arm_l (x < 0, the rapier), arm_r (under the cloak), leg_l, leg_r.
const { model, solid, mottle3, stripe3, spot3, fade3, topLight, noise3, sub, add, scl, norm, dot, cross, len } = require('../sculpt');

// art coordinates -> model: the art shows it turned by YAW; u = across the picture, v = up
const YAW = 20, U0 = 17, C = Math.cos(YAW * Math.PI / 180), S = Math.sin(YAW * Math.PI / 180), U = p => p[0] * C + p[2] * S + U0;

// the helmet: one lit side (x > 0), one in half shade
const pale = solid(['#a3a598', '#929488', '#82857b', '#71756d'], { y: [27.8, 33], start: 0.5, paint: [mottle3(0.25, 3, 2), fade3('#70766f', { at: p => p[0], from: 0.12, to: -0.12, amount: 0.8 })] });
const chin = solid(['#8f9991', '#838d87', '#757e78'], { y: [28, 31] }), slit = solid(['#0b0c0c', '#060707']);
const neck = solid(['#96978b', '#878880', '#7a7b71'], { y: [24, 29], paint: mottle3(0.25, 2, 4) }), joint = solid(['#5f665e', '#565d55']);
const plate = solid(['#a0a59d', '#868b83', '#6c716a', '#555a54'], { y: [15, 26], start: 0.5, paint: [topLight(0.4), mottle3(0.35, 4, 4), spot3('#8a7560', { cell: 5, r: 1.3, chance: 0.3, seed: 2, amount: 0.35 })] });
const shoe = solid(['#97a09a', '#7e8781', '#666e69'], { y: [0, 4], paint: [mottle3(0.4, 3, 4), fade3('#8a6d52', { at: p => p[2], from: -2, to: -3.8, amount: 0.8 })] });
const bodice = solid(['#6a747e', '#5c666f', '#4e5760'], { y: [16, 23], paint: mottle3(0.3, 4, 3) }), stripe = solid(['#35609a', '#2e5385', '#294871'], { y: [16, 23] });
const rope = solid(['#85686a', '#755b5c', '#654e4f'], { y: [18, 26], paint: stripe3('#4d3b3c', { at: p => p[0] + p[2] + p[1], period: 2, width: 0.5, soft: 0.8, amount: 0.4 }) });
const fold = p => Math.atan2(p[2], p[0]) * 180 / Math.PI;
// the skirt is a cone whose middle moves from the waist to the hem; its fold lines run the whole length, down the middle of single strips
const creases = [6, -31, 78, -102, 150, -174], crease = p => {
  const h = (18 - p[1]) / 14, x = p[0] - h, z = p[2] - 1.8 * h, r = Math.hypot(x, z), g = Math.atan2(x, -z) * 180 / Math.PI;
  const d = Math.min(...creases.map(c => Math.abs(((g - c + 540) % 360) - 180))) * Math.PI / 180 * r;
  return d < 0.5 && r > 1.5 ? { color: '#5d6672', t: 0.42 } : 0;
};
const cotton = ramp => solid(ramp, { y: [4, 18], start: 0.3, paint: [mottle3(0.25, 6, 3), fade3('#7d7e96', { at: p => U(p), from: 17, to: 13, amount: 0.35 }), fade3('#5f6670', { at: p => U(p), from: 19, to: 23.5, amount: 0.6 }), fade3('#6b524d', { at: p => p[1] + (noise3(p, 1.6, 5) - 0.5) * 1.6, from: 5.6, to: 4.2, amount: 0.8 }), crease] });
const skirt = cotton(['#919dae', '#929fb2', '#8893a5', '#788291']), hem = cotton(['#7a8492', '#7b8696', '#727c8b', '#646c79']);
const blue = solid(['#2d465e', '#253a4e', '#1e303f', '#18252f'], { y: [6, 24], grad: 2, start: 0.5, paint: [mottle3(0.35, 5, 9), stripe3('#15222f', { at: fold, period: 19, width: 3, soft: 7, amount: 0.55 })] });
const long = solid(['#293f56', '#213448', '#1b2a39', '#141f29'], { y: [3, 24], grad: 2.4, start: 0.5, paint: [mottle3(0.35, 5, 7), stripe3('#141f2a', { at: fold, period: 17, width: 3, soft: 7, amount: 0.55 })] });
const under = solid(['#1c2a38', '#18222d', '#131a22'], { y: [3, 14], paint: mottle3(0.4, 4, 2) });
const cream = solid(['#d6c6b4', '#c4b2a1', '#ad9b8b'], { y: [22, 26] }), cup = solid(['#6d766d', '#59625a', '#454d47'], { y: [13, 18] }), blade = solid(['#c3cec6', '#aab6ae', '#929e97'], { y: [6, 16] }), dark = solid(['#1c2020', '#121515']);

const m = model();
/** A flat strip whose outer side lies on the line a-b: n = outward, w may be a fraction; pin: it starts exactly at a. */
const strip = (name, parent, a, b, n, w, mat, pin, over = 0.15) => {
  const W = Math.max(1, Math.ceil(w - 0.05)), g = Math.max(-0.42, (w - W) / 2), d = norm(sub(b, a)), N = Math.max(1, Math.round(len(sub(b, a)) + over * 2 - 2 * g)), z = norm(sub(n, scl(d, dot(n, d)))), c = add(scl(add(a, b), 0.5), scl(z, -0.5 - g)), h = pin ? (N + 2 * g - len(sub(b, a))) / 2 : 0;
  return m.bar(name, parent, add(c, scl(d, h - N / 2)), add(c, scl(d, h + N / 2)), [W, 1], mat, { ref: z, inflate: g });
};
/** A round shell of strips from an oval base (half axes rx, rz round c) to a top; prof: [share of the radius, share of the height]; soft < 1 squares the oval. */
const shell = (name, parent, c, [rx, rz], top, prof, angles, step, mat, soft = 1) => {
  const sq = v => Math.sign(v) * Math.abs(v) ** soft, at = (g, [r, h]) => [c[0] + (top[0] - c[0]) * h + sq(Math.sin(g * Math.PI / 180)) * rx * r, c[1] + (top[1] - c[1]) * h, c[2] + (top[2] - c[2]) * h - sq(Math.cos(g * Math.PI / 180)) * rz * r];
  angles.forEach((g, j) => { for (let i = 0; i + 1 < prof.length; i++) {
    const a = at(g, prof[i]), b = at(g, prof[i + 1]), up = prof[i + 1][0] > prof[i][0], low = prof[i].map((v, k) => v * (up ? 0.4 : 0.6) + prof[i + 1][k] * (up ? 0.6 : 0.4)), side = sub(at(g + step / 2, low), at(g - step / 2, low)), out = [sq(Math.sin(g * Math.PI / 180)), 0, -sq(Math.cos(g * Math.PI / 180))];
    let n = cross(side, sub(b, a)); if (dot(n, out) < 0) n = scl(n, -1);
    strip(name + '_' + j + '_' + i, parent, a, b, n, len(side) * 1.04, mat, i === 0);
  } });
};
const round = (n, from = 0) => Array.from({ length: n }, (_, i) => from + i * 360 / n);
/**
 * One flat closed triangle: a rod along each side and one down the middle, all in one plane, each exactly as long and as wide as
 * the triangle allows, so that nothing stands out past an edge. heart = a point behind it.
 */
const face = (name, parent, pts, heart, mat, wmax = 1.5) => {
  let n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]))); if (dot(n, sub(pts[0], heart)) < 0) n = scl(n, -1);
  const mid = scl(add(add(pts[0], pts[1]), pts[2]), 1 / 3), walls = pts.map((p, i) => { const q = pts[(i + 1) % 3]; let v = norm(cross(n, sub(q, p))); if (dot(v, sub(mid, p)) < 0) v = scl(v, -1); return [p, v]; });
  const rod = (id, p, d, e, centred) => {
    const span = o => { let lo = -99, hi = 99; for (const [q, v] of walls) { const c = dot(sub(add(p, scl(e, o)), q), v), k = dot(d, v); if (Math.abs(k) < 1e-6) { if (c < -1e-6) hi = -99; } else if (k > 0) lo = Math.max(lo, -c / k); else hi = Math.min(hi, -c / k); } return [lo, hi]; };
    let best;
    for (const W of [1, 2]) for (let g = -0.4; g < 0.4; g += 0.004) {
      const w = W + 2 * g, a = span(centred ? -w / 2 : 0), b = span(centred ? w / 2 : w), lo = Math.max(a[0], b[0]), hi = Math.min(a[1], b[1]), N = Math.round(hi - lo - 2 * g);
      if (w <= wmax && w > 0.35 && N >= 1 && Math.abs(hi - lo - 2 * g - N) < 0.02 && (!best || w * (hi - lo) > best.size)) best = { size: w * (hi - lo), W, g, N, c: add(add(p, scl(d, (lo + hi) / 2)), scl(e, centred ? 0 : w / 2)) };
    }
    if (!best) return;
    const c = add(best.c, scl(n, -0.5 - best.g));
    m.bar(name + '_' + id, parent, sub(c, scl(d, best.N / 2)), add(c, scl(d, best.N / 2)), [best.W, 1], mat, { ref: n, inflate: +best.g.toFixed(3) });
  };
  pts.forEach((p, i) => rod(i, p, norm(sub(pts[(i + 1) % 3], p)), walls[i][1]));
  const v = norm(sub(scl(add(pts[0], pts[1]), 0.5), pts[2])); rod('m', pts[2], v, norm(cross(n, v)), true);
};
/** A thin bar that ends exactly in b. */
const point = (name, parent, a, b, inflate, mat) => { const d = norm(sub(b, a)), n = Math.ceil(len(sub(b, a)) - 2 * inflate - 0.2), e = add(b, scl(d, -inflate)); return m.bar(name, parent, sub(e, scl(d, n)), e, [1, 1], mat, { inflate }); };
m.joint('body', null, [0, 14, 0]);
m.box('body', [-2.5, 19, -2], [5, 4, 4], bodice); m.box('body', [-3, 17.4, -2.5], [6, 2, 5], bodice);
// the peplum: two flaps meeting in one point, front and back; thin stripes run from the collar over the belt to its hem
for (const z of [-2.75, 2.75]) for (const s of [-1, 1]) m.tilt('flap' + (z < 0 ? 'f' : 'b') + (s < 0 ? 0 : 1), 'body', [s * 0.94, 17.74, z], [3, 2, 1], [0, 0, -s * 25], bodice);
[[-2.1, -2.5, 17.7], [-0.75, -0.95, 17], [0.6, 0.75, 16.9], [1.9, 2.3, 17.6]].forEach(([a, b, y], i) => { m.bar('line_a' + i, 'body', [a, 22.9, -2], [a, 19.6, -2], [1, 1], stripe, { inflate: -0.32, over: 0.3 }); m.bar('line_b' + i, 'body', [a, 18.8, -3.2], [b, y, -3.3], [1, 1], stripe, { inflate: -0.32, over: 0.3 }); });
m.box('body', [-3, 19, -2.6], [6, 1, 5], rope, { inflate: 0.05 });
// the skirt: a closed cone of strips on a core of the same colour, a torn hem hanging from it
shell('skirt', 'body', [0.95, 4.8, 1.7], [5, 4.6], [0, 18, 0], [[1, 0], [0.8, 0.34], [0.61, 0.67], [0.42, 1]], round(10), 36, skirt);
m.box('body', [-1.6, 9, -1.3], [4, 5, 4], skirt); m.box('body', [-2.2, 5, -1.1], [6, 4, 5], skirt); m.box('body', [-1.5, 14, -1.3], [3, 4, 3], skirt);
round(10).forEach((g, i) => {
  const c = Math.sin(g * Math.PI / 180), s = -Math.cos(g * Math.PI / 180), on = h => [0.95 * (1 - h) + c * 5 * (1 - 0.56 * h), 4.8 + 13.2 * h, 1.7 * (1 - h) + s * 4.6 * (1 - 0.56 * h)], up = sub(on(0.1), on(0));
  let n = norm(cross([-s * 5, 0, c * 4.6], up)); if (n[0] * c + n[2] * s < 0) n = scl(n, -1);
  const at = h => add(on(h), scl(n, 0.02)); m.card('hem' + i, 'body', at(0.07), at(-0.1), 4, hem, { face: n, mask: (x, v, w, h) => v < h - ((x * 7 + i * 5) % 4) * 0.55 });
  const sheet = m.map['hem' + i].bone.cubes[0], shape = sheet.mask; sheet.mask = (f, ...r) => f === 'south' && shape(f, ...r);   // the outer side only
});
// collar and shoulder plates: slopes that run down from the foot of the neck, a long one over the cloak, a short one to the sword side
m.box('body', [-2, 22.4, -2], [4, 2, 4], plate);
// a round gorget, one ring at the foot of the neck
shell('gorget', 'body', [0, 22.7, 0], [3.1, 3.1], [0, 25, 0], [[1, 0], [0.86, 0.5], [0.42, 1]], round(9), 40, plate); m.box('body', [-1.5, 24.5, -1.5], [3, 1, 3], plate, { inflate: -0.08 });
/** A shoulder guard: a shell that follows `line` (x, y) from the neck out and down; a middle strip mid px deep, side strips turned down along z. */
const shoulder = (name, line, mid, side) => { for (let i = 0; i + 1 < line.length; i++) {
  const [a, b] = [line[i], line[i + 1]].map(([x, y]) => [x, y, 0]), d = norm(sub(b, a)), n = d[0] > 0 ? [-d[1], d[0], 0] : [d[1], -d[0], 0];
  strip(name + i, 'body', a, b, n, mid, plate);
  for (const s of [-1, 1]) { const tip = add(scl(n, 0.9), [0, 0, s * 0.43]), off = add(scl(n, -side * 0.21), [0, 0, s * (mid / 2 + side * 0.45)]); strip(name + i + (s < 0 ? 'f' : 'b'), 'body', add(a, off), add(b, off), tip, side + 0.1, plate); }
} };
shoulder('plate_a', [[0.9, 24.8], [5.7, 23.05], [6.6, 20.9]], 4, 2.4);
m.bar('plate_in', 'body', [0.8, 23.7, 0], [5.3, 22.05, 0], [6, 1], plate, { ref: [0.3, 1, 0] }); m.bar('plate_in2', 'body', [5.1, 22.7, 0], [5.8, 20.9, 0], [6, 1], plate, { ref: [1, 0.4, 0] });
shoulder('plate_s', [[-0.9, 24.8], [-3.2, 24.2], [-3.95, 22.4]], 3, 1.6);
// the cord across the collar
m.bar('cord_a', 'body', [-2.4, 24.6, -1.9], [-1, 23.6, -2.95], [1, 1], rope, { inflate: -0.25, over: 0.25 }); m.bar('cord_b', 'body', [-1, 23.6, -2.95], [2.2, 23.3, -3.3], [1, 1], rope, { inflate: -0.25, over: 0.25 });
// the big plate ends in a thin lip
m.bar('plate_lip', 'body', [6.7, 21, -2], [6.7, 21, 2], [1, 1], plate, { inflate: -0.25, over: 0.2 }); for (const s of [-1, 1]) m.bar('plate_lip' + s, 'body', [6.7, 21, s * 2], [6.35, 20.95, s * 3.7], [1, 1], plate, { inflate: -0.25, over: 0.2 });
// the clasp, round: an eight-sided disc
for (let i = 0; i < 4; i++) m.tilt('clasp' + i, 'body', [2.7, 23.6, -3.85], [2, 1, 1], [0, 0, i * 45], cream, { inflate: -0.18 });

// head: two closed pyramids base to base, the slit runs between them in a V round the front
m.joint('head', 'body', [0, 25, 0]);
m.box('head', [-1, 24.9, -1], [2, 4, 2], neck, { inflate: 0.19 }); m.box('head', [-1, 28.5, -1], [2, 2, 2], chin, { inflate: 0.1 });
// the plates of the neck overlap: one thin line under each, a V in front
for (let i = 0; i < 3; i++) { const y = 25.6 + i * 1.1, at = (n, a, b) => m.bar('gorge' + i + n, 'head', a, b, [1, 1], joint, { inflate: -0.4, over: 0.4 }); at('a', [0, y - 0.25, -1.2], [-1.15, y + 0.2, -1.2]); at('b', [0, y - 0.25, -1.2], [1.15, y + 0.2, -1.2]); at('c', [-1.2, y + 0.2, -1], [-1.2, y, 1]); at('d', [1.2, y + 0.2, -1], [1.2, y, 1]); at('e', [-1, y, 1.2], [1, y, 1.2]); }
const L = [-2.8, 30.7, -0.4], R = [2.8, 31.25, -0.4], FR = [0, 30, -2.5], BK = [0, 30.9, 2.2], TOP = [0, 33.1, 0], heart = [0, 30.6, 0];
[[L, FR], [FR, R], [R, BK], [BK, L]].forEach(([a, b], i) => face('helm' + i, 'head', [a, b, TOP], heart, pale));
m.tilt('helm_core', 'head', [0, 30.7, 0], [2, 2, 2], [0, 45, 0], pale, { inflate: -0.2 }); m.taper('helm_top', 'head', [[0, 31.8, 0], [0, 33.1, 0]], 0.75, 0.3, pale, { parts: 3 });
// the brim: thin rods along its edge that run out into the two corners
const LL = [-3, 30.65, -0.4], RR = [3, 31.3, -0.4]; [['fl', FR, LL], ['fr', FR, RR], ['bl', BK, LL], ['br', BK, RR]].forEach(([n, a, b]) => m.taper('brim_' + n, 'head', [add(a, [0, 0.16, a[2] < 0 ? 0.12 : -0.12]), b], 0.5, 0.22, pale, { parts: 3 }));
// the slit: a thin smile, highest in the middle, sunk behind the brim
m.taper('slit_l', 'head', [[0.2, 29.74, -1.8], [-2.2, 30.5, -0.35]], [1, 0.62], [0.5, 0.2], slit, { ref: [0, 1, 0], parts: 4 }); m.taper('slit_r', 'head', [[-0.2, 29.74, -1.8], [2.25, 30.95, -0.35]], [1, 0.62], [0.5, 0.2], slit, { ref: [0, 1, 0], parts: 4 });
const cL = [-2.55, 30.4, -0.4], cR = [2.6, 30.9, -0.4], cF = [0, 29.35, -2.3], cB = [0, 30.6, 1.7], low = [0.1, 28.05, -1.25];
[[cL, cF], [cF, cR], [cR, cB], [cB, cL]].forEach(([a, b], i) => face('chin' + i, 'head', [a, b, low], [0, 30, -0.4], chin));
m.tilt('chin_core', 'head', [0, 29.75, -0.55], [2, 1, 2], [0, 45, 0], chin, { inflate: -0.1 }); m.tilt('back', 'head', [0, 30.45, 0.45], [2, 1, 2], [0, 45, 0], chin, { inflate: 0.05 });

// the cloak: over the shoulder and the arm on one side, a strip behind the other. The sheets keep their width, so that their borders are straight
m.joint('cape', 'body', [0, 23.6, 1.8]);
const sheet = (n, a, b, w, face, mat, hem) => m.card('cloak_' + n, 'cape', a, b, w, mat, { face, mask: (x, v, W, h) => v < h - hem(x, W) });
const rag = (seed, k = 1) => x => ((x * 3 + seed) % 4) * 0.45 * k;
sheet('a', [-2.4, 21.8, 2.2], [-3.7, 3.8, 2.2], 6, [-0.7, 0, 0.7], long, rag(1));
sheet('b', [-0.9, 22.8, 3.4], [-2, 3.6, 6], 8, [-0.15, 0, 1], long, rag(2, 1.5)); sheet('c', [1.7, 22.3, 3.5], [3.5, 3, 7], 7, [0.15, 0, 1], long, rag(0, 1.5));
sheet('d', [4.9, 20.5, 1.6], [7.9, 2.8, 5], 7, [0.7, 0, 0.7], under, rag(3));
// the upper layer: its hem slants, low at the outer corner, higher toward the front
sheet('h', [2.9, 21.5, 2.8], [7.6, 9.2, 4.6], 7, [0.6, 0, 0.8], blue, rag(1, 0.6));
sheet('e', [5.1, 22, 0], [8.7, 9.2, 1.8], 7, [1, 0.2, 0], blue, rag(1, 0.6));
sheet('f', [3.4, 21.3, -2.4], [7.9, 9.3, -1.2], 5, [0.35, 0.1, -0.94], blue, () => 0);
sheet('g', [3.5, 22, -3.1], [6.3, 10.4, -2.6], 4, [0.1, 0.1, -1], blue, () => 0);

// the sword arm (x < 0), forward and down
m.joint('arm_l', 'body', [-3.2, 22.8, 0]);
m.tilt('arm_l_cap', 'arm_l', [-2.8, 22.9, 0], [2, 2, 3], [0, 0, -20], plate); m.bar('arm_l_up', 'arm_l', [-3, 22.4, 0], [-3.7, 19.4, -0.4], [2, 3], plate, { over: 0.5 });
m.bar('arm_l_low', 'arm_l', [-3.7, 19.6, -0.4], [-4.7, 16.8, -3], [2, 2], plate, { over: 0.6 });
const hilt = [-5, 16.2, -4], tip = [-12.8, 6.8, -17.4], dir = tip.map((v, i) => v - hilt[i]), at = k => hilt.map((v, i) => v + dir[i] * k);
m.bar('cup', 'arm_l', at(-0.04), at(0.05), [4, 3], cup, { over: 0.1, ref: [0.3, 0.9, -0.3], inflate: -0.25 }); m.tilt('hand', 'arm_l', [-4.8, 16.5, -3.4], [2, 2, 2], [30, 25, 0], cup);
m.bar('cup_x', 'arm_l', at(-0.03), at(0.05), [3, 4], cup, { ref: [0.3, 0.9, -0.3], over: 0.1, inflate: -0.25 }); m.bar('cup_in', 'arm_l', at(0.05), at(0.085), [4, 3], dark, { ref: [0.3, 0.9, -0.3], inflate: -0.2 }); m.bar('cup_in2', 'arm_l', at(0.05), at(0.085), [3, 4], dark, { ref: [0.3, 0.9, -0.3], inflate: -0.2 });
m.bar('blade', 'arm_l', at(0.04), at(0.6), [1, 1], blade, { inflate: -0.22 }); point('blade_b', 'arm_l', at(0.55), at(0.82), -0.29, blade); point('blade_c', 'arm_l', at(0.78), at(1), -0.38, blade);
// the other arm hangs under the cloak
m.joint('arm_r', 'body', [4, 22.6, 0]);
m.bar('arm_r_up', 'arm_r', [4, 22.4, 0], [4.8, 17.8, 0.4], [2, 3], plate, { over: 0.4 }); m.bar('arm_r_low', 'arm_r', [4.8, 18, 0.4], [4.9, 14.2, 0.2], [2, 2], plate, { over: 0.4 }); m.tilt('hand_r', 'arm_r', [4.9, 13.4, 0.1], [2, 2, 2], [20, 0, 0], plate);

const leg = (n, hip, ankle, toe) => {
  m.joint(n, 'body', hip);
  m.taper(n + '_up', n, [hip, ankle], [2, 2.2], 1.6, shoe, { parts: 3 });
  const f = (k, y) => [ankle[0] + (toe[0] - ankle[0]) * k, y, ankle[2] + (toe[2] - ankle[2]) * k];
  m.box(n, [ankle[0] - 1, 0, ankle[2] - 1], [2, 2, 2], shoe, { inflate: -0.2 });
  // the shoe: four straight bars that run together to the point
  const aside = norm([toe[2] - ankle[2], 0, ankle[0] - toe[0]]);
  for (const [i, x, y] of [[0, 0.42, 1.6], [1, -0.42, 1.6], [2, 0.45, 0.6], [3, -0.45, 0.6]]) point(n + '_foot' + i, n, add(f(0.1, y), scl(aside, x)), add(toe, scl(aside, x * 0.15)), i < 2 ? -0.12 : -0.2, shoe);
};
// the hips sit low inside the skirt, so that a stride stays under the hem
leg('leg_l', [-1.1, 8.5, 0.4], [-0.8, 2, 0.8], [-1.8, 0.45, -4]);
leg('leg_r', [1.8, 8.5, 1.8], [2, 2, 2.8], [4.6, 0.45, -0.4]);

module.exports = { assassin_raider: m.done() };
