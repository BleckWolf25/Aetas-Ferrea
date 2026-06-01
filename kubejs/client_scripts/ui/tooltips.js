/*
 * @file tooltips.js
 *
 * @version 1.4.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Unified Item Tooltip System
 *
 * @description BEHAVIOR:
 * - Centralizes all custom tooltip logic into a single event listener to minimize overhead.
 * - Attributes (Attack Damage, Attack Speed, Range, etc) are ALWAYS visible as TOTAL values.
 * - Custom Lore & Innate Traits are HIDDEN by default, revealed only when [Shift] is held.
 * - Tags (#namespace:id) are HIDDEN by default, revealed only when [Alt] is held.
 * - Appends static mechanic warnings (Serrated, Brittle) directly to gear tags.
 * - Evaluates Real-Time Dynamic Renderers (e.g., Golden Dulling) client-side.
 *
 * @since 20/05/2026
 * @updated 31/05/2026
 */
// ---------- CACHED UI COMPONENTS
const SHIFT_HINT = Text.of("§7▶ Hold §e[Shift]§7 for Lore & Traits");
const ALT_HINT = Text.of("§7▶ Hold §6[Alt]§7 for Tags").italic();

// ---------- MAIN EVENT LISTENER
ItemEvents.tooltip((event) => {
  /**
   * Safely calculates the total attribute value for an item in the MAINHAND slot.
   * Resolves the TypeError: getAttributeValue is not a function.
   */
  const getAttributeValue = (item, attrId) => {
    let total = 0;
    // Vanilla base values for a player
    if (attrId === 'minecraft:generic.attack_damage') total = 1.0;
    if (attrId === 'minecraft:generic.attack_speed') total = 4.0;
    if (attrId === 'minecraft:generic.movement_speed') total = 0.1;

    const $EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');
    // In KubeJS 6, we can access registries via 'global' or 'Platform' in some versions, 
    // but the most reliable way for tooltips is to check the item's own attribute map.
    
    const modifiersMap = item.getAttributeModifiers($EquipmentSlot.MAINHAND);
    
    // We need to iterate over the multimap to find modifiers for our attribute
    const entries = modifiersMap.entries();
    entries.forEach(entry => {
        let attr = entry.getKey();
        let mod = entry.getValue();
        
        // Match attribute ID
        if (attr.getDescriptionId() === attrId || attr.toString().contains(attrId)) {
            if (mod.operation.name() === 'ADDITION') total += mod.amount;
        }
    });

    let baseTotal = total;
    entries.forEach(entry => {
        let attr = entry.getKey();
        let mod = entry.getValue();
        if (attr.getDescriptionId() === attrId || attr.toString().contains(attrId)) {
            if (mod.operation.name() === 'MULTIPLY_BASE') total += baseTotal * mod.amount;
        }
    });

    entries.forEach(entry => {
        let attr = entry.getKey();
        let mod = entry.getValue();
        if (attr.getDescriptionId() === attrId || attr.toString().contains(attrId)) {
            if (mod.operation.name() === 'MULTIPLY_TOTAL') total *= (1.0 + mod.amount);
        }
    });

    return total;
  };

  // ==========================================
  // 1. DYNAMIC LORE & TRAIT SYSTEM
  // ==========================================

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

  // ==========================================
  // 2. STATIC TAG WARNINGS
  // ==========================================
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

  // ==========================================
  // 3. DYNAMIC UI RENDERERS
  // ==========================================
  // Real-Time Gold Dulling Tracker.
  // Calculates exact damage penalty based on current durability every frame.

  const VALID_TOOL_SUFFIXES = [
    'sword', 'knife', 'dagger', 'longsword', 'katana', 'saber',
    'rapier', 'greatsword', 'club', 'mace', 'hammer', 'warhammer',
    'battleaxe', 'flanged_mace', 'glaive', 'halberd', 'pike', 'lance',
    'spear', 'staff', 'caestus', 'quarterstaff', 'scythe', 'pickaxe',
    'axe', 'shovel', 'hoe'
  ];

  event.addAdvanced(/.*/, (item, advanced, text) => {
    // Is it a damageable gold item?
    if (item.isEmpty() || !item.id.includes("gold") || item.maxDamage <= 0) return;

    // Is it a recognized weapon/tool?
    const isTool = VALID_TOOL_SUFFIXES.some(suffix => item.id.includes(suffix));
    if (!isTool) return;

    const maxDurability = item.maxDamage;
    const currentDamage = item.damageValue;

    // Mathematical degradation mirroring server-side combat logic
    let durabilityPercent = Math.max(0.0, 1.0 - (currentDamage / maxDurability));
    let damageMultiplier = 0.1 + (durabilityPercent * 0.9);

    if (damageMultiplier < 1.0) {
        text.add(Text.gold(`◆ Dulling Penalty: -${((1.0 - damageMultiplier) * 100).toFixed(1)}% Damage`).italic());
    }
  });

  // ==========================================
  // 4. ATTRIBUTE TOOLTIP CLEANUP & UNIFICATION
  // ==========================================
  // Removes redundant modifiers and displays unified, calculated totals in vanilla style.

  event.addAdvanced(/.*/, (item, advanced, text) => {
    if (item.isEmpty()) return;

    // Retrieve calculated totals from the item stack (This includes all base + flat + mult modifiers)
    const attackDamage = getAttributeValue(item, 'minecraft:generic.attack_damage');
    const attackSpeed = getAttributeValue(item, 'minecraft:generic.attack_speed');
    const attackRangeAdd = getAttributeValue(item, 'reach-entity-attributes:attack_range');
    const attackKnockback = getAttributeValue(item, 'minecraft:generic.attack_knockback');
    const movementSpeedAdd = getAttributeValue(item, 'minecraft:generic.movement_speed');

    // Skip items that have no significant combat attributes (e.g., blocks, seeds)
    if (attackDamage <= 1.0 && attackSpeed >= 4.0 && attackRangeAdd === 0 && movementSpeedAdd === 0.1) return;

    // 1. Identify and purge all existing attribute/modifier lines
    // Aggressive pattern to catch modded relative values (+10% etc)
    const ATTRIBUTE_KEYWORDS = [
      "Attack Damage", "Attack Speed", "Attack Range", 
      "Knockback", "Main Hand", "Off Hand", "Vanilla",
      "Reach", "speed", "Damage", "Speed", "Movement Speed"
    ];

    for (let i = 0; i < text.size(); i++) {
      let line = text.get(i).getString();
      
      // Keep Lore, Shift hints, and Dulling trackers
      if (line.includes("Hold [Shift]") || line.includes("Innate Trait") || line.includes("Dulling Penalty") || line.includes("Hold [Alt]")) continue;

      // Match lines with keywords and specific modifier characters (+, -, %) or digits
      const isAttributeLine = ATTRIBUTE_KEYWORDS.some(k => line.includes(k)) && 
                              (/[\d]/.test(line) || line.includes("+") || line.includes("-") || line.includes("%"));

      if (isAttributeLine) {
        text.remove(i);
        i--;
      }
    }

    // 2. Append the Unified Vanilla-Style Tooltip
    text.add(Text.gray("When in Main Hand:"));
    
    // Damage
    text.add(Text.darkGreen(` ${attackDamage.toFixed(1).replace('.0', '')} Attack Damage`));
    
    // Speed
    text.add(Text.darkGreen(` ${attackSpeed.toFixed(2).replace('.00', '')} Attack Speed`));

    // Range (Base reach is 3.0)
    if (attackRangeAdd !== 0) {
      text.add(Text.darkGreen(` ${(3.0 + attackRangeAdd).toFixed(1).replace('.0', '')} Attack Range`));
    }

    // Movement Speed (Shown as % because that's the only one that makes sense for move speed)
    if (movementSpeedAdd !== 0.1) { // 0.1 is base speed
        const movePenalty = (movementSpeedAdd - 0.1) * 1000; // Simplified scale
        if (movePenalty !== 0) {
            text.add(Text.darkGreen(` ${movePenalty > 0 ? '+' : ''}${movePenalty.toFixed(0)}% Movement Speed`));
        }
    }

    // Knockback
    if (attackKnockback > 0) {
      text.add(Text.darkGreen(` ${attackKnockback.toFixed(1).replace('.0', '')} Knockback`));
    }
  });

  // ==========================================
  // 5. TAG VISIBILITY CONTROL
  // ==========================================
  // Hides all tags (#namespace:path) from tooltips unless ALT is held.

  event.addAdvanced(/.*/, (item, advanced, text) => {
    if (!event.alt) {
      let hasTags = false;
      for (let i = 0; i < text.size(); i++) {
        let line = text.get(i).getString();
        // Identify tags (usually start with # or contain a colon preceded by #)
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