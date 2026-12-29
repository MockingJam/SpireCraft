// Skulking Colony (Act 1, Underdocks, elite) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 49 px tall, 36 px wide:
//   * a colony of corals prowling on two long bent legs, a wide lunge: one knee thrown out level with the hip, the other leg in front;
//   * no face and no eyes: where the head should be, a flaring bundle of pale tubes with round knobs;
//   * a small lumpy torso of dark rust-red sponge, dotted all over with small dark pores, high on one shoulder, with short tubes: orange lips, dark holes;
//   * lilac shelf coral at the waist: a wavy fan over the raised thigh, a dish that hangs lowest in front, dark inside, with a pale rim;
//   * from the high shoulder a long thin branching arm of blue coral with three long fingers, the other arm held behind the back;
//   * legs of red sponge and dark maroon cords, dotted with lilac rosettes, on pale blue branching feet.
// Points are written as [gx, gy, z], the grid of the art as it is seen from the front and 12 degrees above.
// Bones the animation moves (scripted): body, head, arm_l, arm_r, leg_l, leg_r.
const { model, solid, spot3, stripe3, mottle3, fade3, noise3, clamp, sub, add, scl, dot, cross, norm, len } = require('../sculpt');

const G = ([gx, gy, z = 0]) => [gx - 17, Math.max(0, (gy - 1.66 - 0.208 * z) / 0.978), z];
const pores = (c, chance = 0.7, seed = 3, amount = 0.8) => spot3(c, { cell: 1.7, r: 0.66, seed, chance, amount });
const RUST = ['#d8564a', '#bd4741', '#a23b3a', '#842f32'];
const sponge = solid(RUST, { y: [24, 45], grad: 2.2, start: 0.4, paint: [mottle3(0.9, 3.5, 3), pores('#3a1114')] });
// the raised thigh glows orange in patches
const thigh = solid(RUST, { y: [18, 32], grad: 1.6, start: 0.3, paint: [mottle3(0.8, 4, 3), p => { const v = noise3(p, 4, 21); return v > 0.46 ? { color: '#dc6a2a', t: Math.min(0.62, (v - 0.46) * 5) } : 0; }, pores('#3a1114')] });
const cord = solid(['#7d333b', '#6a2931', '#572027'], { y: [6, 28], grad: 1.4, start: 0.5, paint: [mottle3(0.5, 4, 5), stripe3('#83373c', { at: p => p[0] * 0.8 + p[2] * 0.7 + p[1] * 0.3, period: 2.4, width: 0.6, soft: 0.6, amount: 0.7 })] });
const coral = solid(['#a9def2', '#8ccae1', '#74b3ce', '#5f9db9'], { y: [12, 38], grad: 1.6, start: 0.4, paint: [mottle3(0.7, 3.5, 6), spot3('#4f7d94', { cell: 2, r: 0.5, seed: 8, chance: 0.5, amount: 0.85 })] });
const foot = solid(['#c0e5ef', '#a1d0e0', '#82b8cf', '#6ba2ba'], { y: [0, 13], grad: 1.8, start: 0.5, paint: [mottle3(0.9, 3, 7), spot3('#5a8aa0', { cell: 2, r: 0.5, seed: 9, chance: 0.4, amount: 0.8 })] });
const stalk = solid(['#98808c', '#7d5b66', '#64404a', '#50303a'], { y: [37, 47], grad: 2.2, start: 0.1, paint: stripe3('#a48c98', { at: p => p[0] + p[2] * 0.6, period: 2.2, width: 0.6, amount: 0.6 }) });

const m = model();
let id = 0;
const bar = (bone, A, B, w, mat, o = {}) => m.bar(o.name || 'p' + id++, bone, G(A), G(B), Array.isArray(w) ? w : [w, w], mat, { over: 0.5, ...o, name: undefined });
/** A short sponge tube, red like the body, with a narrow orange lip and a dark hole; `hot`: how many pixels of its end are orange. */
function tube(bone, A, B, w = 2, hot = 1.3) {
  const a = G(A), l = len(sub(G(B), a)), mat = solid(['#cc5044', '#b0423b', '#963634'], { y: [18, 46], grad: 1.6, paint: [pores('#3a1114', 0.5, 5), fade3('#e08a2e', { at: p => len(sub(p, a)), from: l - hot, to: l + 0.2, amount: 0.95 })] });
  m.bar('p' + id++, bone, a, G(B), [w, w], mat, { over: 0.2, detail: { up: (x, y, W, H) => (W < 3 ? (x === 1 && y === 1 ? '#3a1210' : '#de862c') : x > 0 && y > 0 && x < W - 1 && y < H - 1 ? '#3a1210' : '#e6902f') } });
}
/** A lump without cut edges: three crossing boxes. */
const blob = (bone, c, [w, h, d], mat) => { const [x, y, z] = G(c), b = (a, e, f) => m.box(bone, [x - a / 2, y - e / 2, z - f / 2], [a, e, f], mat); b(w, h - 2, d - 2); b(w - 2, h, d - 2); b(w - 2, h - 2, d); };
/** A round pompon of lilac coral, lying on the leg: c its middle, w its width, face the way it looks. Petals light and dim by turns. */
function rosette(bone, c, w = 4, face = [0, 0.2, -1]) {
  const C = G(c), f = norm(face), up = norm(sub([0, 1, 0], scl(f, f[1]))), side = cross(up, f), h = w / 2, n = w > 4 ? 6 : 4;
  const mat = mid => solid(['#a9b0d2', '#969dc0'], { y: [0, 28], grad: 1, paint: p => { const d = sub(p, C), u = dot(d, side), v = dot(d, up), q = Math.hypot(u, v); if (q < 0.8) return '#626487'; if (mid) return '#8488aa'; return Math.cos(Math.atan2(v, u) * n + 0.6) < -0.2 ? '#858bae' : 0; } });
  const round = (f_, x, y, W, H) => !((W < 3 || x === 0 || x === W - 1) && (H < 3 || y === 0 || y === H - 1));
  const A = add(C, scl(up, -h)), B = add(C, scl(up, h)), off = scl(f, 0.6);
  m.bar('r' + id++, bone, A, B, [w, 1], mat(0), { ref: f, mask: round });
  if (w > 4) m.bar('r' + id++, bone, add(add(C, scl(up, 1 - h)), off), add(add(C, scl(up, h - 1)), off), [w - 2, 1], mat(1), { ref: f });
}

// ---- torso: overlapping lumps of sponge, the shoulder on the +x side much the highest
m.joint('body', null, G([18, 29, 0]));
blob('body', [18.4, 32.6, 0], [7, 8, 7], sponge);
m.ball('chest', 'body', G([18.4, 36, 0]), [9, 8, 8], sponge);
m.ball('hump', 'body', G([24.2, 39.2, 0.5]), [8, 8, 8], sponge);
blob('body', [23.8, 42.4, 0.5], [6, 5, 6], sponge);
blob('body', [15.4, 37.6, -0.5], [5, 5, 6], sponge);
bar('body', [19.5, 38, 0], [24, 38.4, 0.5], [6, 7], sponge);
// the highest chimney tapers: a wide foot, a narrower neck
bar('body', [23.9, 43, 0.3], [24.1, 45.2, 0.2], 4, sponge); tube('body', [24.1, 44.6, 0.2], [24.3, 47.2, 0], 3, 2);
for (const [A, B, hot] of [
  [[22.6, 41.4, -1.5], [21.3, 44.6, -2.6], 1.8], [[25.4, 42, 0], [26.2, 45.2, 0.4], 1.8], [[26, 39.6, -1], [28.2, 41.5, -2], 1.6], [[26, 38.2, 0], [29.2, 39.8, -0.6], 1.8],
  [[22, 39, -2], [20.7, 41.6, -4], 1.8], [[22, 41, 1], [20.5, 43.9, 1], 1.8], [[23.6, 37.2, -3], [23.6, 36.6, -5.2]], [[15.6, 38.6, 0], [14.2, 40.7, 0], 1.6], [[15, 37.4, -1], [13.2, 38.2, -2], 1.6], [[16.2, 38, -2.5], [15.7, 39.2, -5]],
  [[17.4, 38.4, -3], [17, 39.6, -5]], [[18.8, 38, -3], [18.6, 38.9, -5.4]], [[19.7, 36.4, -3], [19.8, 37.1, -5.2]], [[17.2, 34.9, -3], [17.1, 35.4, -5.6]], [[16, 33.4, -1], [14.1, 34.5, -2.8]], [[16, 31.6, -2], [14.8, 32.1, -4]],
  [[20.4, 32, -2.5], [20.6, 32.5, -4.9]], [[20.6, 31.4, -1], [22.9, 32.9, -2.2]], [[20.6, 34.6, -2], [21.2, 35.2, -4.4]],
  [[24, 41, 3], [24.4, 42.6, 6.4]], [[26, 38.6, 3], [27.2, 39.3, 6]], [[21, 38.6, 3], [20.6, 39.9, 6.2]], [[16.6, 37.4, 3], [15.6, 38.6, 5.6]], [[18.6, 34.6, 3.5], [18.8, 35.3, 6]],
]) tube('body', A, B, 2, hot);

// ---- the bundle of tubes in place of a head
m.joint('head', 'body', G([18.6, 39.6, 0]));
// round knobs, each at its own height, lit from the upper left; the ones behind are dark
const KNOBS = [[15.2, 45.8, -2.2, 3], [17.7, 45, -3.2, 3], [20.2, 46.8, -2.2, 3], [17.6, 47.6, -0.6, 3], [15, 47.4, 0.8, 2], [19.6, 48.5, 0.7, 2], [16.7, 46.6, 3.2, 3], [19.3, 47.1, 3.4, 2], [21, 47.9, 1.2, 2]];
for (const [x, y, z, s] of KNOBS) {
  const c = G([x, y, z]), dark = s < 3, ramp = dark ? ['#b3b6c6', '#918b9c', '#6f6a80'] : ['#e2ebf2', '#bccad8', '#8f97ab'];
  const mat = solid(ramp, { grad: 0, start: 0, paint: (p, n) => { const d = sub(p, c); return clamp((Math.hypot(d[0] + 0.5, d[1] - 0.6, (d[2] + 0.4) * 0.6) - 0.5) * 1.15 - n[1] * 0.4, 0, 2); } });
  bar('head', [18.2 + (x - 18) * 0.35, 39.4, z * 0.35], [x, y - 0.6, z], 2, stalk, { over: 0.2 });
  const b = (a, e, f) => m.box('head', [c[0] - a / 2, c[1] - e / 2, c[2] - f / 2], [a, e, f], mat);
  if (dark) b(2, 2, 2); else { b(3, 2, 2); b(2, 3, 2); b(2, 2, 3); }
}
bar('head', [18.4, 38.6, 0], [18, 43.6, 0], [3, 3], stalk);

// ---- lilac shelves at the waist
// the fan over the thigh: blades in one common plane, tipped toward the viewer; q = how far a point lies from its root
const root = G([12.6, 29.9, -3.2]), N = norm([-0.1, 0.55, -0.82]), U = norm(cross([0, 1, 0], N)), V = cross(N, U);
const inFan = (gx, gy) => { const x = gx - 17 - root[0]; let y = 0; for (let i = 0; i < 9; i++) { const z = root[2] + (N[0] * x + N[1] * y) / -N[2]; y = (gy - 1.66 - 0.208 * z) / 0.978 - root[1]; } return [root[0] + x, root[1] + y, root[2] + (N[0] * x + N[1] * y) / -N[2]]; };
// every blade lies a hair above the one before and has a dark rib along its free edge, like the ribs of a shell
const FAN = [[11.6, 33.2], [9.9, 33.6], [8.2, 33.3], [6.7, 32.5], [6, 31.3], [6.5, 29.9], [8.5, 28.7], [10.6, 28.1]];
for (const [i, t] of FAN.entries()) {
  const tip = inFan(...t), dir = norm(sub(tip, root)), across = cross(N, dir), w = i > 0 && i < 7 ? 4 : 3, up = scl(N, i * 0.05);
  const mat = solid(['#c0c8f8', '#abb3ee', '#989fe2', '#8287cc'], { grad: 0, start: 0, paint: p => { const d = sub(p, root), q = dot(d, dir), u = dot(d, across), end = len(sub(tip, root)); return q > end - 1 ? 0 : Math.abs(u) > w / 2 - 1 && u < 0 && q > 1.5 ? '#7478ad' : clamp(2.8 - q * 0.32, 0.7, 3); } });
  m.bar('shelf' + i, 'body', add(root, up), add(tip, up), [w, 1], mat, { ref: N });
}
// its pale lip, bent down over the thigh
const lip = solid(['#ccd0f4', '#b4b9e8'], { grad: 1, y: [24, 32] });
for (const [i, [A, B, w]] of [[[6.1, 31.2], [5.4, 30.7], 3], [[6.4, 29.9], [5.8, 29], 4], [[8.6, 28.7], [8.3, 27.7], 4]].entries()) { const a = inFan(...A), b = inFan(...B); m.bar('lip' + i, 'body', a, add(b, [0, -0.5, -0.4]), [w, 1], lip, { ref: add(N, [i ? 0 : -0.5, -0.4, 0]) }); }
// the dark fold that joins it to the back, and the pinkish curl between fan and dish
m.bar('fold', 'body', G([12.6, 31, -0.6]), G([13.6, 35, 0.4]), [4, 1], solid(['#8d88c4', '#736fae', '#5b5b94'], { y: [28, 34], grad: 2, start: 0, paint: mottle3(0.5, 3, 2) }), { ref: [-0.3, 0.3, -1] });
m.bar('curl', 'body', G([13, 31.5, -3.8]), G([12.8, 27.9, -4.8]), [3, 1], solid(['#c6cbee', '#b2aecb', '#a69fbd', '#9a92b4'], { y: [26.6, 30.6], grad: 3, start: 0 }), { ref: [0.35, 0.35, -1] });
// the dish: P(t, a) runs from the waist (t = 0) to the rim (t = 1); it hangs lowest in front, so that one looks into it
const hub = [1.9, 27, -0.7], P = (t, a) => { const c = Math.cos(a), s = Math.sin(a), r = 1.5 + 4.2 * t, edge = 29.3 - 5.7 * (1 - (1 - Math.max(0, -s)) ** 2) + 1.2 * Math.max(0, s); return [hub[0] + c * r * 0.9, hub[1] + (edge - hub[1]) * t ** 1.4, hub[2] + s * r]; };
const dish = solid(['#c0c7f6', '#a2a6e2', '#8c89ce', '#7672b6', '#5a5e9c', '#464c80'], { grad: 0, start: 0, paint: [mottle3(0.5, 3.5, 4), (p, n) => {
  const x = (p[0] - hub[0]) / 0.9, z = p[2] - hub[2], r = Math.hypot(x, z), t = (r - 1.5) / 4.2, a = Math.atan2(z, x), k = ((a / 0.42) % 1 + 1) % 1;
  if (t > 0.93) return 0;
  if (n[1] < -0.25) return Math.min(k, 1 - k) * 0.42 * r < 0.32 ? '#6a6a9c' : 2.2;
  return Math.min(k, 1 - k) * 0.42 * r < 0.3 && t > 0.3 ? '#686ca3' : clamp(6 - t * 5.4, 1, 5); }] });
const PET = 10;
for (let i = 0; i < PET; i++) {
  const a = (i + 0.5) / PET * 2 * Math.PI, n = t => norm(cross(sub(P(t, a + 0.05), P(t, a - 0.05)), sub(P(t + 0.05, a), P(t - 0.05, a))));
  m.bar('dish_a' + i, 'body', P(0, a), P(0.52, a), [3, 1], dish, { ref: n(0.3), over: 0.3 });
  m.bar('dish_b' + i, 'body', P(0.46, a), P(1, a), [Math.sin(a) < -0.2 ? 5 : 4, 1], dish, { ref: n(0.75), over: 0.2 });
}

// ---- arms: long thin branching blue coral. The mouths of the twigs are dark
const twig = (bone, pts, w, mat = coral) => pts.slice(1).forEach((b, i) => { const k = Array.isArray(w) ? w[Math.min(i, w.length - 1)] : w; m.bar('p' + id++, bone, G(pts[i]), G(b), [k, k], mat, { over: k > 1 ? 0.5 : 0.3, ...(i === pts.length - 2 ? { detail: { up: (x, y, W) => (W > 2 ? (x === 1 && y === 1 ? '#3f7087' : '#b4dbe8') : W > 1 && x === 0 && y === 0 ? '#4f8096' : '#b4dbe8') } } : {}) }); });
m.joint('arm_r', 'body', G([26.8, 37.6, 0]));
twig('arm_r', [[26.8, 38, 0], [27.4, 33.8, -0.6], [28.3, 30, -1.4]], 3);
twig('arm_r', [[28.2, 30.8, -1.3], [29.8, 25.2, -2]], 2);
twig('arm_r', [[27.8, 35, -0.6], [30.2, 34.9, -1.4], [32.2, 36.4, -2]], 2);
twig('arm_r', [[27, 35, -0.4], [26, 33.6, -1], [25.2, 32, -1.6]], [2, 1]);
twig('arm_r', [[28.2, 31.2, -1], [30, 32.4, -0.4]], 2);
twig('arm_r', [[29, 28.6, -1.4], [31.6, 27.9, -2.4], [33.8, 25, -3.2]], 2);
twig('arm_r', [[29.6, 25.8, -2], [28.3, 22.6, -3], [27.7, 18.6, -4]], [2, 2]); twig('arm_r', [[28.2, 22.4, -3], [27.2, 23.4, -3.6]], 1);
twig('arm_r', [[29.8, 25.4, -2], [30.7, 22, -2.6], [30.3, 17.8, -2.6]], [2, 1]);
twig('arm_r', [[30, 25.8, -2], [32.4, 21.4, -1.2], [33.6, 16.6, -1.6]], [2, 2]);
twig('arm_r', [[32.8, 20, -1.2], [35.2, 19.8, -0.8]], 1);
// the other arm is held behind the back: only its tips show beside the waist
m.joint('arm_l', 'body', G([15.6, 37.4, 3]));
twig('arm_l', [[16.8, 37.4, 1.5], [16.6, 33.6, 6.6], [19, 29.6, 8.4], [20, 25.6, 8]], [3, 2]);
twig('arm_l', [[18.8, 30, 8.2], [22, 28.6, 7.6], [25, 27.4, 6.6]], 2);
twig('arm_l', [[20, 26, 8], [21.6, 23.8, 7], [23.4, 21.9, 5.6]], 2);
twig('arm_l', [[20, 26, 8], [18.4, 21, 7.6], [16.4, 17, 6.6]], 2);
twig('arm_l', [[17.2, 32.4, 7.4], [14.8, 30.4, 9]], 2);

// ---- legs
m.joint('leg_l', 'body', G([14, 28, 0]));
bar('leg_l', [15.4, 28.4, 0], [6.4, 27.6, 2.6], [5, 5], thigh); bar('leg_l', [9.6, 28, 1.6], [5.4, 27.2, 3], [6, 5], thigh);
blob('leg_l', [5, 26, 3.4], [5, 6, 6], thigh);
bar('leg_l', [4.6, 26, 3.4], [3.9, 20.4, 5], [5, 5], thigh);
bar('leg_l', [3.9, 21.4, 5], [4.6, 15.4, 6.4], [4, 4], cord); bar('leg_l', [3.4, 15.6, 6.2], [4.8, 10, 7.8], [3, 4], cord); bar('leg_l', [5.2, 16.4, 6.4], [4.9, 10, 7.8], [3, 3], cord);
for (const [A, B] of [[[2.8, 22.8, 4], [0.9, 24.2, 3.2]], [[3.6, 26.4, 3], [2.7, 28.6, 1.8]], [[5.6, 27.6, 2.6], [4.8, 30.8, 1.8]], [[5.6, 23, 4], [7.2, 22.4, 2.8]], [[4.4, 23.8, 1.8], [4, 24.4, -0.9]], [[3, 22.2, 2.8], [2.8, 22.6, 0.1]], [[6, 26, 1], [6.4, 26.8, -1.4]], [[9.4, 26.8, 0], [9.2, 27, -2.2]], [[4.6, 24.6, 5.6], [4.6, 25.5, 8.6]], [[8, 28, 4], [8, 28.7, 6.6]]]) tube('leg_l', A, B, 2, 1.5);
rosette('leg_l', [3.2, 19.8, 2.2], 5, [-0.2, 0.2, -1]); rosette('leg_l', [1.9, 15.2, 3.4], 5, [-0.4, 0.1, -1]); rosette('leg_l', [6.1, 16.2, 4.4], 4, [0.6, 0, -1]); rosette('leg_l', [4.4, 10.4, 5.4], 4); rosette('leg_l', [5, 17.6, 8.8], 4, [0.3, 0.1, 1]);
twig('leg_l', [[4.9, 10.4, 7.8], [4.4, 7, 8.2]], 3, foot);
m.joint('leg_r', 'body', G([18.6, 27, -0.6]));
bar('leg_r', [18.4, 29, 0], [18.9, 19, -3.6], [4, 4], cord); bar('leg_r', [17.6, 24, -1.8], [19.6, 17, -4.6], [3, 4], cord);
bar('leg_r', [18.9, 19.6, -3.6], [22, 14.2, -6], [5, 5], cord); bar('leg_r', [21.4, 15.8, -5.4], [24.4, 11.4, -7.6], [4, 4], cord);
rosette('leg_r', [16.2, 22, -4.6], 4, [-0.3, 0.1, -1]); rosette('leg_r', [20.6, 21.9, -4], 4, [0.3, 0.1, -1]); rosette('leg_r', [15.4, 18.7, -3.6], 4, [-0.6, 0.1, -1]); rosette('leg_r', [19.4, 18.4, -6], 4, [0.1, 0.1, -1]); rosette('leg_r', [18, 14.9, -7], 4, [-0.3, 0, -1]); rosette('leg_r', [22, 15.6, -8.8], 4, [0.2, 0.2, -1]); rosette('leg_r', [23.8, 11.8, -9.8], 4);
rosette('leg_r', [19.6, 19, -1], 4, [0.2, 0.2, 1]);
twig('leg_r', [[24.4, 12, -7.6], [26, 7.6, -8.2], [26.6, 3.6, -8]], 3, foot);
twig('leg_r', [[25, 10.6, -7.8], [26.6, 14.3, -8.6]], 2, foot); twig('leg_r', [[25.8, 9, -8], [28.1, 12.9, -7.4]], 2, foot); twig('leg_r', [[26.2, 6.8, -8.2], [28.9, 8, -8.8]], 2, foot); twig('leg_r', [[26, 9, -8], [27.8, 9.8, -10]], 2, foot);
// toes: splayed roots, their tips on the ground
const toe = (bone, A, knee, tip, w = 2) => { const a = G(A); m.bar('p' + id++, bone, a, knee, [w, w], foot, { over: 0.4 }); m.bar('p' + id++, bone, knee, tip, [1, 1], foot, { over: 0.4 }); };
toe('leg_l', [4.4, 7.4, 8.2], [-14, 2.4, 6.4], [-16.2, 0.8, 5.2]); toe('leg_l', [4.4, 7.2, 8], [-13, 2.2, 5], [-14.6, 0.9, 3]); toe('leg_l', [4.6, 7.2, 8.2], [-11.8, 2.2, 6], [-11.8, 0.9, 3.8]); toe('leg_l', [4.8, 7.4, 8.2], [-11, 2.4, 8], [-10, 0.9, 7]); toe('leg_l', [4.4, 7.2, 8.4], [-12.6, 2, 10], [-12.8, 0.9, 12]);
toe('leg_r', [26.6, 4.4, -8], [8, 1.8, -9.6], [8.4, 0.8, -12]); toe('leg_r', [26.8, 4.6, -8], [11, 2, -9], [12.2, 0.8, -10.8]); toe('leg_r', [26.8, 5, -8], [11.4, 2.4, -7], [13.6, 0.8, -5.6]); toe('leg_r', [26.4, 5.4, -8], [7.4, 2.8, -8.4], [7.4, 0.8, -8.8]); toe('leg_r', [26.6, 4.6, -7.8], [9.4, 1.8, -5.6], [9, 0.8, -3.6]);

module.exports = { skulking_colony: m.done() };
