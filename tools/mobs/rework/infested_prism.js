// Infested Prism (Act 2 Hive Elite — #65 rework)
// STS2 art: levitating faceted tetrahedral wasp-nest prism of wrinkled red-terracotta hive-flesh split open by
// glowing internal crystalline fissures and writhing hive-worms/spores — solid seamless pyramid silhouette (NO gaping
// flat card seams!) with concentric papery hive ridges, a deep dark front hollow housing a single piercing glowing
// golden-amber eye, writhing hive-larvae erupting from split cracks, and dramatic orbiting translucent icy-blue
// faceted crystal shard clusters with glowing cyan cores rotating around it.
//
// SCRIPTED bones: body (root), orbit (continuous yRot rotation), tent_0..3 (writhing hive-worms bursting from fissures).
// hover=true (yMin ≈ 4). Render: translucent + glow (auto-detected).
const { S, pat, glow, all, spots, shine, B, rotBox } = require('../kit2');
const { jelly } = require('./helpers');

// Wrinkled red-terracotta papery hive-nest ridges radiating in organic rings
const hiveRing = (f, x, y, w, h) => {
  const d = Math.hypot(x - w * 0.5, y - h * 0.55);
  const ring = Math.floor(d) % 3;
  return ring === 0 ? 0.85 : ring === 1 ? -0.35 : 0;
};
const fleshM = pat(
  S('#f69c8a', '#de7464', '#bc544a', '#963c3a', '#70282a', '#4e1a1e'),
  all(hiveRing, spots('#5c1e20', { cell: 6, r: 1.6, seed: 13, amount: 0.4 }), shine(0.55, 0.3))
);
const fleshDark = pat(
  S('#c65c50', '#a0423c', '#7c2e2c', '#581e20', '#3c1216'),
  all(hiveRing, shine(0.4))
);
const hollowM = S('#2a0a0c', '#180406', '#0c0204');
const eyeGlow = glow(S('#fff8b8', '#ffe048', '#f2aa18', '#cc7a08'));
const coreGlow = glow(S('#e8ffff', '#8cf0ff', '#40c8f0', '#2090c8'));
const crystalShell = pat(
  jelly(198, '#f0fbff', '#bae4fc', '#84c4f0', '#589cd8', '#3c78b8'),
  shine(1.0, 0.25)
);
const wormM = pat(S('#ffe4a0', '#f6be68', '#de9242', '#b86c28'), (f, x, y) => (y % 2 === 0 ? 0.6 : -0.2));

// Large piercing golden-amber eye with vertical dark slit pupil & glossy white catchlight (4x4 north face)
const prismEye = (x, y) => {
  if (x === 2 && (y === 1 || y === 2)) return '#180a02';
  if (x === 1 && y === 1) return '#ffffff';
  if ((x === 0 || x === 3) && (y === 0 || y === 3)) return '#a85a08';
  return null;
};

// Sleek tilted multi-shard faceted icy-blue crystal cluster (solid glowing cyan inner core + translucent outer facet!)
function crystalCluster(prefix, parent, pos, rot, mainLen, sideLen) {
  const [x, y, z] = pos;
  return [
    // translucent outer faceted crystal spire (cleanly encloses glowing core with >= 0.5 px margin)
    rotBox(prefix + '_a', parent, [x, y, z], [4, mainLen, 4], rot, crystalShell),
    // glowing cyan inner crystal core (2x(mainLen-4)x2, zero coplanar overlap with outer shell!)
    rotBox(prefix + '_core', prefix + '_a', [x, y, z], [2, Math.max(2, mainLen - 4), 2], [0, 0, 0], coreGlow),
    // sharp tapered apex shard continuing cleanly above outer crystal
    rotBox(prefix + '_tip', prefix + '_a', [x, y + mainLen / 2 + 1.5, z], [2, 4, 2], [0, 45, 0], crystalShell),
    // secondary angled crystal shard sprouting from cluster base
    rotBox(prefix + '_b', prefix + '_a', [x + 2.2, y - 1.5, z + 1.4], [3, sideLen, 3], [20, 15, -34], crystalShell),
  ];
}

// Writhing segmented hive-worm bursting from a fissure on the prism wall
function hiveWorm(name, parent, pos, baseRot, segs) {
  const [x, y, z] = pos;
  const bones = [];
  let cy = y, prev = parent;
  segs.forEach(([len, w, rx, rz], i) => {
    const bn = i === 0 ? name : name + '_s' + i;
    bones.push({
      name: bn, parent: prev, pivot: [x, cy, z], rot: i === 0 ? baseRot : [rx, 0, rz],
      cubes: [B([x - w / 2, cy - 0.6, z - w / 2], [w, len + 1, w], wormM)],
    });
    cy += len;
    prev = bn;
  });
  return bones;
}

const bones = [
  // ---- Solid Seamless Levitating Faceted Tetrahedron / Wasp-Nest Prism (yMin ≈ 4 for hover=true) ----
  { name: 'body', pivot: [0, 14, 0], cubes: [
    // thick tapered basal hive-stone foundation (solid & grounded-in-air, zero holes!)
    B([-8, 5, -7], [16, 4, 14], fleshDark),
    B([-6, 3.8, -5.5], [12, 2, 11], fleshDark),
    // recessed glowing cyan crystalline heart shining through split prism fissures (width 6 clears tier width 8!)
    B([-3, 8.5, -3.2], [6, 12, 6], coreGlow),
    // solid inner fleshy hive core tiers converging cleanly up to the sharp prism apex
    B([-7, 8.6, -6], [14, 5, 12], fleshM),
    B([-5.5, 13.2, -5], [11, 5, 10], fleshM),
    B([-4, 17.8, -3.5], [8, 5, 7], fleshM),
    B([-2.5, 22.4, -2.5], [5, 4, 5], fleshM),
    B([-1.5, 26.0, -1.5], [3, 4, 3], fleshDark),
    // deep dark front hollow cavity framed inside lower-mid front face
    B([-3.5, 9.5, -7.2], [7, 7, 2], hollowM),
    // single huge piercing glowing golden-amber eye staring out from deep dark hollow!
    B([-2, 11.0, -7.6], [4, 4, 1], eyeGlow, { detail: { north: prismEye } }),
  ] },
  // 4 sculpted tilted triangular-profile faceted prism ridge ribs sweeping smoothly from wide base to sharp apex!
  // Gives an unmistakable razor-sharp crystalline tetrahedral prism silhouette from EVERY angle!
  rotBox('rib_fl', 'body', [-5.8, 15.5, -4.8], [4, 22, 4], [-18, 22, 22], fleshM),
  rotBox('rib_fr', 'body', [5.8, 15.5, -4.8], [4, 22, 4], [-18, -22, -22], fleshM),
  rotBox('rib_bl', 'body', [-5.2, 15.5, 4.8], [4, 22, 4], [18, -20, 20], fleshDark),
  rotBox('rib_br', 'body', [5.2, 15.5, 4.8], [4, 22, 4], [18, 20, -20], fleshDark),
  // Wrinkled papery hive-lips framing the front dark eye hollow + split glowing crystal crack on the side
  rotBox('lip_top', 'body', [0, 16.8, -7.4], [8, 2, 2], [-18, 0, 0], fleshDark),
  rotBox('lip_bot', 'body', [0, 9.2, -7.8], [9, 2, 2], [18, 0, 0], fleshDark),
  rotBox('fissure_l', 'body', [-7.2, 13.5, 0.2], [1, 8, 2], [12, 0, 18], coreGlow),
  rotBox('fissure_r', 'body', [7.2, 14.5, -0.4], [1, 7, 2], [-10, 0, -18], coreGlow),

  // ---- 4 Writhing Hive-Worms bursting out of the split prism fissures (tent_0..3) ----
  ...hiveWorm('tent_0', 'body', [-7.2, 11.5, -2.5], [22, 0, -68], [[4, 2, 14, -12], [3, 2, 20, 24], [3, 1, 14, 20]]),
  ...hiveWorm('tent_1', 'body', [7.2, 12.8, -1.8], [18, 0, 66], [[4, 2, 12, 14], [3, 2, 18, -26], [3, 1, 14, -18]]),
  ...hiveWorm('tent_2', 'body', [-4.5, 19.2, 4.5], [-46, 0, -42], [[4, 2, -16, -10], [3, 1, -22, 18]]),
  ...hiveWorm('tent_3', 'body', [4.2, 18.5, 4.8], [-50, 0, 44], [[4, 2, -14, 12], [3, 1, -20, -20]]),

  // ---- Orbiting Translucent Icy-Blue Faceted Crystal Shard Clusters (orbit rotates continuously!) ----
  { name: 'orbit', parent: 'body', pivot: [0, 15, 0], cubes: [] },
  ...crystalCluster('crys_l', 'orbit', [-14.5, 11.5, 4.5], [14, 20, 46], 11, 7),
  ...crystalCluster('crys_r', 'orbit', [14.5, 13.0, 3.5], [-16, -24, -48], 11, 7),
  ...crystalCluster('crys_t', 'orbit', [0.5, 32.0, -1.5], [12, 15, -14], 10, 6),
  // Extra small orbiting crystal splinters for rich kinetic halo
  rotBox('splint_1', 'orbit', [-10.5, 21.5, -8.5], [2, 5, 2], [28, 30, 36], crystalShell),
  rotBox('splint_2', 'orbit', [11.2, 7.5, -8.2], [2, 5, 2], [-30, -25, -40], crystalShell),
  rotBox('splint_3', 'orbit', [0, 8.5, 13.5], [2, 6, 2], [-42, 10, 12], crystalShell),
];

module.exports = { infested_prism: { render: 'translucent', glow: true, scale: 1.2, bones } };
