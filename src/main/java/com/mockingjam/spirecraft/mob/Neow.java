package com.mockingjam.spirecraft.mob;

import com.mockingjam.spirecraft.registry.ModEntities;
import com.mojang.serialization.Codec;
import com.mojang.serialization.codecs.RecordCodecBuilder;
import java.util.ArrayList;
import java.util.List;
import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.tags.BiomeTags;
import net.minecraft.tags.FluidTags;
import net.minecraft.util.Mth;
import net.minecraft.util.datafix.DataFixTypes;
import net.minecraft.world.entity.EntitySpawnReason;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.PathfinderMob;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.saveddata.SavedData;
import net.minecraft.world.level.saveddata.SavedDataType;
import net.minecraftforge.event.TickEvent;

/**
 * Neow, Mother of Resurrection (docs/design/ancients.md): a whale-sized head that swims in slow circles just under the
 * surface of the deep ocean, her back and three glowing eyes above the water. No building - she is the landmark.
 * She turns up near a player sailing the deep ocean (one Neow per 640 blocks, remembered per world).
 */
public class Neow extends Ancient {
    public static final double RADIUS = 14, SPEED = 0.0015;   // one circle in about three minutes
    private double homeX = Double.NaN, homeY, homeZ, angle;

    public Neow(EntityType<? extends PathfinderMob> type, Level level) {
        super(type, level, AncientKind.NEOW);
        setNoGravity(true);
    }

    @Override
    protected void registerGoals() {
        // she just swims her circle
    }

    @Override
    public boolean isPushedByFluid() {
        return false;
    }

    @Override
    public boolean canBreatheUnderwater() {
        return true;
    }

    @Override
    public void tick() {
        super.tick();
        if (level().isClientSide()) return;
        if (Double.isNaN(homeX)) { homeX = getX(); homeY = getY(); homeZ = getZ(); angle = getRandom().nextDouble() * Math.PI * 2; }
        angle += SPEED;
        double tx = homeX + Math.cos(angle) * RADIUS, tz = homeZ + Math.sin(angle) * RADIUS;
        setDeltaMovement((tx - getX()) * 0.05, (homeY - getY()) * 0.05, (tz - getZ()) * 0.05);
        float heading = (float) (Mth.atan2(Math.cos(angle), -Math.sin(angle)) * Mth.RAD_TO_DEG);   // along the circle
        setYRot(heading);
        yBodyRot = heading;
        yHeadRot = heading;
    }

    @Override
    protected void addAdditionalSaveData(net.minecraft.world.level.storage.ValueOutput out) {
        super.addAdditionalSaveData(out);
        if (!Double.isNaN(homeX)) {
            out.putDouble("HomeX", homeX);
            out.putDouble("HomeY", homeY);
            out.putDouble("HomeZ", homeZ);
            out.putDouble("Angle", angle);
        }
    }

    @Override
    protected void readAdditionalSaveData(net.minecraft.world.level.storage.ValueInput in) {
        super.readAdditionalSaveData(in);
        homeX = in.getDoubleOr("HomeX", Double.NaN);
        homeY = in.getDoubleOr("HomeY", 0);
        homeZ = in.getDoubleOr("HomeZ", 0);
        angle = in.getDoubleOr("Angle", 0);
    }

    // ---------------------------------------------------------------- where she turns up
    public static final int SPACING = 640;

    static final class Homes extends SavedData {
        final List<BlockPos> homes = new ArrayList<>();

        static final Codec<Homes> CODEC = RecordCodecBuilder.create(i -> i.group(
                BlockPos.CODEC.listOf().fieldOf("homes").forGetter(h -> h.homes)).apply(i, l -> { Homes h = new Homes(); h.homes.addAll(l); return h; }));
        static final SavedDataType<Homes> TYPE = new SavedDataType<>("spirecraft_neow", Homes::new, CODEC, DataFixTypes.SAVED_DATA_COMMAND_STORAGE);
    }

    public static void registerSpawner() {
        TickEvent.LevelTickEvent.Post.BUS.addListener(e -> {
            if (e.level() instanceof ServerLevel level && level.dimension() == Level.OVERWORLD && level.getGameTime() % 600 == 0) trySpawn(level);
        });
    }

    private static void trySpawn(ServerLevel level) {
        for (Player player : level.players()) {
            if (player.isSpectator() || !level.getBiome(player.blockPosition()).is(BiomeTags.IS_DEEP_OCEAN)) continue;
            if (level.random.nextInt(4) != 0) continue;
            spawnNear(level, player.blockPosition(), 40, 70);
        }
    }

    /** Puts a Neow 40-70 blocks from {@code near} in deep water, unless one lives within {@link #SPACING}. */
    public static Neow spawnNear(ServerLevel level, BlockPos near, int min, int max) {
        Homes homes = level.getDataStorage().computeIfAbsent(Homes.TYPE);
        for (BlockPos h : homes.homes) if (h.distSqr(near) < (double) SPACING * SPACING) return null;
        int sea = level.getSeaLevel();
        for (int tries = 0; tries < 12; tries++) {
            double a = level.random.nextDouble() * Math.PI * 2, d = min + level.random.nextInt(max - min + 1);
            BlockPos p = new BlockPos(near.getX() + (int) (Math.cos(a) * d), sea - 2, near.getZ() + (int) (Math.sin(a) * d));   // eyes and back just above the water
            if (!level.hasChunkAt(p) || !level.getBiome(p).is(BiomeTags.IS_DEEP_OCEAN)) continue;
            boolean deep = true;
            for (int y = sea - 1; y > sea - 14 && deep; y--) deep = level.getFluidState(p.atY(y)).is(FluidTags.WATER);
            if (!deep) continue;
            Neow n = ModEntities.NEOW.get().spawn(level, p, EntitySpawnReason.EVENT);
            if (n == null) continue;
            homes.homes.add(p);
            homes.setDirty();
            return n;
        }
        return null;
    }
}
