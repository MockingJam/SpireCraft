// Judge (STS2 Trial event NPC) - built from the STS2 courtroom painting (judge.png) & brief, 2026-12-29.
// Features (strongest first), built at 39 px base height * K (1.35), body & close arms strictly within 14 px width
// (in-game <= 0.81 blocks wide so he stands cleanly between the two posts of his high chair):
//   1. Monumental grim carved blue-grey stone face bathed in pale icy-teal spotlight from above: heavy downward-sloping
//      furrowed stone brows (\ /), deep recessed hollow eye sockets with faint icy-teal gaze glints, sharp chiselled
//      stone nose, seamless monolithic stone cheeks, and a WIDE OPEN DOWNTURNED hollow black mouth (arch high in center,
//      corners pulled grimly down over a stern lowered stone jaw).
//   2. Chamfered weathered courtroom stone crown with a carved vertical fissure catching pale icy-teal overhead light.
//   3. Tall austere midnight blue-black pleated judicial robes (animated curved pleated back cape), high structured
//      flared judicial collar & rear shoulder mantle, understated dark slate-teal front ceremonial stole with diamond
//      seal clasp, and pale teal top-light sheen on shoulders and brow matching the courtroom spotlight beam.
//   4. Close-held arms in draped judicial sleeves with carved stone hands: right hand (x > 0) holding a crisp angled
//      T-shaped octagonal carved stone gavel with recessed iron bands & pale teal stone striking faces; left hand
//      (x < 0) solemnly clasping an arched carved stone law tablet close against his chest.
// Bones the animation moves: body, head, cape, arm_l, arm_r.
const { model, solid, stripe3, fade3, mottle3, topLight } = require('../sculpt');

const K = 1.35;
const P = (x, y, z = 0) => [x * K, y * K, z * K];
const Q = pts => pts.map(q => P(...q));
const k = v => (Array.isArray(v) ? v.map(q => q * K) : v * K);
const R = v => Math.max(1, Math.round(v * K));

const deg = p => Math.atan2(p[0], -p[2]) * 180 / Math.PI;
const pleat = (color, period, width, amount) => (p, n) => {
  const v = ((deg(p) % period) + period) % period;
  const d = Math.abs(v - period / 2) - width / 2;
  const low = Math.min(1, Math.max(0, (28 * K - p[1]) / (10 * K)));
  const t = Math.max(0, Math.min(1, 0.5 - d / 1.8)) * amount * low;
  return t > 0.03 ? { color, t } : 0;
};

// ---- materials sampled from the dark blue court & pale teal spotlight of judge.png
const stone = solid(['#88cbd7', '#679cb0', '#4b7289', '#345065', '#223647', '#152331'], {
  y: [28 * K, 39 * K], grad: 1.45, start: 0.65,
  paint: [
    mottle3(0.45, 4, 71),
    topLight(0.85),
    fade3('#a8e4ee', { at: p => p[1], from: 36 * K, to: 39.2 * K, amount: 0.45 }),
  ],
});
const stoneDark = solid(['#568296', '#3d5f74', '#2a4355', '#1b2d3c', '#111d28'], {
  y: [18 * K, 39 * K], grad: 1.35, start: 0.6,
  paint: [mottle3(0.42, 4, 72), topLight(0.65)],
});
const stoneHand = solid(['#7ab6c5', '#5a8ba0', '#406478', '#2a4355', '#1a2b39'], {
  y: [16 * K, 29 * K], grad: 1.3, start: 0.55,
  paint: [mottle3(0.36, 3, 73), topLight(0.7)],
});
const voidBlack = solid(['#070c14', '#04070d', '#020408'], { grad: 0.4 });
const eyeGlint = solid(['#96eaf2', '#64c8d6'], { glow: true, grad: 0.2, start: 0.2 });

const robe = solid(['#2c3e55', '#1f2e42', '#152030', '#0e1623', '#090e18'], {
  y: [0, 31 * K], grad: 1.35, start: 0.78,
  paint: [
    mottle3(0.38, 6, 74),
    topLight(0.62),
    pleat('#060a12', 20, 3.2, 0.78),
    pleat('#314c64', 40, 3.0, 0.34),
    fade3('#4e8298', { at: p => p[1], from: 26.5 * K, to: 31 * K, amount: 0.38 }),
  ],
});
const collar = solid(['#3d5772', '#2c4057', '#1e2d3f', '#131e2c'], {
  y: [23 * K, 33 * K], grad: 1.25, start: 0.55,
  paint: [mottle3(0.35, 4, 75), topLight(0.78)],
});
const stole = solid(['#3c6074', '#2c485a', '#1f3544', '#142430'], {
  y: [8 * K, 29 * K], grad: 1.2, start: 0.55,
  paint: [
    mottle3(0.32, 5, 76),
    topLight(0.55),
    stripe3('#6098ab', { at: p => p[1], period: 24 * K, width: 0.85, soft: 0.35, amount: 0.45, where: p => p[1] < 11.5 * K }),
  ],
});
const clasp = solid(['#89ccd8', '#5e99ad', '#3c6a7d'], { y: [25 * K, 30 * K], grad: 0.85, start: 0.35 });
const handleMat = solid(['#54443b', '#3b2f29', '#261e1a'], { y: [16 * K, 30 * K], grad: 1.1, paint: mottle3(0.32, 3, 77) });
const ironBand = solid(['#263442', '#19232e', '#10161e'], { y: [23 * K, 31 * K], grad: 1.0, paint: topLight(0.45) });

// Clean single weathered vertical stone fissure on the right temple forehead (NO polka-dot bolts!)
const browCrack = (x, y, w, h) => {
  if (x === w - 3 && y >= 0 && y < h) return '#3a5b70';
  if (x === w - 2 && y === 1) return '#4b7288';
  return null;
};
const tabletLines = (x, y, w, h) => {
  if (y >= 1 && y < h - 1 && y % 2 === 1 && x > 0 && x < w - 1) return '#78c5d6';
  return null;
};

const m = model();

// ==================== BODY (tall narrow austere judicial robes, strictly <= 13.4 wide!) ====================
m.joint('body', null, P(0, 18.0, 0));

// Solid dark robe core from floor (y = 0) to shoulders (y = 29)
m.box('body', P(-4.0, 0.4, -2.7), [R(8.0), R(22.0), R(5.4)], robe);
m.box('body', P(-4.5, 21.8, -2.8), [R(9.0), R(7.4), R(5.6)], robe);
m.box('body', P(-5.1, 26.2, -2.6), [R(10.2), R(3.0), R(5.2)], collar);

// High structured judicial collar + layered rear shoulder mantle for dignified 360-degree tailoring
m.tilt('col_b', 'body', P(0, 30.5, 2.75), [R(8.0), R(4.5), R(1.3)], [14, 0, 0], collar);
m.tilt('col_l', 'body', P(-4.35, 30.1, 0.5), [R(1.35), R(4.3), R(4.8)], [0, 14, -14], collar);
m.tilt('col_r', 'body', P(4.35, 30.1, 0.5), [R(1.35), R(4.3), R(4.8)], [0, -14, 14], collar);
m.tilt('col_fl', 'body', P(-2.7, 28.7, -2.55), [R(3.1), R(2.6), R(1.2)], [-14, 22, -16], collar);
m.tilt('col_fr', 'body', P(2.7, 28.7, -2.55), [R(3.1), R(2.6), R(1.2)], [-14, -22, 16], collar);
// Tailored layered rear judicial mantle (y = 24.4..28.4)
m.tilt('mant_b', 'body', P(0, 26.2, 2.95), [R(8.4), R(3.8), R(1.2)], [10, 0, 0], collar);
m.tilt('mant_l', 'body', P(-3.9, 26.0, 1.85), [R(2.6), R(3.6), R(2.2)], [8, 28, -8], collar);
m.tilt('mant_r', 'body', P(3.9, 26.0, 1.85), [R(2.6), R(3.6), R(2.2)], [8, -28, 8], collar);

// Understated dark slate-teal judicial stole ending neatly at knee height + diamond courtroom seal clasp
m.bar('stole_l', 'body', P(-1.45, 28.3, -2.95), P(-1.8, 9.6, -3.75), [R(1.45), 1], stole, { ref: [-0.15, 0, -1] });
m.bar('stole_r', 'body', P(1.45, 28.3, -2.95), P(1.8, 9.6, -3.75), [R(1.45), 1], stole, { ref: [0.15, 0, -1] });
m.tilt('seal', 'body', P(0, 27.4, -3.45), [R(1.85), R(1.85), R(0.95)], [0, 0, 45], clasp);
m.tilt('seal_in', 'body', P(0, 27.4, -3.72), [R(0.92), R(0.92), R(0.75)], [0, 0, 45], stoneDark);

// Sleek pleated dark judicial robe panels
const robeSeg = (nm, parent, a, topY, rx0, rz0, botY, rx1, rz1, w) => {
  const rad = a * Math.PI / 180, sx = Math.sin(rad), cz = -Math.cos(rad);
  m.bar(nm, parent, P(sx * rx0, topY, cz * rz0), P(sx * rx1, botY, cz * rz1), [R(w), 1], robe, { ref: [sx, 0, cz] });
};
[-105, -75, -45, -16, 16, 45, 75, 105].forEach((a, i) => {
  robeSeg('rb_' + i, 'body', a, 24.0, 4.4, 2.8, 0.2 + (i % 2) * 0.25, 5.5, 4.1, 3.1);
});

// Animated curved pleated rear cloak (`cape` bone)
m.joint('cape', 'body', P(0, 28.6, 2.2));
[-134, -157, 180, 157, 134].forEach((a, i) => {
  robeSeg('cp_' + i, 'cape', a, 28.6, 4.5, 2.5, 0.3 + (i % 2) * 0.3, 5.6, 4.8, 3.3);
});

// Subtle dark slate shoes grounded at y = 0
m.box('body', P(-2.8, 0, -3.5), [R(2.1), R(1.4), R(3.2)], ironBand);
m.box('body', P(0.7, 0, -3.5), [R(2.1), R(1.4), R(3.2)], ironBand);

// ==================== MONUMENTAL GRIM CARVED STONE FACE (HEAD, y = 29.4..39.0) ====================
m.joint('head', 'body', P(0, 29.4, -0.1));

// Carved stone neck pillar anchoring solidly into body collar
m.box('head', P(-2.2, 28.1, -1.9), [R(4.4), R(2.7), R(3.8)], stoneDark);

// Sculpted monolithic stone cranium + seamless chamfered tapered courtroom stone crown!
m.box('head', P(-3.55, 30.2, -2.5), [R(7.1), R(7.4), R(5.3)], stone);
m.box('head', P(-3.0, 30.6, 2.2), [R(6.0), R(6.6), R(1.3)], stoneDark);
m.box('head', P(-3.2, 37.1, -3.05), [R(6.4), R(1.3), R(5.4)], stone, { detail: { north: browCrack } });
m.tilt('crn_l', 'head', P(-2.7, 38.0, -0.5), [R(1.6), R(1.4), R(5.3)], [0, 0, 32], stone);
m.tilt('crn_r', 'head', P(2.7, 38.0, -0.5), [R(1.6), R(1.4), R(5.3)], [0, 0, -32], stone);
m.box('head', P(-2.35, 38.05, -2.5), [R(4.7), R(0.95), R(4.7)], stone); // flat bevelled icy-teal top stone crest

// Continuous monolithic carved stone cheek/jowl columns framing the deeply recessed face cleanly!
m.box('head', P(-3.75, 30.2, -3.65), [R(1.5), R(6.7), R(3.2)], stone);
m.box('head', P(2.25, 30.2, -3.65), [R(1.5), R(6.7), R(3.2)], stone);
m.box('head', P(-3.95, 31.8, -2.5), [R(0.9), R(5.4), R(3.4)], stoneDark);
m.box('head', P(3.05, 31.8, -2.5), [R(0.9), R(5.4), R(3.4)], stoneDark);

// HEAVY ANGRY FURROWED STONE BROWS (\ /) catching cold pale-teal spotlight on top!
m.tilt('brow_l', 'head', P(-1.85, 36.2, -3.7), [R(3.7), R(1.45), R(2.3)], [10, 8, 16], stone);
m.tilt('brow_r', 'head', P(1.85, 36.2, -3.7), [R(3.7), R(1.45), R(2.3)], [10, -8, -16], stone);
m.box('head', P(-0.85, 35.25, -4.15), [R(1.7), R(1.3), R(1.3)], stoneDark);

// DEEP SHADOWED CARVED EYE SOCKETS + EERIE RECESSED ICY-TEAL GAZE GLINTS
m.box('head', P(-2.85, 34.0, -3.55), [R(5.7), R(1.85), R(1.5)], voidBlack);
m.box('head', P(-2.15, 34.5, -3.92), [1, 1, 1], eyeGlint, { inflate: -0.24 });
m.box('head', P(1.4, 34.5, -3.92), [1, 1, 1], eyeGlint, { inflate: -0.24 });

// SHARP CHISELLED STRAIGHT STONE NOSE BRIDGE & GAUNT CARVED CHEEKBONES
m.tilt('nose', 'head', P(0, 34.55, -4.1), [R(1.35), R(2.7), R(1.75)], [-8, 0, 0], stone);
m.box('head', P(-2.9, 33.25, -3.8), [R(1.9), R(0.95), R(1.35)], stone);
m.box('head', P(1.0, 33.25, -3.8), [R(1.9), R(0.95), R(1.35)], stone);

// WIDE OPEN DOWNTURNED GRIM MOUTH (∩): truly wide open dark chasm, flush carved frown arch (NO moustache!)
m.box('head', P(-2.4, 30.35, -3.55), [R(4.8), R(2.65), R(1.8)], voidBlack); // WIDE OPEN black mouth abyss!
// Flush carved stone upper frown arch (high in center, seamlessly tucked inside monolithic cheek jowls!)
m.box('head', P(-1.25, 32.85, -3.88), [R(2.5), R(0.85), R(1.3)], stone);
m.tilt('ulip_l', 'head', P(-1.85, 32.35, -3.62), [R(1.65), R(0.9), R(1.2)], [0, 4, -32], stone);
m.tilt('ulip_r', 'head', P(1.85, 32.35, -3.62), [R(1.65), R(0.9), R(1.2)], [0, -4, 32], stone);
// Lowered stern carved stone chin arching subtly UP in the center beneath the wide downturned chasm!
m.box('head', P(-1.4, 29.85, -3.95), [R(2.8), R(1.05), R(1.75)], stone);    // stern raised central lower lip
m.box('head', P(-2.85, 29.55, -3.75), [R(5.7), R(0.95), R(1.9)], stoneDark); // solid heavy squared stone jawline

// ==================== CLOSE-HELD ARMS, STONE HANDS, CRISP T-SHAPED STONE GAVEL & ARCHED LAW TABLET ====================
// RIGHT ARM (x > 0): held close to side (x <= +6.3!), raising an unmistakable carved STONE GAVEL clear of collar seal!
m.joint('arm_r', 'body', P(4.7, 27.6, -0.2));
m.taper('ar_slv', 'arm_r', Q([[4.7, 27.6, -0.2], [5.1, 23.6, -0.6], [4.95, 20.6, -1.6]]), k([2.4, 2.8]), k([2.5, 3.0]), robe, { parts: 3 });
m.taper('ar_cuff', 'arm_r', Q([[4.95, 20.8, -1.6], [4.55, 21.5, -3.4]]), k([2.3, 2.7]), k([2.1, 2.4]), robe, { parts: 2 });
m.box('arm_r', P(3.85, 20.4, -3.6), [R(1.3), R(1.9), R(1.0)], voidBlack);
m.tilt('hand_r', 'arm_r', P(4.3, 21.7, -4.25), [R(1.65), R(1.95), R(1.65)], [8, -12, 0], stoneHand);
for (let i = 0; i < 4; i++) {
  m.box('arm_r', P(3.5, 22.25 - i * 0.42, -4.95), [R(1.5), 1, R(1.0)], stoneHand, { inflate: -0.2 });
}
// HEAVY CARVED STONE GAVEL raised clearly above throat seal (stays strictly within x <= +6.3!)
m.taper('gavel_sh', 'arm_r', Q([[4.5, 17.6, -4.45], [4.35, 22.8, -5.0], [4.25, 28.0, -5.6]]), k(0.95), k(1.05), handleMat, { parts: 4 });
m.box('arm_r', P(3.95, 17.0, -5.0), [R(1.1), R(1.0), R(1.1)], ironBand);
// Octagonal stone gavel head angled clearly visible from BOTH front & side views, bright stone striking ends protruding past dark iron bands!
m.tilt('gav_a', 'arm_r', P(4.25, 28.3, -5.65), [R(4.6), R(2.5), R(2.1)], [-6, 36, -10], stone);
m.tilt('gav_b', 'arm_r', P(4.25, 28.3, -5.65), [R(4.6), R(2.0), R(2.6)], [-6, 36, -10], stone);
// Recessed dark iron bands aligned EXACTLY along local +x of ry=36 deg: (+0.809, -0.17, -0.588)
m.tilt('gav_b1', 'arm_r', P(5.34, 28.08, -6.44), [R(0.8), R(2.65), R(2.3)], [-6, 36, -10], ironBand);
m.tilt('gav_b2', 'arm_r', P(3.16, 28.52, -4.86), [R(0.8), R(2.65), R(2.3)], [-6, 36, -10], ironBand);

// LEFT ARM (x < 0): held close to side (x >= -6.1!), stone hand clasping an ARCHED carved stone decree tablet!
m.joint('arm_l', 'body', P(-4.7, 27.6, -0.2));
m.taper('al_slv', 'arm_l', Q([[-4.7, 27.6, -0.2], [-5.1, 23.4, -0.6], [-4.9, 20.4, -1.5]]), k([2.4, 2.8]), k([2.5, 3.0]), robe, { parts: 3 });
m.taper('al_cuff', 'arm_l', Q([[-4.9, 20.6, -1.5], [-4.0, 21.0, -3.4]]), k([2.3, 2.7]), k([2.0, 2.3]), robe, { parts: 2 });
m.tilt('hand_l', 'arm_l', P(-3.55, 21.2, -4.05), [R(1.6), R(1.85), R(1.4)], [8, 22, -8], stoneHand);
for (let i = 0; i < 3; i++) {
  m.taper('fl_' + i, 'arm_l', Q([[-3.3, 21.7 - i * 0.42, -4.35], [-2.55, 21.6 - i * 0.38, -4.7]]), 0.78, 0.32, stoneHand, { parts: 2 });
}
m.tilt('tablet', 'arm_l', P(-2.55, 21.8, -4.2), [R(3.3), R(4.8), R(0.85)], [6, 14, -5], stoneDark, { detail: { north: tabletLines } });
m.tilt('tab_arch', 'arm_l', P(-2.65, 24.45, -4.35), [R(2.5), R(1.2), R(0.9)], [6, 14, -5], stone);
m.tilt('tab_base', 'arm_l', P(-2.45, 19.35, -4.05), [R(3.5), R(0.75), R(0.95)], [6, 14, -5], stone);

module.exports = { judge: m.done() };
