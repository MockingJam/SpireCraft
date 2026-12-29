// Ranwid the Elder (STS2 event NPC) - rebuilt from the painting, 2026-12-29. Model 32 px tall, built 1.4 times as large
// (45 px). What makes him this character, strongest first:
//   * an unbelievably old sage SITTING on a carved grey-blue stone seat, bent far forward, head sunk over the chest;
//   * a huge flowing mass of long hair: silvery-white framing his bald olive dome, darkening into shadowy grey-black as it
//     cascades down over the throne to the floor and spreads out like roots;
//   * long droopy pointed olive-green ears sticking out past his hair with gold ring earrings;
//   * glowing yellow eyes under heavy white brows, big nose, long white beard and moustache down to his clasped hands;
//   * tattered brown tunic, thin olive forearms with hands clasped over a string of maroon beads;
//   * a deep dusty-mauve blanket draped snugly over his lap and legs, flanked by stone armrests with muted slate-violet blocks.
// Colours: skin #9ca260 / #7c8448 / #4c5430; hair #e2ded2 -> #444850; blanket #745066 / #4c3142 / #2c1a26;
// tunic #745034 / #483020; stone #6a7284 / #444a58; lilac stone #6e6a8c / #4a4664.
// Bones: body, head (pivot at the neck), tent_0..4 (long cascading hair strands on body that drift). No arm or leg bones.
const { model, solid, fade3, mottle3, topLight } = require('../sculpt');

const skin = solid(['#a2a866', '#8e9656', '#7c8448', '#646c3a', '#4a522e'], { y: [22, 34], grad: 1.6, start: 0.3, paint: [mottle3(0.45, 3, 5)] });
const arm = solid(['#969c5c', '#80864c', '#6a723c', '#525a30'], { y: [14, 25], grad: 1.2, start: 0.4, paint: [mottle3(0.4, 2.5, 6), topLight(0.45)] });
const hair = solid(['#e4e0d4', '#ccc8bc', '#b0aca2', '#8e8c84', '#6c6c68'], {
  y: [8, 34], grad: 1.3, start: 0.2,
  paint: [mottle3(0.4, 3, 2), fade3('#3c4048', { at: p => p[1], from: 26, to: 3, amount: 0.92 }), p => (Math.sin(p[0] * 1.9 + p[2] * 1.1) > 0.8 ? 0.25 : 0)],
});
const roots = solid(['#5a5c62', '#46484e', '#34363c', '#26282e'], { y: [0, 5], grad: 1.4, start: 0.4, paint: [mottle3(0.45, 3, 4)] });
const beard = solid(['#ece8de', '#d4d0c4', '#b8b4a8', '#969288'], { y: [14, 28], grad: 1.2, start: 0.2, paint: [mottle3(0.35, 2, 7), p => (Math.sin(p[0] * 2.4) > 0.82 ? 0.3 : 0)] });
const tunic = solid(['#745034', '#60422a', '#4e3522', '#3c291b', '#2e1f15'], { y: [10, 26], grad: 1.6, start: 0.5, paint: [mottle3(0.55, 3, 3)] });
const blanket = solid(['#78526a', '#664458', '#543648', '#422838', '#301c28'], {
  y: [0, 17], grad: 1.5, start: 0.25,
  paint: [mottle3(0.45, 5, 8), p => (Math.abs((p[0] * 0.55 + p[1] * 0.85) - 6.5) < 1.1 ? 0.45 : 0)],
});
const stone = solid(['#70788a', '#5c6476', '#4a5060', '#3a3e4c', '#2c303a'], { y: [0, 15], grad: 1.6, start: 0.3, paint: [mottle3(0.55, 3, 9), topLight(0.5)] });
const lilac = solid(['#726e92', '#605c7e', '#4e4a68', '#3c3852'], { y: [6, 16], grad: 1.2, start: 0.3, paint: topLight(0.45) });
const beads = solid(['#a83c56', '#8a2e46', '#6c2236'], { y: [13, 17] });
const gold = solid(['#f4bc44', '#d89a2c', '#aa741c'], { y: [24, 29] });
const glow = solid(['#fbf698', '#f0e660'], { y: [28, 30], glow: true });
const dark = solid(['#3c4224', '#2c3018'], { y: [24, 27] });

const m = model();
const lump = (bone, c, size, mat, k = 0) => { for (const a of [0, 1, 2]) { const s = size.map((v, i) => (i === a ? v : v - 1)); m.box(bone, c.map((v, i) => v - s[i] / 2), s, mat, { inflate: k }); } };
m.joint('body', null, [0, 12, 0]);

// ---------------------------------------------------------------- the carved stone seat and muted violet armrest blocks
m.box('body', [-7.5, 0, -3], [15, 10, 12], stone);
for (const s of [-1, 1]) {
  const k = s < 0 ? '_l' : '_r';
  m.tilt('rest' + k, 'body', [s * 8.8, 10.2, 0.8], [5, 6, 11], [6, 0, s * 4], stone);
  m.tilt('lump_a' + k, 'body', [s * 9.4, 13.4, -2.4], [4, 3, 4], [12, s * 18, s * -8], lilac);
  m.tilt('lump_b' + k, 'body', [s * 10, 12.2, 2.2], [3, 4, 4], [-8, s * -14, s * 10], lilac);
}

// ---------------------------------------------------------------- the dusty-mauve blanket draped snugly over the knees
lump('body', [0, 12.4, -2.6], [15, 5, 11], blanket);
for (const s of [-1, 1]) lump('body', [s * 3.5, 12.4, -7.4], [7, 6, 7], blanket);
m.taper('fall', 'body', [[0, 12.6, -8.8], [0, 6.8, -10.2], [0, 1.4, -10.8]], [14, 5], [13, 4], blanket, { parts: 3 });
for (const s of [-1, 1]) m.taper('side' + (s < 0 ? '_l' : '_r'), 'body', [[s * 6.4, 11.8, -4.4], [s * 6.8, 6.2, -5.8], [s * 7.2, 1.4, -6.4]], [3, 8], [3, 9], blanket, { parts: 2 });
lump('body', [0, 0.8, -8.2], [17, 2, 10], blanket);

// ---------------------------------------------------------------- bent torso in brown rags, thin arms clasped over maroon beads
m.bar('torso', 'body', [0, 11.6, 2.4], [0, 22.8, -1.4], [12, 9], tunic);
lump('body', [0, 23, -1.6], [15, 5, 9], tunic);
for (const s of [-1, 1]) {
  const k = s < 0 ? '_l' : '_r';
  m.card('rag' + k, 'body', [s * 6, 15, -1], [s * 6.4, 10.4, -2], 5, tunic, { face: [s, 0, -0.2], mask: (u, v, w, h) => v < h - (u % 3 === 1 ? 1 : 0) });
  m.taper('sleeve' + k, 'body', [[s * 6.2, 22.6, -1.6], [s * 7.4, 19.2, -4], [s * 7.2, 16.8, -6.4]], [4.2, 4.2], [3.4, 3.4], tunic, { parts: 3 });
  m.taper('fore' + k, 'body', [[s * 7.0, 16.8, -6.6], [s * 4.6, 17.5, -8.8], [s * 1.8, 18.6, -10.4]], [2.5, 2.5], [1.8, 1.8], arm, { parts: 2 });
}
lump('body', [-1.2, 18.6, -10.8], [4, 3, 3], arm);
lump('body', [1.2, 18.8, -11.0], [4, 3, 3], arm);
for (let i = 0; i < 4; i++) m.box('body', [-1.6, 17.2 + i * 0.72, -12.4], [3, 1, 1], arm, { inflate: -0.18 });
// maroon bead necklace hanging cleanly in front of the lap right below the clasped hands
for (let i = 0; i < 7; i++) {
  const t = i / 6, x = -3.8 + t * 7.6, y = 16.9 - Math.sin(Math.PI * t) * 1.4;
  m.box('body', [x - 0.5, y - 0.5, -10.8 - Math.sin(Math.PI * t) * 0.7], [1, 1, 1], beads, { inflate: 0.1 });
}

// ---------------------------------------------------------------- head sunk forward over chest, long droopy ears + gold hoops
m.joint('head', 'body', [0, 24, -2.6]);
m.ball('skull', 'head', [0, 28.8, -5.2], [9, 10, 9], skin, { cut: 2 });
m.box('head', [-3.5, 24.6, -10.1], [7, 6, 2], skin, { detail: { north: (x, y) => (y === 0 && x > 0 && x < 6 ? '#646c3a' : null) } });
m.box('head', [-3, 30.6, -9.8], [6, 2, 1], skin, { detail: { north: (x, y) => (y === 1 && x > 0 && x < 5 ? '#6c743e' : null) } });
for (const s of [-1, 1]) {
  const k = s < 0 ? '_l' : '_r';
  m.box('head', [s * 2 - 1, 28.6, -10.25], [2, 1, 1], glow);
  m.tilt('brow' + k, 'head', [s * 2.4, 30.0, -10.3], [3, 1, 1], [0, 0, s * -16], beard, { inflate: 0.15 });
  m.taper('brow_t' + k, 'head', [[s * 3.6, 29.8, -10], [s * 5.2, 29.1, -9.4]], 1.4, 0.5, beard, { parts: 2 });
  // unmistakable broad leaf-like droopy pointed ears sweeping out & back through the hair + gold ring earrings
  m.taper('ear' + k, 'head', [[s * 4.0, 28.4, -5.8], [s * 7.2, 26.5, -4.8], [s * 10.6, 24.4, -3.6]], [2.6, 3.8], [0.5, 0.8], skin, { parts: 3 });
  m.box('head', [s * 5.0 - 0.5, 24.6, -7.2], [1, 2, 2], gold, { inflate: 0.1, detail: { east: (x, y) => (x === 0 && y === 0 ? '#4a3014' : null), west: (x, y) => (x === 1 && y === 0 ? '#4a3014' : null) } });
}
lump('head', [0, 27.4, -10.6], [2, 3, 2], skin);
m.box('head', [-1.5, 25.6, -10.3], [3, 1, 1], dark, { inflate: -0.05 });
// thick drooping moustache and long white beard down to the hands
m.taper('moustache_l', 'head', [[0, 26.4, -10.5], [-1.8, 25.8, -10.6], [-2.8, 24.2, -10.2]], 1.8, 0.7, beard, { parts: 2 });
m.taper('moustache_r', 'head', [[0, 26.4, -10.5], [1.8, 25.8, -10.6], [2.8, 24.2, -10.2]], 1.8, 0.7, beard, { parts: 2 });
m.taper('beard', 'head', [[0, 25, -8.8], [0, 21.4, -8.8], [0, 17.6, -8.2]], [8, 3], [5, 2], beard, { parts: 3 });
for (const s of [-1, 1]) m.taper('beard_s' + (s < 0 ? '_l' : '_r'), 'head', [[s * 3.4, 26.4, -8.2], [s * 3.4, 22, -8.0], [s * 2.2, 18.2, -7.6]], [3, 3], [1, 1], beard, { parts: 2 });
// white mane cap round the back/sides of the skull + two front shoulder locks on head
m.ball('mane', 'head', [0, 29.6, -3.2], [11, 9, 9], hair, { cut: 2 });
for (const s of [-1, 1]) m.taper('sidelock' + (s < 0 ? '_l' : '_r'), 'head', [[s * 4.6, 30.8, -4.4], [s * 6.4, 25.6, -5.2], [s * 5.8, 20.6, -5.6]], [2.8, 2.2], [1.0, 1.0], hair, { parts: 3 });

// ---------------------------------------------------------------- cascading hair cloak + floor roots on body (fade white -> dark grey)
const STRANDS = [
  [[-4.8, 29.6, -2.6], [-8.8, 21, 1.2], [-10.2, 6, 4.8], [-15, 0.6, 5.8]],
  [[-3.2, 31.4, -1.6], [-6.2, 25, 4.4], [-6.2, 8, 8.8], [-9.2, 0.6, 14.5]],
  [[0, 32.0, -1.8], [0, 26, 5.4], [0, 9, 10.2], [0, 0.6, 16]],
  [[3.2, 31.4, -1.6], [6.2, 25, 4.4], [6.2, 8, 8.8], [9.2, 0.6, 14.5]],
  [[4.8, 29.6, -2.6], [8.8, 21, 1.2], [10.2, 6, 4.8], [15, 0.6, 5.8]],
];
STRANDS.forEach((pts, i) => { m.joint('tent_' + i, 'body', pts[0]); m.taper('strand' + i, 'tent_' + i, pts, [5.8, 2.2], [2.4, 1], hair, { parts: 4 }); });
// broad continuous sheet of hair down the back and sides
m.taper('sheet', 'body', [[0, 30.6, -0.4], [0, 23.4, 5.4], [0, 11.6, 8.4], [0, 2.6, 10.2]], [14, 3], [18, 2], hair, { parts: 3 });
for (const s of [-1, 1]) m.taper('sheet' + (s < 0 ? '_l' : '_r'), 'body', [[s * 5, 29, -1.2], [s * 8, 21.6, 2.4], [s * 9.2, 10.8, 3.8], [s * 10.4, 2.4, 4.4]], [5, 2], [6, 1.5], hair, { parts: 3 });
// dark hair roots spreading across the floor around sides and back (leaving front blanket edge clean)
const ROOTS = [[-160, 13], [-135, 14], [-115, 13], [-55, 13], [-30, 12], [25, 12], [65, 13], [110, 14], [150, 13], [180, 14]];
ROOTS.forEach(([a, l], i) => {
  const r = Math.PI * a / 180, d = [Math.cos(r), 0, -Math.sin(r)], o = [-d[2], 0, d[0]], w = i % 2 ? 1 : -1;
  const at = (t, b) => [d[0] * t + o[0] * b, 0.6, 1.6 + d[2] * t + o[2] * b];
  m.taper('root' + i, 'body', [at(6, 0), at(6 + l * 0.45, w * 1.4), at(6 + l, -w * 0.8)], [3.2, 1], [0.6, 1], roots, { parts: 3, ref: [0, 1, 0] });
});

module.exports = { ranwid: m.done() };
