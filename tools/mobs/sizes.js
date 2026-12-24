const REPO_ROOT = require('path').resolve(__dirname, '..', '..').split(require('path').sep).join('/') + '/';   // this checkout (was hard-coded to D:/MCmodev/SpireCraft)
const fs = require('fs');
// Mob sizes against the player (user 2026-11-19: "match the STS2 size of each monster against a person").
// The STS2 idle animations on slaythespire.wiki.gg (StS2_<Name>_Idle.webp) are exported at the in-game scale: the
// heroes stand Ironclad 361 px, Regent 363, Necrobinder 410 (Silent 251 crouching) - so Ironclad = a Minecraft
// player, 1.8 blocks, and 200 px ≈ 1 block. HEIGHT/WIDTH below are those idle frames (px); a few without an idle
// sprite are estimated from the in-game look (marked ~). The script measures each model's rest-pose bounding box
// and prints the draw scale that makes it that size, plus a hitbox.
// Usage: node tools/mobs/sizes.js  →  JSON { name: { scale, hitW, hitH, modelH, modelW } }
const specs = require('./specs');
const PX_PER_BLOCK = 200;
// 2026-12-22 re-measure: the alpha bounding box of each idle sprite's first frame (Ironclad 351 px tall = 1.8 blocks),
// scaled by 200/195 into this table's units; entries more than 8% off were replaced (the bowlbugs were ~250 px guesses,
// the floaters - toadpole, ovicopter, haunted ship - had counted their empty hover gap).
// name: [height px, length px]   (length = the longer horizontal extent in the render)
const STS2 = {
  leaf_slime: [160, 200], twig_slime: [160, 200],                       // ~ the M slimes, knee-to-waist high
  fuzzy_wurm_crawler: [160, 271], flyconid: [252, 128], nibbit: [123, 252], shrinker_beetle: [160, 211],
  byrdonis: [428, 655], ceremonial_beast: [560, 600], osty: [221, 197],  // beast ~ from its static render; Osty ~
  corpse_slug: [131, 197], toadpole: [79, 240], two_tailed_rat: [203, 264], seapunk: [243, 305], terror_eel: [295, 630], soul_fysh: [449, 444],
  bowlbug_rock: [142, 166], bowlbug_egg: [137, 170], bowlbug_silk: [143, 166], bowlbug_nectar: [139, 166],   // ~ (no idle sprites)
  exoskeleton: [148, 157], chomper: [125, 219], myte: [252, 309], entomancer: [395, 408], kaiser_crab: [1309, 3178], knowledge_demon: [635, 540],
  inklet: [161, 95], fogmog: [222, 210], eye_with_teeth: [383, 400], mawler: [331, 485], snapping_jaxfruit: [300, 230], slithering_strangler: [300, 240],
  vine_shambler: [333, 420], cubex_construct: [284, 167], axe_raider: [235, 258], assassin_raider: [285, 229], brute_raider: [342, 184],
  crossbow_raider: [296, 216], tracker_raider: [233, 294], wriggler: [151, 169], bygone_effigy: [622, 336], phrog_parasite: [501, 506],
  vantom: [463, 444], kin_priest: [314, 352], kin_follower: [280, 260], sludge_spinner: [178, 147], calcified_cultist: [299, 233], damp_cultist: [325, 223],
  living_fog: [326, 309], gas_bomb: [115, 115], fossil_stalker: [199, 272], gremlin_merc: [297, 241], fat_gremlin: [194, 88], sneaky_gremlin: [138, 179],
  haunted_ship: [480, 619], punch_construct: [296, 235], sewer_clam: [239, 254], skulking_colony: [443, 358], phantasmal_gardener: [320, 150],
  waterfall_giant: [519, 514], lagavulin_matriarch: [544, 736], ovicopter: [355, 408], tough_egg: [73, 74], hatchling: [110, 89], tunneler: [210, 242],
  thieving_hopper: [272, 250], hunter_killer: [293, 518], louse_progenitor: [357, 555], slumbering_beetle: [364, 710], spiny_toad: [360, 557],
  obscura: [295, 389], parafright: [294, 281], decimillipede: [320, 600], infested_prism: [337, 191], insatiable: [870, 862],
  // Glory G1 (2026-11-26, idle sprites measured on slaythespire.wiki.gg)
  fabricator: [424, 522], zapbot: [189, 196], stabbot: [172, 211], guardbot: [134, 206], noisebot: [150, 190], turret_operator: [201, 250],
  living_shield: [403, 347], mecha_knight: [493, 659], globe_head: [291, 173], scroll_of_biting: [145, 144],
  // Glory G2 (the Lost / Forgotten: mask only - their idle frames include the floating gap down to the shadow)
  queen: [523, 307], torch_head_amalgam: [383, 316], flail_knight: [377, 372], spectral_knight: [335, 340], magi_knight: [311, 204],
  frog_knight: [331, 286], devoted_sculptor: [397, 261], slimed_berserker: [335, 621], the_lost: [170, 109], the_forgotten: [110, 182],
  // Glory G3 (the Soul Nexus ~ from its render: it has no idle sprite)
  axebot: [369, 333], soul_nexus: [360, 250], test_subject: [260, 405],
  // Glory v2 / G4 (~ the beetle from the Frog Knight sprite; the owl and the hourglass from their renders). The trainer
  // (issue #55) is drawn at the knight's own scale: on a Rhino Beetle it sits like the knight's rider, and on foot it stands
  // about as tall as a knight (the first guess, 235 x 170, drew it at 3/4 of that - a small frog on a big beetle).
  rhino_beetle: [200, 330], frog_trainer: [316, 229], owl_magistrate: [359, 486], aeonglass: [560, 480],
};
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
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const b of spec.bones) {
    const M = boneMat(b), P = b.pivot;
    for (const c of b.cubes) {
      const [w, h, d] = c.size;
      const x0 = c.from[0] - P[0], y0 = P[1] - (c.from[1] + h), z0 = c.from[2] - P[2];
      for (const dx of [0, w]) for (const dy of [0, h]) for (const dz of [0, d]) {
        const v = app(M, [x0 + dx, y0 + dy, z0 + dz]);
        for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], v[i]); hi[i] = Math.max(hi[i], v[i]); }
      }
    }
  }
  return { h: hi[1] - lo[1], w: Math.max(hi[0] - lo[0], hi[2] - lo[2]), x: hi[0] - lo[0], z: hi[2] - lo[2] };
}

const out = {};
for (const [name, [hp, lp]] of Object.entries(STS2)) {
  const spec = specs[name];
  if (!spec) { out[name] = { error: 'no spec' }; continue; }
  const b = bbox(spec), tH = hp / PX_PER_BLOCK, tL = lp / PX_PER_BLOCK;
  // the scale that gives the STS2 height, nudged toward the STS2 length for long, low creatures (geometric mean)
  const sH = tH * 16 / b.h, sL = tL * 16 / b.w;
  const scale = +(lp > hp * 1.4 ? Math.sqrt(sH * sL) : sH).toFixed(2);
  const realH = b.h * scale / 16, realW = Math.min(b.x, b.z) * scale / 16;
  out[name] = { scale, hitW: +Math.min(HIT_CAP_W, Math.max(0.5, (b.x + b.z) / 2 * scale / 16 * 0.7)).toFixed(2), hitH: +Math.min(HIT_CAP_H, Math.max(0.4, realH * 0.9)).toFixed(2), modelH: +b.h.toFixed(1), modelW: +b.w.toFixed(1), targetH: tH, realH: +realH.toFixed(2) };
}
if (require.main === module) {
  console.log(JSON.stringify(out, null, 1));
  // the generated table the game reads (registry/ModEntities sizes the hitboxes, client/mob/SpireMobRenderer scales the models)
  const rows = Object.entries(out).filter(([, v]) => !v.error).map(([n, v]) => `        m.put("${n}", new float[] {${v.scale}F, ${v.hitW}F, ${v.hitH}F});`);
  fs.writeFileSync(REPO_ROOT + 'src/main/java/com/mockingjam/spirecraft/mob/MobSizes.java', `package com.mockingjam.spirecraft.mob;

import java.util.HashMap;
import java.util.Map;

/**
 * GENERATED by tools/mobs/sizes.js - do not edit by hand. Each mob's size against the player, from the STS2 idle
 * sprites at their in-game scale (Ironclad = a Minecraft player, 1.8 blocks): the model's draw scale and its hitbox.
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
}
`);
}
module.exports = out;
