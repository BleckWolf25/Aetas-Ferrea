/*
 * @file harvest_friction.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Tool Validation & Injury System
 *
 * @description BEHAVIOR:
 * - Implements severe mechanical friction by throttling mining speed on wrong tools.
 * - Integrates knives as high-wear alternatives for felling timber logs.
 * - Applies localized physical limb trauma when harvest rules are violated.
 *
 * @since 15/05/2026
 * @updated 30/05/2026
 */
(function() {
// ---------- MODULAR FUNCTION
/**
 * Safely updates an item's durability values and plays destruction feedback.
 * @param {Internal.Player} player - The target player executing the action.
 * @param {Internal.ItemStack} item - The item taking durability damage.
 * @param {number} amount - The amount of durability damage to apply.
 */
function executeDurabilityDamage(player, item, amount) {
    if (item.maxDamage > 0) {
        let targetDamage = item.getDamageValue() + amount;
        item.setDamageValue(targetDamage);

        if (item.getDamageValue() >= item.maxDamage) {
            item.count = 0;
            player.playSound("minecraft:entity.item.break");
        }
    }
}

// ---------- MINING SPEED, EXHAUSTION & IMMEDIATE TRAUMA
BlockEvents.leftClicked((event) => {
    const { player, block, item, level } = event;
    if (!player || player.isCreative()) return;

    if (!global.validateToolContext) return;
    const context = global.validateToolContext(block, item);

    if (!context.isValid) {
        // 1. Fatigue application
        player.potionEffects.add("minecraft:mining_fatigue", 120, 2, false, false);

        // 2. Immediate Physical Trauma on strike (Medical Realism)
        if (global.LSO) {
            let strikeDamage = Math.random() * 0.5 + 0.2; // Minor, but adds up quickly
            global.LSO.hurt(player, 'left_arm', strikeDamage);
            global.LSO.hurt(player, 'right_arm', strikeDamage);

            // Fractional health damage on punch
            let targetHealth = player.health - (strikeDamage * 0.25);
            player.health = Math.max(1.0, targetHealth);
        }

        // 3. Immersive Feedback
        if (!player.persistentData.getBoolean("handInjuryNotice")) {
            player.statusMessage = "§cPunching hard surfaces bare-handed tears your skin.";
            player.persistentData.putBoolean("handInjuryNotice", true);
        }

        // Play a weak fleshy hit sound to indicate striking something too hard
        level.playSound(null, block.x, block.y, block.z, "minecraft:entity.player.attack.weak", "players", 0.5, 0.8);

    } else if (context.isKnifeChop) {
        // Offsets the knife's natural slowness on wood with a burst of haste.
        player.potionEffects.add("minecraft:haste", 120, 0, false, false);
    }
});

// ---------- HARVEST EXECUTION (BREAKING)
BlockEvents.broken((event) => {
    const { player, block, level } = event;
    if (!player || player.isCreative()) return;

    const item = player.mainHandItem;

    if (!global.validateToolContext) return;
    const context = global.validateToolContext(block, item);

    // Case A: Knife on Timber logs (Allowed, suffers high attrition)
    if (context.isKnifeChop) {
        executeDurabilityDamage(player, item, 20);
        level.playSound(null, block.x, block.y, block.z, "minecraft:entity.zombie.attack_wooden_door", "players", 0.4, 1.4);
        return;
    }

    // Case B: Mined completely using an invalid configuration
    if (!context.isValid) {
        // 1. Calculate major physical trauma (Medical Realism)
        let dynamicDamage = Math.random() * 1.5 + 1.0;

        if (global.LSO) {
            global.LSO.hurt(player, 'left_arm', dynamicDamage);
            global.LSO.hurt(player, 'right_arm', dynamicDamage);

            let targetHealth = player.health - (dynamicDamage * 0.5);
            player.health = Math.max(1.0, targetHealth);
        }

        // 2. Structural breakdown of the incorrect instrument if held
        if (!item.isEmpty() && item.maxDamage > 0) {
            executeDurabilityDamage(player, item, 24);
        }

        // 3. Status warning messaging
        if (!player.persistentData.getBoolean("handInjuryNoticeMajor")) {
            player.statusMessage = "§cYour hands split and bleed from forcing the wrong tools.";
            player.persistentData.putBoolean("handInjuryNoticeMajor", true);
        }

        // 4. Auditory/Visual immersion feedback
        level.spawnParticles("minecraft:crit", true, block.x + 0.5, block.y + 0.5, block.z + 0.5, 0.2, 0.2, 0.2, 6, 0.1);
        level.playSound(null, block.x, block.y, block.z, "minecraft:block.bone_block.break", "players", 0.5, 0.7);
    }
});
})();