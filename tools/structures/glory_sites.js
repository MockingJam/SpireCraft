// Glory v2 sites refactored for issue #54:
//  1. statuary (雕像群): 4-zone open-air ruin complex (hero statue, scaffolded WIP statue, collapsed ruins,
//     standalone 6x8 Sculptor Workshop) linked by gravel/cobble paths; weathered tuff + stone bricks + deepslate.
//  2. forgotten_ruins & 3. forgotten_crypt: cross-radial circular domed hall (h=10-12) -> 4 short arched corridors
//     (h=5) -> 4 compact 7x9 collection chambers (armory, library, treasury, mask hall); jagged collapse vs sealed dome.
//  4. slime_jail (黏液牢房): guardhouse (5x6, h=4) -> width-3 corridor -> flanking 4x4 cells + 6x8 slime pen (h=6) ->
//     rear exercise yard + corner watchtower (h=10-12) with wood ladder.
//  5. beetle_grounds (甲虫训练场): partitioned mud-brick cottage (5x6 quarters + 5x5 feed store), 6 unified 4x5 beetle
//     stalls, fenced oval open-air sand training track.
//  6. owl_court (枭之法庭): domed circular courtroom (h=12-14) with stepped benches + 2nd-floor ring balcony, outer
//     ring corridor linking compact archives (6x8), clerk office (5x6), detention (5x5), symmetric stairs, columned
//     gabled portico, 2-block-thick articulated facade, walled courtyard, and tuned footprint/spacing for spawning.
// Convention: y = 0 is the ground layer (non-air under all footprints so foundation() fills cleanly).
const { Frame, TURNS } = require('./lib');
const K = require('./glory_kit');
const { box, walls, mob, stairRun, hangLantern } = K;

module.exports = function sites({ Struct, rng, loot, special }) {
  const BYTE = v => ({ t: 1, v });
  const FLT = v => ({ t: 5, v });
  const H = (x, y, z) => {
    let v = (x * 374761393 + y * 668265263 + z * 2246822519) ^ 0x5bd1e995;
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  };
  const ground = (s, W, D, Hh, top) => {
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
      s.set(x, 0, z, top(x, z));
      for (let y = 1; y < Hh; y++) s.set(x, y, z, 'air');
    }
  };
  const opp = f => ({ north: 'south', south: 'north', east: 'west', west: 'east' }[f]);
  const DIR_BYTE = { down: 0, up: 1, north: 2, south: 3, west: 4, east: 5 };
  const st = (b, f, half = 'bottom', shape = 'straight') => `${b}[facing=${f},half=${half},shape=${shape}]`;
  const slab = (b, type = 'bottom') => `${b}[type=${type}]`;
  const agedStone = (x, y, z, pCrk = 0.22, pMos = 0.14) => {
    const h = H(x, y, z);
    return h < pCrk ? 'cracked_stone_bricks' : h < pCrk + pMos ? 'mossy_stone_bricks' : 'stone_bricks';
  };
  const agedTuff = (x, y, z) => {
    const h = H(x, y, z);
    return h < 0.22 ? 'polished_tuff' : h < 0.36 ? 'tuff' : 'tuff_bricks';
  };
  const agedDeep = (x, y, z, cobble = 0.3) => {
    const h = H(x, y, z);
    return h < cobble ? 'cobbled_deepslate' : h < cobble + 0.25 ? 'cracked_deepslate_bricks' : 'deepslate_bricks';
  };
  const itemFrame = (s, x, y, z, facing, item) =>
    s.entity(x, y, z, { id: 'minecraft:item_frame', Facing: BYTE(DIR_BYTE[facing]), Item: { id: item.includes(':') ? item : 'minecraft:' + item, count: 1 } });
  const armorStand = (s, x, y, z, yaw, equip = {}) => {
    const eq = {};
    for (const [slot, id] of Object.entries(equip)) eq[slot] = { id: id.includes(':') ? id : 'minecraft:' + id, count: 1 };
    s.entity(x, y, z, { id: 'minecraft:armor_stand', Rotation: [FLT(yaw), FLT(0)], ShowArms: BYTE(1), equipment: eq });
  };
  const chiseledShelf = (f, seed = 0) =>
    `chiseled_bookshelf[facing=${f},slot_0_occupied=${(seed & 1) ? 'true' : 'false'},slot_1_occupied=${(seed & 2) ? 'true' : 'false'},slot_2_occupied=true,slot_3_occupied=${(seed & 4) ? 'true' : 'false'},slot_4_occupied=true,slot_5_occupied=${(seed & 8) ? 'true' : 'false'}]`;

  /** Places a 2-block-tall door (wood or iron) at (x, y..y+1, z). For iron doors, places stone buttons on both sides. */
  function placeDoor(s, x, y, z, facing, mat = 'spruce_door', hinge = 'left', open = false) {
    s.set(x, y, z, `${mat}[facing=${facing},half=lower,hinge=${hinge},open=${open},powered=false]`);
    s.set(x, y + 1, z, `${mat}[facing=${facing},half=upper,hinge=${hinge},open=${open},powered=false]`);
  }
  function ironDoorWithButtons(s, x, y, z, facing, sideAxis, sideSign = 1, open = false) {
    placeDoor(s, x, y, z, facing, 'iron_door', 'left', open);
    const sx = sideAxis === 'x' ? x + sideSign : x, sz = sideAxis === 'z' ? z + sideSign : z;
    // attach stone buttons to the solid wall pier adjacent to the door, on both faces perpendicular to the doorway
    if (facing === 'north' || facing === 'south') {
      s.set(sx, y + 1, z - 1, 'stone_button[face=wall,facing=north,powered=false]');
      s.set(sx, y + 1, z + 1, 'stone_button[face=wall,facing=south,powered=false]');
    } else {
      s.set(x - 1, y + 1, sz, 'stone_button[face=wall,facing=west,powered=false]');
      s.set(x + 1, y + 1, sz, 'stone_button[face=wall,facing=east,powered=false]');
    }
  }

  /**
   * Watertight pitched gable roof over x0..x1 x z0..z1 starting at yBase.
   * Ridge runs along `axis` ('x' or 'z'). Eaves overhang by `overhang` (default 1) on all 4 sides.
   * Gable end walls at the outer structural walls (x0/x1 or z0/z1) are sealed solid all the way to the ridge!
   */
  function pitchedRoof(s, x0, z0, x1, z1, yBase, {
    axis = 'x', stair = 'deepslate_tile_stairs', block = 'deepslate_tiles',
    slabBlock = 'deepslate_tile_slab', gableMat = 'stone_bricks', overhang = 1, trimStair = null,
  } = {}) {
    const alongX = axis === 'x';
    const a0 = alongX ? z0 : x0, a1 = alongX ? z1 : x1;   // across slope
    const b0 = alongX ? x0 : z0, b1 = alongX ? x1 : z1;   // along ridge
    const setP = (b, yy, a, val) => (alongX ? s.set(b, yy, a, val) : s.set(a, yy, b, val));
    const [fLo, fHi] = alongX ? ['south', 'north'] : ['east', 'west'];
    const span = a1 - a0 + 1 + overhang * 2;
    const steps = Math.floor((span + 1) / 2);
    const invStair = trimStair || stair;
    for (let k = 0; k < steps; k++) {
      const yy = yBase + k;
      const lo = a0 - overhang + k, hi = a1 + overhang - k;
      for (let b = b0 - overhang; b <= b1 + overhang; b++) {
        const isOverEnd = b < b0 || b > b1;
        if (lo < hi) {
          setP(b, yy, lo, st(stair, fLo, 'bottom'));
          setP(b, yy, hi, st(stair, fHi, 'bottom'));
          // solid stair backing right inside each slope course (eliminates diagonal gaps & gives vaulted ceiling!)
          if (!isOverEnd && lo + 1 < hi - 1) {
            setP(b, yy, lo + 1, k === steps - 1 ? block : st(invStair, fHi, 'top'));
            setP(b, yy, hi - 1, k === steps - 1 ? block : st(invStair, fLo, 'top'));
          } else if (!isOverEnd && lo + 1 === hi - 1) {
            setP(b, yy, lo + 1, block);
          }
          // underside bargeboard on protruding gable overhang ends
          if (isOverEnd && k > 0) {
            setP(b, yy - 1, lo, st(invStair, fHi, 'top'));
            setP(b, yy - 1, hi, st(invStair, fLo, 'top'));
          }
          // solid gable walls strictly at b0 and b1; clear attic interior between them
          if (b === b0 || b === b1) {
            for (let a = lo + 1; a <= hi - 1; a++) {
              const gx = alongX ? b : a, gz = alongX ? a : b;
              setP(b, yy, a, typeof gableMat === 'function' ? gableMat(gx, yy, gz) : gableMat);
            }
          } else if (!isOverEnd && k > 0) {
            for (let a = lo + 2; a <= hi - 2; a++) setP(b, yy, a, 'air');
          }
        } else {
          // odd span ridge cap
          setP(b, yy, lo, block);
          setP(b, yy + 1, lo, slab(slabBlock, 'bottom'));
          if (isOverEnd && k > 0) setP(b, yy - 1, lo, block);
        }
      }
      // even span: close the 2-wide top with solid block + slabs on the final step
      if (lo + 1 === hi) {
        for (let b = b0 - overhang; b <= b1 + overhang; b++) {
          setP(b, yy + 1, lo, slab(slabBlock, 'bottom'));
          setP(b, yy + 1, hi, slab(slabBlock, 'bottom'));
        }
      }
    }
    return yBase + steps;
  }

  /**
   * Watertight elliptical/hemispherical dome shell with zero diagonal pinholes (shell thickness 1.4).
   * Centered at (cx, y0, cz), horizontal radius rx, vertical height ry.
   */
  function sealedDome(s, cx, y0, cz, rx, ry, shellFn, skipFn = null) {
    const R = Math.ceil(rx + 1);
    for (let x = cx - R; x <= cx + R; x++) for (let z = cz - R; z <= cz + R; z++) {
      for (let k = 0; k <= ry + 1; k++) {
        const dr = Math.hypot(x - cx, z - cz) / rx;
        const dv = k / ry;
        const e = Math.hypot(dr, dv);
        if (e <= 1.04 && e >= 1.04 - 1.42 / Math.min(rx, ry)) {
          if (skipFn && skipFn(x, y0 + k, z, Math.hypot(x - cx, z - cz), k)) continue;
          const a = Math.atan2(z - cz, x - cx);
          const blk = shellFn(x, y0 + k, z, Math.hypot(x - cx, z - cz), k, a);
          if (blk != null) s.set(x, y0 + k, z, blk);
        } else if (e < 1.04 - 1.42 / Math.min(rx, ry)) {
          s.set(x, y0 + k, z, 'air');
        }
      }
    }
  }

  /** Desk (2 wide along sideAxis): inverted stairs + top slab + trapdoor side + candle/pot. */
  function placeDesk(s, x, y, z, frontFacing, wood = 'dark_oak', prop = 'candle') {
    const left = { north: [-1, 0], south: [1, 0], east: [0, -1], west: [0, 1] }[frontFacing];
    const x2 = x + left[0], z2 = z + left[1];
    s.set(x, y, z, st(`${wood}_stairs`, opp(frontFacing), 'top'));
    s.set(x2, y, z2, slab(`${wood}_slab`, 'top'));
    if (prop === 'candle') s.set(x, y + 1, z, 'candle[candles=2,lit=true,waterlogged=false]');
    else if (prop === 'pot') s.set(x, y + 1, z, 'potted_fern');
    s.set(x2, y + 1, z2, 'heavy_weighted_pressure_plate[power=0]');
  }

  /** Chandelier hung from ceiling `topY` down `drop` blocks. */
  function placeChandelier(s, cx, topY, cz, drop, soul = false, armR = 2) {
    for (let y = topY; y >= topY - drop; y--) s.set(cx, y, cz, 'iron_chain[axis=y]');
    const cy = topY - drop;
    s.set(cx, cy, cz, 'dark_oak_fence');
    for (let d = 1; d <= armR; d++) {
      for (const [dx, dz] of [[d, 0], [-d, 0], [0, d], [0, -d]]) {
        s.set(cx + dx, cy, cz + dz, 'dark_oak_fence');
        if (d === armR) hangLantern(s, cx + dx, cy - 1, cz + dz, soul);
      }
    }
    hangLantern(s, cx, cy - 1, cz, soul);
  }

  // ------------------------------------------------------------------ loot tables (preserved & balanced)
  loot('statuary', [
    { rolls: [4, 7], items: [['clay_ball', 10, 2, 8], ['terracotta', 8, 2, 6], ['feather', 8, 2, 5], ['gold_nugget', 6, 2, 8], ['candle', 5, 1, 3], ['flint', 5, 1, 3], ['iron_pickaxe', 2], ['spirecraft:relic_fragment', 3]] },
  ]);
  loot('forgotten_ruins', [
    { rolls: [3, 6], items: [['bone', 10, 2, 6], ['candle', 6, 1, 3], ['gold_nugget', 8, 2, 8], ['amethyst_shard', 5, 1, 3], ['spirecraft:relic_fragment', 5], ['book', 4]] },
  ]);
  loot('forgotten_treasury', [
    { rolls: [3, 6], items: [['gold_ingot', 8, 1, 3], ['emerald', 6, 1, 3], ['diamond', 2, 1, 1], ['golden_apple', 2], ['spirecraft:relic_fragment', 6, 1, 2], ['music_disc_13', 1]] },
  ]);
  loot('slime_jail', [
    { rolls: [3, 6], items: [['slime_ball', 10, 2, 6], ['iron_nugget', 8, 2, 6], ['bread', 6, 1, 3], ['bone', 6, 1, 3], ['emerald', 4, 1, 2], ['spirecraft:relic_fragment', 3]] },
    { rolls: 1, items: [['empty', 60], ['potion', 10, 1, 1, { potion: 'spirecraft:strength' }], ['potion', 10, 1, 1, { potion: 'spirecraft:dexterity' }], ['golden_apple', 4]] },
  ]);
  loot('beetle_grounds', [
    { rolls: [3, 6], items: [['melon_slice', 10, 2, 8], ['sweet_berries', 8, 2, 6], ['apple', 6, 1, 3], ['wheat', 6, 2, 6], ['lead', 4], ['saddle', 2], ['slime_ball', 5, 1, 3], ['iron_nugget', 5, 2, 5]] },
  ]);
  loot('owl_court', [
    { rolls: [4, 7], items: [['paper', 12, 3, 9], ['book', 8, 1, 3], ['writable_book', 3], ['feather', 8, 2, 5], ['ink_sac', 6, 1, 3], ['gold_nugget', 6, 2, 8], ['emerald', 4, 1, 3], ['ender_pearl', 3, 1, 2], ['spirecraft:relic_fragment', 4]] },
    { rolls: 1, items: [['empty', 55], ['enchanted_book', 10, 1, 1, { enchant: true }], ['clock', 6], ['spyglass', 6], ['golden_apple', 4]] },
  ]);

  // ======================================================================================== 1. statuary (雕像群)
  /**
   * Sculpted raven-headed cultist statue built in a turned Frame (front = local -z).
   * Uses stairs, slabs, walls and stepped details for a crisp robed-cultist silhouette (fixes blocky #54 statues).
   * variant: 'hero' (17 tall, complete), 'wip' (15 tall, lower sculpted + organic rough-hewn upper quarry block),
   *          'small' (6 tall, votive statue).
   */
  function sculptRavenStatue(s, cx, cz, facing, variant = 'hero') {
    const f = new Frame(s, cx, 0, cz, TURNS[facing]);
    const T = 'tuff_bricks', TP = 'polished_tuff', TC = 'chiseled_tuff', TS = 'tuff_brick_stairs', TSL = 'tuff_brick_slab', TW = 'tuff_brick_wall';
    const D = 'deepslate_bricks', DS = 'deepslate_brick_stairs', DSL = 'deepslate_brick_slab', DW = 'deepslate_brick_wall';
    const S = 'stone_bricks', SS = 'stone_brick_stairs', SSL = 'stone_brick_slab';
    const M = 'polished_diorite', MS = 'polished_diorite_stairs', MSL = 'polished_diorite_slab', MW = 'diorite_wall';

    if (variant === 'small') {
      // 3x3 stepped plinth
      for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) {
        const ax = Math.abs(x), az = Math.abs(z);
        f.set(x, 1, z, ax + az === 0 ? TC : ax + az === 2 ? D : st(DS, ax ? (x < 0 ? 'east' : 'west') : (z < 0 ? 'south' : 'north')));
      }
      // flared pleated robe
      f.set(0, 2, 0, T).set(-1, 2, 0, st(TS, 'east')).set(1, 2, 0, st(TS, 'west')).set(0, 2, -1, st(TS, 'south')).set(0, 2, 1, st(TS, 'north'));
      f.set(0, 3, 0, TP).set(-1, 3, 0, TW).set(1, 3, 0, TW).set(0, 3, 1, 'stripped_spruce_log[axis=y]');
      // hunched shoulders & folded sleeves
      f.set(0, 4, 0, T).set(-1, 4, 0, st(TS, 'east', 'top')).set(1, 4, 0, st(TS, 'west', 'top')).set(0, 4, -1, st(SS, 'south', 'top')).set(0, 4, 1, 'stripped_spruce_log[axis=y]');
      // hooded raven head + sharp pale beak
      f.set(0, 5, 0, M).set(0, 5, 1, st(DS, 'north')).set(-1, 5, 0, st(DS, 'east')).set(1, 5, 0, st(DS, 'west'));
      f.set(0, 5, -1, st(MS, 'south', 'top')).set(0, 5, -2, MW);
      f.set(0, 6, 0, slab(DSL, 'bottom')).set(0, 6, 1, st(DS, 'north'));
      return;
    }

    const wip = variant === 'wip';
    // Stepped 7x7 octagonal/beveled dais plinth (y = 1..2)
    for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) {
      if (Math.abs(x) === 3 && Math.abs(z) === 3) continue;
      const edge = Math.abs(x) === 3 || Math.abs(z) === 3;
      const dir = Math.abs(x) > Math.abs(z) ? (x < 0 ? 'east' : 'west') : (z < 0 ? 'south' : 'north');
      f.set(x, 1, z, edge ? st(DS, dir) : D);
      if (Math.abs(x) <= 2 && Math.abs(z) <= 2 && !(Math.abs(x) === 2 && Math.abs(z) === 2)) {
        const e2 = Math.abs(x) === 2 || Math.abs(z) === 2;
        f.set(x, 2, z, e2 ? st(TS, dir) : TC);
      }
    }
    // Flared cultist robe lower hem (y = 3..4)
    f.fill(-1, 3, -1, 1, 4, 1, T);
    for (const [x, z, dir] of [[-2, 0, 'east'], [-2, -1, 'east'], [-2, 1, 'east'], [2, 0, 'west'], [2, -1, 'west'], [2, 1, 'west'], [0, -2, 'south'], [-1, -2, 'south'], [1, -2, 'south'], [0, 2, 'north'], [-1, 2, 'north'], [1, 2, 'north']]) {
      f.set(x, 3, z, st(TS, dir));
      f.set(x, 4, z, (Math.abs(x) === 2 && z === 0) || (Math.abs(z) === 2 && x === 0) ? TW : st(SS, dir));
    }
    // Tapered pleated torso (y = 5..8)
    f.fill(-1, 5, -1, 1, 8, 1, (x, y, z) => (y === 6 && z === -1 ? TC : (x === 0 && z === -1 ? TP : T)));
    for (let y = 5; y <= 8; y++) {
      f.set(-2, y, 0, y === 8 ? st(TS, 'east', 'top') : TW);
      f.set(2, y, 0, y === 8 ? st(TS, 'west', 'top') : TW);
      f.set(-1, y, 2, y === 5 ? st(TS, 'north') : TW);
      f.set(1, y, 2, y === 5 ? st(TS, 'north') : TW);
      // strapped wooden idol on back (local +z)
      f.set(0, y, 2, y === 5 ? st('spruce_stairs', 'north', 'top') : 'stripped_spruce_log[axis=y]');
    }
    // Folded sleeves & praying hands clutching relic in front (y = 6..8, local -z = -2)
    f.set(-1, 7, -2, st(TS, 'east', 'top')).set(1, 7, -2, st(TS, 'west', 'top')).set(0, 7, -2, TC);
    f.set(-1, 8, -2, st(SS, 'south', 'bottom')).set(1, 8, -2, st(SS, 'south', 'bottom')).set(0, 8, -2, slab(SSL, 'bottom'));
    f.set(0, 6, -2, st(TS, 'south', 'top'));

    // Broad hunched shoulders & draped cowl mantle (y = 9..11)
    f.fill(-2, 9, -1, 2, 10, 1, (x, y, z) => (Math.abs(x) === 2 && z !== 0 ? st(TS, x < 0 ? 'east' : 'west', 'top') : D));
    f.set(-2, 11, 0, st(DS, 'east')).set(2, 11, 0, st(DS, 'west'));
    f.set(-1, 11, -1, st(DS, 'south')).set(1, 11, -1, st(DS, 'south')).set(0, 11, -1, TP);
    f.set(-1, 11, 1, D).set(0, 11, 1, D).set(1, 11, 1, D);
    // Upper idol back post
    for (let y = 9; y <= 12; y++) f.set(0, y, 2, y === 12 ? slab('spruce_slab', 'bottom') : 'stripped_spruce_log[axis=y]');
    f.set(-1, 10, 2, 'spruce_trapdoor[facing=west,half=top,open=true,powered=false,waterlogged=false]');
    f.set(1, 10, 2, 'spruce_trapdoor[facing=east,half=top,open=true,powered=false,waterlogged=false]');

    if (wip) {
      // WIP upper block (y = 11..14): organic stepped rough-hewn tuff/stone matrix with hood & beak half-emerging!
      for (let x = -2; x <= 2; x++) for (let z = -2; z <= 1; z++) for (let y = 11; y <= 14; y++) {
        if (Math.abs(x) === 2 && (z === -2 || z === 1)) continue;
        if (y === 14 && (Math.abs(x) === 2 || z === -2)) continue;
        const carved = x <= 0 && z <= -1 && y <= 13;
        if (carved) continue;
        const blk = y === 14 ? slab('tuff_slab', 'bottom') : (H(x + cx, y, z + cz) < 0.35 ? 'cobblestone' : H(x + cx, y + 3, z + cz) < 0.5 ? 'tuff' : 'stone');
        f.set(x, y, z, blk);
      }
      // Half-emerged pale raven mask & chisel-started beak peeking out of the rough stone
      f.set(-1, 12, -1, M).set(0, 12, -1, M).set(0, 13, -1, M);
      f.set(-1, 12, -2, st(MS, 'south', 'top')).set(0, 12, -2, st(MS, 'south', 'bottom')).set(0, 12, -3, MW);
      f.set(-1, 13, -1, 'deepslate_tiles');   // one eye socket chiseled
      f.set(-2, 11, -1, st(TS, 'east', 'top')).set(-2, 12, 0, st(DS, 'east'));
      return;
    }

    // Hero completed hooded raven head (y = 12..16)
    // Shadowy recessed cowl opening + pale carved bird mask
    f.fill(-1, 12, 0, 1, 14, 1, D);
    f.set(-1, 12, -1, M).set(0, 12, -1, M).set(1, 12, -1, M);
    f.set(-1, 13, -1, 'deepslate_tiles').set(0, 13, -1, M).set(1, 13, -1, 'deepslate_tiles');   // dark hollow eye sockets
    f.set(-1, 14, -1, st(DS, 'east', 'top')).set(0, 14, -1, st(MS, 'south', 'bottom')).set(1, 14, -1, st(DS, 'west', 'top'));
    // Sculpted curving raven beak (local -z = -2..-4)
    f.set(0, 13, -2, st(MS, 'south', 'bottom'));
    f.set(0, 12, -2, st(MS, 'south', 'top'));
    f.set(0, 12, -3, slab(MSL, 'top'));
    f.set(0, 12, -4, MW);
    f.set(0, 11, -3, st(MS, 'north', 'top'));   // hooked lower tip
    // Draped hood sides, arched crown & trailing hood peak
    f.set(-2, 12, 0, st(DS, 'east')).set(2, 12, 0, st(DS, 'west'));
    f.set(-2, 13, 0, DW).set(2, 13, 0, DW);
    f.set(-1, 14, 0, st(DS, 'east')).set(1, 14, 0, st(DS, 'west')).set(0, 14, 0, D);
    f.set(-1, 15, 0, st(DS, 'east')).set(1, 15, 0, st(DS, 'west')).set(0, 15, 0, D);
    f.set(0, 15, -1, st(DS, 'south')).set(0, 15, 1, st(DS, 'north'));
    f.set(0, 16, 0, slab(DSL, 'bottom')).set(0, 16, 1, st(DS, 'north'));
    f.set(0, 14, 2, st(DS, 'north', 'top')).set(0, 13, 2, DW);   // hood tail
  }

  function statuary(seed) {
    const r = rng(seed), W = 49, D = 47, Hh = 26, s = new Struct(W, Hh, D);
    // Badlands perimeter ground with gravel/cobble cross-paths dividing the 4 zones cleanly
    ground(s, W, D, Hh, (x, z) => {
      const edge = x < 3 || x >= W - 3 || z < 3 || z >= D - 3;
      if (edge) return H(x, 0, z) < 0.55 ? 'terracotta' : H(x, 1, z) < 0.5 ? 'red_sand' : 'coarse_dirt';
      return H(x, 0, z) < 0.45 ? 'coarse_dirt' : H(x, 1, z) < 0.5 ? 'packed_mud' : 'terracotta';
    });
    // Gravel & cobble road network: N-S spine (x 22..25) + E-W crossroad (z 23..26) + central octagonal plaza
    const pathBlock = (x, z) => {
      const h = H(x, 4, z);
      return h < 0.42 ? 'gravel' : h < 0.72 ? 'cobblestone' : h < 0.88 ? 'cobbled_deepslate' : 'tuff';
    };
    for (let z = 3; z <= D - 3; z++) for (let x = 22; x <= 25; x++) s.set(x, 0, z, pathBlock(x, z));
    for (let x = 3; x <= W - 3; x++) for (let z = 23; z <= 26; z++) s.set(x, 0, z, pathBlock(x, z));
    s.disc(24, 0, 25, 5.2, (x, y, z, d) => (d > 4.2 ? 'tuff_bricks' : d < 2.2 ? 'chiseled_tuff' : agedStone(x, 0, z, 0.3, 0.1)));
    // Short spurs into each of the 4 zones + low weathered tuff curbs & stone lamp posts at crossroads
    for (let x = 12; x <= 21; x++) for (let z = 19; z <= 21; z++) s.set(x, 0, z, pathBlock(x, z));
    for (let x = 26; x <= 37; x++) for (let z = 19; z <= 21; z++) s.set(x, 0, z, pathBlock(x, z));
    for (let x = 27; x <= 36; x++) for (let z = 27; z <= 31; z++) s.set(x, 0, z, pathBlock(x, z));
    for (const [lx, lz] of [[20, 22], [27, 22], [20, 27], [27, 27]]) {
      s.set(lx, 1, lz, 'tuff_bricks').set(lx, 2, lz, 'tuff_brick_wall').set(lx, 3, lz, 'tuff_brick_wall').set(lx, 4, lz, 'lantern[hanging=false,waterlogged=false]');
    }
    // Weathered low ruin boundary walls framing the complex corners
    for (const [x0, z0, x1, z1] of [[4, 4, 10, 4], [4, 4, 4, 10], [38, 4, 44, 4], [44, 4, 44, 10], [4, 36, 4, 42], [4, 42, 12, 42]]) {
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        const h = 1 + (H(x, 5, z) < 0.65 ? 1 : 0) + (H(x, 6, z) < 0.3 ? 1 : 0);
        for (let y = 1; y <= h; y++) s.set(x, y, z, y === h ? 'tuff_brick_wall' : agedTuff(x, y, z));
      }
    }

    // ---- ZONE 1 (NW): Completed Hero Statue Plaza ----
    s.disc(13, 0, 13, 8.2, (x, y, z, d) => (d > 7.2 ? 'deepslate_bricks' : Math.round(d) % 3 === 0 ? 'polished_tuff' : agedStone(x, 0, z, 0.25, 0.12)));
    sculptRavenStatue(s, 13, 12, 'south', 'hero');
    // Flanking small votive statues facing the hero plaza
    sculptRavenStatue(s, 6, 17, 'east', 'small');
    sculptRavenStatue(s, 19, 17, 'west', 'small');
    // Clustered base candles, stone offering table, and flower pots around hero statue
    for (const [cx, cz, cnt] of [[10, 16, 4], [16, 16, 3], [9, 12, 3], [17, 12, 4], [11, 18, 2], [15, 18, 2]]) {
      s.set(cx, 1, cz, `candle[candles=${cnt},lit=true,waterlogged=false]`);
    }
    // Stone offering table in front of hero statue
    s.set(12, 1, 18, st('tuff_brick_stairs', 'east', 'top')).set(13, 1, 18, 'chiseled_tuff').set(14, 1, 18, st('tuff_brick_stairs', 'west', 'top'));
    s.set(12, 2, 18, 'potted_dead_bush').set(13, 2, 18, 'candle[candles=4,lit=true,waterlogged=false]').set(14, 2, 18, 'flower_pot');
    s.set(8, 1, 16, 'potted_cactus').set(18, 1, 16, 'potted_fern');

    // ---- ZONE 2 (NE): the statue being carved ----
    // Issue #54 (user, 2026-12-20: "the statue under construction can be ringed with scaffolding, held by log posts, not
    // all planks; place things less regularly"): scaffolding towers rise from the ground at uneven spots round the
    // statue and carry scaffolding walkways at three uneven heights; spruce log posts stand beside the towers, braced
    // with fences, and a log jib on the tallest post hoists a block on a chain.
    s.disc(35, 0, 13, 8.0, (x, y, z, d) => (H(x, 7, z) < 0.45 ? 'gravel' : H(x, 8, z) < 0.5 ? 'cobblestone' : 'tuff'));
    sculptRavenStatue(s, 35, 12, 'south', 'wip');
    {
      const SC = d => `scaffolding[bottom=false,distance=${d},waterlogged=false]`;
      const ring = [];   // walkway cells: an uneven ring round the statue
      for (let x = 29; x <= 41; x++) for (let z = 6; z <= 18; z++) {
        const ox = (x - 35) / 6.2, oz = (z - 12) / (5.6 + 0.6 * (x > 35));
        const e = Math.max(Math.abs(ox), Math.abs(oz)) + 0.12 * Math.min(Math.abs(ox), Math.abs(oz));
        if (e >= 0.93 && e < 1.13) ring.push([x, z]);
      }
      const towers = [[30, 7], [40, 6], [41, 12], [39, 18], [33, 18], [29, 13], [35, 6]];
      const levels = [[4, 0, 1], [8, 0, 0.8], [11, 0.5, 0.55]];   // [y, start angle, share of the ring]
      for (const [tx, tz] of towers) for (let y = 1; y <= 11; y++) s.set(tx, y, tz, SC(0));
      for (const [ly, a0, share] of levels) {
        for (const [x, z] of ring) {
          const a = ((Math.atan2(z - 12, x - 35) / (2 * Math.PI) + 1 - a0) % 1);
          if (a > share) continue;
          if ((s.get(x, ly, z) || 'air') !== 'air') continue;
          let d = 7;
          for (const [tx, tz] of towers) d = Math.min(d, Math.abs(tx - x) + Math.abs(tz - z));
          s.set(x, ly, z, SC(Math.min(d, 6)));
        }
      }
      // log posts beside the towers, fence braces to the walkways
      for (const [px, pz, ph] of [[29, 6, 12], [41, 5, 10], [42, 13, 13], [40, 19, 9], [32, 19, 12], [28, 12, 8]]) {
        for (let y = 1; y <= ph; y++) s.set(px, y, pz, 'spruce_log[axis=y]');
        s.set(px, ph + 1, pz, 'spruce_fence');
      }
      // the jib: a beam from the tallest post over the statue's shoulder, a block hanging on a chain
      for (let x = 37; x <= 42; x++) s.set(x, 14, 13, 'spruce_log[axis=x]');
      s.set(42, 14, 13, 'spruce_log[axis=y]');
      s.set(38, 13, 13, 'iron_chain[axis=y]').set(38, 12, 13, 'iron_chain[axis=y]').set(38, 11, 13, 'tuff_bricks');
      // tools and stone left on the walkways
      s.set(33, 5, 18, 'tuff').set(40, 9, 9, 'barrel[facing=up,open=false]').set(30, 5, 9, 'stonecutter[facing=east]');
      s.barrel(37, 1, 19, 'up', 'statuary');
      s.set(38, 1, 19, 'tuff_bricks').set(38, 2, 19, slab('tuff_brick_slab', 'bottom')).set(39, 1, 20, 'cobblestone');
    }

    // ---- ZONE 3 (SW): Collapsed Ruins Zone ----
    s.disc(12, 0, 35, 8.0, (x, y, z, d) => (H(x, 9, z) < 0.35 ? 'gravel' : H(x, 10, z) < 0.5 ? 'cracked_stone_bricks' : 'coarse_dirt'));
    // Broken stepped plinth where the collapsed statue once stood
    for (let x = 6; x <= 10; x++) for (let z = 31; z <= 35; z++) {
      if (x === 10 && z === 35) continue;
      s.set(x, 1, z, H(x, 1, z) < 0.3 ? 'cracked_stone_bricks' : 'deepslate_bricks');
      if (x >= 7 && x <= 9 && z >= 32 && z <= 34 && !(x === 9 && z === 34)) s.set(x, 2, z, 'tuff_bricks');
    }
    s.set(8, 3, 33, 'tuff_brick_wall');   // snapped ankle stub
    // Toppled raven statue lying shattered on the ground (x 11..18, z 33..35)
    for (let x = 11; x <= 15; x++) {
      s.set(x, 1, 34, x % 2 ? 'tuff_bricks' : 'polished_tuff');
      s.set(x, 2, 34, x === 12 ? st('tuff_brick_stairs', 'west') : x === 14 ? slab('deepslate_brick_slab', 'bottom') : 'tuff_bricks');
      s.set(x, 1, 33, st('tuff_brick_stairs', 'south'));
      s.set(x, 1, 35, x === 13 ? 'deepslate_brick_wall' : st('tuff_brick_stairs', 'north'));
    }
    // Fallen hooded head & snapped pale beak half-buried in gravel
    s.set(16, 1, 34, 'deepslate_bricks').set(16, 2, 34, st('deepslate_brick_stairs', 'west'));
    s.set(17, 1, 34, 'polished_diorite').set(17, 2, 34, 'polished_diorite').set(17, 1, 33, 'deepslate_tiles');
    s.set(18, 1, 34, st('polished_diorite_stairs', 'west', 'top')).set(19, 1, 34, 'diorite_wall');
    // Ruined fluted colonnade stubs, fallen stone capitals, stone offering table, candles & flower pots
    for (const [px, pz, ph] of [[6, 39, 4], [10, 40, 2], [15, 40, 5], [19, 38, 3]]) {
      for (let y = 1; y <= ph; y++) s.set(px, y, pz, y === 1 ? 'chiseled_tuff' : y === ph ? 'tuff_brick_wall' : agedStone(px, y, pz, 0.35, 0.25));
    }
    s.set(11, 1, 39, 'stone_bricks').set(12, 1, 39, 'cracked_stone_bricks').set(13, 1, 39, slab('stone_brick_slab', 'bottom'));
    // Ruined shrine offering table + candles + flower pots
    s.set(9, 1, 29, 'chiseled_tuff').set(10, 1, 29, slab('tuff_brick_slab', 'top')).set(11, 1, 29, 'chiseled_tuff');
    s.set(9, 2, 29, 'candle[candles=3,lit=false,waterlogged=false]').set(10, 2, 29, 'potted_dead_bush').set(11, 2, 29, 'candle[candles=2,lit=true,waterlogged=false]');
    for (const [rx, rz] of [[7, 37], [13, 37], [16, 31], [18, 36], [11, 31]]) s.set(rx, 1, rz, H(rx, 1, rz) < 0.5 ? slab('tuff_brick_slab', 'bottom') : 'cobblestone');

    // ---- ZONE 4 (SE): the sculptors' camp ----
    // Issue #54 (user, 2026-12-20: "the statue site needs no house - make it a camp: tents and a campfire, chisels and
    // tools, stacks of stone and materials, barrels; place it all less regularly"): two canvas tents set at an angle to
    // each other, a ring of log seats round a campfire, an open-air carving bench (stonecutter, grindstone, anvil, the
    // chisel rack of tools in frames on a log post), and heaped stone - blocks, slabs, rough cobble - by the barrels.
    {
      const tentAt = (x0, z0, len, axis, wool, loot) => {
        // an A-frame of wool, open at both ends, a ridge pole on two posts
        for (let k = 0; k < len; k++) for (let w = -2; w <= 2; w++) {
          const [x, z] = axis === 'z' ? [x0 + w, z0 + k] : [x0 + k, z0 + w];
          const h = 3 - Math.abs(w);
          s.set(x, 0, z, Math.abs(w) < 2 ? 'dirt_path' : s.get(x, 0, z));
          for (let y = 1; y <= 3; y++) s.set(x, y, z, y === h ? wool : 'air');
        }
        for (const k of [0, len - 1]) {
          const [x, z] = axis === 'z' ? [x0, z0 + k] : [x0 + k, z0];
          s.set(x, 1, z, 'spruce_fence').set(x, 2, z, 'spruce_fence');
        }
        const [ix, iz] = axis === 'z' ? [x0 - 1, z0 + 1] : [x0 + 1, z0 - 1];
        s.set(ix, 1, iz, 'brown_carpet');
        const [bx, bz] = axis === 'z' ? [x0 + 1, z0 + len - 2] : [x0 + len - 2, z0 + 1];
        if (loot) s.chest(bx, 1, bz, axis === 'z' ? 'west' : 'north', loot); else s.set(bx, 1, bz, 'barrel[facing=up,open=false]');
        const [ex, ez] = axis === 'z' ? [x0 + 1, z0 + 1] : [x0 + 1, z0 + 1];
        s.set(ex, 1, ez, 'red_bed[facing=' + (axis === 'z' ? 'south' : 'east') + ',occupied=false,part=foot]');
        const [hx, hz] = axis === 'z' ? [ex, ez + 1] : [ex + 1, ez];
        s.set(hx, 1, hz, 'red_bed[facing=' + (axis === 'z' ? 'south' : 'east') + ',occupied=false,part=head]');
      };
      // trodden ground under the camp
      s.disc(37, 0, 37, 8.5, (x, y, z, d) => (d > 7.5 && H(x, 13, z) < 0.5 ? null : H(x, 14, z) < 0.35 ? 'coarse_dirt' : H(x, 15, z) < 0.4 ? 'gravel' : 'packed_mud'));
      tentAt(32, 33, 6, 'z', 'white_wool', 'statuary');
      tentAt(38, 41, 5, 'x', 'brown_wool', null);
      // the campfire and log seats round it
      s.set(38, 0, 36, 'cobblestone').set(38, 1, 36, 'campfire[lit=true,facing=north,signal_fire=false,waterlogged=false]');
      s.set(36, 1, 35, 'stripped_spruce_log[axis=z]').set(36, 1, 36, 'stripped_spruce_log[axis=z]');
      s.set(39, 1, 34, 'stripped_spruce_log[axis=x]').set(40, 1, 34, 'stripped_spruce_log[axis=x]');
      s.set(40, 1, 37, 'spruce_stairs[facing=east,half=bottom,shape=straight,waterlogged=false]');
      s.set(39, 1, 38, 'iron_chain[axis=y]');
      // the carving bench, open air under a canvas awning on two log posts
      for (const [px, pz] of [[42, 30], [45, 32]]) { for (let y = 1; y <= 3; y++) s.set(px, y, pz, 'spruce_log[axis=y]'); }
      for (let x = 42; x <= 45; x++) for (let z = 30; z <= 32; z++) s.set(x, 4, z, (x + z) % 2 ? 'white_carpet' : 'light_gray_carpet');
      for (let x = 42; x <= 45; x++) for (let z = 30; z <= 32; z++) if (!/log/.test(s.get(x, 4, z))) s.set(x, 4, z, 'spruce_slab[type=bottom]');
      for (let x = 42; x <= 45; x++) for (let z = 30; z <= 32; z++) if (/slab/.test(s.get(x, 4, z))) s.set(x, 4, z, (x + z) % 2 ? 'spruce_slab[type=bottom]' : 'stripped_spruce_wood[axis=y]');
      s.set(43, 1, 30, 'stonecutter[facing=south]').set(44, 1, 30, 'grindstone[face=floor,facing=south]').set(44, 1, 32, 'anvil[facing=east]');
      s.set(43, 1, 32, 'crafting_table').set(42, 1, 31, 'spruce_slab[type=top]').set(42, 2, 31, 'candle[candles=2,lit=true,waterlogged=false]');
      // the tool rack: chisels and picks hung in frames on a post
      s.set(46, 1, 35, 'spruce_log[axis=y]').set(46, 2, 35, 'spruce_log[axis=y]').set(46, 3, 35, 'spruce_fence');
      itemFrame(s, 45, 1, 35, 'west', 'iron_pickaxe');
      itemFrame(s, 45, 2, 35, 'west', 'iron_shovel');
      itemFrame(s, 46, 2, 34, 'north', 'brush');
      // a roughed-out block on a work stand
      s.set(41, 1, 31, 'polished_tuff').set(41, 2, 31, 'chiseled_tuff');
      // heaped stone: blocks, slabs and rubble by the barrels (an uneven pile, tallest in the middle)
      for (const [x, z, h, b] of [[43, 37, 3, 'tuff'], [44, 37, 2, 'tuff_bricks'], [43, 38, 2, 'cobblestone'], [42, 37, 1, 'cobblestone'], [44, 38, 1, 'polished_tuff'],
        [45, 38, 1, 'stone_bricks'], [43, 36, 1, 'tuff'], [44, 36, 2, 'stone_bricks']]) for (let y = 1; y <= h; y++) s.set(x, y, z, b);
      s.set(44, 3, 37, slab('tuff_brick_slab', 'bottom')).set(42, 2, 37, slab('stone_brick_slab', 'bottom')).set(45, 1, 37, slab('tuff_slab', 'bottom'));
      for (const [x, z, h] of [[33, 30, 2], [34, 30, 1], [33, 29, 1], [41, 28, 2], [40, 28, 1]]) for (let y = 1; y <= h; y++) s.set(x, y, z, 'barrel[facing=up,open=false]');
      s.set(34, 1, 29, 'spruce_log[axis=x]').set(35, 1, 29, 'spruce_log[axis=x]').set(34, 2, 29, 'spruce_log[axis=x]');
      s.set(36, 1, 30, 'composter[level=0]').set(42, 1, 40, 'water_cauldron[level=2]');
      hangLantern(s, 44, 3, 31, false);
      s.set(31, 1, 37, 'spruce_fence').set(31, 2, 37, 'lantern[hanging=false,waterlogged=false]');
    }

    // Preserve Devoted Sculptor x3
    mob(s, 13, 1, 20, 'devoted_sculptor');
    mob(s, 35, 1, 19, 'devoted_sculptor');
    mob(s, 37, 1, 34, 'devoted_sculptor');
    return K.finish(s, { ground: 0 }).save('statuary/' + seed);
  }

  // ======================================================================================== 2. forgotten_ruins & 3. forgotten_crypt
  /**
   * Cross-radial circular sanctuary:
   * - Central circular domed hall (interior R=9, wall height 7, dome apex y0+12 -> height 10-12)
   * - 4 short arched corridors (width 3, length 4, height 5) radiating N, E, S, W
   * - 4 compact 7x9 collection chambers (N=armory, E=library, S=treasury, W=mask hall; height 5-6)
   * Surface (`ruined=true`): jagged natural dome collapse + SE stepped ruined walk-in entrance portal.
   * Crypt (`ruined=false`): completely sealed & intact dome encased in solid rock.
   */
  function buildForgottenSanctuary(s, c, y0, ruined, who, rr) {
    const R_IN = 9, R_OUT = 11, WALL_H = 7, DOME_H = 7;
    const wallBlk = (x, y, z) => {
      if (y === y0 + 1) return agedDeep(x, y, z, 0.35);
      if (y === y0 + WALL_H) return 'polished_tuff';
      const h = H(x, y, z);
      if (h < 0.35) return agedDeep(x, y, z, 0.2);
      if (h < 0.68) return agedStone(x, y, z, 0.35, ruined ? 0.25 : 0.08);
      return agedTuff(x, y, z);
    };

    // ---- Central Circular Hall: floor (concentric light/dark stone pattern) + 2-block-thick circular wall ----
    for (let x = c - R_OUT - 1; x <= c + R_OUT + 1; x++) for (let z = c - R_OUT - 1; z <= c + R_OUT + 1; z++) {
      const d = Math.hypot(x - c, z - c);
      if (d > R_OUT + 0.35) continue;
      const rRing = Math.round(d);
      const flr = d < 2.6 ? 'chiseled_deepslate'
        : rRing % 3 === 0 ? 'polished_tuff'
        : rRing % 3 === 1 ? 'polished_deepslate'
        : agedStone(x, y0, z, 0.4, ruined ? 0.2 : 0.05);
      s.set(x, y0, z, flr);
      const isWall = d > R_IN - 0.1;
      for (let y = y0 + 1; y <= y0 + WALL_H; y++) {
        if (!isWall) { s.set(x, y, z, 'air'); continue; }
        // exterior pilasters & recessed slits around outer drum
        const ang = Math.atan2(z - c, x - c);
        const outerFace = d > R_OUT - 0.85;
        const slit = !outerFace ? false : (Math.abs(Math.sin(ang * 8)) < 0.12 && y >= y0 + 3 && y <= y0 + 5);
        s.set(x, y, z, slit ? 'deepslate_brick_wall' : wallBlk(x, y, z));
      }
    }
    // Exterior stepped buttress piers at the 4 diagonal angles (NE, NW, SW, SE)
    for (const [dx, dz] of [[8, 8], [-8, 8], [8, -8], [-8, -8]]) {
      for (let y = y0 + 1; y <= y0 + WALL_H; y++) s.set(c + dx, y, c + dz, y === y0 + 1 ? 'chiseled_deepslate' : 'deepslate_bricks');
    }

    // ---- Central Dome (y0 + WALL_H + 1 .. y0 + WALL_H + DOME_H = y0 + 12) ----
    // Jagged natural collapse on surface ruins (SE-top quadrant opens dramatically to sky), 100% sealed on crypt!
    const collapseSkip = ruined
      ? (x, y, z, dr, k) => {
          const ang = Math.atan2(z - c, x - c);
          const inBreak = ang > -0.15 && ang < 1.95;
          const jag = Math.sin(ang * 5) * 1.1 + (H(x, y, z) - 0.5) * 1.4;
          return (inBreak && k >= 2 + jag) || (k >= DOME_H - 1 && dr < 3.6 + jag * 0.5);
        }
      : null;
    sealedDome(s, c, y0 + WALL_H + 1, c, R_IN + 1.2, DOME_H, (x, y, z, dr, k, a) => {
      const rib = Math.abs(Math.sin(a * 4)) < 0.16;
      if (rib) return 'deepslate_bricks';
      return k === DOME_H ? 'polished_tuff' : wallBlk(x, y, z);
    }, collapseSkip);
    // Solid cornice ring sealing dome base to outer circular wall
    for (let x = c - R_OUT; x <= c + R_OUT; x++) for (let z = c - R_OUT; z <= c + R_OUT; z++) {
      const d = Math.hypot(x - c, z - c);
      if (d >= R_IN + 0.3 && d <= R_OUT + 0.25) {
        if (ruined && H(x, 8, z) < 0.22 && z > c) continue;
        s.set(x, y0 + WALL_H + 1, z, d > R_OUT - 0.7 ? 'deepslate_brick_slab[type=bottom]' : 'deepslate_bricks');
      }
    }

    // ---- Perimeter Columns (8 articulated columns inside hall at r = 6.5) with hanging lanterns & extinguished braziers ----
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) / 8 * Math.PI * 2;
      const px = Math.round(c + Math.cos(a) * 6.5), pz = Math.round(c + Math.sin(a) * 6.5);
      const colTop = ruined && (i === 0 || i === 1) ? y0 + 3 + (i % 2) : y0 + WALL_H + 1;
      for (let y = y0 + 1; y <= colTop; y++) {
        s.set(px, y, pz, y === y0 + 1 ? 'chiseled_deepslate' : y === y0 + WALL_H ? 'polished_tuff' : y >= y0 + 2 && y <= y0 + 5 ? 'tuff_bricks' : 'deepslate_bricks');
      }
      // inward bracket + hanging lantern on intact columns
      const ix = px - Math.round(Math.cos(a)), iz = pz - Math.round(Math.sin(a));
      if (colTop >= y0 + 6) {
        s.set(ix, y0 + 6, iz, 'deepslate_brick_wall');
        s.set(ix, y0 + 5, iz, 'iron_chain[axis=y]');
        hangLantern(s, ix, y0 + 4, iz, true);
      }
      // alternating extinguished braziers beside every other pillar
      if (i % 2 === 0) {
        const bx = Math.round(c + Math.cos(a) * 4.7), bz = Math.round(c + Math.sin(a) * 4.7);
        s.set(bx, y0 + 1, bz, 'deepslate_brick_wall');
        s.set(bx, y0 + 2, bz, 'campfire[lit=false,facing=north]');
      }
    }
    // Broken stone benches between pillars (at diagonal wall arcs)
    for (const [bx, bz, fDir] of [[c - 5, c - 6, 'north'], [c + 5, c - 6, 'north'], [c - 5, c + 6, 'south']]) {   // backs to the wall
      s.set(bx, y0 + 1, bz, st('stone_brick_stairs', fDir));
      s.set(bx + 1, y0 + 1, bz, ruined && H(bx, 1, bz) < 0.5 ? slab('stone_brick_slab', 'bottom') : st('stone_brick_stairs', fDir));
    }

    // Central raised circular dais + guardian mob (the_lost or the_forgotten)
    s.disc(c, y0 + 1, c, 2.2, (x, y, z, d) => (d < 1.2 ? 'chiseled_deepslate' : slab('deepslate_brick_slab', 'bottom')));
    for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
      s.set(c + dx, y0 + 1, c + dz, `candle[candles=${2 + Math.abs(dx + dz) % 3},lit=${ruined ? 'false' : 'true'},waterlogged=false]`);
    }
    if (!ruined) placeChandelier(s, c, y0 + WALL_H + DOME_H - 1, c, 3, true, 2);
    mob(s, c, y0 + 2, c, who);

    // ---- 4 Short Arched Corridors (width 3, height 5) -> 4 Compact 7x9 Collection Chambers (height 5-6) ----
    const wings = [
      { ux: 0, uz: -1, kind: 'armory', faceIn: 'south', faceOut: 'north', perp: [1, 0] },
      { ux: 1, uz: 0, kind: 'library', faceIn: 'west', faceOut: 'east', perp: [0, 1] },
      { ux: 0, uz: 1, kind: 'treasury', faceIn: 'north', faceOut: 'south', perp: [1, 0] },
      { ux: -1, uz: 0, kind: 'masks', faceIn: 'east', faceOut: 'west', perp: [0, 1] },
    ];

    for (const w of wings) {
      const { ux, uz, kind, faceIn, faceOut, perp } = w;
      const [px, pz] = perp;
      const setL = (along, side, yy, blk) => s.set(c + ux * along + px * side, yy, c + uz * along + pz * side, blk);

      // Issue #54 (user, 2026-12-20): no corridor between the hall and the wing rooms - each room stands against the
      // drum and opens straight into it; the rooms get flat roofs and a temple front: free-standing columns one step
      // out from the walls on the three outer sides, a stone architrave over them, and eaves running one block past
      // the columns.
      const t0 = R_IN + 1, t1 = R_IN + 11;  // 10..20 -> interior 11..19 = 9 deep; the inner wall meets the drum
      const s0 = -5, s1 = 5;                // -5..5 -> interior -4..4 = 9 wide
      const RT = y0 + 7;                    // roof slab level
      // doorway through the drum and the room's inner wall
      for (let t = R_IN - 1; t <= t0; t++) for (let side = -1; side <= 1; side++) {
        setL(t, side, y0, side === 0 ? 'polished_tuff' : 'polished_deepslate');
        for (let y = y0 + 1; y <= y0 + 4; y++) setL(t, side, y, 'air');
        setL(t, side, y0 + 5, Math.abs(side) === 1 ? st('deepslate_brick_stairs', side < 0 ? (px ? 'west' : 'north') : (px ? 'east' : 'south'), 'top') : 'chiseled_deepslate');
      }
      for (let t = t0; t <= t1; t++) for (let side = s0; side <= s1; side++) {
        const isW = t === t0 || t === t1 || side === s0 || side === s1;
        const corner = (t === t0 || t === t1) && (side === s0 || side === s1);
        const gx = c + ux * t + px * side, gz = c + uz * t + pz * side;
        if (t === t0 && Math.abs(side) <= 1) continue;   // the doorway
        setL(t, side, y0, isW ? 'deepslate_bricks' : ((t + side) % 2 === 0 ? 'polished_deepslate' : 'polished_tuff'));
        for (let y = y0 + 1; y <= y0 + 6; y++) {
          if (!isW) { setL(t, side, y, 'air'); continue; }
          if (corner) setL(t, side, y, y === y0 + 1 || y === y0 + 6 ? 'chiseled_deepslate' : 'deepslate_bricks');
          else {
            // tall narrow windows between the columns on the outer walls
            const win = y >= y0 + 3 && y <= y0 + 5 && ((t === t1 && Math.abs(side) % 2 === 1 && Math.abs(side) < 5) || (Math.abs(side) === 5 && t > t0 + 1 && (t - t0) % 2 === 1 && t < t1));
            // issue #54: underground the crypt has no windows at all (no iron bars in its walls)
            setL(t, side, y, win && ruined ? 'air' : wallBlk(gx, y, gz));
          }
        }
      }
      // the colonnade: columns at every other step on the ring one block out (t1 + 1, side +-6), on a stylobate
      const ring = (t, side) => (t === t1 + 1 && Math.abs(side) <= 6) || (Math.abs(side) === 6 && t >= t0 && t <= t1 + 1);
      for (let t = t0; t <= t1 + 2; t++) for (let side = -7; side <= 7; side++) {
        const onRing = ring(t, side), eave = (t === t1 + 2 && Math.abs(side) <= 7) || (Math.abs(side) === 7 && t >= t0 && t <= t1 + 2);
        if (!onRing && !eave && (t > t1 || Math.abs(side) > 5)) continue;
        if (onRing) {
          setL(t, side, y0, 'polished_tuff');   // stylobate
          const col = (t === t1 + 1 ? Math.abs(side) % 2 === 0 : (t - t0) % 2 === 0);
          for (let y = y0 + 1; y <= y0 + 6; y++) setL(t, side, y, !col ? 'air' : y === y0 + 1 ? 'chiseled_tuff' : y === y0 + 6 ? 'chiseled_tuff_bricks' : 'polished_tuff');
          setL(t, side, RT, 'polished_deepslate');   // architrave
        } else if (eave) {
          setL(t, side, y0, agedStone(c + ux * t + px * side, y0, c + uz * t + pz * side, 0.3, 0.2));
          setL(t, side, RT, slab('deepslate_brick_slab', 'top'));   // eave past the columns
        } else {
          setL(t, side, RT, t === t0 || Math.abs(side) === 5 || t === t1 ? 'deepslate_bricks' : 'deepslate_tiles');   // flat roof
        }
      }
      // a low cornice and parapet line along the roof edge over the architrave
      for (let t = t0; t <= t1 + 1; t++) for (let side = -6; side <= 6; side++) if (ring(t, side)) setL(t, side, RT + 1, slab('deepslate_tile_slab', 'bottom'));
      // Interior ceiling beam across the room's middle
      for (let side = -4; side <= 4; side++) setL(t0 + 5, side, y0 + 6, 'deepslate_bricks');
      hangLantern(s, c + ux * (t0 + 5), y0 + 5, c + uz * (t0 + 5), true);

      const yawIn = { south: 0, west: 90, north: 180, east: 270 }[faceIn];
      const worldPos = (t, side) => [c + ux * t + px * side, c + uz * t + pz * side];

      if (kind === 'armory') {
        // Rusted armor stands on stone plinths + spear racks + grindstone + weapon barrels + chest
        for (const side of [-3, -1, 1, 3]) {
          setL(t1 - 1, side, y0 + 1, slab('polished_tuff_slab', 'bottom'));
          const [ax, az] = worldPos(t1 - 1, side);
          armorStand(s, ax, y0 + 2, az, yawIn, {
            head: Math.abs(side) === 3 ? 'chainmail_helmet' : 'iron_helmet',
            chest: Math.abs(side) === 1 ? 'iron_chestplate' : 'chainmail_chestplate',
            legs: 'chainmail_leggings',
            mainhand: Math.abs(side) === 1 ? 'iron_sword' : 'stone_sword',
          });
        }
        // Spear racks along both side walls (side = +-4): spruce fences + iron bars + framed tridents/arrows
        for (const side of [-4, 4]) {
          const fWall = side < 0 ? (px ? 'east' : 'south') : (px ? 'west' : 'north');
          for (let t = t0 + 2; t <= t1 - 2; t++) {
            setL(t, side, y0 + 1, 'spruce_fence');
            setL(t, side, y0 + 2, t % 2 === 0 ? 'spruce_fence' : 'air');
            if (t === t0 + 3 || t === t0 + 5) {
              const [fx, fz] = worldPos(t, side);
              itemFrame(s, fx, y0 + 3, fz, fWall, t === t0 + 3 ? 'trident' : 'iron_sword');
            }
          }
        }
        setL(t0 + 2, -2, y0 + 1, 'grindstone[face=floor,facing=' + faceIn + ']');
        setL(t0 + 2, 2, y0 + 1, 'anvil[facing=' + faceIn + ']');
        const [cx, cz] = worldPos(t1 - 1, 0);
        s.chest(cx, y0 + 1, cz, faceIn, 'forgotten_ruins');
      } else if (kind === 'library') {
        // Floor-to-ceiling chiseled bookshelves + bookshelves (y0+1..y0+5) on back & side walls + ladders!
        for (let side = -4; side <= 4; side++) {
          for (let y = y0 + 1; y <= y0 + 5; y++) {
            if (side === 0 && y <= y0 + 2) continue;   // chest alcove
            setL(t1 - 1, side, y, (side + y) % 2 === 0 ? chiseledShelf(faceIn, side + y + 10) : 'bookshelf');
          }
        }
        for (const side of [-4, 4]) {
          const fSide = side < 0 ? (px ? 'east' : 'south') : (px ? 'west' : 'north');
          for (let t = t0 + 2; t <= t1 - 2; t++) {
            for (let y = y0 + 1; y <= y0 + 5; y++) {
              setL(t, side, y, (t + y) % 2 === 0 ? chiseledShelf(fSide, t + y) : 'bookshelf');
            }
          }
          // Climbable ladders attached solidly to the bookshelf face!
          const lSide = side < 0 ? -3 : 3;
          for (let y = y0 + 1; y <= y0 + 4; y++) setL(t0 + 4, lSide, y, `ladder[facing=${fSide},waterlogged=false]`);
        }
        // Toppled lectern scene in the center: skewed lectern + fallen oak slab & stairs + scattered candle
        setL(t0 + 3, 0, y0 + 1, `lectern[facing=${faceOut},has_book=false,powered=false]`);
        setL(t0 + 4, 1, y0 + 1, st('spruce_stairs', faceIn, 'top'));
        setL(t0 + 4, -1, y0 + 1, slab('spruce_slab', 'bottom'));
        setL(t0 + 3, -2, y0 + 1, `candle[candles=3,lit=${ruined ? 'false' : 'true'},waterlogged=false]`);
        const [cx, cz] = worldPos(t1 - 1, 0);
        s.chest(cx, y0 + 1, cz, faceIn, 'forgotten_ruins');
      } else if (kind === 'treasury') {
        // Vault iron-bar side grilles + main treasure dais + chests, barrels, restrained gold accents
        for (const side of [-3, 3]) {
          setL(t0 + 1, side, y0 + 1, 'iron_bars'); setL(t0 + 1, side, y0 + 2, 'iron_bars'); setL(t0 + 1, side, y0 + 3, 'iron_bars');
        }
        // Central stone dais with treasury chest
        for (let side = -1; side <= 1; side++) setL(t1 - 2, side, y0 + 1, side === 0 ? 'chiseled_deepslate' : 'polished_tuff');
        const [cx, cz] = worldPos(t1 - 2, 0);
        s.chest(cx, y0 + 2, cz, faceIn, 'forgotten_treasury');
        // Secondary storage chests & barrels along back and side walls
        for (const side of [-4, -3, 3, 4]) {
          setL(t1 - 1, side, y0 + 1, Math.abs(side) === 4 ? 'barrel[facing=up,open=false]' : 'decorated_pot[facing=north,cracked=false,waterlogged=false]');
          if (Math.abs(side) === 4) setL(t1 - 1, side, y0 + 2, 'barrel[facing=up,open=false]');
        }
        for (const side of [-4, 4]) {
          setL(t0 + 3, side, y0 + 1, 'barrel[facing=up,open=false]');
          setL(t0 + 4, side, y0 + 1, 'barrel[facing=up,open=false]');
          setL(t0 + 4, side, y0 + 2, 'decorated_pot[facing=north,cracked=false,waterlogged=false]');
        }
        // Restrained gold accents (only 4 small blocks tucked in alcoves!)
        setL(t1 - 1, -1, y0 + 1, 'gilded_blackstone');
        setL(t1 - 1, 1, y0 + 1, 'gilded_blackstone');
        setL(t1 - 1, 0, y0 + 1, 'raw_gold_block');
        setL(t1 - 1, 0, y0 + 2, 'candle[candles=4,lit=' + (ruined ? 'false' : 'true') + ',waterlogged=false]');
        setL(t0 + 3, -2, y0 + 1, 'gilded_blackstone');
      } else {
        // Mask Hall: stone plinths + glass display cases + item frames displaying skulls/masks!
        const heads = ['skeleton_skull', 'wither_skeleton_skull', 'zombie_head', 'carved_pumpkin'];
        for (const [idx, side] of [[-3, -3], [0, -1], [1, 1], [2, 3]]) {
          setL(t1 - 2, side, y0 + 1, 'chiseled_tuff');
          setL(t1 - 2, side, y0 + 2, heads[(idx + 4) % 4] + (heads[(idx + 4) % 4] === 'carved_pumpkin' ? `[facing=${faceIn}]` : '[rotation=0]'));
          // glass display hood around/over the mask plinth
          setL(t1 - 2, side, y0 + 3, 'light_gray_stained_glass');
          setL(t1 - 2, side, y0 + 4, 'dark_oak_trapdoor[facing=north,half=bottom,open=false,powered=false,waterlogged=false]');
        }
        // Side wall plinths with glass cases & wall item frames displaying masks/skulls
        for (const side of [-4, 4]) {
          const fSide = side < 0 ? (px ? 'east' : 'south') : (px ? 'west' : 'north');
          for (const t of [t0 + 2, t0 + 5]) {
            setL(t, side, y0 + 1, 'polished_tuff');
            setL(t, side, y0 + 2, 'light_gray_stained_glass');
            setL(t, side, y0 + 3, slab('deepslate_brick_slab', 'bottom'));
          }
          const [fx, fz] = worldPos(t0 + 3, side);
          itemFrame(s, fx, y0 + 2, fz, fSide, side < 0 ? 'carved_pumpkin' : 'spirecraft:red_mask');
          const [fx2, fz2] = worldPos(t0 + 4, side);
          itemFrame(s, fx2, y0 + 2, fz2, fSide, side < 0 ? 'skeleton_skull' : 'wither_skeleton_skull');
        }
        const [bx, bz] = worldPos(t1 - 1, 0);
        s.barrel(bx, y0 + 1, bz, 'up', 'forgotten_ruins');
        setL(t0 + 3, 0, y0 + 1, 'decorated_pot[facing=north,cracked=true,waterlogged=false]');
      }
    }

    // ---- Surface Walk-in Ruined Entrance Portal (SE arc between South & East wings) + Weathering ----
    if (ruined) {
      // Carve clean wide arched walk-in breach along SE ray (from c+5,c+5 to c+13,c+13, width >= 3) so players walk right in!
      for (let x = c + 4; x <= c + 14; x++) for (let z = c + 4; z <= c + 14; z++) {
        // perpendicular distance to diagonal x == z
        const perpD = Math.abs(x - z) / Math.SQRT2;
        const alongD = ((x - c) + (z - c)) / Math.SQRT2;
        if (perpD <= 1.8 && alongD >= 6.5 && alongD <= 17.5) {
          s.set(x, y0, z, agedStone(x, y0, z, 0.4, 0.25));
          for (let y = y0 + 1; y <= y0 + 4; y++) s.set(x, y, z, 'air');
        }
      }
      // Flanking ruined gate pillars at the SE breach
      for (const [px, pz, ph] of [[c + 10, c + 6, 5], [c + 6, c + 10, 4]]) {
        for (let y = y0 + 1; y <= y0 + ph; y++) s.set(px, y, pz, y === y0 + 1 ? 'chiseled_deepslate' : agedTuff(px, y, pz));
      }
      // Fallen dome rubble heaps, grass & moss carpets inside the open SE hall sector
      for (let i = 0; i < 42; i++) {
        const x = rr.int(c - R_IN + 1, c + R_IN - 1), z = rr.int(c - R_IN + 1, c + R_IN - 1);
        if (s.get(x, y0 + 1, z) === 'air' && Math.hypot(x - c, z - c) > 3.2 && Math.hypot(x - c, z - c) < R_IN - 0.5) {
          s.set(x, y0 + 1, z, rr.pick(['moss_carpet', 'short_grass', 'fern', slab('stone_brick_slab', 'bottom'), 'mossy_cobblestone']));
        }
      }
    } else {
      // Crypt cobwebs in upper dome recesses
      for (let i = 0; i < 18; i++) {
        const x = rr.int(c - R_IN + 1, c + R_IN - 1), z = rr.int(c - R_IN + 1, c + R_IN - 1), y = y0 + 6 + rr.int(0, 3);
        if (s.get(x, y, z) === 'air' && Math.hypot(x - c, z - c) < R_IN - 1) s.set(x, y, z, 'cobweb');
      }
    }
  }


  /**
   * Issue #54 (user: "the surface ruin's roof is not broken enough - let the roofs and walls of the rooms round it
   * fall in too"): the surface sanctuary caves in. Pits are knocked through the wing roofs, the corridor gables and the
   * dome (a few blocks to three across, ragged at the edge); wall tops crumble in uneven runs, deeper towards the
   * corners; what falls lies as rubble on the floor below (cobble, slabs, gravel, moss), and moss and lichen creep over
   * the broken tops. Containers, the floor and the hall's statue are left alone.
   */
  function collapse(s, rr, c, y0) {
    const keep = st => /chest|barrel|spawner|decorated_pot|lectern|armor|skull|head|candle/.test(st);
    const removed = [];
    const take = (x, y, z) => { const st = s.get(x, y, z); if (!st || st === 'air' || keep(st) || y <= y0 + 1) return; s.set(x, y, z, 'air'); removed.push([x, y, z]); };
    // pits: centred on roof cells of the wings, the corridor gables and the dome
    const roofCells = [];
    s.forEach((x, y, z, st) => {
      if (st === 'air' || y < y0 + 6) return;
      const above = s.get(x, y + 1, z);
      if (above && above !== 'air') return;
      const d = Math.hypot(x - c, z - c);
      roofCells.push([x, y, z, d]);
    });
    const wingCells = roofCells.filter(p => p[3] > 11.5), domeCells = roofCells.filter(p => p[3] <= 11.5);
    const pits = [];
    for (let i = 0; i < 16; i++) pits.push(rr.pick(wingCells));
    for (let i = 0; i < 4; i++) pits.push(rr.pick(domeCells));
    for (const [px, py, pz] of pits) {
      const rad = 1.3 + rr() * 1.8;
      for (let x = Math.floor(px - rad - 1); x <= px + rad + 1; x++) for (let z = Math.floor(pz - rad - 1); z <= pz + rad + 1; z++)
        for (let y = py - 3; y <= py + 2; y++) {
          const e = Math.hypot(x - px, (y - py) * 1.4, z - pz) + (H(x, y, z) - 0.5) * 1.3;
          if (e <= rad) take(x, y, z);
        }
    }
    // crumbling wall tops: columns of the wing walls lose their top 1-3 blocks in uneven runs
    s.forEach((x, y, z, st) => {
      if (st === 'air' || y < y0 + 4) return;
      const d = Math.hypot(x - c, z - c);
      if (d < 11.5) return;
      const above = s.get(x, y + 1, z);
      if (above && above !== 'air') return;
      const run = H(x >> 1, 7, z >> 1);
      if (run < 0.45) return;
      const cut = run > 0.85 ? 3 : run > 0.65 ? 2 : 1;
      for (let k = 0; k < cut; k++) take(x, y - k, z);
    });
    // rubble where it fell, moss on what is left standing
    const rubble = ['mossy_cobblestone', 'cobbled_deepslate', 'stone_brick_slab[type=bottom]', 'tuff', 'gravel', 'moss_carpet', 'cracked_stone_bricks', 'deepslate_tile_slab[type=bottom]'];
    for (const [x, , z] of removed) {
      if (rr() > 0.22) continue;
      let y = y0 + 12;
      while (y > y0 && (s.get(x, y - 1, z) === 'air' || !s.get(x, y - 1, z))) y--;
      const under = s.get(x, y - 1, z);
      if (y > y0 && under && !/slab|carpet|stairs|wall|fence|bars|lantern|chain|candle|pot|chest|barrel/.test(under) && (s.get(x, y, z) === 'air' || !s.get(x, y, z))) s.set(x, y, z, rr.pick(rubble));
    }
    s.forEach((x, y, z, st) => {
      if (y < y0 + 3 || !/stone_bricks|deepslate_bricks|tuff_bricks|polished_tuff|cobbled_deepslate/.test(st) || /slab|stairs|wall/.test(st)) return;
      const above = s.get(x, y + 1, z);
      if ((above === 'air' || !above) && H(x, y, z) < 0.35) s.set(x, y + 1, z, 'moss_carpet');
      else if (H(x, y + 3, z) < 0.12) s.set(x, y, z, 'mossy_stone_bricks');
    });
    // what hung from the fallen roof falls with it: lanterns and chains with nothing above, ladders and wall torches
    // whose wall is gone
    const empty = st => !st || st === 'air';
    const BACK = { north: [0, 1], south: [0, -1], east: [-1, 0], west: [1, 0] };
    for (let pass = 0; pass < 6; pass++) s.forEach((x, y, z, st) => {
      if (/lantern\[hanging=true|iron_chain\[axis=y/.test(st) && empty(s.get(x, y + 1, z))) s.set(x, y, z, 'air');
      const f = (st.match(/facing=(\w+)/) || [])[1];
      if (/^(ladder|wall_torch|soul_wall_torch)/.test(st) && f && empty(s.get(x + BACK[f][0], y, z + BACK[f][1]))) s.set(x, y, z, 'air');
    });
  }

  function forgottenSurface(seed, who) {
    const r = rng(seed), W = 49, D = 49, Hh = 22, s = new Struct(W, Hh, D);
    ground(s, W, D, Hh, (x, z) => (H(x, 0, z) < 0.72 ? 'grass_block[snowy=false]' : H(x, 1, z) < 0.5 ? 'coarse_dirt' : 'mossy_cobblestone'));
    buildForgottenSanctuary(s, 24, 0, true, who, r);
    collapse(s, r, 24, 0);
    return K.finish(s, { ground: 0 }).save('forgotten_ruins/surface_' + who.replace('the_', ''));
  }
  function forgottenCrypt(seed, who) {
    const r = rng(seed), W = 49, D = 49, Hh = 22, s = new Struct(W, Hh, D);
    // Buried underground: solid rock shell enclosing the entire intact sanctuary
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) for (let y = 0; y < Hh; y++) {
      s.set(x, y, z, H(x, y, z) < 0.18 ? 'deepslate' : H(x, y, z) < 0.34 ? 'tuff' : 'stone');
    }
    buildForgottenSanctuary(s, 24, 1, false, who, r);
    K.fixChairs(s);
    return s.save('forgotten_ruins/crypt_' + who.replace('the_', ''));
  }

  // ======================================================================================== 4. slime_jail (黏液牢房)
  /**
   * Strict linear progression (+Z entrance -> -Z rear yard so CaveTemplate turns entrance downhill):
   * - Entrance Guardhouse (5x6 interior, h=4) at South (+Z)
   * - Width-3 Central Corridor with pilasters, crossbeams & hanging lanterns
   * - Flanking individual 4x4 cells (4 cells, h=4) + 6x8 Slime Beast Pen (h=6, restrained dark green/slime inside only)
   * - Rear Open-Air Exercise Yard (North) with stone benches, posts, iron-trapdoor drainage grates
   * - NW Corner Watchtower (h=11-12) with continuous wood ladder on solid wall to top lookout deck
   */
  function slimeJail(seed) {
    const r = rng(seed), W = 31, D = 45, Hh = 20, s = new Struct(W, Hh, D);
    ground(s, W, D, Hh, (x, z) => (H(x, 0, z) < 0.65 ? 'grass_block[snowy=false]' : H(x, 1, z) < 0.5 ? 'coarse_dirt' : 'mud'));
    const cx = 14;   // corridor spans x = 13..15 (width 3!)

    const jailWall = (x, y, z) => {
      if (y === 1) return 'cobbled_deepslate';
      return H(x, y, z) < 0.5 ? agedDeep(x, y, z, 0.45) : agedStone(x, y, z, 0.25, 0.35);
    };

    // ---- 1. Entrance Guardhouse (South): 5x6 interior (X=12..16, Z=35..40), walls X=11..17, Z=34..41, height 4 (y=1..4) ----
    const GX0 = 11, GX1 = 17, GZ0 = 34, GZ1 = 41, GH = 4;
    for (let x = GX0; x <= GX1; x++) for (let z = GZ0; z <= GZ1; z++) {
      const edge = x === GX0 || x === GX1 || z === GZ0 || z === GZ1;
      const corner = (x === GX0 || x === GX1) && (z === GZ0 || z === GZ1);
      s.set(x, 0, z, edge ? 'cobbled_deepslate' : 'spruce_planks');
      for (let y = 1; y <= GH; y++) {
        if (!edge) { s.set(x, y, z, 'air'); continue; }
        const win = (y === 2 || y === 3) && ((z === GZ1 && (x === 12 || x === 16)) || ((x === GX0 || x === GX1) && (z === 36 || z === 37)));
        s.set(x, y, z, corner ? 'deepslate_bricks' : win ? 'iron_bars' : jailWall(x, y, z));
      }
      s.set(x, GH + 1, z, edge ? 'deepslate_bricks' : 'spruce_planks');
    }
    // Exterior corner buttresses & front entrance arch (Z = GZ1) + sealed pitched roof joining seamlessly into cellblock wall
    for (const bx of [GX0 - 1, GX1 + 1]) for (let y = 1; y <= GH; y++) s.set(bx, y, GZ1, y === GH ? st('deepslate_brick_stairs', bx < GX0 ? 'east' : 'west', 'top') : 'cobbled_deepslate');
    pitchedRoof(s, GX0, GZ0, GX1, GZ1, GH + 1, {
      axis: 'z', stair: 'deepslate_tile_stairs', block: 'deepslate_tiles', slabBlock: 'deepslate_tile_slab',
      gableMat: jailWall, overhang: 1,
    });
    // South entry doorway (x=14, z=GZ1) + lantern posts + gravel approach path
    placeDoor(s, cx, 1, GZ1, 'north', 'spruce_door', 'left', false);
    s.set(cx, 3, GZ1 + 1, st('deepslate_brick_stairs', 'north', 'top'));
    s.set(cx - 1, 1, GZ1 + 1, 'deepslate_brick_wall').set(cx - 1, 2, GZ1 + 1, 'lantern[hanging=false,waterlogged=false]');
    s.set(cx + 1, 1, GZ1 + 1, 'deepslate_brick_wall').set(cx + 1, 2, GZ1 + 1, 'lantern[hanging=false,waterlogged=false]');
    for (let z = GZ1 + 1; z < D; z++) for (let x = cx - 1; x <= cx + 1; x++) s.set(x, 0, z, H(x, 2, z) < 0.5 ? 'gravel' : 'cobblestone');
    // Guardhouse furnishings: desk, chair, weapon rack, framed keys, loot chest, barrel, hanging lantern
    placeDesk(s, 13, 1, 37, 'east', 'spruce', 'candle');
    s.set(12, 1, 37, st('spruce_stairs', 'east'));
    armorStand(s, 16, 1, 36, 90, { head: 'iron_helmet', chest: 'iron_chestplate', mainhand: 'iron_sword', offhand: 'shield' });
    s.set(16, 1, 37, 'iron_bars').set(16, 2, 37, 'iron_bars');
    itemFrame(s, 16, 2, 38, 'west', 'iron_sword');
    itemFrame(s, 12, 2, 39, 'east', 'tripwire_hook');   // framed jail keys!
    itemFrame(s, 12, 2, 38, 'east', 'iron_ingot');
    s.chest(16, 1, 39, 'west', 'slime_jail');
    s.set(12, 1, 40, 'barrel[facing=up,open=false]');
    hangLantern(s, cx, GH, 37, false);

    // ---- 2. Main Cell Block (Z = 15..34): width-3 central corridor (X=13..15) + 4x4 cells + 6x8 Slime Beast Pen ----
    // Lower cell wing (Z = 24..34): West 2x (4x4 cells), East 2x (4x4 cells), height 4 (y=1..4)
    // Interior West cells: X = 8..11 (width 4), Cell 1 Z=29..32 (4x4), Cell 2 Z=24..27 (4x4); walls at X=7,12 & Z=23,28,33
    // Interior East cells: X = 17..20 (width 4), Cell 3 Z=29..32 (4x4), Cell 4 Z=24..27 (4x4); walls at X=16,21 & Z=23,28,33
    const CX0 = 7, CX1 = 21, CZ0 = 23, CZ1 = 34, CH = 4;
    for (let x = CX0; x <= CX1; x++) for (let z = CZ0; z <= CZ1; z++) {
      const outer = x === CX0 || x === CX1 || z === CZ0 || z === CZ1;
      const corrWall = (x === 12 || x === 16) && z > CZ0 && z < CZ1;
      const midPart = z === 28 && (x < 12 || x > 16);
      s.set(x, 0, z, outer || corrWall ? 'cobbled_deepslate' : (x >= 13 && x <= 15 ? agedStone(x, 0, z, 0.35, 0.2) : agedDeep(x, 0, z, 0.5)));
      for (let y = 1; y <= CH; y++) {
        if (outer) {
          const win = (x === CX0 || x === CX1) && (z === 25 || z === 26 || z === 30 || z === 31) && y === 3;
          s.set(x, y, z, win ? 'iron_bars' : jailWall(x, y, z));
        } else if (midPart) {
          s.set(x, y, z, jailWall(x, y, z));
        } else if (corrWall) {
          const pier = z === 24 || z === 28 || z === 33;
          s.set(x, y, z, pier || y === 4 ? 'deepslate_bricks' : 'iron_bars');
        } else {
          s.set(x, y, z, 'air');
        }
      }
      s.set(x, CH + 1, z, outer ? 'deepslate_bricks' : 'cobbled_deepslate');
    }
    // Exterior articulated buttresses along cellblock East/West facades
    for (const z of [23, 28, 34]) for (const bx of [CX0 - 1, CX1 + 1]) {
      for (let y = 1; y <= CH; y++) s.set(bx, y, z, y === CH ? st('deepslate_brick_stairs', bx < CX0 ? 'east' : 'west', 'top') : 'cobbled_deepslate');
    }
    // Sealed pitched roof over the cell wing (ridge along Z, matching guardhouse axis so junction is 100% airtight!)
    pitchedRoof(s, CX0, CZ0, CX1, CZ1, CH + 1, {
      axis: 'z', stair: 'deepslate_tile_stairs', block: 'deepslate_tiles', slabBlock: 'deepslate_tile_slab',
      gableMat: jailWall, overhang: 1,
    });
    // Ensure guardhouse-to-cellblock doorway (x=13..15, z=GZ0=34, y=1..3) is cleanly open & arched!
    for (let x = 13; x <= 15; x++) for (let y = 1; y <= 3; y++) s.set(x, y, GZ0, 'air');
    s.set(13, 3, GZ0, st('deepslate_brick_stairs', 'west', 'top')).set(15, 3, GZ0, st('deepslate_brick_stairs', 'east', 'top'));
    // Guardhouse roof back gable at z = GZ0 sits cleanly flush against the cellblock south wall (z = CZ1 = 34) - zero gap!

    // Iron doors with buttons on BOTH sides for all 4 cells + cell furnishings (straw bed, cauldron bucket, hanging chains)
    const cells = [
      { x0: 8, x1: 11, z0: 29, z1: 32, doorX: 12, doorZ: 30, doorF: 'east', open: false },
      { x0: 8, x1: 11, z0: 24, z1: 27, doorX: 12, doorZ: 25, doorF: 'east', open: true },
      { x0: 17, x1: 20, z0: 29, z1: 32, doorX: 16, doorZ: 30, doorF: 'west', open: false },
      { x0: 17, x1: 20, z0: 24, z1: 27, doorX: 16, doorZ: 25, doorF: 'west', open: false },
    ];
    for (const cDef of cells) {
      // solid pier next to door at doorZ+1 so buttons attach solidly on both corridor & cell sides
      for (let y = 1; y <= 3; y++) s.set(cDef.doorX, y, cDef.doorZ + 1, 'deepslate_bricks');
      ironDoorWithButtons(s, cDef.doorX, 1, cDef.doorZ, cDef.doorF, 'z', 1, cDef.open);
      // rough straw bed (hay block + spruce slab) against far outer wall
      const bx = cDef.x0 < 12 ? cDef.x0 : cDef.x1;
      s.set(bx, 1, cDef.z1, 'hay_block[axis=x]');
      s.set(bx, 1, cDef.z1 - 1, slab('spruce_slab', 'bottom'));
      // corner iron bucket (cauldron)
      s.set(bx, 1, cDef.z0, H(bx, 1, cDef.z0) < 0.5 ? 'water_cauldron[level=1]' : 'cauldron');
      // hanging iron chains from ceiling
      const mx = Math.floor((cDef.x0 + cDef.x1) / 2), mz = Math.floor((cDef.z0 + cDef.z1) / 2);
      s.set(mx, 4, mz, 'iron_chain[axis=y]').set(mx, 3, mz, 'iron_chain[axis=y]');
      if (H(mx, 2, mz) < 0.5) s.set(cDef.x0 < 12 ? cDef.x0 : cDef.x1, 4, cDef.z0, 'cobweb');
    }

    // ---- 3. North Wing (Z = 14..23): Continued Width-3 Corridor (X=13..15) + 6x8 Slime Beast Pen (East) + Warden Annex (West) ----
    // Slime Beast Pen: 6x8 interior (X = 17..22 width 6, Z = 15..22 length 8, height 6 y=1..6)! Walls X=16..23, Z=14..23
    const PX0 = 16, PX1 = 23, PZ0 = 14, PZ1 = 23, PH = 6;
    for (let x = PX0; x <= PX1; x++) for (let z = PZ0; z <= PZ1; z++) {
      const edge = x === PX0 || x === PX1 || z === PZ0 || z === PZ1;
      const corner = (x === PX0 || x === PX1) && (z === PZ0 || z === PZ1);
      // Restrained dark slime pit ONLY in small central patch (x=19..20, z=17..20)
      const inPit = !edge && x >= 19 && x <= 20 && z >= 17 && z <= 20;
      s.set(x, 0, z, edge ? 'cobbled_deepslate' : inPit ? (H(x, 0, z) < 0.55 ? 'slime_block' : 'mud') : (H(x, 3, z) < 0.35 ? 'mossy_cobblestone' : 'cobbled_deepslate'));
      for (let y = 1; y <= PH; y++) {
        if (!edge) { s.set(x, y, z, 'air'); continue; }
        const obsWin = x === PX0 && z >= 17 && z <= 20 && y >= 2 && y <= 3;   // barred/dark-green-glass observation slit from corridor
        const extBar = (x === PX1 || z === PZ0) && (y === 4 || y === 5) && ((x + z) % 3 === 0);
        s.set(x, y, z, corner ? 'deepslate_bricks' : obsWin ? (z % 2 === 0 ? 'green_stained_glass' : 'iron_bars') : extBar ? 'iron_bars' : jailWall(x, y, z));
      }
      s.set(x, PH + 1, z, edge ? 'deepslate_bricks' : 'deepslate_tiles');
    }
    // Sealed pitched roof over the taller 6x8 Slime Beast Pen (zero gaps!)
    pitchedRoof(s, PX0, PZ0, PX1, PZ1, PH + 1, {
      axis: 'z', stair: 'deepslate_tile_stairs', block: 'deepslate_tiles', slabBlock: 'deepslate_tile_slab',
      gableMat: jailWall, overhang: 1,
    });
    // Heavy iron door from corridor into Slime Beast Pen (at x=16, z=21) with buttons on BOTH sides!
    for (let y = 1; y <= 3; y++) s.set(16, y, 22, 'deepslate_bricks');
    ironDoorWithButtons(s, 16, 1, 21, 'west', 'z', 1, false);
    // Restrained pen interior details: iron chains from ceiling, slime/bone trough, dark green glass corner vat, Slimed Berserker
    for (const [cx2, cz2] of [[18, 16], [21, 16], [21, 21]]) for (let y = 4; y <= 6; y++) s.set(cx2, y, cz2, 'iron_chain[axis=y]');
    s.set(22, 1, 15, 'green_stained_glass').set(22, 2, 15, 'green_stained_glass').set(22, 3, 15, slab('deepslate_brick_slab', 'bottom'));
    s.set(18, 1, 15, 'cauldron').set(22, 1, 22, 'bone_block[axis=y]');
    hangLantern(s, 19, PH, 18, true);
    mob(s, 20, 1, 19, 'slimed_berserker');

    // Continued central corridor (X=12..16, Z=14..23, height 4) + compact West Warden Storage (X=7..12, Z=14..23, interior 4x8 -> divided into 4x4 storage + passage)
    for (let x = 7; x <= 15; x++) for (let z = 14; z <= 23; z++) {
      const outer = x === 7 || z === 14;
      const corrW = x === 12 && z > 14 && z < 23;
      s.set(x, 0, z, outer || corrW ? 'cobbled_deepslate' : agedStone(x, 0, z, 0.35, 0.2));
      for (let y = 1; y <= CH; y++) {
        if (outer) {
          const isExit = z === 14 && x >= 13 && x <= 15 && y <= 3;   // doorway out to rear exercise yard
          s.set(x, y, z, isExit ? 'air' : jailWall(x, y, z));
        } else if (corrW) {
          s.set(x, y, z, z === 18 && y <= 2 ? 'air' : jailWall(x, y, z));
        } else s.set(x, y, z, 'air');
      }
      s.set(x, CH + 1, z, outer ? 'deepslate_bricks' : 'cobbled_deepslate');
    }
    // Sealed roof over west storage & north corridor (abuts cleanly against the taller Slime Pen west wall at x=16!)
    for (let x = 6; x <= 15; x++) for (let z = 13; z <= 23; z++) {
      const rise = Math.min(2, Math.floor((x - 6) / 3));
      const ry = CH + 1 + rise;
      for (let yy = CH + 1; yy < ry; yy++) if (z === 14 || z === 23) s.set(x, yy, z, jailWall(x, yy, z));
      s.set(x, ry, z, (x - 6) % 3 === 0 ? st('deepslate_tile_stairs', 'east') : 'deepslate_tiles');
    }
    // Exterior buttresses on Slime Pen east wall
    for (const z of [14, 18, 23]) for (let y = 1; y <= PH; y++) {
      s.set(PX1 + 1, y, z, y === PH ? st('deepslate_brick_stairs', 'west', 'top') : 'cobbled_deepslate');
    }
    // Open arch from south corridor into north corridor (x=13..15, z=23, y=1..3)
    for (let x = 13; x <= 15; x++) for (let y = 1; y <= 3; y++) s.set(x, y, 23, 'air');
    // Corridor pilasters + overhead beams + hanging lanterns every 4-5 blocks
    for (const bz of [18, 23, 28, 33]) {
      for (let x = 13; x <= 15; x++) s.set(x, CH, bz, 'spruce_log[axis=x]');
      if (bz !== 23) hangLantern(s, cx, CH - 1, bz, false);
    }
    // West storage room furnishings (accessible via spruce door at x=12, z=18)
    placeDoor(s, 12, 1, 18, 'west', 'spruce_door', 'left', false);
    s.set(8, 1, 15, 'barrel[facing=up,open=false]').set(8, 2, 15, 'barrel[facing=up,open=false]').set(9, 1, 15, 'crafting_table');
    s.barrel(8, 1, 21, 'east', 'slime_jail');
    s.set(8, 1, 22, 'hay_block[axis=y]').set(9, 1, 22, 'cauldron');
    hangLantern(s, 9, CH, 18, false);
    // North corridor doorway out to Exercise Yard (arched with spruce door)
    placeDoor(s, cx, 1, 14, 'north', 'spruce_door', 'left', true);
    s.set(13, 3, 14, st('deepslate_brick_stairs', 'west', 'top')).set(15, 3, 14, st('deepslate_brick_stairs', 'east', 'top'));

    // ---- 4. Rear Open-Air Exercise Yard (North: X=6..24, Z=3..14) ----
    for (let x = 6; x <= 24; x++) for (let z = 3; z <= 13; z++) {
      const edge = x === 6 || x === 24 || z === 3;
      s.set(x, 0, z, edge ? 'cobbled_deepslate' : (H(x, 6, z) < 0.55 ? 'gravel' : H(x, 7, z) < 0.65 ? 'coarse_dirt' : 'cobbled_deepslate'));
      if (edge) {
        for (let y = 1; y <= 3; y++) s.set(x, y, z, y === 3 ? 'iron_bars' : jailWall(x, y, z));
        if ((x + z) % 4 === 0) s.set(x, 3, z, 'deepslate_bricks');
      }
    }
    // Drainage grates (iron trapdoors over dark cobbled_deepslate channel at y=0, non-air at y=0!)
    for (let x = 13; x <= 18; x++) {
      s.set(x, 0, 8, 'cobbled_deepslate');
      s.set(x, 1, 8, 'iron_trapdoor[facing=north,half=bottom,open=false,powered=false,waterlogged=false]');
    }
    // Stone benches + wooden tethering/training posts + cauldron + yard lamp post
    for (let x = 17; x <= 20; x++) s.set(x, 1, 5, st('stone_brick_stairs', 'south'));
    for (let x = 17; x <= 20; x++) s.set(x, 1, 11, st('stone_brick_stairs', 'north'));
    for (const [tx, tz] of [[12, 6], [21, 8], [13, 11]]) {
      s.set(tx, 1, tz, 'stripped_spruce_log[axis=y]').set(tx, 2, tz, 'spruce_fence');
    }
    s.set(22, 1, 5, 'water_cauldron[level=2]').set(23, 1, 5, 'barrel[facing=up,open=false]');
    s.set(16, 1, 12, 'deepslate_brick_wall').set(16, 2, 12, 'deepslate_brick_wall').set(16, 3, 12, 'lantern[hanging=false,waterlogged=false]');

    // ---- 5. NW Corner Watchtower (X=4..9, Z=3..8, height 12, continuous wood ladder to top!) ----
    const TX0 = 4, TX1 = 9, TZ0 = 3, TZ1 = 8, TH = 11;
    for (let x = TX0; x <= TX1; x++) for (let z = TZ0; z <= TZ1; z++) {
      const edge = x === TX0 || x === TX1 || z === TZ0 || z === TZ1;
      const corner = (x === TX0 || x === TX1) && (z === TZ0 || z === TZ1);
      s.set(x, 0, z, 'cobbled_deepslate');
      for (let y = 1; y <= TH; y++) {
        if (!edge) {
          if (y === 5 || y === 10) s.set(x, y, z, 'spruce_planks');
          else s.set(x, y, z, 'air');
          continue;
        }
        const slit = (y === 3 || y === 7) && ((x === TX0 || x === TX1) && z === 5 || (z === TZ0 || z === TZ1) && x === 6);
        const lookout = y === TH && !corner && ((x + z) % 2 === 0);
        s.set(x, y, z, corner ? 'deepslate_bricks' : slit ? 'iron_bars' : lookout ? 'air' : jailWall(x, y, z));
      }
    }
    // Overhanging corbelled parapet at y = 10..12 + sealed watchtower roof cap at y = 13..15!
    for (let x = TX0 - 1; x <= TX1 + 1; x++) for (let z = TZ0 - 1; z <= TZ1 + 1; z++) {
      const rim = x === TX0 - 1 || x === TX1 + 1 || z === TZ0 - 1 || z === TZ1 + 1;
      if (!rim) continue;
      if ((x === TX0 - 1 || x === TX1 + 1) && (z === TZ0 - 1 || z === TZ1 + 1)) {
        s.set(x, 10, z, 'deepslate_bricks');
      } else {
        const dir = x === TX0 - 1 ? 'east' : x === TX1 + 1 ? 'west' : z === TZ0 - 1 ? 'south' : 'north';
        s.set(x, 10, z, st('deepslate_brick_stairs', dir, 'top'));
      }
      s.set(x, 11, z, (x + z) % 2 === 0 ? 'deepslate_bricks' : 'deepslate_brick_wall');
    }
    // Shelter posts & hipped roof over top lookout deck (y = 12..15)
    for (const [cx2, cz2] of [[TX0, TZ0], [TX1, TZ0], [TX0, TZ1], [TX1, TZ1]]) {
      s.set(cx2, 12, cz2, 'deepslate_bricks').set(cx2, 13, cz2, 'deepslate_bricks');
    }
    pitchedRoof(s, TX0, TZ0, TX1, TZ1, 13, {
      axis: 'x', stair: 'deepslate_tile_stairs', block: 'deepslate_tiles', slabBlock: 'deepslate_tile_slab',
      gableMat: 'deepslate_bricks', overhang: 1,
    });
    // Doorway from Exercise Yard into Watchtower base (east wall x = TX1 = 9, z = 6)
    s.set(TX1, 1, 6, 'air').set(TX1, 2, 6, 'air');
    placeDoor(s, TX1, 1, 6, 'west', 'spruce_door', 'left', false);
    // Continuous wood ladder on solid north interior wall (x = 5, z = TZ0 + 1 = 4, backed by solid wall at z = TZ0 = 3!) from y=1..10!
    for (let y = 1; y <= 10; y++) {
      s.set(5, y, TZ0, 'deepslate_bricks');   // guarantee solid backing every block
      s.set(5, y, TZ0 + 1, 'ladder[facing=south,waterlogged=false]');
    }
    s.set(5, 11, TZ0 + 1, 'spruce_trapdoor[facing=south,half=bottom,open=false,powered=false,waterlogged=false]');
    // Watchtower lookout furnishings
    s.set(8, 11, 5, 'barrel[facing=up,open=false]');
    s.set(7, 11, 7, 'lantern[hanging=false,waterlogged=false]');
    s.set(6, 6, 6, 'lantern[hanging=false,waterlogged=false]');
    K.windowBoxes(s, { stair: 'mud_brick', plants: ['potted_fern', 'potted_brown_mushroom', 'potted_red_mushroom', 'potted_dead_bush'] });
    return K.finish(s, { ground: 0 }).save('slime_jail/' + seed);
  }

  // ======================================================================================== 5. beetle_grounds (甲虫训练场)
  /**
   * Flat mud-brick & spruce/acacia rural training ground:
   * - Single-story mud-brick cottage (h=4-5) partitioned into Trainer Quarters (5x6) + Feed Store (5x5), overhanging
   *   pitched roof, sealed fireplace chimney & front porch awning
   * - 6 lined-up 4x5 beetle stalls (h=4) under one unified overhanging pitched roof, dirt floors & wood troughs
   * - Fenced oval open-air sand training track with hurdles, armor-stand dummies & waterlogged/cauldron water trough
   */
  function beetleGrounds(seed) {
    const r = rng(seed), W = 55, D = 47, Hh = 16, s = new Struct(W, Hh, D);
    ground(s, W, D, Hh, (x, z) => (H(x, 0, z) < 0.72 ? 'grass_block[snowy=false]' : H(x, 1, z) < 0.5 ? 'coarse_dirt' : 'packed_mud'));

    const mudWall = (x, y, z) => (y === 1 ? 'cut_sandstone' : H(x, y, z) < 0.22 ? 'packed_mud' : 'mud_bricks');

    // ---- 1. Issue #54 (user, 2026-12-20: "the training ground's house can be a thatched hut, like the Kin huts, its
    // shape and contents changed, not a stone house"): a long oval hut (x 4..16, z 4..12) of mud walls on spruce posts
    // under a low golden thatch dome with eaves; a hearth in the middle, the trainer's corner on the west (bed, chest,
    // a hide rug), the feed store heaped on the east (hay, sacks, melons, barrels); a door and a thatched lean-to porch
    // on the courtyard side.
    const HX0 = 4, HX1 = 16, HZ0 = 4, HZ1 = 11, HH = 3;
    {
      const cx = 10, cz = 8, rx = 6.4, rz = 3.6;
      const inEll = (x, z, ax, az) => ((x - cx) / ax) ** 2 + ((z - cz) / az) ** 2 <= 1;
      for (let x = cx - 9; x <= cx + 9; x++) for (let z = cz - 6; z <= cz + 6; z++) {
        if (!inEll(x, z, rx + 0.5, rz + 0.5)) continue;
        s.set(x, 0, z, inEll(x, z, rx - 0.5, rz - 0.5) ? (H(x, 0, z) < 0.3 ? 'coarse_dirt' : 'packed_mud') : 'mud_bricks');
        for (let y = 1; y <= HH; y++) {
          if (inEll(x, z, rx - 0.5, rz - 0.5)) { s.set(x, y, z, 'air'); continue; }
          const a = Math.atan2((z - cz) / rz, (x - cx) / rx), post = Math.abs(Math.sin(a * 4)) < 0.2;
          const win = y === 2 && !post && Math.abs(Math.cos(a)) > 0.3 && Math.abs(Math.cos(a)) < 0.7;
          s.set(x, y, z, post ? 'stripped_spruce_log[axis=y]' : win ? 'spruce_trapdoor[facing=north,half=top,open=true,powered=false,waterlogged=false]' : y === HH ? 'packed_mud' : H(x, y, z) < 0.3 ? 'packed_mud' : 'mud_bricks');
        }
      }
      // the dome, eaves a block beyond the walls
      const ex = rx + 1.5, ez = rz + 1.5;
      for (let x = cx - 9; x <= cx + 9; x++) for (let z = cz - 6; z <= cz + 6; z++) {
        const d2 = ((x - cx) / ex) ** 2 + ((z - cz) / ez) ** 2;
        if (d2 > 1) continue;
        const halves = 1 + Math.round(5 * (1 - d2));
        let y = HH + 1;
        for (let k = 0; k + 2 <= halves; k += 2) s.set(x, y++, z, 'spirecraft:thatch');
        if (halves % 2) s.set(x, y, z, 'spirecraft:thatch_slab[type=bottom]');
      }
      s.forEach((x, y, z, st) => { if (st === 'stripped_spruce_log[axis=y]' && y === HH && (s.get(x, HH + 1, z) || '').includes('thatch')) s.set(x, HH + 1, z, st); });
      s.set(cx, HH + 4, cz, 'spruce_fence').set(cx, HH + 5, cz, 'lightning_rod[facing=up,powered=false,waterlogged=false]');
      // the door (south, to the courtyard) and a porch roof on two posts
      for (let z = cz + 3; z <= cz + 4; z++) for (let y = 1; y <= 2; y++) s.set(cx, y, z, 'air');
      s.set(cx, 0, cz + 3, 'packed_mud').set(cx, 0, cz + 4, 'dirt_path');
      for (const px of [cx - 2, cx + 2]) { s.set(px, 0, cz + 6, 'cut_sandstone'); for (let y = 1; y <= 2; y++) s.set(px, y, cz + 6, 'spruce_fence'); }
      for (let x = cx - 2; x <= cx + 2; x++) for (let z = cz + 5; z <= cz + 6; z++) s.set(x, 3, z, z === cz + 6 ? 'spirecraft:thatch_slab[type=bottom]' : 'spirecraft:thatch_slab[type=top]');
      for (let z = cz + 5; z <= cz + 7; z++) s.set(cx, 0, z, 'dirt_path');
      hangLantern(s, cx + 1, 2, cz + 5, false);
      // the hearth
      s.set(cx, 0, cz, 'cobblestone').set(cx, 1, cz, 'campfire[lit=true,facing=north,signal_fire=false,waterlogged=false]');
      for (const [ox, oz] of [[-1, 0], [1, 0], [0, -1]]) s.set(cx + ox, 1, cz + oz, 'cobblestone_slab[type=bottom]');
      // the trainer's corner (west)
      s.set(5, 1, 7, 'red_bed[facing=west,occupied=false,part=head]').set(6, 1, 7, 'red_bed[facing=west,occupied=false,part=foot]');
      s.chest(5, 1, 9, 'east', 'beetle_grounds');
      s.set(5, 1, 8, 'barrel[facing=up,open=false]').set(5, 2, 8, 'potted_cactus');
      s.set(7, 1, 6, 'spruce_slab[type=top]').set(7, 2, 6, 'candle[candles=2,lit=true,waterlogged=false]').set(8, 1, 6, st('spruce_stairs', 'east'));
      for (let x = 6; x <= 8; x++) s.set(x, 1, 9, 'brown_carpet');
      hangLantern(s, 7, HH, 8, false);
      mob(s, 7, 1, 8, 'frog_trainer');
      // the feed store (east), heaped up
      for (const [x, z, h, b] of [[14, 6, 2, 'hay_block[axis=y]'], [15, 7, 3, 'hay_block[axis=y]'], [14, 7, 2, 'hay_block[axis=y]'], [15, 8, 2, 'hay_block[axis=x]'], [16, 8, 1, 'hay_block[axis=y]'],
        [13, 6, 1, 'brown_wool'], [15, 9, 1, 'brown_wool'], [14, 9, 2, 'barrel[facing=up,open=false]'], [13, 10, 1, 'barrel[facing=up,open=false]'], [12, 10, 1, 'composter[level=5]'], [14, 8, 1, 'melon']]) {
        if (!inEll(x, z, rx - 0.5, rz - 0.5)) continue;
        for (let y = 1; y <= h; y++) s.set(x, y, z, b);
      }
      s.barrel(13, 1, 9, 'north', 'beetle_grounds');
      hangLantern(s, 12, HH, 8, false);
    }

    // ---- 2. 6 Lined-Up Beetle Stalls (NE): X=20..50 (6 x 4 wide + 7 dividers = 31), Z=4..10 (depth 5 interior), height 4 ----
    const SX0 = 20, SX1 = 50, SZ0 = 4, SZ1 = 10, SH = 4;
    for (let x = SX0; x <= SX1; x++) for (let z = SZ0; z <= SZ1 + 1; z++) {
      const back = z === SZ0, side = x === SX0 || x === SX1, walk = z === SZ1 + 1;
      const postX = (x - SX0) % 5 === 0;
      s.set(x, 0, z, walk ? 'packed_mud' : back || side ? 'mud_bricks' : (H(x, 3, z) < 0.55 ? 'coarse_dirt' : 'dirt'));
      for (let y = 1; y <= SH; y++) {
        if (back || side) {
          const isPost = postX && (back || z === SZ1);
          const vent = back && !postX && y === 3 && ((x - SX0) % 5 === 2 || (x - SX0) % 5 === 3);
          s.set(x, y, z, isPost ? 'stripped_spruce_log[axis=y]' : vent ? 'spruce_fence' : mudWall(x, y, z));
        } else if (walk) {
          s.set(x, y, z, postX && y <= SH ? (y === 1 ? 'cut_sandstone' : 'spruce_fence') : 'air');
        } else {
          s.set(x, y, z, 'air');
        }
      }
      if (!walk) s.set(x, SH + 1, z, postX ? 'spruce_log[axis=z]' : 'spruce_planks');
    }
    // Unified overhanging pitched roof covering ALL 6 stalls + front walkway continuously (zero gaps!)
    pitchedRoof(s, SX0, SZ0, SX1, SZ1 + 1, SH + 1, {
      axis: 'x', stair: 'acacia_stairs', block: 'acacia_planks', slabBlock: 'acacia_slab',
      gableMat: (x, y, z) => (y === SH + 1 ? 'cut_sandstone' : 'mud_bricks'), overhang: 1,
    });
    // Interior stall dividers (at SX0 + k*5), front fence gates, dirt floors, wood troughs & hay bedding
    for (let k = 0; k < 6; k++) {
      const xA = SX0 + k * 5;
      // divider wall on left of stalls 1..5
      if (k > 0) {
        for (let z = SZ0 + 1; z <= SZ1; z++) {
          s.set(xA, 1, z, z === SZ1 ? 'stripped_spruce_log[axis=y]' : 'mud_bricks');
          s.set(xA, 2, z, z === SZ1 ? 'stripped_spruce_log[axis=y]' : 'spruce_fence');
          if (z === SZ1) { s.set(xA, 3, z, 'stripped_spruce_log[axis=y]'); s.set(xA, 4, z, 'stripped_spruce_log[axis=y]'); }
        }
      }
      // front gate line at z = SZ1 (xA+1 .. xA+4): fence, gate, gate, fence
      s.set(xA + 1, 1, SZ1, 'spruce_fence');
      s.set(xA + 2, 1, SZ1, 'spruce_fence_gate[facing=south,in_wall=false,open=false,powered=false]');
      s.set(xA + 3, 1, SZ1, 'spruce_fence_gate[facing=south,in_wall=false,open=false,powered=false]');
      s.set(xA + 4, 1, SZ1, 'spruce_fence');
      // wood feeding trough along back wall (stairs + trapdoor ends) + hay & melon
      s.set(xA + 1, 1, SZ0 + 1, st('spruce_stairs', 'north'));
      s.set(xA + 2, 1, SZ0 + 1, st('spruce_stairs', 'north'));
      s.set(xA + 3, 1, SZ0 + 1, 'composter[level=4]');
      s.set(xA + 4, 1, SZ0 + 1, 'hay_block[axis=y]');
      if (k % 2 === 0) s.set(xA + 4, 1, SZ0 + 2, 'melon');
      hangLantern(s, xA + 2, SH, SZ0 + 3, false);
    }
    // Preserve Rhino Beetle x2 in stalls #2 and #5
    mob(s, SX0 + 7, 1, SZ0 + 3, 'rhino_beetle');
    mob(s, SX0 + 22, 1, SZ0 + 3, 'rhino_beetle');

    // ---- Courtyard dirt paths linking cottage awning, beetle stalls & training track ----
    for (let x = 7; x <= 48; x++) for (let z = 13; z <= 16; z++) {
      if (H(x, 4, z) < 0.78) s.set(x, 0, z, H(x, 5, z) < 0.6 ? 'dirt_path' : 'packed_mud');
    }
    for (let z = 14; z <= 19; z++) for (let x = 25; x <= 29; x++) s.set(x, 0, z, 'dirt_path');

    // ---- 3. Fenced Oval Open-Air Training Track (South: X=6..48, Z=19..43) ----
    const acx = 27, acz = 31, rx = 21, rz = 12;
    for (let x = acx - rx - 1; x <= acx + rx + 1; x++) for (let z = acz - rz - 1; z <= acz + rz + 1; z++) {
      const e = Math.hypot((x - acx) / rx, (z - acz) / rz);
      if (e > 1.03) continue;
      if (e > 0.92) {
        // outer oval fence + sandstone corner/cardinal piers
        s.set(x, 0, z, 'smooth_sandstone');
        const northGate = z < acz && Math.abs(x - acx) <= 1;
        const southGate = z > acz && Math.abs(x - acx) <= 1;
        if (northGate || southGate) {
          s.set(x, 1, z, `acacia_fence_gate[facing=${northGate ? 'north' : 'south'},in_wall=false,open=false,powered=false]`);
        } else {
          const pier = (Math.abs(x - acx) === 2 && (z < acz - 9 || z > acz + 9)) || (Math.abs(z - acz) === 0 && Math.abs(x - acx) > 18);
          s.set(x, 1, z, pier ? 'cut_sandstone' : 'acacia_fence');
          if (pier) s.set(x, 2, z, 'spruce_fence').set(x, 3, z, 'lantern[hanging=false,waterlogged=false]');
        }
      } else if (e > 0.62) {
        // 4-block-wide sand running track with occasional packed sand texture
        s.set(x, 0, z, H(x, 7, z) < 0.78 ? 'sand' : H(x, 8, z) < 0.5 ? 'sandstone' : 'coarse_dirt');
      } else if (e > 0.56) {
        // inner sandstone track curb
        s.set(x, 0, z, 'smooth_sandstone');
      } else {
        // grassy central training infield
        s.set(x, 0, z, H(x, 9, z) < 0.7 ? 'grass_block[snowy=false]' : 'coarse_dirt');
      }
    }
    // Hurdles on the sand track (fences + slabs): 4 hurdles at N-W, N-E, S-W, S-E straightaways
    for (const [hx, hz0, hz1] of [[18, 21, 24], [36, 21, 24], [18, 38, 41], [36, 38, 41]]) {
      s.set(hx, 1, hz0, 'spruce_fence');
      for (let z = hz0 + 1; z < hz1; z++) s.set(hx, 1, z, slab('acacia_slab', 'bottom'));
      s.set(hx, 1, hz1, 'spruce_fence');
    }
    // Training targets (hay-backed) + target post in infield
    for (const [dx, dz, yaw] of [[20, 31, 90], [34, 31, 270], [27, 35, 180]]) {
      s.set(dx, 0, dz, 'smooth_sandstone');
      s.set(dx, 1, dz, 'hay_block[axis=y]').set(dx, 2, dz, 'target[power=0]');   // issue #54: targets, not armour-stand dummies
    }
    s.set(27, 1, 27, 'spruce_fence').set(27, 2, 27, 'target[power=0]');
    s.set(23, 1, 29, 'hay_block[axis=y]').set(23, 2, 29, 'hay_block[axis=y]').set(31, 1, 33, 'hay_block[axis=y]');
    // Water trough inside north edge of infield: water_cauldron + enclosed waterlogged stairs (zero water spill!)
    for (let x = 24; x <= 30; x++) s.set(x, 0, 25, 'smooth_sandstone');
    s.set(24, 1, 25, 'cut_sandstone');
    s.set(25, 1, 25, 'water_cauldron[level=3]');
    for (let x = 26; x <= 28; x++) {
      s.set(x, 1, 25, 'spruce_stairs[facing=north,half=bottom,shape=straight,waterlogged=true]');
      s.set(x, 1, 24, 'spruce_trapdoor[facing=north,half=bottom,open=true,powered=false,waterlogged=false]');
    }
    s.set(29, 1, 25, 'water_cauldron[level=3]');
    s.set(30, 1, 25, 'cut_sandstone').set(30, 2, 25, 'spruce_fence').set(30, 3, 25, 'lantern[hanging=false,waterlogged=false]');
    // Preserve 2nd Frog Trainer out on the training field
    mob(s, 27, 1, 31, 'frog_trainer');
    return K.finish(s, { ground: 0 }).save('beetle_grounds/' + seed);
  }

  // ======================================================================================== 6. owl_court (枭之法庭)
  /**
   * Monumental Courthouse in the woods (refactored for #54 + tuned spawning):
   * - Central tall circular domed courtroom (R=9 interior, height 12-14+ under oxidized copper dome with tightly
   *   sealed glass + iron-bar skylight), stepped circular benches, 2nd-floor ring balcony, towering dark-oak judge's
   *   bench (lecterns, candles, chained chandelier), central iron-bar defendant cage
   * - Outer ring corridor (h=5) linking compact partitioned Archives (6x8), Clerk Office (5x6), Detention Room (5x5),
   *   plus symmetric solid 2-wide staircases to 2nd floor
   * - 2-block-thick articulated facade (stone bricks + deepslate + dark oak), sealed gabled columned entrance portico,
   *   and walled garden courtyard with fountain, benches, trimmed hedges & stone lamp posts
   */
  function owlCourt(seed) {
    const r = rng(seed), W = 57, D = 67, Hh = 40, s = new Struct(W, Hh, D);
    ground(s, W, D, Hh, (x, z) => (H(x, 0, z) < 0.78 ? 'grass_block[snowy=false]' : 'podzol'));

    const cx = 28, cz = 24;
    const X0 = 9, X1 = 47, Z0 = 5, Z1 = 43;   // Main courthouse block: 39x39 (2-block-thick outer walls: outer at X0/X1/Z0/Z1, inner at X0+1/X1-1/Z0+1/Z1-1)
    const F2 = 6, ROOF = 12;                 // Floor 1: y=1..5 (h=5), Floor 2 slab: y=6, Floor 2: y=7..11 (h=5), Outer roof: y=12

    const courtStone = (x, y, z) => (H(x, y, z) < 0.2 ? 'cracked_stone_bricks' : 'stone_bricks');
    const courtDeep = (x, y, z) => (H(x, y, z) < 0.2 ? 'polished_deepslate' : 'deepslate_bricks');

    // ---- 1. Main Block Shell with 2-Block-Thick Articulated Facade ----
    for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
      const outerLayer = x === X0 || x === X1 || z === Z0 || z === Z1;
      const innerLayer = !outerLayer && (x === X0 + 1 || x === X1 - 1 || z === Z0 + 1 || z === Z1 - 1);
      const isCorner = (x <= X0 + 1 || x >= X1 - 1) && (z <= Z0 + 1 || z >= Z1 - 1);
      s.set(x, 0, z, outerLayer || innerLayer ? 'deepslate_bricks' : ((x + z) % 2 === 0 ? 'polished_deepslate' : 'stone_bricks'));

      for (let y = 1; y <= ROOF - 1; y++) {
        if (outerLayer) {
          const along = (x === X0 || x === X1) ? (z - Z0) : (x - X0);
          const bay = ((along - 19) % 4 + 4) % 4;   // issue #54: bays counted from the middle of the face, so both ends match
          const pilaster = bay === 0 || isCorner;
          const winBay = bay === 2 && along > 4 && along < 34;
          const f1Win = winBay && y >= 2 && y <= 4;
          const f2Win = winBay && y >= 8 && y <= 10;
          if (y === 1) s.set(x, y, z, 'polished_deepslate');
          else if (y === F2) s.set(x, y, z, 'chiseled_stone_bricks');
          else if (y === ROOF - 1) {
            const outDir = x === X0 ? 'east' : x === X1 ? 'west' : z === Z0 ? 'south' : 'north';
            s.set(x, y, z, pilaster ? 'deepslate_bricks' : st('deepslate_brick_stairs', outDir, 'top'));
          } else if (pilaster) {
            s.set(x, y, z, y === 2 || y === 7 ? 'chiseled_deepslate' : courtDeep(x, y, z));
          } else if (f1Win || f2Win) {
            // recessed Gothic narrow window frame in outer layer (air niche with inverted stair arch at top!)
            const outDir = x === X0 ? 'east' : x === X1 ? 'west' : z === Z0 ? 'south' : 'north';
            if (y === 4 || y === 10) s.set(x, y, z, st('stone_brick_stairs', outDir, 'top'));
            else s.set(x, y, z, 'air');
          } else {
            s.set(x, y, z, courtStone(x, y, z));
          }
        } else if (innerLayer) {
          const along = (x === X0 + 1 || x === X1 - 1) ? (z - Z0) : (x - X0);
          const winBay = ((along - 19) % 4 + 4) % 4 === 2 && along > 4 && along < 34;
          const isWin = winBay && ((y >= 2 && y <= 4) || (y >= 8 && y <= 10));
          s.set(x, y, z, y === F2 ? 'deepslate_bricks' : isWin ? (y === 2 || y === 8 ? 'iron_bars' : 'glass_pane') : courtStone(x, y, z));
        } else {
          s.set(x, y, z, y === F2 ? 'dark_oak_planks' : 'air');
        }
      }
      // Sealed flat roof deck at y = ROOF (12) + crenellated/balustraded stone parapet at y = ROOF + 1 (13)
      s.set(x, ROOF, z, outerLayer ? 'deepslate_bricks' : 'deepslate_tiles');
      if (outerLayer) {
        const along = (x === X0 || x === X1) ? (z - Z0) : (x - X0);
        const bay = ((along - 19) % 4 + 4) % 4;
        s.set(x, ROOF + 1, z, bay === 0 ? 'chiseled_deepslate' : bay === 2 ? 'stone_brick_wall' : 'stone_brick_slab[type=bottom]');
      }
    }

    // ---- 2. Central Circular Domed Courtroom (R_IN=9, Drum wall R_IN..R_OUT=10, height 12-14+ under copper dome) ----
    const R_IN = 9, R_DRUM = 10, DRUM_TOP = 14, DOME_H = 7;
    for (let x = cx - R_DRUM - 1; x <= cx + R_DRUM + 1; x++) for (let z = cz - R_DRUM - 1; z <= cz + R_DRUM + 1; z++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d > R_DRUM + 0.4) continue;
      const isDrum = d > R_IN - 0.1;
      if (!isDrum) {
        // Concentric courtroom pit & gallery floor pattern
        const ring = Math.round(d);
        s.set(x, 0, z, d < 2.5 ? 'chiseled_deepslate' : ring % 2 === 0 ? 'polished_deepslate' : 'stone_bricks');
      } else {
        s.set(x, 0, z, 'deepslate_bricks');
      }
      for (let y = 1; y <= DRUM_TOP; y++) {
        if (isDrum) {
          const ang = Math.atan2(z - cz, x - cx);
          // Clerestory windows above outer roof (y = 13..14) tightly sealed with glass panes
          const clere = y >= 13 && y <= 14 && Math.abs(Math.sin(ang * 8)) > 0.35;
          // 2nd-floor balcony windows/arches into outer corridor handled below; solid drum otherwise
          s.set(x, y, z, y === F2 || y === ROOF ? 'chiseled_deepslate' : clere ? 'light_gray_stained_glass' : courtStone(x, y, z));
        } else {
          // 2nd-floor circular ring balcony at y = F2 (6) around r = 7.4..9.0
          if (y === F2 && d >= 7.2) {
            s.set(x, y, z, 'dark_oak_planks');
          } else if (y === F2 + 1 && d >= 7.0 && d < 8.1) {
            // balcony balustrade (dark_oak_fence + stone_brick_wall piers)
            const pier = Math.abs(x - cx) <= 1 || Math.abs(z - cz) <= 1 || Math.abs(Math.abs(x - cx) - Math.abs(z - cz)) <= 1;
            s.set(x, y, z, pier ? 'stone_brick_wall' : 'dark_oak_fence');
          } else {
            s.set(x, y, z, 'air');
          }
        }
      }
    }
    // Oxidized Copper Dome springing from y = DRUM_TOP + 1 (15) to apex y = 22, with TIGHTLY SEALED skylight!
    sealedDome(s, cx, DRUM_TOP + 1, cz, R_DRUM + 0.3, DOME_H, (x, y, z, dr, k, a) => {
      if (dr <= 2.8 && k >= DOME_H - 1) return 'light_gray_stained_glass';   // tightly sealed glass skylight cap
      if (dr <= 3.5 && k >= DOME_H - 2) return 'oxidized_copper';            // skylight curb collar
      const rib = Math.abs(Math.sin(a * 6)) < 0.16;
      return rib ? 'oxidized_copper' : 'waxed_oxidized_cut_copper';
    });
    // Under-grid of iron bars directly beneath the sealed skylight glass (double-sealed + classical gothic grille!)
    for (let x = cx - 2; x <= cx + 2; x++) for (let z = cz - 2; z <= cz + 2; z++) {
      if (Math.hypot(x - cx, z - cz) <= 2.4) s.set(x, DRUM_TOP + DOME_H, z, 'iron_bars');
    }
    // Drum base cornice collar sealing drum-to-outer-roof seam (y = ROOF + 1)
    for (let x = cx - R_DRUM - 1; x <= cx + R_DRUM + 1; x++) for (let z = cz - R_DRUM - 1; z <= cz + R_DRUM + 1; z++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d > R_DRUM + 0.2 && d <= R_DRUM + 1.15) s.set(x, ROOF + 1, z, 'deepslate_brick_slab[type=bottom]');
    }

    // ---- Courtroom Furnishings: Stepped Circular Benches, Judge's Bench, Defendant Cage, Chandelier ----
    // 2 concentric stepped rings of dark-oak benches (r = 5.4..8.4), leaving 4 cardinal aisles (width 3) & North judge zone clear!
    for (let x = cx - R_IN; x <= cx + R_IN; x++) for (let z = cz - R_IN; z <= cz + R_IN; z++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d < 5.3 || d > R_IN - 0.1) continue;
      if (d > R_IN - 0.5) { if (!(z < cz - 3 && Math.abs(x - cx) <= 4) && !(Math.abs(x - cx) <= 1 || Math.abs(z - cz) <= 1)) s.set(x, 1, z, 'deepslate_bricks').set(x, 2, z, 'polished_deepslate'); continue; }   // the benches' back ledge
      if (z < cz - 3 && Math.abs(x - cx) <= 4) continue;   // clear space for towering Judge's Bench (North)
      const aisle = Math.abs(x - cx) <= 1 || Math.abs(z - cz) <= 1;
      if (aisle) continue;
      const tier = d >= 7.2 ? 2 : 1;
      const faceCenter = Math.abs(x - cx) > Math.abs(z - cz) ? (x > cx ? 'east' : 'west') : (z > cz ? 'south' : 'north');   // the back, away from the court
      if (tier === 2) {
        s.set(x, 1, z, 'deepslate_bricks');
        if (d > 7.7) s.set(x, 2, z, st('dark_oak_stairs', faceCenter));
      } else {
        if (d > 6.1) s.set(x, 1, z, st('dark_oak_stairs', faceCenter));
      }
    }
    // Towering Dark-Oak Judge's Bench (North side of courtroom: X = cx-3..cx+3, Z = cz-8..cz-5)
    for (let x = cx - 3; x <= cx + 3; x++) for (let z = cz - 8; z <= cz - 5; z++) {
      for (let y = 1; y <= 3; y++) s.set(x, y, z, y === 3 ? 'dark_oak_planks' : (z === cz - 5 ? 'deepslate_bricks' : 'stone_bricks'));
    }
    // Lecterns & candles along judge's front desk (y = 4, Z = cz - 5)
    for (let x = cx - 3; x <= cx + 3; x++) {
      if (x === cx - 2 || x === cx || x === cx + 2) s.set(x, 4, cz - 5, 'lectern[facing=north,has_book=false,powered=false]');   // read from the judges' side
      else s.set(x, 4, cz - 5, 'dark_oak_slab[type=bottom]');
    }
    s.set(cx - 3, 5, cz - 5, 'candle[candles=3,lit=true,waterlogged=false]').set(cx + 3, 5, cz - 5, 'candle[candles=3,lit=true,waterlogged=false]');
    // Towering carved dark-oak judge throne & canopy behind bench (y = 4..9, Z = cz - 8)
    s.set(cx, 4, cz - 7, st('dark_oak_stairs', 'north'));   // the judge's seat, back to the canopy
    for (let x = cx - 2; x <= cx + 2; x++) {
      for (let y = 4; y <= 8; y++) {
        if (Math.abs(x - cx) === 2) s.set(x, y, cz - 8, 'dark_oak_log[axis=y]');
        else if (y <= 7) s.set(x, y, cz - 8, x === cx ? 'stripped_dark_oak_log[axis=y]' : 'dark_oak_planks');
      }
      s.set(x, 9, cz - 8, 'dark_oak_slab[type=bottom]');
      s.set(x, 8, cz - 7, st('dark_oak_stairs', 'north', 'top'));
    }
    s.set(cx - 1, 5, cz - 7, 'red_wall_banner[facing=south]').set(cx + 1, 5, cz - 7, 'red_wall_banner[facing=south]');
    // Solid stairs on both sides of the Judge's Bench so survival players can walk up behind it
    stairRun(s, cx - 4, 1, cz - 4, 'north', 3, 'dark_oak_stairs', 'stone_bricks');
    stairRun(s, cx + 4, 1, cz - 4, 'north', 3, 'dark_oak_stairs', 'stone_bricks');
    // Red carpet runner along south aisle
    for (let z = cz + 3; z <= cz + 9; z++) s.set(cx, 1, z, 'red_carpet');
    // Central Iron-Bar Defendant Cage (X = cx-2..cx+2, Z = cz-1..cz+2, height 3) with iron door + buttons on both sides!
    for (let x = cx - 2; x <= cx + 2; x++) for (let z = cz - 1; z <= cz + 2; z++) {
      const edge = x === cx - 2 || x === cx + 2 || z === cz - 1 || z === cz + 2;
      const corner = (x === cx - 2 || x === cx + 2) && (z === cz - 1 || z === cz + 2);
      if (edge) {
        s.set(x, 1, z, corner ? 'deepslate_bricks' : 'iron_bars');
        s.set(x, 2, z, corner ? 'deepslate_bricks' : 'iron_bars');
        s.set(x, 3, z, corner ? 'deepslate_bricks' : 'iron_bars');
        s.set(x, 4, z, corner ? 'lantern[hanging=false,waterlogged=false]' : slab('deepslate_brick_slab', 'bottom'));
      }   // issue #54: open above (no barred lid)
    }
    // South iron door into defendant cage with solid pier & buttons on both sides
    s.set(cx + 1, 1, cz + 2, 'deepslate_bricks').set(cx + 1, 2, cz + 2, 'deepslate_bricks');
    ironDoorWithButtons(s, cx, 1, cz + 2, 'north', 'x', 1, false);
    s.set(cx, 1, cz, st('dark_oak_stairs', 'south'));   // defendant seat inside cage, facing the judges
    // Grand chained chandelier hanging from sealed skylight
    placeChandelier(s, cx, DRUM_TOP + DOME_H - 1, cz, 8, false, 3);
    // Presiding Owl Magistrate #1 on Judge's Bench
    mob(s, cx, 4, cz - 6, 'owl_magistrate', { Rotation: [FLT(0), FLT(0)] });

    // ---- Arched Doorways through Circular Drum (1st floor S, E, W, N + 2nd floor balcony S, E, W, N) ----
    for (const [ux, uz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
      for (let k = -1; k <= 1; k++) for (let t = R_IN - 1; t <= R_DRUM + 1; t++) {
        const x = cx + ux * t + uz * k, z = cz + uz * t + ux * k;
        // 1st floor archway (skip N ground behind judge's podium, open S, E, W cleanly)
        if (!(ux === 0 && uz === -1)) {
          for (let y = 1; y <= 3; y++) s.set(x, y, z, 'air');
          if (k === 0) s.set(x, 4, z, 'air');
        }
        // 2nd floor archway onto the circular ring balcony (ALL 4 directions N, S, E, W!)
        for (let y = F2 + 1; y <= F2 + 3; y++) s.set(x, y, z, 'air');
        if (k === 0) s.set(x, F2 + 4, z, 'air');
      }
    }

    // ---- 3. Outer Ring Corridor + Compact Partitioned Rooms (1st Floor y=1..5) ----
    // 3A. Archives (West wing: 6x8 interior -> X=11..16, Z=20..27; solid partition walls X=17 & Z=19,28)
    for (let z = 19; z <= 28; z++) for (let y = 1; y <= 5; y++) s.set(17, y, z, z === 24 && y <= 3 ? 'air' : courtStone(17, y, z));
    for (let x = 11; x <= 17; x++) for (const z of [19, 28]) for (let y = 1; y <= 5; y++) s.set(x, y, z, courtStone(x, y, z));
    placeDoor(s, 17, 1, 24, 'west', 'dark_oak_door', 'left', false);
    // Archives furnishings: floor-to-ceiling bookshelves (y=1..4) along West, North, South walls + ladders + scroll barrels + reading table + 2 chests
    for (let z = 20; z <= 27; z++) for (let y = 1; y <= 4; y++) {
      if (z === 23 || z === 24) continue;   // leave recessed window clear + chest alcove
      s.set(11, y, z, (z + y) % 2 === 0 ? chiseledShelf('east', z + y) : 'bookshelf');
    }
    for (let x = 12; x <= 16; x++) for (const z of [20, 27]) for (let y = 1; y <= 4; y++) {
      s.set(x, y, z, (x + y) % 2 === 0 ? chiseledShelf(z === 20 ? 'south' : 'north', x + y + 5) : 'bookshelf');
    }
    // Ladders attached solidly to bookshelves at (13, y, 20) & (15, y, 27)
    for (let y = 1; y <= 4; y++) {
      s.set(13, y, 21, 'ladder[facing=south,waterlogged=false]');
      s.set(15, y, 26, 'ladder[facing=north,waterlogged=false]');
    }
    // Scroll barrels, reading desk & loot chests
    s.set(11, 1, 22, 'barrel[facing=east,open=false]').set(11, 2, 22, 'barrel[facing=up,open=false]');
    s.set(14, 1, 23, 'lectern[facing=east,has_book=false,powered=false]').set(14, 1, 24, 'dark_oak_slab[type=top]').set(14, 2, 24, 'candle[candles=2,lit=true,waterlogged=false]');
    s.chest(11, 1, 23, 'east', 'owl_court');
    s.chest(11, 1, 24, 'east', 'owl_court');
    hangLantern(s, 14, 5, 24, false);

    // 3B. Clerk Office (East wing: 5x6 interior -> X=41..45, Z=21..26; solid partition walls X=40 & Z=20,27)
    for (let z = 20; z <= 27; z++) for (let y = 1; y <= 5; y++) s.set(40, y, z, z === 24 && y <= 3 ? 'air' : courtStone(40, y, z));
    for (let x = 40; x <= 45; x++) for (const z of [20, 27]) for (let y = 1; y <= 5; y++) s.set(x, y, z, courtStone(x, y, z));
    placeDoor(s, 40, 1, 24, 'east', 'dark_oak_door', 'left', false);
    // Clerk Office furnishings: dual desks + chairs + quill/book item frames + filing barrels + loot chest
    placeDesk(s, 44, 1, 22, 'west', 'dark_oak', 'candle');
    s.set(43, 1, 22, st('dark_oak_stairs', 'east'));
    placeDesk(s, 44, 1, 25, 'west', 'dark_oak', 'pot');
    s.set(43, 1, 25, st('dark_oak_stairs', 'east'));
    itemFrame(s, 42, 2, 21, 'south', 'feather');          // quill motif!
    itemFrame(s, 44, 2, 21, 'south', 'writable_book');
    itemFrame(s, 42, 2, 26, 'north', 'filled_map');
    s.set(41, 1, 21, 'barrel[facing=south,open=false]').set(41, 2, 21, 'barrel[facing=up,open=false]');
    s.set(45, 1, 26, 'cartography_table');
    s.chest(41, 1, 26, 'north', 'owl_court');
    hangLantern(s, 43, 5, 24, false);

    // 3C. Detention Room (North wing: 5x5 interior -> X=26..30, Z=7..11; solid deepslate partition walls X=25,31 & Z=12)
    for (let x = 25; x <= 31; x++) for (let y = 1; y <= 5; y++) s.set(x, y, 12, x === 28 && y <= 2 ? 'air' : (x === 26 || x === 30) && y === 3 ? 'iron_bars' : 'deepslate_bricks');
    for (let z = 7; z <= 12; z++) for (const x of [25, 31]) for (let y = 1; y <= 5; y++) s.set(x, y, z, 'deepslate_bricks');
    // Iron door into detention room with stone buttons on BOTH sides for full survival walkability!
    ironDoorWithButtons(s, 28, 1, 12, 'north', 'x', 1, false);
    // Detention bench, cauldron, hanging chains, loot barrel
    for (let x = 26; x <= 29; x++) s.set(x, 1, 7, st('dark_oak_stairs', 'north'));   // backs to the wall
    s.set(30, 1, 7, 'cauldron');
    s.set(26, 5, 10, 'iron_chain[axis=y]').set(26, 4, 10, 'iron_chain[axis=y]');
    s.barrel(30, 1, 11, 'up', 'owl_court');
    hangLantern(s, 28, 5, 9, false);

    // ---- 4. Symmetric Solid 2-Wide Staircases to 2nd Floor (SW & SE wings) ----
    // Climbing North from Z=39 -> Z=34 (6 steps, y=1..6), with clean headroom cut through F2=6!
    stairRun(s, 12, 1, 39, 'north', 6, 'dark_oak_stairs', 'stone_bricks', 2);
    stairRun(s, 43, 1, 39, 'north', 6, 'dark_oak_stairs', 'stone_bricks', 2);
    for (let z = 34; z <= 39; z++) {
      for (const x of [12, 13, 43, 44]) {
        s.set(x, F2, z, z === 34 ? st('dark_oak_stairs', 'north') : 'air');
        for (let y = F2 + 1; y <= F2 + 3; y++) s.set(x, y, z, 'air');
      }
      // safety railing beside upper stairwell cutout on 2nd floor
      if (z >= 35) { s.set(14, F2 + 1, z, 'dark_oak_fence'); s.set(42, F2 + 1, z, 'dark_oak_fence'); }
    }

    // ---- Corridor & 2nd-Floor Gallery Furnishings: compact corner annexes + pilasters + beams + carpet runners ----
    // NW compact Evidence & Robing Room (X=11..17, Z=7..14) + NE compact Bailiff Post (X=39..45, Z=7..14) -> zero dead corners!
    for (let x = 11; x <= 17; x++) for (let y = 1; y <= 5; y++) s.set(x, y, 14, x === 14 && y <= 2 ? 'air' : courtStone(x, y, 14));
    for (let z = 7; z <= 14; z++) for (let y = 1; y <= 5; y++) s.set(17, y, z, z === 11 && y <= 2 ? 'air' : courtStone(17, y, z));
    placeDoor(s, 14, 1, 14, 'north', 'dark_oak_door', 'left', false);
    placeDoor(s, 17, 1, 11, 'west', 'dark_oak_door', 'left', false);
    armorStand(s, 12, 1, 8, 135, { head: 'golden_helmet', chest: 'leather_chestplate', legs: 'leather_leggings' });
    s.set(14, 1, 8, 'lectern[facing=south,has_book=false,powered=false]').set(15, 1, 8, 'barrel[facing=up,open=false]').set(15, 2, 8, 'barrel[facing=up,open=false]');
    s.set(12, 1, 12, 'bookshelf').set(12, 2, 12, chiseledShelf('east', 3)).set(11, 1, 10, 'crafting_table');
    hangLantern(s, 14, 5, 10, false);

    for (let x = 39; x <= 45; x++) for (let y = 1; y <= 5; y++) s.set(x, y, 14, x === 42 && y <= 2 ? 'air' : courtStone(x, y, 14));
    for (let z = 7; z <= 14; z++) for (let y = 1; y <= 5; y++) s.set(39, y, z, z === 11 && y <= 2 ? 'air' : courtStone(39, y, z));
    placeDoor(s, 42, 1, 14, 'north', 'dark_oak_door', 'left', false);
    placeDoor(s, 39, 1, 11, 'east', 'dark_oak_door', 'left', false);
    armorStand(s, 44, 1, 8, 225, { head: 'iron_helmet', chest: 'iron_chestplate', mainhand: 'iron_sword', offhand: 'shield' });
    armorStand(s, 42, 1, 8, 180, { head: 'chainmail_helmet', chest: 'chainmail_chestplate', mainhand: 'shield' });
    placeDesk(s, 43, 1, 11, 'west', 'dark_oak', 'candle');
    s.set(41, 1, 11, st('dark_oak_stairs', 'east'));
    s.set(45, 1, 12, 'barrel[facing=up,open=false]').set(45, 1, 13, 'anvil[facing=west]');
    hangLantern(s, 42, 5, 10, false);

    // Ceiling dark-oak beams & carpet runners along 1st-floor ring corridor (breaks up floor expanse)
    for (let x = 15; x <= 41; x++) s.set(x, 1, 38, 'blue_carpet');
    for (let x = 18; x <= 38; x++) s.set(x, 1, 13, 'blue_carpet');
    for (let z = 15; z <= 38; z++) {
      if (z < 19 || z > 28) s.set(18, 1, z, 'blue_carpet');
      if (z < 20 || z > 27) s.set(38, 1, z, 'blue_carpet');
    }
    for (const bx of [18, 24, 32, 38]) {
      for (let z = 35; z <= 41; z++) s.set(bx, 5, z, 'dark_oak_log[axis=z]');
      for (let z = 7; z <= 13; z++) if (bx === 24 || bx === 32) s.set(bx, 5, z, 'dark_oak_log[axis=z]');
    }
    for (const [lx, lz] of [[21, 39], [35, 39], [20, 13], [36, 13], [28, 39]]) {
      hangLantern(s, lx, 5, lz, false);
      hangLantern(s, lx, ROOF - 1, lz, false);
    }
    // 2nd floor outer ring furnishings: upper bookshelves, reading tables, corner columns, carpets, judge's robing table, loot chest
    for (let z = 14; z <= 32; z += 2) {
      s.set(11, F2 + 1, z, 'bookshelf').set(11, F2 + 2, z, chiseledShelf('east', z)).set(11, F2 + 3, z, 'bookshelf');
      s.set(45, F2 + 1, z, 'bookshelf').set(45, F2 + 2, z, chiseledShelf('west', z)).set(45, F2 + 3, z, 'bookshelf');
    }
    for (const [rx, rz, rf] of [[15, 10, 'south'], [41, 10, 'south'], [22, 40, 'north'], [34, 40, 'north']]) {
      s.set(rx, F2 + 1, rz, st('dark_oak_stairs', rf)).set(rx + 1, F2 + 1, rz, st('dark_oak_stairs', rf));
    }
    // 2nd floor corner structural pillars + reading tables & blue carpet ring
    for (const [px, pz] of [[16, 13], [40, 13], [16, 35], [40, 35]]) {
      for (let y = F2 + 1; y <= ROOF - 1; y++) s.set(px, y, pz, y === F2 + 1 || y === ROOF - 1 ? 'chiseled_deepslate' : 'stone_bricks');
    }
    for (const [tx, tz] of [[13, 10], [43, 10], [20, 38], [36, 38]]) {
      s.set(tx, F2 + 1, tz, 'dark_oak_fence').set(tx, F2 + 2, tz, 'dark_oak_pressure_plate[powered=false]');
    }
    for (let x = 18; x <= 38; x++) { s.set(x, F2 + 1, 12, 'blue_carpet'); s.set(x, F2 + 1, 36, 'blue_carpet'); }
    for (let z = 13; z <= 35; z++) { s.set(16, F2 + 1, z, s.get(16, F2 + 1, z) === 'air' ? 'blue_carpet' : s.get(16, F2 + 1, z)); s.set(40, F2 + 1, z, s.get(40, F2 + 1, z) === 'air' ? 'blue_carpet' : s.get(40, F2 + 1, z)); }
    placeDesk(s, 28, F2 + 1, 8, 'south', 'dark_oak', 'candle');
    s.set(28, F2 + 1, 9, st('dark_oak_stairs', 'north'));
    s.chest(25, F2 + 1, 7, 'south', 'owl_court');
    s.set(31, F2 + 1, 7, 'barrel[facing=up,open=false]');
    // Roof architectural detail: 4 corner lantern finials + radial copper/stone roof ribs from drum to corners!
    for (const [fx, fz] of [[X0 + 1, Z0 + 1], [X1 - 1, Z0 + 1], [X0 + 1, Z1 - 1], [X1 - 1, Z1 - 1]]) {
      s.set(fx, ROOF + 1, fz, 'deepslate_bricks').set(fx, ROOF + 2, fz, 'chiseled_stone_bricks').set(fx, ROOF + 3, fz, 'waxed_oxidized_cut_copper_slab[type=bottom]');
    }
    for (let x = X0 + 2; x <= X1 - 2; x++) {
      if (Math.hypot(x - cx, Z0 + 3 - cz) > R_DRUM + 1) s.set(x, ROOF, Z0 + 3, 'waxed_oxidized_cut_copper');
      if (Math.hypot(x - cx, Z1 - 3 - cz) > R_DRUM + 1) s.set(x, ROOF, Z1 - 3, 'waxed_oxidized_cut_copper');
    }
    for (let z = Z0 + 2; z <= Z1 - 2; z++) {
      if (Math.hypot(X0 + 3 - cx, z - cz) > R_DRUM + 1) s.set(X0 + 3, ROOF, z, 'waxed_oxidized_cut_copper');
      if (Math.hypot(X1 - 3 - cx, z - cz) > R_DRUM + 1) s.set(X1 - 3, ROOF, z, 'waxed_oxidized_cut_copper');
    }
    // Banners & foyer benches on 1st floor south vestibule
    for (const bx of [23, 33]) {
      s.set(bx, 1, 40, st('dark_oak_stairs', 'north'));
      s.set(bx + 1, 1, 40, st('dark_oak_stairs', 'north'));
    }
    // ---- Issue #54 (user: "inside the court there is still a ring of rooms standing idle"): the upper floor round the
    // dome becomes the court's offices instead of an empty ring - the judges' chambers along the north side (three
    // rooms behind a wall, doors onto the dome's north arch and the ring), a law library on the west side and the
    // registry on the east (rows of shelves / filing barrels standing out from the wall, a reading desk in each bay),
    // and the jury room on the south side behind a wall, reached through the dome's south arch: one long table with
    // its chairs. The walk round the dome stays open between them.
    {
      const Y = F2 + 1, TOP = ROOF - 1;
      const clearBox = (x0, z0, x1, z1) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = Y; y <= TOP; y++) s.set(x, y, z, 'air'); };
      const wall = (x0, z0, x1, z1) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = Y; y <= TOP; y++) s.set(x, y, z, y === TOP ? 'dark_oak_planks' : courtStone(x, y, z)); };
      // the north chambers: z 7..11, wall at z = 12; cross walls at x = 20 and x = 36
      clearBox(11, 7, 45, 12);
      wall(11, 12, 45, 12); wall(20, 7, 20, 11); wall(36, 7, 36, 11);
      placeDoor(s, 15, Y, 12, 'north', 'dark_oak_door', 'left', false);
      placeDoor(s, 28, Y, 12, 'north', 'dark_oak_door', 'left', false);
      placeDoor(s, 41, Y, 12, 'north', 'dark_oak_door', 'right', false);
      //   west: a judge's lodging - bed, wardrobe, washstand, a robe on its stand
      s.set(12, Y, 8, 'red_bed[facing=north,occupied=false,part=head]').set(12, Y, 9, 'red_bed[facing=north,occupied=false,part=foot]');
      s.set(13, Y, 7, 'barrel[facing=up,open=false]').set(13, Y + 1, 7, 'potted_azure_bluet');
      for (const x of [16, 17]) { s.set(x, Y, 7, 'barrel[facing=south,open=false]'); s.set(x, Y + 1, 7, 'barrel[facing=south,open=false]'); }
      s.set(19, Y, 7, 'water_cauldron[level=3]');
      armorStand(s, 18, Y, 10, 225, { head: 'leather_helmet', chest: 'leather_chestplate' });
      s.set(12, Y, 11, 'red_carpet').set(13, Y, 11, 'red_carpet').set(13, Y, 10, 'red_carpet').set(12, Y, 10, 'red_carpet');
      hangLantern(s, 15, TOP, 9, false);
      //   middle: the chief justice's study (keeps its desk, chest and barrel) - book wall, visitors' chairs, rug
      for (let x = 21; x <= 35; x++) if (x < 24 || x > 32) for (let y = Y; y <= Y + 2; y++) s.set(x, y, 7, (x + y) % 3 === 0 ? chiseledShelf('south', x + y) : 'bookshelf');
      placeDesk(s, 28, Y, 8, 'south', 'dark_oak', 'candle');
      s.set(28, Y, 7, st('dark_oak_stairs', 'north'));                    // the judge's seat behind the desk
      s.chest(25, Y, 7, 'south', 'owl_court');
      s.set(31, Y, 7, 'barrel[facing=up,open=false]');
      s.set(27, Y, 10, st('dark_oak_stairs', 'south')).set(29, Y, 10, st('dark_oak_stairs', 'south'));
      for (let x = 25; x <= 31; x++) for (let z = 9; z <= 11; z++) if (s.get(x, Y, z) === 'air') s.set(x, Y, z, 'blue_carpet');
      s.set(22, Y, 10, 'lectern[facing=east,has_book=false,powered=false]').set(34, Y, 10, 'cartography_table');
      itemFrame(s, 28, Y + 2, 11, 'north', 'filled_map');
      hangLantern(s, 28, TOP, 9, false);
      //   east: the clerks' records - filing barrels to the ceiling, a copying desk
      for (let x = 37; x <= 45; x++) for (let y = Y; y <= Y + 2; y++) if (x !== 41) s.set(x, y, 7, 'barrel[facing=south,open=false]');
      for (let z = 8; z <= 10; z++) for (let y = Y; y <= Y + 2; y++) s.set(45, y, z, 'barrel[facing=west,open=false]');
      placeDesk(s, 40, Y, 10, 'east', 'dark_oak', 'pot');
      s.set(39, Y, 10, st('dark_oak_stairs', 'west'));
      s.barrel(37, Y, 11, 'east', 'owl_court');
      hangLantern(s, 41, TOP, 9, false);
      // the law library (west, x 11..15) and the registry (east, x 41..45): stacks standing out from the wall
      clearBox(11, 14, 15, 33); clearBox(41, 14, 45, 33);
      for (const z of [15, 18, 21, 27, 30]) for (let y = Y; y <= Y + 2; y++) {
        for (let x = 11; x <= 13; x++) s.set(x, y, z, y === Y + 1 ? chiseledShelf(z < 24 ? 'south' : 'north', x + z) : 'bookshelf');
        for (let x = 43; x <= 45; x++) s.set(x, y, z, y === Y + 2 ? 'barrel[facing=up,open=false]' : `barrel[facing=${x === 43 ? 'west' : 'up'},open=false]`);
      }
      for (const z of [16, 19, 28]) {
        placeDesk(s, 12, Y, z + 1, 'north', 'dark_oak', z % 2 ? 'candle' : 'pot');
        s.set(12, Y, z, st('dark_oak_stairs', 'south'));
        s.set(44, Y, z + 1, slab('dark_oak_slab', 'top')).set(43, Y, z + 1, slab('dark_oak_slab', 'top')).set(44, Y + 1, z + 1, 'candle[candles=1,lit=true,waterlogged=false]');
        s.set(44, Y, z, st('dark_oak_stairs', 'south'));
      }
      for (const z of [17, 29]) { hangLantern(s, 13, TOP, z, false); hangLantern(s, 43, TOP, z, false); }
      // the jury room (south, z 37..41, x 15..41), wall at z = 36, door off the dome's south arch
      clearBox(15, 37, 41, 41);
      wall(15, 36, 41, 36);
      placeDoor(s, 28, Y, 36, 'south', 'dark_oak_door', 'left', false);
      for (let x = 20; x <= 36; x++) {
        s.set(x, Y, 39, x === 20 || x === 36 || x % 4 === 0 ? 'dark_oak_planks' : slab('dark_oak_slab', 'top'));
        if (x % 4 === 2) s.set(x, Y + 1, 39, 'candle[candles=2,lit=true,waterlogged=false]');
        if (x > 20 && x < 36 && x !== 28) { s.set(x, Y, 38, st('dark_oak_stairs', 'north')); s.set(x, Y, 40, st('dark_oak_stairs', 'south')); }
      }
      s.set(19, Y, 39, st('dark_oak_stairs', 'west')).set(37, Y, 39, st('dark_oak_stairs', 'east'));   // the foreman's seats at the ends
      for (let x = 16; x <= 40; x += 6) K.banner(s, x, Y + 3, 41, 'blue', 'north');
      for (const x of [22, 28, 34]) hangLantern(s, x, TOP, 39, false);
      s.set(16, Y, 37, 'barrel[facing=up,open=false]').set(40, Y, 37, 'barrel[facing=up,open=false]');
    }

    // ---- Issue #54 (user, 2026-12-20: "make the court's lower block one storey taller, so the pointed roof need not
    // run on"): a third storey. Everything from the roof up - deck, parapet, finials, the drum's top and the dome - is
    // lifted by one storey; the gap is filled with the façade's upper-storey courses (windows, pilasters, the string
    // course), a solid band of drum, and a floor. The portico's pediment now stands against the taller wall.
    const UP = 6, F3 = ROOF, ROOF3 = ROOF + UP;
    {
      const inBlock = (x, z) => x >= X0 && x <= X1 && z >= Z0 && z <= Z1;
      const inDrumArea = (x, z) => Math.hypot(x - cx, z - cz) <= R_DRUM + 1.3;
      const lift = [];
      // the chandelier under the skylight goes up whole (its arms hang a little below the old roof line)
      s.forEach((x, y, z, st, nbt) => { if ((y >= ROOF || (y >= ROOF - 3 && Math.hypot(x - cx, z - cz) <= 3.6)) && (inBlock(x, z) || inDrumArea(x, z))) lift.push([x, y, z, st, nbt]); });
      lift.sort((p, q) => q[1] - p[1]);
      for (const [x, y, z, st, nbt] of lift) { s.set(x, y + UP, z, st, nbt); s.set(x, y, z, 'air'); }
      for (let x = cx - 4; x <= cx + 4; x++) for (let z = cz - 4; z <= cz + 4; z++) for (let y = ROOF - 3; y < ROOF; y++) if (/iron_chain/.test(s.get(x, ROOF3 - 3, z) || '')) s.set(x, y, z, 'iron_chain[axis=y]');
      for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
        const shell = x <= X0 + 1 || x >= X1 - 1 || z <= Z0 + 1 || z >= Z1 - 1;
        const d = Math.hypot(x - cx, z - cz);
        for (let y = ROOF; y < ROOF3; y++) {
          if (shell) { s.set(x, y, z, s.get(x, y - UP, z) || courtStone(x, y, z)); continue; }
          if (d <= R_DRUM + 0.4 && d > R_IN - 0.1) { s.set(x, y, z, y === ROOF ? 'chiseled_deepslate' : courtStone(x, y, z)); continue; }
          if (d <= R_IN - 0.1) {   // the courtroom simply grows taller; its chandelier chain grows with it
            s.set(x, y, z, /iron_chain/.test(s.get(x, ROOF3, z) || '') ? 'iron_chain[axis=y]' : 'air');
            continue;
          }
          s.set(x, y, z, y === ROOF ? 'dark_oak_planks' : 'air');
        }
      }
      // F2 -> F3: two flights in the north corners of the ring, climbing north (z 19 -> 14) onto the third floor
      for (const fx of [17, 38]) {
        stairRun(s, fx, F2 + 1, 19, 'north', 6, 'dark_oak_stairs', 'stone_bricks', 2);
        for (let x = fx; x <= fx + 1; x++) {
          for (let k = 0; k < 6; k++) for (let y = F2 + 2 + k; y <= Math.min(F3 + 3, F2 + 4 + k); y++) s.set(x, y, 19 - k, 'air');
          for (let y = F2 + 1; y <= F2 + 3; y++) s.set(x, y, 20, 'air');
          for (let z = 15; z <= 18; z++) s.set(x, F3 + 1, z, z === 18 ? 'dark_oak_fence' : 'air');
          s.set(x, F3, 13, 'dark_oak_planks');
        }
        const rx = fx === 17 ? fx + 2 : fx - 1;
        for (let z = 15; z <= 18; z++) s.set(rx, F3 + 1, z, 'dark_oak_fence');
      }
      // the third floor: the magistrates' council chamber (north), the hall of verdicts (south), a scriptorium (west)
      // and the owls' curio room (east), each behind its own wall, round a carpeted walk about the drum
      const Y = F3 + 1, TOP = ROOF3 - 1;
      const wall = (x0, z0, x1, z1) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = Y; y <= TOP; y++) s.set(x, y, z, y === TOP ? 'dark_oak_planks' : courtStone(x, y, z)); };
      wall(11, 12, 45, 12); wall(15, 36, 41, 36); wall(16, 13, 16, 35); wall(40, 13, 40, 35);
      for (let y = Y; y <= Y + 1; y++) for (let z = 13; z <= 19; z++) for (const x of [16, 40]) if (z <= 13) s.set(x, y, z, courtStone(x, y, z));
      placeDoor(s, 28, Y, 12, 'north', 'dark_oak_door', 'left', false);
      placeDoor(s, 28, Y, 36, 'south', 'dark_oak_door', 'left', false);
      placeDoor(s, 16, Y, 24, 'west', 'dark_oak_door', 'left', false);
      placeDoor(s, 40, Y, 24, 'east', 'dark_oak_door', 'left', false);
      //   council chamber: a long table down the middle, chairs both sides, the presiding seat at the west end
      for (let x = 15; x <= 41; x++) {
        s.set(x, Y, 9, x === 15 || x === 41 || x % 5 === 0 ? 'dark_oak_planks' : slab('dark_oak_slab', 'top'));
        if (x % 5 === 2) s.set(x, Y + 1, 9, 'candle[candles=3,lit=true,waterlogged=false]');
        if (x > 15 && x < 41 && x % 5 !== 0) { s.set(x, Y, 8, st('dark_oak_stairs', 'north')); s.set(x, Y, 10, st('dark_oak_stairs', 'south')); }
      }
      s.set(14, Y, 9, st('dark_oak_stairs', 'west')).set(42, Y, 9, st('dark_oak_stairs', 'east'));
      for (let x = 14; x <= 42; x += 7) K.banner(s, x, Y + 3, 7, 'blue', 'south');
      for (const x of [18, 28, 38]) hangLantern(s, x, TOP, 9, false);
      s.set(11, Y, 7, 'barrel[facing=up,open=false]').set(45, Y, 7, 'barrel[facing=up,open=false]').set(11, Y, 11, 'potted_fern').set(45, Y, 11, 'potted_fern');
      //   hall of verdicts: shelves in bays along the south wall, a lectern before each bay
      for (let x = 16; x <= 40; x++) for (let y = Y; y <= Y + 3; y++) if (x % 4 !== 0) s.set(x, y, 41, (x + y) % 3 === 0 ? chiseledShelf('north', x + y) : 'bookshelf');
      for (let x = 18; x <= 38; x += 4) s.set(x, Y, 39, 'lectern[facing=south,has_book=false,powered=false]');
      for (let x = 16; x <= 40; x += 4) s.set(x, Y, 41, 'barrel[facing=north,open=false]').set(x, Y + 1, 41, 'potted_azure_bluet');
      s.chest(28, Y, 41, 'north', 'owl_court');
      for (const x of [20, 28, 36]) hangLantern(s, x, TOP, 39, false);
      //   scriptorium (west): copying desks under the windows, shelves between them
      for (const z of [15, 19, 29, 33]) { placeDesk(s, 12, Y, z, 'east', 'dark_oak', z % 2 ? 'candle' : 'pot'); s.set(13, Y, z, st('dark_oak_stairs', 'west')); }
      for (const z of [17, 21, 27, 31]) for (let y = Y; y <= Y + 2; y++) s.set(11, y, z, y === Y + 1 ? chiseledShelf('east', z) : 'bookshelf');
      s.set(11, Y, 24, 'cartography_table').set(11, Y, 25, 'barrel[facing=east,open=false]');
      for (const z of [17, 31]) hangLantern(s, 13, TOP, z, false);
      //   curio room (east): display plinths with the court's curiosities, cases of decorated pots
      for (const z of [15, 19, 29, 33]) {
        s.set(44, Y, z, 'chiseled_stone_bricks').set(44, Y + 1, z, z % 2 ? 'decorated_pot[facing=west,cracked=false,waterlogged=false]' : 'light_gray_stained_glass');
        s.set(45, Y, z, 'polished_deepslate');
      }
      for (const z of [17, 31]) { s.set(45, Y, z, 'bookshelf'); itemFrame(s, 44, Y + 1, z, 'west', z === 17 ? 'spyglass' : 'clock'); }
      s.set(45, Y, 24, 'barrel[facing=west,open=false]').set(45, Y + 1, 24, 'lantern[hanging=false,waterlogged=false]');
      s.barrel(45, Y, 25, 'west', 'owl_court');
      for (const z of [17, 31]) hangLantern(s, 43, TOP, z, false);
      //   the walk round the drum
      for (let x = 17; x <= 39; x++) for (const z of [13, 35]) if (s.get(x, Y, z) === 'air') s.set(x, Y, z, 'blue_carpet');
      for (let z = 20; z <= 35; z++) for (const x of [17, 39]) if (s.get(x, Y, z) === 'air') s.set(x, Y, z, 'blue_carpet');
    }


    // ---- Issue #54 (user, 2026-12-20: "make the round room of the court's upper two storeys bigger and give more of it
    // to the audience - and many of the seats face the wrong way; the top storey can be all audience, the corners
    // between circle and square filled with columns or bookshelves, and the dome above can grow with it").
    //   Storey 2 (floor y 6): the rotunda grows from 9 to 11.6 round, three tiers of seats round the open well over
    //   the court (aisles at the cardinals and diagonals), eight arches out to the rooms.
    //   Storey 3 (floor y 12): one round gallery 16 across - five tiers of seats rising outward from the rail (their backs
    //   are bookcases), a promenade behind, sixteen columns under the new drum, bookcases filling the corners with a
    //   reading niche in each. The stairs up to it now run in the library and the registry.
    //   The drum (16.8 round) and its copper dome rise from the roof over the whole gallery.
    {
      const Y2 = F2, Y3 = F3, RW = 11.2;
      const outward = (dx, dz) => (Math.abs(dx) >= Math.abs(dz) ? (dx > 0 ? 'east' : 'west') : (dz > 0 ? 'south' : 'north'));
      const dOf = (x, z) => Math.hypot(x - cx, z - cz);
      const aisle = (x, z) => Math.abs(x - cx) <= 1 || Math.abs(z - cz) <= 1 || Math.abs(Math.abs(x - cx) - Math.abs(z - cz)) <= 1;
      const ring = (r1, fn) => { for (let x = cx - Math.ceil(r1) - 1; x <= cx + Math.ceil(r1) + 1; x++) for (let z = cz - Math.ceil(r1) - 1; z <= cz + Math.ceil(r1) + 1; z++) { const d = dOf(x, z); if (d <= r1) fn(x, z, d); } };
      // the old flights to storey 3 (north corners of the ring) go
      for (const fx of [17, 38]) for (let x = fx; x <= fx + 2; x++) for (let z = 13; z <= 20; z++) {
        for (let y = Y2 + 1; y < Y3; y++) s.set(x, y, z, 'air');
        s.set(x, Y3, z, 'dark_oak_planks');
      }
      // everything above storey 3's floor inside the shell, and the old drum and dome over it, is rebuilt
      for (let x = X0 + 2; x <= X1 - 2; x++) for (let z = Z0 + 2; z <= Z1 - 2; z++) for (let y = Y3 + 1; y < ROOF3; y++) s.set(x, y, z, 'air');
      for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) if (dOf(x, z) <= 18.3) for (let y = ROOF3; y < Hh; y++) s.set(x, y, z, 'air');
      for (let x = X0 + 1; x <= X1 - 1; x++) for (let z = Z0 + 1; z <= Z1 - 1; z++) if (dOf(x, z) <= 18.3) s.set(x, ROOF3, z, 'deepslate_tiles');

      // -- storey 2
      ring(RW + 1.05, (x, z, d) => {
        for (let y = Y2 + 1; y < Y3; y++) s.set(x, y, z, 'air');
        const oldDrumTop = d > R_IN - 0.1 && d <= R_DRUM + 0.4;
        s.set(x, Y2, z, d < 6.6 ? 'air' : oldDrumTop ? 'chiseled_deepslate' : Math.round(d) % 3 === 0 ? 'stripped_dark_oak_log[axis=y]' : 'dark_oak_planks');
        s.set(x, Y3, z, d < 6.6 ? 'air' : 'dark_oak_planks');
        if (d > RW) {   // the drum wall, eight arches
          const a = Math.atan2(z - cz, x - cx), card = Math.abs(x - cx) <= 1 || Math.abs(z - cz) <= 1;
          const diag = Math.abs(Math.abs(x - cx) - Math.abs(z - cz)) <= 1;
          for (let y = Y2 + 1; y < Y3; y++) {
            const arch = (card || diag) && (y <= Y2 + 3 || (y === Y2 + 4 && (Math.abs(x - cx) === 0 || Math.abs(z - cz) === 0 || Math.abs(x - cx) === Math.abs(z - cz))));
            s.set(x, y, z, arch ? 'air' : y === Y3 - 1 ? 'chiseled_stone_bricks' : Math.abs(Math.sin(a * 8)) < 0.12 ? 'polished_deepslate' : courtStone(x, y, z));
          }
          return;
        }
        if (d < 6.6) return;
        if (d < 7.6) { s.set(x, Y2 + 1, z, aisle(x, z) && (Math.abs(x - cx) <= 0 || Math.abs(z - cz) <= 0) ? 'stone_brick_wall' : 'dark_oak_fence'); return; }
        if (aisle(x, z)) return;
        if (d >= 10.6) { for (let y = Y2 + 1; y <= Y2 + 3; y++) s.set(x, y, z, 'dark_oak_planks'); s.set(x, Y2 + 4, z, 'dark_oak_fence'); return; }   // the back row: level with the top seats, a rail on it
        const tier = d < 8.6 ? 0 : d < 9.6 ? 1 : 2;
        for (let k = 0; k < tier; k++) s.set(x, Y2 + 1 + k, z, 'dark_oak_planks');
        s.set(x, Y2 + 1 + tier, z, st('dark_oak_stairs', outward(x - cx, z - cz)));
      });
      for (let i = 0; i < 8; i++) {   // lamps over the walk behind the seats
        const a = (i + 0.5) * Math.PI / 4, x = Math.round(cx + Math.cos(a) * 11), z = Math.round(cz + Math.sin(a) * 11);
        hangLantern(s, x, Y3 - 1, z, false);
      }

      // -- storey 3: floor, rail, five tiers, promenade, colonnade, corner bookcases
      const RC = 15.6, RD = 16.8;
      for (let x = X0 + 2; x <= X1 - 2; x++) for (let z = Z0 + 2; z <= Z1 - 2; z++) {
        const d = dOf(x, z), dx = x - cx, dz = z - cz;
        if (d < 6.6) { s.set(x, Y3, z, 'air'); continue; }
        s.set(x, Y3, z, Math.abs(d - 14) < 0.6 ? 'stripped_dark_oak_log[axis=y]' : 'dark_oak_planks');
        if (d < 7.6) { s.set(x, Y3 + 1, z, (dx === 0 || dz === 0 || Math.abs(dx) === Math.abs(dz)) ? 'stone_brick_wall' : 'dark_oak_fence'); continue; }
        if (d < 12.6) {
          if (aisle(x, z)) { s.set(x, Y3 + 1, z, 'blue_carpet'); continue; }
          const tier = Math.min(4, Math.floor(d - 7.6));
          if (tier === 4) {   // the back row: bookcases facing the promenade, a rail on top
            for (let k = 0; k < 4; k++) s.set(x, Y3 + 1 + k, z, H(x, k, z) < 0.3 ? chiseledShelf(outward(dx, dz), x + z + k) : 'bookshelf');
            s.set(x, Y3 + 5, z, 'dark_oak_fence');
            continue;
          }
          for (let k = 0; k < tier; k++) s.set(x, Y3 + 1 + k, z, d >= 11.6 ? (H(x, k, z) < 0.3 ? chiseledShelf(outward(dx, dz), x + z + k) : 'bookshelf') : 'dark_oak_planks');
          s.set(x, Y3 + 1 + tier, z, st('dark_oak_stairs', outward(dx, dz)));
          continue;
        }
        if (d < RC) { if (Math.abs(d - 14) < 0.6 && !aisle(x, z)) s.set(x, Y3 + 1, z, 'blue_carpet'); continue; }
        if (d < RD) continue;   // the colonnade line (columns below)
        // the corners: bookcases to the ceiling; a reading niche runs in along each diagonal
        const niche = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && d < 22.8;
        for (let y = Y3 + 1; y < ROOF3; y++) {
          if (niche) { s.set(x, y, z, y === ROOF3 - 1 ? 'dark_oak_planks' : 'air'); continue; }
          s.set(x, y, z, y === ROOF3 - 1 ? 'dark_oak_planks' : (x + y * 3 + z) % 5 === 0 ? chiseledShelf(outward(-dx, -dz), x * 3 + y + z) : 'bookshelf');
        }
      }
      for (let i = 0; i < 16; i++) {   // sixteen columns under the drum
        const a = (i + 0.5) * Math.PI / 8, x = Math.round(cx + Math.cos(a) * 16.2), z = Math.round(cz + Math.sin(a) * 16.2);
        for (let y = Y3 + 1; y < ROOF3; y++) s.set(x, y, z, y === Y3 + 1 || y === ROOF3 - 1 ? 'chiseled_stone_bricks' : 'polished_deepslate');
        const lx = Math.round(cx + Math.cos(a) * 15), lz = Math.round(cz + Math.sin(a) * 15);
        s.set(lx, ROOF3, lz, 'chiseled_stone_bricks');
        hangLantern(s, lx, ROOF3 - 1, lz, false);
      }
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {   // the niches' ends: a desk, a chest or barrels, a lamp
        const ex = cx + sx * 15, ez = cz + sz * 15, f = outward(-sx, 0);   // f: towards the gallery
        s.set(ex, Y3 + 1, ez, st('dark_oak_stairs', opp(f), 'top')).set(ex, Y3 + 2, ez, 'candle[candles=3,lit=true,waterlogged=false]');
        s.set(ex - sx, Y3 + 1, ez, st('dark_oak_stairs', f));
        if (sz < 0) s.chest(ex + sx, Y3 + 1, ez, f, 'owl_court'); else s.set(ex + sx, Y3 + 1, ez, 'barrel[facing=up,open=false]').set(ex + sx, Y3 + 2, ez, 'barrel[facing=up,open=false]');
        s.set(ex, Y3 + 1, ez + sz, 'bookshelf');
        hangLantern(s, ex, ROOF3 - 2, ez, false);
      }
      // stairs from storey 2: in the library (west) and the registry (east), climbing north onto the promenade
      for (const x0 of [14, 41]) {
        stairRun(s, x0, Y2 + 1, 33, 'north', 6, 'dark_oak_stairs', 'stone_bricks', 2);
        for (let x = x0; x <= x0 + 1; x++) {
          for (let k = 0; k < 6; k++) for (let y = Y2 + 2 + k; y <= Y2 + 4 + k; y++) s.set(x, y, 33 - k, 'air');
          for (let z = 26; z <= 28; z++) for (let y = Y3 + 1; y <= Y3 + 3; y++) s.set(x, y, z, 'air');
          s.set(x, Y3 + 1, 34, 'dark_oak_fence');
          for (let y = Y2 + 1; y <= Y2 + 3; y++) s.set(x, y, 34, 'air');
        }
        for (let z = 29; z <= 33; z++) {
          const rx = x0 === 14 ? 16 : 40, ox = x0 === 14 ? 13 : 43;
          s.set(rx, Y3 + 1, z, 'dark_oak_fence');
          if (s.get(ox, Y3 + 1, z) === 'air') s.set(ox, Y3 + 1, z, 'dark_oak_fence');
        }
      }

      // -- the drum and dome over the gallery
      for (let x = cx - 19; x <= cx + 19; x++) for (let z = cz - 19; z <= cz + 19; z++) {
        const d = dOf(x, z), a = Math.atan2(z - cz, x - cx);
        if (d <= RC) { const keep = s.get(x, ROOF3, z) === 'chiseled_stone_bricks'; for (let y = ROOF3; y <= ROOF3 + 3; y++) s.set(x, y, z, 'air'); if (d > 14.6 || keep) s.set(x, ROOF3, z, 'chiseled_stone_bricks'); continue; }
        if (d <= RD) {
          for (let y = ROOF3; y <= ROOF3 + 3; y++) {
            const clere = (y === ROOF3 + 1 || y === ROOF3 + 2) && Math.abs(Math.sin(a * 8)) > 0.4;
            s.set(x, y, z, y === ROOF3 ? 'chiseled_deepslate' : clere ? 'light_gray_stained_glass' : Math.abs(Math.sin(a * 8)) < 0.12 ? 'polished_deepslate' : courtStone(x, y, z));
          }
        } else if (d <= RD + 1.05) {
          s.set(x, ROOF3 + 1, z, 'deepslate_brick_slab[type=bottom]');
          s.set(x, ROOF3 + 3, z, st('deepslate_brick_stairs', outward(-(x - cx), -(z - cz)), 'top'));
        }
      }
      const DY = ROOF3 + 4, DH = 11;
      sealedDome(s, cx, DY, cz, RD, DH, (x, y, z, dr, k, a) => {
        if (dr <= 2.8 && k >= DH - 1) return 'light_gray_stained_glass';
        if (dr <= 3.6 && k >= DH - 2) return 'oxidized_copper';
        const rib = Math.abs(Math.sin(a * 8)) < 0.14;
        const light = !rib && k >= 3 && k <= 6 && Math.abs(Math.sin(a * 8)) > 0.8;
        return rib ? 'oxidized_copper' : light ? 'light_gray_stained_glass' : 'waxed_oxidized_cut_copper';
      });
      // a lantern cupola on the crown
      const CY = DY + DH;
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
        const c = Math.abs(dx) === 1 && Math.abs(dz) === 1;
        s.set(cx + dx, CY + 1, cz + dz, c ? 'oxidized_copper' : 'air');
        s.set(cx + dx, CY + 2, cz + dz, c ? 'oxidized_copper' : 'air');
        s.set(cx + dx, CY + 3, cz + dz, c ? 'waxed_oxidized_cut_copper_slab[type=bottom]' : 'waxed_oxidized_cut_copper');
      }
      s.set(cx, CY + 1, cz, 'lantern[hanging=false,waterlogged=false]');
      s.set(cx, CY + 4, cz, 'lightning_rod[facing=up,powered=false,waterlogged=false]');
      placeChandelier(s, cx, CY - 1, cz, 10, false, 3);
      // the roof deck round the drum: copper ribs out to the corners, corner finials
      for (let k = 18; k <= 26; k++) for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const x = cx + sx * Math.round(k * 0.7071), z = cz + sz * Math.round(k * 0.7071);
        if (x > X0 + 1 && x < X1 - 1 && z > Z0 + 1 && z < Z1 - 1 && dOf(x, z) > RD + 1.1) s.set(x, ROOF3, z, 'waxed_oxidized_cut_copper');
      }
    }

    // Preserve Owl Magistrate #2 (2nd floor balcony/gallery) & Living Shield x2 (1st floor vestibule)
    mob(s, 14, F2 + 1, 24, 'owl_magistrate');
    mob(s, 24, 1, 37, 'living_shield');
    mob(s, 32, 1, 37, 'living_shield');

    // ---- 5. South Main Entrance + Gabled Columned Portico (100% sealed roof & pediment!) ----
    // Grand entrance archway through 2-block-thick South wall (X = 27..29, Z = 42..43, height 4)
    for (let x = cx - 1; x <= cx + 1; x++) for (let z = Z1 - 1; z <= Z1; z++) for (let y = 1; y <= 4; y++) s.set(x, y, z, 'air');
    s.set(cx - 1, 4, Z1, st('deepslate_brick_stairs', 'west', 'top')).set(cx + 1, 4, Z1, st('deepslate_brick_stairs', 'east', 'top'));
    placeDoor(s, cx - 1, 1, Z1 - 1, 'north', 'dark_oak_door', 'left', true);
    placeDoor(s, cx + 1, 1, Z1 - 1, 'north', 'dark_oak_door', 'right', true);

    // Portico deck (X = 21..35, Z = 44..49), 6 fluted columns at Z = 48, height 7 (y = 1..7), entablature y = 8
    const PX0 = 21, PX1 = 35, PZ0 = Z1, PZ1 = 49, PH = 7;
    for (let x = PX0; x <= PX1; x++) for (let z = Z1 + 1; z <= PZ1; z++) {
      s.set(x, 0, z, 'polished_deepslate');
      const isCol = z === 48 && (x === 21 || x === 24 || x === 26 || x === 30 || x === 32 || x === 35);
      for (let y = 1; y <= PH; y++) {
        s.set(x, y, z, isCol ? (y === 1 || y === PH ? 'chiseled_stone_bricks' : 'stone_bricks') : 'air');
      }
      s.set(x, PH + 1, z, z === PZ1 || x === PX0 || x === PX1 ? 'chiseled_deepslate' : 'stone_bricks');
    }
    // Sealed oxidized copper gabled pediment roof spanning Z = Z1 (43, flush into South facade!) to Z = PZ1 (49)
    pitchedRoof(s, PX0, PZ0, PX1, PZ1, PH + 2, {
      axis: 'z', stair: 'waxed_oxidized_cut_copper_stairs', block: 'oxidized_copper', slabBlock: 'waxed_oxidized_cut_copper_slab',
      gableMat: (x, y, z) => (Math.abs(x - cx) <= 1 && y === PH + 4 ? 'chiseled_deepslate' : courtStone(x, y, z)), overhang: 1,
    });
    // Ensure front pediment gable at z = PZ1 is solid and porch lanterns hang cleanly
    hangLantern(s, cx - 3, PH, 46, false);
    hangLantern(s, cx + 3, PH, 46, false);
    // Wide approach stairs south of portico (Z = 50)
    for (let x = PX0 + 1; x <= PX1 - 1; x++) s.set(x, 0, 50, 'polished_deepslate');

    // ---- 6. Walled Garden Courtyard (South: X=9..47, Z=50..64) ----
    const GY0 = 50, GY1 = 63, FCZ = 57;
    for (let x = X0; x <= X1; x++) for (let z = GY0; z <= GY1; z++) {
      const edge = x === X0 || x === X1 || z === GY1;
      const southGate = z === GY1 && Math.abs(x - cx) <= 2;
      const mainPath = Math.abs(x - cx) <= 1 || Math.abs(z - FCZ) <= 1;
      s.set(x, 0, z, edge ? 'deepslate_bricks' : mainPath ? (H(x, 3, z) < 0.5 ? 'gravel' : 'stone_bricks') : 'grass_block[snowy=false]');
      if (edge && !southGate) {
        const pier = (x === X0 || x === X1) && (z === GY1 || (z - GY0) % 4 === 0) || (z === GY1 && ((x - X0) % 4 === 0 || Math.abs(x - cx) === 3));
        s.set(x, 1, z, pier ? 'deepslate_bricks' : courtStone(x, 1, z));
        s.set(x, 2, z, pier ? 'chiseled_stone_bricks' : 'iron_bars');
        s.set(x, 3, z, pier ? (Math.abs(x - cx) === 3 || (x === X0 || x === X1) && z === GY1 ? 'lantern[hanging=false,waterlogged=false]' : 'stone_brick_slab[type=bottom]') : 'air');
      }
    }
    // Side perimeter path connecting around main building
    for (let x = X0 - 1; x <= X1 + 1; x++) for (const z of [Z0 - 1, GY1 + 1]) s.set(x, 0, z, H(x, 4, z) < 0.6 ? 'gravel' : 'coarse_dirt');
    // Central carved fountain (solid polished_deepslate base at y=0!)
    s.disc(cx, 0, FCZ, 3.2, 'polished_deepslate');
    // issue #54: the basin's rim is solid stone (a wall rim waterlogged and ran over), with a coping of slabs
    s.disc(cx, 1, FCZ, 3.2, (x, y, z, d) => (d > 2.3 ? 'chiseled_stone_bricks' : 'water'));
    s.disc(cx, 2, FCZ, 3.2, (x, y, z, d) => (d > 2.3 ? 'stone_brick_slab[type=bottom]' : null));
    s.set(cx, 1, FCZ, 'deepslate_bricks').set(cx, 2, FCZ, 'stone_brick_wall').set(cx, 3, FCZ, 'chiseled_deepslate');
    // Trimmed hedges (persistent azalea leaves on stone curbs) + garden benches + 4 stone lamp posts
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const hx0 = cx + sx * 5, hx1 = cx + sx * 14, hz = FCZ + sz * 3;
      for (let x = Math.min(hx0, hx1); x <= Math.max(hx0, hx1); x++) {
        if (Math.abs(x - cx) === 9 || Math.abs(x - cx) === 10) continue;   // gap for bench
        s.set(x, 0, hz, 'stone_bricks');
        s.set(x, 1, hz, 'azalea_leaves[distance=1,persistent=true,waterlogged=false]');
      }
      // Garden bench in the hedge alcove
      s.set(cx + sx * 9, 1, hz, st('dark_oak_stairs', sz < 0 ? 'south' : 'north'));
      s.set(cx + sx * 10, 1, hz, st('dark_oak_stairs', sz < 0 ? 'south' : 'north'));
      // Stone lamp post at each quadrant corner
      const lx = cx + sx * 4, lz = FCZ + sz * 4;
      s.set(lx, 1, lz, 'deepslate_bricks').set(lx, 2, lz, 'stone_brick_wall').set(lx, 3, lz, 'stone_brick_wall').set(lx, 4, lz, 'lantern[hanging=false,waterlogged=false]');
    }
    // Preserve Owl Magistrate #3 in garden courtyard
    mob(s, cx + 6, 1, FCZ, 'owl_magistrate');
    // ---- Issue #54 (user, 2026-12-20: "the court's outside could be more varied - eaves, columns, planters of leaves
    // and trapdoors, lanterns; the garden's fence should run up to the building; the porch looks stuck on, give it eaves
    // too; the bottom of the sides has no columns"): an engaged column before every ground-storey pilaster, a copper
    // pent eave over each storey's windows (running into a skirt along the porch's sides), lanterns under the eaves,
    // planters (azalea in spruce trapdoors) under the ground-floor windows, the garden walls carried up to the corners.
    {
      const trap = (f) => `spruce_trapdoor[facing=${f},half=bottom,open=true,powered=false,waterlogged=false]`;
      const eave = (f) => st('waxed_oxidized_cut_copper_stairs', f);
      const faces = [{ ox: -1, oz: 0, x: X0 }, { ox: 1, oz: 0, x: X1 }, { ox: 0, oz: -1, z: Z0 }, { ox: 0, oz: 1, z: Z1 }];
      for (const fc of faces) {
        const inward = fc.ox ? (fc.ox < 0 ? 'east' : 'west') : (fc.oz < 0 ? 'south' : 'north');
        const outwardF = opp(inward);
        const [ax, az] = fc.ox ? [0, 1] : [1, 0];
        const lo = fc.ox ? 'north' : 'west', hi = fc.ox ? 'south' : 'east';
        for (let along = 0; along <= 38; along++) {
          const x = (fc.x !== undefined ? fc.x : X0 + along) + fc.ox, z = (fc.z !== undefined ? fc.z : Z0 + along) + fc.oz;
          const south = fc.oz === 1;
          if (south && (x >= PX0 - 1 && x <= PX1 + 1)) continue;          // the porch
          if (south && (along === 0 || along === 38)) continue;            // the garden wall meets the corner here
          const bay = ((along - 19) % 4 + 4) % 4;
          for (const y of [F2, F3]) s.set(x, y, z, eave(inward));
          if (bay === 0 || along === 0 || along === 38) {   // engaged column under a bracket
            s.set(x, 1, z, 'polished_deepslate');
            for (let y = 2; y <= 4; y++) s.set(x, y, z, along === 0 || along === 38 ? 'deepslate_bricks' : 'deepslate_brick_wall');
            s.set(x, 5, z, 'chiseled_deepslate');
            s.set(x, F3 - 1, z, st('deepslate_brick_stairs', inward, 'top'));
          } else if (bay === 2 && along > 4 && along < 34) {
            if (Math.abs(along - 19) === 2 || Math.abs(along - 19) === 10) { hangLantern(s, x, F2 - 1, z, false); hangLantern(s, x, F3 - 1, z, false); }
            else {   // a planter under the window
              s.set(x, 1, z, along % 3 === 0 ? 'flowering_azalea_leaves[distance=1,persistent=true,waterlogged=false]' : 'azalea_leaves[distance=1,persistent=true,waterlogged=false]');
              s.set(x + fc.ox, 1, z + fc.oz, trap(outwardF));
              s.set(x - ax, 1, z - az, trap(lo)).set(x + ax, 1, z + az, trap(hi));
            }
          }
        }
      }
      for (const [x, z] of [[X0 - 1, Z0 - 1], [X1 + 1, Z0 - 1], [X0 - 1, Z1 + 1], [X1 + 1, Z1 + 1]]) for (const y of [F2, F3]) s.set(x, y, z, 'waxed_oxidized_cut_copper_slab[type=bottom]');
      // the porch: a copper skirt along both open sides under its roof, lanterns, planters flanking the steps
      for (const [x, f] of [[PX0 - 1, 'east'], [PX1 + 1, 'west']]) {
        for (let z = Z1 + 1; z <= PZ1; z++) s.set(x, F2, z, eave(f));
        s.set(x, F2, Z1 + 1, 'waxed_oxidized_cut_copper');
        hangLantern(s, x, F2 - 1, Z1 + 3, false); hangLantern(s, x, F2 - 1, PZ1 - 1, false);
      }
      for (const x of [PX0 - 1, PX1 + 1]) {
        s.set(x, 1, PZ1, 'flowering_azalea_leaves[distance=1,persistent=true,waterlogged=false]');
        s.set(x, 1, PZ1 + 1, trap('south')).set(x - 1, 1, PZ1, trap('west')).set(x + 1, 1, PZ1, trap('east'));
      }
      // the garden walls run on up to the building's corners
      for (const x of [X0, X1]) for (let z = Z1 + 1; z < GY0; z++) {
        const pier = (z - GY0) % 4 === 0 || z === Z1 + 1;
        s.set(x, 0, z, 'deepslate_bricks');
        s.set(x, 1, z, pier ? 'deepslate_bricks' : courtStone(x, 1, z));
        s.set(x, 2, z, pier ? 'chiseled_stone_bricks' : 'iron_bars');
        s.set(x, 3, z, pier ? 'stone_brick_slab[type=bottom]' : 'air');
      }
    }
    K.windowBoxes(s, { stair: 'stone_brick', minY: 2 });
    return K.finish(s, { ground: 0 }).save('owl_court/' + seed);
  }

  const statues = [statuary(1)];
  const ruinsUp = [forgottenSurface(1, 'the_lost'), forgottenSurface(2, 'the_forgotten')];
  const ruinsDown = [forgottenCrypt(1, 'the_lost'), forgottenCrypt(2, 'the_forgotten')];
  const jail = [slimeJail(1)], grounds = [beetleGrounds(1)], court = [owlCourt(1)];
  special('statuary', 'spirecraft:cave_template', ['minecraft:badlands', 'minecraft:wooded_badlands', 'minecraft:eroded_badlands'],
    44, 15, { templates: statues, mode: 'open_ground', sink: 1, terrain_adaptation: 'none', step: 'top_layer_modification' });
  special('forgotten_ruins', 'spirecraft:cave_template', ['minecraft:forest', 'minecraft:flower_forest', 'minecraft:birch_forest', 'minecraft:old_growth_birch_forest', 'minecraft:plains'],
    40, 14, { templates: ruinsUp, mode: 'open_ground', sink: 1, terrain_adaptation: 'none', step: 'top_layer_modification' });
  special('forgotten_crypt', 'spirecraft:cave_template', ['#minecraft:is_overworld'],
    36, 12, { templates: ruinsDown, mode: 'buried', min_y: -50, max_y: -16, step: 'underground_structures' });
  special('slime_jail', 'spirecraft:cave_template', ['minecraft:swamp', 'minecraft:forest', 'minecraft:dark_forest', 'minecraft:birch_forest'],
    40, 14, { templates: jail, mode: 'open_ground', sink: 1, terrain_adaptation: 'none', step: 'top_layer_modification' });
  special('beetle_grounds', 'spirecraft:cave_template', ['minecraft:savanna', 'minecraft:plains', 'minecraft:sunflower_plains', 'minecraft:meadow'],
    40, 14, { templates: grounds, mode: 'open_ground', sink: 1, terrain_adaptation: 'none', step: 'top_layer_modification' });
  special('owl_court', 'spirecraft:cave_template', ['minecraft:dark_forest', 'minecraft:forest', 'minecraft:old_growth_birch_forest', 'minecraft:birch_forest', 'minecraft:flower_forest'],
    44, 16, { templates: court, mode: 'open_ground', sink: 1, footprint: 18, terrain_adaptation: 'none', step: 'top_layer_modification' });
  return { statues, ruinsUp, ruinsDown, jail, grounds, court };
};
