// Shared Bowlbug body (2026-12-22 rework round 3, user: "还是和原版杀戮尖塔不够像，特征没突出 / 色彩过于鲜艳").
// STS2 Bowlbug, front to back: a big domed head shell split down the middle into two lobes (as tall as the load), a
// short eye stalk low on its front with ONE large round cyan eye (black slit pupil), two curved yellow-orange mandibles
// hooking around the eye (one above, one below), then a shallow round BOWL of an abdomen whose rim holds the load, on
// short thin jointed legs. The load (rock / egg / silk / nectar) is passed in as bones parented to 'load'.
// Required bones (SpireMobModel.bowlbug): body, head, load, leg_fl, leg_fr, leg_bl, leg_br, mandible_l, mandible_r.
const { S, pat, all, shine, B, rotBox, rounded } = require('../kit2');

/** pal = { shell: [5 ramp light->dark], under: [4 ramp] } */
function bowlbug(pal, loadBones, loadPivot = [0, 9, 3]) {
  const shell = pat(S(...pal.shell), shine(0.5, 0.3));
  const shellSeam = S(...pal.shell.slice(2));
  const under = S(...pal.under);
  const legMat = S(...pal.shell.slice(1));
  const gold = pat(S('#f0c860', '#dca040', '#bb7c2c', '#8e5a20'), shine(0.5, 0.35));
  // one big round eye, 5x5: cyan iris, black vertical slit pupil, one small glint, dark round rim at the corners
  const eyeDetail = (x, y) => {
    if ((x === 0 || x === 4) && (y === 0 || y === 4)) return pal.shell[3];
    if (x === 2 && y >= 1 && y <= 3) return '#101418';
    if (x === 1 && y === 1) return '#e8fbf8';
    return Math.hypot(x - 2, y - 2) > 1.9 ? '#4fb2ae' : '#7cd8d2';
  };
  const legs = [['leg_fl', -1, -1.5], ['leg_fr', 1, -1.5], ['leg_bl', -1, 5.5], ['leg_br', 1, 5.5]].flatMap(([n, s, z]) => [
    { name: n, parent: 'body', pivot: [s * 4.5, 3.5, z], cubes: [] },
    rotBox(n + '_fem', n, [s * 6, 3.6, z], [3, 1, 1], [0, 0, s * -20], legMat),
    rotBox(n + '_tib', n, [s * 7.6, 1.7, z], [1, 4, 1], [0, 0, s * -14], legMat),
  ]);
  const mandibles = [
    // upper mandible: from the left of the eye, curving up and forward over it
    { name: 'mandible_l', parent: 'head', pivot: [-3, 7.5, -9.5], cubes: [] },
    rotBox('mandible_l_a', 'mandible_l', [-4.2, 8.4, -11], [2, 4, 2], [0, 0, 15], gold),
    rotBox('mandible_l_b', 'mandible_l', [-3.4, 10.6, -12.2], [2, 2, 3], [-30, 0, 45], gold),
    // lower mandible: under the eye, a curved "smile" hook
    { name: 'mandible_r', parent: 'head', pivot: [0, 3.5, -9.5], cubes: [] },
    rotBox('mandible_r_a', 'mandible_r', [0, 2.8, -11.6], [6, 2, 2], [0, 0, 0], gold),
    rotBox('mandible_r_l', 'mandible_r', [-3.4, 3.8, -11.6], [2, 3, 2], [0, 0, -25], gold),
    rotBox('mandible_r_r', 'mandible_r', [3.4, 3.8, -11.6], [2, 3, 2], [0, 0, 25], gold),
  ];
  const bones = [
    // the bowl: a shallow round abdomen behind the head, its rim at y = 9
    { name: 'body', pivot: [0, 6, 2], cubes: [B([-4, 2, -1], [8, 2, 9], under)] },
    rounded('bowl', 'body', [0, 6.2, 3.5], [12, 6, 11], 0.5, shell),
    { name: 'bowl_rim', parent: 'body', pivot: [0, 9, 3.5], cubes: [B([-6.5, 8.6, -2], [13, 1, 11], shellSeam, { inflate: 0.05 })] },
    // the domed head shell: two lobes with a dark seam between them, tall and round, leaning a little forward
    { name: 'head', parent: 'body', pivot: [0, 6, -2], cubes: [B([-0.5, 4.5, -8.6], [1, 10, 8], shellSeam)] },
    rounded('lobe_l', 'head', [-3, 9.4, -4.4], [6, 11, 10], 1, shell, [-8, 0, 4]),
    rounded('lobe_r', 'head', [3, 9.4, -4.4], [6, 11, 10], 1, shell, [-8, 0, -4]),
    rounded('lobe_cap_l', 'head', [-2.6, 14.6, -3.6], [4, 2, 7], 0.5, shell, [-8, 0, 4]),
    rounded('lobe_cap_r', 'head', [2.6, 14.6, -3.6], [4, 2, 7], 0.5, shell, [-8, 0, -4]),
    // eye stalk (a short collar) low on the front, and the big eye
    { name: 'eye_stalk', parent: 'head', pivot: [0, 6.5, -9], cubes: [
      B([-2, 4.5, -10.5], [4, 4, 2], shellSeam),
      B([-2.5, 4, -11.3], [5, 5, 1], { ramp: ['#7cd8d2'] }, { detail: { north: eyeDetail } }),
    ] },
    ...mandibles,
    { name: 'load', parent: 'body', pivot: loadPivot, cubes: [] },
    ...loadBones,
    ...legs,
  ];
  return { render: pal.translucent ? 'translucent' : 'cutout', bones };
}

module.exports = { bowlbug };
