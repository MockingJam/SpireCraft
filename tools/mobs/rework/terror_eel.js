// Terror Eel (Act 1 Underdocks Elite — #65 rework)
// STS2 art: massive abyssal blue-slate moray/sea-serpent — long crocodilian snout bristling with jagged uneven
// needle teeth and red battle-slashes, pale sandy-beige underbelly, swollen gut, clusters of eerie bulging
// glowing crimson-irised eyes nestled in fleshy sockets along the snout/flanks/back, vibrant orange-amber serrated
// dorsal fin crest + bioluminescent angler lure, slanting golden-orange tiger stripes over the posterior half,
// and an upturned sweeping hooked tail bursting into a broad orange fin fan.
//
// Required bones (SpireMobModel.eel): body, head, body_2, tail, tail_tip.
// Render: cutout + glow (FLAG @eb-verifier to enable glow=true on SpireMobRenderer.EEL!).
const { S, pat, glow, all, shine, B, rotBox } = require('../kit2');

const bellyGrad = (f, x, y, w, h) => {
  if (f === 'down') return { color: '#dcd0b4', t: 1 };
  if (f !== 'up' && h >= 4 && y >= h - 2) return { color: '#d4c6a8', t: y === h - 1 ? 0.92 : 0.55 };
  return 0;
};
const tigerBands = (f, x, y, w, h) => {
  if (f === 'down') return 0;
  if (f !== 'up' && h >= 4 && y >= h - 2) return 0;
  const v = ((x * 2 + y) % 9 + 9) % 9;
  if (v < 3) return { color: '#f6a82e', t: v === 1 ? 0.95 : 0.6 };
  return 0;
};
const scaleSheen = (f, x, y) => (f === 'up' || f === 'down' ? 0 : ((x + (y % 2)) % 3 === 0 ? 0.25 : -0.15));

const hideBase = S('#8ea6c6', '#728cae', '#5a7496', '#465e7e', '#344864', '#24344c');
const skin = pat(hideBase, all(bellyGrad, scaleSheen, shine(0.6, 0.35)));
const skinDark = pat(S('#6c86a8', '#526c8e', '#3e5472', '#2c3e58'), all(scaleSheen, shine(0.45)));
const tiger = pat(hideBase, all(bellyGrad, tigerBands, shine(0.65, 0.35)));
const bellyM = pat(S('#ece2ca', '#d8ccb0', '#c2b496', '#a89a7c'), shine(0.45));
const mawDark = S('#4a141c', '#320a12', '#1c0408');
const toothM = S('#fffcf2', '#eee6d4', '#d4cab4');
const finM = pat(S('#ffe080', '#ffba46', '#f28e22', '#cc6814', '#9e480c'), (f, x, y) => (f === 'east' || f === 'west' ? (x % 2 === 0 ? -0.35 : 0.5) : 0));
const finGlow = glow(pat(S('#fff4a8', '#ffd058', '#f69a28', '#d46c14'), shine(0.9, 0.3)));
const socketM = S('#384a62', '#28364a', '#1c2636');
const eyeGlowM = glow(S('#fff4ee', '#f6ddd4', '#e4c2b8'));

const snoutSlashes = (x, y, w, h) => {
  if (x >= 1 && x <= w - 2 && (y === 2 || y === 5 || y === 8)) return '#dc302c';
  if (x >= 2 && x <= w - 3 && (y === 3 || y === 6)) return '#a82022';
  return null;
};

// Crisp piercing slit-pupil glowing crimson eye for 2x2, 3x3, and 4x4 eyeballs
const eyePaint = (x, y, w, h) => {
  if (w <= 2 && h <= 2) {
    if (x === 1 && y === 1) return '#120406';
    if (x === 0 && y === 0) return '#fff8f4';
    return '#ee3828';
  }
  if (w === 3 && h === 3) {
    if (x === 1 && y === 1) return '#0e0305';
    if (x === 0 && y === 0) return '#ffffff';
    return (x === 0 || x === 2) && (y === 0 || y === 2) ? '#f6e0d8' : '#e82c24';
  }
  // 4x4+ large head eye: crisp dark vertical slit pupil (x=2, y=1..2), bright glint (x=1, y=1), vivid crimson iris, pale sclera ring
  if (x === 2 && (y === 1 || y === 2)) return '#0d0204';
  if (x === 1 && y === 1) return '#ffffff';
  const cx = (w - 1) / 2, cy = (h - 1) / 2;
  const d = Math.hypot((x - cx) / (w * 0.5), (y - cy) / (h * 0.5));
  if (d < 0.85) return d < 0.5 ? '#ff4a32' : '#d6221e';
  return '#f8e6de';
};

// Sculpted eye cluster: dark fleshy eyelid socket + proud glowing eyeball
function eelEye(name, parent, pos, sz, dir) {
  const [x, y, z] = pos;
  const detail = { north: eyePaint, south: eyePaint, east: eyePaint, west: eyePaint, up: eyePaint };
  if (dir === 'left' || dir === 'right') {
    const s = dir === 'left' ? -1 : 1;
    return {
      name, parent, pivot: pos,
      cubes: [
        B([x - 0.5, y - (sz + 1) / 2, z - (sz + 1) / 2], [1, sz + 1, sz + 1], socketM),
        B([s < 0 ? x - 1.1 : x + 0.1, y - sz / 2, z - sz / 2], [1, sz, sz], eyeGlowM, { detail }),
      ],
    };
  }
  return {
    name, parent, pivot: pos,
    cubes: [
      B([x - (sz + 1) / 2, y - 0.5, z - (sz + 1) / 2], [sz + 1, 1, sz + 1], socketM),
      B([x - sz / 2, y + 0.1, z - sz / 2], [sz, 1, sz], eyeGlowM, { detail }),
    ],
  };
}

const fang = (name, parent, pos, h, rot) => rotBox(name, parent, pos, [1, h, 1], rot, toothM);

// Lift eel by +1.0 px so yMin ≈ 0.27 (cleanly grounded/swimming datum!)
const Y = 1.0;

const bones = [
  // ---- Swollen abyssal mid-front body ----
  { name: 'body', pivot: [0, 4.5 + Y, 0], cubes: [
    B([-4.5, 0.5 + Y, -5.5], [9, 8, 11], skin),
    B([-5.4, 1.2 + Y, -3.5], [1, 6, 8], skin),
    B([4.4, 1.2 + Y, -3.5], [1, 6, 8], skin),
    B([-3.5, 8.2 + Y, -4.8], [7, 2, 10], skinDark),
    B([-3.5, 0 + Y, -4.5], [7, 1, 9], bellyM),
  ] },
  // Serrated orange dorsal fin spines (staggered slightly in X by ±0.08 so adjacent fins NEVER coplanar Z-fight!)
  rotBox('crest_b0', 'body', [0.06, 11.4 + Y, -4.6], [1, 5, 3], [-24, 0, 0], finM),
  rotBox('crest_b1', 'body', [-0.06, 11.8 + Y, -1.0], [1, 6, 3], [-28, 0, 0], finM),
  rotBox('crest_b2', 'body', [0.06, 11.2 + Y, 2.5], [1, 5, 3], [-32, 0, 0], finM),
  rotBox('pec_l', 'body', [-5.8, 2.8 + Y, -3.2], [1, 3, 5], [-12, -26, 22], finM),
  rotBox('pec_r', 'body', [5.8, 2.8 + Y, -3.2], [1, 3, 5], [-12, 26, -22], finM),
  // Bulging crimson eyes along body (offset cleanly from pouch edges)
  eelEye('eye_bl1', 'body', [-5.3, 5.4 + Y, -1.8], 3, 'left'),
  eelEye('eye_bl2', 'body', [-4.6, 3.0 + Y, 2.8], 2, 'left'),
  eelEye('eye_br1', 'body', [5.3, 4.8 + Y, -1.2], 3, 'right'),
  eelEye('eye_br2', 'body', [4.6, 5.8 + Y, 3.4], 2, 'right'),
  eelEye('eye_bu1', 'body', [-2.2, 9.8 + Y, -2.2], 2, 'up'),
  eelEye('eye_bu2', 'body', [2.2, 9.8 + Y, 1.5], 2, 'up'),

  // ---- Long crocodilian head, jaws, glowing eyes, & abyssal lure ----
  { name: 'head', parent: 'body', pivot: [0, 4.5 + Y, -5.5], cubes: [
    B([-4, 4 + Y, -10.5], [8, 5, 6], skin),
    B([-3.5, 4.4 + Y, -19.5], [7, 4, 10], skin, { detail: { up: snoutSlashes } }),
    B([-2.5, 4.8 + Y, -22.5], [5, 3, 4], skinDark),
    B([-3, 2.2 + Y, -16.5], [6, 3, 9], mawDark),
  ] },
  { name: 'jaw_low', parent: 'head', pivot: [0, 3.2 + Y, -7.5], rot: [8, 0, 0], cubes: [
    B([-3.2, 0.8 + Y, -18.5], [6, 3, 12], bellyM),
    B([-2.2, 1.2 + Y, -21.5], [4, 2, 4], bellyM),
  ] },
  // Bioluminescent angler lure (subtle X offset between stem segments avoids coplanar east/west overlap)
  rotBox('lure_stem0', 'head', [-0.04, 10.5 + Y, -9.5], [1, 4, 1], [32, 0, 0], finM),
  rotBox('lure_stem1', 'head', [0.04, 13.1 + Y, -12.3], [1, 5, 1], [68, 0, 0], finM),
  rotBox('lure_bulb', 'head', [0, 13.1 + Y, -15.5], [2, 2, 3], [20, 0, 0], finGlow),
  // Big iconic crimson eyes on head & snout
  eelEye('eye_hl1', 'head', [-3.9, 6.8 + Y, -10], 4, 'left'),
  eelEye('eye_hr1', 'head', [3.9, 6.8 + Y, -10], 4, 'right'),
  eelEye('eye_hl2', 'head', [-3.4, 6.6 + Y, -15.2], 2, 'left'),
  eelEye('eye_hr2', 'head', [3.4, 6.6 + Y, -15.2], 2, 'right'),
  eelEye('eye_hu1', 'head', [0, 8.8 + Y, -8.5], 2, 'up'),
  // Uneven sharp ivory needle fangs
  fang('tf_l1', 'head', [-2.8, 3.6 + Y, -19.8], 3, [8, 0, -10]),
  fang('tf_r1', 'head', [2.8, 3.6 + Y, -19.8], 3, [8, 0, 10]),
  fang('tf_l2', 'head', [-3.1, 3.8 + Y, -16.8], 2, [6, 0, -12]),
  fang('tf_r2', 'head', [3.1, 3.8 + Y, -16.8], 3, [6, 0, 12]),
  fang('tf_l3', 'head', [-3.1, 3.8 + Y, -13.6], 3, [5, 0, -10]),
  fang('tf_r3', 'head', [3.1, 3.8 + Y, -13.6], 2, [5, 0, 10]),
  fang('tf_l4', 'head', [-3.1, 3.9 + Y, -10.8], 2, [4, 0, -8]),
  fang('tf_r4', 'head', [3.1, 3.9 + Y, -10.8], 2, [4, 0, 8]),
  fang('tf_fl', 'head', [-1.2, 4.1 + Y, -21.8], 2, [15, 0, -6]),
  fang('tf_fr', 'head', [1.2, 4.1 + Y, -21.8], 2, [15, 0, 6]),
  fang('bf_l1', 'jaw_low', [-2.4, 3.8 + Y, -18.5], 2, [-10, 0, -8]),
  fang('bf_r1', 'jaw_low', [2.4, 3.8 + Y, -18.5], 2, [-10, 0, 8]),
  fang('bf_l2', 'jaw_low', [-2.6, 3.7 + Y, -15.2], 2, [-8, 0, -8]),
  fang('bf_r2', 'jaw_low', [2.6, 3.7 + Y, -15.2], 2, [-8, 0, 8]),
  fang('bf_l3', 'jaw_low', [-2.6, 3.7 + Y, -12.2], 2, [-6, 0, -8]),
  fang('bf_r3', 'jaw_low', [2.6, 3.7 + Y, -12.2], 2, [-6, 0, 8]),

  // ---- Striped posterior trunk (body_2) ----
  { name: 'body_2', parent: 'body', pivot: [0, 4.5 + Y, 5], rot: [6, 0, 0], cubes: [
    B([-3.5, 1 + Y, 4.8], [7, 7, 10], tiger),
    B([-2.8, 7.6 + Y, 5.5], [5, 1, 9], tiger),
    B([-2.5, 0.5 + Y, 5.5], [5, 1, 8], bellyM),
  ] },
  rotBox('crest_m0', 'body_2', [-0.08, 10.2 + Y, 6.8], [1, 5, 3], [-30, 0, 0], finM),
  rotBox('crest_m1', 'body_2', [0.08, 9.8 + Y, 10.2], [1, 4, 3], [-34, 0, 0], finM),
  rotBox('crest_m2', 'body_2', [-0.12, 9.2 + Y, 13.0], [1, 4, 2], [-38, 0, 0], finM),
  eelEye('eye_ml1', 'body_2', [-3.4, 4.8 + Y, 8.8], 3, 'left'),
  eelEye('eye_mr1', 'body_2', [3.4, 4.2 + Y, 11.2], 2, 'right'),
  eelEye('eye_mu1', 'body_2', [0, 8.4 + Y, 9.5], 2, 'up'),

  // ---- Sweeping upturned tail ----
  { name: 'tail', parent: 'body_2', pivot: [0, 4.5 + Y, 14.5], rot: [40, 0, 0], cubes: [
    B([-2.5, 1.5 + Y, 14], [5, 6, 8], tiger),
    B([-1.8, 7 + Y, 14.8], [3, 1, 7], tiger),
  ] },
  rotBox('crest_t0', 'tail', [0.14, 9.4 + Y, 17.4], [1, 4, 3], [-34, 0, 0], finM),
  rotBox('crest_t1', 'tail', [-0.16, 8.8 + Y, 20.6], [1, 4, 3], [-38, 0, 0], finM),
  eelEye('eye_tl1', 'tail', [-2.4, 4.5 + Y, 17.5], 2, 'left'),
  eelEye('eye_tr1', 'tail', [2.4, 4.5 + Y, 19.2], 2, 'right'),

  // ---- Hooked tail_tip bursting into vibrant multi-rayed orange caudal fan (cleanly staggered X offsets) ----
  { name: 'tail_tip', parent: 'tail', pivot: [0, 4.5 + Y, 21.5], rot: [48, 0, 0], cubes: [
    B([-1.5, 2 + Y, 21], [3, 5, 7], tiger),
    B([-1, 2.8 + Y, 27.2], [2, 3, 3], finM),
  ] },
  rotBox('fan_top', 'tail_tip', [0.12, 8.5 + Y, 26.8], [1, 6, 4], [-38, 0, 0], finGlow),
  rotBox('fan_mid_u', 'tail_tip', [-0.06, 6.2 + Y, 30.2], [1, 5, 5], [-18, 0, 0], finM),
  rotBox('fan_mid_d', 'tail_tip', [0.06, 2.6 + Y, 30.5], [1, 4, 5], [18, 0, 0], finM),
  rotBox('fan_bot', 'tail_tip', [-0.12, 0.2 + Y, 27.4], [1, 5, 4], [42, 0, 0], finM),
];

module.exports = { terror_eel: { render: 'cutout', glow: true, scale: 1.6, bones } };
