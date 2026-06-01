/*
 * @file fire_mechanics.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Environmental Hazard Interactions
 *
 * @description BEHAVIOR:
 * - Consolidates player environmental checks into a single tick loop.
 * - Panic Sprint: Players naturally run faster when actively burning (20-tick).
 * - Thermal Quenching: Holding an exposed lava bucket while submerged in water 
 *   rapidly cools the bucket, physically placing an obsidian block in the world (5-tick).
 * - Burning Melee: Striking entities with items tagged 'burning_items' ignites them.
 *
 * @since 18/05/2026
 * @updated 30/05/2026
 */
(function() {
// ---------- TICK
PlayerEvents.tick((event) => {
    const { player } = event;

    if (!player.isAlive()) return;

    // ---------- 5 TICK LOOP
    if (player.age % 5 === 0) {
        if (!player.isCreative() && player.isInWater()) {
            const mainHand = player.mainHandItem;
            const offHand = player.offHandItem;
            let lavaQuenched = false;

            // Check hands and replace lava with an empty bucket
            if (mainHand.id === 'minecraft:lava_bucket') {
                player.mainHandItem = 'minecraft:bucket';
                lavaQuenched = true;
            } else if (offHand.id === 'minecraft:lava_bucket') {
                player.offHandItem = 'minecraft:bucket';
                lavaQuenched = true;
            }

            // If a bucket was quenched, physically encase the player space in obsidian
            if (lavaQuenched) {
                player.playSound('minecraft:block.lava.extinguish', 1.0, 1.0);
                player.block.set('minecraft:obsidian');
            }
        }
    }

    // ---------- 20 TICK LOOP
    if (player.age % 20 === 0) {
        // Panic Speed Boost
        if (player.isOnFire()) {
            player.potionEffects.add('minecraft:speed', 45, 0, false, false);
        }
    }
});

// ---------- COMBAT IGNITION
EntityEvents.hurt((event) => {
    const { source, entity } = event;

    // Ensure the damage comes directly from a living attacker (melee), not a projectile
    if (source.actual && source.actual.isLiving() && source.immediate === source.actual) {
        const attacker = source.actual;
        const item = attacker.mainHandItem;

        // If the item is tagged as a burning item (torches, lava buckets, etc.), ignite the target
        if (item.hasTag('aetasferrea:burning_items')) {
            let currentFire = entity.remainingFireTicks;
            // Sets the entity on fire for 5 seconds (100 ticks)
            entity.setRemainingFireTicks(Math.max(currentFire, 100));
        }
    }
});
})();