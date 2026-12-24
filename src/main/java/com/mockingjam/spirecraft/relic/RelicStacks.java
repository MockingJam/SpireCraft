package com.mockingjam.spirecraft.relic;

import com.mockingjam.spirecraft.effect.ModEffects;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeSet;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.nbt.NbtOps;
import net.minecraft.world.effect.MobEffect;
import net.minecraft.world.effect.MobEffectInstance;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.Item;
import net.minecraftforge.registries.RegistryObject;
import org.jetbrains.annotations.Nullable;

/**
 * The stacks of Strength, Dexterity or Thorns that relics have given one player. They share one effect with potions and
 * all other sources, but every relic is held to its own maximum, and relics have a time of their own: they must not keep
 * a short potion going, nor be kept by a long one. So the effect is built in steps, the way vanilla lets a weak potion
 * wait behind a strong one: first relics and potion together, then what lasts longer. Rules: docs/design/relics.md.
 */
final class RelicStacks {
    static final List<RegistryObject<MobEffect>> EFFECTS = List.of(ModEffects.STRENGTH, ModEffects.DEXTERITY, ModEffects.THORNS);
    private static final int FOREVER = Integer.MAX_VALUE;

    /** So many stacks until so many ticks from now. */
    private record Part(int stacks, int ticks) {
        Part after(int time) {
            return ticks == FOREVER ? this : new Part(stacks, ticks - time);
        }
    }

    /**
     * Kept while relics have a share in the effect, and then for as long as a weaker part waits behind the strongest one:
     * a dagger, a thief and Hex put back only the step they see.
     */
    private static final class Ledger {
        /** What each relic has given. Together they lie on top of the strongest potion. */
        final Map<Item, Integer> shares = new HashMap<>();
        /** Ticks until the relics' stacks run out. */
        int left;
        /** The rest of the effect. */
        final List<Part> potions = new ArrayList<>();
        /** The effect as the player has it, counted down by the game. Null while no ledger is kept. */
        @Nullable MobEffectInstance shown;
        /** It is no longer what the ledger says. */
        boolean outdated;

        int relics() {
            return shares.values().stream().mapToInt(Integer::intValue).sum();
        }

        int strongestPotion(int stillAt) {
            return potions.stream().filter(p -> p.ticks() >= stillAt).mapToInt(Part::stacks).max().orElse(0);
        }

        /** Whether a weaker part waits for the strongest one to end. */
        boolean waits() {
            int longest = potions.stream().mapToInt(Part::ticks).max().orElse(0);
            return strongestPotion(longest) < strongestPotion(0);
        }

        /**
         * Brimstone adds stacks, a monster steals one, Hex takes time off. They all replace the effect by one of their own and
         * know only its current step.
         */
        void follow(MobEffectInstance now) {
            int more = now.getAmplifier() - shown.getAmplifier(), potion = strongestPotion(0);
            if (more > 0) potions.add(new Part(potion + more, ticksOf(now)));
            else potions.replaceAll(p -> new Part(p.stacks() + more, p.ticks()));
            pass(Math.max(0, ticksOf(shown) - ticksOf(now)));
            // what a thief does not find in the potions is the relics' loss
            for (int stolen = -more - potion; stolen > 0 && !shares.isEmpty(); stolen--) {
                Item largest = Collections.max(shares.entrySet(), Map.Entry.comparingByValue()).getKey();
                shares.computeIfPresent(largest, (relic, share) -> share > 1 ? share - 1 : null);
            }
        }

        void pass(int time) {
            left -= time;
            potions.replaceAll(p -> p.after(time));
            potions.removeIf(p -> p.ticks() <= 0 || p.stacks() <= 0);
        }

        void close() {
            shares.clear();
            potions.clear();
            shown = null;
            outdated = false;
        }
    }

    private final Map<RegistryObject<MobEffect>, Ledger> ledgers = new HashMap<>();

    /** The first look at a player takes in what waits behind an effect: they may just have come back to the game. */
    private Ledger ledger(Player player, RegistryObject<MobEffect> effect) {
        return ledgers.computeIfAbsent(effect, e -> {
            var ledger = new Ledger();
            ledger.shown = player.getEffect(ModEffects.holder(e));
            ledger.potions.addAll(partsOf(ledger.shown));
            return ledger;
        });
    }

    /** Gives n stacks, at most up to {@code max} from this relic, and renews the time of all that relics have given. */
    void give(Player player, RegistryObject<Item> relic, RegistryObject<MobEffect> effect, int n, int max) {
        var ledger = ledger(player, effect);
        settle(player, effect, ledger);
        MobEffectInstance now = player.getEffect(ModEffects.holder(effect));
        if (ledger.shown == null) ledger.potions.addAll(partsOf(now));
        int own = ledger.shares.getOrDefault(relic.get(), 0);
        ledger.shares.put(relic.get(), Math.max(own, Math.min(own + n, max)));
        ledger.left = RelicEvents.BUFF_DURATION;
        ledger.shown = build(effect, ledger);
        // an effect that is there already is not taken off first: with Dexterity that would cost absorption, and it is no new buff (Galvanic)
        if (now == null) player.addEffect(ledger.shown);
        else player.forceAddEffect(ledger.shown, null);
    }

    /** Gives n stacks that run out sooner than the rest (Very Hot Cocoa): a step of their own on top of the strongest potion. */
    void giveBriefly(Player player, RegistryObject<MobEffect> effect, int n, int ticks) {
        var ledger = ledger(player, effect);
        settle(player, effect, ledger);
        MobEffectInstance now = player.getEffect(ModEffects.holder(effect));
        if (ledger.shown == null) ledger.potions.addAll(partsOf(now));
        ledger.potions.add(new Part(ledger.strongestPotion(0) + n, ticks));
        ledger.shown = build(effect, ledger);
        if (now == null) player.addEffect(ledger.shown);
        else player.forceAddEffect(ledger.shown, null);
    }

    /** An effect is about to reach the player, {@code old} is what they have of it. */
    void beforeEffect(@Nullable MobEffectInstance old, MobEffectInstance added) {
        ledgers.forEach((effect, ledger) -> {
            if (ledger.shown == null || added == ledger.shown || !added.is(ModEffects.holder(effect))) return;
            // gone before its time: other code took the effect off to put it on again in another form
            if (old == null && ticksOf(ledger.shown) > 0) ledger.follow(added);
            // a potion: vanilla would compare it with the relics' stacks, here it joins them on the next tick
            else ledger.potions.add(new Part(added.getAmplifier() + 1, ticksOf(added)));
            if (old == null) ledger.shown = added;
            ledger.outdated = true;
        });
    }

    void tick(Player player) {
        ledgers.values().forEach(ledger -> ledger.pass(1));
        for (var effect : EFFECTS) settle(player, effect, ledger(player, effect));
    }

    /** Brings effect and ledger together again. */
    private static void settle(Player player, RegistryObject<MobEffect> effect, Ledger ledger) {
        if (ledger.shown == null) return;
        // gone before its time and not put on again: milk, or a thief took the last stack
        if (ticksOf(ledger.shown) > 0 && !player.hasEffect(ModEffects.holder(effect))) {
            ledger.close();
            return;
        }
        if (ledger.left <= 0) ledger.shares.clear();
        if (ledger.outdated) {
            ledger.shown = build(effect, ledger);
            ledger.outdated = false;
            if (ledger.shown != null) player.forceAddEffect(ledger.shown, null);
        }
        if (ledger.shares.isEmpty() && !ledger.waits()) ledger.close(); // the effect goes on by itself
    }

    /** The steps, the last one first: the strongest potion that still runs then, and the relics' stacks as long as they last. */
    @Nullable
    private static MobEffectInstance build(RegistryObject<MobEffect> effect, Ledger ledger) {
        int relics = ledger.relics();
        var ends = new TreeSet<Integer>(Comparator.reverseOrder());
        if (relics > 0) ends.add(ledger.left);
        for (Part potion : ledger.potions) ends.add(potion.ticks());
        MobEffectInstance step = null;
        for (int end : ends) {
            int stacks = ledger.strongestPotion(end) + (end <= ledger.left ? relics : 0);
            if (step != null && stacks <= step.getAmplifier() + 1) continue;
            step = new MobEffectInstance(ModEffects.holder(effect), end == FOREVER ? MobEffectInstance.INFINITE_DURATION : end, stacks - 1, false, true, true, step);
        }
        return step;
    }

    /** What an effect holds now and what waits behind it. The latter is private to the effect, but it is saved with it. */
    private static List<Part> partsOf(@Nullable MobEffectInstance effect) {
        List<Part> parts = new ArrayList<>();
        if (effect == null) return parts;
        var step = MobEffectInstance.CODEC.encodeStart(NbtOps.INSTANCE, effect).result().filter(CompoundTag.class::isInstance).map(CompoundTag.class::cast);
        while (step.isPresent()) {
            int ticks = step.get().getIntOr("duration", 0);
            int amplifier = step.get().getIntOr("amplifier", 0) & 0xFF; // saved as an unsigned byte
            parts.add(new Part(amplifier + 1, ticks == MobEffectInstance.INFINITE_DURATION ? FOREVER : ticks));
            step = step.get().getCompound("hidden_effect");
        }
        return parts;
    }

    private static int ticksOf(MobEffectInstance effect) {
        return effect.isInfiniteDuration() ? FOREVER : effect.getDuration();
    }
}
