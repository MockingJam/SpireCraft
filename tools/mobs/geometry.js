// The geometry the game loads (2026-12-29): assets/spirecraft/mob_models/<mob>.json, written by build_mobs.js and read by
// client/mob/MobModels.java. The models have hundreds of boxes; as generated Java code they no longer fit into a class, and a
// ModelPart for each box would cost the game far too much. So of all bones only the joints stay - the ones an animation moves
// (check_bones.js) and what those hang on. Every other box is rigid: its place on its joint is worked out here, once, and a side
// that lies inside other boxes of the same joint is left out.
//   joints: [name, index of the parent (-1: none), x, y, z of the pivot from the parent's, turn about x, y, z in radians]
//   boxes:  [joint, x, y, z of the middle, width, height, depth, u, v, sides, inflate, turn about x, y, z] (zeros at the end left out);
//           a free-form one goes on with x, y, z for each of its eight corners: how far it lies from the plain box's (tidy.js corners)
//   sides:  one bit for each side that is drawn, in the order of Minecraft's Direction; GLOWS marks a box that shines
'use strict';
const { poses, seeThrough, corners, cornerAt, normalOf } = require('./tidy'), { FACES } = require('./scene'), { requiredBones, animatedBones } = require('./check_bones');

// our names are the sides as you see them, Minecraft's follow its model space (y points down, x is turned round)
const SIDE = { up: 1, down: 2, north: 4, south: 8, east: 16, west: 32 }, GLOWS = 64;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], round = (v, n) => { const r = +v.toFixed(n); return r === 0 ? 0 : r; };
/** Turn about x, y, z (radians, applied like ModelPart: z, then y, then x) of a rotation matrix given as rows. */
function angles(m) {
  const y = Math.asin(Math.max(-1, Math.min(1, -m[2][0])));
  return Math.abs(Math.cos(y)) < 1e-6 ? [0, y, Math.atan2(-m[0][1], m[1][1])] : [Math.atan2(m[2][1], m[2][2]), y, Math.atan2(m[1][0], m[0][0])];
}

/** shines: the model has a glow texture (build_mobs.js paint). Returns the file and a few counts. */
function geometry(name, spec, W, H, shines) {
  const byName = Object.fromEntries(spec.bones.map(b => [b.name, b])), names = new Set(spec.bones.map(b => b.name)), keep = new Set();
  for (const n of [...animatedBones(name, names), ...requiredBones(name)]) for (let b = byName[n]; b && !keep.has(b.name); b = byName[b.parent]) keep.add(b.name);
  if (!keep.size) for (const b of spec.bones) if (!b.parent) keep.add(b.name);
  const joints = [], index = {};
  // a part that hangs on nothing the animation moves still needs something to hang on
  for (const b of spec.bones) if (!b.parent && !keep.has(b.name)) keep.add(b.name);
  for (const b of spec.bones) {
    if (!keep.has(b.name)) continue;
    const p = b.parent && byName[b.parent], off = p ? [b.pivot[0] - p.pivot[0], p.pivot[1] - b.pivot[1], b.pivot[2] - p.pivot[2]] : [b.pivot[0], 24 - b.pivot[1], b.pivot[2]];
    const row = [b.name, p ? index[p.name] : -1, ...off.map(v => round(v, 3)), ...(b.rot || [0, 0, 0]).map(v => round(v * Math.PI / 180, 5))];
    while (row[row.length - 1] === 0 && row.length > 5) row.pop();
    index[b.name] = joints.push(row) - 1;
  }
  const pose = poses(spec), all = [];
  for (const b of spec.bones) {
    let j = b;
    while (!keep.has(j.name)) j = byName[j.parent];
    const B = pose[b.name], J = pose[j.name], col = i => J.r.map(r => r[i]), axes = [0, 1, 2].map(i => B.r.map(r => r[i]));
    const turn = [0, 1, 2].map(i => [0, 1, 2].map(k => dot(col(i), axes[k])));   // the box in the frame of its joint
    for (const c of b.cubes || []) {
      const o = [c.from[0] + c.size[0] / 2 - b.pivot[0], b.pivot[1] - c.from[1] - c.size[1] / 2, c.from[2] + c.size[2] / 2 - b.pivot[2]];
      const centre = [0, 1, 2].map(k => dot(B.r[k], o) + B.t[k]), g = c.inflate || 0, d = centre.map((v, k) => v - J.t[k]);
      const q = { c, joint: index[j.name], centre, axes, half: c.size.map(s => s / 2 + g), solid: !seeThrough(c), at: [0, 1, 2].map(i => dot(col(i), d)), turn, r: Math.hypot(...c.size) / 2 + g };
      if (c.shape) {
        q.pts = corners(c).map(v => centre.map((x, k) => x + axes[0][k] * v[0] + axes[1][k] * v[1] + axes[2][k] * v[2]));
        q.r = Math.max(...q.pts.map(p => Math.hypot(...p.map((v, k) => v - centre[k]))));
        q.walls = Object.keys(SIDE).flatMap(f => { const [m, n] = plane(q, f); return n ? [[m, n]] : []; });
      }
      all.push(q);
    }
  }
  const groups = {};
  for (const q of all) if (q.solid) (groups[q.joint] = groups[q.joint] || []).push(q);
  let drawn = 0, left = 0;
  const boxes = all.map(q => {
    const { c } = q, near = (groups[q.joint] || []).filter(o => o !== q && Math.hypot(...o.centre.map((v, k) => v - q.centre[k])) < o.r + q.r);
    const flat = c.size.indexOf(0), mats = Object.fromEntries(Object.keys(SIDE).map(f => [f, (c.faceMat && c.faceMat[f]) || c.mat]));
    let sides = shines && Object.values(mats).some(m => m.emissive) ? GLOWS : 0;
    for (const [f, bit] of Object.entries(SIDE)) {
      const axis = FACES[f][0].findIndex(v => v !== 0);
      if (flat >= 0 && axis !== flat || c.skip && c.skip.includes(f)) continue;   // the edge of a card, the inside of a skin
      if (q.pts && !plane(q, f)[1]) continue;   // the end of a spike: no side at all
      if (hidden(q, f, axis, near)) { left++; continue; }
      sides |= bit; drawn++;
    }
    const row = [q.joint, ...q.at.map(v => round(v, 3)), ...c.size, ...c.uv, sides, round(c.inflate || 0, 3), ...angles(q.turn).map(v => round(v, 5)), ...(c.shape || []).flat().map(v => round(v, 3))];
    while (row[row.length - 1] === 0) row.pop();
    return (sides & ~GLOWS) ? row : null;
  }).filter(Boolean);
  const lines = a => a.map(r => JSON.stringify(r)).join(',\n');
  return { json: `{"texture":[${W},${H}],"translucent":${spec.render === 'translucent'},\n"joints":[\n${lines(joints)}\n],\n"boxes":[\n${lines(boxes)}\n]}\n`, joints: joints.length, boxes: boxes.length, drawn, left };
}

/** Corners of a free-form box's side in order, its middle and its normal (null: no area). */
function plane(q, f) {
  const signs = FACES[f][1], p = signs.map(s => q.pts[cornerAt(s)]);
  return [[0, 1, 2].map(k => (p[0][k] + p[1][k] + p[2][k] + p[3][k]) / 4), normalOf(p, signs), p];
}
/** Does every point of this side lie inside solid boxes of the same joint? Half a pixel apart is close enough. */
function hidden(q, f, axis, near) {
  if (!near.length) return false;
  if (q.pts || near.some(o => o.pts)) return hiddenShape(q, f, axis, near);
  const [nrm] = FACES[f], [u, v] = [(axis + 1) % 3, (axis + 2) % 3], out = nrm[axis] * (q.half[axis] + 0.005), nu = Math.max(2, Math.ceil(q.half[u] * 4)), nv = Math.max(2, Math.ceil(q.half[v] * 4));
  const spot = (a, b) => { const l = [0, 0, 0]; l[axis] = out; l[u] = q.half[u] * a * 0.999; l[v] = q.half[v] * b * 0.999; return q.centre.map((x, k) => x + q.axes[0][k] * l[0] + q.axes[1][k] * l[1] + q.axes[2][k] * l[2]); };
  const covered = p => near.some(o => { const d = [p[0] - o.centre[0], p[1] - o.centre[1], p[2] - o.centre[2]]; return Math.abs(dot(d, o.axes[0])) <= o.half[0] && Math.abs(dot(d, o.axes[1])) <= o.half[1] && Math.abs(dot(d, o.axes[2])) <= o.half[2]; });
  for (const [a, b] of [[0, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (!covered(spot(a, b))) return false;   // most sides show at a corner
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) if (!covered(spot(i / nu * 2 - 1, j / nv * 2 - 1))) return false;
  return true;
}
/** The same where free-form boxes take part. */
function hiddenShape(q, f, axis, near) {
  let spot, nu, nv;
  if (q.pts) {
    const [mid, n, p] = plane(q, f), far = (a, b) => Math.hypot(...a.map((v, k) => v - b[k]));
    nu = Math.max(2, Math.ceil(Math.max(far(p[0], p[1]), far(p[3], p[2])) * 2)); nv = Math.max(2, Math.ceil(Math.max(far(p[0], p[3]), far(p[1], p[2])) * 2));
    spot = (a, b) => { const s = (a + 1) / 2, t = (b + 1) / 2; return mid.map((m, k) => m + ((p[0][k] * (1 - s) + p[1][k] * s) * (1 - t) + (p[3][k] * (1 - s) + p[2][k] * s) * t - m) * 0.999 + n[k] * 0.005); };
  } else {
    const [nrm] = FACES[f], [u, v] = [(axis + 1) % 3, (axis + 2) % 3], out = nrm[axis] * (q.half[axis] + 0.005);
    nu = Math.max(2, Math.ceil(q.half[u] * 4)); nv = Math.max(2, Math.ceil(q.half[v] * 4));
    spot = (a, b) => { const l = [0, 0, 0]; l[axis] = out; l[u] = q.half[u] * a * 0.999; l[v] = q.half[v] * b * 0.999; return q.centre.map((x, k) => x + q.axes[0][k] * l[0] + q.axes[1][k] * l[1] + q.axes[2][k] * l[2]); };
  }
  const covered = p => near.some(o => {
    if (o.walls) return o.walls.every(([m, n]) => (p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1] + (p[2] - m[2]) * n[2] <= 1e-4);
    const d = [p[0] - o.centre[0], p[1] - o.centre[1], p[2] - o.centre[2]];
    return Math.abs(dot(d, o.axes[0])) <= o.half[0] && Math.abs(dot(d, o.axes[1])) <= o.half[1] && Math.abs(dot(d, o.axes[2])) <= o.half[2];
  });
  for (const [a, b] of [[0, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (!covered(spot(a, b))) return false;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) if (!covered(spot(i / nu * 2 - 1, j / nv * 2 - 1))) return false;
  return true;
}
module.exports = { geometry, SIDE, GLOWS };
