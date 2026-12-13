package com.mockingjam.spirecraft.effect;

/**
 * One Slay-the-Spire "turn" in Minecraft time. The owner settled it in issue #26 (item 1): one turn = 3 seconds, and
 * every "per turn" period (poison, disintegration, Mercury Hourglass, the Shuriken window, orb passives) refers to this
 * constant. A turn-based debuff of N stacks (Weak, Vulnerable, Frail) lasts {@code ticks(N)} by default (#26 item 6).
 * Rules: docs/design/effects.md.
 */
public final class Turns {
    public static final int TICKS = 60; // 3 s

    private Turns() {}

    public static int ticks(int turns) {
        return turns * TICKS;
    }
}
