// Turret Operator (Act 3, Glory) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 31 px tall, 40 px long, seen from
// about yaw -50. K makes the model larger so that the face gets enough pixels; sizes.js scales it back.
//   * a huge gatling gun carried at the hip, as long as the body: six brown barrels in a ring with black muzzles, two broad
//     tan hoops round them, a golden ball of a drum with a grey disc and an X on its outer side, a black crank lever;
//   * a big bald ball of a head pushed forward, NO eyes: heavy folds arch over a pink heart-shaped snout, a black zigzag
//     mouth, two ivory fangs hanging out of it;
//   * two tall pointed bat ears, blue-grey behind, ragged pink inside; a few green hairs on the skull;
//   * a grey steel collar round the neck like the rim of a diving helmet, tilted, three green lamps on each side;
//   * FOUR arms: the upper pair held out to the sides with big hanging fists, the lower pair on the gun;
//   * an olive leather vest with a keeled breastplate and pale piping, short brown trousers;
//   * dark clawed feet, three toes each.
// Bones the animation moves (scripted): body, head, arm_l, arm_r (the upper pair), leg_l, leg_l_low, leg_r, leg_r_low.
const { model, solid, spot3, fade3, mottle3, stripe3, add, scl, sub, norm, cross } = require('../sculpt');

const K = 1.3, P = (x, y, z) => [x * K, y * K, z * K];
const Y = [0, 31 * K];
const spots = spot3('#8496a4', { cell: 7, r: 1.1, seed: 4, chance: 0.45, amount: 0.6 });
const skin = solid(['#c6d7e2', '#b4c7d3', '#a0b3bf', '#8a9ca8', '#748591'], { y: [8, 40], grad: 2.0, start: 0.4, paint: [mottle3(0.4, 6, 3), spots] });
const face = solid(['#c8d9e3', '#b8cad6', '#a5b8c4', '#90a4b0'], { y: [22, 40], grad: 1.3, start: 0.4, paint: [mottle3(0.3, 6, 3)] });
const fold = solid(['#9fb2be', '#8c9fab', '#798c98'], { y: [30, 40], grad: 1, start: 0.4 });
const footOf = ramp => solid(ramp, { y: [0, 11], grad: 2.2, start: 0.4, paint: mottle3(0.4, 4, 6) });
const footFar = footOf(['#8292a0', '#6f7f8a', '#5f6d77', '#4e5b64']), footNear = footOf(['#6b7a85', '#586670', '#495660', '#3a454d']);
const steel = solid(['#93a2ab', '#7d8c96', '#687781', '#55636c'], { y: [20, 40], grad: 1.8, start: 0.4, paint: mottle3(0.3, 5, 2) });
const vest = solid(['#8b7a3c', '#78682c', '#645620', '#504518'], { y: [16, 38], grad: 2, start: 0.4, paint: mottle3(0.5, 5, 9) });
const plate = solid(['#c0ae6c', '#ab9a59', '#948546', '#7e7038'], { y: [17, 34], grad: 1.6, start: 0.4, paint: mottle3(0.4, 5, 4) });
const piping = solid(['#cbbd8a', '#b7a975', '#a09361'], { y: [16, 32] });
const pants = solid(['#8a5232', '#744225', '#5d331b', '#472512'], { y: [4, 20], grad: 2, start: 0.4, paint: mottle3(0.4, 5, 5) });
const pink = solid(['#e0a998', '#d09482', '#bb7e6d'], { y: [28, 41], grad: 1.4, start: 0.3 }), earPink = solid(['#d6a593', '#c59b89', '#b08271'], { y: [31, 41], grad: 1.4, start: 0.3, paint: (p, n) => (n[2] > 0.4 ? '#8ea2ae' : 0) }), earGrey = solid(['#bccdd8', '#a9bcc8', '#93a7b3'], { y: [31, 41], grad: 1.4, start: 0.3 });
const barrelM = solid(['#c8b9ab', '#b2a294', '#9b8b7e', '#837468', '#6d5f55'], { y: [6, 19], grad: 2.6, start: 0.3, paint: mottle3(0.3, 5, 7) });
const rim = solid(['#a8998c', '#8b7b6f', '#70625a'], { y: [6, 19], grad: 2, start: 0.3 });
const hoop = solid(['#d6c69a', '#c2b186', '#a99a72', '#90825d'], { y: [6, 20], grad: 2.4, start: 0.3, paint: mottle3(0.25, 5, 8) });
const dark = solid(['#3a3836', '#2b2a29', '#1e1d1d'], { y: [4, 22] }), hole = solid(['#141212', '#0c0b0b'], { y: [0, 40] });
const ivory = solid(['#f6ebcd', '#e6d6b0', '#cdbb92'], { y: [0, 34] }), lamp = solid(['#8fe85a', '#62c63c'], { y: [20, 32], glow: true }), hair = solid(['#6cc04a', '#4c9a3a'], { y: [36, 42] });
const disc = solid(['#a9b8c0', '#94a4ad', '#7f8f98'], { y: [8, 17] });

const m = model();
const D = P(9, 10.9, -5.2), M = P(2.6, 12, -31), axis = norm(sub(M, D)), len = Math.hypot(...sub(M, D));
const on = t => add(D, scl(axis, t * len)), side = norm(cross([0, 1, 0], axis));
const around = (t, a, r) => add(on(t), add(scl(side, Math.cos(a) * r), [0, Math.sin(a) * r, 0]));
// the drum glows (the art has a halo round it); it is painted in rings round the point that faces front and outward, as the light sits in the art
const shine = norm([0.78, 0.1, -0.62]);
const gold = solid(['#d99a00', '#a87400'], { y: [6, 20], grad: 0, start: 0, glow: true, paint: p => { const a = Math.acos(Math.max(-1, Math.min(1, norm(sub(p, D)).reduce((t, v, i) => t + v * shine[i], 0)))) * 180 / Math.PI; return a < 19 ? '#f2c965' : a < 25 ? '#e6b033' : a < 46 ? '#d99a00' : a < 52 ? '#c08704' : a < 68 ? '#a87400' : a < 110 ? '#8f6402' : '#a06e04'; } });

/** A round rod: four crossed slabs make an even eight-sided section. */
const rod = (n, parent, a, b, w, d, mat, ref, extra) => { const e = norm(sub(b, a)), u = norm(cross(e, ref)), v = cross(u, e); for (let i = 0; i < 4; i++) { const g = i * Math.PI / 4; m.bar(n + '_o' + i, parent, a, b, [w, d], mat, { ref: add(scl(u, Math.sin(g)), scl(v, Math.cos(g))), ...extra }); } };

m.joint('body', null, P(0, 10, 0));
// trousers and vest
m.ball('hips', 'body', P(0, 10, 1.4), [18, 14, 15], pants, { cut: 4 });
m.ball('torso', 'body', P(0, 19, 1.4), [20, 17, 15], vest, { cut: 5 });
m.ball('hump', 'body', P(0, 25, 2.2), [16, 10, 10], vest, { cut: 4 });
// the back of the vest: one curved shell of a middle strip and two turned side strips, from the collar to the hem over the trousers
const strip = (n, pts, look, w) => { for (let i = 0; i + 1 < pts.length; i++) { const a = P(...pts[i]), b = P(...pts[i + 1]), d = norm(sub(b, a)), o = norm(sub(look, scl(d, look.reduce((t, v, k) => t + v * d[k], 0)))); m.bar(n + i, 'body', sub(a, o), sub(b, o), [w, 2], vest, { ref: o, over: 0.6 }); } };
strip('spine', [[0, 30, 4.2], [0, 26.6, 7.4], [0, 21.4, 8.9], [0, 16, 8.7], [0, 12, 7.8]], [0, 0, 1], 11);
for (const s of [-1, 1]) {
  strip(s < 0 ? 'rib_l' : 'rib_r', [[s * 5, 28.6, 3], [s * 6.2, 25.8, 5.6], [s * 6.7, 21.2, 6.9], [s * 6.6, 16, 6.7], [s * 6.2, 12.3, 5.9]], [s * 0.55, 0, 0.83], 7);
  m.tilt(s < 0 ? 'hem_l' : 'hem_r', 'body', P(s * 8.6, 15, 1), [10, 8, 1], [0, s < 0 ? 90 : -90, 0], vest);
}
// breastplate: two plates meeting in a keel, piping along the lower edge and up the sides
m.tilt('plate_l', 'body', P(-3.9, 17, -5.2), [12, 10, 3], [-6, 20, 0], plate);
m.tilt('wing_plate_l', 'body', P(-8.1, 18, -1.6), [8, 11, 3], [0, 66, 0], plate);
m.bar('pipe_a_l', 'body', P(0.1, 13.1, -6.6), P(-7.6, 13.8, -3.9), [1, 1], piping, { over: 0.4 });
m.bar('pipe_b_l', 'body', P(-7.6, 13.8, -3.9), P(-9.6, 15.2, 0.4), [1, 1], piping, { over: 0.4 });
m.bar('pipe_c_l', 'body', P(-9.6, 15.2, 0.4), P(-9.7, 21.6, 0.7), [1, 1], piping, { over: 0.4 });

// ---- the head: a ball pushed forward out of the collar
m.joint('head', 'body', P(0, 22.5, 0));
m.ball('skull', 'head', P(0, 26.3, -1.9), [17, 15, 17], face, { cut: 4 });
m.ball('chin', 'head', P(0, 22.8, -2.6), [15, 9, 16], face, { cut: 3 });
const FZ = -8.8;                                             // the plane of the face, in art pixels
// the front of the egg: a narrow flat board for snout and mouth, a cheek turned back on each side, a chin tipped under it.
// The mouth is one zigzag that runs on across the cheeks, highest under the snout, its corners hanging down
const LINE = { 0: [5, 7], 1: [4, 5], 2: [3, 4], 3: [4, 4], 4: [3, 4], 5: [2, 3], 6: [2, 2] }, ink = '#1d2830', FX = 4.5, FF = (FZ + 0.6) * K - 1;
m.box('head', [-FX, 26.9, FF], [9, 8, 2], face, { detail: { north: (x, y) => { const [a, b] = LINE[2 + Math.min(x, 8 - x)]; return y >= a && y <= b ? ink : null; } } });
for (const s of [-1, 1]) {
  const c = Math.SQRT1_2, w = 6, at = [s * (FX + c * w / 2 - c), 30.9, FF + c * w / 2 + c];
  m.tilt(s < 0 ? 'cheek_l' : 'cheek_r', 'head', at, [w, 8, 2], [0, -45 * s, 0], face, { detail: { north: (x, y) => { const i = 1 - (s > 0 ? x : w - 1 - x), r = LINE[i]; return r && y >= r[0] && y <= r[1] ? ink : null; } } });
}
m.tilt('chin_f', 'head', [0, 26.0, FF + 1.75], [9, 3, 2], [36, 0, 0], face);
for (const s of [-1, 1]) m.taper(s < 0 ? 'fang_l' : 'fang_r', 'head', [P(s * 1.6, 24.4, FZ - 0.25), P(s * 1.9, 23.2, FZ - 0.6), P(s * 1.7, 22, FZ - 0.45)], 1.6, 0.4, ivory, { parts: 4 });
// the snout: two wings that meet at the top, a nostril in each
for (const s of [-1, 1]) {
  m.bar(s < 0 ? 'snout_l' : 'snout_r', 'head', P(s * 0.45, 28.1, FZ + 0.3), P(s * 1.45, 25.6, FZ - 0.35), [3, 2], pink, { over: 0.3 });
  m.bar(s < 0 ? 'nostril_l' : 'nostril_r', 'head', P(s * 0.55, 27.3, FZ - 0.55), P(s * 1.0, 26.2, FZ - 0.85), [1, 1], dark);
}
m.ring('fold_a', 'head', P(0, 25.9, FZ + 0.2), 3.4 * K, 5, [1, 2], fold, { axis: [0, 0.12, -1], from: 12, to: 168 });
m.ring('fold_b', 'head', P(0, 26.0, FZ + 0.3), 4.5 * K, 6, [1, 2], fold, { axis: [0, 0.36, -1], from: 4, to: 176 });
// bat ears
// each ear one smooth plane of two blades: a broad grey one toward the skull, a narrow pink one along the outer edge. Straight
// bars run from the root to the tip, all in the same plane, so neither the faces nor the outline have steps
const TIP = [-9.6, 32.3, -3.2], EN = norm(cross([-4.8, 3.7, 2.1], [-2.2, -4, 1.9])), earAt = (x, y) => P(x, y, TIP[2] - (EN[0] * (x - TIP[0]) + EN[1] * (y - TIP[1])) / EN[2]);
[[-5, 28.2], [-5.6, 27], [-6.2, 25.9], [-6.8, 25], [-7.4, 24.4]].forEach(([x, y], i) => m.bar('ear' + i + '_l', 'head', earAt(x, y), P(...TIP), [2, 1], earGrey, { ref: EN }));
[[-8.1, 24.9], [-8.9, 26.2]].forEach(([x, y], i) => m.bar('inner' + i + '_l', 'head', earAt(x, y), P(TIP[0] - 0.1, TIP[1] - 0.4, TIP[2]), [2, 1], earPink, { ref: EN, inflate: 0.08 }));
for (const [i, x, z, dx] of [[0, -2, -1.6, -0.6], [1, -1, 0, 0], [2, 3, -1.2, 0.9]]) m.taper('hair' + i, 'head', [P(x, 31.4, z), P(x + dx, 32.9, z - 0.3)], 0.8, 0.4, hair, { parts: 2 });

// ---- the steel collar: a tilted hoop, green lamps in its front face
const RC = P(0, 23.5, -1.7), up = [0, 0.8, 0.6], out = [0, 0.6, -0.8], RR = 8 * K, rimAt = (g, r, f) => add(RC, add(add([Math.cos(g) * r, 0, 0], scl(up, Math.sin(g) * r)), scl(out, f)));
m.ring('collar', 'body', RC, RR, 12, [4, 4], steel, { axis: out });
for (const s of [0, 1]) for (let i = 0; i < 3; i++) { const g = -(26 + i * 10) * Math.PI / 180, a = s ? Math.PI - g : g; m.bar('lamp' + s + i, 'body', rimAt(a, RR - 1, 1.9), rimAt(a, RR + 1, 1.9), [1, 1], lamp, { ref: out }); }

// ---- the gun
m.joint('gun', 'body', D);
rod('core', 'gun', on(0.1), on(0.975), 3, 7, dark, [0, 1, 0]);
for (let i = 0; i < 6; i++) {
  const a = (90 + i * 60) * Math.PI / 180;
  m.bar('barrel' + i, 'gun', around(0.12, a, 4.7), around(0.9, a, 4.7), [3, 3], barrelM, { ref: [0, 1, 0] });
  m.bar('groove' + i, 'gun', around(0.12, a + Math.PI / 6, 5), around(0.89, a + Math.PI / 6, 5), [1, 1], dark, { ref: [0, 1, 0] });
  m.bar('muzzle' + i, 'gun', around(0.87, a, 4.7), around(1, a, 4.7), [4, 4], rim, { ref: [0, 1, 0], inflate: 0.25, detail: { up: (x, y) => (x > 0 && x < 3 && y > 0 && y < 3 ? '#100e0e' : '#6e5f55') } });
}
for (const [i, t, l] of [[0, 0.47, 7], [1, 0.22, 5]]) m.ring('hoop' + i, 'gun', on(t), 7, 8, [1, l], hoop, { axis });
m.ball('drum', 'gun', D, [14, 14, 14], gold, { cut: 4 });
const cap = add(D, [6.6, 0, 1]);
rod('cap', 'gun', add(cap, [-1, 0, 0]), add(cap, [1, 0, 0]), 2, 5, disc, [0, 1, 0]);
for (const s of [-1, 1]) m.bar('cross' + (s + 1), 'gun', add(cap, [1, -1.5, -1.5 * s]), add(cap, [1, 1.5, 1.5 * s]), [1, 1], dark, { ref: [1, 0, 0], inflate: -0.15 });
m.bar('lever', 'gun', P(11.7, 10.4, -18.6), P(9.6, 14.6, -18.8), [2, 2], dark, { over: 0.5 });
m.bar('lever_b', 'gun', P(9.6, 14.6, -18.8), P(3.2, 17.4, -18.8), [2, 2], dark, { over: 0.5 });
m.bar('stock', 'gun', add(D, [0, 0, 4]), P(9.6, 9.8, 1.6), [3, 3], dark);

// ---- arms. The upper pair is the one that swings; the fists hang at the wrists
const fist = (n, c, down, fwd, s = 1, curl = 1) => {
  // c: middle of the fist, down: where the knuckles point, fwd: the thumb side; the fingers curl under toward the palm
  const w = scl(norm(cross(down, fwd)), curl), at = (d, f, i) => add(c, add(scl(down, d * s), add(scl(fwd, f), scl(w, i))));
  m.taper(n + '_palm', n, [at(-3.6, 0, 0), at(1.6, 0, -0.3)], [4.6, 5], [5, 7.2], skin, { parts: 3, ref: fwd });
  for (let i = 0; i < 4; i++) {
    const f = (i - 1.5) * 1.95, L = 3 - Math.abs(i - 1.6) * 0.35;
    m.bar(n + '_f' + i, n, at(0.8, f, -1.3), at(L, f, -1), [3, 2], skin, { ref: fwd, inflate: -0.2 });
    m.bar(n + '_g' + i, n, at(L - 0.6, f, -1.6), at(L - 1, f, 2.3), [2, 2], skin, { ref: fwd, inflate: -0.2 });
  }
  m.taper(n + '_th', n, [at(-1.8, 2.6, 0.4), at(0.2, 4.6, 1), at(1.8, 4.4, 1.8)], 2.4, 1.9, skin, { parts: 3 });
};
m.joint('arm_l', 'body', P(-8.6, 24.8, 1));
m.ball('delt_l', 'arm_l', P(-9.8, 24.6, 1.2), [9, 9, 9], skin, { cut: 3 });
m.taper('upper_l', 'arm_l', [P(-9.8, 24.9, 1.4), P(-14.4, 24.4, 4.2)], 6.8, 6.2, skin, { parts: 3 });
m.ball('elbow_l', 'arm_l', P(-14.4, 24.2, 4.2), [9, 9, 9], skin, { cut: 3 });
m.taper('fore_l', 'arm_l', [P(-14.6, 24, 4.3), P(-18.9, 19.4, 5.8)], 6.8, 4.6, skin, { parts: 3 });
fist('arm_l', P(-19.1, 18, 5.8), [0, -1, 0], [0, 0, -1]);
m.mirror(/^(arm_l|ear\d_l|inner\d_l|plate_l|wing_plate_l|pipe_[abc]_l)/);
// the lower pair holds the gun and hangs on the body, so the hands never leave it
m.joint('hold_r', 'body', P(9, 17.6, 0.3));
m.ball('delt_low_r', 'hold_r', P(9.3, 17.5, 0.2), [8, 8, 8], skin, { cut: 2 });
m.taper('upper_low_r', 'hold_r', [P(9.6, 17, 0.6), P(13, 15.4, 3)], [6, 6], [5.6, 5.8], skin, { parts: 2 });
m.ball('elbow_low_r', 'hold_r', P(12.9, 15.3, 3), [8, 8, 8], skin, { cut: 3 });
m.taper('fore_low_r', 'hold_r', [P(12.9, 15.2, 3.1), P(10.8, 10.4, 0.9)], 6.3, 4.6, skin, { parts: 3 });
fist('hold_r', P(10.4, 9.6, 0.4), norm([-0.45, -0.75, -0.5]), norm([0.1, 0.5, -0.85]), 0.9, -1);
m.joint('hold_l', 'body', P(-9, 17.6, 0));
m.taper('delt_low_l', 'hold_l', [P(-7, 17.6, 0.4), P(-10.6, 17.4, -2)], [7, 7.4], [6, 6.6], skin, { parts: 2 });
m.taper('upper_low_l', 'hold_l', [P(-9.6, 17.4, -1), P(-9.8, 17.4, -8)], [6, 6.4], [5.6, 6], skin, { parts: 2 });
m.ball('elbow_low_l', 'hold_l', P(-9.9, 17.5, -7.2), [8, 8, 8], skin, { cut: 3 });
m.taper('fore_low_l', 'hold_l', [P(-9.9, 17.5, -7.2), P(-0.4, 16.8, -17)], 6.4, 4.6, skin, { parts: 3 });
fist('hold_l', P(1.2, 16.8, -18.2), norm([0.8, -0.25, -0.6]), norm([0.1, 1, 0.1]));

// ---- legs: short trouser legs, bulging dark shins, three clawed toes
const leg = (n, hip, knee, ankle, dir, length, foot, round) => {
  const sideways = norm(cross([0, 1, 0], dir));
  m.joint(n, 'body', hip);
  m.taper(n + '_thigh', n, [hip, knee], [10, 11], [8, 9], pants, { parts: 3 });
  m.joint(n + '_low', n, knee);
  m.taper(n + '_shin', n + '_low', [add(knee, [0, 0.5, 0]), add(scl(add(knee, ankle), 0.5), scl(dir, -0.8)), ankle], [7.6, 7.6], [4.6, 5], foot, { parts: 4 });
  m.bar(n + '_heel', n + '_low', add(ankle, add(scl(dir, -2.4), [0, round ? 0 : -0.4, 0])), add(ankle, add(scl(dir, length * 0.6), [0, round ? 0 : -0.4, 0])), [6, 3], foot, { ref: [0, 1, 0] });
  for (let i = -1; i <= 1; i++) {
    const d = norm(add(dir, scl(sideways, i * 0.42))), a = add(ankle, scl(d, 1)), b = add(ankle, scl(d, length));
    if (round) {                                             // the near foot: three round bulbous toes
      m.bar(n + '_toe' + (i + 1), n + '_low', add(a, [0, 0.4, 0]), [b[0], 1.6, b[2]], [3, 3], foot, { ref: [0, 1, 0] });
      const o = add([b[0], 1.7, b[2]], scl(d, -0.8));
      for (const k of [0, 1]) m.tilt(n + '_bulb' + (i + 1) + k, n + '_low', o, [3, 3, 3], [0, Math.atan2(-d[0], -d[2]) * 180 / Math.PI + k * 45, 0], foot, { inflate: 0.15 });
      m.tilt(n + '_bulb' + (i + 1) + 2, n + '_low', o, [2, 4, 2], [0, Math.atan2(-d[0], -d[2]) * 180 / Math.PI, 0], foot);
    } else m.taper(n + '_toe' + (i + 1), n + '_low', [add(a, [0, 1.6, 0]), add(scl(add(a, b), 0.5), [0, 0.7, 0]), [b[0], 1.8, b[2]]], [3, 3.6], [3, 3], foot, { parts: 4, ref: [0, 1, 0] });
    const c = add([b[0], 2.1, b[2]], scl(d, -0.4));
    m.taper(n + '_claw' + (i + 1), n + '_low', [c, add(c, add(scl(d, 1.9), [0, -0.2, 0])), [c[0] + d[0] * 2.9, 0.2, c[2] + d[2] * 2.9]], 1.5, 0.4, ivory, { parts: 4 });
  }
};
leg('leg_l', P(-4.8, 10, 0.4), P(-5.8, 6.2, -4.2), [-5.6 * K, 2, -6.4 * K], norm([-0.3, 0, -1]), 9.5, footFar);
leg('leg_r', P(4.8, 10, 1.4), P(8.8, 7, 3.6), [10.6 * K, 2, 5.6 * K], norm([0.75, 0, -0.85]), 5.5, footNear, true);

module.exports = { turret_operator: m.done() };
