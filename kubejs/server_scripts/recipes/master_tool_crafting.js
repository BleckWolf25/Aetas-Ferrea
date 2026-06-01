/*
 * @file master_tool_crafting.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Master Tool Fabrication
 *
 * @description BEHAVIOR:
 * - Overhauls all standard tool tiers (Wood through Diamond) to require
 *   structurally sound bindings (Rope, Leather, Sticks).
 * - Introduces logical progression loops, ensuring previous tier components
 *   or structural elements are carried forward (e.g., Diamond requires an Iron base).
 * - Implements primitive knapping and heavy, mechanically dense archery recipes.
 *
 * @since 18/05/2026
 * @updated 30/05/2026
 */
(function() {
// ---------- MAIN RECIPE CONTROLLER
ServerEvents.recipes((event) => {
  // ---------- 0. GLOBAL REMOVALS
  const tools = ["sword", "shovel", "pickaxe", "axe", "hoe"];
  const tiers = ["wooden", "stone", "iron", "golden", "diamond"];

  tiers.forEach((tier) => {
    tools.forEach((tool) => {
      event.remove({ output: `minecraft:${tier}_${tool}` });
    });
  });

  event.remove({ output: "minecraft:bow" });
  event.remove({ output: "minecraft:crossbow" });

  // ---------- 1. PRIMITIVE STONE KNAPPING
  // Using sharp flint as a chisel to shape rough cobble into workable stone.
  event.shapeless("minecraft:stone", [
    "minecraft:cobblestone",
    "minecraft:flint",
    "minecraft:flint"
  ]);

  // Flint Knife (Early game survival tool)
  event.shaped("farmersdelight:flint_knife", ["F", "S"], {
    F: "minecraft:flint",
    S: "minecraft:stick"
  });

  // ---------- 2. WOODEN TIER (Lignum et Funis)
  // Foraged implements bound together with primitive rope.
  const woodPatterns = {
    axe: ["MM ", "MR ", " S "],      // Rope binds the heavy head to the neck
    pickaxe: ["MMM", " R ", " S "],  // Rope secures the cross-head
    sword: [" M ", "RMR", " S "],    // Rope acts as a binding/crossguard
    shovel: [" M ", " R ", " S "],   // Rope secures the spade head
    hoe: ["MM ", " R ", " S "],      // Rope binds the hook
  };

  tools.forEach((tool) => {
    event.shaped(`minecraft:wooden_${tool}`, woodPatterns[tool], {
      M: "#minecraft:planks",
      R: "farmersdelight:rope",
      S: "minecraft:stick",
    });
  });

  // ---------- 3. STONE TIER (Saxum et Silex)
  // Knapped stone bound with rope. Includes the brittle "Mossy" variant.
  const stonePatterns = {
    axe: ["MM ", "MR ", " S "],
    pickaxe: ["MMM", " R ", " S "],
    sword: [" M ", "RMR", " S "],
    shovel: [" M ", " R ", " S "],
    hoe: ["MM ", " R ", " S "],
  };

  tools.forEach((tool) => {
    // Standard Fresh Stone Tool
    event.shaped(`minecraft:stone_${tool}`, stonePatterns[tool], {
      M: "minecraft:stone",
      R: "farmersdelight:rope",
      S: "minecraft:stick",
    });

    // Brittle/Degraded Mossy Stone Tool (Spawns with 70 Damage)
    event.shaped(Item.of(`minecraft:stone_${tool}`, "{Damage:70}"), stonePatterns[tool], {
      M: "#minecraft:mossy_stone",
      R: "farmersdelight:rope",
      S: "minecraft:stick",
    });
  });

  // ---------- 4. IRON TIER (Ferrum et Corium)
  // Requires a Leather wrap on the handle to absorb kinetic shock.
  const ironPatterns = {
    axe: ["II ", "IL ", " S "],      // Iron head, Leather grip wrap under the head
    pickaxe: ["III", " L ", " S "],  // Leather padding below the heavy cross-head
    sword: [" I ", "LIL", " S "],    // Leather acts as a wrapped ricasso/crossguard
    shovel: [" I ", " L ", " S "],   // Leather grip for driving the spade
    hoe: ["II ", " L ", " S "],      // Leather grip for repetitive soil striking
  };

  tools.forEach((tool) => {
    event.shaped(`minecraft:iron_${tool}`, ironPatterns[tool], {
      I: "minecraft:iron_ingot",
      L: "minecraft:leather",
      S: "minecraft:stick",
    });
  });


  // ---------- 5. GOLD TIER (Splendor Regni)
  // Ceremonial tools identical construction to iron, but heavy and soft.
  const goldPatterns = {
    axe: ["GG ", "GL ", " S "],
    pickaxe: ["GGG", " L ", " S "],
    sword: [" G ", "LGL", " S "],
    shovel: [" G ", " L ", " S "],
    hoe: ["GG ", " L ", " S "],
  };

  tools.forEach((tool) => {
    let output = `minecraft:golden_${tool}`;
    let itemStack = Item.of(output);

    if (tool === "sword") {
      itemStack = itemStack.enchant("minecraft:looting", 2);
    } else {
      itemStack = itemStack.enchant("minecraft:fortune", 2);
    }

    event.shaped(itemStack, goldPatterns[tool], {
      G: "minecraft:gold_ingot",
      L: "minecraft:leather",
      S: "minecraft:stick",
    });
  });

  // Spartan Gold Weapons (Looting II)
  const spartanTypes = [
    "dagger", "longsword", "katana", "saber", "rapier", "greatsword",
    "halberd", "pike", "lance", "spear", "flanged_mace", "battle_hammer", "warhammer",
    "battleaxe", "glaive"
  ];

  spartanTypes.forEach((type) => {
    event.shaped(Item.of(`spartanweaponry:golden_${type}`).enchant("minecraft:looting", 2), ["G", "G", "S"], {
      G: "minecraft:gold_ingot",
      S: "minecraft:stick"
    }).id(`aetasferrea:golden_${type}_looting`);
  });


  // ---------- 6. DIAMOND TIER (Adamantem et Chalybs)
  // Upgrades the Iron Tool chassis with steel caging and diamond edges.
  // T = Underlying Iron Tool | D = Diamond | I = Iron Caging | L = Leather
  const diamondPatterns = {
    axe: ["DD ", "IT ", " L "],
    pickaxe: ["DID", " T ", " L "],
    sword: [" D ", "ITI", " L "],
    shovel: [" D ", "ITI", " L "],
    hoe: ["DD ", "IT ", " L "],
  };

  tools.forEach((tool) => {
    event.shaped(`minecraft:diamond_${tool}`, diamondPatterns[tool], {
      T: `minecraft:iron_${tool}`,
      D: "minecraft:diamond",
      I: "minecraft:iron_ingot",
      L: "minecraft:leather",
    });
  });


  // ---------- 7. ADVANCED ARCHERY (Siege Engineering)
  // Realistic Longbow Recipe
  event.shaped("minecraft:bow", [" /S", "LHS", " /S"], {
    "/": "minecraft:stick",
    "L": "minecraft:leather",   // Leather handle binding
    "H": "minecraft:honeycomb", // Beeswax for treating the string
    "S": "minecraft:string",
  }).id("aetasferrea:bow");

  // Heavy logs acceptable for carving a Crossbow stock
  const heavyLogs = [
    "minecraft:stripped_oak_log", "minecraft:stripped_spruce_log",
    "minecraft:stripped_birch_log", "minecraft:stripped_jungle_log",
    "minecraft:stripped_acacia_log", "minecraft:stripped_dark_oak_log",
    "minecraft:stripped_mangrove_log", "minecraft:stripped_cherry_log",
  ];

  // Realistic Crossbow Recipe
  event.shaped("minecraft:crossbow", ["NIN", "SWS", " T "], {
    "N": "minecraft:iron_nugget",   // Foot stirrup and prod bindings
    "I": "minecraft:iron_ingot",    // Steel lath
    "S": "minecraft:string",        // Heavy draw string
    "W": heavyLogs,                 // Solid stripped log stock
    "T": "minecraft:tripwire_hook", // Rolling nut / trigger mechanism
  }).id("aetasferrea:crossbow");

});
})();