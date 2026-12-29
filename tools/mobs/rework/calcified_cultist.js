// Calcified Cultist (Act 2, Underdocks) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 34 px tall, 26 px wide:
//   * a long pale-teal bird head pushed forward and bent down: hooked upper beak, mouth wide open (maroon inside), one small
//     round black eye on each side, ragged feathers at the back of the head, a mauve neck;
//   * a crown of pinkish white coral on the skull: one tall tube, four short ones, lumps; two more lumps on the right shoulder;
//   * both arms spread and raised, pale grey fists: a big rusty iron hook in the left one, a barbed harpoon head on a broken
//     pink shaft in the right one, its tip the highest point of the figure;
//   * a hunched back in a sea-blue robe with wide sleeves that hang down in long points, olive stains on their edges, a torn
//     black lining behind it all;
//   * orange rope: a deep loop from collar to collar, a level line across it, one round the waist, a loose end;
//   * a wide lunge: the bare grey-green left leg bent in front, the right one stretched out to the side and back, wrapped in a
//     dark green fishing net; bare feet.
// The art looks at it from yaw -45: across the picture runs x + z. The Damp Cultist is the same figure with other weapons and
// growths and is built by the same function (see the end of the file).
// Bones the animation moves (scripted): body, head, jaw, arm_l, arm_r, leg_l, leg_r, cape.
const { model, solid, stripe3, spot3, fade3, mottle3, smooth, noise3, basis, add, scl } = require('../sculpt');

function cultist(damp) {
  const OLIVE = '#5f6c3c';
  const folds = stripe3('#2f4454', { at: p => p[0] * 0.8 + p[2] * 0.6 + p[1] * 0.35 + noise3(p, 6, 4) * 5, period: 4.6, width: 0.9, soft: 1.3, amount: 0.6 });
  const shine = stripe3('#83a9c0', { at: p => p[0] * 0.8 + p[2] * 0.6 + p[1] * 0.35 + noise3(p, 6, 4) * 5 + 2, period: 9.2, width: 0.7, soft: 1.0, amount: 0.5 });
  const stains = p => { const t = smooth((noise3(p, 6, 26) - 0.6) / 0.15) * 0.55; return t > 0.02 ? { color: '#4f6350', t } : 0; };
  const robePaint = [mottle3(0.5, 5, 3), folds, shine, stains];
  const robe = solid(['#7c9aac', '#627f92', '#4e687a', '#3f5361', '#30414b'], { y: [8, 27], grad: 1.9, start: 0.6, paint: robePaint });
  const drape = solid(['#7c9aac', '#627f92', '#4e687a', '#3f5361'], { y: [9, 25], grad: 1.4, start: 0.7, paint: [mottle3(0.5, 5, 6), folds, fade3(OLIVE, { at: p => p[1] + noise3(p, 4, 8) * 7, from: 19, to: 12, amount: 0.7 })] });
  const drapeR = solid(drape.ramp, { y: [9, 25], grad: 1.4, start: 0.6, paint: [mottle3(0.5, 5, 6), folds, shine, fade3(OLIVE, { at: p => p[1] + noise3(p, 4, 8) * 6, from: 14, to: 9, amount: 0.6 })] });
  const black = solid(['#34383a', '#242a2b', '#171c1d', '#0e1212'], { y: [4, 23], grad: 2, start: 0.4, paint: mottle3(0.5, 4, 5) });
  const teal = solid(['#c3ece8', '#a5dad8', '#88c2c0', '#6ba3a1', '#548482'], { y: [19, 28], grad: 1.8, start: 0.4, paint: [mottle3(0.45, 3, 5), stripe3('#dcf7f2', { at: p => p[2] * 0.7 + p[1] + noise3(p, 3, 2) * 4, period: 3.4, width: 0.5, soft: 0.8, amount: 0.45 })] });
  const mouth = solid(['#8c525c', '#6c3f49', '#4c2d36'], { y: [18, 24] }), eyeBlack = solid(['#12181a', '#0b0f10'], {});
  const skin = solid(['#d3d6d7', '#b9bdbf', '#9b9fa1', '#7d8182'], { y: [20, 28], grad: 1.8, paint: mottle3(0.4, 3, 9) });
  const mauve = solid(['#9a96a6', '#7d7a8b', '#625f70'], { y: [21, 25] });
  const legSkin = solid(['#c3cac2', '#a9b5aa', '#8fa093', '#74877a'], { y: [0, 12], grad: 1.9, start: 0.5, paint: [mottle3(0.5, 3, 12), spot3('#9aa35c', { cell: 4, r: 1.2, seed: 5, chance: 0.6, amount: 0.7, soft: 0.6 })] });
  const coral = solid(['#f4e3e3', '#e6cccd', '#d3b0b3', '#b98f94'], { y: [25, 30], grad: 1.4, paint: [mottle3(0.5, 2, 4), spot3('#cfa0a6', { cell: 2, r: 0.5, seed: 3, chance: 0.4, amount: 0.6 })] });
  const pore = solid(['#9e6e75', '#885a61'], { y: [25, 30] });
  const rope = solid(['#c98a4a', '#ab6f35', '#8a5628', '#6a411e'], { y: [12, 21], grad: 1, paint: stripe3('#75471f', { at: p => p[0] + p[1] + p[2], period: 2, width: 0.7, soft: 0.5, amount: 0.8 }) });
  const iron = solid(['#a09891', '#837c77', '#69635f', '#524c49'], { y: [22, 36], grad: 1.4, paint: [mottle3(0.6, 2.5, 7), p => { const t = smooth((noise3(p, 3, 31) - 0.5) / 0.15) * 0.75; return t > 0.02 ? { color: '#8a5a42', t } : 0; }] });
  const pink = solid(['#b8706e', '#9a5958', '#7a4545'], { y: [18, 31], paint: mottle3(0.5, 2, 3) }), split = solid(['#e0b183', '#c08d5e'], {});
  const weed = solid(['#77955c', '#5f7a4a', '#4a6238'], { y: [4, 28], paint: mottle3(0.6, 2, 6) }), wisp = solid(['#a9d6d3', '#7fb4b8', '#5d8b9b'], { y: [4, 10] });
  const sucker = solid(['#d59aa0', '#c08389'], {}), cupDark = solid(['#a5656e'], {});
  // cloth with two sides: robe outside, inside (where in(n) says so) the near-black lining or, low on the left sleeve, olive
  const blackIn = p => { const v = noise3(p, 4, 21) + (p[1] - 15) * 0.02; return v > 0.62 ? '#343535' : v > 0.4 ? '#262929' : '#171c1c'; };
  const lined = inside => solid(robe.ramp, { ...robe.solid, paint: [...robePaint, (p, n) => (inside(n) ? blackIn(p) : 0)] });
  const lineF = lined(n => n[2] < -0.2), lineR = lined(n => n[2] < 0.3);
  const oliveIn = solid(robe.ramp, { ...robe.solid, paint: [...robePaint, (p, n) => { if (n[2] > -0.2) return 0; const v = noise3(p, 3, 23), t = smooth((17.6 - p[1] + v * 1.5) / 1.5); return t > 0.02 ? { color: v > 0.6 ? '#6f7c45' : v > 0.38 ? OLIVE : '#4c5837', t } : 0; }] });
  const oliveOut = solid(drape.ramp, { y: [9, 25], grad: 1.4, start: 0.5, paint: [mottle3(0.5, 5, 6), folds, p => { const t = 0.72 * smooth((20 - p[1] + noise3(p, 4, 8) * 2) / 5) * (0.75 + 0.25 * smooth((p[1] - 7) / 4)); return t > 0.02 ? { color: OLIVE, t } : 0; }] });

  const m = model();
  m.joint('body', null, [0, 14, 1]);
  // a fishing net: cords less than half a pixel thick, crossing in diamonds, laid over the patch between four corners
  // (a-b the upper edge, c-d the lower one; nu x nv diamonds)
  const net = (n, parent, [a, b, c, d], nu, nv, mat) => {
    const at = (u, v) => add(add(scl(a, (1 - u / nu) * (1 - v / nv)), scl(b, u / nu * (1 - v / nv))), add(scl(c, (1 - u / nu) * v / nv), scl(d, u / nu * v / nv)));
    let i = 0;
    for (let k = 1 - nv; k < nu; k++) {
      const u0 = Math.max(0, k), u1 = Math.min(nu, nv + k);
      m.bar(n + i++, parent, at(u0, u0 - k), at(u1, u1 - k), [1, 1], mat, { over: 0.15, inflate: -0.36 });
      m.bar(n + i++, parent, at(nu - u0, u0 - k), at(nu - u1, u1 - k), [1, 1], mat, { over: 0.15, inflate: -0.36 });
    }
  };
  // ---- robe: waist, hunched back, shoulders that fall away from the neck, skirt
  m.bar('hips', 'body', [0, 13, 2.2], [0, 18, 1.0], [7, 5], robe, { over: 0.2 });
  m.bar('chest', 'body', [0, 17.4, 0.5], [0, 22, -1.2], [8, 7], robe, { over: 0.3 });
  m.ball('hump', 'body', [0, 22.6, -2.0], [9, 6, 8], robe, { cut: 2 });
  m.bar('shoulders', 'body', [-5.4, 22.0, -2.6], [5.8, 22.4, -1.0], [4, 6], robe, { over: 0.4 });
  m.bar('collar', 'body', [0, 24.6, -1.4], [0, 24.3, -4.6], [6, 4], robe, { over: 0.2 });
  m.bar('skirt', 'body', [0.4, 13.8, 1.6], [0.8, 9.5, 0.9], [9, 6], robe, { over: 0.2 });
  m.bar('skirt_n', 'body', [0.4, 13.8, 1.6], [0.8, 9.5, 0.9], [7, 7], robe, { over: 0.2 });
  const hem = k => (u, v, w, h) => v < h - 1 - ((u * 7 + k * 3) % 4 > 1 ? 1 : 0) - ((u + k) % 5 === 0 ? 1 : 0);
  m.card('hem_f', 'body', [1.6, 12.5, -2.2], [2.2, 7.2, -2.3], 7, robe, { face: [0, 0, -1], mask: hem(1) });
  m.card('hem_b', 'body', [0.6, 12.5, 4.2], [1.2, 6.6, 4.3], 8, robe, { face: [0, 0, 1], mask: hem(2) });
  m.card('hem_r', 'body', [5, 12.5, 1.2], [6.2, 7.2, 1.5], 6, robe, { face: [1, 0, 0], mask: hem(3) });
  m.card('hem_l', 'body', [-4.4, 12.5, 1.2], [-4.2, 7.4, 1.6], 6, robe, { face: [-1, 0, 0], mask: hem(4) });
  m.card('wisp', 'body', [1.6, 9.8, -2.5], [0.2, 5.0, -3.2], 1, wisp, { face: [0.5, 0, -1], shape: t => 1 - t * 0.6 });
  // the net over the right shoulder and across the chest; its lower edge comes apart in threads
  if (damp) {
    const cord = solid(['#2c5458', '#24474a', '#1d3a3d'], { y: [15, 26] });
    // Lowered tightly onto hump/shoulders (no more than 0.1 px proud, all cord ends tucked inside cloth border)
    net('net_t', 'body', [[2.65, 25.05, -0.45], [2.65, 25.05, -3.15], [3.75, 24.32, 0.15], [3.75, 24.32, -3.25]], 3, 1, cord);
    net('net_u', 'body', [[3.75, 24.32, 0.6], [5.7, 24.38, 1.0], [3.75, 24.32, -3.75], [5.7, 24.38, -3.35]], 2, 3, cord);
    net('net_s', 'body', [[2.55, 23.4, -5.85], [4.45, 23.4, -4.0], [2.55, 21.6, -5.85], [4.45, 21.6, -4.0]], 2, 1, cord);
    net('net_v', 'body', [[4.45, 24.1, -4.15], [5.85, 24.1, -3.92], [4.45, 20.6, -4.15], [5.85, 20.6, -3.92]], 1, 2, cord);
    net('net_c', 'body', [[-3.85, 20.3, -4.55], [3.95, 20.3, -4.55], [-3.85, 17.2, -3.05], [3.95, 17.2, -3.05]], 3, 2, cord);
    net('net_d', 'body', [[4.05, 20.3, -4.2], [4.05, 20.3, 0.45], [4.05, 17.2, -2.9], [4.05, 17.2, 1.6]], 2, 2, cord);
  }

  // ---- the cloak: cloth a pixel thick, only its torn ends are cut-outs; blue outside, black lining inside
  const torn = k => (u, v, w, h) => v < h - 1 - ((u * 5 + k) % 7 > 3 ? 2 : 0) - ((u * 3 + k) % 4);
  m.joint('cape', 'body', [0, 23, 2]);
  m.bar('cape_t', 'cape', [0, 25.0, -1.4], [0, 23.9, 2.4], [6, 1], robe, { ref: [0, 1, 0], over: 0.4 });
  // three strips, the outer ones bent forward round the back, each with its own length and its own torn end
  const strip = (n, ref, w, [a, b, c], k) => {
    m.bar(n + 'a', 'cape', a, b, [w, 1], lineF, { ref, over: 0.2 }); m.bar(n + 'b', 'cape', b, c, [w, 1], lineF, { ref, over: 0.2 });
    const off = d => [ref[0] * d, 0, ref[2] * d], up = add(c, [0, 1, 0]);
    m.card(n + 'c', 'cape', add(up, off(0.4)), add(add(c, [0, -3, 0]), off(0.4)), w, robe, { face: ref, mask: torn(k) });
    m.card(n + 'd', 'cape', add(up, off(-0.2)), add(add(c, [0, -4.4, 0]), off(-0.3)), w, black, { face: ref, mask: torn(k + 3) });
  };
  strip('cape_', [0, 0, 1], 5, [[0, 24.0, 2.7], [0.1, 14.0, 5.4], [0.2, 7.2, 5.8]], 4);
  strip('cape_x', [-0.64, 0, 0.77], 4, [[-3.9, 22.8, 1.5], [-4.05, 14.0, 4.0], [-4.1, 8.8, 4.4]], 1);
  strip('cape_y', [0.34, 0, 0.94], 4, [[4.2, 22.8, 2.2], [4.3, 14.0, 4.6], [4.4, 9.8, 5.0]], 2);
  // the right sleeve hangs from the raised arm in one long fold: blue in front, an olive edge outside, the black lining behind it
  const fI = [0.42, 0, -0.91], fO = [0.94, 0, -0.34], fL = [0.77, 0, -0.64];
  m.bar('cape_r', 'cape', [6.3, 22.4, -1.6], [6.6, 15.0, -1.45], [3, 1], drapeR, { ref: fI, over: 0.2 }); m.bar('cape_r1', 'cape', [7.1, 15.4, -1.2], [7.4, 9.3, -1.0], [2, 1], drapeR, { ref: fI });
  m.bar('cape_r2', 'cape', [8.0, 22.4, -0.1], [8.45, 11.8, 0.2], [2, 1], oliveOut, { ref: fO }); m.taper('cape_r2b', 'cape', [[8.43, 12.2, 0.2], [8.6, 8.4, 0.3]], [2, 1], [0.8, 0.6], oliveOut, { ref: fO, parts: 3 });
  m.card('cape_r3', 'cape', [7.4, 10.0, -1.0], [7.5, 6.6, -1.0], 2, drapeR, { face: fI, mask: torn(4) }); m.taper('cape_r4', 'cape', [[8.58, 9.0, 0.35], [8.75, 6.2, 0.4]], [0.8, 0.5], [0.25, 0.25], oliveOut, { ref: fO, parts: 2 });
  m.bar('cape_r5', 'cape', [7.0, 22.0, 2.0], [7.2, 8.4, 2.5], [3, 1], lineR, { ref: fL }); m.card('cape_r6', 'cape', [7.2, 9.4, 2.5], [7.2, 4.6, 2.6], 3, black, { face: fL, mask: torn(5) });
  m.card('cape_l', 'cape', [-5.0, 14, 2.6], [-4.8, 4.6, 1.6], 3, black, { face: [0.5, 0, 1], mask: torn(1) });

  // ---- head: bent down, the beak hanging open and tapering smoothly to hooked points
  m.bar('neck', 'body', [0, 23.4, -2.6], [0, 23.6, -5.4], [4, 4], mauve, { over: 0.2 });
  m.joint('head', 'body', [0, 24, -3.4]);
  m.ball('skull', 'head', [0, 25.0, -5.2], [5, 6, 6], teal, { cut: 2 });
  // smooth tapered curved upper beak and open maroon mouth
  m.bar('beak_a', 'head', [0, 26.0, -6.4], [0, 24.2, -7.8], [3, 3], teal, { over: 0.1 });
  m.taper('beak_b', 'head', [[0, 24.7, -8.55], [0, 22.6, -9.45], [0, 20.6, -9.75], [0, 18.45, -9.2]], [2.1, 1.3], [0.42, 0.42], teal, { parts: 5, ref: [0, 0, -1], ease: 1.25 });
  m.box('head', [-1, 21.0, -9.2], [2, 3, 2], mouth, { inflate: -0.08 }); m.box('head', [-0.5, 19.65, -8.85], [1, 2, 1], mouth, { inflate: -0.14 });
  // eyes on the sides of the beak root only: slanted narrow oval on damp, small round eye on calcified
  for (const [n, s] of [['eye_l', -1], ['eye_r', 1]]) {
    if (damp) {
      // Slanted narrow side-only oval (0.82 wide x 1.25 high, tilted -20 deg, teal clearly visible around it and from front)
      m.tilt(n, 'head', [s * 1.18, 24.35, -7.25], [1, 2, 1], [-20, 0, 0], eyeBlack, { inflate: -0.22 });
      m.tilt(n + '_w', 'head', [s * 1.16, 24.35, -7.25], [1, 1, 1], [-20, 0, 0], eyeBlack, { inflate: -0.1 });
    } else {
      m.tilt(n, 'head', [s * 1.22, 24.7, -7.65], [1, 1, 1], [-38, 0, 0], eyeBlack, { inflate: -0.06 });
    }
  }
  m.joint('jaw', 'head', [0, 23.4, -5]);
  m.taper('jaw_a', 'jaw', [[0, 24.0, -6.5], [0, 20.9, -7.15], [0, 18.4, -8.25]], [1.9, 1.05], [0.42, 0.4], teal, { parts: 4, ref: [0, 0, -1], ease: 1.15 });
  // a full ragged ruff round the back of the head: solid cheeks, two rows of feathers strictly behind the suckers on damp
  const frayed = k => (u, v, w, h) => v < h - (u + k) % 2 - (u === 0 || u === w - 1 ? 1 : 0);
  if (!damp) { m.bar('ruff_t', 'head', [0, 26.9, -4.0], [0, 26.0, -1.4], [5, 1], teal, { ref: [0, 1, 0] }); m.bar('tuft_a', 'head', [-1.5, 26.4, -2.2], [-2.0, 26.0, -0.4], [1, 1], teal); m.bar('tuft_b', 'head', [0.3, 26.4, -2.2], [0.5, 26.3, -0.2], [1, 1], teal); m.bar('tuft_c', 'head', [2.0, 26.2, -2.4], [2.7, 25.5, -0.9], [1, 1], teal); }
  m.tilt('cheek_l', 'head', [-2.55, 24.2, -4.7], [1, 5, 4], [-20, 0, 0], teal);
  const rz = damp ? 1.9 : 0;
  m.card('ruff_b_l', 'head', [-2.9, 24.3 - rz * 0.25, -5.2 + rz], [-4.05, 21.4, -2.5 + rz * 0.45], 5, teal, { face: [-1, 0.2, 0], mask: frayed(0) });
  m.card('ruff_a_l', 'head', [-3.1, 25.35, -5.0 + rz], [-4.15, 23.9, -1.7 + rz * 0.45], 4, teal, { face: [-1, 0.2, 0], mask: frayed(1) });
  m.mirror(/^(cheek|ruff_[ab])_l$/);

  if (damp) {
    // Graceful slender kelp strands over the forehead and hanging down the side of the beak
    m.taper('weed_a', 'head', [[-1.15, 27.25, -7.25], [-0.92, 26.68, -7.65], [0.3, 26.28, -7.95], [1.65, 25.55, -8.02]], [0.28, 0.28], [0.62, 0.52], weed, { parts: 4, ref: [0, 0, -1] });
    m.taper('weed_b', 'head', [[0.2, 26.32, -7.95], [1.1, 26.0, -8.02], [1.95, 25.2, -7.88]], [0.65, 0.48], [0.2, 0.24], weed, { parts: 3, ref: [0, 0, -1] });
    m.taper('weed_d', 'head', [[1.05, 23.6, -8.75], [1.05, 22.3, -9.25], [0.95, 20.9, -9.45]], [0.46, 0.4], [0.18, 0.22], weed, { parts: 3, ref: [0, 0, -1] });
    // Three flush rounded pink suckers on each flat cheek (at most 0.18 px proud, zero feathers intersecting, teal visible between)
    const cheekX = 3.05; // outer face of cheek_l/r at +-2.55 +- 0.5
    const disc = (name, parent, s, y, z, diam, proud, mat) => {
      const sz = Math.max(1, Math.ceil(diam - 0.05)), g = Math.max(-0.42, (diam - sz) / 2);
      const thick = 1 + 2 * g;
      const cx = s * (cheekX + proud - thick / 2);
      // Crossed 0-deg and 45-deg thin squares in the Y-Z plane form a flush rounded octagon
      m.tilt(name + '_a', parent, [cx, y, z], [1, sz, sz], [-20, 0, 0], mat, { inflate: +g.toFixed(3) });
      m.tilt(name + '_b', parent, [cx - s * 0.015, y, z], [1, sz, sz], [25, 0, 0], mat, { inflate: +(g - 0.03).toFixed(3) });
    };
    for (const s of [-1, 1]) {
      const tag = s < 0 ? 'l' : 'r';
      // Large front sucker (1.24 px ring + 0.50 px dark center) + two small suckers (0.68 px) behind and above it
      disc('sk_big_' + tag, 'head', s, 23.65, -5.88, 1.24, 0.16, sucker);
      disc('sk_cup_' + tag, 'head', s, 23.65, -5.88, 0.50, 0.21, cupDark);
      disc('sk_hi_' + tag, 'head', s, 24.68, -4.65, 0.68, 0.15, sucker);
      disc('sk_hic_' + tag, 'head', s, 24.68, -4.65, 0.26, 0.19, cupDark);
      disc('sk_bk_' + tag, 'head', s, 23.72, -4.25, 0.68, 0.15, sucker);
      disc('sk_bkc_' + tag, 'head', s, 23.72, -4.25, 0.26, 0.19, cupDark);
    }
  } else {
    // Organic cluster of tilted coral lumps with teal peeking between the front ones; tapered hollow coral tubes with dark open pores
    [
      [[-1.75, 27.05, -6.25], [2, 1, 2], [10, 0, -28]],
      [[-0.05, 27.85, -6.55], [2, 1, 2], [24, 12, 6]],
      [[1.75, 27.05, -5.95], [2, 1, 2], [12, 0, 26]],
      [[-1.25, 27.65, -4.6], [2, 2, 2], [-14, 20, -14]],
      [[0.85, 27.75, -4.85], [2, 2, 2], [-8, -16, 12]],
      [[2.05, 26.8, -4.5], [1, 2, 2], [-10, 0, 24]],
    ].forEach(([c, d, r], i) => m.tilt('coral' + i, 'head', c, d, r, coral, { inflate: -0.12 }));
    const tubes = [
      [[0.2, 27.6, -5.0], [0.4, 30.0, -5.6], 1.35],
      [[-1.45, 27.2, -6.4], [-2.05, 28.9, -6.8], 1.1],
      [[0.2, 27.6, -6.7], [-0.4, 29.1, -6.9], 1.1],
      [[1.55, 27.4, -4.4], [2.05, 28.7, -4.0], 1.1],
      [[0.3, 27.7, -6.6], [0.5, 28.4, -7.85], 1.0],
      [[-1.6, 27.2, -4.4], [-2.1, 28.5, -3.8], 1.0],
    ];
    tubes.forEach(([a, b, w], i) => {
      const v = add(b, scl(a, -1)), d = scl(v, 1 / Math.hypot(...v));
      const pDiam = Math.max(0.32, w * 0.50), g = Math.max(-0.42, (pDiam - 1) / 2);
      const c = add(b, scl(d, 0.03 - 0.5 - g));
      m.taper('tube' + i, 'head', [a, b], w, w * 0.74, coral, { parts: 2 });
      m.bar('tube_o' + i, 'head', add(c, scl(d, -0.5)), add(c, scl(d, 0.5)), [1, 1], pore, { inflate: +g.toFixed(3) });
    });
    // Cheek and right-shoulder coral nodules with subtle darker pink pores matching the art
    m.tilt('lump_a', 'head', [2.45, 25.5, -6.75], [1, 1, 2], [0, 20, 0], coral, { inflate: -0.05 });
    m.tilt('lump_ap', 'head', [2.72, 25.5, -6.85], [1, 1, 1], [0, 20, 0], pore, { inflate: -0.32 });
    m.tilt('lump_b', 'head', [2.8, 26.1, -5.0], [1, 2, 1], [0, 0, 10], coral, { inflate: -0.05 });
    m.tilt('lump_bp', 'head', [3.08, 26.1, -5.0], [1, 1, 1], [0, 0, 10], pore, { inflate: -0.32 });
    m.tilt('lump_c', 'head', [-2.45, 25.9, -5.8], [1, 1, 2], [0, -10, 0], coral, { inflate: -0.05 });
    m.tilt('lump_d', 'body', [3.5, 22.8, -4.2], [2, 1, 1], [0, 30, 20], coral, { inflate: -0.08 });
    m.tilt('lump_dp', 'body', [3.55, 22.85, -4.48], [1, 1, 1], [0, 30, 20], pore, { inflate: -0.34 });
    m.tilt('lump_e', 'body', [4.5, 21.75, -4.0], [2, 1, 1], [0, 10, -10], coral, { inflate: -0.08 });
    m.tilt('lump_ep', 'body', [4.55, 21.75, -4.28], [1, 1, 1], [0, 10, -10], pore, { inflate: -0.34 });
  }

  // ---- ropes: loops that follow the robe and end under the edge of the cloak
  const loop = (name, y0, rx, rz, cz, dx, dz) => { const P = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); P.push([Math.sign(c) * Math.min(1, Math.abs(c) * 1.08) * rx, y0 + c * dx + s * dz, cz + (s > 0 ? 0.8 : -Math.min(1, -s * 1.08)) * rz]); } P[3][2] = 1.0; P[0][2] = 1.4; for (let i = 3; i < 8; i++) m.bar(name + i, 'body', P[i], P[(i + 1) % 8], [1, 1], rope, { ref: [0, 1, 0], over: 0.3, inflate: -0.15 }); };
  loop('belt', 15.9, 4.0, 2.95, 1.5, 0.3, 0.6);
  if (!damp) {
    // One deep loop from collar to collar, one almost level line crossing once near x=0.5, one loose end hugging the robe cleanly
    const line = (n, P) => { for (let i = 0; i + 1 < P.length; i++) m.bar(n + i, 'body', P[i], P[i + 1], [1, 1], rope, { ref: [0, 0, 1], over: 0.2, inflate: -0.15 }); };
    line('rope_b', [[-3.7, 21.5, -4.35], [-2.5, 19.9, -4.2], [-0.8, 18.85, -3.75], [0.9, 18.65, -3.65], [2.7, 19.65, -4.05], [3.85, 21.2, -3.95]]);
    line('rope_a', [[-4.25, 19.4, 1.0], [-4.2, 19.3, -3.1], [-2.6, 18.95, -3.75], [0.6, 18.15, -3.5], [2.8, 17.5, -3.25], [4.25, 17.4, -2.7], [4.3, 17.5, 1.4]]);
    m.taper('rope_d', 'body', [[-3.0, 18.9, -3.75], [-3.25, 15.6, -3.25], [-3.7, 12.1, -2.75]], 0.68, 0.56, rope, { parts: 4 });
  } else for (const [i, a, b] of [[0, [-3.6, 17.2, -3.2], [-3.9, 13.2, -3.9]], [1, [-3.0, 17.2, -3.2], [-3.2, 14, -3.9]]]) m.bar('strand' + i, 'body', a, b, [1, 1], solid(['#24474a'], {}), { inflate: -0.36 });

  // a fist: three folded fingers one above the other round a darker core, so that the gaps between them show as thin lines
  const palm = solid(['#85888a', '#6d7072'], { y: [20, 28] });
  const fist = (n, a, [x, y, z], rx) => { m.tilt(n, a, [x, y, z], [2, 3, 2], [rx, 0, 0], palm); [-1, 0, 1].forEach(k => m.tilt(n + '_f' + (k + 1), a, [x, y + k * 1.15, z - k * 1.15 * Math.sin(rx * Math.PI / 180)], [3, 1, 3], [rx, k * 5, 0], skin)); };
  // ---- arms: upper arm sideways inside a wide sleeve, bare fist; the weapon stands in the fist
  m.joint('arm_l', 'body', [-4.6, 22, -2.4]);
  m.bar('sleeve_l', 'arm_l', [-4.4, 21.6, -2.4], [-9.4, 21.3, -3.6], [4, 5], robe, { over: 0.3 });
  m.bar('cuff_l', 'arm_l', [-8.0, 21.0, -3.2], [-9.8, 20.8, -3.7], [3, 4], robe, { over: 0.2 });
  // the open sleeve hangs in one flat sheet of strips laid along its slopes: one looks into its black lining, then olive and blue
  const zF = [0, 0, 1];
  m.bar('hang_a', 'arm_l', [-9.1, 20.8, -2.8], [-6.9, 9.6, -2.6], [2, 1], lineF, { ref: zF }); m.bar('hang_b', 'arm_l', [-7.2, 20.8, -2.6], [-6.4, 10.5, -2.5], [2, 1], lineF, { ref: zF });
  m.bar('hang_c', 'arm_l', [-4.9, 20.6, -2.4], [-6.0, 12.6, -2.4], [3, 1], oliveIn, { ref: zF }); m.bar('hang_d', 'arm_l', [-3.4, 20.4, -2.2], [-5.0, 14.8, -2.2], [2, 1], oliveIn, { ref: zF });
  m.card('hang_e', 'arm_l', [-7.0, 10.4, -2.7], [-6.5, 7.4, -2.6], 2, black, { face: zF, mask: (u, v, w, h) => v < h - 1 - u * 1 }); m.card('hang_f', 'arm_l', [-6.0, 13.2, -2.6], [-6.2, 9.8, -2.6], 2, black, { face: zF, mask: (u, v, w, h) => v < h - (u ? 0 : 1) });
  m.bar('fore_l', 'arm_l', [-9.2, 21.6, -3.6], [-11.6, 21.9, -4.4], [2, 2], skin, { over: 0.4 });
  fist('fist_l', 'arm_l', [-11.9, 22.0, -4.6], -10);
  m.joint('arm_r', 'body', [4.8, 22.8, -1]);
  m.bar('sleeve_r', 'arm_r', [4.6, 22.7, -1.0], [9.0, 22.0, -0.6], [3, 5], robe, { over: 0.3 });
  if (damp) {
    // Sleeve top net attached to arm_r so it follows sleeve_r cleanly in CALL/STRIKE and hugs within 0.08 px of the cloth
    const cord = solid(['#2c5458', '#24474a', '#1d3a3d'], { y: [15, 26] });
    net('net_w', 'arm_r', [[5.6, 24.12, 1.15], [8.55, 23.62, 1.35], [5.6, 24.12, -2.95], [8.55, 23.62, -2.75]], 2, 3, cord);
  }
  m.bar('fore_r', 'arm_r', [9.6, 21.4, 0.3], [9.7, 24.6, 0.3], [2, 2], skin, { over: 0.3 });
  fist('fist_r', 'arm_r', [9.7, 25.9, 0.1], 12);

  /** Barbed spear head lying in the plane x = const: spine and barbed edge run together in one point, steel between them. */
  const spear = (n, arm, x, base, tip, barb) => {
    const at = (a, b, t) => [x, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], b3 = [x, ...barb], T = at(tip, tip, 0), s0 = at(base, tip, 0.12), e = at(barb, tip, 0.3);
    m.taper(n, arm, [at(base, tip, -0.03), T], 1.1, 0.2, iron, { parts: 4, ease: 1.3 });
    m.taper(n + '_edge', arm, [e, T], 0.9, 0.18, iron, { parts: 3, ease: 1.3 });
    m.taper(n + '_spur', arm, [at(barb, tip, 0.36), b3], 0.85, 0.25, iron, { parts: 2 });
    m.taper(n + '_low', arm, [s0, b3], 0.85, 0.25, iron, { parts: 2 });
    const M = at(base, barb, 0.45); m.bar(n + '_mid', arm, M, add(M, scl(add(T, scl(M, -1)), 0.55)), [1, 2], iron, { inflate: -0.18 });
  };
  if (damp) {
    m.bar('shaft_l', 'arm_l', [-12, 19.0, -3.25], [-12, 24.4, -4.9], [1, 1], pink, { over: 0.2 });
    m.taper('shaft_l2', 'arm_l', [[-12, 19.2, -3.3], [-12, 18.0, -2.85]], 0.95, 0.24, split, { parts: 2 });
    spear('spear', 'arm_l', -12, [24.2, -4.9], [30.6, -7.7], [25.6, -2.5]);
    m.bar('shaft_r', 'arm_r', [9.7, 23.8, 2.6], [9.7, 29.4, -3.1], [1, 1], pink, { over: 0.2 });
    m.taper('shaft_r2', 'arm_r', [[9.7, 29.1, -2.9], [9.7, 30.8, -4.3]], 0.95, 0.22, split, { parts: 2 });
    m.taper('shaft_r3', 'arm_r', [[9.7, 23.9, 2.5], [9.7, 22.8, 3.5]], 0.95, 0.24, split, { parts: 2 });
    m.tilt('knot', 'arm_r', [9.7, 27.8, -1.7], [2, 3, 2], [-40, 0, 0], rope); m.bar('knot_end', 'arm_r', [9.7, 27.4, -2.2], [9.7, 26.4, -3.2], [1, 1], rope, { over: 0.2 });
    // ref: [1, 0, 0] keeps blade thickness perpendicular to the Y-Z hook plane with zero 90-degree twist around the bow
    const H = [[27.8, -1.8], [29.8, -0.2], [32.0, 0.4], [33.9, -0.1], [35.0, -1.6], [35.3, -3.4], [34.6, -5.2], [33.0, -6.2], [31.0, -7.2]].map(p => [9.7, ...p]);
    m.taper('hook', 'arm_r', H.slice(0, 4), [1.15, 0.95], [1.85, 0.95], iron, { ref: [1, 0, 0], parts: 4 });
    m.taper('hook_b', 'arm_r', H.slice(3), [1.85, 0.95], [0.22, 0.32], iron, { ref: [1, 0, 0], parts: 7, ease: 1.6 });
    m.taper('hook_barb', 'arm_r', [[9.7, 32.6, -6.3], [9.7, 33.4, -4.9]], [0.8, 0.6], [0.2, 0.22], iron, { ref: [1, 0, 0], parts: 3 });
  } else {
    m.bar('shaft_l', 'arm_l', [-12, 19.8, -4.05], [-12, 24.4, -5.0], [1, 1], pink, { over: 0.2 });
    m.taper('shaft_l0', 'arm_l', [[-12, 20.0, -4.1], [-12, 19.0, -3.85]], 0.9, 0.28, pink, { parts: 2 });
    m.bar('shaft_l2', 'arm_l', [-12, 23.4, -4.8], [-12, 24.6, -5.1], [1, 2], pink);
    // ref: [1, 0, 0] keeps sickle blade flat in the Y-Z plane with zero 90-degree twist around the top arch
    const H = [[24.2, -5.0], [26.8, -5.6], [28.2, -6.7], [28.4, -8.4], [27.2, -9.6], [25.2, -9.7], [23.0, -8.5]].map(p => [-12, ...p]);
    m.taper('hook', 'arm_l', H, [1.55, 0.9], [0.22, 0.28], iron, { ref: [1, 0, 0], parts: 9, ease: 2.0 });
    m.bar('shaft_r', 'arm_r', [9.7, 24.0, 2.5], [9.7, 28.4, -1.9], [1, 1], pink, { over: 0.4 });
    m.taper('shaft_r2', 'arm_r', [[9.7, 24.1, 2.4], [9.7, 23.0, 3.5]], 0.95, 0.24, split, { parts: 2 });
    spear('spear', 'arm_r', 9.7, [28.2, -1.7], [34.0, -6.8], [27.7, -4.7]);
  }

  // ---- legs: the left one bent in front, the right one stretched out to the side and back
  m.joint('leg_l', 'body', [-2, 13.5, 0]);
  m.bar('thigh_l', 'leg_l', [-1.2, 13.6, 1.4], [-3.2, 11.3, -2.5], [5, 5], robe, { over: 0.6 });
  // Grounded bare feet with smooth sloping instep and 3 splayed tapered toes aligned to the leg stance
  const foot = (leg, x, z, yawDeg = 0) => {
    const rad = yawDeg * Math.PI / 180, fwd = [Math.sin(rad), 0, -Math.cos(rad)], side = [Math.cos(rad), 0, Math.sin(rad)];
    const pt = (f, s, y) => [x + fwd[0] * f + side[0] * s, y, z + fwd[2] * f + side[2] * s];
    m.tilt(leg + '_heel', leg, pt(-0.15, 0, 0.9), [2, 2, 2], [0, -yawDeg, 0], legSkin, { inflate: -0.08 });
    m.taper(leg + '_instep', leg, [pt(-0.1, 0, 1.55), pt(2.6, 0, 0.65)], [2.1, 1.45], [2.5, 0.82], legSkin, { parts: 2, curve: false, ref: [0, 1, 0] });
    m.tilt(leg + '_sole', leg, pt(1.3, 0, 0.35), [2, 1, 3], [0, -yawDeg, 0], legSkin, { inflate: -0.1 });
    [-0.9, 0, 0.9].forEach((d, i) => {
      const lenT = i === 1 ? 4.15 : 3.85;
      m.taper(leg + '_toe' + i, leg, [pt(2.35, d * 0.92, 0.48), pt(lenT, d * 1.18, 0.32)], [0.82, 0.72], [0.42, 0.42], legSkin, { parts: 2, curve: false, ref: [0, 1, 0] });
    });
  };
  m.taper('knee_l', 'leg_l', [[-3.2, 12.2, -2.8], [-3.3, 7.4, -2.2], [-3.2, 1.2, -0.8]], 3.2, 1.7, legSkin, { parts: 6 });
  foot('leg_l', -3.2, -0.85, -10);
  if (damp) {   // sleek kelp leaf band hugging the front and outer shin cleanly to a point
    m.taper('vine', 'leg_l', [[-2.05, 9.4, -2.4], [-2.25, 7.8, -3.12], [-2.9, 6.0, -2.92], [-3.52, 4.0, -2.25]], [1.55, 0.52], [0.35, 0.32], weed, { ref: [0.65, 0, -0.76], parts: 5 });
    m.taper('vine_b', 'leg_l', [[-4.2, 8.5, -2.75], [-4.22, 7.0, -2.55], [-3.88, 5.2, -2.3]], [0.85, 0.46], [0.26, 0.28], weed, { ref: [-0.6, 0, -0.8], parts: 3 });
  }
  m.joint('leg_r', 'body', [2.4, 11.5, 2]);
  const A = [8.5, 1.3, 4.5];
  m.taper('thigh_r', 'leg_r', [[2.2, 11.8, 2], [5.1, 6.8, 2.7], A], 3.6, 1.7, legSkin, { parts: 7 });
  foot('leg_r', A[0], A[2] + 0.05, 32);
  if (!damp) {   // the net wound round calf and ankle: thin cords, small diamonds on all four sides
    const Q = basis([3.4, -5.5, 1.8]), cord = solid(['#2a6156', '#1f5148', '#184139'], { y: [1, 8] }), a = [5.3, 6.6, 2.8], b = [8.0, 2.1, 4.2];
    const c = (P, x, z, r) => add(P, add(scl(Q.map(q => q[0]), x * r), scl(Q.map(q => q[2]), z * r)));
    [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].forEach(([x0, z0, x1, z1], i) => net('mesh' + i + '_', 'leg_r', [c(a, x0, z0, 1.5), c(a, x1, z1, 1.5), c(b, x0, z0, 1.02), c(b, x1, z1, 1.02)], 2, 4, cord));
  }
  return m.done();
}

module.exports = { calcified_cultist: cultist(false) };
// the builder for damp_cultist.js; hidden, so that a tool that walks over the exports sees one monster only
Object.defineProperty(module.exports, 'cultist', { value: cultist });
