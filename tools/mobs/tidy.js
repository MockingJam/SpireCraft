// Keeps coplanar faces of a mob model apart (2026-12-23). Two boxes whose faces lie in the same plane and overlap flicker
// in the game (Z-fighting) - at leg joints, belly rings, stacked plates. Checking every pair by eye does not work with
// 50-150 boxes per model, so the build does it: the smaller box of such a pair is inflated by 0.02 px steps until none is
// left (the same offset MODEL_GUIDE.md / issue #63 ask for by hand). Textures and proportions do not change.
// Faces that meet back to back (a box standing on another) are hidden between two solid boxes and stay as they are. They
// count too when one of the boxes can be seen through - a tattered hem, a flat card, a translucent body: mobs are drawn
// without culling, so the player looks into the open robe and sees both.
// Used by build_mobs.js and render.js:  separate(specs)
const STEP = 0.02, SAME_PLANE = 0.008, MIN_AREA = 0.05, MAX_ROUNDS = 12;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Rotation matrix of a bone (rows), z then y then x like ModelPart, in model space (y down). */
function rotation([x, y, z]) {
  const [cx, sx, cy, sy, cz, sz] = [x, y, z].flatMap(d => [Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180)]);
  return [[cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx], [sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx], [-sy, cy * sx, cy * cx]];
}
const apply = (m, v) => m.map(r => dot(r, v));
const times = (a, b) => a.map(r => [0, 1, 2].map(j => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j]));

/** Turn (rows) and place of every bone in the rest pose: name -> { r, t }. */
function poses(spec) {
  const byName = Object.fromEntries(spec.bones.map(b => [b.name, b])), done = {};
  const pose = b => {
    if (done[b.name]) return done[b.name];
    const p = b.parent && pose(byName[b.parent]), q = b.parent ? byName[b.parent].pivot : [0, 24, 0];
    const off = [b.pivot[0] - q[0], q[1] - b.pivot[1], b.pivot[2] - q[2]], r = rotation(b.rot || [0, 0, 0]);
    return (done[b.name] = p ? { r: times(p.r, r), t: apply(p.r, off).map((v, i) => v + p.t[i]) } : { r, t: off });
  };
  spec.bones.forEach(pose);
  return done;
}
/**
 * The eight corners of a box from its middle, along the axes of its bone in model space (x right, y DOWN, z back). Bits of the
 * index: 1 = right, 2 = lower, 4 = back. A free-form box (sculpt.js: spike, skin, plate) has a `shape`: how far each corner lies
 * from where a plain box of its size has it.
 */
function corners(c) {
  const h = c.size.map(s => s / 2 + (c.inflate || 0));
  return Array.from({ length: 8 }, (_, i) => [0, 1, 2].map(k => (i >> k & 1 ? h[k] : -h[k]) + (c.shape ? c.shape[i][k] : 0)));
}
/** Which of the eight corners lies toward (x, y, z): only the signs count. */
const cornerAt = ([x, y, z]) => (x > 0 ? 1 : 0) + (y > 0 ? 2 : 0) + (z > 0 ? 4 : 0);
/**
 * Outward normal of a side given by its four corners in order (two of them may be the same point); null: no area. signs: where
 * the same corners are on a plain box; going round them there tells which way is out, however far the side has been turned.
 */
function normalOf(q, signs) {
  const across = ([a, b, c, d]) => { const p = sub(c, a), r = sub(d, b); return [p[1] * r[2] - p[2] * r[1], p[2] * r[0] - p[0] * r[2], p[0] * r[1] - p[1] * r[0]]; };
  const n = across(q), l = Math.hypot(...n), axis = [0, 1, 2].find(k => signs.every(s => s[k] === signs[0][k])), out = across(signs)[axis] * signs[0][axis] < 0 ? -1 : 1;
  return l < 1e-4 ? null : n.map(v => v / l * out);
}
/** The names of the sides (scene.js FACES) by axis: the one at the lower end, the one at the upper end. */
const SIDES = [['east', 'west'], ['up', 'down'], ['north', 'south']];

/** Every cube of a spec as { cube, centre, axes (3 unit vectors), size }, in the rest pose; a free-form one also has its corners (pts). */
function placed(spec) {
  const done = poses(spec);
  return spec.bones.flatMap(b => {
    const { r, t } = done[b.name], axes = [0, 1, 2].map(i => r.map(row => row[i]));
    return (b.cubes || []).map(cube => {
      const c = [cube.from[0] + cube.size[0] / 2 - b.pivot[0], b.pivot[1] - cube.from[1] - cube.size[1] / 2, cube.from[2] + cube.size[2] / 2 - b.pivot[2]];
      const at = v => apply(r, v).map((x, i) => x + t[i]);
      if (!cube.shape) return { cube, axes, size: cube.size, centre: at(c) };
      const q = corners(cube), lo = [0, 1, 2].map(k => Math.min(...q.map(v => v[k]))), hi = [0, 1, 2].map(k => Math.max(...q.map(v => v[k])));
      return { cube, axes, size: hi.map((v, k) => v - lo[k]), centre: at(c.map((v, k) => v + (lo[k] + hi[k]) / 2)), pts: q.map(v => at(c.map((x, k) => x + v[k]))) };
    });
  });
}

/** The visible faces of a placed cube: outward normal, distance of its plane, corners. */
function faces(p, i) {
  if (p.pts) return shapedFaces(p, i);
  const g = p.cube.inflate || 0, h = p.size.map(s => s / 2 + g), out = [];
  for (let a = 0; a < 3; a++) {
    const [u, v] = [(a + 1) % 3, (a + 2) % 3];
    if (p.size[u] === 0 || p.size[v] === 0) continue;   // the edge of a flat card
    for (const s of [1, -1]) {
      const n = p.axes[a].map(x => x * s), c = p.centre.map((x, k) => x + n[k] * h[a]);
      const at = (e, f) => c.map((x, k) => x + p.axes[u][k] * h[u] * e + p.axes[v][k] * h[v] * f);
      out.push({ i, n, d: dot(n, c), u: p.axes[u], v: p.axes[v], c, corners: [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], hu: h[u], hv: h[v] });
    }
  }
  return out;
}

/** The same for a free-form box: `poly` is the outline in the plane (u, v) around c. */
function shapedFaces(p, i) {
  const out = [];
  for (let a = 0; a < 3; a++) {
    const [u, v] = [(a + 1) % 3, (a + 2) % 3];
    if (p.cube.size[u] === 0 || p.cube.size[v] === 0) continue;
    for (const s of [1, -1]) {
      if (p.cube.skip && p.cube.skip.includes(SIDES[a][s > 0 ? 1 : 0])) continue;
      const signs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([e, f]) => { const k = [0, 0, 0]; k[a] = s; k[u] = e; k[v] = f; return k; }), q = signs.map(k => p.pts[cornerAt(k)]);
      const n = normalOf(q, signs);
      if (!n) continue;
      const c = [0, 1, 2].map(k => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4), e = [sub(q[1], q[0]), sub(q[2], q[3])].sort((x, y) => dot(y, y) - dot(x, x))[0], l = Math.hypot(...e);
      const U = e.map(x => x / l), V = [n[1] * U[2] - n[2] * U[1], n[2] * U[0] - n[0] * U[2], n[0] * U[1] - n[1] * U[0]];
      out.push({ i, n, d: dot(n, c), u: U, v: V, c, corners: q, poly: q.map(x => [dot(sub(x, c), U), dot(sub(x, c), V)]) });
    }
  }
  return out;
}
/** Clips a polygon (2D) to the inside of another, convex one. */
function clip(poly, by) {
  const area = by.reduce((s, p, i) => { const q = by[(i + 1) % by.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), turn = area < 0 ? -1 : 1;
  by.forEach((p, i) => {
    const q = by[(i + 1) % by.length], e = [q[0] - p[0], q[1] - p[1]];
    if (Math.hypot(...e) < 1e-6) return;
    const side = r => turn * (e[0] * (r[1] - p[1]) - e[1] * (r[0] - p[0])), next = [];
    poly.forEach((r, k) => {
      const t = poly[(k + 1) % poly.length], dr = side(r), dt = side(t);
      if (dr >= 0) next.push(r);
      if ((dr >= 0) !== (dt >= 0)) next.push([0, 1].map(j => r[j] + (t[j] - r[j]) * dr / (dr - dt)));
    });
    poly = next;
  });
  return poly;
}

/** Area shared by two faces in one plane (clips b's outline to a's rectangle). */
function overlap(a, b) {
  if (a.poly || b.poly) {
    const own = a.poly || [[-a.hu, -a.hv], [a.hu, -a.hv], [a.hu, a.hv], [-a.hu, a.hv]], both = clip(b.corners.map(p => { const d = sub(p, a.c); return [dot(d, a.u), dot(d, a.v)]; }), own);
    return Math.abs(both.reduce((s, p, i) => { const q = both[(i + 1) % both.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  }
  let poly = b.corners.map(p => { const d = sub(p, a.c); return [dot(d, a.u), dot(d, a.v)]; });
  for (const [k, s, lim] of [[0, 1, a.hu], [0, -1, a.hu], [1, 1, a.hv], [1, -1, a.hv]]) {
    const next = [];
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length], dp = lim - s * p[k], dq = lim - s * q[k];
      if (dp >= 0) next.push(p);
      if ((dp >= 0) !== (dq >= 0)) next.push([0, 1].map(j => p[j] + (q[j] - p[j]) * dp / (dp - dq)));
    });
    if (!(poly = next).length) return 0;
  }
  return Math.abs(poly.reduce((s, p, i) => { const q = poly[(i + 1) % poly.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
}

/** Holes in the texture, a flat card, a hull that is open below (sculpt.js skin: hollow) or a translucent material: what lies behind the box shows. */
const seeThrough = c => !!c.mask || !!c.hollow || c.size.includes(0) || [c.mat, ...Object.values(c.faceMat || {})].some(m => m && (m.alpha || 255) < 255);

/**
 * Pairs of overlapping, visible faces (see above) whose planes lie within `reach` of each other. Each side is { cube, d, s }: the
 * plane is at d now and at d + s * g once the cube grows by g (s is -1 for a face turned round to meet one that looks at it).
 */
function facing(spec, reach) {
  const cubes = placed(spec), open = cubes.map(p => seeThrough(p.cube)), out = [];
  // every face also turned round, so that faces meeting back to back sort next to each other
  const all = cubes.flatMap(faces).flatMap(f => [f, { ...f, n: f.n.map(x => -x), d: -f.d, turned: true }]).sort((a, b) => a.d - b.d);
  const side = f => ({ cube: cubes[f.i].cube, d: f.d, s: f.turned ? -1 : 1 });
  for (let x = 0; x < all.length; x++) for (let y = x + 1; y < all.length && all[y].d - all[x].d <= reach; y++) {
    const a = all[x], b = all[y];
    if (a.i === b.i || a.turned && b.turned || (a.turned || b.turned) && !open[a.i] && !open[b.i]) continue;
    if (dot(a.n, b.n) > 0.99995 && overlap(a, b) > MIN_AREA) out.push([side(a), side(b)]);
  }
  return out;
}
/** Pairs of cubes with overlapping faces in the same plane. */
const clashes = spec => facing(spec, SAME_PLANE).map(([a, b]) => [a.cube, b.cube]);

const bulk = c => c.size.map(s => Math.max(s, 0.1)).reduce((a, b) => a * b, 1);
/**
 * Inflates boxes a little, in place, until no two overlapping faces share a plane; returns how many boxes were touched. All
 * pairs of faces that come near each other are collected first; then every box, the biggest first, gets the lowest step
 * (0, 1, 2 ... x 0.02 px) that keeps its faces off the planes of the boxes that already have theirs. A long row of equal boxes
 * needs two or three steps, and faces that were 0.02 px apart from the start are not pushed onto each other (2026-12-28).
 */
function separateOne(spec) {
  const cubes = spec.bones.flatMap(b => b.cubes || []), base = new Map(cubes.map(c => [c, c.inflate || 0])), grown = new Map(cubes.map(c => [c, 0]));
  const rules = new Map(cubes.map(c => [c, []]));   // cube -> [own side, the other side], planes at the original inflate
  const learn = reach => { for (const [a, b] of facing(spec, reach)) { const at = x => ({ ...x, d: x.d - x.s * grown.get(x.cube) }), p = at(a), q = at(b); rules.get(a.cube).push([p, q]); rules.get(b.cube).push([q, p]); } };
  const order = [...cubes].sort((x, y) => bulk(y) - bulk(x));
  learn(STEP * 8);
  for (let round = 0; round < MAX_ROUNDS; round++) {
    const set = new Set();
    for (const c of order) {
      let g = 0;
      const clash = () => rules.get(c).some(([p, q]) => set.has(q.cube) && Math.abs(p.d + p.s * g - q.d - q.s * grown.get(q.cube)) <= SAME_PLANE * 1.2);
      for (let k = 1; clash() && k < 40; k++) g = k * STEP;
      grown.set(c, g);
      set.add(c);
      const v = +(base.get(c) + g).toFixed(3);
      if (v) c.inflate = v; else delete c.inflate;
    }
    if (!clashes(spec).length) return cubes.filter(c => grown.get(c)).length;
    learn(SAME_PLANE);   // growing brought new faces together
  }
  const names = new Map(spec.bones.flatMap(b => (b.cubes || []).map(c => [c, b.name])));
  throw new Error('faces still coplanar after ' + MAX_ROUNDS + ' rounds: ' + clashes(spec).slice(0, 5).map(p => p.map(c => names.get(c)).join(' / ')).join(', '));
}
function separate(specs) {
  for (const [name, spec] of Object.entries(specs)) {
    try { separateOne(spec); } catch (e) { throw new Error(name + ': ' + e.message); }
  }
  return specs;
}

module.exports = { separate, separateOne, clashes, placed, poses, seeThrough, corners, cornerAt, normalOf };
