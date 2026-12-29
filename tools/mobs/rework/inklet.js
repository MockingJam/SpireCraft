// Inklet (Act 1) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 18 px tall, 10.4 px wide:
//   * a little figure of pure black ink, only a faint warm grey sheen on its rounded edges;
//   * a huge round head, more than half of its height and wider than everything below it;
//   * two short, broad, ROUNDED ears on top, the one on its left (our right) a little higher;
//   * ONE wide glowing eye, pale yellow-green: flat on top as if under a straight brow, round below, with a tan end on our left;
//   * a small pear-shaped body, narrow at the neck, two stub arms and two stub legs without hands or feet;
//   * a dancing pose: one arm hangs down and out, the other is held straight out, one leg stands, the other is kicked aside.
// The art shows no tail, so there is none. Bones the animation moves: body, head, arm_l, arm_r, leg_l, leg_r.
// Built 1.25 times as large as the art's own 18 px, so that limbs of two pixels are as thin as in the art.
const { model, solid, topLight, mottle3 } = require('../sculpt');

const ink = solid(['#1d1d1b', '#131312', '#0c0c0c', '#070707'], { y: [0, 23], grad: 1.8, start: 0.7, paint: [topLight(0.5), mottle3(0.4, 5, 3), (p, n) => (Math.max(...n.map(Math.abs)) < 0.8 ? { color: '#20201e', t: 0.45 } : 0)] });   // the sheen lies on the slanting edges
const eye = solid(['#f2ffc4', '#eaffb4'], { y: [12, 15], glow: true });

const m = model();
m.joint('body', null, [0.4, 5, 0]);
m.ball('belly', 'body', [0.4, 6.5, 0], [7, 6, 6], ink, { cut: 2 });
m.box('body', [-2, 6.5, -2.5], [5, 5, 5], ink);

m.joint('head', 'body', [0.2, 9.8, 0]);
m.ball('skull', 'head', [0, 14.8, 0], [10, 10, 12], ink, { cut: 2 });
m.ball('cheeks', 'head', [0, 15.4, 0], [12, 7, 10], ink, { cut: 2 });
m.ball('ear_l', 'head', [-3.6, 19.1, -0.6], [4, 5, 3], ink, { cut: 1 });
m.ball('ear_r', 'head', [3.1, 20, -0.6], [4, 5, 3], ink, { cut: 1 });
m.box('head', [-3, 12.3, -6.08], [6, 2, 0], eye, { mask: (f, x, y, w) => y === 0 || (x > 0 && x < w - 1), detail: { north: (x, y) => (x === 0 || (x === 1 && y === 1) ? '#c09a62' : null) } });

m.joint('arm_l', 'body', [-2, 8.4, 0]);
m.bar('arm_l_a', 'arm_l', [-1.6, 8.6, 0], [-3.6, 6.6, -0.4], [2, 3], ink, { over: 0.4 });
m.bar('arm_l_b', 'arm_l', [-3, 7.1, -0.3], [-4.2, 5.7, -0.7], [3, 3], ink, { over: 0.3 });
m.joint('arm_r', 'body', [2.6, 8.8, 0]);
m.bar('arm_r_a', 'arm_r', [2.2, 8.9, 0], [4.8, 8.3, -0.3], [2, 3], ink, { over: 0.4 });
m.bar('arm_r_b', 'arm_r', [4, 8.5, -0.2], [5.7, 8, -0.5], [3, 3], ink, { over: 0.2 });

m.joint('leg_l', 'body', [-1.6, 4.6, 0]);
m.box('leg_l', [-2.8, 1, -1.5], [2, 4, 3], ink);
m.box('leg_l', [-3, 0, -1.9], [2, 2, 3], ink);
m.joint('leg_r', 'body', [2.6, 4.8, 0]);
m.bar('leg_r_a', 'leg_r', [2.7, 5, 0], [4.1, 2.4, 0], [2, 3], ink, { over: 0.4 });
m.bar('leg_r_b', 'leg_r', [3.9, 2.8, 0], [5.1, 0.5, -0.3], [2, 3], ink, { over: 0.2 });

module.exports = { inklet: m.done() };
