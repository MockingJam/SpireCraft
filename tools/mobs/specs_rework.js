// Mob rework, 2026-12-07 (docs/REWORK.md M10-M20). Each model rebuilt from the STS2 art and a Codex concept render
// (tools/art/mob_concepts.js; art in D:/MCmodev/SpireCraft/art/refs/sts2), following the user's notes: the creature's
// identifying features first, cuboids (tilted where it helps) rather than octagonal tubes, smooth gradients / big soft
// spots instead of per-pixel noise. Bone names stay the ones each model's animation uses.
// Coordinates as in specs.js: pixels, y up, ground 0, front towards -Z.
const { S, pat, glow, all, spots, stripes, shine, plate, folds, eyes, face, mouth, rounded, B, rotBox } = require('./kit2');
const out = {};

/** A tapering horn / spike of n tilted segments: each segment turned a little more (curl), getting thinner. */
function horn(name, parent, base, segs, mat) {
  // a chain: each segment's pivot sits at the tip of the one before (in the unrotated frame) and turns further from
  // there, so the segments always join; [len, width, rx, rz] per segment, rotations relative to the previous segment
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
const spike = (name, parent, c, h, w, rot, mat) => rotBox(name, parent, [c[0], c[1] + h / 2, c[2]], [w, h, w], rot, mat);

// --------------------------------------------------------------------------------------- Spiny Toad
// Art: a squat toad brute - a huge round pale-cream throat and belly, a wide mouth, two bulging orange eyes on top of
// the head, two big black horns curving up and in, smaller black spikes over the head, back and legs; blue-green
// skin with dark-red patches; thick front legs with black claws; hunched back; a spiked tail ridge.
{
  const skin = pat(S('#94d6bc', '#72bca2', '#56a088', '#3e826e', '#2c6454'), all(spots('#7c2a2e', { cell: 7, r: 2.2, seed: 5, amount: 0.75 }), shine(0.5)));
  const belly = pat(S('#fbf6dc', '#ece2b8', '#d8ca98', '#bca87a'), (f, x, y) => (f !== 'up' && y % 3 === 2 ? 0.5 : 0));
  const hornM = S('#6a6a78', '#4a4a56', '#30303a', '#1c1c24');
  const claw = S('#3a3a44', '#26262e', '#16161c');
  const eye = S('#ffc060', '#ff9a28', '#e07010');
  const bones = [
    { name: 'body', pivot: [0, 10, 2], cubes: [
      B([-9, 6, -6], [18, 13, 20], skin),          // the trunk, high at the shoulders
      B([-8, 19, -4], [16, 3, 12], skin),          // the hump
      B([-7, 5, 13], [14, 9, 5], skin),            // the rump
      B([-8, 3, -9], [16, 10, 6], belly),          // the great throat / belly
      B([-7, 2, -5], [14, 4, 14], belly)] },        // under the belly
    { name: 'head', parent: 'body', pivot: [0, 14, -7], cubes: [
      B([-8, 12, -12], [16, 8, 9], skin, { detail: { north: (x, y, w, h) => (y === 7 ? '#1c2c26' : null) } }),   // wide flat head, a mouth line at the bottom
      B([-7.5, 9, -12.5], [15, 4, 1], belly)] },    // the lip of the throat
    { name: 'jaw', parent: 'head', pivot: [0, 11, -8], cubes: [B([-7, 9, -12], [14, 2, 7], belly)] },
    // eyes on top of the head: big orange balls with a dark slit, on little lids
    ...[-1, 1].flatMap(s => [
      { name: 'eye' + (s < 0 ? 'l' : 'r'), parent: 'head', pivot: [s * 5, 20, -9], cubes: [
        B([s * 5 - 2.5, 18, -12], [5, 5, 5], eye, { detail: { north: (x, y) => (y === 2 && x >= 1 && x <= 3 ? '#1a0a02' : x === 0 && y === 0 ? '#fff2c8' : null) } }),
        B([s * 5 - 3, 22, -11.5], [6, 1, 5], skin)] },
      ...horn('horn' + (s < 0 ? 'l' : 'r'), 'head', [s * 7, 20, -7], [[7, 3, -5, s * 28], [6, 3, 0, s * -32], [5, 2, 0, s * -38]], hornM),
    ]),
    // spikes: on the brow, along the back in two rows, on the rump
    ...[[-3, 20, -9, -20, 15], [3, 20, -9, -20, -15], [0, 21, -6, -10, 0]].map(([x, y, z, rx, rz], i) => spike('brow' + i, 'head', [x, y, z], 3, 2, [rx, 0, rz], hornM)),
    ...[[-5, 22, -2], [5, 22, -2], [-3, 22, 3], [3, 22, 3], [-6, 19, 8], [6, 19, 8], [0, 22, 7], [-4, 14, 15], [4, 14, 15]].map(([x, y, z], i) => spike('spine' + i, 'body', [x, y, z], 4 - (i % 2), 2, [-15 - z, 0, x * -4], hornM)),
    // thick front legs with black claws (and spikes), heavy haunches behind
    ...[-1, 1].flatMap(s => [
      { name: s < 0 ? 'leg_fl' : 'leg_fr', parent: 'body', pivot: [s * 9, 10, -3], rot: [0, 0, s * 10], cubes: [
        B([s * 9 - 3.5, 4, -6], [7, 8, 7], skin), B([s * 10 - 3, 0, -6.5], [6, 4, 6], skin),
        B([s * 10 - 3.5, 0, -9], [7, 2, 3], claw), B([s * 10 + s * -3.5 + (s < 0 ? 0 : -1), 0, -11], [1, 2, 2], claw), B([s * 10 - 0.5, 0, -11], [1, 2, 2], claw), B([s * 10 + s * 2.5 + (s < 0 ? -1 : 0), 0, -11], [1, 2, 2], claw)] },
      spike('legspike' + s, s < 0 ? 'leg_fl' : 'leg_fr', [s * 12.5, 8, -3], 3, 2, [0, 0, s * -70], hornM),
      { name: s < 0 ? 'leg_bl' : 'leg_br', parent: 'body', pivot: [s * 9, 9, 11], cubes: [
        B([s * 9.5 - 3.5, 2, 6], [7, 9, 11], skin), B([s * 10 - 3.5, 0, 4], [7, 2, 6], skin), B([s * 10 - 3.5, 0, 2], [7, 2, 2], claw)] },
    ]),
    // the tail with its spiked ridge
    { name: 'tail', parent: 'body', pivot: [0, 8, 17], rot: [15, 0, 0], cubes: [B([-3, 6, 17], [6, 5, 7], skin), B([-0.5, 11, 18], [1, 2, 1], hornM), B([-0.5, 11, 21], [1, 2, 1], hornM)] },
    { name: 'tail_1', parent: 'tail', pivot: [0, 8, 24], rot: [10, 0, 0], cubes: [B([-2, 6.5, 24], [4, 3, 6], skin), B([-0.5, 9.5, 25], [1, 2, 1], hornM), B([-1, 7, 30], [2, 2, 3], skin)] },
  ];
  out.spiny_toad = { render: 'cutout', bones };
}

// --------------------------------------------------------------------------------------- Nibbit
// Art: a squat newt / croc - a long low snout with rows of jagged teeth, a yellow eye on each side of the head, an
// arched back with dark-green bands across the teal skin, a lime frill along the spine, two big blue-teal fin flaps
// sweeping back from behind the head, thick bowed legs with toes, a long tail tapering to a point.
{
  const skin = pat(S('#5ad0ae', '#3cb594', '#2c9a7e', '#207e68', '#166452'), all(stripes('#145a4a', { period: 4, width: 2, axis: 'x', amount: 0.55, faces: ['east', 'west', 'up'] }), shine(0.5)));
  const plain = S('#5ad0ae', '#3cb594', '#2c9a7e', '#207e68', '#166452');
  const belly = S('#7ed6b0', '#5cbf98', '#44a482');
  const frill = S('#c8ec6a', '#a8d648', '#86b834', '#689828');
  const fin = pat(S('#6ad4ec', '#44b4d6', '#2e94bc', '#2276a0', '#1a5c84'), shine(0.9, 0.35));
  const eyeY = (x, y) => (y < 0 || y > 1 || x < 0 || x > 2 ? null : y === 0 ? (x === 2 ? '#1a1a10' : x === 0 ? '#fff6a0' : '#f0dc30') : x === 2 ? '#1a1a10' : '#d8bc18');
  const upperTeeth = (x, y, w, hh) => (y === hh - 1 ? (x % 2 === 0 ? '#f2ecd2' : '#2a0c10') : null);
  const sideTeeth = (x, y, w, hh) => (y === hh - 1 && x < 6 ? (x % 2 === 1 ? '#f2ecd2' : '#2a0c10') : null);
  const bones = [
    { name: 'body', pivot: [0, 7, 0], cubes: [
      B([-5, 3, -6], [10, 7, 13], skin, { faceMat: { down: belly } }),
      B([-4, 10, -4], [8, 2, 10], skin),            // the arch of the back
      B([-3, 12, -2], [6, 1, 6], plain)] },
    // the lime frill along the spine: blocky teeth climbing to the arch and falling away
    { name: 'ridge', parent: 'body', pivot: [0, 12, 0], cubes: [[-5, 11, 2], [-3, 12, 2], [-1, 13, 3], [1, 13, 3], [3, 12, 3], [5, 11, 2], [7, 10, 2]].map(([z, y, hgt]) => B([-1, y, z], [2, hgt, 2], frill)) },
    { name: 'head', parent: 'body', pivot: [0, 7, -6], cubes: [
      B([-5, 5, -14], [10, 4, 9], plain, { detail: { north: upperTeeth, east: (x, y, w, hh) => sideTeeth(w - 1 - x, y, w, hh) || eyeY(x - 5, y, w), west: (x, y, w, hh) => sideTeeth(x, y, w, hh) || eyeY(w - 4 - x, y, w),
        up: (x, y) => (y === 0 && (x === 2 || x === 7) ? '#145a4a' : null) } }),
      B([-4.5, 9, -10], [9, 1, 5], plain),            // the brow ridge behind the eyes
      B([-4, 8, -6], [8, 3, 3], plain)] },             // the neck under the fins
    { name: 'jaw', parent: 'head', pivot: [0, 5, -6], cubes: [
      B([-4.5, 3, -13.5], [9, 2, 8], belly, { detail: { up: () => '#6a1a22', north: (x, y) => (y === 0 ? (x % 2 === 1 ? '#f2ecd2' : '#3a1016') : null),
        east: (x, y, w) => (y === 0 && x >= w - 6 ? (x % 2 === 0 ? '#f2ecd2' : '#3a1016') : null), west: (x, y) => (y === 0 && x < 6 ? (x % 2 === 0 ? '#f2ecd2' : '#3a1016') : null) } })] },
    // the fin flaps: a thick blade from behind the head, flaring out and up towards the back, then a thinner tip
    ...[['fin_l', -1], ['fin_r', 1]].map(([n, s]) => ({ name: n, parent: 'body', pivot: [s * 5, 9, -5], rot: [12, s * 14, s * -6], cubes: [
      B([s * 5 - 1, 6, -5], [2, 6, 7], fin), B([s * 5 - 1, 7, 2], [2, 5, 5], fin), B([s * 5 - 1, 8, 7], [2, 3, 3], fin), B([s * 5 - 0.5, 9, 10], [1, 2, 2], fin)] })),
    { name: 'tail', parent: 'body', pivot: [0, 6, 7], rot: [-6, 0, 0], cubes: [
      B([-3.5, 3, 7], [7, 6, 8], skin), B([-1, 9, 8], [2, 2, 2], frill), B([-1, 9, 12], [2, 1, 2], frill)] },
    { name: 'tail_tip', parent: 'tail', pivot: [0, 5, 15], rot: [-4, 0, 0], cubes: [
      B([-2.5, 3.5, 15], [5, 4, 7], skin), B([-1.5, 4, 22], [3, 3, 4], plain), B([-0.5, 4.5, 26], [1, 2, 3], plain), B([-0.5, 7.5, 16], [1, 1, 2], frill)] },
    ...[['leg_fl', -1, -3], ['leg_fr', 1, -3], ['leg_bl', -1, 4], ['leg_br', 1, 4]].map(([n, s, z]) => ({
      name: n, parent: 'body', pivot: [s * 5, 6, z], cubes: [
        B([s * 6 - 2, 3, z - 2], [4, 5, 4], plain),          // the bowed upper leg
        B([s * 6.5 - 1.5, 1, z - 1.5], [3, 3, 3], plain),
        B([s * 6.5 - 2.5, 0, z - 3.5], [5, 1, 5], plain, { detail: { north: x => (x % 2 === 0 ? '#145a4a' : null) } })] })),
  ];
  out.nibbit = { render: 'cutout', bones };
}

// ragged / tufted edges for fur, moss and leaves: per column, cut a random 0..depth pixels off the bottom (ragged) or top
const hh32 = (x, s) => { let v = Math.imul(x * 374761393 + s * 668265263, 1274126177); v ^= v >>> 15; return (v >>> 0) % 997; };
const ragged = (depth, seed = 1) => (f, x, y, w, h) => y < h - (hh32(x, seed) % (depth + 1));
const tufts = (depth, seed = 1) => (f, x, y, w, h) => y >= hh32(x, seed) % (depth + 1);
const jelly = (alpha, ...ramp) => ({ ramp, smooth: true, alpha });

// --------------------------------------------------------------------------------------- Leaf Slime
// Art: a low blue-teal jelly mound sitting in its own puddle, one huge half-closed eye (yellow iris in the corner)
// across the front, and a thick mop of olive moss and grass blades flopped over the crown, hanging down the back.
{
  const gel = jelly(228, '#a6d4d8', '#86b8bd', '#6a9ea4', '#53868d', '#3e6e75');
  const core = S('#6a9ea4', '#53868d', '#40727a', '#2f5c63');
  const moss = pat(S('#c8d266', '#a8b648', '#889a34', '#6c7e26', '#52641c'), spots('#5a6c1e', { cell: 4, r: 1.4, seed: 3, amount: 0.6 }));
  const blade = S('#d2e070', '#b0c64e', '#8ea838', '#70882a');
  // the eye on the front of the lower tier (12 wide, 4 high): a dark almond, the yellow iris tucked in its left corner
  const eye = (x, y) => {
    if (y === 0 && x >= 2 && x <= 9) return '#2a4c56';                     // the heavy lid line
    if (y === 1 && x >= 2 && x <= 9) return x === 3 ? '#f6c040' : x === 4 ? '#e8a828' : '#16303a';
    if (y === 2 && x >= 3 && x <= 8) return x === 3 ? '#c88a20' : x === 4 ? '#1a1206' : '#16303a';
    return null;
  };
  const bones = [
    { name: 'cube', pivot: [0, 0, 0], cubes: [
      B([-7, 0, -6], [14, 1, 12], gel), B([-8, 0, -2], [1, 1, 5], gel), B([7, 0, -4], [1, 1, 4], gel), B([-3, 0, 6], [6, 1, 1], gel),   // the puddle, lobed
      B([-6, 1, -5], [12, 4, 10], gel, { detail: { north: eye } }),
      B([-5, 5, -4], [10, 2, 8], gel),
      B([-3.5, 7, -2.5], [7, 1, 5], gel)] },
    { name: 'inside', parent: 'cube', pivot: [0, 0, 0], cubes: [B([-5, 1, -4], [10, 4, 8], core)] },
    { name: 'sprout', parent: 'cube', pivot: [0, 7, 0], cubes: [
      // the mop: a thick moss cap a little off-centre towards the back, hanging lower behind and at the sides
      B([-5.5, 6, -4], [11, 3, 9], moss, { inflate: 0.1, mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(2, 3)(f, x, y, w, h) }),
      B([-6, 3, -2], [12, 3, 8], moss, { inflate: 0.15, mask: (f, x, y, w, h) => f === 'up' || (f !== 'down' && f !== 'north' && ragged(2, 7)(f, x, y, w, h)) }),
      B([-4, 9, -2], [7, 1, 5], moss),
      // grass blades and little stalks poking up out of the moss
      ...[[-4, 9, -3, 1, 4], [-2, 10, -1, 1, 5], [1, 10, -2, 1, 3], [3, 9, 0, 1, 4], [-1, 9, 2, 1, 3], [4, 8, -3, 1, 3], [-5, 8, 1, 1, 3]].map(([x, y, z, w, hgt]) => B([x, y, z], [w, hgt, 1], blade)),
      B([3, 11, 0], [2, 1, 1], blade), B([-3, 12, -1], [2, 1, 1], blade)] },
  ];
  out.leaf_slime = { render: 'translucent', scale: 2.0, bones };
}

// --------------------------------------------------------------------------------------- Twig Slime
// Art: a tall lime jelly bell in stacked rounded tiers, glossy (a white glint), dark-green seed pods with pink centres
// clustered low on the front, and brown forked twigs stabbed into it all over, standing out at every angle.
{
  const gel = jelly(214, '#eefcc0', '#d8f28a', '#c2e274', '#a8c85e', '#8ca648');
  const core = S('#c2e274', '#a8c85e', '#90ae4c', '#78963e');
  const twigM = S('#9a7c46', '#7c6234', '#5e4a26', '#42341a');
  const pod = (pts) => (x, y) => {
    for (const [a, b, big] of pts) {
      if (big && y === b && (x === a || x === a + 1)) return x === a ? '#e87a78' : '#c85a5c';
      if (big && (y === b || y === b - 1) && x >= a - 1 && x <= a + 2) return '#4e6a24';
      if (!big && x === a && y === b) return '#5a7a2a';
    }
    return null;
  };
  const glint = (x, y, w) => (x === w - 2 && y >= 0 && y <= 2 ? '#f8fff0' : null);
  // a forked twig: a stick plus a short side branch, turned to stand out of the jelly
  const twig = (n, x, y, z, rx, rz, len) => ({ name: n, parent: 'cube', pivot: [x, y, z], rot: [rx, 0, rz], cubes: [
    B([x - 0.5, y - 1, z - 0.5], [1, len + 1, 1], twigM), B([x - 0.5, y + len - 2, z - 0.5], [2, 1, 1], twigM), B([x + 0.5, y + len - 1, z - 0.5], [1, 2, 1], twigM)] });
  const bones = [
    { name: 'cube', pivot: [0, 0, 0], cubes: [
      B([-6, 0, -5], [12, 3, 10], gel, { detail: { north: pod([[1, 2, true], [5, 1, false], [6, 2, false], [8, 1, true], [10, 0, false]]), east: glint } }),
      B([-5, 3, -4.5], [10, 3, 9], gel, { detail: { north: pod([[2, 2, false], [7, 1, false]]) } }),
      B([-4, 6, -3.5], [8, 2, 7], gel, { detail: { west: glint } }),
      B([-3, 8, -2.5], [6, 2, 5], gel),
      B([-1.5, 10, -1.5], [3, 1, 3], gel)] },
    { name: 'inside', parent: 'cube', pivot: [0, 0, 0], cubes: [B([-5, 1, -4], [10, 6, 8], core)] },
    twig('twig_a', -2, 10, -1, -20, -25, 8), twig('twig_b', 2, 9, 1, 25, 20, 8),
    twig('twig_c', 5, 5, -2, 15, 65, 7), twig('twig_d', -5, 5, 1, -15, -70, 7),
    // more sticks for the bristly look: fixed in the jelly (children of the cube)
    ...[[0, 11, 0, -10, 5, 6], [-4, 8, -3, -40, -30, 6], [4, 8, 2, 30, 35, 6], [-6, 2, -2, -10, -80, 7], [6, 2, 1, 15, 80, 7], [3, 4, -4.5, -75, 30, 6], [-3, 6, -3.5, -60, -35, 6], [0, 6, 4, 60, 0, 6]]
      .map(([x, y, z, rx, rz, len], i) => twig('stick' + i, x, y, z, rx, rz, len)),
  ];
  out.twig_slime = { render: 'translucent', scale: 2.0, bones };
}

// --------------------------------------------------------------------------------------- Flyconid
// Art: a walking toadstool - a fat dark-green stalk body with a column of glowing yellow spore lights down the front,
// a big golden cone cap (pale cream rim) on a short neck, two side branches each holding a smaller golden cap, and a
// tangle of thin dangling root-legs underneath.
{
  const green = pat(S('#3cb070', '#2a9058', '#1e7646', '#165c36', '#0e4428'), shine(0.6));
  const capM = pat(S('#ffe48a', '#f6cc62', '#e8b244', '#cf9632', '#a87424'), spots('#d89a34', { cell: 5, r: 1.8, seed: 11, amount: 0.5 }));
  const rim = S('#fff4c4', '#f8e4a0', '#e8cc80');
  const lights = (x, y, w) => (x >= 2 && x <= 3 && (y % 4 === 1 || y % 4 === 2) && y < 11 ? (y % 4 === 1 ? '#fff6a0' : '#f0d040') : null);
  // a stepped golden cone: a cream rim then narrower tiers; c = centre of the rim's base
  const cone = (c, w, tiers) => { const out = [B([c[0] - w / 2, c[1], c[2] - w / 2], [w, 1, w], rim)]; let y = c[1] + 1, ww = w - 1;
    for (const th of tiers) { out.push(B([c[0] - ww / 2, y, c[2] - ww / 2], [ww, th, ww], capM)); y += th; ww -= 2; } return out; };
  const root = (x, z, len, bend) => [B([x - 0.5, 6 - len, z - 0.5], [1, len, 1], green), B([x - 0.5 + bend, 5 - len, z - 0.5], [1, 2, 1], green)];
  const bones = [
    { name: 'stem', pivot: [0, 6, 0], cubes: [
      B([-3, 6, -3], [6, 11, 6], green, { detail: { north: lights } }),
      B([-3.5, 8, -3.5], [7, 6, 7], green, { detail: { north: (x, y) => (x === 3 && (y === 1 || y === 4) ? '#fff6a0' : null) } }),
      B([-1.5, 17, -1.5], [3, 3, 3], green),
      ...root(0, 0, 6, 0)] },
    { name: 'arm_l', parent: 'stem', pivot: [-2, 6, 0], cubes: [...root(-2, -1.5, 6, -1), ...root(-2.5, 1.5, 5, -1), ...root(-1, 2, 4, 1)] },
    { name: 'arm_r', parent: 'stem', pivot: [2, 6, 0], cubes: [...root(2, -1.5, 6, 1), ...root(2.5, 1.5, 5, 1), ...root(1, -2.5, 4, -1)] },
    { name: 'cap', parent: 'stem', pivot: [0, 19, 0], rot: [-4, 0, -5], cubes: [
      B([-6.5, 18, -6.5], [13, 1, 13], S('#f0dcae', '#dcc48c', '#bea06a')),   // gills under the rim
      ...cone([0, 19, 0], 14, [3, 3, 2, 2, 1])] },
    // two branch arms holding smaller caps (they shake with the main cap when it sprays spores)
    { name: 'cap_side', parent: 'stem', pivot: [3, 12, 0], rot: [0, 0, 32], cubes: [
      B([2, 12, -1], [2, 8, 2], green)] },
    { name: 'cap_side_top', parent: 'cap_side', pivot: [3, 20, 0], rot: [0, 0, -26], cubes: cone([3, 20, 0], 8, [2, 2, 2, 1]) },
    { name: 'cap_small', parent: 'stem', pivot: [-3, 10, 0], rot: [0, 0, -38], cubes: [
      B([-4, 10, -1], [2, 6, 2], green)] },
    { name: 'cap_small_top', parent: 'cap_small', pivot: [-3, 16, 0], rot: [0, 0, 30], cubes: cone([-3, 16, 0], 7, [2, 2, 1]) },
  ];
  out.flyconid = { render: 'cutout', bones };
}

// --------------------------------------------------------------------------------------- Fuzzy Wurm Crawler
// Art: a peach ringed worm rising upright at the front, its round mouth (thick orange-red lip, a ring of pale fangs, a
// dark-red throat) facing forward; behind it a huge mane of lilac fur streaming back to the ground in long strands,
// a fringe sweeping forward over the top of the mouth, and curved sage-green leaf blades poking out of the fur.
{
  const skin = pat(S('#f8d2b0', '#eab894', '#d89c7a', '#c08064', '#9c6450'), (f, x, y) => (f !== 'up' && f !== 'down' && y % 3 === 2 ? 0.9 : 0));
  const fur = pat(S('#d8bcf0', '#bc9ade', '#a07ec8', '#8664ae', '#6a4c90'), (f, x, y) => (f === 'up' ? ((x * 7 + y * 3) % 5 === 0 ? 0.6 : 0) : (y % 3 === 1 ? 0.7 : (x * 5 + y) % 7 === 0 ? -0.5 : 0)));
  const lipM = S('#f88a64', '#e8664a', '#c84a36', '#a03428');
  const leafM = S('#d0e4b8', '#b2cc98', '#94b07c', '#748e60');
  // the mouth on the lip's front face (11 x 10): orange rim, a ring of fangs pointing in, a dark-red throat
  const maw = (x, y) => {
    const d = Math.hypot(x - 5, y - 4.5);
    if (d < 2.4) return d < 1.4 ? '#2a0608' : '#4a0c12';
    if (d < 3.4) return Math.round(Math.atan2(y - 4.5, x - 5) * 3.2) % 2 === 0 ? '#f4ecc4' : '#5a1418';
    return null;
  };
  const shag = (d, sd) => (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(d, sd)(f, x, y, w, h);
  const leaf = (n, parent, p, rot, len) => ({ name: n, parent, pivot: p, rot, cubes: [
    B([p[0] - 1, p[1], p[2] - 1], [2, len, 2], leafM), B([p[0] - 0.5, p[1] + len, p[2] - 0.5], [1, 3, 1], leafM)] });
  const bones = [
    // the rear of the worm, hidden under the fur, lying on the ground
    { name: 'body_3', pivot: [0, 3, 2], cubes: [B([-4, 0, -3], [8, 5, 12], skin)] },
    // the front rises out of the fur: a ring on the ground, a ring above it, the mouth on top
    { name: 'body_2', parent: 'body_3', pivot: [0, 2, -4], cubes: [B([-4.5, 0, -11], [9, 5, 8], skin)] },
    { name: 'body_1', parent: 'body_2', pivot: [0, 5, -7], cubes: [B([-4, 5, -11.5], [8, 4, 7], skin), B([-3.5, 9, -11], [7, 2, 6], skin)] },
    { name: 'head', parent: 'body_1', pivot: [0, 11, -8], rot: [20, 0, 0], cubes: [
      B([-5.5, 10, -14], [11, 10, 3], lipM, { detail: { north: maw }, mask: (f, x, y, w, h) => !((f === 'north' || f === 'south') && (x === 0 || x === w - 1) && (y === 0 || y === h - 1)) }),
      B([-4.5, 11, -11], [9, 8, 3], skin)] },
    // the mane: a high shaggy mass behind the head, falling in long strands to a trailing end on the ground
    { name: 'hair', parent: 'body_3', pivot: [0, 6, 2], cubes: [
      B([-7, 2, -7], [14, 17, 10], fur, { mask: shag(3, 2) }),
      B([-6.5, 1, 3], [13, 14, 8], fur, { mask: shag(3, 5) }),
      B([-6, 0, 11], [12, 9, 6], fur, { mask: shag(2, 8) }),
      B([-5, 18, -6], [10, 3, 8], fur, { mask: (f, x, y, w, h) => f === 'down' || tufts(2, 4)(f, x, y, w, h) }),
      B([-7.5, 4, -6], [1, 10, 14], fur, { mask: shag(4, 11) }), B([6.5, 4, -6], [1, 10, 14], fur, { mask: shag(4, 12) })] },
    { name: 'hair_back', parent: 'hair', pivot: [0, 4, 16], rot: [8, 0, 0], cubes: [
      B([-5, 0, 16], [10, 4, 6], fur, { mask: shag(1, 14) }), B([-3.5, 0, 22], [7, 2, 4], fur), B([-2, 0, 26], [4, 1, 3], fur)] },
    // the fringe sweeping forward over the top of the mouth
    { name: 'fringe', parent: 'body_1', pivot: [0, 20, -6], rot: [-8, 0, 0], cubes: [
      B([-6, 19, -12], [12, 3, 9], fur, { mask: shag(1, 6) }), B([-5, 20, -15], [10, 2, 4], fur, { mask: shag(1, 9) }), B([-3, 21, -18], [6, 2, 3], fur)] },
    leaf('leaf_a', 'body_2', [6, 9, -2], [-20, 0, 45], 5),
    leaf('leaf_b', 'body_2', [-6, 7, 3], [20, 0, -60], 6),
    leaf('leaf_c', 'body_2', [-4.5, 3, -9], [-50, 0, -40], 5),
    { name: 'tuft', parent: 'body_2', pivot: [0, 12, -2], cubes: [B([-4, 20, -4], [8, 2, 5], fur, { mask: (f, x, y, w, h) => f === 'down' || tufts(1, 13)(f, x, y, w, h) })] },
  ];
  out.fuzzy_wurm_crawler = { render: 'cutout', bones };
}

// --------------------------------------------------------------------------------------- Corpse Slug
// Art: a big sea-slug - a tall hood at the front whose whole face is an open cavity (cream rim, a mottled grey-pink
// lining) crammed with curling pink tentacles, the body sloping down behind into a long tapering tail; deep blue skin
// with long yellow-orange stripes along the sides, a pale green-yellow underside and a cream frill along the foot;
// two blue eye-stalks with square tips on top of the hood.
{
  const blueStripe = (f, x, y, w, h) => {
    if (f === 'up' || f === 'down') return f === 'up' && (x === 1 || x === w - 2) ? { color: '#e8a830', t: 0.6 } : 0;
    if (y >= h - 2) return { color: '#b8cc8c', t: 0.75 };                    // pale green-yellow lower band
    const v = (y + Math.floor(x / 5)) % 5; return v < 2 ? { color: '#eaa62c', t: v === 0 ? 0.6 : 0.85 } : 0;          // long slanting stripes
  };
  const skin = pat(S('#3aa6c8', '#2a8cb0', '#1e7496', '#165c7a', '#10465e'), blueStripe);
  const cream = S('#fff0b8', '#f4dc94', '#e2c474');
  const tentM = S('#f8b0a0', '#ec8c7c', '#d47064', '#b0564c');
  const cavity = (x, y, w, h) => {
    if (x === 0 || x === w - 1 || y === 0) return '#f6e2a0';                 // the cream rim
    if (y >= h - 3) return (x + y) % 3 === 0 ? '#bcaed0' : '#a898bc';      // lavender at the bottom
    return (x * 7 + y * 5) % 6 === 0 ? '#e2d0c4' : (x * 3 + y) % 5 === 0 ? '#a88c88' : '#c4aaa2';
  };
  const tent = (i, x, y, rz, l1, l2, curl) => horn('tentacle' + i, 'head', [x, y, -10], [[l1, 1, 85, rz], [l2, 1, curl * 0.7, 0]], tentM);
  const bones = [
    { name: 'body', pivot: [0, 4, 0], cubes: [
      B([-6.5, 0, -9], [13, 1, 25], cream),                  // the foot frill
      B([-6, 1, -8], [12, 8, 12], skin),
      B([-5.5, 1, 4], [11, 6, 6], skin),
      B([-5.5, 9, -4], [11, 7, 5], skin), B([-5, 9, 1], [10, 4, 5], skin), B([-4.5, 7, 6], [9, 2, 4], skin)] },
    { name: 'tail', parent: 'body', pivot: [0, 3, 10], cubes: [B([-5, 1, 10], [10, 5, 6], skin), B([-4, 1, 16], [8, 3, 5], skin), B([-2.5, 1, 21], [5, 2, 4], skin), B([-1, 1, 25], [2, 1, 2], skin)] },
    // the hood leaning back a little; its front face is the cavity
    { name: 'head', parent: 'body', pivot: [0, 6, -6], rot: [-10, 0, 0], cubes: [
      B([-6, 1, -10], [12, 18, 7], skin, { detail: { north: cavity } }),
      B([-5, 19, -9], [10, 2, 6], skin),
      B([-6.5, 1, -10.5], [1, 18, 1], cream), B([5.5, 1, -10.5], [1, 18, 1], cream), B([-6.5, 19, -10.5], [13, 1, 1], cream)] },
    ...[[-4, 4, 15, 4, 3, -40], [-1, 3, 0, 5, 3, -50], [2, 4, -12, 4, 3, -35], [4, 6, -20, 4, 2, -45], [-4, 9, 18, 5, 3, -35], [0, 8, 5, 4, 3, -55], [3, 10, -15, 5, 3, -40],
      [-3, 13, 12, 4, 3, -45], [1, 14, -5, 5, 3, -50], [4, 15, -18, 4, 2, -30], [-1, 17, 8, 4, 3, -40], [2, 17, -10, 3, 2, -35]].flatMap(([x, y, rz, a, b, c], i) => tent(i, x, y, rz, a, b, c)),
    ...[['antenna_l', -1], ['antenna_r', 1]].map(([n, sd]) => ({ name: n, parent: 'head', pivot: [sd * 3, 20, -7], rot: [-15, 0, sd * 25], cubes: [
      B([sd * 3 - 0.5, 20, -7.5], [1, 6, 1], skin), B([sd * 3 - 1, 26, -8], [2, 2, 2], S('#4ab8dc', '#3298bc', '#227ca0'))] })),
  ];
  out.corpse_slug = { render: 'cutout', bones };
}

// --------------------------------------------------------------------------------------- Terror Eel
// Art: a long blue-grey eel with a crocodile snout full of jagged white teeth, red slash marks on the snout, a pale
// beige belly, a swollen gut, the body covered in bulging red-irised eyes of all sizes, slanting orange-yellow stripes
// over the back half, an orange crest on the neck and a tail that curls up into an orange frilled tip.
{
  const belly = (f, x, y, w, h) => (f === 'down' ? { color: '#d8ccb0', t: 1 } : f !== 'up' && y >= h - 2 ? { color: '#d2c4a6', t: y === h - 1 ? 0.95 : 0.6 } : 0);
  const skinR = S('#8aa2bf', '#6e88a8', '#587290', '#465c78', '#344660');
  const skin = pat(skinR, belly);
  const tiger = pat(skinR, all(belly, (f, x, y, w, h) => (f !== 'down' && (x + y) % 6 < 2 && y < h - 2 ? { color: '#f4a428', t: 0.9 } : 0)));
  const orange = S('#ffd070', '#ffb040', '#f08a20', '#c86814');
  const teeth = (rowY) => (x, y, w, h) => (y === (rowY < 0 ? h + rowY : rowY) ? (x % 2 === 0 ? '#f4f0e4' : '#1a1418') : null);
  const slashes = (x, y, w, h) => (y >= 2 && y <= 9 && y % 3 === 0 && x >= 1 && x <= w - 2 ? '#e0302c' : null);
  // an eyeball cube: white rim, red iris, black pupil (same on every face so it bulges from any side)
  const eyeD = (x, y, w, h) => {
    if (w <= 2) return x === 1 && y === 1 ? '#140808' : x === 0 && y === 0 ? '#f4e2d6' : '#e8402c';
    const cx = (w - 1) / 2, cy = (h - 1) / 2, d = Math.hypot(x - cx, y - cy);
    return d < (w > 3 ? 0.8 : 0.5) ? '#140808' : d < w / 2 ? '#e8402c' : '#f4e2d6';
  };
  const eyeM = S('#fff0e6', '#f0dccc', '#dcc4b4');
  const eye = (x, y, z, n, dp = 1) => B([x - n / 2, y - n / 2, z - n / 2], [n, n, dp > 0 ? n : 1], eyeM, { detail: { north: eyeD, south: eyeD, east: eyeD, west: eyeD, up: eyeD } });
  const bones = [
    { name: 'body', pivot: [0, 3, 0], cubes: [
      B([-4, 0, -5], [8, 8, 10], skin), B([-4.5, 0, -3], [9, 6, 7], skin),               // the swollen gut
      B([-0.5, 8, -6], [1, 3, 8], orange, { mask: (f, x, y, w, h) => y >= Math.floor(x / 3) }),   // the crest
      eye(-4.2, 5, -1, 3), eye(4.2, 4, 1, 2), eye(-3.5, 2, 3, 2), eye(2.5, 8, -2, 2), eye(4.5, 6, -3, 3), eye(-2, 8.2, 2, 2)] },
    { name: 'head', parent: 'body', pivot: [0, 3, -5], cubes: [
      B([-3.5, 3, -17], [7, 4, 12], skin, { detail: { east: teeth(-1), west: teeth(-1), up: slashes } }),
      B([-2.5, 3, -20], [5, 3, 3], skin, { detail: { north: teeth(-1), east: teeth(-1), west: teeth(-1) } }),
      B([-3, 0, -16], [6, 3, 11], S('#e4d8bc', '#d2c4a6', '#bcac8c'), { detail: { east: teeth(0), west: teeth(0), north: teeth(0) } }),
      B([-2.5, 0, -19], [5, 2, 3], S('#e4d8bc', '#d2c4a6', '#bcac8c')),
      eye(-3.8, 6, -8, 4), eye(3.8, 6.5, -9, 3), eye(-2.5, 7.3, -13, 2), eye(2.5, 7.3, -14, 2), eye(0, 7.5, -7, 2)] },
    { name: 'body_2', parent: 'body', pivot: [0, 3, 5], cubes: [
      B([-3.5, 0.5, 5], [7, 6, 9], tiger),
      eye(-3.6, 4, 8, 3), eye(3.6, 3, 10, 2), eye(0, 7.2, 9, 2)] },
    { name: 'tail', parent: 'body_2', pivot: [0, 3, 14], rot: [48, 0, 0], cubes: [B([-2.5, 1, 14], [5, 5, 7], tiger), eye(2.6, 4, 17, 2)] },
    { name: 'tail_tip', parent: 'tail', pivot: [0, 3, 21], rot: [55, 0, 0], cubes: [
      B([-1.5, 1.5, 21], [3, 4, 6], tiger), B([-0.5, 2, 27], [1, 4, 3], orange), B([-0.5, 6, 25], [1, 2, 3], orange), B([-0.5, -1, 26], [1, 3, 2], orange)] },
  ];
  out.terror_eel = { render: 'cutout', scale: 1.6, bones };
}

// --------------------------------------------------------------------------------------- Seapunk
// Art: a round shaggy ball of seaweed with a huge gaping dark-red mouth, weed strands hanging down over short stubby
// legs, and a crown of long thin stalks arching out from the top, each ending in a pointed green bud.
{
  const weedPat = (f, x, y, w, h) => (f === 'up' || f === 'down' ? ((x * 3 + y * 5) % 7 < 2 ? 0.8 : 0) : (x % 3 === 0 ? 1.0 : x % 3 === 1 ? -0.4 : 0.3) + ((x * 7) % 5 === 0 && y % 4 === 2 ? { color: '#3aa880', t: 0.5 }.t * 0 : 0));
  const weed = pat(S('#c4ec7a', '#a2d65a', '#80bc44', '#62a034', '#468428'), all(weedPat, spots('#3aa880', { cell: 5, r: 1.4, seed: 21, amount: 0.45 })));
  const stalkM = S('#b4e070', '#94c850', '#76ac3c', '#5a902c');
  const budM = pat(S('#7ee08a', '#52c46c', '#34a454', '#248240'), shine(0.8, 0.35));
  // the mouth on the 16 x 14 front: a wide dark-red hole, weed strands dripping over its top edge
  const maw = (x, y, w, h) => { const d = Math.hypot((x - 7.5) / 6.5, (y - 7.5) / 4.6); if (d >= 1 || (y < 6 && hh32(x, 51) % 4 > y - 2)) return null; return d < 0.5 ? '#240406' : d < 0.8 ? '#45090e' : '#661618'; };
  const shag = (d, sd) => (f, x, y, w, h) => f === 'up' || (f !== 'down' && ragged(d, sd)(f, x, y, w, h));
  // a stalk: three thin segments curving outwards, a pointed bud on the end
  const stalk = (i, bx, bz, rx, rz) => {
    const bones = horn('stalk' + i, 'body', [bx, 19, bz], [[8, 1, rx * 0.35, rz * 0.35], [8, 1, rx * 0.5, rz * 0.5], [7, 1, rx * 0.5, rz * 0.5]], stalkM);
    // the animation turns p("stalk_" + i): give the root segment that name (2026-12-17 fix; it was stalk<i>_0)
    bones[0].name = 'stalk_' + i; bones[1].parent = 'stalk_' + i;
    const tip = bones[bones.length - 1], y = tip.pivot[1] + 7;
    tip.cubes.push(B([bx - 1.5, y, bz - 1.5], [3, 4, 3], budM), B([bx - 1, y + 4, bz - 1], [2, 2, 2], budM), B([bx - 0.5, y + 6, bz - 0.5], [1, 1, 1], budM));
    return bones;
  };
  const bones = [
    { name: 'body', pivot: [0, 8, 0], cubes: [
      B([-8, 3, -7], [16, 14, 14], weed, { detail: { north: maw } }),
      B([-6.5, 17, -5.5], [13, 2, 11], weed), B([-4.5, 19, -3.5], [9, 1, 7], weed),
      B([-9, 1, -6], [1, 14, 12], weed, { mask: ragged(4, 33) }), B([8, 1, -6], [1, 14, 12], weed, { mask: ragged(4, 34) }),
      B([-7, 1, 7], [14, 14, 1], weed, { mask: ragged(4, 35) }),
      B([-7.5, 1, -7.5], [15, 2, 1], weed, { mask: ragged(2, 36) }),                           // the strands hanging below the mouth
      ...[[-4, -3], [4, -3], [-4, 3], [4, 3]].map(([x, z]) => B([x - 1.5, 0, z - 1.5], [3, 3, 3], weed))] },
    ...[[-4, -2, -25, -70], [-2, 1, 10, -35], [0, -1, -20, -8], [2, 2, 15, 25], [4, -1, -25, 60], [5, 3, 20, 85], [-5, 3, 25, -85], [1, 4, 45, 10], [-1, -3, -50, -20]]
      .flatMap(([x, z, rx, rz], i) => stalk(i, x, z, rx, rz)),
  ];
  out.seapunk = { render: 'cutout', bones };
}

// --------------------------------------------------------------------------------------- Soul Fysh
// Art (user: "too simple" - organs should read, fins thicker, snout in proportion): a deep-bodied translucent teal
// fish; through the skin a pink stomach, a cluster of yellow roe, coils of purple gut and two tan tubes; thick blunt
// lips around an open mouth, a dark eye with a yellow crescent, a tall ribbed dorsal fan, a broad tail fan, thick
// pale lime-green fins.
{
  const glass = { ramp: ['#7ee4d0', '#5ccab6', '#42ae9c', '#2e9284', '#22766c'], smooth: true, alpha: 100 };
  const skin = pat(S('#7ee4d0', '#5ccab6', '#42ae9c', '#2e9284', '#22766c'), shine(0.6));
  const finM = (a) => ({ ramp: ['#e6f8a8', '#c4ec9a', '#9cdcae', '#74c4ac', '#58a89a'], smooth: true, alpha: a, pattern: (f, x, y) => (f === 'east' || f === 'west' ? (x % 2 === 0 ? 0.9 : -0.3) : 0) });
  const stomach = pat(S('#ffd2c0', '#f4aa98', '#e08a7c', '#c06c64'), shine(1.0, 0.4));
  const roe = S('#f8f070', '#e0d040', '#c0ac2c');
  const gut = S('#a6a0f0', '#8a82dc', '#6c64bc');
  const tube = S('#eadcb8', '#d2c098', '#b0a07c');
  const eyeD = (x, y, w, h) => { if (x < 1 || x > 4 || y < 6 || y > 9) return null; if (y === 6) return '#1e6a60';
    return (x === 2 || x === 3) && (y === 7 || y === 8) ? (x === 2 && y === 7 ? '#ffffff' : '#0c0c24') : y === 9 || x === 4 ? '#f0c030' : '#1a1a40'; };
  const bones = [
    { name: 'body', pivot: [0, 16, 0], cubes: [
      // the organs, seen through the skin
      B([-4, 11, -7], [8, 9, 8], stomach), B([-3.5, 12, 1], [7, 6, 2], stomach),
      ...[[-6, 8], [-4, 7], [-5, 10], [-8, 9], [-3, 9], [-7, 7]].map(([z, y]) => B([-4, y, z - 1], [8, 2, 2], roe)),
      ...[[2, 21], [4, 21], [6, 20], [7, 18], [5, 17], [4, 15], [6, 14], [7, 12], [5, 11], [3, 10], [-1, 21], [-3, 22]].map(([z, y]) => B([-4, y, z], [8, 2, 2], gut)),
      B([-4, 18, 8], [3, 6, 2], tube), B([1, 16, 10], [3, 5, 2], tube)] },
    { name: 'shell', parent: 'body', pivot: [0, 16, 0], cubes: [
      B([-5, 5, -12], [10, 22, 24], glass),
      B([-4.5, 27, -9], [9, 2, 18], glass), B([-4.5, 3, -9], [9, 2, 18], glass),
      B([-4.5, 8, 12], [9, 16, 3], glass)] },
    { name: 'peduncle', parent: 'body', pivot: [0, 16, 15], cubes: [B([-3, 10, 15], [6, 12, 4], glass)] },
    // the head is denser: thick skin, the eye on each side, a heavy brow
    { name: 'head', parent: 'body', pivot: [0, 16, -12], cubes: [
      B([-5, 8, -19], [10, 18, 7], skin, { detail: { east: eyeD, west: eyeD } }),
      B([-4.5, 22, -17], [9, 3, 5], skin),
      B([-3.5, 12, -19.5], [7, 7, 1], S('#103a38', '#0c2c2c', '#081e20'))] },   // the dark open mouth
    { name: 'upper_lip', parent: 'head', pivot: [0, 19, -19], rot: [-10, 0, 0], cubes: [B([-4, 18, -24], [8, 3, 6], skin)] },
    { name: 'jaw', parent: 'head', pivot: [0, 11, -19], rot: [8, 0, 0], cubes: [B([-4, 9, -23.5], [8, 3, 6], skin)] },
    { name: 'fin_top', parent: 'body', pivot: [0, 28, -2], rot: [-10, 0, 0], cubes: [
      B([-1, 28, -7], [2, 4, 16], finM(200)), B([-1, 32, -4], [2, 4, 13], finM(200)), B([-1, 36, -1], [2, 3, 9], finM(200)), B([-1, 39, 2], [2, 2, 5], finM(200))] },
    { name: 'tail', parent: 'body', pivot: [0, 16, 19], cubes: [
      B([-1, 7, 19], [2, 18, 3], finM(200)), B([-1, 4, 22], [2, 24, 4], finM(200)), B([-1, 2, 26], [2, 6, 2], finM(200)), B([-1, 24, 26], [2, 6, 2], finM(200))] },
    ...[['fin_l', -1], ['fin_r', 1]].map(([n, sd]) => ({ name: n, parent: 'body', pivot: [sd * 5, 12, -2], rot: [15, sd * -30, 0], cubes: [
      B([sd * 5 - 0.5, 9, -2], [1, 5, 9], finM(210)), B([sd * 5 - 0.5, 10, 7], [1, 3, 2], finM(210))] })),
    { name: 'fin_bottom', parent: 'body', pivot: [0, 5, 2], cubes: [B([-1, -1, -3], [2, 6, 8], finM(200)), B([-1, 1, 7], [2, 4, 6], finM(200))] },
  ];
  out.soul_fysh = { render: 'translucent', glow: true, bones };
}

// Codex-built drafts (tools/art/codex_model.js) go live once listed in rework/_approved.json (after review).
{
  const fs = require('fs'), p = require('path').join(__dirname, 'rework', '_approved.json');
  if (fs.existsSync(p)) for (const name of JSON.parse(fs.readFileSync(p, 'utf8'))) out[name] = require('./rework/' + name + '.js')[name];
}

module.exports = out;
