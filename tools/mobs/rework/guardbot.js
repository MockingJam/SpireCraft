// Guardbot (Act 3, Glory; one of the four bots of the Fabricator) - rebuilt from the STS2 art, 2026-12-28. Read off the art at
// 19 px tall, 29.5 px wide (built 1.3 times as large; the drawing shows it from the front, turned a little to its right):
//   * two big see-through teal glass shields, one on each side, as high as the whole bot: triangles, the upright edge next to
//     the ball, the third corner high up and outwards, the lower point long; thin bright blue edges (joined they make a kite);
//   * a round teal ball between them, 10.7 px across, one seam over the crown, a raised arch-shaped rim, brown rust;
//   * in the arch a grey visor with a round top, down to the underside, with a glowing salmon-pink triangle like "play";
//   * a straight teal rod from each upper flank out to the shield; its outer half glows blue, shows through the glass and comes out
//     of its front in the middle of a thin ring; ball and rods are seen through the shields.
// Bones the animation moves (SpireMobModel.scripted, hovering): body, wing_l, wing_r (rod and shield, turning at the ball).
const { model, solid, mottle3, spot3, noise3, smooth, clamp, add, scl, sub, dot, norm, cross, len } = require('../sculpt');

// ---- the ball: the same block of code in zapbot, stabbot, guardbot and noisebot.js. Radius 7.25: four rings of twelve plates round
// the axis of the visor and a flat eight-sided plate at each end. The front looks 15 degrees down. a / b / c = across, up and out of
// the visor, from the middle of the ball. Visor edge, seams and triangle are built from thin bars, so that no line has steps.
const TILT = 15 * Math.PI / 180, AX = [[1, 0, 0], [0, Math.cos(TILT), -Math.sin(TILT)], [0, -Math.sin(TILT), -Math.cos(TILT)]], RB = 7.05, RAD = Math.PI / 180;
const orbDir = v => v.reduce((s, k, i) => add(s, scl(AX[i], k)), [0, 0, 0]), orbAt = (C, a, b, c) => add(C, orbDir([a, b, c])), orbOf = (C, p) => AX.map(v => dot(sub(p, C), v));
const ARCH = { r: 4.75, b: -0.9, end: -2.4 };   // the visor: a half circle of this radius round (0, b), from there straight down and under the ball
/** Is the point inside the visor? */
const inVisor = (C, p) => { const q = orbOf(C, p), [a, b, c] = scl(q, 7.25 / Math.max(1, len(q))); return b > ARCH.b ? c > 0 && Math.hypot(a, b - ARCH.b) < ARCH.r : Math.abs(a) < ARCH.r && c > ARCH.end; };
/** Paints the grey visor over the shell of a ball at C; dirt: another paint for the visor. */
const orbPaint = (C, visor, dirt) => (p, n) => {
  if (!inVisor(C, p)) return 0;
  const b = orbOf(C, p)[1], t = clamp((3.4 - b) / 10) * (visor.length - 1), i = Math.min(visor.length - 2, Math.floor(t)), rgb = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)), mix = (x, y, k) => x.map((v, j) => v + (y[j] - v) * k);
  let c = mix(rgb(visor[i]), rgb(visor[i + 1]), t - i);
  const d = dirt && dirt(p, n); if (d) c = mix(c, rgb(d.color), d.t);
  return { color: '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), t: 1 };
};
/** Soft patches at chosen places: [[x, y, z] seen from C, radius, colour, strength]. */
const patches = (C, list) => p => { let best = 0; for (const [q, r, color, k] of list) { const t = smooth((r + 1.1 - len(sub(p, add(C, q))) + (noise3(p, 2.6, 7) - 0.5) * 2.4) / 2.2) * k; if (t > (best ? best.t : 0.03)) best = { color, t }; } return best; };
/** A box with a fractional size (all its sides give way by the same small amount): outer face at `mid`, looking along n. */
function slab(m, name, parent, mid, n, up, w, h, t, mat) {
  let best = null;
  for (const W of [Math.floor(w), Math.ceil(w), Math.ceil(w) + 1]) for (const H of [Math.floor(h), Math.ceil(h), Math.ceil(h) + 1]) { if (W < 1 || H < 1) continue; const g = Math.max(-0.42, Math.min(0.4, (w - W + h - H) / 4)), e = Math.abs(W + 2 * g - w) * 1.4 + Math.abs(H + 2 * g - h) + Math.abs(g) * 0.05; if (!best || e < best.e) best = { e, W, H, g }; }
  const { W, H, g } = best, c = sub(mid, scl(n, t / 2 + g)), v = scl(norm(up), H / 2);
  return m.bar(name, parent, sub(c, v), add(c, v), [W, t], mat, { ref: n, ...(Math.abs(g) > 0.004 ? { inflate: +g.toFixed(3) } : {}) });
}
/** A thin strip along points of the ball (a, b, c; any length): w wide, its outer face `out` from the middle. */
function track(m, name, parent, C, pts, w, out, mat) {
  const P = pts.map(q => scl(norm(q), out)), g = Math.max(-0.42, (w - Math.ceil(w)) / 2);
  for (let i = 0; i + 1 < P.length; i++) { const n = norm(add(P[i], P[i + 1])), k = scl(n, -0.5 - g); m.bar(name + i, parent, orbAt(C, ...add(P[i], k)), orbAt(C, ...add(P[i + 1], k)), [Math.ceil(w), 1], mat, { ref: orbDir(n), inflate: g, over: 0.1 - g }); }
}
/** The points of an arch round the visor, r from its middle line. */
function archPts(r) {
  const R = 7.25, side = Math.sqrt(R * R - r * r), pts = [], a0 = Math.asin(ARCH.b / side) / RAD, a1 = -90 - Math.asin(-ARCH.end / side) / RAD;
  for (let i = 0; i <= 8; i++) { const g = i * 22.5 * RAD, a = Math.cos(g) * r, b = ARCH.b + Math.sin(g) * r; pts.push([a, b, Math.sqrt(R * R - a * a - b * b)]); }
  for (let i = 1; i <= 4; i++) { const g = (a0 + (a1 - a0) * i / 4) * RAD; pts.push([-r, Math.sin(g) * side, Math.cos(g) * side]); pts.unshift([r, Math.sin(g) * side, Math.cos(g) * side]); }
  return pts;
}
function orb(m, parent, C, shell, { rim, seam, mark, line }) {
  m.tilt('orb_core', parent, C, [8, 8, 8], [15, 0, 0], shell);
  const STEP = 33 * RAD, tall = 2 * RB * Math.tan(STEP / 2), edge = RB / Math.cos(STEP / 2), wide = f => 2 * edge * Math.sin(f) * Math.tan(15 * RAD);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) {
    const f = 24 * RAD + STEP * (j + 0.5), g = i * 30 * RAD, n = [Math.sin(g) * Math.sin(f), Math.cos(g) * Math.sin(f), Math.cos(f)], up = [Math.sin(g) * Math.cos(f), Math.cos(g) * Math.cos(f), -Math.sin(f)];
    const near = wide(f - STEP / 2), far = wide(f + STEP / 2);
    slab(m, `orb_${j}_${i}`, parent, orbAt(C, ...scl(n, RB)), orbDir(n), orbDir(up), Math.max(near, far) * 0.72 + Math.min(near, far) * 0.28, tall + 0.1, 3, shell);
  }
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const g = i * 45 * RAD; slab(m, `orb_${s > 0 ? 'front' : 'back'}${i}`, parent, orbAt(C, 0, 0, s * (RB + i * 0.015)), orbDir([0, 0, s]), orbDir([Math.sin(g), Math.cos(g), 0]), 2.6, 6.2, 3, shell); }
  // the raised edge of the visor, the seam outside it, and the seam that runs from there over the crown and down the back
  track(m, 'rim', parent, C, archPts(4.95), 1.5, 7.78, rim);
  track(m, 'rimb', parent, C, [[4.9, -6, ARCH.end], [0, -7, ARCH.end], [-4.9, -6, ARCH.end]], 1.4, 7.7, rim);
  track(m, 'seam', parent, C, archPts(5.95), 0.5, 7.66, seam);
  const arc = (from, to, k, a = 0.35) => Array.from({ length: k + 1 }, (_, i) => { const g = (from + (to - from) * i / k) * RAD; return [a, Math.sin(g) * 7.2, Math.cos(g) * 7.2]; });
  track(m, 'crown', parent, C, arc(43, 243, 9), 0.5, 7.5, seam);
  m.bar('line_a', parent, orbAt(C, 0.3, -1.6, RB - 0.12), orbAt(C, 0.3, -3.3, RB - 0.12), [1, 1], line, { ref: orbDir([0, 0, 1]), inflate: -0.28 });
  track(m, 'line', parent, C, arc(-24, -106, 4, 0.3), 0.45, 7.55, line);
  // the pink triangle: bars along its three edges, inside them a second set; beside its left edge the thin shadow
  const R = 2.9, dirAt = g => [Math.cos(g * RAD), Math.sin(g * RAD)], on = ([x, y], c) => orbAt(C, x - 0.2, y - 0.25, c), n0 = orbDir([0, 0, 1]);
  const side = (name, g, r, w, half, z, mat) => { const n = dirAt(g), e = scl([-n[1], n[0]], half), o = scl(n, r - w / 2), i = (w - Math.ceil(w)) / 2; m.bar(name, parent, on(sub(o, e), z - 0.5 - i), on(add(o, e), z - 0.5 - i), [Math.ceil(w), 1], mat, { ref: n0, inflate: i, over: -i }); };
  [40, 160, 280].forEach((g, k) => { side('mark' + k, g, R / 2, 0.5, R * 0.866 - 0.32, RB + 0.2, mark); side('markb' + k, g, R / 2 - 0.42, 1, (R - 0.84) * 0.866 - 0.55, RB + 0.18, mark); });
  side('shade', 160, R / 2 + 0.36, 0.4, R * 0.866 - 0.05, RB + 0.14, line);
}
/**
 * A straight cone, spike or tube from a (w0 across) to b (w1 across): `sides` flat faces in one piece each from end to end, every one
 * a row of `parts` plates that get narrower, so that nothing steps on the faces. An edge looks to the front. ridge: a light line on it.
 */
function cone(m, name, parent, a, b, w0, w1, mat, { sides = 6, parts = 4, over = 0, ridge } = {}) {
  const T = sub(b, a), L = len(T), t = scl(T, 1 / L), u = norm(sub([0, 0, -1], scl(t, -t[2]))), v = cross(t, u), half = Math.PI / sides, at = k => add(a, scl(t, k)), wide = k => w0 + (w1 - w0) * k / L;
  for (let i = 0; i < sides; i++) {
    const g = half * (2 * i + 1), d = add(scl(u, Math.cos(g)), scl(v, Math.sin(g))), n = norm(add(scl(d, L), scl(t, (w0 - w1) / 2)));
    for (let j = 0; j < parts; j++) {
      const cut = k => L * (1 - (1 - k / parts) ** (w1 < 1 ? 1.45 : 1)), p = j ? cut(j) - 0.15 : -over, q = j + 1 < parts ? cut(j + 1) + 0.15 : L + over, w = Math.max(0.17, wide((p + q) / 2) * Math.tan(half)), W = Math.ceil(w - 0.05), k = Math.max(-0.42, (w - W) / 2);
      const on = x => sub(add(at(x), scl(d, wide(x) / 2)), scl(n, 0.5 + k)), A = on(p), B = on(q), l = len(sub(B, A)), H = Math.max(1, Math.round(l - 2 * k)), mid = scl(add(A, B), 0.5), e = scl(norm(sub(B, A)), H / 2);
      m.bar(`${name}_${i}_${j}`, parent, sub(mid, e), add(mid, e), [W, 1], mat, { ref: n, ...(k ? { inflate: +k.toFixed(3) } : {}) });
    }
  }
  if (ridge) { const r = x => add(at(x), scl(u, wide(x) / 2 / Math.cos(half) - 0.12)); m.bar(name + '_ridge', parent, r(L * 0.12), r(L * 0.92), [1, 1], ridge, { ref: add(u, scl(v, 0.5)), inflate: -0.28 }); }
}
// ---- end of the ball

/**
 * A see-through triangle: rows of glass along its upper edge a-b, each one pixel shorter than the row above, down to p. The rows lie
 * side by side in one plane, so that no part of the glass is doubled; their ends hide under the rods along the other two edges.
 */
function glassOf(m, name, parent, [p, a, b], mat) {
  const L = len(sub(b, a)), e = norm(sub(b, a)), side = sub(p, a), foot = add(a, scl(e, dot(side, e))), high = len(sub(p, foot)), down = norm(sub(p, foot)), z = cross(e, down), N = Math.round(L), h = high / L, g = (h - 2) / 2;
  for (let k = 0; k < N; k++) {
    const v = (k + 0.5) * h, mid = add(add(scl(add(a, b), 0.5), scl(e, (dot(side, e) - L / 2) * v / high)), scl(down, v));
    m.bar(name + k, parent, add(mid, down), sub(mid, down), [N - k, 1], mat, { ref: z, inflate: +g.toFixed(3), mask: f => f === 'north' || f === 'south' || (k === 0 && f === 'up') });
  }
}

const C = [0, 12.2, 0], RUST = '#7c6242';
const fleck = (p, n) => (p[0] > 1.5 && noise3(p, 1.3, 13) > 0.87 ? { color: '#a0602c', t: 0.65 } : 0);
const dirt = patches(C, [[[6.6, 1.2, -2.6], 3.2, RUST, 0.7], [[3, 6.4, -1.6], 2.4, RUST, 0.55], [[-6.4, 0.4, -3.2], 2.8, RUST, 0.65], [[-5, 5, -1.5], 1.8, RUST, 0.5], [[-2, 3, 7], 3.4, RUST, 0.5]]);
const grime = p => { const q = sub(p, C), t = smooth((q[0] * 0.8 - q[1] * 0.75 - 4.2 + (noise3(p, 3, 4) - 0.5) * 2.6) / 2.4) * 0.8; return t > 0.03 ? { color: '#6a5140', t } : 0; };
const teal = solid(['#8ecbd6', '#6fb3c0', '#54929f', '#3f727c', '#355a60'], { y: [5, 20], grad: 2.5, start: 0.4, paint: [mottle3(0.5, 6, 4), dirt, fleck, orbPaint(C, ['#cbd0d4', '#bcc1c5', '#a3a8ac', '#808488'], grime)] });
const rim = solid(['#96d3df', '#79bccb', '#5c9dab', '#457a86'], { y: [5, 18], grad: 2, start: 0.2 }), seam = solid(['#2f6b79', '#245561'], { y: [5, 20] });
const mark = solid(['#ffa582', '#ffa07c'], { y: [9, 15], glow: true }), line = solid(['#42484d', '#353b40'], { y: [5, 15] });
const glass = solid(['#5cb4ca', '#4ba4bb', '#4093aa'], { y: [0, 25], grad: 1.6, start: 0.3, alpha: 95, paint: mottle3(0.5, 9, 6) });
const bright = solid(['#7fd4f2', '#58b9e0'], { y: [0, 25], glow: true }), edge = solid(['#3a86a4', '#2c6f8a'], { y: [0, 25] });
const rod = solid(['#a4ccca', '#86b4b6', '#6b979b'], { y: [14, 20], paint: spot3('#8f7850', { cell: 5, r: 1.5, seed: 2, amount: 0.5, chance: 0.7, soft: 0.7 }) }), tube = solid(['#4fc0e2', '#38a8cc'], { y: [16, 21], glow: true });

const m = model(), w = (x, y, z) => [C[0] - x, C[1] + y, C[2] + z];
m.joint('body', null, C);
orb(m, 'body', C, teal, { rim, seam, mark, line });

m.joint('wing_l', 'body', w(5.8, 3.6, -1.2));
const A = w(8.2, 12.9, -5), B = w(21.65, 7.1, -1.6), P = w(9, -12, -6.6), end = w(14.7, 7.15, -5), half = w(10.2, 5.32, -3.15), n = norm(cross(sub(B, A), sub(P, A)));
glassOf(m, 'glass_l', 'wing_l', [P, A, B], glass);
m.taper('pane_l', 'wing_l', [P, A], 0.52, 0.52, bright, { parts: 1, ref: n });
m.taper('panec_l', 'wing_l', [P, B], 0.4, 0.4, edge, { parts: 1, ref: n });   // the top edge has no frame
m.taper('rod_l', 'wing_l', [w(5, 3.2, -1), half], 1.5, 1.5, rod, { parts: 1 });
m.taper('tube_l', 'wing_l', [half, end], 1.5, 1.4, tube, { parts: 1 });
m.taper('tubeb_l', 'wing_l', [sub(end, scl(norm(sub(end, half)), 0.6)), add(end, scl(norm(sub(end, half)), 0.45))], 0.9, 0.9, tube, { parts: 1 });   // its rounded end
m.ring('halo_l', 'wing_l', w(14.3, 7.1, -3.75), 2.1, 12, [1, 1], bright, { axis: n, inflate: -0.41 });
m.mirror(/^wing_l/, s => s.replace('_l', '_r'));

module.exports = { guardbot: m.done({ render: 'translucent' }) };
