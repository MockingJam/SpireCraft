package com.mockingjam.spirecraft.mob;

import com.mockingjam.spirecraft.SpireCraft;
import com.mockingjam.spirecraft.alchemy.ModPotions;
import com.mockingjam.spirecraft.item.RelicPouchItem;
import com.mockingjam.spirecraft.registry.ModItems;
import com.mockingjam.spirecraft.relic.RelicEvents;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;
import net.minecraft.core.Holder;
import net.minecraft.core.component.DataComponents;
import net.minecraft.core.registries.Registries;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceKey;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.tags.EnchantmentTags;
import net.minecraft.util.RandomSource;
import net.minecraft.world.ContainerHelper;
import net.minecraft.world.entity.ai.attributes.AttributeModifier;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.alchemy.Potion;
import net.minecraft.world.item.alchemy.PotionContents;
import net.minecraft.world.item.enchantment.Enchantment;
import net.minecraft.world.item.enchantment.EnchantmentHelper;
import net.minecraft.world.item.enchantment.ItemEnchantments;
import net.minecraftforge.registries.ForgeRegistries;
import net.minecraftforge.registries.RegistryObject;

/** What the STS2 events take and give (docs/design/ancients.md §4.1): emeralds, relics, potions, books, health for good. */
public final class EventRewards {
    private EventRewards() {}

    /** The Spire potions an event may hand out: all of them do the drinker good. */
    static final List<RegistryObject<Potion>> POTIONS = List.of(ModPotions.STRENGTH, ModPotions.DEXTERITY, ModPotions.BLOCK, ModPotions.LIQUID_BRONZE,
            ModPotions.LUCKY_TONIC, ModPotions.BLOOD, ModPotions.FLEX, ModPotions.FYSH_OIL);

    // ---------------------------------------------------------------- emeralds and items
    static boolean canPay(Player player, int emeralds) {
        return player.getAbilities().instabuild || ContainerHelper.clearOrCountMatchingItems(player.getInventory(), i -> i.is(Items.EMERALD), emeralds, true) >= emeralds;
    }

    static boolean pay(Player player, int emeralds) {
        if (!canPay(player, emeralds)) return false;
        if (!player.getAbilities().instabuild) ContainerHelper.clearOrCountMatchingItems(player.getInventory(), i -> i.is(Items.EMERALD), emeralds, false);
        return true;
    }

    static void give(Player player, ItemStack stack) {
        if (!stack.isEmpty() && !player.getInventory().add(stack)) player.drop(stack, false);
    }

    // ---------------------------------------------------------------- relics
    private static List<Item> items(Collection<RegistryObject<Item>> pool) {
        return pool.stream().map(RegistryObject::get).toList();
    }

    /** A relic of the pool that the player has not got (any of the pool once they have them all). */
    static ItemStack relic(Player player, RandomSource r, List<RegistryObject<Item>> pool) {
        return new ItemStack(pick(player, r, items(pool), Set.of()));
    }

    /** A random relic at STS2's odds: common 50 %, uncommon 33 %, rare 17 %. */
    static ItemStack relic(Player player, RandomSource r) {
        return new ItemStack(anyRelic(player, r, Set.of()));
    }

    private static Item anyRelic(Player player, RandomSource r, Set<Item> not) {
        int roll = r.nextInt(100);
        return pick(player, r, items(roll < 50 ? RelicEvents.COMMON : roll < 83 ? RelicEvents.UNCOMMON : RelicEvents.RARE), not);
    }

    private static Item pick(Player player, RandomSource r, List<Item> pool, Set<Item> not) {
        List<Item> left = pool.stream().filter(i -> !not.contains(i) && !AncientGifts.owns(player, i)).toList();
        if (left.isEmpty()) left = pool;
        return left.get(r.nextInt(left.size()));
    }

    /** Three different relics of the pools, none of them owned, for a display. */
    static List<Item> exhibits(Player player, RandomSource r) {
        Set<Item> out = new LinkedHashSet<>();
        out.add(pick(player, r, items(RelicEvents.UNCOMMON), out));
        out.add(pick(player, r, items(RelicEvents.RARE), out));
        out.add(pick(player, r, items(RelicEvents.UNCOMMON), out));
        return List.copyOf(out);
    }

    /** The relics a player carries, loose or in pouches, that can be traded: common, uncommon and rare ones, as in STS2. */
    static List<Item> tradeable(Player player) {
        Set<Item> pool = new LinkedHashSet<>();
        for (var list : List.of(RelicEvents.COMMON, RelicEvents.UNCOMMON, RelicEvents.RARE)) pool.addAll(items(list));
        return pool.stream().filter(i -> AncientGifts.owns(player, i)).sorted(Comparator.comparing(i -> String.valueOf(ForgeRegistries.ITEMS.getKey(i)))).toList();
    }

    /** Takes one such relic from the player: a loose one first, else out of a pouch. */
    static boolean take(Player player, Item relic) {
        if (ContainerHelper.clearOrCountMatchingItems(player.getInventory(), i -> i.is(relic), 1, false) > 0) return true;
        var inv = player.getInventory();
        for (int i = 0; i < inv.getContainerSize(); i++) if (RelicPouchItem.remove(inv.getItem(i), relic)) return true;
        return false;
    }

    /** What the Relic Trader offers for what the player carries: up to three pairs of theirs and his. */
    static List<Item[]> swaps(Player player, RandomSource r) {
        List<Item> mine = new ArrayList<>(tradeable(player));
        List<Item[]> out = new ArrayList<>();
        Set<Item> taken = new LinkedHashSet<>();
        while (out.size() < 3 && !mine.isEmpty()) {
            Item theirs = anyRelic(player, r, taken);
            taken.add(theirs);
            out.add(new Item[] { mine.remove(r.nextInt(mine.size())), theirs });
        }
        return out;
    }

    // ---------------------------------------------------------------- potions
    static ItemStack potion(RandomSource r) {
        return PotionContents.createItemStack(Items.POTION, ModPotions.holder(POTIONS.get(r.nextInt(POTIONS.size()))));
    }

    static ItemStack potion(RegistryObject<Potion> potion, String nameKey) {
        ItemStack stack = PotionContents.createItemStack(Items.POTION, ModPotions.holder(potion));
        stack.set(DataComponents.CUSTOM_NAME, Component.translatable(nameKey).withStyle(s -> s.withItalic(false)));
        return stack;
    }

    private static List<Integer> potionSlots(Player player) {
        List<Integer> slots = new ArrayList<>();
        var inv = player.getInventory();
        for (int i = 0; i < inv.getContainerSize(); i++) {
            ItemStack s = inv.getItem(i);
            if ((s.is(Items.POTION) || s.is(Items.SPLASH_POTION) || s.is(Items.LINGERING_POTION)) && s.getOrDefault(DataComponents.POTION_CONTENTS, PotionContents.EMPTY).hasEffects()) slots.add(i);
        }
        return slots;
    }

    static boolean hasPotion(Player player) {
        return !potionSlots(player).isEmpty();
    }

    /** Takes a random potion (not water) from the player and gives it back to look at. */
    static ItemStack takePotion(Player player, RandomSource r) {
        List<Integer> slots = potionSlots(player);
        return slots.isEmpty() ? ItemStack.EMPTY : player.getInventory().removeItem(slots.get(r.nextInt(slots.size())), 1);
    }

    // ---------------------------------------------------------------- enchantments
    private static Optional<? extends net.minecraft.core.HolderSet<Enchantment>> table(ServerLevel level) {
        return level.registryAccess().lookupOrThrow(Registries.ENCHANTMENT).get(EnchantmentTags.IN_ENCHANTING_TABLE);   // no curses among the gifts
    }

    static ItemStack book(ServerLevel level, RandomSource r, int power) {
        return EnchantmentHelper.enchantItem(r, new ItemStack(Items.BOOK), power, level.registryAccess(), table(level));
    }

    /** One enchantment and its level; a level above the enchantment's own maximum is cut to it. */
    record Spell(ResourceKey<Enchantment> key, int level) {
        Holder<Enchantment> holder(ServerLevel in) {
            return in.registryAccess().lookupOrThrow(Registries.ENCHANTMENT).getOrThrow(key);
        }

        Component name(ServerLevel in) {
            return Enchantment.getFullname(holder(in), Math.min(level, holder(in).value().getMaxLevel())).copy().withStyle(net.minecraft.ChatFormatting.WHITE);   // grey by itself, like an option that is barred
        }
    }

    static ItemStack book(ServerLevel level, Spell... spells) {
        ItemEnchantments.Mutable m = new ItemEnchantments.Mutable(ItemEnchantments.EMPTY);
        for (Spell s : spells) m.set(s.holder(level), Math.min(s.level, s.holder(level).value().getMaxLevel()));
        ItemStack book = new ItemStack(Items.ENCHANTED_BOOK);
        book.set(DataComponents.STORED_ENCHANTMENTS, m.toImmutable());
        return book;
    }

    /** "Sharpness III, Knockback I" of a book or an item. */
    static Component spells(ItemStack stack) {
        var out = Component.empty();
        var all = EnchantmentHelper.getEnchantmentsForCrafting(stack);
        for (var h : all.keySet()) {
            if (!out.getSiblings().isEmpty()) out.append(Component.literal(", "));
            out.append(Enchantment.getFullname(h, all.getLevel(h)).copy().withStyle(net.minecraft.ChatFormatting.WHITE));
        }
        return out;
    }

    private static List<Holder<Enchantment>> raisable(ItemStack stack) {
        var have = EnchantmentHelper.getEnchantmentsForCrafting(stack);
        return have.keySet().stream().filter(h -> !h.is(EnchantmentTags.CURSE) && have.getLevel(h) < h.value().getMaxLevel()).toList();
    }

    private static boolean plain(ItemStack stack) {
        return EnchantmentHelper.getEnchantmentsForCrafting(stack).keySet().stream().allMatch(h -> h.is(EnchantmentTags.CURSE));
    }

    /** Whether {@link #upgrade} would do anything: an enchantment below its maximum, or an item that can take a first one. */
    static boolean upgradable(ItemStack stack) {
        return !stack.isEmpty() && (!raisable(stack).isEmpty() || plain(stack) && stack.has(DataComponents.ENCHANTABLE));
    }

    /** STS2's card upgrade: n of the item's enchantments go up a level (to their maximum); one without any gets enchanted (a curse on it stays). */
    static boolean upgrade(ServerLevel level, ItemStack stack, int n) {
        if (!upgradable(stack)) return false;
        List<Holder<Enchantment>> up = new ArrayList<>(raisable(stack));
        if (up.isEmpty()) {
            ItemStack bare = stack.copy();
            EnchantmentHelper.setEnchantments(bare, ItemEnchantments.EMPTY);
            var won = EnchantmentHelper.getEnchantmentsForCrafting(EnchantmentHelper.enchantItem(level.getRandom(), bare, 10 + 5 * n, level.registryAccess(), table(level)));
            if (won.isEmpty()) return false;
            EnchantmentHelper.updateEnchantments(stack, m -> { for (var h : won.keySet()) m.set(h, won.getLevel(h)); });
            return true;
        }
        for (int i = up.size() - 1; i > 0; i--) java.util.Collections.swap(up, i, level.getRandom().nextInt(i + 1));
        var picked = up.subList(0, Math.min(n, up.size()));
        EnchantmentHelper.updateEnchantments(stack, m -> { for (var h : picked) m.set(h, m.getLevel(h) + 1); });
        return true;
    }

    // ---------------------------------------------------------------- health for good
    /** Permanent max-health gifts of the events, each summed over all its givers up to a ceiling; kept through death by FoodEvents. */
    public enum Vigour {
        INK(2, 6), CAVIAR(1, 4);

        final double step, max;

        Vigour(double step, double max) {
            this.step = step;
            this.max = max;
        }

        public ResourceLocation id() {
            return SpireCraft.id("event_bonus." + name().toLowerCase(java.util.Locale.ROOT));
        }
    }

    private static double vigour(Player player, Vigour v) {
        var attr = player.getAttribute(Attributes.MAX_HEALTH);
        var have = attr == null ? null : attr.getModifier(v.id());
        return have == null ? 0 : have.amount();
    }

    static boolean canGrow(Player player, Vigour v) {
        return vigour(player, v) + v.step <= v.max;
    }

    static void grow(Player player, Vigour v) {
        var attr = player.getAttribute(Attributes.MAX_HEALTH);
        if (attr == null) return;
        attr.addOrReplacePermanentModifier(new AttributeModifier(v.id(), vigour(player, v) + v.step, AttributeModifier.Operation.ADD_VALUE));
        player.heal((float) v.step);
    }

    // ---------------------------------------------------------------- Wongo Points
    private static final String KEPT_DATA = "PlayerPersisted", POINTS = "spirecraft.wongo_points";   // Forge keeps the first through death
    static final int BADGE_POINTS = 100;

    /** Adds points; every {@link #BADGE_POINTS} earn a badge and start the count again. Returns the points now, or -1 when a badge came. */
    static int wongoPoints(Player player, int add) {
        CompoundTag data = player.getPersistentData(), kept = data.getCompoundOrEmpty(KEPT_DATA);
        int now = kept.getIntOr(POINTS, 0) + add;
        boolean badge = now >= BADGE_POINTS;
        kept.putInt(POINTS, badge ? now - BADGE_POINTS : now);
        data.put(KEPT_DATA, kept);
        if (badge) give(player, new ItemStack(ModItems.WONGO_BADGE.get()));
        return badge ? -1 : now;
    }

    static Component name(Item item) {
        return new ItemStack(item).getHoverName();
    }

    public static List<ResourceLocation> healthIds() {
        return Stream.of(Vigour.values()).map(Vigour::id).toList();
    }
}
