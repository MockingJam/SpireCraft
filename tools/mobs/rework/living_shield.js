// Living Shield (Act 3, Glory) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 45 px tall, 42 px long, seen from
// about yaw -30. K makes the model larger so that head and hands get enough pixels; sizes.js scales it back.
//   * a tower shield as high as its shoulders, bent like a half pipe and open to the back, brass-brown with a raised border
//     and a riveted seam, standing upright on the ground at arm's length;
//   * stuck in it: a black arrow with red feathers, a broken pale bolt with a dark point, a small arrow with cream feathers;
//   * a small tin-man head pushed forward out of the collar: a cylinder with a pointed cap, a thin antenna with a yellow
//     bead, and two round glowing yellow eyes ONE ABOVE THE OTHER; gold wires hang from its back into the collar;
//   * a big faceted barrel of a torso in verdigris green, widest at the chest, rust along the hem and the seams;
//   * a grey-brown iron collar like a funnel, an iron plate over the left breast held by clamps, two iron bands over the shoulder;
//   * the right arm ends at the elbow: a boxy green sleeve and a stump wrapped in brown cord;
//   * long thin tin legs in a wide stance, tubes that flare to the knee, dark ball knees, pointed pale shoes.
// Bones the animation moves (scripted): body, head, arm_l, arm_r, leg_l, leg_l_low, leg_r, leg_r_low.
const { model, solid, mottle3, fade3, noise3, add, scl, sub, norm, cross, dot } = require('../sculpt');

const K = 1.3, P = (x, y, z) => [x * K, y * K, z * K];
// rust: low soft patches along the hem of the barrel and along its seam; a thin dark line is the seam itself
const rust = p => { const y = p[1] / K, e = Math.max(Math.max(0, 1 - Math.abs(y - 16.5) / 2.6), Math.max(0, 1 - Math.abs(y - 26.3) / 1) * 0.55), t = (noise3(p, 4, 7) - 0.75 + e * 0.6) * 2; return Math.abs(y - 26.9) < 0.36 ? { color: '#4a5d50', t: 0.75 } : t > 0.05 && e > 0 ? { color: '#84553a', t: Math.min(0.7, t) } : 0; };
// flat tin facets: the ones that look to the front left are the lit ones
const facet = k => (p, n) => (Math.abs(n[1]) < 0.75 ? k * (0.2 - (n[0] * -0.45 + n[2] * -0.89)) : 0);
const tin = solid(['#a0cfb6', '#8bbaa2', '#74a18b', '#5d8573', '#4a6b5d'], { y: [20, 48], grad: 2.2, start: 0.8, paint: [mottle3(0.4, 7, 3), facet(1), rust] });
const headTin = solid(['#93c3aa', '#7fae97', '#68937f', '#527767'], { y: [44, 57], grad: 1.2, start: 0.6, paint: [mottle3(0.35, 4, 5), facet(0.6), (p, n) => (p[1] > 39.8 * K && Math.abs(n[1]) < 0.2 ? { color: '#84553a', t: 0.55 } : 0)] });
const limb = solid(['#7fab87', '#699372', '#547a5e', '#41614b', '#324b3b'], { y: [2, 44], grad: 2, start: 0.6, paint: mottle3(0.45, 6, 6) });
const thigh = solid(['#7fab87', '#699372', '#547a5e', '#41614b'], { y: [2, 22], grad: 1.4, start: 0.6, paint: mottle3(0.45, 6, 6) });
const sleeve = solid(['#86b39b', '#6c9a84', '#557d6b', '#426355'], { y: [32, 48], grad: 1.6, start: 0.4, paint: mottle3(0.5, 6, 3) });
const handM = solid(['#93c3aa', '#78a68f', '#5f8a76', '#4a6f5f'], { y: [24, 34], grad: 1.6, start: 0.4 });
const iron = solid(['#a3968a', '#8a7e74', '#72675f', '#5a514b', '#453e3a'], { y: [33, 50], grad: 2, start: 0.5, paint: [mottle3(0.35, 6, 8), p => (p[1] < 27.5 * K ? { color: '#4b4540', t: 0.6 } : 0)] });
const bandM = [solid(['#8a7e72', '#7a6e62', '#665b51'], { y: [35, 50], grad: 1.4, start: 0.3 }), solid(['#6e635a', '#5d5349', '#4b433b'], { y: [35, 50], grad: 1.4, start: 0.3 })];
const clamp = solid(['#8f837a', '#766b63', '#5d544e'], { y: [33, 42] });
const cordA = solid(['#8a7b6e', '#73655a', '#5c5047'], { y: [35, 46], grad: 1.4, start: 0.3 }), cordB = solid(['#6c5f54', '#584c43', '#463c35'], { y: [35, 46], grad: 1.4, start: 0.3 });
const shoe = solid(['#c2b6a8', '#a99d90', '#8d8277'], { y: [0, 5], grad: 1.6, start: 0.3 }), belt = solid(['#b9ad9f', '#a09487'], { y: [19, 23] });
const black = solid(['#2c2b2d', '#212022', '#171618'], { y: [10, 50] }), knee = solid(['#4a4d50', '#35383b', '#25282a'], { y: [10, 17] });
const eye = solid(['#fff1a0', '#ffe25e'], { y: [44, 54], glow: true }), wire = solid(['#d9a53c', '#b98426'], { y: [46, 53] });

const m = model();
/** Points of an oval ring: middle, half width, half depth, angles from the front (0) to its right (90). */
const oval = (o, a, b, at) => at.map(g => add(o, [Math.sin(g * Math.PI / 180) * a, 0, -Math.cos(g * Math.PI / 180) * b]));
/** Flat facets between two rings of points; each is filled with strips that fan out in its plane, so edges and hem stay straight. */
const facets = (n, parent, A, B, mat, t = 1, inflate = 0) => {
  const mid = scl(A.reduce(add), 1 / A.length);
  A.forEach((a0, i) => {
    const j = (i + 1) % A.length, a1 = A[j], b0 = B[i], b1 = B[j], mix = (p, q, u) => add(scl(p, 1 - u), scl(q, u)), size = v => Math.hypot(...v);
    // every strip runs along the facet's own edges; the outer two end exactly on them
    const Wa = size(sub(a1, a0)), Wb = size(sub(b1, b0)), w = Math.max(1, Math.min(4, Math.floor(Math.min(Wa, Wb)))), k = Math.max(1, Math.ceil(Math.max(Wa, Wb) / w + 0.1));
    let N = norm(cross(sub(a1, a0), sub(mix(b0, b1, 0.5), a0))); if (dot(N, sub(mix(a0, a1, 0.5), mid)) < 0) N = scl(N, -1);
    const place = (W, s) => (k === 1 ? 0.5 : (w / 2 + (W - w) * s / (k - 1)) / W);
    for (let s = 0; s < k; s++) {
      const p = mix(a0, a1, place(Wa, s)), v = sub(mix(b0, b1, place(Wb, s)), p), q = add(p, scl(norm(v), Math.ceil(size(v)))), d = scl(N, -t / 2);
      m.bar(n + i + '_' + s, parent, add(p, d), add(q, d), [w, t], mat, { ref: N, ...(inflate ? { inflate } : {}) });
    }
  });
};
/** A tube that widens or narrows, one edge toward the viewer like the folded tin of the art. */
const tube = (n, parent, a, b, w0, w1, mat, parts = 3) => { const e = norm(sub(b, a)), u = norm(cross(e, [0, 0, 1])), v = cross(u, e); m.taper(n, parent, [a, b], w0, w1, mat, { parts, ref: add(u, v) }); };

m.joint('body', null, P(0, 15.5, 0));
// ---- the barrel
const HEX = [-38, 38, 92, 142, 218, 268];
m.bar('core', 'body', P(0, 16.8, 0), P(0, 33, 0), [10, 8], tin);
facets('low', 'body', oval(P(0.2, 16.6, 0.9), 5.2 * K, 4.4 * K, HEX), oval(P(0, 26.9, -0.1), 6.9 * K, 5.6 * K, HEX), tin);
facets('top', 'body', oval(P(0, 26.8, -0.1), 6.9 * K, 5.6 * K, HEX), oval(P(0, 33.6, 0), 6.3 * K, 5.2 * K, HEX), tin);
facets('belt', 'body', oval(P(0.2, 15.7, 0.9), 4.6 * K, 3.9 * K, HEX), oval(P(0.2, 17, 0.9), 5 * K, 4.2 * K, HEX), belt);
m.taper('pelvis', 'body', [P(0.2, 16.2, 0.9), P(0.2, 13.2, 0.6)], [11, 8], [5, 4], limb, { parts: 4 });
// ---- iron: the funnel of the collar, tipped forward, with the dark neck hole in it
facets('collar', 'body', oval(P(0, 32.5, -0.05), 6.6 * K, 5.5 * K, HEX), oval(P(0, 37, -0.5), 3.5 * K, 3.4 * K, HEX).map(p => add(p, [0, p[2] * 0.28, 0])), iron, 2);
m.bar('hole', 'body', P(0, 33, -0.2), P(0, 36.7, -0.5), [6, 5], black);
// the plate over the left breast, and the clamps along its edge
m.bar('breast_a', 'body', P(-1.2, 26.7, -4.9), P(-1.2, 34, -4.55), [8, 1], iron, { ref: [0, 0, -1] });
m.bar('breast_b', 'body', P(-5.45, 26.7, -2.75), P(-5.2, 34, -2.6), [5, 1], iron, { ref: [-0.86, 0, -0.51] });
for (const [i, a, b] of [[0, P(1, 30.5, -5.35), P(3.2, 30.3, -5)], [1, P(0.8, 29, -5.4), P(3.6, 29.1, -5)], [2, P(-1.6, 27.7, -5.5), P(-0.5, 25.8, -5.3)]]) m.bar('clamp' + i, 'body', a, b, [1, 1], clamp, { over: 0.2 });
// two bands over the shoulder, front to back
for (const [i, x] of [[0, -6.9], [1, -9.25]]) {
  m.ring('band' + i, 'body', P(x, 32.6, -0.2), 4.6 * K, 8, [1, 3], bandM[i], { axis: [1, 0, 0], from: 0, to: 180 });
  m.bar('band_f' + i, 'body', P(x, 32.8, -4.8), P(x, 27.9, -4.6), [3, 1], bandM[i]);
  m.bar('band_b' + i, 'body', P(x, 32.8, 4.4), P(x, 28.8, 4.2), [3, 1], bandM[i]);
}

// ---- head
m.joint('head', 'body', P(0, 34.8, -2.6));
m.taper('neck', 'head', [P(0, 34.4, -1.4), P(0, 36.4, -5.6)], 4, 4, black, { parts: 2 });
const HZ = -6.8, h = y => P(0, y, HZ);
for (let i = 0; i < 4; i++) { const g = i * Math.PI / 4; m.bar('tin' + i, 'head', h(35.8), h(40.4), [2, 5], headTin, { ref: [Math.sin(g), 0, Math.cos(g)], inflate: 0.2 }); }
/** Straight bars from a circle of radius r0 round a to one of radius r1 round b: a smooth cone without steps. */
const cone = (n, a, b, r0, r1, N, w, mat, inflate) => { for (let i = 0; i < N; i++) { const g = (i + 0.5) * 2 * Math.PI / N, u = [Math.sin(g), 0, Math.cos(g)]; m.bar(n + i, 'head', add(a, scl(u, r0 - 0.5)), add(b, scl(u, Math.max(0.05, r1 - 0.5))), [w, 1], mat, { ref: u, inflate }); } };
cone('chin', P(0, 34.2, HZ - 0.3), h(36), 1.1, 2.55, 16, 1, headTin, 0.1);
m.box('head', add(P(0, 34.2, HZ - 0.3), [-1, 0, -1]), [2, 1, 2], headTin);
cone('cap', h(40.6), h(43.7), 2.95, 0, 16, 1, headTin, 0.1);
m.bar('antenna', 'head', h(43.4), h(44.8), [1, 1], black, { inflate: -0.25 });
m.box('head', add(h(45), [-0.5, -0.5, -0.5]), [1, 1, 1], eye, { inflate: 0.05 });
for (const [i, y] of [[0, 39.3], [1, 36.9]]) m.box('head', add(P(0, y, HZ), [-1, -1, -2.95]), [2, 2, 1], eye, { inflate: -0.1 });
m.taper('wire_a', 'head', [P(0.4, 39.6, -3.2), P(0.8, 40.6, -0.4), P(1, 37.4, 1.8)], 0.7, 0.7, wire, { parts: 6 });
m.taper('wire_b', 'head', [P(-0.6, 39.2, -3.2), P(-0.6, 40, 0.4), P(-1, 37.2, 2)], 0.7, 0.7, wire, { parts: 6 });

// ---- the arm that ends in a stump
m.joint('arm_r', 'body', P(7, 33.4, 0));
m.taper('sleeve_r', 'arm_r', [P(6.9, 35.3, 0.1), P(7.5, 27.4, 0.4)], [5.4, 6], [5.4, 5.6], sleeve, { parts: 2 });
for (let k = 0; k < 4; k++) m.taper('stump' + k + '_r', 'arm_r', [P(8.4, 31.3, 0.5), P(10.4, 30.9, 0.8), P(12.3, 29.8, 1.1)], [2, 4.9], [1.6, 4], i => (i % 2 ? cordB : cordA), { parts: 6, ref: [0, Math.sin(k * Math.PI / 4), Math.cos(k * Math.PI / 4)] });
m.taper('stub_r', 'arm_r', [P(8.2, 34, 0.4), P(9.8, 34.2, 0.8), P(11, 33.4, 1)], 2, 1.6, i => (i % 2 ? cordB : cordA), { parts: 5 });

// ---- the arm that holds the shield
m.joint('arm_l', 'body', P(-7.6, 32.6, 0));
m.taper('upper_l', 'arm_l', [P(-7.2, 32.6, 0), P(-10.8, 29.2, -1.6)], [7, 8], [6, 6], limb, { parts: 3 });
tube('cuff_l', 'arm_l', P(-9.4, 30.4, -1), P(-11, 25, -6.4), 5.6, 5, limb, 3);
const S = P(-12.6, 0, -12.2), SR = 3.8 * K, TOP = 35.3 * K;     // middle of the pipe the shield is bent to, its radius, its height
const grip = P(-9.6, 22.6, -8.4);
m.bar('palm_l', 'arm_l', add(grip, [0, 3.5, 1]), add(grip, [0, -4, 0.4]), [4, 5], handM);
for (let i = 0; i < 4; i++) { const o = add(grip, [0, 3.4 - i * 2.1, 0]); m.taper('finger' + i + '_l', 'arm_l', [add(o, [2.2, 0.4, 0.6]), add(o, [2.6, 0, -2.6]), add(o, [0, -0.2, -4.4])], [2, 2.2], [2, 2], handM, { parts: 3, ref: [0, 1, 0] }); }
m.taper('thumb_l', 'arm_l', [add(grip, [1.8, 3.6, 2]), add(grip, [2.8, 1, 2.4])], 2.6, 2, handM, { parts: 2 });

// ---- the shield: one pipe of tall slabs, painted in one go, borders laid on
const line = '#5b3a1b', ang = p => Math.atan2(p[0] - S[0], -(p[2] - S[2])) * 180 / Math.PI;
const brass = solid(['#c0954c', '#ae8443', '#99733a', '#815f31', '#6b4c27'], { y: [0, TOP], grad: 2.0, start: 0.3, paint: [mottle3(0.7, 9, 4),
  (p, n) => (n[1] < 0.5 && dot([n[0], 0, n[2]], [p[0] - S[0], 0, p[2] - S[2]]) < 0 ? { color: '#6e5420', t: 0.75 } : 0),
  p => { const y = p[1]; return Math.abs(y - 28.6) < 0.55 || Math.abs(y - 2.6) < 0.5 || Math.abs(y - (TOP - 2.6)) < 0.5 ? { color: line, t: 0.8 } : 0; },
  p => (p[1] > 2.4 && p[1] < TOP - 2.4 && Math.abs(Math.abs(ang(p)) - 67) < 5.6 ? { color: line, t: 0.75 } : 0),
  fade3('#4e3820', { from: 15 * K, to: 0, amount: 0.4 }),
  p => { const y = p[1], a = ang(p); return (Math.abs(y - 30.5) < 0.5 || Math.abs(y - 26.5) < 0.5) && ((a + 720) % 22) < 7 ? { color: '#3b2512', t: 0.85 } : 0; }] });
const trim = solid(['#b48b48', '#9d773b', '#805e2e', '#66492a'], { y: [0, TOP], grad: 2.0, start: 0.3, paint: mottle3(0.5, 8, 6) });
m.joint('shield', 'arm_l', [S[0], TOP / 2, S[2]]);
m.ring('pipe', 'shield', [S[0], TOP / 2, S[2]], SR, 9, [1, 46], brass, { axis: [0, 1, 0], from: -30, to: 210 });
m.ring('rim_t', 'shield', [S[0], TOP - 0.7, S[2]], SR + 0.2, 9, [1, 2], trim, { axis: [0, 1, 0], from: -30, to: 210 });
m.ring('rim_b', 'shield', [S[0], 1, S[2]], SR + 0.2, 9, [1, 2], trim, { axis: [0, 1, 0], from: -30, to: 210 });
for (const [i, g] of [[0, -28], [1, 208]]) { const c = Math.cos(g * Math.PI / 180), s = -Math.sin(g * Math.PI / 180), q = r => [S[0] + c * r, 0, S[2] + s * r]; m.bar('edge' + i, 'shield', add(q(SR), [0, 0.1, 0]), add(q(SR), [0, TOP - 0.2, 0]), [2, 2], trim, { ref: [c, 0, s] }); }
m.bar('handle', 'shield', add(S, [-SR + 0.5, 22.6 * K, 2.2]), add(S, [SR - 0.5, 22.6 * K, 2.2]), [2, 2], black);
// what sticks in it
const shaft = solid(['#3a2f2b', '#251d1b'], { y: [16, 44] }), red = solid(['#d05a48', '#b04436', '#8c3228'], { y: [36, 44] }), cream = solid(['#fbf0b4', '#eadb92', '#cfbd74'], { y: [16, 24] });
const pale = solid(['#cfc3b6', '#b0a498', '#8f857b'], { y: [24, 29] }), tipM = solid(['#3a2726', '#251817'], { y: [24, 29] });
const arrow = (n, a, b, l, w, mat) => {
  const e = norm(sub(b, a)), u = norm(cross(e, [0, 1, 0])), v = cross(u, e), f = add(b, scl(e, -l));
  m.bar(n, 'shield', a, b, [1, 1], shaft, { inflate: -0.15 });
  for (const [k, r] of [['v', v], ['u', u]]) m.card(n + '_' + k, 'shield', f, add(b, scl(e, 0.4)), w, mat, { face: r, shape: t => Math.min(1, 0.35 + t * 2.4, 0.45 + (1 - t) * 2.2) });
};
arrow('arrow_red', P(-14.1, 27.9, -15.3), P(-15.2, 32.6, -26.6), 6, 3, red);
arrow('arrow_cream', P(-11.4, 17.6, -15.6), P(-11.4, 14.8, -21), 4, 3, cream);
m.bar('bolt', 'shield', P(-14.3, 20, -15), P(-15, 20.2, -20.4), [2, 2], pale);
m.taper('bolt_tip', 'shield', [P(-15, 20.2, -20.2), P(-15.4, 20.3, -23.6)], 2, 0.4, tipM, { parts: 4 });

// ---- legs: tubes that flare to the knee, long shins, pointed shoes
const leg = (n, hip, kneeAt, ankle, dir) => {
  m.joint(n, 'body', hip);
  tube(n + '_up', n, hip, add(kneeAt, scl(norm(sub(kneeAt, hip)), 0.6)), 4, 5.2, thigh, 4);
  m.joint(n + '_low', n, kneeAt);
  m.ball(n + '_ball', n + '_low', add(kneeAt, [0, -0.2, 0.7]), [4, 4, 4], knee, { cut: 1, inflate: -0.1 });
  tube(n + '_shin', n + '_low', add(kneeAt, scl(norm(sub(ankle, kneeAt)), 0.6)), add(ankle, [0, -0.4, 0]), 4, 1.9, thigh, 5);
  // the shoe: one wedge, high at the ankle, its top falling straight to the pointed toe
  const across = norm(cross([0, 1, 0], dir)), at = (t, s, y) => { const q = add(add(ankle, scl(dir, t)), scl(across, s)); return [q[0], y, q[2]]; };
  for (const s of [-1, 1]) {
    m.bar(n + '_sole' + (s + 1), n + '_low', at(-1.4, s * 0.8, 0.5), at(4.8, s * 0.15, 0.5), [2, 1], shoe, { ref: [0, 1, 0], inflate: -0.1 });
    m.bar(n + '_top' + (s + 1), n + '_low', at(-0.4, s * 0.7, 2.4), at(4.7, s * 0.12, 0.7), [2, 1], shoe, { ref: [0, 1, 0], inflate: -0.1 });
  }
  m.taper(n + '_mid', n + '_low', [at(-1, 0, 1.4), at(4, 0, 0.7)], [2.8, 2.2], [1, 0.8], shoe, { parts: 4, ref: [0, 1, 0] });
  m.bar(n + '_heel', n + '_low', at(-1, 0, 0), at(-0.7, 0, 3), [3, 2], shoe, { ref: dir });
};
leg('leg_l', P(-2.6, 15.4, 0.9), P(-6.2, 10.4, -1.2), [-7.3 * K, 3, 0.2 * K], norm([-0.5, 0, -1]));
leg('leg_r', P(3.5, 15.4, 0.9), P(9.9, 11.4, 1.4), [13.2 * K, 3, 2 * K], norm([1, 0, -0.45]));

module.exports = { living_shield: m.done() };
