// Glory rework (issue #54) - End Boss structure: aeon_spire (永世沙漏尖塔); see aeonSpire() for the layout.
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

  // Issue #54 rewrite (user, 2026-12-20: "make the hourglass tower bigger, the fight in the middle is small; its stairs
  // only purpur slabs, one by one along the wall, a block up each, two wide; no high-contrast deepslate dots on the
  // end stone; new blocks from vanilla ones crafted with the wither sand - ancient end stone bricks, eroded purpur").
  // An hourglass of five drums on a round terrace: the foyer (R 15.5), the library (R 13), the observatory waist
  // (R 11), the flaring store (R 17.5) and the boss hall (R 19.5) under a ribbed dome. Every storey is 7 high and
  // climbed by a two-wide spiral of floating purpur slabs against a wall (a curved screen wall where the next storey is
  // narrower). The boss hall: an 11-radius arena (Aeonglass wakes at 11) inside a ring of bookshelves, an ambulatory
  // round that where the last stair arrives, and a Glory Gate through the shelves on the south. Twin side towers on
  // bridged storeys east and west. Palette: end stone bricks and the new ancient end stone bricks (one hue), purpur
  // and the new eroded purpur bricks for trim, obsidian only in the arena floor's hourglass.
  function aeonSpire(seed) {
    void seed;
    const W = 81, D = 81, Hh = 76, s = new Struct(W, Hh, D);
    const C = 40;
    const AE = 'spirecraft:ancient_end_stone_bricks', AE_ST = 'spirecraft:ancient_end_stone_brick_stairs', AE_W = 'spirecraft:ancient_end_stone_brick_wall';
    const EP = 'spirecraft:eroded_purpur_bricks', EP_ST = 'spirecraft:eroded_purpur_brick_stairs', EP_SL = 'spirecraft:eroded_purpur_brick_slab';
    const ESB = (x, y, z) => (H(x, y, z) < 0.22 ? AE : 'end_stone_bricks');
    const stair = (b, f, half = 'bottom') => `${b}[facing=${f},half=${half},shape=straight]`;
    const dist = (x, z) => Math.hypot(x - C, z - C);
    const angOf = (x, z) => Math.atan2(z - C, x - C);
    const disc = (r1, fn, r0 = -1) => {
      const R = Math.ceil(r1 + 1);
      for (let x = C - R; x <= C + R; x++) for (let z = C - R; z <= C + R; z++) { const d = dist(x, z); if (d > r0 && d <= r1) fn(x, z, d, angOf(x, z)); }
    };
    const TAU = 2 * Math.PI;
    const angIn = (a, a0, a1) => { const t = ((a - a0) % TAU + 2 * TAU) % TAU; return t < a1 - a0; };
    const deg = d => d * Math.PI / 180;
    const isEmpty = st => !st || st === 'air';

    // ---- 1. terrace: end stone round the tower, the side towers and the causeway
    const TXW = C - 31, TXE = C + 31;
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
      const dm = dist(x, z), dw = Math.hypot(x - TXW, z - C), de = Math.hypot(x - TXE, z - C);
      const causeway = Math.abs(z - C) <= 3 && x >= TXW && x <= TXE;
      if (dm <= 26.5 || dw <= 8.5 || de <= 8.5 || causeway) s.set(x, 0, z, 'end_stone');
      if (dm <= 25 || dw <= 7.5 || de <= 7.5 || causeway) {
        const rim = dm > 23.8 && dw > 7 && de > 7 && !causeway;
        const ring = Math.abs(dm - 21.5) < 0.6;
        s.set(x, 1, z, rim ? AE : ring ? EP : causeway && Math.abs(z - C) === 3 ? AE : ESB(x, 1, z));
      }
    }
    for (let i = 0; i < 16; i++) {   // low lantern posts round the terrace
      const a = (i / 16) * TAU + Math.PI / 16, bx = Math.round(C + Math.cos(a) * 23.6), bz = Math.round(C + Math.sin(a) * 23.6);
      if (Math.abs(bz - C) <= 4 || Math.abs(bx - C) <= 3) continue;
      s.set(bx, 2, bz, AE).set(bx, 3, bz, AE_W).set(bx, 4, bz, 'end_rod[facing=up]');
    }

    // ---- 2. the drums
    const TIERS = [
      { y0: 2, R: 15.5, Rin: 13.5 },
      { y0: 9, R: 13, Rin: 11 },
      { y0: 16, R: 11, Rin: 9 },
      { y0: 23, R: 17.5, Rin: 15.5 },
    ];
    const drum = (y0, y1, R, Rin, floor) => {
      disc(R + 0.45, (x, z, d, a) => {
        if (d <= Rin) { s.set(x, y0, z, floor(x, z, d, a)); for (let y = y0 + 1; y < y1; y++) s.set(x, y, z, 'air'); return; }
        const outer = d > R - 0.9, pil = Math.abs(Math.sin(a * 4)) < 0.14, slot = Math.abs(Math.sin(a * 8)) > 0.9 && !pil;
        s.set(x, y0, z, AE);
        for (let y = y0 + 1; y < y1; y++) {
          const w = slot && y >= y0 + 2 && y <= y1 - 3;
          if (w) s.set(x, y, z, outer ? 'air' : 'purple_stained_glass_pane');
          else if (pil && outer) s.set(x, y, z, y === y0 + 1 ? AE : 'purpur_pillar[axis=y]');
          else if (y === y0 + 1) s.set(x, y, z, AE);
          else if (y === y1 - 1) s.set(x, y, z, outer ? EP : 'end_stone_bricks');
          else s.set(x, y, z, outer ? ESB(x, y, z) : 'end_stone_bricks');
        }
      });
      // the cornice: an eave of upturned stairs one block out, a slab cap over it, purpur at the pilasters
      disc(R + 1.35, (x, z, d, a) => {
        const pil = Math.abs(Math.sin(a * 4)) < 0.16, f = facingIn(x - C, z - C);
        s.set(x, y1 - 1, z, pil ? 'purpur_block' : stair(EP_ST, f, 'top'));
        if (isEmpty(s.get(x, y1, z))) s.set(x, y1, z, pil ? 'purpur_slab[type=bottom]' : EP_SL + '[type=bottom]');
      }, R + 0.45);
    };
    const floorAt = [
      (x, z, d, a) => (d <= 2.2 ? 'purpur_block' : Math.abs(d - 7) < 0.55 || Math.abs(Math.sin(a * 4)) < 0.08 ? EP : ((x + z) & 1 ? AE : 'end_stone_bricks')),
      (x, z, d) => (d > 9.8 ? AE : (x + z) & 1 ? 'end_stone_bricks' : AE),
      (x, z, d, a) => (d <= 2.6 ? 'purpur_block' : Math.abs(d - 5.5) < 0.6 || Math.abs(Math.sin(a * 4)) < 0.12 ? EP : 'end_stone_bricks'),
      (x, z, d) => (d <= 3 ? 'purpur_block' : Math.abs(d - 9) < 0.55 || Math.abs(d - 13.5) < 0.55 ? EP : (x + z) & 1 ? AE : 'end_stone_bricks'),
    ];
    TIERS.forEach((t, i) => drum(t.y0, t.y0 + 7, t.R, t.Rin, floorAt[i]));
    // shoulders where a drum steps in (roofed in eroded purpur) and corbels where it flares out
    disc(15.5 + 0.45, (x, z, d) => s.set(x, 9, z, d > 14.6 ? AE : EP), 13.45);
    disc(13 + 0.45, (x, z, d) => s.set(x, 16, z, d > 12.1 ? AE : EP), 10.95);
    const corbel = (yTop, r0, r1) => {
      for (let k = 0; k < 3; k++) {
        const rr = r1 - (r1 - r0) * k / 3;
        disc(rr + 0.45, (x, z, d) => s.set(x, yTop - k, z, d > rr - 0.6 ? stair(AE_ST, facingIn(x - C, z - C), 'top') : AE), r0 - 0.1);
      }
    };
    corbel(22, 11, 17.5);

    // ---- 3. the boss hall (floor TY): arena r <= 11, bookshelf ring 11..13.5, ambulatory 13.5..17, wall 17..19.5
    const TY = 30, DRUM_TOP = TY + 18, R_OUT = 19.5, R_WALL = 17, R_AMB = 13.5, R_SHELF = 11.2, R_ARENA = 11;
    corbel(TY - 1, 17.5, R_OUT);
    const shelf = (x, y, z, k) => (H(x, y, z) < 0.45 ? chiseledShelf(facingIn(x - C, z - C), k & 63) : 'bookshelf');
    disc(R_OUT + 0.45, (x, z, d, a) => {
      const pil = Math.abs(Math.sin(a * 4)) < 0.12, rib16 = Math.abs(Math.sin(a * 8)) < 0.14, slot = Math.abs(Math.sin(a * 8)) > 0.86 && !pil;
      let fl;
      if (d > R_WALL) fl = AE;
      else if (d > R_AMB) fl = (x + z) & 1 ? 'end_stone_bricks' : AE;
      else if (d > R_ARENA) fl = EP;
      else if (d > 9.9) fl = Math.abs(Math.sin(a * 6)) < 0.2 ? 'purpur_block' : AE;   // the clock's bezel, twelve purpur hours
      else {
        const adx = Math.abs(x - C), adz = Math.abs(z - C), halfW = 1.2 + adz * 0.75;
        const frame = (adz <= 8 && Math.abs(adx - halfW) <= 0.8) || (adz === 8 && adx <= halfW + 0.5);
        const glass = adz < 8 && adx < halfW - 0.6;
        if (frame) fl = 'obsidian';
        else if (glass) fl = ((z > C && adz >= 3) || (z < C && adz <= 4)) ? (H(x, TY, z) < 0.35 ? 'yellow_terracotta' : 'smooth_sandstone') : 'end_stone_bricks';
        else fl = Math.round(d) & 1 ? 'end_stone_bricks' : AE;
      }
      s.set(x, TY, z, fl);
      for (let y = TY + 1; y <= DRUM_TOP; y++) {
        const ly = y - TY;
        if (d > R_WALL) {   // the outer wall, with tall windows at the ambulatory and up in the drum
          const outer = d > R_OUT - 0.9;
          const win = slot && ((ly >= 2 && ly <= 4) || (ly >= 10 && ly <= 15));
          if (win) s.set(x, y, z, outer ? 'air' : 'purple_stained_glass_pane');
          else if (pil && outer) s.set(x, y, z, 'purpur_pillar[axis=y]');
          else if (ly === 1 || ly === 5 || ly === 9 || y === DRUM_TOP) s.set(x, y, z, outer ? EP : AE);
          else s.set(x, y, z, outer ? ESB(x, y, z) : 'end_stone_bricks');
        } else if (d > R_AMB) {   // the ambulatory (4 high), then shelves and deep window reveals up to the dome
          if (ly <= 4) s.set(x, y, z, 'air');
          else if (ly === 5) s.set(x, y, z, AE);
          else if (slot && ly >= 10 && ly <= 15) s.set(x, y, z, 'air');
          else if (d < 15) s.set(x, y, z, rib16 ? 'purpur_pillar[axis=y]' : shelf(x, y, z, x * 13 + y * 7 + z * 3));
          else s.set(x, y, z, 'end_stone_bricks');
        } else if (d > R_SHELF) {   // the shelf ring round the arena (8 high), a railed ledge on it
          if (ly <= 8) s.set(x, y, z, rib16 ? 'purpur_pillar[axis=y]' : shelf(x, y, z, x * 7 + y * 5 + z * 11));
          else if (ly === 9) s.set(x, y, z, 'purpur_block');
          else if (ly === 10 && d < 11.9) s.set(x, y, z, rib16 ? 'purpur_pillar[axis=y]' : 'end_stone_brick_wall');
          else s.set(x, y, z, 'air');
        } else s.set(x, y, z, 'air');
      }
    });
    for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * TAU, r = 15.2; hangLantern(s, Math.round(C + Math.cos(a) * r), TY + 4, Math.round(C + Math.sin(a) * r), true); }
    disc(R_OUT + 1.35, (x, z, d, a) => {   // drum cornice outside
      const pil = Math.abs(Math.sin(a * 4)) < 0.14;
      s.set(x, DRUM_TOP, z, pil ? 'purpur_block' : stair(EP_ST, facingIn(x - C, z - C), 'top'));
      s.set(x, DRUM_TOP + 1, z, pil ? 'purpur_pillar[axis=y]' : EP_SL + '[type=bottom]');
      if (pil) { s.set(x, DRUM_TOP + 2, z, 'purpur_block'); s.set(x, DRUM_TOP + 3, z, 'end_rod[facing=up]'); }
    }, R_OUT + 0.45);

    // ---- 4. the dome: purpur ribs, eroded purpur panels, purple glass lights; an hourglass finial
    const DOME_R = R_OUT, DOME_H = 15;
    const domeTop = (x, z) => { const d = dist(x, z); return d > DOME_R ? -1 : DRUM_TOP + Math.round(DOME_H * Math.sqrt(Math.max(0, 1 - (d / DOME_R) ** 2))); };
    disc(DOME_R, (x, z, d, a) => {
      const top = domeTop(x, z), rib = Math.abs(Math.sin(a * 4)) < 0.12, light = !rib && d > 4 && d < 14 && Math.abs(Math.sin(a * 4)) > 0.75;
      let lo = top;
      for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = domeTop(x + ox, z + oz); lo = Math.min(lo, n >= 0 ? n : DRUM_TOP); }
      for (let y = Math.max(DRUM_TOP, Math.min(top - 1, lo)); y <= top; y++) {
        if (light) s.set(x, y, z, y === top ? 'purple_stained_glass' : 'air');
        else s.set(x, y, z, rib || y % 4 === 0 ? 'purpur_block' : EP);
      }
    });
    const DT = DRUM_TOP + DOME_H;
    for (let y = DT + 1; y <= DT + 6; y++) {
      const neck = y === DT + 3 || y === DT + 4, rad = neck ? 1.5 : 2.6;
      for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) { const d = Math.hypot(dx, dz); if (d <= rad) s.set(C + dx, y, C + dz, d > rad - 1.1 ? (neck ? EP : 'purpur_block') : 'purple_stained_glass'); }
    }
    s.set(C, DT + 7, C, 'purpur_pillar[axis=y]'); s.set(C, DT + 8, C, 'end_rod[facing=up]');
    for (let i = 0; i < 8; i++) {   // chandeliers high in the dome (well above the light pillars' reach)
      const a = (i + 0.5) / 8 * TAU, hx = Math.round(C + Math.cos(a) * 8.5), hz = Math.round(C + Math.sin(a) * 8.5);
      for (let y = TY + 15; y < domeTop(hx, hz); y++) s.set(hx, y, hz, 'iron_chain[axis=y]');
      s.set(hx, TY + 14, hz, 'purpur_block'); s.set(hx, TY + 13, hz, 'end_rod[facing=down]');
    }
    for (let y = TY + 16; y < DT; y++) s.set(C, y, C, 'iron_chain[axis=y]');
    s.set(C, TY + 15, C, 'purpur_block'); s.set(C, TY + 14, C, 'end_rod[facing=down]');

    // ---- 5. the arena: four light pillars (WitherSand.inPillar), the Aeonglass on its pedestal, the Glory Gate south
    for (const [px, pz] of [[C - 6, C - 6], [C + 6, C - 6], [C - 6, C + 6], [C + 6, C + 6]]) {
      s.set(px, TY + 1, pz, 'purpur_block');
      for (const [ox, oz, f] of [[-1, 0, 'east'], [1, 0, 'west'], [0, -1, 'south'], [0, 1, 'north']]) s.set(px + ox, TY + 1, pz + oz, stair('purpur_stairs', f));
      for (let y = TY + 2; y <= TY + 10; y++) s.set(px, y, pz, 'end_rod[facing=up]');
      s.set(px, TY + 11, pz, 'purpur_block');
      for (const [ox, oz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) s.set(px + ox, TY + 11, pz + oz, 'purpur_slab[type=top]');
      for (let y = TY + 12; y < domeTop(px, pz); y++) s.set(px, y, pz, 'iron_chain[axis=y]');
    }
    s.disc(C, TY + 1, C, 2.2, (x, y, z, d) => (d > 1.3 ? 'purpur_slab[type=bottom]' : 'purpur_block'));
    s.set(C, TY + 1, C, 'chiseled_quartz_block');
    mob(s, C, TY + 2, C, 'aeonglass');
    // the gate through the shelf ring (z = C + 12, just beyond the boss's 11) with the passage behind it
    for (let z = C + 11; z <= C + 14; z++) for (let x = C - 2; x <= C + 2; x++) {
      if (dist(x, z) <= R_ARENA) continue;
      const side = Math.abs(x - C) === 2;
      for (let y = TY + 1; y <= TY + 4; y++) {
        if (z === C + 12) s.set(x, y, z, side || y === TY + 4 ? 'purpur_pillar[axis=y]' : GATE);
        else s.set(x, y, z, side ? (y === TY + 4 ? 'purpur_block' : 'end_stone_bricks') : y === TY + 4 ? stair('purpur_stairs', 'south', 'top') : 'air');
      }
      if (!side) s.set(x, TY, z, 'purpur_block');
    }

    // ---- 6. the stairs: two-wide spirals of floating purpur slabs, one block up per step, seven to a storey
    //   a0: start angle; the band r0..r0+2 from the centre; screen: a curved wall behind it
    const spiral = (y0, a0, r0, screen) => {
      const da = 1.8 / (r0 + 1);   // each step about two blocks along the wall
      if (screen) disc(r0 + 3, (x, z, d, a) => {
        if (!angIn(a, a0 - da * 0.5, a0 + da * 7.2)) return;
        for (let y = y0 + 1; y <= y0 + 6; y++) s.set(x, y, z, y === y0 + 1 ? AE : y === y0 + 6 ? EP : 'end_stone_bricks');
      }, r0 + 2);
      for (let k = 0; k < 7; k++) disc(r0 + 2 - 0.01, (x, z, d, a) => {
        if (!angIn(a, a0 + da * k, a0 + da * (k + 1))) return;
        const y = y0 + 1 + k;
        for (let yy = y0 + 1; yy < y; yy++) if (!/purpur_slab/.test(s.get(x, yy, z) || '')) s.set(x, yy, z, 'air');
        s.set(x, y, z, 'purpur_slab[type=top]');
        for (let yy = y + 1; yy <= y + 3; yy++) s.set(x, yy, z, 'air');
      }, r0 - 0.01);
      // a clear landing one step on, on the storey above
      disc(r0 + 2 - 0.01, (x, z, d, a) => { if (angIn(a, a0 + da * 7, a0 + da * 8.5)) for (let yy = y0 + 8; yy <= y0 + 10; yy++) if (!/pane|glass/.test(s.get(x, yy, z) || '')) s.set(x, yy, z, 'air'); }, r0 - 0.01);
      // railings on the storey above, round the hole over the upper steps (inner edge and the lower end)
      disc(r0 + 2.4, (x, z, d, a) => {
        const yT = y0 + 7, cur = s.get(x, yT, z);
        if (isEmpty(cur) || /slab/.test(cur)) return;
        const innerEdge = d < r0 && angIn(a, a0 + da * 2.4, a0 + da * 6);
        const lowEnd = d >= r0 && angIn(a, a0 + da * 2.2, a0 + da * 3);
        if ((innerEdge || lowEnd) && isEmpty(s.get(x, yT + 1, z))) s.set(x, yT + 1, z, 'end_stone_brick_wall');
      }, r0 - 1.2);
    };

    // ---- 7. doors and bridges
    const cutDoor = (ux, uz, y0, w, h, r0, r1) => {
      for (let r = Math.floor(r0); r <= Math.ceil(r1); r++) for (let k = -w; k <= w; k++) for (let y = y0 + 1; y <= y0 + h; y++) {
        const x = C + ux * r + uz * k, z = C + uz * r + ux * k;
        s.set(x, y, z, y === y0 + h && Math.abs(k) === w ? 'purpur_block' : y === y0 + h ? stair('purpur_stairs', ux ? (k < 0 ? 'south' : 'north') : (k < 0 ? 'east' : 'west'), 'top') : 'air');
      }
    };
    for (const uz of [-1, 1]) {   // ground doors north and south, 3 wide under a purpur arch, steps down to the terrace
      cutDoor(0, uz, 2, 2, 5, 13, 16.5);
      for (let k = -2; k <= 2; k++) { s.set(C + k, 2, C + uz * 17, stair('end_stone_brick_stairs', uz > 0 ? 'north' : 'south')); s.set(C + k, 1, C + uz * 17, AE); }
    }
    const SIDE = [{ y0: 2, R: 6 }, { y0: 9, R: 5.4 }, { y0: 16, R: 5 }, { y0: 23, R: 5.8 }];
    for (const [tx, ux] of [[TXW, 1], [TXE, -1]]) {
      for (const st of SIDE) {   // the side tower, storey by storey, with its own small waist
        const y0 = st.y0, y1 = y0 + 7;
        for (let x = tx - 8; x <= tx + 8; x++) for (let z = C - 8; z <= C + 8; z++) {
          const dx = x - tx, dz = z - C, d = Math.hypot(dx, dz), a = Math.atan2(dz, dx);
          if (d > st.R + 0.4) continue;
          const pil = Math.abs(Math.sin(a * 4)) < 0.2;
          if (d <= st.R - 1.6) { s.set(x, y0, z, (x + z) & 1 ? AE : 'end_stone_bricks'); for (let y = y0 + 1; y < y1; y++) s.set(x, y, z, 'air'); continue; }
          s.set(x, y0, z, AE);
          for (let y = y0 + 1; y < y1; y++) {
            const win = !pil && y >= y0 + 2 && y <= y0 + 4 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && dx * ux <= 0;
            s.set(x, y, z, pil ? 'purpur_pillar[axis=y]' : win ? 'purple_stained_glass_pane' : y === y1 - 1 ? EP : ESB(x, y, z));
          }
        }
        for (let x = tx - 8; x <= tx + 8; x++) for (let z = C - 8; z <= C + 8; z++) {
          const dx = x - tx, dz = z - C, d = Math.hypot(dx, dz);
          if (d > st.R + 0.4 && d <= st.R + 1.3) s.set(x, y1 - 1, z, stair(EP_ST, facingIn(dx, dz), 'top'));
        }
      }
      for (let x = tx - 7; x <= tx + 7; x++) for (let z = C - 7; z <= C + 7; z++) {   // a cone roof of eroded purpur
        const d = Math.hypot(x - tx, z - C);
        if (d > 6.6) continue;
        s.set(x, 30, z, AE);
        const hc = Math.round((6.6 - d) * 1.5);
        for (let k = 1; k <= hc; k++) if (d > 6.6 - k / 1.5 - 1.2 || k === hc) s.set(x, 30 + k, z, x === tx || z === C ? 'purpur_block' : EP);
      }
      s.set(tx, 41, C, 'purpur_pillar[axis=y]'); s.set(tx, 42, C, 'end_rod[facing=up]');
      const lf = ux > 0 ? 'east' : 'west';
      for (let y = 3; y <= 29; y++) { s.set(tx - ux * 3, y, C - 2, 'end_stone_bricks'); s.set(tx - ux * 2, y, C - 2, `ladder[facing=${lf},waterlogged=false]`); }
      for (const y0 of [9, 16, 23]) s.set(tx - ux * 2, y0, C - 2, `ladder[facing=${lf},waterlogged=false]`);
      for (const y0 of [2, 9, 16, 23]) {   // each storey: shelves, barrels and a reading desk on the far side
        const bx = tx - ux * 3;
        s.set(bx, y0 + 1, C + 2, chiseledShelf(lf, y0 * 5)).set(bx, y0 + 2, C + 2, 'bookshelf');
        s.set(bx, y0 + 1, C + 1, 'barrel[facing=up,open=false]').set(bx, y0 + 2, C + 1, 'barrel[facing=up,open=false]').set(bx, y0 + 1, C, 'barrel[facing=up,open=false]');
        s.set(tx, y0 + 1, C + 3, 'lectern[facing=north,has_book=false,powered=false]');
        hangLantern(s, tx, y0 + 6, C, true);
      }
      s.chest(tx - ux * 3, 17, C - 1, lf, 'aeon_spire');
      for (let y = 3; y <= 5; y++) for (let z = C + 4; z <= C + 7; z++) s.set(tx, y, z, 'air');   // the side tower's ground door
      TIERS.forEach((t, i) => {   // bridges at every storey: the ground causeway, roofed arched bridges above
        const y = t.y0, side = SIDE[i];
        const xa = Math.round(tx + ux * (side.R - 0.6)), xb = Math.round(C - ux * (t.R - 0.6));
        const bx0 = Math.min(xa, xb), bx1 = Math.max(xa, xb), mid = (bx0 + bx1) / 2, half = Math.max(1, (bx1 - bx0) / 2);
        for (let x = bx0 - 3; x <= bx1 + 3; x++) for (let z = C - 1; z <= C + 1; z++) for (let yy = y + 1; yy <= y + 3; yy++) {
          const dm = dist(x, z), ds = Math.hypot(x - tx, z - C);
          if ((dm > t.Rin - 0.6 && dm <= t.R + 0.6) || (ds > side.R - 1.7 && ds <= side.R + 0.6)) s.set(x, yy, z, 'air');
        }
        for (let x = bx0; x <= bx1; x++) {
          const n = Math.abs(x - mid) / half, drop = Math.round(n * n * 2.5);
          for (let z = C - 2; z <= C + 2; z++) {
            const edge = Math.abs(z - C) === 2;
            if (dist(x, z) <= t.R + 0.45 || Math.hypot(x - tx, z - C) <= side.R + 0.4) continue;   // not into either tower's wall
            s.set(x, y, z, edge ? AE : z === C ? EP : 'end_stone_bricks');
            if (i > 0) for (let dy = 1; dy <= drop; dy++) if (edge || dy === drop) s.set(x, y - dy, z, AE);
            if (!edge) { for (let yy = y + 1; yy <= y + 3; yy++) s.set(x, yy, z, 'air'); continue; }
            const post = (x - bx0) % 3 === 0;
            s.set(x, y + 1, z, post ? 'purpur_pillar[axis=y]' : AE_W);
            if (i > 0) { s.set(x, y + 2, z, post ? 'purpur_pillar[axis=y]' : 'air'); s.set(x, y + 3, z, post ? 'purpur_pillar[axis=y]' : 'air'); }
            else if (post) s.set(x, y + 2, z, 'end_rod[facing=up]');
          }
          if (i > 0) {   // a purpur barrel roof
            for (let z = C - 2; z <= C + 2; z++) s.set(x, y + 4, z, Math.abs(z - C) === 2 ? stair('purpur_stairs', z < C ? 'south' : 'north') : 'purpur_block');
            for (let z = C - 1; z <= C + 1; z++) s.set(x, y + 5, z, z === C ? EP_SL + '[type=bottom]' : stair(EP_ST, z < C ? 'south' : 'north'));
            if (x === Math.round(mid)) hangLantern(s, x, y + 3, C, true);
          }
        }
      });
    }

    // ---- 8. the storeys inside (furniture kept clear of the stair bands and the doors)
    // Foyer (y 2): columns round the hourglass emblem, benches along the wall, lecterns by the doors
    for (const a of [135, 225, 315]) {
      const px = Math.round(C + Math.cos(deg(a)) * 6.4), pz = Math.round(C + Math.sin(deg(a)) * 6.4);
      s.set(px, 3, pz, AE);
      for (let y = 4; y <= 7; y++) s.set(px, y, pz, 'purpur_pillar[axis=y]');
      s.set(px, 8, pz, 'purpur_block');
      hangLantern(s, px, 8, pz + (pz < C ? 1 : -1), true);
    }
    s.set(C, 3, C, 'purpur_block'); s.set(C, 4, C, 'purpur_slab[type=bottom]'); s.set(C, 5, C, 'amethyst_cluster[facing=up,waterlogged=false]');
    for (const uz of [-1, 1]) for (const k of [-4, 4]) s.set(C + k, 3, C + uz * 11, `lectern[facing=${uz > 0 ? 'north' : 'south'},has_book=false,powered=false]`);
    for (const a of [160, 200, 340]) {   // stone benches against the wall (backs to it), a lamp over each
      for (const da of [-5, 0, 5]) {
        const aa = deg(a + da), x = Math.round(C + Math.cos(aa) * 12.6), z = Math.round(C + Math.sin(aa) * 12.6);
        s.set(x, 3, z, stair('end_stone_brick_stairs', facingIn(C - x, C - z)));
      }
      hangLantern(s, Math.round(C + Math.cos(deg(a)) * 11.5), 8, Math.round(C + Math.sin(deg(a)) * 11.5), true);
    }
    for (const a of [250, 290]) { const x = Math.round(C + Math.cos(deg(a)) * 12), z = Math.round(C + Math.sin(deg(a)) * 12); s.set(x, 3, z, 'barrel[facing=up,open=false]').set(x, 4, z, 'potted_chorus_flower'); }
    // Library (y 9): radial bookcases with reading tables between, two scroll spawners, a chest
    for (const a of [30, 90, 150, 330]) {
      for (let r = 4; r <= 7; r++) {
        const x = Math.round(C + Math.cos(deg(a)) * r), z = Math.round(C + Math.sin(deg(a)) * r);
        for (let y = 10; y <= 12; y++) s.set(x, y, z, 'bookshelf');
        s.set(x, 13, z, 'purpur_slab[type=bottom]');
      }
    }
    for (const a of [0, 60, 120, 300]) {
      const x = Math.round(C + Math.cos(deg(a)) * 6), z = Math.round(C + Math.sin(deg(a)) * 6);
      s.set(x, 10, z, 'purpur_slab[type=top]'); s.set(x, 11, z, 'candle[candles=3,lit=true,waterlogged=false]');
    }
    s.set(C, 10, C, 'enchanting_table');
    for (const [ox, oz] of [[0, -2], [0, 2], [-2, 0], [2, 0]]) s.set(C + ox, 10, C + oz, 'purple_carpet');
    s.spawner(C - 3, 10, C - 3, 'spirecraft:scroll_of_biting');
    s.spawner(C + 3, 10, C + 3, 'spirecraft:scroll_of_biting');
    s.chest(C - 9, 10, C + 3, 'east', 'aeon_spire');
    mob(s, C + 2, 10, C - 3, 'scroll_of_biting');
    hangLantern(s, C, 15, C, true);
    // Observatory (y 16, the waist): the astrolabe, meditation rugs, lecterns and amethyst
    s.set(C, 17, C, 'purpur_block'); s.set(C, 18, C, 'enchanting_table');
    s.set(C, 22, C, 'iron_chain[axis=y]'); s.set(C, 21, C, 'end_rod[facing=down]');
    for (const [ox, oz] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) { s.set(C + ox, 17, C + oz, 'purple_carpet'); s.set(C + ox * 2, 17, C + oz * 2, 'lectern[facing=' + facingIn(ox, oz) + ',has_book=false,powered=false]'); }
    for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) { s.set(C + ox, 17, C + oz, 'purpur_block'); s.set(C + ox, 18, C + oz, 'amethyst_cluster[facing=up,waterlogged=false]'); }
    s.chest(C - 7, 17, C, 'east', 'aeon_spire');
    mob(s, C - 2, 17, C + 2, 'scroll_of_biting');
    // Store (y 23): four energy conduits, alchemy benches, barrels stacked against the wall
    for (const a of [45, 135, 225, 315]) {
      const px = Math.round(C + Math.cos(deg(a)) * 5), pz = Math.round(C + Math.sin(deg(a)) * 5);
      s.set(px, 24, pz, 'purpur_block').set(px, 25, pz, 'crying_obsidian').set(px, 26, pz, 'sea_lantern').set(px, 27, pz, 'crying_obsidian').set(px, 28, pz, 'purpur_block');
      for (const [ox, oz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) for (let y = 25; y <= 27; y++) s.set(px + ox, y, pz + oz, 'end_stone_brick_wall');
    }
    for (const a of [0, 180]) {
      const x = Math.round(C + Math.cos(deg(a)) * 3);
      for (let z = C - 2; z <= C + 2; z++) s.set(x, 24, z, 'purpur_slab[type=top]');
      s.set(x, 25, C - 1, 'brewing_stand[has_bottle_0=true,has_bottle_1=false,has_bottle_2=true]');
      s.set(x, 25, C + 1, 'brewing_stand[has_bottle_0=false,has_bottle_1=true,has_bottle_2=true]');
    }
    for (const a of [80, 100, 260, 280]) {
      for (const da of [-3, 0, 3]) {
        const aa = deg(a + da), x = Math.round(C + Math.cos(aa) * 14.5), z = Math.round(C + Math.sin(aa) * 14.5);
        s.set(x, 24, z, 'barrel[facing=up,open=false]'); if (da !== 3) s.set(x, 25, z, 'barrel[facing=up,open=false]');
      }
    }
    s.chest(C + 11, 24, C - 4, 'west', 'aeon_spire');
    mob(s, C + 2, 24, C + 3, 'scroll_of_biting');
    hangLantern(s, C, 29, C, true);

    // the spirals go in last (they clear their own headroom); start angles keep off the doors and bridges
    spiral(2, deg(5), 9, true);          // foyer -> library, a screen wall behind (the library is narrower)
    spiral(9, deg(200), 7, true);        // library -> observatory
    spiral(16, deg(20), 7, false);       // observatory -> store, against the waist's own wall
    spiral(23, deg(110), 13.5, false);   // store -> the boss hall's ambulatory
    return K.finish(s, { ground: 0 }).save('aeon_spire/1');
  }

  const spires = [aeonSpire(1)];
  special('aeon_spire', 'spirecraft:cave_template', ['minecraft:end_highlands', 'minecraft:end_midlands'],
    48, 16, { templates: spires, mode: 'open_ground', sink: 1, footprint: 22, step: 'surface_structures' });
  return { spires };
};
