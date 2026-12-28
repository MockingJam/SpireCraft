package com.mockingjam.spirecraft.mob;

import com.mockingjam.spirecraft.alchemy.ModPotions;
import com.mockingjam.spirecraft.mob.EventDialog.Option;
import com.mockingjam.spirecraft.mob.EventDialog.Page;
import com.mockingjam.spirecraft.mob.EventRewards.Spell;
import com.mockingjam.spirecraft.mob.EventRewards.Vigour;
import com.mockingjam.spirecraft.registry.ModItems;
import com.mockingjam.spirecraft.relic.AncientRelics;
import com.mockingjam.spirecraft.relic.RelicEvents;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Function;
import net.minecraft.ChatFormatting;
import net.minecraft.core.component.DataComponents;
import net.minecraft.core.registries.Registries;
import net.minecraft.network.chat.Component;
import net.minecraft.network.chat.MutableComponent;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.server.network.Filterable;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.tags.EnchantmentTags;
import net.minecraft.util.RandomSource;
import net.minecraft.world.effect.MobEffectInstance;
import net.minecraft.world.effect.MobEffects;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.component.WrittenBookContent;
import net.minecraft.world.item.enchantment.EnchantmentHelper;
import net.minecraft.world.item.enchantment.Enchantments;

/**
 * What every event says and does (docs/design/ancients.md §4.2): one method per event, giving the page a player sees now.
 * Texts are {@code spirecraft.event.<kind>.*} (datagen/EventTexts). An option marked with {@link #once} uses the event up for
 * that player; choices that depend on luck are drawn from a seed of NPC and player, so asking again changes nothing.
 */
final class EventPages {
    private EventPages() {}

    static final int RANWID_PRICE = 10, BIN_PRICE = 9, FEATURED_PRICE = 34, BOX_PRICE = 20, SPONGE_PRICE = 14, SPHERE_PRICE = 6, DISH_PRICE = 3, BATH_PRICE = 6, LEECH_LEVELS = 5;
    static final int DIVINATIONS = 3, DIVINATIONS_ON_CREDIT = 6;
    private static final String DONE = "done";

    static Page of(EventNpc n, ServerPlayer p) {
        return switch (n.kind) {
            case TEA_MASTER -> tea(n, p);
            case RANWID -> ranwid(n, p);
            case RELIC_TRADER -> relicTrader(n, p);
            case WONGO -> wongo(n, p, say(n, "say.1"));
            case SCRIBE -> scribe(n, p, null);
            case FORTUNE_TELLER -> sphere(n, p);
            case CHEF -> conveyor(n, p, null);
            case DOORMAN -> doors(n, p, null);
            case REPY -> repy(n, p);
            case TINKER -> tinker(n, p);
            case DUMMY -> dummy(n, p);
            case JUDGE -> trial(n, p);
            case CURATOR -> museum(n, p, 0);
            case BUGSLAYER -> bugslayer(n, p);
            case SPIRIT_GRAFTER -> grafter(n, p);
            case WARLORD -> warlord(n, p);
            case FORGOTTEN -> forgotten(n, p);
            case WISP -> wisp(n, p);
            case WUPPY -> wuppy(n, p);
            case BRAIN_LEECH -> leech(n, p);
        };
    }

    // ---------------------------------------------------------------- the pieces of a page
    private static MutableComponent t(EventNpc n, String what, Object... args) {
        return Component.translatable("spirecraft.event." + n.kind.id() + "." + what, args);
    }

    /** Spoken lines stand out from the story. */
    private static Component say(EventNpc n, String what, Object... args) {
        return t(n, what, args).withStyle(ChatFormatting.YELLOW);
    }

    private static Page page(EventNpc n, List<Component> text, Option... options) {
        return Page.of(t(n, "title"), text, options);
    }

    private static Page after(EventNpc n) {
        return page(n, List.of(t(n, "after")));
    }

    private static Page done(EventNpc n, String what, Object... args) {
        return page(n, List.of(t(n, "done." + what, args)));
    }

    private static Component need(String what, Object... args) {
        return Component.translatable("spirecraft.event.need." + what, args);
    }

    private static final Function<ServerPlayer, Component> FREE = p -> null;

    private static Function<ServerPlayer, Component> price(int emeralds) {
        return p -> EventRewards.canPay(p, emeralds) ? null : need("emeralds", emeralds);
    }

    private static final Function<ServerPlayer, Component> UPGRADABLE = p -> EventRewards.upgradable(p.getMainHandItem()) ? null : need("upgrade");

    private static Function<ServerPlayer, Component> both(Function<ServerPlayer, Component> a, Function<ServerPlayer, Component> b) {
        return p -> { Component c = a.apply(p); return c != null ? c : b.apply(p); };
    }

    /** An option whose effect text is its own key; {@code args} fill that text. */
    private static Option opt(EventNpc n, String name, Function<ServerPlayer, Component> check, Function<ServerPlayer, Page> act, Object... args) {
        return new Option(t(n, "opt." + name), t(n, "opt." + name + ".effect", args), check, act);
    }

    /** Taking it uses the event up for this player. */
    private static Function<ServerPlayer, Page> once(EventNpc n, Function<ServerPlayer, Page> act) {
        return p -> {
            n.use(p, DONE);
            Page next = act.apply(p);
            n.celebrate();
            return next;
        };
    }

    private static Option shop(EventNpc n) {
        return opt(n, "shop", p -> n.isTrading() ? Component.translatable("spirecraft.event.busy", n.getDisplayName()) : null, p -> { n.trade(p); return null; });
    }

    private static void curse(ServerPlayer p) {
        AncientRelics.curse(p, p.level(), 1);
    }

    // ---------------------------------------------------------------- trade and service
    private static Page tea(EventNpc n, ServerPlayer p) {
        return page(n, List.of(t(n, "text.1"), t(n, "text.2")), shop(n),
                n.used(p, "declined") ? null : opt(n, "decline", FREE, q -> {
                    n.use(q, "declined");
                    ItemStack cup = EventRewards.potion(ModPotions.WEAK, "item.spirecraft.tea.discourtesy");
                    cup.update(DataComponents.POTION_CONTENTS, net.minecraft.world.item.alchemy.PotionContents.EMPTY, c -> c.withEffectAdded(new MobEffectInstance(MobEffects.NAUSEA, 200)));
                    EventRewards.give(q, cup);
                    n.playSound(SoundEvents.WOODEN_DOOR_CLOSE, 1.0F, 0.6F);
                    return done(n, "decline");
                }));
    }

    private static Page ranwid(EventNpc n, ServerPlayer p) {
        if (n.used(p, DONE)) return after(n);
        return page(n, List.of(t(n, "text.1"), say(n, "say.1"), t(n, "text.2")),
                opt(n, "potion", q -> EventRewards.hasPotion(q) ? null : need("potion"), once(n, q -> {
                    ItemStack drunk = EventRewards.takePotion(q, n.getRandom());
                    n.playSound(SoundEvents.GENERIC_DRINK.value(), 1.0F, 0.8F);
                    EventRewards.give(q, EventRewards.relic(q, n.getRandom()));
                    return done(n, "potion", drunk.getHoverName());
                })),
                new Option(t(n, "opt.gold", RANWID_PRICE), t(n, "opt.gold.effect"), price(RANWID_PRICE), once(n, q -> {
                    EventRewards.pay(q, RANWID_PRICE);
                    n.playSound(SoundEvents.GENERIC_EAT.value(), 1.0F, 0.6F);
                    EventRewards.give(q, EventRewards.relic(q, n.getRandom()));
                    return done(n, "gold");
                })),
                opt(n, "relic", q -> EventRewards.tradeable(q).isEmpty() ? need("relic") : null, once(n, q -> {
                    List<Item> mine = EventRewards.tradeable(q);
                    Item eaten = mine.get(n.getRandom().nextInt(mine.size()));
                    // drawn before he eats it, so that it cannot come straight back
                    ItemStack one = EventRewards.relic(q, n.getRandom());
                    EventRewards.give(q, one);
                    EventRewards.give(q, EventRewards.relic(q, n.getRandom()));
                    EventRewards.take(q, eaten);
                    n.playSound(SoundEvents.GENERIC_EAT.value(), 1.0F, 0.6F);
                    return done(n, "relic", EventRewards.name(eaten));
                })));
    }

    private static Page relicTrader(EventNpc n, ServerPlayer p) {
        if (n.used(p, DONE)) return after(n);
        List<Component> text = List.of(t(n, "text.1"), say(n, "say.1"));
        List<Item[]> swaps = EventRewards.swaps(p, n.seeded(p, 7));
        if (swaps.isEmpty()) return page(n, List.of(t(n, "text.1"), say(n, "none")));
        Option[] options = new Option[swaps.size()];
        String[] names = { "top", "middle", "bottom" };
        for (int i = 0; i < options.length; i++) {
            Item mine = swaps.get(i)[0], his = swaps.get(i)[1];
            options[i] = new Option(t(n, "opt." + names[i]), t(n, "opt.swap.effect", EventRewards.name(mine), EventRewards.name(his)),
                    q -> AncientGifts.owns(q, mine) ? null : need("relic"), once(n, q -> {
                        if (EventRewards.take(q, mine)) EventRewards.give(q, new ItemStack(his));
                        return page(n, List.of(say(n, "done")));
                    }));
        }
        return page(n, text, options);
    }

    /** The shop: each of the three once per player; the clerk counts the points after every sale. */
    private static Page wongo(EventNpc n, ServerPlayer p, Component line) {
        Item featured = EventRewards.exhibits(p, n.seeded(p, 11)).get(1);   // a rare one
        Option bin = n.used(p, "bin") ? null : opt(n, "bin", price(BIN_PRICE), q -> sold(n, q, "bin", BIN_PRICE, 32, EventRewards.relic(q, n.getRandom(), RelicEvents.COMMON)), BIN_PRICE);
        Option rare = n.used(p, "featured") ? null : opt(n, "featured", price(FEATURED_PRICE), q -> sold(n, q, "featured", FEATURED_PRICE, 16, new ItemStack(featured)), FEATURED_PRICE, EventRewards.name(featured));
        Option box = n.used(p, "box") ? null : opt(n, "box", price(BOX_PRICE), q -> sold(n, q, "box", BOX_PRICE, 8, new ItemStack(ModItems.WONGOS_MYSTERY_TICKET.get())), BOX_PRICE);
        if (bin == null && rare == null && box == null) return page(n, List.of(line, say(n, "sold_out")));
        return page(n, List.of(line), bin, rare, box);
    }

    private static Page sold(EventNpc n, ServerPlayer q, String what, int emeralds, int points, ItemStack goods) {
        EventRewards.pay(q, emeralds);
        n.use(q, what);
        EventRewards.give(q, goods);
        n.playSound(SoundEvents.EXPERIENCE_ORB_PICKUP, 0.6F, 1.0F);
        int now = EventRewards.wongoPoints(q, points);
        return wongo(n, q, now < 0 ? say(n, "badge") : say(n, "points", now, EventRewards.BADGE_POINTS - now));
    }

    private static Page scribe(EventNpc n, ServerPlayer p, Component line) {
        List<Component> text = line != null ? List.of(line) : List.of(t(n, "text.1"), t(n, "text.2"));
        return page(n, text,
                n.used(p, "ink") ? null : opt(n, "ink", q -> EventRewards.canGrow(q, Vigour.INK) ? null : need("full"), q -> {
                    n.use(q, "ink");
                    EventRewards.grow(q, Vigour.INK);
                    n.celebrate();
                    return scribe(n, q, t(n, "done.ink"));
                }),
                opt(n, "quill", both(q -> writable(q.getMainHandItem()) ? null : need("write"), price(EventNpc.RETAIN_PRICE)), q -> {
                    EventRewards.pay(q, EventNpc.RETAIN_PRICE);
                    EventNpc.mark(q.getMainHandItem());
                    n.playSound(SoundEvents.BOOK_PAGE_TURN, 1.0F, 1.0F);
                    return scribe(n, q, t(n, "done.quill", q.getMainHandItem().getHoverName()));
                }, EventNpc.RETAIN_PRICE),
                opt(n, "sponge", both(q -> writable(q.getMainHandItem()) && writable(q.getOffhandItem()) ? null : need("write_two"), price(SPONGE_PRICE)), q -> {
                    EventRewards.pay(q, SPONGE_PRICE);
                    EventNpc.mark(q.getMainHandItem());
                    EventNpc.mark(q.getOffhandItem());
                    n.playSound(SoundEvents.SLIME_SQUISH_SMALL, 1.0F, 1.6F);
                    return scribe(n, q, t(n, "done.sponge"));
                }, SPONGE_PRICE),
                shop(n));
    }

    private static boolean writable(ItemStack stack) {
        return !stack.isEmpty() && !EventNpc.retained(stack);
    }

    private static Page sphere(EventNpc n, ServerPlayer p) {
        if (n.used(p, DONE)) return page(n, List.of(say(n, "after")), shop(n));
        return page(n, List.of(say(n, "say.1"), say(n, "say.2")),
                opt(n, "future", price(SPHERE_PRICE), q -> {
                    EventRewards.pay(q, SPHERE_PRICE);
                    n.use(q, DONE);
                    CrystalSphere.open(q, n, DIVINATIONS);
                    return null;
                }, SPHERE_PRICE, DIVINATIONS),
                opt(n, "plan", FREE, q -> {
                    curse(q);
                    n.use(q, DONE);
                    CrystalSphere.open(q, n, DIVINATIONS_ON_CREDIT);
                    return null;
                }, DIVINATIONS_ON_CREDIT),
                shop(n));
    }

    private static Page doors(EventNpc n, ServerPlayer p, Component line) {
        boolean free = !n.used(p, "door");
        List<Component> text = line != null ? List.of(line) : List.of(t(n, "text.1"), say(n, "say.1"), t(n, "text.2"));
        Function<ServerPlayer, Component> worn = q -> q.getMainHandItem().isDamaged() ? null : need("mend"), cursed = q -> SpireMerchant.cursed(q.getMainHandItem()) && EventNpc.curseOf(q.getMainHandItem()) != null ? null : need("curse");
        return page(n, text,
                new Option(t(n, "opt.light"), free ? t(n, "opt.light.free") : t(n, "opt.light.effect", EventNpc.MEND_PRICE), free ? worn : both(worn, price(EventNpc.MEND_PRICE)), q -> {
                    Component item = q.getMainHandItem().getHoverName();
                    n.mend(q, q.getMainHandItem(), free ? 0 : EventNpc.MEND_PRICE);
                    n.use(q, "door");
                    return doors(n, q, t(n, "done.light", item));
                }),
                new Option(t(n, "opt.dark"), free ? t(n, "opt.dark.free") : t(n, "opt.dark.effect", EventNpc.UNCURSE_PRICE), free ? cursed : both(cursed, price(EventNpc.UNCURSE_PRICE)), q -> {
                    Component item = q.getMainHandItem().getHoverName();
                    n.uncurse(q, q.getMainHandItem(), free ? 0 : EventNpc.UNCURSE_PRICE);
                    n.use(q, "door");
                    return doors(n, q, t(n, "done.dark", item));
                }));
    }

    // ---------------------------------------------------------------- the Endless Conveyor
    private enum Dish { CAVIAR(6), CLAM_ROLL(6), SPICY_SNAPPY(3), JELLY_LIVER(3), FRIED_EEL(3), CONDIMENT(3), GOLDEN_FYSH(1), SEAPUNK_SALAD(0);
        final int weight;

        Dish(int weight) {
            this.weight = weight;
        }

        String id() {
            return name().toLowerCase(java.util.Locale.ROOT);
        }
    }

    private static Page conveyor(EventNpc n, ServerPlayer p, Component line) {
        List<Component> text = line != null ? List.of(line) : List.of(t(n, "text.1"), t(n, "text.2"));
        return page(n, text,
                opt(n, "grab", price(DISH_PRICE), q -> conveyor(n, q, dine(n, q)), DISH_PRICE),
                n.used(p, "watched") ? null : opt(n, "watch", UPGRADABLE, q -> {
                    n.use(q, "watched");
                    EventRewards.upgrade(q.level(), q.getMainHandItem(), 1);
                    n.celebrate();
                    return conveyor(n, q, t(n, "done.watch"));
                }),
                shop(n));
    }

    private static List<ItemStack> upgradables(ServerPlayer p) {
        List<ItemStack> out = new ArrayList<>();
        for (int i = 0; i < p.getInventory().getContainerSize(); i++) {
            ItemStack s = p.getInventory().getItem(i);
            if (s.isDamageableItem() && EventRewards.upgradable(s)) out.add(s);
        }
        return out;
    }

    /** One plate off the belt: never the same twice running, every fifth the Seapunk Salad. Gives the line to show. */
    private static Component dine(EventNpc n, ServerPlayer p) {
        RandomSource r = n.getRandom();
        int[] eaten = n.belt.computeIfAbsent(p.getUUID(), u -> new int[] { 0, -1 });
        eaten[0]++;
        Dish dish = Dish.SEAPUNK_SALAD;
        if (eaten[0] % 5 != 0) {
            List<Dish> belt = new ArrayList<>();
            for (Dish d : Dish.values()) {
                boolean fits = d.ordinal() != eaten[1] && switch (d) {
                    case CAVIAR -> EventRewards.canGrow(p, Vigour.CAVIAR);
                    case CLAM_ROLL -> p.getHealth() < p.getMaxHealth();
                    case SPICY_SNAPPY -> !upgradables(p).isEmpty();
                    case GOLDEN_FYSH -> eaten[0] > 1;
                    default -> true;
                };
                if (fits) for (int k = 0; k < d.weight; k++) belt.add(d);
            }
            dish = belt.get(r.nextInt(belt.size()));
        }
        eaten[1] = dish.ordinal();
        if (dish != Dish.GOLDEN_FYSH) EventRewards.pay(p, DISH_PRICE);
        Component what = Component.empty();
        switch (dish) {
            case CAVIAR -> EventRewards.grow(p, Vigour.CAVIAR);
            case CLAM_ROLL -> p.heal(6);
            case SPICY_SNAPPY -> {
                List<ItemStack> all = upgradables(p);
                ItemStack s = all.get(r.nextInt(all.size()));
                EventRewards.upgrade(p.level(), s, 1);
                what = s.getHoverName();
            }
            case JELLY_LIVER -> {
                var potion = ModPotions.holder(EventRewards.POTIONS.get(r.nextInt(EventRewards.POTIONS.size())));
                for (var e : potion.value().getEffects()) p.addEffect(new MobEffectInstance(e));
                what = potion.value().getEffects().getFirst().getEffect().value().getDisplayName();
            }
            case FRIED_EEL -> EventRewards.give(p, EventRewards.book(p.level(), r, 10));
            case CONDIMENT -> { ItemStack s = EventRewards.potion(r); what = s.getHoverName(); EventRewards.give(p, s); }
            case GOLDEN_FYSH -> EventRewards.give(p, new ItemStack(Items.EMERALD, 5));
            case SEAPUNK_SALAD -> EventRewards.give(p, EventRewards.potion(ModPotions.FLEX, "spirecraft.event.chef.dish.seapunk_salad"));
        }
        p.level().playSound(null, p.blockPosition(), SoundEvents.GENERIC_EAT.value(), net.minecraft.sounds.SoundSource.PLAYERS, 1.0F, 1.0F);
        return t(n, "ate", t(n, "dish." + dish.id()).withStyle(ChatFormatting.GOLD), t(n, "dish." + dish.id() + ".effect", what));
    }

    // ---------------------------------------------------------------- Repy, Tinker Time, the dummy
    private static Page repy(EventNpc n, ServerPlayer p) {
        if (n.used(p, "cage") || n.used(p, DONE) && !n.used(p, "chest")) return page(n, List.of(t(n, "after.cage")));
        if (n.used(p, "chest")) return page(n, List.of(t(n, "after.chest")));
        return page(n, List.of(t(n, "text.1"), t(n, "text.2")),
                opt(n, "cage", FREE, q -> { n.free(q); return done(n, "cage"); }),
                opt(n, "chest", FREE, once(n, q -> {
                    n.use(q, "chest");
                    for (int i = 0; i < 2; i++) { EventRewards.give(q, EventRewards.potion(n.getRandom())); EventRewards.give(q, EventRewards.relic(q, n.getRandom(), RelicEvents.COMMON)); }
                    n.playSound(SoundEvents.CHEST_OPEN, 1.0F, 1.0F);
                    return done(n, "chest");
                })));
    }

    /** Repy's book: four short pages, in the reader's language. */
    static ItemStack warNotes() {
        ItemStack book = new ItemStack(Items.WRITTEN_BOOK);
        List<Filterable<Component>> pages = new ArrayList<>();
        for (int i = 1; i <= 4; i++) pages.add(Filterable.passThrough(Component.translatable("spirecraft.event.repy.book." + i)));
        book.set(DataComponents.WRITTEN_BOOK_CONTENT, new WrittenBookContent(Filterable.passThrough("War Notes"), "Repy", 0, pages, true));
        book.set(DataComponents.CUSTOM_NAME, Component.translatable("spirecraft.event.repy.book").withStyle(s -> s.withItalic(false)));
        return book;
    }

    private record Rider(String name, Spell spell) {}

    private static final String[] TOOLS = { "weapon", "protector", "gadget" };
    private static final Spell[] BASES = { new Spell(Enchantments.SHARPNESS, 3), new Spell(Enchantments.PROTECTION, 3), new Spell(Enchantments.EFFICIENCY, 3) };
    private static final Rider[][] RIDERS = {
            { new Rider("sapping", new Spell(Enchantments.FIRE_ASPECT, 2)), new Rider("violence", new Spell(Enchantments.SWEEPING_EDGE, 3)), new Rider("choking", new Spell(Enchantments.LOOTING, 2)) },
            { new Rider("energized", new Spell(Enchantments.UNBREAKING, 3)), new Rider("wisdom", new Spell(Enchantments.THORNS, 2)), new Rider("chaos", new Spell(Enchantments.FEATHER_FALLING, 3)) },
            { new Rider("expertise", new Spell(Enchantments.UNBREAKING, 3)), new Rider("curious", new Spell(Enchantments.FORTUNE, 2)), new Rider("improvement", new Spell(Enchantments.SILK_TOUCH, 1)) } };

    /** Two of three kinds of tool, then two of the kind's three riders, as in STS2. */
    private static Page tinker(EventNpc n, ServerPlayer p) {
        if (n.used(p, DONE)) return page(n, List.of(say(n, "after")), shop(n));
        int without = n.seeded(p, 1).nextInt(3);
        Option[] options = new Option[4];
        for (int i = 0; i < 3; i++) if (i != without) {
            int kind = i;
            options[i] = new Option(t(n, "opt." + TOOLS[i]), t(n, "opt.tool.effect", BASES[i].name(p.level())), FREE, q -> rider(n, q, kind));
        }
        options[3] = shop(n);
        return page(n, List.of(t(n, "text.1"), say(n, "say.1")), options);
    }

    private static Page rider(EventNpc n, ServerPlayer p, int kind) {
        int without = n.seeded(p, 2 + kind).nextInt(3);
        Option[] options = new Option[3];
        for (int i = 0; i < 3; i++) if (i != without) {
            Rider rider = RIDERS[kind][i];
            options[i] = new Option(t(n, "opt." + rider.name), t(n, "opt.rider.effect", rider.spell.name(p.level())), FREE, once(n, q -> {
                EventRewards.give(q, EventRewards.book(q.level(), BASES[kind], rider.spell));
                n.playSound(SoundEvents.ANVIL_USE, 0.7F, 1.3F);
                return page(n, List.of(say(n, "done")));
            }));
        }
        return page(n, List.of(say(n, "say.2")), options);
    }

    private static Page dummy(EventNpc n, ServerPlayer p) {
        if (n.used(p, DONE)) return page(n, List.of(say(n, "after")));
        if (n.training()) return page(n, List.of(say(n, "busy")));
        Option[] options = new Option[3];
        for (int i = 0; i < 3; i++) {
            int setting = i;
            options[i] = opt(n, "setting_" + (i + 1), q -> n.training() ? t(n, "busy") : null, q -> { n.train(q, setting); return null; }, EventNpc.DUMMY_TARGET[i]);
        }
        return page(n, List.of(say(n, "say.1"), t(n, "text.1")), options);
    }

    // ---------------------------------------------------------------- trials, bargains and curses
    private static Page trial(EventNpc n, ServerPlayer p) {
        if (n.used(p, DONE)) return after(n);
        int c = n.seeded(p, 3).nextInt(3), entrant = 1000 + n.seeded(p, 4).nextInt(9000);
        Option innocent = new Option(t(n, "opt.innocent"), t(n, "opt.innocent.effect." + c), c == 0 ? UPGRADABLE : FREE, once(n, q -> {
            switch (c) {
                case 0 -> EventRewards.upgrade(q.level(), q.getMainHandItem(), 2);
                case 1 -> EventRewards.give(q, new ItemStack(Items.EMERALD, 20));   // the bribe
                default -> q.giveExperienceLevels(10);
            }
            curse(q);
            return done(n, "innocent." + c);
        }));
        Option guilty = new Option(t(n, "opt.guilty"), t(n, "opt.guilty.effect." + c), FREE, once(n, q -> {
            switch (c) {
                case 0 -> { for (int i = 0; i < 2; i++) EventRewards.give(q, EventRewards.relic(q, n.getRandom(), RelicEvents.COMMON)); }
                case 1 -> q.heal(10);
                default -> { for (int i = 0; i < 2; i++) EventRewards.give(q, EventRewards.book(q.level(), n.getRandom(), 15)); }
            }
            if (c != 1) curse(q);   // nobody is troubled by the noble's end
            return done(n, "guilty." + c);
        }));
        Option refuse = opt(n, "refuse", FREE, q -> page(n, List.of(say(n, "refuse")),
                opt(n, "accept", FREE, a -> trial(n, a)),
                opt(n, "defy", FREE, once(n, a -> {
                    a.setHealth(1);
                    n.playSound(SoundEvents.ANVIL_LAND, 1.0F, 0.6F);
                    return done(n, "defy");
                }))));
        return page(n, List.of(t(n, "text.1"), say(n, "say.1", entrant), t(n, "case." + c)), innocent, guilty, refuse);
    }

    private static Page museum(EventNpc n, ServerPlayer p, int at) {
        if (n.used(p, DONE)) return page(n, List.of(say(n, "after")));
        List<Item> shown = EventRewards.exhibits(p, n.seeded(p, 5));
        Item relic = shown.get(at % shown.size());
        Component name = EventRewards.name(relic).copy().withStyle(ChatFormatting.GOLD);
        List<Component> text = at == 0 ? List.of(say(n, "say.1"), t(n, "text.1"), t(n, "text.2", name)) : List.of(t(n, "text.2", name));
        return page(n, text,
                opt(n, "take", FREE, once(n, q -> {
                    EventRewards.give(q, new ItemStack(relic));
                    curse(q);
                    return done(n, "take");
                }), EventRewards.name(relic)),
                opt(n, "next", FREE, q -> museum(n, q, at + 1)));
    }

    private static Page bugslayer(EventNpc n, ServerPlayer p) {
        if (n.used(p, DONE)) return after(n);
        Option[] options = new Option[2];
        Spell[] spells = { new Spell(Enchantments.SWEEPING_EDGE, 3), new Spell(Enchantments.BANE_OF_ARTHROPODS, 5) };
        String[] names = { "exterminate", "squash" };
        for (int i = 0; i < 2; i++) {
            Spell spell = spells[i];
            String name = names[i];
            options[i] = new Option(t(n, "opt." + name), t(n, "opt.book.effect", spell.name(p.level())), FREE, once(n, q -> {
                EventRewards.give(q, EventRewards.book(q.level(), spell));
                return done(n, name);
            }));
        }
        return page(n, List.of(t(n, "text.1"), say(n, "say.1")), options);
    }

    private static Page grafter(EventNpc n, ServerPlayer p) {
        if (n.used(p, DONE)) return after(n);
        return page(n, List.of(t(n, "text.1"), t(n, "text.2")),
                opt(n, "accept", FREE, once(n, q -> {
                    q.heal(q.getMaxHealth());
                    q.addEffect(new MobEffectInstance(MobEffects.REGENERATION, 400, 1));
                    q.addEffect(new MobEffectInstance(MobEffects.FIRE_RESISTANCE, 3600, 0));
                    return done(n, "accept");
                })),
                opt(n, "reject", UPGRADABLE, once(n, q -> {
                    EventRewards.upgrade(q.level(), q.getMainHandItem(), 1);
                    q.hurtServer(q.level(), n.damageSources().magic(), 4);
                    return done(n, "reject");
                })));
    }

    private static Page warlord(EventNpc n, ServerPlayer p) {
        if (n.used(p, DONE)) return after(n);
        Function<ServerPlayer, Page> bow = q -> done(n, "take");
        return page(n, List.of(t(n, "text.1"), t(n, "text.2")),
                opt(n, "weapon", FREE, once(n, q -> { EventRewards.give(q, mighty(n, q.level(), Items.IRON_AXE, "weapon")); return bow.apply(q); })),
                opt(n, "shield", FREE, once(n, q -> { EventRewards.give(q, mighty(n, q.level(), Items.SHIELD, "shield")); return bow.apply(q); })),
                opt(n, "wings", FREE, once(n, q -> {
                    EventRewards.give(q, new ItemStack(ModItems.MIGHTY_WINGS.get()));
                    curse(q);
                    return bow.apply(q);
                }), EventRewards.name(ModItems.MIGHTY_WINGS.get())));
    }

    /** Tanx's arms: strong, and gone when their bearer falls (STS2 shuffles Dazed into the deck). */
    private static ItemStack mighty(EventNpc n, ServerLevel level, Item item, String name) {
        ItemStack arm = new ItemStack(item);
        var e = level.registryAccess().lookupOrThrow(Registries.ENCHANTMENT);
        EnchantmentHelper.updateEnchantments(arm, m -> {
            if (item == Items.SHIELD) m.set(e.getOrThrow(Enchantments.UNBREAKING), 3);
            else { m.set(e.getOrThrow(Enchantments.SHARPNESS), 5); m.set(e.getOrThrow(Enchantments.KNOCKBACK), 2); }
            m.set(e.getOrThrow(Enchantments.VANISHING_CURSE), 1);
        });
        arm.set(DataComponents.CUSTOM_NAME, t(n, "arm." + name).withStyle(s -> s.withItalic(false)));
        return arm;
    }

    private static Page forgotten(EventNpc n, ServerPlayer p) {
        if (n.used(p, DONE)) return after(n);
        return page(n, List.of(t(n, "text.1"), t(n, "text.2")),
                opt(n, "accept", FREE, once(n, q -> { EventRewards.give(q, EventRewards.relic(q, n.getRandom(), RelicEvents.UNCOMMON)); return done(n, "accept"); })),
                opt(n, "truth", q -> q.getMainHandItem().isDamageableItem() ? null : need("gear"), once(n, q -> {
                    ItemStack held = q.getMainHandItem();
                    held.setDamageValue(0);
                    held.set(DataComponents.UNBREAKABLE, net.minecraft.util.Unit.INSTANCE);
                    curse(q);
                    return done(n, "truth");
                })));
    }

    private static Page wisp(EventNpc n, ServerPlayer p) {
        if (n.used(p, DONE)) return after(n);
        return page(n, List.of(t(n, "text.1"), t(n, "text.2")),
                opt(n, "catch", FREE, once(n, q -> { EventRewards.give(q, EventRewards.relic(q, n.getRandom(), RelicEvents.RARE)); q.igniteForSeconds(1); curse(q); return done(n, "catch"); })),
                opt(n, "search", FREE, once(n, q -> {
                    int found = 8 + n.getRandom().nextInt(7);
                    EventRewards.give(q, new ItemStack(Items.EMERALD, found));
                    return done(n, "search", found);
                })));
    }

    private static Page wuppy(EventNpc n, ServerPlayer p) {
        if (n.used(p, DONE)) return page(n, List.of(n.used(p, "ignored") ? t(n, "after.ignore") : say(n, "after")));
        return page(n, List.of(say(n, "say.1"), t(n, "text.1")),
                opt(n, "help", FREE, once(n, q -> {
                    EventRewards.give(q, EventRewards.relic(q, n.getRandom(), RelicEvents.UNCOMMON));
                    q.addEffect(new MobEffectInstance(MobEffects.ABSORPTION, 2400, 3));
                    curse(q);
                    return done(n, "help");
                })),
                opt(n, "careful", FREE, once(n, q -> {
                    q.hurtServer(q.level(), n.damageSources().mobAttack(n), 2);
                    EventRewards.give(q, EventRewards.relic(q, n.getRandom(), RelicEvents.COMMON));
                    return done(n, "careful");
                })),
                opt(n, "ignore", FREE, once(n, q -> { n.use(q, "ignored"); EventRewards.give(q, EventRewards.potion(n.getRandom())); return done(n, "ignore"); })));
    }

    private static Page leech(EventNpc n, ServerPlayer p) {
        if (n.used(p, DONE)) return page(n, List.of(say(n, "after")));
        Function<ServerPlayer, Component> levels = q -> q.experienceLevel >= LEECH_LEVELS || q.getAbilities().instabuild ? null : need("levels", LEECH_LEVELS);
        return page(n, List.of(t(n, "text.1"), say(n, "say.1")),
                opt(n, "share", levels, q -> knowledge(n, q, levels), LEECH_LEVELS),
                opt(n, "rip", FREE, once(n, q -> {
                    EventRewards.give(q, EventRewards.book(q.level(), n.getRandom(), 10));
                    q.hurtServer(q.level(), n.damageSources().magic(), 5);
                    return done(n, "rip");
                })));
    }

    /** One of three books; the levels are paid when the book is chosen, so walking away costs nothing. */
    private static Page knowledge(EventNpc n, ServerPlayer p, Function<ServerPlayer, Component> levels) {
        RandomSource r = n.seeded(p, 6);
        Option[] options = new Option[3];
        for (int i = 0; i < 3; i++) {
            ItemStack book = EventRewards.book(p.level(), r, 30);
            options[i] = new Option(t(n, "opt.book", i + 1), EventRewards.spells(book), levels, once(n, q -> {
                if (!q.getAbilities().instabuild) q.giveExperienceLevels(-LEECH_LEVELS);
                EventRewards.give(q, book);
                return done(n, "share");
            }));
        }
        return page(n, List.of(say(n, "say.2")), options);
    }

    // ---------------------------------------------------------------- Thermae Nonupeipe, once her gift is taken
    static Page thermae(Ancient host, ServerPlayer p) {
        String key = "spirecraft.event.thermae.";
        List<Component> text = List.of(Component.translatable(key + "text.1"), Component.translatable(key + "say.1").withStyle(ChatFormatting.YELLOW));
        Option bath = host.bathed(p, "bath") ? null : new Option(Component.translatable(key + "opt.bath"), Component.translatable(key + "opt.bath.effect", BATH_PRICE, EventRewards.name(ModItems.BATH_TOWEL.get())), price(BATH_PRICE), q -> {
            EventRewards.pay(q, BATH_PRICE);
            host.bathe(q, "bath");
            EventRewards.give(q, new ItemStack(ModItems.BATH_TOWEL.get()));
            return Page.of(Component.translatable(key + "title"), List.of(Component.translatable(key + "done.bath")));
        });
        Option drink = host.bathed(p, "drink") ? null : new Option(Component.translatable(key + "opt.drink"), Component.translatable(key + "opt.drink.effect"),
                q -> q.getHealth() > 8 || q.getAbilities().instabuild ? null : need("health"), q -> {
            host.bathe(q, "drink");
            q.hurtServer(q.level(), host.damageSources().magic(), 8);
            AncientRelics.curse(q, q.level(), 3);
            List<Item> hers = AncientKind.NONUPEIPE.pool.stream().map(o -> (Item) o.get()).filter(i -> i != ModItems.LOOMING_FRUIT.get()).toList();
            List<Item> left = hers.stream().filter(i -> !AncientGifts.owns(q, i)).toList();
            Item relic = (left.isEmpty() ? hers : left).get(host.getRandom().nextInt((left.isEmpty() ? hers : left).size()));
            EventRewards.give(q, new ItemStack(relic));
            AncientRelics.onPickup(q, relic);
            return Page.of(Component.translatable(key + "title"), List.of(Component.translatable(key + "done.drink")));
        });
        if (bath == null && drink == null) return Page.of(Component.translatable(key + "title"), List.of(Component.translatable(AncientKind.NONUPEIPE.key("after"))));
        return Page.of(Component.translatable(key + "title"), text, bath, drink);
    }
}
