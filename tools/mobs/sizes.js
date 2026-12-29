const REPO_ROOT = require('path').resolve(__dirname, '..', '..').split(require('path').sep).join('/') + '/';   // this checkout (was hard-coded to D:/MCmodev/SpireCraft)
const fs = require('fs');
// Mob sizes against the player (user 2026-11-19: "match the STS2 size of each monster against a person"; 2026-12-23: the
// real relative sizes, re-measured). The STS2 idle animations on slaythespire.wiki.gg (StS2_<Name>_Idle.webp) are exported
// at the in-game scale. Only pixel extents are taken from them, all in the same way:
//   * the opaque body (alpha >= 110; >= 64 for see-through bodies), median over the idle frames - NOT the canvas, which also
//     holds the swing of the animation, glows and the ground shadow (the Insatiable: canvas 870 px, body 440 px);
//   * a creature that floats: its body alone, and the empty gap above its shadow as a third number (drawn as a lift).
// The Ironclad measured like that is 349 px = a Minecraft player, 1.8 blocks. Rows marked ~ have no idle sprite.
// How tall each one stands in the game is set in HEIGHT (user 2026-12-28); the STS2 numbers give the proportions, the float,
// and how much it has grown against that scale. The script measures each model's rest-pose bounding box and works out the
// draw scale for its height, its lift off the ground, and a hitbox round the bulk of the body.
// Usage: node tools/mobs/sizes.js  →  JSON { name: { scale, lift, hitW, hitH, modelH, modelW } }, writes MobSizes.java
//        node tools/mobs/sizes.js --check  →  only the mobs whose length is far from the STS2 proportions (writes nothing)
const { placed, corners } = require('./tidy');
const PX_PER_BLOCK = 349 / 1.8;
// name: [height px, length px, float px]   (length = the horizontal extent of the sprite)
const STS2 = {
  leaf_slime: [108, 154], twig_slime: [144, 182],                       // the M slimes; the S ones are 0.6 x (SpireSlime.SMALL_SCALE)
  fuzzy_wurm_crawler: [139, 242], flyconid: [232, 126], nibbit: [117, 235], shrinker_beetle: [158, 215],
  byrdonis: [399, 603], ceremonial_beast: [535, 456], osty: [210, 193],   // beast ~ from its static render, at the same scale
  corpse_slug: [127, 194], toadpole: [77, 226, 60], two_tailed_rat: [193, 230], seapunk: [214, 251], terror_eel: [285, 628], soul_fysh: [366, 433],
  bowlbug_rock: [138, 158], bowlbug_egg: [129, 158], bowlbug_silk: [138, 158], bowlbug_nectar: [136, 158],
  exoskeleton: [141, 152], chomper: [113, 210], myte: [229, 289], entomancer: [359, 396], kaiser_crab: [1121, 3176], knowledge_demon: [617, 532],
  inklet: [156, 88], fogmog: [214, 204], eye_with_teeth: [336, 381, 25], mawler: [268, 472], snapping_jaxfruit: [234, 185], slithering_strangler: [191, 149],
  vine_shambler: [310, 398], cubex_construct: [270, 147], axe_raider: [220, 237], assassin_raider: [261, 219], brute_raider: [323, 179],
  crossbow_raider: [277, 194], tracker_raider: [222, 272], wriggler: [129, 146], bygone_effigy: [598, 334], phrog_parasite: [455, 466],
  vantom: [450, 430], kin_priest: [301, 340], kin_follower: [169, 222], calcified_cultist: [291, 227], damp_cultist: [316, 216],
  sludge_spinner: [304, 167],                                            // its body (187 px) with the 117 px gap: the model stands on a spindle there
  living_fog: [308, 285], gas_bomb: [117, 134], fossil_stalker: [190, 264], gremlin_merc: [285, 214], fat_gremlin: [185, 91], sneaky_gremlin: [131, 168],
  haunted_ship: [397, 598], punch_construct: [290, 229], sewer_clam: [223, 250], skulking_colony: [423, 320], phantasmal_gardener: [320, 137],   // gardener ~
  waterfall_giant: [506, 514], lagavulin_matriarch: [531, 711], ovicopter: [264, 381, 149], tough_egg: [67, 71], hatchling: [106, 85], tunneler: [192, 220],
  thieving_hopper: [263, 243], hunter_killer: [267, 490], louse_progenitor: [344, 532], slumbering_beetle: [336, 705], spiny_toad: [351, 517],
  obscura: [229, 286], parafright: [286, 279, 27], decimillipede: [320, 600], infested_prism: [206, 190, 145], insatiable: [440, 512],   // decimillipede ~
  // Glory
  fabricator: [402, 528], zapbot: [167, 175, 16], stabbot: [169, 208], guardbot: [130, 203], noisebot: [143, 190], turret_operator: [190, 248],
  living_shield: [373, 345], mecha_knight: [483, 659], globe_head: [289, 177], scroll_of_biting: [145, 140],
  queen: [509, 301], torch_head_amalgam: [360, 321], flail_knight: [358, 374], spectral_knight: [334, 324], magi_knight: [305, 190],
  frog_knight: [329, 283], devoted_sculptor: [396, 260], slimed_berserker: [331, 618], the_lost: [220, 101, 90], the_forgotten: [139, 182, 122],
  axebot: [368, 316], soul_nexus: [361, 426, 84], test_subject: [250, 401],   // soul nexus ~ from its render
  // ~ the beetle from the Frog Knight sprite, the hourglass from its render. The trainer (issue #55) is drawn at the knight's own
  // scale: on a Rhino Beetle it sits like the knight's rider, and on foot it stands about as tall as a knight.
  rhino_beetle: [200, 330], frog_trainer: [316, 229], owl_magistrate: [344, 480], aeonglass: [438, 394, 117],
};
/**
 * How tall each monster stands in the game, in blocks (user 2026-12-28: most of them must be bigger, each one judged by how it
 * looks beside a player; 2026-12-29: raiders of 1.75 and 1.95 blocks are still too small). At the strict STS2 ratio - its
 * Ironclad is a giant among small creatures - most monsters reached a Minecraft player's waist. The rules now: whoever stands
 * on two legs and carries a weapon looks down on the player (2.2-3 blocks, crouched or not), vermin reaches the hip or the chest
 * (1.1-1.5), beasts stand taller than a player, elites are 3-4.5 blocks and bosses 4-6.5. The order of sizes is still the one of
 * STS2. The height is that of the whole model in its rest pose (antlers, raised weapons and all). Change a number here to
 * resize a monster: model, hitbox, float and shadow follow (then run build_mobs.js and sizes.js).
 */
const HEIGHT = {
  // Act 1, Overgrowth
  leaf_slime: 1.2, twig_slime: 1.4, fuzzy_wurm_crawler: 1.4, flyconid: 2.1, nibbit: 1.25, shrinker_beetle: 1.5, inklet: 1.3, fogmog: 2.2, eye_with_teeth: 2.3,
  wriggler: 1.15, mawler: 2.4, snapping_jaxfruit: 2.1, slithering_strangler: 2.1, vine_shambler: 2.7, cubex_construct: 2.7,
  axe_raider: 2.35, assassin_raider: 2.6, brute_raider: 3.1, crossbow_raider: 2.45, tracker_raider: 2.3, osty: 1.6,
  byrdonis: 3.5, bygone_effigy: 4.6, phrog_parasite: 3.6, ceremonial_beast: 5.0, vantom: 4.5, kin_priest: 3.2, kin_follower: 1.9,
  // Act 1, Underdocks
  corpse_slug: 1.4, toadpole: 0.85, two_tailed_rat: 1.85, seapunk: 2.1, terror_eel: 2.7, soul_fysh: 4.2, calcified_cultist: 2.6, damp_cultist: 2.7, sludge_spinner: 2.3,
  living_fog: 2.6, gas_bomb: 1.0, fossil_stalker: 1.85, gremlin_merc: 2.4, fat_gremlin: 1.65, sneaky_gremlin: 1.35, haunted_ship: 3.6, punch_construct: 2.6, sewer_clam: 2.0,
  skulking_colony: 3.5, phantasmal_gardener: 3.1, waterfall_giant: 5.6, lagavulin_matriarch: 4.7,
  // Act 2, Hive
  bowlbug_rock: 1.35, bowlbug_egg: 1.3, bowlbug_silk: 1.35, bowlbug_nectar: 1.35, exoskeleton: 1.45, chomper: 1.3, myte: 2.0, entomancer: 3.2, kaiser_crab: 6.5,
  knowledge_demon: 5.2, ovicopter: 2.3, tough_egg: 0.8, hatchling: 1.1, tunneler: 1.9, thieving_hopper: 2.4, hunter_killer: 2.4, louse_progenitor: 2.8,
  slumbering_beetle: 2.7, spiny_toad: 3.0, obscura: 2.3, parafright: 2.2, decimillipede: 2.3, infested_prism: 2.5, insatiable: 5.6,
  // Act 3, Glory
  fabricator: 3.4, zapbot: 1.5, stabbot: 1.5, guardbot: 1.2, noisebot: 1.35, turret_operator: 1.95, living_shield: 2.8, mecha_knight: 4.0, globe_head: 2.6,
  scroll_of_biting: 1.4, queen: 4.2, torch_head_amalgam: 3.6, flail_knight: 3.1, spectral_knight: 3.0, magi_knight: 2.8, frog_knight: 3.0, devoted_sculptor: 3.2,
  slimed_berserker: 2.9, the_lost: 2.1, the_forgotten: 1.5, axebot: 3.1, soul_nexus: 3.6, test_subject: 3.1, rhino_beetle: 1.75, frog_trainer: 2.5,
  owl_magistrate: 3.0, aeonglass: 4.4,
  // The Ancients, the merchant and the event characters (docs/design/ancients.md): no STS2 measure, only the draw scale comes
  // from here; their hitboxes are set where they are registered (registry/ModEntities, mob/EventNpc) and fit their houses
  neow: 5.5, darv: 3.2, orobas: 1.6, pael: 3.0, tezcatara: 3.5, nonupeipe: 3.4, tanx: 3.4, vakuu: 3.4, merchant: 1.6,
  tea_master: 2.0, ranwid: 1.9, relic_trader: 2.2, wongo: 1.9, scribe: 2.1, fortune_teller: 2.1, chef: 2.5, doorman: 2.4, repy: 1.8, tinker: 2.0,
  dummy: 2.2, judge: 2.3, curator: 2.0, bugslayer: 2.2, spirit_grafter: 1.8, warlord: 2.5, forgotten: 2.2, wisp: 0.8, wuppy: 0.9, brain_leech: 0.75,
};
/**
 * The Decimillipede is three creatures joined end to end (mob/Decimillipede): all three lengths are drawn at one scale, or their
 * torn ends would not meet. The row of the middle one stands for the whole animal.
 */
const ONE_SCALE = { decimillipede: 1.03, decimillipede_front: 1.03, decimillipede_back: 1.03 };
const WHOLE = { decimillipede_front: 'decimillipede', decimillipede_back: 'decimillipede' };
const growth = name => { const n = WHOLE[name] || name; return STS2[n] ? HEIGHT[n] / (STS2[n][0] / PX_PER_BLOCK) : 1; };
const FEET_MARGIN = 10;   // px between the feet and the lower rim of the shadow on every standing sprite: not a float gap
const FRONT_VIEW = new Set(['kaiser_crab']);   // its sprite faces the viewer, claws spread left and right
/** Mobs whose animation lifts them 2 model px off the rest pose (SpireMobModel: ScriptedDefs hover, and the Toadpole). */
const HOVER = new Set(['toadpole', ...[...fs.readFileSync(REPO_ROOT + 'src/main/java/com/mockingjam/spirecraft/mob/ScriptedDefs.java', 'utf8').matchAll(/ALL\.get\("([a-z_0-9]+)"\)\.hover = true/g)].map(m => m[1])]);
// Bosses this big cannot move through caves at full width: their hitbox is capped (the model may reach past it).
const HIT_CAP_W = 5.0, HIT_CAP_H = 5.0;
const HIT_CAP_WALKER = 2.4;   // the same for the others: what still finds its way between trees and through caves
// Whoever walks on two legs goes through a doorway one block wide, however broad the shoulders (like the Warden: 0.9 of its 1.5 blocks).
const HIT_CAP_PERSON = 0.95;
const PERSON = new Set(['inklet', 'axe_raider', 'assassin_raider', 'brute_raider', 'crossbow_raider', 'tracker_raider', 'calcified_cultist', 'damp_cultist', 'gremlin_merc', 'fat_gremlin',
  'sneaky_gremlin', 'punch_construct', 'entomancer', 'thieving_hopper', 'turret_operator', 'living_shield', 'globe_head', 'guardbot', 'queen', 'flail_knight', 'spectral_knight', 'magi_knight', 'frog_trainer',
  'devoted_sculptor', 'the_lost', 'the_forgotten']);
const BIG = new Set(['kaiser_crab', 'insatiable', 'waterfall_giant', 'lagavulin_matriarch', 'knowledge_demon', 'terror_eel', 'soul_fysh', 'slimed_berserker', 'test_subject']);
/** Hitboxes that reach higher than the volume says: a small helmet on a broad body falls out of the 97 %, and that is where the player aims. */
const HIT_TOP = { flail_knight: 2.85 };

const mul = (a, b) => { const r = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[i * 4 + j] += a[i * 4 + k] * b[k * 4 + j]; return r; };
const tr = (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z, 0, 0, 0, 1];
const rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0, 0, 0, 0, 1]; };
const ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, 0, 0, 0, 1]; };
const rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
const app = (m, [x, y, z]) => [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]];

/** Rest-pose bounding box of a spec in pixels (same transforms as render.js / ModelPart). */
function bbox(spec) {
  const byName = Object.fromEntries(spec.bones.map(b => [b.name, b])), mat = {};
  const boneMat = b => {
    if (mat[b.name]) return mat[b.name];
    const P = b.pivot, parent = b.parent ? byName[b.parent] : null;
    const off = parent ? [P[0] - parent.pivot[0], parent.pivot[1] - P[1], P[2] - parent.pivot[2]] : [P[0], 24 - P[1], P[2]];
    const r = (b.rot || [0, 0, 0]).map(d => d * Math.PI / 180);
    let m = mul(tr(...off), mul(rz(r[2]), mul(ry(r[1]), rx(r[0]))));
    if (parent) m = mul(boneMat(parent), m);
    return (mat[b.name] = m);
  };
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], C = Math.cos(Math.PI / 3), S = Math.sin(Math.PI / 3);
  const seen = [[1e9, -1e9], [1e9, -1e9]];   // horizontal extent turned 60 degrees from the front, to either side
  for (const b of spec.bones) {
    const M = boneMat(b), P = b.pivot;
    for (const c of b.cubes) {
      const [w, h, d] = c.size;
      const x0 = c.from[0] - P[0], y0 = P[1] - (c.from[1] + h), z0 = c.from[2] - P[2];
      for (const [dx, dy, dz] of c.shape ? corners({ ...c, inflate: 0 }).map(q => [q[0] + w / 2, q[1] + h / 2, q[2] + d / 2]) : [0, w].flatMap(X => [0, h].flatMap(Y => [0, d].map(Z => [X, Y, Z])))) {
        const v = app(M, [x0 + dx, y0 + dy, z0 + dz]);
        for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], v[i]); hi[i] = Math.max(hi[i], v[i]); }
        [C, -C].forEach((c, k) => { const u = v[0] * c + v[2] * S; seen[k][0] = Math.min(seen[k][0], u); seen[k][1] = Math.max(seen[k][1], u); });
      }
    }
  }
  // model space: y points down and the ground is y = 24
  return { h: hi[1] - lo[1], w: Math.max(hi[0] - lo[0], hi[2] - lo[2]), x: hi[0] - lo[0], z: hi[2] - lo[2], gap: Math.max(0, 24 - hi[1]), seen: (seen[0][1] - seen[0][0] + seen[1][1] - seen[1][0]) / 2 };
}

/**
 * Where the bulk of the body is, in pixels: half widths across and lengthwise that hold 90 % of its volume, and the height
 * that holds 97 %. The hitbox is made from this, so that a long staff, a tail tip or a pair of feelers does not blow it up.
 */
function bulk(spec) {
  const pts = [], K = [-0.75, -0.25, 0.25, 0.75];
  for (const { axes, size, centre, pts: own } of placed(spec)) {
    if (own) {   // a free-form box: points spread between its corners, its volume from its mean edges
      const mix = (a, b, c) => [0, 1, 2].map(i => own.reduce((t, p, n) => t + p[i] * (n & 1 ? a : 1 - a) * (n & 2 ? b : 1 - b) * (n & 4 ? c : 1 - c), 0));
      const edge = bit => own.reduce((t, p, n) => (n & bit ? t : t + Math.hypot(...p.map((v, i) => v - own[n | bit][i])) / 4), 0), w = edge(1) * edge(2) * edge(4) / 64;
      for (const a of K) for (const b of K) for (const c of K) { const q = mix((a + 1) / 2, (b + 1) / 2, (c + 1) / 2); pts.push([Math.abs(q[0]), Math.abs(q[2]), 24 - q[1], w]); }
      continue;
    }
    const w = size.map(v => Math.max(v, 0.3)).reduce((a, b) => a * b, 1) / 64;
    for (const a of K) for (const b of K) for (const c of K) { const q = [0, 1, 2].map(i => centre[i] + axes[0][i] * a * size[0] / 2 + axes[1][i] * b * size[1] / 2 + axes[2][i] * c * size[2] / 2); pts.push([Math.abs(q[0]), Math.abs(q[2]), 24 - q[1], w]); }
  }
  const all = pts.reduce((t, q) => t + q[3], 0), upTo = (i, share) => { let t = 0; for (const q of [...pts].sort((a, b) => a[i] - b[i])) { t += q[3]; if (t >= all * share) return q[i]; } return 0; };
  return { halfX: upTo(0, 0.9), halfZ: upTo(1, 0.9), top: upTo(2, 0.97) };
}

/**
 * Size of one mob in the game: { scale, lift, hitW, hitH, realH, realL, targetH, targetL, ... } (null: not in the table).
 * hitW = hitH = 0 for the ones without an STS2 measure: they keep the hitbox they are registered with.
 */
function sizeOf(name, spec, grow = growth(name)) {
  if (!HEIGHT[name] && !ONE_SCALE[name]) return null;
  const b = bbox(spec), reach = s => +(Math.max(b.x, b.z) / 2 * s / 16).toFixed(2);
  if (!STS2[name] && !ONE_SCALE[name]) { const scale = +(HEIGHT[name] * 16 / b.h).toFixed(3); return { grow: 1, scale, lift: 0, hitW: 0, hitH: 0, reach: reach(scale), modelH: +b.h.toFixed(1), modelW: +b.w.toFixed(1), realH: HEIGHT[name] }; }
  const [hp, lp, float = 0] = STS2[name] || [0, 0];
  const tH = hp / PX_PER_BLOCK * grow, tL = lp / PX_PER_BLOCK * grow, len = FRONT_VIEW.has(name) ? b.x : b.seen;
  const scale = ONE_SCALE[name] || +(tH * 16 / b.h).toFixed(3), px = scale / 16;
  const raised = b.gap * px + (HOVER.has(name) ? 2 * px : 0);                                     // already off the ground in the game
  const lift = float ? +Math.max(0, (float - FEET_MARGIN) / PX_PER_BLOCK * grow - raised).toFixed(2) : 0;
  const realH = b.h * px, k = bulk(spec), wide = BIG.has(name) ? HIT_CAP_W : PERSON.has(name) ? HIT_CAP_PERSON : HIT_CAP_WALKER;
  return { grow: +grow.toFixed(2), scale, lift, reach: reach(scale), hitW: +Math.min(wide, Math.max(0.5, (k.halfX + k.halfZ) * px)).toFixed(2), hitH: +Math.min(HIT_CAP_H, Math.max(HIT_TOP[name] || 0.4, lift + (raised && !b.gap ? raised : 0) + k.top * px)).toFixed(2),   // from the ground to the top of the body
    modelH: +b.h.toFixed(1), modelW: +b.w.toFixed(1), targetH: +tH.toFixed(2), realH: +realH.toFixed(2), targetL: +tL.toFixed(2), realL: +(len * px).toFixed(2) };
}
/** Every mob of the table: name -> sizeOf(...). */
function all() {
  const specs = require('./specs');
  return Object.fromEntries([...Object.keys(HEIGHT), ...Object.keys(WHOLE)].map(n => [n, specs[n] ? sizeOf(n, specs[n]) : { error: 'no spec' }]));
}
const out = require.main === module ? all() : null;
if (require.main === module && process.argv.includes('--check')) {
  for (const [n, v] of Object.entries(out)) {
    if (v.error) { console.log(n, v.error); continue; }
    const dl = v.targetL ? v.realL / v.targetL - 1 : 0;
    if (Math.abs(dl) > 0.3) console.log(n.padEnd(22), v.realH, 'tall; length', v.realL, 'of', v.targetL, `(${Math.round(dl * 100)} %)`);
  }
} else if (require.main === module) {
  console.log(JSON.stringify(out, null, 1));
  // the generated table the game reads (registry/ModEntities sizes the hitboxes, client/mob/SpireMobRenderer scales the models)
  const rows = Object.entries(out).filter(([, v]) => !v.error).map(([n, v]) => `        m.put("${n}", new float[] {${v.scale}F, ${v.hitW}F, ${v.hitH}F, ${v.lift}F, ${v.grow}F, ${v.reach}F});`);
  fs.writeFileSync(REPO_ROOT + 'src/main/java/com/mockingjam/spirecraft/mob/MobSizes.java', `package com.mockingjam.spirecraft.mob;

import java.util.HashMap;
import java.util.Map;

/**
 * GENERATED by tools/mobs/sizes.js - do not edit by hand. Each mob's size: the model's draw scale, its hitbox (width,
 * height), how far off the ground a floating one is drawn, how much bigger it is than at the STS2 scale (Ironclad =
 * a Minecraft player, 1.8 blocks), which its moves were balanced for (SpireMonster.up / longer), and how far the model
 * reaches from its middle.
 */
public final class MobSizes {
    private MobSizes() {}

    private static final Map<String, float[]> SIZES = new HashMap<>();
    static {
        Map<String, float[]> m = SIZES;
${rows.join('\n')}
    }

    /** Draw scale of the model, or the fallback if the mob is not in the table. */
    public static float scale(String name, float fallback) {
        float[] v = SIZES.get(name);
        return v == null ? fallback : v[0];
    }

    /** Hitbox width, or the fallback if the table leaves it to the registration (0: Ancients, event characters). */
    public static float width(String name, float fallback) {
        float[] v = SIZES.get(name);
        return v == null || v[1] <= 0 ? fallback : v[1];
    }

    public static float height(String name, float fallback) {
        float[] v = SIZES.get(name);
        return v == null || v[2] <= 0 ? fallback : v[2];
    }

    /** Its size against the strict STS2 scale (1 = as in STS2 beside an Ironclad of 1.8 blocks). */
    public static float growth(String name) {
        float[] v = SIZES.get(name);
        return v == null ? 1 : v[4];
    }

    /** How far the model reaches from its middle, in blocks: tails and weapons stand out of the hitbox (culling). */
    public static float reach(String name) {
        float[] v = SIZES.get(name);
        return v == null ? 0 : v[5];
    }

    /** How many blocks above its feet the model is drawn (floating monsters; the hitbox reaches down to the ground). */
    public static float lift(String name) {
        float[] v = SIZES.get(name);
        return v == null ? 0 : v[3];
    }
}
`);
}
module.exports = { STS2, HEIGHT, PX_PER_BLOCK, growth, sizeOf, bbox, all };
