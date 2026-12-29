// Nibbit (Act 1, Overgrowth) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 20 px tall, 43 px long:
//   * a salamander: low wedge head, no neck, the back one high arch (highest point well behind the front legs), the tail
//     running straight out of the arch down to the ground and ending in a broad flat tip;
//   * a lime sail along the whole spine, from the back of the head to the tail tip - its brightest mark;
//   * blue-green teardrop gill fins behind the jaw, lying back along the shoulders;
//   * a long mouth, a little open, slate inside, small ivory teeth above and below; narrow slanted yellow eyes that glow;
//   * deep green hide, darker bands over the back, the tail end teal-blue; thick bent legs with four toes.
// Bones the animation moves (SpireMobModel.nibbit): body, head, jaw, tail, tail_tip, leg_fl, leg_fr, leg_bl, leg_br.
const { model, solid, stripe3, fade3, mottle3, smooth } = require('../sculpt');

// the back line of the body: bands run across it, the belly stays plain
const band = stripe3('#0c4a3c', { at: p => p[2] + Math.abs(p[0]) * 0.5 - (p[1] - 10) * 0.25, period: 5.2, width: 1.5, soft: 1.2, amount: 0.75, where: p => p[1] > 6 && p[2] > -6 });
const tailTint = fade3('#1b6070', { at: p => p[2], from: 14, to: 21, amount: 0.85 });
const hide = solid(['#2bab8a', '#1c9076', '#16765f', '#105a49', '#0b4034'], { y: [3, 19], grad: 2.4, start: 0.5, paint: [mottle3(0.45, 5, 3), band, tailTint] });
const head = solid(['#33b392', '#23a084', '#1c8d74', '#16735e', '#0f5444'], { y: [3, 13], grad: 2.2, start: 0.4, paint: [mottle3(0.35, 4, 5)] });
const limb = solid(['#2bab8a', '#1f967b', '#187a64', '#11594a'], { y: [0, 9], grad: 2.0, start: 0.6, paint: mottle3(0.4, 3, 8) });
const sail = solid(['#a4c468', '#8fb35c', '#7a9f52', '#648a48'], { y: [4, 20], grad: 1.6, start: 0.5, paint: stripe3('#5c7f42', { at: p => p[2] - p[1] * 0.3, period: 2.6, width: 0.5, soft: 0.6, amount: 0.7 }) });
const fin = solid(['#3a9aa4', '#2b8490', '#216e7c', '#1a5a68'], { y: [8, 17], grad: 1.4, start: 0.8, paint: [fade3('#1f9078', { at: p => p[2], from: 1, to: -5, amount: 0.9 }), stripe3('#175562', { at: p => p[2] + p[1], period: 4.5, width: 0.9, amount: 0.5 })] });
const mouth = solid(['#5a6a78', '#465463', '#333f4c'], { y: [3, 7] }), tooth = solid(['#efe6cc', '#d9ceb0', '#bfb292'], { y: [3, 7] }), nostril = solid(['#0f5a49', '#0c4a3c'], { y: [7, 10] }), claw = solid(['#1a5a4a', '#0e3a30'], { y: [0, 2] });
const eye = solid(['#ffff9a', '#fdf56e'], { y: [8, 11], glow: true });

const m = model();
m.joint('body', null, [0, 8, 0]);
// the arch, front to back: every piece a wide low bar and a narrow high one, so that the back is round
const arch = [[[0, 8.6, -7.5], [0, 10.2, 0], 10, 8], [[0, 10.4, -1.5], [0, 12.0, 6], 11, 10], [[0, 12.1, 5], [0, 12.0, 11.5], 11, 10], [[0, 12.2, 10.5], [0, 9.6, 16], 9, 8]];
arch.forEach(([a, b, w, d], i) => { m.bar('arch' + i, 'body', a, b, [w, d], hide, { over: 0.6 }); m.bar('flank' + i, 'body', a, b, [w - 2, d + 2], hide, { over: 0.5 }); m.bar('spine' + i, 'body', a, b, [w - 5, d + 3], hide, { over: 0.4 }); });
// the tail goes on from the arch and flattens
m.joint('tail', 'body', [0, 9.8, 15.5]);
m.bar('tail_a', 'tail', [0, 10, 15], [0, 6.9, 19.5], [6, 7], hide, { over: 0.7 });
m.joint('tail_tip', 'tail', [0, 6.9, 19.4]);
m.bar('tail_b', 'tail_tip', [0, 7, 19], [0, 4.4, 22.5], [4, 5], hide, { over: 0.6 });
m.bar('tail_c', 'tail_tip', [0, 4.6, 22.2], [0, 2.9, 24.5], [2, 3], hide, { over: 0.4 });
// the sail: thin and high, following the back
const crest = [[0, 13.0, -8], [0, 15.4, -3], [0, 17.6, 2], [0, 18.9, 7], [0, 18.6, 11.5], [0, 16.2, 15]];
for (let i = 0; i + 1 < crest.length; i++) m.bar('sail' + i, 'body', crest[i], crest[i + 1], [2, 3], sail, { over: 0.5 });
m.bar('sail_t', 'tail', [0, 16.2, 15], [0, 10.8, 19.4], [2, 3], sail, { over: 0.5 });
m.bar('sail_u', 'tail_tip', [0, 10.8, 19.4], [0, 6.3, 23.2], [1, 3], sail, { over: 0.4 });

m.joint('head', 'body', [0, 8.5, -6.5]);
m.box('head', [-5.5, 5.8, -13.5], [11, 6, 8], head);
m.box('head', [-4.5, 7, -12.5], [9, 6, 7], head);
m.tilt('brow', 'head', [0, 9.4, -14.4], [9, 4, 9], [22, 0, 0], head);
m.box('head', [-4.5, 6, -18.5], [9, 2, 6], head);
m.box('head', [-4, 4.5, -17.5], [8, 2, 11], mouth);                  // the inside of the open mouth
m.box('head', [-4.6, 8, -18.6], [2, 1, 1], nostril); m.box('head', [2.6, 8, -18.6], [2, 1, 1], nostril);
m.card('teeth_f', 'head', [0, 6.2, -18.4], [0, 4.4, -18.4], 9, tooth, { face: [0, 0, -1], mask: u => u % 2 === 0 });
m.card('teeth_l', 'head', [-4.45, 6.2, -13], [-4.45, 4.4, -13], 11, tooth, { face: [-1, 0, 0], mask: (u, v) => u % 2 === 0 && (v === 0 || u % 4 === 0) });
m.tilt('eye_l', 'head', [-5.2, 9.9, -12.4], [1, 1, 3], [32, 0, 0], eye);
m.joint('jaw', 'head', [0, 5.2, -7]);
m.tilt('jaw_a', 'jaw', [0, 3.0, -11.6], [9, 2, 10], [4, 0, 0], head);
m.tilt('jaw_b', 'jaw', [0, 2.4, -10.6], [7, 2, 8], [4, 0, 0], head);
m.card('teeth_g', 'jaw', [0, 3.4, -16.4], [0, 4.9, -16.4], 9, tooth, { face: [0, 0, -1], mask: u => u % 2 === 1 });
m.card('teeth_ml', 'jaw', [-4.45, 3.6, -11.8], [-4.45, 5.1, -11.8], 9, tooth, { face: [-1, 0, 0], mask: (u, v) => u % 2 === 1 && (v === 0 || u % 4 === 1) });

// gill fins: rooted behind the jaw, lying back and out
m.card('fin_l', 'body', [-5.2, 7.6, -7.5], [-9, 16.4, 4.6], 7, fin, { face: [-1, 0.3, 0.1], shape: t => 0.55 + 0.45 * Math.sin(Math.PI * smooth(t)) - (t > 0.85 ? (t - 0.85) * 3 : 0) });

// legs: thick upper part, bent, a broad foot with four toes
for (const [n, hip, knee, ankle] of [['leg_fl', [-4.6, 7.6, -2], [-7, 4.2, -1.2], [-6.8, 1.6, -3]], ['leg_bl', [-4.4, 8.6, 11], [-6.8, 4.6, 10], [-6.4, 1.6, 12.4]]]) {
  m.joint(n, 'body', hip);
  m.bar(n + '_up', n, hip, knee, [4, n === 'leg_bl' ? 6 : 5], limb, { over: 1 });
  m.bar(n + '_low', n, knee, ankle, [3, 4], limb, { over: 0.7 });
  m.box(n, [ankle[0] - 2.5, 0, ankle[2] - 3], [5, 2, 5], limb);
  for (let i = 0; i < 3; i++) m.box(n, [ankle[0] - 2.5 + i * 2, 0, ankle[2] - 4], [1, 1, 1], claw);
}
m.mirror(/^(leg_[fb]l|fin_l|eye_l|teeth_l|teeth_ml)$/);

module.exports = { nibbit: m.done() };
