// Glory v3 castles (issue #54 redesign): Knights' Keep (knights_keep) & Queen's Castle (queens_castle).
// Shared Gothic castle language (low-saturation dark fantasy: ~70% cool stone [stone bricks + deepslate + polished
// andesite], ~20% dark oak & iron, ~10% restrained dark red / deep blue / subtle gold trim; warm lanterns & candles).
// Hard rules: >=2-block articulated facades, recessed gothic lancet windows, sealed pitched/stepped-gable roofs with
// zero gaps, real 3x3 spiral tower staircases & solid multi-story stairwells, compact partitioned side rooms (5x5-9x9),
// high-ceiling Gothic nave & octagonal Boss Throne Room, closed-loop roofed cloisters, and balanced furnishings & loot.
// Convention as in build.js: y = 0 is the ground layer (knights_keep: g=0, sink=1; queens_castle: G=5, sink=6).
const K = require('./glory_kit');
const { mob, hangLantern, banner } = K;

module.exports = function castles({ Struct, rng, loot, special }) {
  const H = (x, y, z) => {
    let v = (x * 374761393 + y * 668265263 + z * 2246822519) ^ 0x5bd1e995;
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  };
  const BYTE = v => ({ t: 1, v });
  const FACE = { down: 0, up: 1, north: 2, south: 3, west: 4, east: 5 };

  // ---- Cohesive material palettes (structural zoning instead of speckled random mixing; zero high-saturation blocks)
  const DS = (x, y, z) => {
    const h = H(x, y, z);
    return h < 0.14 ? 'cracked_deepslate_bricks' : h < 0.26 ? 'deepslate_tiles' : 'deepslate_bricks';
  };
  const SB = (x, y, z) => {
    const h = H(x, y, z);
    return h < 0.12 ? 'cracked_stone_bricks' : h < 0.22 ? 'andesite' : h < 0.3 ? 'polished_andesite' : 'stone_bricks';
  };
  const PLINTH = (x, y, z) => (H(x, y, z) < 0.55 ? 'cobbled_deepslate' : 'deepslate_bricks');
  /** Cohesive wall masonry: cobbled deepslate plinth at base, cohesive deepslate (dark) or stone-brick (light) above. */
  const keepWall = (dark, baseY) => (x, y, z) => {
    if (y <= baseY + 1) return PLINTH(x, y, z);
    return dark ? DS(x, y, z) : SB(x, y, z);
  };
  const TRIM = 'polished_deepslate';
  const ANDESITE = 'polished_andesite';
  const ROOF = 'deepslate_tiles';
  const ROOF_ST = 'deepslate_tile_stairs';
  const ROOF_SL = 'deepslate_tile_slab';
  const FLOOR = 'dark_oak_planks';
  const PANE = 'gray_stained_glass_pane';
  const GATE = 'spirecraft:glory_gate[closed=false]';

  // ---- Balanced loot tables (issue #54)
  loot('glory_castle', [
    { rolls: [4, 7], items: [['iron_ingot', 10, 2, 5], ['gold_ingot', 6, 1, 3], ['iron_nugget', 8, 4, 10], ['bread', 6, 2, 4], ['arrow', 6, 6, 14], ['emerald', 4, 1, 3], ['spirecraft:relic_fragment', 4, 1, 2]] },
    { rolls: 1, items: [['empty', 45], ['iron_sword', 10], ['iron_chestplate', 7], ['shield', 10], ['crossbow', 7], ['spirecraft:cleaver', 7], ['spirecraft:bludgeon', 7], ['potion', 7, 1, 1, { potion: 'spirecraft:block' }]] },
  ]);
  loot('queens_treasury', [
    { rolls: [5, 8], items: [['gold_ingot', 10, 2, 6], ['emerald', 8, 2, 6], ['diamond', 5, 1, 2], ['amethyst_shard', 6, 2, 6], ['spirecraft:relic_fragment', 7, 1, 3], ['golden_apple', 4, 1, 2], ['experience_bottle', 5, 2, 5]] },
    { rolls: 1, items: [['empty', 35], ['enchanted_book', 25, 1, 1, { enchant: true }], ['diamond_sword', 10, 1, 1, { enchant: true }], ['#loot:spirecraft:chests/relic_common', 20], ['#loot:spirecraft:chests/relic_uncommon', 10]] },
  ]);
  loot('castle_cells', [
    { rolls: [3, 5], items: [['bone', 10, 2, 5], ['slime_ball', 8, 2, 5], ['rotten_flesh', 6, 1, 3], ['iron_nugget', 7, 3, 8], ['string', 5, 1, 4], ['bread', 5, 1, 3], ['spirecraft:relic_fragment', 3]] },
    { rolls: 1, items: [['empty', 65], ['potion', 15, 1, 1, { potion: 'spirecraft:strength' }], ['potion', 15, 1, 1, { potion: 'spirecraft:dexterity' }], ['golden_apple', 5]] },
  ]);

  // =========================================================================================== reusable architectural kits
  const st = (block, facing, half = 'bottom') => `${block}[facing=${facing},half=${half},shape=straight]`;
  const frameItem = (s, x, y, z, facing, item, rot = 0) =>
    s.entity(x, y, z, { id: 'minecraft:item_frame', Facing: BYTE(FACE[facing]), ItemRotation: BYTE(rot), Item: { id: item.includes(':') ? item : 'minecraft:' + item, count: 1 } });
  const armorStand = (s, x, y, z, yaw, set = 'iron') => {
    const eq = set === 'chain'
      ? { feet: { id: 'minecraft:chainmail_boots', count: 1 }, legs: { id: 'minecraft:chainmail_leggings', count: 1 }, chest: { id: 'minecraft:chainmail_chestplate', count: 1 }, head: { id: 'minecraft:chainmail_helmet', count: 1 } }
      : set === 'dummy'
      ? { chest: { id: 'minecraft:leather_chestplate', count: 1 }, head: { id: 'minecraft:carved_pumpkin', count: 1 } }
      : { feet: { id: 'minecraft:iron_boots', count: 1 }, legs: { id: 'minecraft:iron_leggings', count: 1 }, chest: { id: 'minecraft:iron_chestplate', count: 1 }, head: { id: 'minecraft:iron_helmet', count: 1 } };
    s.entity(x, y, z, { id: 'minecraft:armor_stand', Rotation: [{ t: 5, v: yaw }, { t: 5, v: 0 }], equipment: eq });
  };
  const brazier = (s, x, y, z, soul = false) => {
    s.set(x, y, z, 'polished_deepslate_wall');
    s.set(x, y + 1, z, soul ? 'soul_campfire[lit=true,facing=north,signal_fire=false,waterlogged=false]' : 'campfire[lit=true,facing=north,signal_fire=false,waterlogged=false]');
  };
  const candelabra = (s, x, y, z, n = 3) => {
    s.set(x, y, z, 'deepslate_brick_wall');
    s.set(x, y + 1, z, `candle[candles=${n},lit=true,waterlogged=false]`);
  };
  /** Grand chained candle/lantern chandelier suspended from ceiling yTop down by `drop` blocks. */
  function chandelier(s, cx, yTop, cz, drop = 3, big = false, soul = false) {
    for (let k = 0; k < drop; k++) s.set(cx, yTop - k, cz, 'iron_chain[axis=y]');
    const y = yTop - drop;
    s.set(cx, y, cz, big ? 'polished_deepslate' : 'dark_oak_fence');
    hangLantern(s, cx, y - 1, cz, soul);
    const arm = big ? 2 : 1;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      for (let k = 1; k <= arm; k++) s.set(cx + dx * k, y, cz + dz * k, 'dark_oak_fence');
      s.set(cx + dx * arm, y + 1, cz + dz * arm, 'candle[candles=3,lit=true,waterlogged=false]');
      if (big) hangLantern(s, cx + dx * arm, y - 1, cz + dz * arm, soul);
    }
    if (big) for (const [dx, dz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      s.set(cx + dx, y, cz + dz, 'dark_oak_slab[type=top]');
      s.set(cx + dx, y + 1, cz + dz, 'candle[candles=2,lit=true,waterlogged=false]');
    }
  }
  /** Sealed pitched gable roof with solid backing blocks (zero stripe gaps) and crow-stepped or flat stone gables. */
  function sealedGable(s, x0, z0, x1, z1, yBase, { axis = 'x', stepped = true, gableMat = 'stone_bricks', trimMat = TRIM, ridgeMat = ROOF, stairMat = ROOF_ST, overhang = 1 } = {}) {
    const alongX = axis === 'x';
    const a0 = alongX ? z0 : x0, a1 = alongX ? z1 : x1;
    const b0 = alongX ? x0 : z0, b1 = alongX ? x1 : z1;
    const span = a1 - a0 + 1;
    const steps = Math.ceil((span + 2) / 2);
    const setP = (b, a, y, blk) => (alongX ? s.set(b, y, a, blk) : s.set(a, y, b, blk));
    const fLo = alongX ? 'south' : 'east', fHi = alongX ? 'north' : 'west';
    for (let k = 0; k < steps; k++) {
      const y = yBase + k;
      const lo = a0 - 1 + k, hi = a1 + 1 - k;
      if (lo > hi) break;
      for (let b = b0 - overhang; b <= b1 + overhang; b++) {
        if (lo === hi) {
          setP(b, lo, y, ridgeMat);
          setP(b, lo, y + 1, `${ROOF_SL}[type=bottom]`);
        } else {
          setP(b, lo, y, st(stairMat, fLo));
          setP(b, hi, y, st(stairMat, fHi));
          if (lo + 1 <= hi - 1) {
            setP(b, lo + 1, y, ridgeMat);
            setP(b, hi - 1, y, ridgeMat);
            if (k === steps - 1) for (let a = lo + 1; a <= hi - 1; a++) setP(b, a, y, ridgeMat);
          }
          if (k === 0 && (b === b0 - overhang || b === b1 + overhang)) {
            setP(b, lo, y - 1, st('deepslate_brick_stairs', fHi, 'top'));
            setP(b, hi, y - 1, st('deepslate_brick_stairs', fLo, 'top'));
          }
        }
      }
      for (const b of [b0, b1]) {
        for (let a = lo; a <= hi; a++) {
          const isEdge = a === lo || a === hi;
          setP(b, a, y, isEdge ? trimMat : gableMat);
        }
        if (stepped) {
          setP(b, lo, y + 1, trimMat);
          setP(b, hi, y + 1, trimMat);
          if (k % 2 === 0 && lo + 1 < hi) {
            setP(b, lo, y + 2, 'deepslate_brick_slab[type=bottom]');
            setP(b, hi, y + 2, 'deepslate_brick_slab[type=bottom]');
          }
        }
      }
      for (let b = b0 + 1; b <= b1 - 1; b++) {
        for (let a = lo + 2; a <= hi - 2; a++) setP(b, a, y, 'air');
      }
    }
    const peakY = yBase + steps;
    const midA = Math.round((a0 + a1) / 2);
    if (stepped) {
      for (const b of [b0, b1]) {
        setP(b, midA, peakY, trimMat);
        setP(b, midA, peakY + 1, 'deepslate_brick_wall');
      }
    }
    return peakY;
  }

  /** Pointed spire cone roof with corbelled inverted-stair eaves (zero gaps). */
  function spireRoof(s, cx, cz, rad, yBase, height, { roofMat = ROOF, stairMat = ROOF_ST, trimMat = TRIM, tip = 'lightning_rod[facing=up,powered=false]' } = {}) {
    for (let x = Math.floor(cx - rad - 1); x <= Math.ceil(cx + rad + 1); x++) {
      for (let z = Math.floor(cz - rad - 1); z <= Math.ceil(cz + rad + 1); z++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > rad - 0.2 && d <= rad + 0.9) {
          const dx = x - cx, dz = z - cz;
          const f = Math.abs(dx) >= Math.abs(dz) ? (dx > 0 ? 'west' : 'east') : (dz > 0 ? 'north' : 'south');
          s.set(x, yBase - 1, z, st('deepslate_brick_stairs', f, 'top'));
        }
      }
    }
    for (let k = 0; k < height; k++) {
      const t = k / Math.max(1, height - 1);
      const r = (rad + 0.8) * Math.pow(1 - t, 0.82);
      const rIn = Math.max(-1, r - 1.45);
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        for (let z = Math.floor(cz - r - 1); z <= Math.ceil(cz + r + 1); z++) {
          const d = Math.hypot(x - cx, z - cz);
          if (d <= r + 0.25 && d > rIn) {
            const outer = d > r - 0.55 && k < height - 2;
            if (outer && k % 2 === 0) {
              const dx = x - cx, dz = z - cz;
              const f = Math.abs(dx) >= Math.abs(dz) ? (dx > 0 ? 'west' : 'east') : (dz > 0 ? 'north' : 'south');
              s.set(x, yBase + k, z, st(stairMat, f));
            } else s.set(x, yBase + k, z, k === 0 ? trimMat : roofMat);
          } else if (d <= rIn && k === 0) s.set(x, yBase, z, roofMat);
        }
      }
    }
    const rx = Math.round(cx), rz = Math.round(cz);
    s.set(rx, yBase + height, rz, roofMat);
    s.set(rx, yBase + height + 1, rz, 'deepslate_brick_wall');
    if (tip) s.set(rx, yBase + height + 2, rz, tip);
  }

  /**
   * Round tower with REAL 3x3 spiral staircase around a central stone pillar (100% survival-walkable!).
   * Supports multiple floor stops (`floors`), wall-walk pass-through doors, ground door, corbelled spire or crenellated top.
   */
  function spiralTower(s, cx, cz, rad, y0, yTop, o = {}) {
    const mat = o.mat || DS;
    const R = Math.ceil(rad + 2);
    const floors = o.floors || [];
    for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      for (let z = Math.floor(cz - R); z <= Math.ceil(cz + R); z++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > rad + 0.35) continue;
        const shell = d > rad - 1.15;
        s.set(x, y0, z, shell ? PLINTH(x, y0, z) : (o.floor || ANDESITE));
        for (let y = y0 + 1; y <= yTop; y++) {
          if (shell) {
            const band = floors.includes(y) || y === yTop;
            const a = Math.atan2(z - cz, x - cx);
            const isCard = Math.abs(Math.sin(a * 2)) < 0.18;
            const slit = o.slits && !band && isCard && (y - y0) % 5 >= 2 && (y - y0) % 5 <= 3 && y < yTop - 1;
            s.set(x, y, z, band ? TRIM : slit ? 'iron_bars' : mat(x, y, z));
          } else {
            s.set(x, y, z, floors.includes(y) ? (o.floor || FLOOR) : 'air');
          }
        }
      }
    }
    // Real 3x3 spiral staircase around central pillar (cx, cz): smooth 0.5-block/step slab spiral (zero-jump walkable!)
    const spiralTop = o.spiralTop || (floors.length ? floors[floors.length - 1] : yTop);
    const ring = [
      [0, -1], [1, -1], [1, 0], [1, 1],
      [0, 1], [-1, 1], [-1, 0], [-1, -1],
    ];
    for (let y = y0; y <= spiralTop + 2; y++) s.set(cx, y, cz, y % 4 === 0 ? 'chiseled_deepslate' : TRIM);
    const totalHalfSteps = (spiralTop - y0) * 2;
    for (let step = 0; step < totalHalfSteps; step++) {
      const [dx, dz] = ring[step % 8];
      const y = y0 + 1 + Math.floor(step / 2);
      const isTop = step % 2 === 1;
      // Clear 3 blocks of headroom above this step so spiral never clips floors or ceiling
      for (let h = 1; h <= 3; h++) {
        if (y + h <= yTop) s.set(cx + dx, y + h, cz + dz, 'air');
      }
      s.set(cx + dx, y, cz + dz, isTop ? 'dark_oak_slab[type=top]' : 'dark_oak_slab[type=bottom]');
    }
    // Clear landing directly off the final spiral step onto spiralTop floor
    const [ldx, ldz] = ring[totalHalfSteps % 8];
    for (let h = 1; h <= 3; h++) if (spiralTop + h <= yTop) s.set(cx + ldx, spiralTop + h, cz + ldz, 'air');
    for (let y = y0 + 4; y < spiralTop; y += 5) s.set(cx + 1, y, cz, 'wall_torch[facing=east]');
    // Issue #54 (user: towers may change girth from storey to storey; the top storey need not be shut - columns can
    // carry the roof, so it works as a lookout): a battered base one block wider with a sloped ledge where it steps
    // in, and on spire towers an open lookout under the spire - columns round a corbelled gallery with a parapet; on
    // crenellated towers a corbelled top that oversails the shaft.
    {
      const empty = (x, y, z) => { const c = s.get(x, y, z); return !c || c === 'air'; };
      const outward = (x, z) => { const ax = x - cx, az = z - cz; return Math.abs(ax) > Math.abs(az) ? (ax > 0 ? 'east' : 'west') : (az > 0 ? 'south' : 'north'); };
      const inward = (x, z) => ({ east: 'west', west: 'east', north: 'south', south: 'north' })[outward(x, z)];
      const ringCells = (r0, r1, fn) => { for (let x = Math.floor(cx - r1 - 1); x <= Math.ceil(cx + r1 + 1); x++) for (let z = Math.floor(cz - r1 - 1); z <= Math.ceil(cz + r1 + 1); z++) { const d = Math.hypot(x - cx, z - cz); if (d > r0 + 0.35 && d <= r1 + 0.35) fn(x, z, d); } };
      const baseH = Math.min(3, Math.max(0, (floors[0] || yTop) - y0 - 2));
      if (o.batter !== false && baseH >= 2) ringCells(rad, rad + 1, (x, z) => {
        for (let y = y0; y < y0 + baseH; y++) if (empty(x, y, z) || y === y0) s.set(x, y, z, y === y0 ? PLINTH(x, y, z) : mat(x, y, z));
        if (empty(x, y0 + baseH, z)) s.set(x, y0 + baseH, z, `deepslate_brick_stairs[facing=${inward(x, z)},half=bottom,shape=straight]`);
      });
      const look = o.top === 'spire' && o.lookout !== false && yTop - spiralTop >= 4;
      if (look) {
        ringCells(rad - 1.15, rad, (x, z) => {
          const a = Math.atan2(z - cz, x - cx);
          const col = Math.abs(Math.sin(a * 4)) < 0.38;
          for (let y = spiralTop + 1; y < yTop; y++) if (!col) s.set(x, y, z, 'air');
        });
        ringCells(rad, rad + 1.1, (x, z) => {
          if (empty(x, spiralTop, z)) s.set(x, spiralTop, z, TRIM);
          if (empty(x, spiralTop - 1, z)) s.set(x, spiralTop - 1, z, `deepslate_brick_stairs[facing=${inward(x, z)},half=top,shape=straight]`);
          if (empty(x, spiralTop + 1, z)) s.set(x, spiralTop + 1, z, 'deepslate_brick_wall');
        });
      } else if (o.top !== 'spire') {
        ringCells(rad, rad + 1.1, (x, z) => {
          if (empty(x, yTop, z)) s.set(x, yTop, z, `deepslate_brick_stairs[facing=${inward(x, z)},half=top,shape=straight]`);
          if (empty(x, yTop + 1, z)) s.set(x, yTop + 1, z, (x + z) % 2 === 0 ? mat(x, yTop + 1, z) : 'deepslate_brick_slab[type=bottom]');
        });
      }
    }
    if (o.top === 'spire') {
      spireRoof(s, cx, cz, rad, yTop + 1, o.spireH || Math.round(rad * 2.2), { roofMat: ROOF, stairMat: ROOF_ST, trimMat: TRIM });
      hangLantern(s, cx, yTop, cz + 1);
    } else {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        for (let z = Math.floor(cz - R); z <= Math.ceil(cz + R); z++) {
          const d = Math.hypot(x - cx, z - cz);
          if (d > rad + 0.35) continue;
          const shell = d > rad - 1.15;
          if (!shell) {
            const isStairHole = Math.abs(x - cx) <= 1 && Math.abs(z - cz) <= 1 && !(x === cx && z === cz);
            if (!isStairHole) s.set(x, yTop, z, ANDESITE);
          } else {
            s.set(x, yTop + 1, z, (x + z) % 2 === 0 ? DS(x, yTop + 1, z) : 'deepslate_brick_slab[type=bottom]');
          }
        }
      }
      s.set(cx, yTop + 1, cz, TRIM);
      s.set(cx, yTop + 2, cz, 'lantern[hanging=false,waterlogged=false]');
    }
  }

  /** Carve a vaulted arched doorway through a wall along x or z (supports thick walls via `depth`). */
  function archDoor(s, x, y, z, w, h, axis, depth = 1, stairBlock = 'deepslate_brick_stairs') {
    for (let d = 0; d < depth; d++) {
      for (let i = 0; i < w; i++) {
        for (let yy = y + 1; yy <= y + h; yy++) {
          const px = axis === 'x' ? x + i : x + d;
          const pz = axis === 'x' ? z + d : z + i;
          s.set(px, yy, pz, 'air');
        }
      }
      if (w >= 3 && h >= 3) {
        const a = axis === 'x' ? ['east', 'west'] : ['south', 'north'];
        const px0 = axis === 'x' ? x : x + d, pz0 = axis === 'x' ? z + d : z;
        const px1 = axis === 'x' ? x + w - 1 : x + d, pz1 = axis === 'x' ? z + d : z + w - 1;
        s.set(px0, y + h, pz0, st(stairBlock, a[0], 'top'));
        s.set(px1, y + h, pz1, st(stairBlock, a[1], 'top'));
      }
    }
  }

  /**
   * Articulated rectangular stone building with >=2-block exterior relief:
   * pilasters every 4 blocks, recessed narrow Gothic windows, inverted-stair cornices, dark oak floors,
   * and optional sealed crow-stepped gable roof.
   */
  function stoneHall(s, x0, z0, x1, z1, y0, levels, storey, o = {}) {
    const top = y0 + levels * storey;
    const wMat = o.wallMat || keepWall(!!o.dark, y0);
    const pilMat = o.pilMat || TRIM;
    const glass = o.glass || PANE;
    // issue #54 (more windows): tall storeys get 3-wide window bays between the pilasters, low ones a single light
    const bay = (along, len) => along > 1 && along < len - 1 && (along % 4 === 2 || (storey >= 6 && o.windows !== 'narrow' && along % 4 !== 0));
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      const edge = x === x0 || x === x1 || z === z0 || z === z1;
      for (let y = y0; y <= top; y++) {
        const lvl = (y - y0) % storey, isFloor = lvl === 0;
        if (edge) {
          const corner = (x === x0 || x === x1) && (z === z0 || z === z1);
          const along = (x === x0 || x === x1) ? z - z0 : x - x0;
          const len = (x === x0 || x === x1) ? z1 - z0 : x1 - x0;
          const pil = corner || (along % 4 === 0 && along > 1 && along < len - 1);
          const win = o.windows !== false && !isFloor && !pil && bay(along, len) && lvl >= 2 && lvl <= storey - 2 && y < top;
          if (isFloor && y > y0) s.set(x, y, z, TRIM);
          else if (corner) s.set(x, y, z, y <= y0 + 1 ? 'chiseled_deepslate' : pilMat);
          else if (win) s.set(x, y, z, lvl === storey - 2 && storey >= 5 ? 'deepslate_brick_slab[type=top]' : glass);
          else s.set(x, y, z, wMat(x, y, z));
        } else {
          s.set(x, y, z, isFloor ? (y === y0 ? (o.groundFloor || ANDESITE) : (y === top ? (o.roofFloor || ROOF) : FLOOR)) : 'air');
        }
      }
    }
    if (o.relief !== false) {
      const addSide = (x, z, nx, nz, along, len) => {
        const ox = x + nx, oz = z + nz;
        const corner = along === 0 || along === len;
        const pil = corner || (along % 4 === 0 && along > 1 && along < len - 1);
        const fIn = nx === 1 ? 'west' : nx === -1 ? 'east' : nz === 1 ? 'north' : 'south';
        if (s.get(ox, y0 + 1, oz) === 'air') s.set(ox, y0 + 1, oz, pil ? PLINTH(ox, y0 + 1, oz) : st('deepslate_brick_stairs', fIn));
        for (let y = y0 + 2; y <= top; y++) {
          const lvl = (y - y0) % storey;
          if (pil) {
            if (s.get(ox, y, oz) === 'air') s.set(ox, y, oz, y === top ? TRIM : (lvl === 0 ? TRIM : 'deepslate_brick_wall'));
          } else if (y === top) {
            if (s.get(ox, y, oz) === 'air') s.set(ox, y, oz, st('deepslate_brick_stairs', fIn, 'top'));
          } else if (o.windows !== false && bay(along, len) && lvl === 1) {
            if (s.get(ox, y, oz) === 'air') s.set(ox, y, oz, st('stone_brick_stairs', fIn, 'top'));
          }
        }
      };
      for (let x = x0; x <= x1; x++) {
        addSide(x, z0, 0, -1, x - x0, x1 - x0);
        addSide(x, z1, 0, 1, x - x0, x1 - x0);
      }
      for (let z = z0; z <= z1; z++) {
        addSide(x0, z, -1, 0, z - z0, z1 - z0);
        addSide(x1, z, 1, 0, z - z0, z1 - z0);
      }
    }
    if (o.roof === 'gable') {
      sealedGable(s, x0, z0, x1, z1, top + 1, {
        axis: o.axis || (x1 - x0 >= z1 - z0 ? 'x' : 'z'),
        stepped: o.stepped !== false,
        gableMat: o.dark ? 'deepslate_bricks' : 'stone_bricks',
        overhang: o.overhang ?? 1,
      });
    } else if (o.roof === 'crenel') {
      for (let x = x0; x <= x1; x++) for (const z of [z0, z1]) s.set(x, top + 1, z, (x + z) % 2 === 0 ? DS(x, top + 1, z) : 'deepslate_brick_slab[type=bottom]');
      for (let z = z0; z <= z1; z++) for (const x of [x0, x1]) s.set(x, top + 1, z, (x + z) % 2 === 0 ? DS(x, top + 1, z) : 'deepslate_brick_slab[type=bottom]');
    }
    return top;
  }

  /**
   * Sealed pitched-roof cloister connecting two buildings (width 5: 3-block clear walkway + flanking stone piers,
   * arched side openings, and a solid pitched roof with zero gaps).
   */
  function cloister(s, x0, z0, x1, z1, y, axis) {
    const alongX = axis === 'x';
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      const side = alongX ? (z === z0 || z === z1) : (x === x0 || x === x1);
      const k = alongX ? x - x0 : z - z0;
      const mid = alongX ? Math.round((z0 + z1) / 2) : Math.round((x0 + x1) / 2);
      const dist = alongX ? Math.abs(z - mid) : Math.abs(x - mid);
      s.set(x, y, z, dist === 0 ? ANDESITE : TRIM);
      for (let yy = y + 1; yy <= y + 4; yy++) {
        if (side) {
          if (k % 3 === 0) s.set(x, yy, z, yy === y + 4 ? TRIM : 'stone_bricks');
          else if (yy === y + 1) s.set(x, yy, z, 'stone_brick_wall');
          else if (yy === y + 4) s.set(x, yy, z, TRIM);
          else if (yy === y + 3) {
            const f = alongX ? (z === z0 ? 'south' : 'north') : (x === x0 ? 'east' : 'west');
            s.set(x, yy, z, st('deepslate_brick_stairs', f, 'top'));
          } else s.set(x, yy, z, 'air');
        } else {
          s.set(x, yy, z, yy === y + 4 && k % 3 === 0 ? 'dark_oak_planks' : 'air');
        }
      }
      const fLo = alongX ? 'south' : 'east', fHi = alongX ? 'north' : 'west';
      const c = alongX ? z : x, c0 = alongX ? z0 : x0, c1 = alongX ? z1 : x1;
      if (c === c0) s.set(x, y + 5, z, st(ROOF_ST, fLo));
      else if (c === c1) s.set(x, y + 5, z, st(ROOF_ST, fHi));
      else if (c === c0 + 1 && c < mid) { s.set(x, y + 5, z, ROOF); s.set(x, y + 6, z, st(ROOF_ST, fLo)); }
      else if (c === c1 - 1 && c > mid) { s.set(x, y + 5, z, ROOF); s.set(x, y + 6, z, st(ROOF_ST, fHi)); }
      else if (c === mid) { s.set(x, y + 5, z, 'dark_oak_planks'); s.set(x, y + 6, z, ROOF); s.set(x, y + 7, z, `${ROOF_SL}[type=bottom]`); }
      if (!side && dist === 0 && k % 6 === 3) hangLantern(s, x, y + 4, z);
    }
  }

  /**
   * 5x5 Cloister L-Corner Pavilion (open on the two connected sides `openDirs`, corner stone piers, sealed pyramidal
   * tile roof): eliminates blocking side-walls and roof seams wherever two cloisters turn 90 degrees!
   */
  function cloisterCorner(s, x0, z0, y, openDirs = []) {
    const x1 = x0 + 4, z1 = z0 + 4, mx = x0 + 2, mz = z0 + 2;
    const isOpen = (x, z) =>
      (openDirs.includes('north') && z === z0 && x > x0 && x < x1) ||
      (openDirs.includes('south') && z === z1 && x > x0 && x < x1) ||
      (openDirs.includes('west') && x === x0 && z > z0 && z < z1) ||
      (openDirs.includes('east') && x === x1 && z > z0 && z < z1);
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      const corner = (x === x0 || x === x1) && (z === z0 || z === z1);
      const edge = x === x0 || x === x1 || z === z0 || z === z1;
      s.set(x, y, z, (x === mx || z === mz) ? ANDESITE : TRIM);
      for (let yy = y + 1; yy <= y + 4; yy++) {
        if (corner) s.set(x, yy, z, yy === y + 4 ? TRIM : 'stone_bricks');
        else if (edge && !isOpen(x, z)) {
          if (yy === y + 1) s.set(x, yy, z, 'stone_brick_wall');
          else if (yy === y + 4) s.set(x, yy, z, TRIM);
          else s.set(x, yy, z, 'air');
        } else s.set(x, yy, z, yy === y + 4 && edge ? TRIM : 'air');
      }
      // Sealed pyramidal hipped roof matching height y+5..y+7 of connecting cloisters
      const ring = Math.max(Math.abs(x - mx), Math.abs(z - mz));
      if (ring === 2) s.set(x, y + 5, z, ROOF);
      else if (ring === 1) { s.set(x, y + 5, z, 'dark_oak_planks'); s.set(x, y + 6, z, ROOF); }
      else { s.set(x, y + 5, z, 'dark_oak_planks'); s.set(x, y + 6, z, ROOF); s.set(x, y + 7, z, ROOF); s.set(x, y + 8, z, 'deepslate_brick_wall'); }
    }
    hangLantern(s, mx, y + 4, mz);
  }

  /** Covered elevated stone bridge (width 5, arched underside, recessed arrow slits, sealed pitched roof). */
  function stoneBridge(s, x0, z0, x1, z1, y, axis) {
    const alongX = axis === 'x';
    const mid = alongX ? Math.round((z0 + z1) / 2) : Math.round((x0 + x1) / 2);
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      const side = alongX ? (z === z0 || z === z1) : (x === x0 || x === x1);
      const k = alongX ? x - x0 : z - z0;
      const len = alongX ? x1 - x0 : z1 - z0;
      const c = alongX ? z : x, c0 = alongX ? z0 : x0, c1 = alongX ? z1 : x1;
      s.set(x, y, z, side ? TRIM : ANDESITE);
      const fSide = alongX ? (z === z0 ? 'south' : 'north') : (x === x0 ? 'east' : 'west');
      if (side) s.set(x, y - 1, z, st('deepslate_brick_stairs', fSide, 'top'));
      else if (k === 0 || k === len) s.set(x, y - 1, z, TRIM);
      for (let yy = y + 1; yy <= y + 4; yy++) {
        if (side) {
          const win = yy >= y + 2 && yy <= y + 3 && k % 2 === 1;
          s.set(x, yy, z, yy === y + 4 ? TRIM : win ? 'iron_bars' : SB(x, yy, z));
        } else s.set(x, yy, z, 'air');
      }
      const fLo = alongX ? 'south' : 'east', fHi = alongX ? 'north' : 'west';
      if (c === c0) s.set(x, y + 5, z, st(ROOF_ST, fLo));
      else if (c === c1) s.set(x, y + 5, z, st(ROOF_ST, fHi));
      else if (c === mid) { s.set(x, y + 5, z, ROOF); s.set(x, y + 6, z, `${ROOF_SL}[type=bottom]`); }
      else s.set(x, y + 5, z, ROOF);
      if (!side && c === mid && k === Math.floor(len / 2)) hangLantern(s, x, y + 4, z);
    }
  }

  /** Solid survival-walkable stair run with full support underneath and clean headroom cutout. */
  function solidStair(s, x, y, z, dir, n, width = 2, stairBlock = 'dark_oak_stairs', fillBlock = 'dark_oak_planks') {
    const D = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] }[dir];
    const side = [D[1] !== 0 ? 1 : 0, D[0] !== 0 ? 1 : 0];
    for (let k = 0; k < n; k++) for (let w = 0; w < width; w++) {
      const xx = x + D[0] * k + side[0] * w, zz = z + D[1] * k + side[1] * w;
      s.set(xx, y + k, zz, st(stairBlock, dir));
      for (let yy = y; yy < y + k; yy++) s.set(xx, yy, zz, fillBlock);
      for (let yy = y + k + 1; yy <= y + k + 4; yy++) s.set(xx, yy, zz, 'air');
    }
  }

  /**
   * Issue #54 (user: "the castle gates are badly designed - you can walk round the iron gate; the portcullis should
   * fill the whole gate, the gate is not tall enough, and the gate should have no rooms of its own: one cuboid open
   * space with the gate - iron bars, or thick bars of your own design"): the ground storeys of a gatehouse are one
   * tall vaulted gate hall (x0..x1, z0..z1 are the gatehouse walls), open through both end walls by a tall arch, with
   * a portcullis of iron bars across the hall's whole width and height just inside the outer arch (outZ) - nothing
   * round it to slip past. Lanterns on the pilasters, ribs along the vault, a worn paved floor.
   */
  function gateHall(s, x0, z0, x1, z1, y0, h, gateW, outZ, wallMat) {
    for (let x = x0 + 1; x <= x1 - 1; x++) for (let z = z0 + 1; z <= z1 - 1; z++) {
      s.set(x, y0, z, x === x0 + 1 || x === x1 - 1 ? TRIM : H(x, y0, z) < 0.2 ? 'cracked_stone_bricks' : (x + z) % 2 ? ANDESITE : 'stone_bricks');
      for (let y = y0 + 1; y <= y0 + h; y++) s.set(x, y, z, 'air');
    }
    // side walls: pilasters with lanterns, a rib of upside-down stairs along each side of the vault
    for (let z = z0 + 1; z <= z1 - 1; z++) for (const [x, inDir] of [[x0 + 1, 'east'], [x1 - 1, 'west']]) {
      const wallX = x === x0 + 1 ? x0 : x1;
      for (let y = y0 + 1; y <= y0 + h; y++) s.set(wallX, y, z, (z - z0) % 3 === 0 ? TRIM : wallMat(wallX, y, z));
      s.set(x, y0 + h, z, st('deepslate_brick_stairs', inDir === 'east' ? 'west' : 'east', 'top'));
      if ((z - z0) % 3 === 0) s.set(x, y0 + 4, z, `wall_torch[facing=${inDir}]`);
    }
    for (let x = x0 + 2; x <= x1 - 2; x += 3) for (let z = z0 + 1; z <= z1 - 1; z++) s.set(x, y0 + h, z, TRIM);   // cross ribs
    const cx = Math.round((x0 + x1) / 2), gx = cx - Math.floor(gateW / 2);
    for (const z of [z0, z1]) {
      for (let x = x0 + 1; x <= x1 - 1; x++) for (let y = y0 + 1; y <= y0 + h; y++) s.set(x, y, z, wallMat(x, y, z));
      archDoor(s, gx, y0, z, gateW, h - 1, 'x', 1);
      s.set(gx - 1, y0 + h - 1, z, TRIM).set(gx + gateW, y0 + h - 1, z, TRIM);
    }
    // the portcullis: iron bars over the hall's whole cross-section, a beam of dark stone above it
    const pz = outZ === z1 ? z1 - 1 : z0 + 1;
    for (let x = x0 + 1; x <= x1 - 1; x++) {
      for (let y = y0 + 1; y <= y0 + h - 1; y++) s.set(x, y, pz, 'iron_bars');
      s.set(x, y0 + h, pz, 'polished_deepslate');
    }
  }

  /** Concrete furniture helpers per #54 guide. */
  // issue #54 (user: "the upper bunk looks like it floats - rest it on trapdoors, with posts beside it"): the upper bed
  // lies on a deck of closed top trapdoors, a log post and a fence post stand on the open side.
  function bunkBed(s, x, y, z, headFacing, color = 'red') {
    const d = { north: [0, 1], south: [0, -1], east: [-1, 0], west: [1, 0] }[headFacing];
    const fx = x + d[0], fz = z + d[1];
    const free = (xx, zz) => { let n = 0; while (n < 5 && (s.get(xx, y + n, zz) || 'air') === 'air') n++; return n; };
    s.set(x, y, z, `${color}_bed[facing=${headFacing},part=head,occupied=false]`);
    s.set(fx, y, fz, `${color}_bed[facing=${headFacing},part=foot,occupied=false]`);
    s.set(x, y + 1, z, `spruce_trapdoor[facing=${headFacing},half=top,open=false,powered=false,waterlogged=false]`);
    s.set(fx, y + 1, fz, `spruce_trapdoor[facing=${headFacing},half=top,open=false,powered=false,waterlogged=false]`);
    s.set(x, y + 2, z, `${color}_bed[facing=${headFacing},part=head,occupied=false]`);
    s.set(fx, y + 2, fz, `${color}_bed[facing=${headFacing},part=foot,occupied=false]`);
    const sx = d[1] !== 0 ? 1 : 0, sz = d[0] !== 0 ? 1 : 0;
    for (const sg of [1, -1]) {
      const px = x + sx * sg, pz = z + sz * sg, qx = fx + sx * sg, qz = fz + sz * sg;
      if (free(px, pz) >= 3 && free(qx, qz) >= 3) {   // the open side: two posts
        const h = Math.min(free(px, pz), 4);
        for (let yy = y; yy < y + h; yy++) s.set(px, yy, pz, 'stripped_spruce_log[axis=y]');
        for (let yy = y; yy < y + Math.min(free(qx, qz), 3); yy++) s.set(qx, yy, qz, 'spruce_fence');
        break;
      }
    }
  }
  function deskSet(s, x, y, z, facing) {
    const d = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] }[facing];
    const side = [d[1] !== 0 ? 1 : 0, d[0] !== 0 ? 1 : 0];
    const opp = { north: 'south', south: 'north', east: 'west', west: 'east' }[facing];
    s.set(x, y, z, st('dark_oak_stairs', opp, 'top'));
    s.set(x + side[0], y, z + side[1], 'dark_oak_slab[type=top]');
    s.set(x + side[0] * 2, y, z + side[1] * 2, st('dark_oak_stairs', opp, 'top'));
    s.set(x, y + 1, z, 'candle[candles=2,lit=true,waterlogged=false]');
    s.set(x + side[0] * 2, y + 1, z + side[1] * 2, 'flower_pot');
    s.set(x + side[0] + d[0], y, z + side[1] + d[1], st('dark_oak_stairs', opp));
  }
  function longTable(s, x0, x1, y, z, chairs = true) {
    for (let x = x0; x <= x1; x++) {
      s.set(x, y, z, (x === x0 || x === x1) ? 'dark_oak_fence' : 'dark_oak_slab[type=top]');
      if (x === x0 || x === x1) s.set(x, y + 1, z, 'dark_oak_trapdoor[facing=north,half=bottom,open=false]');
      if (chairs && x > x0 && x < x1 && (x - x0) % 2 === 1) {
        s.set(x, y, z - 1, st('dark_oak_stairs', 'south'));
        s.set(x, y, z + 1, st('dark_oak_stairs', 'north'));
      }
      if (x > x0 && x < x1 && (x - x0) % 3 === 1) {
        s.set(x, y + 1, z, (x % 2 === 0) ? 'candle[candles=3,lit=true,waterlogged=false]' : 'flower_pot');
      }
    }
  }
  function fireplace(s, x, y, z, facing, chimneyTop) {
    const opp = { north: 'south', south: 'north', east: 'west', west: 'east' }[facing];
    const side = (facing === 'north' || facing === 'south') ? [1, 0] : [0, 1];
    s.set(x, y, z, `campfire[lit=true,facing=${facing},signal_fire=false,waterlogged=false]`);
    s.set(x - side[0], y, z - side[1], 'stone_bricks'); s.set(x + side[0], y, z + side[1], 'stone_bricks');
    s.set(x - side[0], y + 1, z - side[1], 'stone_bricks'); s.set(x + side[0], y + 1, z + side[1], 'stone_bricks');
    s.set(x, y + 1, z, 'iron_bars');
    s.set(x - side[0], y + 2, z - side[1], st('deepslate_brick_stairs', opp, 'top'));
    s.set(x, y + 2, z, TRIM);
    s.set(x + side[0], y + 2, z + side[1], st('deepslate_brick_stairs', opp, 'top'));
    for (let yy = y + 3; yy <= chimneyTop; yy++) s.set(x, yy, z, yy === chimneyTop ? 'deepslate_brick_wall' : 'deepslate_bricks');
  }
  /** Sculpted crow-cultist statue on a chiseled plinth using stairs, slabs, walls for refined silhouette. */
  function crowStatue(s, x, y, z, facing, mat = 'polished_andesite', head = 'calcite') {
    const d = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] }[facing];
    const opp = { north: 'south', south: 'north', east: 'west', west: 'east' }[facing];
    const left = [-d[1], d[0]], right = [d[1], -d[0]];
    s.set(x, y, z, 'chiseled_deepslate');
    s.set(x + d[0], y, z + d[1], st('deepslate_brick_stairs', opp));
    s.set(x, y + 1, z, mat);
    s.set(x, y + 2, z, 'stone_bricks');
    s.set(x + left[0], y + 2, z + left[1], st('polished_andesite_stairs', facing, 'top'));
    s.set(x + right[0], y + 2, z + right[1], st('polished_andesite_stairs', facing, 'top'));
    s.set(x, y + 3, z, head);
    s.set(x + d[0], y + 3, z + d[1], 'diorite_wall');
    s.set(x, y + 4, z, 'deepslate_brick_slab[type=bottom]');
  }
  /** Cantilevered round bartizan turret corbelled out from an upper corner, with pointed spire. */
  function bartizan(s, cx, cz, yBase, rad = 2.4, h = 6) {
    for (let k = 0; k < 2; k++) {
      const r = rad - 1 + k * 0.8;
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        for (let z = Math.floor(cz - r - 1); z <= Math.ceil(cz + r + 1); z++) {
          if (Math.hypot(x - cx, z - cz) <= r + 0.25) s.set(x, yBase + k, z, k === 0 ? 'deepslate_bricks' : TRIM);
        }
      }
    }
    const y0 = yBase + 2, y1 = y0 + h;
    for (let x = Math.floor(cx - rad - 1); x <= Math.ceil(cx + rad + 1); x++) {
      for (let z = Math.floor(cz - rad - 1); z <= Math.ceil(cz + rad + 1); z++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > rad + 0.3) continue;
        const shell = d > rad - 0.9;
        for (let y = y0; y <= y1; y++) {
          if (shell) {
            const slit = y >= y0 + 2 && y <= y0 + 3 && (x === Math.round(cx) || z === Math.round(cz));
            s.set(x, y, z, y === y1 ? TRIM : slit ? 'iron_bars' : SB(x, y, z));
          } else s.set(x, y, z, 'air');
        }
      }
    }
    spireRoof(s, cx, cz, rad, y1 + 1, 6, { roofMat: ROOF, stairMat: ROOF_ST, trimMat: TRIM });
  }

  // =========================================================================================== 1. KNIGHTS' KEEP (骑士城堡)
  function knightsCastle(seed) {
    const r = rng(seed), W = 67, D = 69, Hh = 44, s = new Struct(W, Hh, D), g = 0;
    const M_WALL = keepWall(false, g);
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
      s.set(x, 0, z, r.chance(0.75) ? 'grass_block[snowy=false]' : r.pick(['coarse_dirt', 'gravel', 'stone']));
      for (let y = 1; y < Hh; y++) s.set(x, y, z, 'air');
    }

    // ---- Outer walkable curtain wall (x: 5..61, z: 5..60; thickness 3, wall-walk y=10, merlons y=11)
    const WX0 = 5, WX1 = 61, WZ0 = 5, WZ1 = 60, wallH = 10;
    for (let x = WX0; x <= WX1; x++) for (let z = WZ0; z <= WZ1; z++) {
      const dOuter = Math.min(x - WX0, WX1 - x, z - WZ0, WZ1 - z);
      if (dOuter > 2) {
        s.set(x, 0, z, H(x, 0, z) < 0.45 ? 'stone_bricks' : H(x, 1, z) < 0.55 ? 'cobbled_deepslate' : 'gravel');
        continue;
      }
      const isOuter = dOuter === 0, isMid = dOuter === 1, isInner = dOuter === 2;
      for (let y = 0; y <= wallH; y++) {
        if (y === 0) s.set(x, y, z, PLINTH(x, y, z));
        else if (y === wallH) s.set(x, y, z, isMid ? ANDESITE : TRIM);
        else if (isOuter) {
          const along = (x === WX0 || x === WX1) ? z : x;
          const slit = along % 6 === 3 && y >= 5 && y <= 6;
          s.set(x, y, z, y === wallH - 1 ? TRIM : slit ? 'iron_bars' : M_WALL(x, y, z));
        } else s.set(x, y, z, DS(x, y, z));
      }
      if (isOuter) s.set(x, wallH + 1, z, (x + z) % 2 === 0 ? DS(x, wallH + 1, z) : 'deepslate_brick_slab[type=bottom]');
      if (isInner) s.set(x, wallH + 1, z, (x + z) % 4 === 0 ? 'deepslate_brick_wall' : 'air');
    }
    // Exterior pilasters & machicolation corbels on curtain walls
    for (let x = WX0 + 4; x <= WX1 - 4; x++) {
      const pil = x % 6 === 0;
      for (const [z, nz, fIn] of [[WZ0, -1, 'south'], [WZ1, 1, 'north']]) {
        s.set(x, 1, z + nz, pil ? PLINTH(x, 1, z + nz) : st('deepslate_brick_stairs', fIn));
        if (pil) for (let y = 2; y <= wallH; y++) s.set(x, y, z + nz, y === wallH ? TRIM : 'deepslate_brick_wall');
        else s.set(x, wallH - 1, z + nz, st('deepslate_brick_stairs', fIn, 'top'));
      }
    }
    for (let z = WZ0 + 4; z <= WZ1 - 4; z++) {
      const pil = z % 6 === 0;
      for (const [x, nx, fIn] of [[WX0, -1, 'east'], [WX1, 1, 'west']]) {
        s.set(x + nx, 1, z, pil ? PLINTH(x + nx, 1, z) : st('deepslate_brick_stairs', fIn));
        if (pil) for (let y = 2; y <= wallH; y++) s.set(x + nx, y, z, y === wallH ? TRIM : 'deepslate_brick_wall');
        else s.set(x + nx, wallH - 1, z, st('deepslate_brick_stairs', fIn, 'top'));
      }
    }

    // ---- 4 Corner Towers with REAL 3x3 spiral staircases leading up to walkable curtain walls + pointed spires
    const corners = [
      { cx: 6, cz: 6, doors: [[1, 0], [0, 1]], court: [1, 1] },
      { cx: 60, cz: 6, doors: [[-1, 0], [0, 1]], court: [-1, 1] },
      { cx: 60, cz: 59, doors: [[-1, 0], [0, -1]], court: [-1, -1] },
      { cx: 6, cz: 59, doors: [[1, 0], [0, -1]], court: [1, -1] },
    ];
    for (const t of corners) {
      spiralTower(s, t.cx, t.cz, 4.3, 0, 18, {
        mat: M_WALL, floor: FLOOR, floors: [wallH, 14], spiralTop: 14, slits: true, top: 'spire', spireH: 9,
      });
      for (const [dx, dz] of t.doors) {
        for (let k = 2; k <= 5; k++) {
          const px = t.cx + dx * k, pz = t.cz + dz * k;
          for (let y = wallH + 1; y <= wallH + 3; y++) s.set(px, y, pz, 'air');
          s.set(px, wallH, pz, ANDESITE);
        }
      }
      // Wide 2-block orthogonal courtyard portal into tower ground floor (never a blocked diagonal 1-block gap!)
      const sx = t.court[0], sz = t.court[1];
      for (let a = 2; a <= 5; a++) for (let b = 2; b <= 3; b++) {
        for (const [px, pz] of [[t.cx + sx * a, t.cz + sz * b], [t.cx + sx * b, t.cz + sz * a]]) {
          for (let y = 1; y <= 3; y++) s.set(px, y, pz, 'air');
          s.set(px, 0, pz, ANDESITE);
        }
      }
      // Also ensure clean 2-wide opening at wall-walk level onto both curtain walls
      for (const [dx, dz] of t.doors) {
        const perp = dx !== 0 ? [0, t.court[1]] : [t.court[0], 0];
        for (let k = 2; k <= 5; k++) for (let w = 0; w <= 1; w++) {
          const px = t.cx + dx * k + perp[0] * w, pz = t.cz + dz * k + perp[1] * w;
          for (let y = wallH + 1; y <= wallH + 3; y++) s.set(px, y, pz, 'air');
          s.set(px, wallH, pz, ANDESITE);
        }
      }
    }

    // ---- South Gatehouse (x: 26..40, z: 54..63, 2 floors: y=0..6, y=6..12, linked to wall-walk at y=10)
    stoneHall(s, 26, 54, 40, 63, 0, 2, 6, { roof: 'crenel', wallMat: M_WALL });
    gateHall(s, 26, 54, 40, 63, 0, 11, 7, 63, M_WALL);
    for (const tx of [25, 41]) {
      spiralTower(s, tx, 61, 3.2, 0, 16, { mat: M_WALL, floor: FLOOR, floors: [6, 12], spiralTop: 12, slits: true, top: 'spire', spireH: 7 });
      const dirX = tx < 33 ? 1 : -1;
      for (let k = 2; k <= 4; k++) for (const fy of [12]) {
        s.set(tx + dirX * k, fy, 60, ANDESITE);
        for (let y = fy + 1; y <= fy + 3; y++) s.set(tx + dirX * k, y, 60, 'air');
      }
    }
    banner(s, 29, 5, 64, 'red', 'south'); banner(s, 37, 5, 64, 'blue', 'south');
    for (let z = 64; z < D; z++) for (let x = 30; x <= 36; x++) s.set(x, 0, z, (x === 30 || x === 36) ? 'cobbled_deepslate' : r.chance(0.5) ? 'stone_bricks' : 'gravel');
    // (the gatehouse's roof is reached from its two flanking towers; its ground storeys are the gate hall)
    // Smooth wall-walk stair steps from gatehouse battlements (y=12) down to curtain wall-walk (y=10)
    for (const [gx, dir] of [[25, 'west'], [41, 'east']]) {
      const dx = dir === 'west' ? -1 : 1;
      // Clear gatehouse side parapet block (x=26 or x=40) so player steps straight onto stairs!
      const parapetX = dir === 'west' ? 26 : 40;
      for (let y = 13; y <= 15; y++) { s.set(parapetX, y, 59, 'air'); s.set(parapetX, y, 58, 'air'); }
      s.set(parapetX, 12, 59, ANDESITE);
      for (let k = 0; k < 2; k++) {
        const px = gx + dx * k;
        s.set(px, 11 - k, 59, st('deepslate_brick_stairs', dir === 'west' ? 'east' : 'west'));
        s.set(px, 10 - k, 59, DS(px, 10 - k, 59));
        for (let y = 12 - k; y <= 15; y++) s.set(px, y, 59, 'air');
      }
    }
    // the portcullis winch on the roof, over the bars
    s.set(33, 13, 61, 'lever[face=floor,facing=south,powered=false]');
    s.set(32, 13, 61, 'barrel[facing=up,open=false]'); s.set(34, 13, 61, 'barrel[facing=up,open=false]');
    hangLantern(s, 33, 11, 58);
    mob(s, 31, 1, 56, 'living_shield'); mob(s, 35, 1, 56, 'living_shield');
    mob(s, 33, 13, 60, 'turret_operator');

    // ---- Grand Hall: Long High-Ceiling Gothic Nave (x: 19..47, z: 9..25; interior 27x15, ceiling HEIGHT 10!)
    const HX0 = 19, HX1 = 47, HZ0 = 9, HZ1 = 25, HH = 10;
    stoneHall(s, HX0, HZ0, HX1, HZ1, 0, 1, HH, {
      roof: 'gable', axis: 'x', wallMat: M_WALL, groundFloor: ANDESITE, stepped: true, overhang: 1,
      windows: false,
    });
    // Tall recessed Gothic lancets ONLY between niches/banners so all wall banners & weapon frames mount on solid stone!
    for (const x of [21, 29, 37, 45]) {
      for (let y = 3; y <= 7; y++) {
        s.set(x, y, HZ0, y === 7 ? 'deepslate_brick_slab[type=top]' : 'gray_stained_glass_pane');
      }
    }
    for (const x of [22, 28, 38, 44]) {
      for (let y = 3; y <= 7; y++) {
        s.set(x, y, HZ1, y === 7 ? 'deepslate_brick_slab[type=top]' : 'gray_stained_glass_pane');
      }
    }
    // Flanking Gothic colonnades (z = 13 and z = 21) + overhead stone arch ribs
    for (const px of [23, 29, 37, 43]) {
      for (const pz of [13, 21]) {
        for (let y = 1; y <= HH - 1; y++) s.set(px, y, pz, y === 1 || y === HH - 1 ? 'chiseled_deepslate' : TRIM);
        banner(s, px, 6, pz === 13 ? pz + 1 : pz - 1, (px === 29 || px === 37) ? 'red' : 'blue', pz === 13 ? 'south' : 'north');
      }
      for (let z = HZ0 + 1; z < HZ1; z++) s.set(px, HH, z, TRIM);
      s.set(px, HH - 1, 14, st('deepslate_brick_stairs', 'south', 'top'));
      s.set(px, HH - 1, 20, st('deepslate_brick_stairs', 'north', 'top'));
    }
    archDoor(s, 31, 0, HZ1, 5, 5, 'x', 2);
    // Central crimson-gold-trimmed carpet runner
    for (let x = HX0 + 2; x <= HX1 - 2; x++) for (let z = 15; z <= 19; z++) {
      s.set(x, 0, z, (z === 15 || z === 19) ? TRIM : ANDESITE);
      if (x >= 22 && x <= 44) s.set(x, 1, z, (z === 15 || z === 19) ? 'yellow_carpet' : 'red_carpet');
    }
    for (let z = 20; z <= HZ1 - 1; z++) for (let x = 31; x <= 35; x++) s.set(x, 1, z, (x === 31 || x === 35) ? 'yellow_carpet' : 'red_carpet');
    // 3 Sleeping Knight Niches along North wall (stepped plinths + candelabra + banners + shields/weapons!)
    const niches = [
      { nx: 25, color: 'black', mobId: 'flail_knight', item: 'iron_axe' },
      { nx: 33, color: 'cyan', mobId: 'spectral_knight', item: 'iron_sword' },
      { nx: 41, color: 'brown', mobId: 'magi_knight', item: 'shield' },
    ];
    for (const n of niches) {
      for (let y = 1; y <= 6; y++) {
        s.set(n.nx - 2, y, HZ0 + 1, y === 1 || y === 6 ? 'chiseled_deepslate' : TRIM);
        s.set(n.nx + 2, y, HZ0 + 1, y === 1 || y === 6 ? 'chiseled_deepslate' : TRIM);
      }
      for (let xx = n.nx - 1; xx <= n.nx + 1; xx++) s.set(xx, 6, HZ0 + 1, TRIM);
      s.set(n.nx - 1, 5, HZ0 + 1, st('deepslate_brick_stairs', 'east', 'top'));
      s.set(n.nx + 1, 5, HZ0 + 1, st('deepslate_brick_stairs', 'west', 'top'));
      for (let xx = n.nx - 1; xx <= n.nx + 1; xx++) {
        s.set(xx, 1, HZ0 + 1, TRIM);
        s.set(xx, 1, HZ0 + 2, TRIM);
        s.set(xx, 1, HZ0 + 3, st('deepslate_brick_stairs', 'north'));
      }
      candelabra(s, n.nx - 2, 1, HZ0 + 3, 3);
      candelabra(s, n.nx + 2, 1, HZ0 + 3, 3);
      banner(s, n.nx, 4, HZ0 + 1, n.color, 'south');
      frameItem(s, n.nx - 1, 3, HZ0 + 1, 'south', 'shield');
      frameItem(s, n.nx + 1, 3, HZ0 + 1, 'south', n.item);
      mob(s, n.nx, 2, HZ0 + 2, n.mobId, { Rotation: [{ t: 5, v: 0 }, { t: 5, v: 0 }] });
    }
    // 3 Giant chained candle chandeliers along the Gothic nave
    for (const cx of [26, 33, 40]) chandelier(s, cx, HH - 1, 17, 3, true);
    for (const [bx, bz] of [[21, 23], [45, 23], [21, 11], [45, 11]]) brazier(s, bx, 1, bz);
    for (const wx of [25, 41]) {
      banner(s, wx, 5, HZ1 - 1, 'red', 'north');
      frameItem(s, wx - 1, 3, HZ1 - 1, 'north', 'shield');
      frameItem(s, wx + 1, 3, HZ1 - 1, 'north', 'iron_sword');
    }
    s.chest(45, 1, 14, 'west', 'glory_castle');
    s.set(21, 1, 14, 'barrel[facing=up,open=false]'); s.set(21, 2, 14, 'candle[candles=3,lit=true,waterlogged=false]');

    // ---- Chapel: Narrow Vaulted Hall (7x13 interior -> x: 50..58, z: 14..28; ceiling HEIGHT 8!)
    const CX0 = 50, CX1 = 58, CZ0 = 14, CZ1 = 28, CH = 8;
    stoneHall(s, CX0, CZ0, CX1, CZ1, 0, 1, CH, {
      roof: 'gable', axis: 'z', wallMat: M_WALL, groundFloor: ANDESITE, stepped: true, overhang: 1,
      windows: false,
    });
    for (let z = CZ0 + 2; z <= CZ1 - 2; z += 3) {
      for (let y = 2; y <= 5; y++) {
        const gCol = (z % 2 === 0) ? 'blue_stained_glass_pane' : 'red_stained_glass_pane';
        s.set(CX1, y, z, y === 5 ? 'deepslate_brick_slab[type=top]' : gCol);
        if (z < 16 || z > 20) s.set(CX0, y, z, y === 5 ? 'deepslate_brick_slab[type=top]' : gCol);
      }
    }
    // High stained-glass sanctuary lancet above the north altar banner (keeps y=1..5 solid stone behind altar banners!)
    s.set(54, 6, CZ0, 'red_stained_glass_pane'); s.set(54, 7, CZ0, 'deepslate_brick_slab[type=top]');
    for (let z = CZ0 + 3; z <= CZ1 - 3; z += 3) {
      for (let x = CX0 + 1; x < CX1; x++) s.set(x, CH, z, TRIM);
      s.set(CX0 + 1, CH - 1, z, st('deepslate_brick_stairs', 'east', 'top'));
      s.set(CX1 - 1, CH - 1, z, st('deepslate_brick_stairs', 'west', 'top'));
    }
    // Gothic stone bell-cote atop the north Chapel gable holding a ceiling-hung bell under a solid capstone
    for (let y = CH + 4; y <= CH + 8; y++) { s.set(53, y, CZ0, TRIM); s.set(55, y, CZ0, TRIM); }
    for (let x = 53; x <= 55; x++) s.set(x, CH + 8, CZ0, TRIM);
    s.set(54, CH + 9, CZ0, 'deepslate_brick_slab[type=bottom]');
    s.set(54, CH + 7, CZ0, 'bell[attachment=ceiling,facing=north,powered=false]');
    // Altar, candles, lectern, rows of dark oak pews
    for (let x = CX0 + 1; x < CX1; x++) for (let z = CZ0 + 1; z <= CZ0 + 3; z++) {
      s.set(x, 1, z, z === CZ0 + 3 ? st('stone_brick_stairs', 'north') : TRIM);
    }
    s.set(54, 2, CZ0 + 1, 'chiseled_deepslate');
    s.set(53, 2, CZ0 + 1, 'red_wool'); s.set(55, 2, CZ0 + 1, 'red_wool');
    s.set(53, 3, CZ0 + 1, 'candle[candles=4,lit=true,waterlogged=false]');
    s.set(54, 3, CZ0 + 1, 'candle[candles=4,lit=true,waterlogged=false]');
    s.set(55, 3, CZ0 + 1, 'candle[candles=4,lit=true,waterlogged=false]');
    banner(s, 54, 5, CZ0 + 1, 'red', 'south');
    banner(s, 52, 4, CZ0 + 1, 'blue', 'south'); banner(s, 56, 4, CZ0 + 1, 'blue', 'south');
    s.set(54, 2, CZ0 + 2, 'lectern[facing=south,has_book=false,powered=false]');
    candelabra(s, CX0 + 1, 2, CZ0 + 2, 3); candelabra(s, CX1 - 1, 2, CZ0 + 2, 3);
    for (let z = CZ0 + 4; z <= CZ1 - 1; z++) s.set(54, 1, z, 'red_carpet');
    for (const pz of [20, 22, 24, 26]) {
      s.set(51, 1, pz, st('dark_oak_stairs', 'north')); s.set(52, 1, pz, st('dark_oak_stairs', 'north'));
      s.set(56, 1, pz, st('dark_oak_stairs', 'north')); s.set(57, 1, pz, st('dark_oak_stairs', 'north'));
    }
    chandelier(s, 54, CH - 1, 22, 2, false);
    s.chest(CX1 - 1, 1, CZ1 - 1, 'west', 'glory_castle');

    // ---- Barracks (West wing, x: 9..18, z: 26..49; compact height 5, partitioned into 3 cozy bays!)
    stoneHall(s, 9, 26, 18, 49, 0, 1, 5, { roof: 'gable', axis: 'z', wallMat: M_WALL, groundFloor: FLOOR, stepped: true });
    for (const pz of [33, 41]) {
      for (let x = 10; x <= 17; x++) for (let y = 1; y <= 4; y++) s.set(x, y, pz, y === 4 ? 'dark_oak_planks' : 'stone_bricks');
      archDoor(s, 14, 0, pz, 2, 3, 'x', 1, 'dark_oak_stairs');
    }
    archDoor(s, 18, 0, 36, 3, 3, 'z', 1); // East to courtyard
    // Bay 1 (North Dorm)
    bunkBed(s, 10, 1, 28, 'west', 'red'); bunkBed(s, 10, 1, 31, 'west', 'blue');
    s.set(17, 1, 28, 'barrel[facing=up,open=false]'); s.set(17, 2, 28, 'barrel[facing=up,open=false]');
    s.chest(17, 1, 31, 'west', 'glory_castle');
    hangLantern(s, 14, 4, 29);
    // Bay 2 (Middle Mess)
    fireplace(s, 10, 1, 37, 'east', 12);
    longTable(s, 12, 16, 1, 37, true);
    hangLantern(s, 14, 4, 37);
    // Bay 3 (South Dorm)
    bunkBed(s, 10, 1, 43, 'west', 'blue'); bunkBed(s, 10, 1, 46, 'west', 'red');
    armorStand(s, 16, 1, 43, 90, 'iron');
    frameItem(s, 17, 2, 45, 'west', 'shield'); frameItem(s, 17, 2, 46, 'west', 'iron_sword');
    s.set(17, 1, 47, 'barrel[facing=up,open=false]');
    hangLantern(s, 14, 4, 45);

    // ---- Armory & Forge (East wing, x: 47..58, z: 33..49; compact height 5, partitioned into Armory + Forge!)
    stoneHall(s, 47, 33, 58, 49, 0, 1, 5, { roof: 'gable', axis: 'z', wallMat: M_WALL, groundFloor: ANDESITE, stepped: true });
    for (let x = 48; x <= 57; x++) for (let y = 1; y <= 4; y++) s.set(x, y, 42, y === 4 ? TRIM : 'stone_bricks');
    archDoor(s, 51, 0, 42, 2, 3, 'x', 1);
    archDoor(s, 47, 0, 36, 3, 3, 'z', 1); // West to courtyard / training yard
    // Armory (z=34..41): wall-to-wall armor stands, grindstones, weapon chests, central rack
    for (const z of [35, 37, 39, 41]) armorStand(s, 57, 1, z, 90, z % 4 === 1 ? 'iron' : 'chain');
    for (const x of [49, 51, 55]) armorStand(s, x, 1, 34, 0, 'iron');
    s.set(50, 1, 41, 'grindstone[face=floor,facing=north]');
    s.set(54, 1, 41, 'grindstone[face=floor,facing=north]');
    s.set(52, 1, 37, 'dark_oak_slab[type=top]'); s.set(53, 1, 37, 'dark_oak_slab[type=top]');
    s.set(52, 2, 37, 'candle[candles=3,lit=true,waterlogged=false]');
    s.chest(48, 1, 34, 'east', 'glory_castle');
    s.chest(48, 1, 40, 'east', 'glory_castle');
    for (const z of [36, 38, 40]) frameItem(s, 57, 3, z, 'west', z === 38 ? 'crossbow' : 'iron_sword');
    banner(s, 53, 3, 41, 'red', 'north');
    hangLantern(s, 52, 4, 37);
    // Forge (z=43..48): blast furnaces + chimney, anvils, smithing tables, cauldron, stock
    s.set(56, 1, 48, 'blast_furnace[facing=north,lit=true]'); s.set(55, 1, 48, 'blast_furnace[facing=north,lit=true]');
    for (let y = 2; y <= 13; y++) { s.set(56, y, 48, y === 13 ? 'deepslate_brick_wall' : 'deepslate_bricks'); s.set(55, y, 48, y === 13 ? 'deepslate_brick_wall' : 'deepslate_bricks'); }
    s.set(53, 1, 48, 'anvil[facing=north]'); s.set(52, 1, 48, 'smithing_table');
    s.set(50, 1, 48, 'water_cauldron[level=3]'); s.set(49, 1, 48, 'grindstone[face=floor,facing=north]');
    s.set(48, 1, 44, 'barrel[facing=up,open=false]'); s.set(48, 2, 44, 'barrel[facing=up,open=false]');
    s.set(48, 1, 46, 'iron_block'); s.set(49, 1, 46, 'coal_block');
    hangLantern(s, 52, 4, 45);

    // ---- Sealed Pitched-Roof Cloisters with clean L-Corner Pavilions (100% open walkthrough, zero roof gaps!)
    // NW Link: Grand Hall West (x=19, z=16..18) <-> NW Corner Pavilion (12..16, 15..19) <-> Barracks North (z=26)
    cloister(s, 16, 15, 19, 19, 0, 'x');
    cloister(s, 12, 19, 16, 26, 0, 'z');
    cloisterCorner(s, 12, 15, 0, ['east', 'south']);
    archDoor(s, 19, 0, 16, 3, 3, 'z', 2);
    archDoor(s, 13, 0, 26, 3, 3, 'x', 2);
    // NE Link: Grand Hall East (x=47) <-> Chapel West (x=50)
    cloister(s, 47, 16, 50, 20, 0, 'x');
    archDoor(s, 47, 0, 17, 3, 3, 'z', 2);
    archDoor(s, 50, 0, 17, 3, 3, 'z', 2);
    // East Link: Chapel South (z=28) <-> Armory North (z=33)
    cloister(s, 52, 28, 56, 33, 0, 'z');
    archDoor(s, 53, 0, 28, 3, 3, 'x', 2);
    archDoor(s, 53, 0, 33, 3, 3, 'x', 2);
    // SW Link: Barracks South (z=49) <-> SW Corner Pavilion (12..16, 53..57) <-> Gatehouse West (x=26)
    cloister(s, 12, 49, 16, 53, 0, 'z');
    cloister(s, 16, 53, 26, 57, 0, 'x');
    cloisterCorner(s, 12, 53, 0, ['north', 'east']);
    archDoor(s, 13, 0, 49, 3, 3, 'x', 2);
    archDoor(s, 26, 0, 54, 3, 3, 'z', 2);
    // SE Link: Forge South (z=49) <-> SE Corner Pavilion (50..54, 53..57) <-> Gatehouse East (x=40)
    cloister(s, 50, 49, 54, 53, 0, 'z');
    cloister(s, 40, 53, 50, 57, 0, 'x');
    cloisterCorner(s, 50, 53, 0, ['north', 'west']);
    archDoor(s, 51, 0, 49, 3, 3, 'x', 2);
    archDoor(s, 40, 0, 54, 3, 3, 'z', 2);

    // ---- Central Courtyard & Training Yard (x: 21..45, z: 27..52)
    for (let z = 26; z <= 53; z++) for (let x = 31; x <= 35; x++) s.set(x, 0, z, (x === 31 || x === 35) ? TRIM : ANDESITE);
    for (let x = 19; x <= 46; x++) for (let z = 36; z <= 38; z++) s.set(x, 0, z, z === 37 ? ANDESITE : 'stone_bricks');
    // West Melee Training Arena (sand pit, wooden fences, 3 straw dummies)
    for (let x = 21; x <= 29; x++) for (let z = 40; z <= 49; z++) {
      const edge = x === 21 || x === 29 || z === 40 || z === 49;
      if (edge) {
        const gate = (x === 25 && z === 40) || (x === 29 && z === 44);
        s.set(x, 1, z, gate ? `dark_oak_fence_gate[facing=${x === 25 ? 'north' : 'east'},in_wall=false,open=false,powered=false]` : 'dark_oak_fence');
      } else s.set(x, 0, z, r.chance(0.7) ? 'sand' : 'coarse_dirt');
    }
    for (const [dx, dz] of [[24, 43], [26, 46]]) {
      s.set(dx, 1, dz, 'dark_oak_fence'); s.set(dx, 2, dz, 'hay_block[axis=y]');
      s.set(dx - 1, 2, dz, 'dark_oak_fence'); s.set(dx + 1, 2, dz, 'dark_oak_fence');
      s.set(dx, 3, dz, 'carved_pumpkin[facing=east]');
    }
    // issue #54: armour stands are furniture, not dummies - an archery target post instead
    s.set(23, 1, 47, 'hay_block[axis=y]').set(23, 2, 47, 'target[power=0]');
    // East Archery Range (fences, targets, hay backstops)
    for (let x = 37; x <= 45; x++) for (let z = 40; z <= 49; z++) {
      const edge = x === 37 || x === 45 || z === 40 || z === 49;
      if (edge) {
        const gate = (x === 41 && z === 40) || (x === 37 && z === 44);
        s.set(x, 1, z, gate ? `dark_oak_fence_gate[facing=${x === 41 ? 'north' : 'west'},in_wall=false,open=false,powered=false]` : 'dark_oak_fence');
      } else s.set(x, 0, z, r.chance(0.6) ? 'coarse_dirt' : 'gravel');
    }
    for (const tx of [39, 41, 43]) {
      s.set(tx, 1, 47, 'dark_oak_fence'); s.set(tx, 2, 47, 'target[power=0]');
      s.set(tx, 1, 48, 'hay_block[axis=y]'); s.set(tx, 2, 48, 'hay_block[axis=y]');
    }
    for (const [lx, lz] of [[28, 28], [38, 28], [28, 35], [38, 35], [28, 51], [38, 51]]) {
      s.set(lx, 1, lz, 'stone_brick_wall'); s.set(lx, 2, lz, 'deepslate_brick_wall');
      s.set(lx, 3, lz, 'lantern[hanging=false,waterlogged=false]');
    }
    K.windowBoxes(s, { stair: 'deepslate_brick', minY: 3, plants: ['potted_red_tulip', 'potted_fern', 'potted_oxeye_daisy', 'potted_cornflower', 'potted_poppy'] });
    return K.finish(s, { ground: 0 }).save('knights_keep/1');
  }

  // =========================================================================================== 2. QUEEN'S CASTLE (女王城堡 Boss)
  function queensCastle(seed) {
    const r = rng(seed), W = 99, D = 101, Hh = 72, G = 5, s = new Struct(W, Hh, D);
    const g = G;
    const M_DARK = keepWall(true, g);
    const M_LIGHT = keepWall(false, g);

    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
      for (let y = 0; y < G; y++) s.set(x, y, z, y < G - 1 ? 'stone' : 'dirt');
      s.set(x, G, z, r.chance(0.78) ? 'snow_block' : 'gravel');
      for (let y = G + 1; y < Hh; y++) s.set(x, y, z, 'air');
    }

    // ---- Outer Octagonal Curtain Wall (cohesive stone-brick panels framed by dark deepslate plinth, pilasters & stringcourses!)
    const P = [[10, 16], [30, 6], [68, 6], [88, 16], [92, 56], [82, 90], [16, 90], [6, 56]];
    const segDist = (px, pz, ax, az, bx, bz) => {
      const vx = bx - ax, vz = bz - az;
      const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz)));
      return Math.hypot(px - ax - vx * t, pz - az - vz * t);
    };
    const insidePoly = (x, z) => {
      let c = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const [xi, zi] = P[i], [xj, zj] = P[j];
        if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c;
      }
      return c;
    };
    const wallH = 13;
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
      let d = 1e9;
      for (let i = 0; i < P.length; i++) {
        const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length];
        d = Math.min(d, segDist(x, z, ax, az, bx, bz));
      }
      const inn = insidePoly(x, z);
      // issue #54 (user: "the stone walls on the wall-walk don't join up; make the wall thicker so it can be railed and
      // still walked, and give the walls eaves"): 5 thick, a merlon parapet outside, an unbroken wall rail inside, a
      // corbelled eave of upside-down stairs below the walk on the outer face
      if (!inn && d > 2.4 && d <= 3.4) {
        let best = null, bd = d;
        for (const [dx, dz, f] of [[1, 0, 'east'], [-1, 0, 'west'], [0, 1, 'south'], [0, -1, 'north']]) {
          let dn = 1e9;
          for (let i = 0; i < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length]; dn = Math.min(dn, segDist(x + dx, z + dz, ax, az, bx, bz)); }
          if (dn < bd) { bd = dn; best = f; }
        }
        if (best) { s.set(x, g + wallH - 1, z, st('deepslate_brick_stairs', best, 'top')); s.set(x, g + 5, z, 'deepslate_brick_slab[type=top]'); }
      }
      if (d > 2.4) {
        if (inn) s.set(x, g, z, H(x, 1, z) < 0.45 ? 'cobbled_deepslate' : H(x, 2, z) < 0.65 ? 'stone_bricks' : 'gravel');
        continue;
      }
      for (let y = g; y <= g + wallH; y++) {
        const isOut = !inn && d > 1.4;
        const isWalk = y === g + wallH;
        const isPil = isOut && ((Math.abs(x - 49) + z) % 6 === 0);   // mirrored about the gate axis
        const slit = isOut && !isPil && y >= g + 7 && y <= g + 8 && ((Math.abs(x - 49) + z) % 6 === 3);
        const band = y === g + 5 || y === g + wallH - 1;
        s.set(x, y, z, isWalk ? (d < 1.4 ? ANDESITE : TRIM)
          : slit ? 'iron_bars'
          : (y <= g + 2) ? PLINTH(x, y, z)
          : (band || isPil) ? DS(x, y, z)
          : (isOut ? SB(x, y, z) : DS(x, y, z)));
      }
      if (!inn && d > 1.5) {
        s.set(x, g + wallH + 1, z, (Math.abs(x - 49) + z) % 2 === 0 ? DS(x, 99, z) : 'deepslate_brick_slab[type=bottom]');
      } else if (inn && d > 1.5) {
        s.set(x, g + wallH + 1, z, 'deepslate_brick_wall');
      }
    }

    // ---- 8 Perimeter Round Towers with VARIED heights & real 3x3 spiral staircases
    const towerSpec = [
      { rad: 4.8, topH: 23, top: 'spire', spireH: 10, dark: false },
      { rad: 4.2, topH: 20, top: 'spire', spireH: 8, dark: true },   // issue #54: each tower matches its mirror twin
      { rad: 4.2, topH: 20, top: 'spire', spireH: 8, dark: true },
      { rad: 4.8, topH: 23, top: 'spire', spireH: 10, dark: false },
      { rad: 4.4, topH: 19, top: 'crenel', dark: false },
      { rad: 4.8, topH: 22, top: 'spire', spireH: 9, dark: true },
      { rad: 4.8, topH: 22, top: 'spire', spireH: 9, dark: true },
      { rad: 4.4, topH: 19, top: 'crenel', dark: false },
    ];
    P.forEach(([tx, tz], i) => {
      const ts = towerSpec[i];
      const topFloorY = ts.top === 'spire' ? g + ts.topH - 4 : g + ts.topH;
      spiralTower(s, tx, tz, ts.rad, g, g + ts.topH, {
        mat: ts.dark ? M_DARK : M_LIGHT, floor: FLOOR,
        floors: [g + 7, g + wallH, topFloorY], spiralTop: topFloorY,
        slits: true, top: ts.top, spireH: ts.spireH,
      });
      for (const j of [(i + 1) % P.length, (i + P.length - 1) % P.length]) {
        const [nx, nz] = P[j], len = Math.hypot(nx - tx, nz - tz), ux = (nx - tx) / len, uz = (nz - tz) / len;
        for (let k = 2; k <= 6; k++) for (let w = -1; w <= 1; w++) {
          const px = Math.round(tx + ux * k - uz * w), pz = Math.round(tz + uz * k + ux * w);
          s.set(px, g + wallH, pz, ANDESITE);
          for (let y = g + wallH + 1; y <= g + wallH + (w === 0 ? 3 : 2); y++) s.set(px, y, pz, 'air');
        }
      }
      // Wide 2-block orthogonal courtyard portal into tower ground floor
      const vx = 49 - tx, vz = 49 - tz, vl = Math.hypot(vx, vz);
      for (let k = 2; k <= 6; k++) {
        const px = Math.round(tx + vx / vl * k), pz = Math.round(tz + vz / vl * k);
        for (const [ox, oz] of [[0, 0], [Math.sign(vx), 0], [0, Math.sign(vz)]]) {
          s.set(px + ox, g, pz + oz, ANDESITE);
          for (let y = g + 1; y <= g + 3; y++) s.set(px + ox, y, pz + oz, 'air');
        }
      }
    });

    // ---- South Gatehouse (x: 40..58, z: 82..94, 3 stories + stepped gable dormer + twin spire turrets)
    const GX0 = 40, GX1 = 58, GZ0 = 82, GZ1 = 94;
    stoneHall(s, GX0, GZ0, GX1, GZ1, g, 3, 6, { roof: 'crenel', wallMat: M_LIGHT });
    sealedGable(s, 45, 84, 53, 92, g + 19, { axis: 'z', stepped: true, gableMat: 'stone_bricks', overhang: 0 });
    gateHall(s, GX0, GZ0, GX1, GZ1, g, 11, 9, GZ1, M_LIGHT);
    for (const tx of [GX0 - 1, GX1 + 1]) {
      spiralTower(s, tx, GZ1 - 1, 3.8, g, g + 22, {
        mat: M_DARK, floor: FLOOR, floors: [g + 6, g + 12, g + 18], spiralTop: g + 18, slits: true, top: 'spire', spireH: 9,
      });
      const dx = tx < 49 ? 1 : -1;
      for (const fy of [g, g + 12, g + 18]) for (let k = 2; k <= 5; k++) {
        s.set(tx + dx * k, fy, GZ1 - 3, ANDESITE);
        for (let y = fy + 1; y <= fy + 3; y++) s.set(tx + dx * k, y, GZ1 - 3, 'air');
      }
    }
    for (const tx of [GX0 - 1, GX1 + 1]) {   // issue #54: a door from each gate tower onto the wall-walk
      const dx = tx < 49 ? -1 : 1;
      for (let k = 1; k <= 5; k++) for (let z = 89; z <= 91; z++) {
        s.set(tx + dx * k, g + wallH, z, k === 1 ? st('stone_brick_stairs', dx < 0 ? 'west' : 'east') : ANDESITE);
        for (let y = g + wallH + 1; y <= g + wallH + 3; y++) s.set(tx + dx * k, y, z, 'air');
      }
    }
    banner(s, 44, g + 5, GZ1 + 1, 'red', 'south'); banner(s, 54, g + 5, GZ1 + 1, 'red', 'south');
    // the upper storey (from the flanking towers) has its stair to the roof
    solidStair(s, GX0 + 2, g + 13, GZ0 + 3, 'south', 6, 2);
    for (const [gx, dir] of [[GX0, 'west'], [GX1, 'east']]) {
      const dx = dir === 'west' ? -1 : 1;
      for (let k = 0; k <= 3; k++) {
        s.set(gx + dx * k, g + wallH, 90, ANDESITE);
        for (let y = g + wallH + 1; y <= g + wallH + 3; y++) s.set(gx + dx * k, y, 90, 'air');
      }
    }
    mob(s, 47, g + 1, 85, 'living_shield'); mob(s, 51, g + 1, 85, 'living_shield');
    mob(s, 49, g + 19, 93, 'turret_operator');
    for (let z = GZ1 + 1; z < D; z++) for (let x = 46; x <= 52; x++) s.set(x, g, z, (x === 46 || x === 52) ? 'cobbled_deepslate' : r.chance(0.6) ? 'stone_bricks' : 'gravel');

    // ===========================================================================================
    // ---- CENTRAL 5-STORY STEPPED GOTHIC KEEP
    //   Tier A (Floors 1-2, y=5..17): 31x31 fortified deepslate-trimmed base
    //   Tier B (Floors 3-4, y=17..29): 27x27 stepped-inward stone-brick tier + stepped gables + balconies + 4 bartizans
    //   Tier C (Floor 5, TY=29..44): Octagonal Gothic Cathedral Throne Room + double-tiered colonnades
    //     + Gothic Rose Window + vaulted stone ribs + soaring central crown spire (to y=69)!
    // ===========================================================================================
    const S1 = 6;
    const F1 = g, F2 = g + S1, F3 = g + 2 * S1, F4 = g + 3 * S1, TY = g + 4 * S1; // 5, 11, 17, 23, 29
    const TH = 15;

    // Tier A: Floors 1 & 2 (31x31)
    stoneHall(s, 34, 26, 64, 56, F1, 2, S1, {
      roof: 'crenel', wallMat: M_DARK, groundFloor: ANDESITE, roofFloor: ANDESITE,
    });
    // Projecting South Grand Entry Porch with stepped gable
    stoneHall(s, 45, 56, 53, 60, F1, 1, S1, { roof: 'gable', axis: 'z', wallMat: M_LIGHT, stepped: true, overhang: 0 });
    archDoor(s, 47, F1, 60, 5, 4, 'x', 2);
    archDoor(s, 47, F1, 56, 5, 4, 'x', 2);
    banner(s, 46, F1 + 4, 61, 'red', 'south'); banner(s, 52, F1 + 4, 61, 'red', 'south');
    candelabra(s, 46, F1 + 1, 61, 3); candelabra(s, 52, F1 + 1, 61, 3);

    // Tier B: Floors 3 & 4 stepped INWARD by 2 blocks (27x27)
    stoneHall(s, 36, 28, 62, 54, F3, 2, S1, {
      roof: 'crenel', wallMat: M_LIGHT, groundFloor: FLOOR, roofFloor: ANDESITE,
    });
    // Stepped gable dormers on all 4 facades of Tier B
    sealedGable(s, 45, 26, 53, 29, F3 + 1, { axis: 'z', stepped: true, gableMat: 'stone_bricks', overhang: 0 });
    sealedGable(s, 45, 53, 53, 56, F3 + 1, { axis: 'z', stepped: true, gableMat: 'stone_bricks', overhang: 0 });
    sealedGable(s, 34, 37, 37, 45, F3 + 1, { axis: 'x', stepped: true, gableMat: 'stone_bricks', overhang: 0 });
    sealedGable(s, 61, 37, 64, 45, F3 + 1, { axis: 'x', stepped: true, gableMat: 'stone_bricks', overhang: 0 });
    // Small cantilevered stone balconies on Floors 3 & 4
    for (const fy of [F3, F4]) {
      for (let x = 47; x <= 51; x++) {
        s.set(x, fy, 55, ANDESITE); s.set(x, fy - 1, 55, st('deepslate_brick_stairs', 'north', 'top'));
        s.set(x, fy + 1, 55, (x === 47 || x === 51) ? 'deepslate_brick_wall' : 'iron_bars');
      }
      s.set(49, fy + 1, 54, 'air'); s.set(49, fy + 2, 54, 'air'); s.set(49, fy + 3, 54, 'deepslate_brick_slab[type=top]');
      for (const [bx, nx, fIn] of [[35, -1, 'east'], [63, 1, 'west']]) {
        for (let z = 39; z <= 43; z++) {
          s.set(bx, fy, z, ANDESITE); s.set(bx, fy - 1, z, st('deepslate_brick_stairs', fIn, 'top'));
          s.set(bx, fy + 1, z, (z === 39 || z === 43) ? 'deepslate_brick_wall' : 'iron_bars');
        }
        s.set(bx - nx, fy + 1, 41, 'air'); s.set(bx - nx, fy + 2, 41, 'air');
      }
    }
    // 4 Cantilevered corner bartizan turrets with spires
    for (const [bx, bz] of [[36, 28], [62, 28], [36, 54], [62, 54]]) bartizan(s, bx, bz, F3 + 4, 2.5, 8);

    // Tier C: 5th-Floor Grand OCTAGONAL Gothic Cathedral Throne Room (Boss Arena!)
    // issue #54 (user: "the queen's room can be bigger, and the building with it"): the throne octagon grows from 26 to
    // 30 across, as wide as the keep's lower storeys, corbelled out two blocks over the upper hall
    const KC = 49, KZ = 41, OR = 15, OCT_CUT = 21.3;
    for (let x = KC - OR; x <= KC + OR; x++) for (let z = KZ - OR; z <= KZ + OR; z++) {
      const dx = Math.abs(x - KC), dz = Math.abs(z - KZ), over = Math.max(dx, dz) - 13;
      if (over <= 0 || dx + dz > OCT_CUT) continue;
      const f = dx >= dz ? (x < KC ? 'east' : 'west') : (z < KZ ? 'south' : 'north');
      s.set(x, TY - 1, z, over === 2 ? st('deepslate_brick_stairs', f, 'top') : 'deepslate_bricks');
      if (over === 1) s.set(x, TY - 2, z, st('deepslate_brick_stairs', f, 'top'));
    }
    for (let x = KC - OR - 1; x <= KC + OR + 1; x++) {
      for (let z = KZ - OR - 1; z <= KZ + OR + 1; z++) {
        const dx = Math.abs(x - KC), dz = Math.abs(z - KZ);
        const insideOuter = dx <= OR && dz <= OR && (dx + dz) <= OCT_CUT;
        const insideWall = dx <= OR - 2 && dz <= OR - 2 && (dx + dz) <= OCT_CUT - 2.4;
        if (!insideOuter) continue;
        if (insideWall) {
          const d = Math.hypot(x - KC, z - KZ);
          const pat = (d <= 2.5) ? 'chiseled_deepslate'
            : (Math.abs(d - 5.5) < 0.7 || Math.abs(d - 9.5) < 0.7) ? TRIM
            : (dx === 0 || dz === 0 || dx === dz) ? 'deepslate_tiles'
            : ((x + z) % 2 === 0 ? ANDESITE : 'stone_bricks');
          s.set(x, TY, z, pat);
          for (let y = TY + 1; y <= TY + TH; y++) s.set(x, y, z, 'air');
        } else {
          const isOuterSkin = dx === OR || dz === OR || (dx + dz) >= OCT_CUT - 1.1;
          const isButtress = (dx === OR && dz % 4 === 0) || (dz === OR && dx % 4 === 0) || (dx === 7 && dz === 14) || (dx === 14 && dz === 7);
          for (let y = TY; y <= TY + TH + 1; y++) {
            const h = y - TY;
            const band = h === 0 || h === 7 || h === TH || h === TH + 1;
            const lancet = !isButtress && !band && ((dx === OR && dz % 4 === 2 && dz <= 6) || (dz === OR && dx % 4 === 2 && dx <= 6))
              && ((h >= 2 && h <= 5) || (h >= 9 && h <= 13));
            if (lancet) {
              s.set(x, y, z, isOuterSkin ? (h === 5 || h === 13 ? 'deepslate_brick_slab[type=top]' : 'red_stained_glass_pane') : 'air');
            } else if (isButtress && isOuterSkin) {
              s.set(x, y, z, band ? TRIM : 'deepslate_bricks');
            } else {
              s.set(x, y, z, band ? TRIM : (isOuterSkin ? M_LIGHT(x, y, z) : M_DARK(x, y, z)));
            }
          }
          if (isOuterSkin) {
            s.set(x, TY + TH + 2, z, isButtress ? TRIM : ((x + z) % 2 === 0 ? DS(x, 99, z) : 'deepslate_brick_slab[type=bottom]'));
            if (isButtress) { s.set(x, TY + TH + 3, z, 'deepslate_brick_wall'); s.set(x, TY + TH + 4, z, 'lightning_rod[facing=up,powered=false]'); }
          }
        }
      }
    }
    // Large Gothic Rose Window on South facade (x=49, y=TY+10, z=54)
    for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++) {
      const dd = Math.hypot(dx, dy);
      if (dd <= 3.3) {
        const blk = dd > 2.5 ? TRIM
          : (dx === 0 && dy === 0) ? 'gold_block'
          : (dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy)) ? 'deepslate_brick_wall'
          : (dd < 1.6 ? 'red_stained_glass_pane' : 'gray_stained_glass_pane');
        s.set(KC + dx, TY + 10 + dy, KZ + OR, blk);
        if (dd <= 2.5) s.set(KC + dx, TY + 10 + dy, KZ + OR - 1, 'air');
      }
    }
    // Steep Octagonal Vaulted Cathedral Roof + Soaring Central Crown Spire (y=45..69)
    const roofY = TY + TH + 1;
    for (let k = 0; k <= 12; k++) {
      const rk = OR - k * 1.0, ck = OCT_CUT - k * 1.45;
      const rkIn = rk - 1.5, ckIn = ck - 2.1;
      for (let x = KC - OR; x <= KC + OR; x++) for (let z = KZ - OR; z <= KZ + OR; z++) {
        const dx = Math.abs(x - KC), dz = Math.abs(z - KZ);
        const inO = dx <= rk + 0.25 && dz <= rk + 0.25 && (dx + dz) <= ck + 0.35;
        const inI = dx <= rkIn && dz <= rkIn && (dx + dz) <= ckIn;
        if (inO && !inI) {
          const isRib = dx === 0 || dz === 0 || Math.abs(dx - dz) <= 1;
          s.set(x, roofY + k, z, isRib ? TRIM : ROOF);
        }
      }
    }
    spiralTower(s, KC, KZ, 3.2, roofY + 11, roofY + 16, { mat: M_DARK, floor: ROOF, slits: true, top: 'spire', spireH: 8 });
    for (let x = KC - 3; x <= KC + 3; x++) for (let z = KZ - 3; z <= KZ + 3; z++) {
      if (Math.hypot(x - KC, z - KZ) <= 3.3) s.set(x, roofY + 11, z, ROOF);
    }
    // Double-tiered colonnades + overhead stone vault ribs + crimson banners (17x17 clear central arena!)
    const octCols = [
      [KC - 11, KZ - 5], [KC - 11, KZ + 5], [KC + 11, KZ - 5], [KC + 11, KZ + 5],
      [KC - 5, KZ - 11], [KC + 5, KZ - 11], [KC - 5, KZ + 11], [KC + 5, KZ + 11],
    ];
    for (const [cx, cz] of octCols) {
      for (let y = TY + 1; y <= TY + TH; y++) {
        s.set(cx, y, cz, (y === TY + 1 || y === TY + 7 || y === TY + TH) ? 'chiseled_deepslate' : TRIM);
      }
      for (let step = 1; step <= 8; step++) {
        const rx = Math.round(cx + (KC - cx) * (step / 11));
        const rz = Math.round(cz + (KZ - cz) * (step / 11));
        s.set(rx, TY + TH - 1 + Math.round(step * 0.9), rz, TRIM);
      }
      const dirX = Math.sign(cx - KC), dirZ = Math.sign(cz - KZ);
      for (let k = 1; k <= 2; k++) s.set(cx + dirX * k, TY + 7, cz + dirZ * k, TRIM);
      const fIn = Math.abs(cx - KC) > Math.abs(cz - KZ) ? (cx < KC ? 'east' : 'west') : (cz < KZ ? 'south' : 'north');
      const bx = cx + (fIn === 'east' ? 1 : fIn === 'west' ? -1 : 0);
      const bz = cz + (fIn === 'south' ? 1 : fIn === 'north' ? -1 : 0);
      banner(s, bx, TY + 6, bz, 'red', fIn);
      banner(s, bx, TY + 11, bz, 'red', fIn);
    }
    for (let x = KC - OR + 2; x <= KC + OR - 2; x++) for (let z = KZ - OR + 2; z <= KZ + OR - 2; z++) {
      const dx = Math.abs(x - KC), dz = Math.abs(z - KZ);
      const onRing = (dx === OR - 2 && dz <= 6) || (dz === OR - 2 && dx <= 6) || (dx + dz >= OCT_CUT - 3.6 && dx + dz <= OCT_CUT - 2.3 && dx <= OR - 2 && dz <= OR - 2);
      if (onRing && !(dz > 8 && dx <= 2)) {
        s.set(x, TY + 7, z, TRIM);
        if ((x + z) % 2 === 0) s.set(x, TY + 8, z, 'deepslate_brick_wall');
      }
    }
    // Giant Chained Cathedral Chandeliers overhead
    chandelier(s, KC, roofY + 10, KZ, 8, true, true);
    for (const [lx, lz] of [[KC - 7, KZ], [KC + 7, KZ], [KC, KZ - 6], [KC, KZ + 6]]) chandelier(s, lx, TY + TH, lz, 3, false, true);
    // Elevated Royal Throne Dais (North end: deepslate + dark red wool + fine gold trim!)
    for (let x = 45; x <= 53; x++) for (let z = 30; z <= 33; z++) {
      s.set(x, TY + 1, z, z === 33 ? st('polished_deepslate_stairs', 'north') : TRIM);
      if (z <= 31 && x >= 47 && x <= 51) s.set(x, TY + 2, z, z === 31 ? st('polished_deepslate_stairs', 'north') : 'chiseled_deepslate');
    }
    s.set(49, TY + 2, 30, 'red_wool');
    s.set(48, TY + 2, 30, TRIM); s.set(50, TY + 2, 30, TRIM);
    s.set(48, TY + 3, 30, 'deepslate_brick_wall'); s.set(50, TY + 3, 30, 'deepslate_brick_wall');
    s.set(49, TY + 3, 29, 'red_wool'); s.set(49, TY + 4, 29, 'red_wool'); s.set(49, TY + 5, 29, 'gold_block');
    s.set(48, TY + 4, 29, 'chiseled_deepslate'); s.set(50, TY + 4, 29, 'chiseled_deepslate');
    s.set(48, TY + 5, 29, 'deepslate_brick_slab[type=bottom]'); s.set(50, TY + 5, 29, 'deepslate_brick_slab[type=bottom]');
    s.set(45, TY + 1, 30, 'gold_block'); s.set(53, TY + 1, 30, 'gold_block');
    for (const [bx, bz] of [[44, 33], [54, 33], [43, 47], [55, 47]]) brazier(s, bx, TY + 1, bz, true);
    for (let x = 44; x <= 54; x++) for (let y = TY + 1; y <= TY + 8; y++) if ((s.get(x, y, 29) || 'air') === 'air') s.set(x, y, 29, y === TY + 8 || x === 44 || x === 54 ? 'chiseled_deepslate' : 'polished_deepslate');   // the screen behind the throne (the room grew past it)
    banner(s, 47, TY + 5, 30, 'red', 'south'); banner(s, 51, TY + 5, 30, 'red', 'south');
    for (let z = 34; z <= 44; z++) for (let x = 47; x <= 51; x++) s.set(x, TY + 1, z, (x === 47 || x === 51) ? 'yellow_carpet' : 'red_carpet');
    mob(s, 49, TY + 2, 32, 'queen', { Rotation: [{ t: 5, v: 0 }, { t: 5, v: 0 }] });
    mob(s, 49, TY + 1, 38, 'torch_head_amalgam', { Rotation: [{ t: 5, v: 0 }, { t: 5, v: 0 }] });

    // ---- Solid Width-3 Central Stairwell connecting Floors 1 -> 2 -> 3 -> 4 -> 5 (100% survival-walkable!)
    // issue #54: each flight's own headroom clearing makes the stairwell; no extra hole (it ate the top step)
    solidStair(s, 53, F1 + 1, 31, 'east', S1, 3, 'dark_oak_stairs', 'stone_bricks');
    solidStair(s, 58, F2 + 1, 35, 'west', S1, 3, 'dark_oak_stairs', 'stone_bricks');
    solidStair(s, 52, F3 + 1, 31, 'east', S1, 3, 'dark_oak_stairs', 'stone_bricks');
    // Final royal flight F4 -> F5: climb NORTH z=51..46 up to flat threshold landing z=45 (Glory Gate!), exiting into arena z=44!
    solidStair(s, 48, F4 + 1, 51, 'north', S1, 3, 'polished_deepslate_stairs', 'deepslate_bricks');
    for (let x = 48; x <= 50; x++) for (let z = 47; z <= 51; z++) s.set(x, TY, z, 'air');
    for (let z = 45; z <= 52; z++) {
      for (let y = TY + 1; y <= TY + 4; y++) {
        s.set(47, y, z, y === TY + 4 ? TRIM : 'deepslate_bricks');
        s.set(51, y, z, y === TY + 4 ? TRIM : 'deepslate_bricks');
      }
      for (let x = 48; x <= 50; x++) s.set(x, TY + 4, z, TRIM);
    }
    for (let x = 48; x <= 50; x++) {
      s.set(x, TY, 45, ANDESITE); // flat landing before exiting
      for (let y = TY + 1; y <= TY + 3; y++) {
        s.set(x, y, 52, 'deepslate_bricks');
        s.set(x, y, 45, GATE); // Glory Gate at z=45! Stepping to z=44 enters arena (d=6 to Amalgam, d=13 to Queen!)
      }
    }
    banner(s, 47, TY + 3, 44, 'red', 'north'); banner(s, 51, TY + 3, 44, 'red', 'north');

    // ---- Keep Floor 1 (F1=5): Partitioned into Reception Gallery, West Guard Post, NW Steward's Study, East Watch & Stair Foyer
    for (let z = 27; z <= 55; z++) for (let y = F1 + 1; y <= F1 + S1 - 1; y++) {
      s.set(43, y, z, y === F1 + S1 - 1 ? TRIM : 'stone_bricks');
      if (z >= 36) s.set(55, y, z, y === F1 + S1 - 1 ? TRIM : 'stone_bricks');
    }
    archDoor(s, 43, F1, 45, 3, 3, 'z', 1);
    archDoor(s, 43, F1, 32, 3, 3, 'z', 1); // Reception -> NW Steward's Study
    archDoor(s, 55, F1, 45, 3, 3, 'z', 1);
    archDoor(s, 48, F1, 26, 3, 3, 'x', 1);
    archDoor(s, 34, F1, 38, 3, 3, 'z', 1);
    archDoor(s, 64, F1, 38, 3, 3, 'z', 1);
    // Reception Gallery (center)
    for (let z = 36; z <= 55; z++) for (let x = 47; x <= 51; x++) s.set(x, F1 + 1, z, (x === 47 || x === 51) ? 'yellow_carpet' : 'red_carpet');
    for (const [bx, bz] of [[45, 53], [53, 53], [45, 38], [53, 38]]) brazier(s, bx, F1 + 1, bz);
    for (const z of [41, 49]) { banner(s, 44, F1 + 4, z, 'red', 'east'); banner(s, 54, F1 + 4, z, 'red', 'west'); }
    chandelier(s, 49, F1 + S1 - 1, 46, 1, false);
    mob(s, 46, F1 + 1, 51, 'living_shield'); mob(s, 52, F1 + 1, 51, 'living_shield');
    // SW Guard Post (x: 35..42, z: 43..55)
    for (let x = 35; x <= 42; x++) for (let y = F1 + 1; y <= F1 + S1 - 1; y++) s.set(x, y, 42, 'stone_bricks');
    archDoor(s, 37, F1, 42, 3, 3, 'x', 1);
    s.set(38, F1 + 1, 49, 'cartography_table'); s.set(39, F1 + 1, 49, 'cartography_table');
    s.set(38, F1 + 2, 49, 'candle[candles=3,lit=true,waterlogged=false]');
    for (const x of [36, 38, 40]) armorStand(s, x, F1 + 1, 54, 180, 'iron');
    s.chest(42, F1 + 1, 54, 'west', 'glory_castle');
    frameItem(s, 35, F1 + 3, 47, 'east', 'filled_map'); frameItem(s, 35, F1 + 3, 49, 'east', 'shield');
    hangLantern(s, 39, F1 + S1 - 1, 48);
    // NW Steward's Study & Cloister Vestibule (x: 35..42, z: 27..41)
    deskSet(s, 37, F1 + 1, 29, 'south');
    for (let z = 28; z <= 33; z++) { s.set(35, F1 + 1, z, 'bookshelf'); s.set(35, F1 + 2, z, 'chiseled_bookshelf[facing=east]'); }
    for (let x = 37; x <= 41; x++) for (let z = 34; z <= 39; z++) s.set(x, F1 + 1, z, (x === 37 || x === 41) ? 'gray_carpet' : 'red_carpet');
    s.set(42, F1 + 1, 28, 'barrel[facing=up,open=false]'); s.set(42, F1 + 2, 28, 'barrel[facing=up,open=false]');
    hangLantern(s, 39, F1 + S1 - 1, 34);
    // SE Watch & Guard Room (x: 56..63, z: 43..55)
    for (let x = 56; x <= 63; x++) for (let y = F1 + 1; y <= F1 + S1 - 1; y++) s.set(x, y, 42, 'stone_bricks');
    archDoor(s, 58, F1, 42, 3, 3, 'x', 1);
    deskSet(s, 58, F1 + 1, 52, 'north');
    armorStand(s, 62, F1 + 1, 48, 90, 'iron');
    s.set(62, F1 + 1, 45, 'barrel[facing=up,open=false]'); s.set(62, F1 + 2, 45, 'barrel[facing=up,open=false]');
    hangLantern(s, 59, F1 + S1 - 1, 48);
    // NE Grand Stair Foyer accents
    s.set(62, F1 + 1, 28, 'chiseled_stone_bricks').set(62, F1 + 2, 28, 'decorated_pot[facing=west,cracked=false,waterlogged=false]');
    candelabra(s, 52, F1 + 1, 34, 3);
    hangLantern(s, 56, F1 + S1 - 1, 28);

    // ---- Keep Floor 2 (F2=11): Banquet Hall (SW), Kitchen Pantry (NW), Armory & Mecha Bay (E)
    for (let z = 39; z <= 55; z++) for (let y = F2 + 1; y <= F2 + S1 - 1; y++) s.set(50, y, z, y === F2 + S1 - 1 ? TRIM : 'stone_bricks');
    archDoor(s, 50, F2, 45, 3, 3, 'z', 1);
    longTable(s, 38, 47, F2 + 1, 44, true);
    longTable(s, 38, 47, F2 + 1, 51, true);
    fireplace(s, 35, F2 + 1, 47, 'east', F3 + 1);
    for (const x of [39, 45]) banner(s, x, F2 + 4, 55, 'red', 'north');
    chandelier(s, 42, F2 + S1 - 1, 47, 1, false);
    // Kitchen Pantry (NW)
    for (let z = 27; z <= 38; z++) for (let y = F2 + 1; y <= F2 + S1 - 1; y++) s.set(44, y, z, 'stone_bricks');
    archDoor(s, 44, F2, 32, 3, 3, 'z', 1);
    s.set(36, F2 + 1, 28, 'smoker[facing=south,lit=true]'); s.set(37, F2 + 1, 28, 'smoker[facing=south,lit=true]');
    s.set(39, F2 + 1, 28, 'water_cauldron[level=3]');
    for (let z = 29; z <= 35; z += 2) { s.set(35, F2 + 1, z, 'barrel[facing=east,open=false]'); s.set(35, F2 + 2, z, 'barrel[facing=east,open=false]'); }
    hangLantern(s, 39, F2 + S1 - 1, 32);
    // East Armory & Mecha Bay
    for (const x of [53, 55, 57, 59]) armorStand(s, x, F2 + 1, 54, 180, 'iron');
    s.set(61, F2 + 1, 54, 'grindstone[face=floor,facing=north]'); s.set(62, F2 + 1, 54, 'anvil[facing=west]');
    s.chest(52, F2 + 1, 54, 'north', 'glory_castle');
    for (const x of [55, 59]) for (let y = F2 + 1; y <= F2 + 4; y++) s.set(x, y, 42, 'spirecraft:automaton_alloy_block');
    for (let x = 55; x <= 59; x++) s.set(x, F2 + 4, 42, 'spirecraft:polished_automaton_alloy');
    mob(s, 57, F2 + 1, 45, 'mecha_knight');
    mob(s, 61, F2 + 1, 49, 'turret_operator');
    chandelier(s, 57, F2 + S1 - 1, 47, 1, false);

    // ---- Keep Floor 3 (F3=17, 27x27): Royal Library (chiseled bookshelves + ladders!) + Council Study
    for (let z = 38; z <= 53; z++) for (let y = F3 + 1; y <= F3 + S1 - 1; y++) s.set(49, y, z, y === F3 + S1 - 1 ? TRIM : 'stone_bricks');
    archDoor(s, 49, F3, 45, 3, 3, 'z', 1);
    for (const bx of [37, 41, 45]) {
      for (let z = 42; z <= 51; z++) {
        if (z === 46 || z === 47) continue;
        for (let y = F3 + 1; y <= F3 + 4; y++) s.set(bx, y, z, (y + z) % 2 === 0 ? 'chiseled_bookshelf[facing=east]' : 'bookshelf');
        if (z === 43 || z === 50) for (let y = F3 + 1; y <= F3 + 4; y++) s.set(bx + 1, y, z, 'ladder[facing=east,waterlogged=false]');
      }
    }
    for (let x = 38; x <= 48; x++) for (let y = F3 + 1; y <= F3 + 4; y++) s.set(x, y, 53, (x + y) % 2 ? 'bookshelf' : 'chiseled_bookshelf[facing=north]');
    s.set(43, F3 + 1, 35, 'lectern[facing=south,has_book=false,powered=false]');
    deskSet(s, 39, F3 + 1, 32, 'south');
    mob(s, 43, F3 + 1, 38, 'globe_head');
    chandelier(s, 43, F3 + S1 - 1, 36, 1, false);
    longTable(s, 52, 58, F3 + 1, 46, true);
    s.set(55, F3 + 1, 46, 'cartography_table');
    s.set(55, F3 + 2, 46, 'candle[candles=4,lit=true,waterlogged=false]');
    for (let x = 52; x <= 59; x++) { s.set(x, F3 + 1, 53, 'barrel[facing=north,open=false]'); s.set(x, F3 + 2, 53, x % 2 ? 'bookshelf' : 'barrel[facing=north,open=false]'); }
    frameItem(s, 60, F3 + 3, 45, 'west', 'filled_map');
    chandelier(s, 55, F3 + S1 - 1, 46, 1, false);

    // ---- Keep Floor 4 (F4=23, 27x27): Queen's Bedchamber + Royal Treasury Vault + Stair Anteroom
    // issue #54 (user: the castle's rooms were not closed off): the partitions run the whole depth of the keep (z 29..53),
    // so the bedchamber, the stair anteroom and the treasury are three rooms, joined only by the arches at z = 39
    for (let z = 29; z <= 53; z++) for (let y = F4 + 1; y <= F4 + S1 - 1; y++) {
      s.set(46, y, z, y === F4 + S1 - 1 ? TRIM : 'stone_bricks');
      s.set(53, y, z, y === F4 + S1 - 1 ? TRIM : 'stone_bricks');
    }
    archDoor(s, 46, F4, 39, 3, 3, 'z', 1);
    archDoor(s, 53, F4, 39, 3, 3, 'z', 1);
    for (let x = 38; x <= 44; x++) for (let z = 34; z <= 48; z++) s.set(x, F4 + 1, z, (x === 38 || x === 44 || z === 34 || z === 48) ? 'gray_carpet' : 'red_carpet');
    for (const bx of [39, 40, 41]) {
      s.set(bx, F4 + 1, 30, 'red_bed[facing=north,part=head,occupied=false]');
      s.set(bx, F4 + 1, 31, 'red_bed[facing=north,part=foot,occupied=false]');
    }
    for (const [px, pz] of [[38, 29], [42, 29], [38, 32], [42, 32]]) for (let y = F4 + 1; y <= F4 + 4; y++) s.set(px, y, pz, 'dark_oak_fence');
    for (let x = 38; x <= 42; x++) for (let z = 29; z <= 32; z++) s.set(x, F4 + 4, z, 'red_wool');
    deskSet(s, 39, F4 + 1, 50, 'north');
    for (let z = 44; z <= 47; z++) { s.set(37, F4 + 1, z, 'bookshelf'); s.set(37, F4 + 2, z, 'bookshelf'); }
    chandelier(s, 41, F4 + S1 - 1, 41, 1, false);
    // Royal Treasury Vault (chests placed AFTER carpets!)
    for (let x = 55; x <= 60; x++) for (let z = 38; z <= 51; z++) s.set(x, F4 + 1, z, (x + z) % 2 ? 'red_carpet' : 'black_carpet');
    for (const x of [56, 59]) { s.set(x, F4 + 1, 52, 'gilded_blackstone'); s.set(x, F4 + 2, 52, 'candle[candles=3,lit=true,waterlogged=false]'); }
    armorStand(s, 61, F4 + 1, 42, 90, 'iron'); armorStand(s, 61, F4 + 1, 46, 90, 'iron');
    s.chest(58, F4 + 1, 52, 'north', 'queens_treasury');
    s.chest(61, F4 + 1, 49, 'west', 'queens_treasury');
    s.set(61, F4 + 1, 38, 'barrel[facing=west,open=false]'); s.set(61, F4 + 2, 38, 'barrel[facing=west,open=false]');
    hangLantern(s, 58, F4 + S1 - 1, 44);

    // ===========================================================================================
    // ---- 5 OUTER COURTYARD COMPLEXES (each compact height 5-6, partitioned into cozy rooms,
    //      ALL linked in a closed loop by sealed pitched-roof cloisters & covered stone bridges!)
    // ===========================================================================================

    // ---- 1. West Knights' Barracks (x: 13..30, z: 24..46, 2 stories h=5 each, stepped gable roof)
    stoneHall(s, 13, 24, 30, 46, g, 2, 5, { roof: 'gable', axis: 'z', wallMat: M_LIGHT, stepped: true });
    for (let x = 14; x <= 29; x++) for (let y = g + 1; y <= g + 4; y++) s.set(x, y, 38, 'stone_bricks');
    archDoor(s, 21, g, 38, 3, 3, 'x', 1);
    for (const [z, col, mId] of [[27, 'black', 'flail_knight'], [31, 'cyan', 'spectral_knight'], [35, 'brown', 'magi_knight']]) {
      for (let y = g + 1; y <= g + 4; y++) { s.set(14, y, z - 1, TRIM); s.set(14, y, z + 1, TRIM); }
      banner(s, 14, g + 3, z, col, 'east');
      candelabra(s, 15, g + 1, z - 1, 2);
      mob(s, 16, g + 1, z, mId, { Rotation: [{ t: 5, v: 270 }, { t: 5, v: 0 }] });
    }
    longTable(s, 20, 26, g + 1, 31, true);
    hangLantern(s, 22, g + 4, 31);
    fireplace(s, 14, g + 1, 42, 'east', g + 18);
    deskSet(s, 23, g + 1, 43, 'north');
    s.chest(28, g + 1, 45, 'west', 'glory_castle');
    solidStair(s, 27, g + 1, 26, 'south', 5, 2);
    for (const pz of [31, 39]) {
      for (let x = 14; x <= 24; x++) for (let y = g + 6; y <= g + 9; y++) s.set(x, y, pz, 'dark_oak_planks');
      archDoor(s, 25, g + 5, pz, 3, 3, 'x', 1);
    }
    for (const bz of [26, 29, 33, 36, 41, 44]) bunkBed(s, 15, g + 6, bz, 'west', bz % 2 === 0 ? 'red' : 'blue');
    s.chest(28, g + 6, 44, 'west', 'glory_castle');
    hangLantern(s, 22, g + 9, 35);
    stoneBridge(s, 31, 33, 33, 37, g + 6, 'x');
    archDoor(s, 30, g + 5, 34, 3, 4, 'z', 1);
    archDoor(s, 34, g + 6, 34, 3, 3, 'z', 1);
    s.set(30, g + 6, 35, st('dark_oak_stairs', 'east'));

    // ---- 2. East Guard Hall / Garrison (x: 68..85, z: 24..46, 2 stories h=5 + roof watchhouse & turret bastion!)
    stoneHall(s, 68, 24, 85, 46, g, 2, 5, { roof: 'gable', axis: 'z', wallMat: M_LIGHT, stepped: true });   // issue #54: as the west barracks
    // Gabled roof stair-watchhouse on north half of Garrison roof (eliminates bare flat roof, shelters stairs!)
    // Battlement props around Turret Operator on the Garrison roof terrace
    for (let x = 69; x <= 84; x++) for (let y = g + 1; y <= g + 4; y++) s.set(x, y, 36, 'stone_bricks');
    archDoor(s, 75, g, 36, 3, 3, 'x', 1);
    for (const z of [27, 33]) {
      for (let y = g + 1; y <= g + 4; y++) { s.set(83, y, z - 1, TRIM); s.set(83, y, z + 1, TRIM); }
      armorStand(s, 84, g + 1, z, 90, 'iron');
      frameItem(s, 84, g + 3, z, 'west', 'shield');
    }
    mob(s, 80, g + 1, 28, 'living_shield'); mob(s, 80, g + 1, 33, 'living_shield');
    s.set(70, g + 1, 25, 'grindstone[face=floor,facing=south]'); s.set(71, g + 1, 25, 'anvil[facing=south]');
    s.chest(73, g + 1, 25, 'south', 'glory_castle');
    hangLantern(s, 76, g + 4, 30);
    // South Tactical Strategy / Map Room
    for (let x = 74; x <= 79; x++) for (let z = 40; z <= 42; z++) s.set(x, g + 1, z, (x === 76 || x === 77) ? 'cartography_table' : 'dark_oak_slab[type=top]');
    s.set(75, g + 2, 41, 'candle[candles=3,lit=true,waterlogged=false]'); s.set(78, g + 2, 41, 'flower_pot');
    for (const x of [75, 78]) { s.set(x, g + 1, 39, st('dark_oak_stairs', 'south')); s.set(x, g + 1, 43, st('dark_oak_stairs', 'north')); }
    for (const z of [39, 41, 43]) frameItem(s, 84, g + 3, z, 'west', z === 41 ? 'filled_map' : 'iron_sword');
    banner(s, 76, g + 4, 45, 'red', 'north');
    hangLantern(s, 76, g + 4, 41);
    solidStair(s, 70, g + 1, 27, 'south', 5, 2);
    for (const bz of [38, 41, 44]) bunkBed(s, 70, g + 6, bz, 'west', 'red');
    s.chest(83, g + 6, 44, 'west', 'glory_castle');
    // ---- Issue #54 (user: the corner rooms' upper floors were mostly empty - spread the furnishing evenly): the
    // barracks' and the garrison's dormitory floors get mess tables, lockers, a weapon bench and lamps, keeping the
    // walks from the doors and the stair heads clear.
    {
      const Y = g + 6, L = g + 9;
      const table = (x0, x1, z, chairs = true) => {
        for (let x = x0; x <= x1; x++) {
          s.set(x, Y, z, x === x0 || x === x1 ? 'dark_oak_planks' : 'dark_oak_slab[type=top]');
          if (chairs) { s.set(x, Y, z - 1, st('dark_oak_stairs', 'north')); s.set(x, Y, z + 1, st('dark_oak_stairs', 'south')); }
        }
        s.set(Math.round((x0 + x1) / 2), Y + 1, z, 'candle[candles=3,lit=true,waterlogged=false]');
      };
      const lockers = (x0, x1, z, f) => { for (let x = x0; x <= x1; x++) { s.set(x, Y, z, `barrel[facing=${f},open=false]`); if (x % 2 === 0) s.set(x, Y + 1, z, `barrel[facing=${f},open=false]`); } };
      // West barracks (interior x 14..29): three dormitory bays
      table(19, 23, 28); hangLantern(s, 21, L, 28);
      table(19, 23, 35); lockers(18, 23, 38, 'north'); hangLantern(s, 21, L, 35);
      table(19, 22, 42); lockers(18, 24, 45, 'north'); hangLantern(s, 21, L, 42);
      for (const z of [32, 33]) { s.set(29, Y, z, 'barrel[facing=west,open=false]'); s.set(29, Y + 1, z, 'barrel[facing=west,open=false]'); }
      s.set(29, Y, 37, 'crafting_table').set(29, Y, 38, 'bookshelf').set(29, Y, 40, 'smithing_table').set(29, Y, 41, 'grindstone[face=floor,facing=west]');
      for (const z of [42, 43, 44]) s.set(29, Y, z, 'barrel[facing=west,open=false]');
      frameItem(s, 29, Y + 2, 42, 'west', 'iron_sword'); frameItem(s, 29, Y + 2, 44, 'west', 'shield');
      // East garrison (interior x 69..84): a mess hall in the north half, a second row of bunks and lockers in the south
      for (let x = 71; x <= 78; x++) s.set(x, Y, 25, x % 3 === 0 ? 'anvil[facing=east]' : 'barrel[facing=south,open=false]');
      frameItem(s, 72, Y + 2, 25, 'south', 'iron_sword'); frameItem(s, 76, Y + 2, 25, 'south', 'crossbow');
      // (the stair from below lands at x70..71, z31 -> keep x69..72 clear)
      table(73, 79, 29); table(73, 79, 33, false);
      for (let x = 74; x <= 78; x++) s.set(x, Y, 34, st('dark_oak_stairs', 'south'));
      hangLantern(s, 76, L, 29); hangLantern(s, 76, L, 33);
      lockers(73, 73, 38, 'west'); for (let z = 38; z <= 44; z++) s.set(74, Y, z, `barrel[facing=west,open=false]`);
      for (const z of [38, 41]) { s.set(83, Y, z, 'blue_bed[facing=east,occupied=false,part=head]'); s.set(82, Y, z, 'blue_bed[facing=east,occupied=false,part=foot]'); s.set(84, Y, z + 1, 'barrel[facing=up,open=false]'); }
      table(77, 80, 43); hangLantern(s, 78, L, 40);
    }
    mob(s, 80, g + 6, 36, 'turret_operator');
    stoneBridge(s, 65, 33, 67, 37, g + 6, 'x');
    archDoor(s, 68, g + 5, 34, 3, 4, 'z', 1);
    archDoor(s, 64, g + 6, 34, 3, 3, 'z', 1);
    s.set(68, g + 6, 35, st('dark_oak_stairs', 'west'));

    // ---- 3. South-West Frog Knight Court & Beetle Stable (x: 13..32, z: 60..78, height 5, sealed gable roof)
    stoneHall(s, 13, 60, 32, 78, g, 1, 6, { roof: 'gable', axis: 'x', wallMat: M_LIGHT, stepped: true });   // issue #54: as tall as its twin
    for (let z = 69; z <= 77; z++) for (let y = g + 1; y <= g + 5; y++) s.set(22, y, z, 'stone_bricks');
    archDoor(s, 22, g, 72, 3, 3, 'z', 1);
    for (let x = 14; x <= 31; x += 4) {
      for (let z = 61; z <= 66; z++) s.set(x, g + 1, z, 'dark_oak_fence');
      if (x + 2 <= 30) {
        s.set(x + 2, g + 1, 66, 'dark_oak_fence_gate[facing=south,in_wall=false,open=false,powered=false]');
        s.set(x + 1, g + 1, 62, 'hay_block[axis=y]');
        s.set(x + 3, g + 1, 62, 'water_cauldron[level=3]');
      }
    }
    for (let x = 14; x <= 31; x++) if (s.get(x, g + 1, 66) === 'air') s.set(x, g + 1, 66, 'dark_oak_fence');
    mob(s, 20, g + 1, 64, 'rhino_beetle');
    bunkBed(s, 15, g + 1, 75, 'west', 'blue');
    for (const [x, z, h] of [[14, 69, 2], [15, 69, 2], [16, 69, 1], [14, 70, 2], [15, 70, 1], [14, 71, 1]]) for (let y = g + 1; y < g + 1 + h; y++) s.set(x, y, z, 'barrel[facing=up,open=false]');
    for (const [x, z, h] of [[29, 61, 2], [30, 61, 3], [31, 61, 2], [30, 62, 1], [31, 62, 2], [31, 63, 1]]) for (let y = g + 1; y < g + 1 + h; y++) s.set(x, y, z, 'hay_block[axis=y]');
    s.chest(20, g + 1, 76, 'north', 'glory_castle');
    frameItem(s, 14, g + 3, 72, 'east', 'saddle'); frameItem(s, 14, g + 3, 73, 'east', 'trident');
    hangLantern(s, 18, g + 5, 73);
    for (let x = 25; x <= 28; x++) for (let z = 71; z <= 73; z++) s.set(x, g, z, (x === 25 || x === 28 || z === 71 || z === 73) ? TRIM : 'water');
    mob(s, 26, g + 1, 75, 'frog_knight'); mob(s, 28, g + 1, 68, 'frog_knight');
    hangLantern(s, 27, g + 5, 72);

    // ---- 4. South-East Statue Hall & Sculptor Studio (x: 66..85, z: 60..78, height 6, sealed gable roof)
    stoneHall(s, 66, 60, 85, 78, g, 1, 6, { roof: 'gable', axis: 'x', wallMat: M_LIGHT, stepped: true });
    for (let z = 61; z <= 77; z++) for (let y = g + 1; y <= g + 5; y++) s.set(79, y, z, 'stone_bricks');
    archDoor(s, 79, g, 68, 3, 3, 'z', 1);
    for (const [sx, sz, f] of [[69, 63, 'south'], [73, 63, 'south'], [77, 63, 'south'], [69, 75, 'north'], [77, 75, 'north']]) {
      crowStatue(s, sx, g + 1, sz, f);
    }
    for (let y = g + 1; y <= g + 4; y++) for (const [sx, sz] of [[72, 73], [74, 73], [72, 75], [74, 75]]) {
      s.set(sx, y, sz, 'scaffolding[bottom=false,distance=0,waterlogged=false]');
    }
    s.set(73, g + 1, 74, 'chiseled_deepslate'); s.set(73, g + 2, 74, 'stone'); s.set(73, g + 3, 74, 'polished_andesite');
    candelabra(s, 71, g + 1, 69, 3); candelabra(s, 75, g + 1, 69, 3);
    chandelier(s, 73, g + 5, 69, 1, false);
    mob(s, 73, g + 1, 68, 'devoted_sculptor'); mob(s, 81, g + 1, 70, 'devoted_sculptor');
    s.set(84, g + 1, 64, 'stonecutter[facing=west]'); s.set(84, g + 1, 65, 'grindstone[face=floor,facing=west]');
    s.set(84, g + 1, 66, 'crafting_table');
    s.set(84, g + 1, 74, 'stone_brick_slab[type=bottom]'); s.set(83, g + 1, 75, 'polished_andesite'); s.set(84, g + 1, 75, 'calcite');
    s.set(84, g + 1, 71, 'barrel[facing=west,open=false]'); s.set(84, g + 2, 71, 'barrel[facing=west,open=false]');
    s.chest(83, g + 1, 62, 'south', 'glory_castle');
    hangLantern(s, 82, g + 5, 69);

    // ---- 5. North Prison & Underground Dungeon (x: 35..63, z: 10..22, height 5 + stepped gable roof + dungeon y=0..4!)
    stoneHall(s, 35, 10, 63, 22, g, 1, 5, { roof: 'gable', axis: 'x', wallMat: M_DARK, groundFloor: 'cobbled_deepslate', stepped: true, overhang: 0 });
    // Center entry dormer connecting cleanly to Keep Floor 2 covered bridge (y=g+6 -> Prison loft/attic access!)
    stoneHall(s, 46, 17, 52, 22, g + 5, 1, 5, { roof: 'gable', axis: 'z', wallMat: M_LIGHT, stepped: true, relief: false, overhang: 0 });
    archDoor(s, 48, g + 6, 22, 3, 3, 'x', 1);
    solidStair(s, 47, g + 1, 18, 'west', 5, 2, 'cobbled_deepslate_stairs', 'deepslate_bricks'); // ground <-> prison upper bridge gallery
    for (let x = 44; x <= 47; x++) for (let z = 18; z <= 19; z++) s.set(x, g + 5, z, 'air');
    for (let z = 11; z <= 21; z++) for (let y = g + 1; y <= g + 4; y++) {
      s.set(43, y, z, (z >= 15 && z <= 17 && y === g + 2) ? 'iron_bars' : 'deepslate_bricks');
      s.set(55, y, z, (z >= 12 && z <= 15 && y <= g + 3) ? 'iron_bars' : 'deepslate_bricks');
    }
    archDoor(s, 43, g, 19, 2, 3, 'z', 1);
    archDoor(s, 55, g, 19, 2, 3, 'z', 1);
    deskSet(s, 37, g + 1, 13, 'south');
    frameItem(s, 36, g + 3, 17, 'east', 'tripwire_hook');
    s.set(36, g + 1, 18, 'barrel[facing=up,open=false]');
    hangLantern(s, 39, g + 4, 15);
    for (const cx of [47, 51]) for (let z = 11; z <= 15; z++) for (let y = g + 1; y <= g + 3; y++) s.set(cx, y, z, 'deepslate_bricks');
    for (let x = 44; x <= 54; x++) for (let y = g + 1; y <= g + 3; y++) s.set(x, y, 15, 'iron_bars');
    for (const dx of [45, 49, 53]) {
      s.set(dx, g + 1, 15, 'iron_door[facing=south,half=lower,hinge=left,open=false,powered=false]');
      s.set(dx, g + 2, 15, 'iron_door[facing=south,half=upper,hinge=left,open=false,powered=false]');
      // Solid masonry door jamb at dx+1 with wall buttons on BOTH corridor (z=16) and cell (z=14) sides!
      for (let y = g + 1; y <= g + 3; y++) s.set(dx + 1, y, 15, 'deepslate_bricks');
      s.set(dx + 1, g + 1, 16, 'stone_button[face=wall,facing=south,powered=false]');
      s.set(dx + 1, g + 1, 14, 'stone_button[face=wall,facing=north,powered=false]');
      s.set(dx, g + 1, 11, 'hay_block[axis=x]'); s.set(dx + 1, g + 1, 11, 'dark_oak_slab[type=bottom]');
      s.set(dx, g + 4, 13, 'iron_chain[axis=y]'); s.set(dx, g + 3, 13, 'iron_chain[axis=y]');
    }
    for (let x = 56; x <= 62; x++) for (let z = 11; z <= 16; z++) {
      s.set(x, g, z, H(x, 3, z) < 0.35 ? 'slime_block' : H(x, 4, z) < 0.7 ? 'mud' : 'cobbled_deepslate');
    }
    for (let x = 56; x <= 62; x++) for (let y = g + 1; y <= g + 3; y++) {
      s.set(x, y, 17, x === 59 ? (y <= g + 2 ? `iron_door[facing=south,half=${y === g + 1 ? 'lower' : 'upper'},hinge=left,open=false,powered=false]` : 'deepslate_bricks') : x === 60 ? 'deepslate_bricks' : 'iron_bars');
    }
    s.set(60, g + 1, 18, 'lever[face=wall,facing=south,powered=false]');
    s.set(60, g + 1, 16, 'stone_button[face=wall,facing=north,powered=false]');
    mob(s, 59, g + 1, 14, 'slimed_berserker');
    hangLantern(s, 49, g + 4, 18, true);

    // Underground Dungeon (y = 0..4, x: 36..62, z: 11..21)
    for (let x = 36; x <= 62; x++) for (let z = 11; z <= 21; z++) {
      const edge = x === 36 || x === 62 || z === 11 || z === 21;
      s.set(x, 0, z, H(x, 0, z) < 0.5 ? 'cobbled_deepslate' : 'deepslate_bricks');
      for (let y = 1; y <= 3; y++) s.set(x, y, z, edge ? DS(x, y, z) : 'air');
      s.set(x, 4, z, 'deepslate_tiles');
    }
    // Solid 5-step dungeon stair down from prison hall (x: 51..52, y=5..1, z=20..16) with full >=3-block headroom!
    // issue #54: the flight used to end with a step straight into the cells' bars at z = 15; now four steps come down
    // to a landing at z = 16, and one side step each way (east / west) leads off it into the corridor
    for (let k = 0; k < 4; k++) {
      const y = g - k, z = 20 - k;
      for (const sx of [51, 52]) {
        s.set(sx, y, z, st('cobbled_deepslate_stairs', 'south'));
        for (let yy = y + 1; yy <= g; yy++) s.set(sx, yy, z, 'air');
      }
    }
    for (const sx of [51, 52]) { s.set(sx, 1, 16, 'cobbled_deepslate'); for (let yy = 2; yy <= 4; yy++) s.set(sx, yy, 16, 'air'); }
    s.set(50, 1, 16, st('cobbled_deepslate_stairs', 'east')).set(53, 1, 16, st('cobbled_deepslate_stairs', 'west'));
    for (let z = 17; z <= 19; z++) { s.set(50, g + 1, z, 'deepslate_brick_wall'); s.set(53, g + 1, z, 'deepslate_brick_wall'); }
    for (let x = 37; x <= 61; x++) for (let y = 1; y <= 3; y++) {
      if (x === 43 || x === 49 || x === 55) for (let z = 12; z <= 15; z++) s.set(x, y, z, 'deepslate_bricks');
      s.set(x, y, 15, (x === 40 || x === 46 || x === 52 || x === 58) && y <= 2 ? 'air' : 'iron_bars');
    }
    for (const cx of [39, 45, 51]) {
      s.set(cx, 1, 12, 'hay_block[axis=x]'); s.set(cx + 1, 1, 12, 'dark_oak_slab[type=bottom]');
      s.set(cx, 3, 13, 'iron_chain[axis=y]'); s.set(cx, 2, 13, 'iron_chain[axis=y]');
    }
    for (let x = 38; x <= 41; x++) s.set(x, 1, 19, (x === 38 || x === 41) ? 'dark_oak_fence' : 'dark_oak_slab[type=top]');
    s.set(38, 2, 19, 'iron_chain[axis=y]'); s.set(41, 2, 19, 'iron_chain[axis=y]');
    s.set(39, 3, 19, 'iron_chain[axis=y]'); s.set(40, 3, 19, 'iron_chain[axis=y]');
    for (const lx of [41, 49, 57]) hangLantern(s, lx, 3, 17, true);
    s.chest(61, 1, 19, 'west', 'castle_cells');
    mob(s, 58, 1, 13, 'slimed_berserker');

    // ---- Closed-Loop Roofed Cloisters + L-Corner Pavilions + Covered Stone Bridges (ZERO roof/wall gaps!)
    cloister(s, 47, 22, 51, 26, g, 'z');
    archDoor(s, 48, g, 22, 3, 3, 'x', 2); archDoor(s, 48, g, 26, 3, 3, 'x', 2);
    stoneBridge(s, 47, 23, 51, 25, g + 6, 'z');
    archDoor(s, 48, g + 6, 26, 3, 3, 'x', 1);
    s.set(49, g + 6, 22, st('deepslate_brick_stairs', 'south'));
    // Barracks <-> Keep
    cloister(s, 30, 37, 34, 41, g, 'x');
    archDoor(s, 30, g, 38, 3, 3, 'z', 2); archDoor(s, 34, g, 38, 3, 3, 'z', 2);
    // Keep <-> Garrison
    cloister(s, 64, 37, 68, 41, g, 'x');
    archDoor(s, 64, g, 38, 3, 3, 'z', 2); archDoor(s, 68, g, 38, 3, 3, 'z', 2);
    // Barracks <-> Frog Court
    cloister(s, 19, 46, 23, 60, g, 'z');
    archDoor(s, 20, g, 46, 3, 3, 'x', 2); archDoor(s, 20, g, 60, 3, 3, 'x', 2);
    // Garrison <-> Statue Hall
    cloister(s, 75, 46, 79, 60, g, 'z');   // issue #54: the mirror of the west cloister
    archDoor(s, 76, g, 46, 3, 3, 'x', 2); archDoor(s, 76, g, 60, 3, 3, 'x', 2);
    // SW Frog Court <-> SW Corner Pavilion (40..44, 72..76) <-> Gatehouse
    cloister(s, 32, 72, 40, 76, g, 'x');
    cloister(s, 40, 76, 44, 82, g, 'z');
    cloisterCorner(s, 40, 72, g, ['west', 'south']);
    archDoor(s, 32, g, 73, 3, 3, 'z', 2); archDoor(s, 41, g, 82, 3, 3, 'x', 2);
    // SE Statue Hall <-> SE Corner Pavilion (54..58, 72..76) <-> Gatehouse
    cloister(s, 58, 72, 66, 76, g, 'x');
    cloister(s, 54, 76, 58, 82, g, 'z');
    cloisterCorner(s, 54, 72, g, ['east', 'south']);
    archDoor(s, 66, g, 73, 3, 3, 'z', 2); archDoor(s, 55, g, 82, 3, 3, 'x', 2);

    // ---- Central Courtyard Furnishings (roofed well, paved plaza, lantern posts, supply stacks)
    for (let z = 61; z <= 81; z++) for (let x = 47; x <= 51; x++) s.set(x, g, z, (x === 47 || x === 51) ? TRIM : ANDESITE);
    for (let x = 47; x <= 51; x++) for (let z = 69; z <= 73; z++) {
      const e = x === 47 || x === 51 || z === 69 || z === 73;
      s.set(x, g, z, e ? 'stone_bricks' : 'water');
      if (e) s.set(x, g + 1, z, 'stone_brick_wall');
    }
    for (const [x, z] of [[47, 69], [51, 69], [47, 73], [51, 73]]) { s.set(x, g + 2, z, 'dark_oak_fence'); s.set(x, g + 3, z, 'dark_oak_fence'); }
    sealedGable(s, 47, 69, 51, 73, g + 4, { axis: 'x', stepped: false, gableMat: 'dark_oak_planks', overhang: 0 });
    // the well's lantern hangs on a chain from the ridge of its little roof (it floated under the open gable)
    { let y = g + 5; while (y < g + 12 && (!s.get(49, y, 71) || s.get(49, y, 71) === 'air')) s.set(49, y++, 71, 'iron_chain[axis=y]'); hangLantern(s, 49, g + 4, 71); }
    for (const [lx, lz] of [[36, 65], [62, 65], [36, 58], [62, 58], [44, 65], [54, 65]]) {
      s.set(lx, g + 1, lz, 'stone_brick_wall'); s.set(lx, g + 2, lz, 'deepslate_brick_wall');
      s.set(lx, g + 3, lz, 'lantern[hanging=false,waterlogged=false]');
    }
    for (const [bx, bz] of [[25, 53], [26, 53], [72, 53], [73, 53]]) {
      s.set(bx, g + 1, bz, bx % 2 ? 'hay_block[axis=y]' : 'barrel[facing=up,open=false]');
    }

    // Natural clustered wintry snow patches on flat parapets & ledges (never scattered dots on steep spire roofs!)
    s.forEach((x, y, z, blk) => {
      // issue #54: only under the open sky - snow had settled on the throne room's and the keep's floors indoors
      const open = () => { for (let k = y + 1; k < s.h; k++) { const c = s.get(x, k, z); if (c && c !== 'air') return false; } return true; };
      if (y > g + 10 && y < roofY + 2 && (blk === ANDESITE || blk === TRIM) && s.get(x, y + 1, z) === 'air' && open()) {
        const patch = H(Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3));
        if (patch < 0.28) s.set(x, y + 1, z, 'snow[layers=1]');
      }
    });

    K.windowBoxes(s, { stair: 'stone_brick', minY: 8, plants: ['potted_spruce_sapling', 'potted_fern', 'potted_azure_bluet', 'potted_lily_of_the_valley', 'potted_white_tulip'] });
    return K.finish(s, { ground: 5 }).save('queens_castle/1');
  }

  // ---- Structure placement & terrain adaptation (issue #54: footprint reduces overly strict 98-block flatness check!)
  const castle = [queensCastle(1)], keep = [knightsCastle(1)];
  special('queens_castle', 'spirecraft:cave_template', ['minecraft:snowy_plains', 'minecraft:snowy_taiga', 'minecraft:grove'],
    56, 20, { templates: castle, mode: 'open_ground', sink: 6, footprint: 24, terrain_adaptation: 'none', step: 'top_layer_modification' });
  special('knights_keep', 'spirecraft:cave_template', ['minecraft:windswept_hills', 'minecraft:windswept_forest', 'minecraft:windswept_gravelly_hills', 'minecraft:meadow'],
    48, 16, { templates: keep, mode: 'open_ground', sink: 1, footprint: 18, terrain_adaptation: 'none', step: 'top_layer_modification' });
  return { castle, keep };
};
