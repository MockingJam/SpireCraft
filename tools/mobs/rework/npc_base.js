// Shared humanoid build for the STS2 event NPCs (docs/design/ancients.md §4, 2026-12-23). Per the modelling rules
// (memory: sturdy humanoids with big heads and big eyes, each part its own proportion, no vanilla-player copy): a big
// head, broad shoulders over a narrower waist, thick forearms with big hands, boots; then each character's own parts
// (hats, hair, beards, robes, props) from the options.
//
// Bones (SpireMobModel.scripted): body, head, arm_l, arm_r, leg_l, leg_r, cape (robe skirt), plus extra parts.
const { S, pat, glow, all, shine, folds, stripes, eyes, face, mouth, B, rotBox } = require('../kit2');
const { ragged, tufts } = require('./helpers');

const cloth = (ramp, p = folds(4)) => pat(S(...ramp), all(p, shine(0.5, 0.3)));

/**
 * o: { skin: ramp, coat: ramp, trim?: ramp, pants: ramp, boots: ramp, eyes: eyes() options, mouth?: [y, w, opts],
 *      hair?: { ramp, top, back, sides }, beard?: { ramp, len }, hat?: (bones, mats) => void, robe?: len (skirt to ground),
 *      hunch?: deg, prop?: (bones) => void, extra?: (bones) => void, glowEyes?: colour (eyes glowing in a hood) }
 */
function npc(o) {
  const skin = pat(S(...o.skin), shine(0.45, 0.3));
  const coat = cloth(o.coat), pants = cloth(o.pants, folds(5)), boots = pat(S(...o.boots), shine(0.6, 0.3));
  const trim = o.trim ? pat(S(...o.trim), shine(0.8, 0.3)) : coat;
  const headFace = face(
    ...(o.glowEyes ? [] : [eyes(Object.assign({ y: 3, gap: 2, size: 2 }, o.eyes || {}))]),
    ...(o.mouth ? [mouth(o.mouth[0], o.mouth[1], o.mouth[2] || {})] : []),
    ...(o.faceExtra ? [o.faceExtra] : []));
  const bones = [
    { name: 'body', pivot: [0, 12, 0], rot: [o.hunch || 0, 0, 0], cubes: [
      B([-4.5, 13, -2.5], [9, 9, 5], coat),               // chest and shoulders
      B([-4, 11, -2], [8, 3, 4], trim),                    // belt / sash
      B([-3.5, 22, -2], [7, 1, 4], coat),                  // collar
    ] },
    { name: 'head', parent: 'body', pivot: [0, 23, 0], cubes: [
      B([-4.5, 23, -4.5], [9, 9, 9], skin, { detail: { north: headFace } }),
      B([-1, 26, -5.5], [2, 2, 1], skin),                  // the nose
    ] },
    { name: 'arm_l', parent: 'body', pivot: [-6, 21, 0], rot: o.armL || [0, 0, 0], cubes: [
      B([-7.5, 15, -2], [3, 7, 4], coat), B([-8, 12, -2.5], [4, 4, 5], trim), B([-7.5, 9, -2], [3, 3, 4], skin)] },
    { name: 'arm_r', parent: 'body', pivot: [6, 21, 0], rot: o.armR || [0, 0, 0], cubes: [
      B([4.5, 15, -2], [3, 7, 4], coat), B([4, 12, -2.5], [4, 4, 5], trim), B([4.5, 9, -2], [3, 3, 4], skin)] },
    { name: 'leg_l', parent: 'body', pivot: [-2, 11, 0], cubes: [B([-4, 3, -2], [4, 8, 4], pants), B([-4.5, 0, -3], [5, 3, 5], boots)] },
    { name: 'leg_r', parent: 'body', pivot: [2, 11, 0], cubes: [B([0, 3, -2], [4, 8, 4], pants), B([-0.5, 0, -3], [5, 3, 5], boots)] },
  ];
  if (o.robe) bones.push({ name: 'cape', parent: 'body', pivot: [0, 12, 0], cubes: [B([-5, 12 - o.robe, -3], [10, o.robe, 6], coat, { mask: ragged(1, 3) })] });
  const mats = { skin, coat, trim, pants, boots, cloth, S, pat, glow, shine, stripes, folds, tufts, ragged };
  if (o.hair) {
    const h = pat(S(...o.hair.ramp), all(stripes(o.hair.ramp[o.hair.ramp.length - 1], { period: 2, width: 1, axis: 'x', amount: 0.3 }), shine(0.6, 0.3)));
    const c = [];
    if (o.hair.top) c.push(B([-5, 30, -5], [10, o.hair.top, 10], h, { mask: tufts(1, 4) }));
    if (o.hair.back) c.push(B([-5, 32 - o.hair.back, 3.5], [10, o.hair.back, 2], h, { mask: ragged(2, 6) }));
    if (o.hair.sides) c.push(B([-5.5, 26, -3], [1, o.hair.sides, 7], h, { mask: ragged(1, 2) }), B([4.5, 26, -3], [1, o.hair.sides, 7], h, { mask: ragged(1, 8) }));
    bones.push({ name: 'hair', parent: 'head', pivot: [0, 30, 0], cubes: c });
  }
  if (o.beard) {
    const bm = pat(S(...o.beard.ramp), stripes(o.beard.ramp[o.beard.ramp.length - 1], { period: 2, width: 1, axis: 'x', amount: 0.35 }));
    bones.push({ name: 'beard', parent: 'head', pivot: [0, 24, -4], cubes: [B([-4, 24 - o.beard.len, -5], [8, o.beard.len + 2, 2], bm, { mask: ragged(2, 5) })] });
  }
  if (o.glowEyes) bones.push(rotBox('eye_glow', 'head', [0, 27.5, -4.7], [6, 1, 0], [0, 0, 0], glow(S(o.glowEyes, o.glowEyes))));
  if (o.hat) o.hat(bones, mats);
  if (o.prop) o.prop(bones, mats);
  if (o.extra) o.extra(bones, mats);
  return { render: 'cutout', bones };
}

module.exports = { npc, B, rotBox, S, pat, glow, all, shine, folds, stripes };
