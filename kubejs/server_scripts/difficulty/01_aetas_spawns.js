// Priority: 90
(function() {
const $EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');

EntityEvents.spawned(event => {
    const { entity, level } = event;
    const days = global.aetas.getServerDays(level);
    const time = level.getDayTime() % 24000;
    const isNight = time >= 13000 && time <= 23000;

    // Day 0: Skeletons, Drowned, Vindicators are restricted. Day 1+: Skeletons, Vindicators unlocked.
    if (days == 0 && (entity.type == "minecraft:skeleton" || entity.type == "minecraft:vindicator")) {
        entity.kill();
        return;
    }
    
    // Drowned restricted until Day 5.
    if (days <= 4 && entity.type == "minecraft:drowned") {
        entity.kill();
        return;
    }

    if (!global.aetas.isHostileHumanoid(entity.type)) return;
    if (entity.tags.contains("aetas_spawn_parsed")) return;
    entity.addTag("aetas_spawn_parsed");

    // Mini-boss spawning logic
    // Night 4: Catena-Mail Vigil
    if (days == 4 && isNight && entity.type == "minecraft:skeleton" && Math.random() < 0.1 && !entity.tags.contains("vigil_checked")) {
        let vigils = level.getEntitiesWithin(entity.boundingBox.inflate(200)).filter(e => e.type == "minecraft:skeleton" && e.tags.contains("catena_vigil"));
        if (vigils.length == 0) {
            spawnVigil(entity);
            return;
        }
    }

    // Night 14: Defiled Castellan
    if (days == 14 && isNight && entity.type == "minecraft:husk" && Math.random() < 0.1 && !entity.tags.contains("castellan_checked")) {
        let castellans = level.getEntitiesWithin(entity.boundingBox.inflate(200)).filter(e => e.type == "minecraft:husk" && e.tags.contains("defiled_castellan"));
        if (castellans.length == 0) {
            spawnCastellan(entity);
            return;
        }
    }

    // Day 21+ recurrence
    if (days >= 21) {
        if ((days - 21) % 4 == 0 && isNight && Math.random() < 0.5) {
            if (entity.type == "minecraft:skeleton" && Math.random() < 0.5) {
                let vigils = level.getEntitiesWithin(entity.boundingBox.inflate(200)).filter(e => e.type == "minecraft:skeleton" && e.tags.contains("catena_vigil"));
                if (vigils.length == 0) {
                    spawnVigil(entity);
                    return;
                }
            } else if (entity.type == "minecraft:husk" && Math.random() < 0.5) {
                let castellans = level.getEntitiesWithin(entity.boundingBox.inflate(200)).filter(e => e.type == "minecraft:husk" && e.tags.contains("defiled_castellan"));
                if (castellans.length == 0) {
                    spawnCastellan(entity);
                    return;
                }
            }
        }
    }

    // Night 28+: Dead Iron Knight
    if (days >= 28) {
        if ((days == 28 && isNight) || (days >= 31 && (days - 31) % 4 == 0 && isNight)) {
            if (entity.type == "minecraft:husk" && Math.random() < 0.1) {
                let knights = level.getEntitiesWithin(entity.boundingBox.inflate(200)).filter(e => e.type == "minecraft:husk" && e.tags.contains("dead_iron_knight"));
                if (knights.length == 0) {
                    spawnKnight(entity, days >= 31);
                    return;
                }
            }
        }
    }
});

function spawnVigil(entity) {
    entity.addTag("vigil_checked");
    entity.addTag("catena_vigil");
    entity.customName = "The Catena-Mail Vigil";
    entity.glowing = true;
    entity.maxHealth = 60;
    entity.health = 60;
    entity.setItemSlot($EquipmentSlot.HEAD, Item.of('minecraft:chainmail_helmet').enchant('minecraft:binding_curse', 1));
    entity.setItemSlot($EquipmentSlot.CHEST, Item.of('minecraft:chainmail_chestplate').enchant('minecraft:binding_curse', 1));
    entity.setItemSlot($EquipmentSlot.LEGS, Item.of('minecraft:chainmail_leggings').enchant('minecraft:binding_curse', 1));
    entity.setItemSlot($EquipmentSlot.FEET, Item.of('minecraft:chainmail_boots').enchant('minecraft:binding_curse', 1));
    entity.setItemSlot($EquipmentSlot.MAINHAND, Item.of('minecraft:bow').enchant('minecraft:power', 2).withNBT({Damage: 192})); // Half durability
    entity.setDropChance($EquipmentSlot.HEAD, 0.0);
    entity.setDropChance($EquipmentSlot.CHEST, 0.0);
    entity.setDropChance($EquipmentSlot.LEGS, 0.0);
    entity.setDropChance($EquipmentSlot.FEET, 0.0);
    entity.setDropChance($EquipmentSlot.MAINHAND, 1.0);
}

function spawnCastellan(entity) {
    entity.addTag("castellan_checked");
    entity.addTag("defiled_castellan");
    entity.customName = "The Defiled Castellan";
    entity.maxHealth = 80;
    entity.health = 80;
    let attribute = entity.getAttribute("minecraft:generic.knockback_resistance");
    if (attribute) attribute.setBaseValue(0.5);
    entity.setItemSlot($EquipmentSlot.HEAD, Item.of('minecraft:iron_helmet').withNBT({Damage: 100}));
    entity.setItemSlot($EquipmentSlot.CHEST, Item.of('minecraft:iron_chestplate').withNBT({Damage: 100}));
    entity.setItemSlot($EquipmentSlot.LEGS, Item.of('minecraft:iron_leggings').withNBT({Damage: 100}));
    entity.setItemSlot($EquipmentSlot.FEET, Item.of('minecraft:iron_boots').withNBT({Damage: 100}));
    entity.setItemSlot($EquipmentSlot.MAINHAND, Item.of('spartanweaponry:iron_greatsword'));
    entity.setDropChance($EquipmentSlot.MAINHAND, 0.0);
}

function spawnKnight(entity, isEnchanted) {
    entity.addTag("iron_knight_checked");
    entity.addTag("dead_iron_knight");
    entity.customName = "The Dead Iron Knight";
    entity.maxHealth = 100;
    entity.health = 100;
    let attribute = entity.getAttribute("minecraft:generic.movement_speed");
    if (attribute) attribute.setBaseValue(attribute.getBaseValue() * 1.1);
    
    if (isEnchanted) {
        entity.setItemSlot($EquipmentSlot.HEAD, Item.of('minecraft:iron_helmet').enchant('minecraft:protection', 2));
        entity.setItemSlot($EquipmentSlot.CHEST, Item.of('minecraft:iron_chestplate').enchant('minecraft:protection', 2));
        entity.setItemSlot($EquipmentSlot.LEGS, Item.of('minecraft:iron_leggings').enchant('minecraft:protection', 2));
        entity.setItemSlot($EquipmentSlot.FEET, Item.of('minecraft:iron_boots').enchant('minecraft:protection', 2));
        entity.setItemSlot($EquipmentSlot.MAINHAND, Item.of('minecraft:iron_sword').enchant('minecraft:sharpness', 2));
    } else {
        entity.setItemSlot($EquipmentSlot.HEAD, Item.of('minecraft:iron_helmet'));
        entity.setItemSlot($EquipmentSlot.CHEST, Item.of('minecraft:iron_chestplate'));
        entity.setItemSlot($EquipmentSlot.LEGS, Item.of('minecraft:iron_leggings'));
        entity.setItemSlot($EquipmentSlot.FEET, Item.of('minecraft:iron_boots'));
        entity.setItemSlot($EquipmentSlot.MAINHAND, Item.of('minecraft:iron_sword'));
    }
    entity.setItemSlot($EquipmentSlot.OFFHAND, Item.of('minecraft:shield'));
    
    // Sapper squad
    for (let i = 0; i < 4; i++) {
        let sapper = entity.block.createEntity("minecraft:zombie");
        sapper.y += 1;
        sapper.setItemSlot($EquipmentSlot.HEAD, Item.of('minecraft:iron_helmet'));
        sapper.setItemSlot($EquipmentSlot.CHEST, Item.of('minecraft:iron_chestplate'));
        sapper.setItemSlot($EquipmentSlot.LEGS, Item.of('minecraft:iron_leggings'));
        sapper.setItemSlot($EquipmentSlot.FEET, Item.of('minecraft:iron_boots'));
        sapper.setItemSlot($EquipmentSlot.MAINHAND, Item.of('minecraft:iron_pickaxe'));
        sapper.spawn();
    }
}

// Handling specific mob abilities and conversion
EntityEvents.hurt(event => {
    const { entity, source, amount } = event;
    if (entity.type !== "minecraft:skeleton" && entity.type !== "minecraft:zombie" && entity.type !== "minecraft:husk" && !entity.isPlayer()) return;

    // Catena-Mail Vigil summon guards on hurt
    if (entity.tags.contains("catena_vigil") && !entity.tags.contains("vigil_triggered")) {
        entity.addTag("vigil_triggered");
        for (let i = 0; i < 5; i++) {
            let guard = entity.block.createEntity("minecraft:skeleton");
            guard.y += 1;
            guard.maxHealth = 6;
            guard.health = 6;
            guard.addTag("vigil_guard");
            guard.spawn();
        }
    }
    
    // Defiled Castellan attack effect
    if (source.actual && source.actual.tags.contains("defiled_castellan") && entity.isPlayer()) {
        entity.potionEffects.add("minecraft:mining_fatigue", 200, 2); // 10 seconds, tier 3 (0-indexed = 2)
        entity.potionEffects.add("minecraft:weakness", 200, 1);
        
        // Horde Call: alert zombies within 48 blocks
        let zombies = entity.level.getEntitiesWithin(entity.boundingBox.inflate(48)).filter(z => z.type == "minecraft:zombie");
        zombies.forEach(z => {
            z.setTarget(entity);
        });
    }

    // Dead Iron Knight explosive munitions
    if (source.actual && source.actual.tags.contains("dead_iron_knight") && entity.isPlayer()) {
        if (Math.random() < 0.2) {
            // Primitive explosive logic
            let tnt = entity.block.createEntity("minecraft:tnt");
            tnt.y += 1;
            tnt.spawn();
        }
    }
});

EntityEvents.death(event => {
    const { entity, level } = event;
    if (!global.aetas.isHostileHumanoid(entity.type)) return;

    if (entity.tags.contains("catena_vigil")) {
        let players = level.players.length;
        if (players == 0) players = 1;
        entity.block.popItem(Item.of('minecraft:cooked_beef', 8 * players));
        
        let guards = level.getEntitiesWithin(entity.boundingBox.inflate(64)).filter(g => g.type == "minecraft:skeleton");
        guards.forEach(g => {
            if (g.tags.contains("vigil_guard") && Math.random() < 0.4) {
                g.kill();
            }
        });
    }
    
    if (entity.tags.contains("defiled_castellan")) {
        entity.block.popItem(Item.of('minecraft:golden_apple', 4));
    }
    
    if (entity.tags.contains("dead_iron_knight")) {
        entity.block.popItem(Item.of('minecraft:gunpowder', Math.floor(Math.random() * 5) + 4));
        let blueprint = Item.of('minecraft:paper').withName("Sapper's Blueprint");
        entity.block.popItem(blueprint);
    }
});
})();