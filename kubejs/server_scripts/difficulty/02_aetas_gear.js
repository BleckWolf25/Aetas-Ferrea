// Priority: 80
(function () {
    const $EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');

    EntityEvents.spawned(event => {
        const { entity, level } = event;
        if (!global.aetas.isHostileHumanoid(entity.type)) return;
        const days = global.aetas.getServerDays(level);

        if (entity.tags.contains("aetas_gear_parsed")) return;
        entity.addTag("aetas_gear_parsed");

        // Ignore mini bosses from having their gear stripped
        if (entity.tags.contains("catena_vigil") || entity.tags.contains("defiled_castellan") || entity.tags.contains("dead_iron_knight")) return;

        // Day 0-3: Empty hands and zero armor (except Skeleton bows)
        if (days <= 3) {
            entity.setItemSlot($EquipmentSlot.HEAD, Item.of('minecraft:air'));
            entity.setItemSlot($EquipmentSlot.CHEST, Item.of('minecraft:air'));
            entity.setItemSlot($EquipmentSlot.LEGS, Item.of('minecraft:air'));
            entity.setItemSlot($EquipmentSlot.FEET, Item.of('minecraft:air'));
            entity.setItemSlot($EquipmentSlot.OFFHAND, Item.of('minecraft:air'));

            if (entity.type === "minecraft:skeleton" && days >= 1) {
                entity.setItemSlot($EquipmentSlot.MAINHAND, Item.of('minecraft:bow'));
            } else {
                entity.setItemSlot($EquipmentSlot.MAINHAND, Item.of('minecraft:air'));
            }
            return;
        }

        // Days 4-10
        if (days >= 4 && days <= 10) {
            entity.setItemSlot($EquipmentSlot.HEAD, Item.of('minecraft:air'));
            entity.setItemSlot($EquipmentSlot.CHEST, Item.of('minecraft:air'));
            entity.setItemSlot($EquipmentSlot.LEGS, Item.of('minecraft:air'));
            entity.setItemSlot($EquipmentSlot.FEET, Item.of('minecraft:air'));

            if (days >= 6 && entity.type === "minecraft:zombie" && Math.random() < 0.15) {
                entity.setItemSlot($EquipmentSlot.OFFHAND, Item.of('minecraft:shield'));
            }

            if (days >= 6 && entity.type === "minecraft:skeleton") {
                let bow = Item.of('minecraft:bow');
                if (Math.random() < 0.3) {
                    if (Math.random() < 0.5) bow.enchant('minecraft:power', 1);
                    else bow.enchant('minecraft:punch', 1);
                }
                entity.setItemSlot($EquipmentSlot.MAINHAND, bow);
            }

            if (days >= 7 && entity.type === "minecraft:zombie" && Math.random() < 0.2) {
                let tools = ['minecraft:stone_pickaxe', 'minecraft:stone_shovel', 'spartanweaponry:stone_halberd'];
                let tool = tools[Math.floor(Math.random() * tools.length)];
                entity.setItemSlot($EquipmentSlot.MAINHAND, Item.of(tool));
                entity.setDropChance($EquipmentSlot.MAINHAND, 0.05);
            }
        }

        // Days 11-20
        if (days >= 11) {
            // Day 11: Scout variant
            if (entity.type === "minecraft:zombie" && Math.random() < 0.1) {
                entity.setItemSlot($EquipmentSlot.HEAD, Item.of('minecraft:leather_helmet'));
                entity.setItemSlot($EquipmentSlot.CHEST, Item.of('minecraft:leather_chestplate'));
                entity.setItemSlot($EquipmentSlot.LEGS, Item.of('minecraft:leather_leggings'));
                entity.setItemSlot($EquipmentSlot.FEET, Item.of('minecraft:leather_boots'));
                entity.addTag("scout_variant");
            } else if (Math.random() < 0.4) {
                // Mismatched armor
                let mats = ['minecraft:leather', 'minecraft:iron'];
                if (days >= 15) mats.push('minecraft:chainmail');

                let parts = [
                    { slot: $EquipmentSlot.HEAD, suffix: '_helmet' },
                    { slot: $EquipmentSlot.CHEST, suffix: '_chestplate' },
                    { slot: $EquipmentSlot.LEGS, suffix: '_leggings' },
                    { slot: $EquipmentSlot.FEET, suffix: '_boots' }
                ];

                parts.forEach(part => {
                    if (Math.random() < 0.3) {
                        let mat = mats[Math.floor(Math.random() * mats.length)];
                        entity.setItemSlot(part.slot, Item.of(mat + part.suffix));
                    }
                });
            }

            if (days >= 15 && entity.type === "minecraft:skeleton" && Math.random() < 0.2) {
                entity.setItemSlot($EquipmentSlot.OFFHAND, Item.of('minecraft:tipped_arrow', '{Potion:"minecraft:slowness"}'));
            }
        }

        // Day 31+ Vanguard Spawn
        if (days >= 31 && entity.type === "minecraft:zombie" && Math.random() < 0.05) {
            entity.setItemSlot($EquipmentSlot.HEAD, Item.of('minecraft:diamond_helmet'));
            entity.setItemSlot($EquipmentSlot.CHEST, Item.of('minecraft:diamond_chestplate'));
            entity.setItemSlot($EquipmentSlot.LEGS, Item.of('minecraft:diamond_leggings'));
            entity.setItemSlot($EquipmentSlot.FEET, Item.of('minecraft:diamond_boots'));
            entity.setItemSlot($EquipmentSlot.MAINHAND, Item.of('spartanweaponry:diamond_greatsword'));
            entity.setItemSlot($EquipmentSlot.OFFHAND, Item.of('minecraft:shield'));
        }
    });
})();