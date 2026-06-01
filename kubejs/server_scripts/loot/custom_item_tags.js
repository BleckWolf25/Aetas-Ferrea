/*
 * @file custom_item_tags.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Core Item Tag Registry
 *
 * @description BEHAVIOR:
 * - Centralizes item categorization to replace expensive string-matching
 *   with tag queries.
 * - Automatically covers Spartan Weaponry, Farmer's Delight, and Fantasy Armor.
 * - Runs strictly on server startup. Regex is heavily utilized for sweeping definitions.
 *
 * @since 24/05/2026
 * @updated 29/05/2026
 */
(function() {
// ---------- MAIN
ServerEvents.tags('item', (event) => {
    // ---------- COMBAT & WEIGHT MECHANICS
    // Heavy Armor: Prevents agile rolling, applies stamina penalties
    event.add('aetasferrea:heavy_armor', [
        /minecraft:iron_.*/,
        /minecraft:golden_.*/,
        /minecraft:diamond_.*/,
        /minecraft:netherite_.*/,
        /.*:.*_steel.*/,
        /.*:.*_plate.*/,
        /fantasy_armor:.*/
    ]);

    // Light Armor: Enhances mobility and rolling recovery
    event.add('aetasferrea:leather_armor', [
        /minecraft:leather_.*/
    ]);

    // ---------- MATERIAL PROPERTIES (Tooltips & Damage Effects)
    // Wooden Gear (Fragile, splinters)
    event.add('aetasferrea:wooden_gear', [
        /minecraft:wooden_.*/,
        /spartanweaponry:wood_.*/
    ]);

    // Stone Gear (Brittle, serrated)
    event.add('aetasferrea:stone_gear', [
        /minecraft:stone_.*/,
        /minecraft:flint_.*/,
        /spartanweaponry:stone_.*/
    ]);

    // Iron Gear (Standard, reliable, but rusts)
    event.add('aetasferrea:iron_gear', [
        /minecraft:iron_.*/,
        /farmersdelight:iron_.*/,
        /spartanweaponry:iron_.*/
    ]);

    // Golden Tools (Soft, degrades rapidly, but magical)
    event.add('aetasferrea:golden_tools', [
        /minecraft:golden_(sword|pickaxe|axe|shovel|hoe)/,
        /farmersdelight:golden_.*/,
        /spartanweaponry:golden_.*/
    ]);

    // Golden Armor (Prestige and majesty)
    event.add('aetasferrea:golden_armor', [
        /minecraft:golden_(helmet|chestplate|leggings|boots)/
    ]);

    // Golden Gear (Universal tag for shared properties)
    event.add('aetasferrea:golden_gear', [
        '#aetasferrea:golden_tools',
        '#aetasferrea:golden_armor'
    ]);

    // Diamond/High-Carbon Gear (Ultimate resilience)
    event.add('aetasferrea:diamond_gear', [
        /minecraft:diamond_.*/,
        /farmersdelight:diamond_.*/,
        /spartanweaponry:diamond_.*/
    ]);

    // ---------- ENVIRONMENTAL & MISC
    // Burning Items (For fire_mechanics.js)
    event.add('aetasferrea:burning_items', [
        'minecraft:torch',
        'minecraft:soul_torch',
        'minecraft:lantern',
        'minecraft:soul_lantern',
        'minecraft:campfire',
        'minecraft:soul_campfire',
        'minecraft:lava_bucket'
    ]);

    // Mossy Stone Blocks (For brittle knapping)
    event.add('minecraft:mossy_stone', [
        'minecraft:mossy_cobblestone',
        'minecraft:mossy_stone_bricks'
    ]);

    // Knives (HT's for tree chopping, but also used in crafting recipes)
    const knives = [
        'farmersdelight:flint_knife',
        'farmersdelight:iron_knife',
        'farmersdelight:diamond_knife',
        'farmersdelight:golden_knife'
    ];

    knives.forEach(knife => {
        event.add('treechop:choppers', knife);
        event.add('treechop:chopping_tools', knife);
    });
});
})();