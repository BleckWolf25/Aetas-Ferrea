/*
 * @file lso_api.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Legendary Survival Overhaul (LSO) API Wrapper
 *
 * @description BEHAVIOR:
 * - Provides a global accessible API for LSO body damage mechanics.
 * - Operates in the Server script context to ensure compatibility with other mechanics.
 * - Serves as the primary bridge for limb injury interactions across all scripts.
 *
 * @since 29/05/2026
 * @updated 30/05/2026
 */
(function() {
// ---------- IMPORTS & CONSTANTS
const $LSO_CapabilityUtil = Java.loadClass('sfiomn.legendarysurvivaloverhaul.util.CapabilityUtil');
const $LSO_BodyPart = Java.loadClass('sfiomn.legendarysurvivaloverhaul.api.bodydamage.BodyPartEnum');

// ---------- GLOBAL EXPORTS
global.LSO = {
    /**
     * Gets the current damage of a specific body part.
     * @param {Internal.Player} player - The target player.
     * @param {string} partName - 'head', 'chest', 'left_arm', 'right_arm', 'left_leg', 'right_leg', 'left_foot', 'right_foot'.
     * @returns {number} Damage value (0.0 means fully healthy).
     */
    getDamage: (player, partName) => {
        let cap = $LSO_CapabilityUtil.getBodyDamageCapability(player);
        return cap != null ? cap.getBodyPartDamage($LSO_BodyPart.valueOf(partName.toUpperCase())) : 0.0;
    },

    /**
     * Gets the health ratio of a specific body part.
     * @param {Internal.Player} player - The target player.
     * @param {string} partName - The body part string identifier.
     * @returns {number} Health ratio (1.0 is full health, 0.0 is broken).
     */
    getHealthRatio: (player, partName) => {
        let cap = $LSO_CapabilityUtil.getBodyDamageCapability(player);
        return cap != null ? cap.getBodyPartHealthRatio($LSO_BodyPart.valueOf(partName.toUpperCase())) : 1.0;
    },

    /**
     * Instantly sets the exact damage of a specific body part.
     * @param {Internal.Player} player - The target player.
     * @param {string} partName - The body part string identifier.
     * @param {number} damage - The specific damage value to enforce.
     */
    setDamage: (player, partName, damage) => {
        let cap = $LSO_CapabilityUtil.getBodyDamageCapability(player);
        if (cap != null) {
            cap.setBodyPartDamage($LSO_BodyPart.valueOf(partName.toUpperCase()), damage);
            cap.setManualDirty();
        }
    },

    /**
     * Heals a specific body part by a set amount.
     * @param {Internal.Player} player - The target player.
     * @param {string} partName - The body part string identifier.
     * @param {number} amount - The amount of health to restore.
     */
    heal: (player, partName, amount) => {
        let cap = $LSO_CapabilityUtil.getBodyDamageCapability(player);
        if (cap != null) {
            cap.heal($LSO_BodyPart.valueOf(partName.toUpperCase()), amount);
            cap.setManualDirty();
        }
    },

    /**
     * Hurts a specific body part by a set amount.
     * @param {Internal.Player} player - The target player.
     * @param {string} partName - The body part string identifier.
     * @param {number} amount - The amount of physical damage to deal.
     */
    hurt: (player, partName, amount) => {
        let cap = $LSO_CapabilityUtil.getBodyDamageCapability(player);
        if (cap != null) {
            cap.hurt($LSO_BodyPart.valueOf(partName.toUpperCase()), amount);
            cap.setManualDirty();
        }
    }
};
})();
