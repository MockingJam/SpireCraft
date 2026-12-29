// Training Dummy (STS2 event NPC) - rebuilt from the STS2 painting (dummy.png), 2026-12-29.
// Features from the painting (strongest first), built at 37 px base height * K (1.35):
//   1. Plump round stuffed burlap-sack torso with a BIG vivid GLOWING orange-red concentric bullseye target flush on the
//      front (outer bright orange-red ring, burlap middle ring showing through, glowing orange center dot; glow ONLY
//      on the target), stitched burlap folds, and two red-fletched arrows lodged in the belly.
//   2. Tall slender stave-built wooden barrel head tilted jauntily (-15 deg), bound with solid proud blue-grey iron top
//      and bottom hoops plus a smooth curved front steel jaw/chin guard (bevor), two separate recessed dark eye holes
//      with tiny orange-red pinprick sparks above it, and a third red-fletched arrow stuck into the upper-left iron rim.
//   3. Two big rough-hewn weathered wooden plank shields bolted/strapped onto gnarled wooden arms with burlap shoulder
//      cuffs: a bold wide 2-plank shield with a deep top split notch raised on x < 0, and a taller narrower 3-plank
//      shield tucked slightly behind on x > 0, with iron nail heads, wood cracks, and rear horizontal battens.
//   4. Gathered tan burlap skirt cinched around the waist with a braided rope/cloth band and notched stitched flaps.
//   5. Single central wood-grained post set into a round wooden stump pedestal base with an octagonal slate-grey top rim.
// Bones the animation moves: body, head, arm_l, arm_r.
const { model, solid, stripe3, mottle3, topLight } = require('../sculpt');

const K = 1.35;
const P = (x, y, z = 0) => [x * K, y * K, z * K];
const Q = pts => pts.map(q => P(...q));
const k = v => (Array.isArray(v) ? v.map(q => q * K) : v * K);
const R = v => Math.max(1, Math.round(v * K));

// ---- materials sampled from dummy.png (lit -> mid -> shaded)
const burlap = solid(['#cb9f62', '#b48951', '#977041', '#785732', '#593f23'], {
  y: [9 * K, 29 * K], grad: 1.35, start: 0.45,
  paint: [
    mottle3(0.36, 5, 41),
    topLight(0.35),
    stripe3('#6e4f2c', { at: p => p[1] * 0.7 + p[0] * 0.15, period: 4.5, width: 0.4, soft: 0.5, amount: 0.18 }),
  ],
});

const rope = solid(['#bd965c', '#9d7946', '#7a5c33', '#594122'], {
  y: [11 * K, 29 * K], grad: 1.15, start: 0.42,
  paint: [mottle3(0.3, 3, 42), stripe3('#573e20', { at: p => p[0] + p[1], period: 2.2, width: 0.45, soft: 0.3, amount: 0.42 })],
});

// Glowing orange-red target ONLY (glow: true!)
const targetMat = solid(['#ff741a', '#ff5614', '#e83d0c'], { glow: true, grad: 0.25, start: 0.2 });

// Weathered light-brown wood planks (shields)
const plank = solid(['#c09e6c', '#a68557', '#896b42', '#6c5231', '#503b22'], {
  y: [14 * K, 33 * K], grad: 1.2, start: 0.42,
  paint: [
    mottle3(0.38, 5, 43),
    topLight(0.42),
    stripe3('#5a4226', { at: p => p[0] * 0.9 + Math.sin(p[1] * 0.25) * 0.7, period: 3.1, width: 0.45, soft: 0.4, amount: 0.42 }),
  ],
});

// Darker gnarled wood (arms, central post, rear battens, base stump)
const darkWood = solid(['#7c5c42', '#644833', '#4d3726', '#38271b'], {
  y: [0, 30 * K], grad: 1.25, start: 0.5,
  paint: [
    mottle3(0.42, 4, 44),
    stripe3('#302015', { at: p => p[0] * 1.1 + Math.sin(p[1] * 0.35) * 0.6, period: 2.4, width: 0.48, soft: 0.35, amount: 0.52 }),
  ],
});

// Barrel head wooden staves (cool weathered taupe-brown)
const barrelWood = solid(['#8a6f5a', '#715a49', '#584538', '#403228'], {
  y: [28 * K, 37 * K], grad: 1.15, start: 0.48,
  paint: [
    mottle3(0.3, 4, 45),
    stripe3('#382a22', { at: p => Math.atan2(p[0], -p[2]) * 180 / Math.PI, period: 36, width: 3.5, soft: 2.5, amount: 0.52 }),
  ],
});

// Blue-grey iron hoops, jaw guard, bolts & pedestal rim
const iron = solid(['#9badba', '#7a8b98', '#5c6b76', '#434e57', '#2e363d'], {
  y: [0, 38 * K], grad: 1.15, start: 0.4, paint: [mottle3(0.3, 4, 46), topLight(0.55)],
});
const baseCap = solid(['#5c676f', '#465057', '#333a40'], { y: [2 * K, 6 * K], grad: 1.0, paint: [mottle3(0.28, 4, 47), topLight(0.45)] });
const arrowShaft = solid(['#4a3b34', '#332823', '#221a17'], { grad: 0.8 });
const fletchRed = solid(['#ea482e', '#ca331d', '#9a2113'], { grad: 0.6, start: 0.3, paint: mottle3(0.25, 3, 48) });

// Subtle warm brown stitch marks on burlap skirt flaps
const stitchDetail = (x, y, w, h) => {
  const cx = Math.floor(w / 2), cy = Math.floor(h * 0.6);
  if ((x === cx && (y === cy - 1 || y === cy + 1)) || (y === cy && (x === cx - 1 || x === cx + 1))) return '#6a4b2c';
  return null;
};

// Subtle natural wood grain & split-edge shading on shield plank fronts (no jagged diagonal pixel stairs!)
const plankCrackA = (x, y, w, h) => {
  if (x === 2 && y > 1 && y < h - 3) return '#7c603c';
  if (x === w - 2 && y > 4 && y < h - 2 && y % 4 !== 0) return '#765b38';
  return null;
};
const plankCrackB = (x, y, w, h) => {
  if (x === 0 && y < 6) return '#6a4f2f';
  if (x === Math.floor(w / 2) && y > 2 && y < h - 2 && y % 3 !== 0) return '#7d613d';
  return null;
};

const m = model();

// Closes the 8 corners of a ball cleanly so the round burlap torso has no corner notches
const corners = (name, parent, c, size, cut, mat, kInflate = 0) => {
  let i = 0;
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    const s = [x, y, z];
    const q = s.map((v, j) => c[j] + v * (size[j] / 2 - cut * 2 / 3) - v * 0.29);
    const u = [-x, 2 * y, -z].map(v => v / Math.sqrt(6) * cut / 2);
    m.bar(name + i++, parent, q.map((v, j) => v - u[j]), q.map((v, j) => v + u[j]), [cut, 1], mat, { ref: s, inflate: kInflate });
  }
};

// Helper: builds a feathered arrow stuck into `parent` from entry point `A` out to tail `B`
const arrow = (nm, parent, A, B) => {
  m.bar(nm + '_sh', parent, P(...A), P(...B), [1, 1], arrowShaft, { inflate: -0.22, over: 0.2 });
  const ler = t => A.map((v, i) => v + (B[i] - v) * t);
  const f0 = ler(0.6), f1 = ler(0.98);
  m.card(nm + '_fa', parent, P(...f0), P(...f1), 3, fletchRed, {
    face: [0, 0, -1],
    mask: (u, v, w, h) => !(v === 0 && (u === 0 || u === w - 1)) && !(v === h - 1 && u === 1),
  });
  m.card(nm + '_fb', parent, P(...f0), P(...f1), 3, fletchRed, {
    face: [0, 1, 0],
    mask: (u, v, w, h) => !(v === 0 && (u === 0 || u === w - 1)) && !(v === h - 1 && u === 1),
  });
};

// ==================== BODY (pivot at waist/post junction) ====================
m.joint('body', null, P(0, 13.5, 0));

// Round wooden stump pedestal base with smooth octagonal slate-grey top cap (y = 0..4.5)
m.ball('base', 'body', P(0, 1.9, 0), [R(8.4), R(3.8), R(8.4)], darkWood, { cut: 2, flat: 'down' });
m.ball('base_cap', 'body', P(0, 3.85, 0), [R(8.6), R(1.6), R(8.6)], baseCap, { cut: 2, flat: 'down' });

// Sturdy central wooden post (y = 3.6..15.0)
m.box('body', P(-1.25, 3.6, -1.25), [R(2.5), R(11.4), R(2.5)], darkWood);

// Gathered burlap skirt tied around waist with rope band & notched stitched flaps (y = 9.4..14.6)
m.box('body', P(-3.7, 12.6, -3.2), [R(7.4), R(1.9), R(6.4)], rope);
m.box('body', P(-3.1, 12.4, -3.6), [R(6.2), R(1.7), R(7.2)], rope);
m.box('body', P(-2.8, 10.6, -2.5), [R(5.6), R(2.6), R(5.0)], darkWood);
const skirtDrop = [0.2, 0.8, 0.0, 0.7, 0.3, 0.0, 0.9, 0.2];
const skirtMask = seed => (f, x, y, w, h) => {
  if (f === 'up') return false;
  if ((f === 'north' || f === 'south') && y === h - 1 && ((x + seed) % 3 === 0)) return false;
  return true;
};
for (let i = 0; i < 8; i++) {
  const a = (i + 0.5) * Math.PI / 4, s = Math.sin(a), c = Math.cos(a);
  const top = [s * 3.1, 13.5, c * 2.9], bot = [s * 5.2, 9.6 + skirtDrop[i], c * 4.7];
  const det = (i === 3 || i === 4 || i === 0) ? { detail: { north: stitchDetail, south: stitchDetail } } : {};
  m.bar('sk_' + i, 'body', P(...top), P(...bot), [R(3.7), 1], burlap, { ref: [s, 0.15, c], mask: skirtMask(i), ...det });
}

// Plump round stuffed burlap-sack torso (size [19, 20, 16], cut 3 -> flat front face 13x14!)
const tC = P(0, 21.3, 0.2), tS = [19, 20, 16];
m.ball('torso', 'body', tC, tS, burlap, { cut: 3 });
corners('torso_k', 'body', tC, tS, 3, burlap, 0.04);

// BIG GLOWING ORANGE-RED CONCENTRIC BULLSEYE TARGET flush on the flat front face of the torso!
const targetMask = (f, x, y, w, h) => {
  if (f !== 'north' && f !== 'south') return false;
  const r = Math.hypot(x - (w - 1) / 2, y - (h - 1) / 2);
  return (r >= 4.05 && r <= 6.55) || r <= 2.25;
};
const targetDetail = (x, y, w, h) => {
  const r = Math.hypot(x - (w - 1) / 2, y - (h - 1) / 2);
  if (r <= 1.35) return '#ff8822';
  if (r <= 2.25) return '#ff6014';
  if (r >= 5.65) return '#e63c0c';
  return '#ff5414';
};
m.tilt('target', 'body', [0, 21.65 * K, -7.80], [14, 14, 1], [0, 0, 0], targetMat, {
  inflate: -0.4,
  mask: targetMask,
  detail: { north: targetDetail, south: targetDetail },
});

// Rear wooden mounting brace & iron bolts across the back of the sack
m.box('body', P(-5.6, 21.3, 5.1), [R(11.2), R(2.0), R(1.8)], darkWood);
m.box('body', P(-1.2, 15.2, 4.9), [R(2.4), R(12.2), R(1.8)], darkWood);
m.box('body', P(-4.8, 21.8, 6.5), [R(1.1), R(1.1), R(0.9)], iron);
m.box('body', P(3.7, 21.8, 6.5), [R(1.1), R(1.1), R(0.9)], iron);
m.box('body', P(-0.55, 21.8, 6.5), [R(1.1), R(1.1), R(0.9)], iron);

// Rolled burlap shoulder cuffs around where wooden arms emerge
m.tilt('cuff_l', 'body', P(-6.6, 22.0, -0.3), [R(2.1), R(4.2), R(4.0)], [0, 0, 12], burlap);
m.tilt('cuff_r', 'body', P(6.6, 22.2, 0.5), [R(2.0), R(4.0), R(3.8)], [0, 0, -10], burlap);

// Two red-fletched arrows lodged in the burlap belly
arrow('arr_bl', 'body', [-4.8, 17.8, -5.0], [-7.6, 16.5, -6.2]);
arrow('arr_br', 'body', [5.6, 20.6, -3.4], [11.0, 18.8, -4.0]);

// ==================== TALL SLENDER IRON-BANDED BARREL HEAD ====================
m.joint('head', 'body', P(0, 28.2, 0));
m.joint('barrel', 'head', P(0, 28.2, 0));

// Deep wooden neck post + cinched burlap collar anchoring barrel solidly into torso (ZERO LOOSE!)
m.box('barrel', P(-1.5, 26.2, -1.5), [R(3.0), R(3.4), R(3.0)], darkWood);
m.box('barrel', P(-2.3, 27.6, -2.1), [R(4.6), R(1.8), R(4.2)], rope);

// Two separate clean recessed dark eye-holes with bright orange pinprick sparks & warm wood between them!
const barrelFace = (x, y, w, h) => {
  // eyes sit cleanly at y = 3 (above the curved front steel jaw guard!)
  if (y === 3 && (x === 1 || x === w - 2)) return '#ff5c1a'; // bright orange pinprick spark
  if (y === 2 && (x === 1 || x === w - 2)) return '#2d1f18'; // dark recessed upper rim of eye hole
  // subtle soft wood stave seam down the middle (never connects into black T!)
  if (x === Math.floor(w / 2) && y > 0 && y < h - 1) return '#584436';
  return null;
};

// Tall slender wooden barrel cylinder (octagonal: width 5.2x3.7 -> flat 5-px wide front face for clean eyes!)
m.box('barrel', P(-1.85, 29.0, -2.55), [R(3.7), R(7.2), R(5.1)], barrelWood, { detail: { north: barrelFace } });
m.box('barrel', P(-2.55, 29.0, -1.85), [R(5.1), R(7.2), R(3.7)], barrelWood);
// Solid octagonal wooden lid flush inside top iron hoop (zero gaps from above!)
m.box('barrel', P(-2.45, 35.1, -1.75), [R(4.9), R(1.1), R(3.5)], darkWood);
m.box('barrel', P(-1.75, 35.1, -2.45), [R(3.5), R(1.1), R(4.9)], darkWood);

// Proud blue-grey steel hoops clearly standing outside the wooden staves (zero z-fighting!)
m.ring('hoop_t', 'barrel', P(0, 35.75, 0), 2.95 * K, 8, [R(1.15), R(1.65)], iron, { axis: [0, 1, 0] });
m.ring('hoop_b', 'barrel', P(0, 29.45, 0), 2.9 * K, 8, [R(1.1), R(1.25)], iron, { axis: [0, 1, 0] });

// Smooth curved FRONT steel jaw/chin guard (bevor) hugging lower front arc cleanly below the eyes!
m.ring('jaw_guard', 'barrel', P(0, 30.95, 0), 3.05 * K, 5, [R(1.15), R(2.15)], iron, {
  axis: [0, 1, 0], from: 15, to: 165,
});
// Crisp dark front centre seam/slit visible on the steel jaw guard
m.box('barrel', P(-0.35, 30.2, -3.92), [1, R(1.5), 1], baseCap, { inflate: -0.26 });

// Third red-fletched arrow stuck into the upper-left side of the barrel helmet!
arrow('arr_hd', 'barrel', [-2.1, 35.2, -0.3], [-6.7, 37.8, -0.9]);

// Jaunty tilt toward x < 0 (matches dummy_crop.png!)
m.map.barrel.bone.rot = [0, 0, -15];

// ==================== LEFT ARM & BIG 2-PLANK NOTCHED SHIELD (x < 0) ====================
m.joint('arm_l', 'body', P(-6.6, 22.0, -0.3));
m.taper('arm_l_w', 'arm_l', Q([[-6.0, 22.0, -0.3], [-9.2, 21.8, -1.4], [-13.4, 23.0, -2.8]]), k([2.9, 2.7]), k([2.4, 2.3]), darkWood, { parts: 4 });
m.tilt('wrap_l1', 'arm_l', P(-9.8, 21.9, -1.8), [R(1.6), R(3.1), R(3.0)], [0, 16, 12], rope);
m.tilt('wrap_l2', 'arm_l', P(-11.0, 22.3, -2.2), [R(1.4), R(3.0), R(2.9)], [0, 18, -14], rope);

// HUGE bold rough-hewn 2-plank wooden shield with deep top split notch & battle cracks!
m.joint('sh_l', 'arm_l', P(-13.4, 24.4, -3.1));
m.box('sh_l', P(-18.6, 19.2, -4.3), [R(4.9), R(12.4), R(1.9)], plank, { detail: { north: plankCrackA } });
m.box('sh_l', P(-13.1, 18.8, -4.2), [R(4.8), R(11.3), R(1.9)], plank, { detail: { north: plankCrackB } });
// Lower splice bridging bottom of planks + rear horizontal wooden battens
m.box('sh_l', P(-17.4, 19.2, -4.15), [R(8.4), R(4.6), R(1.7)], plank);
m.box('sh_l', P(-17.8, 27.0, -2.5), [R(8.8), R(1.6), R(1.3)], darkWood);
m.box('sh_l', P(-17.8, 21.4, -2.5), [R(8.8), R(1.6), R(1.3)], darkWood);
// Dark iron nail heads hammered into the front of the planks
for (const [bx, by] of [[-17.0, 27.6], [-15.8, 22.8], [-11.3, 27.0], [-10.7, 22.0]]) {
  m.box('sh_l', P(bx, by, -4.65), [1, 1, 1], iron, { inflate: -0.15 });
}
m.map.sh_l.bone.rot = [-6, 22, -31];

// ==================== RIGHT ARM & TALLER 3-PLANK SHIELD (x > 0) ====================
m.joint('arm_r', 'body', P(6.6, 22.2, 0.5));
m.taper('arm_r_w', 'arm_r', Q([[6.0, 22.2, 0.5], [8.5, 22.4, 1.4], [10.6, 23.2, 2.2]]), k([2.6, 2.5]), k([2.2, 2.2]), darkWood, { parts: 3 });
m.tilt('wrap_r1', 'arm_r', P(9.0, 22.6, 1.6), [R(1.5), R(2.8), R(2.8)], [0, -14, -10], rope);

// Taller slightly narrower 3-plank wooden shield tucked slightly behind the right side of the torso
m.joint('sh_r', 'arm_r', P(11.0, 25.0, 2.2));
m.box('sh_r', P(8.0, 19.6, 1.5), [R(2.7), R(11.6), R(1.6)], plank);
m.box('sh_r', P(10.8, 19.3, 1.5), [R(2.7), R(11.0), R(1.6)], plank, { detail: { north: plankCrackB } });
m.box('sh_r', P(13.6, 19.8, 1.5), [R(2.5), R(10.4), R(1.6)], plank);
m.box('sh_r', P(8.4, 27.2, 3.0), [R(7.2), R(1.5), R(1.1)], darkWood);
m.box('sh_r', P(8.4, 21.4, 3.0), [R(7.2), R(1.5), R(1.1)], darkWood);
for (const [bx, by] of [[9.2, 27.6], [11.9, 22.0], [14.4, 27.2]]) {
  m.box('sh_r', P(bx, by, 1.15), [1, 1, 1], iron, { inflate: -0.15 });
}
m.map.sh_r.bone.rot = [-6, -26, 16];

module.exports = { dummy: m.done() };
