// Wriggler (Act 1, Overgrowth) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 18 px tall, 19.4 px wide:
//   * a knot of thick ringed worms writhing round one gaping maw - no body to see but a little brown between the worms;
//   * the maw: a tall dark oval (4.3 x 8.8 px) in a brown lip, mostly black-olive; two cream fangs (1.2 x 2.6 px) hanging from
//     above, two standing up from below, 3.5 px of dark between them, a small tooth beside each pair;
//   * a big pale worm that rears up behind and curls its tip over to the left at the very top, brown at its root;
//   * two olive worms standing up at the left and at the right like horns, one stretched out flat to the left, two olive legs
//     that run down to pointed tips on the ground at both sides;
//   * pale worms in front: one looped round the left of the mouth; another one long loop at the right: a high arc over the
//     mouth, brown where it turns down, and back across below it, both blunt tips in the mouth; a fat olive coil at the lower right;
//   * dark olive loops behind (left and top) with air in them, brown arcs over the mouth; a dark ring at every segment.
// Bones the animation moves: body, head (ball, maw, front worms), jaw (lower teeth), tent_0..7 (free worms), seg_1..4 (legs).
// Built 1.3 times as large as the art's own 18 px, so that a worm two pixels thick is as thin as in the art.
const { model, solid, noise3, clamp, smooth, sub, add, scl, dot, norm, len, basis } = require('../sculpt');

const rad = d => d * Math.PI / 180, K = 1.3, PSI = rad(12), CX = 9.7, cs = Math.cos(PSI), sn = Math.sin(PSI);
// art coordinates + d (toward the viewer) -> the model; the art is seen from azimuth 12 (its mouth turned a little to the left)
const at = ([sx, sy, d]) => { const X = sx - CX; return [X * cs + d * sn, sy, X * sn - d * cs].map(v => v * K); };

// ---- colour: walls are painted lighter to make up for the game's shade; a colour that would leave the scale by that loses
// its hue (warm sand turns grey-green), so it is held back as a whole instead
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), toHex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const blend = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
const evened = n => (0.8 / (n[1] >= 0 ? 0.62 + 0.38 * n[1] : 0.62 + 0.22 * n[1])) ** 0.6;   // what the painter multiplies a wall by
const hold = (c, n, gain = 1) => { const k = evened(n), v = hex(c), g = Math.min(gain * k ** (2 / 3), 254 / k / Math.max(...v)); return toHex(v.map(q => q * g)); };
/** paint(p, n) returns the colour itself. */
const coat = (paint, gain) => solid(['#888888', '#888888'], { paint: (p, n) => hold(paint(p, n), n, gain) });
/** Exactly this colour (or c(p)) in the texture, on every face. */
const plain = c => solid(['#888888', '#888888'], { paint: (p, n) => toHex(hex(typeof c === 'string' ? c : c(p)).map(v => v / evened(n))) });

const SKIN = {   // light patches, main colour, rings, gain
  olive: ['#b39527', '#a38521', '#6b560c', 1.22],
  dark: ['#74651b', '#665818', '#3f340b', 1.28],
  pale: ['#e3c07e', '#d2ae68', '#9a6c30', 0.95],
  brown: ['#b1741f', '#9f6616', '#6a4008', 1.15],
};
const m = model();
/**
 * A worm through points of the art (or real ones), full thickness to its end: bars from point to point, each hung on the one
 * before. Every other piece lies a hair nearer, so that the pieces do not flicker where they overlap at a bend. A dark ring goes
 * round it about every 3 pixels, always one whole row of texture that no other piece cuts; the row behind it is lighter:
 * segments. tint: [skin, l => how much of it] = another skin along the length.
 */
const FACE = [sn, 0.32, -cs];   // worms of the art turn a flat side to the viewer all along, a little upward into the light
const worm = (name, parent, pts, widths, kind, { tint, real } = {}) => {
  const P = real ? pts : pts.map(at), N = P.length - 1, wide = i => widths[Math.min(i, widths.length - 1)], run = i => sub(P[i + 1], P[i]);
  const bend = (i, j) => { const c = Math.max(-0.5, dot(norm(run(i)), norm(run(j)))); return wide(i) / 2 * Math.sqrt((1 - c) / (1 + c)); };
  let s = 0, z = real ? undefined : FACE;
  const piece = Array.from({ length: N }, (_, i) => {
    const v = norm(run(i)), l = len(run(i)), lo = i ? bend(i, i - 1) : 0, hi = i + 1 < N ? bend(i, i + 1) : 0, n = Math.max(1, Math.round(l + lo + hi + 0.2)), off = -lo + (l + lo + hi - n) / 2;
    const front = basis(v, z).map(r => r[2]), from = s + off; s += l;
    if (real) z = front;
    return { v, n, from, front, a: add(add(P[i], scl(v, off)), scl(front, i % 2 * 0.12)), ring: new Set(), light: new Set() };
  });
  let last = -1.6;
  const end = piece[N - 1].from + piece[N - 1].n;   // no ring on the very tip: it would look like a cap
  piece.forEach((q, i) => {
    for (let r = 0; r < q.n; r++) {
      const x = q.from + r;
      if (i % 2 === 0 && ((i && x < piece[i - 1].from + piece[i - 1].n - 0.15) || (i + 1 < N && x + 1 > piece[i + 1].from + 0.15))) continue;
      if (x - last > 2.4 && x < end - 1.9) { q.ring.add(r); last = x; } else if (x - last < 1.4) q.light.add(r);
    }
  });
  piece.forEach((q, i) => {
    const mat = coat(p => {
      const l = dot(sub(p, q.a), q.v), r = Math.max(0, Math.min(q.n - 1, Math.floor(l + 0.01))), t = tint ? clamp(tint[1](l + q.from)) : 0;
      const [c0, c1, c2] = SKIN[kind].slice(0, 3).map((c, j) => (t ? blend(c, SKIN[tint[0]][j], t) : c));
      return q.ring.has(r) ? blend(c1, c2, 0.85) : blend(c1, c0, q.light.has(r) ? 1 : 0.7 * noise3(p, 4, 4));
    }, SKIN[kind][3]);
    m.bar(i ? name + '_' + i : name, i > 1 ? name + '_' + (i - 1) : i ? name : parent, q.a, add(q.a, scl(q.v, q.n)), [wide(i), wide(i)], mat, { ref: q.front });
  });
};
const flesh = coat(p => blend('#a3681a', '#8a5710', noise3(p, 3, 2)), 1.1);
const lip = coat(p => blend(blend('#a3681a', '#8a5710', noise3(p, 3, 2)), '#6a4008', (Math.atan2(p[1] - 8.9, p[0]) / Math.PI * 9 + 20) % 1 < 0.3 ? 0.7 : 0), 1.1);   // wrinkled all round
const throat = plain(p => (((p[0] + 20.5) % 2) < 0.9 ? '#463a0b' : '#665613'));
const ivory = plain('#ffe4ac'), ivoryEdge = plain('#f0c880');

m.joint('body', null, [0, 6, 0]);
// a small ball under the worms, and the maw in front of it: the lip stands out round it
m.joint('head', 'body', [0, 9, 1]);
m.ball('knot', 'head', [0, 8.8, 0], [9, 11, 9], flesh, { cut: 3 });
const oval = g => [Math.cos(rad(g)) * 4, 8.9 + Math.sin(rad(g)) * 6, -5.8 + 0.4 * Math.abs(Math.sin(rad(g)))];
m.box('head', [-3, 5, -5.3], [6, 8, 1], throat); m.box('head', [-2, 3.5, -5.2], [4, 11, 1], throat);
for (let k = 0; k < 12; k++) m.bar('lip' + k, 'head', oval(k * 30), oval(k * 30 + 30), [k === 8 || k === 9 ? 1 : 2, 3], lip, { ref: [0, 0, -1], over: 0.3 });
m.joint('jaw', 'head', [0, 4, -4]);
/** A fang: two slats that start side by side in the lip and run together at the tip: straight edges, one point. The upper ones
 *  lean out, the lower ones in, so that the light from above falls on them. */
const fang = (name, parent, [x, y, z], [tx, ty, tz]) => {
  const o = { ref: [0, 0, -1] };
  m.bar(name, parent, [x - 0.35, y, z - 0.08], [tx, ty, tz - 0.08], [1, 1], ivory, o);
  m.bar(name + '_e', parent, [x + 0.5, y, z], [tx + 0.08, ty + Math.sign(y - ty) * 0.2, tz], [1, 1], ivoryEdge, o);
};
const small = (name, parent, x, y, tipX, tipY) => m.bar(name, parent, [x, y, -5.7], [tipX, tipY, -5.9], [1, 1], ivoryEdge, { ref: [0, 0, -1] });
fang('t_l', 'head', [-1.5, 14.6, -5.4], [-1, 10.9, -6.6]); fang('t_r', 'head', [1.4, 14.6, -5.4], [0.9, 10.9, -6.6]);
fang('b_l', 'jaw', [-1.5, 3.6, -6.2], [-1, 6.4, -5.7]); fang('b_r', 'jaw', [1.4, 3.6, -6.2], [0.9, 6.4, -5.7]);
small('t_ll', 'head', -2.75, 12.4, -2.5, 10.5); small('t_rr', 'head', 2.75, 12.4, 2.5, 10.5);
small('b_ll', 'jaw', -2.75, 4.7, -2.5, 6.5); small('b_rr', 'jaw', 2.75, 4.7, 2.5, 6.5);

// worms round the mouth, on the head
const R = { real: true };
worm('loop_l', 'head', [[8.3, 11.6, 5.2], [7.1, 11.2, 5.5], [6.2, 10.2, 5.5], [5.95, 8.8, 5.3], [6, 7.4, 5], [5.3, 6, 4.8], [4.9, 4.7, 4.8], [5.4, 3.3, 5], [6.6, 2.5, 5.2]], [2, 2, 2, 2, 2, 2, 1, 1], 'pale');
worm('arc_brown', 'head', [[6.7, 11.5, 3.8], [7.4, 12.2, 4], [8.4, 12.1, 4.2], [9.2, 11.2, 4.4]], [2], 'brown');
worm('arc_olive', 'head', [[8, 12.5, 3], [9, 12.2, 3.6], [10, 11.1, 4], [10.8, 9.8, 4.2]], [2], 'olive');
worm('arc_r', 'head', [[14.5, 4.3, 3.8], [15, 5.6, 3.3], [15.3, 7, 3.3], [15.1, 8.4, 3.8], [14, 9.3, 4.8], [12.4, 9.6, 5.8], [10.8, 9.1, 6.1], [9.4, 8.5, 5.7], [8.1, 8.15, 5.2]], [2], 'pale', { tint: ['brown', l => smooth((l - 0.6) / 1.2) * (1 - smooth((l - 4) / 1.6))] });
worm('low_r', 'head', [[14.5, 3.4, 4.8], [13.3, 4.2, 5.6], [11.9, 5.2, 6.1], [10.6, 6, 5.9], [9.3, 6.7, 5.3]], [2], 'pale');
worm('thin_l', 'head', [[7, 6.7, 5.6], [6.3, 5.7, 5.8], [5.3, 5, 5.8], [4.75, 4.2, 5.4], [4.7, 3.4, 4.8]], [1], 'olive');
worm('thin_r', 'head', [[11.9, 8.6, 6], [11.45, 7.5, 6.3], [12, 6.3, 6]], [1], 'pale');
worm('coil_a', 'head', [[13.9, 8.4, 3.6], [13.3, 7, 4], [12.7, 5.6, 4.2]], [2], 'olive'); worm('coil_b', 'head', [[15, 8, 2.8], [14.4, 6.7, 3.2], [13.8, 5.4, 3.2]], [2], 'dark');
worm('coil_c', 'body', [[11.2, 4.4, 3.6], [12.3, 3, 4], [13.6, 2.9, 3], [14.4, 3.8, 1.6]], [3], 'olive');

// thick worms wound round the sides, the top and the back, so that hardly any of the ball shows; at the left and at the upper
// right they stay inside the two dark loops, which show daylight
worm('wind_r', 'head', [[2.6, 13, -2], [4.6, 11, -0.6], [5.2, 7.6, 0.2], [4.4, 4.2, -0.6]], [3], 'olive', R);
worm('wind_l', 'head', [[-2.6, 13.6, -1.6], [-3.9, 11.4, 0], [-4, 7.6, 0.4], [-3.6, 4, -1]], [2], 'dark', R);
worm('wind_t', 'head', [[-3.4, 13, 1], [-1, 14.2, 1.4], [1.6, 13.4, 2.2], [3.9, 11, 3.4], [4.4, 8, 4]], [3], 'brown', R);
worm('wind_b', 'head', [[-3.6, 11.4, 3.6], [-1.4, 12.2, 5], [1.8, 10.8, 5.4], [4, 7.4, 4.6]], [3], 'olive', R);
worm('wind_c', 'head', [[-3.8, 8.4, 3], [-2.2, 8.4, 5.2], [0.8, 6.6, 5.4], [3.4, 4, 4]], [3], 'dark', R);
worm('wind_d', 'body', [[-3.8, 5.6, 2.4], [-1.6, 5.4, 5], [1.4, 4.6, 4.8]], [2], 'pale', R);

// the free worms, each on a bone of its own that stands in the knot
const free = (bone, name, pts, widths, kind, o = {}) => { m.joint(bone, 'body', o.real ? pts[0] : at(pts[0])); worm(name, bone, pts, widths, kind, o); };
free('tent_0', 'up_l', [[6.6, 10.7, 0], [5, 11, 0.4], [3.8, 11.7, 0.6], [3.55, 13.4, 0.8], [3.35, 15.2, 0.9], [3.3, 16.9, 1]], [2], 'olive');
free('tent_1', 'flat_l', [[7, 7.35, 6], [5, 6.7, 6.4], [3, 6, 6.6], [1.4, 5.4, 6.6], [0.2, 5, 6.6]], [2], 'olive');
free('tent_2', 'rear', [[10.3, 9.8, -2], [10.7, 11.6, -1.7], [11.5, 13.2, -1.3], [12.5, 14.4, -1.1], [13.3, 15.4, -0.9], [13.45, 16.4, -0.8], [12.95, 17.1, -0.7], [12.2, 17.45, -0.7], [11.3, 17.5, -0.7]], [2], 'pale', { tint: ['brown', l => 1 - smooth((l - 4.6) / 1.4)] });
free('tent_3', 'up_r', [[14, 8.4, -0.8], [15.6, 8.6, -0.6], [16.8, 8.8, -0.3], [17.5, 10.1, 0], [17.5, 11.8, 0.2], [17.3, 13.3, 0.4], [17.7, 14.4, 0.5], [18.2, 15.4, 0.5]], [2], 'olive');
free('tent_4', 'ring_l', [[6.4, 10.5, -1.4], [5, 10.3, -1.6], [4, 9.7, -1.8], [3.7, 8.8, -1.8], [4.2, 7.8, -1.6], [5.8, 7.1, -1.2]], [1], 'dark');
free('tent_5', 'ring_t', [[8.8, 11.8, -2.6], [10.4, 12.8, -3], [12.1, 12.9, -3.2], [13.3, 12.2, -3.2], [13.75, 11, -3.1], [13.6, 9.6, -3]], [2], 'dark');
free('seg_1', 'leg_a', [[6.6, 2.9, 0.6], [4.4, 2.7, 1], [2.9, 2.2, 1.4], [1.7, 1.2, 1.6], [0.2, 0.3, 1.8]], [2, 2, 2, 1], 'olive');
free('seg_2', 'leg_b', [[13.4, 3.9, 0.6], [15.6, 4.1, 0.8], [17, 3.4, 1], [17.9, 1.9, 1.2], [19.2, 0.3, 1.5]], [2, 2, 2, 1], 'olive');
// the far side, which the art cannot show: two legs, two that writhe upward
free('seg_3', 'leg_c', [[-2.5, 4.2, 3], [-4, 4.4, 6.4], [-5.4, 3, 8.6], [-6.6, 0.6, 10.6]], [2, 2, 1], 'olive', R);
free('seg_4', 'leg_d', [[3, 4.4, 3], [4.4, 4.8, 6.2], [6.6, 3.4, 8], [8.6, 0.6, 9]], [2, 2, 1], 'dark', R);
free('tent_6', 'back_l', [[-2.4, 9.6, 4], [-3, 10, 7.2], [-3.8, 11.6, 8.6], [-3.7, 13.4, 8.7], [-2.7, 14.6, 8.5]], [2], 'pale', { ...R, tint: ['brown', l => 1 - smooth((l - 1) / 3)] });
free('tent_7', 'back_r', [[2.6, 8.4, 4], [3.8, 8.4, 7], [4.7, 9.6, 8.2], [4.6, 11.6, 8.3]], [2], 'olive', R);

module.exports = { wriggler: m.done() };
