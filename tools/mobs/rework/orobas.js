// Orobas, Living Rainbow (Ancient) - rebuilt from the STS2 painting, 2026-12-29. Read off the art (28 px tall, built 1.4x):
//   * the head is ONE enormous glossy white eyeball looking straight out, built as a rounded 12-facet convex sphere with a
//     12-sided stepped rim and circular front plate: a smooth upright oval golden-orange iris (bright yellow core, streaked
//     apricot-orange middle, smooth terracotta rim), tall black slit pupil, and one clean white gloss spot upper-right;
//   * tightly wrapped round the eyeball and continuing round the back of the head are stacked pastel-lilac bellows lid rings;
//   * a lush multi-layered crest of pale feathery gill strands (icy blue, soft lilac, blush pink) sweeping up and back over
//     the brow, cheeks, and the back of the head;
//   * a graceful S-curved axolotl/sea-slug body: soft lilac upper flanks, warm cream-pink belly, faint yellow spots,
//     curving smoothly up into a curled tail;
//   * many short overlapping backward-leaning feathery strands along the back and tail: alternating pale blue, pink, lilac
//     behind the head, transitioning through butter yellow to lush yellow-green and mint at the tail;
//   * six tiny delicate apricot-orange legs tucked along the belly, each ending in three little splayed toes.
// Bones: body (root), head (pivot at the neck), tent_0..7 (the top gills), tail, tail_1, leg_fl/ml/bl/fr/mr/br.
const { model, solid, stripe3, spot3, fade3, mottle3 } = require('../sculpt');

const EC = [0, 22];   // centre of the eye (x, y)
const liftDown = k => (p, n) => (n[1] < -0.1 ? n[1] * k : 0);

// circular 12x12 mask for the front eye plate (no square corners)
const eyeCircleMask = (f, x, y, w, h) => (x + 0.5 - w / 2) ** 2 + (y + 0.5 - h / 2) ** 2 <= 5.85 ** 2;

// crisp pixel-mapped smooth upright oval iris (widths 4-6-6-8-8-8-8-6-6-4) + black slit pupil + one crisp white gloss on upper-right
const IRIS_ROWS = [
  '............',
  '....cRRc....',
  '...rOpPOc...',
  '...ROPPgOR..',
  '..cOYPPgOc..',
  '..ROYPPYOR..',
  '..ROYPPYOR..',
  '..cOYPPYOc..',
  '...ROPPOR...',
  '...rOpPOc...',
  '....cRRc....',
  '............',
];
const IRIS_COL = {
  P: '#120c12',   // deep black slit pupil
  p: '#2a1616',   // soft rounded pupil ends
  Y: '#fad858',   // bright golden-yellow inner iris
  O: '#f09432',   // warm apricot-orange middle iris
  R: '#cc5422',   // burnt terracotta iris rim
  c: '#da6a32',   // softened anti-aliased oval corner
  r: '#d6642e',   // softened oval edge
  g: '#ffffff',   // single clean upper-right gloss spot
};
const irisDetail = {
  north: (x, y) => {
    const ch = IRIS_ROWS[y]?.[x];
    if (!ch || ch === '.') return null;
    if (ch === 'O' && ((x + y) % 2 === 0)) return '#e6842a';   // subtle radial orange texture
    return IRIS_COL[ch] || null;
  },
};

// bright pearl-white eyeball: lower facets stay light (#dcd6e2), never dark grey
const eyeFrontMat = solid(['#ffffff', '#fefbfc', '#faf4f9', '#f3eaf4'], { y: [15, 29], grad: 0.3, start: 0.02 });
const eyeDomeMat = solid(['#fff6fb', '#fbeef8', '#f4e2f2', '#ead3ea'], { y: [14, 30], grad: 0.35, start: 0.0, paint: liftDown(1.6) });
const folds = stripe3('#9e82c4', { at: p => p[2] * 1.1 + Math.hypot(p[0] - EC[0], p[1] - EC[1]) * 0.45, period: 2.2, width: 0.6, soft: 0.5, amount: 0.48 });
const lid = solid(['#ecd6fb', '#dcc0f3', '#caa8e6', '#b68fd8', '#a27ac8'], { y: [12, 32], grad: 1.25, start: 0.16, paint: [(p, n) => (n[1] < 0.35 ? { color: '#bb8fe2', t: 0.62 } : 0), folds, mottle3(0.2, 5, 4)] });
const skin = solid(['#fde4e2', '#f7d0d2', '#eebcc8', '#dfa5bb', '#cc90ae'], { y: [10, 32], grad: 1.25, start: 0.22, paint: [
  (p, n) => (n[1] < 0.35 ? { color: '#e79dbb', t: n[1] < -0.55 ? 0.8 : 0.6 } : 0),
  fade3('#cbb0e4', { at: p => p[1] - Math.max(0, p[2] - 10) * 0.48, from: 15.2, to: 19.2, amount: 0.85 }),
  fade3('#e4eeb2', { at: p => p[2] + (p[1] - 20) * 0.5, from: 22, to: 30, amount: 0.5 }),
  spot3('#f6e49c', { cell: 3.8, r: 0.85, amount: 0.65, seed: 3 }), mottle3(0.2, 4, 2)] });
const leg = solid(['#f8bc84', '#eca26c', '#dc8854', '#c27040'], { y: [5, 15], grad: 1.4, start: 0.35 });

const tip = (from, to, centre) => fade3('#fafdff', { at: p => Math.hypot(p[0] - centre[0], p[1] - centre[1], p[2] - centre[2]), from, to, amount: 0.28 });
const GILL_PAL = [
  ['#d6eefc', '#b4daf6', '#90c0ea'],   // icy sky blue
  ['#e4d4fa', '#ccb4f0', '#b294e0'],   // soft lilac
  ['#f8d4e6', '#eab4d0', '#d892b6'],   // pale blush pink
  ['#d6f4ee', '#b2e4da', '#8ed0c4'],   // pale seafoam
];
const gillMat = i => solid(GILL_PAL[i % GILL_PAL.length], { y: [18, 40], grad: 0.75, start: 0.25, paint: [liftDown(0.45), tip(11, 17, [0, 22, -7])] });

// dorsal feather palette: pale blue, blush pink, pastel lilac -> butter yellow -> yellow-green -> mint
const PLUME_PAL = [
  ['#d4ecfc', '#b0d8f4', '#8ebee6'],   // 0 pale blue
  ['#f8d0e4', '#eab0cc', '#d68eb2'],   // 1 blush pink
  ['#e4d0f8', '#cab0ec', '#b090dc'],   // 2 pastel lilac
  ['#faf0ae', '#eee084', '#dac65e'],   // 3 butter yellow
  ['#dff494', '#c4e876', '#a8d25a'],   // 4 yellow-green
  ['#bef09a', '#9ee27e', '#80ca64'],   // 5 lime-mint
  ['#a6eeb0', '#86e096', '#68c87c'],   // 6 seafoam-mint
];
const plumeMat = k => solid(PLUME_PAL[k % PLUME_PAL.length], { y: [18, 42], grad: 0.7, start: 0.22, paint: [liftDown(0.4), mottle3(0.15, 4, k + 2)] });

const m = model();
m.joint('body', null, [0, 16, 2]);
// soft S-curved body behind and below the head
m.ball('chest', 'body', [0, 16.5, 0.5], [11, 10, 11], skin, { cut: 3 });
m.ball('belly', 'body', [0, 15.8, 6.5], [11, 10, 11], skin, { cut: 3 });

// ---------------------------------------------------------------- the head: true rounded 12-facet eyeball + bellows lid wrapping all round
m.joint('head', 'body', [0, 19.5, -3]);
// compact solid white backing core tucked strictly inside the dome (no square corners ever peek out)
m.box('head', [-4.5, 17.5, -13.8], [9, 9, 6], eyeDomeMat);
// 12-facet gently sloped convex eyeball dome around the -z facing axis (over: 0 so inner edge stays strictly behind eye_front)
for (let i = 0; i < 12; i++) {
  const a = (i + 0.5) * Math.PI / 6, c = Math.cos(a), s = Math.sin(a);
  const p0 = [c * 7.8, EC[1] + s * 7.8, -10.4];
  const p1 = [c * 4.3, EC[1] + s * 4.3, -12.8];
  m.bar('edome_' + i, 'head', p0, p1, [5, 2], eyeDomeMat, { ref: [c * 2.4, s * 2.4, -3.5], over: 0 });
}
// two flat white discs in front of the sloping facets: they face the viewer, so the white of the eye keeps one light tone
const disc = r => (f, x, y, w, h) => (x + 0.5 - w / 2) ** 2 + (y + 0.5 - h / 2) ** 2 <= r * r;
m.box('head', [-8, EC[1] - 8, -13.0], [16, 16, 0], solid(['#f3e6f4', '#ecdcef', '#e2cee8'], { y: [14, 30], grad: 0.8, start: 0.1 }), { mask: disc(7.75) });
m.box('head', [-7, EC[1] - 7, -14.0], [14, 14, 0], solid(['#fdf8fc', '#f8f0f8', '#f0e4f1'], { y: [15, 29], grad: 0.8, start: 0.1 }), { mask: disc(6.9) });
// 12-sided white bevel rim tucked just behind the circular front plate (r = 3.2..5.2, z = -14.85..-13.85) so side view is closed
m.ring('eye_step', 'head', [0, EC[1], -14.35], 4.2, 12, [2, 1], eyeDomeMat, { axis: [0, 0, 1] });
// circular 12x12 flush front plate (0-thick -> zero side-wall box outline, facing straight -z) carrying the oval iris & slit pupil
m.box('head', [-6, EC[1] - 6, -14.92], [12, 12, 0], eyeFrontMat, { mask: eyeCircleMask, detail: irisDetail });

// stacked pastel-lilac bellows lid rings wrapping around the eyeball and tapering smoothly round the back of the head
m.ring('lid_rim1', 'head', [0, EC[1], -10.8], 8.5, 12, [3, 4], lid, { axis: [0, 0, 1] });
m.ring('lid_rim2', 'head', [0, EC[1], -7.8], 9.0, 12, [3, 4], lid, { axis: [0, 0, 1] });
m.ring('lid_rim3', 'head', [0, EC[1], -4.8], 8.2, 12, [3, 4], lid, { axis: [0, 0, 1] });
m.ring('lid_rim4', 'head', [0, EC[1], -2.6], 6.4, 10, [3, 3], lid, { axis: [0, 0, 1] });
m.ball('lid_cap', 'head', [0, EC[1], -4.6], [12, 12, 6], lid, { cut: 3 });

// head gill crest: main row sweeping up and back (middle 8 on tent_0..7)
const GILLS = [18, 34, 50, 66, 82, 98, 114, 130, 146, 162];
let tn = 0;
GILLS.forEach((a, i) => {
  const rad = a * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad);
  const side = i === 0 || i === GILLS.length - 1;
  const L = side ? 12.8 : 14.2 + (i % 2) * 1.4;
  const pt = (r, dy, z) => [c * r, EC[1] + s * r + dy, z];
  let bone = 'head';
  if (!side) { bone = 'tent_' + tn++; m.joint(bone, 'head', pt(8.4, 0, -7.8)); }
  m.taper('gill_' + i, bone, [pt(8.2, 0, -7.8), pt(11.2, 1.8, -5.8), pt(L - 0.8, 2.8, -2.2), pt(L + 0.4, 2.4, 1.2)], [1.9, 1.4], [0.85, 0.75], gillMat(i), { ref: [0, 0, 1], parts: 3 });
});
// front wispy brow row
[42, 66, 90, 114, 138].forEach((a, i) => {
  const rad = a * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad);
  const pt = (r, dy, z) => [c * r, EC[1] + s * r + dy, z];
  m.taper('bgill_' + i, 'head', [pt(8.5, 0, -9.8), pt(10.8, 1.3, -8.8), pt(12.5, 2.2, -6.2)], [1.6, 1.2], [0.75, 0.65], gillMat(i + 2), { ref: [0, 0, 1], parts: 2 });
});
// rear gill strands growing from the back bellows rings (outer + inner crown rows) so the back of the head flows into the plume
[26, 48, 70, 90, 110, 132, 154].forEach((a, i) => {
  const rad = a * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad);
  const r0 = 7.2, r1 = 10.2 + (i % 2) * 0.9;
  m.taper('rgill_' + i, 'head', [
    [c * r0, EC[1] + s * r0, -4.4],
    [c * (r0 + 1.6), EC[1] + s * (r0 + 1.6) + 1.2, -2.0],
    [c * r1, EC[1] + s * r1 + 1.8, 1.2],
  ], [1.7, 1.3], [0.75, 0.65], gillMat(i + 1), { ref: [0, 0, 1], parts: 2 });
});
[55, 78, 102, 125].forEach((a, i) => {
  const rad = a * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad);
  m.taper('ngill_' + i, 'head', [
    [c * 5.2, EC[1] + s * 5.2, -2.8],
    [c * 6.4, EC[1] + s * 6.4 + 1.4, -0.4],
    [c * 7.2, EC[1] + s * 7.2 + 2.2, 2.4],
  ], [1.6, 1.3], [0.7, 0.6], gillMat(i), { ref: [0, 0, 1], parts: 2 });
});
// gentle upward-curling cheek wisps
for (const [k, s] of [['l', -1], ['r', 1]]) {
  m.taper('cheek_g_' + k, 'head', [[s * 8.6, 21.5, -8.4], [s * 10.6, 25.0, -7.8], [s * 10.2, 29.0, -5.8]], [1.6, 1.2], [0.75, 0.65], gillMat(0), { ref: [0, 0, 1], parts: 2 });
}

// ---------------------------------------------------------------- S-curved tail rising up and curling back
m.joint('tail', 'body', [0, 16.2, 10]);
m.taper('tail_a', 'tail', [[0, 16.0, 9.2], [0, 17.4, 14.5], [0, 21.0, 18.5]], [9.5, 9.0], [7.0, 6.8], skin, { parts: 7, ref: [0, 1, 0] });
m.joint('tail_1', 'tail', [0, 20.5, 18]);
m.taper('tail_b', 'tail_1', [[0, 20.5, 18], [0, 25.2, 21.2], [0, 30.2, 23.2], [0, 32.2, 26.8]], [6.8, 6.6], [2.4, 2.2], skin, { parts: 6, ease: 1.2, ref: [0, 1, 0] });

// many lush overlapping soft feather strands (4.5-6.2 px long) leaning back, alternating left/right along back & tail
// colours: pale blue (0), pink (1), lilac (2) -> butter yellow (3) -> yellow-green (4) -> lime-mint (5) -> seafoam-mint (6)
const STRANDS = [
  ['body', [-1.8, 20.2, 0.0], [-1.1, 5.8, 3.2], 0],
  ['body', [1.6, 20.4, 0.7], [1.2, 6.2, 3.4], 1],
  ['body', [-0.4, 20.6, 1.5], [-0.5, 7.0, 3.6], 2],
  ['body', [2.4, 19.8, 2.2], [1.6, 5.5, 3.4], 0],
  ['body', [-2.3, 19.6, 2.8], [-1.5, 5.8, 3.6], 1],
  ['body', [0.6, 20.3, 3.6], [0.6, 7.2, 3.8], 2],
  ['body', [-1.5, 19.8, 4.6], [-1.2, 6.5, 3.8], 0],
  ['body', [2.1, 19.6, 5.2], [1.5, 6.0, 3.8], 1],
  ['body', [-0.3, 20.2, 6.1], [-0.4, 7.4, 4.0], 2],
  ['body', [-2.5, 19.2, 6.8], [-1.6, 5.8, 3.6], 1],
  ['body', [1.6, 19.7, 7.6], [1.2, 6.6, 4.0], 0],
  ['body', [-1.0, 19.8, 8.6], [-1.0, 7.0, 4.0], 2],
  ['tail', [1.9, 19.8, 9.8], [1.3, 6.4, 4.0], 1],
  ['tail', [-0.5, 20.4, 10.8], [-0.6, 7.2, 4.0], 3],
  ['tail', [-2.4, 19.8, 11.6], [-1.5, 6.0, 3.8], 2],
  ['tail', [1.5, 20.6, 12.6], [1.1, 7.0, 4.0], 3],
  ['tail', [-1.2, 21.2, 13.6], [-1.1, 6.8, 4.0], 4],
  ['tail', [2.2, 21.4, 14.6], [1.5, 6.0, 4.0], 3],
  ['tail', [0.2, 22.5, 15.6], [0.3, 6.8, 4.0], 4],
  ['tail', [-1.9, 22.6, 16.6], [-1.3, 6.0, 3.8], 4],
  ['tail_1', [1.5, 24.4, 18.0], [1.1, 6.2, 4.0], 5],
  ['tail_1', [-0.8, 25.5, 19.0], [-0.8, 6.6, 4.2], 4],
  ['tail_1', [2.0, 26.8, 20.0], [1.4, 5.8, 4.2], 5],
  ['tail_1', [-1.6, 28.0, 20.8], [-1.2, 5.8, 4.2], 5],
  ['tail_1', [0.4, 29.5, 21.8], [0.4, 6.0, 4.4], 6],
  ['tail_1', [-1.3, 30.6, 23.0], [-1.1, 5.2, 4.4], 5],
  ['tail_1', [1.3, 31.2, 24.0], [1.1, 5.0, 4.4], 6],
  ['tail_1', [0.0, 31.8, 25.2], [0.0, 4.8, 4.6], 6],
];
STRANDS.forEach(([bone, r, d, k], i) => {
  const root = [r[0], r[1] - 1.2, r[2]];
  const mid = [r[0] + d[0] * 0.52, r[1] + d[1] * 0.65, r[2] + d[2] * 0.44];
  const tipP = [r[0] + d[0], r[1] + d[1], r[2] + d[2]];
  m.taper('plm_' + i, bone, [root, mid, tipP], [1.8, 1.4], [0.65, 0.55], plumeMat(k), { ref: [0, 0, 1], parts: 2 });
});
// soft feathery mint fan off the very tip of the tail
[[-2.0, 35.0, 30.6], [2.0, 35.0, 30.6], [0, 32.4, 32.0]].forEach((t, i) => {
  m.taper('fan_' + i, 'tail_1', [[0, 31.8, 26.0], [t[0] * 0.5, (31.8 + t[1]) / 2 + 0.6, (26.0 + t[2]) / 2], t], [1.8, 1.4], [0.7, 0.55], plumeMat(6), { ref: [1, 0, 0], parts: 2 });
});

// ---------------------------------------------------------------- six delicate little orange-pink legs with three splayed toes
for (const [n, hip, knee, ankle] of [
  ['leg_fl', [-3.0, 13.0, -0.5], [-5.2, 10.6, -2.0], [-5.0, 8.2, -3.2]],
  ['leg_ml', [-3.0, 12.6, 5.2], [-5.4, 10.2, 5.0], [-5.4, 8.0, 4.0]],
  ['leg_bl', [-2.8, 13.6, 10.0], [-5.2, 11.6, 11.0], [-5.4, 9.2, 10.4]],
]) {
  m.joint(n, 'body', hip);
  m.taper(n + '_l', n, [hip, knee, ankle], [1.6, 1.6], [1.2, 1.2], leg, { parts: 2 });
  [[-1.4, -0.5, -1.2], [-0.2, -0.8, -1.7], [1.1, -0.5, -1.2]].forEach((d, i) => {
    m.bar(n + '_t' + i, n, [ankle[0] + 0.1, ankle[1] + 0.2, ankle[2] + 0.1], [ankle[0] + d[0] - 0.3, ankle[1] + d[1], ankle[2] + d[2]], [1, 1], leg);
  });
}
m.mirror(/^leg_[fmb]l$/);

module.exports = { orobas: m.done() };
