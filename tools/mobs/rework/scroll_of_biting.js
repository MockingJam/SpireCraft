// Scroll of Biting (Act 3, Glory) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 22 px tall, 22 px wide, seen from
// about yaw -35. K makes the model larger (it is only 1.4 blocks high in the game); sizes.js scales it back.
//   * a purple parchment scroll that floats upright, bent into an S from the side: the sheet leaves the back of the upper roll,
//     sweeps forward and down and curls into the lower roll, which lies in front;
//   * the whole front of the sheet is a mouth: teal, streaked round a dark throat, torn at its lower edge;
//   * six huge flame teeth, full yellow with a thin orange rim and ragged roots, bent like horns and lopsided: three above
//     arching out and down, three below standing up with their tips over the left of the root;
//   * four orange knobs on the ends of the two rolls, each drawn out into a spike;
//   * flared, dark-lined roll ends; reddish runes on the parchment above and below the mouth.
// Bones the animation moves (scripted, it hovers): body, jaw (the lower teeth). There is no `head` on purpose: the game turns
// a head toward the player, which would tear the upper teeth off the sheet.
const { model, solid, mottle3, noise3, smooth, add, scl, sub, norm, cross } = require('../sculpt');

const K = 1.4, P = (x, y, z) => [x * K, y * K, z * K];
const Y = [0, 22 * K];
// distance in the plane of the sheet (x, y in art pixels) to a stroke
const seg = (x, y, [a, b, c, d]) => { const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)); };
// angular strokes on the parchment beside the upper right tooth; those below the mouth are drawn pixel by pixel (SCRIPT)
const RUNES = [[3.4, 15.7, 4, 16.6], [5.3, 16.6, 5.3, 15.5], [5.3, 15.5, 6.3, 15.5]];
const rune = p => (RUNES.some(r => seg(p[0] / K, p[1] / K, r) < 0.36) ? { color: '#80528a', t: 0.7 } : 0);
const SCRIPT = ['.#.............#..#.', '.#..##..###....#..#.', '.####...#.#....#..#.', '........#.#.........'];
const front = n => n[1] - n[2] > 0.5;
const mouth = (p, n) => {
  if (!front(n)) return 0;
  const x = p[0] / K, y = p[1] / K, low = 4.2 + Math.abs(((x + 20.6) % 3.4) - 1.7) * 0.9, high = 15.3 - Math.abs(((x + 21) % 2.8) - 1.4) * 0.7 - Math.max(0, x - 2) * 0.35, wide = 5.9;
  if (y < low || y > high || Math.abs(x) > wide) return y < low && y > low - 0.65 && Math.abs(x) < 5.6 ? { color: '#e8b8b0', t: 0.85 } : rune(p);
  const r = Math.hypot((x - 0.3) / 1.5, (y - 11.6) / 1.05), a = Math.atan2(y - 11.6, x);
  if (r < 1.15) return '#1b2730';
  if (r < 1.6) return '#24434b';
  const s = Math.sin(r * 2.6 + a * 1.0) * 0.5 + 0.5, k = smooth((r - 1.4) / 4);
  return k > 0.85 ? '#2f6470' : s > 0.8 ? '#439791' : s > 0.4 ? '#398a8b' : '#347e82';
};
// the back of the parchment: long soft folds down the sheet, a dark line where it enters the rolls
const behind = (p, n) => {
  if (n[2] - n[1] < 0.5) return 0;
  const x = p[0] / K, y = p[1] / K, b = [-4.6, -0.4, 4.4].reduce((t, c, i) => Math.max(t, 1 - Math.abs(x - c - Math.sin(y * 0.35 + i) * 0.7) / (1.3 + i * 0.2)), 0);
  return y > 16.8 || (y < 5.4 && y > 4.4) ? { color: '#574b76', t: 0.85 } : b > 0 ? { color: '#66598a', t: smooth(b * 1.5) * 0.75 } : 0;
};
const paper = solid(['#b3a3dc', '#a090c9', '#8d7db6', '#7a6ba0', '#685b8a'], { y: Y, grad: 1.2, start: 0.4, paint: [mottle3(0.5, 6, 3), behind, mouth] });
const rollOf = c => solid(['#b3a3dc', '#a090c9', '#8d7db6', '#7a6ba0'], { y: Y, grad: 1.0, start: 0.3, paint: [mottle3(0.5, 5, 6)] });
const flareOf = c => solid(['#b3a3dc', '#a090c9', '#8d7db6', '#7a6ba0'], { y: Y, grad: 1.0, start: 0.3 });
const crease = solid(['#574b76', '#473d62'], { y: Y }), lip = solid(['#ae9fd2', '#9788bc', '#8071a4'], { y: Y, grad: 1, start: 0.4 });
const amberOf = c => solid(['#cd7a22', '#b8691a', '#a96115', '#9f5c14'], { y: [(c[0] - 2) * K, (c[0] + 2) * K], grad: 2.4, start: 0.3, paint: p => { const d = Math.hypot(Math.abs(p[0]) / K - 8.6, p[1] / K - c[0] - 1.7, p[2] / K - c[1] + 0.9); return d < 1.1 ? { color: '#e8902f', t: 0.9 } : 0; } });
const spikeM = solid(['#c0741f', '#a56115', '#8f520f'], { y: Y, grad: 0.6, start: 0.6 });
// the teeth shine: a yellow face with a lighter streak, an even orange rim; the outer left ones are darker inside
const deep = solid(['#ff8a34', '#fb7f28', '#ff7022'], { y: Y, grad: 1, start: 0.6, glow: true, paint: mottle3(0.8, 4, 9) });
const yolkOf = (at, outer) => solid(['#ffdc52', '#f2cb2c', '#e4c244', '#d6b03c'], { y: Y, grad: 0.6, start: 1, glow: true, paint: [mottle3(1.2, 3.5, 4), p => (Math.abs(p[0] / K - at) < 0.36 ? { color: '#ffe27a', t: 0.6 } : 0), ...(outer ? [p => { const t = smooth((-p[0] / K - 5) / 1.4); return t > 0.05 ? { color: '#a27619', t: t * 0.9 } : 0; }] : [])] });
const blue = solid(['#1c86a6', '#136f8d'], { y: Y });

const m = model();
const rod = (n, parent, a, b, w, d, mat, extra) => { for (let i = 0; i < 4; i++) { const g = i * Math.PI / 4; m.bar(n + '_o' + i, parent, a, b, [w, d], mat, { ref: [0, Math.sin(g), Math.cos(g)], ...extra }); } };
/** Bars from a circle of radius r0 round a to one of radius r1 round b (both along x): a smooth flare or, with r1 = 0, a spike. */
const cone = (n, parent, a, b, r0, r1, N, w, mat, inflate = 0) => { for (let i = 0; i < N; i++) { const g = (i + 0.5) * 2 * Math.PI / N, u = [0, Math.sin(g), Math.cos(g)]; m.bar(n + i, parent, add(a, scl(u, r0 - 0.5)), add(b, scl(u, Math.max(0.05, r1 - 0.5))), [w, 1], mat, { ref: u, inflate }); } };
m.joint('body', null, P(0, 11, 0));

// ---- the sheet: an S of slabs, 20 px wide, all painted as one surface
const S = [[17.9, 5.3], [15.6, 5.6], [13.4, 4], [11.2, 0.8], [9, -2.8], [6.6, -4.9], [4.2, -5.15], [2, -5.15]].map(([y, z]) => P(0, y, z));
for (let i = 0; i + 1 < S.length; i++) {
  const v = norm(sub(S[i + 1], S[i])), f = cross(v, [1, 0, 0]);      // f looks to the front
  const F = f[1] - f[2] > 0 ? f : scl(f, -1);
  m.bar('sheet' + i, 'body', S[i], S[i + 1], [20, 1], paper, { ref: F, over: 0.35 });
  for (const s of [-1, 1]) m.bar('hem' + i + (s < 0 ? 'l' : 'r'), 'body', add(S[i], [s * 10, 0, 0]), add(S[i + 1], [s * 10, 0, 0]), [1, 2], lip, { ref: F, over: 0.35, inflate: -0.15 });
}

m.box('body', [-10, 1.45 * K, -5.15 * K - 0.75], [20, 4, 1], paper, { detail: { north: (x, y) => (SCRIPT[y][x] === '#' ? '#a874b8' : null) } });

// ---- the two rolls: they widen to the ends; knobs with a slim smooth spike
for (const [n, y, z, d] of [['up', 19.4, 3.7, 5], ['down', 2.7, -2.8, 6]]) {
  const roll = rollOf([y, z]), amber = amberOf([y, z]);
  rod(n, 'body', P(-6.9, y, z), P(6.9, y, z), d === 5 ? 2 : 3, d, roll);
  for (const s of [-1, 1]) {
    const q = n + (s < 0 ? '_a' : '_b');
    const wide = s > 0 || d === 6 ? 3.9 : 3.5, mid = (wide + d / 2) / 2 - 0.1;
    cone(q + '_flare', 'body', P(s * 3.4, y, z), P(s * 6.7, y, z), d / 2 + 0.05, mid, 8, 3, flareOf([y, z]), -0.05);
    cone(q + '_lip', 'body', P(s * 6.5, y, z), P(s * 7.8, y, z), mid, wide, 8, 3, lip);
    rod(q + '_dark', 'body', P(s * 6.6, y, z), P(s * 7.5, y, z), 2, 5, crease);
    m.ball(q + '_knob', 'body', P(s * 8.8, y, z), [6, 6, 6], amber, { cut: 2, inflate: -0.3 });
    cone(q + '_spike', 'body', P(s * 10.2, y, z), P(s * 13.3, y, z), 1.7, 0, 8, 1, spikeM, -0.1);
  }
}

// ---- the teeth: flames that bend and thin out to a point. A thin orange blade carries a thicker yellow one that is a little
// narrower, so an even orange rim is left; the root ends in ragged lobes on the sheet with a blue shadow round them
m.joint('jaw', 'body', P(0, 5.6, -4.6));
/** pts: the middle line from the root to the tip; width at the root (art px); across: the direction of the width there; down: along the sheet away from the tooth. */
const tooth = (n, parent, pts, width, across, down, mat, lobes) => {
  const A = norm(across), Q = pts.map(p => P(...p)), W = width * K, face = norm(cross(A, norm(sub(Q[1], Q[0])))), T = norm(down), N = norm(cross(T, [1, 0, 0])), out = N[2] < 0 ? N : scl(N, -1);
  m.taper(n + '_rim', parent, Q, [W, 0.8], [-0.3, 0.2], deep, { parts: 10, ref: face, ease: 1.2 });
  const last = Q.length - 1, short = [...Q.slice(0, last), add(scl(Q[last - 1], 0.07), scl(Q[last], 0.93))];
  m.taper(n + '_fire', parent, short, [W - 1.3, 2], [-0.3, 0.6], mat, { parts: 9, ref: face, ease: 1.2 });
  lobes.forEach((l, i) => {
    const k = (i - (lobes.length - 1) / 2) / lobes.length * W, r = add(Q[0], scl(A, k));
    m.bar(n + '_r' + i, parent, add(r, add(scl(out, 0.5), scl(T, -1.4))), add(r, add(scl(out, 0.5), scl(T, l))), [2, 1], deep, { ref: out });
    m.bar(n + '_b' + i, parent, add(r, scl(T, -1)), add(r, scl(T, l + 0.9)), [3, 1], blue, { ref: out, inflate: -0.1 });
  });
};
const UP = [0.85, 0.3, 0.3], ALONG = [0, -0.7, -0.7], DOWN = [0, -1, 0];
tooth('fang_a', 'body', [[-4.7, 14.2, 3.7], [-5.3, 16.2, 0.5], [-6.1, 15.4, -2.4], [-6.6, 12.6, -4.4]], 4.4, UP, ALONG, yolkOf(-5.2, true), [0.6, 1.3, 0.8, 1.2]);
tooth('fang_b', 'body', [[0.1, 14.9, 4.5], [-0.1, 16.3, 1.2], [-0.6, 15.4, -1.8], [-1.3, 12.8, -3.8]], 4.8, UP, ALONG, yolkOf(0), [0.8, 1.4, 0.9, 1.5]);
tooth('fang_c', 'body', [[4.4, 13.4, 3.1], [4.7, 15, 0.2], [4.5, 14.2, -2.2], [3.9, 12.2, -4]], 4.4, UP, ALONG, yolkOf(5.2), [1.2, 0.7, 1.4, 0.8]);
tooth('fang_d', 'jaw', [[-4.9, 5.8, -5.7], [-5.5, 8.2, -7.6], [-6.1, 11.2, -7.2]], 4.4, [0.95, 0.1, 0], DOWN, yolkOf(-5.2, true), [0.6, 1.2, 0.8, 0.4]);
tooth('fang_e', 'jaw', [[0, 5.2, -5.8], [-0.5, 7.6, -7.4], [-2, 10.7, -7.2]], 5.8, [0.95, 0.22, 0], DOWN, yolkOf(0.1), [0.5, 1.2, 1.5, 0.9, 0.6]);
tooth('fang_f', 'jaw', [[4.7, 6.7, -5.5], [4.5, 8.9, -6.8], [3, 11.5, -6.4]], 4.8, [0.95, 0.3, 0], DOWN, yolkOf(5.1), [0.7, 1.5, 1, 0.5]);

module.exports = { scroll_of_biting: m.done() };
