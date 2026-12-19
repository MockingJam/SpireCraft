// The Merchant (STS / STS2 Iconic Shopkeeper NPC), Act 1 Overgrowth rework (issue #64 / #63).
// STS2 design (MerchantWithProps.png): a friendly, mysterious hooded figure bundled head-to-toe in a voluminous
// royal-blue blanket-cloak sitting cross-legged on a lush emerald-green patterned rug scattered with woven gold
// triangles & fringed borders; pale blue bare feet crossed peeking out front; deep pointed blue hood with curved
// drooping hood_tip framing his iconic smooth pale-ivory moon mask with warm mysterious golden eyes; accompanied on
// the rug by a plump tied coin satchel, spilled gold coins, a corked crimson potion bottle, and a gold-clasped scroll.
//
// Bone tree (SpireMobModel.merchant() hard-requires: body, head, hood_tip):
//   rug (0,0,0)       — solid 1px-thick emerald woven carpet with gold border, triangle pattern & tasseled fringes (y = 0..1)
//   body (0,1,0)      — seated cleanly ON TOP of rug (y >= 1, zero z-fighting/clipping!) draped blue cloak, diagonal shawl,
//                       cozy tucked sleeves, pale-blue crossed feet
//   ├─ head (0,14,0)  — deep sculpted royal-blue hood cavity + solid 1px moon mask with friendly glowing-warm eyes
//   │   └─ hood_tip (0,22,2) — curved 2-segment drooping pointed hood tip (animated gently by merchant())
//   bag (10,1,2)      — plump tied tan coin satchel with crimson merchant seal & spilled gold coins on rug
//   wares (-9,1,-5)   — corked crimson potion bottle & golden-clasped parchment scroll on front-left of rug
//
// Note: SpireMobRenderer.MERCHANT hardcodes glow=false, so eyes are brightly painted (no glow() layer needed).
// Anti z-fighting: rug occupies y = 0..1, body/bag/wares sit at y >= 1; hood rim, shawl & trim use inflate 0.02..0.05.
const { S, pat, all, shine, folds, stitched, B, rotBox } = require('../kit2');

// --- Smooth materials (no per-pixel noise!)
const blueCloak = pat(
  S('#6b98e8', '#527fd0', '#3d66b6', '#2b4e96', '#1c3874'),
  all(folds(4), shine(0.45, 0.32)),
);
const blueShawl = pat(
  S('#7aa6f2', '#5e8ae0', '#466ec4', '#3154a2', '#203c7e'),
  all(folds(3), shine(0.55, 0.3)),
);
const hoodShadow = S('#1a2a4c', '#121d38', '#0a1226', '#060a18');
const goldTrim = pat(S('#fff09e', '#ecc458', '#c89a34', '#986e1e'), shine(1.2, 0.3));
const bareFoot = pat(S('#d0edf6', '#add6e8', '#8ab8d0', '#6a98b4'), shine(0.6, 0.35));
const moonMask = pat(S('#fdf8ee', '#f0e7d4', '#ded2ba', '#c6b69c'), shine(0.7, 0.3));
const satchelTan = pat(S('#efd9ad', '#d8be8e', '#bc9f6e', '#9a7e52'), all(folds(4), stitched));
const crimsonSeal = pat(S('#e24c44', '#bc3430', '#922220', '#6a1416'), shine(0.8, 0.3));
const potionRed = pat(S('#ff7a84', '#e83e4e', '#b82234', '#861424'), shine(1.4, 0.25));
const corkWood = S('#b48658', '#90663e', '#6c4a2a');
const scrollPaper = pat(S('#fcf4dc', '#e8dcbe', '#cfbf9c'), folds(3));

// --- Rich emerald woven rug pattern (28 x 22): ornate double gold border + staggered golden STS2 triangles!
const rugMat = pat(
  S('#5a8848', '#467238', '#345c2c', '#264822', '#1c3618'),
  (f, x, y, w, h) => {
    if (f !== 'up' && f !== 'down') return (x % 3 === 0 ? -0.4 : 0.4);       // woven carpet side edge
    if (x === 0 || y === 0 || x === w - 1 || y === h - 1) return 1.3;        // dark forest outer selvedge
    if (x === 1 || y === 1 || x === w - 2 || y === h - 2) return { color: '#ecc658', t: 0.92 };
    if (x === 2 || y === 2 || x === w - 3 || y === h - 3) return 0.75;
    // staggered crisp golden equilateral triangle motifs across the woven carpet
    const row = Math.floor((y - 3) / 4);
    const lx = (x - 3 + (row % 2) * 3) % 6;
    const ly = (y - 3) % 4;
    if (ly === 1 && lx === 2) return { color: '#fff29c', t: 0.95 };          // triangle apex
    if (ly === 2 && lx >= 1 && lx <= 3) return { color: lx === 2 ? '#f0ca5c' : '#d2a63c', t: 0.92 };
    return (x + y) % 2 === 0 ? 0.12 : -0.1;
  },
);
const rugFringe = pat(S('#f4d678', '#d8b454', '#b49038'), (f, x) => (x % 2 === 0 ? -0.5 : 0.8));

// --- Sculpted 7 x 7 pale-ivory moon mask nestled in deep hood shadow:
// subtle pastel peach/lavender/sky rim crescent + friendly warm-golden eyes peering through arched dark hollows!
const maskDetail7 = (x, y) => {
  const d = Math.hypot(x - 3, y - 3);
  if (d > 3.55) return '#0d162c';                                            // shadowed hood corner behind round mask
  if (d > 2.75) {
    if (x + y < 5) return '#f4cec6';                                         // subtle peach upper-left rim
    if (x > y) return '#c0daf0';                                             // subtle sky-blue right rim
    return '#dec6de';                                                        // subtle lavender lower-left rim
  }
  // arched friendly mysterious eyes (warm golden glow inside dark crescent shadow)
  if (y === 2 && (x === 1 || x === 2)) return x === 1 ? '#fff8c4' : '#f2b830';
  if (y === 3 && (x === 1 || x === 2)) return x === 2 ? '#1a1620' : '#d89824';
  if (y === 2 && (x === 4 || x === 5)) return x === 5 ? '#fff8c4' : '#f2b830';
  if (y === 3 && (x === 4 || x === 5)) return x === 4 ? '#1a1620' : '#d89824';
  // gentle moon-crescent shading on lower-right cheek
  if (x + y >= 8 && y >= 4) return '#dfd2b8';
  return null;
};

// --- Coin bag front crimson wax-seal emblem (5 x 5 north face)
const bagSeal = (x, y) => {
  if (y >= 2 && y <= 3 && x >= 1 && x <= 3) return (x === 2 && y === 2) ? '#ff8070' : '#c4362e';
  return null;
};

const bones = [
  // --- Lush 1px-thick emerald & gold woven rug sitting cleanly on ground (y = 0..1)
  {
    name: 'rug',
    pivot: [0, 0, 0],
    cubes: [
      B([-14, 0, -11], [28, 1, 22], rugMat),
      // woven golden fringe tassels along left & right edges (y = 0..1)
      B([-15, 0, -10.5], [1, 1, 21], rugFringe, { mask: (f, x, y) => (f === 'up' ? y % 2 === 0 : x % 2 === 0) }),
      B([14, 0, -10.5], [1, 1, 21], rugFringe, { mask: (f, x, y) => (f === 'up' ? y % 2 === 0 : x % 2 === 0) }),
    ],
  },
  // --- Seated Merchant bundled in royal-blue blanket-cloak (wide bell-shaped seated silhouette on rug y >= 1!)
  {
    name: 'body',
    pivot: [0, 1, 0],
    cubes: [
      // broad cozy cross-legged draped blanket base flaring gently onto the rug (y = 1..5)
      B([-8.5, 1, -6.5], [17, 4, 13], blueCloak),
      B([-7, 5, -5.2], [14, 4, 11], blueCloak),
      // tucked rounded knees bulging softly under the blanket left & right
      B([-9.5, 1.2, -5.5], [3, 4, 7], blueShawl, { inflate: 0.02 }),
      B([6.5, 1.2, -5.5], [3, 4, 7], blueShawl, { inflate: 0.02 }),
      // sloped rear cloak train flush behind body[0] (z=6.5..9.5, zero overlap!)
      B([-7.5, 1, 6.5], [15, 3, 3], blueCloak),
      // draped upper torso tapering gracefully to cozy bundled shoulders (y = 9..14)
      B([-6, 9, -4.5], [12, 4, 9], blueCloak),
      B([-5.5, 12.5, -4], [11, 2, 8], blueShawl, { inflate: 0.03 }),         // cozy shoulder wrap
      // gold-trimmed hem (inflated clear of body[1] x=±7) & tucked sleeves shifted clear of y=9.0!
      B([-7, 5.1, -5.6], [14, 1, 1], goldTrim, { inflate: 0.03 }),           // decorative front shawl trim
      B([-6, 5.8, -6.2], [5, 3, 3], blueShawl),                              // tucked left sleeve on lap
      B([1, 5.8, -6.2], [5, 3, 3], blueShawl),                               // tucked right sleeve on lap
      // iconic pale-blue bare feet crossed peeking out flush in front of cloak's front edge (z=-8.5..-6.5, y=1, zero overlap!)
      B([-4.5, 1, -8.5], [4, 2, 2], bareFoot, { detail: { north: (x, y) => (y === 0 && (x === 1 || x === 2) ? '#8ab8d0' : null) } }),
      B([0.5, 1.3, -8.5], [4, 2, 2], bareFoot, { detail: { north: (x, y) => (y === 0 && (x === 1 || x === 2) ? '#8ab8d0' : null) } }),
    ],
  },
  // angled sweeping blanket shawl fold across front chest & sloped rear cloak draping smoothly onto the rug
  rotBox('shawl_fold', 'body', [0, 9.5, -4.8], [12, 3, 2], [0, 0, -14], blueShawl, { inflate: 0.02 }),
  rotBox('cloak_back', 'body', [0, 6.2, 5.8], [13, 9, 2], [20, 0, 0], blueCloak),
  // --- Deep sculpted royal-blue hood & iconic pale moon mask (turns toward player via head.yRot/xRot!)
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 14, 0],
    cubes: [
      // inner dark hood head core (y=14..22, z=-4..4)
      B([-4, 14, -4], [8, 8, 8], hoodShadow),
      // thick sculpted outer royal-blue hood cowl with zero coplanar face overlaps
      B([-4.5, 22, -5], [9, 2, 10], blueCloak, { inflate: 0.04 }),           // overhanging hood crown & brow (y=22..24)
      B([-5, 14, -4.8], [2, 8, 9], blueCloak, { inflate: 0.02 }),            // deep hood left drape (z=-4.8..4.2)
      B([3, 14, -4.8], [2, 8, 9], blueCloak, { inflate: 0.02 }),             // deep hood right drape (z=-4.8..4.2)
      B([-4.5, 14, 4.25], [9, 8, 1], blueCloak, { inflate: 0.02 }),          // hood back wall cleanly behind drapes
      B([-4, 13.5, -4.7], [8, 2, 1], blueShawl, { inflate: 0.04 }),          // cozy hood cowl chin rim
      // solid 1px-thick sculpted pale moon mask nestled inside the deep hood opening
      B([-3.5, 14.8, -4.4], [7, 7, 1], moonMask, { detail: { north: maskDetail7 } }),
    ],
  },
  // --- Iconic sweeping pointed hood tip drooping gracefully behind the hood (animated gently by merchant()!)
  {
    name: 'hood_tip',
    parent: 'head',
    pivot: [0, 22, 3.5],
    rot: [-22, 0, 0],
    cubes: [
      B([-3, 19.5, 3], [6, 4, 5], blueCloak),                                // tapered hood cone sweeping back
    ],
  },
  rotBox('hood_tip_mid', 'hood_tip', [0, 20.5, 8.2], [4, 3, 4], [-30, 0, 0], blueShawl),
  rotBox('hood_tip_end', 'hood_tip', [0, 18.8, 10.6], [2, 2, 3], [-48, 0, 0], blueCloak),
  // --- Plump tied tan coin satchel & spilled glinting gold coins on right side of rug (100% clear of body & knees!)
  {
    name: 'bag',
    pivot: [11, 1, 3.5],
    cubes: [
      B([8.8, 1, 1.8], [5, 5, 5], satchelTan, { detail: { north: bagSeal } }), // plump money pouch clear of body[0] & right knee
      B([9.8, 5.8, 2.8], [3, 1, 3], crimsonSeal, { inflate: 0.04 }),         // cinched crimson drawstring
      B([9.3, 6.6, 2.3], [4, 2, 4], satchelTan),                             // ruffled pouch top
      // spilled glinting gold coins resting cleanly on open front-right of rug
      B([9.8, 1, -4.5], [2, 1, 2], goldTrim),
      B([12.2, 1, -5.2], [1, 1, 1], goldTrim),
      B([11.2, 1, -2], [2, 1, 2], goldTrim),
    ],
  },
  // --- Merchant's wares on front-left corner of rug (100% clear of body & left knee!)
  {
    name: 'wares',
    pivot: [-10, 1, -7.5],
    cubes: [
      B([-12.5, 1, -8], [3, 3, 3], potionRed),                               // bulbous crimson Spire potion
      B([-11.5, 4, -7], [1, 1, 1], corkWood),                                // bottle cork
      B([-9.5, 1, -9.8], [5, 2, 2], scrollPaper),                            // rolled parchment scroll clear in front of body
      B([-7.5, 1, -9.8], [1, 2, 2], crimsonSeal, { inflate: 0.06 }),         // crimson scroll ribbon
      B([-12.5, 1, -3], [2, 1, 2], goldTrim),                                // small golden relic trinket clear left of knee
    ],
  },
];

module.exports = { merchant: { render: 'cutout', bones } };
