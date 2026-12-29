package com.mockingjam.spirecraft.mob;

import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.entity.EntityType;

/** Room for a big body: where a boss that is called up can stand without a wall, a tree or a ceiling in it. */
final class SpawnRoom {
    private SpawnRoom() {}

    /**
     * The wanted spot if the monster's whole hitbox is free there, else the nearest free one on solid ground within 6 blocks,
     * else the wanted spot after all.
     */
    static BlockPos near(ServerLevel level, EntityType<?> type, BlockPos wanted) {
        for (BlockPos p : BlockPos.withinManhattan(wanted, 6, 4, 6)) {
            if ((p.equals(wanted) || level.getBlockState(p.below()).isSolid()) && level.noCollision(type.getSpawnAABB(p.getX() + 0.5, p.getY(), p.getZ() + 0.5))) return p.immutable();
        }
        return wanted;
    }
}
