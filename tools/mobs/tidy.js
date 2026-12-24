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

/** Every cube of a spec as { cube, centre, axes (3 unit vectors), size }, in the rest pose. */
function placed(spec) {
  const byName = Object.fromEntries(spec.bones.map(b => [b.name, b])), done = {};
  const pose = b => {
    if (done[b.name]) return done[b.name];
    const p = b.parent && pose(byName[b.parent]), q = b.parent ? byName[b.parent].pivot : [0, 24, 0];
    const off = [b.pivot[0] - q[0], q[1] - b.pivot[1], b.pivot[2] - q[2]], r = rotation(b.rot || [0, 0, 0]);
    return (done[b.name] = p ? { r: times(p.r, r), t: apply(p.r, off).map((v, i) => v + p.t[i]) } : { r, t: off });
  };
  return spec.bones.flatMap(b => {
    const { r, t } = pose(b), axes = [0, 1, 2].map(i => r.map(row => row[i]));
    return (b.cubes || []).map(cube => {
      const c = [cube.from[0] + cube.size[0] / 2 - b.pivot[0], b.pivot[1] - cube.from[1] - cube.size[1] / 2, cube.from[2] + cube.size[2] / 2 - b.pivot[2]];
      return { cube, axes, size: cube.size, centre: apply(r, c).map((v, i) => v + t[i]) };
    });
  });
}

/** The visible faces of a placed cube: outward normal, distance of its plane, corners. */
function faces(p, i) {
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

/** Area shared by two faces in one plane (clips b's outline to a's rectangle). */
function overlap(a, b) {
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

/** Holes in the texture, a flat card or a translucent material: what lies behind the box shows. */
const seeThrough = c => !!c.mask || c.size.includes(0) || [c.mat, ...Object.values(c.faceMat || {})].some(m => m && (m.alpha || 255) < 255);

/** Pairs of cubes with overlapping faces in the same plane (the ones that can be seen, see above). */
function clashes(spec) {
  const cubes = placed(spec), open = cubes.map(p => seeThrough(p.cube)), out = [];
  // every face also turned round, so that faces meeting back to back sort next to each other
  const all = cubes.flatMap(faces).flatMap(f => [f, { ...f, n: f.n.map(x => -x), d: -f.d, turned: true }]).sort((a, b) => a.d - b.d);
  for (let x = 0; x < all.length; x++) for (let y = x + 1; y < all.length && all[y].d - all[x].d <= SAME_PLANE; y++) {
    const a = all[x], b = all[y];
    if (a.i === b.i || a.turned && b.turned || (a.turned || b.turned) && !open[a.i] && !open[b.i]) continue;
    if (dot(a.n, b.n) > 0.99995 && overlap(a, b) > MIN_AREA) out.push([cubes[a.i], cubes[b.i]]);
  }
  return out;
}

const bulk = p => p.size.map(s => Math.max(s, 0.1)).reduce((a, b) => a * b, 1);
/** Inflates the smaller box of every clashing pair a little, in place; returns how many boxes were touched. */
function separateOne(spec) {
  const touched = new Set();
  for (let round = 0; round < MAX_ROUNDS; round++) {
    const small = new Set(clashes(spec).map(([a, b]) => (bulk(a) < bulk(b) ? a : b).cube));
    if (!small.size) return touched.size;
    for (const c of small) { c.inflate = +((c.inflate || 0) + STEP).toFixed(3); touched.add(c); }
  }
  throw new Error('faces still coplanar after ' + MAX_ROUNDS + ' rounds');
}
function separate(specs) {
  for (const [name, spec] of Object.entries(specs)) {
    try { separateOne(spec); } catch (e) { throw new Error(name + ': ' + e.message); }
  }
  return specs;
}

module.exports = { separate, separateOne, clashes, placed };
