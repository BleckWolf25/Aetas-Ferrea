/*
 * @file armor_weight_effects.js
 *
 * @essential/version.json 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Armor Weight & Mobility Dynamics
 * 
 * @description BEHAVIOR:
 * - Runs a standalone player tick loop once per second to calculate equipment weight.
 * - Queries the server item tag registry to assess heavy vs light configurations in O(1) time.
 * - Heavy Armor: Permanently revokes agile rolling capabilities and updates status messaging.
 * - Full Leather Armor: Grants a bonus +1 max roll count and increases stamina recovery speed.
 *
 * @since 18/05/2026
 * @updated 30/05/2026
 */
(function() {
// ---------- GLOBAL CLASSES & CONSTANTS
const $UUID = Java.loadClass("java.util.UUID");
const $AttributeModifier = Java.loadClass("net.minecraft.world.entity.ai.attributes.AttributeModifier");

// Unique UUID allocation to prevent modifier stacking collisions in the registry
const HEAVY_UUID = $UUID.fromString("0d6e6a10-4f5b-11ee-be56-0242ac120002");
const LEATHER_COUNT_UUID = $UUID.fromString("0d6e6a10-4f5b-11ee-be56-0242ac120003");
const LEATHER_RECHARGE_UUID = $UUID.fromString("0d6e6a10-4f5b-11ee-be56-0242ac120004");

// ---------- MAIN GAME LOOP
PlayerEvents.tick((event) => {
  const { player } = event;

  // Optimize execution profile: evaluate weight metrics exactly once per second
  if (player.age % 20 !== 0 || !player.isAlive()) return;

  const head = player.getHeadArmorItem();
  const chest = player.getChestArmorItem();
  const legs = player.getLegsArmorItem();
  const feet = player.getFeetArmorItem();

  // Extract exactly as done in the original working script
  const armorPieces = [head.id, chest.id, legs.id, feet.id];

  // ---------- 1. SET BONUS EVALUATION
  // Gold Armor Set Bonus (Ceremonial Majesty)
  if (
    head.id === "minecraft:golden_helmet" &&
    chest.id === "minecraft:golden_chestplate" &&
    legs.id === "minecraft:golden_leggings" &&
    feet.id === "minecraft:golden_boots"
  ) {
    player.potionEffects.add("minecraft:hero_of_the_village", 60, 0, false, false);
    player.potionEffects.add("minecraft:luck", 60, 1, false, false);
  }

  // Diamond Armor Set Bonus (Composite Juggernaut Protection)
  if (
    head.id === "minecraft:diamond_helmet" &&
    chest.id === "minecraft:diamond_chestplate" &&
    legs.id === "minecraft:diamond_leggings" &&
    feet.id === "minecraft:diamond_boots"
  ) {
    let hasExternalRes = false;
    let activeRes = player.potionEffects.getActive("minecraft:resistance");
    if (activeRes && activeRes.duration > 65) {
      hasExternalRes = true;
    }
    player.potionEffects.add("minecraft:resistance", 61, hasExternalRes ? 2 : 1, false, false);
  }

  // ---------- 2. MOBILITY & WEIGHT MODIFICATION
  // Original working Combat Roll Weight Logic
  const isHeavy = armorPieces.some(
    (id) =>
      id.includes("iron_") ||
      id.includes("gold") ||
      id.includes("diamond_") ||
      id.includes("fantasy_armor:") ||
      (id.includes("plate") && !id.includes("chestplate"))
  );

  const isFullLeather = armorPieces.every((id) => id.includes("leather_"));

  let countAttr = player.getAttribute("combatroll:count");
  let rechargeAttr = player.getAttribute("combatroll:recharge");

  if (countAttr) {
    // Native un-registration directly removes the UUID modifiers smoothly
    countAttr.removeModifier(HEAVY_UUID);
    countAttr.removeModifier(LEATHER_COUNT_UUID);

    if (isHeavy) {
      // Disable rolling entirely
      countAttr.addTransientModifier(
        new $AttributeModifier(
          HEAVY_UUID,
          "Heavy Armor Penalty",
          -10.0,
          "addition"
        )
      );

      // Feedback to player
      if (!player.persistentData.getBoolean("too_heavy_to_roll")) {
        player.statusMessage = "§cYou are too heavy to perform agile rolls.";
        player.persistentData.putBoolean("too_heavy_to_roll", true);
      }
    } else {
      player.persistentData.putBoolean("too_heavy_to_roll", false);

      if (isFullLeather) {
        // Give 2 rolls (assuming base is 1, adding 1)
        countAttr.addTransientModifier(
          new $AttributeModifier(
            LEATHER_COUNT_UUID,
            "Leather Armor Bonus",
            1.0,
            "addition"
          )
        );
      }
    }
  }

  if (rechargeAttr) {
    rechargeAttr.removeModifier(LEATHER_RECHARGE_UUID);
    if (!isHeavy && isFullLeather) {
      // Faster recovery (50% boost)
      rechargeAttr.addTransientModifier(
        new $AttributeModifier(
          LEATHER_RECHARGE_UUID,
          "Leather Recharge Bonus",
          0.5,
          "multiply_base"
        )
      );
    }
  }
});
})();