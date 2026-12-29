// Sludge Spinner (Act 2, Underdocks) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 32 px tall (drops included), 33 px long:
//   * a flat shell standing on edge like a wheel, 26 px high: FIVE lobes that overlap like the blades of a shutter, each one
//     with an orange edge and a dark blue shadow under it; a lens in thickness, fattest at the hub, thin at the rim;
//   * the front lobe is a separate pointed flap, its tip far out in front; under it the shell is open and black inside;
//   * oil-film colours: aqua ground, green and orange pools in the middle of the lobes, blue toward the rim, orange rim;
//   * a big glossy coral-pink ball for a hub, one on each side;
//   * wet black tar limbs out of the opening, forward and down, ending in thick drops with a blue and brown sheen;
//   * a few black drops hanging in the air above the flap.
// Bones the animation moves (scripted): body, head (the limbs), tent_0..3 (each limb), orbit (the drops).
const { model, solid, mottle3, noise3, smooth, sub, add, scl, dot, cross, norm } = require('../sculpt');

const Z = 16.5, YH = 14.5;                                   // the hub: art column 16.5, height 14.5
// ---- the lobes in art coordinates [column, height]; edges = the free orange edge of each one, from the hub out
const E1 = [[16.7, 15.6], [17.5, 19], [17.3, 21.3], [16.4, 23.2], [15.1, 24.8]];
const E2 = [[17.6, 15], [22, 16.2], [25, 18.3], [27.3, 21], [29.3, 25]];
const E3 = [[17.6, 13.8], [24, 11.2], [28, 9.7], [32.3, 8.7]];
const E4 = [[17.2, 13], [18.6, 7.5], [20, 2.4]];
const lobes = [
  { n: 'a', edge: E1, rim: [[13.5, 22.6], [11.5, 20.2], [9, 18.4], [7, 17.7], [5, 17.7]], low: [[6.3, 16.2], [8, 15.3], [10.5, 14.8], [13, 14.8]], lead: [5, 17.7], x: [0.8, 2.2] },
  { n: 'b', edge: E2, prev: E1, rim: [[27, 25.8], [24.5, 26], [21, 25.3], [18.5, 24], [16.6, 22.6]], low: [[15.6, 19]], lead: [16.6, 22.6], x: [1.0, 2] },
  { n: 'c', edge: E3, prev: E2, rim: [[33, 11], [33.2, 14.3], [32.6, 18], [31, 21.4], [29, 23.6]], low: [[24, 19]], lead: [29, 23.6], x: [0.9, 2] },
  { n: 'd', edge: E4, prev: E3, rim: [[23, 3.2], [26, 4.7], [29, 6.8], [31, 9.2]], low: [[25, 12]], lead: [31, 9.2], x: [0.9, 2] },
  { n: 'e', edge: [[14.6, 13], [12, 10.2], [9.6, 8], [7.6, 6]], prev: E4, rim: [[9.6, 6.3], [11.5, 5.8], [15, 4.2], [19.6, 2.9]], low: [[18.8, 8]], lead: [19.6, 2.9], x: [0.9, 1.8] },
];
const seg = (q, a, b) => { const v = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * v[0] + (q[1] - a[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2))); return Math.hypot(q[0] - a[0] - v[0] * t, q[1] - a[1] - v[1] * t); };
const near = (q, line) => Math.min(...line.slice(1).map((b, i) => seg(q, line[i], b)));
// pools of colour: [column, height, half length, half width, degrees, colour, strength]
const GREEN = '#82dc9c', ORANGE = '#ea9468', BLUE = '#6a8cf0';
const pools = {
  a: [[12.6, 19.3, 5, 2.3, 47, ORANGE, 1]],
  b: [[22, 19.6, 4.2, 2.9, 62, GREEN, 1], [25, 24.6, 4.2, 2.1, -8, BLUE, 1], [27.6, 22.6, 2, 1.2, 60, BLUE, 0.7], [28.6, 25.2, 1.5, 0.9, -15, ORANGE, 1]],
  c: [[25.4, 15.2, 5.4, 4.6, 80, GREEN, 0.95], [30, 14.5, 6.2, 1.9, 96, BLUE, 1], [28.6, 10.8, 2.4, 1.2, 0, BLUE, 0.9], [25.5, 15.2, 3.3, 2.3, 85, ORANGE, 1], [29.9, 22, 1.8, 1, -50, ORANGE, 1]],
  d: [[22.8, 9.2, 3.8, 2.4, 30, GREEN, 1], [23.6, 6.2, 4.4, 1.5, 22, BLUE, 1], [28.4, 7.8, 2.4, 1.3, 30, '#4c62a8', 0.9]],
  e: [[14.4, 8.6, 2.9, 2.4, 60, GREEN, 1], [9.8, 7, 2.6, 1.1, 5, BLUE, 1], [17.4, 7.5, 4.8, 1.1, 100, '#5f9c96', 0.7]],
};
const film = l => solid(['#a2eef6', '#92e4ee', '#84d4de'], { y: [2, 26], grad: 1.4, start: 0.4, paint: [
  ...pools[l.n].map(([c, h, a, b, deg, color, k]) => p => {
    const u = p[2] + Z - c, v = p[1] - h, s = Math.sin(deg * Math.PI / 180), o = Math.cos(deg * Math.PI / 180), r = Math.hypot((u * o + v * s) / a, (v * o - u * s) / b), t = smooth((1.45 - r) / 0.9) * k;
    return t > 0.02 ? { color, t } : 0;
  }),
  p => { if (!l.prev) return 0; const d = near([p[2] + Z, p[1]], l.prev); return d < 1.4 ? { color: '#31508c', t: 0.75 } : d < 2.8 ? { color: '#5a9aa4', t: 0.35 } : 0; }] });
const edge = solid(['#f2a880', '#e29670', '#cc8260'], { y: [2, 26], grad: 1.4, start: 0.2 });
const glint = solid(['#d4faff', '#b8f0fa'], { y: [2, 26] });
// the rim by lobe and column: aqua and blue on b, orange on c, brown to slate on d, blue then orange on e; the oil film runs along its middle
const rimTint = { b: c => (c < 21.7 ? '#93d9e0' : c < 27 ? '#6b8ae0' : 0), c: () => 0, d: c => (c > 28.4 ? '#4c5a80' : '#b0704e'), e: c => (c < 11.7 ? '#6b8ae0' : 0) };
const rim = l => solid(['#e8976a', '#d8845c', '#b8704e', '#a0664c'], { y: [2, 26], grad: 2.6, start: 0.2, paint: [mottle3(0.5, 4, 2),
  p => { const color = rimTint[l.n](p[2] + Z); return color ? { color, t: 0.92 } : 0; },
  p => (Math.abs(p[0]) < 0.8 ? { color: noise3(p, 6, 7) > 0.5 ? '#6b8ae0' : p[1] > 9 ? '#86d2d8' : '#5f9fb0', t: 0.9 } : 0)] });
const flapRim = solid(['#b4eef4', '#96dfe8', '#70b8d0', '#5688c0'], { y: [14.6, 21], grad: 3, start: 0 });
const blueRim = solid(['#6a8cf0', '#4f6cc4'], { y: [5, 13], grad: 1, start: 0.3 });
// the ball: a dark coral ring round it, a white crescent at the upper left and a second one at the right
const hub = solid(['#e49a97', '#dd8886', '#d87a79'], { y: [12, 17], grad: 1.4, start: 0.2, paint: (p, n) => { const c = p[2], h = p[1] - YH; if (Math.abs(n[0]) < 0.9) return { color: h > 1 ? '#f8908e' : h > -1 ? '#ee7476' : '#dc5054', t: 1 }; return c < -0.5 && h > -0.5 ? { color: '#dfc2be', t: 1 } : c > 0.5 && h < 0.5 ? { color: '#dfaaa6', t: 1 } : 0; } });
// tar: black, one wet blue line along the top of each limb
const wet = line => (p, n) => { if (n[1] < 0.35) return 0; let best = [99, 0]; line.slice(1).forEach((b, i) => { const a = line[i], t = Math.max(0, Math.min(1, (p[2] - a[2]) / (b[2] - a[2]))), d = Math.abs(p[1] - a[1] - (b[1] - a[1]) * t); if (d < best[0]) best = [d, p[0] - a[0] - (b[0] - a[0]) * t]; }); return best[1] > 0 && best[1] < 1.05 ? { color: '#2c3860', t: 0.85 } : 0; };
const tarOf = line => solid(['#1c212c', '#151a23', '#10141c'], { y: [0, 15], grad: 1.5, paint: wet(line) }), tar = solid(['#1c212c', '#151a23', '#10141c'], { y: [0, 32], grad: 1.5 });
// a drop at c: a thin brown streak in the middle of its side, a blue line over or beside it, black all round. ax: 2 = lying, 1 = hanging
const dropMat = (c, ax, half) => solid(['#1a1f29', '#13171f', '#10131a'], { y: [c[1] - 2, c[1] + 2], paint: (p, n) => { if (Math.abs(p[ax] - c[ax]) > half || Math.abs(n[ax]) > 0.5) return 0; const s = ax === 2 ? n[1] : n[0] * n[2] * 1.5; return Math.abs(n[0]) > 0.9 ? { color: '#8a5c46', t: 1 } : Math.abs(n[0]) > 0.5 && s > 0.5 ? { color: '#3f5190', t: 0.8 } : 0; } });
const inside = solid(['#1a1e28', '#10131a'], { y: [10, 17] });

const m = model();
/** A flat cut-out through any number of points that lie in one plane; the outline is widened by `grow` pixels. */
function poly(name, parent, pts, mat, clip, grow = 0.35) {
  const o = pts[0], n = norm(cross(sub(pts[1], o), sub(pts[pts.length >> 1], o))), Y = norm(sub([0, 1, 0], scl(n, n[1]))), X = cross(Y, n);
  const q = pts.map(p => [dot(sub(p, o), X), dot(sub(p, o), Y)]), lo = [0, 1].map(i => Math.floor(Math.min(...q.map(v => v[i])) - grow)), hi = [0, 1].map(i => Math.ceil(Math.max(...q.map(v => v[i])) + grow));
  const cut = clip.map(p => [dot(sub(p, o), X), dot(sub(p, o), Y)]), ring = [...q, q[0]], inn = c => { let s = false; for (let i = 0; i + 1 < ring.length; i++) { const [a, b] = [ring[i], ring[i + 1]]; if ((a[1] > c[1]) !== (b[1] > c[1]) && c[0] < (b[0] - a[0]) * (c[1] - a[1]) / (b[1] - a[1]) + a[0]) s = !s; } return (s || near(c, ring) < grow) && near(c, cut) > 0.45; };
  m._add(name, parent, o, [0, 1, 2].map(i => [X[i], Y[i], n[i]]));
  m._put(m.map[name], [lo[0], lo[1], 0], [hi[0] - lo[0], hi[1] - lo[1], 0], mat, { mask: (f, px, py, W, H) => inn([px + 0.5 + lo[0], H - py - 0.5 + lo[1]]) });
}

m.joint('body', null, [0, YH, 0]);
for (const l of lobes) {
  // the plane of the lobe: 5 px out at the hub, thin at the rim, its free edge lifted over the next lobe
  const out = l.edge[l.edge.length - 1], u = [l.lead[0] - Z, l.lead[1] - YH], v = [out[0] - Z, out[1] - YH], det = u[0] * v[1] - u[1] * v[0], ru = l.x[0] - 5, rv = l.x[1] - 5;
  const bz = (ru * v[1] - rv * u[1]) / det, by = (u[0] * rv - v[0] * ru) / det, at = ([c, h]) => [-(5 + bz * (c - Z) + by * (h - YH)), h, c - Z];
  poly('lobe_' + l.n + '_l', 'body', [...l.edge, ...l.rim, ...l.low].map(at), film(l), (l.n === 'a' ? [out, ...l.rim, ...l.low] : l.n === 'e' ? [...l.edge.slice(1), ...l.rim] : [out, ...l.rim]).map(at));
  if (l.n !== 'e') l.edge.slice(1).forEach((b, i) => m.bar(`edge_${l.n}${i}_l`, 'body', at(l.edge[i]), at(b), [1, 1], edge, { ref: [1, 0, 0], over: 0.2 }));
  // wet glints
  for (const [i, [a, b]] of ({ a: [[[12.4, 19.3], [13.9, 21.3]], [[10.4, 18], [10.9, 18.4]]], b: [[[26.3, 24.2], [27.5, 23.5]]], d: [[[20.9, 5.1], [21.2, 5.1]]], c: [[[29.2, 18.2], [29.2, 17.8]]] }[l.n] || []).entries()) m.bar(`glint_${l.n}${i}_l`, 'body', at(a), at(b), [1, 1], glint, { ref: [1, 0, 0] });
  // the rim itself: a solid band that closes the two sides
  const line = l.n === 'a' ? [out, ...l.rim] : l.n === 'e' ? l.rim : [out, ...l.rim];
  const deep = l.n === 'a' ? 0.6 : 0.2, inward = ([c, h]) => { const d = Math.hypot(c - Z, h - YH); return [0, h - (h - YH) / d * deep, c - Z - (c - Z) / d * deep]; };
  const wide = i => (l.n === 'a' ? [5, 5, 4, 3, 2][i] : Math.abs(at(line[i])[0] + at(line[i + 1])[0]) > 3.1 ? 4 : 3), mat = l.n === 'a' ? flapRim : rim(l);
  for (let i = 0; i + 1 < line.length; i++) m.bar('rim_' + l.n + i, 'body', inward(line[i]), inward(line[i + 1]), [wide(i), l.n === 'a' ? 2 : 1], mat, { over: 0.3 });
}
// the lower edge of the flap and the front edge of the last lobe
const flapLow = [[5.3, 17.5], [6.4, 16.4], [8.2, 15.6], [10.8, 15.2], [14, 15.6]];
flapLow.slice(1).forEach((b, i) => m.bar('flap' + i, 'body', [0, flapLow[i][1], flapLow[i][0] - Z], [0, b[1], b[0] - Z], [[2, 3, 5, 7][i], 1], flapRim, { over: 0.3 }));
m.bar('lip0', 'body', [0, 6.4, 8.2 - Z], [0, 9.9, 12 - Z], [3, 1], blueRim, { over: 0.4 });
m.bar('lip1', 'body', [0, 9.9, 12 - Z], [0, 12.6, 15 - Z], [6, 1], blueRim, { over: 0.4 });
m.box('body', [-3.5, 11.6, -3.5], [7, 5, 5], inside);
m.box('body', [-1.5, 8, -1], [3, 11, 5], inside);
m.ball('hub_l', 'body', [-4.9, YH, 0], [4, 5, 5], hub, { cut: 1 });
m.mirror(/^(lobe_\w_l|edge_\w\d_l|glint_\w\d_l|hub_l)$/);

// tar limbs out of the opening: one trunk, four limbs with drops at their ends
m.joint('head', 'body', [0, 13.6, -2.5]);
const trunk = [[0, 14, -2], [0, 11.4, -6]], L0 = [[-1.1, 11.8, -5.6], [-1.9, 9.8, -8.8], [-2.6, 8, -11.6], [-3, 7.3, -13.4]], L1 = [[0.7, 11.2, -5.6], [1.1, 8.4, -8.4], [1.4, 5.4, -10.6], [1.5, 3.6, -11.2]], L2 = [[-0.6, 10.8, -6], [-0.9, 8, -9.2], [-1, 6, -11.2]], L3 = [[1.3, 11.4, -5.8], [2.5, 9.4, -8.2], [2.4, 7, -9.9], [1.6, 5, -10.6]];
m.bar('trunk', 'head', ...trunk, [4, 4], tarOf(trunk), { over: 0.5 });
m.chain('tent_0', 'head', L0, [3, 2, 1], tarOf(L0), { names: ['tent_0', 'limb_0b', 'limb_0c'] });
m.ball('drop_0', 'limb_0c', [-3.1, 7.1, -14.6], [3, 3, 4], dropMat([-3.1, 7.1, -14.6], 2, 1.1), { cut: 1 });
m.chain('tent_1', 'head', L1, [3, 2, 1], tarOf(L1), { names: ['tent_1', 'limb_1b', 'limb_1c'] });
m.ball('drop_1', 'limb_1c', [1.5, 2, -11.4], [3, 4, 3], dropMat([1.5, 2, -11.4], 1, 1.1), { cut: 1 });
m.chain('tent_2', 'head', L2, [2, 1], tarOf(L2), { names: ['tent_2', 'limb_2b'] });
m.ball('drop_2', 'limb_2b', [-1, 4.9, -11.9], [3, 3, 3], dropMat([-1, 4.9, -11.9], 1, 0.6), { cut: 1 });
m.chain('tent_3', 'head', L3, [1], tarOf(L3), { names: ['tent_3', 'limb_3b', 'limb_3c'] });   // a thin strand that runs into the next limb

// drops in the air above the flap, circling slowly
m.joint('orbit', 'body', [0, 27, -2]);
m.box('orbit', [-0.5, 30.6, -3], [1, 1, 1], tar); m.box('orbit', [-1, 30, -2.9], [2, 2, 1], tar);
m.box('orbit', [0.6, 28, -1.6], [1, 1, 1], solid(['#8fb4c4', '#6f8fa8'], { y: [28, 29] }));
m.box('orbit', [-1, 24, -2.6], [2, 2, 2], tar);
m.box('orbit', [1.8, 26.6, -3.4], [1, 1, 1], tar);

module.exports = { sludge_spinner: m.done() };
