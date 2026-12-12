/*
 * @file master_entity.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Entity Attribute Modifier
 * 
 * @description 
 * Manages physical properties (Size, Health, Speed) if needed.
 *
 * @since 20/05/2026
 * @updated 24/06/2026
 */
(function () {
  // ---------- CONFIGURATION
  // Define target scales and speed multipliers. 
  // Speed multipliers are applied to the mob's base movement speed.
  const MOB_MODS = {
    "minecraft:wolf": { scale: 1.5 },
    "minecraft:silverfish": { scale: 0.15, speedMult: 0.8 }, // 20% slower
    "minecraft:bee": { scale: 0.2 },
    "minecraft:cat": { speedMult: 1.5 } // 50% faster
  };

  // ---------- LOGIC HANDLER
  function stats(entity, server) {
    if (!entity.isAlive() || entity.tags.contains("aetas_initialized")) return;

    let type = entity.type;
    let config = MOB_MODS[type];
    
    // If it's not in the config, ignore it
    if (!config) return;

    entity.addTag("aetas_initialized");
    let uuid = entity.uuid.toString();

    // 1. Apply Pehkui Scale
    if (config && config.scale) {
      server.runCommandSilent(`scale set ${config.scale} ${uuid}`);
    }

    // 2. Apply Speed Modifications
    if (config && config.speedMult) {
      // Get base speed and multiply it
      server.runCommandSilent(`attribute ${uuid} minecraft:generic.movement_speed modifier add aetas_speed ${config.speedMult - 1} multiply_base`);
    }
  }

  // ---------- 1. INITIALIZATION HOOK (ON SPAWN)
  EntityEvents.spawned((event) => {
    const { entity, server } = event;
    // Schedule 1 tick later to ensure NBT and native attributes are fully loaded
    server.scheduleInTicks(1, () => {
      stats(entity, server);
    });
  });


})();