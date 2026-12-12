/*
 * @file minecolonies_items.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - MineColonies Integration Items
 *
 * @description REGISTRY:
 * - Registers the "Contract of the Dead" item.
 * - Used as a high-cost component for citizen recruitment to enforce Sovereign Penalty.
 *
 * @since 01/06/2026
 * @updated 07/06/2026
 */
// ---------- MOD NAME OVERRIDE
Platform.mods.kubejs.name = 'Aetas Ferrea Mod';

// ---------- ITEM REGISTRY
StartupEvents.registry('item', event => {
  event.create('kubejs:contract_of_the_dead')
    .displayName('Contract of the Dead')
    .unstackable()
    .tooltip('§7A heavy scroll bound in blood. Required to restore the sovereign ranks of a fallen colony.§r')
    .glow(true);
});
