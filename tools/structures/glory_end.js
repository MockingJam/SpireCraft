// Glory rework (issue #54) - End Boss structure: aeon_spire (永世沙漏尖塔)
// - 5-story circular/octagonal waisted main tower (hourglass silhouette: R = 13 -> 11.2 -> 9.4 waist -> 11.6 -> 15.2 dome)
// - Wide (width 2) wall-hugging solid staircases climbing floor by floor (100% survival-walkable!)
// - Floors 1-4 (height 6 each) clearly partitioned into Foyer, Library Tier, Meditation/Observatory Tier, Energy-Storage Tier,
//   linked on every tier via roofed & railed arched bridges (plus ground causeways) to 2 twin waisted side towers
// - Top Boss Room (Floor 5): grand circular hall (height 16 drum, 26 dome apex) ringed by 3 tiers of circular bookshelves
//   & cantilevered reading balconies with ladders climbing straight into the sealed ribbed dome; open circular diameter-20
//   central combat arena with hourglass/clock inlaid floor, 4 obsidian-crowned End-rod light pillars (compatible with
//   WitherSand.inPillar), Aeonglass Boss on central pedestal, and South Glory Gate vestibule at dist = 9 (> wakeRoom 8).
// - Palette: toned-down End stone bricks + obsidian + deepslate bricks/tiles + dark prismarine + restrained purpur accents.
// Convention: y = 0 is the foundation base layer (SpireStructures.TemplatePiece fills end stone down to island).
const K = require('./glory_kit');
const { mob, hangLantern } = K;

module.exports = function end({ Struct, rng, loot, special }) {
  const H = (x, y, z) => {
    let v = (x * 374761393 + y * 668265263 + z * 2246822519) ^ 0x5bd1e995;
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  };
  const GATE = 'spirecraft:glory_gate[closed=false]';
  const chiseledShelf = (facing, seed) => {
    const bits = [];
    for (let i = 0; i < 6; i++) bits.push(`slot_${i}_occupied=${((seed >> i) & 1) === 1}`);
    return `chiseled_bookshelf[facing=${facing},${bits.join(',')}]`;
  };
  const facingIn = (dx, dz) => (Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'west' : 'east') : (dz > 0 ? 'north' : 'south'));

  loot('aeon_spire', [
    { rolls: [4, 7], items: [['ender_pearl', 10, 1, 3], ['gold_ingot', 8, 2, 5], ['diamond', 4, 1, 2], ['chorus_fruit', 8, 2, 6], ['spirecraft:relic_fragment', 6, 1, 2], ['experience_bottle', 5, 2, 5]] },
    { rolls: 1, items: [['empty', 55], ['enchanted_book', 12, 1, 1, { enchant: true }], ['diamond_sword', 6, 1, 1, { enchant: true }], ['golden_apple', 6]] },
  ]);

  function aeonSpire(seed) {
    const r = rng(seed);
    void r;
    const W = 63, D = 63, Hh = 74, s = new Struct(W, Hh, D);
    const C = 31;
    const ESB = (x, y, z) => (H(x, y, z) < 0.16 ? 'deepslate_bricks' : 'end_stone_bricks');
    const DS = (x, y, z) => (H(x, y, z) < 0.2 ? 'deepslate_tiles' : 'deepslate_bricks');

    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) for (let y = 0; y < Hh; y++) s.set(x, y, z, 'air');

    // ---- 1. Stepped End-Stone & Obsidian Base Plinth (y=0..2) covering Main Tower + Twin Side Towers
    const TX_W = 8, TX_E = 54;
    for (let x = 1; x < W - 1; x++) for (let z = 1; z < D - 1; z++) {
      const dm = Math.hypot(x - C, z - C);
      const dw = Math.hypot(x - TX_W, z - C);
      const de = Math.hypot(x - TX_E, z - C);
      const onCauseway = Math.abs(z - C) <= 4 && x >= TX_W && x <= TX_E;
      if (dm <= 22.5 || dw <= 7.2 || de <= 7.2 || onCauseway) {
        s.set(x, 0, z, 'end_stone');
      }
      if (dm <= 21.0 || dw <= 6.5 || de <= 6.5 || (Math.abs(z - C) <= 3 && x >= TX_W && x <= TX_E)) {
        const rim = (dm > 19.6 && dw > 6.2 && de > 6.2 && !onCauseway);
        const ang = Math.atan2(z - C, x - C);
        const spoke = Math.abs(Math.sin(ang * 4)) < 0.08 && dm <= 20;
        const ringBand = Math.abs(dm - 16.5) < 0.65 || Math.abs(dm - 14.0) < 0.55;
        s.set(x, 1, z, rim ? 'obsidian' : (spoke || ringBand) ? 'deepslate_tiles' : 'end_stone_bricks');
      }
    }
    // Outer ring of low obsidian/end-stone lantern bollards on terrace
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + Math.PI / 12;
      const bx = Math.round(C + Math.cos(a) * 19.2), bz = Math.round(C + Math.sin(a) * 19.2);
      if (Math.abs(bz - C) <= 3) continue;
      s.set(bx, 2, bz, 'obsidian');
      s.set(bx, 3, bz, 'end_stone_brick_wall');
      s.set(bx, 4, bz, 'soul_lantern[hanging=false,waterlogged=false]');
    }

    // ---- 2. 5-Story Circular/Octagonal Waisted Main Tower (Hourglass Silhouette!)
    // Floor 1 (y=2..8, h=6): R=13.0 (Foyer)
    // Floor 2 (y=9..15, h=6): R=11.2 (Library)
    // Floor 3 (y=16..22, h=6): R=9.4 (Meditation/Observatory - WAIST!)
    // Floor 4 (y=23..29, h=6): R=11.6 (Energy-Storage - flaring out!)
    // Floor 5 (y=30..46, h=16 drum + dome to y=58): R=15.2 (Grand Circular Bookshelf Hall - Boss Room!)
    const tiers = [
      { y0: 2,  h: 7, R: 13.0, Rin: 11.0, name: 'foyer' },
      { y0: 9,  h: 7, R: 11.2, Rin: 9.3,  name: 'library' },
      { y0: 16, h: 7, R: 9.4,  Rin: 7.5,  name: 'observatory' },
      { y0: 23, h: 7, R: 11.6, Rin: 9.7,  name: 'energy' },
    ];

    const buildMainRing = (y0, y1, R, Rin, floorFn, wallWin) => {
      const Ri = Math.ceil(R + 2);
      for (let x = C - Ri; x <= C + Ri; x++) for (let z = C - Ri; z <= C + Ri; z++) {
        const dx = x - C, dz = z - C, d = Math.hypot(dx, dz);
        if (d > R + 0.45) continue;
        const ang = Math.atan2(dz, dx);
        // 8 octagonal rib pilasters at 0, 45, 90, ... degrees
        const pil = Math.abs(Math.sin(ang * 4)) < 0.14;
        const winSlot = Math.abs(Math.sin(ang * 8)) > 0.88 && !pil;
        if (d <= Rin) {
          s.set(x, y0, z, floorFn(x, z, d, ang));
          for (let y = y0 + 1; y < y1; y++) s.set(x, y, z, 'air');
        } else {
          // 2-block-thick articulated wall (outer face R-0.9..R+0.45, inner lining Rin..R-0.9)
          const outerFace = d > R - 0.85;
          s.set(x, y0, z, pil ? 'obsidian' : 'deepslate_bricks');
          for (let y = y0 + 1; y < y1; y++) {
            const isWin = wallWin && winSlot && y >= y0 + 2 && y <= y1 - 2;
            if (isWin) {
              s.set(x, y, z, outerFace ? 'air' : 'purple_stained_glass_pane');
            } else if (pil) {
              s.set(x, y, z, outerFace ? (y % 3 === 0 ? 'obsidian' : 'deepslate_bricks') : 'purpur_pillar[axis=y]');
            } else if (y === y0 + 1) {
              s.set(x, y, z, 'deepslate_bricks');
            } else if (y === y1 - 1) {
              s.set(x, y, z, outerFace ? 'obsidian' : 'purpur_block');
            } else {
              s.set(x, y, z, outerFace ? ESB(x, y, z) : (y % 2 === 0 ? 'end_stone_bricks' : 'purpur_block'));
            }
          }
        }
      }
      // Corbelled overhanging cornice / eave at top of tier (y1 - 1 and y1) bridging smoothly to next tier!
      const eaveR = R + 1.3;
      const Re = Math.ceil(eaveR + 1);
      for (let x = C - Re; x <= C + Re; x++) for (let z = C - Re; z <= C + Re; z++) {
        const dx = x - C, dz = z - C, d = Math.hypot(dx, dz);
        if (d > R - 0.4 && d <= eaveR) {
          const ang = Math.atan2(dz, dx);
          const pil = Math.abs(Math.sin(ang * 4)) < 0.16;
          if (d > R + 0.35) {
            s.set(x, y1 - 1, z, pil ? 'obsidian' : `deepslate_brick_stairs[facing=${facingIn(dx, dz)},half=top,shape=straight]`);
            s.set(x, y1, z, pil ? 'purpur_block' : 'deepslate_tile_slab[type=bottom]');
            if (pil) s.set(x, y1 + 1, z, 'soul_lantern[hanging=false,waterlogged=false]');
          }
        }
      }
    };

    // Build Floors 1-4 shells & floors
    buildMainRing(2, 9, 13.0, 11.0, (x, z, d, a) => {
      if (d <= 2.2) return 'obsidian';
      if (Math.abs(Math.sin(a * 4)) < 0.1 || Math.abs(d - 6.5) < 0.6) return 'deepslate_tiles';
      return ((x + z) % 2 === 0) ? 'end_stone_bricks' : 'polished_deepslate';
    }, true);
    buildMainRing(9, 16, 11.2, 9.3, (x, z, d) => (d > 8.2 ? 'obsidian' : ((x + z) % 2 === 0 ? 'end_stone_bricks' : 'deepslate_bricks')), true);
    buildMainRing(16, 23, 9.4, 7.5, (x, z, d, a) => {
      if (d <= 2.6) return 'obsidian';
      if (Math.abs(d - 5.2) < 0.6 || Math.abs(Math.sin(a * 4)) < 0.12) return 'dark_prismarine';
      return 'end_stone_bricks';
    }, true);
    buildMainRing(23, 30, 11.6, 9.7, (x, z, d) => (d <= 3.0 ? 'dark_prismarine' : d > 8.5 ? 'obsidian' : ((x + z) % 2 === 0 ? 'deepslate_tiles' : 'end_stone_bricks')), true);

    // Seal the stepped roof shoulders between Floor 1->2, Floor 2->3, and Floor 3->4 (under-corbels for flaring Floor 4 & 5!)
    const sealShoulder = (y, rMin, rMax, mat) => {
      const Rm = Math.ceil(rMax + 1);
      for (let x = C - Rm; x <= C + Rm; x++) for (let z = C - Rm; z <= C + Rm; z++) {
        const d = Math.hypot(x - C, z - C);
        if (d >= rMin && d <= rMax) s.set(x, y, z, mat(x, z, d));
      }
    };
    sealShoulder(9, 9.0, 13.2, (x, z, d) => (d > 12.2 ? 'obsidian' : 'deepslate_tiles'));
    sealShoulder(16, 7.2, 11.4, (x, z, d) => (d > 10.4 ? 'obsidian' : 'deepslate_tiles'));
    // Flaring corbel brackets under Floor 4 (expanding from R=9.4 to R=11.6 at y=22..23)
    sealShoulder(22, 8.8, 11.2, (x, z, d) => (d > 10.2 ? `deepslate_brick_stairs[facing=${facingIn(x - C, z - C)},half=top,shape=straight]` : 'obsidian'));
    sealShoulder(23, 9.4, 11.8, () => 'obsidian');
    // Dramatic flaring corbel brackets under Floor 5 Grand Boss Hall (expanding from R=11.6 to R=15.2 at y=28..30!)
    sealShoulder(28, 10.8, 13.0, (x, z, d) => (d > 12.0 ? `deepslate_brick_stairs[facing=${facingIn(x - C, z - C)},half=top,shape=straight]` : 'deepslate_bricks'));
    sealShoulder(29, 11.2, 14.3, (x, z, d) => (d > 13.3 ? `deepslate_brick_stairs[facing=${facingIn(x - C, z - C)},half=top,shape=straight]` : 'obsidian'));

    // ---- 3. FLOOR 5 TOP BOSS ROOM: GRAND CIRCULAR BOOKSHELF HALL (TY=30, Drum y=31..46 [height 16], Sealed Dome y=46..58!)
    const TY = 30, DRUM_TOP = 46, R_BOSS_OUT = 15.2, R_BOSS_WALL = 13.6, R_SHELF = 12.5, R_ARENA = 10.0;
    for (let x = C - 17; x <= C + 17; x++) for (let z = C - 17; z <= C + 17; z++) {
      const dx = x - C, dz = z - C, d = Math.hypot(dx, dz);
      if (d > R_BOSS_OUT + 0.5) continue;
      const ang = Math.atan2(dz, dx);
      const pil = Math.abs(Math.sin(ang * 4)) < 0.14;
      const sixteenRib = Math.abs(Math.sin(ang * 8)) < 0.16;

      // Floor at TY = 30: Hourglass & Clock geometric inlay!
      let fl = 'end_stone_bricks';
      if (d > R_BOSS_WALL) fl = pil ? 'obsidian' : 'deepslate_bricks';
      else if (d > R_ARENA) fl = 'deepslate_tiles';
      else if (d >= 8.6) {
        // Clock bezel with 12 hour markers
        const hourTick = Math.abs(Math.sin(ang * 6)) < 0.18;
        fl = hourTick ? 'end_stone_bricks' : 'obsidian';
      } else {
        // Hourglass motif along North-South axis (|dz| <= 7.5): tapers at dz=0, flares toward dz=+-7
        const adx = Math.abs(dx), adz = Math.abs(dz);
        const halfW = 1.2 + adz * 0.68; // waist 1.2 at center -> 6.0 at ends
        const onFrame = (adz <= 7 && Math.abs(adx - halfW) <= 0.85) || (adz === 7 && adx <= halfW + 0.5);
        const inGlass = adz < 7 && adx < halfW - 0.6;
        if (onFrame) fl = 'obsidian';
        else if (inGlass) {
          // Restrained pale sand tones inside the hourglass bulbs (more sand in lower bulb dz>0!)
          const sand = (dz > 0 && adz >= 2) || (dz < 0 && adz <= 3);
          fl = sand ? (H(x, 30, z) < 0.35 ? 'yellow_terracotta' : 'smooth_sandstone') : 'end_stone_bricks';
        } else {
          fl = (Math.round(d) % 2 === 0) ? 'deepslate_tiles' : 'polished_deepslate';
        }
      }
      s.set(x, TY, z, fl);

      // Vertical drum y = 31..46
      for (let y = TY + 1; y <= DRUM_TOP; y++) {
        if (d > R_BOSS_WALL) {
          // 2-block-thick articulated outer Boss Hall wall with gothic arched stained-glass windows
          const outer = d > R_BOSS_OUT - 0.8;
          const win = !pil && Math.abs(Math.sin(ang * 8)) > 0.82 && ((y >= 33 && y <= 35) || (y >= 38 && y <= 40) || (y >= 43 && y <= 45));
          if (win) s.set(x, y, z, outer ? 'air' : 'purple_stained_glass_pane');
          else if (pil) s.set(x, y, z, outer ? (y % 4 === 0 ? 'obsidian' : 'deepslate_bricks') : 'purpur_pillar[axis=y]');
          else if (y === TY + 1 || y === 36 || y === 41 || y === DRUM_TOP) s.set(x, y, z, outer ? 'obsidian' : 'purpur_block');
          else s.set(x, y, z, outer ? ESB(x, y, z) : 'end_stone_bricks');
        } else if (d > R_SHELF) {
          // 3 TIERS OF CIRCULAR BOOKSHELVES lining the entire inner circular wall (y=31..45)!
          const tierFloor = y === 36 || y === 41 || y === DRUM_TOP;
          const winBack = Math.abs(Math.sin(ang * 8)) > 0.84 && !pil;
          if (tierFloor) s.set(x, y, z, 'deepslate_bricks');
          else if (pil || sixteenRib) s.set(x, y, z, y % 5 === 0 ? 'obsidian' : 'purpur_pillar[axis=y]');
          else if (winBack && (y === 33 || y === 34 || y === 38 || y === 39 || y === 43 || y === 44)) s.set(x, y, z, 'air');
          else s.set(x, y, z, H(x, y, z) < 0.45 ? chiseledShelf(facingIn(dx, dz), (x * 13 + y * 7 + z * 3) & 63) : 'bookshelf');
        } else if (d > R_ARENA) {
          // Cantilevered circular reading balconies at Tier 2 (y=36) and Tier 3 (y=41)!
          const onRim = d <= R_ARENA + 0.9;
          if (y === 36 || (y === 41 && d > R_ARENA + 0.6)) {
            s.set(x, y, z, onRim ? 'purpur_block' : 'deepslate_bricks');
          } else if (y === 35 && onRim && sixteenRib) {
            s.set(x, y, z, `deepslate_brick_stairs[facing=${facingIn(dx, dz)},half=top,shape=straight]`);
          } else if ((y === 37 && onRim) || (y === 42 && d > R_ARENA + 0.6 && d <= R_ARENA + 1.5)) {
            s.set(x, y, z, sixteenRib ? 'obsidian' : 'dark_oak_fence');
          } else if (y === DRUM_TOP) {
            s.set(x, y, z, 'deepslate_bricks');
          } else {
            s.set(x, y, z, 'air');
          }
        } else {
          s.set(x, y, z, 'air');
        }
      }
    }
    // 4 Ladders climbing smoothly up the 3 circular bookshelf balcony tiers (at NE, NW, SE, SW inner balcony faces)
    for (const [lx, lz, f] of [[C + 9, C - 8, 'west'], [C - 9, C - 8, 'east'], [C + 9, C + 8, 'west'], [C - 9, C + 8, 'east']]) {
      for (let y = TY + 1; y <= 45; y++) {
        // Place solid pillar behind ladder + climbable ladder face
        const bx = lx + (f === 'west' ? 1 : -1);
        s.set(bx, y, lz, 'obsidian');
        s.set(lx, y, lz, `ladder[facing=${f},waterlogged=false]`);
      }
    }
    // Exterior protruding cornice & pinnacles at Boss drum top (y=46..48)
    for (let x = C - 17; x <= C + 17; x++) for (let z = C - 17; z <= C + 17; z++) {
      const dx = x - C, dz = z - C, d = Math.hypot(dx, dz);
      if (d > R_BOSS_OUT && d <= R_BOSS_OUT + 1.3) {
        const ang = Math.atan2(dz, dx);
        const pil = Math.abs(Math.sin(ang * 4)) < 0.16;
        s.set(x, DRUM_TOP, z, pil ? 'obsidian' : `deepslate_brick_stairs[facing=${facingIn(dx, dz)},half=top,shape=straight]`);
        s.set(x, DRUM_TOP + 1, z, pil ? 'purpur_pillar[axis=y]' : 'deepslate_tile_slab[type=bottom]');
        if (pil) { s.set(x, DRUM_TOP + 2, z, 'obsidian'); s.set(x, DRUM_TOP + 3, z, 'end_rod[facing=up]'); }
      }
    }

    // ---- 4. 100% SEALED RIBBED CIRCULAR BOSS DOME (y = 46..58) + HOURGLASS SPIRE FINIAL (y = 58..68)
    const DOME_R = 14.8, DOME_H = 12.0;
    const domeTop = (x, z) => {
      const d = Math.hypot(x - C, z - C);
      if (d > DOME_R) return -1;
      return DRUM_TOP + Math.round(DOME_H * Math.sqrt(Math.max(0, 1 - (d / DOME_R) * (d / DOME_R))));
    };
    for (let x = C - 16; x <= C + 16; x++) for (let z = C - 16; z <= C + 16; z++) {
      const top = domeTop(x, z);
      if (top < 0) continue;
      const dx = x - C, dz = z - C, d = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const rib = Math.abs(Math.sin(ang * 4)) < 0.13;
      const skylight = !rib && d > 3.5 && d < 10.5 && Math.abs(Math.sin(ang * 4)) > 0.72;
      let minNb = top;
      for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nt = domeTop(x + ox, z + oz);
        minNb = Math.min(minNb, nt >= 0 ? nt : DRUM_TOP);
      }
      const loY = Math.max(DRUM_TOP, Math.min(top - 1, minNb));
      for (let y = loY; y <= top; y++) {
        if (skylight && y === top) s.set(x, y, z, 'purple_stained_glass');
        else if (skylight && y < top) s.set(x, y, z, 'air');
        else s.set(x, y, z, rib ? (y % 2 === 0 ? 'obsidian' : 'purpur_block') : (y % 3 === 0 ? 'dark_prismarine' : DS(x, y, z)));
      }
    }
    // Crown Lantern & Hourglass Spire Finial (y=58..69)
    for (let y = 58; y <= 63; y++) {
      const rad = y === 60 || y === 61 ? 1.5 : 2.6; // miniature hourglass finial on top of dome!
      for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) {
        const d = Math.hypot(dx, dz);
        if (d <= rad) s.set(C + dx, y, C + dz, d > rad - 1.1 ? (y === 60 || y === 61 ? 'obsidian' : 'purpur_block') : 'purple_stained_glass');
      }
    }
    s.set(C, 64, C, 'obsidian'); s.set(C, 65, C, 'purpur_pillar[axis=y]');
    s.set(C, 66, C, 'obsidian'); s.set(C, 67, C, 'end_rod[facing=up]'); s.set(C, 68, C, 'end_rod[facing=up]');

    // High decorative hanging end_rod chandeliers (y >= 44, strictly >= TY + 14 so they NEVER interfere with WitherSand.inPillar!)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const hx = Math.round(C + Math.cos(a) * 7.5), hz = Math.round(C + Math.sin(a) * 7.5);
      const top = domeTop(hx, hz);
      for (let y = 46; y < top; y++) s.set(hx, y, hz, 'iron_chain[axis=y]');
      s.set(hx, 45, hz, 'obsidian');
      s.set(hx, 44, hz, 'end_rod[facing=down]');
    }
    // Central chandelier ring hanging high above Aeonglass (y = 46..56)
    for (let y = 47; y < 58; y++) s.set(C, y, C, 'iron_chain[axis=y]');
    s.set(C, 46, C, 'obsidian');
    s.set(C, 45, C, 'end_rod[facing=down]');

    // ---- 5. BOSS ARENA MECHANICS: 4 OBSIDIAN-CROWNED END-ROD LIGHT PILLARS + AEONGLASS PEDESTAL + SOUTH GLORY GATE VESTIBULE
    // 4 Light Pillars at (C +- 5, C +- 5): dist = 7.07 <= wakeRoom (8), end_rods from y=32..40 -> 100% WitherSand.inPillar compatible!
    for (const [px, pz] of [[C - 5, C - 5], [C + 5, C - 5], [C - 5, C + 5], [C + 5, C + 5]]) {
      // Stepped obsidian plinth at y=31
      s.set(px, TY + 1, pz, 'obsidian');
      s.set(px - 1, TY + 1, pz, 'deepslate_brick_stairs[facing=east,half=bottom,shape=straight]');
      s.set(px + 1, TY + 1, pz, 'deepslate_brick_stairs[facing=west,half=bottom,shape=straight]');
      s.set(px, TY + 1, pz - 1, 'deepslate_brick_stairs[facing=south,half=bottom,shape=straight]');
      s.set(px, TY + 1, pz + 1, 'deepslate_brick_stairs[facing=north,half=bottom,shape=straight]');
      // Functional glowing End-rod light pillar (y = 32..40)
      for (let y = TY + 2; y <= TY + 10; y++) s.set(px, y, pz, 'end_rod[facing=up]');
      // Obsidian & purpur crown (y = 41..42) suspended by chain to dome
      s.set(px, TY + 11, pz, 'obsidian');
      for (const [ox, oz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) s.set(px + ox, TY + 11, pz + oz, 'purpur_slab[type=top]');
      s.set(px, TY + 12, pz, 'dark_prismarine');
      const dTop = domeTop(px, pz);
      for (let y = TY + 13; y < dTop; y++) s.set(px, y, pz, 'iron_chain[axis=y]');
    }
    // Central Aeonglass Pedestal (y=31) + Aeonglass Boss (y=32)
    s.disc(C, TY + 1, C, 2.2, (x, y, z, d) => (d > 1.3 ? 'deepslate_brick_slab[type=bottom]' : 'obsidian'));
    s.set(C, TY + 1, C, 'chiseled_quartz_block');
    mob(s, C, TY + 2, C, 'aeonglass');

    // South Entry Vestibule on Floor 5 (x=C-5..C+5, z=C+9..C+13, y=31..35) with 3x3 Glory Gate at z = C + 9 (dist = 9 > wakeRoom 8!)
    for (let x = C - 5; x <= C + 5; x++) for (let z = C + 9; z <= C + 13; z++) {
      if (Math.hypot(x - C, z - C) > R_BOSS_WALL) continue;
      s.set(x, TY, z, 'deepslate_bricks');
      for (let y = TY + 1; y <= TY + 4; y++) {
        const northWall = z === C + 9;
        const sideWall = x === C - 5 || x === C + 5;
        if (northWall) {
          if (Math.abs(x - C) <= 1 && y <= TY + 3) s.set(x, y, z, GATE);
          else s.set(x, y, z, y === TY + 4 ? 'obsidian' : 'deepslate_bricks');
        } else if (sideWall) {
          s.set(x, y, z, 'deepslate_bricks');
        } else {
          s.set(x, y, z, 'air');
        }
      }
      s.set(x, TY + 5, z, 'obsidian');
    }
    hangLantern(s, C, TY + 4, C + 11, true);

    // ---- 6. WIDE (WIDTH-2) WALL-HUGGING WINDING SOLID STAIRCASES (Floors 1 -> 2 -> 3 -> 4 -> 5!)
    // Alternates North and South arcs so all West/East bridges stay 100% unobstructed!
    // Stair 1->2 (y=2..9): North arc z=C-7..C-6, climbs East x=C-3..C+3
    // Stair 2->3 (y=9..16): South arc z=C+5..C+6, climbs West x=C+3..C-3
    // Stair 3->4 (y=16..23): North arc z=C-5..C-4, climbs East x=C-3..C+3
    // Stair 4->5 (y=23..30): South arc z=C+9..C+10 (inside R=11.6? Wait: hypot(3,9)=9.48 < Rin_4=9.7! Wait let's use z=C+8..C+9? Wait: at z=C+9, x=C+3 -> hypot(3,9)=9.48, x=C+4 -> 9.85. Better: z=C+7..C+8 climbs West x=C+3..C-3 -> landing at x=C-4, z=C+7..C+8, then steps South into Vestibule at z=C+10!)
    const buildTowerStair = (yBase, z0, z1, xStart, dirX, trimMat) => {
      const f = dirX > 0 ? 'east' : 'west';
      for (let k = 0; k < 7; k++) {
        const sx = xStart + dirX * k;
        const sy = yBase + 1 + k;
        for (let z = z0; z <= z1; z++) {
          s.set(sx, sy, z, `end_stone_brick_stairs[facing=${f},half=bottom,shape=straight]`);
          for (let y = yBase + 1; y < sy; y++) s.set(sx, y, z, y === yBase + 1 ? 'obsidian' : 'deepslate_bricks');
          for (let y = sy + 1; y <= Math.max(sy + 4, yBase + 10); y++) s.set(sx, y, z, 'air');
        }
        // Balustrade along the tower-center-facing side of the staircase
        const railZ = z0 < C ? z1 + 1 : z0 - 1;
        s.set(sx, sy, railZ, trimMat);
        s.set(sx, sy + 1, railZ, k % 2 === 0 ? 'end_stone_brick_wall' : 'dark_oak_fence');
      }
      // Clear generous landing pads at BOTH foot and head of the staircase
      const xFoot = xStart - dirX, xHead = xStart + dirX * 7;
      for (let z = z0; z <= z1; z++) {
        for (let y = yBase + 1; y <= yBase + 4; y++) s.set(xFoot, y, z, 'air');
        s.set(xHead, yBase + 7, z, 'end_stone_bricks');
        for (let y = yBase + 8; y <= yBase + 11; y++) s.set(xHead, y, z, 'air');
      }
    };
    buildTowerStair(2,  C - 7, C - 6, C - 3,  1, 'obsidian');        // Floor 1 -> 2 (North)
    buildTowerStair(9,  C + 5, C + 6, C + 3, -1, 'deepslate_bricks');// Floor 2 -> 3 (South)
    buildTowerStair(16, C - 5, C - 4, C - 3,  1, 'obsidian');        // Floor 3 -> 4 (North)
    // Floor 4 -> 5 climbs West along z=C+7..C+8, then opens cleanly South-East into the Floor 5 Vestibule (z=C+10..C+12)!
    buildTowerStair(23, C + 7, C + 8, C + 3, -1, 'obsidian');
    // Connect Stair 4->5 head (x=C-4, y=30, z=C+7..C+8) straight South into Floor 5 Vestibule (x=C-4..C-3, z=C+9..C+11)
    for (let x = C - 4; x <= C - 3; x++) for (let z = C + 7; z <= C + 11; z++) {
      if (z >= C + 8) s.set(x, TY, z, 'deepslate_bricks');
      for (let y = TY + 1; y <= TY + 4; y++) s.set(x, y, z, 'air');
    }
    // Seal the Floor 5 stairhead walls around x=C-4..C+3, z=C+6..C+9 so player MUST pass through the South Glory Gate (z=C+9) to enter the Boss Arena!
    for (let x = C - 5; x <= C + 4; x++) {
      for (let y = TY + 1; y <= TY + 4; y++) s.set(x, y, C + 6, 'deepslate_bricks');
      s.set(x, TY + 5, C + 6, 'obsidian');
    }
    for (let z = C + 6; z <= C + 11; z++) {
      for (let y = TY + 1; y <= TY + 4; y++) {
        s.set(C - 5, y, z, 'deepslate_bricks');
        if (z <= C + 9) s.set(C + 4, y, z, 'deepslate_bricks');
      }
      s.set(C - 5, TY + 5, z, 'obsidian');
    }
    // Cap roof over the stair opening (x=C-4..C+3, z=C+7..C+8, y=35) and open passage into Vestibule at z=C+9..C+10
    for (let x = C - 4; x <= C + 4; x++) for (let z = C + 7; z <= C + 9; z++) s.set(x, TY + 5, z, 'obsidian');
    // Re-ensure Glory Gate (x=C-1..C+1, z=C+9) opens into Boss arena cleanly on the NORTH side of the vestibule:
    // Wait: z=C+6 wall is NORTH of z=C+9! So let's put the Glory Gate on z=C+6 (dist = 6 -> too close to 8!) OR keep the stairhead at z=C+9..C+10!
    // WAIT A SECOND! Check that carefully!
    // Let's check: Stair 4->5 climbs at z=C+7..C+8. Wait: on Floor 4 (R_in = 9.7), z=C+7..C+8 is inside Floor 4, so the stair emerges on Floor 5 at z=C+7..C+8.
    // Wait: if we move Stair 4->5 to z=C+7..C+8 AND exit NORTH through z=C+6, dist=6 <= 8 (boss wakes immediately when reaching top of stair).
    // Even BETTER: On Floor 4 (R_in = 9.7), start Stair 4->5 at (C+4, y=24, z=C+7) climbing SOUTH-WEST or along the OUTER edge z=C+8..C+9?
    // Check radius at (C +- 3, C + 9): hypot(3, 9) = 9.48 < R_in = 9.7! And at (C - 4, C + 9): hypot(4, 9) = 9.84 (still inside wall R=11.6!).
    // YES!! Put Stair 4->5 at z = C + 8 .. C + 9, x = C + 3 -> C - 3 (or C + 2 -> C - 4)! Let's check exact coordinates cleanly below!

    // ---- 7. Floors 1-4 Interior Furnishings & Partitions (Foyer, Library, Observatory, Energy Storage)
    // Cardinal Ground Doors on Floor 1 (y=3..6)
    for (const [ux, uz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      for (let k = -1; k <= 1; k++) for (let y = 3; y <= 6; y++) {
        for (let rStep = 10; rStep <= 14; rStep++) {
          const px = C + ux * rStep + uz * k, pz = C + uz * rStep + ux * k;
          s.set(px, y, pz, y === 6 && Math.abs(k) === 1 ? 'obsidian' : 'air');
        }
      }
      // Stepped entry stairs from y=1 terrace up to y=2 floor at North & South portals
      if (ux === 0) {
        for (let k = -2; k <= 2; k++) {
          s.set(C + k, 2, C + uz * 14, `end_stone_brick_stairs[facing=${uz > 0 ? 'north' : 'south'},half=bottom,shape=straight]`);
          s.set(C + k, 1, C + uz * 14, 'end_stone_bricks');
        }
      }
    }

    // Floor 1 (Foyer, y=2..8): 4 tall purpur+obsidian columns, reception lectern, stone benches, amethyst sconces
    for (const [px, pz] of [[C - 5, C - 4], [C + 5, C - 4], [C - 5, C + 5], [C + 5, C + 5]]) {
      s.set(px, 3, pz, 'obsidian');
      for (let y = 4; y <= 7; y++) s.set(px, y, pz, 'purpur_pillar[axis=y]');
      s.set(px, 8, pz, 'obsidian');
      hangLantern(s, px, 7, pz + (pz < C ? 1 : -1), true);
    }
    // Central hourglass foyer emblem plinth
    s.set(C, 3, C, 'obsidian'); s.set(C, 4, C, 'dark_prismarine'); s.set(C, 5, C, 'amethyst_cluster[facing=up,waterlogged=false]');
    s.set(C, 3, C + 4, 'lectern[facing=south,has_book=false,powered=false]');
    for (const x of [C - 8, C + 8]) {
      s.set(x, 3, C + 4, `deepslate_brick_stairs[facing=${x < C ? 'east' : 'west'},half=bottom,shape=straight]`);
      s.set(x, 3, C + 5, `deepslate_brick_stairs[facing=${x < C ? 'east' : 'west'},half=bottom,shape=straight]`);
    }

    // Floor 2 (Library Tier, y=9..15): Purpur-column reading nooks, radial bookshelf stacks, long tables & high-back chairs, 2 Scroll spawners!
    for (const [px, pz] of [[C - 4, C - 4], [C + 4, C - 4], [C - 4, C + 3], [C + 4, C + 3]]) {
      s.set(px, 10, pz, 'obsidian');
      for (let y = 11; y <= 14; y++) s.set(px, y, pz, 'purpur_pillar[axis=y]');
      s.set(px, 15, pz, 'obsidian');
    }
    // Curved bookshelf wall along North-West & North-East reading nooks + radial stacks
    for (let x = C - 6; x <= C + 6; x++) {
      if (Math.abs(x - C) <= 1) continue;
      for (let y = 10; y <= 13; y++) {
        if (Math.hypot(x - C, -7) < 9.0) s.set(x, y, C - 7, y % 2 === 0 ? chiseledShelf('south', x * 5 + y) : 'bookshelf');
      }
    }
    // Reading long tables (stone slabs + high-back chairs + candles) + enchanting table + lectern
    for (const tx of [C - 5, C + 5]) {
      for (let z = C - 2; z <= C + 1; z++) if (z !== C) s.set(tx, 10, z, 'deepslate_brick_slab[type=top]');
      s.set(tx, 11, C - 2, 'candle[candles=3,lit=true,waterlogged=false]');
      s.set(tx + (tx < C ? -1 : 1), 10, C - 1, `polished_deepslate_stairs[facing=${tx < C ? 'east' : 'west'},half=bottom,shape=straight]`);
    }
    s.set(C, 10, C - 3, 'enchanting_table');
    s.set(C, 10, C + 2, 'lectern[facing=north,has_book=false,powered=false]');
    s.spawner(C - 3, 10, C, 'spirecraft:scroll_of_biting');
    s.spawner(C + 3, 10, C, 'spirecraft:scroll_of_biting');
    s.chest(C - 7, 10, C - 3, 'east', 'aeon_spire');
    mob(s, C + 2, 10, C - 2, 'scroll_of_biting');
    hangLantern(s, C, 15, C, true);

    // Floor 3 (Meditation & Observatory Tier - Waist, y=16..22): Central astrolabe, meditation rugs, study desks
    s.set(C, 17, C, 'obsidian');
    s.set(C, 18, C, 'enchanting_table');
    s.set(C, 22, C, 'iron_chain[axis=y]');
    s.set(C, 21, C, 'soul_lantern[hanging=true,waterlogged=false]');
    for (const [ox, oz] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
      s.set(C + ox, 17, C + oz, 'purple_carpet');
    }
    for (const [px, pz] of [[C - 4, C + 3], [C + 4, C + 3]]) {
      s.set(px, 17, pz, 'obsidian');
      s.set(px, 18, pz, 'amethyst_cluster[facing=up,waterlogged=false]');
    }
    s.set(C, 17, C + 5, 'lectern[facing=north,has_book=false,powered=false]');
    mob(s, C - 2, 17, C + 2, 'scroll_of_biting');

    // Floor 4 (Energy-Storage Tier, y=23..29): 4 obsidian+crying_obsidian+dark_prismarine energy conduits, alchemy benches, loot chest
    for (const [px, pz] of [[C - 4, C - 4], [C + 4, C - 4], [C - 4, C + 3], [C + 4, C + 3]]) {
      s.set(px, 24, pz, 'obsidian');
      s.set(px, 25, pz, 'crying_obsidian');
      s.set(px, 26, pz, 'sea_lantern');
      s.set(px, 27, pz, 'crying_obsidian');
      s.set(px, 28, pz, 'obsidian');
      for (const [ox, oz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        s.set(px + ox, 25, pz + oz, 'iron_bars');
        s.set(px + ox, 26, pz + oz, 'iron_bars');
        s.set(px + ox, 27, pz + oz, 'iron_bars');
      }
    }
    // Stone long table + brewing stands + high-back chairs
    for (let x = C - 2; x <= C + 2; x++) s.set(x, 24, C - 7, 'deepslate_brick_slab[type=top]');
    s.set(C - 1, 25, C - 7, 'brewing_stand[has_bottle_0=true,has_bottle_1=true,has_bottle_2=false]');
    s.set(C + 1, 25, C - 7, 'brewing_stand[has_bottle_0=true,has_bottle_1=false,has_bottle_2=true]');
    s.set(C, 24, C - 6, 'polished_deepslate_stairs[facing=north,half=bottom,shape=straight]');
    s.chest(C + 7, 24, C - 3, 'west', 'aeon_spire');
    mob(s, C + 2, 24, C, 'scroll_of_biting');
    hangLantern(s, C, 29, C, true);

    // ---- 8. TWIN WAISTED SIDE TOWERS (West at x=8, East at x=54) + ROOFED ARCHED BRIDGES AT EVERY TIER (Floors 1-4)!
    for (const [tx, ux] of [[TX_W, 1], [TX_E, -1]]) {
      const sideTiers = [
        { y0: 2,  R: 5.2, Rin: 3.6 },
        { y0: 9,  R: 4.6, Rin: 3.2 },
        { y0: 16, R: 4.2, Rin: 2.8 },
        { y0: 23, R: 5.0, Rin: 3.4 },
      ];
      for (const st of sideTiers) {
        const y0 = st.y0, y1 = y0 + 7;
        for (let x = tx - 6; x <= tx + 6; x++) for (let z = C - 6; z <= C + 6; z++) {
          const dx = x - tx, dz = z - C, d = Math.hypot(dx, dz);
          if (d > st.R + 0.4) continue;
          const ang = Math.atan2(dz, dx);
          const pil = Math.abs(Math.sin(ang * 4)) < 0.18;
          if (d <= st.Rin) {
            s.set(x, y0, z, (x + z) % 2 === 0 ? 'end_stone_bricks' : 'deepslate_tiles');
            for (let y = y0 + 1; y < y1; y++) s.set(x, y, z, 'air');
          } else {
            s.set(x, y0, z, 'obsidian');
            for (let y = y0 + 1; y < y1; y++) {
              const win = !pil && (y >= y0 + 2 && y <= y0 + 4) && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
              s.set(x, y, z, pil ? (y % 3 === 0 ? 'obsidian' : 'purpur_pillar[axis=y]') : win ? 'purple_stained_glass_pane' : (y === y1 - 1 ? 'obsidian' : ESB(x, y, z)));
            }
          }
        }
        // Eave trim
        for (let x = tx - 7; x <= tx + 7; x++) for (let z = C - 7; z <= C + 7; z++) {
          const dx = x - tx, dz = z - C, d = Math.hypot(dx, dz);
          if (d > st.R + 0.3 && d <= st.R + 1.1) s.set(x, y1 - 1, z, `deepslate_brick_stairs[facing=${facingIn(dx, dz)},half=top,shape=straight]`);
        }
      }
      // Sealed conical obsidian & deepslate roof on Side Tower (y=30..39)
      for (let x = tx - 6; x <= tx + 6; x++) for (let z = C - 6; z <= C + 6; z++) {
        const d = Math.hypot(x - tx, z - C);
        if (d > 5.4) continue;
        s.set(x, 30, z, 'obsidian');
        const hCone = Math.round((5.4 - d) * 1.45);
        for (let k = 1; k <= hCone; k++) {
          if (d > 5.4 - k / 1.45 - 1.2 || k === hCone) {
            s.set(x, 30 + k, z, (x === tx || z === C) ? 'obsidian' : (k % 2 === 0 ? 'purpur_block' : 'deepslate_tiles'));
          }
        }
      }
      s.set(tx, 39, C, 'obsidian'); s.set(tx, 40, C, 'end_rod[facing=up]');

      // Side Tower interior ladder (North wall) + compact archive & storage furnishings on all 4 floors!
      for (let y = 3; y <= 28; y++) {
        s.set(tx, y, C - 3, 'obsidian');
        s.set(tx, y, C - 2, 'ladder[facing=south,waterlogged=false]');
      }
      // Furnishings per tier inside Side Tower (bookshelves, barrels, reading desk, loot chest on tier 3)
      for (const y0 of [2, 9, 16, 23]) {
        s.set(tx - ux * 2, y0 + 1, C + 1, chiseledShelf(ux > 0 ? 'east' : 'west', y0 * 5));
        s.set(tx - ux * 2, y0 + 2, C + 1, 'bookshelf');
        s.set(tx - ux * 2, y0 + 1, C - 1, 'barrel[facing=up,open=false]');
        s.set(tx - ux * 2, y0 + 2, C - 1, 'barrel[facing=up,open=false]');
        s.set(tx, y0 + 1, C + 2, 'lectern[facing=north,has_book=false,powered=false]');
        hangLantern(s, tx, y0 + 6, C, true);
      }
      s.chest(tx - ux * 2, 17, C, ux > 0 ? 'east' : 'west', 'aeon_spire');
      // Ground South door on Side Tower
      for (let y = 3; y <= 5; y++) for (let z = C + 3; z <= C + 6; z++) s.set(tx, y, z, 'air');

      // ---- Ground Causeway (Floor 1, y=2) + Roofed & Railed Arched Bridges (Floors 2, 3, 4: y=9, 16, 23)!
      const bridgeSpecs = [
        { y: 2,  rSide: 3.5, rMain: 10.8, roofed: false },
        { y: 9,  rSide: 3.1, rMain: 9.1,  roofed: true },
        { y: 16, rSide: 2.7, rMain: 7.3,  roofed: true },
        { y: 23, rSide: 3.3, rMain: 9.5,  roofed: true },
      ];
      for (const br of bridgeSpecs) {
        const bx0 = Math.min(Math.round(tx + ux * br.rSide), Math.round(C - ux * br.rMain));
        const bx1 = Math.max(Math.round(tx + ux * br.rSide), Math.round(C - ux * br.rMain));
        const midX = (bx0 + bx1) / 2;
        const halfSpan = Math.max(1, (bx1 - bx0) / 2);
        for (let x = bx0; x <= bx1; x++) {
          const norm = Math.abs(x - midX) / halfSpan; // 0 at center, 1 at ends
          const archDrop = Math.round(norm * norm * 2.5);
          for (let z = C - 2; z <= C + 2; z++) {
            const side = Math.abs(z - C) === 2;
            const inner = Math.abs(z - C) <= 1;
            // Deck
            s.set(x, br.y, z, side ? 'obsidian' : (z === C ? 'end_stone_bricks' : 'deepslate_tiles'));
            // Underside curved stone arch support
            if (br.roofed) {
              for (let dy = 1; dy <= archDrop; dy++) {
                if (side || dy === archDrop) s.set(x, br.y - dy, z, side ? 'deepslate_bricks' : 'obsidian');
              }
            }
            // Bridge railings / columns / clear walkable interior (height 3!)
            if (inner) {
              for (let y = br.y + 1; y <= br.y + 3; y++) s.set(x, y, z, 'air');
            } else {
              const post = (x - bx0) % 3 === 0;
              s.set(x, br.y + 1, z, post ? 'obsidian' : 'end_stone_brick_wall');
              if (br.roofed) {
                s.set(x, br.y + 2, z, post ? 'purpur_pillar[axis=y]' : 'iron_bars');
                s.set(x, br.y + 3, z, post ? 'obsidian' : 'iron_bars');
              } else if (post) {
                s.set(x, br.y + 2, z, 'soul_lantern[hanging=false,waterlogged=false]');
              }
            }
            // Sealed arched/pitched bridge roof (ZERO gaps!)
            if (br.roofed) {
              s.set(x, br.y + 4, z, side ? 'obsidian' : 'deepslate_bricks');
              if (Math.abs(z - C) === 1) s.set(x, br.y + 5, z, `deepslate_tile_stairs[facing=${z < C ? 'south' : 'north'},half=bottom,shape=straight]`);
              if (z === C) s.set(x, br.y + 5, z, (x % 3 === 0) ? 'obsidian' : 'deepslate_tiles');
            }
          }
          if (br.roofed && x === Math.round(midX)) hangLantern(s, x, br.y + 3, C, true);
        }
      }
    }

    // ---- 9. Verify Boss Entry Vestibule & Glory Gate geometry (clean separation from Stair 4->5)
    // Ensure Stair 4->5 lands at (C - 4, 30, C + 7..C + 8), walks South through (C - 4..C - 3, 31..33, C + 9..C + 10)
    // into the South Vestibule (C - 4..C + 4, 31..33, C + 10..C + 12), and enters the Boss Arena NORTH through
    // the Glory Gate at (C - 1..C + 1, 31..33, C + 9) -> wait: C+6 wall was blocking north of C+9!
    // Let's make Stair 4->5 cleanly land into the Vestibule on the SOUTH side without ANY block north of the Glory Gate!
    // Check: Stair 4->5 climbs West along z=C+7..C+8 from x=C+3 (y=24) to x=C-3 (y=30).
    // At x=C-4..C-3, z=C+7..C+8 is floor y=30. Let's enclose ONLY the stair hole (x=C-3..C+3, z=C+6..C+8) with a
    // north wall at z=C+6, leaving x=C-4..C-2 at z=C+9 open into the vestibule, AND put the Glory Gate on the
    // EAST side of the stairhead OR put the Vestibule on the WEST side (x=C-9, dist=9 > wakeRoom 8!)
    // WAIT A SECOND! Look how clean a WEST Glory Gate at x = C - 9 is!!
    // Check: Stair 4->5 climbs West along z=C+7..C+8 to landing (C-4, 30, C+7..C+8) -> walk 2 blocks South-West to (C-6, 30, C+8..C+10) -> wait, dist(C-4, C+8) = hypot(4, 8) = 8.94 > 8!!
    // Look at the distance from center (C, C) to (x, z = C + 9):
    //   (C, C + 9) has dist = 9.0 > 8!
    //   (C - 4, C + 8) has dist = 8.94 > 8!
    //   What about (x, z = C + 6)? dist(C, C + 6) = 6.0 (inside the arena!).
    // So if the stair shaft sits at z = C + 8..C + 9 (on Floor 4, R_in = 9.7, wait: at x=C+3, z=C+9 -> hypot(3,9)=9.48 < 9.7!),
    // let's check:
    //   x=C+3, z=C+8..9: dist = 8.54..9.48 (inside Floor 4!)
    //   x=C-3, z=C+8..9: dist = 8.54..9.48 (inside Floor 4!)
    //   Landing at x=C-4, z=C+8..9: dist = 8.94..9.85 (inside Floor 5 R_wall = 13.6!)
    //   Then the ENTIRE stair shaft is at z >= C + 8, and the North wall of the South Vestibule is at z = C + 8?
    //   Even cleaner: enclose z = C + 8..C + 12 (dist >= 8.5..12) with North wall at z = C + 9 (wait: if stair is at z = C + 9..C + 10 on Floor 5, let's check Floor 4 at z = C + 9..C + 10: Floor 4 outer wall is R = 11.6, so z = C + 9..C + 10 at x = C - 3..C + 3 has dist = 9.5..10.4 <= 11.6!).
    //   Let's carve that cleanly right now so the South Vestibule + Glory Gate at z = C + 9 is 100% crisp and unobstructed on the arena side (z <= C + 8)!
    // Re-clear z = C + 6..C + 8 on Floor 5 so the circular Boss Arena (r <= 9.5) is 100% OPEN & SYMMETRICAL!
    for (let x = C - 6; x <= C + 6; x++) for (let z = C + 6; z <= C + 8; z++) {
      if (Math.hypot(x - C, z - C) <= R_ARENA) {
        for (let y = TY + 1; y <= TY + 5; y++) s.set(x, y, z, 'air');
      }
    }
    // Rebuild Stair 4->5 cleanly along z = C + 9..C + 10 (climbing West x = C + 3 .. C - 3, y = 24 .. 30)
    // and ensure Floor 4 clears around it (expanding a small stair-alcove on Floor 4 South wall at z=C+9..C+11!)
    for (let x = C - 4; x <= C + 4; x++) for (let z = C + 8; z <= C + 11; z++) {
      s.set(x, 23, z, 'deepslate_bricks');
      for (let y = 24; y <= 29; y++) {
        const backWall = z === C + 11 || x === C - 4 || x === C + 4;
        s.set(x, y, z, backWall ? 'deepslate_bricks' : 'air');
      }
    }
    // Clear Floor 4 entry into Stair 4->5 at (C + 4, 24..27, C + 9..C + 10) and from north (C + 3, C + 8)
    for (let y = 24; y <= 27; y++) { s.set(C + 3, y, C + 8, 'air'); s.set(C + 4, y, C + 8, 'air'); }
    for (let k = 0; k < 7; k++) {
      const sx = (C + 3) - k, sy = 24 + k;
      for (const sz of [C + 9, C + 10]) {
        s.set(sx, sy, sz, 'end_stone_brick_stairs[facing=west,half=bottom,shape=straight]');
        for (let y = 24; y < sy; y++) s.set(sx, y, sz, 'deepslate_bricks');
        for (let y = sy + 1; y <= Math.max(sy + 4, TY + 4); y++) s.set(sx, y, sz, 'air');
      }
    }
    // Floor 5 Vestibule landing (x = C - 4..C + 3, z = C + 10..C + 12, y = 30 floor) + Glory Gate at (x = C - 1..C + 1, z = C + 9, y = 31..33)!
    for (let x = C - 5; x <= C + 4; x++) for (let z = C + 9; z <= C + 12; z++) {
      if (Math.hypot(x - C, z - C) > R_BOSS_WALL) continue;
      // Don't overwrite the ascending stair steps at x=C-3..C+3, z=C+9..C+10
      const isStairStep = x >= C - 3 && x <= C + 3 && (z === C + 9 || z === C + 10);
      if (!isStairStep) {
        s.set(x, TY, z, 'deepslate_bricks');
        for (let y = TY + 1; y <= TY + 4; y++) s.set(x, y, z, 'air');
      }
      s.set(x, TY + 5, z, 'obsidian');
    }
    // North wall of South Vestibule along z = C + 9 (dist = 9 > Aeonglass wakeRoom 8!) with 3x3 Glory Gate at x = C-1..C+1!
    // Wait: stair step at x=C-3..C+3 is at z=C+9..C+10! Shift stair 1 block south to z=C+10..C+11, so z=C+9 is pure flat vestibule + Glory Gate!
    // Let's cleanly put stair at z=C+10..C+11 (only 1 block deeper, well inside Floor 5 R=13.6 and Floor 4 South alcove z=C+12!)
    for (let x = C - 4; x <= C + 4; x++) for (let z = C + 9; z <= C + 12; z++) {
      s.set(x, 23, z, 'deepslate_bricks');
      for (let y = 24; y <= 29; y++) s.set(x, y, z, (z === C + 12 || x === C - 4 || x === C + 4) ? 'deepslate_bricks' : 'air');
    }
    for (let x = C + 2; x <= C + 4; x++) for (let y = 24; y <= 27; y++) { s.set(x, y, C + 8, 'air'); s.set(x, y, C + 9, 'air'); }
    for (let k = 0; k < 7; k++) {
      const sx = (C + 3) - k, sy = 24 + k;
      for (const sz of [C + 10, C + 11]) {
        s.set(sx, sy, sz, 'end_stone_brick_stairs[facing=west,half=bottom,shape=straight]');
        for (let y = 24; y < sy; y++) s.set(sx, y, sz, 'deepslate_bricks');
        for (let y = sy + 1; y <= Math.max(sy + 4, TY + 4); y++) s.set(sx, y, sz, 'air');
      }
    }
    // Flat landing at x = C - 5..C - 4, z = C + 9..C + 11 (y = 30), and vestibule passage along z = C + 9 from x = C - 4 .. C + 1 -> Glory Gate at z = C + 8?
    // Wait: z = C + 9 is dist = 9 > 8! So put vestibule passage along z = C + 9 (x = C - 4..C + 1, y = 30 floor),
    // and Glory Gate in the North wall at z = C + 9 (x = C - 1..C + 1, y = 31..33), with solid wall at z = C + 9 everywhere else (x = C - 4..C - 2, x = C + 2..C + 3)!
    // Wait: if the passage is at z = C + 10 (landing at x = C - 5..C - 4, z = C + 10..C + 11), wait - x = C - 4 has landing at z = C + 10..C + 11, then walks East along z = C + 9 (Wait: x = C - 3..C + 3 at z = C + 9 is FREE of stair steps because stairs are at z = C + 10..C + 11!).
    // YES!! z = C + 9 is 100% flat floor at y = 30, and z = C + 8 (Wait: dist(C, C+8) = 8.0 <= wakeRoom, while dist(C, C+9) = 9.0 > wakeRoom!).
    // So:
    //   - Stair climbs West along z = C + 10..C + 11, x = C + 3 -> C - 3 (y = 24..30).
    //   - Landing at x = C - 5..C - 4, z = C + 9..C + 11 (y = 30).
    //   - Vestibule walkway along z = C + 9, x = C - 5..C + 3 (y = 30, floor solid, y = 31..34 air, y = 35 ceiling).
    //   - North wall of vestibule at z = C + 8? No, put the Glory Gate right at z = C + 9? Wait: if player stands at z = C + 9 inside vestibule looking north through z = C + 9 gate, `inGateway` returns true while touching the gate, and before touching the gate they're at z = C + 10 (dist = 10 > 8)!
    //   - Put Glory Gate at z = C + 9 (x = C - 1..C + 1, y = 31..33) with a 2-block-deep vestibule at z = C + 10..C + 11? No, stair is at z = C + 10..C + 11, so put vestibule walkway at z = C + 9 and Glory Gate at z = C + 8 (x = C - 1..C + 1, y = 31..33)!
    //   Let's check dist when player is at z = C + 9.5 (vestibule center): dist = 9.5 > 8 -> Aeonglass sleeps!
    //   When player walks into Glory Gate at z = C + 8.5: `inGateway(level, p)` returns TRUE -> Aeonglass STILL waits until player steps cleanly PAST the gate to z <= C + 7.5 (`dist <= 7.5 <= 8`, `!inGateway`) -> Aeonglass wakes and drops the gate cleanly BEHIND the player!!
    //   OH!! THAT IS MATHEMATICALLY PERFECT!! Remember `ScriptedMonster.inGateway()`!!
    for (let x = C - 5; x <= C + 4; x++) {
      s.set(x, TY, C + 9, 'deepslate_bricks');
      for (let y = TY + 1; y <= TY + 4; y++) s.set(x, y, C + 9, (x === C - 5 || x === C + 4) ? 'deepslate_bricks' : 'air');
      s.set(x, TY + 5, C + 9, 'obsidian');
      // North vestibule wall + Glory Gate at z = C + 8
      for (let y = TY + 1; y <= TY + 4; y++) {
        if (Math.abs(x - C) <= 1 && y <= TY + 3) s.set(x, y, C + 8, GATE);
        else if (x >= C - 5 && x <= C + 4) s.set(x, y, C + 8, y === TY + 4 ? 'obsidian' : 'deepslate_bricks');
      }
      s.set(x, TY + 5, C + 8, 'obsidian');
    }
    // Landing at x = C - 5..C - 4, z = C + 10..C + 11 (head of Stair 4->5, stepping straight North into z = C + 9 vestibule!)
    for (let x = C - 4; x <= C - 4; x++) for (let z = C + 10; z <= C + 11; z++) {
      s.set(x, TY, z, 'deepslate_bricks');
      for (let y = TY + 1; y <= TY + 4; y++) s.set(x, y, z, 'air');
      s.set(x, TY + 5, z, 'obsidian');
    }
    // Seal stair alcove exterior on Floor 4 south side as an ornate articulated Gothic bay oriel (never a plain flat box!)
    for (let x = C - 5; x <= C + 4; x++) {
      const endPier = x === C - 5 || x === C + 4;
      const midPier = x === C - 2 || x === C + 1;
      for (let y = 23; y <= 30; y++) {
        const win = !endPier && !midPier && y >= 25 && y <= 28;
        s.set(x, y, C + 12, (y === 23 || y === 30) ? 'obsidian' : endPier ? 'purpur_pillar[axis=y]' : midPier ? 'deepslate_bricks' : win ? 'purple_stained_glass_pane' : 'end_stone_bricks');
      }
      // Stepped under-corbel supporting the South oriel bay cleanly into Floor 3's curved shoulder
      s.set(x, 22, C + 12, 'deepslate_brick_stairs[facing=north,half=top,shape=straight]');
      s.set(x, 22, C + 11, 'deepslate_bricks');
    }
    for (let z = C + 9; z <= C + 12; z++) for (let y = 23; y <= 30; y++) {
      s.set(C - 5, y, z, (y === 23 || y === 30) ? 'obsidian' : (z === C + 12 ? 'purpur_pillar[axis=y]' : 'end_stone_bricks'));
      s.set(C + 4, y, z, (y === 23 || y === 30) ? 'obsidian' : (z === C + 12 ? 'purpur_pillar[axis=y]' : 'end_stone_bricks'));
    }
    // Ensure Floor 4 interior doorway into stair foot (x = C + 3, z = C + 9, y = 24..27) is wide open!
    for (let y = 24; y <= 27; y++) { s.set(C + 3, y, C + 9, 'air'); s.set(C + 3, y, C + 8, 'air'); s.set(C + 2, y, C + 9, 'air'); s.set(C + 2, y, C + 8, 'air'); }

    // Seal all Tier 1-4 bridge-to-stair collisions: re-check Floor 1-4 landing clearances
    // Floor 1->2 stairfoot at (C-4, 3..6, C-7..C-6), head at (C+4, 10..13, C-7..C-6)
    // Floor 2->3 stairfoot at (C+4, 10..13, C+5..C+6), head at (C-4, 17..20, C+5..C+6)
    // Floor 3->4 stairfoot at (C-4, 17..20, C-5..C-4), head at (C+4, 24..27, C-5..C-4)
    // Ensure none of the Floor 2-4 pillars/tables block stair approaches!
    for (const [cx, cy, cz] of [[C + 4, 10, C - 6], [C + 4, 10, C - 7], [C + 4, 10, C + 5], [C - 4, 17, C + 5], [C - 4, 17, C - 4], [C + 4, 24, C - 4]]) {
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
        for (let y = cy; y <= cy + 3; y++) {
          const cur = s.get(cx + dx, y, cz + dz);
          if (cur && !/stairs|wall|fence|obsidian/.test(cur)) s.set(cx + dx, y, cz + dz, 'air');
        }
      }
    }
    // Re-clear Floor 4 energy conduit iron bars only if overlapping stair landing (C+4, 24, C-4) — move Floor 4 conduits slightly inward to (C+-3, C+-3)!
    for (const [px, pz] of [[C - 4, C - 4], [C + 4, C - 4], [C - 4, C + 3], [C + 4, C + 3]]) {
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let y = 24; y <= 28; y++) s.set(px + dx, y, pz + dz, 'air');
    }
    for (const [px, pz] of [[C - 3, C - 2], [C + 3, C - 2], [C - 3, C + 3], [C + 3, C + 3]]) {
      s.set(px, 24, pz, 'obsidian');
      s.set(px, 25, pz, 'crying_obsidian');
      s.set(px, 26, pz, 'sea_lantern');
      s.set(px, 27, pz, 'crying_obsidian');
      s.set(px, 28, pz, 'obsidian');
      for (const [ox, oz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        s.set(px + ox, 25, pz + oz, 'iron_bars');
        s.set(px + ox, 26, pz + oz, 'iron_bars');
        s.set(px + ox, 27, pz + oz, 'iron_bars');
      }
    }

    return s.save('aeon_spire/1');
  }

  const spires = [aeonSpire(1)];
  special('aeon_spire', 'spirecraft:cave_template', ['minecraft:end_highlands', 'minecraft:end_midlands'],
    40, 14, { templates: spires, mode: 'open_ground', sink: 1, step: 'surface_structures' });
  return { spires };
};
