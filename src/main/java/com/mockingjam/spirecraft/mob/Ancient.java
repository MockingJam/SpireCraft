package com.mockingjam.spirecraft.mob;

import com.mojang.serialization.Codec;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.tags.DamageTypeTags;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.damagesource.DamageSource;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.PathfinderMob;
import net.minecraft.world.entity.ai.attributes.AttributeSupplier;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.entity.ai.goal.LookAtPlayerGoal;
import net.minecraft.world.entity.ai.goal.RandomLookAroundGoal;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.Level;

/**
 * One of the Ancients (docs/design/ancients.md): sits in its home (placed by its structure), cannot be hurt or
 * pushed, turns its head to whoever comes near, and gives each player one relic of three on right-click.
 * Orobas floats. Nonupeipe keeps her baths open to those who have had her gift ({@link EventPages#thermae}).
 * Neow ({@link Neow}) and Darv ({@link Darv}) have their own classes.
 */
public class Ancient extends PathfinderMob {
    public final AncientKind kind;
    protected final AncientGifts.Ledger ledger = new AncientGifts.Ledger();
    private final Set<String> bathed = new HashSet<>();   // "bath <player>", "drink <player>"
    private int hitCooldown;

    public Ancient(EntityType<? extends PathfinderMob> type, Level level, AncientKind kind) {
        super(type, level);
        this.kind = kind;
        setPersistenceRequired();
        if (kind == AncientKind.OROBAS) setNoGravity(true);
    }

    public static AttributeSupplier.Builder attributes() {
        return PathfinderMob.createMobAttributes().add(Attributes.MAX_HEALTH, 200).add(Attributes.MOVEMENT_SPEED, 0)
                .add(Attributes.KNOCKBACK_RESISTANCE, 1).add(Attributes.FOLLOW_RANGE, 16);
    }

    @Override
    protected void registerGoals() {
        goalSelector.addGoal(1, new LookAtPlayerGoal(this, Player.class, 10.0F, 1.0F));
        goalSelector.addGoal(2, new RandomLookAroundGoal(this));
    }

    /** The body keeps its heading (they sit in their halls); only the head turns. */
    @Override
    protected net.minecraft.world.entity.ai.control.BodyRotationControl createBodyControl() {
        return new net.minecraft.world.entity.ai.control.BodyRotationControl(this) {
            @Override
            public void clientTick() {
            }
        };
    }

    @Override
    public InteractionResult mobInteract(Player player, InteractionHand hand) {
        if (hand != InteractionHand.MAIN_HAND) return InteractionResult.PASS;
        if (player instanceof ServerPlayer p) {
            if (kind == AncientKind.NONUPEIPE && (ledger.gifted.contains(p.getUUID()) || AncientGifts.draw(p, kind, getRandom()).isEmpty()))
                EventDialog.show(p, this, EventPages.thermae(this, p));
            else AncientGifts.interact(this, kind, ledger, p);
        }
        return InteractionResult.SUCCESS;
    }

    /** What a player has already had at the Thermae Nonupeipe. */
    boolean bathed(Player player, String what) {
        return bathed.contains(what + " " + player.getUUID());
    }

    void bathe(Player player, String what) {
        bathed.add(what + " " + player.getUUID());
        playSound(net.minecraft.sounds.SoundEvents.PLAYER_SPLASH, 0.6F, 0.8F);
    }

    @Override
    public boolean hurtServer(ServerLevel level, DamageSource source, float amount) {
        if (source.is(DamageTypeTags.BYPASSES_INVULNERABILITY)) return super.hurtServer(level, source, amount);
        if (source.getEntity() instanceof Player p && hitCooldown <= 0) {
            hitCooldown = 40;
            AncientGifts.say(p, getDisplayName(), kind.key("hit"));
        }
        return false;
    }

    @Override
    public void tick() {
        super.tick();
        if (hitCooldown > 0) hitCooldown--;
        if (kind == AncientKind.OROBAS && !level().isClientSide()) setDeltaMovement(getDeltaMovement().multiply(0.5, 0.5, 0.5));
    }

    @Override
    public boolean isPushable() {
        return false;
    }

    @Override
    public boolean removeWhenFarAway(double distance) {
        return false;
    }

    @Override
    public boolean canBeLeashed() {
        return false;
    }

    @Override
    protected void addAdditionalSaveData(net.minecraft.world.level.storage.ValueOutput out) {
        super.addAdditionalSaveData(out);
        out.store("Gifted", Codec.STRING.listOf(), ledger.save());
        if (!bathed.isEmpty()) out.store("Bathed", Codec.STRING.listOf(), List.copyOf(bathed));
    }

    @Override
    protected void readAdditionalSaveData(net.minecraft.world.level.storage.ValueInput in) {
        super.readAdditionalSaveData(in);
        ledger.load(in.read("Gifted", Codec.STRING.listOf()).orElse(List.of()));
        bathed.clear();
        bathed.addAll(in.read("Bathed", Codec.STRING.listOf()).orElse(List.of()));
    }
}
