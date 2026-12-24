// The STS2 event NPCs' buildings, first batch (docs/design/ancients.md §4, 2026-12-23): small sites, each holding its
// NPC (mob/EventNpc, PersistenceRequired, facing the way in on +z). Convention as in build.js / glory_kit: y = 0 is the
// ground layer; open_ground turns +z to the lowest side.
const K = require('./glory_kit');
const { box, walls, mob, gable, coneRoof, hangLantern, banner } = K;
const BYTE = v => ({ t: 1, v });

module.exports = function eventNpcs({ Struct, rng, loot, special }) {
  const frame = (s, x, y, z, facing, item, hidden) => s.entity(x, y, z, Object.assign({ id: 'minecraft:item_frame', Facing: BYTE({ down: 0, up: 1, north: 2, south: 3, west: 4, east: 5 }[facing]), Fixed: BYTE(1), Item: { id: item, count: 1 } }, hidden ? { Invisible: BYTE(1) } : {}));
  const ground = (s, W, D, st) => box(s, 0, 0, 0, W - 1, 0, D - 1, st);

  // Tea Master: a cherry-wood tea pavilion, open on the sides, a low table with the tea things, cushions round it
  function teaHouse() {
    const W = 13, D = 13, C = 6, s = new Struct(W, 14, D);
    ground(s, W, D, 'grass_block');
    box(s, 1, 0, 1, W - 2, 0, D - 2, 'stone_bricks');
    box(s, 2, 1, 2, W - 3, 1, D - 3, 'cherry_planks');
    for (let x = 2; x <= W - 3; x++) { s.set(x, 1, D - 2, 'stone_brick_stairs[facing=north,half=bottom]'); }
    for (const x of [2, C, W - 3]) for (const z of [2, D - 3]) for (let y = 2; y <= 5; y++) if (!(x === C && z === D - 3)) s.set(x, y, z, 'cherry_log[axis=y]');
    for (const z of [C]) for (const x of [2, W - 3]) for (let y = 2; y <= 5; y++) s.set(x, y, z, 'cherry_log[axis=y]');
    // railings between the posts, open at the front middle
    for (let x = 3; x <= W - 4; x++) { if (x !== C) s.set(x, 2, 2, 'cherry_fence'); if (Math.abs(x - C) > 1) s.set(x, 2, D - 3, 'cherry_fence'); }
    for (let z = 3; z <= D - 4; z++) if (z !== C) { s.set(2, 2, z, 'cherry_fence'); s.set(W - 3, 2, z, 'cherry_fence'); }
    for (let x = 2; x <= W - 3; x++) for (const z of [2, D - 3]) s.set(x, 6, z, 'stripped_cherry_log[axis=x]');
    for (let z = 2; z <= D - 3; z++) for (const x of [2, W - 3]) s.set(x, 6, z, 'stripped_cherry_log[axis=z]');
    gable(s, 2, 2, W - 3, D - 3, 7, { axis: 'x', stair: 'cherry_stairs', block: 'cherry_planks', gable: 'cherry_planks', overhang: 1 });
    // the table, cushions and tea set; paper lanterns
    for (let x = C - 1; x <= C + 1; x++) s.set(x, 2, C, 'cherry_trapdoor[facing=north,half=top,open=false]');
    s.set(C - 1, 3, C, 'decorated_pot[facing=south]').set(C + 1, 3, C, 'white_candle[candles=2,lit=true]');
    for (const [x, z] of [[C - 1, C + 2], [C + 1, C + 2], [C - 3, C], [C + 3, C]]) s.set(x, 2, z, 'pink_carpet');
    for (const [x, z] of [[4, 4], [W - 5, 4], [4, D - 5], [W - 5, D - 5]]) hangLantern(s, x, 6, z);
    for (const [x, z] of [[3, 3], [W - 4, 3]]) s.set(x, 2, z, 'potted_cherry_sapling');
    mob(s, C, 2, C - 2, 'tea_master');
    return K.finish(s, { ground: 0 }).save('tea_house/1');
  }

  // Ranwid the Elder: a crooked spruce cabin in the taiga, crammed with the things he trades in
  function ranwidHut() {
    const W = 11, D = 11, s = new Struct(W, 12, D), x0 = 2, x1 = 8, z0 = 2, z1 = 8, C = 5;
    ground(s, W, D, 'podzol');
    box(s, x0, 0, z0, x1, 0, z1, 'spruce_planks');
    walls(s, x0, z0, x1, z1, 1, 4, 'spruce_planks');
    for (const x of [x0, x1]) for (const z of [z0, z1]) for (let y = 1; y <= 4; y++) s.set(x, y, z, 'spruce_log[axis=y]');
    walls(s, x0, z0, x1, z1, 1, 1, 'mossy_cobblestone');
    box(s, x0 + 1, 1, z0 + 1, x1 - 1, 5, z1 - 1, 'air');
    gable(s, x0, z0, x1, z1, 5, { axis: 'z', stair: 'spruce_stairs', block: 'spruce_planks', gable: 'spruce_planks', overhang: 1 });
    for (const z of [C - 1, C + 1]) { s.set(x0, 3, z, 'glass_pane'); s.set(x1, 3, z, 'glass_pane'); }
    s.set(C, 1, z1, 'spruce_door[facing=south,half=lower,hinge=left]').set(C, 2, z1, 'spruce_door[facing=south,half=upper,hinge=left]');
    for (let y = 1; y <= 9; y++) s.set(x1 - 1, y, z0, 'mossy_cobblestone');
    s.set(x1 - 1, 1, z0 + 1, 'campfire[lit=true,facing=south]').set(x1 - 1, 10, z0, 'campfire[lit=true,facing=south]');
    // the clutter: barrels, shelves of bottles, a brewing stand, a chest of odds and ends
    s.set(x0 + 1, 1, z0 + 1, 'barrel[facing=up]').set(x0 + 1, 2, z0 + 1, 'barrel[facing=up]').set(x0 + 2, 1, z0 + 1, 'barrel[facing=up]');
    s.set(x0 + 1, 1, z0 + 3, 'bookshelf').set(x0 + 1, 2, z0 + 3, 'bookshelf').set(x0 + 1, 1, z0 + 4, 'brewing_stand');
    s.chest(x1 - 1, 1, z0 + 3, 'west', 'ranwid_clutter');
    hangLantern(s, C, 4, C);
    mob(s, C, 1, C - 1, 'ranwid');
    return K.finish(s, { ground: 0 }).save('ranwid_hut/1');
  }

  // Relic Trader: a dark violet tent with gold trim on a rug, his wares on little tables
  function relicTraderTent() {
    const W = 11, D = 11, C = 5, s = new Struct(W, 9, D);
    ground(s, W, D, 'sand');
    box(s, 2, 0, 2, W - 3, 0, D - 3, 'purple_wool');
    for (let z = 2; z <= D - 3; z++) for (let k = 0; k <= 3; k++) { s.set(2 + k, 1 + k, z, 'purple_wool'); s.set(W - 3 - k, 1 + k, z, 'purple_wool'); }
    for (let z = 2; z <= D - 3; z++) s.set(C, 5, z, 'yellow_wool');
    for (let x = 3; x <= W - 4; x++) { for (let y = 1; y <= 4; y++) if (Math.abs(x - C) + (y - 1) <= 3) s.set(x, y, 2, 'purple_wool'); }
    for (let x = 3; x <= W - 4; x++) for (let y = 1; y <= 4; y++) if ((s.get(x, y, D - 3) || 'air') === 'air' && Math.abs(x - C) >= 2 && Math.abs(x - C) + (y - 1) <= 3) s.set(x, y, D - 3, 'purple_wool');
    for (let x = 3; x <= W - 4; x++) for (let z = 3; z <= D - 4; z++) if ((s.get(x, 1, z) || 'air') === 'air') s.set(x, 1, z, (x + z) % 2 ? 'black_carpet' : 'purple_carpet');
    for (const x of [3, W - 4]) { s.set(x, 1, C, 'dark_oak_fence').set(x, 2, C, 'dark_oak_pressure_plate'); frame(s, x, 2, C, 'up', 'spirecraft:anchor', true); }
    s.set(C - 1, 1, 3, 'candle[candles=3,lit=true]').set(C + 1, 1, 3, 'candle[candles=3,lit=true]');
    mob(s, C, 1, 4, 'relic_trader');
    return K.finish(s, { ground: 0 }).save('relic_trader_tent/1');
  }

  // Wongo's Bargain Bin: a market stall with a red-and-white striped awning, a counter and crates of stock
  function wongoStall() {
    const W = 11, D = 9, C = 5, s = new Struct(W, 8, D);
    ground(s, W, D, 'grass_block');
    box(s, 1, 0, 1, W - 2, 0, D - 2, 'oak_planks');
    for (const x of [1, W - 2]) for (const z of [1, D - 3]) for (let y = 1; y <= 4; y++) s.set(x, y, z, 'oak_log[axis=y]');
    for (let x = 2; x <= W - 3; x++) s.set(x, 1, D - 3, 'oak_planks').set(x, 2, D - 3, 'oak_slab[type=bottom]');   // the counter
    for (let x = 0; x <= W - 1; x++) for (let k = 0; k < 3; k++) s.set(x, 5 - k, 1 + k * 2, x % 2 ? 'red_wool' : 'white_wool');   // the striped awning
    for (let x = 0; x <= W - 1; x++) for (let k = 0; k < 3; k++) s.set(x, 5 - k, 2 + k * 2, x % 2 ? 'red_wool' : 'white_wool');
    for (let x = 0; x <= W - 1; x++) s.set(x, 3, 7, x % 2 ? 'red_carpet' : 'white_carpet');
    s.set(2, 1, 2, 'barrel[facing=up]').set(3, 1, 2, 'barrel[facing=up]').set(2, 2, 2, 'barrel[facing=up]').set(W - 3, 1, 2, 'chest[facing=south]').set(W - 4, 1, 2, 'barrel[facing=up]');
    for (const x of [3, 7]) frame(s, x, 3, D - 3, 'up', x === 3 ? 'minecraft:cookie' : 'spirecraft:vajra', true);
    banner(s, C, 4, D - 3, 'yellow', 'south');
    mob(s, C, 1, 4, 'wongo');
    return K.finish(s, { ground: 0 }).save('wongo_stall/1');
  }

  // The Waterlogged Scriptorium: a stone-brick hall half sunk in the swamp, water over the floor, shelves of soaked
  // books, the scribe at his desk on a dry dais
  function scriptorium() {
    const W = 13, D = 13, C = 6, s = new Struct(W, 14, D), x0 = 1, x1 = 11, z0 = 1, z1 = 11;
    ground(s, W, D, 'mud');
    box(s, x0, 0, z0, x1, 0, z1, 'mossy_stone_bricks');
    walls(s, x0, z0, x1, z1, 1, 5, 'stone_bricks');
    s.forEach((x, y, z, st) => { if (st === 'stone_bricks' && (x * 7 + y * 3 + z) % 5 === 0) s.set(x, y, z, 'mossy_stone_bricks'); if (st === 'stone_bricks' && (x + y * 5 + z * 3) % 11 === 0) s.set(x, y, z, 'cracked_stone_bricks'); });
    box(s, x0 + 1, 1, z0 + 1, x1 - 1, 6, z1 - 1, 'air');
    box(s, x0 + 1, 1, z0 + 1, x1 - 1, 1, z1 - 1, 'water');
    gable(s, x0, z0, x1, z1, 6, { axis: 'x', stair: 'stone_brick_stairs', block: 'stone_bricks', gable: 'stone_bricks', overhang: 0 });
    for (const z of [3, 6, 9]) for (const x of [x0, x1]) s.set(x, 3, z, 'glass_pane').set(x, 4, z, 'glass_pane');
    for (let x = C - 1; x <= C + 1; x++) for (let y = 1; y <= 3; y++) s.set(x, y, z1, 'air');
    for (let x = C - 1; x <= C + 1; x++) s.set(x, 1, z1, 'water');
    // shelves along the sides, standing in the water; the dry dais and the desk at the back
    for (let z = z0 + 2; z <= z1 - 3; z += 2) for (const x of [x0 + 1, x1 - 1]) { s.set(x, 1, z, 'bookshelf'); s.set(x, 2, z, 'bookshelf'); }
    box(s, C - 3, 1, z0 + 1, C + 3, 1, z0 + 3, 'mossy_stone_bricks');
    for (let x = C - 3; x <= C + 3; x++) s.set(x, 1, z0 + 4, 'stone_brick_stairs[facing=north,half=bottom,waterlogged=true]');
    s.set(C - 2, 2, z0 + 1, 'lectern[facing=south,has_book=false]').set(C + 2, 2, z0 + 1, 'chiseled_bookshelf[facing=south]').set(C + 2, 3, z0 + 1, 'candle[candles=2,lit=true]');
    for (const [x, z] of [[C - 3, 5], [C + 3, 8], [C + 1, 7]]) s.set(x, 1, z, 'water');
    for (const [x, z] of [[3, 5], [9, 7], [4, 9]]) s.set(x, 2, z, 'lily_pad');
    hangLantern(s, C, 5, 6);
    mob(s, C, 2, z0 + 2, 'scribe');
    return K.finish(s, { ground: 0 }).save('scriptorium/1');
  }

  // The Crystal Sphere: a round purple fortune-teller's tent with a pointed roof, the sphere glowing on a small table
  function fortuneTent() {
    const W = 11, D = 11, C = 5, s = new Struct(W, 11, D);
    ground(s, W, D, 'grass_block');
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) { const d = Math.hypot(x - C, z - C); if (d <= 4.5) s.set(x, 0, z, 'spruce_planks'); if (d > 3.6 && d <= 4.5) for (let y = 1; y <= 3; y++) s.set(x, y, z, (x + z) % 3 ? 'purple_wool' : 'magenta_wool'); }
    coneRoof(s, C, C, 5, 4, 'purple_wool', 'yellow_wool');
    for (let y = 1; y <= 3; y++) for (let x = C - 1; x <= C + 1; x++) s.set(x, y, C + 4, 'air');
    s.set(C, 1, C, 'dark_oak_fence').set(C, 2, C, 'light_blue_stained_glass').set(C, 3, C, 'air');
    s.set(C, 0, C, 'sea_lantern');
    for (const [x, z] of [[C - 2, C - 2], [C + 2, C - 2], [C - 2, C + 2], [C + 2, C + 2]]) s.set(x, 1, z, 'purple_candle[candles=3,lit=true]');
    for (let x = C - 2; x <= C + 2; x++) for (let z = C - 2; z <= C + 3; z++) if (!s.get(x, 1, z) || s.get(x, 1, z) === 'air') s.set(x, 1, z, 'purple_carpet');
    s.set(C, 1, C, 'dark_oak_fence');
    mob(s, C, 1, C - 2, 'fortune_teller');
    return K.finish(s, { ground: 0 }).save('fortune_tent/1');
  }

  // The Endless Conveyor: an open kitchen under a roof on posts, dishes riding a long belt past the chef, ovens behind
  function conveyorKitchen() {
    const W = 15, D = 11, C = 7, s = new Struct(W, 13, D);
    ground(s, W, D, 'grass_block');
    box(s, 1, 0, 1, W - 2, 0, D - 2, 'polished_andesite');
    for (const x of [1, C, W - 2]) for (const z of [1, D - 2]) for (let y = 1; y <= 4; y++) s.set(x, y, z, 'stripped_oak_log[axis=y]');
    gable(s, 1, 1, W - 2, D - 2, 5, { axis: 'x', stair: 'oak_stairs', block: 'oak_planks', gable: 'oak_planks', overhang: 1 });
    // ovens and smokers along the back wall
    for (let x = 2; x <= W - 3; x++) { s.set(x, 1, 2, x % 3 === 0 ? 'smoker[facing=south,lit=true]' : x % 3 === 1 ? 'furnace[facing=south,lit=true]' : 'barrel[facing=south]'); s.set(x, 2, 2, 'bricks'); s.set(x, 3, 2, 'bricks'); }
    // the belt: a line of grey slabs on top of a smooth stone run, a dish on every other cell
    for (let x = 2; x <= W - 3; x++) { s.set(x, 1, 6, 'smooth_stone'); s.set(x, 2, 6, 'smooth_stone_slab[type=bottom]'); }
    const dishes = ['minecraft:cooked_beef', 'minecraft:baked_potato', 'minecraft:pumpkin_pie', 'minecraft:rabbit_stew', 'minecraft:cake', 'minecraft:cooked_chicken'];
    for (let x = 2, k = 0; x <= W - 3; x += 2, k++) frame(s, x, 3, 6, 'up', dishes[k % dishes.length], true);
    for (const x of [3, W - 4]) s.set(x, 1, 4, 'campfire[lit=true,facing=south]');
    hangLantern(s, 4, 4, 5); hangLantern(s, W - 5, 4, 5);
    mob(s, C, 1, 4, 'chef');
    return K.finish(s, { ground: 0 }).save('conveyor_kitchen/1');
  }

  // The Doors of Light and Dark: two doors standing alone on a stone court - one white and lit, one black with soul
  // fire - and the doorman between them
  function doors() {
    const W = 13, D = 9, C = 6, s = new Struct(W, 9, D);
    ground(s, W, D, 'grass_block');
    for (let x = 1; x < W - 1; x++) for (let z = 1; z < D - 1; z++) s.set(x, 0, z, (x + z) % 2 ? 'polished_andesite' : 'stone_bricks');
    const door = (x0, light) => {
      const fr = light ? 'quartz_pillar[axis=y]' : 'polished_blackstone_bricks', top = light ? 'chiseled_quartz_block' : 'chiseled_polished_blackstone';
      for (let y = 1; y <= 4; y++) { s.set(x0, y, 3, fr); s.set(x0 + 3, y, 3, fr); }
      for (let x = x0; x <= x0 + 3; x++) s.set(x, 5, 3, top);
      s.set(x0 + 1, 1, 3, `${light ? 'birch' : 'dark_oak'}_door[facing=south,half=lower,hinge=left]`).set(x0 + 1, 2, 3, `${light ? 'birch' : 'dark_oak'}_door[facing=south,half=upper,hinge=left]`);
      s.set(x0 + 2, 1, 3, `${light ? 'birch' : 'dark_oak'}_door[facing=south,half=lower,hinge=right]`).set(x0 + 2, 2, 3, `${light ? 'birch' : 'dark_oak'}_door[facing=south,half=upper,hinge=right]`);
      for (let x = x0 + 1; x <= x0 + 2; x++) for (let y = 3; y <= 4; y++) s.set(x, y, 3, fr.replace('[axis=y]', ''));
      s.set(x0 + 1, 6, 3, light ? 'end_rod[facing=up]' : 'soul_lantern[hanging=false]').set(x0 + 2, 6, 3, light ? 'end_rod[facing=up]' : 'soul_lantern[hanging=false]');
      s.set(x0, 1, 4, light ? 'lantern[hanging=false]' : 'soul_lantern[hanging=false]');
    };
    door(1, true); door(W - 5, false);
    mob(s, C, 1, 4, 'doorman');
    return K.finish(s, { ground: 0 }).save('doors_of_light_and_dark/1');
  }

  // Repy's cage: an iron cage hanging on chains from an old stone arch, the war historian locked inside, his chest of
  // records beside it
  function repyCage() {
    const W = 11, D = 9, C = 5, s = new Struct(W, 12, D);
    ground(s, W, D, 'grass_block');
    for (const x of [1, W - 2]) for (let y = 1; y <= 9; y++) for (const z of [3, 4]) s.set(x, y, z, (x + y + z) % 4 ? 'stone_bricks' : 'mossy_stone_bricks');
    for (let x = 1; x <= W - 2; x++) for (const z of [3, 4]) s.set(x, 10, z, 'stone_bricks');
    for (const [x, f] of [[2, 'east'], [W - 3, 'west']]) for (const z of [3, 4]) s.set(x, 9, z, `stone_brick_stairs[facing=${f === 'east' ? 'west' : 'east'},half=top]`);
    for (let y = 9; y >= 8; y--) s.set(C, y, 3, 'chain[axis=y]');
    // the cage: 3x3, bars round, a floor and a top of slabs
    for (let x = C - 1; x <= C + 1; x++) for (let z = 2; z <= 4; z++) { s.set(x, 2, z, 'spruce_slab[type=top]'); s.set(x, 7, z, 'spruce_slab[type=bottom]'); }
    for (let y = 3; y <= 6; y++) for (let x = C - 1; x <= C + 1; x++) for (let z = 2; z <= 4; z++) if (x !== C || z !== 3) s.set(x, y, z, 'iron_bars');
    s.chest(C + 3, 1, 5, 'west', 'repy_records');
    s.set(C - 3, 1, 5, 'lectern[facing=east,has_book=false]');
    mob(s, C, 3, 3, 'repy');
    return K.finish(s, { ground: 0 }).save('repy_cage/1');
  }

  // Tinker Time: a cluttered brick workshop with a copper roof, a lightning rod, tools and contraptions everywhere
  function tinkerWorkshop() {
    const W = 13, D = 11, s = new Struct(W, 11, D), x0 = 1, x1 = 11, z0 = 1, z1 = 8, C = 6;
    ground(s, W, D, 'grass_block');
    box(s, x0, 0, z0, x1, 0, z1, 'smooth_stone');
    walls(s, x0, z0, x1, z1, 1, 4, 'bricks');
    for (const x of [x0, x0 + 5, x1]) for (let y = 1; y <= 4; y++) { s.set(x, y, z0, 'stripped_spruce_log[axis=y]'); s.set(x, y, z1, 'stripped_spruce_log[axis=y]'); }
    box(s, x0 + 1, 1, z0 + 1, x1 - 1, 5, z1 - 1, 'air');
    gable(s, x0, z0, x1, z1, 5, { axis: 'x', stair: 'cut_copper_stairs', block: 'cut_copper', gable: 'bricks', overhang: 1 });
    s.set(x1 - 2, 10, C - 2, 'lightning_rod[facing=up]');
    for (const x of [3, 9]) { s.set(x, 2, z1, 'glass_pane').set(x, 3, z1, 'glass_pane'); s.set(x, 2, z0, 'glass_pane'); }
    for (let x = C - 1; x <= C + 1; x++) for (let y = 1; y <= 3; y++) s.set(x, y, z1, 'air');
    // benches and contraptions
    s.set(x0 + 1, 1, z0 + 1, 'crafter[orientation=south_up,crafting=false,triggered=false]').set(x0 + 2, 1, z0 + 1, 'smithing_table').set(x0 + 3, 1, z0 + 1, 'grindstone[face=floor,facing=south]');
    s.set(x1 - 1, 1, z0 + 1, 'piston[facing=up,extended=false]').set(x1 - 2, 1, z0 + 1, 'redstone_lamp[lit=true]').set(x1 - 3, 1, z0 + 1, 'observer[facing=west,powered=false]');
    s.set(x1 - 1, 1, z0 + 3, 'cartography_table').set(x1 - 1, 2, z0 + 3, 'brewing_stand');
    s.set(x0 + 1, 1, z0 + 4, 'barrel[facing=up]').set(x0 + 1, 2, z0 + 4, 'copper_bulb[lit=true,powered=false]');
    s.chest(x0 + 1, 1, z0 + 5, 'east', 'tinker_parts');
    hangLantern(s, C, 4, C - 2);
    mob(s, C, 1, z0 + 3, 'tinker');
    return K.finish(s, { ground: 0 }).save('tinker_workshop/1');
  }

  loot('ranwid_clutter', [{ rolls: [3, 5], items: [['glass_bottle', 6, 1, 3], ['string', 5, 1, 4], ['candle', 4, 1, 2], ['book', 4, 1, 2], ['emerald', 3, 1, 3], ['spirecraft:pebble', 4, 1, 3], ['clock', 1], ['compass', 1]] }]);
  loot('repy_records', [{ rolls: [3, 5], items: [['paper', 8, 2, 6], ['book', 6, 1, 3], ['writable_book', 2], ['map', 3], ['iron_sword', 2], ['arrow', 4, 3, 9], ['emerald', 3, 1, 4]] }]);
  loot('tinker_parts', [{ rolls: [3, 6], items: [['redstone', 8, 2, 8], ['copper_ingot', 8, 1, 5], ['iron_nugget', 6, 3, 9], ['repeater', 3, 1, 2], ['comparator', 2], ['piston', 2], ['spirecraft:tungsten_ingot', 1]] }]);

  const OPEN = { mode: 'open_ground', sink: 1, terrain_adaptation: 'none', step: 'top_layer_modification' };
  const sites = [
    ['tea_house', teaHouse, ['minecraft:cherry_grove', 'minecraft:meadow', 'minecraft:flower_forest'], 40],
    ['ranwid_hut', ranwidHut, ['minecraft:taiga', 'minecraft:old_growth_spruce_taiga', 'minecraft:old_growth_pine_taiga', 'minecraft:snowy_taiga'], 40],
    ['relic_trader_tent', relicTraderTent, ['minecraft:desert', 'minecraft:savanna', 'minecraft:badlands'], 40],
    ['wongo_stall', wongoStall, ['minecraft:plains', 'minecraft:sunflower_plains', 'minecraft:savanna'], 36],
    ['scriptorium', scriptorium, ['minecraft:swamp', 'minecraft:mangrove_swamp'], 36],
    ['fortune_tent', fortuneTent, ['minecraft:forest', 'minecraft:birch_forest', 'minecraft:flower_forest'], 40],
    ['conveyor_kitchen', conveyorKitchen, ['minecraft:plains', 'minecraft:savanna', 'minecraft:forest'], 44],
    ['doors_of_light_and_dark', doors, ['minecraft:meadow', 'minecraft:windswept_hills', 'minecraft:plains'], 44],
    ['repy_cage', repyCage, ['minecraft:forest', 'minecraft:dark_forest', 'minecraft:old_growth_birch_forest'], 44],
    ['tinker_workshop', tinkerWorkshop, ['minecraft:plains', 'minecraft:savanna_plateau', 'minecraft:windswept_savanna', 'minecraft:meadow'], 44],
  ];
  const out = {};
  for (const [id, fn, biomes, spacing] of sites) { out[id] = [fn()]; special(id, 'spirecraft:cave_template', biomes, spacing, Math.floor(spacing / 3), { templates: out[id], ...OPEN }); }
  return out;
};
