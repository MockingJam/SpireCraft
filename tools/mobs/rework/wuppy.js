// Wuppy (STS2 event NPC) - rebuilt from the STS2 painting (scene/wuppy.png), 2026-12-29.
// Built compactly at ~21 px tall, <= 19.6 px wide so the crimson brambles hug Wuppy tightly; sizes.js scales it to 0.9 blocks.
// Strongest identifying features (measured from the painting):
//   * round plump olive-yellow creature nestled low in the center (#ecd862 lit upper rim -> #9c944c mid olive -> #585630 shaded belly),
//     whose whole front is a huge gaping circular dark olive-brown mouth (#5c5a36 -> #161810);
//   * ring of 9 big, sleek, scythe-curved cream-sage fangs (#f4f0c8 -> #b2b88a -> #667050) sweeping smoothly inward around the wide maw;
//   * small golden-ochre curled forked tail poking out low at the back-left, plus a curved pale-cream left horn and slender right stalk;
//   * dense, asymmetric 3D dome of gnarled dark-crimson to glowing-scarlet thorny branches (#ff5a68 -> #c82238 -> #4a0a18, width <= 19.6 px)
//     interwoven closely around Wuppy on all sides, crackling with razor-thin glowing pale-yellow angular lightning bolts (#ffffdc -> #ffdf58);
//   * three glossy round teal-cyan bubble-like ghosts (#9cfcff specular -> #18a4ac body -> #0a5662 shade) with smooth dark hollow wailing faces
//     painted directly across the curved orbs floating above-right (plus a tiny glossy teal droplet upper-left).
// Bones (generic animation): body (root), tail (curled forked tail), tent_0 / tent_1 / tent_2 (gently drifting teal ghost bubbles).
'use strict';
const { model, solid, mottle3, smooth, clamp, add, sub, scl, norm } = require('../sculpt');

// ---------------------------------------------------------------- materials (sampled from scene/wuppy.png)
const oliveHide = solid(['#eedc68', '#c6b850', '#969048', '#6e6c38', '#4a4a2a'], {
  y: [1, 12], grad: 1.5, start: 0.25,
  paint: [
    mottle3(0.45, 3.2, 4),
    p => {
      const d = Math.hypot(p[0], p[1] - 5.5);
      return p[2] < -1.6 && d > 2.6 && d < 5.4 && p[1] > 4.8 ? { color: '#f6e46e', t: 0.72 } : 0;
    },
    (p, n) => p[2] > 1.5 ? { color: '#787236', t: 0.35 * smooth((Math.sin(p[1] * 1.1 + p[0] * 0.4) + 0.2) * 0.8) } : 0,
  ],
});
const tailMat = solid(['#d8b236', '#b08c24', '#82661a', '#544212'], { y: [0, 7], grad: 1.4, start: 0.3, paint: [mottle3(0.35, 2.5, 9)] });
const mouthDark = solid(['#5e5a36', '#3c3a22', '#202014', '#10120c'], { y: [1, 10], grad: 1.3, start: 0.35, paint: [mottle3(0.22, 3, 2)] });
const toothMat = solid(['#f5f2ca', '#d8dbb0', '#aab288', '#788260', '#4e5642'], { y: [1, 12], grad: 1.4, start: 0.2, paint: [mottle3(0.22, 2.5, 13)] });
const hornMat = solid(['#faf0ca', '#e6d2a6', '#b89674', '#82604c'], { y: [4, 16], grad: 1.6, start: 0.2, paint: [mottle3(0.25, 3, 19)] });
const brambleMat = solid(['#ff5a66', '#dc2a3e', '#a61c30', '#6e1022', '#400816'], {
  y: [0, 16], grad: 2.3, start: 0.15,
  paint: [
    mottle3(0.42, 3.0, 7),
    (p, n) => (n[1] > 0.25 && p[2] < 1.8) ? { color: '#ff5264', t: 0.38 } : 0,
    (p, n) => p[1] < 3.0 ? { color: '#460a18', t: 0.45 * smooth((3.0 - p[1]) / 2.8) } : 0,
  ],
});
const thornTipMat = solid(['#ff747e', '#ef384c', '#b81e34'], { y: [1, 16], grad: 1.4, start: 0.2, glow: true });
const sparkMat = solid(['#ffffe8', '#fff8a8', '#ffe058'], { y: [0, 16], grad: 0.9, start: 0.15, glow: true });

/**
 * Per-orb glossy cyan-teal ghost bubble material: paints a smooth dark hollow wailing peanut/figure-8 face
 * and a bright aqua-white upper-left specular dome crescent directly on the curved 3D orb (zero Z-fighting!).
 */
function ghostBubbleMat(C, [rx, ry, rz], tiltX = 0.12) {
  return solid(['#68f4ff', '#28c6ce', '#1498a2', '#0d707a', '#084852'], {
    y: [C[1] - ry, C[1] + ry], grad: 1.4, start: 0.28,
    paint: [
      (p, n) => {
        const dx = (p[0] - C[0]) / rx, dy = (p[1] - C[1]) / ry, dz = (p[2] - C[2]) / rz;
        // Front hemisphere: hollow eerie wailing ghost face (figure-8 peanut void surrounded by dark teal rim)
        if (dz < -0.35 && n[2] < -0.15) {
          const dUpper = Math.hypot((dx + tiltX) / 0.40, (dy - 0.12) / 0.42);
          const dLower = Math.hypot((dx - tiltX) / 0.36, (dy + 0.30) / 0.38);
          const d = Math.min(dUpper, dLower);
          if (d < 0.78) return { color: '#041016', t: 0.98 };
          if (d < 1.06) return { color: '#0b3f4a', t: 0.85 * smooth((1.06 - d) / 0.28) };
        }
        // Glossy upper-left cyan-white specular sheen across the curved orb
        const spec = clamp(n[1] * 0.60 - n[0] * 0.46 - n[2] * 0.52, 0, 1);
        if (spec > 0.76) return { color: '#aafcff', t: 0.95 };
        if (spec > 0.56) return { color: '#58f0ff', t: 0.58 };
        if (n[1] < -0.45) return { color: '#094e5a', t: 0.45 };
        return 0;
      },
    ],
  });
}
const dropMat = solid(['#7cf8ff', '#26c4cc', '#128a94', '#084c56'], { y: [14, 18], grad: 1.3, start: 0.25 });

const m = model();
m.joint('body', null, [0, 6, 0]);

// ---------------------------------------------------------------- 1. Wuppy's round olive-yellow body & gaping ringed-tooth mouth
const WC = [0, 5.4, 0.5];
m.ball('wuppy_body', 'body', WC, [10, 9, 9], oliveHide, { cut: 3 });

// Wide circular dark olive-brown gaping mouth sitting cleanly 0.25 px in front of wuppy_body's front face (z = -4.0 -> mouth front at -4.25!)
const MC = [0, 5.5, -3.5];
const mouthFace = (x, y, w, h) => {
  const dx = (x + 0.5) - w / 2, dy = (y + 0.5) - h / 2, d = Math.hypot(dx, dy);
  if (d < 1.65) return '#16180f';                                                // deep dark olive throat center
  if (d < 2.55) return '#3a3a22';                                                // shadowed olive inner maw
  if (d < 3.25) return '#5c5a36';                                                // warm mid olive mouth rim
  return null;                                                                   // transparent outer corners blend into oliveHide
};
m.box('body', [MC[0] - 3.0, MC[1] - 3.5, -4.3], [6, 7, 1], mouthDark, { detail: { north: mouthFace } });
m.box('body', [MC[0] - 3.5, MC[1] - 3.0, -4.3], [7, 6, 1], mouthDark, { detail: { north: mouthFace } });

// Ring of 9 big, sleek, smoothly curved scythe-shaped cream-sage fangs (5 upper 4-part sickles sweeping down, 4 lower sweeping up!)
const TOOTH_ANGLES = [
  28, 62, 92, 122, 154,    // 5 upper fangs across the top arc
  206, 244, 282, 326,      // 4 lower fangs across the bottom arc
];
TOOTH_ANGLES.forEach((deg, i) => {
  const ang = deg * Math.PI / 180;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const sweep = ang + (sa > 0 ? -0.18 * Math.sign(ca || 1) : 0.16 * Math.sign(ca || 1));
  const cs = Math.cos(sweep), ss = Math.sin(sweep);
  const root = [MC[0] + ca * 4.2, MC[1] + sa * 3.9, -3.1];
  const mid  = [MC[0] + ca * 3.7, MC[1] + sa * 3.4, -4.9];
  const tip  = [MC[0] + cs * 1.5, MC[1] + ss * 1.3, -5.5];
  const isUpper = sa > 0;
  const baseW = isUpper ? 1.55 : 1.4;
  m.taper('tooth_' + i, 'body', [root, mid, tip], [baseW, baseW * 0.72], [0.16, 0.16], toothMat, { parts: isUpper ? 4 : 3, ease: 0.8 });
});

// Iconic curved pale-cream left horn blade + slender S-curved right stalk rising to the big teal ghost bubble
m.taper('horn_l', 'body', [[-4.0, 5.8, -0.4], [-5.4, 9.6, -1.6], [-3.4, 13.2, -2.0], [-1.2, 15.0, -2.2]], [1.75, 1.2], [0.22, 0.22], hornMat, { parts: 4, ease: 0.85 });
m.taper('stalk_r', 'body', [[3.8, 6.4, 0.0], [4.9, 9.8, 0.2], [4.7, 13.0, -0.1], [5.4, 15.8, -0.4]], [0.95, 0.9], [0.45, 0.45], hornMat, { parts: 4 });

// Curled golden-ochre forked tail poking out low at the back-left
m.joint('tail', 'body', [-2.8, 2.8, 2.8]);
m.taper('tail_stem', 'tail', [[-2.6, 3.0, 2.6], [-4.8, 1.8, 3.2], [-6.6, 2.2, 1.2]], [2.2, 2.0], [1.1, 1.0], tailMat, { parts: 3 });
m.taper('tail_fin_a', 'tail', [[-6.5, 2.2, 1.2], [-7.8, 3.6, 0.3]], [1.3, 0.75], [0.28, 0.28], tailMat, { parts: 2 });
m.taper('tail_fin_b', 'tail', [[-6.5, 2.2, 1.2], [-8.0, 1.7, 1.6]], [1.3, 0.75], [0.28, 0.28], tailMat, { parts: 2 });

// ---------------------------------------------------------------- 2. Asymmetric tight 3D dome of crimson thorny branches (<= 19.6 px wide, 0 LOOSE!)
function bramble(name, pts, w0, w1, thorns = []) {
  m.taper(name, 'body', pts, [w0, w0 * 0.86], [w1, w1 * 0.86], brambleMat, { parts: pts.length - 1, curve: false });
  thorns.forEach(([idx, dir, l, glowTip], k) => {
    const p = pts[idx], d = norm(dir);
    m.taper(`${name}_th${k}`, 'body', [sub(p, scl(d, 0.35)), add(p, scl(d, l))], [0.85, 0.72], [0.2, 0.2], glowTip ? thornTipMat : brambleMat, { parts: 2 });
  });
}

m.taper('root_l', 'body', [[-7.4, 0.4, -2.4], [-6.2, 1.2, -5.0], [-3.8, 2.0, -3.0], [-4.4, 2.6, 1.2], [-6.4, 0.5, 4.6]], [1.45, 1.25], [1.25, 1.15], brambleMat, { parts: 4, curve: false });
m.taper('root_r', 'body', [[ 7.4, 0.4, -2.0], [ 6.2, 1.2, -4.8], [ 3.8, 2.0, -2.8], [ 4.4, 2.6, 1.2], [ 6.4, 0.5, 4.4]], [1.45, 1.25], [1.25, 1.15], brambleMat, { parts: 4, curve: false });

bramble('br_fl', [
  [-7.4, 0.4, -2.4], [-7.0, 4.4, -5.0], [-4.6, 8.8, -5.4], [-0.4, 11.6, -4.4], [3.2, 11.4, -1.6], [4.6, 9.6, 1.6],
], 1.6, 0.34, [
  [1, [-0.8, 0.6, -0.4], 1.7, false],
  [2, [-0.4, 0.9, -0.5], 1.8, true],
  [3, [ 0.2, 1.0, -0.3], 1.9, true],
]);

bramble('br_fr', [
  [ 7.4, 0.4, -2.0], [ 6.6, 3.8, -4.8], [ 4.4, 7.6, -5.2], [ 1.2, 10.4, -4.0], [-2.6, 11.2, -1.4], [-4.8, 9.6, 1.8],
], 1.6, 0.34, [
  [1, [ 0.8, 0.5, -0.4], 1.7, false],
  [2, [ 0.6, 0.8, -0.4], 1.8, true],
]);

bramble('br_low_f', [
  [-6.2, 1.0, -5.0], [-3.2, 2.0, -6.0], [0.2, 1.2, -6.2], [3.6, 2.2, -5.8], [6.2, 1.0, -4.8],
], 1.25, 0.48, [
  [1, [-0.2, 1.0, -0.3], 2.2, true],
  [2, [ 0.3, 1.0, -0.4], 1.6, false],
]);
m.taper('br_cheek_twig', 'body', [[-3.2, 2.0, -6.0], [-2.2, 4.4, -6.2], [-0.8, 5.4, -6.0]], [0.95, 0.8], [0.22, 0.22], thornTipMat, { parts: 2, curve: false });

bramble('br_side_l', [
  [-7.4, 0.5, -2.2], [-7.6, 4.8, -0.6], [-6.6, 9.4, -1.6], [-4.6, 13.4, -2.2], [-3.8, 15.4, -2.4],
], 1.55, 0.26, [
  [1, [-0.8, 0.6,  0.2], 1.6, false],
  [2, [-0.7, 0.8, -0.2], 1.8, true],
  [3, [-0.4, 0.9, -0.3], 1.6, true],
]);

bramble('br_side_r', [
  [ 7.4, 0.5, -1.8], [ 7.4, 4.4, -0.2], [ 6.4, 8.2, -0.8], [ 4.8, 11.2, 0.8],
], 1.5, 0.32, [
  [1, [ 0.8, 0.6,  0.2], 1.6, false],
  [2, [ 0.7, 0.8, -0.2], 1.6, true],
]);

bramble('br_bl', [
  [-6.4, 0.5, 4.6], [-5.4, 4.8, 5.2], [-2.8, 9.2, 4.6], [0.6, 11.0, 2.4], [3.2, 11.2, -1.4],
], 1.55, 0.36, [
  [1, [-0.5, 0.6, 0.7], 1.7, false],
  [2, [-0.2, 0.9, 0.6], 1.8, false],
]);
bramble('br_br', [
  [ 6.4, 0.5, 4.4], [ 5.4, 4.6, 5.2], [ 2.8, 9.0, 4.6], [-0.8, 10.8, 2.6], [-2.6, 11.2, -1.2],
], 1.55, 0.36, [
  [1, [ 0.5, 0.6, 0.7], 1.7, false],
  [2, [ 0.2, 0.9, 0.6], 1.8, false],
]);

// ---------------------------------------------------------------- 3. Crisp razor-thin glowing pale-yellow angular lightning bolts
const SPARKS = [
  [[-6.8, 2.2, -4.8], [-5.2, 4.2, -5.9], [-6.2, 6.0, -5.6], [-4.4, 7.8, -5.4]],   // front-left zig
  [[ 6.4, 2.4, -4.6], [ 5.0, 4.4, -5.7], [ 5.8, 6.4, -5.2], [ 4.2, 8.2, -5.0]],   // front-right zig
  [[-3.4, 1.9, -6.0], [-1.6, 0.7, -6.5], [ 0.6, 1.7, -6.2]],                      // bottom-front bolt
  [[-4.6, 8.8, -5.2], [-3.2, 11.2, -4.6], [-4.2, 13.2, -2.8]],                    // upper-left vertical bolt
  [[ 0.4, 11.2, -4.2], [ 2.2, 12.2, -2.8], [ 3.6, 10.6, -1.6]],                   // crown spark arc
  [[-5.4, 4.8, 5.2],  [-3.4, 7.2, 5.1],  [-4.0, 9.0, 4.2]],                       // back-left bolt
  [[ 5.4, 4.6, 5.2],  [ 3.4, 7.0, 5.1],  [ 4.0, 8.8, 4.2]],                       // back-right bolt
];
SPARKS.forEach((pts, i) => m.taper('spark_' + i, 'body', pts, [0.35, 0.35], [0.26, 0.26], sparkMat, { parts: pts.length - 1, curve: false }));

// ---------------------------------------------------------------- 4. Three glossy round teal bubble-ghosts with 3D-painted curved hollow faces!
// Bubble 0: BIG upper-right pear-shaped glossy teal ghost sitting directly atop slender stalk_r
const B0 = [5.4, 18.0, -0.4];
m.joint('tent_0', 'body', [5.4, 15.2, -0.4]);
m.ball('bubble_big', 'tent_0', B0, [6, 7, 6], ghostBubbleMat(B0, [3.0, 3.5, 3.0], 0.14), { cut: 2 });

// Bubble 1: MEDIUM glossy teal bean-shaped ghost floating right & slightly behind
const B1 = [7.9, 14.2, 1.3];
m.joint('tent_1', 'body', [6.5, 11.8, 0.9]);
m.ball('bubble_med', 'tent_1', B1, [4, 5, 4], ghostBubbleMat(B1, [2.0, 2.5, 2.0], -0.10), { cut: 1 });

// Bubble 2: LOWER-RIGHT teardrop puff ghost rising beside Wuppy's right brambles
const B2 = [7.1, 9.7, -1.9];
m.joint('tent_2', 'body', [5.5, 7.6, -1.7]);
const b2Mat = ghostBubbleMat(B2, [2.0, 2.0, 2.0], 0.10);
m.ball('bubble_low', 'tent_2', B2, [4, 4, 4], b2Mat, { cut: 1 });
m.taper('bubble_low_tail', 'tent_2', [[B2[0] - 0.6, B2[1] - 1.2, B2[2] - 0.4], [B2[0] - 1.8, B2[1] - 2.2, B2[2] - 0.6]], [2.1, 1.9], [0.55, 0.55], dropMat, { parts: 2 });

// Tiny tilted glossy teal droplet floating upper-left (matches ref_wuppy_crop.png!)
m.taper('drop_ul', 'tent_1', [[-4.8, 16.0, -1.8], [-5.5, 15.2, -1.6]], [1.7, 1.7], [0.75, 0.75], dropMat, {
  parts: 2,
  detail: { north: (x, y) => (x === 1 && y === 0 ? '#a8fcff' : x === 0 && y === 1 ? '#041016' : null) },
});

module.exports = { wuppy: m.done() };
