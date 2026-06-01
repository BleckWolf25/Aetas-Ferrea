/*
 * @file minecolonies_penalties.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Sovereign Penalty System
 *
 * @description BEHAVIOR:
 * - Listens for MineColonies citizen deaths.
 * - Triggers a "Colony in Mourning" state for 24 in-game hours.
 * - Reduces colony efficiency (Work Speed) during mourning.
 * - Forces manual recruitment via "Contract of the Dead".
 *
 * @since 01/06/2026
 */

// ---------- CONSTANTS
const MOURNING_DURATION = 24000; // 1 Full Minecraft Day (Ticks)

// ---------- CITIZEN DEATH HANDLING
EntityEvents.death('minecolonies:citizen', (event) => {
  const { server, entity } = event;
  
  // Set the mourning timer in server persistent data
  let currentTick = server.tickCount;
  server.persistentData.putLong("mourningUntil", currentTick + MOURNING_DURATION);
  
  // Notify all players
  server.tell(Text.of("§8[§cColony§8] §4A citizen has fallen! The sovereign blood is spilled.§r"));
  server.tell(Text.of("§8[§cColony§8] §7The colony enters a period of deep mourning. Work speed is severely diminished.§r"));
  
  // Visual feedback: Strike lightning (silent) at the death location
  server.runCommandSilent(`execute at ${entity.uuid} run summon minecraft:lightning_bolt ~ ~ ~ {EntityData:{Silent:1b}}`);
});

// ---------- MOURNING EFFECTS
LevelEvents.tick((event) => {
  const { server, level } = event;
  if (level.dimension !== "minecraft:overworld") return;
  
  // Run once every 100 ticks (5 seconds) to maintain performance
  if (server.tickCount % 100 !== 0) return;
  
  let mourningUntil = server.persistentData.getLong("mourningUntil");
  if (server.tickCount < mourningUntil) {
    // Apply Mining Fatigue to all citizens to simulate reduced work speed
    level.getEntities().filter(e => e.type === 'minecolonies:citizen').forEach(citizen => {
      // Mining Fatigue IV significantly slows down any interaction/swing
      citizen.potionEffects.add("minecraft:mining_fatigue", 120, 3, false, false);
    });
  }
});

// ---------- RECIPE: CONTRACT OF THE DEAD
ServerEvents.recipes(event => {
  event.shaped('kubejs:contract_of_the_dead', [
    'SIS',
    'GPG',
    'SIS'
  ], {
    S: 'minecraft:soul_sand',
    I: 'minecraft:iron_ingot',
    G: 'minecraft:gold_ingot',
    P: 'minecraft:paper'
  }).id('aetas:mechanics/contract_of_the_dead');
});
