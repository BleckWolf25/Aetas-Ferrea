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
 * @updated 07/06/2026
 */
(function () {
  // ---------- MAIN
  LootJS.modifiers((event) => {
    // ---------- PRIMITIVE ROCK FORAGING
    event
      .addBlockLootModifier("rocks:rock")
      .randomChance(0.25)
      .addLoot("minecraft:flint");

    // ---------- DYNAMIC GRAVEL EXCAVATION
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

    // ---------- DRAGON SLAYER REWARD
    event
      .addEntityLootModifier("minecraft:ender_dragon")
      .addLoot("minecraft:chest")
      .addLoot("fantasy_armor:ornstein_helmet", 2)
      .addLoot("fantasy_armor:ornstein_chestplate", 2)
      .addLoot("fantasy_armor:ornstein_leggings", 2)
      .addLoot("fantasy_armor:ornstein_boots", 2);
  });
})();

// ---------- DRAGON SLAYER REWARD (ENTITY DEATH)
EntityEvents.death((event) => {
  const { entity, source } = event;

  // Check if the killed entity is the ender dragon
  if (entity.type !== "minecraft:ender_dragon") return;

  // Check if the killer is a player
  if (!source.player) return;

  const player = source.player;

  // Give the reward directly to the player
  player.give("minecraft:chest");
  player.give("fantasy_armor:ornstein_helmet", 2);
  player.give("fantasy_armor:ornstein_chestplate", 2);
  player.give("fantasy_armor:ornstein_leggings", 2);
  player.give("fantasy_armor:ornstein_boots", 2);
});