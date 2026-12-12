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
 * @updated 07/06/2026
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
    // Apply Mining Fatigue IV to all citizens to significantly slow their work/interaction speed
    // This does NOT affect movement speed.
    level.getEntities().filter(e => e.type === 'minecolonies:citizen').forEach(citizen => {
      citizen.potionEffects.add("minecraft:mining_fatigue", 150, 3, false, false);
    });
  }
});

// ---------- CONTRACT OF THE DEAD: USAGE
ItemEvents.rightClicked(event => {
  const { player, server, item } = event;
  if (item.id !== 'kubejs:contract_of_the_dead') return;

  let mourningUntil = server.persistentData.getLong("mourningUntil");
  if (server.tickCount < mourningUntil) {
    // Clear mourning
    server.persistentData.putLong("mourningUntil", 0);
    item.count--;

    player.tell(Text.of("§8[§cColony§8] §6The Contract is signed in blood. The mourning period has ended early.§r"));
    server.tell(Text.of(`§8[§cColony§8] §7${player.name.string} has restored the sovereign order. Normal operations resume.§r`));

    // Sound effect
    server.runCommandSilent(`execute at ${player.uuid} run playsound minecraft:item.totem.use ambient @a ~ ~ ~ 1 0.5`);
  } else {
    player.tell(Text.of("§8[§cColony§8] §7The colony is not currently in mourning. Save this for a time of loss.§r"));
  }
});

// ---------- RECIPE: CONTRACT OF THE DEAD
ServerEvents.recipes(event => {
  if (Item.exists('kubejs:contract_of_the_dead')) {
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
  }
});
