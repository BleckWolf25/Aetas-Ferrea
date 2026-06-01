// Priority: 70
(function() {
const $AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
const $UUID = Java.loadClass('java.util.UUID');
const DIFF_HEALTH_UUID = $UUID.fromString("b9104052-dcfa-4e7a-9a03-7cb7d103df12");
const DIFF_SPEED_UUID = $UUID.fromString("c2215163-edfb-5f8b-ab14-8dc8e214e023");

EntityEvents.spawned(event => {
    const { entity, level } = event;
    if (!global.aetas.isHostileHumanoid(entity.type)) return;
    const days = global.aetas.getServerDays(level);
    
    if (entity.tags.contains("aetas_stats_parsed")) return;
    entity.addTag("aetas_stats_parsed");

    // Ignore mini bosses
    if (entity.tags.contains("catena_vigil") || entity.tags.contains("defiled_castellan") || entity.tags.contains("dead_iron_knight")) return;

    const aiData = entity.persistentData;
    
    // Day 0-3
    if (days <= 3) {
        aiData.putBoolean("enhancedai:mobs/shielding/has_shield_been_given", true);
        aiData.putShort("enhancedai:mobs/throwing_web/web_thrower", 0);
        aiData.putShort("enhancedai:mobs/climbing/can_climb_walls", 0);
        aiData.putShort("enhancedai:mobs/miner_mobs/miner", 0);
        aiData.putShort("enhancedai:mobs/parkour/can_parkour", 0);
        aiData.putDouble("enhancedai:mobs/targeting/max_visited_nodes_multiplier", 1.0);
    } 
    // Days 4-10
    else if (days >= 4 && days <= 10) {
        aiData.putShort("enhancedai:mobs/throwing_web/web_thrower", 0);
        aiData.putShort("enhancedai:mobs/miner_mobs/miner", 0);
        if (Math.random() > 0.15) {
            aiData.putBoolean("enhancedai:mobs/shielding/has_shield_been_given", true);
        }
        applyBuff(entity, "minecraft:generic.max_health", DIFF_HEALTH_UUID, "AF_Health_Tier2", 4.0, "addition");
    }
    // Days 11-20
    else if (days >= 11 && days <= 20) {
        if (Math.random() > 0.3) {
            aiData.putBoolean("enhancedai:mobs/shielding/has_shield_been_given", true);
        }
        applyBuff(entity, "minecraft:generic.max_health", DIFF_HEALTH_UUID, "AF_Health_Tier3", 10.0, "addition");
        applyBuff(entity, "minecraft:generic.movement_speed", DIFF_SPEED_UUID, "AF_Speed_Tier3", 0.05, "multiply_base");
    }
    // Days 21+
    else if (days >= 21) {
        applyBuff(entity, "minecraft:generic.max_health", DIFF_HEALTH_UUID, "AF_Health_Tier4", 15.0, "addition");
        applyBuff(entity, "minecraft:generic.movement_speed", DIFF_SPEED_UUID, "AF_Speed_Tier4", 0.12, "multiply_base");
    }
});

function applyBuff(entity, attrId, uuid, name, value, op) {
    const attribute = entity.getAttribute(attrId);
    if (attribute) {
        attribute.removeModifier(uuid);
        const modifier = new $AttributeModifier(uuid, name, value, op);
        attribute.addPermanentModifier(modifier);
        if (attrId === "minecraft:generic.max_health") {
            entity.health = entity.maxHealth;
        }
    }
}
})();