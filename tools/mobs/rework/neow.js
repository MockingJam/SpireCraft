// Neow, Mother of Resurrection (Ancient) - rebuilt from the STS2 painting, 2026-12-29. Read off the art (44 px tall, ~90 long):
//   * almost all head: one colossal smooth boulder-like dome, front face nearly flat, crown and corners well rounded,
//     slate blue-grey teal (lit crown #86bccb, middle #5592a8, shade #2f6178);
//   * the mouth: one crooked dark-red gash right across the lower face - low at her right, rising to a peak a little left
//     of the middle (a short crack runs up from it), then sloping down to her left and round the corner; small pale teeth
//     along both edges;
//   * three small glowing yellow half-moon eyes (flat lid on top) in a slanting row on her left front corner, above the
//     end of the mouth;
//   * three dark pits on the upper-right of the crown (viewer's left), X-shaped scars on the cheeks and the corner;
//   * in the game she swims like a whale: behind the head a plain heavy body in the same skin, tapering into a tail with
//     broad flukes, two broad flippers under the front.
// Bones: body (root), head (pivot at the neck), tail, tail_1, wing_l / wing_r (the flippers).
// Built at the brief's size (she is 5.5 blocks tall; a larger K overflows the 512 px texture).
const { model, solid, fade3, mottle3 } = require('../sculpt');

// the head ball: x -20..20, y 5..43, z -44..-8, edges cut 9 deep: flat face x -11..11, y 14..34; corner plane x - z = 55
const CUT = 9;
// the mouth line across the face (x, centre height)
const MOUTH = [[-21, 15.0], [-17, 16.2], [-12, 17.6], [-7, 19.4], [-3.2, 21.4], [-1.8, 21.5], [1, 20.4], [5, 19.6], [9, 18.6], [12.5, 17.4], [16, 15.8], [21, 14.4]];
const mouthY = x => { for (let i = 0; i + 1 < MOUTH.length; i++) { const [a, b] = [MOUTH[i], MOUTH[i + 1]]; if (x <= b[0]) return a[1] + (b[1] - a[1]) * Math.max(0, (x - a[0]) / (b[0] - a[0])); } return MOUTH[MOUTH.length - 1][1]; };
const mouthH = x => 0.95 + 0.45 * Math.max(0, 1 - Math.abs(x + 2) / 14);   // half height: widest near the peak
const segDist = (p, a, b) => { const ab = a.map((v, i) => b[i] - v), ap = p.map((v, i) => v - a[i]), t = Math.max(0, Math.min(1, (ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2))); return Math.hypot(...ap.map((v, i) => v - ab[i] * t)); };
// X-shaped scars, each pair of strokes on one flat face
const SCARS = [
  [[-10, 31, -44], [-6.4, 26.6, -44]], [[-9.8, 27, -44], [-6.6, 30.8, -44]],                   // her right cheek (viewer's left)
  [[13.5, 33.6, -41.5], [16.5, 30, -38.5]], [[13.5, 30.2, -41.5], [16.5, 33.6, -38.5]],         // above the eyes, on the corner
  [[20, 30, -30], [20, 25, -25]], [[20, 25.4, -30], [20, 29.6, -25.4]],                         // her left side
  [[-20, 31, -24], [-20, 26.5, -19.5]], [[-20, 26.8, -24.4], [-20, 31, -19.6]],
  [[-6, 39, 0], [-1.5, 39, 4.5]], [[-6, 39, 4.2], [-1.8, 39, 0.2]],                             // on the back
];
const PITS = [[-9.5, 37.2, -40.8, 3.0], [-4.4, 39.6, -38.4, 1.6], [-6.6, 34.6, -43.4, 1.4], [-13, 43, -28, 1.8], [6, 43, -20, 1.4], [10, 38.4, 4, 1.6]];
const EYES = [[8.6, 26.4, -44], [13.6, 24.6, -41.4], [17, 22.4, -38]];

const face = (p, n) => {
  for (const [x, y, z, r] of PITS) { const d = Math.hypot(p[0] - x, p[1] - y, p[2] - z); if (d < r * 0.55) return '#16303f'; if (d < r) return '#20404f'; if (d < r + 0.5) return { color: '#2a5266', t: 0.5 }; }
  for (const [x, y, z] of EYES) { const dx = Math.hypot(p[0] - x, p[2] - z), dy = p[1] - y; if ((dx / 3.4) ** 2 + (dy / 1.8) ** 2 < 1) return '#1f3c4a'; }   // dark socket round each eye
  if (n[2] < -0.3) {
    const x = p[0], d = p[1] - mouthY(x), h = mouthH(x);
    if (x > -3.2 && x < -1.4 && p[1] > mouthY(x) && p[1] < 23.8 - Math.abs(x + 2.3) * 1.4) return '#5c1622';   // the crack up from the peak
    if (Math.abs(d) < h) {
      const col = Math.floor(p[0] + 30), top = d > h - 0.75, bot = d < -h + 0.75;
      if (top && col % 3 === 0) return '#e4ece6';
      if (bot && col % 3 === 2) return '#d6e0dc';
      return Math.abs(d) < h * 0.5 ? '#4a0f1c' : '#6e1d2a';
    }
    if (Math.abs(d) < h + 0.6) return { color: '#24495c', t: 0.6 };
  }
  for (const [a, b] of SCARS) if (segDist(p, a, b) < 0.42) return '#22485a';
  return 0;
};
const skin = solid(['#8cc2cf', '#72aabd', '#5892a8', '#43788f', '#326178', '#264c60'], { y: [4, 44], grad: 2.6, start: 0.3, paint: [mottle3(0.45, 9, 3), fade3('#6fa6b8', { at: p => p[1], from: 13, to: 6, amount: 0.6 }), face] });
const fin = solid(['#6aa2b5', '#5590a6', '#427a91', '#336479', '#284f62'], { y: [0, 24], grad: 2.0, start: 0.6, paint: [mottle3(0.35, 6, 7)] });
const eye = solid(['#fff8c0', '#fbe98a', '#f0d462'], { y: [20, 28], glow: true });

const m = model();
m.joint('body', null, [0, 22, 0]);
// the heavy whale body behind the head: big round masses getting smaller
m.ball('trunk', 'body', [0, 23, 0], [36, 34, 40], skin, { cut: 10 });
// the head: one rounded boulder; the face is the flat front of it
m.joint('head', 'body', [0, 22, -10]);
m.ball('dome', 'head', [0, 24, -26], [40, 38, 36], skin, { cut: CUT });
// three glowing half-moon eyes, flat lid on top: each a 1 px slab sunk half into the head
// 5 x 2: the top row full (the flat lid), the bottom row 3 wide (the round underside)
const moonMask = (f, x, y, w, h) => y === 0 || Math.abs(x + 0.5 - w / 2) <= w / 2 - 1;
m.bar('eye_a', 'head', [EYES[0][0], EYES[0][1] - 1.1, EYES[0][2] + 0.4], [EYES[0][0], EYES[0][1] + 1.1, EYES[0][2] + 0.4], [5, 1], eye, { ref: [0, 0, -1], mask: moonMask });
for (const [i, [x, y, z]] of [[1, EYES[1]], [2, EYES[2]]]) {
  const o = -0.4 / Math.SQRT2;
  m.bar('eye_' + 'abc'[i], 'head', [x + o, y - 1.1, z - o], [x + o, y + 1.1, z - o], [5, 1], eye, { ref: [1, 0, -1], mask: moonMask });
}
// tail: two more round masses, a short stalk and broad flukes
m.joint('tail', 'body', [0, 23, 10]);
m.ball('rump', 'tail', [0, 22.6, 18], [29, 26, 28], skin, { cut: 8 });
m.joint('tail_1', 'tail', [0, 22.5, 28]);
m.ball('stalk', 'tail_1', [0, 22.5, 33], [19, 16, 20], skin, { cut: 6 });
m.taper('tail_c', 'tail_1', [[0, 22.5, 41], [0, 22.8, 49]], [11, 9], [6, 4], skin, { ref: [0, 1, 0], parts: 3, curve: false });
m.taper('fluke_l', 'tail_1', [[-1, 22.8, 46], [-10, 23, 49], [-20, 23.6, 55]], [14, 2], [5, 1], fin, { ref: [0, 1, 0], parts: 3, curve: false });
// the flippers, broad and flat, under the front of the body
m.joint('wing_l', 'body', [-15, 13, -6]);
m.taper('flip_l', 'wing_l', [[-14, 13.5, -7], [-22, 8.5, -3], [-29, 5, 4]], [13, 2], [5, 1], fin, { ref: [0.4, 1, 0], parts: 3, curve: false });
m.mirror(/^(fluke_l|wing_l)/);

module.exports = { neow: m.done() };
