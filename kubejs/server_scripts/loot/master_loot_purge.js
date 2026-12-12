/*
 * @file master_loot_purge.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Global Loot Table Purge
 *
 * @description BEHAVIOR:
 * - Scours global chest and entity loot tables to enforce the medieval atmosphere.
 * - Substitutes high-tech, magical, or banned items (Netherite, Totems, Shulkers) 
 *   with appropriate Iron Age equivalents (Diamond, Apples, Chests).
 * - Eradicates all instances of post-industrial metals (Steel, Lead, Aluminum, etc.).
 *
 * @since 25/05/2026
 * @updated 07/06/2026
 */
(function () {
  // ---------- MAIN
  LootJS.modifiers((event) => {
    // ---------- MEDIEVAL SUBSTITUTIONS
    // Netherite -> Diamond Conversion
    event.addLootTypeModifier(LootType.CHEST)
      .replaceLoot(/.*:netherite_sword/, "minecraft:diamond_sword")
      .replaceLoot(/.*:netherite_axe/, "minecraft:diamond_axe")
      .replaceLoot(/.*:netherite_pickaxe/, "minecraft:diamond_pickaxe")
      .replaceLoot(/.*:netherite_shovel/, "minecraft:diamond_shovel")
      .replaceLoot(/.*:netherite_hoe/, "minecraft:diamond_hoe")
      .replaceLoot(/.*:netherite_helmet/, "minecraft:diamond_helmet")
      .replaceLoot(/.*:netherite_chestplate/, "minecraft:diamond_chestplate")
      .replaceLoot(/.*:netherite_leggings/, "minecraft:diamond_leggings")
      .replaceLoot(/.*:netherite_boots/, "minecraft:diamond_boots")
      .replaceLoot(/.*:netherite_ingot/, "minecraft:diamond")
      .replaceLoot(/.*:ancient_debris.*/, "minecraft:diamond_ore");

    // Utility, Magic & Storage Substitutions
    event.addLootTypeModifier(LootType.CHEST)
      .replaceLoot("minecraft:phantom_membrane", "minecraft:leather")
      .replaceLoot("minecraft:spectral_arrow", "minecraft:arrow")
      .replaceLoot("minecraft:totem_of_undying", "minecraft:golden_apple")
      .replaceLoot("minecraft:ender_chest", "minecraft:chest")
      .replaceLoot("minecraft:diamond_horse_armor", "minecraft:iron_horse_armor")
      .replaceLoot("minecraft:golden_horse_armor", "minecraft:leather_horse_armor")
      .replaceLoot(/.*:.*shulker_box.*/, "minecraft:chest")
      .replaceLoot(/.*:.*shulker_shell.*/, "minecraft:gold_ingot")
      .replaceLoot("sereneseasons:season_sensor", "minecraft:clock")
      .replaceLoot("legendarysurvivaloverhaul:seasonal_calendar", "minecraft:clock")
      .replaceLoot("minecraft:trident", "minecraft:iron_sword")
      .replaceLoot("minecraft:elytra", "minecraft:golden_carrot")
      .replaceLoot("minecraft:firework_rocket", "minecraft:paper");

    // Redstone & Technology Substitutions (Medieval Equivalents)
    event.addLootTypeModifier(LootType.CHEST)
      .replaceLoot("minecraft:redstone_block", "minecraft:gold_block")
      .replaceLoot("minecraft:redstone_lamp", "minecraft:glowstone")
      .replaceLoot("minecraft:redstone_torch", "minecraft:torch")
      .replaceLoot([
        "minecraft:repeater", "minecraft:comparator", "minecraft:observer",
        "minecraft:daylight_detector", "minecraft:sculk_sensor", "minecraft:calibrated_sculk_sensor"
      ], "minecraft:gold_ingot")
      .replaceLoot([
        "minecraft:piston", "minecraft:sticky_piston", "minecraft:dispenser", "minecraft:dropper"
      ], "minecraft:iron_ingot")
      .replaceLoot(["minecraft:target", "minecraft:note_block", "minecraft:lectern"], "minecraft:oak_planks")
      .replaceLoot(["minecraft:powered_rail", "minecraft:detector_rail", "minecraft:activator_rail"], "minecraft:rail")
      .replaceLoot(["minecraft:tnt_minecart", "minecraft:hopper_minecart"], "minecraft:minecart")
      .replaceLoot([
        "minecraft:command_block", "minecraft:repeating_command_block", "minecraft:chain_command_block",
        "minecraft:structure_block", "minecraft:jigsaw", "minecraft:barrier", "minecraft:debug_stick"
      ], "minecraft:iron_block");

    // Banned Metals & Alloys Substitutions
    event.addLootTypeModifier(LootType.CHEST)
      .replaceLoot([/.*:silver_.*/, /.*:.*_silver/, /.*:platinum_.*/, /.*:.*_platinum/], "minecraft:gold_ingot")
      .replaceLoot([
        /.*:tin_.*/, /.*:.*_tin/, /.*:bronze_.*/, /.*:.*_bronze/,
        /.*:steel_.*/, /.*:.*_steel/, /.*:lead_.*/, /.*:.*_lead/,
        /.*:nickel_.*/, /.*:.*_nickel/, /.*:invar_.*/, /.*:.*_invar/,
        /.*:constantan_.*/, /.*:.*_constantan/, /.*:alumin[ui]m_.*/, /.*:.*_alumin[ui]m/
      ], "minecraft:iron_ingot");

    // Weapons & Modded Tools Substitutions
    event.addLootTypeModifier(LootType.CHEST, LootType.ENTITY)
      .replaceLoot(/spartanweaponry:.*_longbow/, "minecraft:bow")
      .replaceLoot(/spartanweaponry:.*_heavy_crossbow/, "minecraft:crossbow")
      .replaceLoot(/spartanweaponry:.*_throwing_knife/, "minecraft:arrow")
      .replaceLoot(/spartanweaponry:.*_boomerang/, "minecraft:arrow")
      .replaceLoot(/spartanweaponry:.*_dagger/, "minecraft:iron_sword")
      .replaceLoot(/spartanweaponry:wood_/, "minecraft:iron_sword")
      .replaceLoot(/spartanweaponry:.*_greatsword/, "minecraft:iron_sword")
      .replaceLoot(/spartanweaponry:.*_halberd/, "minecraft:iron_axe")
      .replaceLoot(/spartanweaponry:.*_war_hammer/, "minecraft:iron_axe")
      .replaceLoot(/spartanweaponry:.*_lance/, "minecraft:iron_sword")
      .replaceLoot(/spartanweaponry:.*_katana/, "minecraft:iron_sword")
      .replaceLoot(/spartanweaponry:.*_quarterstaff/, "minecraft:iron_ingot")
      .replaceLoot(/spartanweaponry:.*_glaive/, "minecraft:iron_axe")
      .replaceLoot(/spartanweaponry:.*_scythe/, "minecraft:iron_hoe")
      .replaceLoot(/spartanweaponry:.*gold.*/, "minecraft:golden_sword")
      .replaceLoot(/spartanweaponry:.*steel.*/, "minecraft:iron_sword")
      .replaceLoot("farmersdelight:skillet", "minecraft:iron_ingot")
      .replaceLoot("farmersdelight:stove", "minecraft:smoker")
      .replaceLoot("farmersdelight:melon_popsicle", "minecraft:melon_slice")
      .replaceLoot("spartanweaponry:dynamite", "minecraft:tnt")
      .replaceLoot("spartanweaponry:explosive_charge", "minecraft:tnt");

    // Replace generic materials with weapon variants (Wood, Stone, Iron, Diamond)
    const spartanMaterials = [
      'katana', 'saber', 'rapier', 'battle_hammer', 'tomahawk', 'javelin', 'quarterstaff'
    ];
    
    spartanMaterials.forEach(type => {
      const variants = [];
      ['wooden', 'stone', 'iron', 'diamond'].forEach(mat => {
        let id = `spartanweaponry:${mat}_${type}`;
        if (Item.exists(id)) {
          variants.push(id);
        }
      });

      if (variants.length > 0) {
        ['copper', 'bronze', 'steel'].forEach(mat => {
          let target = `spartanweaponry:${mat}_${type}`;
          if (Item.exists(target)) {
            event.addLootTypeModifier(LootType.CHEST, LootType.ENTITY)
              .replaceLoot(target, variants);
          }
        });
      }
    });

    event.addLootTypeModifier(LootType.CHEST, LootType.ENTITY)
      .replaceLoot(/spartan_armory:.*/, "minecraft:iron_ingot");

    // ---------- ENCHANTMENT PURGE
    // Removes high-mobility/modern combat enchantments from loot tables
    event.addLootTypeModifier(LootType.CHEST)
      .modifyLoot(/.*/, (stack) => {
        if (!stack.nbt) return stack;

        let changed = false;
        const enchants = stack.nbt.get('Enchantments');
        const storedEnchants = stack.nbt.get('StoredEnchantments');

        const replacements = {
          "combat_roll:multi_roll": "minecraft:protection",
          "combat_roll:long_roll": "minecraft:feather_falling",
          "combat_roll:acrobat": "minecraft:unbreaking"
        };

        const processEnchants = (list) => {
          if (list) {
            list.forEach(enchant => {
              let id = enchant.get('id').toString().replace('"', '').replace('"', '');
              if (replacements[id]) {
                enchant.put('id', replacements[id]);
                changed = true;
              }
            });
          }
        };

        processEnchants(enchants);
        processEnchants(storedEnchants);

        return stack;
      });

    // ---------- PURE ERADICATION
    // Remove Spawn Eggs
    event.addLootTypeModifier(LootType.CHEST, LootType.ENTITY)
      .removeLoot(/.*:.*_spawn_egg/);

    // Miscellaneous Modded Junk Substitutions
    event.addLootTypeModifier(LootType.CHEST)
      .replaceLoot([/spartanweaponry:.*head/, /spartanweaponry:.*skull/], "minecraft:bone")
      .replaceLoot(["spartanweaponry:huge_quiver_brace", /spartanweaponry:.*huge.*quiver.*/], "minecraft:leather")
      .replaceLoot(/fantasy_armor:thief_.*/, "minecraft:leather")
      .replaceLoot(/fantasy_armor:fog_guard_.*/, "minecraft:iron_ingot")
      .replaceLoot(/fantasy_armor:wandering_wizard_.*/, "minecraft:leather")
      .replaceLoot(/fantasy_armor:evening_ghost_.*/, "minecraft:leather")
      .replaceLoot(/fantasy_armor:ronin_.*/, "minecraft:leather")
      .replaceLoot(/fantasy_armor:ornstein_.*/, "minecraft:gold_ingot")
      .replaceLoot(/fantasy_armor:dark_lord_.*/, "minecraft:iron_ingot")
      .replaceLoot(["ftbpc:action_pad", "lootr:trophy"], "minecraft:iron_ingot");
  });
})();