// Damp Cultist (Act 2, Underdocks) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 36 px tall, 24 px wide. In the
// game it is the Calcified Cultist's figure (same head, robe and lunge), and it is built by the same function
// (calcified_cultist.js); what makes it this one:
//   * a huge rusty fish hook with one barb, tied with a rope knot to a splintered pink shaft, held high in the right fist: its
//     bow is the highest point of the figure; a barbed spear head on a short broken shaft in the left fist;
//   * no coral: a strand of green weed over the forehead and down the beak, three pink suckers on each cheek, a taller eye;
//   * a dark fishing net over the right shoulder and across the chest, threads hanging from it; one orange rope at the waist;
//   * weed wound round the bent front leg; the stretched leg is bare.
// Bones the animation moves (scripted): body, head, jaw, arm_l, arm_r, leg_l, leg_r, cape.
const { cultist } = require('./calcified_cultist');

module.exports = { damp_cultist: cultist(true) };
