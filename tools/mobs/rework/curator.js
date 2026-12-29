// The Curator / Museum of Torture Doorkeeper (STS2 event) - rebuilt from curator.png & curator_2.png, 2026-12-29.
// Read off the paintings at 34 px tall (built at K = 1.45, ~49 model px, scaled back by sizes.js):
//   1. Huge round glass peephole bubble helmet framed by a circular tarnished brass-iron ring with 8 long silky-tapered
//      iron starburst spikes, seamlessly enclosed behind by a tapered dark crimson gothic dome crowned with a carved gothic
//      arch and fiery crimson stained-glass lancets divided by dark tracery mullions;
//   2. Inside the flush circular crystal-clear glass lens (with curved upper-left specular reflection) against a glowing
//      crimson interior: a manic pale lavender-grey face with one wild wide-open glowing red eye, a cross-stitched tan leather
//      cap studded with 5 gleaming conical steel spikes whose stitched eyepatch flap slants over the other eye, a wide curved
//      crimson cackling grin packed with sharp white fangs, wild dark hair, and a pierced pointed ear;
//   3. Small hunched body in a flared dark mahogany/dried-blood carved gothic door-coat with carved plank ribs, subtle gothic
//      arch seams, an ornate iron latch handle & fiery-red glowing keyhole, and steel-spiked iron-maiden shoulder flaps;
//   4. Hunched dark-sleeved arms pressing splayed pale lavender-pink hands (with thumbs & fingers) up beside the glass bubble
//      bezel, over dark pointed boots peeking beneath the coat hem.
// Bones the animation moves: body, head, arm_l, arm_r, leg_l, leg_r (all hanging on body).
'use strict';
const { model, solid, stripe3, mottle3, topLight } = require('../sculpt');

const K = 1.45;
const P = (x, y, z = 0) => [x * K, y * K, z * K];
const Q = pts => pts.map(q => P(...q));
const k = v => (Array.isArray(v) ? v.map(q => q * K) : v * K);
const ri = v => Math.max(1, Math.round(v * K));

// ---- materials sampled from curator.png & curator_2.png
const doorRed = solid(['#682227', '#4e171c', '#360f13', '#24090c', '#160507'], {
  y: [3 * K, 35 * K], grad: 1.5, start: 0.55,
  paint: [
    mottle3(0.35, 5, 2),
    topLight(0.38),
    stripe3('#190608', { at: p => p[0], period: 2.5 * K, width: 0.3 * K, soft: 0.3 * K, amount: 0.6 }),
  ],
});
const webRed = solid(['#7c262b', '#5a1a1f', '#3c1015', '#25090c'], {
  y: [14 * K, 35 * K], grad: 1.35, start: 0.52,
  paint: [
    mottle3(0.32, 4.5, 6),
    stripe3('#b01c18', { at: p => p[1] * 0.65 + Math.abs(p[0]) * 0.45, period: 5.2 * K, width: 0.3 * K, soft: 0.48 * K, amount: 0.45 }),
  ],
});
const redGlow = solid(['#ff3a24', '#e01612', '#a80c0a'], {
  glow: true, grad: 0.45, start: 0.3,
  paint: [mottle3(0.22, 3, 4)],
});
const ironBrass = solid(['#a29b7e', '#7c765d', '#544f40', '#363229'], {
  y: [12 * K, 35 * K], grad: 1.35, start: 0.45,
  paint: [mottle3(0.3, 4, 3), topLight(0.55)],
});
const ironDark = solid(['#5a585e', '#403e45', '#29272e', '#19171d'], {
  y: [0, 34 * K], grad: 1.35, start: 0.5,
  paint: [mottle3(0.34, 3.5, 7), topLight(0.42)],
});
const spikeSteel = solid(['#c4d8e0', '#8fa6b0', '#586a75', '#2f3b44'], {
  y: [14 * K, 33 * K], grad: 1.15, start: 0.35,
  paint: [topLight(0.6), mottle3(0.2, 2.5, 8)],
});
const capLeather = solid(['#c89c74', '#a87c58', '#7e593e', '#523826'], {
  y: [23 * K, 31 * K], grad: 1.25, start: 0.42,
  paint: [mottle3(0.32, 3, 5), topLight(0.4)],
});
const skinPale = solid(['#decce2', '#c2acc8', '#9a86a3', '#705e78'], {
  y: [19 * K, 29 * K], grad: 1.1, start: 0.42,
  paint: [mottle3(0.22, 3, 1)],
});
const handPink = solid(['#e4a8a8', '#cc888a', '#a3656b', '#78474e'], {
  y: [16 * K, 29 * K], grad: 1.1, start: 0.42,
  paint: [mottle3(0.25, 3, 9), topLight(0.38)],
});
const hairDark = solid(['#3c3a48', '#282632', '#17151f', '#0d0c12'], {
  y: [19 * K, 30 * K], grad: 1.2, start: 0.5,
  paint: [mottle3(0.35, 3, 4)],
});
const bootDark = solid(['#322429', '#22181c', '#140e11'], {
  y: [0, 12 * K], grad: 1.3, start: 0.5, paint: mottle3(0.3, 3, 2),
});
// Single crystal-clear circular glass dome (alpha 44 = crisp lens sheen without blurring her face!)
const glassBubble = solid(['#e6f6fc', '#b8dae4', '#86aab6'], {
  y: [19 * K, 31 * K], grad: 0.9, start: 0.4, alpha: 44,
});

// High-resolution 12x10 manic Curator face inside the glass bubble:
// Pinched chin, glowing staring red eye, cross-stitched leather eyepatch flap, curved manic fanged grin!
const curatorFaceDetail = (x, y) => {
  // Round off outer corners into dark wild hair / deep chamber shadow for an organic pinched goblin silhouette
  if (y === 0 && (x <= 1 || x >= 10)) return '#18141e';
  if (y === 8 && (x <= 1 || x >= 10)) return '#1c1722';
  if (y === 9 && (x <= 3 || x >= 8)) return '#220a0f';
  // Stitched tan leather cap brow + slanted eyepatch flap covering viewer-right eye (x >= 7, y <= 4)
  if (y === 0 && x >= 2 && x <= 9) return (x % 3 === 0) ? '#3c2417' : '#b88b65';
  if (x >= 7 && y <= 4 && (x + y >= 9)) {
    if ((x === 7 && y === 3) || (x === 8 && y === 2) || (x === 9 && y === 4)) return '#3a2115'; // dark leather cross-stitches!
    if (x + y === 9) return '#42281a'; // stitched flap rim
    return '#b48761';
  }
  // Wild wide-open staring eye on viewer-left (x=2..5, y=1..3 -> clean pale cheek band at y=4 above grin!)
  if (y === 1 && x >= 2 && x <= 5) return (x === 3 || x === 4) ? '#1a1622' : '#26202e'; // dark upper lashes/brow
  if (y === 2 && x >= 2 && x <= 5) return x === 3 ? '#ff3824' : (x === 4 ? '#1e0406' : '#f4f1f8'); // GLOWING RED IRIS + pupil + sclera!
  if (y === 3 && x >= 2 && x <= 5) return (x === 3 || x === 4) ? '#e01410' : '#ece7f4'; // lower red iris & bright sclera
  // Clean pale lavender cheek & pinched nose bridge separating eye from crimson grin (y=4)
  if (y === 4 && x === 6) return '#8d7a96';
  if (y === 4 && x >= 1 && x <= 5) return '#e8d2ec';
  // Rosy-lavender pinched cheek highlights beside grin
  if (x >= 1 && x <= 2 && (y === 5 || y === 6)) return '#ebd5ef';
  // CURVED MANIC CACKLING FANGED GRIN (crescent smile: lifted corners at y=5, rounded chin below!)
  if (y === 5 && (x === 3 || x === 9)) return '#c8181c'; // lifted grinning mouth corners
  if (y === 5 && x >= 4 && x <= 8) return '#bc161a';     // upper crimson lip
  if (y === 6 && (x === 3 || x === 9)) return '#b8161a';
  if (y === 6 && x >= 4 && x <= 8) {
    // 4 sharp gleaming white upper fangs against dark open mouth!
    return (x === 4 || x === 5 || x === 7 || x === 8) ? '#faf8f0' : '#1b0408';
  }
  if (y === 7 && (x === 4 || x === 8)) return '#b8161a'; // curved lower lip corners
  if (y === 7 && x >= 5 && x <= 7) {
    // dark crimson tongue flanked by gleaming lower fangs
    return x === 6 ? '#7a1c24' : '#f0ece0';
  }
  if (y === 8 && x >= 5 && x <= 7) return '#aa1418'; // curved lower lip center
  return null;
};

// Cross-stitched patchwork leather seam texture on the 3D spiked cap
const capStitchDetail = (x, y, w, h) => {
  const u = (x + 0.5) / w;
  if (Math.abs(u - 0.62) < 0.08) return '#3f2618'; // main stitched vertical patchwork seam
  if ((Math.abs(u - 0.56) < 0.06 || Math.abs(u - 0.68) < 0.06) && y % 2 === 1) return '#3b2216'; // cross-stitches
  if (y === h - 1) return '#4d301e'; // dark bottom trim of leather cap
  return null;
};

// Circular mask & smooth curved upper-left specular lens glint on the clear glass bubble
const circleGlassMask = (f, x, y, w, h) => {
  const u = (x + 0.5) / w * 2 - 1;
  const v = (y + 0.5) / h * 2 - 1;
  return Math.hypot(u, v) <= 0.96;
};
const glassLensDetail = (x, y, w, h) => {
  const u = (x + 0.5) / w * 2 - 1;
  const v = (y + 0.5) / h * 2 - 1;
  const r = Math.hypot(u, v);
  if (u < -0.24 && v < 0.18 && r > 0.64 && r < 0.85 && (u + v) < -0.48) return '#f2fcff';
  if (u > 0.48 && v > 0.48 && r > 0.74 && r < 0.86) return '#d6eef8';
  return null;
};

// Ornate gothic door-coat front panel: subtle mahogany plank split, understated carved spiderweb ribs, iron handle & glowing keyhole!
const coatFrontDetail = (x, y, w, h) => {
  const u = (x + 0.5) / w;
  const v = (y + 0.5) / h;
  // Thin dark gothic center door split
  if (Math.abs(u - 0.50) < 0.032 && v > 0.18) return '#6e1114';
  // Subtle carved gothic pointed spiderweb door ribs near upper chest (dark crimson, never garish!)
  if (v < 0.30 && Math.abs(v - (0.06 + Math.abs(u - 0.5) * 0.42)) < 0.035) return '#88181a';
  // Ornate iron keyhole escutcheon & fiery glowing red keyhole slit on lower-right chest (curator.png!)
  if (Math.abs(u - 0.72) < 0.105 && v > 0.30 && v < 0.58) {
    if (Math.abs(u - 0.72) < 0.04 && v > 0.37 && v < 0.50) return '#ff281a';
    return '#4d4945';
  }
  // Curved iron door handle lever below keyhole
  if (Math.abs(u - 0.72) < 0.045 && v >= 0.58 && v < 0.78) return '#867f6c';
  return null;
};

const m = model();

// ============================= SMALL HUNCHED DARK-RED GOTHIC DOOR-COAT BODY =============================
m.joint('body', null, P(0, 12, 0));

// Compact hunched gothic torso core (reaches down to y = 9.5 so legs anchor cleanly inside!)
m.box('body', P(-4.5, 9.5, -2.8), [ri(9.0), ri(10.5), ri(5.8)], doorRed);
// Front gothic mahogany door-coat panel with iron latch & fiery red keyhole (+ 3D iron door-handle bar!)
m.tilt('coat_front', 'body', P(0, 12.2, -3.35), [ri(8.6), ri(13.2), ri(1.3)], [4, 0, 0], doorRed, { detail: { north: coatFrontDetail } });
m.tilt('door_handle', 'body', P(1.85, 10.6, -4.15), [1, ri(2.6), 1], [4, 0, 0], ironBrass, { inflate: -0.18 });
// Flared curved gothic coat-tails wrapping sides & 3-panel curved back
m.tilt('coat_side_l', 'body', P(-5.1, 11.4, -0.2), [ri(1.6), ri(13.2), ri(6.4)], [0, 8, 11], doorRed);
m.tilt('coat_side_r', 'body', P(5.1, 11.4, -0.2), [ri(1.6), ri(13.2), ri(6.4)], [0, -8, -11], doorRed);
m.tilt('coat_back_c', 'body', P(0, 11.8, 3.65), [ri(5.8), ri(13.6), ri(1.6)], [-9, 0, 0], doorRed);
m.tilt('coat_back_l', 'body', P(-3.6, 11.6, 2.85), [ri(3.6), ri(13.2), ri(1.5)], [-8, 26, 8], doorRed);
m.tilt('coat_back_r', 'body', P(3.6, 11.6, 2.85), [ri(3.6), ri(13.2), ri(1.5)], [-8, -26, -8], doorRed);

// Hunched gothic shoulder collar & flanking steel-spiked iron-maiden door-flaps!
m.tilt('hunch_cape', 'body', P(0, 19.6, 1.4), [ri(9.8), ri(4.4), ri(6.6)], [14, 0, 0], webRed);
[-1, 1].forEach(s => {
  const tag = s < 0 ? 'l' : 'r';
  m.tilt('maiden_flap_' + tag, 'body', P(s * 6.0, 17.8, -0.8), [ri(1.9), ri(6.6), ri(4.8)], [8, -s * 24, -s * 14], ironDark);
  [19.8, 17.8, 15.8].forEach((sy, j) => {
    m.taper('msp_' + tag + j, 'body', Q([[s * 6.1, sy, -2.2], [s * 5.2, sy, -4.3]]), k([1.05, 1.05]), k([0.22, 0.22]), spikeSteel, { parts: 2 });
  });
});

// Anchored dark gothic legs & pointed boots peeking beneath the flared door-coat hem
[-1, 1].forEach(s => {
  const n = s < 0 ? 'leg_l' : 'leg_r';
  const x = s * 2.25;
  m.joint(n, 'body', P(x, 11.2, 0.1));
  m.taper(n + '_shin', n, Q([[x, 11.5, 0.1], [x + s * 0.2, 2.1, 0.1]]), k([2.6, 2.6]), k([1.9, 2.0]), bootDark, { parts: 2 });
  m.box(n, P(x - 1.15, 0, -1.6), [ri(2.3), ri(2.2), ri(3.4)], bootDark);
  m.taper(n + '_toe', n, Q([[x, 0.9, -1.3], [x + s * 0.25, 0.65, -3.4]]), k([2.0, 1.45]), k([0.75, 0.65]), bootDark, { parts: 2, ref: [0, 1, 0] });
});

// ============================= HUNCHED ARMS & CLUTCHING PALE HANDS CUPPING LOWER SIDES OF THE GLASS BUBBLE =============================
// Positioned cleanly below the horizontal 90°/270° iron bezel spikes so the hands cradle the glass without clipping spikes!
// Left arm (-x)
m.joint('arm_l', 'body', P(-5.4, 17.6, -0.4));
m.taper('arm_l_up', 'arm_l', Q([[-5.4, 17.6, -0.4], [-7.6, 15.2, -2.0], [-8.2, 17.4, -4.0]]), k([2.6, 2.6]), k([2.1, 2.1]), doorRed, { parts: 3 });
m.taper('arm_l_low', 'arm_l', Q([[-8.2, 17.4, -4.0], [-6.8, 20.4, -5.6]]), k([2.1, 2.1]), k([1.6, 1.5]), doorRed, { parts: 2 });
m.tilt('hand_l_palm', 'arm_l', P(-6.1, 21.5, -6.0), [ri(2.3), ri(2.5), ri(1.0)], [-10, 26, -24], handPink);
m.taper('hand_l_th', 'arm_l', Q([[-5.1, 21.3, -6.0], [-4.2, 22.3, -6.3]]), k([0.65, 0.55]), k([0.28, 0.28]), handPink, { parts: 1 });
[[-6.9, 22.4, -7.2, 24.0], [-6.1, 22.6, -6.1, 24.4], [-5.3, 22.4, -5.0, 24.0]].forEach(([x0, y0, x1, y1], i) => {
  m.taper('hand_l_f' + i, 'arm_l', Q([[x0, y0, -6.1], [x1, y1, -6.35]]), k([0.62, 0.52]), k([0.24, 0.24]), handPink, { parts: 2 });
});

// Right arm (+x)
m.joint('arm_r', 'body', P(5.4, 17.6, -0.4));
m.taper('arm_r_up', 'arm_r', Q([[5.4, 17.6, -0.4], [7.6, 15.2, -2.0], [8.2, 17.4, -4.0]]), k([2.6, 2.6]), k([2.1, 2.1]), doorRed, { parts: 3 });
m.taper('arm_r_low', 'arm_r', Q([[8.2, 17.4, -4.0], [6.8, 20.6, -5.6]]), k([2.1, 2.1]), k([1.6, 1.5]), doorRed, { parts: 2 });
m.tilt('hand_r_palm', 'arm_r', P(6.1, 21.7, -6.0), [ri(2.4), ri(2.5), ri(1.0)], [-10, -26, 24], handPink);
m.taper('hand_r_th', 'arm_r', Q([[5.1, 21.5, -6.0], [4.2, 22.5, -6.3]]), k([0.65, 0.55]), k([0.28, 0.28]), handPink, { parts: 1 });
[[5.3, 22.6, 5.0, 24.2], [6.1, 22.8, 6.1, 24.6], [6.9, 22.6, 7.2, 24.2]].forEach(([x0, y0, x1, y1], i) => {
  m.taper('hand_r_f' + i, 'arm_r', Q([[x0, y0, -6.1], [x1, y1, -6.35]]), k([0.62, 0.52]), k([0.24, 0.24]), handPink, { parts: 2 });
});

// ============================= HUGE ROUND GLASS PEEPHOLE BUBBLE HELMET & 8-PETAL SPIKED IRON COLLAR =============================
m.joint('head', 'body', P(0, 20.0, -0.6));

const HC = [0, 25.4, -1.4];
const HR = 5.8;

// SEAMLESS 8-PANEL TAPERED DARK-CRIMSON GOTHIC HELMET ENCLOSURE (widened panels overlap fully -> ZERO red glow leakage!)
for (let i = 0; i < 8; i++) {
  const a = (i + 0.5) * 45 * Math.PI / 180;
  const sx = Math.sin(a), cy = Math.cos(a);
  const A = [HC[0] + sx * (HR - 0.1), HC[1] + cy * (HR - 0.1), -5.3];
  const B = [HC[0] + sx * 4.5, HC[1] + cy * 4.5, 3.8];
  m.bar('helm_shell_' + i, 'head', P(...A), P(...B), [ri(5.3), ri(1.6)], webRed, { ref: [sx, cy, 0], over: 0.45 });
}
m.tilt('helm_back_c', 'head', P(0, 25.4, 4.1), [ri(8.2), ri(8.2), ri(2.2)], [0, 0, 0], webRed);
m.tilt('helm_back_cap', 'head', P(0, 25.4, 5.2), [ri(5.8), ri(5.8), ri(1.5)], [0, 0, 0], doorRed);

// Carved gothic pointed arch crest with glowing crimson stained-glass lancets divided by dark gothic mullions (curator.png!)
m.taper('arch_l', 'head', Q([[-5.2, 29.8, -0.4], [-3.1, 33.0, -0.4], [0, 34.8, -0.4]]), k([1.8, 2.4]), k([1.0, 1.6]), doorRed, { parts: 3 });
m.taper('arch_r', 'head', Q([[5.2, 29.8, -0.4], [3.1, 33.0, -0.4], [0, 34.8, -0.4]]), k([1.8, 2.4]), k([1.0, 1.6]), doorRed, { parts: 3 });
m.tilt('arch_glow', 'head', P(0, 31.8, -0.6), [ri(5.4), ri(3.0), ri(1.1)], [0, 0, 0], redGlow);
// Gothic dark tracery mullions dividing the glowing red crown arch front AND back into stained-glass lancets!
m.bar('arch_mul_l', 'head', P(-2.6, 30.2, -1.25), P(-0.8, 33.6, -1.25), [1, 1], doorRed);
m.bar('arch_mul_r', 'head', P(2.6, 30.2, -1.25), P(0.8, 33.6, -1.25), [1, 1], doorRed);
m.bar('arch_mul_c', 'head', P(0, 30.2, -1.25), P(0, 34.2, -1.25), [1, 1], doorRed);
m.bar('arch_mul_bl', 'head', P(-2.6, 30.2, 0.1), P(-0.8, 33.6, 0.1), [1, 1], doorRed);
m.bar('arch_mul_br', 'head', P(2.6, 30.2, 0.1), P(0.8, 33.6, 0.1), [1, 1], doorRed);
m.bar('arch_mul_bc', 'head', P(0, 30.2, 0.1), P(0, 34.2, 0.1), [1, 1], doorRed);

// Compact glowing fiery crimson chamber interior backdrop tucked safely inside the sealed helmet casing (zero seam bleed!)
m.box('head', P(-4.3, 21.1, -2.2), [ri(8.6), ri(8.6), ri(1.0)], redGlow);

// Circular tarnished brass-iron peephole bezel ring (12 segments)
m.ring('peep_ring', 'head', P(HC[0], HC[1], -5.4), HR * K, 12, [ri(1.25), ri(1.9)], ironBrass, { axis: [0, 0, 1] });
// 8 SILKY-SMOOTH TAPERED TARNISHED-IRON STARBURST DAGGER PETALS (parts: 5, ease: 0.9 -> smooth continuous taper!)
for (let i = 0; i < 8; i++) {
  const a = i * 45 * Math.PI / 180;
  const sx = Math.sin(a), cy = Math.cos(a);
  const long = i % 2 === 0;
  const r0 = HR - 0.1;
  const r1 = HR + (long ? 3.8 : 2.9);
  m.taper('petal_' + i, 'head', Q([
    [HC[0] + sx * r0, HC[1] + cy * r0, -5.2],
    [HC[0] + sx * r1, HC[1] + cy * r1, -4.4],
  ]), k([long ? 2.1 : 1.75, 0.95]), k([0.18, 0.24]), ironBrass, { parts: 5, ref: [0, 0, -1], ease: 0.9 });
}

// ---- THE WARPED MANIC FACE & CROSS-STITCHED SPIKED LEATHER CAP INSIDE THE GLASS BUBBLE HELMET ----
m.tilt('cur_hair_l', 'head', P(-3.6, 23.6, -3.2), [ri(2.0), ri(4.6), ri(2.2)], [0, 16, 12], hairDark);
m.tilt('cur_hair_r', 'head', P(3.6, 23.6, -3.2), [ri(1.8), ri(4.2), ri(2.0)], [0, -16, -12], hairDark);
m.taper('cur_ear_l', 'head', Q([[-3.5, 24.4, -3.5], [-5.0, 25.1, -3.8]]), k([1.3, 0.85]), k([0.32, 0.32]), handPink, { parts: 2 });
m.taper('cur_ear_sp', 'head', Q([[-4.2, 24.1, -3.9], [-4.9, 23.6, -4.2]]), k([0.42, 0.42]), k([0.2, 0.2]), spikeSteel, { parts: 1 });

// Crisp 12x10 pale lavender face slab with curved fanged crescent grin, glaring red eye, & stitched leather eyepatch
m.box('head', [-6, 20.8 * K, -4.75 * K], [12, 10, ri(2.0)], skinPale, { inflate: -0.25, detail: { north: curatorFaceDetail } });

// Cross-stitched tan leather spiked torture-cap perched visibly across her forehead inside the upper peephole window!
m.tilt('cur_cap', 'head', P(0.1, 27.6, -3.9), [ri(7.2), ri(2.0), ri(2.6)], [-6, 0, 10], capLeather, { detail: { north: capStitchDetail } });
// 5 gleaming conical steel spikes studding the leather cap against the glowing crimson chamber backdrop
[[-2.7, 27.8, 28], [-1.4, 28.4, 14], [0.0, 28.6, 0], [1.4, 28.4, -14], [2.7, 27.8, -28]].forEach(([sx, sy, ang], i) => {
  const r = ang * Math.PI / 180;
  m.taper('cap_sp_' + i, 'head', Q([[sx, sy, -4.1], [sx - Math.sin(r) * 1.65, sy + Math.cos(r) * 1.65, -4.3]]), k([0.95, 0.95]), k([0.22, 0.22]), spikeSteel, { parts: 2 });
});

// Single flush circular-masked crystal-clear glass peephole lens inset cleanly inside the iron bezel!
m.box('head', [-8, 20.0 * K, -5.85 * K], [16, 16, 1], glassBubble, { mask: circleGlassMask, detail: { north: glassLensDetail } });

module.exports = { curator: m.done({ render: 'translucent' }) };
