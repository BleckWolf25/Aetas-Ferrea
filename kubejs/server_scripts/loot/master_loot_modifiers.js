/*
 * @file master_loot_modifiers.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Dynamic Block Drops
 *
 * @description BEHAVIOR:
 * - Modifies specific block loot tables to reward primitive foraging.
 * - Granularly increases the drop rate of Flint from Gravel based on
 * the quality of the shovel used by the player.
 *
 * @since 28/05/2026
 * @updated 28/05/2026
 */
(function() {
// ---------- MAIN MODIFIER CONTROLLER
LootJS.modifiers((event) => {
  // 1. Primitive Rock Foraging
  event
    .addBlockLootModifier("rocks:rock")
    .randomChance(0.25)
    .addLoot("minecraft:flint");

  // 2. Dynamic Gravel Excavation
  const shovelChances = {
    "minecraft:wooden_shovel": 0.15,
    "minecraft:stone_shovel": 0.15,
    "minecraft:iron_shovel": 0.25,
    "minecraft:golden_shovel": 0.35,
    "minecraft:diamond_shovel": 0.50
  };

  // Loop through each shovel type and apply the corresponding loot modifier
  for (const [shovelId, chance] of Object.entries(shovelChances)) {
    event
      .addBlockLootModifier("minecraft:gravel")
      .matchMainHand(shovelId)
      .randomChance(chance)
      .addLoot("minecraft:flint");
  }
});
})();