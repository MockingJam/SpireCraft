// Haunted Ship (Act 2, Underdocks) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 51 px tall, 78 px long:
//   * the broken front half of a wooden rowing boat: high round bow (y 39), the gunwale falling in one long line to the stern
//     (y 23), dark brown planks; no mast, no sail;
//   * a grey iron rim: along both gunwales, down the stem to a foot under the keel, a hook curling forward over the bow;
//   * the boat is heaped full of golden-yellow tube sponges, a hill at the bow (y 48), a low ridge toward the stern: hundreds of
//     little holes, trumpets sticking out of the heap; four more trumpets through the planks at the bow;
//   * at the stern the planks are torn loose and curl upward: a tall broad one leaning forward (y 51), a second behind it, short
//     ones round them;
//   * eight thick dark green crab legs with big pointed grey claws; the front ones come out of a round iron-rimmed hole;
// The art looks at it from yaw -55: across the picture runs 0.57 x + 0.82 z.
// Bones the animation moves (scripted, it hovers): body, leg_l0..3, leg_r0..3.
const { model, solid, stripe3, spot3, mottle3, smooth, noise3 } = require('../sculpt');

const seams = stripe3('#22180c', { at: p => p[1] + p[2] * 0.16 + noise3(p, 9, 3) * 2, period: 4.2, width: 0.5, soft: 0.8, amount: 0.55 });
const grain = stripe3('#4a3519', { at: p => p[1] + p[2] * 0.16 + noise3(p, 5, 8) * 4, period: 2.1, width: 0.4, soft: 0.8, amount: 0.25 });
const joints = p => { const row = Math.floor((p[1] + p[2] * 0.16) / 4.2), v = (((p[2] + row * 7.3) % 15) + 15) % 15; return v < 0.9 ? { color: '#22180c', t: 0.45 } : 0; };
const WOOD = ['#8a6838', '#74552d', '#5e4424', '#47331b', '#312311'];
const wood = solid(WOOD, { y: [10, 40], grad: 2.0, start: 0.5, paint: [mottle3(0.6, 7, 3), grain, seams, joints] });
const upright = stripe3('#33240f', { at: p => p[2] + p[1] * 0.1 + noise3(p, 6, 5) * 3, period: 2.6, width: 0.5, soft: 0.8, amount: 0.6 });
const plank = solid(WOOD, { y: [16, 52], grad: 1.5, start: 0.6, paint: [mottle3(0.6, 6, 9), upright] });
const plankDark = solid(['#6d5230', '#574023', '#402e18', '#2b1e0f'], { y: [16, 36], grad: 1.4, paint: [mottle3(0.6, 5, 9), upright] });
const inside = solid(['#3a2a16', '#291d0f', '#1b130a'], { y: [12, 36] });
const rust = p => { const t = smooth((noise3(p, 5, 13) - 0.6) / 0.14) * 0.5; return t > 0.02 ? { color: '#80664a', t } : 0; };
const iron = solid(['#8b8b88', '#757572', '#5f5f5d', '#494948'], { y: [4, 42], grad: 1.5, start: 0.4, paint: [mottle3(0.5, 5, 7), rust] });
const hole = solid(['#17130d', '#0b0907'], {});
const GOLD = ['#efb64a', '#d99e34', '#bd8226', '#93621b', '#6d4612'];
const sponge = solid(GOLD, { y: [26, 49], grad: 1.4, start: 0.8, paint: [mottle3(0.6, 3.5, 4), spot3('#f0bd55', { cell: 3.4, r: 1.55, seed: 6, chance: 0.9, amount: 0.7, soft: 0.25 }), spot3('#5a3810', { cell: 3.4, r: 0.75, seed: 6, chance: 0.9, amount: 0.95, soft: 0.3 })] });
const tube = solid(['#f2bd52', '#dda339', '#bf8528', '#94631c'], { grad: 0.8, start: 0.4, paint: mottle3(0.5, 3, 5) });
const flesh = solid(['#466850', '#385641', '#2b4433', '#203327', '#18241c'], { y: [8, 27], grad: 2.0, start: 0.3, paint: [mottle3(0.6, 5, 4)] });
const claw = solid(['#8e8d85', '#78776f', '#61605b', '#484744', '#33322f'], { y: [0, 19], grad: 2.2, start: 0.4, paint: [mottle3(0.6, 4, 6)] });

const m = model();
m.joint('body', null, [0, 18, 0]);

// ---- hull: cross sections from bow to stern [z, half width, gunwale y, keel y]; four strakes on each side follow them
const S = [[-29, 2.5, 39, 27], [-20, 8.5, 38, 18], [-8, 11, 34.6, 11.5], [5, 10.5, 30.4, 11], [18, 8.5, 26.2, 12.5], [31, 5, 22.6, 16]];
const P = ([z, w, top, low], t) => [w * (t < 0.45 ? 1 : Math.sqrt(Math.max(0, 1 - ((t - 0.45) / 0.62) ** 2))), top + (low - top) * t, z];   // t = 0 gunwale .. 1 keel
for (let i = 0; i + 1 < S.length; i++) for (let k = 0; k < 4; k++) {
  const t = (k + 0.5) / 4, a = P(S[i], t), b = P(S[i + 1], t), h = Math.max(...[S[i], S[i + 1]].map(q => { const u = P(q, k / 4), v = P(q, (k + 1) / 4); return Math.hypot(u[0] - v[0], u[1] - v[1]); })), u = P(S[i + 1], k / 4), v = P(S[i + 1], (k + 1) / 4);
  const out = [u[1] - v[1], v[0] - u[0], 0].map((c, j) => (j === 1 ? -c : c));   // straight out of the side
  m.bar(`hull_${k}_l${i}`, 'body', [-a[0], a[1], a[2]], [-b[0], b[1], b[2]], [Math.max(2, Math.round(h + 0.6)), 2], wood, { ref: [-Math.abs(out[0]), out[1] < 0 ? out[1] : -out[1], 0], over: 0.8 });
}
m.mirror(/^hull_\d_l\d$/, s => s.replace('_l', '_r'));
for (const [a, b, w, d] of [[[0, 29, -24], [0, 21, -8], 11, 14], [[0, 22, -9], [0, 20, 8], 16, 17], [[0, 20, 6], [0, 20, 30], 9, 7]]) m.bar('core' + a[2], 'body', a, b, [w, d], inside);
m.bar('keel', 'body', [0, 11.2, -9], [0, 13.6, 20], [3, 3], wood, { over: 0.5 }); m.bar('keel_b', 'body', [0, 13.4, 19], [0, 17, 32], [3, 3], wood, { over: 0.5 });
m.box('body', [-4.5, 15, 30], [9, 7, 2], plankDark);

// ---- iron: gunwales, stem with its foot, the hook over the bow
for (let i = 0; i + 1 < S.length; i++) { const [a, b] = [S[i], S[i + 1]].map(([z, w, y]) => [-w - 0.4, y + 0.4, z]); m.bar('rim_l' + i, 'body', a, b, [i < 3 ? 4 : 3, 3], iron, { ref: [-1, 0, 0], over: 0.8 }); }
m.mirror(/^rim_l\d$/);
const stem = [[0, 41.4, -30.4], [0, 34, -30.4], [0, 27, -28.4], [0, 20.5, -23.6], [0, 14.6, -16.6], [0, 10.4, -9.4], [0, 5, -7.6]];
m.chain('stem', 'body', stem, [[4, 4], [4, 4], [4, 4], [4, 4], [4, 4], [3, 4]], iron, { ref: [0, 0, 1] });
m.bar('hook_a', 'body', [0, 40.6, -30], [0, 41.0, -34], [3, 3], iron, { over: 0.5 }); m.bar('hook_b', 'body', [0, 40.8, -33.8], [0, 38.0, -36], [3, 3], iron, { over: 0.4 }); m.bar('hook_c', 'body', [0, 38.4, -35.8], [0, 35.6, -33.6], [2, 2], iron, { over: 0.3 });
m.bar('breast_l', 'body', [-2.8, 35.4, -29.4], [-7.6, 35.0, -22.0], [5, 2], iron, { ref: [-1, 0, -0.6], over: 0.3 });
m.mirror(/^breast_l$/);

// ---- the sponges: a hill at the bow, a ridge behind it, single tubes
m.ball('hill', 'body', [0, 41.2, -13.4], [15, 13, 17], sponge, { cut: 4 });
m.bar('hill_f', 'body', [0, 39.4, -17], [0, 39.0, -26.6], [6, 10], sponge, { ref: [1, 0, 0] }); m.bar('hill_f2', 'body', [0, 39.8, -17], [0, 39.4, -26], [9, 6], sponge, { ref: [1, 0, 0] });
m.bar('hill_b', 'body', [0, 38.6, -8], [0, 34.0, 3], [8, 15], sponge, { ref: [1, 0, 0] }); m.bar('hill_b2', 'body', [0, 39.4, -8], [0, 34.6, 3.4], [10, 11], sponge, { ref: [1, 0, 0] }); m.bar('hill_b3', 'body', [0, 40.4, -8], [0, 35.6, 2.6], [11, 6], sponge, { ref: [1, 0, 0] });
m.bar('ridge', 'body', [0, 32.0, 3], [0, 29.0, 16.4], [6, 14], sponge, { ref: [1, 0, 0] }); m.bar('ridge_a', 'body', [0, 32.4, 3], [0, 29.6, 16.8], [8, 10], sponge, { ref: [1, 0, 0] });
m.bar('ridge_b', 'body', [0, 28.2, 16], [0, 25.4, 24], [10, 4], sponge, { over: 0.5 }); m.bar('ridge_c', 'body', [0, 28.6, 16], [0, 26.2, 23], [7, 6], sponge, { over: 0.4 });
// short tubes standing out all over the heap, each with its hole: [where on the surface, which way it looks]
const nubs = [[[5.4, 45.6, -17], [1, 0.8, -0.3]], [[1.4, 47.4, -15], [0.2, 1, -0.3]], [[4.4, 46.4, -9], [0.7, 1, 0.3]], [[-4.6, 46.2, -14], [-0.8, 1, 0]], [[7.4, 42.4, -12.4], [1, 0.3, 0]], [[-7.4, 42.4, -12.4], [-1, 0.3, 0]], [[7.2, 40, -5], [1, 0.6, 0]], [[-6, 40, -4], [-0.8, 0.8, 0]], [[2.0, 41.4, -2.4], [0.2, 1, 0.4]], [[-3, 37.8, 2], [-0.4, 1, 0.3]], [[4.4, 36, 4.4], [0.6, 1, 0.2]], [[-1, 35.2, 8], [0, 1, 0.2]], [[4.2, 34, 11], [0.6, 1, 0.2]], [[-4.2, 33.4, 13], [-0.6, 1, 0.2]], [[1.4, 32.4, 16.6], [0.2, 1, 0.5]], [[-1.4, 30, 21], [-0.2, 1, 0.5]], [[3, 28.4, 23], [0.6, 0.8, 0.5]], [[-5.4, 41.8, -21], [-0.8, 0.8, -0.4]]];
const eyelet = { detail: { up: (x, y) => (x === 1 && y === 1 ? '#3a240a' : null) } };
nubs.forEach(([p, d], i) => { const l = Math.hypot(...d), q = k => p.map((v, j) => v + d[j] / l * k); m.bar('nub' + i, 'body', q(-1.6), q(i % 3 ? 0.9 : 1.6), [3, 3], sponge, eyelet); });
/** A sponge tube from a to b that opens like a trumpet, w0 thick at the root, w1 at its mouth. */
const trumpet = (n, a, b, w0, w1) => {
  const at = t => a.map((v, i) => v + (b[i] - v) * t), w = w1 - 2, dark = { detail: { up: (x, y, W, H) => (x > 0 && x < W - 1 ? '#120d06' : null) } };
  m.bar(n, 'body', at(0), at(0.7), [w0, w0], tube, { over: 0.4 });
  if (w > w0) m.bar(n + '_n', 'body', at(0.5), at(0.85), [w, w], tube);
  // a round mouth: two crossed boxes
  m.bar(n + '_m', 'body', at(0.74), at(1), [w1, w], tube, dark); m.bar(n + '_o', 'body', at(0.74), at(0.97), [w, w1], tube);
};
trumpet('tube_a', [1.0, 44, -19], [1.0, 49.4, -22.4], 2, 4); trumpet('tube_b', [-1, 41, -23], [-1.4, 44.8, -28.6], 3, 5);
trumpet('tube_c', [5, 40, -8], [6.6, 45.2, -8.6], 3, 4); trumpet('tube_d', [-2, 46.6, -11], [-2, 50, -11.4], 2, 3); trumpet('tube_e', [5.4, 42, -16], [9.4, 42.8, -19.6], 3, 5);
trumpet('tube_f', [-5, 43, -8], [-8.6, 45.6, -6], 3, 4);
trumpet('port_a', [7, 27.6, -20], [12.0, 25.6, -27.0], 4, 6); trumpet('port_b', [-3, 30, -26], [-7.0, 31.6, -32.4], 4, 6); trumpet('port_c', [-6, 21.6, -21], [-9.6, 20, -26], 3, 5);
const ringed = (a, b) => (a === 1 && b === 1 ? '#1d1206' : null);
for (const [i, [x, y, z]] of [[10.8, 31.4, -16.6], [11.8, 32.6, -11.8], [11.0, 25.6, -14.4]].entries()) m.tilt('pore' + i, 'body', [x, y, z], [1, 3, 3], [0, -14, 0], tube, { detail: { west: ringed } });

// ---- torn planks curling up at the stern
m.chain('plank_a', 'body', [[-0.6, 18, 30], [-0.6, 27, 33.4], [-0.6, 35, 33.6], [-0.6, 43, 31.4], [-0.6, 49.4, 28.2]], [[3, 8], [3, 10], [3, 10], [3, 9]], plank, { ref: [0, 0, 1] });
m.bar('plank_a2', 'body', [-0.6, 48, 30.2], [-0.6, 51, 29.0], [3, 5], plank);
m.chain('plank_b', 'body', [[1.4, 17.6, 31], [1.8, 24, 37], [1.8, 32, 40.6], [1.6, 39.6, 41]], [[3, 7], [3, 9], [3, 8]], plank, { ref: [0, 0, 1] });
m.bar('plank_b2', 'body', [1.6, 39, 42.2], [1.6, 42.6, 41.6], [3, 4], plank);
m.chain('plank_c', 'body', [[5, 20.6, 26.6], [5.8, 27, 26], [5.4, 32, 24.8]], [[2, 5], [2, 4]], plankDark, { ref: [0, 0, 1] }); m.bar('plank_c2', 'body', [5.4, 31.6, 25.4], [5.2, 34.6, 24.6], [2, 2], plankDark);
m.chain('plank_d', 'body', [[-4.6, 20, 27], [-5.8, 26, 29], [-5.6, 32, 28.6]], [[2, 6], [2, 5]], plankDark, { ref: [0, 0, 1] });
m.chain('plank_e', 'body', [[1.6, 17.4, 31], [2.0, 20, 38.4], [2.0, 26.6, 43.6]], [[5, 4], [4, 4]], plankDark, { ref: [0, 1, 0] });
m.bar('plank_f', 'body', [-0.6, 17.4, 30], [-0.6, 18.4, 42], [4, 3], plankDark, { over: 0.5 }); m.bar('plank_g', 'body', [-3.6, 17.6, 30], [-5, 21.4, 38.6], [3, 2], plankDark, { over: 0.5 });

// ---- crab legs: out of the hull, up to the knee, down to a big pointed claw
const LEGS = [
  ['l0', [-8, 19, -19], [-13.6, 23.6, -21.4], [-22.0, 18.4, -26.4], [-26.0, 0.6, -31.4], 7],
  ['l1', [-8, 14.6, -8], [-14, 19.6, -8.6], [-20.0, 17.4, -10.4], [-22.4, 0.8, -13.2], 6],
  ['l2', [-8, 14.6, 4], [-14, 19.4, 4.6], [-19.4, 15.0, 4.0], [-21.4, 0.8, 2.4], 5],
  ['l3', [-7, 15, 15], [-13, 19, 15.6], [-18.4, 14.0, 15.6], [-20.2, 0.8, 15.0], 5],
  ['r0', [8, 13.6, -7], [14, 24.4, -7.2], [22.0, 17.8, 0.4], [25.0, 0, 3.2], 7],
  ['r1', [8, 14.6, 3], [14, 23.0, 4.2], [21.2, 16.6, 10.8], [23.4, 0.6, 14.0], 6],
  ['r2', [7.6, 15, 12], [13.4, 21.4, 13.0], [19.6, 14.6, 17.2], [21.4, 0.8, 19.6], 5],
  ['r3', [6.6, 15.6, 19], [12, 19.8, 20.2], [18.0, 13.0, 23.2], [19.6, 1.0, 25.4], 5]];
for (const [n, hip, knee, wrist, tip, w] of LEGS) {
  const L = 'leg_' + n, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), out = [tip[0] > 0 ? 1 : -1, 0, 0.2];
  m.joint(L, 'body', hip);
  m.bar(L + '_a', L, hip, knee, [w - 1, w - 1], flesh, { over: 1 });
  m.bar(L + '_b', L, knee, wrist, [w, w - 1], flesh, { over: 1.2 });
  // the claw: a thick root and two slanting blades that meet in the point, bulging a little outward
  const c = mix(wrist, tip, 0.45).map((v, k) => v + out[k] * 1.4), q = w * 0.24, z = (p, d) => [p[0], p[1], p[2] + d], T = w > 5 ? 4 : 3;
  m.bar(L + '_c', L, mix(wrist, tip, -0.1), mix(wrist, c, 0.55), [w - 1, w], claw, { over: 0.4 });
  for (const [g, d] of [['f', -1], ['b', 1]]) { m.bar(L + '_d' + g, L, z(mix(wrist, tip, 0), q * d * 1.3), z(c, q * d * 0.95), [T + 1, T], claw, { over: 0.5 }); m.bar(L + '_e' + g, L, z(c, q * d * 0.95), z(mix(c, tip, 0.68), 0), [T - 1, T - 1], claw, { over: 0.3 }); }
  m.bar(L + '_s', L, mix(c, tip, 0.55), mix(c, tip, 0.86), [2, 2], claw); m.bar(L + '_t', L, mix(c, tip, 0.75), tip, [1, 1], claw);
}
// the iron-rimmed holes the foremost near leg comes out of
m.joint('sock_l', 'body', [-9, 15, -7]); m.box('sock_l', [-9.4, 11.4, -10.6], [2, 7, 7], hole);
m.ring('sockrim_l', 'body', [-9.4, 15, -7], 5, 8, [2, 2], iron, { axis: [1, 0, 0] });
m.mirror(/^(sock|sockrim)_l/, s => s.replace(/_l(?=_|$)/, '_r'));

module.exports = { haunted_ship: m.done() };
