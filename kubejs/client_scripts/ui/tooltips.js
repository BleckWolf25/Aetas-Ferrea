/*
 * @file tooltips.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Unified Item Tooltip System
 *
 * @description BEHAVIOR:
 * - Centralizes all custom tooltip logic into a single event listener to minimize overhead.
 * - Custom Lore & Innate Traits are HIDDEN by default, revealed only when [Shift] is held.
 * - Tags (#namespace:id) are HIDDEN by default, revealed only when [Alt] is held.
 * - Appends static mechanic warnings (Serrated, Brittle) directly to gear tags.
 *
 * @since 20/05/2026
 * @updated 07/06/2026
 */
// ---------- CACHED UI COMPONENTS
const SHIFT_HINT = Text.of("§7▶ Hold §e[Shift]§7 for Lore & Traits");
const ALT_HINT = Text.of("§7▶ Hold §6[Alt]§7 for Tags").italic();

// ---------- MAIN EVENT LISTENER
ItemEvents.tooltip((event) => {
  // ---------- DYNAMIC LORE & TRAIT SYSTEM
  /**
   * Registers a shift-gated tooltip for specific items.
   * @param {string|string[]} ids - The item ID(s) to target.
   * @param {Internal.Component[]} lines - The array of text components to append.
   */
  const addLore = (ids, lines) => {
    const targetIds = Array.isArray(ids) ? ids : [ids];
    targetIds.forEach((id) => {
      event.addAdvanced(id, (item, advanced, text) => {
        if (event.shift) {
          lines.forEach((line) => text.add(line));
        } else {
          text.add(SHIFT_HINT);
        }
      });
    });
  };

  // ---------- TOOLS: LORE
  addLore(
    [
      "minecraft:wooden_pickaxe",
      "minecraft:wooden_axe",
      "minecraft:wooden_shovel",
      "minecraft:wooden_hoe",
    ],
    [
      Text.empty(),
      Text.darkGray("Lignum et Funis. A desperate assembly of foraged wood"),
      Text.darkGray("and crude rope. These implements are prone to splintering"),
      Text.darkGray("under the slightest pressure, serving only as a fleeting"),
      Text.darkGray("bridge between foraging and true survival."),
    ]
  );

  addLore("minecraft:wooden_sword", [
    Text.empty(),
    Text.darkGray("Lignum et Funis. A crude, splintered length of wood."),
    Text.darkGray("Brittle and unreliable, it serves as a desperate deterrent"),
    Text.darkGray("against the smaller predators of the wild."),
  ]);

  addLore(
    [
      "minecraft:stone_pickaxe",
      "minecraft:stone_axe",
      "minecraft:stone_shovel",
      "minecraft:stone_hoe",
    ],
    [
      Text.empty(),
      Text.darkGray("Saxum et Silex. Jagged stone and knapped flint, bound"),
      Text.darkGray("with rough cordage. While heavier and more resilient than"),
      Text.darkGray("wood, their surfaces are brittle and prone to shattering against"),
      Text.darkGray("anything sturdier than flesh."),
    ]
  );

  addLore("minecraft:stone_sword", [
    Text.empty(),
    Text.darkGray("Saxum et Silex. A jagged edge of knapped flint."),
    Text.darkGray("Heavy and vicious, but prone to shattering against"),
    Text.darkGray("anything sturdier than flesh."),
  ]);

  addLore(
    [
      "minecraft:iron_pickaxe",
      "minecraft:iron_axe",
      "minecraft:iron_shovel",
      "minecraft:iron_hoe",
    ],
    [
      Text.empty(),
      Text.darkGray("Ferrum et Corium. Forged iron reinforced with leather"),
      Text.darkGray("grips to absorb kinetic shock. Reliable, sturdy, and"),
      Text.darkGray("uncompromising. These are the tireless implements upon"),
      Text.darkGray("which a fortified homestead is built."),
    ]
  );

  addLore("minecraft:iron_sword", [
    Text.empty(),
    Text.darkGray("Ferrum et Corium. A properly forged blade of iron."),
    Text.darkGray("The standard of the Iron Age survivor; reliable and"),
    Text.darkGray("capable of withstanding the rigors of constant defense."),
  ]);

  addLore("minecraft:golden_sword", [
    Text.empty(),
    Text.darkGray("Splendor Regni. The metal of kings, gods, and rituals."),
    Text.darkGray("Heavy, slow, and incredibly dense. Its strikes carry"),
    Text.darkGray("tremendous blunt-force momentum, but its soft edge"),
    Text.darkGray("dulls rapidly, causing damage to plummet as it degrades."),
    Text.darkGray("Yet, the sheer majesty of this sun-bright material"),
    Text.darkGray("intrinsically bends fate to favor the bold wielder."),
    Text.empty(),
    Text.gold("◆ Innate Trait: [Divine Midas]"),
    Text.gray("  Permanently radiates an aura of immense wealth,"),
    Text.gray("  granting Looting II to the blade."),
  ]);

  addLore(
    [
      "minecraft:golden_pickaxe",
      "minecraft:golden_axe",
      "minecraft:golden_shovel",
      "minecraft:golden_hoe",
    ],
    [
      Text.empty(),
      Text.darkGray("Splendor Regni. The metal of kings, gods, and rituals."),
      Text.darkGray("Heavy, slow, and incredibly dense. Its weight provides"),
      Text.darkGray("significant impact momentum, but its soft surfaces"),
      Text.darkGray("deform rapidly, losing effectiveness as the tool degrades."),
      Text.darkGray("Yet, the sheer majesty of this sun-bright material"),
      Text.darkGray("intrinsically bends fate to favor the bold wielder."),
      Text.empty(),
      Text.gold("◆ Innate Trait: [Divine Midas]"),
      Text.gray("  Permanently radiates an aura of immense wealth,"),
      Text.gray("  granting Fortune II to the implement."),
    ]
  );

  addLore(
    [
      "minecraft:diamond_pickaxe",
      "minecraft:diamond_axe",
      "minecraft:diamond_shovel",
      "minecraft:diamond_hoe",
    ],
    [
      Text.empty(),
      Text.darkGray("Adamantem et Chalybs. An iron chassis reinforced with"),
      Text.darkGray("high-carbon steel and diamond-edged cutting surfaces."),
      Text.darkGray("The ultimate marriage of resilience and sharpness,"),
      Text.darkGray("capable of withstanding the most grueling labors known"),
      Text.darkGray("to the Iron Age."),
    ]
  );

  addLore("minecraft:diamond_sword", [
    Text.empty(),
    Text.darkGray("Adamantem et Chalybs. A masterwork of high-carbon steel"),
    Text.darkGray("and diamond-edged geometry. A blade that refuses to"),
    Text.darkGray("break, serving as the final word in any conflict."),
  ]);

  // ---------- ARMOR: LORE
  addLore(
    [
      "minecraft:leather_helmet",
      "minecraft:leather_chestplate",
      "minecraft:leather_leggings",
      "minecraft:leather_boots",
    ],
    [
      Text.empty(),
      Text.darkGray("Natura non contristatur. A humble harness of hide and"),
      Text.darkGray("quilted wool. While it offers no sanctuary against the"),
      Text.darkGray("bone-shattering weight of a mace, it grants the fleeting"),
      Text.darkGray("agility to outrun what you cannot kill. The bitter bite"),
      Text.darkGray("of the mountain wind is its only true rival."),
      Text.empty(),
      Text.green("◆ Innate Trait: [Agricola's Agility]"),
      Text.gray("  Grants enhanced mobility and stamina recovery."),
    ]
  );

  addLore(
    [
      "minecraft:chainmail_helmet",
      "minecraft:chainmail_chestplate",
      "minecraft:chainmail_leggings",
      "minecraft:chainmail_boots",
    ],
    [
      Text.empty(),
      Text.darkGray("Sanguis et ferrum. A shifting skin of interlocking iron."),
      Text.darkGray("Though it laughs at the sweeping edge of a blade, it"),
      Text.darkGray("weeps under the bodkin's tip and the warhammer's heavy"),
      Text.darkGray("kiss. Every link rattles with the cold, unyielding"),
      Text.darkGray("compromise of survival."),
      Text.empty(),
      Text.green("◆ Innate Trait: [Shear Resistance]"),
      Text.gray("  Grants passive temporary immunity to slashing and cutting lacerations."),
    ]
  );

  addLore(
    [
      "minecraft:iron_helmet",
      "minecraft:iron_chestplate",
      "minecraft:iron_leggings",
      "minecraft:iron_boots",
    ],
    [
      Text.empty(),
      Text.darkGray("Ars fabrilis. The rigid, unyielding embrace of the forge."),
      Text.darkGray("Tempered plate designed to redistribute a death blow into"),
      Text.darkGray("a dull bruise. It stands as an iron seawall between your"),
      Text.darkGray("flesh and the mud of the grave, demanding great strength"),
      Text.darkGray("while offering no mercy to the elements."),
      Text.empty(),
      Text.green("◆ Innate Trait: [Knight's Resolve]"),
      Text.gray("  Deflects stray arrows and massively reduces incoming slash, stagger, and knockback."),
    ]
  );

  addLore(
    [
      "minecraft:golden_helmet",
      "minecraft:golden_chestplate",
      "minecraft:golden_leggings",
      "minecraft:golden_boots",
    ],
    [
      Text.empty(),
      Text.darkGray("Splendor Regni. A fool's vanity wrought in sun-bright"),
      Text.darkGray("metal. Soft as lead and heavy as sin, these plates fold"),
      Text.darkGray("like parchment under a commoner's axe and boil under"),
      Text.darkGray("the desert sky. Yet, to the desperate, you gleam with"),
      Text.darkGray("the authority of a forgotten empire."),
      Text.empty(),
      Text.gold("◆ Innate Trait: [Ceremonial Majesty]"),
      Text.gray("  Grants Hero of the Village and exceptional Fortune (Luck II)."),
    ]
  );

  addLore(
    [
      "minecraft:diamond_helmet",
      "minecraft:diamond_chestplate",
      "minecraft:diamond_leggings",
      "minecraft:diamond_boots",
    ],
    [
      Text.empty(),
      Text.darkGray("Memento Mori. The ultimate apex of siege engineering."),
      Text.darkGray("A crystalline fortress that crowns you a god of the"),
      Text.darkGray("battlefield and a slave to your own weight. You are"),
      Text.darkGray("a walking, unmoving monolith, waiting for the world"),
      Text.darkGray("to break itself against your chest."),
      Text.empty(),
      Text.aqua("◆ Innate Trait: [Eternal Juggernaut]"),
      Text.gray("  Grants total kinetic shock deflection and major arrow"),
      Text.gray("  redirection at the cost of evasive mobility."),
    ]
  );

  // ---------- STATIC TAG WARNINGS
  // Tags MUST be prefixed with '#' to resolve properly via the KubeJS event bus.
  event.add('#aetasferrea:golden_tools', [
    Text.gold('Dulling:').italic(),
    Text.gray(' Damage decreases as durability drops.').italic()
  ]);

  event.add('#aetasferrea:stone_gear', [
    Text.darkGray('Serrated:').italic(),
    Text.gray(' +20% Damage vs Unarmored').italic(),
    Text.darkGray('Brittle:').italic(),
    Text.gray(' Takes double durability damage when striking armor.').italic()
  ]);

  // ---------- TAG VISIBILITY CONTROL
  // Hides all tags (#namespace:path) from tooltips unless ALT is held.
  event.addAdvanced(Ingredient.all, (item, advanced, text) => {
    if (!event.alt) {
      let hasTags = false;
      for (let i = 0; i < text.size(); i++) {
        let line = text.get(i).getString();
        if (line.includes("#")) {
          text.remove(i);
          i--;
          hasTags = true;
        }
      }
      if (hasTags) {
        text.add(ALT_HINT);
      }
    }
  });
});