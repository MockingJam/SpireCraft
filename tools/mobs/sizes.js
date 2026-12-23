const REPO_ROOT = require('path').resolve(__dirname, '..', '..').split(require('path').sep).join('/') + '/';   // this checkout (was hard-coded to D:/MCmodev/SpireCraft)
const fs = require('fs');
// Mob sizes against the player (user 2026-11-19: "match the STS2 size of each monster against a person"; 2026-12-23: the
// real relative sizes, re-measured). The STS2 idle animations on slaythespire.wiki.gg (StS2_<Name>_Idle.webp) are exported
// at the in-game scale. Only pixel extents are taken from them, all in the same way:
//   * the opaque body (alpha >= 110; >= 64 for see-through bodies), median over the idle frames - NOT the canvas, which also
//     holds the swing of the animation, glows and the ground shadow (the Insatiable: canvas 870 px, body 440 px);
//   * a creature that floats: its body alone, and the empty gap above its shadow as a third number (drawn as a lift).
// The Ironclad measured like that is 349 px = a Minecraft player, 1.8 blocks. Rows marked ~ have no idle sprite.
// The script measures each model's rest-pose bounding box and prints the draw scale that makes it that size, its lift off
// the ground, and a hitbox. Every mob ends up within about 10 % of its STS2 height (not the Decimillipede: both its numbers
// are guesses).
// Usage: node tools/mobs/sizes.js  →  JSON { name: { scale, lift, hitW, hitH, modelH, modelW } }
//        node tools/mobs/sizes.js --check  →  only the mobs whose height or length is off (writes nothing)
const specs = require('./specs');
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
const FEET_MARGIN = 10;   // px between the feet and the lower rim of the shadow on every standing sprite: not a float gap
const FRONT_VIEW = new Set(['kaiser_crab']);   // its sprite faces the viewer, claws spread left and right
const GUESSED = new Set(['decimillipede']);     // ~ height and length are both guesses: split the difference, do not force the height
/** Mobs whose animation lifts them 2 model px off the rest pose (SpireMobModel: ScriptedDefs hover, and the Toadpole). */
const HOVER = new Set(['toadpole', ...[...fs.readFileSync(REPO_ROOT + 'src/main/java/com/mockingjam/spirecraft/mob/ScriptedDefs.java', 'utf8').matchAll(/ALL\.get\("([a-z_0-9]+)"\)\.hover = true/g)].map(m => m[1])]);
// Bosses this big cannot move through caves at full width: their hitbox is capped (the model may reach past it).
const HIT_CAP_W = 5.0, HIT_CAP_H = 5.0;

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
      for (const dx of [0, w]) for (const dy of [0, h]) for (const dz of [0, d]) {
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
 * The draw scale: the STS2 height first (that is what reads against a player). Long, low creatures and models longer than
 * their sprite are also pulled a third of the way toward the STS2 length, but never more than 10 % off the height.
 */
function fit(h, len, tH, tL, guessed) {
  const sH = tH * 16 / h, sL = tL * 16 / len;
  if (guessed) return Math.sqrt(sH * sL);
  const s = tL > tH * 1.4 || sL < sH ? Math.cbrt(sH * sH * sL) : sH;
  return Math.min(sH * 1.1, Math.max(sH * 0.9, s));
}

const out = {};
for (const [name, [hp, lp, float = 0]] of Object.entries(STS2)) {
  const spec = specs[name];
  if (!spec) { out[name] = { error: 'no spec' }; continue; }
  const b = bbox(spec), tH = hp / PX_PER_BLOCK, tL = lp / PX_PER_BLOCK, len = FRONT_VIEW.has(name) ? b.x : b.seen;
  const scale = +fit(b.h, len, tH, tL, GUESSED.has(name)).toFixed(2), px = scale / 16;
  const raised = b.gap * px + (HOVER.has(name) ? 2 * px : 0);                                     // already off the ground in the game
  const lift = float ? +Math.max(0, (float - FEET_MARGIN) / PX_PER_BLOCK - raised).toFixed(2) : 0;
  const realH = b.h * px, top = lift + raised + realH;                                             // the hitbox reaches from the ground to near the top
  out[name] = { scale, lift, hitW: +Math.min(HIT_CAP_W, Math.max(0.5, (b.x + b.z) / 2 * px * 0.7)).toFixed(2), hitH: +Math.min(HIT_CAP_H, Math.max(0.4, top - realH * 0.1)).toFixed(2),
    modelH: +b.h.toFixed(1), modelW: +b.w.toFixed(1), targetH: +tH.toFixed(2), realH: +realH.toFixed(2), targetL: +tL.toFixed(2), realL: +(len * px).toFixed(2) };
}
if (require.main === module && process.argv.includes('--check')) {
  for (const [n, v] of Object.entries(out)) {
    if (v.error) { console.log(n, v.error); continue; }
    const dh = v.realH / v.targetH - 1, dl = v.realL / v.targetL - 1;
    if (Math.abs(dh) > 0.105 || Math.abs(dl) > 0.35) console.log(n.padEnd(22), 'height', v.realH, 'of', v.targetH, `(${Math.round(dh * 100)} %)`, ' length', v.realL, 'of', v.targetL, `(${Math.round(dl * 100)} %)`);
  }
} else if (require.main === module) {
  console.log(JSON.stringify(out, null, 1));
  // the generated table the game reads (registry/ModEntities sizes the hitboxes, client/mob/SpireMobRenderer scales the models)
  const rows = Object.entries(out).filter(([, v]) => !v.error).map(([n, v]) => `        m.put("${n}", new float[] {${v.scale}F, ${v.hitW}F, ${v.hitH}F, ${v.lift}F});`);
  fs.writeFileSync(REPO_ROOT + 'src/main/java/com/mockingjam/spirecraft/mob/MobSizes.java', `package com.mockingjam.spirecraft.mob;

import java.util.HashMap;
import java.util.Map;

/**
 * GENERATED by tools/mobs/sizes.js - do not edit by hand. Each mob's size against the player, from the STS2 idle
 * sprites at their in-game scale (Ironclad = a Minecraft player, 1.8 blocks): the model's draw scale, its hitbox
 * (width, height) and how far off the ground a floating one is drawn.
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

    public static float width(String name, float fallback) {
        float[] v = SIZES.get(name);
        return v == null ? fallback : v[1];
    }

    public static float height(String name, float fallback) {
        float[] v = SIZES.get(name);
        return v == null ? fallback : v[2];
    }

    /** How many blocks above its feet the model is drawn (floating monsters; the hitbox reaches down to the ground). */
    public static float lift(String name) {
        float[] v = SIZES.get(name);
        return v == null ? 0 : v[3];
    }
}
`);
}
module.exports = out;
