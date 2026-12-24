package com.mockingjam.spirecraft.relic;

import com.mockingjam.spirecraft.SpireCraft;
import com.mockingjam.spirecraft.effect.SpireEffectEvents;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.entity.ai.attributes.AttributeModifier;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.entity.player.Player;

/**
 * The absorption relics have given one player. Every grant has its own end; damage uses up the grant that ends first, and
 * what is left of a grant goes when it ends. While they last the points also raise max absorption (one transient
 * modifier), so they add to what potions, armor and the Anchor give. Rules: docs/design/relics.md. Server thread only.
 */
final class RelicShields {
    private static final ResourceLocation MODIFIER = SpireCraft.id("relic_shields");
    private static final float NOTHING = SpireEffectEvents.NOTHING;

    private static final class Grant {
        final long until;
        final boolean untilCombatEnds;
        float points;

        Grant(float points, long until, boolean untilCombatEnds) {
            this.points = points;
            this.until = until;
            this.untilCombatEnds = untilCombatEnds;
        }
    }

    private final List<Grant> grants = new ArrayList<>(); // the one that ends first comes first
    /** Room for the points of an Absorption effect that is just starting, until the next tick. */
    private float lent;

    /** Adds {@code amount} (dexterity and frail count) to whatever the player has. */
    void add(Player player, float amount, long until) {
        SpireEffectEvents.settleAbsorption(player);
        grant(player, SpireEffectEvents.absorptionGain(player, amount), until, false);
    }

    /** The same, but it also goes when the fight is over. */
    void addForCombat(Player player, float amount, long until) {
        SpireEffectEvents.settleAbsorption(player);
        grant(player, SpireEffectEvents.absorptionGain(player, amount), until, true);
    }

    /** Adds {@code amount} as far as the player's absorption from all sources stays within {@code ceiling} (+1 per dexterity). */
    void topUp(Player player, float amount, float ceiling, long until) {
        SpireEffectEvents.settleAbsorption(player);
        float room = ceiling + SpireEffectEvents.dexterity(player) - player.getAbsorptionAmount();
        grant(player, Math.min(room, SpireEffectEvents.absorptionGain(player, amount)), until, false);
    }

    private void grant(Player player, float points, long until, boolean untilCombatEnds) {
        if (points < NOTHING) return;
        grants.add(new Grant(points, until, untilCombatEnds));
        grants.sort(Comparator.comparingLong(g -> g.until));
        raiseMax(player);
        SpireEffectEvents.setCountedAbsorption(player, player.getAbsorptionAmount() + points);
    }

    /**
     * An Absorption effect is about to start. Vanilla raises absorption to the effect's level instead of adding to it, and
     * the relics' points must not count towards that: a golden apple would give nothing, and later end with them.
     */
    void beforeEffect(Player player, int amplifier) {
        payForLosses(player);
        if (grants.isEmpty()) return;
        float points = 4 * (amplifier + 1);
        if (player.getAbsorptionAmount() - total() >= points - NOTHING) return;
        lent = Math.max(lent, points);
        raiseMax(player);
        player.setAbsorptionAmount(total() + points);
    }

    /** Damage has taken this much of the player's absorption: relic points pay first. */
    void absorbed(Player player, float points) {
        if (grants.isEmpty()) return;
        for (Grant g : grants) {
            float used = Math.min(points, g.points);
            g.points -= used;
            points -= used;
        }
        grants.removeIf(g -> g.points < NOTHING);
        raiseMax(player);
    }

    /** Something other than damage has lowered the player's absorption. */
    private void payForLosses(Player player) {
        float missing = total() - player.getAbsorptionAmount();
        if (missing > NOTHING) absorbed(player, missing);
    }

    void tick(Player player, long now) {
        if (lent > 0) {
            lent = 0;
            raiseMax(player);
        }
        end(player, g -> g.until <= now);
        payForLosses(player);
        // after a relog the points are still saved with the player, but not what they were for
        if (player.getAbsorptionAmount() > player.getMaxAbsorption()) player.setAbsorptionAmount(player.getMaxAbsorption());
        // a rounding rest would show as half a heart, and orichalcum would not fill up again
        else if (player.getAbsorptionAmount() < NOTHING) player.setAbsorptionAmount(0);
    }

    void endCombat(Player player) {
        end(player, g -> g.untilCombatEnds);
    }

    private void end(Player player, java.util.function.Predicate<Grant> due) {
        float gone = 0;
        for (Grant g : grants) if (due.test(g)) gone += g.points;
        if (!grants.removeIf(due)) return;
        player.setAbsorptionAmount(player.getAbsorptionAmount() - gone);
        raiseMax(player);
    }

    /** What all this adds to max absorption at the moment. */
    float room() {
        return total() + lent;
    }

    private float total() {
        float sum = 0;
        for (Grant g : grants) sum += g.points;
        return sum;
    }

    private void raiseMax(Player player) {
        var max = player.getAttribute(Attributes.MAX_ABSORPTION);
        if (max == null) return;
        if (room() == 0) max.removeModifier(MODIFIER);
        else max.addOrUpdateTransientModifier(new AttributeModifier(MODIFIER, room(), AttributeModifier.Operation.ADD_VALUE));
    }
}
