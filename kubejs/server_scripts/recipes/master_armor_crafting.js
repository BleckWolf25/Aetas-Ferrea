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
 * @updated 07/06/2026
 */
(function () {
  // ---------- MAIN RECIPE CONTROLLER
  ServerEvents.recipes((event) => {
    // ---------- 1. LEATHER ARMOR (The Quilted Gambeson)
    // Uses Wool for padding and String for tight quilting stitches.
    ["helmet", "chestplate", "leggings", "boots"].forEach((piece) =>
      event.remove({ output: `minecraft:leather_${piece}` }),
    );

    event.shaped("minecraft:leather_helmet", ["LWL", "S S"], {
      W: "#minecraft:wool",
      S: "minecraft:string",
      L: "minecraft:leather",
    });
    event.shaped("minecraft:leather_chestplate", ["S S", "LLL", "LLL"], {
      L: "minecraft:leather",
      S: "minecraft:string",
    });
    event.shaped("minecraft:leather_leggings", ["LLL", "L L", "S S"], {
      L: "minecraft:leather",
      S: "minecraft:string",
    });
    event.shaped("minecraft:leather_boots", ["S S", "W W", "L L"], {
      W: "#minecraft:wool",
      S: "minecraft:string",
      L: "minecraft:leather",
    });

    // ---------- 2. CHAINMAIL ARMOR (The Riveted Mesh)
    // Forces the player to layer metal chains over their Quilted Gambeson.
    ["helmet", "chestplate", "leggings", "boots"].forEach((piece) =>
      event.remove({ output: `minecraft:chainmail_${piece}` }),
    );

    event.shaped("minecraft:chainmail_helmet", ["CCC", "CGC", "   "], {
      C: "minecraft:chain",
      G: "minecraft:leather_helmet",
    });
    event.shaped("minecraft:chainmail_chestplate", ["C C", "CGC", "CCC"], {
      C: "minecraft:chain",
      G: "minecraft:leather_chestplate",
    });
    event.shaped("minecraft:chainmail_leggings", ["CGC", "C C", "C C"], {
      C: "minecraft:chain",
      G: "minecraft:leather_leggings",
    });
    event.shaped("minecraft:chainmail_boots", ["C C", "CGC", "   "], {
      C: "minecraft:chain",
      G: "minecraft:leather_boots",
    });

    // ---------- 3. IRON ARMOR (The Plate Harness)
    // Solid iron plates forged and buckled over the Chainmail joint-mesh.
    ["helmet", "chestplate", "leggings", "boots"].forEach((piece) =>
      event.remove({ output: `minecraft:iron_${piece}` }),
    );

    event.shaped("minecraft:iron_helmet", ["III", "ICI"], {
      I: "minecraft:iron_ingot",
      C: "minecraft:chainmail_helmet",
    });
    event.shaped("minecraft:iron_chestplate", ["I I", "ICI", "III"], {
      I: "minecraft:iron_ingot",
      C: "minecraft:chainmail_chestplate",
    });
    event.shaped("minecraft:iron_leggings", ["ICI", "I I", "I I"], {
      I: "minecraft:iron_ingot",
      C: "minecraft:chainmail_leggings",
    });
    event.shaped("minecraft:iron_boots", ["I I", "ICI"], {
      I: "minecraft:iron_ingot",
      C: "minecraft:chainmail_boots",
    });

    // ---------- 4. GOLD ARMOR (The Ceremonial Dress)
    // Soft, heavy gold plates riveted directly onto a padded Leather garment.
    ["helmet", "chestplate", "leggings", "boots"].forEach((piece) =>
      event.remove({ output: `minecraft:golden_${piece}` }),
    );

    event.shaped(
      Item.of("minecraft:golden_helmet").enchant("minecraft:protection", 2),
      ["GGG", "GLG"],
      { G: "minecraft:gold_ingot", L: "minecraft:leather_helmet" },
    );
    event.shaped(
      Item.of("minecraft:golden_chestplate").enchant("minecraft:protection", 2),
      ["G G", "GLG", "GGG"],
      { G: "minecraft:gold_ingot", L: "minecraft:leather_chestplate" },
    );
    event.shaped(
      Item.of("minecraft:golden_leggings").enchant("minecraft:protection", 2),
      ["GLG", "G G", "G G"],
      { G: "minecraft:gold_ingot", L: "minecraft:leather_leggings" },
    );
    event.shaped(
      Item.of("minecraft:golden_boots").enchant("minecraft:protection", 2),
      ["G G", "GLG"],
      { G: "minecraft:gold_ingot", L: "minecraft:leather_boots" },
    );

    // ---------- 5. DIAMOND ARMOR (The High-Carbon Composite)
    // Upgrading the Iron Plate with structural iron framing and diamond trauma scales.
    ["helmet", "chestplate", "leggings", "boots"].forEach((piece) =>
      event.remove({ output: `minecraft:diamond_${piece}` }),
    );

    event.shaped("minecraft:diamond_helmet", ["S S", "DHD", " R "], {
      H: "minecraft:iron_helmet",
      D: "minecraft:diamond",
      S: "minecraft:iron_ingot",
      R: "minecraft:string",
    });
    event.shaped("minecraft:diamond_chestplate", ["S S", "DCD", "SRS"], {
      C: "minecraft:iron_chestplate",
      D: "minecraft:diamond",
      S: "minecraft:iron_ingot",
      R: "minecraft:string",
    });
    event.shaped("minecraft:diamond_leggings", ["SLS", "D D", "R R"], {
      L: "minecraft:iron_leggings",
      D: "minecraft:diamond",
      S: "minecraft:iron_ingot",
      R: "minecraft:string",
    });
    event.shaped("minecraft:diamond_boots", ["S S", "DMD", "R R"], {
      M: "minecraft:iron_boots",
      D: "minecraft:diamond",
      S: "minecraft:iron_ingot",
      R: "minecraft:string",
    });

    // ---------- 6. FANTASY ARMOR
    const pieces = ["helmet", "chestplate", "leggings", "boots"];

    // Specific Recipe: Dragonslayer Armor
    // Requires: Iron Axe (Template), Iron Armor (Base), Obsidian (Material)
    pieces.forEach((piece) => {
      const outputId = `fantasy_armor:dragonslayer_${piece}`;
      event.remove({ output: outputId });
      event.smithing(
        outputId,
        "fantasy_armor:moon_crystal",
        `minecraft:diamond_${piece}`,
        "minecraft:obsidian",
      );
    });

    // Specific Recipe: Hero Armor
    // Requires: Iron Axe (Template), Iron Armor (Base), Iron Ingot (Material)
    pieces.forEach((piece) => {
      const outputId = `fantasy_armor:hero_${piece}`;
      event.remove({ output: outputId });
      event.smithing(
        outputId,
        "minecraft:iron_axe",
        `minecraft:iron_${piece}`,
        "minecraft:iron_ingot",
      );
    });

    // Specific Recipe: Golden Horns Armor
    // Requires: Black Dye (Template), Iron Armor (Base), Gold Ingot (Material)
    pieces.forEach((piece) => {
      const outputId = `fantasy_armor:golden_horns_${piece}`;
      event.remove({ output: outputId });
      event.smithing(
        outputId,
        "minecraft:black_dye",
        `minecraft:iron_${piece}`,
        "minecraft:gold_ingot",
      );
    });

    // Specific Recipe: Chess Board Knight Armor
    // Requires: Brown Wool (Template), Iron Armor (Base), Yellow Wool (Material)
    pieces.forEach((piece) => {
      const outputId = `fantasy_armor:chess_board_knight_${piece}`;
      event.remove({ output: outputId });
      event.smithing(
        outputId,
        "minecraft:brown_wool",
        `minecraft:iron_${piece}`,
        "minecraft:yellow_wool",
      );
    });

    // Specific Recipe: Sunset Wings Armor
    // Requires: Black Dye (Template), Iron Armor (Base), Lapis Lazuli (Material)
    pieces.forEach((piece) => {
      const outputId = `fantasy_armor:sunset_wings_${piece}`;
      event.remove({ output: outputId });
      event.smithing(
        outputId,
        "minecraft:black_dye",
        `minecraft:iron_${piece}`,
        "minecraft:lapis_lazuli",
      );
    });

    // Specific Recipe: Forgotten Trace Armor
    // Requires: Flint Knife (Template), Chainmail Armor (Base), Bone (Material)
    pieces.forEach((piece) => {
      const outputId = `fantasy_armor:forgotten_trace_${piece}`;
      event.remove({ output: outputId });
      event.smithing(
        outputId,
        "farmersdelight:flint_knife",
        `minecraft:chainmail_${piece}`,
        "minecraft:bone",
      );
    });

    // Specific Recipe: Redeemer Armor
    // Requires: Shears (Template), Iron Armor (Base), White Wool (Material)
    pieces.forEach((piece) => {
      const outputId = `fantasy_armor:redeemer_${piece}`;
      event.remove({ output: outputId });
      event.smithing(
        outputId,
        "minecraft:shears",
        `minecraft:iron_${piece}`,
        "minecraft:white_wool",
      );
    });

    // Specific Recipe: Twinned Armor
    // Requires: Anvil (Template), Iron Armor (Base), Gold Ingot (Material)
    pieces.forEach((piece) => {
      const outputId = `fantasy_armor:twinned_${piece}`;
      event.remove({ output: outputId });
      event.smithing(
        outputId,
        "minecraft:anvil",
        `minecraft:iron_${piece}`,
        "minecraft:gold_ingot",
      );
    });

    // Specific Recipe: Gilded Hunt Armor
    // Requires: Purple Wool (Template), Iron Armor (Base), Gold Ingot (Material)
    pieces.forEach((piece) => {
      const outputId = `fantasy_armor:gilded_hunt_${piece}`;
      event.remove({ output: outputId });
      event.smithing(
        outputId,
        "minecraft:purple_wool",
        `minecraft:iron_${piece}`,
        "minecraft:gold_ingot",
      );
    });

    // Specific Recipe: Lady Maria Armor
    // Requires: Shears (Template), Leather Armor (Base), Ink Sac (Material)
    pieces.forEach((piece) => {
      const outputId = `fantasy_armor:lady_maria_${piece}`;
      event.remove({ output: outputId });
      event.smithing(
        outputId,
        "minecraft:shears",
        `minecraft:leather_${piece}`,
        "minecraft:ink_sac",
      );
    });

    // Specific Recipe: Crucible Knight Armor
    // Requires: Anvil (Template), Golden Armor (Base), Copper Ingot (Material)
    pieces.forEach((piece) => {
      const outputId = `fantasy_armor:crucible_knight_${piece}`;
      event.remove({ output: outputId });
      event.smithing(
        outputId,
        "minecraft:anvil",
        `minecraft:golden_${piece}`,
        "minecraft:copper_ingot",
      );
    });

    // Specific Recipe: Malenia Armor
    // Requires: Shears (Template), Leather Armor (Base), Gold Nugget (Material)
    pieces.forEach((piece) => {
      const outputId = `fantasy_armor:malenia_${piece}`;
      event.remove({ output: outputId });
      event.smithing(
        outputId,
        "minecraft:shears",
        `minecraft:leather_${piece}`,
        "minecraft:gold_nugget",
      );
    });

    // Specific Recipe: Old Knight Armor
    // Requires: Iron Axe (Template), Iron Armor (Base), Coal/Charcoal (Material)
    pieces.forEach((piece) => {
      const outputId = `fantasy_armor:old_knight_${piece}`;
      event.remove({ output: outputId });
      event.smithing(
        outputId,
        "minecraft:iron_axe",
        `minecraft:iron_${piece}`,
        "#minecraft:coals",
      );
    });

    // Specific Recipe: Dead Gladiator Armor
    // Requires: Raw Copper (Template), Chainmail Armor (Base), Gold Nugget (Material)
    pieces.forEach((piece) => {
      const outputId = `fantasy_armor:dead_gladiator_${piece}`;
      event.remove({ output: outputId });
      event.smithing(
        outputId,
        "minecraft:raw_copper",
        `minecraft:chainmail_${piece}`,
        "minecraft:gold_nugget",
      );
    });

    // Specific Recipe: Wind Worshipper Armor
    // Requires: Shears (Template), Leather Armor (Base), Lapis Lazuli (Material)
    pieces.forEach((piece) => {
      const outputId = `fantasy_armor:wind_worshipper_${piece}`;
      event.remove({ output: outputId });
      event.smithing(
        outputId,
        "minecraft:shears",
        `minecraft:leather_${piece}`,
        "minecraft:lapis_lazuli",
      );
    });

    // ---------- 7. HORSE ARMOR (The Equine Barding)
    // Horse armor follows the same layered principle: Leather base (quilted), then Iron plates.
    // Gold and Diamond horse armor are removed from crafting to preserve the "Iron Age" progression.
    event.remove({ output: "minecraft:leather_horse_armor" });
    event.remove({ output: "minecraft:iron_horse_armor" });
    event.remove({ output: "minecraft:golden_horse_armor" });
    event.remove({ output: "minecraft:diamond_horse_armor" });

    event.shaped("minecraft:leather_horse_armor", ["L L", "LWL", "S S"], {
      L: "minecraft:leather",
      W: "#minecraft:wool",
      S: "minecraft:string",
    });

    event.shaped("minecraft:iron_horse_armor", ["I I", "IPI", "I I"], {
      I: "minecraft:iron_ingot",
      P: "minecraft:leather_horse_armor",
    });
  });
})();
