package com.mockingjam.spirecraft.worldgen;

import com.mockingjam.spirecraft.registry.ModBlocks;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import net.minecraft.core.BlockPos;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.nbt.ListTag;
import net.minecraft.tags.BlockTags;
import net.minecraft.world.level.WorldGenLevel;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.levelgen.structure.BoundingBox;
import net.minecraft.world.level.levelgen.structure.templatesystem.StructurePlaceSettings;
import net.minecraft.world.level.levelgen.structure.templatesystem.StructureTemplate;

/**
 * Issue #54 (2026-12-20, user: "natural blocks inside the buildings are not removed, and the ground under them and the
 * space cut out for them are big straight vertical faces - try to make it natural, the Nether ones above all"): the
 * Glory sites shape the land round themselves instead of cutting a box out of it.
 * <ul>
 * <li>The template no longer carries the air of its yard (tools/structures/glory_kit.js finish), only the air inside its
 * rooms, so it does not slice a rectangle out of a hill.</li>
 * <li>Over every column the template builds on, everything above the ground goes (trees, hills, the rock of a Nether
 * cave down to the building's own height plus a little); round it the land may rise again only along a rough slope, so
 * the site sits in a natural hollow (a dome-shaped cavern underground).</li>
 * <li>Under it, the gap down to the land is filled with the land's own blocks (its surface block on top, the soil and
 * rock under it), and round it the fill falls away in a ragged embankment instead of a vertical wall. On an End island
 * the fill is an inverted cone like the underside of an island.</li>
 * <li>Water and lava next to the buried storeys are filled in, so an aquifer does not leak into a cellar.</li>
 * </ul>
 * 2026-12-28: the event sites and the Ancients' homes (docs/design/ancients.md §4.6) are shaped the same way, with gentler
 * slopes (they are houses with a yard, not castles on a mound), the land's own surface in the yard, and the trees that are
 * left standing round them left whole; those in overworld caves use {@link Mode#ROCK}, which fills with stone where
 * {@link Mode#CAVE} fills with netherrack.
 * Everything is worked out in the template's own columns (the shape is cached per template) and seeded by world
 * position, so chunk borders agree.
 */
final class GloryBlend {
    private GloryBlend() {}

    /** How far round the template the land is shaped. */
    static final int MARGIN = 10;

    enum Mode {
        OPEN, CAVE, ROCK, END;

        /** Under a roof of rock: the hollow is a cavern, not a cutting open to the sky. */
        boolean cave() {
            return this == CAVE || this == ROCK;
        }
    }

    /** The event sites and the Ancients' homes, by template folder (docs/design/ancients.md §4.6). */
    private static final Map<String, Mode> SITES = sites();

    private static Map<String, Mode> sites() {
        Map<String, Mode> map = new java.util.HashMap<>();
        for (String id : new String[] { "tea_house", "ranwid_hut", "relic_trader_tent", "wongo_stall", "scriptorium", "fortune_tent", "conveyor_kitchen",
                "doors_of_light_and_dark", "repy_cage", "tinker_workshop", "training_yard", "courthouse", "museum_of_torture", "bugslayer_camp", "burnt_tree",
                "warlord_shrine", "wisp_mound", "wuppy_thicket", "pael_greenhouse", "tezcatara_cottage", "nonupeipe_thermae", "tanx_arena" }) map.put(id, Mode.OPEN);
        map.put("forgotten_grave", Mode.CAVE);
        map.put("vakuu_hall", Mode.CAVE);
        map.put("leech_lair", Mode.ROCK);
        map.put("orobas_grotto", Mode.ROCK);
        return Map.copyOf(map);
    }

    private static String folder(String name) {
        int from = name.indexOf(':') + 1, to = name.indexOf('/', from);
        return to < 0 ? name.substring(from) : name.substring(from, to);
    }

    /** Whether a template is an event site or an Ancient's home. */
    static boolean isSite(String name) {
        return SITES.containsKey(folder(name));
    }

    /** The shape of a template, in its own columns, padded by MARGIN on each side. */
    static final class Shape {
        final int w, d, h, ground;
        /** distance (in blocks) from each padded column to the nearest column the template builds on; 0 = on it */
        final float[] dist;
        /** height above the ground of the nearest built column (for the cavern roof) */
        final int[] nearTop;
        /** distance from each column inside the template's base to its outside (for the End underside) */
        final float[] inward;
        final int minY;

        Shape(int w, int d, int h, int ground, float[] dist, int[] nearTop, float[] inward, int minY) {
            this.w = w; this.d = d; this.h = h; this.ground = ground; this.dist = dist; this.nearTop = nearTop; this.inward = inward; this.minY = minY;
        }

        int idx(int lx, int lz) { return (lx + MARGIN) * (d + 2 * MARGIN) + (lz + MARGIN); }

        /** How far a column (in the template's own coordinates, up to MARGIN outside it) is from what is built. */
        float distance(int lx, int lz) { return dist[idx(lx, lz)]; }
    }

    private static final Map<String, Shape> SHAPES = new ConcurrentHashMap<>();

    /** The blend mode of a Glory template (null: not blended). */
    static Mode modeOf(String name) {
        if (name.contains("axebot_foundry") || name.contains("prison_lab")) return Mode.CAVE;
        if (name.contains("aeon_spire")) return Mode.END;
        if (name.contains("queens_castle") || name.contains("knights_keep") || name.contains("owl_court") || name.contains("statuary")
                || name.contains("slime_jail") || name.contains("beetle_grounds") || name.contains("brass_works")
                || name.contains("forgotten_ruins/surface") || name.contains("em_laboratory")) return Mode.OPEN;
        return SITES.get(folder(name));
    }

    static Shape shape(String name, StructureTemplate template, int sink) {
        return SHAPES.computeIfAbsent(name + "#" + sink, k -> build(template, sink, isSite(name)));
    }

    /** {@code site}: a column with air just over the ground and nothing in the ground is yard - level, in the land's own surface. */
    private static Shape build(StructureTemplate template, int sink, boolean site) {
        var size = template.getSize();
        int w = size.getX(), h = size.getY(), d = size.getZ(), ground = sink - 1;
        int pw = w + 2 * MARGIN, pd = d + 2 * MARGIN;
        int[] top = new int[w * d];
        java.util.Arrays.fill(top, Integer.MIN_VALUE);
        int minY = h;
        CompoundTag tag = template.save(new CompoundTag());
        ListTag palette = tag.getListOrEmpty("palette");
        boolean[] airState = new boolean[palette.size()];
        for (int i = 0; i < palette.size(); i++) {
            String n = palette.getCompoundOrEmpty(i).getStringOr("Name", "");
            airState[i] = n.equals("minecraft:air") || n.equals("minecraft:cave_air") || n.equals("minecraft:structure_void");
        }
        ListTag blocks = tag.getListOrEmpty("blocks");
        for (int i = 0; i < blocks.size(); i++) {
            CompoundTag b = blocks.getCompoundOrEmpty(i);
            int st = b.getIntOr("state", 0);
            if (st < 0 || st >= airState.length) continue;
            ListTag pos = b.getListOrEmpty("pos");
            int x = pos.getIntOr(0, 0), y = pos.getIntOr(1, 0), z = pos.getIntOr(2, 0);
            if (airState[st]) {
                if (site && y == ground + 1) top[x * d + z] = Math.max(top[x * d + z], ground);
                continue;
            }
            if (y < ground) { minY = Math.min(minY, y); continue; }
            top[x * d + z] = Math.max(top[x * d + z], y);
        }
        // nearest built column by two-pass propagation of the nearest source (an approximate Euclidean distance map)
        int[] nx = new int[pw * pd], nz = new int[pw * pd];
        float[] dist = new float[pw * pd];
        int[] nearTop = new int[pw * pd];
        final int FAR = 1 << 20;
        for (int px = 0; px < pw; px++) for (int pz = 0; pz < pd; pz++) {
            int lx = px - MARGIN, lz = pz - MARGIN, i = px * pd + pz;
            boolean src = lx >= 0 && lz >= 0 && lx < w && lz < d && top[lx * d + lz] != Integer.MIN_VALUE;
            nx[i] = src ? px : FAR;
            nz[i] = src ? pz : FAR;
        }
        int[][] fwd = { { -1, -1 }, { 0, -1 }, { 1, -1 }, { -1, 0 } }, bwd = { { 1, 0 }, { -1, 1 }, { 0, 1 }, { 1, 1 } };
        for (int pass = 0; pass < 2; pass++) {
            for (int pz = 0; pz < pd; pz++) for (int px = 0; px < pw; px++) relax(px, pz, pw, pd, nx, nz, fwd);
            for (int pz = pd - 1; pz >= 0; pz--) for (int px = pw - 1; px >= 0; px--) relax(px, pz, pw, pd, nx, nz, bwd);
        }
        for (int px = 0; px < pw; px++) for (int pz = 0; pz < pd; pz++) {
            int i = px * pd + pz;
            if (nx[i] == FAR) { dist[i] = 1e6f; nearTop[i] = 0; continue; }
            dist[i] = (float) Math.hypot(px - nx[i], pz - nz[i]);
            nearTop[i] = top[(nx[i] - MARGIN) * d + (nz[i] - MARGIN)] - ground;
        }
        // inward distance: from each built column to the nearest unbuilt one
        int[] ix = new int[pw * pd], iz = new int[pw * pd];
        for (int px = 0; px < pw; px++) for (int pz = 0; pz < pd; pz++) {
            int i = px * pd + pz;
            boolean out = dist[i] > 0.5f;
            ix[i] = out ? px : FAR;
            iz[i] = out ? pz : FAR;
        }
        for (int pass = 0; pass < 2; pass++) {
            for (int pz = 0; pz < pd; pz++) for (int px = 0; px < pw; px++) relax(px, pz, pw, pd, ix, iz, fwd);
            for (int pz = pd - 1; pz >= 0; pz--) for (int px = pw - 1; px >= 0; px--) relax(px, pz, pw, pd, ix, iz, bwd);
        }
        float[] inward = new float[pw * pd];
        for (int i = 0; i < pw * pd; i++) inward[i] = ix[i] == FAR ? 0 : (float) Math.hypot(i / pd - ix[i], i % pd - iz[i]);
        return new Shape(w, d, h, ground, dist, nearTop, inward, Math.min(minY, ground));
    }

    private static void relax(int px, int pz, int pw, int pd, int[] nx, int[] nz, int[][] offs) {
        int i = px * pd + pz;
        long best = nx[i] >= (1 << 20) ? Long.MAX_VALUE : sq(px - nx[i]) + sq(pz - nz[i]);
        for (int[] o : offs) {
            int qx = px + o[0], qz = pz + o[1];
            if (qx < 0 || qz < 0 || qx >= pw || qz >= pd) continue;
            int j = qx * pd + qz;
            if (nx[j] >= (1 << 20)) continue;
            long dd = sq(px - nx[j]) + sq(pz - nz[j]);
            if (dd < best) { best = dd; nx[i] = nx[j]; nz[i] = nz[j]; }
        }
    }

    private static long sq(long v) { return v * v; }

    // ------------------------------------------------------------------ noise
    private static float hashF(int x, int z, int salt) {
        long h = (x * 3129871L) ^ (z * 116129781L) ^ (salt * 0x9E3779B97F4A7C15L);
        h = (h ^ (h >>> 33)) * 0xff51afd7ed558ccdL;
        h = (h ^ (h >>> 33)) * 0xc4ceb9fe1a85ec53L;
        return ((h ^ (h >>> 33)) >>> 40) / (float) (1L << 24);
    }

    /** Smooth value noise in [0, 1) at the given cell size, plus a little per-block jitter. */
    static float noise(int x, int z, int salt) {
        int s = 5;
        int x0 = Math.floorDiv(x, s), z0 = Math.floorDiv(z, s);
        float fx = (x - x0 * s) / (float) s, fz = (z - z0 * s) / (float) s;
        fx = fx * fx * (3 - 2 * fx);
        fz = fz * fz * (3 - 2 * fz);
        float a = hashF(x0, z0, salt), b = hashF(x0 + 1, z0, salt), c = hashF(x0, z0 + 1, salt), e = hashF(x0 + 1, z0 + 1, salt);
        float v = (a + (b - a) * fx) + ((c + (e - c) * fx) - (a + (b - a) * fx)) * fz;
        return v * 0.8f + hashF(x, z, salt + 7) * 0.2f;
    }

    // ------------------------------------------------------------------ the land's own blocks
    static boolean terrain(BlockState s) {
        return s.is(BlockTags.DIRT) || s.is(BlockTags.SAND) || s.is(BlockTags.BASE_STONE_OVERWORLD) || s.is(BlockTags.BASE_STONE_NETHER)
                || s.is(BlockTags.NYLIUM) || s.is(BlockTags.TERRACOTTA) || s.is(Blocks.GRAVEL) || s.is(Blocks.SOUL_SAND) || s.is(Blocks.SOUL_SOIL)
                || s.is(Blocks.END_STONE) || s.is(Blocks.SNOW_BLOCK) || s.is(Blocks.SANDSTONE) || s.is(Blocks.RED_SANDSTONE)
                || s.is(Blocks.CLAY) || s.is(Blocks.MAGMA_BLOCK) || s.is(Blocks.SMOOTH_BASALT) || s.is(Blocks.CALCITE) || s.is(Blocks.PACKED_ICE)
                || s.is(Blocks.MUD) || s.is(ModBlocks.DARK_SAND.get()) || s.is(ModBlocks.SLUDGE.get());
    }

    /** Things that may be cleared or filled over: air, fluids, plants, snow layers, leaves, logs. */
    private static boolean soft(BlockState s) {
        return s.isAir() || !s.getFluidState().isEmpty() || s.canBeReplaced() || s.is(BlockTags.LEAVES) || s.is(BlockTags.LOGS)
                || s.is(Blocks.SNOW) || s.is(Blocks.VINE) || s.is(BlockTags.FLOWERS) || s.is(Blocks.BAMBOO) || s.is(Blocks.MOSS_CARPET);
    }

    /** Trees and what grows on them, and the big mushrooms: a site only takes these out whole (SpireStructures.clearTrees). */
    static boolean growth(BlockState s) {
        return s.is(BlockTags.LEAVES) || s.is(BlockTags.LOGS) || s.getBlock() instanceof net.minecraft.world.level.block.HugeMushroomBlock   // vanilla's and our own caps
                || s.is(Blocks.VINE) || s.is(Blocks.COCOA) || s.is(Blocks.BEE_NEST) || s.is(Blocks.PALE_HANGING_MOSS) || s.is(Blocks.MANGROVE_ROOTS)
                || s.is(BlockTags.WART_BLOCKS) || s.is(Blocks.SHROOMLIGHT) || s.is(Blocks.WEEPING_VINES) || s.is(Blocks.WEEPING_VINES_PLANT)
                || s.is(ModBlocks.GLOWVINE.get()) || s.is(ModBlocks.GLOWVINE_PLANT.get()) || s.is(ModBlocks.SHELF_FUNGUS.get());
    }

    private static boolean keep(BlockState s) {
        return s.is(Blocks.BEDROCK) || s.hasBlockEntity() || s.is(Blocks.END_PORTAL_FRAME) || s.is(Blocks.END_GATEWAY);
    }

    private static BlockState fallbackSurface(Mode mode) {
        return switch (mode) {
            case CAVE -> Blocks.NETHERRACK.defaultBlockState();
            case ROCK -> Blocks.STONE.defaultBlockState();
            case END -> Blocks.END_STONE.defaultBlockState();
            default -> Blocks.GRASS_BLOCK.defaultBlockState();
        };
    }

    /** The block under a surface block: grass and nylium wear off to their soil, a snowy grass block to dirt. */
    private static BlockState subOf(BlockState surface, BlockState below, Mode mode) {
        if (below != null && terrain(below) && !below.is(Blocks.GRASS_BLOCK) && !below.is(BlockTags.NYLIUM)) return below;
        if (surface.is(Blocks.GRASS_BLOCK) || surface.is(Blocks.PODZOL) || surface.is(Blocks.MYCELIUM) || surface.is(Blocks.SNOW_BLOCK)) return Blocks.DIRT.defaultBlockState();
        if (surface.is(BlockTags.NYLIUM)) return Blocks.NETHERRACK.defaultBlockState();
        if (surface.is(Blocks.SAND)) return Blocks.SANDSTONE.defaultBlockState();
        if (surface.is(Blocks.RED_SAND)) return Blocks.RED_SANDSTONE.defaultBlockState();
        if (surface.is(Blocks.SOUL_SAND)) return Blocks.SOUL_SOIL.defaultBlockState();
        return surface;
    }

    private static BlockState deepOf(BlockState sub, Mode mode, int y) {
        if (mode == Mode.END) return Blocks.END_STONE.defaultBlockState();
        if (mode == Mode.CAVE) return sub.is(Blocks.BASALT) || sub.is(Blocks.BLACKSTONE) || sub.is(Blocks.SOUL_SOIL) ? sub : Blocks.NETHERRACK.defaultBlockState();
        if (sub.is(BlockTags.TERRACOTTA) || sub.is(Blocks.SANDSTONE) || sub.is(Blocks.RED_SANDSTONE)) return sub;
        return y < 0 ? Blocks.DEEPSLATE.defaultBlockState() : Blocks.STONE.defaultBlockState();
    }

    // ------------------------------------------------------------------ shaping
    /**
     * Shapes the land in the chunk area {@code box} for a template placed with {@code settings} at {@code origin}. Runs
     * before the template itself is placed (the template overwrites what it needs).
     */
    static void shape(WorldGenLevel level, BoundingBox box, Shape sh, Mode mode, boolean site, StructurePlaceSettings settings, BlockPos origin) {
        int groundW = origin.getY() + sh.ground;
        int minYW = origin.getY() + sh.minY;
        int worldMin = level.getMinY() + 1, worldMax = level.getMaxY() - 1;
        BlockPos.MutableBlockPos p = new BlockPos.MutableBlockPos();
        for (int lx = -MARGIN; lx < sh.w + MARGIN; lx++) for (int lz = -MARGIN; lz < sh.d + MARGIN; lz++) {
            float dist = sh.dist[sh.idx(lx, lz)];
            if (dist > MARGIN) continue;
            BlockPos wpos = StructureTemplate.calculateRelativePosition(settings, new BlockPos(lx, 0, lz)).offset(origin);
            int x = wpos.getX(), z = wpos.getZ();
            if (x < box.minX() || x > box.maxX() || z < box.minZ() || z > box.maxZ()) continue;
            float n = noise(x, z, 11), n2 = noise(x, z, 23);
            int built = sh.nearTop[sh.idx(lx, lz)];

            // the land's surface here before anything changes: open land from the sky down, a cave floor from just above the ground
            int scanTop = mode.cave() ? Math.min(worldMax, groundW + 3) : Math.min(worldMax, groundW + 72);
            int surfY = Integer.MIN_VALUE;
            BlockState surface = null, below = null;
            for (int y = scanTop; y >= Math.max(worldMin, groundW - 48); y--) {
                BlockState s = level.getBlockState(p.set(x, y, z));
                if (soft(s) || site && growth(s)) continue;
                surfY = y;
                surface = s;
                below = level.getBlockState(p.set(x, y - 1, z));
                break;
            }
            if (surface == null || !terrain(surface)) surface = fallbackSurface(mode);
            BlockState sub = subOf(surface, below, mode);
            if (site && mode == Mode.OPEN && dist < 0.5f && surface.is(Blocks.DIRT)) surface = Blocks.GRASS_BLOCK.defaultBlockState();   // a pond's bed, now a yard
            boolean outside = site && dist > 1.5f;
            // a tree that was left standing keeps the ground it stands on
            boolean rooted = outside && surfY != Integer.MIN_VALUE && level.getBlockState(p.set(x, surfY + 1, z)).is(BlockTags.LOGS);

            // 1. clear: on the site everything above the ground; round it, above a rough slope
            int slopeH = dist < 0.5f ? 0 : site ? Math.round(dist * 0.45f + dist * dist * 0.065f + n * 1.6f - 0.9f) : Math.round(dist * 1.1f + n * 2.6f - 0.6f);
            int clearFrom = groundW + 1 + Math.max(0, slopeH);
            int clearTo;
            if (mode.cave()) {
                // a cavern: as high as the building plus a little over it, closing in round it like a dome
                int roof = Math.max(4, built + 3) + Math.round(n2 * 3f);
                clearTo = groundW + roof - (dist < 0.5f ? 0 : Math.round(dist * dist * 0.18f + dist * 0.5f));
                clearFrom = groundW + 1;   // the floor of the hollow stays at the ground: the walls of the cavern do the sloping
                if (dist > 0.5f) clearFrom = groundW + 1 + Math.max(0, Math.round(dist * 0.6f + n * 2f - 1f));
            } else clearTo = Math.min(worldMax, groundW + 72);
            boolean cleared = false;
            if (!rooted) for (int y = clearFrom; y <= Math.min(clearTo, worldMax); y++) {
                BlockState s = level.getBlockState(p.set(x, y, z));
                if (s.isAir() || keep(s) || outside && growth(s)) continue;
                level.setBlock(p, (mode.cave() ? Blocks.CAVE_AIR : Blocks.AIR).defaultBlockState(), 2);
                cleared = true;
            }
            // the hollow of a site keeps out the water or lava of the caves next to it: whatever is left of it round the hollow turns to rock
            if (site && mode.cave()) for (int y = groundW - 3; y <= groundW + Math.max(4, built + 3) + 7; y++) {
                if (!level.getBlockState(p.set(x, y, z)).getFluidState().isEmpty()) level.setBlock(p, deepOf(sub, mode, y), 2);
            }
            // a cleared slope gets its surface back (the template covers the site's own columns)
            if (cleared && !mode.cave()) {
                int ty = clearFrom - 1;
                BlockState s = level.getBlockState(p.set(x, ty, z));
                if (terrain(s) && !s.is(surface.getBlock())) level.setBlock(p, surface, 2);
            }

            // 2. fill: under the site down to the land; round it, a ragged embankment falling away
            int fillTop = dist < 0.5f ? groundW : groundW - (site ? Math.max(0, Math.round(dist * 0.45f + dist * dist * 0.06f + n2 * 1.4f - 0.9f)) : Math.round(dist * 1.05f + n2 * 2.4f - 0.4f));
            int maxDepth;
            if (mode == Mode.END) {
                float in = sh.inward[sh.idx(lx, lz)];
                maxDepth = dist < 0.5f ? 5 + Math.round(in * 1.6f + n * 3f) : Math.max(1, 5 - Math.round(dist * 1.5f));
            } else maxDepth = 56;
            int k = 0;
            for (int y = fillTop; y >= Math.max(worldMin, fillTop - maxDepth); y--, k++) {
                BlockState s = level.getBlockState(p.set(x, y, z));
                if (!soft(s) || keep(s)) break;
                BlockState put = k == 0 ? surface : k <= 3 ? sub : deepOf(sub, mode, y);
                level.setBlock(p, put, 2);
            }
            // 3. no water or lava next to the buried storeys (the sites that go below the ground have walls, or stand in a swamp)
            if (!site && dist <= 2.5f && minYW < groundW) {
                for (int y = groundW; y >= Math.max(worldMin, minYW - 1); y--) {
                    BlockState s = level.getBlockState(p.set(x, y, z));
                    if (!s.getFluidState().isEmpty() && !keep(s)) level.setBlock(p, deepOf(sub, mode, y), 2);
                }
            }
        }
    }

}
