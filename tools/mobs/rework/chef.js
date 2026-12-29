// Chef (STS2 event NPC, Endless Conveyor) - rebuilt from the STS2 scene painting, 2026-12-29.
// Read off the painting at 43 design units tall (2.5 blocks in game; built at K = 1.1 for smooth curves & crisp dishes):
//   1. Gnarled, sinuous bundle of wrinkled tan root-tentacles twisting up from a tangled floor-gripping root base,
//      with deep longitudinal fissures and pale grey-tan undersides;
//   2. Asymmetric twisted split-root crown on top ('head' bone): main trunk forks organically into crooked curving
//      gnarled root prongs like a torn tree root;
//   3. Eight smooth tapering tentacle-arms (tent_0..7, drifting in idle) with knobby joints presenting the dishes in a
//      clean non-overlapping crescent arc in front of the creature:
//      - tent_0 (hero front-left): bold, thick fleshy sickle-hook with warm amber-gold rim highlight along its arched
//        crest, hooking sharply down into a tangled coil of dusky purple tentacle-noodles;
//      - tent_1 (far-left): long jointed ash-slate curved mantis scythe-blade sweeping low on the left;
//      - tent_2 (lower front-left): serving tentacle cradling a thick seared golden-brown grilled steak;
//      - tent_3 (far-right): long S-curving arm ending in a pale dusty-pink pincer claw gripping a tapered pale fish;
//      - tent_4 (mid-right, lifted clear above fish): sinuous fingered tendril holding a ruffled emerald leafy rosette
//        with its iconic single dangling leaf vine hanging cleanly in open space;
//      - tent_5 (lower front-right): curling tendril holding a dark-green leaf cup heaped with distinct glossy red berries;
//      - tent_6 (upper-left) & tent_7 (upper back-right): coiled balancing root-tentacles behind the trunk.
// Colours: tan trunk/tentacles #a28a6f / #7d6650 / #5a4737 / #3a2d23 / #231b16 (pale underside #b8aa9c);
// hook gold rim #f6a814 / #c87408; scythe #847e78 / #5c5652 / #2a2827; pink pincer #c2a8ac / #887074;
// steak #dc9e54 / #924a32 / #4a2218; purple noodles #a87292 / #623a54; green rosette #7ca87e / #446648 / #223626;
// pale fish #b0c0c2 / #768488 / #36363a; red berries #ff5a2a / #dc2e18 / #82140e.
// Bones: body (root), head (upper split trunk pivot), tent_0..7 (eight drifting tentacles).
const { model, solid, stripe3, mottle3, topLight, noise3, smooth } = require('../sculpt');

const K = 1.1;
const P = (x, y, z = 0) => [x * K, y * K, z * K];
const Q = pts => pts.map(q => P(...q));

// ---- colours sampled from chef.png
const tanPaint = [
  mottle3(0.45, 5, 3),
  topLight(0.35),
  (p, n) => (n[1] < -0.18 ? { color: '#b8aa9c', t: smooth((-n[1] - 0.18) / 0.5) * 0.72 } : 0),
  p => (noise3([p[0] * 1.45, p[1] * 0.3, p[2] * 1.45], 2.4, 11) > 0.7 ? 0.95 : 0),
];
const trunkMat = solid(['#a28a6f', '#7d6650', '#5a4737', '#3a2d23', '#231b16'], {
  y: [0, 43 * K], grad: 1.15, start: 0.9, paint: tanPaint,
});
const tentMat = solid(['#967e64', '#725c48', '#524132', '#362a21', '#211914'], {
  y: [4 * K, 38 * K], grad: 0.9, start: 0.95, paint: tanPaint,
});
const knuckleMat = solid(['#a69686', '#827264', '#5c4e44', '#3a3029'], {
  y: [10 * K, 35 * K], grad: 0.75, start: 0.65, paint: [mottle3(0.35, 3, 7), topLight(0.45)],
});

// Warm amber-gold catch-light strictly along the upper ridge of the bold arched hook crest (matching chef_bright.png!)
const hookMat = solid(['#9a8064', '#755d47', '#534132', '#372b21'], {
  y: [17 * K, 29 * K], grad: 0.7, start: 0.95,
  paint: [
    ...tanPaint,
    (p, n) => {
      if (p[0] > -9.2 * K && p[1] < 25.8 * K && p[2] < -9.2 * K && n[1] > 0.35) {
        return { color: '#f6aa16', t: smooth((n[1] - 0.3) / 0.45) * 0.96 };
      }
      if (p[0] > -6.5 * K && p[1] > 20.5 * K && p[2] < -11.0 * K && (n[2] < -0.35 || n[0] > 0.35)) {
        return { color: '#df880c', t: 0.68 };
      }
      return 0;
    },
  ],
});

const scytheMat = solid(['#847e78', '#5e5854', '#3f3b39', '#262424', '#161516'], {
  y: [4 * K, 24 * K], grad: 1.1, start: 0.75,
  paint: [mottle3(0.4, 4, 17), (p, n) => (n[0] < -0.32 ? -0.78 : 0)],
});
const pincerMat = solid(['#c2a8ac', '#9e868a', '#746064', '#4c3e42'], {
  y: [14 * K, 22 * K], grad: 0.8, start: 0.5, paint: [mottle3(0.35, 3, 9), topLight(0.5)],
});

// ---- Food materials sampled directly from chef.png
const steakMat = solid(['#dc9e54', '#ba743c', '#884830', '#4e241a'], {
  y: [12 * K, 18 * K], grad: 1.4, start: 0.3,
  paint: [
    mottle3(0.35, 2.5, 2),
    topLight(0.65),
    stripe3('#361812', { at: p => p[0] * 0.85 + p[2] * 0.55, period: 1.65, width: 0.48, amount: 0.82 }),
  ],
});
const noodleMat = solid(['#aa7494', '#804e6e', '#58324c', '#361c30'], {
  y: [15 * K, 22 * K], grad: 1.0, start: 0.5, paint: [mottle3(0.45, 2.5, 5), topLight(0.45)],
});
const leafMat = solid(['#7ca87e', '#58805a', '#3a5a3e', '#223626'], {
  y: [15 * K, 26 * K], grad: 1.1, start: 0.45, paint: [mottle3(0.4, 2.5, 13), topLight(0.55)],
});
const fishMat = solid(['#b0c0c2', '#849498', '#5e666a', '#36363a'], {
  y: [14 * K, 20 * K], grad: 1.1, start: 0.35,
  paint: [
    mottle3(0.35, 2.5, 21),
    topLight(0.55),
    (p, n) => (n[1] < -0.25 ? { color: '#ced6d6', t: 0.55 } : 0),
  ],
});
const darkHollow = solid(['#1c181a', '#0e0c0e'], { grad: 0 });
const berryMat = solid(['#f84a28', '#d42416', '#9a140e', '#5e0a08'], {
  y: [11 * K, 16.5 * K], grad: 1.15, start: 0.25, paint: [mottle3(0.28, 1.5, 3), topLight(0.7)],
});
const cupMat = solid(['#305236', '#1e3624', '#112015'], { y: [10 * K, 14.5 * K], grad: 1.0 });

const m = model();
const knot = (name, parent, pt) => m.tilt(name, parent, P(...pt), [2, 2, 2], [22, 38, 18], knuckleMat, { inflate: 0.28 });

m.joint('body', null, P(0, 18, 0));

// ---- Sinuous twisting gnarled root-trunk bundle (flares gently into ground roots so ZERO straight stump shows at floor!)
m.taper('trunk_a', 'body', Q([
  [-3.8, 0.5, -2.6], [-2.4, 8.0, -2.0], [-0.8, 16.0, -1.6], [-1.5, 24.0, -0.8], [-0.7, 31.5, -0.5],
]), [4.8, 4.4], [3.6, 3.6], trunkMat, { parts: 6 });
m.taper('trunk_b', 'body', Q([
  [3.6, 0.5, -1.2], [2.4, 8.5, 0.8], [1.4, 16.5, 1.4], [1.8, 24.5, 0.6], [1.0, 31.5, 0.4],
]), [4.6, 4.4], [3.5, 3.4], trunkMat, { parts: 6 });
m.taper('trunk_c', 'body', Q([
  [0.2, 0.5, 3.8], [-0.8, 9.0, 2.6], [0.8, 17.5, 2.2], [-0.4, 25.0, 1.8], [0.2, 31.5, 1.1],
]), [4.6, 4.4], [3.2, 3.0], trunkMat, { parts: 6 });

// ---- 7 Sinuous coiling floor-gripping root-tentacles curving across the ground (including center-front buttress covering the base!)
const roots = [
  ['root_fc', [[0.0, 11.2, -1.8], [-0.6, 5.6, -4.6], [0.8, 1.8, -7.8], [2.4, 0.55, -9.2]]],
  ['root_fl', [[-1.6, 11.0, -1.2], [-4.8, 6.2, -3.2], [-7.4, 2.4, -6.2], [-10.8, 0.65, -7.2], [-12.2, 0.55, -5.8]]],
  ['root_fr', [[1.6, 10.5, -1.2], [5.2, 5.8, -3.6], [7.8, 2.2, -6.6], [10.6, 0.65, -7.8], [11.8, 0.55, -6.2]]],
  ['root_l',  [[-2.0, 12.0, 0.4], [-6.4, 6.8, -0.4], [-9.6, 2.4, 1.6], [-12.6, 0.65, 2.6], [-13.4, 0.55, 4.2]]],
  ['root_r',  [[2.0, 11.5, 0.5], [6.2, 6.4, -0.2], [9.4, 2.2, 1.8], [12.2, 0.65, 2.8], [13.2, 0.55, 4.4]]],
  ['root_bl', [[-1.4, 11.5, 2.0], [-4.4, 6.2, 5.2], [-7.0, 2.2, 8.2], [-9.2, 0.65, 9.8]]],
  ['root_br', [[1.5, 11.0, 2.0], [4.6, 5.8, 5.4], [7.4, 2.1, 8.4], [9.4, 0.65, 10.0]]],
];
roots.forEach(([nm, pts]) => m.taper(nm, 'body', Q(pts), [3.6, 3.5], [0.6, 0.6], trunkMat, { parts: 4, ease: 1.15 }));

// ---- Upper asymmetric twisted split-root crown on 'head' bone (crooked organic root prongs, NOT a symmetric V!)
m.joint('head', 'body', P(0, 31.0, 0.2));
m.taper('head_stem', 'head', Q([[0, 30.0, 0.2], [0.35, 32.8, -0.15], [0.7, 35.4, -0.4]]), [5.0, 4.6], [3.4, 3.3], trunkMat, { parts: 4 });
// Dominant gnarled right-front split root curving out then twisting subtly inward-up to y = 43.0
m.taper('prong_a', 'head', Q([
  [0.8, 34.8, -0.4], [2.4, 37.5, -1.2], [4.4, 40.4, -1.8], [5.0, 43.0, -1.1],
]), [3.1, 2.9], [0.42, 0.42], trunkMat, { parts: 7, ease: 1.15 });
// Shorter crooked opposing left-back root prong curving back-left
m.taper('prong_b', 'head', Q([
  [-0.5, 34.6, 0.4], [-2.6, 36.8, 1.2], [-4.6, 38.8, 2.2], [-5.2, 40.4, 2.8],
]), [2.7, 2.6], [0.4, 0.4], trunkMat, { parts: 6, ease: 1.15 });
// Forward jagged bark splinter along the front cleft
m.taper('prong_c', 'head', Q([
  [-0.2, 33.4, -1.2], [-1.1, 35.8, -2.5], [-0.3, 38.0, -3.1],
]), [1.8, 1.7], [0.35, 0.35], trunkMat, { parts: 4 });

// ---- TENTACLE 0 (Hero Front-Left): Bold, thick fleshy cobra-hook with vivid golden-amber crest hooking DOWN into purple noodles!
m.joint('tent_0', 'body', P(-1.8, 27.2, -1.0));
knot('t0_root', 'tent_0', [-2.5, 27.2, -1.6]);
m.taper('t0_up', 'tent_0', Q([
  [-1.8, 27.2, -1.0], [-6.8, 26.2, -4.0], [-10.8, 27.8, -6.0],
]), [2.9, 2.8], [2.3, 2.3], tentMat, { parts: 4 });
knot('t0_elbow', 'tent_0', [-11.0, 27.9, -6.2]);
// Swelling muscular lower sickle belly curving gracefully out-down-forward and smoothly up to the golden crest!
m.taper('t0_belly', 'tent_0', Q([
  [-11.0, 27.6, -6.3],
  [-11.4, 23.8, -8.8],
  [-8.2,  20.1, -11.3],
  [-4.2,  22.0, -12.4],
  [-1.9,  23.9, -12.6],
]), [2.5, 2.4], [2.9, 2.4], hookMat, { parts: 6, ease: 1.0 });
// Sleek downward-curving golden-rimmed hook beak plunging smoothly right into the purple tentacle-noodles!
m.taper('t0_tip', 'tent_0', Q([
  [-2.0, 23.9, -12.6],
  [-0.5, 22.8, -12.7],
  [-0.5, 20.6, -12.5],
  [-0.95, 19.2, -12.3],
]), [2.75, 2.3], [0.4, 0.4], hookMat, { parts: 5, ease: 1.1 });
// Tangled dusky purple-mauve tentacle-noodles draped right beneath the golden hook tip!
m.taper('noodle_a', 'tent_0', Q([[-0.9, 19.6, -12.3], [-2.2, 18.7, -12.8], [-3.8, 18.2, -12.1], [-4.8, 18.9, -11.2]]), [1.3, 1.1], [0.4, 0.4], noodleMat, { parts: 3 });
m.taper('noodle_b', 'tent_0', Q([[-0.8, 19.4, -12.3], [0.6, 18.5, -12.2], [2.1, 18.7, -11.5], [3.0, 17.9, -10.8]]), [1.25, 1.05], [0.4, 0.4], noodleMat, { parts: 3 });
m.taper('noodle_c', 'tent_0', Q([[-1.1, 19.2, -12.4], [-1.3, 17.9, -13.0], [0.4, 17.6, -12.6]]), [1.15, 0.95], [0.42, 0.42], noodleMat, { parts: 2 });

// ---- TENTACLE 1 (Far-Left): Sweeping jointed ash-slate mantis scythe-blade plunging low on the left!
m.joint('tent_1', 'body', P(-1.8, 21.8, -0.2));
m.taper('t1_up', 'tent_1', Q([
  [-1.8, 21.8, -0.2], [-8.4, 20.2, -2.0], [-14.2, 22.0, -4.0],
]), [3.0, 2.8], [2.2, 2.2], tentMat, { parts: 4 });
knot('t1_joint', 'tent_1', [-14.5, 22.1, -4.2]);
m.taper('t1_blade', 'tent_1', Q([
  [-14.6, 21.8, -4.3],
  [-17.4, 16.5, -5.8],
  [-18.2, 10.6, -6.8],
  [-16.4, 5.0,  -7.6],
]), [2.2, 4.2], [0.35, 0.5], scytheMat, { parts: 6, ease: 1.35, ref: [0.5, 0.1, -0.85] });

// ---- TENTACLE 2 (Lower Front-Left): Serving tentacle cradling a thick seared golden-brown STEAK!
m.joint('tent_2', 'body', P(-1.6, 16.4, -1.0));
m.taper('t2_arm', 'tent_2', Q([
  [-1.6, 16.4, -1.0], [-6.6, 14.4, -5.0], [-10.4, 13.8, -8.8], [-9.8, 14.1, -11.0],
]), [2.8, 2.6], [1.5, 1.35], tentMat, { parts: 4 });
m.taper('t2_g1', 'tent_2', Q([[-10.0, 14.1, -10.8], [-11.4, 15.1, -11.3]]), [0.95, 0.95], [0.32, 0.32], knuckleMat, { parts: 2 });
m.taper('t2_g2', 'tent_2', Q([[-9.6, 14.1, -10.8], [-8.2, 15.1, -11.4]]), [0.95, 0.95], [0.32, 0.32], knuckleMat, { parts: 2 });
m.taper('food_steak', 'tent_2', Q([[-11.8, 15.2, -10.6], [-9.8, 15.35, -11.3], [-7.8, 15.25, -11.9]]), [3.4, 1.9], [2.4, 1.6], steakMat, { parts: 3, ref: [0, 1, 0] });

// ---- TENTACLE 3 (Far-Right): Long S-curving arm ending in pale pink pincer gripping a sculpted PALE FISH (clear of vine!)
m.joint('tent_3', 'body', P(1.8, 27.0, 0.2));
m.taper('t3_arm', 'tent_3', Q([
  [1.8, 27.0, 0.2], [8.2, 24.4, -1.5], [14.0, 26.8, -3.2], [17.4, 28.0, -4.4],
]), [3.0, 2.8], [2.2, 2.2], tentMat, { parts: 4 });
knot('t3_joint', 'tent_3', [17.6, 28.0, -4.5]);
m.taper('t3_fore', 'tent_3', Q([
  [17.7, 27.8, -4.6], [20.2, 24.0, -6.0], [19.6, 19.4, -7.6], [17.2, 16.8, -9.0],
]), [3.2, 2.8], [1.75, 1.55], tentMat, { parts: 4, ease: 1.2 });
// Pale dusty-pink two-pronged crab pincer
m.taper('t3_pinc_u', 'tent_3', Q([[17.2, 17.0, -9.0], [15.5, 18.1, -9.6], [13.9, 17.3, -10.0]]), [1.45, 1.25], [0.35, 0.35], pincerMat, { parts: 2 });
m.taper('t3_pinc_d', 'tent_3', Q([[17.2, 16.6, -9.0], [15.3, 15.5, -9.5], [13.7, 16.1, -9.9]]), [1.55, 1.35], [0.4, 0.4], pincerMat, { parts: 2 });
// Sculpted tapering pale blue-grey fish cleanly separated in open space on the right!
m.taper('fish_body', 'tent_3', Q([
  [12.4, 16.8, -11.0], [13.9, 16.8, -10.2], [15.6, 16.7, -9.3], [16.8, 16.6, -8.6],
]), [2.2, 2.8], [0.55, 0.9], fishMat, { parts: 4, ease: 0.9, ref: [0, 1, 0] });
m.taper('fish_nose', 'tent_3', Q([[12.7, 16.8, -10.8], [11.4, 16.7, -11.6]]), [2.1, 2.6], [0.8, 1.1], fishMat, { parts: 2, ref: [0, 1, 0] });
m.taper('fish_tail_u', 'tent_3', Q([[16.6, 16.7, -8.7], [17.9, 17.8, -7.9]]), [0.5, 1.1], [0.3, 0.35], fishMat, { parts: 2, ref: [0, 1, 0] });
m.taper('fish_tail_d', 'tent_3', Q([[16.6, 16.5, -8.7], [17.8, 15.5, -7.9]]), [0.5, 1.1], [0.3, 0.35], fishMat, { parts: 2, ref: [0, 1, 0] });
m.tilt('fish_eye', 'tent_3', P(12.2, 17.1, -11.15), [1, 1, 1], [0, -28, 0], darkHollow, { inflate: -0.15 });

// ---- TENTACLE 4 (Mid-Right, lifted cleanly higher!): Sinuous fingered tendril holding the ruffled GREEN LEAFY ROSETTE + dangling vine!
m.joint('tent_4', 'body', P(1.8, 22.8, -0.5));
m.taper('t4_arm', 'tent_4', Q([
  [1.8, 22.8, -0.5], [6.4, 22.4, -4.4], [9.2, 23.8, -7.6], [8.6, 22.2, -10.4],
]), [2.5, 2.4], [1.4, 1.35], tentMat, { parts: 4 });
for (const [tag, dx, dz] of [['a', -1.2, -0.5], ['b', 0.2, -1.2], ['c', 1.3, -0.3]]) {
  m.taper('t4_f' + tag, 'tent_4', Q([[8.6, 22.2, -10.4], [8.6 + dx, 22.9, -10.4 + dz]]), [0.8, 0.8], [0.28, 0.28], knuckleMat, { parts: 1 });
}
for (let li = 0; li < 5; li++) {
  const ang = li * 72 + 12;
  const rx = Math.cos(ang * Math.PI / 180), rz = Math.sin(ang * Math.PI / 180);
  m.taper('leaf_o' + li, 'tent_4', Q([
    [8.6, 23.1, -10.6],
    [8.6 + rx * 1.8, 23.5, -10.6 + rz * 1.8],
    [8.6 + rx * 3.2, 24.1 + (li % 2) * 0.35, -10.6 + rz * 3.2],
  ]), [2.1, 0.6], [0.32, 0.28], leafMat, { parts: 2, ref: [0, 1, 0] });
}
for (let li = 0; li < 3; li++) {
  const ang = li * 120 + 45;
  const rx = Math.cos(ang * Math.PI / 180), rz = Math.sin(ang * Math.PI / 180);
  m.taper('leaf_i' + li, 'tent_4', Q([
    [8.6, 23.5, -10.6],
    [8.6 + rx * 1.45, 25.3, -10.6 + rz * 1.45],
  ]), [1.4, 0.6], [0.3, 0.28], leafMat, { parts: 1, ref: [0, 1, 0] });
}
// Delicate vine & pointed leaf hanging cleanly in open space right between the berry cup and the fish!
m.taper('leaf_vine', 'tent_4', Q([[8.6, 23.0, -11.0], [8.7, 20.4, -11.3], [8.6, 18.0, -11.2]]), [0.42, 0.42], [0.32, 0.32], leafMat, { parts: 2 });
m.taper('leaf_drop', 'tent_4', Q([[8.6, 18.2, -11.2], [8.6, 16.5, -11.2]]), [1.15, 0.45], [0.22, 0.3], leafMat, { parts: 2 });

// ---- TENTACLE 5 (Lower Front-Right): Curling tendril holding dark-green leaf cup heaped with distinct glossy RED BERRIES!
m.joint('tent_5', 'body', P(1.2, 15.2, 0.4));
m.taper('t5_arm', 'tent_5', Q([
  [1.2, 15.2, 0.4], [5.0, 12.6, -5.6], [5.2, 11.8, -10.2], [3.6, 12.6, -12.4],
]), [2.6, 2.5], [1.45, 1.35], tentMat, { parts: 4 });
// Compact tapered green leaf cup + distinct domed cluster of 6 glossy crimson berries!
m.tilt('berry_cup', 'tent_5', P(3.6, 13.3, -12.6), [3, 2, 3], [6, -15, 0], cupMat, { inflate: 0.25 });
const berries = [
  [0.0,  2.05, 0.0],   // tall center crown berry
  [-1.05, 1.35, -0.55],
  [1.05,  1.35, -0.5],
  [-0.85, 1.35, 0.85],
  [0.9,   1.35, 0.8],
  [0.0,   1.45, -1.1],
];
berries.forEach(([bx, by, bz], bi) => {
  m.tilt('berry_' + bi, 'tent_5', P(3.6 + bx, 13.3 + by, -12.6 + bz), [2, 2, 2], [bi * 25, bi * 35, bi * 16], berryMat, { inflate: -0.35 });
});

// ---- TENTACLE 6 (Upper-Left Coiled C-Arch) & TENTACLE 7 (Upper Back-Right Balancing Root-Arm)
m.joint('tent_6', 'body', P(-1.8, 31.4, 0.4));
knot('t6_root', 'tent_6', [-2.5, 31.6, 0.5]);
m.taper('t6_arch', 'tent_6', Q([
  [-1.8, 31.4, 0.4], [-8.0, 30.8, 1.6], [-11.0, 34.0, 2.2], [-8.6, 36.8, 1.5],
]), [3.0, 2.8], [0.9, 0.9], tentMat, { parts: 4 });

m.joint('tent_7', 'body', P(1.6, 30.8, 1.4));
m.taper('t7_arch', 'tent_7', Q([
  [1.6, 30.8, 1.4], [7.4, 32.8, 4.4], [11.2, 31.5, 6.8], [9.6, 26.2, 7.8],
]), [3.0, 2.8], [0.65, 0.65], tentMat, { parts: 4 });

module.exports = { chef: m.done() };
