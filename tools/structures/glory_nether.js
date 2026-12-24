// Glory rework (issue #54) - Nether structures:
// 1. axebot_foundry: high-bay blackstone/basalt/deepslate/oxidized-copper smelting hall (height 11, vaulted sealed roof
//    with zero stripe gaps, sealed twin smelter chimneys), dense blast furnaces, lava crucible, iron-railed lava
//    channels, casting molds, quenching troughs, industrial conveyors with hydraulic presses & inspection gates,
//    suspended giant metal-axe sculpture, width-3 nether-brick overhead inspection catwalk with solid stairs connecting
//    to a compact 5x6 foreman office (height 4), rack-filled mold room (height 7), and scrap warehouse (height 7).
// 2. prison_lab (Boss): sunken circular colosseum combat arena (diameter 19, height 15-22 under a sealed ribbed dome)
//    with stepped viewing tiers, heavy chains/beast gates, giant hanging soul-fire chandelier, and a 2nd-floor circular
//    control & observation gallery (tinted glass + iron bars + lever/redstone-lamp consoles + symmetric solid stairs);
//    flanking Glory gates open to symmetric perimeter corridors (height 5) linking compact cells (4x4-6x6), warden
//    guardroom, alchemy lab, specimen chamber (liquid-filled glass tanks), and autopsy room (stone operating tables).
// Convention: y = 0 is the foundation base layer (SpireStructures.TemplatePiece fills down to solid cave floor).
const K = require('./glory_kit');
const { mob, hangLantern } = K;

module.exports = function nether({ Struct, rng, loot, special }) {
  const H = (x, y, z) => {
    let v = (x * 374761393 + y * 668265263 + z * 2246822519) ^ 0x5bd1e995;
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  };
  const BYTE = v => ({ t: 1, v });
  const GATE = 'spirecraft:glory_gate[closed=false]';
  const frame = (s, x, y, z, facing, item) => s.entity(x, y, z, {
    id: 'minecraft:item_frame',
    Facing: BYTE(facing),
    Item: { id: item.includes(':') ? item : 'minecraft:' + item, count: 1 },
  });
  const chiseledShelf = (facing, seed) => {
    const bits = [];
    for (let i = 0; i < 6; i++) bits.push(`slot_${i}_occupied=${((seed >> i) & 1) === 1}`);
    return `chiseled_bookshelf[facing=${facing},${bits.join(',')}]`;
  };

  // Issue #54 (2026-12-20, user: "the Nether buildings don't use the Nether's own blocks - no deepslate; the factory no
  // red blocks: blackstone (and its cut forms), basalt (and its cut forms), magma, gravel, a little ancient debris; the
  // prison nether bricks and their variants, nether brick fences instead of iron bars"). Applied to the finished
  // template, keeping each block's properties.
  const swap = (st, to) => { const i = st.indexOf('['); return to.includes('[') ? to : to + (i >= 0 ? st.slice(i) : ''); };
  const FOUNDRY_MAP = {
    deepslate_tiles: 'polished_blackstone', cracked_deepslate_tiles: 'blackstone', deepslate_tile_stairs: 'polished_blackstone_stairs',
    deepslate_tile_slab: 'polished_blackstone_slab', deepslate_tile_wall: 'polished_blackstone_wall',
    polished_deepslate: 'smooth_basalt', polished_deepslate_stairs: 'polished_blackstone_stairs', polished_deepslate_slab: 'polished_blackstone_slab',
    polished_deepslate_wall: 'polished_blackstone_wall', deepslate_bricks: 'polished_basalt[axis=y]', cracked_deepslate_bricks: 'cracked_polished_blackstone_bricks',
    deepslate_brick_stairs: 'polished_blackstone_brick_stairs', deepslate_brick_slab: 'polished_blackstone_brick_slab', deepslate_brick_wall: 'polished_blackstone_brick_wall',
    chiseled_deepslate: 'chiseled_polished_blackstone', cobbled_deepslate: 'blackstone', cobbled_deepslate_stairs: 'blackstone_stairs',
    cobbled_deepslate_slab: 'blackstone_slab', cobbled_deepslate_wall: 'blackstone_wall', deepslate: 'basalt[axis=y]',
    nether_bricks: 'polished_blackstone_bricks', cracked_nether_bricks: 'cracked_polished_blackstone_bricks', chiseled_nether_bricks: 'chiseled_polished_blackstone',
    red_nether_bricks: 'magma_block', nether_brick_fence: 'iron_bars', nether_brick_stairs: 'polished_blackstone_brick_stairs',
    nether_brick_slab: 'polished_blackstone_brick_slab', nether_brick_wall: 'polished_blackstone_brick_wall',
    lightning_rod: 'iron_chain[axis=y]', hay_block: 'barrel[facing=up,open=false]',
    // issue #54 (user: no iron blocks in the Nether): machinery masses are basalt and blackstone instead
    iron_block: 'polished_basalt[axis=y]',
  };
  function FOUNDRY_BLOCKS(st, x, y, z) {
    const b = st.split('[')[0];
    if (/(^|_)copper$|^(oxidized|weathered|exposed)_copper|_copper_(block|grate)$|^cut_copper/.test(b)) return H(x, y, z) < 0.07 ? 'ancient_debris' : 'gilded_blackstone';
    if (b === 'netherrack') return y <= 0 ? st : (H(x, y, z) < 0.5 ? 'gravel' : 'blackstone');
    return FOUNDRY_MAP[b] ? swap(st, FOUNDRY_MAP[b]) : st;
  }
  const PRISON_MAP = {
    polished_blackstone_bricks: 'nether_bricks', cracked_polished_blackstone_bricks: 'cracked_nether_bricks', chiseled_polished_blackstone: 'chiseled_nether_bricks',
    polished_blackstone_brick_stairs: 'nether_brick_stairs', polished_blackstone_brick_slab: 'nether_brick_slab', polished_blackstone_brick_wall: 'nether_brick_wall',
    iron_bars: 'nether_brick_fence',
    deepslate_bricks: 'nether_bricks', deepslate_tiles: 'red_nether_bricks', polished_deepslate: 'polished_blackstone', chiseled_deepslate: 'chiseled_nether_bricks',
    deepslate_brick_stairs: 'nether_brick_stairs', deepslate_brick_slab: 'nether_brick_slab', deepslate_brick_wall: 'nether_brick_wall',
  };
  function PRISON_BLOCKS(st) {
    const b = st.split('[')[0];
    if (b === 'iron_bars') return 'nether_brick_fence';   // its connections are set again on save
    if (b === 'iron_block') return 'polished_blackstone';  // issue #54: no iron blocks in the Nether
    return PRISON_MAP[b] ? swap(st, PRISON_MAP[b]) : st;
  }

  loot('axebot_foundry', [
    { rolls: [4, 7], items: [['iron_ingot', 12, 2, 6], ['gold_ingot', 6, 1, 3], ['quartz', 8, 2, 8], ['magma_cream', 4, 1, 2], ['coal', 6, 2, 6], ['spirecraft:scrap', 6, 1, 4], ['spirecraft:relic_fragment', 3]] },
    { rolls: 1, items: [['empty', 85], ['netherite_scrap', 12], ['ancient_debris', 3]] },
  ]);
  loot('prison_lab', [
    { rolls: [4, 7], items: [['gold_ingot', 8, 2, 5], ['bone', 8, 2, 6], ['leather', 6, 2, 5], ['nether_wart', 5, 2, 6], ['glass_bottle', 6, 1, 4], ['blaze_powder', 5, 1, 3], ['spirecraft:relic_fragment', 4, 1, 2], ['golden_carrot', 3, 1, 3]] },
    { rolls: 1, items: [['empty', 55], ['potion', 10, 1, 1, { potion: 'minecraft:fire_resistance' }], ['potion', 8, 1, 1, { potion: 'spirecraft:strength' }], ['netherite_scrap', 3]] },
  ]);

  // =========================================================================================== 1. AXEBOT FOUNDRY
  function foundry(seed) {
    const r = rng(seed);
    void r;
    const W = 68, D = 58, Hh = 32, s = new Struct(W, Hh, D);
    const BS = (x, y, z) => {
      const h = H(x, y, z);
      if (h < 0.14) return 'cracked_polished_blackstone_bricks';
      if (h < 0.24) return 'deepslate_bricks';
      return 'polished_blackstone_bricks';
    };
    const DT = (x, y, z) => (H(x, y, z) < 0.2 ? 'cracked_deepslate_tiles' : 'deepslate_tiles');
    const COPPER = (x, y, z) => (H(x, y, z) < 0.55 ? 'oxidized_copper' : 'weathered_copper');

    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
      s.set(x, 0, z, 'netherrack');   // issue #54: the Nether wastes' own ground, no blackstone or basalt from other biomes
      for (let y = 1; y < Hh; y++) s.set(x, y, z, 'air');
    }

    // Main smelting hall bounds: interior x=11..55 (45 long), z=17..39 (23 wide), floor y=2, eave wall top T=13 (height 11)
    const X0 = 10, X1 = 56, Z0 = 16, Z1 = 40, ZM = 28, F = 2, T = 13;
    const foot = new Set();
    const markFoot = (x0, z0, x1, z1) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) foot.add(x + ',' + z); };

    // Yard apron at y = 1 around the buildings (dark industrial blackstone/basalt paving)
    for (let x = X1; x <= 63; x++) for (let z = ZM - 2; z <= ZM + 2; z++) s.set(x, 1, z, 'polished_blackstone_bricks');   // paved roads to the gates only
    for (let x = 32; x <= 36; x++) for (let z = Z1; z <= 54; z++) s.set(x, 1, z, 'polished_blackstone_bricks');

    // ---- Main Hall: sturdy 2-layer foundation (y=0..1), floor y=2, walls y=3..13, 2-block articulated facade
    markFoot(X0 - 1, Z0 - 1, X1 + 1, Z1 + 1);
    for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
      s.set(x, 0, z, 'blackstone');
      s.set(x, 1, z, 'polished_blackstone_bricks');
      const wall = x === X0 || x === X1 || z === Z0 || z === Z1;
      const checker = ((x + z) % 2 === 0) ? 'polished_blackstone' : 'polished_deepslate';
      s.set(x, F, z, wall ? 'polished_blackstone_bricks' : (H(x, 2, z) < 0.14 ? 'cracked_polished_blackstone_bricks' : checker));
      for (let y = F + 1; y <= T; y++) {
        if (!wall) { s.set(x, y, z, 'air'); continue; }
        const along = (x === X0 || x === X1) ? (z - Z0) : (x - X0);
        const corner = (x === X0 || x === X1) && (z === Z0 || z === Z1);
        const pier = corner || along % 6 === 0;
        // Narrow gothic/industrial iron-bar bays framed by solid masonry jambs
        const lowWin = !pier && y >= 5 && y <= 7 && (along % 6 === 3);
        const hiWin = !pier && y >= 10 && y <= 11 && (along % 6 === 3);
        let st = BS(x, y, z);
        if (pier) st = y === 8 || y === T ? 'oxidized_copper' : 'basalt[axis=y]';
        else if (y === F + 1 || y === F + 2) st = 'deepslate_bricks';
        else if (y === 8) st = (along % 2 === 0) ? 'oxidized_copper' : 'deepslate_bricks';
        else if (y === T) st = 'polished_blackstone_bricks';
        else if (lowWin || hiWin) st = 'iron_bars';
        s.set(x, y, z, st);
      }
    }
    const addExteriorBay = (x, z, ox, oz, fOut) => {
      const fIn = { north: 'south', south: 'north', east: 'west', west: 'east' }[fOut];
      s.set(x + ox, 0, z + oz, 'blackstone');
      s.set(x + ox, 1, z + oz, 'polished_blackstone_bricks');
      s.set(x + ox, 2, z + oz, `polished_blackstone_brick_stairs[facing=${fIn},half=bottom,shape=straight]`);
      for (let y = 3; y <= T; y++) s.set(x + ox, y, z + oz, y === 8 ? 'oxidized_copper' : y === T ? 'polished_blackstone_bricks' : 'basalt[axis=y]');
      s.set(x + ox, T + 1, z + oz, `polished_blackstone_brick_stairs[facing=${fIn},half=top,shape=straight]`);
    };
    for (let x = X0; x <= X1; x++) {
      const along = x - X0;
      if (along % 6 === 0) {
        addExteriorBay(x, Z0, 0, -1, 'north');
        addExteriorBay(x, Z1, 0, 1, 'south');
      } else {
        s.set(x, 1, Z0 - 1, 'blackstone'); s.set(x, 2, Z0 - 1, 'polished_blackstone_brick_slab[type=bottom]');
        s.set(x, 1, Z1 + 1, 'blackstone'); s.set(x, 2, Z1 + 1, 'polished_blackstone_brick_slab[type=bottom]');
        s.set(x, T, Z0 - 1, 'polished_blackstone_brick_stairs[facing=south,half=top,shape=straight]');
        s.set(x, T, Z1 + 1, 'polished_blackstone_brick_stairs[facing=north,half=top,shape=straight]');
        if (along % 6 === 3) {
          s.set(x, 4, Z0 - 1, 'polished_blackstone_brick_slab[type=top]');
          s.set(x, 8, Z0 - 1, 'polished_blackstone_brick_stairs[facing=south,half=top,shape=straight]');
          s.set(x, 4, Z1 + 1, 'polished_blackstone_brick_slab[type=top]');
          s.set(x, 8, Z1 + 1, 'polished_blackstone_brick_stairs[facing=north,half=top,shape=straight]');
        }
      }
    }
    for (let z = Z0; z <= Z1; z++) {
      const along = z - Z0;
      if (along % 6 === 0) {
        addExteriorBay(X0, z, -1, 0, 'west');
        addExteriorBay(X1, z, 1, 0, 'east');
      } else {
        s.set(X0 - 1, 1, z, 'blackstone'); s.set(X0 - 1, 2, z, 'polished_blackstone_brick_slab[type=bottom]');
        s.set(X1 + 1, 1, z, 'blackstone'); s.set(X1 + 1, 2, z, 'polished_blackstone_brick_slab[type=bottom]');
        s.set(X0 - 1, T, z, 'polished_blackstone_brick_stairs[facing=east,half=top,shape=straight]');
        s.set(X1 + 1, T, z, 'polished_blackstone_brick_stairs[facing=west,half=top,shape=straight]');
      }
    }

    // ---- 100% SEALED PITCHED INDUSTRIAL ROOF WITH MONITOR CLERESTORY (ZERO STRIPE GAPS!)
    const roofY = z => {
      const distFromEdge = Math.min(z - (Z0 - 1), (Z1 + 1) - z);
      return T + 1 + Math.floor(distFromEdge / 2);
    };
    for (let x = X0 - 1; x <= X1 + 1; x++) {
      const isRib = (x - X0) % 6 === 0 || x === X0 - 1 || x === X1 + 1;
      for (let z = Z0 - 1; z <= Z1 + 1; z++) {
        const ry = roofY(z);
        const distFromEdge = Math.min(z - (Z0 - 1), (Z1 + 1) - z);
        const northHalf = z < ZM;
        const mat = isRib ? (distFromEdge % 2 === 0 ? 'polished_blackstone_bricks' : COPPER(x, ry, z)) : DT(x, ry, z);
        s.set(x, ry, z, mat);
        if (distFromEdge > 0) {
          const prevY = roofY(northHalf ? z - 1 : z + 1);
          if (ry > prevY) s.set(x, ry - 1, z, 'polished_blackstone_bricks');
        }
        if (distFromEdge % 2 === 1 && z !== ZM) {
          const stairF = northHalf ? 'south' : 'north';
          s.set(x, ry + 1, z, isRib
            ? `polished_blackstone_brick_stairs[facing=${stairF},half=bottom,shape=straight]`
            : `deepslate_tile_stairs[facing=${stairF},half=bottom,shape=straight]`);
        } else if (z === ZM) {
          s.set(x, ry + 1, z, 'polished_blackstone_bricks');
        }
      }
    }
    // Raised central clerestory ridge monitor (x = X0+4..X1-4, z = ZM-3..ZM+3, y = 20..24), completely sealed!
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      const endCap = x === X0 + 4 || x === X1 - 4;
      const rib = (x - X0) % 6 === 0;
      for (let z = ZM - 3; z <= ZM + 3; z++) {
        const side = z === ZM - 3 || z === ZM + 3;
        for (let y = 20; y <= 23; y++) {
          if (endCap) s.set(x, y, z, y === 23 ? 'polished_blackstone_bricks' : BS(x, y, z));
          else if (side) s.set(x, y, z, (y === 21 || y === 22) && !rib ? 'iron_bars' : (rib ? 'basalt[axis=y]' : 'polished_blackstone_bricks'));
          else s.set(x, y, z, 'air');
        }
        const capY = Math.abs(z - ZM) <= 1 ? 24 : 23;
        s.set(x, capY, z, rib ? COPPER(x, capY, z) : 'polished_blackstone_bricks');
        if (capY === 24) s.set(x, 23, z, Math.abs(z - ZM) === 1 ? 'polished_blackstone_bricks' : 'air');
        if (Math.abs(z - ZM) === 2) s.set(x, 24, z, `deepslate_tile_stairs[facing=${z < ZM ? 'south' : 'north'},half=bottom,shape=straight]`);
      }
      s.set(x, 25, ZM, rib ? 'oxidized_copper' : 'polished_blackstone_brick_slab[type=bottom]');
    }
    // Completely sealed West & East Gable End Walls + stepped parapet
    for (const gx of [X0, X1]) {
      for (let z = Z0; z <= Z1; z++) {
        const ry = roofY(z);
        for (let y = T + 1; y <= ry; y++) {
          const slit = y >= 15 && y <= 17 && (z === ZM - 4 || z === ZM || z === ZM + 4);
          s.set(gx, y, z, slit ? 'iron_bars' : BS(gx, y, z));
        }
        s.set(gx, ry + 1, z, (z % 2 === 0) ? 'polished_blackstone_bricks' : 'polished_blackstone_brick_slab[type=bottom]');
      }
      s.set(gx, 22, ZM, 'oxidized_copper');
      s.set(gx, 23, ZM, 'lightning_rod[facing=up,powered=false]');
    }
    // Interior heavy iron & deepslate roof trusses + overhead crane rails
    for (let x = X0 + 6; x < X1; x += 6) {
      for (let z = Z0 + 1; z < Z1; z++) {
        s.set(x, T, z, 'polished_deepslate');
        if (Math.abs(z - ZM) <= 5) s.set(x, T + 3, z, 'iron_block');
      }
      for (const [zSide, dir] of [[Z0 + 1, 'south'], [Z1 - 1, 'north']]) {
        s.set(x, T - 1, zSide, `polished_blackstone_brick_stairs[facing=${dir},half=top,shape=straight]`);
        s.set(x, T - 2, zSide, 'basalt[axis=y]');
      }
      for (let y = T + 1; y <= 19; y++) s.set(x, y, ZM, 'iron_chain[axis=y]');
      s.set(x, T - 1, ZM, 'iron_chain[axis=y]');
      hangLantern(s, x, T - 2, ZM, true);
    }
    for (let x = X0 + 1; x < X1; x++) {
      s.set(x, T - 1, ZM - 5, 'iron_block');
      s.set(x, T - 1, ZM + 5, 'iron_block');
    }

    // ---- Twin Massive Sealed Smelter Chimneys (West end, x = 12..14, z = 19..21 and z = 35..37)
    for (const cz of [20, 36]) {
      for (let y = F + 1; y <= 28; y++) {
        for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
          const edge = Math.abs(dx) === 1 || Math.abs(dz) === 1;
          const cx = 13 + dx, zz = cz + dz;
          if (edge) {
            const band = y === 21 || y === 25 || y === 28;
            s.set(cx, y, zz, band ? 'oxidized_copper' : (Math.abs(dx) === 1 && Math.abs(dz) === 1 ? 'basalt[axis=y]' : BS(cx, y, zz)));
          } else {
            s.set(cx, y, zz, y === 28 ? 'campfire[lit=true,facing=north,signal_fire=true,waterlogged=false]' : (y === 27 ? 'hay_block[axis=y]' : 'air'));
          }
        }
      }
      for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
        const cx = 13 + dx, zz = cz + dz;
        const ry = roofY(zz);
        if (Math.abs(dx) === 2 || Math.abs(dz) === 2) {
          for (let y = ry - 1; y <= ry + 2; y++) s.set(cx, y, zz, 'polished_blackstone_bricks');
          s.set(cx, ry + 3, zz, 'polished_blackstone_brick_slab[type=bottom]');
        }
      }
      for (const [dx, dz, f] of [[-1, 0, 'east'], [1, 0, 'west'], [0, -1, 'south'], [0, 1, 'north']]) {
        s.set(13 + dx, 29, cz + dz, `polished_blackstone_brick_stairs[facing=${f},half=bottom,shape=straight]`);
      }
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) s.set(13 + dx, 29, cz + dz, 'polished_blackstone_brick_wall');
    }

    // ---- Ground Floor Zone 1: West Smelter & Sunken Lava Crucible (x = 11..20, z = 22..34)
    for (let x = 12; x <= 19; x++) for (let z = 23; z <= 33; z++) {
      const e = x === 12 || x === 19 || z === 23 || z === 33;
      s.set(x, 1, z, 'blackstone');
      if (!e) {
        s.set(x, F, z, 'lava');
        s.set(x, F + 1, z, 'air');
      } else {
        s.set(x, F, z, 'polished_blackstone_bricks');
        const corner = (x === 12 || x === 19) && (z === 23 || z === 33);
        const spout = x === 19 && (z === ZM - 1 || z === ZM + 1);
        if (spout) {
          s.set(x, F, z, 'lava');
          s.set(x, F + 1, z, 'iron_bars');
        } else if (corner) {
          s.set(x, F + 1, z, 'basalt[axis=y]');
          s.set(x, F + 2, z, 'oxidized_copper');
          s.set(x, F + 3, z, 'soul_lantern[hanging=false,waterlogged=false]');
        } else if (x === 12 && z % 2 === 0) {
          s.set(x, F + 1, z, 'blast_furnace[facing=east,lit=true]');
          s.set(x, F + 2, z, 'blast_furnace[facing=east,lit=true]');
          s.set(x, F + 3, z, 'polished_blackstone_brick_wall');
        } else if ((z === 23 || z === 33) && x % 2 === 0) {
          const bf = z === 23 ? 'north' : 'south';
          s.set(x, F + 1, z, `blast_furnace[facing=${bf},lit=true]`);
          s.set(x, F + 2, z, 'polished_blackstone_brick_wall');
        } else {
          s.set(x, F + 1, z, 'polished_blackstone_bricks');
          s.set(x, F + 2, z, 'iron_bars');
        }
      }
    }
    for (let z = 25; z <= 31; z += 2) {
      s.set(15, 7, z, 'hopper[enabled=true,facing=down]');
      s.set(15, 8, z, 'polished_deepslate');
      for (let y = 9; y <= 12; y++) s.set(15, y, z, 'iron_chain[axis=y]');
    }
    for (const z of [18, 20, 36, 38]) {
      s.set(11, F + 1, z, 'blast_furnace[facing=east,lit=true]');
      s.set(11, F + 2, z, 'hopper[enabled=true,facing=down]');
      s.set(11, F + 3, z, 'polished_blackstone_brick_wall');
    }

    // ---- Ground Floor Zone 2: Iron-Railed Lava Channels & Casting Mold Floor (x = 20..33)
    for (let x = 20; x <= 33; x++) {
      for (const lz of [ZM - 1, ZM + 1]) {
        s.set(x, 1, lz, 'blackstone');
        s.set(x, F, lz, 'lava');
        if (x === 23 || x === 28 || x === 33) s.set(x, F + 1, lz, 'iron_trapdoor[facing=north,half=bottom,open=false,powered=false,waterlogged=false]');
        else s.set(x, F + 1, lz, 'air');
      }
      s.set(x, F, ZM, 'polished_blackstone_bricks');
      for (const rz of [ZM - 2, ZM + 2]) {
        s.set(x, F, rz, 'polished_blackstone_bricks');
        if (x !== 23 && x !== 28 && x !== 33) s.set(x, F + 1, rz, x % 4 === 0 ? 'polished_blackstone_brick_wall' : 'iron_bars');
      }
    }
    for (let x = 21; x <= 32; x += 3) {
      s.set(x, F + 1, 24, 'anvil[facing=north]');
      s.set(x + 1, F + 1, 24, 'lava_cauldron');
      s.set(x, F + 1, 22, 'smithing_table');
      s.set(x + 1, F + 1, 22, 'water_cauldron[level=3]');
      s.set(x, F + 1, 32, 'anvil[facing=south]');
      s.set(x + 1, F + 1, 32, 'water_cauldron[level=3]');
      s.set(x, F + 1, 34, 'smithing_table');
      s.set(x + 1, F + 1, 34, 'lava_cauldron');
    }

    // ---- Suspended Giant Metal-Axe Sculpture (hanging on chains above the central casting hall, y=9..17)
    for (let x = 22; x <= 35; x++) s.set(x, 12, ZM, x % 3 === 0 ? 'oxidized_copper' : 'polished_basalt[axis=x]');
    s.set(21, 12, ZM, 'iron_block');
    s.set(36, 12, ZM, 'iron_block');
    for (let x = 29; x <= 34; x++) for (let y = 9; y <= 15; y++) {
      const dist = Math.abs(y - 12);
      if (dist === 0) { s.set(x, y, ZM, 'iron_block'); continue; }
      if (dist === 1 && x >= 30 && x <= 33) s.set(x, y, ZM, 'polished_deepslate');
      if (dist === 2 && x >= 29 && x <= 34) s.set(x, y, ZM, x === 29 || x === 34 ? 'iron_block' : 'weathered_copper');
      if (dist === 3 && x >= 28 && x <= 34) s.set(x, y, ZM, x === 30 || x === 31 || x === 32 ? 'iron_block' : 'polished_blackstone_brick_slab[type=' + (y > 12 ? 'bottom' : 'top') + ']');
    }
    for (const cx of [23, 31, 35]) for (let y = 13; y <= 19; y++) if (s.get(cx, y, ZM) === 'air') s.set(cx, y, ZM, 'iron_chain[axis=y]');

    // ---- Ground Floor Zone 3: Twin Industrial Conveyor Belts, Hydraulic Presses & Inspection Gates (x = 35..47)
    const belt = (x0, x1, z) => {
      for (let x = x0; x <= x1; x++) {
        s.set(x, F + 1, z, x % 3 === 0 ? 'polished_deepslate' : 'deepslate_bricks');
        s.set(x, F + 2, z, x % 4 === 0 ? 'weathered_copper' : 'iron_trapdoor[facing=east,half=bottom,open=false,powered=false,waterlogged=false]');
        s.set(x, F + 1, z - 1, x % 4 === 0 ? 'iron_block' : 'polished_blackstone_slab[type=top]');
        s.set(x, F + 1, z + 1, x % 4 === 0 ? 'iron_block' : 'polished_blackstone_slab[type=top]');
      }
    };
    belt(35, 47, 22);
    belt(35, 47, 34);
    const press = (x, z) => {
      for (const dz of [-2, 2]) for (let y = F + 1; y <= F + 5; y++) s.set(x, y, z + dz, y === F + 5 ? 'oxidized_copper' : 'polished_blackstone_brick_wall');
      for (let dz = -2; dz <= 2; dz++) s.set(x, F + 6, z + dz, 'iron_block');
      s.set(x, F + 5, z, 'sticky_piston[facing=down,extended=false]');
      s.set(x, F + 4, z, 'iron_block');
      s.set(x, F + 3, z, 'anvil[facing=north]');
    };
    const inspect = (x, z) => {
      for (const dz of [-2, 2]) for (let y = F + 1; y <= F + 4; y++) s.set(x, y, z + dz, y === F + 4 ? 'oxidized_copper' : 'deepslate_brick_wall');
      for (let dz = -1; dz <= 1; dz++) s.set(x, F + 4, z + dz, 'iron_block');
      s.set(x, F + 3, z, 'observer[facing=down,powered=false]');
      s.set(x, F + 5, z, 'redstone_lamp[lit=true]');
      s.set(x, F + 5, z - 1, 'lightning_rod[facing=up,powered=false]');
      s.set(x, F + 5, z + 1, 'lightning_rod[facing=up,powered=false]');
    };
    press(38, 22); inspect(44, 22);
    inspect(38, 34); press(44, 34);

    for (let x = 36; x <= 46; x++) {
      s.set(x, 1, ZM, 'blackstone');
      s.set(x, F, ZM, x % 3 === 0 ? 'lava' : 'magma_block');
      s.set(x, F, ZM - 1, 'polished_blackstone_bricks');
      s.set(x, F, ZM + 1, 'polished_blackstone_bricks');
      s.set(x, F + 1, ZM - 1, x % 2 === 0 ? 'iron_bars' : 'water_cauldron[level=3]');
      s.set(x, F + 1, ZM + 1, x % 2 === 0 ? 'iron_bars' : 'lava_cauldron');
    }
    for (const x of [38, 41, 44]) {
      for (let y = F + 4; y <= T - 1; y++) s.set(x, y, ZM, 'iron_chain[axis=y]');
      s.set(x, F + 3, ZM, x === 41 ? 'ancient_debris' : 'weathered_copper');
    }

    // ---- Ground Floor Zone 4: East Assembly Bay (x = 49..55)
    for (const cz of [21, ZM, 35]) {
      for (let y = F + 1; y <= F + 5; y++) {
        s.set(51, y, cz - 2, y === F + 5 ? 'oxidized_copper' : 'polished_blackstone_bricks');
        s.set(51, y, cz + 2, y === F + 5 ? 'oxidized_copper' : 'polished_blackstone_bricks');
      }
      for (let dz = -2; dz <= 2; dz++) s.set(51, F + 6, cz + dz, 'iron_block');
      s.set(51, F + 5, cz, 'iron_chain[axis=y]');
      s.set(51, F + 4, cz, 'iron_chain[axis=y]');
    }
    s.spawner(53, F + 1, 21, 'spirecraft:axebot');
    s.spawner(53, F + 1, 35, 'spirecraft:axebot');
    for (const [x, z] of [[53, ZM - 1], [54, ZM - 1], [54, ZM + 1], [53, ZM + 1]]) {
      s.set(x, F + 1, z, H(x, 3, z) < 0.5 ? 'spirecraft:junk_block' : 'weathered_copper');
    }
    s.set(54, F + 2, ZM + 1, 'ancient_debris');
    mob(s, 49, F + 1, 24, 'axebot');
    mob(s, 36, F + 1, 30, 'axebot');
    mob(s, 23, F + 1, 35, 'axebot');

    // ---- Overhead Width-3 Nether-Brick Inspection Catwalk (deck y = 7, railing y = 8)
    const CY = 7;
    for (let x = 15; x <= 55; x++) {
      for (let z = 17; z <= 19; z++) {
        s.set(x, CY, z, z === 18 ? 'nether_bricks' : (x % 3 === 0 ? 'red_nether_bricks' : 'nether_bricks'));
        for (let y = CY + 1; y <= CY + 4; y++) if (s.get(x, y, z) !== 'iron_chain[axis=y]') s.set(x, y, z, 'air');
      }
      if (x >= 20 && (x < 33 || x > 35)) {
        s.set(x, CY + 1, 19, x % 5 === 0 ? 'nether_brick_fence' : 'iron_bars');
        if (x % 10 === 0) s.set(x, CY + 2, 19, 'soul_lantern[hanging=false,waterlogged=false]');
      }
      if (x === 21 || x === 29 || x === 37 || x === 45 || x === 53) {
        for (let y = F + 1; y < CY; y++) s.set(x, y, 19, y === CY - 1 ? 'oxidized_copper' : 'basalt[axis=y]');
      }
    }
    for (let z = 20; z <= 36; z++) {
      for (let x = 33; x <= 35; x++) {
        s.set(x, CY, z, x === 34 ? 'nether_bricks' : 'red_nether_bricks');
        for (let y = CY + 1; y <= CY + 3; y++) {
          const cur = s.get(x, y, z);
          if (cur && cur.startsWith('iron_chain')) continue;
          if (y < 9) s.set(x, y, z, 'air');
        }
      }
      s.set(33, CY + 1, z, z % 4 === 0 ? 'nether_brick_fence' : 'iron_bars');
      s.set(35, CY + 1, z, z % 4 === 0 ? 'nether_brick_fence' : 'iron_bars');
    }
    for (let x = 33; x <= 48; x++) {
      for (let z = 37; z <= 39; z++) {
        s.set(x, CY, z, 'nether_bricks');
        for (let y = CY + 1; y <= CY + 4; y++) s.set(x, y, z, 'air');
      }
      if (x > 35 && x <= 43) s.set(x, CY + 1, 37, x % 4 === 0 ? 'nether_brick_fence' : 'iron_bars');
    }
    for (let k = 0; k < 5; k++) {
      // issue #54 (user: the stair foot was shut in by the chimney): the flight climbs west from the open floor at x 25
      const sx = 24 - k, sy = F + 1 + k;
      for (const sz of [17, 18]) {
        s.set(sx, sy, sz, 'polished_blackstone_brick_stairs[facing=west,half=bottom,shape=straight]');
        for (let y = F + 1; y < sy; y++) s.set(sx, y, sz, 'polished_blackstone_bricks');
        for (let y = sy + 1; y <= sy + 4; y++) s.set(sx, y, sz, 'air');
      }
      s.set(sx, sy, 19, 'polished_blackstone_bricks');
      s.set(sx, sy + 1, 19, 'iron_bars');
    }
    for (let k = 0; k < 5; k++) {
      const sx = 48 - k, sy = F + 1 + k;
      for (const sz of [38, 39]) {
        s.set(sx, sy, sz, 'polished_blackstone_brick_stairs[facing=west,half=bottom,shape=straight]');
        for (let y = F + 1; y < sy; y++) s.set(sx, y, sz, 'polished_blackstone_bricks');
        for (let y = sy + 1; y <= sy + 4; y++) s.set(sx, y, sz, 'air');
      }
      s.set(sx, sy, 37, 'polished_blackstone_bricks');
      s.set(sx, sy + 1, 37, 'iron_bars');
    }

    // ---- Helper for 100% SEALED Annex Rooms
    const buildAnnex = (x0, z0, x1, z1, wallTop, ridgeAxis) => {
      markFoot(x0, z0, x1, z1);
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        s.set(x, 0, z, 'blackstone');
        s.set(x, 1, z, 'polished_blackstone_bricks');
        const wall = x === x0 || x === x1 || z === z0 || z === z1;
        const corner = (x === x0 || x === x1) && (z === z0 || z === z1);
        s.set(x, F, z, wall ? 'polished_blackstone_bricks' : 'polished_deepslate');
        for (let y = F + 1; y <= wallTop; y++) {
          if (!wall) { s.set(x, y, z, 'air'); continue; }
          const along = (x === x0 || x === x1) ? z - z0 : x - x0;
          const win = !corner && (y === F + 2 || y === F + 3) && along % 4 === 2 && y < wallTop;
          s.set(x, y, z, corner ? 'basalt[axis=y]' : y === wallTop ? 'oxidized_copper' : win ? 'iron_bars' : BS(x, y, z));
        }
      }
      const a0 = ridgeAxis === 'x' ? z0 : x0, a1 = ridgeAxis === 'x' ? z1 : x1;
      const b0 = ridgeAxis === 'x' ? x0 : z0, b1 = ridgeAxis === 'x' ? x1 : z1;
      const am = (a0 + a1) / 2;
      const rY = a => wallTop + 1 + Math.floor(Math.min(a - a0, a1 - a) / 2);
      for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) {
        const ry = rY(a);
        const setP = (bb, aa, yy, st) => (ridgeAxis === 'x' ? s.set(bb, yy, aa, st) : s.set(aa, yy, bb, st));
        const dEdge = Math.min(a - a0, a1 - a);
        const lowSide = a < am;
        setP(b, a, ry, (b === b0 || b === b1) ? 'polished_blackstone_bricks' : DT(b, ry, a));
        if (dEdge > 0) {
          const prevY = rY(lowSide ? a - 1 : a + 1);
          if (ry > prevY) setP(b, a, ry - 1, 'polished_blackstone_bricks');
        }
        if (b === b0 || b === b1) for (let y = wallTop + 1; y < ry; y++) setP(b, a, y, BS(b, y, a));
        if (dEdge % 2 === 1 && Math.abs(a - am) > 0.5) {
          const f = ridgeAxis === 'x' ? (lowSide ? 'south' : 'north') : (lowSide ? 'east' : 'west');
          setP(b, a, ry + 1, `deepslate_tile_stairs[facing=${f},half=bottom,shape=straight]`);
        }
      }
    };

    // ---- Annex 1: Wall-Side Foreman Office (North-West, compact 5x6 interior, height 4 on upper level!)
    buildAnnex(20, 9, 26, 16, 11, 'z');
    for (let x = 21; x <= 25; x++) for (let z = 10; z <= 15; z++) s.set(x, CY, z, 'polished_blackstone_bricks');
    for (let x = 22; x <= 24; x++) for (let y = F + 1; y <= F + 3; y++) { s.set(x, y, 16, 'air'); s.set(x, y, 15, 'air'); }
    s.set(21, F + 1, 10, 'barrel[facing=east,open=false]'); s.set(21, F + 2, 10, 'barrel[facing=east,open=false]');
    s.set(21, F + 1, 11, 'smithing_table'); s.set(21, F + 1, 12, 'grindstone[face=floor,facing=east]');
    s.set(25, F + 1, 10, 'cauldron'); s.set(25, F + 1, 11, 'anvil[facing=west]');
    hangLantern(s, 23, CY - 1, 12, true);
    for (let x = 21; x <= 25; x++) for (let z = 10; z <= 15; z++) for (let y = CY + 1; y <= 11; y++) s.set(x, y, z, 'air');
    for (let y = CY + 1; y <= CY + 3; y++) { s.set(22, y, 16, 'air'); s.set(23, y, 16, 'air'); }
    s.set(24, CY + 2, 16, 'iron_bars'); s.set(25, CY + 2, 16, 'iron_bars');
    s.set(24, CY + 3, 16, 'iron_bars'); s.set(25, CY + 3, 16, 'iron_bars');
    s.set(22, CY + 1, 11, 'polished_blackstone_brick_stairs[facing=east,half=top,shape=straight]');
    s.set(23, CY + 1, 11, 'polished_blackstone_slab[type=top]');
    s.set(24, CY + 1, 11, 'polished_blackstone_brick_stairs[facing=west,half=top,shape=straight]');
    s.set(22, CY + 2, 11, 'candle[candles=2,lit=true,waterlogged=false]');
    s.set(24, CY + 2, 11, 'flower_pot');
    s.set(23, CY + 1, 10, 'deepslate_brick_stairs[facing=south,half=bottom,shape=straight]');
    s.set(21, CY + 1, 13, 'cartography_table');
    s.set(21, CY + 1, 14, 'lectern[facing=east,has_book=false,powered=false]');
    s.set(25, CY + 1, 13, chiseledShelf('west', 0b101101));
    s.set(25, CY + 2, 13, 'bookshelf');
    s.chest(25, CY + 1, 10, 'west', 'axebot_foundry');
    frame(s, 22, CY + 2, 10, 3, 'minecraft:iron_axe');
    frame(s, 24, CY + 2, 10, 3, 'minecraft:iron_ingot');
    s.set(23, 12, 13, 'iron_chain[axis=y]');
    hangLantern(s, 23, 11, 13, true);

    // ---- Annex 2: High-Density Mold Room (North-East, 13x9 interior, height 7)
    buildAnnex(30, 6, 44, 16, 9, 'x');
    for (let x = 36; x <= 38; x++) for (let y = F + 1; y <= F + 3; y++) { s.set(x, y, 16, 'air'); s.set(x, y, 15, 'air'); }
    for (let x = 36; x <= 38; x++) for (let y = CY + 1; y <= CY + 2; y++) s.set(x, y, 16, 'air');
    for (let x = 33; x <= 41; x++) {
      s.set(x, CY, 15, 'nether_bricks');
      s.set(x, CY, 14, 'nether_bricks');
      s.set(x, CY + 1, 14, 'iron_bars');
    }
    for (const rx of [32, 35, 39, 42]) {
      for (let z = 7; z <= 12; z++) {
        if (z === 7 || z === 12) {
          for (let y = F + 1; y <= 8; y++) s.set(rx, y, z, 'polished_blackstone_brick_wall');
        } else {
          const item1 = (rx + z) % 3 === 0 ? 'anvil[facing=north]' : (rx + z) % 3 === 1 ? 'smithing_table' : 'crafter[crafting=false,orientation=north_up,triggered=false]';
          const item2 = (rx + z) % 2 === 0 ? 'weathered_copper' : 'barrel[facing=up,open=false]';
          const item3 = (rx + z) % 2 === 0 ? 'polished_basalt[axis=y]' : 'oxidized_copper';
          s.set(rx, 3, z, item1);
          s.set(rx, 4, z, 'polished_blackstone_slab[type=top]');
          s.set(rx, 5, z, item2);
          s.set(rx, 6, z, 'iron_trapdoor[facing=north,half=top,open=false,powered=false,waterlogged=false]');
          s.set(rx, 7, z, item3);
        }
      }
    }
    s.set(37, F + 1, 8, 'grindstone[face=floor,facing=south]');
    s.chest(37, F + 1, 7, 'south', 'axebot_foundry');
    s.set(36, F + 2, 6, 'polished_blackstone_bricks');
    s.set(38, F + 2, 6, 'polished_blackstone_bricks');
    frame(s, 36, F + 2, 7, 3, 'minecraft:iron_axe');
    frame(s, 38, F + 2, 7, 3, 'minecraft:iron_ingot');
    for (const lx of [34, 40]) { s.set(lx, 9, 10, 'iron_chain[axis=y]'); hangLantern(s, lx, 8, 10, true); }

    // ---- Annex 3: High-Density Scrap Warehouse (South-West, 13x10 interior, height 7)
    buildAnnex(12, 40, 26, 51, 9, 'x');
    for (let x = 18; x <= 20; x++) for (let y = F + 1; y <= F + 3; y++) { s.set(x, y, 40, 'air'); s.set(x, y, 41, 'air'); }
    for (const rx of [14, 16, 22, 24]) {
      for (let z = 42; z <= 49; z++) {
        if (z === 42 || z === 49) {
          for (let y = F + 1; y <= 8; y++) s.set(rx, y, z, 'polished_blackstone_brick_wall');
        } else {
          s.set(rx, 3, z, (rx + z) % 2 === 0 ? 'barrel[facing=up,open=false]' : 'spirecraft:junk_block');
          s.set(rx, 4, z, 'polished_blackstone_slab[type=top]');
          s.set(rx, 5, z, (rx + z) % 3 === 0 ? 'weathered_copper' : (rx + z) % 3 === 1 ? 'oxidized_copper' : 'polished_basalt[axis=y]');
          s.set(rx, 6, z, 'polished_blackstone_slab[type=top]');
          s.set(rx, 7, z, (rx + z) % 2 === 0 ? 'barrel[facing=up,open=false]' : 'weathered_copper');
        }
      }
    }
    for (const [px, pz, st] of [[18, 49, 'polished_basalt[axis=y]'], [19, 49, 'weathered_copper'], [20, 49, 'oxidized_copper'], [19, 50, 'polished_basalt[axis=y]'], [18, 50, 'spirecraft:junk_block']]) {
      s.set(px, 3, pz, st);
    }
    s.set(19, 4, 49, 'ancient_debris');
    s.chest(20, 3, 50, 'north', 'axebot_foundry');
    s.set(19, 9, 45, 'iron_chain[axis=y]'); hangLantern(s, 19, 8, 45, true);

    // ---- Main Hall Gateways (East big double gate & South door) with clean entry steps y=1 -> y=2
    for (let z = ZM - 2; z <= ZM + 2; z++) {
      for (let y = F + 1; y <= F + 5; y++) { s.set(X1, y, z, 'air'); s.set(X1 + 1, y, z, 'air'); }
      s.set(X1, F + 5, z, 'polished_blackstone_bricks');
      s.set(X1 + 1, F + 5, z, 'oxidized_copper');
      s.set(X1 + 1, F, z, 'polished_blackstone_brick_stairs[facing=west,half=bottom,shape=straight]');
    }
    for (let x = 32; x <= 36; x++) {
      for (let y = F + 1; y <= F + 4; y++) { s.set(x, y, Z1, 'air'); s.set(x, y, Z1 + 1, 'air'); }
      s.set(x, F + 4, Z1 + 1, 'oxidized_copper');
      s.set(x, F, Z1 + 1, 'polished_blackstone_brick_stairs[facing=north,half=bottom,shape=straight]');
    }

    // ---- Footprint-hugging Blackstone Perimeter Wall strictly within bounds (dist=4 from building & annexes)
    K.perimeter(s, W, D, (x, z) => foot.has(x + ',' + z), 4, 3, {
      mat: (x, y, z) => (y === 3 ? 'blackstone_wall' : BS(x, y, z)),
      cap: (x, z) => ((x * 3 + z * 7) % 10 === 0 ? 'soul_lantern[hanging=false,waterlogged=false]' : 'air'),
    }, (x, z) => (Math.abs(z - ZM) <= 3 && x > X1) || (x >= 31 && x <= 37 && z > Z1));

    // ---- Issue #54 (user: "lava could pour from mouths above the floor down into the lava channels; split the hall's
    // floor into a casting area and a production area"): two chutes run from the smelters' crucible wall at x 17..21,
    // each ending in a boxed spout over a channel whose lava falls three blocks into it; the casting floor (x 20..33,
    // the channels and moulds) is edged from the production floor (x 35.., the presses) by a band of chiseled stone.
    for (const lz of [ZM - 1, ZM + 1]) {
      for (let x = 17; x <= 21; x++) {
        s.set(x, F + 5, lz, x === 21 ? 'polished_blackstone_bricks' : 'polished_blackstone_brick_slab[type=top]');
        s.set(x, F + 4, lz, x === 21 ? 'lava' : 'magma_block');
        if (x < 21) s.set(x, F + 3, lz, x % 2 ? 'polished_blackstone_brick_wall' : 'air');
      }
      for (const [ox, oz] of [[1, 0], [0, -1], [0, 1]]) s.set(21 + ox, F + 4, lz + oz, 'polished_blackstone_bricks');
      for (let y = F + 1; y <= F + 3; y++) s.set(21, y, lz, 'air');
    }
    for (let z = Z0 + 2; z <= Z1 - 2; z++) if (s.get(34, F, z) && !/lava/.test(s.get(34, F, z))) s.set(34, F, z, 'chiseled_polished_blackstone');
    return K.finish(s, { ground: 0, remap: FOUNDRY_BLOCKS }).save('axebot_foundry/1');
  }

  // =========================================================================================== 2. PRISON LAB (BOSS)
  function prisonLab(seed) {
    const r = rng(seed);
    void r;
    const W = 73, D = 73, Hh = 34, s = new Struct(W, Hh, D);
    const CX = 36, CZ = 36;
    const NB = (x, y, z) => {
      const h = H(x, y, z);
      if (h < 0.14) return 'cracked_nether_bricks';
      if (h < 0.2) return 'chiseled_nether_bricks';
      return 'nether_bricks';
    };
    const BS = (x, y, z) => (H(x, y, z) < 0.18 ? 'cracked_polished_blackstone_bricks' : 'polished_blackstone_bricks');

    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
      s.set(x, 0, z, 'netherrack');   // issue #54: the wastes' own ground
      for (let y = 1; y < Hh; y++) s.set(x, y, z, 'air');
    }

    // Fortress bounds: X0=5..X1=67, Z0=5..Z1=67
    // Thick blackstone foundation: y=0..2 (y=3 is wing/corridor floor, y=1 is sunken circular arena floor!)
    // Wings height 5: floor y=3, interior y=4..8, ceiling/2nd-floor deck y=9
    const X0 = 5, X1 = 67, Z0 = 5, Z1 = 67, WF = 3, WT = 9;
    for (let x = X0 - 2; x <= X1 + 2; x++) for (let z = Z0 - 2; z <= Z1 + 2; z++) {
      const inOuter = x >= X0 - 1 && x <= X1 + 1 && z >= Z0 - 1 && z <= Z1 + 1;
      const inMain = x >= X0 && x <= X1 && z >= Z0 && z <= Z1;
      s.set(x, 0, z, inOuter ? 'blackstone' : 'netherrack');
      if (inOuter) s.set(x, 1, z, 'blackstone');
      if (inMain) {
        s.set(x, 2, z, 'polished_blackstone_bricks');
        s.set(x, WF, z, 'nether_bricks');
      } else if (inOuter) {
        s.set(x, 2, z, 'polished_blackstone_brick_slab[type=bottom]');
      }
    }

    // ---- Outer Fortress Shell (2-block-thick articulated facade, y=3..11) + Solid Sealed Wing Roof (y=9)
    for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
      const e = x === X0 || x === X1 || z === Z0 || z === Z1;
      s.set(x, WT, z, e ? 'polished_blackstone_bricks' : NB(x, WT, z));
      if (!e) continue;
      const along = (x === X0 || x === X1) ? z - Z0 : x - X0;
      const pier = along % 6 === 0;
      for (let y = WF + 1; y < WT; y++) {
        const win = !pier && (y === 5 || y === 6) && (along % 6 === 3);
        s.set(x, y, z, pier ? 'polished_blackstone_bricks' : y === 6 ? 'red_nether_bricks' : win ? 'iron_bars' : NB(x, y, z));
      }
      s.set(x, WT + 1, z, 'nether_bricks');
      s.set(x, WT + 2, z, pier ? 'polished_blackstone_bricks' : (x + z) % 2 === 0 ? 'nether_brick_fence' : 'nether_bricks');
      if (pier && (x + z) % 12 === 0) s.set(x, WT + 3, z, 'soul_lantern[hanging=false,waterlogged=false]');
    }
    for (let x = X0; x <= X1; x++) {
      const pier = (x - X0) % 6 === 0;
      for (const [ze, oz, fIn] of [[Z0, -1, 'south'], [Z1, 1, 'north']]) {
        const zz = ze + oz;
        if (pier) {
          s.set(x, 2, zz, `polished_blackstone_brick_stairs[facing=${fIn},half=bottom,shape=straight]`);
          for (let y = 3; y <= WT + 1; y++) s.set(x, y, zz, y === 6 ? 'red_nether_bricks' : BS(x, y, zz));
          s.set(x, WT + 2, zz, 'polished_blackstone_brick_slab[type=bottom]');
        } else {
          s.set(x, WT, zz, `nether_brick_stairs[facing=${fIn},half=top,shape=straight]`);
        }
      }
    }
    for (let z = Z0; z <= Z1; z++) {
      const pier = (z - Z0) % 6 === 0;
      for (const [xe, ox, fIn] of [[X0, -1, 'east'], [X1, 1, 'west']]) {
        const xx = xe + ox;
        if (pier) {
          s.set(xx, 2, z, `polished_blackstone_brick_stairs[facing=${fIn},half=bottom,shape=straight]`);
          for (let y = 3; y <= WT + 1; y++) s.set(xx, y, z, y === 6 ? 'red_nether_bricks' : BS(xx, y, z));
          s.set(xx, WT + 2, z, 'polished_blackstone_brick_slab[type=bottom]');
        } else {
          s.set(xx, WT, z, `nether_brick_stairs[facing=${fIn},half=top,shape=straight]`);
        }
      }
    }

    // ---- 4 Corner Circular Fortress Towers (rad 4.6, y=0..16, sealed stepped caps y=17..21, interior ladders)
    for (const [tx, tz] of [[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]]) {
      const R = 4.6;
      for (let x = tx - 5; x <= tx + 5; x++) for (let z = tz - 5; z <= tz + 5; z++) {
        const d = Math.hypot(x - tx, z - tz);
        if (d > R) continue;
        const shell = d > R - 1.3;
        s.set(x, 0, z, 'blackstone');
        s.set(x, 1, z, 'blackstone');
        s.set(x, 2, z, 'polished_blackstone_bricks');
        s.set(x, WF, z, shell ? 'polished_blackstone_bricks' : 'nether_bricks');
        for (let y = WF + 1; y <= 16; y++) {
          if (shell) {
            const slit = (y === 6 || y === 12) && (x === tx || z === tz);
            s.set(x, y, z, slit ? 'iron_bars' : (y === 9 || y === 15) ? 'red_nether_bricks' : NB(x, y, z));
          } else {
            s.set(x, y, z, (y === WT || y === 15) ? 'nether_bricks' : 'air');
          }
        }
        if (shell) s.set(x, 17, z, (x + z) % 2 === 0 ? 'polished_blackstone_bricks' : 'nether_brick_fence');
      }
      for (let k = 0; k <= 4; k++) {
        const cr = 4.2 - k * 0.85;
        for (let x = tx - 5; x <= tx + 5; x++) for (let z = tz - 5; z <= tz + 5; z++) {
          if (Math.hypot(x - tx, z - tz) <= cr) s.set(x, 17 + k, z, k === 4 ? 'red_nether_bricks' : BS(x, 17 + k, z));
        }
      }
      s.set(tx, 22, tz, 'soul_lantern[hanging=false,waterlogged=false]');
      const ix = tx < CX ? 1 : -1, iz = tz < CZ ? 1 : -1;
      for (let y = WF + 1; y <= 15; y++) {
        s.set(tx + ix * 3, y, tz, 'polished_blackstone_bricks');
        s.set(tx + ix * 2, y, tz, `ladder[facing=${ix > 0 ? 'west' : 'east'},waterlogged=false]`);
      }
      for (let y = WT + 1; y <= WT + 2; y++) { s.set(tx + ix * 4, y, tz + iz, 'air'); s.set(tx + ix * 3, y, tz + iz, 'air'); }
      for (let y = WF + 1; y <= WF + 2; y++) { s.set(tx + ix * 4, y, tz + iz * 2, 'air'); s.set(tx + ix * 3, y, tz + iz * 2, 'air'); }
    }

    // ---- Clear ground-floor interior cleanly before carving symmetric perimeter corridors + outer wings
    // Perimeter ring corridor spans x=17..20 (West), x=52..55 (East), z=17..20 (North), z=52..55 (South):
    // 4 FULL CLEAR BLOCKS WIDE all 360 degrees around the ground colosseum drum (R_DRUM_LOW = 15.4 -> 20.6..51.4)!
    for (let x = X0 + 1; x < X1; x++) for (let z = Z0 + 1; z < Z1; z++) {
      if ((Math.hypot(x - X0, z - Z0) <= 4.6) || (Math.hypot(x - X1, z - Z0) <= 4.6)
        || (Math.hypot(x - X0, z - Z1) <= 4.6) || (Math.hypot(x - X1, z - Z1) <= 4.6)) continue;
      const inRing = x >= 17 && x <= 55 && z >= 17 && z <= 55;
      s.set(x, WF, z, inRing ? 'polished_blackstone_bricks' : 'nether_bricks');
      for (let y = WF + 1; y < WT; y++) s.set(x, y, z, 'air');
    }

    const hWall = (x0, x1, z, y0 = WF + 1, y1 = WT - 1) => {
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) s.set(x, y, z, y === y1 ? 'red_nether_bricks' : NB(x, y, z));
    };
    const vWall = (x, z0, z1, y0 = WF + 1, y1 = WT - 1) => {
      for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) s.set(x, y, z, y === y1 ? 'red_nether_bricks' : NB(x, y, z));
    };
    const archDoor = (x, z, axis, w = 3, h = 3, yBase = WF) => {
      for (let i = 0; i < w; i++) for (let y = yBase + 1; y <= yBase + h; y++) {
        s.set(axis === 'x' ? x + i : x, y, axis === 'x' ? z : z + i, 'air');
      }
      if (w >= 3) {
        const f0 = axis === 'x' ? 'east' : 'south', f1 = axis === 'x' ? 'west' : 'north';
        s.set(axis === 'x' ? x : x, yBase + h, axis === 'x' ? z : z, `nether_brick_stairs[facing=${f0},half=top,shape=straight]`);
        s.set(axis === 'x' ? x + w - 1 : x, yBase + h, axis === 'x' ? z : z + w - 1, `nether_brick_stairs[facing=${f1},half=top,shape=straight]`);
      }
    };

    // Inner perimeter corridor walls at x=16, x=56, z=16, z=56
    vWall(16, 10, 62);
    vWall(56, 10, 62);
    hWall(17, 55, 16);
    hWall(17, 55, 56);

    // Rhythmic pilasters + overhead ceiling beams + soul lanterns along the 4-wide perimeter corridors
    for (let z = 18; z <= 54; z += 4) {
      for (const cx of [17, 55]) for (let y = WF + 1; y < WT; y++) s.set(cx, y, z, 'polished_blackstone_bricks');
      for (let x = 17; x <= 20; x++) s.set(x, WT - 1, z, 'red_nether_bricks');
      for (let x = 52; x <= 55; x++) s.set(x, WT - 1, z, 'red_nether_bricks');
      hangLantern(s, 18, WT - 2, z, true);
      hangLantern(s, 54, WT - 2, z, true);
    }
    for (let x = 20; x <= 52; x += 4) {
      for (const cz of [17, 55]) for (let y = WF + 1; y < WT; y++) s.set(x, y, cz, 'polished_blackstone_bricks');
      for (let z = 17; z <= 20; z++) s.set(x, WT - 1, z, 'red_nether_bricks');
      for (let z = 52; z <= 55; z++) s.set(x, WT - 1, z, 'red_nether_bricks');
      hangLantern(s, x, WT - 2, 18, true);
      hangLantern(s, x, WT - 2, 54, true);
    }

    // ---- WEST WING (x=6..15): Compact Holding Cells (5x5 to 6x6) + Warden Guardroom
    for (let z = 11; z <= 53; z++) for (let x = 13; x <= 15; x++) s.set(x, WF, z, 'polished_blackstone_bricks');
    archDoor(16, 17, 'z', 3, 3);
    archDoor(16, 35, 'z', 3, 3);
    archDoor(16, 49, 'z', 3, 3);
    archDoor(16, 57, 'z', 3, 3);

    const cellSpans = [[11, 15], [17, 22], [24, 28], [30, 35], [37, 41], [43, 47], [49, 53]];
    for (let i = 0; i < cellSpans.length; i++) {
      const [za, zb] = cellSpans[i];
      hWall(6, 12, za - 1);
      hWall(6, 12, zb + 1);
      const dm = Math.floor((za + zb) / 2);
      for (let z = za; z <= zb; z++) for (let y = WF + 1; y <= WF + 4; y++) s.set(12, y, z, y === WF + 4 ? 'nether_bricks' : 'iron_bars');
      s.set(12, WF + 1, dm, 'iron_door[facing=east,half=lower,hinge=left,open=false,powered=false]');
      s.set(12, WF + 2, dm, 'iron_door[facing=east,half=upper,hinge=left,open=false,powered=false]');
      for (let y = WF + 1; y <= WF + 3; y++) s.set(12, y, dm + 1, 'polished_blackstone_bricks');
      s.set(13, WF + 2, dm + 1, 'lever[face=wall,facing=east,powered=false]');
      for (let z = za; z <= za + 1; z++) s.set(7, WF + 1, z, 'polished_blackstone_slab[type=bottom]');
      s.set(7, WF + 1, zb, 'cauldron');
      s.set(9, WF + 1, za + 1, i % 2 === 0 ? 'bone_block[axis=y]' : 'soul_soil');
      if (i % 3 === 0) s.set(8, WF + 2, za, 'skeleton_skull[rotation=4]');
      s.set(9, WT - 1, dm, 'iron_chain[axis=y]');
      s.set(9, WT - 2, dm, 'iron_chain[axis=y]');
      if (i % 2 === 0) hangLantern(s, 14, WT - 1, dm, true);
    }
    // Warden Guardroom (x=6..15, z=55..62)
    hWall(6, 15, 54);
    hWall(6, 15, 63);
    s.set(8, WF + 1, 58, 'polished_blackstone_brick_stairs[facing=east,half=top,shape=straight]');
    s.set(9, WF + 1, 58, 'polished_blackstone_slab[type=top]');
    s.set(10, WF + 1, 58, 'polished_blackstone_brick_stairs[facing=west,half=top,shape=straight]');
    s.set(9, WF + 2, 58, 'candle[candles=3,lit=true,waterlogged=false]');
    s.set(9, WF + 1, 57, 'nether_brick_stairs[facing=south,half=bottom,shape=straight]');
    s.set(8, WF + 1, 55, 'redstone_lamp[lit=true]'); s.set(9, WF + 1, 55, 'redstone_lamp[lit=true]');
    s.set(8, WF + 2, 55, 'lever[face=floor,facing=south,powered=false]');
    s.set(12, WF + 1, 61, 'barrel[facing=up,open=false]'); s.set(13, WF + 1, 61, 'barrel[facing=up,open=false]');
    s.set(12, WF + 2, 61, 'barrel[facing=up,open=false]');
    s.chest(14, WF + 1, 61, 'north', 'prison_lab');
    frame(s, 10, WF + 2, 55, 3, 'minecraft:iron_axe');
    frame(s, 12, WF + 2, 55, 3, 'minecraft:iron_sword');
    hangLantern(s, 11, WT - 1, 58, true);

    // ---- EAST WING (x=57..66): Alchemy Lab, Specimen Chamber & Autopsy Room
    hWall(57, 66, 25);
    hWall(57, 66, 47);
    archDoor(56, 16, 'z', 3, 3);
    archDoor(56, 35, 'z', 3, 3);
    archDoor(56, 54, 'z', 3, 3);
    archDoor(60, 25, 'x', 3, 3);
    archDoor(60, 47, 'x', 3, 3);

    // 1) North-East Alchemy Lab (x=57..66, z=10..24)
    for (let z = 11; z <= 23; z += 3) {
      s.set(65, WF + 1, z, 'polished_blackstone_slab[type=top]');
      s.set(65, WF + 2, z, 'brewing_stand[has_bottle_0=true,has_bottle_1=false,has_bottle_2=true]');
      s.set(65, WF + 1, z + 1, 'polished_blackstone_slab[type=top]');
      s.set(65, WF + 2, z + 1, 'brewing_stand[has_bottle_0=true,has_bottle_1=true,has_bottle_2=false]');
      frame(s, 66, WF + 3, z, 4, 'minecraft:potion');
      frame(s, 66, WF + 3, z + 1, 4, 'minecraft:glass_bottle');
    }
    for (const z of [14, 18, 22]) {
      s.set(61, WF + 1, z, 'soul_campfire[lit=true,facing=north,signal_fire=false,waterlogged=false]');
      s.set(61, WF + 2, z, 'water_cauldron[level=3]');
      s.set(59, WF + 1, z, 'soul_sand');
      s.set(59, WF + 2, z, 'nether_wart[age=3]');
    }
    s.set(58, WF + 1, 11, 'barrel[facing=east,open=false]');
    s.set(58, WF + 2, 11, 'barrel[facing=east,open=false]');
    s.set(60, WF + 1, 11, 'lectern[facing=south,has_book=false,powered=false]');
    s.chest(64, WF + 1, 11, 'south', 'prison_lab');
    hangLantern(s, 61, WT - 1, 16, true);
    hangLantern(s, 61, WT - 1, 21, true);

    // 2) Middle-East Specimen Chamber (x=57..66, z=26..46) — 4 liquid-filled glass specimen tanks!
    const tanks = [
      [59, 30, 'wither_skeleton_skull[rotation=4]', 'cyan_stained_glass'],
      [64, 30, 'skeleton_skull[rotation=12]', 'green_stained_glass'],
      [59, 42, 'crying_obsidian', 'cyan_stained_glass'],
      [64, 42, 'bone_block[axis=y]', 'green_stained_glass'],
    ];
    for (const [tx, tz, spec, glass] of tanks) {
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
        const edge = Math.abs(dx) === 1 || Math.abs(dz) === 1;
        const corner = Math.abs(dx) === 1 && Math.abs(dz) === 1;
        s.set(tx + dx, WF + 1, tz + dz, 'polished_blackstone_bricks');
        s.set(tx + dx, WF + 5, tz + dz, corner ? 'polished_blackstone_brick_slab[type=bottom]' : 'polished_blackstone_bricks');
        if (edge) for (let y = WF + 2; y <= WF + 4; y++) s.set(tx + dx, y, tz + dz, corner ? 'iron_bars' : glass);
      }
      s.set(tx, WF + 1, tz, 'soul_lantern[hanging=false,waterlogged=false]');
      s.set(tx, WF + 2, tz, 'water[level=0]');
      s.set(tx, WF + 3, tz, spec);
      s.set(tx, WF + 4, tz, 'water[level=0]');
      s.set(tx, WF + 5, tz, 'iron_trapdoor[facing=north,half=bottom,open=false,powered=false,waterlogged=false]');
    }
    s.set(62, WF + 1, 36, 'polished_blackstone_slab[type=top]');
    s.set(62, WF + 2, 36, 'lectern[facing=west,has_book=false,powered=false]');
    frame(s, 66, WF + 2, 35, 4, 'minecraft:potion');
    frame(s, 66, WF + 2, 37, 4, 'minecraft:blaze_powder');
    hangLantern(s, 61, WT - 1, 36, true);

    // 3) South-East Autopsy Room (x=57..66, z=48..62) — stone operating tables + surgical chains!
    for (const tz of [51, 56, 60]) {
      for (let x = 59; x <= 61; x++) {
        s.set(x, WF + 1, tz, 'polished_blackstone_slab[type=top]');
        s.set(x, WF + 1, tz - 1, 'iron_trapdoor[facing=north,half=top,open=true,powered=false,waterlogged=false]');
        s.set(x, WF + 1, tz + 1, 'iron_trapdoor[facing=south,half=top,open=true,powered=false,waterlogged=false]');
      }
      s.set(59, WF + 2, tz, tz === 56 ? 'wither_skeleton_skull[rotation=4]' : 'skeleton_skull[rotation=4]');
      s.set(61, WF + 2, tz, 'bone_block[axis=x]');
      s.set(60, WT - 1, tz, 'iron_chain[axis=y]');
      hangLantern(s, 60, WT - 2, tz, true);
    }
    s.set(65, WF + 1, 50, 'grindstone[face=floor,facing=west]');
    s.set(65, WF + 1, 52, 'water_cauldron[level=3]');
    s.set(65, WF + 1, 54, 'smithing_table');
    s.set(65, WF + 1, 56, 'cauldron');
    s.set(65, WF + 1, 58, 'barrel[facing=west,open=false]');
    s.chest(65, WF + 1, 60, 'west', 'prison_lab');
    frame(s, 66, WF + 2, 52, 4, 'minecraft:shears');
    frame(s, 66, WF + 2, 54, 4, 'minecraft:iron_sword');

    // ---- NORTH WING (x=17..55, z=6..15): Twin Symmetric Grand Staircases + Compact Research Archives
    vWall(25, 6, 16);
    vWall(47, 6, 16);
    vWall(36, 6, 16);
    archDoor(21, 16, 'x', 3, 4);
    archDoor(49, 16, 'x', 3, 4);
    archDoor(29, 16, 'x', 3, 3);
    archDoor(41, 16, 'x', 3, 3);
    for (const [ax0, ax1] of [[26, 35], [37, 46]]) {
      for (let x = ax0 + 1; x <= ax1 - 1; x += 2) {
        s.set(x, WF + 1, 7, chiseledShelf('south', x * 7));
        s.set(x, WF + 2, 7, 'bookshelf');
        s.set(x, WF + 3, 7, 'bookshelf');
      }
      const mx = Math.floor((ax0 + ax1) / 2);
      s.set(mx, WF + 1, 11, 'polished_blackstone_slab[type=top]');
      s.set(mx + 1, WF + 1, 11, 'polished_blackstone_slab[type=top]');
      s.set(mx, WF + 2, 11, 'lectern[facing=south,has_book=false,powered=false]');
      s.set(mx + 1, WF + 2, 11, 'candle[candles=2,lit=true,waterlogged=false]');
      s.set(mx, WF + 1, 10, 'nether_brick_stairs[facing=south,half=bottom,shape=straight]');
      s.set(ax0 + 1, WF + 1, 14, 'barrel[facing=up,open=false]');
      hangLantern(s, mx, WT - 1, 11, true);
    }

    // ---- SOUTH WING (x=17..55, z=57..67): Grand Entry Gatehouse + Flanking Compact Guard Checkpoints
    vWall(31, 56, 67);
    vWall(41, 56, 67);
    archDoor(34, 56, 'x', 5, 4);
    archDoor(31, 60, 'z', 2, 3);
    archDoor(41, 60, 'z', 2, 3);
    for (let x = 34; x <= 38; x++) {
      for (let y = WF + 1; y <= WF + 5; y++) { s.set(x, y, Z1, 'air'); s.set(x, y, Z1 + 1, 'air'); }
      s.set(x, WF + 5, Z1, 'iron_bars');
      s.set(x, WF + 5, Z1 + 1, 'red_nether_bricks');
      s.set(x, 2, Z1 + 1, 'polished_blackstone_brick_stairs[facing=north,half=bottom,shape=straight]');
      s.set(x, 1, Z1 + 2, 'polished_blackstone_brick_stairs[facing=north,half=bottom,shape=straight]');
      s.set(x, 0, Z1 + 2, 'blackstone');
      s.set(x, 0, Z1 + 3, 'blackstone');
      s.set(x, 1, Z1 + 3, 'polished_blackstone_bricks');
    }
    for (const gx of [32, 40]) {
      for (let x = gx - 1; x <= gx + 1; x++) for (let z = Z1 - 1; z <= Z1 + 1; z++) {
        for (let y = WF; y <= 14; y++) {
          const edge = x === gx - 1 || x === gx + 1 || z === Z1 - 1 || z === Z1 + 1;
          s.set(x, y, z, edge ? (y === 10 || y === 14 ? 'red_nether_bricks' : BS(x, y, z)) : (y === 14 ? 'nether_bricks' : 'air'));
        }
        s.set(x, 15, z, (x + z) % 2 === 0 ? 'polished_blackstone_bricks' : 'nether_brick_fence');
      }
      s.set(gx, 15, Z1, 'soul_lantern[hanging=false,waterlogged=false]');
    }
    for (const [cx0, fx] of [[24, 'east'], [45, 'west']]) {
      s.set(cx0, WF + 1, 60, 'polished_blackstone_slab[type=top]');
      s.set(cx0, WF + 1, 61, 'polished_blackstone_slab[type=top]');
      s.set(cx0, WF + 2, 60, 'candle[candles=2,lit=true,waterlogged=false]');
      s.set(cx0 + (fx === 'east' ? -1 : 1), WF + 1, 61, `nether_brick_stairs[facing=${fx},half=bottom,shape=straight]`);
      s.set(cx0, WF + 1, 64, 'barrel[facing=up,open=false]');
      hangLantern(s, cx0, WT - 1, 61, true);
    }

    // ---- Articulated Raised Gabled Skylight Monitors over West Cell Block & East Lab Wing roofs (y=10..12, sealed!)
    for (const [mx0, mx1] of [[8, 14], [58, 64]]) {
      for (let z = 12; z <= 60; z++) {
        const end = z === 12 || z === 60;
        const rib = z % 6 === 0;
        for (let x = mx0; x <= mx1; x++) {
          const side = x === mx0 || x === mx1;
          if (end) {
            s.set(x, 10, z, BS(x, 10, z));
            if (x > mx0 && x < mx1) s.set(x, 11, z, 'red_nether_bricks');
          } else if (side) {
            s.set(x, 10, z, rib ? 'polished_blackstone_bricks' : 'tinted_glass');
            s.set(x, 11, z, `polished_blackstone_brick_stairs[facing=${x === mx0 ? 'east' : 'west'},half=bottom,shape=straight]`);
          } else {
            // Solid sealed ridge cap
            s.set(x, 11, z, rib ? 'red_nether_bricks' : 'polished_blackstone_bricks');
            if (x === Math.floor((mx0 + mx1) / 2)) s.set(x, 12, z, rib ? 'soul_lantern[hanging=false,waterlogged=false]' : 'polished_blackstone_brick_slab[type=bottom]');
          }
        }
      }
    }

    // ---- CORE BOSS ROOM: SUNKEN CIRCULAR COLOSSEUM + STEPPED VIEWING TIERS + 2ND-FLOOR OBSERVATION GALLERY + SEALED DOME
    const R_ARENA = 9.5;
    const R_GALLERY_IN = 11.6;
    const R_DRUM_LOW = 15.2;  // leaves full 4-block perimeter corridor (x=17..20, 52..55, z=17..20, 52..55)!
    const R_GALLERY_OUT = 15.6;
    const R_DRUM_HI = 17.0;   // upper colosseum drum cantilevers slightly over roof terrace!
    const G2 = 9;
    const DOME_Y = 16;

    for (let x = CX - 19; x <= CX + 19; x++) for (let z = CZ - 19; z <= CZ + 19; z++) {
      const dx = x - CX, dz = z - CZ, d = Math.hypot(dx, dz);
      if (d > R_DRUM_HI + 0.5) continue;
      const ang = Math.atan2(dz, dx);
      const octRib = Math.abs(Math.sin(ang * 4)) < 0.14;
      const twelvePier = Math.abs(Math.sin(ang * 6)) < 0.16;

      s.set(x, 0, z, 'blackstone');

      if (d <= R_ARENA) {
        let fl = 'polished_blackstone_bricks';
        if (d <= 2.3) fl = (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) ? 'chiseled_polished_blackstone' : 'cracked_polished_blackstone_bricks';
        else if (d <= 5.4) fl = octRib ? 'basalt[axis=y]' : 'polished_blackstone';
        else if (d <= 8.2) fl = H(x, 1, z) < 0.14 ? 'soul_soil' : H(x, 2, z) < 0.22 ? 'cracked_polished_blackstone_bricks' : (Math.round(d) % 2 === 0 ? 'polished_blackstone_bricks' : 'basalt[axis=y]');
        else fl = 'red_nether_bricks';
        if (Math.abs(dx) === 5 && Math.abs(dz) === 5) {
          s.set(x, 1, z, 'magma_block');
          s.set(x, 2, z, 'iron_trapdoor[facing=north,half=bottom,open=false,powered=false,waterlogged=false]');
        } else {
          s.set(x, 1, z, fl);
          s.set(x, 2, z, 'air');
        }
        for (let y = 3; y <= DOME_Y + 9; y++) s.set(x, y, z, 'air');
      } else if (d <= R_GALLERY_IN) {
        s.set(x, 1, z, 'blackstone');
        for (let y = 2; y <= 4; y++) s.set(x, y, z, y === 4 ? 'red_nether_bricks' : BS(x, y, z));
        const tier = d < 10.6 ? 5 : 6;
        for (let y = 5; y <= tier; y++) s.set(x, y, z, y === tier ? 'polished_blackstone_bricks' : NB(x, y, z));
        for (let y = tier + 1; y <= DOME_Y + 9; y++) s.set(x, y, z, 'air');
        if (d < 10.6) s.set(x, 6, z, octRib ? 'polished_blackstone_bricks' : (H(x, 6, z) < 0.72 ? 'iron_bars' : 'air'));
        if (d >= 10.6 && d < 11.4) s.set(x, 7, z, octRib ? 'red_nether_bricks' : 'nether_brick_fence');
      } else if (d <= R_GALLERY_OUT) {
        // Ground level (y=1..8): stay strictly within R_DRUM_LOW so perimeter ring stays 4 blocks wide!
        if (d <= R_DRUM_LOW) {
          for (let y = 1; y <= 8; y++) s.set(x, y, z, (y === 4 || y === 8) ? 'red_nether_bricks' : NB(x, y, z));
        }
        // 2nd-floor circular observation gallery deck (y = 9..15)
        s.set(x, G2, z, d < 13.0 ? 'polished_blackstone_bricks' : 'nether_bricks');
        for (let y = G2 + 1; y <= DOME_Y - 1; y++) {
          if (d <= 12.4) {
            if (twelvePier) s.set(x, y, z, y === G2 + 1 || y === DOME_Y - 1 ? 'red_nether_bricks' : 'polished_blackstone_bricks');
            else if (y === G2 + 1) s.set(x, y, z, 'polished_blackstone_bricks');
            else if (y >= G2 + 2 && y <= G2 + 4) s.set(x, y, z, y === G2 + 4 ? 'iron_bars' : 'tinted_glass');
            else s.set(x, y, z, 'nether_bricks');
          } else {
            s.set(x, y, z, 'air');
          }
        }
        s.set(x, DOME_Y, z, 'nether_bricks');
        for (let y = DOME_Y + 1; y <= DOME_Y + 9; y++) s.set(x, y, z, 'air');
      } else {
        // Upper cantilevered colosseum exterior drum (y = 9..16 only — NEVER obstructs ground corridors below y=9!)
        for (let y = G2; y <= DOME_Y; y++) {
          const win = y >= 11 && y <= 13 && !octRib && Math.abs(Math.sin(ang * 12)) > 0.72;
          s.set(x, y, z, octRib ? BS(x, y, z) : (y === 9 || y === 15) ? 'red_nether_bricks' : win ? 'iron_bars' : NB(x, y, z));
        }
        s.set(x, DOME_Y + 1, z, octRib ? 'polished_blackstone_bricks' : (x + z) % 2 === 0 ? 'nether_bricks' : 'nether_brick_fence');
      }
    }

    // ---- Issue #54 (user, 2026-12-20: "the arena wall could get a ring of arch-like projections and recesses, still
    // closed all round"): a blind arcade - twelve pilasters stand out from the wall into the pit, and between each pair
    // the wall is hollowed a block deep and two high under a round-shouldered arch; the wall behind stays whole.
    {
      const solidAt = (x, y, z) => { const b = s.get(x, y, z); return b && b !== 'air'; };
      const recess = [], piers = [];
      for (let x = CX - 12; x <= CX + 12; x++) for (let z = CZ - 12; z <= CZ + 12; z++) {
        const dx = x - CX, dz = z - CZ, d = Math.hypot(dx, dz), a = Math.atan2(dz, dx), p = Math.abs(Math.sin(a * 6));
        // the wall behind must be whole (no gate or passage here)
        const ox = Math.round(CX + dx * 11 / Math.max(d, 1)), oz = Math.round(CZ + dz * 11 / Math.max(d, 1));
        if (!solidAt(ox, 2, oz) || !solidAt(ox, 3, oz)) continue;
        if (d > 9.5 && d <= 10.45 && p > 0.3 && solidAt(x, 2, z) && solidAt(x, 3, z)) recess.push([x, z, p]);
        else if (d > 8.55 && d <= 9.5 && p <= 0.3) piers.push([x, z]);
      }
      for (const [x, z, p] of recess) {
        s.set(x, 2, z, 'air');
        s.set(x, 3, z, p < 0.55 ? 'polished_blackstone_bricks' : 'air');   // the arch's shoulders
        s.set(x, 1, z, 'chiseled_polished_blackstone');
      }
      for (const [x, z] of piers) {
        for (let y = 2; y <= 4; y++) s.set(x, y, z, y === 4 ? 'red_nether_bricks' : 'polished_blackstone_bricks');
        s.set(x, 5, z, 'polished_blackstone_brick_slab[type=bottom]');
      }
    }

    // ---- 100% SEALED Ribbed Circular Colosseum Dome (explicit surface height map + solid neighbor riser closure -> ZERO pinholes!)
    const DOME_R = 15.8;
    const DOME_H = 8.5;
    const domeTop = (x, z) => {
      const d = Math.hypot(x - CX, z - CZ);
      if (d > DOME_R) return -1;
      return DOME_Y + Math.round(DOME_H * Math.sqrt(Math.max(0, 1 - (d / DOME_R) * (d / DOME_R))));
    };
    for (let x = CX - 17; x <= CX + 17; x++) for (let z = CZ - 17; z <= CZ + 17; z++) {
      const top = domeTop(x, z);
      if (top < 0) continue;
      const dx = x - CX, dz = z - CZ, d = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const rib = Math.abs(Math.sin(ang * 4)) < 0.14;
      let minNb = top;
      for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nt = domeTop(x + ox, z + oz);
        if (nt >= 0) minNb = Math.min(minNb, nt);
        else minNb = Math.min(minNb, DOME_Y);
      }
      const loY = Math.max(DOME_Y, Math.min(top - 1, minNb));
      const oculus = d <= 3.6;
      for (let y = loY; y <= top; y++) {
        if (oculus && y === top) {
          s.set(x, y, z, (dx === 0 || dz === 0) ? 'polished_blackstone_bricks' : 'tinted_glass');
        } else if (oculus && y < top) {
          s.set(x, y, z, 'air');
        } else {
          s.set(x, y, z, rib ? (y % 2 === 0 ? 'red_nether_bricks' : 'polished_blackstone_bricks') : NB(x, y, z));
        }
      }
    }
    // Sealed oculus lantern crown (y=25..28)
    for (let x = CX - 4; x <= CX + 4; x++) for (let z = CZ - 4; z <= CZ + 4; z++) {
      const d = Math.hypot(x - CX, z - CZ);
      if (d <= 4.3 && d >= 3.2) {
        s.set(x, 25, z, 'polished_blackstone_bricks');
        s.set(x, 26, z, (x + z) % 2 === 0 ? 'red_nether_bricks' : 'nether_brick_fence');
      }
    }
    s.set(CX, 25, CZ, 'polished_blackstone_bricks');
    s.set(CX, 26, CZ, 'iron_bars');
    s.set(CX, 27, CZ, 'soul_lantern[hanging=false,waterlogged=false]');

    // 4 Diagonal Flying Buttress Arches bracing the Colosseum Drum onto the Fortress Roof Terrace (y=10..15)
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      for (let k = 0; k <= 5; k++) {
        const bx = CX + sx * (12 + k), bz = CZ + sz * (12 + k);
        const topY = 15 - Math.floor(k * 0.8);
        for (let y = 10; y <= topY; y++) {
          if (k === 5 || y >= topY - 1) s.set(bx, y, bz, y === topY ? 'red_nether_bricks' : 'polished_blackstone_bricks');
        }
      }
    }

    // ---- Arena Wall Details: Heavy Chains, Broken Iron Bars, North & South Beast-Cage Alcoves
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const cx = Math.round(CX + Math.cos(a) * 8.6), cz = Math.round(CZ + Math.sin(a) * 8.6);
      for (let y = 3; y <= 14; y++) s.set(cx, y, cz, 'iron_chain[axis=y]');
      if (i % 2 === 0) hangLantern(s, cx, 10, cz, true);
    }
    for (const [bz, dir] of [[CZ - 10, -1], [CZ + 10, 1]]) {
      for (let x = CX - 1; x <= CX + 1; x++) {
        for (let y = 2; y <= 4; y++) {
          s.set(x, y, bz, 'iron_bars');
          s.set(x, y, bz + dir, 'air');
          s.set(x, y, bz + dir * 2, 'polished_blackstone_bricks');
        }
        s.set(x, 5, bz, 'red_nether_bricks');
      }
      s.set(CX, 2, bz + dir, 'bone_block[axis=y]');
      s.set(CX, 3, bz + dir, 'wither_skeleton_skull[rotation=0]');
      hangLantern(s, CX, 4, bz + dir, true);
    }

    // ---- Flanking West & East Glory Gate Portals (fully cut from perimeter corridors x=19/53 straight onto sunken arena!)
    // Distance from center (36,36) to Glory Gate (25 or 47) is 11 > TestSubject wakeRoom (9)!
    for (const side of [-1, 1]) {
      const xCorr = CX + side * 16; // 20 or 52 (right in the middle of the 4-wide perimeter corridor!)
      const xGate = CX + side * 11; // 25 or 47
      const xStep1 = CX + side * 10; // 26 or 46
      const xStep2 = CX + side * 9;  // 27 or 45
      const xIn = CX + side * 8;     // 28 or 44
      const fIn = side < 0 ? 'west' : 'east';
      const xMin = Math.min(xCorr, xStep2), xMax = Math.max(xCorr, xStep2);
      for (let x = xMin; x <= xMax; x++) {
        for (let z = CZ - 2; z <= CZ + 2; z++) {
          const edge = Math.abs(z - CZ) === 2;
          if (edge) {
            for (let y = WF; y <= WF + 4; y++) s.set(x, y, z, y === WF + 4 ? 'red_nether_bricks' : BS(x, y, z));
          } else {
            s.set(x, WF + 4, z, 'nether_bricks');
            if (x === xGate) {
              s.set(x, WF, z, 'polished_blackstone_bricks');
              for (let y = WF + 1; y <= WF + 3; y++) s.set(x, y, z, GATE);
            } else if (x === xStep1) {
              s.set(x, 2, z, 'polished_blackstone_bricks');
              s.set(x, 3, z, `polished_blackstone_brick_stairs[facing=${fIn},half=bottom,shape=straight]`);
              for (let y = 4; y <= 6; y++) s.set(x, y, z, 'air');
            } else if (x === xStep2) {
              s.set(x, 1, z, 'polished_blackstone_bricks');
              s.set(x, 2, z, `polished_blackstone_brick_stairs[facing=${fIn},half=bottom,shape=straight]`);
              for (let y = 3; y <= 6; y++) s.set(x, y, z, 'air');
            } else {
              s.set(x, WF, z, 'polished_blackstone_bricks');
              for (let y = WF + 1; y <= WF + 3; y++) s.set(x, y, z, 'air');
            }
          }
        }
      }
      for (let z = CZ - 1; z <= CZ + 1; z++) for (let y = 2; y <= 5; y++) s.set(xIn, y, z, 'air');
    }

    // ---- Giant Hanging Soul-Fire Chandelier suspended from Dome Apex (y=13..24)
    for (let y = 14; y <= 24; y++) s.set(CX, y, CZ, 'iron_chain[axis=y]');
    s.set(CX, 13, CZ, 'polished_blackstone_bricks');
    s.set(CX, 12, CZ, 'soul_lantern[hanging=true,waterlogged=false]');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rx = Math.round(CX + Math.cos(a) * 3.5), rz = Math.round(CZ + Math.sin(a) * 3.5);
      const mx = Math.round(CX + Math.cos(a) * 1.8), mz = Math.round(CZ + Math.sin(a) * 1.8);
      s.set(mx, 14, mz, 'iron_bars');
      s.set(rx, 14, rz, 'polished_blackstone_bricks');
      s.set(rx, 15, rz, i % 2 === 0 ? 'soul_campfire[lit=true,facing=north,signal_fire=false,waterlogged=false]' : 'nether_brick_fence');
      hangLantern(s, rx, 13, rz, true);
      if (i % 2 === 0) for (let y = 16; y <= 22; y++) s.set(rx, y, rz, 'iron_chain[axis=y]');
    }

    // ---- 2nd-Floor Circular Observation Gallery Furnishings (consoles, levers, redstone lamps, loot chest!)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const cx = Math.round(CX + Math.cos(a) * 13.0), cz = Math.round(CZ + Math.sin(a) * 13.0);
      if (s.get(cx, G2 + 1, cz) === 'air') {
        s.set(cx, G2 + 1, cz, i % 4 === 0 ? 'redstone_lamp[lit=true]' : 'polished_blackstone_slab[type=top]');
        if (i % 4 !== 0) {
          s.set(cx, G2 + 2, cz, i % 2 === 0 ? 'lever[face=floor,facing=north,powered=false]' : 'comparator[facing=north,mode=compare,powered=false]');
        }
      }
      if (i % 2 === 0) {
        const lx = Math.round(CX + Math.cos(a) * 14.3), lz = Math.round(CZ + Math.sin(a) * 14.3);
        hangLantern(s, lx, DOME_Y - 1, lz, true);
      }
    }
    s.set(CX, G2 + 1, CZ - 14, 'lectern[facing=south,has_book=false,powered=false]');
    s.chest(CX + 2, G2 + 1, CZ - 14, 'south', 'prison_lab');

    // ---- Twin Symmetric Solid Staircases climbing North Corridor (y=3) -> 2nd-Floor Observation Gallery (y=9)!
    for (const sx0 of [21, 49]) {
      for (let k = 0; k < 6; k++) {
        const sz = 14 - k, sy = WF + 1 + k; // z=14,y=4 -> z=9,y=9
        for (let x = sx0; x <= sx0 + 2; x++) {
          s.set(x, sy, sz, 'polished_blackstone_brick_stairs[facing=north,half=bottom,shape=straight]');
          for (let y = WF + 1; y < sy; y++) s.set(x, y, sz, 'nether_bricks');
          for (let y = sy + 1; y <= Math.max(sy + 4, G2 + 4); y++) s.set(x, y, sz, 'air');
        }
      }
      const bx0 = sx0 - 1, bx1 = sx0 + 3;
      for (let x = bx0; x <= bx1; x++) for (let z = 6; z <= 24; z++) {
        const edge = x === bx0 || x === bx1 || z === 6;
        const overShaft = x >= sx0 && x <= sx0 + 2 && z >= 9 && z <= 14;
        if (!overShaft && Math.hypot(x - CX, z - CZ) > R_GALLERY_IN + 0.5) s.set(x, G2, z, 'nether_bricks');
        for (let y = G2 + 1; y <= G2 + 4; y++) {
          if (edge) {
            const win = (y === G2 + 2 || y === G2 + 3) && z % 3 === 0;
            s.set(x, y, z, win ? 'iron_bars' : NB(x, y, z));
          } else if (!overShaft || y > G2) {
            if (Math.hypot(x - CX, z - CZ) > R_GALLERY_OUT - 0.3) s.set(x, y, z, 'air');
          }
        }
        s.set(x, G2 + 5, z, edge ? 'red_nether_bricks' : 'polished_blackstone_bricks');
      }
      // Side walkway wrapping cleanly from landing (z=7..8) south into the 2nd-floor observation gallery (z=22..26)
      const walkX = sx0 < CX ? sx0 + 3 : sx0 - 1;
      const walkX2 = sx0 < CX ? sx0 + 4 : sx0 - 2;
      for (let z = 7; z <= 25; z++) {
        for (const wx of [walkX, walkX2]) {
          s.set(wx, G2, z, 'polished_blackstone_bricks');
          for (let y = G2 + 1; y <= G2 + 4; y++) s.set(wx, y, z, 'air');
          s.set(wx, G2 + 5, z, 'nether_bricks');
        }
        const outerWallX = sx0 < CX ? walkX2 + 1 : walkX2 - 1;
        for (let y = G2 + 1; y <= G2 + 4; y++) s.set(outerWallX, y, z, (y === G2 + 2 && z % 3 === 0) ? 'iron_bars' : NB(outerWallX, y, z));
        s.set(outerWallX, G2 + 5, z, 'red_nether_bricks');
        if (z <= 8) for (let y = G2 + 1; y <= G2 + 3; y++) s.set(sx0 < CX ? bx1 : bx0, y, z, 'air');
      }
      for (const wx of [walkX, walkX2]) for (let z = 22; z <= 27; z++) for (let y = G2 + 1; y <= G2 + 3; y++) {
        if (Math.hypot(wx - CX, z - CZ) > 12.6) s.set(wx, y, z, 'air');
      }
      const roofDoorX = sx0 < CX ? bx0 : bx1;
      for (let y = G2 + 1; y <= G2 + 3; y++) s.set(roofDoorX, y, 7, 'air');
      hangLantern(s, walkX, G2 + 4, 15, true);
    }

    // ---- Mobs: Test Subject Boss (sunken arena center) + Axebot x3 (corridors & vestibule)
    mob(s, CX, 2, CZ, 'test_subject', { Rotation: [{ t: 5, v: 180 }, { t: 5, v: 0 }] });
    mob(s, 18, WF + 1, 36, 'axebot');
    mob(s, 54, WF + 1, 36, 'axebot');
    mob(s, 36, WF + 1, 60, 'axebot');

    return K.finish(s, { ground: 0, remap: PRISON_BLOCKS }).save('prison_lab/1');
  }

  const foundries = [foundry(1)], labs = [prisonLab(1)];
  special('axebot_foundry', 'spirecraft:cave_template', ['minecraft:nether_wastes'],
    36, 12, { templates: foundries, mode: 'cave_floor', sink: 1, min_y: 31, max_y: 70, step: 'surface_structures' });
  special('prison_lab', 'spirecraft:cave_template', ['minecraft:nether_wastes', 'minecraft:crimson_forest'],
    56, 20, { templates: labs, mode: 'cave_floor', sink: 1, min_y: 31, max_y: 80, step: 'surface_structures' });
  return { foundries, labs };
};
