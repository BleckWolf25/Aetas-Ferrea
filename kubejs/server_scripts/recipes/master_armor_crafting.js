/*
 * @file master_armor_crafting.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Layered Armor Crafting System
 *
 * @description BEHAVIOR:
 * - Overhauls all vanilla armor recipes to require layered, realistic progression.
 * - Leather requires wool padding. Chainmail requires a Leather under-layer.
 *   Iron requires a Chainmail under-layer.
 * - Diamond represents High-Carbon Composite (Iron base + Iron Caging + Diamonds).
 * - Fantasy Armor is forged in a Smithing Table using a Gold Block (Gilding),
 *   a Diamond Armor base, and an Iron Block addition, bypassing the Netherite trap
 *   while preserving the player's enchantments.
 *
 * @since 18/05/2026
 * @updated 29/05/2026
 */
(function() {
// ---------- MAIN RECIPE CONTROLLER
ServerEvents.recipes((event) => {
    // ---------- 1. LEATHER ARMOR (The Quilted Gambeson)
    // Uses Wool for padding and String for tight quilting stitches.
    ['helmet', 'chestplate', 'leggings', 'boots'].forEach(piece => event.remove({ output: `minecraft:leather_${piece}` }));

    event.shaped("minecraft:leather_helmet", ["LWL", "S S"], { W: "#minecraft:wool", S: "minecraft:string", L: "minecraft:leather" });
    event.shaped("minecraft:leather_chestplate", ["S S", "LLL", "LLL"], { L: "minecraft:leather", S: "minecraft:string" });
    event.shaped("minecraft:leather_leggings", ["LLL", "L L", "S S"], { L: "minecraft:leather", S: "minecraft:string" });
    event.shaped("minecraft:leather_boots", ["S S", "W W", "L L"], { W: "#minecraft:wool", S: "minecraft:string", L: "minecraft:leather" });

    // ---------- 2. CHAINMAIL ARMOR (The Riveted Mesh)
    // Forces the player to layer metal chains over their Quilted Gambeson.
    ['helmet', 'chestplate', 'leggings', 'boots'].forEach(piece => event.remove({ output: `minecraft:chainmail_${piece}` }));

    event.shaped("minecraft:chainmail_helmet", ["CCC", "CGC", "   "], { C: "minecraft:chain", G: "minecraft:leather_helmet" });
    event.shaped("minecraft:chainmail_chestplate", ["C C", "CGC", "CCC"], { C: "minecraft:chain", G: "minecraft:leather_chestplate" });
    event.shaped("minecraft:chainmail_leggings", ["CGC", "C C", "C C"], { C: "minecraft:chain", G: "minecraft:leather_leggings" });
    event.shaped("minecraft:chainmail_boots", ["C C", "CGC", "   "], { C: "minecraft:chain", G: "minecraft:leather_boots" });

    // ---------- 3. IRON ARMOR (The Plate Harness)
    // Solid iron plates forged and buckled over the Chainmail joint-mesh.
    ['helmet', 'chestplate', 'leggings', 'boots'].forEach(piece => event.remove({ output: `minecraft:iron_${piece}` }));

    event.shaped("minecraft:iron_helmet", ["III", "ICI"], { I: "minecraft:iron_ingot", C: "minecraft:chainmail_helmet" });
    event.shaped("minecraft:iron_chestplate", ["I I", "ICI", "III"], { I: "minecraft:iron_ingot", C: "minecraft:chainmail_chestplate" });
    event.shaped("minecraft:iron_leggings", ["ICI", "I I", "I I"], { I: "minecraft:iron_ingot", C: "minecraft:chainmail_leggings" });
    event.shaped("minecraft:iron_boots", ["I I", "ICI"], { I: "minecraft:iron_ingot", C: "minecraft:chainmail_boots" });

    // ---------- 4. GOLD ARMOR (The Ceremonial Dress)
    // Soft, heavy gold plates riveted directly onto a padded Leather garment.
    ['helmet', 'chestplate', 'leggings', 'boots'].forEach(piece => event.remove({ output: `minecraft:golden_${piece}` }));

    event.shaped(Item.of("minecraft:golden_helmet").enchant("minecraft:protection", 2), ["GGG", "GLG"], { G: "minecraft:gold_ingot", L: "minecraft:leather_helmet" });
    event.shaped(Item.of("minecraft:golden_chestplate").enchant("minecraft:protection", 2), ["G G", "GLG", "GGG"], { G: "minecraft:gold_ingot", L: "minecraft:leather_chestplate" });
    event.shaped(Item.of("minecraft:golden_leggings").enchant("minecraft:protection", 2), ["GLG", "G G", "G G"], { G: "minecraft:gold_ingot", L: "minecraft:leather_leggings" });
    event.shaped(Item.of("minecraft:golden_boots").enchant("minecraft:protection", 2), ["G G", "GLG"], { G: "minecraft:gold_ingot", L: "minecraft:leather_boots" });

    // ---------- 5. DIAMOND ARMOR (The High-Carbon Composite)
    // Upgrading the Iron Plate with structural iron framing and diamond trauma scales.
    ['helmet', 'chestplate', 'leggings', 'boots'].forEach(piece => event.remove({ output: `minecraft:diamond_${piece}` }));

    event.shaped("minecraft:diamond_helmet", ["S S", "DHD", " R "], { H: "minecraft:iron_helmet", D: "minecraft:diamond", S: "minecraft:iron_ingot", R: "minecraft:string" });
    event.shaped("minecraft:diamond_chestplate", ["S S", "DCD", "SRS"], { C: "minecraft:iron_chestplate", D: "minecraft:diamond", S: "minecraft:iron_ingot", R: "minecraft:string" });
    event.shaped("minecraft:diamond_leggings", ["SLS", "D D", "R R"], { L: "minecraft:iron_leggings", D: "minecraft:diamond", S: "minecraft:iron_ingot", R: "minecraft:string" });
    event.shaped("minecraft:diamond_boots", ["S S", "DMD", "R R"], { M: "minecraft:iron_boots", D: "minecraft:diamond", S: "minecraft:iron_ingot", R: "minecraft:string" });

    // ---------- 6. FANTASY ARMOR (The Masterwork Endgame)
    // Requires: Gold Block (Template slot), Diamond Armor (Base slot), Iron Block (Addition slot).
    const fantasySets = [
        "eclipse_soldier", "dragonslayer", "hero", "golden_horns", "thief",
        "wandering_wizard", "chess_board_knight", "dark_lord", "sunset_wings",
        "fog_guard", "dark_cover", "spark_of_dawn", "golden_execution",
        "forgotten_trace", "redeemer", "twinned", "gilded_hunt", "lady_maria",
        "crucible_knight", "evening_ghost", "ronin", "malenia", "old_knight",
        "silver_knight", "dead_gladiator"
    ];

    const pieces = ["helmet", "chestplate", "leggings", "boots"];

    fantasySets.forEach((set) => {
        pieces.forEach((piece) => {
            const outputId = `fantasy_armor:${set}_${piece}`;
            event.remove({ output: outputId });

            // Smithing syntax: output, template, base, addition
            event.smithing(
                outputId,
                "minecraft:gold_block",
                `minecraft:diamond_${piece}`,
                "minecraft:iron_block"
            );
        });
    });
});
})();