package com.mockingjam.spirecraft.mob;

import com.mockingjam.spirecraft.effect.ModEffects;
import com.mockingjam.spirecraft.effect.SpireEffectEvents;
import java.util.UUID;
import javax.annotation.Nullable;
import net.minecraft.core.BlockPos;
import net.minecraft.core.UUIDUtil;
import net.minecraft.core.particles.BlockParticleOption;
import net.minecraft.core.particles.ParticleTypes;
import net.minecraft.network.syncher.EntityDataAccessor;
import net.minecraft.network.syncher.EntityDataSerializers;
import net.minecraft.network.syncher.SynchedEntityData;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.util.Mth;
import net.minecraft.world.damagesource.DamageSource;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.EntityDimensions;
import net.minecraft.world.entity.EntitySpawnReason;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.MoverType;
import net.minecraft.world.entity.Pose;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.entity.ai.control.BodyRotationControl;
import net.minecraft.world.entity.ai.goal.Goal;
import net.minecraft.world.entity.monster.Monster;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.storage.ValueInput;
import net.minecraft.world.level.storage.ValueOutput;
import net.minecraft.world.phys.AABB;
import net.minecraft.world.phys.Vec3;

/**
 * The Decimillipede (docs/design/mobs.md §16), an elite of three torn lengths joined end to end: the front one rises out of
 * the ground, the back one dives into it again. Each length is a creature of its own, with its own health and moves. The
 * foremost one still up does the walking and those behind it are pulled along like railway carriages, torn end to torn end.
 * Close to its prey it walks on round it, so that all three can strike. A length struck down lies there for a while and grows on
 * again (Reattach) - the whole animal dies only when all three are down at once.
 */
public class Decimillipede extends ScriptedMonster {
    public static final int FRONT = 0, MIDDLE = 1, BACK = 2, LENGTHS = 3;
    /** The model of each length (tools/mobs/rework/decimillipede*.js); its hitbox comes from the same row of the size table. */
    public static final String[] MODELS = {"decimillipede_front", "decimillipede", "decimillipede_back"};
    private static final EntityDataAccessor<Integer> LENGTH = SynchedEntityData.defineId(Decimillipede.class, EntityDataSerializers.INT);

    /** How far each length reaches from its middle to its torn ends, ahead and behind, in model pixels: the models are built to these. */
    private static final double[][] ENDS = {{0, 20}, {25, 25}, {19, 0}};
    /** Where the front length comes out of the ground (ahead of its middle) and the back one goes in (behind it). */
    private static final double[] HOLES = {16, 0, -14};
    private static final double PIXEL = MobSizes.scale("decimillipede", 1) / 16.0;
    /** Something nine blocks long does not spin round (degrees per tick), nor does it fold up: the sharpest bend between two lengths. */
    private static final float TURN = 6, BEND = 75;
    /** Within this distance it circles its prey, this far from it (its shortest blow reaches 2), in blocks. */
    private static final double COIL = 5, RING = 1.9;
    /** Its moves in the order of STS2 (Writhe, Constrict, Bulk), as ids of its definition. */
    private static final int[] ROUND = {2, 3, 1};

    /** All three lengths of one animal carry the same id. */
    private UUID chain;
    private final Decimillipede[] lengths = new Decimillipede[LENGTHS];
    private int turn = -1, stuck, side = 1, blocked;

    public Decimillipede(EntityType<? extends Monster> type, Level level, ScriptedDefs.Def def) {
        super(type, level, def);
        refreshDimensions();
    }

    @Override
    protected void defineSynchedData(SynchedEntityData.Builder builder) {
        super.defineSynchedData(builder);
        builder.define(LENGTH, FRONT);
    }

    /** Which length of the animal this is: {@link #FRONT}, {@link #MIDDLE} or {@link #BACK}. */
    public int length() {
        return Mth.clamp(entityData.get(LENGTH), 0, LENGTHS - 1);
    }

    @Override
    public void onSyncedDataUpdated(EntityDataAccessor<?> key) {
        super.onSyncedDataUpdated(key);
        if (LENGTH.equals(key)) refreshDimensions();
    }

    @Override
    protected EntityDimensions getDefaultDimensions(Pose pose) {
        String model = MODELS[length()];
        return EntityDimensions.scalable(MobSizes.width(model, 2.0F), MobSizes.height(model, 2.0F));
    }

    // ------------------------------------------------------------------------------------------- the body
    private boolean up() {
        return isAlive() && (state() & DOWN) == 0;
    }

    private boolean sameBody(Entity other) {
        return chain != null && other instanceof Decimillipede d && chain.equals(d.chain);
    }

    /** Whether this length pulls the others: the foremost one that is up. */
    private boolean leads() {
        for (Decimillipede d : lengths) if (d != null && d.up()) return d == this;
        return true;
    }

    /** Finds the other lengths near it (they load and unload with their own chunks); one it knows it keeps, however far off it was left lying. */
    private void find(ServerLevel level) {
        lengths[length()] = this;
        boolean whole = true;
        for (int i = 0; i < LENGTHS; i++) {
            if (lengths[i] != null && !lengths[i].isAlive()) lengths[i] = null;
            whole &= lengths[i] != null;
        }
        if (whole) return;
        for (Decimillipede d : level.getEntitiesOfClass(Decimillipede.class, getBoundingBox().inflate(32), d -> d.isAlive() && sameBody(d))) lengths[d.length()] = d;
    }

    /** The front length alone is spawned; the rest grows out behind it, to the side with the most room. */
    private void grow(ServerLevel level) {
        chain = UUID.randomUUID();
        float yaw = getYRot();
        boolean open = false;
        for (int k = 0; k < 8 && !open; k++) if (open = room(level, getYRot() + k * 45)) yaw += k * 45;
        face(yaw);
        Decimillipede last = this;
        for (int i = length() + 1; i < LENGTHS; i++) {
            if (!(getType().create(level, EntitySpawnReason.MOB_SUMMONED) instanceof Decimillipede next)) return;
            next.chain = chain;
            next.entityData.set(LENGTH, i);
            Vec3 at = open ? last.position().subtract(heading().scale(PIXEL * (ENDS[i - 1][1] + ENDS[i][0]))) : last.position();   // walls on all sides: it grows out of the one ahead
            next.snapTo(at, yaw, 0);
            if (!level.noCollision(next) && level.noCollision(next, next.getBoundingBox().move(0, 1, 0))) next.setPos(at.add(0, 1, 0));
            next.face(yaw);
            next.finalizeSpawn(level, level.getCurrentDifficultyAt(blockPosition()), EntitySpawnReason.MOB_SUMMONED, null);
            next.setTarget(getTarget());
            level.addFreshEntity(next);
            last = next;
        }
    }

    /** Whether the whole way behind it is open when it looks that way (a step up counts as open): no length comes up behind a wall. */
    private boolean room(ServerLevel level, float yaw) {
        Vec3 back = Vec3.directionFromRotation(0, yaw).scale(-1);
        double all = PIXEL * (ENDS[FRONT][1] + ENDS[MIDDLE][0] + ENDS[MIDDLE][1] + ENDS[BACK][0]);
        for (double d = 0.5; d < all + 0.5; d += 0.5) {
            AABB box = getBoundingBox().move(back.scale(Math.min(d, all)));
            if (!level.noCollision(this, box) && !level.noCollision(this, box.move(0, 1, 0))) return false;
        }
        return true;
    }

    private Vec3 heading() {
        return Vec3.directionFromRotation(0, getYRot());
    }

    private void face(float yaw) {
        setYRot(yaw);
        setYBodyRot(yaw);
        setYHeadRot(yaw);
    }

    private static float yawOf(Vec3 way) {
        return (float) (Mth.atan2(way.z, way.x) * Mth.RAD_TO_DEG) - 90;
    }

    /** It has no head to turn: the whole length looks where it goes. */
    @Override
    protected BodyRotationControl createBodyControl() {
        return new BodyRotationControl(this) {
            @Override
            public void clientTick() {
                setYBodyRot(getYRot());
                setYHeadRot(getYRot());
            }
        };
    }

    /** Only the length in the lead walks, jumps and looks about; the others are pulled. */
    @Override
    protected void updateControlFlags() {
        super.updateControlFlags();
        if (leads()) return;
        goalSelector.setControlFlag(Goal.Flag.MOVE, false);
        goalSelector.setControlFlag(Goal.Flag.JUMP, false);
        goalSelector.setControlFlag(Goal.Flag.LOOK, false);
    }

    @Override
    public void tick() {
        float before = getYRot();
        super.tick();
        if (!(level() instanceof ServerLevel level) || !isAlive()) return;
        if (chain == null) grow(level);
        if (tickCount % 10 == 0 || lengths[length()] == null) find(level);
        if (tickCount % 4 == 0) dig(level);
        if (!leads()) return;
        LivingEntity target = getTarget();
        float want = target != null && !near(target) && getNavigation().isDone() ? yawOf(target.position().subtract(position())) : getYRot();
        face(Mth.approachDegrees(before, want, TURN));
        // one ahead of it is down: that one lies where it fell until it grows on again
        for (int i = length() + 1; i < LENGTHS; i++) if (lengths[i] != null && lengths[i - 1] != null) lengths[i].follow(lengths[i - 1]);
    }

    private boolean near(LivingEntity target) {
        return distanceToSqr(target) < COIL * COIL;
    }

    /** Close to its prey the lead does not stop between its moves but walks on round it: the lengths behind come round too, and all three can strike. */
    private void coil() {
        if (horizontalCollision) {   // a wall in the way: straight at the prey for a while, then the other way round
            if (blocked == 0) side = -side;
            blocked = 40;
        }
        if (blocked > 0) blocked--;
        LivingEntity target = getTarget();
        if (blocked > 0 || !leads() || !up() || isActing() || target == null || !target.isAlive() || !near(target) || !hasLineOfSight(target)) return;
        Vec3 out = position().subtract(target.position()).multiply(1, 0, 1), way = heading();
        double along = out.z * way.x - out.x * way.z;   // which way round it is going already
        if (Math.abs(along) > 0.6 * out.length()) side = along > 0 ? 1 : -1;
        out = out.lengthSqr() < 0.01 ? way.scale(-1) : out.normalize();
        Vec3 next = target.position().add(out.yRot(side * 0.8F).scale(RING));
        getMoveControl().setWantedPosition(next.x, getY(), next.z, 1);
    }

    /** Swings in behind its neighbour, so that the two torn ends meet. */
    private void follow(Decimillipede next) {
        Vec3 joint = next.position().subtract(next.heading().scale(PIXEL * ENDS[next.length()][1]));
        Vec3 to = joint.subtract(position()).multiply(1, 0, 1);
        float bend = to.lengthSqr() < 1.0E-4 ? 0 : Mth.wrapDegrees(yawOf(to) - next.getYRot());
        float yaw = next.getYRot() + Mth.clamp(bend, -BEND, BEND);
        Vec3 want = joint.subtract(Vec3.directionFromRotation(0, yaw).scale(PIXEL * ENDS[length()][0]));
        double fall = isInWater() || isInLava() ? Mth.clamp((next.getY() - getY()) * 0.2, -0.3, 0.3) : getDeltaMovement().y;
        setDeltaMovement(0, fall, 0);
        move(MoverType.SELF, new Vec3(want.x - getX(), 0, want.z - getZ()));
        // caught behind a corner or left on a ledge: it burrows through
        double off = Math.max(Math.hypot(want.x - getX(), want.z - getZ()), Math.abs(next.getY() - getY()) - 2);
        stuck = off > 0.8 ? stuck + 1 : 0;
        if (stuck > 15 || off > 6) {
            burrow(new Vec3(want.x, next.getY(), want.z), next.position());
            stuck = 0;
        }
        face(yaw);
    }

    /** It goes through the ground to its own place, or as near to that as there is room for it on the way to its neighbour. */
    private void burrow(Vec3 want, Vec3 neighbour) {
        for (int i = 0; i < 8; i++) {
            Vec3 at = want.lerp(neighbour, i / 8.0);
            if (!level().noCollision(this, getBoundingBox().move(at.subtract(position())))) continue;
            if (at.distanceToSqr(position()) > 0.1) setPos(at);
            return;
        }
        setPos(neighbour);
    }

    /** Grown on again after the ones behind it went on without it: it goes into the ground and comes up in its own place ahead of them. */
    private void rejoin(ServerLevel level) {
        int from = length() + 1;
        while (from < LENGTHS && (lengths[from] == null || !lengths[from].up())) from++;
        if (from == LENGTHS) return;
        for (int i = from - 1; i >= length(); i--) {
            Decimillipede d = lengths[i], next = lengths[i + 1];
            if (d == null || next == null) return;
            Vec3 at = next.position().add(next.heading().scale(PIXEL * (ENDS[i + 1][0] + ENDS[i][1])));
            if (!level.noCollision(d, d.getBoundingBox().move(at.subtract(d.position())))) at = next.position();   // no room: it grows out of the next one
            d.earth(level, d.position(), 40);
            d.setPos(at);
            d.face(next.getYRot());
            d.earth(level, at, 40);
        }
    }

    /** Earth flies where it comes out of the ground and where it goes back in. */
    private void dig(ServerLevel level) {
        if (length() == MIDDLE || !up() || Math.hypot(getX() - xo, getZ() - zo) < 0.02) return;
        earth(level, position().add(heading().scale(PIXEL * HOLES[length()])), 8);
    }

    private void earth(ServerLevel level, Vec3 at, int much) {
        BlockState ground = level.getBlockState(BlockPos.containing(at.x, at.y - 0.2, at.z));
        if (!ground.isAir()) level.sendParticles(new BlockParticleOption(ParticleTypes.BLOCK, ground), at.x, at.y + 0.1, at.z, much, 0.4, 0.05, 0.4, 0.1);
    }

    @Override
    protected void doPush(Entity other) {
        if (!sameBody(other)) super.doPush(other);
    }

    @Override
    public void push(Entity other) {
        if (!sameBody(other)) super.push(other);
    }

    @Override
    public void knockback(double strength, double x, double z) {
        if (leads()) super.knockback(strength, x, z);
    }

    /** It lives in the ground: walls do not smother it and falls do not hurt it. */
    @Override
    public boolean isInWall() {
        return false;
    }

    @Override
    public boolean causeFallDamage(double distance, float multiplier, DamageSource source) {
        return false;
    }

    // ------------------------------------------------------------------------------------------- the fight
    /** Writhe, Constrict, Bulk in turn; each length is one step off the one before it, as in STS2. */
    int nextLengthMove() {
        if (turn < 0) turn = Math.floorMod((chain == null ? 0 : chain.hashCode()) - length(), ROUND.length);
        int id = ROUND[turn];
        turn = (turn + 1) % ROUND.length;
        return id;
    }

    @Override
    protected void customServerAiStep(ServerLevel level) {
        boolean down = (state() & DOWN) != 0;
        super.customServerAiStep(level);
        if (down && up()) {   // grown on again: any of its moves may come next
            turn = getRandom().nextInt(ROUND.length);
            if (leads()) rejoin(level);
            level.playSound(null, blockPosition(), SoundEvents.HONEY_BLOCK_PLACE, SoundSource.HOSTILE, 1.5F, 0.6F);
        }
        if (!up() && hasEffect(ModEffects.holder(ModEffects.DOOM))) removeEffect(ModEffects.holder(ModEffects.DOOM));   // it has struck: what lies there starts afresh
        coil();
        if (tickCount % 10 != 0) return;
        // one body, one prey: a length takes over what another hunts, as long as it could hunt that itself
        if (getTarget() != null && !hunts(getTarget())) setTarget(null);
        if (getTarget() == null) for (Decimillipede d : lengths) if (d != null && d != this && hunts(d.getTarget())) { setTarget(d.getTarget()); break; }
    }

    private boolean hunts(@Nullable LivingEntity prey) {
        double far = getAttributeValue(Attributes.FOLLOW_RANGE);
        return prey != null && prey.level() == level() && canAttack(prey) && distanceToSqr(prey) < far * far;
    }

    /** Doom takes one length only: it lies there like any other and grows on again while the rest is up. */
    @Override
    protected boolean isFinal(DamageSource source) {
        return super.isFinal(source) && !source.is(SpireEffectEvents.DOOM_DAMAGE);
    }

    /** Reattach: as long as another length is up, this one only lies there for a while. */
    @Override
    protected boolean getsBackUp(ServerLevel level) {
        find(level);
        for (Decimillipede d : lengths) if (d != null && d != this && d.up()) return true;
        return false;
    }

    /** The last length is down: the others die with it. They only fade away - one elite, one kill, one set of loot. */
    @Override
    public void die(DamageSource source) {
        for (Decimillipede d : lengths) if (d != null && d != this && d.isAlive()) d.setHealth(0);
        super.die(source);
    }

    // ------------------------------------------------------------------------------------------- saving
    @Override
    protected void addAdditionalSaveData(ValueOutput out) {
        super.addAdditionalSaveData(out);
        out.putInt("Length", length());
        out.putInt("Turn", turn);
        out.storeNullable("Chain", UUIDUtil.CODEC, chain);
    }

    @Override
    protected void readAdditionalSaveData(ValueInput in) {
        super.readAdditionalSaveData(in);
        entityData.set(LENGTH, in.getIntOr("Length", FRONT));
        turn = in.getIntOr("Turn", -1);
        chain = in.read("Chain", UUIDUtil.CODEC).orElse(null);
    }
}
