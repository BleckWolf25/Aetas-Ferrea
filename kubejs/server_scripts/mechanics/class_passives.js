/*
 * @file class_passives.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Class Passives Controller
 *
 * @description BEHAVIOR:
 * - Monitors player Game Stages to dynamically apply continuous class buffs.
 * - Operates on a strict 20-tick (1 second) loop to preserve server tick rates.
 * - Uses a mapped iteration system to prevent heavy, redundant string lookups.
 *
 * @since 13/05/2026
 * @updated 07/06/2026
 */
(function () {
    // ---------- CONSTANTS
    const CLASS_BUFFS = {
        "class_mercenary": { effect: "minecraft:resistance", duration: 80 },
        "class_ranger": { effect: "minecraft:speed", duration: 80 },
        "class_scholar": { effect: "minecraft:night_vision", duration: 80 },
        "class_artisan": { effect: "minecraft:haste", duration: 80 }
    };

    // ---------- MAIN
    PlayerEvents.tick((event) => {
        const { player } = event;

        // Run exactly once a second
        if (!player.isAlive() || player.age % 20 !== 0) return;

        // Iterate through available buffs
        for (let [stage, buff] of Object.entries(CLASS_BUFFS)) {
            if (player.stages.has(stage)) {
                player.potionEffects.add(buff.effect, buff.duration, 0, false, false);
                break; // A player only holds one primary class at the moment
            }
        }

        // Scholar Drawback: Fragile Sage
        // Removing 6.0 Max Health (3 Hearts) to balance permanent Night Vision
        if (player.stages.has("class_scholar")) {
            if (player.getAttributeValue('minecraft:generic.max_health') > 14) {
                player.modifyAttribute('minecraft:generic.max_health', 'scholar_penalty', -6, 'addition');
            }
        } else {
            player.removeAttribute('minecraft:generic.max_health', 'scholar_penalty');
        }
    });
})();