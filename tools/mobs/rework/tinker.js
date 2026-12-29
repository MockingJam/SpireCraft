// Tinkerer (STS2 event NPC) - rebuilt from the STS2 painting (tinker.png), 2026-12-29.
// Features from the painting (strongest first), built at 34 px base height * K (1.45):
//   1. Huge bulky backpack rising high above the head: rounded dark maroon-red leather/tank body with brass bands and
//      rear gauge, topped by a wide arched carapace of overlapping dark blue-grey armoured metal plates, rounded leather
//      holsters holding a green glass flask (x < 0, elbow level) and muted teal flask (x > 0, rear), thick arching
//      blue-grey and purple hoses, and a dark brown rolled bedroll strapped underneath.
//   2. Orange-brown scaly reptilian head with a smooth elongated grinning snout, subtle nostrils, gleaming smile teeth,
//      and two separate octagonal silver-grey goggles framing glowing bright-yellow lenses with crisp dark spirals.
//   3. Lush layered mane of thin smooth overlapping curled ribbon/petal tabs framing the crown, sides and nape in five
//      vivid colours: teal, magenta-pink, leaf green, golden yellow, and cobalt blue, over a tucked dark slate nape braid.
//   4. Cheerful posture: left arm (x < 0) bent tightly up with scaly fingers wrapped around the brown shoulder strap;
//      right arm (x > 0) raised high waving with a rolled cuff sleeve, slender scaly forearm, and 4 spread clawed fingers.
//   5. Slender pale cool blue-grey lab coat with crisp wide turned-up open V-collar, tightly cinched dark belt with a
//      closed square gold buckle and snug steel-blue hip pouch on x < 0, flowing into a long narrow split indigo-grey skirt.
//   6. Dark charcoal trousers, trim brown travelling boots, and a smoothly tapering striped lizard tail peeking behind.
// Bones the animation moves: body, head, arm_l, arm_r, leg_l, leg_r, tail, tail_1.
const { model, solid, stripe3, fade3, mottle3, topLight } = require('../sculpt');

const K = 1.45;
const P = (x, y, z = 0) => [x * K, y * K, z * K];
const Q = pts => pts.map(q => P(...q));
const k = v => (Array.isArray(v) ? v.map(q => q * K) : v * K);
const R = v => Math.max(1, Math.round(v * K));

// ---- materials sampled from tinker.png (lit -> mid -> shaded)
const skin = solid(['#e8a852', '#d4863c', '#b4622b', '#8e4520', '#682f16'], {
  y: [16 * K, 33 * K], grad: 1.25, start: 0.5,
  paint: [
    mottle3(0.35, 4, 3),
    stripe3('#8e461f', { at: p => p[1] * 0.85 + p[0] * 0.3, period: 2.6, width: 0.45, soft: 0.35, amount: 0.32 }),
    stripe3('#f0ba64', { at: p => p[1] * 0.85 - p[0] * 0.3, period: 2.6, width: 0.35, soft: 0.3, amount: 0.22 }),
  ],
});
const tailSkin = solid(['#cc7f3a', '#a85a28', '#803d1c', '#582612'], {
  y: [4 * K, 14 * K], grad: 1.1, start: 0.65,
  paint: [mottle3(0.35, 3, 7), stripe3('#4b2010', { at: p => p[2] + p[0] * 0.5, period: 2.5, width: 0.8, soft: 0.35, amount: 0.65 })],
});
const mouthDark = solid(['#4c161c', '#330d12', '#1d060a'], { grad: 0.5 });
const teeth = solid(['#f8f0dc', '#e5dac0', '#c7ba9c'], { grad: 0.35, start: 0.2 });
const goggleRim = solid(['#c0ceda', '#9baab8', '#758594', '#52606e'], {
  y: [24 * K, 30 * K], grad: 1.0, start: 0.4, paint: [mottle3(0.22, 3, 4), topLight(0.55)],
});
const goggleLens = solid(['#fff44a', '#f2da22', '#dfc214'], { glow: true, grad: 0.2, start: 0.15 });

// Crisp 6x6 hypnotic spiral with bright yellow perimeter and rounded octagonal corners masked off!
const SPIRAL_6 = [
  '.YYYY.',
  'YYDDYY',
  'YDYYDY',
  'YDYDYY',
  'YYDYYY',
  '.YYYY.',
];
const lensMask = (f, x, y, w, h) => {
  if (f === 'north' || f === 'south') return !((x === 0 || x === w - 1) && (y === 0 || y === h - 1));
  if (f === 'up' || f === 'down') return x > 0 && x < w - 1;
  return y > 0 && y < h - 1;
};
const spiralFace = mirrorX => (x, y, w, h) => {
  const gx = Math.floor((mirrorX ? (w - 1 - x) : x) * 6 / w);
  const gy = Math.floor(y * 6 / h);
  const ch = SPIRAL_6[Math.max(0, Math.min(5, gy))][Math.max(0, Math.min(5, gx))];
  if (ch === 'D') return '#766008';
  return null;
};

// Subtle warm nostrils on smooth snout tip
const snoutDetail = (x, y, w, h) => {
  if (y === 0 && (x === 1 || x === w - 2)) return '#9a4c22';
  return null;
};

// Five vivid hair/mane colours + dark slate backing
const hairMat = (ramp, seed) => solid(ramp, {
  y: [23 * K, 31 * K], grad: 1.15, start: 0.5,
  paint: [mottle3(0.28, 3, seed), topLight(0.4)],
});
const hTeal = hairMat(['#58b8c4', '#3d98a6', '#28707d', '#1a4c56'], 11);
const hPink = hairMat(['#d84b8e', '#b4316f', '#892053', '#5c1438'], 12);
const hGreen = hairMat(['#6cb84e', '#4d9635', '#347022', '#224c16'], 13);
const hGold = hairMat(['#e6c244', '#c49e2d', '#96761e', '#685014'], 14);
const hBlue = hairMat(['#5a88c2', '#40689c', '#2c4c76', '#1e3454'], 15);
const hairBase = solid(['#485266', '#353e50', '#252c3b', '#191e29'], { y: [22 * K, 30 * K], grad: 1.3, paint: mottle3(0.35, 4, 16) });

// Clothing materials
const coatTop = solid(['#bfc6d5', '#a1a9b9', '#828a9e', '#636a7e', '#494e62'], {
  y: [15 * K, 24 * K], grad: 1.45, start: 0.45,
  paint: [mottle3(0.32, 5, 21), topLight(0.35), fade3('#575d73', { at: p => p[2], from: -1 * K, to: 3 * K, amount: 0.42 })],
});
const collarMat = solid(['#d2d8e6', '#b4bccd', '#949cb0', '#70778c'], {
  y: [20 * K, 25 * K], grad: 1.2, start: 0.35, paint: [mottle3(0.25, 4, 29), topLight(0.45)],
});
const coatSkirt = solid(['#797d96', '#61647d', '#4a4d66', '#373950', '#26283a'], {
  y: [2 * K, 16 * K], grad: 1.4, start: 0.55,
  paint: [
    mottle3(0.38, 6, 22),
    stripe3('#282a3e', { at: p => Math.atan2(p[0], -p[2]) * 180 / Math.PI, period: 28, width: 4.5, soft: 5, amount: 0.52 }),
  ],
});
const pants = solid(['#303446', '#212433', '#161824'], { y: [1 * K, 15 * K], grad: 1.2, paint: mottle3(0.3, 4, 23) });
const beltMat = solid(['#3e4356', '#2c3040', '#1e212e'], { y: [14 * K, 17 * K], grad: 1.0 });
const gold = solid(['#f2c856', '#d2a036', '#9e7220'], { y: [14 * K, 27 * K], grad: 1.0, start: 0.35 });
const pouchMat = solid(['#7e92aa', '#62758d', '#48576b', '#333e4e'], { y: [13 * K, 17 * K], grad: 1.2, start: 0.4, paint: [mottle3(0.3, 3, 24), topLight(0.45)] });
const leather = solid(['#8a5736', '#6c4126', '#512f1a', '#392012'], { y: [0, 26 * K], grad: 1.25, start: 0.55, paint: mottle3(0.42, 4, 25) });
const bootMat = solid(['#644232', '#4c3124', '#382219', '#25150f'], { y: [0, 5 * K], grad: 1.2, start: 0.5, paint: mottle3(0.35, 3, 27) });
const bedroll = solid(['#5a4236', '#463228', '#33231c'], { y: [10 * K, 16 * K], grad: 1.2, paint: [mottle3(0.45, 4, 26), stripe3('#2d1e18', { at: p => p[0], period: 3.5, width: 0.8, soft: 0.5, amount: 0.5 })] });

// Backpack materials
const packRed = solid(['#80343a', '#66252b', '#4e1a20', '#381217'], {
  y: [14 * K, 29 * K], grad: 1.35, start: 0.55, paint: [mottle3(0.48, 5, 31), topLight(0.3)],
});
const packMetal = solid(['#667382', '#515c69', '#3d4753', '#2c343d', '#1f252e'], {
  y: [26 * K, 35 * K], grad: 1.35, start: 0.45,
  paint: [mottle3(0.4, 5, 32), topLight(0.5), stripe3('#262d36', { at: p => p[2] * 0.85 - p[0] * 0.25, period: 4.8, width: 0.65, soft: 0.4, amount: 0.45 })],
});
const flaskGreen = solid(['#74ce4f', '#50a834', '#347d21', '#215414'], {
  y: [15 * K, 22 * K], grad: 1.0, start: 0.35,
  paint: [mottle3(0.28, 3, 33), topLight(0.35), stripe3('#a2ec7c', { at: p => p[0] + p[2] * 0.5, period: 10, width: 0.7, soft: 0.4, amount: 0.45 })],
});
const flaskTeal = solid(['#44a8a2', '#2d8480', '#1e6260', '#134240'], {
  y: [15 * K, 22 * K], grad: 1.1, start: 0.45, paint: [mottle3(0.3, 3, 34), topLight(0.3)],
});
const cork = solid(['#b05a3e', '#88422c', '#622d1c'], { y: [19 * K, 23 * K], grad: 1.0 });
const hoseGrey = solid(['#72859c', '#58687c', '#404e5e', '#2d3744'], { y: [15 * K, 29 * K], grad: 1.15, start: 0.45, paint: mottle3(0.3, 4, 35) });
const hosePurple = solid(['#9a54a0', '#793d80', '#5a2960', '#3d1a42'], { y: [14 * K, 28 * K], grad: 1.15, start: 0.45, paint: mottle3(0.3, 4, 36) });

const m = model();

// ==================== BODY (pivot at waist) ====================
m.joint('body', null, P(0, 15.8, 0));

// Slender tapered upper coat torso
m.box('body', P(-2.9, 15.8, -2.0), [R(5.8), R(6.4), R(4.0)], coatTop);
m.box('body', P(-3.5, 19.6, -2.2), [R(7.0), R(2.7), R(4.4)], coatTop);
// Crisp open V-neck lab-coat collar
m.box('body', P(-1.5, 20.6, -2.25), [R(3.0), R(1.8), R(1.0)], beltMat);
m.tilt('lapel_l', 'body', P(-2.3, 22.15, -2.05), [R(2.9), R(2.7), R(1.1)], [-18, 30, -28], collarMat);
m.tilt('lapel_r', 'body', P(2.3, 22.15, -2.05), [R(2.9), R(2.7), R(1.1)], [-18, -30, 28], collarMat);
m.tilt('collar_bl', 'body', P(-1.8, 23.0, 1.3), [R(3.1), R(2.7), R(1.1)], [20, -18, -14], collarMat);
m.tilt('collar_br', 'body', P(1.8, 23.0, 1.3), [R(3.1), R(2.7), R(1.1)], [20, 18, 14], collarMat);
m.tilt('coat_fold', 'body', P(0.75, 18.8, -2.25), [R(3.4), R(5.4), R(0.8)], [0, 0, -11], coatTop);

// Cinched dark waist belt, closed rectangular gold buckle, snug steel-blue hip pouch on x < 0
m.box('body', P(-3.2, 15.1, -2.4), [R(6.4), R(1.4), R(4.8)], beltMat);
m.box('body', P(-1.15, 14.75, -2.85), [R(2.3), R(2.05), R(0.9)], gold);
m.box('body', P(-0.55, 15.3, -3.05), [R(1.1), R(0.95), R(0.7)], beltMat);
m.tilt('hip_pouch', 'body', P(-2.45, 14.7, -2.55), [R(2.1), R(1.9), R(1.35)], [8, 26, -12], pouchMat);
m.tilt('pouch_flap', 'body', P(-2.5, 15.25, -2.88), [R(2.0), R(0.85), R(0.85)], [18, 26, -12], pouchMat);

// Trim brown leather backpack straps over chest/shoulders
m.bar('strap_fl', 'body', P(-2.65, 15.8, -2.35), P(-2.45, 22.4, -2.15), [R(0.95), R(0.65)], leather);
m.bar('strap_fr', 'body', P(2.65, 15.8, -2.35), P(2.45, 22.4, -2.15), [R(0.95), R(0.65)], leather);
m.bar('strap_tl', 'body', P(-2.45, 22.4, -2.0), P(-2.8, 22.6, 2.3), [R(0.95), R(0.65)], leather, { ref: [0, 1, 0] });
m.bar('strap_tr', 'body', P(2.45, 22.4, -2.0), P(2.8, 22.6, 2.3), [R(0.95), R(0.65)], leather, { ref: [0, 1, 0] });

// Long slender split coat skirt
m.box('body', P(-2.4, 4.8, -1.7), [R(4.8), R(10.5), R(3.4)], pants);
const skirtPanels = [
  ['sk_fl', -1.5, -2.1, -2.3, -3.0, 4.2, 3.2, [-0.28, 0, -1]],
  ['sk_fr', 1.5, -2.1, 2.3, -3.0, 2.5, 3.2, [0.28, 0, -1]],
  ['sk_sl', -2.9, -0.5, -3.9, -0.6, 3.6, 3.5, [-1, 0, -0.18]],
  ['sk_sr', 2.9, -0.5, 3.9, -0.6, 3.2, 3.5, [1, 0, -0.18]],
  ['sk_bl', -2.5, 1.5, -3.4, 2.6, 3.8, 3.5, [-0.72, 0, 0.7]],
  ['sk_br', 2.5, 1.5, 3.4, 2.6, 3.3, 3.5, [0.72, 0, 0.7]],
  ['sk_b1', -1.0, 2.1, -1.3, 3.2, 3.0, 3.2, [-0.22, 0, 1]],
  ['sk_b2', 1.0, 2.1, 1.3, 3.2, 3.5, 3.2, [0.22, 0, 1]],
];
const ragMask = seed => (f, x, y, w, h) => {
  if (f === 'up') return false;
  const n = ((x * 5 + seed * 3) % 4);
  return y >= (n === 0 ? 2 : n === 2 ? 1 : 0);
};
for (const [nm, tx, tz, bx, bz, by, w, ref] of skirtPanels) {
  m.bar(nm, 'body', P(tx, 15.4, tz), P(bx, by, bz), [R(w), 1], coatSkirt, { ref, mask: ragMask(nm.charCodeAt(4)) });
}

// ==================== MASSIVE ROUNDED BACKPACK + ARMOURED DOME ====================
m.box('body', P(-4.8, 15.2, 2.0), [R(9.6), R(12.6), R(6.4)], packRed);
m.box('body', P(-5.7, 16.4, 2.8), [R(11.4), R(10.2), R(4.8)], packRed);
m.box('body', P(-3.9, 14.3, 2.6), [R(7.8), R(14.2), R(5.4)], packRed);
m.box('body', P(-3.8, 16.0, 7.6), [R(7.6), R(10.8), R(1.4)], packRed);
m.bar('pack_rib_l', 'body', P(-5.3, 15.8, 3.4), P(-5.3, 27.2, 3.4), [R(1.3), R(1.5)], leather);
m.bar('pack_rib_r', 'body', P(5.3, 15.8, 3.4), P(5.3, 27.2, 3.4), [R(1.3), R(1.5)], leather);
m.box('body', P(-4.6, 23.6, 8.2), [R(9.2), R(1.2), R(1.0)], leather);
m.box('body', P(-4.6, 17.6, 8.2), [R(9.2), R(1.2), R(1.0)], leather);
m.box('body', P(-1.4, 19.6, 8.6), [R(2.8), R(2.8), R(0.9)], gold);
m.box('body', P(-0.8, 20.2, 9.1), [R(1.6), R(1.6), R(0.6)], packMetal);

// Arched segmented dark blue-grey armoured carapace dome rising high above the head (y = 27.2..34.0)
m.box('body', P(-4.5, 27.0, 2.5), [R(9.0), R(4.2), R(5.8)], packMetal);
m.tilt('dome_f', 'body', P(-0.8, 31.0, 2.7), [R(7.4), R(2.4), R(3.4)], [-34, 0, 12], packMetal);
m.tilt('dome_t', 'body', P(-0.5, 32.5, 5.2), [R(7.8), R(2.3), R(4.6)], [-10, 0, 10], packMetal);
m.tilt('dome_b', 'body', P(-0.2, 31.2, 7.9), [R(7.4), R(2.5), R(3.4)], [26, 0, 6], packMetal);
m.tilt('dome_l1', 'body', P(-4.4, 31.3, 4.9), [R(3.8), R(2.3), R(5.4)], [-8, 8, 32], packMetal);
m.tilt('dome_l2', 'body', P(-6.1, 29.4, 4.3), [R(3.3), R(2.3), R(4.6)], [-4, 12, 52], packMetal);
m.tilt('dome_l3', 'body', P(-4.0, 29.6, 7.6), [R(3.5), R(2.8), R(2.8)], [22, 16, 28], packMetal);
m.tilt('dome_r1', 'body', P(4.1, 31.0, 5.0), [R(3.6), R(2.3), R(5.2)], [-8, -8, -30], packMetal);
m.tilt('dome_r2', 'body', P(5.5, 29.1, 4.6), [R(2.9), R(2.2), R(4.2)], [-4, -12, -50], packMetal);

// Rolled dark brown bedroll strapped underneath the pack
m.tilt('roll_mid', 'body', P(-1.2, 12.8, 5.8), [R(9.2), R(3.2), R(3.2)], [0, 0, 10], bedroll);
m.tilt('roll_l', 'body', P(-5.6, 12.0, 5.0), [R(2.4), R(2.9), R(2.9)], [0, 14, 12], bedroll);
m.tilt('roll_r', 'body', P(3.2, 13.5, 6.0), [R(2.2), R(2.9), R(2.9)], [0, -10, 8], bedroll);

// Left side (x < 0): rounded brown holster + green glass flask + tall red cork + arching grey & purple hoses
m.box('body', P(-8.4, 15.2, 1.4), [R(2.9), R(2.4), R(2.9)], leather);
m.box('body', P(-8.65, 15.4, 1.7), [R(3.4), R(2.0), R(2.3)], leather);
m.box('body', P(-8.2, 17.4, 1.65), [R(2.5), R(3.3), R(2.5)], flaskGreen);
m.box('body', P(-8.4, 17.7, 1.9), [R(2.9), R(2.7), R(2.0)], flaskGreen);
m.box('body', P(-7.75, 20.5, 2.1), [R(1.6), R(0.8), R(1.6)], flaskGreen);
m.box('body', P(-7.65, 21.1, 2.2), [R(1.4), R(1.0), R(1.4)], cork);
m.taper('hose_gl', 'body', Q([
  [-6.95, 21.9, 2.9], [-6.8, 24.1, 2.3], [-5.8, 26.4, 2.4], [-4.8, 28.2, 3.2], [-4.0, 28.8, 4.4],
]), k(0.95), k(1.05), hoseGrey, { parts: 6 });
m.taper('hose_g2', 'body', Q([
  [-7.2, 22.6, 3.8], [-8.9, 24.6, 4.3], [-8.5, 26.9, 4.8], [-6.4, 28.0, 5.2], [-5.0, 27.4, 5.4],
]), k(1.05), k(1.0), hoseGrey, { parts: 5 });
m.taper('hose_pl', 'body', Q([
  [-8.0, 16.6, 3.8], [-10.0, 18.8, 4.6], [-10.2, 22.2, 5.0], [-8.8, 25.2, 4.8], [-6.4, 27.0, 4.6],
]), k(1.0), k(1.0), hosePurple, { parts: 6 });

// Right side (x > 0): tucked further behind waist
m.box('body', P(4.4, 15.2, 3.6), [R(2.9), R(2.2), R(2.9)], leather);
m.box('body', P(4.7, 17.2, 3.9), [R(2.3), R(3.1), R(2.3)], flaskTeal);
m.box('body', P(5.15, 20.1, 4.35), [R(1.4), R(0.8), R(1.4)], cork);
m.taper('hose_pr', 'body', Q([
  [5.85, 20.8, 5.0], [7.0, 23.6, 5.4], [6.6, 26.2, 5.4], [4.8, 27.8, 5.4],
]), k(0.9), k(0.95), hosePurple, { parts: 5 });
m.taper('hose_gr', 'body', Q([
  [5.4, 17.2, 6.2], [6.6, 20.4, 7.0], [5.4, 24.2, 7.4], [3.8, 26.8, 7.5],
]), k(0.9), k(0.9), hoseGrey, { parts: 4 });

// ==================== HEAD, GRINNING SNOUT, OCTAGONAL SPIRAL GOGGLES, SMOOTH PETAL MANE ====================
m.joint('head', 'body', P(0, 22.9, -0.2));

// Slender scaly reptilian neck
m.taper('neck', 'head', Q([[0, 22.0, -0.2], [0, 23.7, -0.5], [0, 25.1, -0.6]]), k([2.4, 2.5]), k([2.1, 2.3]), skin, { parts: 3 });

// Rounded reptilian skull & broad smiling cheeks
m.box('head', P(-2.3, 24.5, -2.8), [R(4.6), R(4.1), R(5.0)], skin);
m.box('head', P(-2.8, 25.0, -2.1), [R(5.6), R(3.1), R(3.8)], skin);
m.tilt('cheek_l', 'head', P(-2.3, 25.0, -3.15), [R(1.6), R(1.7), R(2.2)], [4, 20, 12], skin);
m.tilt('cheek_r', 'head', P(2.3, 25.0, -3.15), [R(1.6), R(1.7), R(2.2)], [4, -20, -12], skin);

// Smooth elongated grinning lizard snout with clearly visible smiling white teeth & subtle nostrils
m.box('head', P(-1.85, 25.05, -5.6), [R(3.7), R(1.15), R(3.1)], skin);
m.box('head', P(-1.35, 25.15, -6.15), [R(2.7), R(1.0), R(1.2)], skin, { detail: { north: snoutDetail } });
m.box('head', P(-1.75, 24.35, -5.4), [R(3.5), R(0.85), R(2.5)], mouthDark); // recessed smile shadow
m.box('head', P(-1.35, 24.68, -5.62), [R(2.7), R(0.5), R(0.85)], teeth);     // gleaming cheerful smile teeth!
m.tilt('jaw_low', 'head', P(0, 24.15, -4.25), [R(3.1), R(0.85), R(2.9)], [7, 0, 0], skin);
m.tilt('chin', 'head', P(0, 23.9, -3.25), [R(2.4), R(0.75), R(1.7)], [15, 0, 0], skin);

// TWO SEPARATE octagonal silver-grey goggles with bold 8-sided silver rim & PROUD glowing 6x6 spiral lenses!
const goggle = side => {
  const s = side < 0 ? -1 : 1, nm = side < 0 ? 'gl' : 'gr';
  const cx = s * 2.24, cy = 27.25, ry = -s * 16;
  // silver octagonal housing: depth 2, inflate +0.22 -> half-depth 1.22, front at -3.65*K - 1.22 = -6.51
  m.tilt(nm + '_h', 'head', P(cx, cy, -3.65), [6, 4, 2], [-6, ry, 0], goggleRim, { inflate: 0.22 });
  m.tilt(nm + '_v', 'head', P(cx, cy, -3.65), [4, 6, 2], [-6, ry, 0], goggleRim, { inflate: 0.22 });
  // glowing 6x6 yellow spiral lens: depth 1, inflate -0.40 -> half-depth 0.10, front at -4.56*K - 0.10 = -6.71 (0.20 px proud!)
  m.tilt(nm + '_lens', 'head', P(cx, cy, -4.56), [6, 6, 1], [-6, ry, 0], goggleLens, {
    inflate: -0.4,
    mask: lensMask,
    detail: { north: spiralFace(s > 0) },
  });
};
goggle(-1);
goggle(1);
// neat goggle bridge & leather strap
m.box('head', P(-0.6, 26.9, -4.1), [R(1.2), R(0.9), R(0.95)], goggleRim);
m.box('head', P(-3.0, 26.7, -2.8), [R(6.0), R(0.9), R(4.6)], leather);

// Tucked dark hair crown core + braided nape cascade
m.box('head', P(-2.3, 26.1, -1.1), [R(4.6), R(2.8), R(3.3)], hairBase);
m.taper('nape_braid', 'head', Q([[-1.8, 25.8, 1.5], [-2.2, 24.0, 1.9], [-1.9, 22.2, 1.7]]), k([2.0, 1.7]), k([1.4, 1.2]), hairBase, { parts: 3 });

// Lush smooth layered colourful mane of thin curled ribbon/petal tabs framing the head (NO jagged mask!)
const petals = [
  // Row 1: inner crown peeking right above & around the goggles
  [-2.7, 27.9, -1.8, [20, 28, 42], hTeal, [3, 3, 1]],
  [-1.3, 29.2, -2.0, [28, 10, 16], hPink, [3, 3, 1]],
  [0.2, 29.5, -1.9, [30, -4, -6], hGold, [3, 3, 1]],
  [1.6, 29.0, -1.6, [26, -18, -26], hBlue, [3, 3, 1]],
  [2.7, 28.0, -1.1, [18, -34, -44], hGreen, [3, 3, 1]],
  // Row 2: lush mid arch sweeping broadly across top & left like the painting
  [-3.8, 27.1, -0.7, [12, 48, 56], hGreen, [3, 4, 1]],
  [-3.4, 28.8, -0.5, [16, 32, 36], hBlue, [3, 4, 1]],
  [-2.0, 30.0, -0.5, [20, 16, 18], hGreen, [3, 4, 1]],
  [-0.2, 30.4, -0.4, [18, 0, 2], hTeal, [3, 4, 1]],
  [1.4, 29.9, -0.3, [20, -16, -18], hPink, [3, 4, 1]],
  [2.8, 28.8, 0.0, [16, -36, -40], hGold, [3, 4, 1]],
  [3.4, 27.3, 0.3, [10, -54, -58], hTeal, [3, 3, 1]],
  // Row 3: side & lower temple/nape curls framing cheeks
  [-3.6, 25.7, 0.15, [2, 60, 68], hGold, [3, 3, 1]],
  [-3.5, 24.5, 0.85, [-4, 56, 60], hGreen, [3, 3, 1]],
  [-3.9, 27.7, 0.75, [0, 64, 48], hPink, [3, 4, 1]],
  [-3.3, 26.0, 1.7, [-12, 50, 38], hBlue, [3, 3, 1]],
  [-2.9, 24.2, 1.7, [-16, 42, 32], hTeal, [3, 3, 1]],
  [3.3, 25.8, 0.9, [-2, -60, -64], hBlue, [3, 3, 1]],
  [2.9, 26.9, 1.6, [-12, -48, -42], hGreen, [3, 3, 1]],
  // Row 4: rear dome petals
  [-2.4, 29.7, 1.1, [-18, 24, 24], hPink, [3, 4, 1]],
  [-0.5, 30.1, 1.3, [-22, 4, 4], hBlue, [3, 4, 1]],
  [1.4, 29.6, 1.2, [-20, -16, -18], hGreen, [3, 4, 1]],
  [-2.3, 27.9, 2.2, [-30, 26, 16], hTeal, [3, 4, 1]],
  [-0.3, 28.2, 2.5, [-34, 0, 0], hGold, [3, 4, 1]],
  [1.7, 27.8, 2.1, [-30, -24, -18], hPink, [3, 4, 1]],
];
petals.forEach(([x, y, z, rot, mat, sz], i) => {
  m.tilt('hair_' + i, 'head', P(x, y, z), sz, rot, mat, { inflate: -0.18 });
});

// ==================== ARMS & HANDS ====================
// Left arm (x < 0): elbow tucked down, scaly hand & 4 fingers wrapped cleanly around the brown strap!
m.joint('arm_l', 'body', P(-3.7, 21.4, -0.2));
m.taper('slv_l', 'arm_l', Q([[-3.4, 21.4, -0.2], [-4.5, 19.3, -0.4], [-5.0, 17.5, -0.5]]), k([2.3, 2.4]), k([2.2, 2.3]), coatTop, { parts: 3 });
m.taper('arm_l_fore', 'arm_l', Q([[-4.9, 17.4, -0.5], [-4.2, 18.8, -1.7], [-3.15, 20.1, -2.35]]), k([1.85, 1.85]), k([1.5, 1.4]), skin, { parts: 3 });
m.tilt('hand_l', 'arm_l', P(-2.85, 20.55, -2.55), [R(1.65), R(1.85), R(1.3)], [-8, 14, -18], skin);
for (let i = 0; i < 4; i++) {
  const fy = 21.15 - i * 0.38;
  m.tilt('fl_' + i, 'arm_l', P(-2.4, fy, -2.75), [R(1.2), 1, R(0.95)], [0, 10, -4], skin, { inflate: -0.18 });
}

// Right arm (x > 0): rolled cuffed sleeve + slender scaly forearm waving cheerfully with 4 spread clawed fingers!
m.joint('arm_r', 'body', P(3.7, 21.4, -0.2));
m.taper('slv_r', 'arm_r', Q([[3.3, 21.3, -0.2], [5.0, 22.3, -0.5], [6.2, 23.8, -0.8]]), k([2.2, 2.3]), k([2.55, 2.45]), coatTop, { parts: 3 });
m.taper('arm_r_fore', 'arm_r', Q([[5.9, 23.6, -0.8], [7.2, 25.8, -1.1], [8.2, 28.0, -1.3]]), k([1.75, 1.75]), k([1.35, 1.25]), skin, { parts: 3 });
m.tilt('palm_r', 'arm_r', P(8.5, 28.95, -1.35), [R(2.1), R(2.0), R(1.0)], [-8, -14, -18], skin);
m.taper('thumb_r', 'arm_r', Q([[7.6, 28.9, -1.45], [6.8, 29.9, -1.6], [6.7, 31.1, -1.8]]), 1.05, 0.3, skin, { parts: 2 });
m.taper('fin_r0', 'arm_r', Q([[8.2, 29.7, -1.4], [8.5, 31.1, -1.6], [9.0, 32.3, -1.9]]), 1.0, 0.28, skin, { parts: 2 });
m.taper('fin_r1', 'arm_r', Q([[8.95, 29.55, -1.3], [9.85, 30.7, -1.5], [10.8, 31.5, -1.8]]), 1.0, 0.28, skin, { parts: 2 });
m.taper('fin_r2', 'arm_r', Q([[9.4, 28.85, -1.2], [10.4, 29.5, -1.35], [11.3, 29.85, -1.55]]), 0.95, 0.26, skin, { parts: 2 });

// ==================== LEGS & TRIM BOOTS ====================
for (const [nm, x] of [['leg_l', -1.5], ['leg_r', 1.5]]) {
  m.joint(nm, 'body', P(x, 12.2, 0));
  m.taper(nm + '_leg', nm, Q([[x, 12.2, 0], [x * 1.06, 7.0, 0.1], [x * 1.08, 1.6, 0.15]]), k([2.1, 2.2]), k([1.5, 1.65]), pants, { parts: 3 });
  m.box(nm, P(x * 1.08 - 0.9, 0, -1.0), [R(1.8), R(3.0), R(2.1)], bootMat);
  m.box(nm, P(x * 1.08 - 0.8, 0, -2.2), [R(1.6), R(1.4), R(1.5)], bootMat);
}

// ==================== SMOOTH TAPERED LIZARD TAIL ====================
m.joint('tail', 'body', P(0.2, 10.6, 2.2));
m.taper('tail_a', 'tail', Q([[0.2, 10.6, 2.2], [1.8, 9.6, 3.8], [4.0, 9.3, 4.7]]), k(1.8), k(1.25), tailSkin, { parts: 3 });
m.joint('tail_1', 'tail', P(4.0, 9.3, 4.7));
m.taper('tail_b', 'tail_1', Q([[3.9, 9.3, 4.7], [6.2, 9.9, 4.5], [7.8, 11.1, 3.8]]), k(1.25), 0.35, tailSkin, { parts: 3 });

module.exports = { tinker: m.done() };
