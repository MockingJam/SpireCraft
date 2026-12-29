// Repy (STS2 event NPC) - rebuilt from the STS2 painting (repy.png), 2026-12-29.
// Features from the painting (strongest first), built at ~30 px base height * K (1.45), staying well within
// 15 x 15 px seen from above (in-game <= 0.86 x 0.84 blocks so he fits cleanly inside a 1-block-wide cage):
//   1. Two big CIRCULAR glowing yellow-green eyes (5x5 rounded discs) framed by thin dark octagonal spectacles under
//      a scruffy furrowed brow, peering over the curled upper edge of a parchment scroll.
//   2. Rounded scruffy olive-grey-brown furry head with swept crown tufts, shaggy downward-flaring cheek ruff, cute
//      blunt tawny nose, and two long pointed furry ears sweeping up and outward.
//   3. Two distinct unrolled parchment scrolls: a shorter chest sheet held right below his nose curling forward at its
//      bottom lip, and a VERY LONG unrolled scroll sweeping from his lap down to the ground with a dark slate backing
//      fold, painted with faded charcoal arcane arches, a stylized flame sigil, and bottom rune notes.
//   4. Small pale olive-tan hands: left hand (x < 0) curled visibly OVER the top-left edge of the chest scroll, right
//      hand (x > 0) curved delicately beside the open book and scroll edge with slender clawed scholar fingers.
//   5. Tattered olive-brown scholar's cloak/mantle (animated back cape) over a dark robe, hunched amidst staggered
//      leather-bound book stacks, an open V-splayed book with inked pages, and TWO visible melting wax candles with
//      glowing yellow-green flames flanking him on left and right.
// Bones the animation moves: body, head, cape, arm_l, arm_r.
const { model, solid, stripe3, mottle3, topLight } = require('../sculpt');

const K = 1.45;
const P = (x, y, z = 0) => [x * K, y * K, z * K];
const Q = pts => pts.map(q => P(...q));
const k = v => (Array.isArray(v) ? v.map(q => q * K) : v * K);
const R = v => Math.max(1, Math.round(v * K));

// ---- materials sampled from repy.png (lit -> mid -> shaded)
const fur = solid(['#8e8b6b', '#747257', '#5a5842', '#424130', '#2d2c20'], {
  y: [16 * K, 30 * K], grad: 1.3, start: 0.45,
  paint: [mottle3(0.42, 4, 51), topLight(0.42)],
});
const earIn = solid(['#9c7a5c', '#7c5e46', '#5c4432'], { y: [22 * K, 30 * K], grad: 1.05, paint: mottle3(0.3, 3, 52) });
const snoutMat = solid(['#b08c6b', '#8f6e52', '#6b513b'], { y: [20 * K, 25 * K], grad: 1.0, paint: mottle3(0.22, 3, 53) });
const handFur = solid(['#b8b596', '#98967a', '#78765e', '#585744'], { y: [16 * K, 24 * K], grad: 0.95, start: 0.32, paint: mottle3(0.26, 3, 54) });

// Glowing yellow-green eyes & tiny candle flames ONLY (glow: true)
const eyeGlow = solid(['#f4ff4a', '#d8f826', '#b8de16'], { glow: true, grad: 0.2, start: 0.15 });
const specRim = solid(['#3e4650', '#272c34', '#171b20'], { grad: 0.8 });

// Cloak & robe
const cloak = solid(['#7f7648', '#665e39', '#4d472a', '#37331d', '#252213'], {
  y: [6 * K, 23 * K], grad: 1.35, start: 0.48,
  paint: [mottle3(0.42, 5, 55), topLight(0.32), stripe3('#2c2817', { at: p => Math.atan2(p[0], p[2]) * 180 / Math.PI, period: 28, width: 5, soft: 5, amount: 0.48 })],
});
const robe = solid(['#353a46', '#252933', '#191b23'], { y: [0, 21 * K], grad: 1.2, paint: mottle3(0.35, 4, 56) });

// Aged pale grey-cream parchment scrolls
const paper = solid(['#d1cdbc', '#b8b4a3', '#999586', '#797669'], {
  y: [0, 23 * K], grad: 1.05, start: 0.32, paint: [mottle3(0.26, 5, 57), topLight(0.3)],
});
const scrollBack = solid(['#3c424f', '#2b303a', '#1d2028'], { y: [0, 17 * K], grad: 1.1, paint: mottle3(0.3, 4, 58) });

// Leather book covers & pale page blocks
const bookA = solid(['#6d5742', '#564433', '#3e3024'], { y: [0, 15 * K], grad: 1.1, paint: mottle3(0.35, 4, 59) });
const bookB = solid(['#505766', '#3d434f', '#2a2e38'], { y: [0, 15 * K], grad: 1.1, paint: mottle3(0.35, 4, 60) });
const bookC = solid(['#6b4640', '#523531', '#3b2421'], { y: [0, 15 * K], grad: 1.1, paint: mottle3(0.35, 4, 61) });
const pages = solid(['#d6d0bb', '#bcb6a1', '#9e9885'], {
  y: [0, 16 * K], grad: 0.8, start: 0.35,
  paint: stripe3('#7e7967', { at: p => p[1], period: 1.3, width: 0.35, soft: 0.2, amount: 0.55 }),
});
const wax = solid(['#cfc59d', '#aea480', '#877f61'], { y: [11 * K, 19 * K], grad: 1.05, paint: mottle3(0.25, 3, 62) });

// ---- Soft aged-ink arcane diagrams & notes on the 3 parchment segments (clean painterly contrast!)
const chestRune = (x, y, w, h) => {
  if (y === 2 && x >= 1 && x <= 2) return '#848072';
  if ((y === 3 || y === 4) && x === 1) return '#7c786a';
  if (y === 5 && x === 2) return '#858173';
  if ((y === 2 || y === 4) && x === w - 2) return '#8d897b';
  if (y === h - 2 && x >= 1 && x <= w - 2 && x !== 2) return '#888476';
  return null;
};
const longUpperRune = (x, y, w, h) => {
  const cx = Math.floor(w / 2);
  if (y === 1 && (x === 1 || x === w - 2)) return '#858173';
  if (y === 3 && x >= 1 && x <= w - 2) return '#747063';
  if (y === 4 && (x === 1 || x === w - 2)) return '#747063';
  if (y === 5 && (x === 1 || x === w - 2)) return '#7e7a6c';
  if (y === 6 && x === cx) return '#858173';
  return null;
};
const longLowerRune = (x, y, w, h) => {
  const cx = Math.floor(w / 2);
  // stylized flame/eye sigil
  if (y === 1 && x === cx) return '#827e70';
  if (y === 2 && (x === cx - 1 || x === cx || x === cx + 1)) return '#787466';
  if (y === 3 && (x === cx - 1 || x === cx + 1)) return '#6f6b5e';
  if (y === 4 && x >= cx - 1 && x <= cx + 1) return '#787466';
  // geometric note lines & rune dots near bottom
  if (y === h - 4 && x >= 1 && x <= w - 2) return '#747063';
  if (y === h - 2 && (x === 1 || x === 3 || x === w - 2)) return '#7f7b6d';
  return null;
};
const pageInk = (x, y, w, h) => {
  if (y > 0 && y < h - 1 && y % 2 === 1 && x > 0 && x < w - 1) return '#7c786a';
  return null;
};

// Smooth 5x5 circular/octagonal eye mask (3-5-5-5-3 -> true round glowing eye, ZERO '+' cross artifact!)
const roundEyeMask = (f, x, y, w, h) => {
  if (f === 'north' || f === 'south') return !((x === 0 || x === w - 1) && (y === 0 || y === h - 1));
  if (f === 'up' || f === 'down') return x > 0 && x < w - 1;
  return y > 0 && y < h - 1;
};
// Warm glowing gradient inside each circular yellow-green eye (bright core, lime-gold outer edge)
const eyeGrad = (x, y, w, h) => {
  const r = Math.hypot(x - (w - 1) / 2, y - (h - 1) / 2);
  if (r < 0.9) return '#fcff78';
  if (r > 1.95) return '#c2e61c';
  return null;
};

const snoutDet = (x, y, w, h) => {
  if (y === 1 && (x === 1 || x === w - 2)) return '#4d3929';
  return null;
};

const m = model();

// ==================== BODY (pivot at chest/lap) ====================
m.joint('body', null, P(0, 13.0, 0));

// Grounded seated robe core & nest base
m.box('body', P(-4.0, 0.0, -3.4), [R(8.0), R(11.5), R(7.4)], robe);
m.box('body', P(-3.4, 11.0, -2.5), [R(6.8), R(8.4), R(5.2)], robe);

// Helper: thick leather-bound book (cover + visible pale page edges!)
const book = (nm, cx, y0, cz, w, h, d, ry, cov) => {
  m.tilt(nm + '_c', 'body', P(cx, y0 + h / 2, cz), [R(w), R(h), R(d)], [0, ry, 0], cov);
  m.tilt(nm + '_p', 'body', P(cx, y0 + h / 2, cz - 0.14), [R(w - 0.55), R(Math.max(0.7, h - 0.55)), R(d - 0.3)], [0, ry, 0], pages);
};

// LEFT BOOK STACK (tucked cleanly within x >= -6.3 so in-game width stays <= 0.85 blocks!)
book('bl0', -4.0, 0.0, -0.3, 4.6, 2.7, 6.0, 8, bookA);
book('bl1', -4.2, 2.6, -0.1, 4.4, 2.5, 5.6, -6, bookB);
book('bl2', -4.1, 5.0, -0.4, 4.5, 2.7, 5.8, 10, bookC);
book('bl3', -4.2, 7.6, -0.3, 4.2, 2.6, 5.4, -5, bookA);
book('bl4', -4.1, 10.1, -0.7, 4.0, 2.5, 5.2, 6, bookB);

// RIGHT BOOK STACK + PROPER V-SPLAYED OPEN TOME WITH INKED PAGES (tucked cleanly within x <= +6.3!)
book('br0', 4.0, 0.0, -0.2, 4.5, 2.7, 5.8, -8, bookB);
book('br1', 4.1, 2.6, 0.0, 4.3, 2.5, 5.6, 6, bookC);
book('br2', 4.0, 5.0, -0.3, 4.4, 2.6, 5.4, -6, bookA);
book('br3', 4.1, 7.5, -0.4, 4.2, 2.5, 5.2, 8, bookB);
m.tilt('open_cl', 'body', P(3.2, 11.75, -1.65), [R(2.5), R(0.8), R(4.0)], [18, -22, 36], bookC);
m.tilt('open_cr', 'body', P(4.9, 11.85, -1.05), [R(2.5), R(0.8), R(4.0)], [18, -22, -32], bookC);
m.tilt('open_pl', 'body', P(3.35, 12.3, -1.7), [R(2.3), R(0.8), R(3.6)], [18, -22, 32], pages, { detail: { up: pageInk } });
m.tilt('open_pr', 'body', P(4.75, 12.35, -1.15), [R(2.3), R(0.8), R(3.6)], [18, -22, -28], pages, { detail: { up: pageInk } });

// REAR BOOK STACK (stays within z <= +5.8!)
book('bb0', -0.4, 0.0, 3.2, 7.2, 2.9, 4.0, 4, bookC);
book('bb1', 0.3, 2.8, 3.3, 6.6, 2.7, 3.8, -7, bookA);
book('bb2', -0.2, 5.4, 3.1, 6.0, 2.5, 3.6, 5, bookB);

// TWO CLEARLY VISIBLE MELTING WAX CANDLES WITH GLOWING YELLOW-GREEN FLAMES flanking him!
for (const [nm, cx, cy, cz] of [['cnd_l', -5.1, 12.5, -2.2], ['cnd_r', 5.2, 12.2, 0.4]]) {
  m.box('body', P(cx - 0.68, cy, cz - 0.68), [R(1.38), R(2.7), R(1.38)], wax);
  m.box('body', P(cx - 0.82, cy + 1.3, cz - 0.78), [R(0.55), R(1.2), R(0.55)], wax);
  m.taper(nm + '_fl', 'body', Q([[cx, cy + 2.6, cz], [cx + 0.08, cy + 3.65, cz], [cx, cy + 4.55, cz]]), k(0.95), 0.24, eyeGlow, { parts: 3 });
}

// TATTERED OLIVE-BROWN SCHOLAR'S CLOAK
m.tilt('shld_l', 'body', P(-3.4, 17.8, -0.3), [R(2.4), R(4.2), R(5.0)], [0, 8, 16], cloak);
m.tilt('shld_r', 'body', P(3.4, 17.8, -0.3), [R(2.4), R(4.0), R(4.8)], [0, -8, -16], cloak);
const ragHem = seed => (f, x, y, w, h) => {
  if (f === 'up') return false;
  return y < h - ((x * 3 + seed) % 3);
};
m.bar('drape_l1', 'body', P(-3.2, 18.6, -2.3), P(-4.1, 10.2, -3.0), [R(2.6), 1], cloak, { ref: [-0.55, 0, -0.82], mask: ragHem(1) });
m.bar('drape_l2', 'body', P(-3.8, 18.0, -0.2), P(-4.8, 10.6, 0.1), [R(2.7), 1], cloak, { ref: [-1, 0, 0.05], mask: ragHem(2) });
m.bar('drape_r1', 'body', P(3.2, 18.2, -2.0), P(3.9, 12.2, -2.4), [R(2.3), 1], cloak, { ref: [0.6, 0, -0.8], mask: ragHem(3) });

// Curved back cloak panels on `cape` bone (drifts gently in idle animation!)
m.joint('cape', 'body', P(0, 19.2, 1.9));
const capePanels = [
  [-2.6, 1.8, -4.3, 4.4, 8.2, [-0.65, 0.1, 0.75], 1],
  [-1.1, 2.4, -2.0, 5.2, 7.6, [-0.25, 0.1, 0.96], 2],
  [0.0, 2.6, 0.0, 5.5, 7.2, [0, 0.1, 1], 0],
  [1.1, 2.4, 2.0, 5.2, 7.8, [0.25, 0.1, 0.96], 3],
  [2.6, 1.8, 4.3, 4.4, 8.4, [0.65, 0.1, 0.75], 4],
];
capePanels.forEach(([tx, tz, bx, bz, by, ref, sd], i) => {
  m.bar('cape_' + i, 'cape', P(tx, 19.2, tz), P(bx, by, bz), [R(2.7), 1], cloak, { ref, mask: ragHem(sd) });
});

// ==================== TWO DISTINCT SCROLLS: UPPER CHEST SHEET + VERY LONG CASCADING SCROLL ====================
m.tilt('usc_top', 'body', P(-0.1, 20.4, -3.45), [R(3.7), R(1.2), R(2.0)], [-32, 0, 0], paper);
m.tilt('usc_mid', 'body', P(0.0, 17.25, -4.35), [R(3.8), R(5.3), 1], [-12, -5, 0], paper, { detail: { north: chestRune } });
m.tilt('usc_lip', 'body', P(0.1, 14.55, -5.25), [R(3.8), R(1.3), R(1.4)], [50, -5, 0], paper);

m.tilt('sback_u', 'body', P(-1.2, 10.6, -4.15), [R(3.0), R(5.6), 1], [-22, 12, -8], scrollBack);
m.tilt('sback_d', 'body', P(-0.6, 4.8, -5.2), [R(3.2), R(7.6), 1], [-10, 10, -5], scrollBack);

m.tilt('lsc_lap', 'body', P(0.8, 12.6, -4.0), [R(4.1), R(1.3), R(2.8)], [18, -8, 0], paper);
m.tilt('lsc_u', 'body', P(1.15, 9.7, -5.2), [R(4.2), R(5.2), 1], [-18, -10, -5], paper, { detail: { north: longUpperRune } });
m.tilt('lsc_m', 'body', P(1.5, 4.5, -6.15), [R(4.3), R(6.4), 1], [-7, -10, -3], paper, { detail: { north: longLowerRune } });
m.tilt('lsc_curl1', 'body', P(1.6, 1.05, -5.9), [R(4.3), R(1.4), R(1.5)], [42, -10, -2], paper);
m.tilt('lsc_curl2', 'body', P(1.6, 0.72, -4.9), [R(4.2), R(1.1), R(1.7)], [8, -10, 0], scrollBack);

// ==================== ROUNDED SCRUFFY FURRY HEAD, CIRCULAR 5x5 GLOWING EYES & LONG EARS ====================
m.joint('head', 'body', P(0, 20.0, -0.5));

// Rounded furry cranium + swept crown fur tufts
m.ball('skull', 'head', P(0, 23.6, -0.3), [R(6.3), R(5.8), R(5.9)], fur, { cut: 2 });
m.taper('crown_l', 'head', Q([[-1.2, 26.0, -1.2], [-1.5, 27.1, 0.2], [-1.6, 26.8, 1.8]]), k(1.8), 0.5, fur, { parts: 2 });
m.taper('crown_c', 'head', Q([[0.0, 26.3, -1.4], [0.0, 27.4, 0.0], [0.0, 27.1, 1.8]]), k(2.0), 0.55, fur, { parts: 2 });
m.taper('crown_r', 'head', Q([[1.2, 26.0, -1.2], [1.5, 27.1, 0.2], [1.6, 26.8, 1.8]]), k(1.8), 0.5, fur, { parts: 2 });

// Expressive furrowed brow arched cleanly above the round spectacles
m.tilt('brow_l', 'head', P(-1.75, 25.6, -3.25), [R(2.6), R(1.0), R(1.5)], [16, 16, -20], fur);
m.tilt('brow_r', 'head', P(1.75, 25.6, -3.25), [R(2.6), R(1.0), R(1.5)], [16, -16, 20], fur);

// Cute blunt warm-tan nose/snout peeking right over the top curled edge of the chest scroll
m.tilt('snout', 'head', P(0, 22.15, -3.65), [R(2.3), R(1.45), R(1.65)], [10, 0, 0], snoutMat, { inflate: -0.1, detail: { north: snoutDet } });

// TWO BIG TRUE-ROUND 5x5 GLOWING YELLOW-GREEN EYES IN OCTAGONAL DARK SPECTACLES!
const eye = side => {
  const s = side < 0 ? -1 : 1, nm = side < 0 ? 'el' : 'er';
  const cx = s * 1.74, cy = 23.75, ry = -s * 14;
  // dark octagonal spectacle rim (5x4 + 4x5, depth 1, inflate +0.05 -> half-d 0.55, front at -3.15*K - 0.55 = -5.12)
  m.tilt(nm + '_rh', 'head', P(cx, cy, -3.15), [5, 4, 1], [0, ry, 0], specRim, { inflate: 0.05 });
  m.tilt(nm + '_rv', 'head', P(cx, cy, -3.15), [4, 5, 1], [0, ry, 0], specRim, { inflate: 0.05 });
  // smooth 5x5 octagonal-circle glowing eye (depth 1, inflate -0.40 -> half-d 0.10, front at -3.66*K - 0.10 = -5.41!)
  m.tilt(nm + '_eye', 'head', P(cx, cy, -3.66), [5, 5, 1], [0, ry, 0], eyeGlow, {
    inflate: -0.4,
    mask: roundEyeMask,
    detail: { north: eyeGrad },
  });
};
eye(-1);
eye(1);
m.box('head', P(-0.55, 23.75, -3.65), [R(1.1), 1, 1], specRim, { inflate: -0.18 });

// Lush shaggy downward-sweeping furry cheek ruff
const ruffs = [
  ['rf_l1', [[-2.4, 23.2, -1.8], [-4.2, 22.1, -1.7], [-5.2, 21.0, -1.2]], [2.4, 1.8], 0.55],
  ['rf_l2', [[-2.6, 24.4, -0.7], [-4.3, 23.3, -0.5], [-5.1, 22.0, -0.1]], [2.3, 1.8], 0.55],
  ['rf_l3', [[-2.4, 22.2, -0.3], [-3.9, 20.8, 0.2], [-4.6, 19.6, 0.8]], [2.3, 1.9], 0.65],
  ['rf_r1', [[2.4, 23.2, -1.8], [4.2, 22.1, -1.7], [5.2, 21.0, -1.2]], [2.4, 1.8], 0.55],
  ['rf_r2', [[2.6, 24.4, -0.7], [4.3, 23.3, -0.5], [5.1, 22.0, -0.1]], [2.3, 1.8], 0.55],
  ['rf_r3', [[2.4, 22.2, -0.3], [3.9, 20.8, 0.2], [4.6, 19.6, 0.8]], [2.3, 1.9], 0.65],
  ['rf_b1', [[-1.5, 24.8, 2.0], [-2.1, 22.8, 3.0], [-2.2, 20.8, 3.2]], [2.4, 1.8], 0.6],
  ['rf_b2', [[1.5, 24.8, 2.0], [2.1, 22.8, 3.0], [2.2, 20.8, 3.2]], [2.4, 1.8], 0.6],
];
ruffs.forEach(([nm, pts, w0, w1]) => m.taper(nm, 'head', Q(pts), k(w0), w1, fur, { parts: 2 }));

// Two long pointed furry ears sweeping gracefully up & outward (tucked within x <= +-6.2, height ~29.8!)
for (const s of [-1, 1]) {
  const tag = s < 0 ? 'l' : 'r';
  m.taper('ear_' + tag, 'head', Q([
    [s * 2.3, 24.9, -0.4],
    [s * 4.2, 27.0, -0.2],
    [s * 6.1, 29.7, 0.2],
  ]), k([2.7, 1.9]), 0.32, fur, { parts: 4 });
  m.taper('eari_' + tag, 'head', Q([
    [s * 2.5, 24.9, -0.95],
    [s * 4.1, 26.8, -0.75],
    [s * 5.5, 28.6, -0.35],
  ]), k([1.45, 0.85]), 0.25, earIn, { parts: 3 });
}

// ==================== SMALL PALE OLIVE-TAN SCHOLAR HANDS ====================
// Left arm (x < 0): small hand & curled fingers CLEARLY gripping OVER the top-left edge of the chest scroll!
m.joint('arm_l', 'body', P(-3.2, 18.2, -0.5));
m.taper('al_slv', 'arm_l', Q([[-3.0, 18.2, -0.5], [-3.5, 18.9, -2.2], [-2.75, 20.1, -3.7]]), k([2.0, 2.0]), k([1.45, 1.45]), cloak, { parts: 3 });
m.tilt('hand_l', 'arm_l', P(-2.15, 20.55, -4.25), [R(1.5), R(1.6), R(1.3)], [12, 18, -14], handFur);
for (let i = 0; i < 3; i++) {
  m.taper('fl_' + i, 'arm_l', Q([[-1.95, 21.0 - i * 0.38, -4.45], [-1.15, 20.85 - i * 0.34, -4.65]]), 0.82, 0.28, handFur, { parts: 2 });
}

// Right arm (x > 0): tucked gracefully forward-down beside the open book & scroll edge with 4 curved scholar fingers!
m.joint('arm_r', 'body', P(3.2, 18.2, -0.5));
m.taper('ar_slv', 'arm_r', Q([[3.0, 18.2, -0.5], [3.6, 18.3, -1.9], [3.3, 18.4, -3.2]]), k([1.9, 1.9]), k([1.35, 1.35]), cloak, { parts: 3 });
m.tilt('hand_r', 'arm_r', P(3.1, 18.5, -3.85), [R(1.5), R(1.6), R(1.4)], [16, -24, 14], handFur);
const rFins = [
  [[2.75, 19.05, -4.15], [2.25, 19.4, -4.75], [1.95, 19.3, -5.15]],
  [[3.15, 18.9, -4.25], [2.85, 19.1, -5.0], [2.65, 18.85, -5.45]],
  [[3.4, 18.45, -4.25], [3.35, 18.45, -5.0], [3.2, 18.1, -5.4]],
  [[3.5, 17.9, -4.15], [3.6, 17.7, -4.8], [3.55, 17.3, -5.15]],
];
rFins.forEach((pts, i) => m.taper('fr_' + i, 'arm_r', Q(pts), 0.78, 0.24, handFur, { parts: 2 }));

module.exports = { repy: m.done() };
