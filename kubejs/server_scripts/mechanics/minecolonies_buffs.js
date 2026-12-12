/*
 * @file minecolonies_buffs.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - MineColonies NPC Scaling
 *
 * @description BEHAVIOR:
 * - Buffs MineColonies citizens to survive "Enhanced AI" and "Zombie Awareness".
 * - Increases base health, armor, and knockback resistance.
 * - Ensures guards are resilient enough to defend the colony by day 4.
 *
 * @since 01/06/2026
 * @updated 07/06/2026
 */
(function () {
    // ---------- UTILS
    const $AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
    const $UUID = Java.loadClass('java.util.UUID');

    // Unique UUIDs for MineColonies buffs
    const COLONY_HEALTH_UUID = $UUID.fromString("d3315163-edfb-5f8b-ab14-8dc8e214e024");
    const COLONY_ARMOR_UUID = $UUID.fromString("e4415163-edfb-5f8b-ab14-8dc8e214e025");
    const COLONY_KBR_UUID = $UUID.fromString("f5515163-edfb-5f8b-ab14-8dc8e214e026");

    /**
     * Helper to apply permanent attribute modifiers.
     */
    function applyColonyBuff(entity, attrId, uuid, name, value, op) {
        const attribute = entity.getAttribute(attrId);
        if (attribute) {
            attribute.removeModifier(uuid);
            const modifier = new $AttributeModifier(uuid, name, value, op);
            attribute.addPermanentModifier(modifier);
        }
    }

    // ---------- MAIN
    EntityEvents.spawned('minecolonies:citizen', event => {
        const { entity } = event;

        // Tag to prevent double parsing
        if (entity.tags.contains("aetas_citizen_buffed")) return;
        entity.addTag("aetas_citizen_buffed");

        // ---------- BASE CITIZEN BUFFS (Civilian Resilience)
        // Citizens need enough health to not be 2-shot by "Enhanced" zombies.
        // +20 Health (Total 40)
        applyColonyBuff(entity, "minecraft:generic.max_health", COLONY_HEALTH_UUID, "Aetas_Colony_Health", 20.0, "addition");

        // +4 Base Armor (Natural toughness/thick clothing)
        applyColonyBuff(entity, "minecraft:generic.armor", COLONY_ARMOR_UUID, "Aetas_Colony_Armor", 4.0, "addition");

        // +0.5 Knockback Resistance (To prevent being pushed around easily)
        applyColonyBuff(entity, "minecraft:generic.knockback_resistance", COLONY_KBR_UUID, "Aetas_Colony_KBR", 0.5, "addition");

        // Heal to full after max health change
        entity.health = entity.maxHealth;
    });
})();
