// Brain Leech (STS2 event NPC) - rebuilt from the STS2 painting (scene/brain_leech.png), 2026-12-29.
// Built at ~20 px tall (~29 px wide, 27 px deep) so the face, 4 eyes, fangs and brain folds stay crisp; sizes.js scales it to 0.75 blocks.
// Strongest identifying features (measured from the painting):
//   * fat fleshy brain-wrinkled maggot curled in a sweeping horizontal half-circle / C-coil on the ground, front end raised toward the viewer;
//   * continuous front-to-tail colour gradient: bright lit brain-pink forehead and raised neck (#f5c6d4 -> #e2a2b6), mid rose-mauve
//     flank (#985886 -> #683468), darkening smoothly into a deep violet-purple coiled tail (#401c4e -> #261036), covered in continuous brain folds;
//   * smooth plump egg-like head flowing seamlessly into the raised neck, with furrowed brain forehead and heavy V-shaped angry brow ridges;
//   * four angry small blue-indigo almond eyes (larger upper pair tucked under the V-brows, smaller lower pair on the plump cheeks),
//     flush into the fleshy face with dark lashes, pale lilac lower rims and crisp blue-white glints;
//   * bright fleshy pink chevron upper lip arching tightly over a large dark round mouth ringed with 10 sharp cream-ivory inner fangs,
//     flanked by two stout curved cream mandible tusks and two smaller outer lower tusks;
//   * rows of short, stout, sharp-tipped curved ivory horn-like legs protruding cleanly along both the inner and outer curves of the coil.
// Bones (generic animation): body (root), head (pivot at neck), tail, tail_1.
'use strict';
const { model, solid, mottle3, noise3, smooth, clamp, add, sub, scl, dot, cross, norm, len } = require('../sculpt');

// ---------------------------------------------------------------- spine: raised front neck descending smoothly into an open grounded C-coil
// [x, y, z, radius]
const SPINE = [
  [-5.6, 11.2, -8.4, 5.1],   // 0: neck join behind raised head
  [-3.4, 14.1, -5.4, 5.4],   // 1: high bright pink neck arch (top ~19.5)
  [ 1.6, 13.7, -3.2, 5.6],   // 2: wide upper-right arch
  [ 7.2, 10.3, -0.7, 5.5],   // 3: descending right shoulder
  [11.1,  6.1,  3.1, 5.3],   // 4: landing on ground (right flank)
  [11.9,  5.0,  7.7, 5.0],   // 5: grounded right coil
  [ 9.1,  4.7, 11.7, 4.7],   // 6: back-right coil (tail bone pivot)
  [ 3.7,  4.4, 13.3, 4.3],   // 7: rear center coil
  [-2.3,  4.0, 12.5, 3.8],   // 8: rear-left coil (tail_1 bone pivot)
  [-7.4,  3.4,  9.5, 3.2],   // 9: left coil
  [-10.2, 2.7,  5.2, 2.5],   // 10: curling inward
  [-9.6,  1.9,  1.2, 1.7],   // 11: tapered tail tip
];

// Full centerline including head snout so colour gradient has ZERO seam between head and body
const COLOR_LINE = [[-5.7, 8.8, -15.4], [-5.7, 10.1, -11.2], ...SPINE.map(s => s.slice(0, 3))];
const ARC = [0];
for (let i = 1; i < COLOR_LINE.length; i++) ARC.push(ARC[i - 1] + len(sub(COLOR_LINE[i], COLOR_LINE[i - 1])));
const TOTAL_ARC = ARC[ARC.length - 1];

/** Smooth normalized progress u in [0, 1] from snout (0) along the coiled body to tail tip (1). */
function wormU(p) {
  let bestD2 = 1e9, bestU = 0;
  for (let i = 0; i + 1 < COLOR_LINE.length; i++) {
    const a = COLOR_LINE[i], b = COLOR_LINE[i + 1];
    const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2];
    const l2 = abx * abx + aby * aby + abz * abz || 1;
    const t = clamp(((p[0] - a[0]) * abx + (p[1] - a[1]) * aby + (p[2] - a[2]) * abz) / l2);
    const dx = p[0] - (a[0] + abx * t), dy = p[1] - (a[1] + aby * t), dz = p[2] - (a[2] + abz * t);
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 < bestD2) { bestD2 = d2; bestU = (ARC[i] + (ARC[i + 1] - ARC[i]) * t) / TOTAL_ARC; }
  }
  return bestU;
}

const hexToRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgbToHex = (r, g, b) => '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
const sampleGrad = (stops, t) => {
  t = clamp(t);
  for (let i = 0; i + 1 < stops.length; i++) {
    if (t <= stops[i + 1][0]) {
      const f = smooth((t - stops[i][0]) / Math.max(1e-6, stops[i + 1][0] - stops[i][0]));
      const a = stops[i][1], b = stops[i + 1][1];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
    }
  }
  return [...stops[stops.length - 1][1]];
};

// Palette sampled from scene/brain_leech.png: lit brain-pink front -> rose-mauve mid arch -> deep purple coiled tail
const RIDGE_STOPS = [
  [0.00, hexToRgb('#f5c6d4')],   // lit pale brain-pink forehead
  [0.15, hexToRgb('#e6a4b8')],   // warm brain-pink front neck
  [0.30, hexToRgb('#c882a0')],   // rose-pink arch crest
  [0.46, hexToRgb('#8e4e80')],   // mauve-violet descending shoulder
  [0.64, hexToRgb('#602e66')],   // deep plum right coil
  [0.82, hexToRgb('#3e1a4e')],   // dark purple rear coil
  [1.00, hexToRgb('#2a1038')],   // deep dark purple tail tip
];
// Continuous painterly mauve-plum sulci grooves (never harsh noisy speckles)
const GROOVE_STOPS = [
  [0.00, hexToRgb('#9e5e80')],   // soft rosy-mauve forehead sulcus
  [0.20, hexToRgb('#723a66')],   // rich plum brain sulcus on neck
  [0.44, hexToRgb('#461e4e')],   // deep violet groove mid-body
  [0.70, hexToRgb('#281038')],   // dark violet groove
  [1.00, hexToRgb('#160822')],   // deep shadow tail groove
];

// Unified seamless brain-wrinkled skin shader with bounded-gradient continuous brain gyri & sulci
const skinMat = solid(['#e8a8b8', '#b87696', '#7a4472', '#4a2254', '#2c143a'], { y: [0, 21], grad: 0.7, start: 0.4, paint: [
  (p, n) => {
    const u = wormU(p);
    // Bounded-gradient sinuous brain convolutions: every groove stays 1.2-1.7 px wide -> unbroken meandering brain folds!
    const nx = (noise3(p, 7.2, 11) - 0.5) * 3.0;
    const ny = (noise3(p, 7.2, 23) - 0.5) * 3.0;
    const nz = (noise3(p, 7.2, 37) - 0.5) * 3.0;
    const wx = p[0] + nx, wy = p[1] + ny, wz = p[2] + nz;
    // Two smoothly undulating orthogonal brain-fold phases blended gently so folds curve in organic S-loops
    const ph1 = wx * 0.54 + Math.sin(wz * 0.36 + wy * 0.24) * 1.45;
    const ph2 = wz * 0.50 + Math.cos(wx * 0.38 - wy * 0.28) * 1.45;
    const v1 = Math.abs(Math.sin(ph1));
    const v2 = Math.abs(Math.sin(ph2));
    // Smooth min of the two meandering groove networks -> connected cerebral gyri islands separated by unbroken sulci
    const k = 0.22;
    const h = clamp(0.5 + 0.5 * (v2 - v1) / k);
    const fold = v2 * (1 - h) + v1 * h - k * h * (1 - h);
    const grooveT = 1 - smooth((fold - 0.24) / 0.24);

    const ridge = sampleGrad(RIDGE_STOPS, u);
    const groove = sampleGrad(GROOVE_STOPS, u);

    const mottle = (noise3(p, 6.8, 5) - 0.5) * 0.14;
    const shade = clamp(0.88 + n[1] * 0.15 - n[2] * 0.07 + mottle, 0.72, 1.08);
    // Bright lit pink highlight on the central upper forehead
    const forehead = smooth((p[1] - 10.0) / 4.2) * smooth((-p[2] - 10.8) / 4.2) * smooth((2.6 - Math.abs(p[0] + 5.7)) / 3.4) * 0.22;

    let r = ridge[0] * shade + (252 - ridge[0] * shade) * forehead;
    let g = ridge[1] * shade + (222 - ridge[1] * shade) * forehead;
    let b = ridge[2] * shade + (232 - ridge[2] * shade) * forehead;

    // Subtle central vertical forehead furrow between the brows
    const midFurrow = (p[2] < -11.2 && p[1] > 9.8 && p[1] < 14.8) ? smooth((0.85 - Math.abs(p[0] + 5.7)) / 0.75) * 0.58 : 0;
    const bellyDamp = n[1] < -0.5 ? 0.35 : 1.0;
    const gt = clamp(grooveT * 0.82 * bellyDamp + midFurrow, 0, 0.88);
    r += (groove[0] - r) * gt;
    g += (groove[1] - g) * gt;
    b += (groove[2] - b) * gt;

    // Richer mauve-purple cheeks framing the lower face so the bright forehead & pink lip arch pop
    if (p[2] < -9.8 && p[1] < 8.4) {
      const ch = smooth((8.4 - p[1]) / 4.8) * 0.32;
      r *= 1 - ch * 0.35; g *= 1 - ch * 0.56; b *= 1 - ch * 0.16;
    }
    return { color: rgbToHex(r, g, b), t: 1 };
  },
] });

const lipMat = solid(['#f4c4d0', '#e4a2b6', '#c8809c', '#a25e80'], { y: [5, 14], grad: 1.2, start: 0.3, paint: [mottle3(0.22, 4, 9)] });
const fangMat = solid(['#f2e6cb', '#dfd0b0', '#c4b18e', '#9c8666', '#6e5a42'], { y: [0, 12], grad: 1.5, start: 0.25, paint: [mottle3(0.22, 3, 17)] });
const legMat = solid(['#eadcc0', '#d2c09e', '#b09b78', '#887456', '#5e4c38'], { y: [0, 16], grad: 1.4, start: 0.35, paint: [mottle3(0.25, 3, 21)] });
const mouthDark = solid(['#32142e', '#1c0a1e', '#100612'], { y: [2, 10], grad: 1.4, start: 0.5 });

const m = model();

// ---------------------------------------------------------------- helper: true local-frame octagonal smooth Catmull-Rom tube
/** Evaluates a smooth Catmull-Rom curve with radius interpolation and emits 4-bar octagonal segments (true local parallel frame!). */
function smoothWormTube(name, parent, ptsR, parts) {
  const fine = [], K = 16, last = ptsR.length - 1;
  for (let i = 0; i < last; i++) for (let j = 0; j < K; j++) {
    const t = j / K;
    const [a, b, c, d] = [ptsR[Math.max(0, i - 1)], ptsR[i], ptsR[i + 1], ptsR[Math.min(last, i + 2)]];
    fine.push([0, 1, 2, 3].map(k => last > 1
      ? 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)
      : b[k] + (c[k] - b[k]) * t));
  }
  fine.push(ptsR[last]);
  const dist = [0];
  for (let i = 1; i < fine.length; i++) dist.push(dist[i - 1] + len(sub(fine[i].slice(0, 3), fine[i - 1].slice(0, 3))));
  const total = dist[dist.length - 1];
  const at = q => {
    const D = q * total, i = Math.max(1, dist.findIndex(v => v >= D - 1e-9));
    const t = (D - dist[i - 1]) / Math.max(1e-9, dist[i] - dist[i - 1]);
    return [0, 1, 2, 3].map(k => fine[i - 1][k] + (fine[i][k] - fine[i - 1][k]) * t);
  };
  const S = Array.from({ length: parts + 1 }, (_, i) => at(i / parts));
  const V = S.slice(1).map((q, i) => sub(q.slice(0, 3), S[i].slice(0, 3)));

  // Parallel-transported local normal so the 4 octagonal bars never twist between segments
  let refN = [0, 1, 0];
  for (let i = 0; i < parts; i++) {
    const dir = norm(V[i]), l = len(V[i]);
    let u = sub(refN, scl(dir, dot(refN, dir)));
    if (len(u) < 1e-3) u = sub([0, 0, 1], scl(dir, dir[2]));
    u = norm(u);
    const v = cross(dir, u);
    refN = u;

    const r = (S[i][3] + S[i + 1][3]) * 0.5, D = r * 2;
    const W = Math.max(2, Math.ceil(D - 0.05));
    const g = Math.max(-0.42, (D - W) / 2);
    const Kbar = Math.max(1, Math.round(D * 0.4142 - 2 * g));
    const bend = (a, b) => { const c = clamp(dot(norm(a), norm(b)), -0.4, 1); return r * Math.sqrt((1 - c) / Math.max(0.2, 1 + c)) * 0.72 + 0.35; };
    const lo = i ? bend(V[i], V[i - 1]) : 0.4;
    const hi = i + 1 < parts ? bend(V[i + 1], V[i]) : 0.4;
    const A = sub(S[i].slice(0, 3), scl(dir, lo)), B = add(S[i + 1].slice(0, 3), scl(dir, hi));

    // 4 crossing bars at exact 0, 45, 90, 135 deg around the local spine axis -> silky smooth octagonal worm body!
    for (let k = 0; k < 4; k++) {
      const ang = k * Math.PI / 4;
      const rVec = add(scl(u, Math.cos(ang)), scl(v, Math.sin(ang)));
      m.bar(`${name}_${i}_${k}`, parent, A, B, [W, Kbar], skinMat, { ref: rVec, over: 0, ...(Math.abs(g) > 0.005 ? { inflate: +g.toFixed(3) } : {}) });
    }
  }
}

// ---------------------------------------------------------------- root body & grounded coiled worm
m.joint('body', null, [0, 6, 0]);

// Front raised arch & grounded right coil (SPINE 0..6, 6 smooth octagonal segments = 24 boxes)
smoothWormTube('body', 'body', SPINE.slice(0, 7), 6);

// Tail bone (SPINE 6..8, 2 smooth octagonal segments = 8 boxes)
m.joint('tail', 'body', SPINE[6].slice(0, 3));
smoothWormTube('tail', 'tail', SPINE.slice(6, 9), 2);

// Tail_1 bone (SPINE 8..11 + curled tail tip, 3 smooth octagonal segments = 12 boxes)
m.joint('tail_1', 'tail', SPINE[8].slice(0, 3));
const tailPts = [...SPINE.slice(8, 12), [-8.0, 1.3, -1.6, 0.85]];
smoothWormTube('tail1', 'tail_1', tailPts, 3);

// ---------------------------------------------------------------- rows of short, stout, sharp-tipped curved ivory horn-legs along BOTH sides
/** Short stout curved ivory claw-leg: thick conical base curving inward/downward to a razor-sharp tip. */
function hornLeg(name, parent, root, dirOut, lenPx, baseW) {
  const d = norm(dirOut);
  const p0 = sub(root, scl(d, 1.3));
  const pMid = add(root, add(scl(d, lenPx * 0.50), [0, 0.25, 0]));
  const pTip = add(root, add(scl(d, lenPx), [0, -lenPx * 0.52, 0]));
  pTip[1] = Math.max(0.2, pTip[1]);
  m.taper(name, parent, [p0, pMid, pTip], [baseW, baseW * 0.92], [0.22, 0.22], legMat, { parts: 3, ease: 0.78 });
}

// Evenly spaced paired horn-legs along the coil
for (let i = 1; i <= 10; i++) {
  const prev = SPINE[i - 1].slice(0, 3), cur = SPINE[i].slice(0, 3), next = SPINE[Math.min(SPINE.length - 1, i + 1)].slice(0, 3);
  const tang = norm(sub(next, prev));
  const rad = [cur[0] - 1.0, 0, cur[2] - 4.0];
  const out = norm([rad[0] - tang[0] * dot(rad, tang), 0, rad[2] - tang[2] * dot(rad, tang)]);
  const parent = i >= 8 ? 'tail_1' : i >= 6 ? 'tail' : 'body';
  const r = SPINE[i][3] * 0.84;
  const legLen = clamp(3.9 - i * 0.14, 2.3, 3.8);
  const baseW = clamp(2.9 - i * 0.12, 1.6, 2.9);

  // Inner curve horn-legs (prominent bright cream conical claws lining the C-coil hollow)
  if (i >= 2) {
    const inDir = norm(add(scl(out, -1), [0, -0.45, -0.05]));
    const inRoot = add(cur, add(scl(out, -r * 0.84), [0, -SPINE[i][3] * 0.36, 0]));
    hornLeg('leg_in_' + i, parent, inRoot, inDir, legLen, baseW);
  }

  // Outer curve horn-legs (bracing cleanly along the outer rim)
  if (i >= 2 && i <= 9) {
    const outDir = norm(add(out, [0, -0.42, -0.08]));
    const outRoot = add(cur, add(scl(out, r * 0.84), [0, -SPINE[i][3] * 0.32, 0]));
    hornLeg('leg_out_' + i, parent, outRoot, outDir, legLen * 0.90, baseW * 0.92);
  }
}

// ---------------------------------------------------------------- head: sleek plump brain-skull raised at the front, facing -z
const HX = -5.7, HY = 9.0, HZ = -11.0;
m.joint('head', 'body', [-5.6, 11.2, -8.4]);

// Seamless thick octagonal neck bridge into plump egg-shaped brain skull (no waist pinch!)
smoothWormTube('neck_j', 'head', [[-5.6, 11.2, -8.2, 5.1], [HX, HY + 1.0, HZ + 0.8, 5.0]], 1);
m.ball('skull', 'head', [HX, HY + 0.6, HZ + 0.2], [10, 11, 10], skinMat, { cut: 3 });
m.tilt('forehead', 'head', [HX, HY + 2.8, HZ - 1.6], [8, 5, 4], [20, 0, 0], skinMat);
m.tilt('chin', 'head', [HX, HY - 4.3, HZ - 2.0], [7, 3, 5], [8, 0, 0], skinMat);

// Sleek V-shaped angry brow ridges hugging closely into the forehead contour
m.taper('brow_l', 'head', [[HX - 3.9, HY + 2.9, HZ - 2.9], [HX - 2.3, HY + 1.9, HZ - 4.2], [HX - 0.5, HY + 0.7, HZ - 4.8]], [1.8, 1.6], [1.3, 1.3], lipMat, { parts: 3 });
m.taper('brow_r', 'head', [[HX + 3.9, HY + 2.9, HZ - 2.9], [HX + 2.3, HY + 1.9, HZ - 4.2], [HX + 0.5, HY + 0.7, HZ - 4.8]], [1.8, 1.6], [1.3, 1.3], lipMat, { parts: 3 });

// Four sleek angry blue-indigo ALMOND eyes flush in skinMat slabs (null corners let skinMat show through -> ZERO square outline!)
const upperEyePx = side => (x, y, w, h) => {
  const ix = side < 0 ? x : w - 1 - x;
  if (y === 0) return (ix === 1 || ix === 2) ? '#16081a' : null;                 // fierce slanted upper lid crease
  if (y === 1) {
    if (ix === 0) return '#220e28';
    if (ix === 1) return '#e4f4ff';                                              // bright ice-blue specular glint
    if (ix === 2) return '#5262ee';                                              // vibrant cobalt-blue iris
    return '#282e88';                                                            // deep indigo inner pupil
  }
  if (y === 2) {
    if (ix === 0) return null;
    if (ix === 1) return '#dcc0e4';                                              // pale lilac lower sclera crescent
    if (ix === 2) return '#3a46b8';                                              // blue lower iris
    return '#cdaed6';                                                            // pale inner lower lid
  }
  return null;
};
const lowerEyePx = side => (x, y, w, h) => {
  const ix = side < 0 ? x : w - 1 - x;
  if (y === 0) return ix === 1 ? '#16081a' : (ix === 2 ? '#220e28' : null);
  if (y === 1) return ix === 0 ? '#d8eeff' : (ix === 1 ? '#4e5ce4' : '#d2b4dc');
  return null;
};

// Upper eyes: flush directly beneath the V-brows, recessed so side faces never jut out
m.tilt('eye_ul', 'head', [HX - 2.4, HY + 0.4, HZ - 4.25], [4, 3, 1], [6, 18, -22], skinMat, { detail: { north: upperEyePx(-1) } });
m.tilt('eye_ur', 'head', [HX + 2.4, HY + 0.4, HZ - 4.25], [4, 3, 1], [6, -18, 22], skinMat, { detail: { north: upperEyePx(1) } });
// Lower eyes: small fierce blue eyes flush on the cheeks beneath the upper pair, cleanly visible from front
m.tilt('eye_ll', 'head', [HX - 3.45, HY - 2.0, HZ - 3.95], [3, 2, 1], [8, 24, -12], skinMat, { detail: { north: lowerEyePx(-1) } });
m.tilt('eye_lr', 'head', [HX + 3.45, HY - 2.0, HZ - 3.95], [3, 2, 1], [8, -24, 12], skinMat, { detail: { north: lowerEyePx(1) } });

// Smooth continuous pink chevron upper lip arching tightly over the large round mouth
m.taper('lip_arch', 'head', [
  [HX - 3.3, HY - 3.3, HZ - 4.4],
  [HX - 1.8, HY - 0.8, HZ - 5.1],
  [HX,       HY + 0.1, HZ - 5.3],
  [HX + 1.8, HY - 0.8, HZ - 5.1],
  [HX + 3.3, HY - 3.3, HZ - 4.4],
], [1.4, 1.4], [1.4, 1.4], lipMat, { parts: 6 });

// Large deep dark circular mouth cavity with subtle deep-plum throat ring inside
const MC = [HX, HY - 3.2, HZ - 4.5];
const throatDetail = (x, y, w, h) => {
  const dx = (x + 0.5) - w / 2, dy = (y + 0.5) - h / 2, d = Math.hypot(dx, dy);
  if (d < 1.2) return '#0e0510';
  if (d < 2.2) return '#2d122c';
  return '#18081a';
};
m.box('head', [MC[0] - 2.5, MC[1] - 3.0, MC[2] - 0.5], [5, 6, 2], mouthDark, { detail: { north: throatDetail } });
m.box('head', [MC[0] - 3.0, MC[1] - 2.5, MC[2] - 0.5], [6, 5, 2], mouthDark, { detail: { north: throatDetail } });

// Ring of 10 sharp cream-ivory inner fangs circling the dark gullet cleanly
for (let i = 0; i < 10; i++) {
  const ang = (i / 10) * Math.PI * 2 + Math.PI / 10;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const radX = 2.95, radY = sa < -0.2 ? 3.25 : 3.05;
  const fangLen = sa > 0.1 ? 1.95 : 1.30;
  const root = [MC[0] + ca * radX, MC[1] + sa * radY, MC[2] - 0.05];
  const tip  = [MC[0] + ca * (radX - fangLen), MC[1] + sa * (radY - fangLen), MC[2] - 1.15];
  m.taper('tooth_' + i, 'head', [root, tip], [1.22, 1.08], [0.22, 0.22], fangMat, { parts: 3, ease: 0.85 });
}

// Two STOUT, fiercely hooked cream-ivory mandible tusks framing the mouth + two smaller outer cheek tusks
for (const s of [-1, 1]) {
  const tag = s < 0 ? 'l' : 'r';
  m.taper('tusk_big_' + tag, 'head', [
    [HX + s * 2.4, HY - 3.5, HZ - 4.1],
    [HX + s * 2.6, HY - 4.9, HZ - 5.1],
    [HX + s * 2.0, HY - 6.4, HZ - 5.4],
    [HX + s * 1.1, HY - 7.3, HZ - 4.8],
  ], [2.3, 2.1], [0.22, 0.22], fangMat, { parts: 5, ease: 0.88 });
  m.taper('tusk_sm_' + tag, 'head', [
    [HX + s * 3.8, HY - 3.5, HZ - 3.4],
    [HX + s * 4.3, HY - 4.9, HZ - 4.1],
    [HX + s * 3.7, HY - 6.0, HZ - 4.3],
  ], [1.5, 1.4], [0.22, 0.22], fangMat, { parts: 3, ease: 0.82 });
}

// Front curved horn-legs immediately behind the cheeks (3 on outer-left flank + 2 on inner-right neck)
hornLeg('hleg_l0', 'head', [HX - 4.3, HY - 0.9, HZ - 0.2], [-1.0, -0.35, -0.25], 3.7, 2.4);
hornLeg('hleg_l1', 'head', [HX - 4.5, HY + 1.8, HZ + 1.3], [-1.0, -0.22, -0.10], 3.8, 2.5);
hornLeg('hleg_l2', 'body', [-4.6, 13.4, -6.4],              [-1.0, -0.18, -0.05], 3.7, 2.4);
hornLeg('hleg_r0', 'head', [HX + 4.2, HY + 0.0, HZ + 0.3], [ 1.0, -0.28, -0.20], 3.6, 2.4);
hornLeg('hleg_r1', 'body', [-2.2, 11.2, -5.8],              [ 1.0, -0.45, -0.15], 3.8, 2.6);

module.exports = { brain_leech: m.done() };
