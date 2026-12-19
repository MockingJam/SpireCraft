// Shared helpers for the reworked mob models (see tools/mobs/MODEL_GUIDE.md).
const { B, rotBox } = require('../kit2');

/** A curving chain (horn, tentacle, stalk, tail): segs = [[len, width, rx, rz], ...], each segment turned further
 *  relative to the one before, joined at the tips. Bones name_0, name_1, ... */
function horn(name, parent, base, segs, mat) {
  const bones = [];
  const [x, , z] = base;
  let y = base[1], prev = parent;
  segs.forEach(([len, w, rx, rz], i) => {
    const n = name + '_' + i;
    bones.push({ name: n, parent: prev, pivot: [x, y, z], rot: [rx, 0, rz], cubes: [B([x - w / 2, y - 1, z - w / 2], [w, len + 1, w], mat)] });
    y += len; prev = n;
  });
  return bones;
}
/** A spike / cone stand-in: one tilted box standing on point c. */
const spike = (name, parent, c, h, w, rot, mat) => rotBox(name, parent, [c[0], c[1] + h / 2, c[2]], [w, h, w], rot, mat);
const hh32 = (x, s) => { let v = Math.imul(x * 374761393 + s * 668265263, 1274126177); v ^= v >>> 15; return (v >>> 0) % 997; };
/** Masks: cut a random 0..depth pixels off the bottom of each column (ragged hem) or off the top (tufts). */
const ragged = (depth, seed = 1) => (f, x, y, w, h) => y < h - (hh32(x, seed) % (depth + 1));
const tufts = (depth, seed = 1) => (f, x, y, w, h) => y >= hh32(x, seed) % (depth + 1);
/** A translucent smooth material. */
const jelly = (alpha, ...ramp) => ({ ramp, smooth: true, alpha });

module.exports = { horn, spike, hh32, ragged, tufts, jelly };
