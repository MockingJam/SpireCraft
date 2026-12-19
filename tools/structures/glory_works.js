// Glory v3 (issue #54): Brass Works (fabrication, turret bastion, mecha hangar) and Electromagnetic Laboratory.
// Rebuilt to match the #54 architectural redesign guide:
// - Low-saturation dark industrial palette (70% deepslate bricks/tiles + tuff, 20% weathered/oxidized copper +
//   spruce/dark oak + iron bars, 10% restrained tarnished brass + lanterns/soul lanterns); zero lapis/redstone blocks.
// - Functional room scale & hierarchy: high-bay industrial halls packed with machinery, double-height racked warehouse,
//   compact 5x5-5x6 two-storey offices/drafting/locker/paint rooms linked by solid stairs, multi-storey cylindrical
//   bastion with curved wedge barracks & 3x3 spiral stairwell, arched buttressed hangars with flanking width-3
//   inspection catwalks, and triple glass-domed em_laboratory joined by stone-flanged circular glass tube corridors.
// - >=2-block articulated facades with pilasters, recessed iron-bar windows, corbel cornices, sealed sawtooth/vault/
//   dome/chimney joints, 100% survival walkability, and concrete furnishings. Convention: y = 0 is the ground layer.
const K = require('./glory_kit');
const { box, mob, perimeter } = K;

module.exports = function works({ Struct, rng, loot, special }) {
  // ------------------------------------------------------------------ shared materials & helpers
  const H = (x, y, z) => {
    let v = (x * 374761393 + y * 668265263 + z * 2246822519) ^ 0x5bd1e995;
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  };
  const BYTE = v => ({ t: 1, v });
  const FLOAT = v => ({ t: 5, v });
  const FACE = { down: 0, up: 1, north: 2, south: 3, west: 4, east: 5 };
  const OPP = { north: 'south', south: 'north', east: 'west', west: 'east' };
  const DIR = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] };

  // Industrial dark stone (70%)
  const DS = (x, y, z) => {
    const h = H(x, y, z);
    if (y <= 1) return h < 0.45 ? 'cobbled_deepslate' : 'deepslate_bricks';
    return h < 0.11 ? 'cracked_deepslate_bricks' : h < 0.22 ? 'deepslate_tiles' : 'deepslate_bricks';
  };
  const TUFF = (x, y, z) => (H(x, y, z) < 0.28 ? 'polished_tuff' : 'tuff_bricks');
  const TRIM = 'polished_deepslate';
  const TILE = 'deepslate_tiles';
  const CHIS = 'chiseled_deepslate';
  const FLOOR_IND = (x, z) => ((x + z) % 2 === 0 ? (H(x, 0, z) < 0.35 ? 'tuff_bricks' : 'polished_deepslate') : (H(x, 1, z) < 0.3 ? 'deepslate_tiles' : 'polished_tuff'));

  // Weathered/oxidized copper, dark wood & iron (20%)
  const WCU = 'waxed_weathered_cut_copper';
  const WCU_ST = (f, half = 'bottom') => `waxed_weathered_cut_copper_stairs[facing=${f},half=${half},shape=straight]`;
  const WCU_SLAB = (t = 'bottom') => `waxed_weathered_cut_copper_slab[type=${t}]`;
  const OCU = 'waxed_oxidized_cut_copper';
  const OCU_BLK = 'waxed_oxidized_copper';
  const OCU_SLAB = (t = 'bottom') => `waxed_oxidized_cut_copper_slab[type=${t}]`;
  const OGRATE = 'waxed_oxidized_copper_grate';
  const POST = 'stripped_spruce_log[axis=y]';
  const BX = 'dark_oak_log[axis=x]', BZ = 'dark_oak_log[axis=z]';

  // Restrained tarnished brass & warm/cold lighting accents (10%)
  const TA = 'spirecraft:tarnished_automaton_alloy_block';
  const PA = 'spirecraft:polished_automaton_alloy';
  const WBULB = 'waxed_weathered_copper_bulb[lit=true,powered=false]';
  const LANT = 'lantern[hanging=false]';
  const SLANT = 'soul_lantern[hanging=false]';
  const HLANT = 'lantern[hanging=true]';
  const HSLANT = 'soul_lantern[hanging=true]';
  const hang = (s, x, y, z, soul = false) => s.set(x, y, z, soul ? HSLANT : HLANT);
  const ROD = (f = 'up') => `lightning_rod[facing=${f},powered=false]`;

  // ------------------------------------------------------------------ loot tables (unchanged IDs & balanced pools)
  loot('brass_works', [
    { rolls: [4, 7], items: [['spirecraft:automaton_alloy_ingot', 12, 1, 4], ['copper_ingot', 12, 2, 8], ['iron_ingot', 8, 1, 4], ['redstone', 10, 2, 8], ['spirecraft:scrap', 8, 1, 4], ['iron_nugget', 6, 3, 9], ['gunpowder', 4, 1, 3], ['spirecraft:relic_fragment', 3]] },
    { rolls: 1, items: [['empty', 60], ['spirecraft:rocket_punch', 8], ['spirecraft:tesla_coil', 8], ['spirecraft:flak_cannon', 8], ['spirecraft:lightning_rod', 8], ['spirecraft:energy_core', 3]] },
  ]);
  loot('brass_works_office', [
    { rolls: [2, 5], items: [['paper', 10, 2, 6], ['book', 6, 1, 2], ['map', 3], ['emerald', 5, 1, 3], ['gold_ingot', 3, 1, 2], ['clock', 2], ['compass', 2], ['spirecraft:relic_fragment', 2]] },
  ]);
  loot('bastion_magazine', [
    { rolls: [3, 6], items: [['arrow', 14, 6, 16], ['spectral_arrow', 4, 2, 6], ['gunpowder', 8, 2, 6], ['iron_nugget', 8, 3, 9], ['crossbow', 2], ['spirecraft:flak_shell', 5, 2, 6], ['copper_ingot', 5, 1, 4]] },
  ]);
  loot('em_laboratory', [
    { rolls: [4, 7], items: [['copper_ingot', 12, 2, 8], ['redstone', 12, 2, 8], ['amethyst_shard', 6, 1, 4], ['glowstone_dust', 6, 1, 4], ['lightning_rod', 4, 1, 2], ['glass_bottle', 5, 1, 3], ['spirecraft:relic_fragment', 3], ['spirecraft:automaton_alloy_ingot', 5, 1, 3]] },
    { rolls: 1, items: [['empty', 55], ['spirecraft:tesla_coil', 12], ['spirecraft:lightning_rod', 12], ['spirecraft:energy_core', 4], ['potion', 8, 1, 1, { potion: 'spirecraft:strength' }]] },
  ]);

  // ------------------------------------------------------------------ reusable architectural & furniture builders
  const ground = (s, r, W, D, Hh, top = () => (r.chance(0.68) ? 'grass_block[snowy=false]' : r.pick(['coarse_dirt', 'dirt_path', 'gravel']))) => {
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
      s.set(x, 0, z, top(x, z));
      for (let y = 1; y < Hh; y++) s.set(x, y, z, 'air');
    }
  };

  /** Wall-mounted item frame in air cell (x,y,z) facing outward along `facing` (attaches to block behind it). */
  function wallFrame(s, x, y, z, facing, item, rot = 0) {
    s.entity(x, y, z, {
      id: 'minecraft:item_frame',
      Facing: BYTE(FACE[facing]),
      ItemRotation: BYTE(rot),
      Item: { id: item.includes(':') ? item : 'minecraft:' + item, count: 1 },
    });
  }

  /** Standing armor stand with optional equipment & yaw facing (0=S, 90=W, 180=N, 270=E). */
  function stand(s, x, y, z, yaw, equip) {
    const equipment = {};
    for (const [slot, id] of Object.entries(equip)) {
      equipment[slot] = { id: id.includes(':') ? id : 'minecraft:' + id, count: 1 };
    }
    s.entity(x, y, z, { id: 'minecraft:armor_stand', Rotation: [FLOAT(yaw), FLOAT(0)], equipment });
  }

  /** Office desk: inverted stairs ends + top slab center + side trapdoors + candle/pot/pressure plate. */
  function officeDesk(s, x0, y, z, len, facing, wood = 'spruce') {
    const alongX = facing === 'north' || facing === 'south';
    const [dx, dz] = alongX ? [1, 0] : [0, 1];
    const sideA = alongX ? 'east' : 'south', sideB = alongX ? 'west' : 'north';
    for (let i = 0; i < len; i++) {
      const x = x0 + dx * i, zz = z + dz * i;
      if (i === 0) s.set(x, y, zz, `${wood}_stairs[facing=${sideA},half=top,shape=straight]`);
      else if (i === len - 1) s.set(x, y, zz, `${wood}_stairs[facing=${sideB},half=top,shape=straight]`);
      else s.set(x, y, zz, `${wood}_slab[type=top]`);
    }
    const [fx, fz] = DIR[facing];
    for (let i = 1; i < len - 1; i++) {
      const x = x0 + dx * i + fx, zz = z + dz * i + fz;
      if (s.get(x, y, zz) === 'air') s.set(x, y, zz, `${wood}_trapdoor[facing=${facing},half=bottom,open=true]`);
    }
    s.set(x0, y + 1, z, 'candle[candles=2,lit=true]');
    if (len >= 3) s.set(x0 + dx, y + 1, z + dz, 'heavy_weighted_pressure_plate[power=0]');
    s.set(x0 + dx * (len - 1), y + 1, z + dz * (len - 1), 'potted_fern');
  }

  /** High-back office chair: stairs + wall signs on left/right sides. */
  function chair(s, x, y, z, facing, wood = 'spruce') {
    s.set(x, y, z, `${wood}_stairs[facing=${OPP[facing]},half=bottom,shape=straight]`);
    const sides = facing === 'north' || facing === 'south' ? [['west', -1, 0], ['east', 1, 0]] : [['north', 0, -1], ['south', 0, 1]];
    for (const [sf, sx, sz] of sides) {
      if (s.get(x + sx, y, z + sz) === 'air') s.set(x + sx, y, z + sz, `${wood}_wall_sign[facing=${sf}]`);
    }
  }

  /** Tall bookshelf wall: alternating bookshelf & chiseled_bookshelf. */
  function bookWall(s, x0, z0, x1, z1, y0, y1, facing) {
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
      for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) {
        for (let y = y0; y <= y1; y++) {
          const chis = (x + y + z) % 3 === 0;
          s.set(x, y, z, chis
            ? `chiseled_bookshelf[facing=${facing},slot_0_occupied=true,slot_1_occupied=false,slot_2_occupied=true,slot_3_occupied=true,slot_4_occupied=false,slot_5_occupied=true]`
            : 'bookshelf');
        }
      }
    }
  }

  /** Concrete bunk bed: fence corner posts + lower bed (y) + trapdoor bunk deck (y+1) + upper bed (y+2). */
  function bunkBed(s, fx, y, fz, dir, color = 'gray') {
    const [dx, dz] = DIR[dir];
    const hx = fx + dx, hz = fz + dz;
    const perp = dx !== 0 ? [0, 1] : [1, 0];
    s.set(fx, y, fz, `${color}_bed[facing=${dir},part=foot,occupied=false]`);
    s.set(hx, y, hz, `${color}_bed[facing=${dir},part=head,occupied=false]`);
    s.set(fx, y + 1, fz, `spruce_trapdoor[facing=${dir},half=top,open=false]`);
    s.set(hx, y + 1, hz, `spruce_trapdoor[facing=${dir},half=top,open=false]`);
    s.set(fx, y + 2, fz, `${color}_bed[facing=${dir},part=foot,occupied=false]`);
    s.set(hx, y + 2, hz, `${color}_bed[facing=${dir},part=head,occupied=false]`);
    const px = fx - dx, pz = fz - dz;
    if (s.get(px, y, pz) === 'air') {
      for (let yy = y; yy <= y + 3; yy++) s.set(px, yy, pz, 'spruce_fence');
    }
    const gx = fx + perp[0], gz = fz + perp[1];
    if (s.get(gx, y + 2, gz) === 'air') {
      const gf = perp[0] > 0 ? 'east' : 'south';
      s.set(gx, y + 2, gz, `spruce_trapdoor[facing=${gf},half=bottom,open=true]`);
    }
  }

  /** Framed industrial doorway cutting through a thick wall (depth blocks along normal). */
  function portal(s, x0, y0, z0, w, h, axis, depth = 1, frame = TA) {
    for (let d = 0; d < depth; d++) {
      for (let i = 0; i < w; i++) {
        for (let y = y0; y < y0 + h; y++) {
          const x = axis === 'x' ? x0 + i : x0 + d;
          const z = axis === 'x' ? z0 + d : z0 + i;
          s.set(x, y, z, 'air');
        }
      }
      if (d === 0 || d === depth - 1) {
        for (let y = y0; y < y0 + h; y++) {
          for (const i of [-1, w]) {
            s.set(axis === 'x' ? x0 + i : x0 + d, y, axis === 'x' ? z0 + d : z0 + i, frame);
          }
        }
        for (let i = -1; i <= w; i++) {
          s.set(axis === 'x' ? x0 + i : x0 + d, y0 + h, axis === 'x' ? z0 + d : z0 + i, PA);
        }
      }
    }
  }

  /** Industrial rail + deepslate slab conveyor belt along X (zero magenta terracotta). */
  function railBeltX(s, x0, x1, z) {
    const a = Math.min(x0, x1), b = Math.max(x0, x1);
    for (let x = a; x <= b; x++) {
      s.set(x, 1, z, x % 3 === 0 ? 'hopper[facing=down,enabled=true]' : TRIM);
      s.set(x, 2, z, x % 6 === 0 ? 'powered_rail[powered=true,shape=east_west]'
        : x % 6 === 3 ? 'detector_rail[powered=false,shape=east_west]'
        : 'rail[shape=east_west]');
      s.set(x, 1, z - 1, x % 4 === 0 ? TA : 'deepslate_brick_slab[type=top]');
      s.set(x, 1, z + 1, x % 4 === 0 ? TA : 'deepslate_brick_slab[type=top]');
    }
  }

  /** Industrial rail + deepslate slab conveyor belt along Z. */
  function railBeltZ(s, z0, z1, x) {
    const a = Math.min(z0, z1), b = Math.max(z0, z1);
    for (let z = a; z <= b; z++) {
      s.set(x, 1, z, z % 3 === 0 ? 'hopper[facing=down,enabled=true]' : TRIM);
      s.set(x, 2, z, 'rail[shape=north_south]');
      s.set(x - 1, 1, z, z % 4 === 0 ? TA : 'deepslate_brick_slab[type=top]');
      s.set(x + 1, 1, z, z % 4 === 0 ? TA : 'deepslate_brick_slab[type=top]');
    }
  }

  /** Articulated robotic arm beside a belt (sz: +1 south side, -1 north side). */
  function robotArm(s, x, z, sz) {
    s.set(x, 1, z, 'piston[facing=up,extended=false]');
    s.set(x, 2, z, 'polished_deepslate_wall');
    s.set(x, 3, z, TA);
    s.set(x, 3, z - sz, ROD(sz > 0 ? 'north' : 'south'));
    s.set(x, 3, z - 2 * sz, 'grindstone[face=ceiling,facing=east]');
  }

  /** Heavy hydraulic press straddling a belt at (x, z). */
  function hydraulicPress(s, x, z) {
    for (const dz of [-2, 2]) {
      for (let y = 1; y <= 5; y++) s.set(x, y, z + dz, y === 1 || y === 5 ? TRIM : TA);
    }
    for (let dz = -2; dz <= 2; dz++) s.set(x, 5, z + dz, PA);
    s.set(x, 4, z, 'sticky_piston[facing=down,extended=false]');
    s.set(x, 3, z, 'iron_block');
    s.set(x, 2, z, 'anvil[facing=east]');
    s.set(x, 3, z - 3, 'lever[face=wall,facing=north,powered=true]');
  }

  /** Inspection gate straddling a belt at (x, z). */
  function inspectGate(s, x, z) {
    for (const dz of [-2, 2]) {
      for (let y = 1; y <= 4; y++) s.set(x, y, z + dz, y === 4 ? PA : 'polished_deepslate_wall');
    }
    for (let dz = -1; dz <= 1; dz++) s.set(x, 4, z + dz, TRIM);
    s.set(x, 3, z, 'observer[facing=down,powered=false]');
    s.set(x, 5, z, 'redstone_lamp[lit=true]');
    s.set(x, 5, z - 1, 'lever[face=wall,facing=north,powered=true]');
    s.set(x, 4, z - 2, 'target[power=0]');
  }

  /** Shape-hugging dark deepslate + tuff perimeter wall round a brass-works footprint. */
  function worksWall(s, W, D, foot, dist, gates) {
    const mask = (x, z) => foot.has(x + ',' + z);
    perimeter(s, W, D, mask, dist, 3, {
      mat: (x, y, z) => (y === 1 ? 'cobbled_deepslate' : y === 3 ? TUFF(x, y, z) : DS(x, y, z)),
      cap: (x, z) => (((x + z) % 7 === 0 && (x * 3 + z * 5) % 2 === 0) ? LANT : (x + z) % 2 === 0 ? 'deepslate_brick_wall' : 'polished_deepslate_slab[type=bottom]'),
    }, (x, z) => gates.some(([gx, gz, rr]) => Math.hypot(x - gx, z - gz) <= rr));
  }

  /** Solid flight of stairs climbing `steps` along `dir` from (x,y,z) with guaranteed 3-block headroom. */
  function solidStair(s, x, y, z, dir, steps, width, stair, support = TRIM) {
    const [dx, dz] = DIR[dir];
    const [sx, sz] = dz !== 0 ? [1, 0] : [0, 1];
    for (let k = 0; k < steps; k++) {
      for (let w = 0; w < width; w++) {
        const xx = x + dx * k + sx * w, zz = z + dz * k + sz * w;
        s.set(xx, y + k, zz, `${stair}[facing=${dir},half=bottom,shape=straight]`);
        if (support) for (let yy = y; yy < y + k; yy++) s.set(xx, yy, zz, support);
        for (let yy = y + k + 1; yy <= y + k + 3; yy++) s.set(xx, yy, zz, 'air');
      }
    }
  }

  // ======================================================================================== 1. FABRICATION SHOP
  function fabrication(seed) {
    // Main high-bay sawtooth manufacturing hall (interior height 10-11), double-height racked parts warehouse (west,
    // height 8), two-storey compact side wing (north: locker room, steel stairwell, drafting room, tool room, foreman
    // office, blueprint archive - each ~5x6, height 4), sealed chimney collar, articulated >=2-block facades.
    const r = rng(seed), W = 68, D = 52, Hh = 30, s = new Struct(W, Hh, D), foot = new Set();
    ground(s, r, W, D, Hh);

    // ---- Main Manufacturing Hall: outer X=14..56 (43 long), Z=20..38 (19 wide); interior X=16..54, Z=22..36 (39x15)
    const X0 = 14, X1 = 56, Z0 = 20, Z1 = 38, TOP = 11;
    for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
      foot.add(x + ',' + z);
      const outer = x === X0 || x === X1 || z === Z0 || z === Z1;
      const inner = x === X0 + 1 || x === X1 - 1 || z === Z0 + 1 || z === Z1 - 1;
      const onWall = outer || inner;
      s.set(x, 0, z, onWall ? 'cobbled_deepslate' : FLOOR_IND(x, z));
      if (!onWall && (z === 28 || z === 29 || x === 34 || x === 35)) s.set(x, 0, z, 'deepslate_tiles');
      for (let y = 1; y <= TOP; y++) {
        if (!onWall) { s.set(x, y, z, 'air'); continue; }
        const onZWall = z === Z0 || z === Z0 + 1 || z === Z1 || z === Z1 - 1;
        const along = onZWall ? x - X0 : z - Z0;
        const len = onZWall ? X1 - X0 : Z1 - Z0;
        const pilaster = along % 6 === 0 || along === len;
        const winZone = !pilaster && (along % 6 >= 2 && along % 6 <= 4) && y >= 3 && y <= 8;
        if (outer) {
          if (y === 1) s.set(x, y, z, 'cobbled_deepslate');
          else if (y === 2) s.set(x, y, z, pilaster ? TRIM : DS(x, y, z));
          else if (y === TOP) s.set(x, y, z, TRIM);
          else if (pilaster) s.set(x, y, z, y === TOP - 1 ? CHIS : DS(x, y, z));
          else if (winZone) s.set(x, y, z, y === 3 ? 'polished_tuff' : 'air');
          else s.set(x, y, z, y === 9 ? TRIM : TUFF(x, y, z));
        } else {
          if (y <= 2) s.set(x, y, z, DS(x, y, z));
          else if (y === TOP) s.set(x, y, z, TRIM);
          else if (winZone) s.set(x, y, z, y === 3 ? TRIM : 'iron_bars');
          else s.set(x, y, z, pilaster ? TRIM : TUFF(x, y, z));
        }
      }
    }
    // External pilasters, stepped bases & corbel cornices on north & south facades
    for (let x = X0; x <= X1; x += 6) {
      for (const [ze, sf] of [[Z0 - 1, 'south'], [Z1 + 1, 'north']]) {
        foot.add(x + ',' + ze);
        s.set(x, 0, ze, 'cobbled_deepslate');
        for (let y = 1; y <= TOP; y++) s.set(x, y, ze, y <= 2 ? 'cobbled_deepslate' : y === TOP ? TRIM : DS(x, y, ze));
        s.set(x, 2, ze + (sf === 'south' ? -1 : 1), `deepslate_brick_stairs[facing=${sf},half=bottom,shape=straight]`);
      }
    }
    for (let x = X0; x <= X1; x++) {
      s.set(x, TOP, Z0 - 1, x % 6 === 0 ? TRIM : 'deepslate_brick_stairs[facing=south,half=top,shape=straight]');
      s.set(x, TOP, Z1 + 1, x % 6 === 0 ? TRIM : 'deepslate_brick_stairs[facing=north,half=top,shape=straight]');
    }
    for (const z of [Z0, Z0 + 6, Z1 - 6, Z1]) {
      foot.add((X1 + 1) + ',' + z);
      s.set(X1 + 1, 0, z, 'cobbled_deepslate');
      for (let y = 1; y <= TOP; y++) s.set(X1 + 1, y, z, y <= 2 ? 'cobbled_deepslate' : y === TOP ? TRIM : DS(X1 + 1, y, z));
    }

    // ---- Sawtooth Industrial Roof (6 bays across X=14..56, 7 blocks per bay, 100% sealed with ZERO gaps)
    const BAY = 7;
    for (let bay = 0; bay < 6; bay++) {
      const bx0 = X0 + bay * BAY;
      // Vertical clerestory face at x = bx0 (y = 11..16): solid glass panes + spruce mullions, solid stone ends
      for (let z = Z0; z <= Z1; z++) {
        const edge = z === Z0 || z === Z0 + 1 || z === Z1 || z === Z1 - 1;
        for (let y = TOP; y <= TOP + 5; y++) {
          if (edge) {
            s.set(bx0, y, z, y === TOP + 5 ? TRIM : DS(bx0, y, z));
          } else if (y === TOP) {
            s.set(bx0, y, z, TRIM);
          } else if (y === TOP + 5) {
            s.set(bx0, y, z, WCU);
          } else if ((z - Z0) % 4 === 0) {
            s.set(bx0, y, z, POST);
          } else {
            s.set(bx0, y, z, 'light_gray_stained_glass');
          }
        }
      }
      // Sloping copper roof from dx=0 (y=17) down to dx=6 (y=11), solid backing underneath every stair!
      for (let dx = 0; dx < BAY; dx++) {
        const x = bx0 + dx;
        const ry = TOP + 6 - dx; // 17..11
        for (let z = Z0; z <= Z1; z++) {
          const edge = z === Z0 || z === Z1;
          const innerEdge = z === Z0 + 1 || z === Z1 - 1;
          if (edge || innerEdge) {
            for (let y = TOP + 1; y < ry; y++) s.set(x, y, z, edge ? DS(x, y, z) : TUFF(x, y, z));
            s.set(x, ry, z, edge ? TRIM : TILE);
            if (edge) s.set(x, ry + 1, z, 'polished_deepslate_slab[type=bottom]');
          } else {
            if (dx > 0) s.set(x, ry - 1, z, dx === BAY - 1 ? TRIM : (H(x, ry, z) < 0.35 ? OCU : TILE));
            s.set(x, ry, z, dx === 0 ? WCU_SLAB('bottom') : dx === BAY - 1 ? TILE : WCU_ST('west'));
            if (dx === BAY - 1) s.set(x, TOP, z, TRIM);
          }
        }
      }
      // Interior timber & steel truss beam across the hall under each clerestory
      if (bay > 0) {
        for (let z = Z0 + 2; z <= Z1 - 2; z++) s.set(bx0, TOP, z, BZ);
        s.set(bx0, TOP - 1, 29, 'iron_chain[axis=y]');
        s.set(bx0, TOP - 2, 29, 'iron_chain[axis=y]');
        hang(s, bx0, TOP - 3, 29, bay % 2 === 0);
      }
    }
    for (let z = Z0; z <= Z1; z++) {
      s.set(X1, TOP + 1, z, TRIM);
      if (z === Z0 || z === Z1) s.set(X1, TOP + 2, z, 'polished_deepslate_slab[type=bottom]');
    }
    // Subtle dark-brass gear reliefs on east gable facade
    for (const [gy, gz] of [[6, 24], [6, 34]]) {
      for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
        s.set(X1, gy + dy, gz + dz, dy === 0 && dz === 0 ? PA : (dy === 0 || dz === 0) ? TA : TRIM);
      }
    }

    // ---- Double-Height Parts Warehouse (West Wing: X=4..15, Z=20..38, interior X=6..13, Z=22..36, height 8)
    const WX0 = 4, WTOP = 9;
    for (let x = WX0; x < X0; x++) for (let z = Z0; z <= Z1; z++) {
      foot.add(x + ',' + z);
      const outer = x === WX0 || z === Z0 || z === Z1;
      const inner = x === WX0 + 1 || z === Z0 + 1 || z === Z1 - 1;
      s.set(x, 0, z, outer || inner ? 'cobbled_deepslate' : FLOOR_IND(x, z));
      for (let y = 1; y <= WTOP; y++) {
        if (!outer && !inner) { s.set(x, y, z, 'air'); continue; }
        const onZ = z === Z0 || z === Z0 + 1 || z === Z1 || z === Z1 - 1;
        const along = onZ ? x - WX0 : z - Z0;
        const pil = along % 5 === 0;
        const win = !pil && (along % 5 >= 2 && along % 5 <= 3) && y >= 3 && y <= 6;
        if (outer) s.set(x, y, z, y === 1 ? 'cobbled_deepslate' : y === WTOP ? TRIM : pil ? DS(x, y, z) : win ? 'air' : TUFF(x, y, z));
        else s.set(x, y, z, y <= 2 ? DS(x, y, z) : y === WTOP ? TRIM : win ? 'iron_bars' : TUFF(x, y, z));
      }
    }
    // Sealed lean-to weathered-copper roof over warehouse rising cleanly into the main hall wall (X=4..13 -> y=10..13)
    for (let x = WX0; x < X0; x++) {
      const k = Math.floor((x - WX0) / 3);
      const ry = WTOP + 1 + k;
      for (let z = Z0; z <= Z1; z++) {
        const edge = z === Z0 || z === Z1;
        const innerE = z === Z0 + 1 || z === Z1 - 1;
        if (edge || innerE) {
          for (let y = WTOP; y < ry; y++) s.set(x, y, z, edge ? DS(x, y, z) : TUFF(x, y, z));
          s.set(x, ry, z, edge ? TRIM : TILE);
          if (edge) s.set(x, ry + 1, z, 'polished_deepslate_slab[type=bottom]');
        } else {
          s.set(x, ry - 1, z, TILE);
          s.set(x, ry, z, (x - WX0) % 3 === 0 ? WCU_ST('east') : WCU);
        }
      }
    }
    for (let z = Z0; z <= Z1; z++) for (let y = WTOP; y <= TOP + 5; y++) {
      s.set(X0, y, z, DS(X0, y, z));
      if (z > Z0 && z < Z1 && y <= TOP) s.set(X0 + 1, y, z, TUFF(X0 + 1, y, z));
    }

    // ---- Two-Storey Compact North Wing (flush against chimney on west X=16..48, Z=11..20 -> ZERO dead alley!)
    const NX0 = 16, NX1 = 48, NZ0 = 11, NZ1 = 20;
    for (let x = NX0; x <= NX1; x++) for (let z = NZ0; z < NZ1; z++) {
      foot.add(x + ',' + z);
      const outer = x === NX0 || x === NX1 || z === NZ0;
      const inner = x === NX0 + 1 || x === NX1 - 1 || z === NZ0 + 1;
      s.set(x, 0, z, outer || inner ? 'cobbled_deepslate' : 'spruce_planks');
      for (let y = 1; y <= 10; y++) {
        if (outer) {
          const onZ = z === NZ0;
          const along = onZ ? x - NX0 : z - NZ0;
          const pil = along % 8 === 0 || x === NX0 || x === NX1;
          const win1 = !pil && (along % 8 >= 2 && along % 8 <= 5) && (y === 2 || y === 3);
          const win2 = !pil && (along % 8 >= 2 && along % 8 <= 5) && (y === 7 || y === 8);
          s.set(x, y, z, y === 1 ? 'cobbled_deepslate' : y === 5 || y === 10 ? TRIM : pil ? DS(x, y, z) : (win1 || win2) ? 'air' : TUFF(x, y, z));
        } else if (inner) {
          const onZ = z === NZ0 + 1;
          const along = onZ ? x - NX0 : z - NZ0;
          const pil = along % 8 === 0 || x === NX0 + 1 || x === NX1 - 1;
          const win1 = !pil && (along % 8 >= 2 && along % 8 <= 5) && (y === 2 || y === 3);
          const win2 = !pil && (along % 8 >= 2 && along % 8 <= 5) && (y === 7 || y === 8);
          s.set(x, y, z, y === 5 || y === 10 ? TRIM : (win1 || win2) ? 'iron_bars' : DS(x, y, z));
        } else {
          s.set(x, y, z, y === 5 ? 'spruce_planks' : y === 10 ? TILE : 'air');
        }
      }
      const step = z <= NZ0 + 2 ? 0 : z <= NZ0 + 5 ? 1 : 2;
      const ry = 10 + step;
      if (outer) {
        s.set(x, 10, z, TRIM);
        s.set(x, 11, z, 'polished_deepslate_slab[type=bottom]');
      } else {
        for (let y = 10; y < ry; y++) s.set(x, y, z, TILE);
        s.set(x, ry, z, (z === NZ0 + 3 || z === NZ0 + 6) ? WCU_ST('south') : WCU);
      }
    }
    for (const x of [NX0, NX1]) {
      for (let z = NZ0; z < NZ1; z++) {
        const step = z <= NZ0 + 2 ? 0 : z <= NZ0 + 5 ? 1 : 2;
        for (let y = 10; y <= 10 + step; y++) s.set(x, y, z, DS(x, y, z));
        s.set(x, 11 + step, z, 'polished_deepslate_slab[type=bottom]');
      }
    }

    // ---- Integrated Industrial Chimney (tightly welded into NW junction of hall, warehouse & north wing: X=12..15, Z=18..21)
    for (let y = 1; y <= 26; y++) {
      const narrow = y >= 19;
      const cx0 = 12, cx1 = narrow ? 14 : 15;
      const cz0 = 18, cz1 = narrow ? 20 : 21;
      for (let x = cx0; x <= cx1; x++) for (let z = cz0; z <= cz1; z++) {
        foot.add(x + ',' + z);
        const hollow = narrow && x === 13 && z === 19 && y >= 22;
        if (hollow) s.set(x, y, z, y === 25 ? 'campfire[lit=true,facing=north,signal_fire=true]' : 'air');
        else if (y === 24 || y === 18) s.set(x, y, z, PA);
        else if (y === 26) s.set(x, y, z, (x === 13 && z === 19) ? 'air' : 'deepslate_brick_wall');
        else s.set(x, y, z, DS(x, y, z));
      }
    }
    // Sealed flashing collar around chimney roof penetration
    for (let x = 11; x <= 16; x++) for (let z = 17; z <= 22; z++) {
      if (x >= 12 && x <= 15 && z >= 18 && z <= 21) continue;
      for (let y = 11; y <= 14; y++) {
        if (x >= WX0 && z >= Z0) s.set(x, y, z, y === 14 ? 'polished_deepslate_slab[type=bottom]' : TRIM);
      }
    }

    // Solid interior room partitions in north wing (4 compact rooms on Ground + 3 upper rooms & open steel stairwell)
    //   Room A (X=18..25, Z=13..19): Locker Room (1F) / Foreman Office (2F)
    //   Room B (X=27..32, Z=13..19): Open Steel Stairwell (y=1..9)
    //   Room C (X=34..39, Z=13..19): Drafting Room (1F) / Blueprint Archive (2F)
    //   Room D (X=41..46, Z=13..19): QC Tool Store (1F) / Engineer's Study (2F)
    for (const px of [26, 33, 40]) {
      for (let z = NZ0 + 2; z < NZ1; z++) for (let y = 1; y <= 9; y++) {
        if (y === 5) continue;
        s.set(px, y, z, y === 1 ? TRIM : TUFF(px, y, z));
      }
    }
    for (let x = 27; x <= 32; x++) for (let z = 13; z <= 19; z++) s.set(x, 5, z, 'air');
    for (let x = 27; x <= 32; x++) for (let z = 17; z <= 19; z++) s.set(x, 5, z, 'polished_deepslate');
    for (let x = 31; x <= 32; x++) for (let z = 13; z <= 16; z++) s.set(x, 5, z, 'polished_deepslate');
    solidStair(s, 27, 1, 14, 'east', 5, 2, 'deepslate_tile_stairs', TRIM);
    for (let x = 27; x <= 30; x++) s.set(x, 6, 16, 'iron_bars');
    s.set(27, 6, 14, 'iron_bars'); s.set(27, 6, 15, 'iron_bars');
    hang(s, 29, 9, 16, false);

    // ---- All Doorways Connecting Main Hall <-> Warehouse <-> North Wing (100% Survival Connectivity!)
    portal(s, 33, 1, Z1 - 1, 4, 5, 'x', 2, TA);   // Main South Entrance
    portal(s, X1 - 1, 1, 27, 5, 5, 'z', 2, TA);   // East Loading Doors
    portal(s, X0, 1, 27, 3, 4, 'z', 2, TA);       // Hall <-> Warehouse Ground
    portal(s, X0, 5, 23, 2, 3, 'z', 2, TA);       // Hall <-> Warehouse Mezzanine
    portal(s, 22, 1, Z0, 2, 3, 'x', 2, TA);       // Hall <-> Locker Room
    portal(s, 29, 1, Z0, 2, 3, 'x', 2, TA);       // Hall <-> Steel Stairwell
    portal(s, 36, 1, Z0, 2, 3, 'x', 2, TA);       // Hall <-> Drafting Room
    portal(s, 43, 1, Z0, 2, 3, 'x', 2, TA);       // Hall <-> QC Tool Store
    for (const px of [26, 33, 40]) portal(s, px, 1, 17, 2, 3, 'z', 1, TRIM);
    for (const px of [26, 33, 40]) portal(s, px, 6, 17, 2, 3, 'z', 1, TRIM);
    portal(s, 29, 6, Z0, 2, 3, 'x', 2, TA);       // Stairwell Upper Landing -> Main Hall Catwalk
    // Foreman Office & Archive interior glass viewing windows overlooking the main hall
    for (const x of [21, 22, 23, 24, 35, 36, 37, 38, 42, 43, 44]) {
      s.set(x, 7, Z0, 'light_gray_stained_glass'); s.set(x, 8, Z0, 'light_gray_stained_glass');
      s.set(x, 7, Z0 + 1, 'air'); s.set(x, 8, Z0 + 1, 'air');
    }

    // ---- Main Hall Overhead Inspection Catwalk along North Wall (Z=22..23, X=16..53, floor y=5)
    for (let x = 16; x <= 53; x++) {
      s.set(x, 5, 22, 'polished_deepslate');
      s.set(x, 5, 23, 'polished_deepslate');
      s.set(x, 6, 23, x % 5 === 0 ? 'polished_deepslate_wall' : 'iron_bars');
      if (x % 6 === 0) s.set(x, 4, 23, 'deepslate_brick_stairs[facing=north,half=top,shape=straight]');
    }
    s.set(16, 5, 23, 'deepslate_tile_stairs[facing=east,half=bottom,shape=straight]');
    s.set(16, 6, 23, 'air');
    s.set(16, 5, 24, 'deepslate_tile_stairs[facing=east,half=bottom,shape=straight]');
    s.set(16, 4, 23, TRIM); s.set(16, 4, 24, TRIM);
    solidStair(s, 48, 1, 22, 'west', 5, 1, 'deepslate_tile_stairs', null);
    for (let x = 44; x <= 48; x++) s.set(x, 5, 22, 'air');

    // ---- Main Manufacturing Hall Interior Furnishings
    railBeltX(s, 19, 50, 26);
    railBeltX(s, 19, 46, 33);
    railBeltZ(s, 27, 32, 46);
    for (const z of [25, 26, 27, 32, 33, 34]) {
      s.set(18, 1, z, z === 26 || z === 33 ? 'dispenser[facing=east,triggered=false]' : 'blast_furnace[facing=east,lit=true]');
      s.set(18, 2, z, z === 26 || z === 33 ? PA : 'hopper[facing=down,enabled=true]');
      if (z === 25 || z === 34) { for (let y = 3; y <= 7; y++) s.set(18, y, z, 'deepslate_brick_wall'); }
    }
    hydraulicPress(s, 28, 26);
    hydraulicPress(s, 37, 33);
    inspectGate(s, 42, 26);
    inspectGate(s, 26, 33);
    for (const [ax, az, sz] of [[22, 29, 1], [33, 29, 1], [23, 30, -1], [31, 30, -1], [41, 30, -1]]) robotArm(s, ax, az, sz);

    // Overhead Chain Gantry Crane with suspended automaton parts
    for (const x of [21, 39]) {
      for (let y = 1; y <= 8; y++) {
        if (y <= 4) s.set(x, y, 22, POST);
        s.set(x, y, 36, y === 8 ? BZ : POST);
      }
      for (let z = 22; z <= 36; z++) s.set(x, 8, z, PA);
    }
    for (let x = 21; x <= 39; x++) s.set(x, 9, 29, BX);
    for (const [cx, blk] of [[25, TA], [30, WCU], [35, 'iron_block']]) {
      for (let y = 6; y <= 8; y++) s.set(cx, y, 29, 'iron_chain[axis=y]');
      s.set(cx, 5, 29, blk);
    }

    // Fabricator's machining bench & south wall workbenches
    s.set(22, 1, 36, 'blast_furnace[facing=north,lit=true]');
    s.set(23, 1, 36, 'blast_furnace[facing=north,lit=true]');
    s.set(24, 1, 36, 'water_cauldron[level=3]');
    s.set(25, 1, 36, 'anvil[facing=east]');
    s.set(26, 1, 36, 'stonecutter[facing=north]');
    s.set(27, 1, 36, 'smithing_table');
    s.set(28, 1, 36, 'crafter[crafting=false,orientation=north_up,triggered=false]');
    s.set(29, 1, 36, 'grindstone[face=floor,facing=north]');
    for (const x of [22, 23]) for (let y = 2; y <= 8; y++) s.set(x, y, 36, 'deepslate_brick_wall');
    for (const x of [39, 40, 41, 42]) {
      s.set(x, 1, 36, 'barrel[facing=north,open=false]');
      if (x % 2 === 0) s.set(x, 2, 36, 'barrel[facing=north,open=false]');
    }
    s.chest(43, 1, 36, 'north', 'brass_works');
    s.set(48, 1, 36, 'spirecraft:junk_block').set(49, 1, 36, 'spirecraft:junk_block').set(49, 2, 36, 'spirecraft:junk_block');

    // Exit brass gantry arch, automaton spawners & mobs (exact match!)
    for (let y = 1; y <= 6; y++) for (const z of [24, 34]) s.set(51, y, z, TA);
    for (let z = 24; z <= 34; z++) s.set(51, 7, z, PA);
    s.set(51, 6, 29, WBULB);
    s.spawner(52, 1, 25, 'spirecraft:stabbot');
    s.spawner(52, 1, 30, 'spirecraft:zapbot');
    s.spawner(49, 1, 35, 'spirecraft:guardbot');
    mob(s, 30, 1, 29, 'fabricator');
    mob(s, 44, 1, 29, 'globe_head');

    // ---- Parts Warehouse Interior: 3-tier barrel/chest shelving, raw material piles & 2nd-floor mezzanine
    for (let x = 11; x <= 13; x++) for (let z = 22; z <= 31; z++) {
      s.set(x, 4, z, 'spruce_planks');
      if (x === 11 && z > 22) s.set(x, 5, z, 'iron_bars');
    }
    solidStair(s, 12, 1, 35, 'north', 4, 2, 'spruce_stairs', 'deepslate_bricks');
    for (let z = 22; z <= 35; z++) {
      const post = z % 3 === 1;
      for (let y = 1; y <= 6; y++) {
        if (post) { s.set(6, y, z, 'deepslate_brick_wall'); s.set(7, y, z, 'spruce_fence'); }
        else if (y === 2 || y === 4 || y === 6) {
          s.set(6, y, z, 'spruce_trapdoor[facing=east,half=bottom,open=false]');
          s.set(7, y, z, 'spruce_trapdoor[facing=east,half=bottom,open=false]');
        } else if (y === 1 || y === 3 || y === 5) {
          s.set(6, y, z, (z + y) % 2 === 0 ? 'barrel[facing=east,open=false]' : (y === 1 ? WCU : OCU));
          if (y === 1 && z % 2 === 0) s.set(7, y, z, 'barrel[facing=east,open=false]');
        }
      }
    }
    s.chest(7, 1, 26, 'east', 'brass_works');
    s.barrel(7, 3, 29, 'east', 'brass_works');
    for (const [x, z, blk] of [[9, 23, WCU], [9, 24, WCU], [9, 25, 'iron_block'], [9, 31, 'iron_block'], [9, 32, OCU]]) {
      s.set(x, 1, z, blk);
      if ((x + z) % 2 === 0) s.set(x, 2, z, blk);
    }
    s.set(9, 2, 23, 'iron_block');
    s.set(9, 9, 28, 'iron_chain[axis=y]'); hang(s, 9, 8, 28, false);
    s.set(9, 9, 33, 'iron_chain[axis=y]'); hang(s, 9, 8, 33, false);

    // ---- Compact Side Rooms Interior Furnishings
    // 1) Locker Room (Ground A: X=18..25, Z=13..19, y=1..4)
    for (const x of [21, 23, 25]) {
      stand(s, x, 1, 14, 0, { head: 'copper_helmet', chest: 'leather_chestplate', boots: 'iron_boots' });
    }
    for (let z = 13; z <= 17; z++) {
      s.set(18, 1, z, 'barrel[facing=east,open=false]');
      s.set(18, 2, z, 'barrel[facing=east,open=false]');
      s.set(19, 2, z, 'iron_trapdoor[facing=east,half=bottom,open=true]');
    }
    s.set(21, 1, 16, 'spruce_slab[type=bottom]').set(22, 1, 16, 'spruce_slab[type=bottom]').set(23, 1, 16, 'spruce_slab[type=bottom]');
    hang(s, 22, 4, 16, false);

    // 2) Drafting Room (Ground C: X=34..39, Z=13..19, y=1..4)
    officeDesk(s, 35, 1, 13, 4, 'south', 'spruce');
    chair(s, 37, 1, 15, 'north', 'spruce');
    s.set(34, 1, 14, 'cartography_table').set(34, 1, 15, 'lectern[facing=east,has_book=false,powered=false]');
    wallFrame(s, 38, 3, 13, 'south', 'filled_map'); // solid north wall above desk (not window bars)
    bookWall(s, 39, 13, 39, 16, 1, 3, 'west');
    s.barrel(39, 1, 19, 'west', 'brass_works_office');
    for (let x = 35; x <= 38; x++) for (let z = 16; z <= 18; z++) if (s.get(x, 1, z) === 'air') s.set(x, 1, z, 'gray_carpet');
    hang(s, 36, 4, 16, false);

    // 3) QC & Tool Store (Ground D: X=41..46, Z=13..19, y=1..4)
    s.set(42, 1, 13, 'smithing_table').set(43, 1, 13, 'stonecutter[facing=south]').set(44, 1, 13, 'anvil[facing=east]').set(45, 1, 13, 'grindstone[face=floor,facing=south]');
    for (let z = 13; z <= 16; z++) { s.set(46, 1, z, 'barrel[facing=west,open=false]'); s.set(46, 2, z, 'barrel[facing=west,open=false]'); }
    s.chest(46, 1, 18, 'west', 'brass_works');
    wallFrame(s, 41, 3, 13, 'south', 'iron_pickaxe'); // solid north wall beside window
    hang(s, 43, 4, 16, false);

    // 4) Foreman's Office (Upper A: X=18..25, Z=13..19, y=6..9)
    officeDesk(s, 20, 6, 14, 4, 'south', 'dark_oak');
    chair(s, 22, 6, 16, 'north', 'dark_oak');
    s.set(18, 6, 13, 'cartography_table');
    bookWall(s, 18, 14, 18, 18, 6, 8, 'east');
    s.set(25, 6, 13, 'barrel[facing=south,open=false]').set(25, 7, 13, 'barrel[facing=south,open=false]');
    s.set(25, 6, 14, 'iron_trapdoor[facing=south,half=bottom,open=true]');
    s.chest(25, 6, 15, 'west', 'brass_works_office');
    for (let x = 20; x <= 24; x++) for (let z = 15; z <= 18; z++) if (s.get(x, 6, z) === 'air') s.set(x, 6, z, 'brown_carpet');
    hang(s, 22, 9, 16, false);

    // 5) Blueprint Archive (Upper C: X=34..39, Z=13..19, y=6..9)
    bookWall(s, 35, 13, 39, 13, 6, 8, 'south');
    s.set(34, 6, 14, 'cartography_table').set(34, 6, 15, 'lectern[facing=east,has_book=false,powered=false]');
    s.set(37, 6, 14, 'ladder[facing=south]').set(37, 7, 14, 'ladder[facing=south]');
    s.barrel(39, 6, 15, 'west', 'brass_works_office');
    s.set(39, 6, 16, 'barrel[facing=west,open=false]').set(39, 7, 16, 'barrel[facing=west,open=false]');
    hang(s, 36, 9, 16, false);

    // 6) Upper Engineer's Study (Upper D: X=41..46, Z=13..19, y=6..9)
    officeDesk(s, 42, 6, 13, 3, 'south', 'spruce');
    chair(s, 43, 6, 15, 'north', 'spruce');
    s.set(46, 6, 13, 'bookshelf').set(46, 7, 13, 'bookshelf').set(46, 6, 14, 'barrel[facing=west,open=false]');
    s.chest(46, 6, 16, 'west', 'brass_works_office');
    hang(s, 43, 9, 16, false);

    // ---- Yard Roads, Crates, Target Range & Shape-Hugging Perimeter Wall
    for (let x = 32; x <= 37; x++) for (let z = Z1 + 1; z < D; z++) s.set(x, 0, z, H(x, 0, z) < 0.5 ? 'dirt_path' : 'gravel');
    for (let x = X1 + 1; x < W; x++) for (let z = 26; z <= 32; z++) s.set(x, 0, z, 'gravel');
    for (const [tx, tz] of [[60, 22], [62, 24], [61, 35]]) s.set(tx, 1, tz, 'spruce_fence').set(tx, 2, tz, 'target[power=0]');
    for (const [bx, bz] of [[24, 41], [25, 41], [24, 42]]) s.set(bx, 1, bz, 'barrel[facing=up,open=false]');
    s.set(24, 2, 41, 'barrel[facing=up,open=false]');
    worksWall(s, W, D, foot, 4, [[34.5, Z1 + 4, 3.4], [X1 + 4, 29, 3.4]]);
    return s.save('brass_works/fabrication_' + seed);
  }

  // ======================================================================================== 2. TURRET BASTION
  function turretBastion(seed) {
    // Unified multi-storey cylindrical deepslate bastion (R_OUT=13.5):
    // - Ground floor (height 5, y=1..5): 2-block-thick curved outer wall with arrow-slit windows, radial inner ring
    //   corridor partitioning 2 curved wedge barracks (west & east), 1 fortified ammo depot (north), and 1 south gate
    //   guard hall around a central circular stairwell with a 3x3 solid spiral staircase.
    // - Mid level (y=6..10): walkable crenellated deepslate battlement ring around the upper turret drum.
    // - Top domed turret platform (floor y=10, interior height 8-9 under oxidized copper dome): completely sealed at
    //   its base by a deepslate parapet ring, with framed firing embrasures, reload gear, Turret Operator & Living Shields.
    const r = rng(seed), N = 39, C = 19, Hh = 26, s = new Struct(N, Hh, N);
    ground(s, r, N, N, Hh);

    const R_OUT = 13.5, R_IN = 11.4;
    const R_TUR = 8.8, R_TUR_IN = 7.0;

    // ---- Ground Apron & South Causeway
    for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) {
      const d = Math.hypot(x - C, z - C);
      if (d <= R_OUT + 3.2) s.set(x, 0, z, d > R_OUT + 0.5 ? (H(x, 0, z) < 0.6 ? 'gravel' : 'cobbled_deepslate') : FLOOR_IND(x, z));
    }
    for (let x = C - 2; x <= C + 2; x++) for (let z = C + 13; z < N; z++) s.set(x, 0, z, H(x, 0, z) < 0.5 ? 'gravel' : 'dirt_path');

    // ---- Ground Floor Outer Cylindrical Bastion Wall (y=1..6) + Roof Deck (y=6) + Crenellated Battlement Parapet (y=7..8)
    for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) {
      const dx = x - C, dz = z - C, d = Math.hypot(dx, dz);
      if (d > R_OUT + 0.35) continue;
      const a = Math.atan2(dz, dx);
      const pilAngle = Math.abs(Math.sin(a * 4)) < 0.14;
      const slitAngle = Math.abs(Math.cos(a * 4)) < 0.13 && !(dz > 6 && Math.abs(dx) <= 3);
      if (d > R_IN) {
        for (let y = 1; y <= 6; y++) {
          if (y === 1) s.set(x, y, z, 'cobbled_deepslate');
          else if (y === 6) s.set(x, y, z, TRIM);
          else if (slitAngle && y >= 2 && y <= 4) s.set(x, y, z, d > R_OUT - 1.1 ? 'iron_bars' : 'air');
          else s.set(x, y, z, pilAngle && y === 5 ? CHIS : DS(x, y, z));
        }
        if (d > R_OUT - 1.05) {
          s.set(x, 7, z, DS(x, 7, z));
          s.set(x, 8, z, (x + z) % 2 === 0 ? 'deepslate_brick_wall' : 'polished_deepslate_slab[type=bottom]');
        } else {
          s.set(x, 7, z, 'air');
        }
      } else {
        s.set(x, 0, z, d > 5.8 ? (Math.abs(dx) > Math.abs(dz) ? 'spruce_planks' : FLOOR_IND(x, z)) : 'polished_deepslate');
        for (let y = 1; y <= 5; y++) s.set(x, y, z, 'air');
        s.set(x, 6, z, d > R_TUR ? TILE : 'polished_deepslate');
      }
    }
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      const bx = Math.round(C + Math.cos(a) * (R_OUT + 0.9)), bz = Math.round(C + Math.sin(a) * (R_OUT + 0.9));
      if (bz > C + 11 && Math.abs(bx - C) <= 3) continue;
      s.set(bx, 0, bz, 'cobbled_deepslate');
      for (let y = 1; y <= 6; y++) s.set(bx, y, bz, y <= 2 ? 'cobbled_deepslate' : y === 6 ? TRIM : DS(bx, y, bz));
      s.set(bx, 7, bz, 'deepslate_brick_wall');
    }

    // ---- Ground Floor Radial Partitions (4 compact wedge sectors around central stairwell!)
    for (let x = C - 12; x <= C + 12; x++) for (let z = C - 12; z <= C + 12; z++) {
      const dx = x - C, dz = z - C, d = Math.hypot(dx, dz);
      if (d < 6.0 || d > R_IN + 0.2) continue;
      if (Math.abs(Math.abs(dx) - Math.abs(dz)) <= 0.6) {
        for (let y = 1; y <= 5; y++) s.set(x, y, z, y === 1 || y === 5 ? TRIM : TUFF(x, y, z));
      }
    }
    for (let x = C - 7; x <= C + 7; x++) for (let z = C - 7; z <= C + 7; z++) {
      const dx = x - C, dz = z - C, d = Math.hypot(dx, dz);
      if (d < 5.5 || d > 6.5) continue;
      if (dz > 2 && Math.abs(dx) < Math.abs(dz)) continue;
      for (let y = 1; y <= 5; y++) s.set(x, y, z, y === 1 || y === 5 ? TRIM : TUFF(x, y, z));
    }
    portal(s, C - 7, 1, C - 1, 3, 3, 'z', 2, TA); // West barracks door
    portal(s, C + 6, 1, C - 1, 3, 3, 'z', 2, TA); // East barracks door
    portal(s, C - 1, 1, C - 7, 3, 3, 'x', 2, TA); // North ammo depot door
    for (let x = C - 1; x <= C + 1; x++) s.set(x, 4, C - 6, 'iron_bars');

    // ---- South Gatehouse Portal (cutting through outer wall Z=30..34, X=17..21)
    for (let x = C - 2; x <= C + 2; x++) for (let z = C + 11; z <= C + 15; z++) {
      for (let y = 1; y <= 7; y++) {
        const jamb = x === C - 2 || x === C + 2;
        if (z === C + 15 && !jamb) continue;
        if (jamb) s.set(x, y, z, y === 7 ? PA : y <= 2 ? 'cobbled_deepslate' : DS(x, y, z));
        else if (y <= 3) s.set(x, y, z, 'air');
        else if (y === 4) s.set(x, y, z, z === C + 13 ? 'iron_bars' : PA);
        else if (y === 5 || y === 6) s.set(x, y, z, DS(x, y, z));
        else s.set(x, y, z, 'polished_deepslate_slab[type=bottom]');
      }
      s.set(x, 0, z, 'polished_deepslate');
    }

    // ---- Upper Cylindrical Turret Drum (y=6..13, R=7.0..8.8, floor at y=10)
    for (let x = C - 10; x <= C + 10; x++) for (let z = C - 10; z <= C + 10; z++) {
      const dx = x - C, dz = z - C, d = Math.hypot(dx, dz);
      if (d > R_TUR + 0.35) continue;
      const a = Math.atan2(dz, dx);
      const pil = Math.abs(Math.sin(a * 4)) < 0.14;
      if (d > R_TUR_IN) {
        for (let y = 7; y <= 13; y++) {
          const midSlit = y === 8 && Math.abs(Math.cos(a * 4)) < 0.14 && !(dz > 5 && Math.abs(dx) <= 2);
          s.set(x, y, z, y === 10 || y === 13 ? TRIM : midSlit ? 'iron_bars' : pil ? DS(x, y, z) : TUFF(x, y, z));
        }
      } else {
        for (let y = 7; y <= 13; y++) s.set(x, y, z, y === 10 ? FLOOR_IND(x, z) : 'air');
      }
    }
    // Mid-level rampart doorway cleanly punching all the way out onto outer battlement deck (Z=26..29, depth=4!)
    portal(s, C - 1, 7, C + 6, 3, 3, 'x', 4, TA);
    for (const [lx, lz] of [[C - 5, C], [C + 5, C], [C, C - 5]]) {
      s.set(lx, 7, lz, 'barrel[facing=up,open=false]');
      s.set(lx, 8, lz, LANT);
    }

    // ---- Deepslate Parapet Ring Sealing Dome Base Completely (y=12..15, r=8.0..9.4)
    for (let x = C - 10; x <= C + 10; x++) for (let z = C - 10; z <= C + 10; z++) {
      const d = Math.hypot(x - C, z - C);
      if (d >= 7.8 && d <= 9.4) {
        if (d > 8.4) s.set(x, 12, z, DS(x, 12, z));
        s.set(x, 13, z, TRIM);
        s.set(x, 14, z, DS(x, 14, z));
        if (d > 8.3) s.set(x, 15, z, (x + z) % 2 === 0 ? 'deepslate_brick_wall' : 'polished_deepslate_slab[type=bottom]');
      }
    }

    // ---- Oxidized Copper Dome (proudly rising above the deepslate parapet, gap-free 6-connected shell, y=13..21)
    const DOME_R = 8.0, DOME_Y0 = 13.0, RY_SCALE = 0.94;
    const inDome = (x, y, z) => Math.hypot(x - C, (y - DOME_Y0) * RY_SCALE, z - C) <= DOME_R + 0.3;
    for (let x = C - 9; x <= C + 9; x++) for (let z = C - 9; z <= C + 9; z++) {
      for (let y = 13; y <= 22; y++) {
        if (!inDome(x, y, z)) continue;
        const shell = !inDome(x + 1, y, z) || !inDome(x - 1, y, z) || !inDome(x, y + 1, z) || !inDome(x, y - 1, z) || !inDome(x, y, z + 1) || !inDome(x, y, z - 1);
        if (shell) {
          const a = Math.atan2(z - C, x - C);
          const rib = Math.abs(Math.sin(a * 4)) < 0.14;
          s.set(x, y, z, y === 13 ? TRIM : rib ? TRIM : (H(x, y, z) < 0.32 ? WCU : OCU));
        } else {
          s.set(x, y, z, 'air');
        }
      }
    }
    // Crown cupola & lightning rod on dome apex (y=21..24)
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      s.set(C + dx, 21, C + dz, Math.abs(dx) + Math.abs(dz) <= 1 ? TRIM : OCU_SLAB('bottom'));
    }
    s.set(C, 22, C, PA).set(C, 23, C, TA).set(C, 24, C, ROD('up'));
    s.set(C, 19, C, 'iron_chain[axis=y]').set(C, 18, C, 'iron_chain[axis=y]').set(C, 17, C, 'iron_chain[axis=y]');
    hang(s, C, 16, C, false);

    // ---- Firing Embrasures (炮口射槽) on Top Turret Platform
    for (let x = C - 2; x <= C + 2; x++) {
      for (let z = C + 6; z <= C + 9; z++) {
        s.set(x, 11, z, TRIM);
        s.set(x, 12, z, (x === C - 2 || x === C + 2) ? 'iron_bars' : 'air');
        s.set(x, 13, z, (x === C - 2 || x === C + 2) ? 'iron_bars' : 'air');
      }
    }
    for (const sx of [C - 8, C - 7, C + 7, C + 8]) {
      s.set(sx, 12, C, 'iron_bars'); s.set(sx, 13, C, 'iron_bars');
    }

    // ---- Central Circular Stairwell & 3x3 Solid Spiral Staircase (y=0 -> y=6 -> y=10)
    for (let x = C - 4; x <= C + 4; x++) for (let z = C - 4; z <= C + 4; z++) {
      const d = Math.hypot(x - C, z - C);
      if (d > 3.65) continue;
      if (Math.abs(x - C) <= 1 && Math.abs(z - C) <= 1) {
        for (let y = 1; y <= 10; y++) s.set(x, y, z, (x === C && z === C) ? TRIM : 'air');
      } else if (d > 2.0) {
        for (let y = 1; y <= 10; y++) s.set(x, y, z, y === 6 || y === 10 ? TRIM : DS(x, y, z));
      }
    }
    const RING = [[0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0], [1, 1]];
    for (let k = 0; k <= 19; k++) {
      const [dx, dz] = RING[k % 8];
      const yStep = Math.floor(k / 2) + 1;
      const topHalf = k % 2 === 1;
      s.set(C + dx, yStep, C + dz, topHalf ? 'polished_deepslate_slab[type=top]' : 'polished_deepslate_slab[type=bottom]');
      for (let yy = yStep + 1; yy <= Math.min(yStep + 3, 12); yy++) s.set(C + dx, yy, C + dz, 'air');
    }
    // Ground floor stairwell entrance (South)
    for (let z = C + 2; z <= C + 4; z++) for (let y = 1; y <= 3; y++) s.set(C, y, z, 'air');
    s.set(C - 1, 1, C + 3, TA).set(C - 1, 2, C + 3, TA).set(C + 1, 1, C + 3, TA).set(C + 1, 2, C + 3, TA).set(C, 4, C + 3, PA);
    // Mid-level stairwell exit onto rampart drum (West at y=7..9)
    for (let x = C - 4; x <= C - 2; x++) for (let y = 7; y <= 9; y++) { s.set(x, y, C - 1, 'air'); s.set(x, y, C, 'air'); }
    // Top-level stairwell safety railing
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
      if (Math.abs(dx) === 2 || Math.abs(dz) === 2) {
        if (dx === -2 && (dz === -1 || dz === 0)) continue;
        s.set(C + dx, 11, C + dz, 'iron_bars');
      }
    }
    s.set(C, 11, C, PA).set(C, 12, C, LANT);

    // ---- Ground Floor Furnishings
    // 1) South Guard Entry Hall: weapon/shield racks + Living Shields x2
    stand(s, C - 3, 1, C + 9, 270, { head: 'iron_helmet', chest: 'iron_chestplate', offhand: 'shield' });
    stand(s, C + 3, 1, C + 9, 90, { head: 'iron_helmet', chest: 'iron_chestplate', offhand: 'shield' });
    s.set(C - 4, 1, C + 10, 'barrel[facing=up,open=false]').set(C + 4, 1, C + 10, 'barrel[facing=up,open=false]');
    hang(s, C, 5, C + 9, false);
    mob(s, C - 1, 1, C + 10, 'living_shield');
    mob(s, C + 1, 1, C + 10, 'living_shield');

    // 2) West Curved Wedge Barracks: 2 bunk beds, personal barrels, wooden bench, weapon/shield rack
    bunkBed(s, 10, 1, 16, 'west', 'gray');
    bunkBed(s, 10, 1, 22, 'west', 'brown');
    s.set(11, 1, 17, 'barrel[facing=east,open=false]').set(11, 1, 21, 'barrel[facing=east,open=false]');
    s.set(10, 1, 19, 'spruce_slab[type=bottom]').set(9, 1, 19, 'spruce_slab[type=bottom]');
    stand(s, 9, 1, 18, 270, { chest: 'chainmail_chestplate', offhand: 'shield' });
    // Mount shield item frame cleanly on the solid inner door jamb (x=12 is solid TA, x=11 is air facing west!)
    wallFrame(s, 11, 2, 17, 'west', 'shield');
    hang(s, 10, 5, 19, false);

    // 3) East Curved Wedge Barracks: 2 bunk beds, personal barrels, table, weapon/shield rack + loot barrel
    bunkBed(s, 28, 1, 16, 'east', 'gray');
    bunkBed(s, 28, 1, 22, 'east', 'brown');
    s.set(27, 1, 17, 'barrel[facing=west,open=false]');
    s.barrel(27, 1, 21, 'west', 'bastion_magazine');
    s.set(28, 1, 19, 'spruce_fence').set(28, 2, 19, 'spruce_trapdoor[facing=west,half=bottom,open=false]').set(28, 3, 19, 'candle[candles=2,lit=true]');
    s.set(29, 1, 19, 'spruce_stairs[facing=west,half=bottom,shape=straight]');
    stand(s, 29, 1, 18, 90, { chest: 'chainmail_chestplate', offhand: 'shield' });
    // Mount crossbow item frame cleanly on the solid inner door jamb (x=26 is solid TA, x=27 is air facing east!)
    wallFrame(s, 27, 2, 17, 'east', 'crossbow');
    hang(s, 28, 5, 19, false);

    // 4) North Curved Ammunition Depot & Reload Room: stacked barrels, dark-wood powder crates, grindstones, lever console, Globe Head
    for (const [bx, bz] of [[16, 9], [17, 9], [18, 9], [20, 9], [21, 9], [22, 9]]) {
      s.set(bx, 1, bz, bx % 2 === 0 ? 'barrel[facing=south,open=false]' : 'dark_oak_planks');
      if (bx === 16 || bx === 22) s.set(bx, 2, bz, 'barrel[facing=up,open=false]');
      else if (bx === 17 || bx === 21) s.set(bx, 2, bz, 'dark_oak_trapdoor[facing=south,half=bottom,open=false]');
    }
    s.chest(19, 1, 9, 'south', 'bastion_magazine');
    s.set(15, 1, 11, 'grindstone[face=floor,facing=east]').set(15, 1, 12, 'anvil[facing=north]');
    s.set(23, 1, 11, 'smithing_table').set(23, 1, 12, 'crafter[crafting=false,orientation=west_up,triggered=false]');
    s.set(19, 1, 11, TRIM).set(19, 2, 11, 'lever[face=floor,facing=north,powered=false]');
    hang(s, 19, 5, 10, false);
    mob(s, 19, 1, 10, 'globe_head');

    // ---- Top Domed Turret Platform Furnishings (y=11..14)
    s.set(C - 2, 11, C + 5, 'grindstone[face=floor,facing=north]');
    s.set(C + 2, 11, C + 5, 'grindstone[face=floor,facing=north]');
    s.set(C - 1, 11, C + 5, TRIM).set(C - 1, 12, C + 5, 'lever[face=floor,facing=south,powered=true]');
    s.set(C + 1, 11, C + 5, TRIM).set(C + 1, 12, C + 5, 'lever[face=floor,facing=south,powered=false]');
    s.set(C, 11, C + 5, 'polished_deepslate_slab[type=bottom]');
    for (const [ax, az] of [[C - 5, C - 3], [C - 5, C - 2], [C + 5, C - 3], [C + 5, C - 2], [C + 5, C + 2]]) {
      s.set(ax, 11, az, 'barrel[facing=up,open=false]');
      if (az === C - 3) s.set(ax, 12, az, 'barrel[facing=up,open=false]');
    }
    s.set(C + 4, 11, C - 4, 'dark_oak_planks').set(C + 4, 12, C - 4, 'dark_oak_trapdoor[facing=west,half=bottom,open=false]');
    s.chest(C - 4, 11, C - 4, 'south', 'bastion_magazine');
    mob(s, C, 11, C + 4, 'turret_operator');
    mob(s, C + 3, 11, C + 2, 'living_shield');

    // ---- Exterior Target Dummies & Perimeter Lantern Posts
    for (const [tx, tz] of [[8, 30], [30, 30], [11, 34]]) s.set(tx, 1, tz, 'spruce_fence').set(tx, 2, tz, 'target[power=0]');
    for (const [lx, lz] of [[C - 4, C + 15], [C + 4, C + 15]]) {
      s.set(lx, 1, lz, 'deepslate_brick_wall').set(lx, 2, lz, 'deepslate_brick_wall').set(lx, 3, lz, LANT);
    }
    return s.save('brass_works/turret_bastion_' + seed);
  }

  // ======================================================================================== 3. MECHA HANGAR
  function mechaHangar(seed) {
    // Two cohesive arched high-ceiling deepslate hangars (Front Assembly Bay X=12..35 & Rear Combat Bay X=37..60,
    // Z=16..34, interior ceiling height 11-12) with exterior sloping buttresses, giant iron gate + overhead gantry
    // frame between bays, flanking width-3 2nd-floor inspection catwalks with solid stairs, and 3 compact 5x6
    // (height 4-5) side rooms (unified north Office + Parts Room wing, and south Paint Booth).
    const r = rng(seed), W = 70, D = 50, Hh = 26, s = new Struct(W, Hh, D), foot = new Set();
    ground(s, r, W, D, Hh);

    const HX0 = 12, HX1 = 60, HZ0 = 16, HZ1 = 34, CZ = 25;
    const ARCH = [
      [13, 15], [13, 15], [13, 14], [12, 14], [12, 13],
      [11, 13], [10, 12], [9, 11], [7, 9], [1, 7],
    ];

    // ---- Build Continuous Arched Hangar Shell
    for (let x = HX0; x <= HX1; x++) {
      const rib = (x - HX0) % 6 === 0;
      const bulkhead = x >= 35 && x <= 37;
      const endWall = x <= HX0 + 1 || x >= HX1 - 1;
      for (let z = HZ0; z <= HZ1; z++) {
        foot.add(x + ',' + z);
        const adz = Math.abs(z - CZ);
        const [yIn, yOut] = ARCH[adz];
        const sideOuter = adz === 9;
        const sideInner = adz === 8;
        if (sideOuter || sideInner || endWall || bulkhead) s.set(x, 0, z, 'cobbled_deepslate');
        else if (x >= 38) s.set(x, 0, z, H(x, 0, z) < 0.14 ? 'blackstone' : H(x, 1, z) < 0.08 ? 'cobbled_deepslate' : FLOOR_IND(x, z));
        else s.set(x, 0, z, z === CZ ? 'deepslate_tiles' : FLOOR_IND(x, z));

        for (let y = 1; y <= yOut; y++) {
          if (sideOuter) {
            const win = !rib && !bulkhead && !endWall && ((x - HX0) % 6 >= 2 && (x - HX0) % 6 <= 4) && y >= 3 && y <= 5;
            s.set(x, y, z, y === 1 ? 'cobbled_deepslate' : y === 7 ? TRIM : rib ? DS(x, y, z) : win ? 'air' : TUFF(x, y, z));
          } else if (sideInner && y <= 6) {
            const win = !rib && !bulkhead && !endWall && ((x - HX0) % 6 >= 2 && (x - HX0) % 6 <= 4) && y >= 3 && y <= 5;
            s.set(x, y, z, y <= 2 ? DS(x, y, z) : win ? 'iron_bars' : rib ? TRIM : TUFF(x, y, z));
          } else if (endWall || bulkhead) {
            if (y >= yIn && y <= yOut) {
              s.set(x, y, z, y === yOut ? TRIM : DS(x, y, z));
            } else {
              const lunette = endWall && !bulkhead && adz <= 3 && y >= 8 && y <= 11 && (adz + y <= 12);
              if (lunette) s.set(x, y, z, (x === HX0 || x === HX1) ? 'air' : 'iron_bars');
              else s.set(x, y, z, y === 1 ? 'cobbled_deepslate' : y === 6 ? TRIM : DS(x, y, z));
            }
          } else if (y >= yIn) {
            if (adz === 0 && !rib && y === yOut) s.set(x, y, z, OGRATE);
            else if (adz === 0 && !rib) s.set(x, y, z, 'light_gray_stained_glass');
            else if (rib) s.set(x, y, z, y === yOut ? TRIM : DS(x, y, z));
            else if (y === yOut) {
              const sf = z < CZ ? 'south' : 'north';
              s.set(x, y, z, adz >= 3 && adz <= 8 ? WCU_ST(sf) : (H(x, y, z) < 0.35 ? OCU : WCU));
            } else {
              s.set(x, y, z, TILE);
            }
          } else {
            s.set(x, y, z, 'air');
          }
        }
        if (rib && !endWall && !bulkhead && adz <= 7) s.set(x, yIn - 1, z, adz <= 2 ? TRIM : 'polished_deepslate_slab[type=top]');
      }
      if (rib && x > HX0 + 2 && x < HX1 - 2 && !bulkhead) {
        s.set(x, 11, CZ, 'iron_chain[axis=y]');
        s.set(x, 10, CZ, 'iron_chain[axis=y]');
        hang(s, x, 9, CZ, x >= 38);
      }
    }

    // ---- Exterior Sloping Buttresses (skipping columns covered by north/south compact side rooms for clean roof joints!)
    for (let x = HX0; x <= HX1; x += 6) {
      for (const [sign, sf] of [[-1, 'south'], [1, 'north']]) {
        if (sign < 0 && x >= 18 && x <= 30) continue; // covered by unified North Office + Parts wing
        if (sign > 0 && x >= 24 && x <= 30) continue; // covered by South Paint Booth
        const z1 = (sign < 0 ? HZ0 : HZ1) + sign;
        const z2 = z1 + sign;
        foot.add(x + ',' + z1); foot.add(x + ',' + z2);
        s.set(x, 0, z1, 'cobbled_deepslate'); s.set(x, 0, z2, 'cobbled_deepslate');
        for (let y = 1; y <= 8; y++) s.set(x, y, z1, y <= 2 ? 'cobbled_deepslate' : y === 8 ? `deepslate_brick_stairs[facing=${sf},half=bottom,shape=straight]` : DS(x, y, z1));
        for (let y = 1; y <= 4; y++) s.set(x, y, z2, y <= 2 ? 'cobbled_deepslate' : y === 4 ? `deepslate_brick_stairs[facing=${sf},half=bottom,shape=straight]` : DS(x, y, z2));
      }
    }

    // ---- Giant Iron Gate + External/Internal Overhead Gantry Frame (X=35..37)
    portal(s, 35, 1, 22, 7, 7, 'z', 3, TA);
    for (let z = 22; z <= 28; z++) {
      for (let y = 5; y <= 7; y++) s.set(36, y, z, 'iron_bars');
      if (z === 22 || z === 23 || z === 27 || z === 28) {
        for (let y = 1; y <= 4; y++) s.set(36, y, z, z === 23 || z === 27 ? TRIM : 'iron_bars');
      }
    }
    s.set(36, 1, 24, 'iron_door[facing=east,half=lower,hinge=left,open=false,powered=false]');
    s.set(36, 2, 24, 'iron_door[facing=east,half=upper,hinge=left,open=false,powered=false]');
    s.set(36, 1, 25, 'iron_door[facing=east,half=lower,hinge=right,open=false,powered=false]');
    s.set(36, 2, 25, 'iron_door[facing=east,half=upper,hinge=right,open=false,powered=false]');
    s.set(36, 1, 26, TRIM).set(36, 2, 26, TRIM);
    s.set(36, 3, 24, 'iron_bars').set(36, 3, 25, 'iron_bars').set(36, 3, 26, PA);
    s.set(36, 4, 24, PA).set(36, 4, 25, PA).set(36, 4, 26, PA);
    // Attached directly to solid polished_deepslate jambs (36,2,23) & (36,2,26) to power both iron doors from either side
    s.set(35, 2, 23, 'lever[face=wall,facing=west,powered=false]');
    s.set(35, 2, 26, 'stone_button[face=wall,facing=west,powered=false]');
    s.set(37, 2, 23, 'lever[face=wall,facing=east,powered=false]');
    s.set(37, 2, 26, 'stone_button[face=wall,facing=east,powered=false]');

    // Imposing Gantry Frame rising above the giant iron gate & roofline
    for (const z of [HZ0 - 1, HZ1 + 1]) {
      for (let x = 35; x <= 37; x++) {
        foot.add(x + ',' + z);
        s.set(x, 0, z, 'cobbled_deepslate');
        for (let y = 1; y <= 18; y++) s.set(x, y, z, (x === 36 && y > 4 && y < 17 && y % 2 === 0) ? 'iron_bars' : (y === 18 ? PA : DS(x, y, z)));
      }
    }
    for (let z = HZ0 - 1; z <= HZ1 + 1; z++) {
      s.set(35, 17, z, PA); s.set(37, 17, z, PA);
      s.set(36, 17, z, OGRATE);
      s.set(35, 18, z, 'iron_bars'); s.set(37, 18, z, 'iron_bars');
      if (z === CZ) {
        s.set(36, 19, z, PA); s.set(36, 20, z, ROD('up'));
        s.set(36, 16, z, 'iron_chain[axis=y]');
      }
    }

    // ---- Main West Hangar Entrance
    portal(s, HX0, 1, 23, 5, 6, 'z', 2, TA);
    for (let z = 23; z <= 27; z++) s.set(HX0, 6, z, 'iron_bars');

    // ---- Flanking 2nd-Floor Inspection Catwalks (Width 3: Z=18..20 north & Z=30..32 south, floor y=5)
    for (let x = 14; x <= 58; x++) {
      const inBulkhead = x >= 35 && x <= 37;
      for (const [z0, z1, railZ] of [[18, 20, 20], [30, 32, 30]]) {
        for (let z = z0; z <= z1; z++) {
          s.set(x, 5, z, 'polished_deepslate');
          for (let y = 6; y <= 8; y++) s.set(x, y, z, 'air');
          if (inBulkhead && (z === z0 || z === z1)) s.set(x, 8, z, PA);
          if (!inBulkhead && z === railZ) {
            s.set(x, 6, z, x % 6 === 0 ? 'polished_deepslate_wall' : 'iron_bars');
            if (x % 6 === 0) s.set(x, 4, z, `deepslate_brick_stairs[facing=${railZ === 20 ? 'north' : 'south'},half=top,shape=straight]`);
          }
        }
      }
      if ((x - 14) % 6 === 0 && !inBulkhead) {
        for (let y = 1; y <= 4; y++) { s.set(x, y, 20, 'deepslate_brick_wall'); s.set(x, y, 30, 'deepslate_brick_wall'); }
      }
    }
    for (let x = 56; x <= 58; x++) for (let z = 21; z <= 29; z++) {
      s.set(x, 5, z, 'polished_deepslate');
      if (x === 56) s.set(x, 6, z, z % 4 === 1 ? 'polished_deepslate_wall' : 'iron_bars');
    }
    // Solid Stairs (width 2) climbing from Ground -> Catwalks in BOTH bays
    solidStair(s, 15, 1, 18, 'east', 5, 2, 'deepslate_tile_stairs', TRIM);
    for (let x = 15; x <= 19; x++) for (let z = 18; z <= 19; z++) s.set(x, 5, z, x === 19 ? 'deepslate_tile_stairs[facing=east,half=bottom,shape=straight]' : 'air');
    solidStair(s, 15, 1, 31, 'east', 5, 2, 'deepslate_tile_stairs', TRIM);
    for (let x = 15; x <= 19; x++) for (let z = 31; z <= 32; z++) s.set(x, 5, z, x === 19 ? 'deepslate_tile_stairs[facing=east,half=bottom,shape=straight]' : 'air');
    solidStair(s, 40, 1, 31, 'east', 5, 2, 'deepslate_tile_stairs', TRIM);
    for (let x = 40; x <= 44; x++) for (let z = 31; z <= 32; z++) s.set(x, 5, z, x === 44 ? 'deepslate_tile_stairs[facing=east,half=bottom,shape=straight]' : 'air');

    // Catwalk inspection consoles (levers + redstone lamps!)
    for (const [cx, cz, cf] of [[25, 19, 'south'], [28, 31, 'north'], [46, 19, 'south'], [50, 31, 'north']]) {
      s.set(cx, 6, cz, TRIM);
      s.set(cx + 1, 6, cz, 'redstone_lamp[lit=true]');
      s.set(cx, 7, cz, `lever[face=floor,facing=${cf},powered=true]`);
      s.set(cx - 1, 6, cz, `lectern[facing=${cf},has_book=false,powered=false]`);
    }

    // ---- Front Assembly Bay Interior Furnishings
    for (let z = 20; z <= 30; z++) s.set(26, 11, z, PA);
    for (let y = 7; y <= 10; y++) s.set(26, y, 25, 'iron_chain[axis=y]');
    box(s, 25, 3, 24, 27, 6, 26, (x, y, z) => (y === 6 ? PA : x === 25 && z === 25 && y === 5 ? 'light_blue_stained_glass' : y === 3 ? TRIM : TA));
    for (const z of [24, 26]) { s.set(26, 2, z, 'iron_bars'); s.set(26, 1, z, 'iron_bars'); }
    s.set(26, 4, 23, 'iron_bars').set(26, 4, 27, 'iron_bars');
    for (const sz of [22, 28]) {
      for (let y = 1; y <= 6; y++) { s.set(23, y, sz, POST); s.set(29, y, sz, 'spruce_fence'); }
      for (let x = 24; x <= 29; x++) {
        s.set(x, 3, sz, 'spruce_slab[type=top]');
        s.set(x, 6, sz, 'spruce_slab[type=top]');
        if (x < 29) { s.set(x, 4, sz, 'iron_bars'); s.set(x, 7, sz, 'iron_bars'); }
      }
      for (let y = 1; y <= 6; y++) s.set(23, y, sz + (sz === 22 ? -1 : 1), `ladder[facing=${sz === 22 ? 'north' : 'south'}]`);
    }
    s.set(21, 1, 22, TRIM).set(21, 2, 22, 'lever[face=floor,facing=east,powered=true]');
    s.set(21, 1, 23, 'redstone_lamp[lit=true]').set(21, 2, 23, 'heavy_weighted_pressure_plate[power=0]');
    s.set(31, 1, 19, 'anvil[facing=north]').set(32, 1, 19, 'smithing_table').set(33, 1, 19, 'stonecutter[facing=south]');
    s.set(31, 1, 31, 'grindstone[face=floor,facing=north]').set(32, 1, 31, 'crafter[crafting=false,orientation=north_up,triggered=false]');
    s.chest(33, 1, 31, 'north', 'brass_works');
    for (const [px, pz, blk] of [[18, 28, WCU], [19, 28, OCU], [18, 29, 'iron_block'], [32, 22, 'spirecraft:junk_block'], [32, 28, TA]]) {
      s.set(px, 1, pz, blk);
      if (px === 18 && pz === 28) s.set(px, 2, pz, 'iron_block');
    }
    mob(s, 20, 1, 25, 'globe_head');

    // ---- Rear Combat Bay Interior Furnishings (Mecha Knight Hall & Maintenance Scaffolding!)
    for (const sz of [22, 28]) {
      for (let y = 1; y <= 7; y++) { s.set(49, y, sz, POST); s.set(54, y, sz, 'spruce_fence'); }
      for (let x = 50; x <= 54; x++) {
        s.set(x, 3, sz, 'spruce_slab[type=top]');
        s.set(x, 6, sz, 'spruce_slab[type=top]');
        if (x < 54) s.set(x, 7, sz, 'iron_bars');
      }
      for (let y = 1; y <= 6; y++) s.set(49, y, sz + (sz === 22 ? -1 : 1), `ladder[facing=${sz === 22 ? 'north' : 'south'}]`);
    }
    for (const z of [22, 28]) for (let y = 1; y <= 9; y++) s.set(54, y, z, y === 9 ? PA : TA);
    for (let z = 22; z <= 28; z++) s.set(54, 9, z, PA);
    for (let x = 51; x <= 54; x++) s.set(x, 10, 25, PA);
    for (const [cx, cz] of [[51, 23], [51, 27], [53, 25]]) {
      for (let y = 6; y <= 9; y++) s.set(cx, y, cz, 'iron_chain[axis=y]');
    }
    s.set(47, 1, 21, TRIM).set(47, 2, 21, 'lever[face=floor,facing=east,powered=true]').set(48, 1, 21, 'redstone_lamp[lit=true]');
    s.set(47, 1, 29, 'barrel[facing=up,open=false]').set(48, 1, 29, 'barrel[facing=up,open=false]').set(47, 2, 29, 'barrel[facing=up,open=false]');
    s.chest(54, 1, 25, 'west', 'brass_works');
    for (const [tx, tz] of [[42, 21], [45, 21], [42, 29], [45, 29]]) {
      s.set(tx, 1, tz, 'spruce_fence').set(tx, 2, tz, tx === 42 ? 'target[power=0]' : 'hay_block[axis=y]');
    }
    mob(s, 51, 1, 25, 'mecha_knight');

    // ---- 3 Compact Side Rooms (5x6 interior, height 4-5): Unified North Wing (Office + Parts Room) & South Paint Booth
    function sideWing(x0, z0, x1, z1, h, side, partitions = []) {
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        foot.add(x + ',' + z);
        const outer = x === x0 || x === x1 || (side === 'north' ? z === z0 : z === z1);
        const inner = x === x0 + 1 || x === x1 - 1 || (side === 'north' ? z === z0 + 1 : z === z1 - 1);
        const onMain = side === 'north' ? z >= HZ0 : z <= HZ1;
        if (onMain) continue;
        s.set(x, 0, z, outer || inner ? 'cobbled_deepslate' : (side === 'south' ? FLOOR_IND(x, z) : 'spruce_planks'));
        const onZ = side === 'north' ? (z === z0 || z === z0 + 1) : (z === z1 || z === z1 - 1);
        const pil = partitions.includes(x) || x === x0 || x === x1;
        const win = onZ && !pil && (x - x0) % 5 >= 2 && (x - x0) % 5 <= 3 && x > x0 + 1 && x < x1 - 1;
        for (let y = 1; y <= h; y++) {
          if (outer) s.set(x, y, z, y === 1 ? 'cobbled_deepslate' : y === h ? TRIM : (win && y >= 2 && y <= 3) ? 'air' : DS(x, y, z));
          else if (inner) s.set(x, y, z, y === h ? TRIM : (win && y >= 2 && y <= 3) ? 'iron_bars' : TUFF(x, y, z));
          else if (partitions.includes(x)) s.set(x, y, z, y === 1 || y === h ? TRIM : TUFF(x, y, z));
          else s.set(x, y, z, 'air');
        }
        const distFromMain = side === 'north' ? HZ0 - 1 - z : z - (HZ1 + 1);
        const step = distFromMain <= 2 ? 1 : 0;
        const ry = h + 1 + step;
        if (outer) {
          s.set(x, h + 1, z, TRIM);
          s.set(x, h + 2, z, 'polished_deepslate_slab[type=bottom]');
        } else {
          for (let y = h + 1; y < ry; y++) s.set(x, y, z, TILE);
          s.set(x, ry, z, distFromMain === 3 ? WCU_ST(side === 'north' ? 'south' : 'north') : WCU);
        }
      }
      for (const x of [x0, x1]) {
        for (let z = z0; z <= z1; z++) {
          if (side === 'north' ? z >= HZ0 : z <= HZ1) continue;
          const distFromMain = side === 'north' ? HZ0 - 1 - z : z - (HZ1 + 1);
          const ry = h + 1 + (distFromMain <= 2 ? 1 : 0);
          for (let y = h; y <= ry; y++) s.set(x, y, z, DS(x, y, z));
          s.set(x, ry + 1, z, 'polished_deepslate_slab[type=bottom]');
        }
      }
    }

    // Unified North Side Wing (X=14..34, Z=8..16, partition at X=24 -> Office X=16..23 & Parts Room X=25..32, each 6 deep x ~7 wide, height 4-5)
    sideWing(14, 8, 34, 16, 5, 'north', [24]);
    // Office doorway at X=21..22 (completely clear of north stairs at X=15..19!), Parts Room doorway at X=29..30, + interior connecting door at X=24!
    portal(s, 21, 1, HZ0, 2, 3, 'x', 2, TA);
    portal(s, 29, 1, HZ0, 2, 3, 'x', 2, TA);
    portal(s, 24, 1, 13, 2, 3, 'z', 1, TRIM);

    // 1) Office Interior (X=16..23, Z=10..15)
    officeDesk(s, 17, 1, 10, 4, 'south', 'dark_oak');
    chair(s, 19, 1, 12, 'north', 'dark_oak');
    s.set(22, 1, 10, 'cartography_table').set(23, 1, 10, 'lectern[facing=south,has_book=false,powered=false]');
    bookWall(s, 16, 11, 16, 14, 1, 3, 'east');
    s.chest(23, 1, 11, 'west', 'brass_works_office');
    wallFrame(s, 19, 3, 10, 'south', 'filled_map'); // wall above desk
    for (let x = 17; x <= 21; x++) for (let z = 12; z <= 14; z++) if (s.get(x, 1, z) === 'air') s.set(x, 1, z, 'gray_carpet');
    s.set(19, 5, 12, 'iron_chain[axis=y]'); hang(s, 19, 4, 12, false);

    // 2) Parts Room Interior (X=25..32, Z=10..15)
    for (let x = 26; x <= 31; x++) {
      s.set(x, 1, 10, x % 2 === 0 ? 'barrel[facing=south,open=false]' : 'spruce_fence');
      s.set(x, 2, 10, x % 2 === 0 ? 'spruce_trapdoor[facing=south,half=bottom,open=false]' : 'spruce_fence');
      s.set(x, 3, 10, 'barrel[facing=south,open=false]');
    }
    s.set(26, 1, 12, 'anvil[facing=east]').set(26, 1, 13, 'smithing_table');
    s.set(32, 1, 11, 'iron_block').set(32, 2, 11, WCU).set(32, 1, 12, OCU);
    s.chest(32, 1, 14, 'west', 'brass_works');
    wallFrame(s, 27, 3, 11, 'south', 'iron_ingot');
    wallFrame(s, 29, 3, 11, 'south', 'spirecraft:automaton_alloy_ingot');
    s.set(29, 5, 12, 'iron_chain[axis=y]'); hang(s, 29, 4, 12, false);

    // 3) Paint Booth (South: X=21..30, Z=34..42 -> interior X=23..28 x Z=35..40, height 5)
    sideWing(21, 34, 30, 42, 5, 'south');
    portal(s, 25, 1, HZ1 - 1, 2, 3, 'x', 2, TA);
    for (let x = 23; x <= 28; x++) {
      s.set(x, 1, 40, x % 2 === 0 ? 'water_cauldron[level=3]' : 'cauldron');
      s.set(x, 2, 40, 'iron_trapdoor[facing=north,half=top,open=false]');
    }
    s.set(23, 1, 36, 'crafting_table').set(23, 1, 37, 'smithing_table').set(23, 1, 38, 'grindstone[face=floor,facing=east]');
    for (let z = 36; z <= 38; z++) {
      s.set(28, 1, z, 'barrel[facing=west,open=false]');
      if (z !== 37) s.set(28, 2, z, 'barrel[facing=west,open=false]');
    }
    s.barrel(28, 2, 37, 'west', 'brass_works');
    wallFrame(s, 25, 3, 40, 'north', 'iron_chestplate');
    wallFrame(s, 26, 3, 40, 'north', 'shield');
    wallFrame(s, 27, 3, 40, 'north', 'copper_ingot');
    s.set(25, 5, 37, 'iron_chain[axis=y]'); hang(s, 25, 4, 37, false);

    // ---- Approach Road, Yard & Shape-Hugging Perimeter Wall
    for (let x = 0; x < HX0; x++) for (let z = 22; z <= 28; z++) s.set(x, 0, z, H(x, 0, z) < 0.5 ? 'dirt_path' : 'gravel');
    for (const [bx, bz] of [[9, 19], [9, 20], [10, 19]]) s.set(bx, 1, bz, 'barrel[facing=up,open=false]');
    worksWall(s, W, D, foot, 4, [[8, 25, 3.6]]);
    return s.save('brass_works/mecha_hangar_' + seed);
  }

  // ======================================================================================== 4. ELECTROMAGNETIC LABORATORY
  function emLaboratory(seed) {
    // Three circular glass-domed halls (interior height 9-11) arranged cleanly in line with wide visible circular
    // stone-flanged glass tube corridors (width 3, height 4) + south airlock entry tube:
    // - West: Battery / Capacitor Dome (cx=10, cz=16, R=7.2, interior height 9)
    // - Center: Tesla Coil Hall (cx=32, cz=16, R=9.2, interior height 11, external spire to y=21)
    // - East: Lab Bench Dome (cx=54, cz=16, R=7.2, interior height 9, low partitions, liquid tanks, benches)
    // STRICT PALETTE FIX: ZERO lapis_block, ZERO redstone_block, ZERO redstone_lamp, ZERO bright orange copper.
    // Polished deepslate + weathered/oxidized copper + iron bars + light_gray/light_blue stained glass + soul_lantern +
    // lightning_rod + restrained sea_lantern ONLY!
    const r = rng(seed), W = 65, D = 38, Hh = 24, s = new Struct(W, Hh, D);
    ground(s, r, W, D, Hh, () => (r.chance(0.8) ? 'snow_block' : r.chance(0.5) ? 'gravel' : 'packed_ice'));

    /** Gap-free circular glass dome hall: 2-block-thick stone drum (y=1..3), flange cornice (y=4), sleek airtight glass dome. */
    function glassDomeHall(cx, cz, R, baseH, floorFn) {
      const Rm = Math.ceil(R + 1.5);
      for (let x = cx - Rm; x <= cx + Rm; x++) for (let z = cz - Rm; z <= cz + Rm; z++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > R + 0.35) continue;
        const a = Math.atan2(z - cz, x - cx);
        const rib = Math.abs(Math.sin(a * 4)) < 0.15;
        s.set(x, 0, z, d > R - 1.5 ? TRIM : floorFn(x, z, d));
        if (d > R - 1.65) {
          for (let y = 1; y <= baseH; y++) {
            const slit = !rib && y === 2 && d <= R - 0.55;
            if (y === 1) s.set(x, y, z, d > R - 0.7 ? 'cobbled_deepslate' : TRIM);
            else if (y === baseH) s.set(x, y, z, rib ? OCU : TRIM);
            else s.set(x, y, z, rib ? DS(x, y, z) : slit ? 'light_blue_stained_glass' : (d > R - 0.7 ? DS(x, y, z) : 'tuff_bricks'));
          }
        } else {
          for (let y = 1; y <= baseH; y++) s.set(x, y, z, 'air');
        }
      }
      // Gap-free 6-connected hemispherical glass dome springing cleanly from y = baseH
      const y0 = baseH - 0.3, ryScale = 1.05;
      const inside = (x, y, z) => Math.hypot(x - cx, (y - y0) * ryScale, z - cz) <= R + 0.25;
      const maxY = Math.ceil(baseH + R / ryScale + 1);
      for (let x = cx - Rm; x <= cx + Rm; x++) for (let z = cz - Rm; z <= cz + Rm; z++) {
        for (let y = baseH + 1; y <= maxY; y++) {
          if (!inside(x, y, z)) continue;
          const shell = !inside(x + 1, y, z) || !inside(x - 1, y, z) || !inside(x, y + 1, z) || !inside(x, y - 1, z) || !inside(x, y, z + 1) || !inside(x, y, z - 1);
          if (!shell) { s.set(x, y, z, 'air'); continue; }
          const dHoriz = Math.hypot(x - cx, z - cz);
          const a = Math.atan2(z - cz, x - cx);
          const rib = Math.abs(Math.sin(a * 4)) < 0.14;
          if (dHoriz <= 1.6) s.set(x, y, z, dHoriz <= 0.6 ? OCU_BLK : TRIM);
          else if (rib) s.set(x, y, z, TRIM);
          else if (y === baseH + 4) s.set(x, y, z, OCU);
          else if (y === baseH + 2 || y === baseH + 3) s.set(x, y, z, 'light_blue_stained_glass');
          else s.set(x, y, z, 'light_gray_stained_glass');
        }
      }
      s.set(cx, maxY, cz, ROD('up'));
      // Flush stone buttress piers at 4 cardinal angles around drum base (zero detached diagonal dots!)
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const bx = Math.round(cx + dx * (R + 0.6)), bz = Math.round(cz + dz * (R + 0.6));
        s.set(bx, 0, bz, 'cobbled_deepslate');
        for (let y = 1; y <= baseH; y++) s.set(bx, y, bz, y === baseH ? 'polished_deepslate_slab[type=bottom]' : DS(bx, y, bz));
      }
    }

    /** Circular stone-flanged glass tube corridor along X (interior width 3, interior height 4, airtight chamfered ring!). */
    function glassTubeX(x0, x1, cz) {
      for (let x = x0; x <= x1; x++) {
        const flange = (x - x0) % 2 === 0;
        for (let dz = -2; dz <= 2; dz++) {
          const z = cz + dz;
          s.set(x, 0, z, Math.abs(dz) === 2 ? TRIM : dz === 0 && !flange ? OGRATE : 'polished_deepslate');
          if (Math.abs(dz) <= 1) {
            for (let y = 1; y <= 4; y++) s.set(x, y, z, 'air');
            s.set(x, 5, z, flange ? (dz === 0 ? OCU : TRIM) : (dz === 0 ? 'light_blue_stained_glass' : 'light_gray_stained_glass'));
            if (flange && dz === 0) s.set(x, 6, z, 'polished_deepslate_slab[type=bottom]');
          } else {
            const sf = dz < 0 ? 'south' : 'north';
            s.set(x, 1, z, flange ? TRIM : DS(x, 1, z));
            s.set(x, 2, z, flange ? TRIM : 'light_gray_stained_glass');
            s.set(x, 3, z, flange ? OCU : 'light_blue_stained_glass');
            s.set(x, 4, z, flange ? TRIM : 'light_gray_stained_glass');
            s.set(x, 5, z, flange ? `polished_deepslate_stairs[facing=${sf},half=bottom,shape=straight]` : 'polished_deepslate_slab[type=bottom]');
            if (flange) {
              const oz = cz + (dz < 0 ? -3 : 3);
              s.set(x, 0, oz, 'cobbled_deepslate');
              for (let y = 1; y <= 4; y++) s.set(x, y, oz, y === 1 || y === 4 ? 'polished_deepslate_wall' : TRIM);
            }
          }
        }
        if (x === Math.floor((x0 + x1) / 2)) hang(s, x, 4, cz, true);
      }
    }

    /** South glass tube entrance airlock along Z (interior width 3, interior height 4). */
    function glassTubeZ(cx, z0, z1) {
      for (let z = z0; z <= z1; z++) {
        const flange = (z - z0) % 2 === 0;
        for (let dx = -2; dx <= 2; dx++) {
          const x = cx + dx;
          s.set(x, 0, z, Math.abs(dx) === 2 ? TRIM : dx === 0 && !flange ? OGRATE : 'polished_deepslate');
          if (Math.abs(dx) <= 1) {
            for (let y = 1; y <= 4; y++) s.set(x, y, z, 'air');
            s.set(x, 5, z, flange ? (dx === 0 ? OCU : TRIM) : (dx === 0 ? 'light_blue_stained_glass' : 'light_gray_stained_glass'));
            if (flange && dx === 0) s.set(x, 6, z, 'polished_deepslate_slab[type=bottom]');
          } else {
            const sf = dx < 0 ? 'east' : 'west';
            s.set(x, 1, z, flange ? TRIM : DS(x, 1, z));
            s.set(x, 2, z, flange ? TRIM : 'light_gray_stained_glass');
            s.set(x, 3, z, flange ? OCU : 'light_blue_stained_glass');
            s.set(x, 4, z, flange ? TRIM : 'light_gray_stained_glass');
            s.set(x, 5, z, flange ? `polished_deepslate_stairs[facing=${sf},half=bottom,shape=straight]` : 'polished_deepslate_slab[type=bottom]');
            if (flange) {
              const ox = cx + (dx < 0 ? -3 : 3);
              s.set(ox, 0, z, 'cobbled_deepslate');
              for (let y = 1; y <= 4; y++) s.set(ox, y, z, y === 1 || y === 4 ? 'polished_deepslate_wall' : TRIM);
            }
          }
        }
        if (z === Math.floor((z0 + z1) / 2)) hang(s, cx, 4, z, true);
      }
      for (let z = z0 - 2; z <= z0; z++) for (let dx = -1; dx <= 1; dx++) {
        s.set(cx + dx, 0, z, 'polished_deepslate');
        for (let y = 1; y <= 4; y++) s.set(cx + dx, y, z, 'air');
      }
    }

    // ---- Build the 3 Circular Glass Domes (spaced so the flanged glass tube corridors span 6 crisp blocks!)
    const CY = 16, CX_W = 10, CX_M = 32, CX_E = 54;
    glassDomeHall(CX_M, CY, 9.2, 4, (x, z, d) => {
      if (d < 2.3) return OCU;
      if (Math.abs(d - 5.0) < 0.6) return TILE;
      return (x === CX_M || z === CY) ? OGRATE : (H(x, 0, z) < 0.3 ? 'tuff_bricks' : 'polished_deepslate');
    });
    glassDomeHall(CX_W, CY, 7.2, 4, (x, z, d) => (z === CY ? OGRATE : (d < 2 ? TILE : FLOOR_IND(x, z))));
    glassDomeHall(CX_E, CY, 7.2, 4, (x, z, d) => (d > 5.2 ? TILE : FLOOR_IND(x, z)));

    // ---- Connect All 3 Domes with Airtight Circular Stone-Flanged Glass Tube Corridors + South Entry Airlock
    glassTubeX(16, 24, CY);
    glassTubeX(40, 48, CY);
    for (const x of [15, 16, 24, 25, 39, 40, 48, 49]) {
      for (let dz = -1; dz <= 1; dz++) {
        s.set(x, 0, CY + dz, 'polished_deepslate');
        for (let y = 1; y <= 4; y++) s.set(x, y, CY + dz, 'air');
      }
    }
    glassTubeZ(CX_M, 24, 30);
    for (let z = 31; z < D; z++) for (let x = CX_M - 2; x <= CX_M + 2; x++) s.set(x, 0, z, H(x, 0, z) < 0.55 ? 'gravel' : 'polished_deepslate');

    // ---- Interior 1: Central Tesla Coil Hall (cx=32, cz=16)
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      s.set(CX_M + dx, 1, CY + dz, Math.abs(dx) + Math.abs(dz) <= 1 ? TRIM : 'polished_deepslate_slab[type=bottom]');
    }
    for (let y = 2; y <= 12; y++) {
      s.set(CX_M, y, CY, y === 5 || y === 9 ? 'sea_lantern' : y % 2 === 0 ? OCU_BLK : WCU);
    }
    for (const [ry, rad] of [[4, 2], [7, 2], [10, 1]]) {
      for (let dx = -rad; dx <= rad; dx++) for (let dz = -rad; dz <= rad; dz++) {
        const md = Math.abs(dx) + Math.abs(dz);
        if (md === 0 || Math.hypot(dx, dz) > rad + 0.35) continue;
        if (md === rad) {
          s.set(CX_M + dx, ry, CY + dz, OCU_SLAB('top'));
          if (dx === 0 || dz === 0) {
            const f = dx > 0 ? 'east' : dx < 0 ? 'west' : dz > 0 ? 'south' : 'north';
            s.set(CX_M + dx + (dx !== 0 ? Math.sign(dx) : 0), ry, CY + dz + (dz !== 0 ? Math.sign(dz) : 0), ROD(f));
            if (ry === 7) hang(s, CX_M + dx, ry - 1, CY + dz, true);
          }
        } else {
          s.set(CX_M + dx, ry, CY + dz, 'iron_bars');
        }
      }
    }
    // External Tesla coil crown spire above sealed oculus (y=13..21)
    for (let y = 13; y <= 19; y++) s.set(CX_M, y, CY, y === 16 ? 'sea_lantern' : y % 2 === 0 ? OCU_BLK : 'polished_basalt[axis=y]');
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      s.set(CX_M + dx, 14, CY + dz, 'iron_bars');
      s.set(CX_M + dx, 17, CY + dz, OCU_SLAB('bottom'));
      s.set(CX_M + dx, 18, CY + dz, ROD('up'));
    }
    s.set(CX_M, 20, CY, ROD('up'));
    // Octagonal deepslate-slab safety rail encircling the Tesla coil
    for (let x = CX_M - 5; x <= CX_M + 5; x++) for (let z = CY - 5; z <= CY + 5; z++) {
      const d = Math.hypot(x - CX_M, z - CY);
      if (d < 3.8 || d > 4.6) continue;
      if (z < CY - 3 && Math.abs(x - CX_M) <= 1) continue;
      if (z > CY + 3 && Math.abs(x - CX_M) <= 1) continue;
      const post = Math.abs(x - CX_M) === Math.abs(z - CY) || x === CX_M || z === CY;
      s.set(x, 1, z, post ? 'polished_deepslate_wall' : 'deepslate_brick_slab[type=bottom]');
      if (post) s.set(x, 2, z, (x === CX_M || z === CY) ? ROD('up') : SLANT);
    }
    // South Lever Switch Console facing Tesla Coil + north maintenance loot barrel
    s.set(CX_M - 1, 1, CY + 5, TRIM);
    s.set(CX_M, 1, CY + 5, TRIM);
    s.set(CX_M + 1, 1, CY + 5, TRIM);
    s.set(CX_M - 1, 2, CY + 5, 'lever[face=floor,facing=north,powered=false]');
    s.set(CX_M, 2, CY + 5, 'heavy_weighted_pressure_plate[power=0]');
    s.set(CX_M + 1, 2, CY + 5, 'lever[face=floor,facing=north,powered=true]');
    s.set(CX_M - 2, 1, CY + 5, 'lectern[facing=north,has_book=false,powered=false]');
    s.barrel(CX_M, 1, CY - 7, 'south', 'em_laboratory');
    for (const [gx, gz] of [[CX_M - 5, CY - 5], [CX_M + 5, CY - 5], [CX_M - 5, CY + 5], [CX_M + 5, CY + 5]]) {
      s.set(gx, 1, gz, 'polished_basalt[axis=y]').set(gx, 2, gz, ROD('up'));
    }
    mob(s, CX_M - 6, 1, CY, 'globe_head');

    // ---- Interior 2: West Battery / Capacitor Dome (cx=10, cz=16)
    const CAPS = [[CX_W - 3, CY - 3], [CX_W, CY - 4], [CX_W + 3, CY - 3], [CX_W - 3, CY + 3], [CX_W, CY + 4], [CX_W + 3, CY + 3]];
    for (const [kx, kz] of CAPS) {
      s.set(kx, 1, kz, TRIM);
      s.set(kx, 2, kz, 'polished_basalt[axis=y]');
      s.set(kx, 3, kz, OCU_BLK);
      s.set(kx, 4, kz, 'polished_basalt[axis=y]');
      s.set(kx, 5, kz, OCU);
      s.set(kx, 6, kz, ROD('up'));
      const finDir = kz < CY ? 'south' : 'north';
      const fz = kz + (kz < CY ? 1 : -1);
      if (s.get(kx, 3, fz) === 'air') s.set(kx, 3, fz, `iron_trapdoor[facing=${finDir},half=bottom,open=true]`);
      if (s.get(kx, 4, fz) === 'air') s.set(kx, 4, fz, `iron_trapdoor[facing=${finDir},half=bottom,open=true]`);
    }
    for (let x = CX_W - 3; x <= CX_W + 4; x++) { s.set(x, 5, CY - 3, 'iron_bars'); s.set(x, 5, CY + 3, 'iron_bars'); }
    for (let z = CY - 3; z <= CY + 3; z++) { s.set(CX_W, 5, z, 'iron_bars'); s.set(CX_W + 4, 5, z, 'iron_bars'); }
    s.set(CX_W, 6, CY, 'sea_lantern');
    hang(s, CX_W, 5, CY, true);
    s.set(CX_W - 5, 1, CY, 'lodestone').set(CX_W - 5, 2, CY, ROD('up'));
    s.set(CX_W - 5, 1, CY - 1, TRIM).set(CX_W - 5, 2, CY - 1, 'lever[face=floor,facing=east,powered=true]');
    s.chest(CX_W - 5, 1, CY + 1, 'east', 'em_laboratory');
    mob(s, CX_W, 1, CY, 'globe_head');

    // ---- Interior 3: East Lab Bench Dome (cx=54, cz=16)
    for (let x = CX_E - 4; x <= CX_E - 1; x++) {
      s.set(x, 1, CY + 2, x === CX_E - 3 ? 'air' : TRIM);
      s.set(x, 2, CY + 2, x === CX_E - 3 ? 'air' : 'deepslate_brick_wall');
    }
    for (let x = CX_E - 3; x <= CX_E + 2; x++) {
      s.set(x, 1, CY - 3, x === CX_E - 3 || x === CX_E + 2 ? TRIM : 'polished_deepslate_slab[type=top]');
    }
    s.set(CX_E - 3, 2, CY - 3, 'brewing_stand[has_bottle_0=true,has_bottle_1=false,has_bottle_2=true]');
    s.set(CX_E - 2, 2, CY - 3, 'heavy_weighted_pressure_plate[power=0]');
    s.set(CX_E - 1, 2, CY - 3, SLANT);
    s.set(CX_E, 2, CY - 3, 'brewing_stand[has_bottle_0=false,has_bottle_1=true,has_bottle_2=true]');
    s.set(CX_E + 1, 2, CY - 3, 'flower_pot');
    s.set(CX_E + 2, 2, CY - 3, 'brewing_stand[has_bottle_0=true,has_bottle_1=true,has_bottle_2=false]');
    s.set(CX_E - 2, 1, CY - 2, 'spruce_slab[type=bottom]');
    s.set(CX_E + 1, 1, CY - 2, 'spruce_slab[type=bottom]');
    // Two 100% leak-proof glass liquid specimen tanks along east curve
    for (const tz of [CY - 2, CY + 2]) {
      const tx = CX_E + 4;
      s.set(tx, 1, tz, TRIM);
      s.set(tx, 5, tz, TRIM);
      s.set(tx, 6, tz, 'polished_deepslate_slab[type=bottom]');
      for (let y = 2; y <= 4; y++) {
        s.set(tx, y, tz, 'water');
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          s.set(tx + dx, y, tz + dz, 'light_blue_stained_glass');
        }
      }
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        s.set(tx + dx, 1, tz + dz, 'polished_deepslate_slab[type=top]');
        s.set(tx + dx, 5, tz + dz, 'polished_deepslate_slab[type=bottom]');
      }
    }
    // Recording Desk & Reagent Shelves behind low south partition
    s.set(CX_E - 2, 1, CY + 4, 'lectern[facing=north,has_book=false,powered=false]');
    s.set(CX_E - 1, 1, CY + 4, 'cartography_table');
    s.set(CX_E, 1, CY + 4, 'spruce_slab[type=top]').set(CX_E, 2, CY + 4, SLANT);
    s.set(CX_E - 1, 1, CY + 3, 'spruce_stairs[facing=south,half=bottom,shape=straight]');
    s.set(CX_E + 1, 1, CY + 4, 'water_cauldron[level=3]');
    for (let x = CX_E - 2; x <= CX_E + 1; x++) {
      s.set(x, 1, CY + 5, x % 2 === 0 ? 'chiseled_bookshelf[facing=north,slot_0_occupied=true,slot_1_occupied=true,slot_2_occupied=false,slot_3_occupied=true,slot_4_occupied=false,slot_5_occupied=true]' : 'barrel[facing=north,open=false]');
      s.set(x, 2, CY + 5, 'bookshelf');
    }
    s.chest(CX_E - 4, 1, CY + 4, 'east', 'em_laboratory');
    s.set(CX_E, 10, CY, OCU_BLK).set(CX_E, 9, CY, 'iron_chain[axis=y]').set(CX_E, 8, CY, 'iron_chain[axis=y]');
    hang(s, CX_E, 7, CY, true);
    mob(s, CX_E - 1, 1, CY, 'globe_head');

    // ---- Exterior Snow Field Grounding Pylons & Snow Drifts
    for (const [px, pz] of [[CX_M - 5, 32], [CX_M + 5, 32], [4, 25], [60, 25]]) {
      s.set(px, 1, pz, TRIM).set(px, 2, pz, 'polished_deepslate_wall').set(px, 3, pz, ROD('up'));
      if (pz > 28) s.set(px, 1, pz - 1, TRIM).set(px, 2, pz - 1, SLANT);
    }
    for (let i = 0; i < 75; i++) {
      const x = r.int(0, W - 1), z = r.int(0, D - 1);
      if (s.get(x, 1, z) === 'air' && s.get(x, 0, z) === 'snow_block') s.set(x, 1, z, 'snow[layers=1]');
    }
    return s.save('em_laboratory/' + seed);
  }

  const brassTemplates = [fabrication(1), turretBastion(1), mechaHangar(1)];
  special('brass_works', 'spirecraft:cave_template', ['minecraft:plains', 'minecraft:sunflower_plains', 'minecraft:meadow', 'minecraft:forest', 'minecraft:birch_forest', 'minecraft:taiga'],
    48, 16, { templates: brassTemplates, mode: 'open_ground', sink: 1, footprint: 20, terrain_adaptation: 'beard_box', step: 'top_layer_modification' });
  const labTemplates = [emLaboratory(1)];
  special('em_laboratory', 'spirecraft:cave_template', ['minecraft:snowy_plains', 'minecraft:ice_spikes', 'minecraft:snowy_taiga'],
    48, 16, { templates: labTemplates, mode: 'open_ground', sink: 1, footprint: 18, terrain_adaptation: 'beard_box', step: 'top_layer_modification' });
  return { brassTemplates, labTemplates };
};
