package com.mockingjam.spirecraft.mob;

import static com.mockingjam.spirecraft.registry.ModItems.*;

import java.util.List;
import java.util.Locale;
import net.minecraft.world.item.Item;
import net.minecraftforge.registries.RegistryObject;

/**
 * The eight Ancients of STS2 (docs/design/ancients.md): each gives one of three relics from its own pool of four.
 * {@code laughs}: hitting them makes them laugh instead of complain.
 */
public enum AncientKind {
    NEOW(List.of(GOLDEN_PEARL, NUTRITIOUS_OYSTER, SMALL_CAPSULE, CURSED_PEARL), false),
    DARV(List.of(BLACK_STAR, CALLING_BELL, PHILOSOPHERS_STONE, SOZU), false),
    OROBAS(List.of(ELECTRIC_SHRYMP, PRISMATIC_GEM, RADIANT_PEARL, SEA_GLASS), false),
    PAEL(List.of(PAELS_FLESH, PAELS_WING, PAELS_BLOOD, PAELS_TEARS), false),
    TEZCATARA(List.of(NUTRITIOUS_SOUP, VERY_HOT_COCOA, YUMMY_COOKIE, TOASTY_MITTENS), false),
    NONUPEIPE(List.of(DIAMOND_DIADEM, LOOMING_FRUIT, SIGNET_RING, DELICATE_FROND), false),
    TANX(List.of(SAI, THROWING_AXE, WAR_HAMMER, MEAT_CLEAVER), true),
    VAKUU(List.of(BLOOD_SOAKED_ROSE, LORDS_PARASOL, SERE_TALON, DISTINGUISHED_CAPE), true);

    public final List<RegistryObject<Item>> pool;
    public final boolean laughs;

    AncientKind(List<RegistryObject<Item>> pool, boolean laughs) {
        this.pool = pool;
        this.laughs = laughs;
    }

    /** Registry / texture name, e.g. "neow". */
    public String id() {
        return name().toLowerCase(Locale.ROOT);
    }

    /** Language keys: greeting, gift-screen title, nothing-left line, hit line. */
    public String key(String what) {
        return "spirecraft.ancient." + id() + "." + what;
    }

    /** Which Ancient gave this relic, or null. */
    public static AncientKind ofRelic(Item item) {
        for (AncientKind k : values()) for (var r : k.pool) if (r.get() == item) return k;
        return null;
    }
}
