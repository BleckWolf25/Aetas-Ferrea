/*
 * @file innate_enchantments_creative.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Creative Tab Innate Enchantment Injection
 *
 * @description BEHAVIOR:
 * - Injects pre-enchanted versions of gold gear into their respective Creative Menu tabs.
 * - Strips the original, unenchanted variants from the tabs to prevent builders/testers
 *   from accidentally selecting the wrong items.
 * - Runs exclusively in the Startup phase.
 *
 * MIGRATION — this file replaces the startup portion of:
 *   ✗ startup_scripts/gold_innate_properties.js  (delete it)
 *
 * @since 30/05/2026
 * @updated 30/05/2026
 */

// ── Shared Lists ───────────────────────────────────────────────────────────────

const _CR_SPARTAN_GOLD = [
    "dagger", "longsword", "katana", "saber", "rapier", "greatsword",
    "halberd", "pike", "lance", "spear", "flanged_mace", "battle_hammer",
    "warhammer", "battleaxe", "glaive"
];

const _CR_FANTASY_GOLD = ["golden_horns", "golden_execution", "gilded_hunt"];
const _CR_PIECES = ["helmet", "chestplate", "leggings", "boots"];


// ── Creative Tab: Tools ────────────────────────────────────────────────────────
// Replaces standard tools with Fortune II variants.

StartupEvents.modifyCreativeTab('minecraft:tools', event => {
    ['pickaxe', 'axe', 'shovel', 'hoe'].forEach(tool => {
        const id = `minecraft:golden_${tool}`;

        // Strip the unenchanted variant from the menu first
        event.removeDisplay(id);
        // Inject the innate enchanted stack
        event.add(Item.of(id).enchant('minecraft:fortune', 2));
    });
});


// ── Creative Tab: Combat ───────────────────────────────────────────────────────
StartupEvents.modifyCreativeTab('minecraft:combat', event => {

    /**
     * Helper function to seamlessly replace a creative tab display item.
     * @param {string} id - The item ID to replace.
     * @param {string} enchant - The registry name of the enchantment.
     * @param {number} level - The enchantment level.
     */
    const replaceWithEnchanted = (id, enchant, level) => {
        event.removeDisplay(id);
        event.add(Item.of(id).enchant(enchant, level));
    };

    // Vanilla & Farmers Delight gold weapons
    replaceWithEnchanted('minecraft:golden_sword', 'minecraft:looting', 2);
    replaceWithEnchanted('farmersdelight:golden_knife', 'minecraft:looting', 2);

    // Spartan Weaponry gold weapons
    _CR_SPARTAN_GOLD.forEach(type => {
        replaceWithEnchanted(`spartanweaponry:golden_${type}`, 'minecraft:looting', 2);
    });

    // Vanilla gold armor
    _CR_PIECES.forEach(piece => {
        replaceWithEnchanted(`minecraft:golden_${piece}`, 'minecraft:protection', 2);
    });

    // Fantasy Armor gold sets
    _CR_FANTASY_GOLD.forEach(set => {
        _CR_PIECES.forEach(piece => {
            replaceWithEnchanted(`fantasy_armor:${set}_${piece}`, 'minecraft:protection', 2);
        });
    });
});