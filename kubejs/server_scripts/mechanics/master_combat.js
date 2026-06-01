/*
 * @file master_combat.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Master Combat Controller
 *
 * @description BEHAVIOR:
 * - Centralizes all EntityEvents.hurt logic into a single controller.
 * - Handles Defensive mechanics (Plate/Diamond deflection).
 * - Handles Offensive mechanics (Gold dulling, Fire application, Brittle/Serrated weapons).
 *
 * @since 19/05/2026
 * @updated 29/05/2026
 */
(function() {
// ---------- MAIN COMBAT CONTROLLER
EntityEvents.hurt((event) => {
    const { source, entity, level } = event;

    // 1. DEFENSIVE MECHANICS (Target is Player)
    if (entity.isPlayer()) {

        // Plate Armor Deflection (Knight's Resolve / Eternal Juggernaut)
        if (source.projectile) {
            handleProjectileDeflection(event, entity, level);
        }

        // Wood Splintering (Taking damage while holding a wooden tool)
        if (source.entity && source.entity.isPlayer()) {
            handlePassiveWeaponDamage(entity);
        }
    }

    //  2. OFFENSIVE MECHANICS (Attacker is Player)
    const attacker = source.entity;
    if (attacker && attacker.isPlayer()) {
        handleAttackerMechanics(event, attacker, entity);
    }
});

// ---------- MODULAR FUNCTIONS
/**
 * Calculates projectile deflection chances based on heavy armor coverage.
 */
function handleProjectileDeflection(event, player, level) {
    const head = player.getHeadArmorItem();
    const chest = player.getChestArmorItem();
    const legs = player.getLegsArmorItem();
    const feet = player.getFeetArmorItem();

    const armorPieces = [head, chest, legs, feet];

    // Ensure the slot isn't empty, then check pre-compiled tags
    const isFullDiamond = armorPieces.every((item) => !item.isEmpty() && item.hasTag('aetasferrea:diamond_gear'));

    // For Iron, check the heavy_armor tag but specifically ensure it's iron to exclude gold/diamond/etc.
    const isFullIron = armorPieces.every((item) => !item.isEmpty() && item.hasTag('aetasferrea:heavy_armor') && item.id.includes("iron"));

    let deflectionChance = 0.0;
    if (isFullDiamond) deflectionChance = 0.6; // 60% chance
    else if (isFullIron) deflectionChance = 0.2; // 20% chance

    if (deflectionChance > 0 && Math.random() < deflectionChance) {
        event.cancel();

        // Auditory feedback: Metallic ping
        level.playSound(null, player.x, player.y, player.z, "minecraft:block.anvil.land", "players", 0.5, 1.8);
    }
}

/**
 * Evaluates the attacker's held weapon and applies dynamic traits 
 * (Burning, Dulling, Serration, Brittleness).
 */
function handleAttackerMechanics(event, attacker, target) {
    const item = attacker.mainHandItem;
    if (item.isEmpty()) return;

    // 1. Burning Items (Torches, Campfires)
    if (item.hasTag('aetasferrea:burning_items')) {
        const currentFire = target.remainingFireTicks;
        target.setRemainingFireTicks(Math.max(currentFire, 100));
    }

    // 2. Gold Dulling (Splendor Regni)
    if (item.hasTag('aetasferrea:golden_tools')) {
        applyGoldDulling(event, item);
    }

    // 3. Wood Splintering (Lignum et Funis)
    if (item.hasTag('aetasferrea:wooden_gear')) {
        if (Math.random() < 0.1) {
            item.setDamageValue(item.getDamageValue() + 2);
        }
    }

    // 4. Stone Traits (Saxum et Silex)
    if (item.hasTag('aetasferrea:stone_gear')) {
        const armorValue = target.getAttributeValue("minecraft:generic.armor");

        if (armorValue <= 0) {
            // Serrated: 20% bonus damage against unarmored flesh
            event.damage = event.damage * 1.2;
        } else {
            // Brittle: Double durability loss when striking armor
            item.setDamageValue(item.getDamageValue() + 1);
        }
    }
}

/**
 * Scales the physical damage dealt by golden tools down as their durability decreases.
 */
function applyGoldDulling(event, item) {
    const maxDurability = item.maxDamage;
    if (maxDurability <= 0) return;

    const currentDamage = item.damageValue;

    // Calculate durability percentage
    let durabilityPercent = 1.0 - (currentDamage / maxDurability);
    durabilityPercent = Math.max(0.0, durabilityPercent);

    // Scale damage down: 100% at pristine, 10% at broken
    const minDamageMultiplier = 0.1;
    const damageMultiplier = minDamageMultiplier + (durabilityPercent * (1.0 - minDamageMultiplier));

    if (damageMultiplier < 1.0) {
        event.damage = event.damage * damageMultiplier;
    }
}

/**
 * Applies random splintering damage to a player's wooden tool if they are hit while holding it.
 */
function handlePassiveWeaponDamage(player) {
    const item = player.mainHandItem;
    if (!item.isEmpty() && item.hasTag('aetasferrea:wooden_gear')) {
        if (Math.random() < 0.1) {
            item.setDamageValue(item.getDamageValue() + 2);
        }
    }
}
})();