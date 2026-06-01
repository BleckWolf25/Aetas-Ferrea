/*
 * @file tool_validation.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Environmental Tool Validation
 *
 * @description BEHAVIOR:
 * - Exposes a globally accessible validation method for block-breaking mechanics.
 * - Strictly enforces correct tool usage (Axes/Knives for Logs, Pickaxes for Stone).
 * - Bypasses KubeJS logic for non-targeted blocks, allowing the native game engine to take over immediately.
 *
 * @since 30/05/2026
 * @updated 30/05/2026
 */
(function() {
// ---------- GLOBAL EXPORTS
/**
 * Evaluates whether the held item is correct for the targeted block state.
 * @param {Internal.BlockContainerJS} block - The targeted block being mined.
 * @param {Internal.ItemStack} item - The item held in the player's main hand.
 * @returns {Object} Validation result containing boolean flags {isValid, isKnifeChop}.
 */
global.validateToolContext = (block, item) => {
    const isLog = block.hasTag("minecraft:logs");
    const isStone = block.hasTag("minecraft:mineable/pickaxe");

    // Early return: Yield to vanilla engine for unmanaged blocks
    if (!isLog && !isStone) {
        return { isValid: true, isKnifeChop: false };
    }

    // ---------- Log Validation
    if (isLog) {
        const hasAxe = item.hasTag("forge:tools/axes") || item.hasTag("minecraft:axes") || item.id.includes("axe");
        const hasKnife = item.hasTag("forge:tools/knives") || item.hasTag("farmersdelight:tools/knives") || item.id.includes("knife");

        if (hasKnife) return { isValid: true, isKnifeChop: true };
        if (hasAxe) return { isValid: true, isKnifeChop: false };

        return { isValid: false, isKnifeChop: false };
    }

    // ---------- Stone Validation
    if (isStone) {
        const hasPickaxe = item.hasTag("forge:tools/pickaxes") || item.hasTag("minecraft:pickaxes") || item.id.includes("pickaxe");
        if (hasPickaxe) return { isValid: true, isKnifeChop: false };

        return { isValid: false, isKnifeChop: false };
    }

    return { isValid: true, isKnifeChop: false };
};
})();