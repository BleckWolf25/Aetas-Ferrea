/*
 * @file z_innate_enchantments.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Innate Enchantments (Crafting & Loot)
 *
 * @description BEHAVIOR:
 * - Intercepts global crafting events to automatically apply innate enchantments (Fortune/Looting/Protection) to gold gear.
 * - Uses LootJS to modify loot tables so dropped gold gear retains innate properties.
 * - Centralizes registry arrays to systematically apply enchants across multiple modded and vanilla items.
 *
 * @since 30/05/2026
 * @updated 30/05/2026
 */
(function() {
// ---------- IMPORTS & CONSTANTS
const _SPARTAN_GOLD_TYPES = [
  "dagger", "longsword", "katana", "saber", "rapier", "greatsword",
  "halberd", "pike", "lance", "spear", "flanged_mace", "battle_hammer",
  "warhammer", "battleaxe", "glaive",
];

const _FANTASY_GOLD_SETS = ["golden_horns", "golden_execution", "gilded_hunt"];
const _ARMOR_PIECES = ["helmet", "chestplate", "leggings", "boots"];

const REGISTRY = {
  "minecraft:golden_pickaxe": [["minecraft:fortune", 2]],
  "minecraft:golden_axe": [["minecraft:fortune", 2]],
  "minecraft:golden_shovel": [["minecraft:fortune", 2]],
  "minecraft:golden_hoe": [["minecraft:fortune", 2]],

  "minecraft:golden_sword": [["minecraft:looting", 2]],
  "farmersdelight:golden_knife": [["minecraft:looting", 2]],

  "minecraft:golden_helmet": [["minecraft:protection", 2]],
  "minecraft:golden_chestplate": [["minecraft:protection", 2]],
  "minecraft:golden_leggings": [["minecraft:protection", 2]],
  "minecraft:golden_boots": [["minecraft:protection", 2]],
};

// Populate Spartan & Fantasy tables
_SPARTAN_GOLD_TYPES.forEach((type) => {
  REGISTRY[`spartanweaponry:golden_${type}`] = [["minecraft:looting", 2]];
});

_FANTASY_GOLD_SETS.forEach((set) => {
  _ARMOR_PIECES.forEach((piece) => {
    REGISTRY[`fantasy_armor:${set}_${piece}`] = [["minecraft:protection", 2]];
  });
});

// ---------- INTERNAL HELPERS
/**
 * Applies a registry enchant list to an ItemStack in place and returns it.
 * @param {Internal.ItemStack} stack
 * @param {Array<[string, number]>} enchants
 * @returns {Internal.ItemStack}
 */
function _applyEnchants(stack, enchants) {
  enchants.forEach(([id, lvl]) => stack.enchant(id, lvl));
  return stack;
}

/**
 * Creates a new pre-enchanted ItemStack for the given item ID.
 * @param {string} id
 * @param {Array<[string, number]>} enchants
 * @returns {Internal.ItemStack}
 */
function _enchantedStack(id, enchants) {
  return _applyEnchants(Item.of(id), enchants);
}

// ---------- MAIN EVENT HOOKS
ServerEvents.recipes((event) => {
  Object.entries(REGISTRY).forEach(([id, enchants]) => {
    // Explicitly filter by output to prevent global recipe iteration.
    event.replaceOutput({ output: id }, id, _enchantedStack(id, enchants));
  });
});

LootJS.modifiers((event) => {
  Object.entries(REGISTRY).forEach(([id, enchants]) => {
    event.addLootTableModifier(/.*/).modifyLoot(Ingredient.of(id), (item) => {
      _applyEnchants(item, enchants);
      return item;
    });
  });
});
})();