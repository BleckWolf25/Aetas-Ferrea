/*
 * @file world_day_one_grace_period.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - First-Join Survival Mercy
 *
 * @description BEHAVIOR:
 * - Grants new players a randomized temperature immunity effect on first join.
 * - Pauses the global daylight cycle to provide a 10-minute (600-second) grace
 *   period before hardcore mechanics scale up.
 * - Timer runs once per second (every 20 ticks) to minimize server load.
 *
 * @since 14/05/2026
 * @updated 07/06/2026
 */
(function () {
  // ---------- PLAYER JOIN GRACE
  PlayerEvents.loggedIn((event) => {
    const { player, server } = event;

    // 1. Individual Player Temperature Mercy (fires once per player, ever)
    if (!player.persistentData.contains("firstJoinGrace")) {
      const randomTicks = Math.floor(Math.random() * (6000 - 3600 + 1) + 3600);
      const minutes = Math.floor(randomTicks / 1200);
      player.potionEffects.add("legendarysurvivaloverhaul:temperature_immunity", randomTicks, 0, false, false);
      player.tell(Text.of(`§8[§cSystem§8] §6Your blood runs warm, shielding you from the bitter elements... for the next ${minutes} minutes.§r`));
      player.persistentData.putBoolean("firstJoinGrace", true);
    }

    // 2. Global World State Pause (fires once per world instance, ever)
    if (!server.persistentData.getBoolean("firstDayGraceTriggered")) {
      server.persistentData.putBoolean("firstDayGraceTriggered", true);
      server.runCommandSilent("time set 1000");
      server.runCommandSilent("gamerule doDaylightCycle false");
      server.tell(Text.of("§8[§cSystem§8] §7The world offers a fleeting mercy. The sun hangs unnaturally still in the sky...§r"));
      server.tell(Text.of("§8[§cSystem§8] §7You have §c10 minutes §7before the ancient horrors of the Iron Age awaken. Do not waste them.§r"));
      server.persistentData.putInt("gracePeriodSeconds", 0);
    }
  });

  // ---------- GLOBAL GRACE TIMER
  LevelEvents.tick((event) => {
    const { level } = event;
    if (level.dimension !== "minecraft:overworld") return;

    const server = Utils.server;
    // Fire exactly once per second
    if (server.tickCount % 20 !== 0) return;
    if (!server.persistentData.contains("gracePeriodSeconds")) return;

    let seconds = server.persistentData.getInt("gracePeriodSeconds");
    seconds++;
    server.persistentData.putInt("gracePeriodSeconds", seconds);

    // 5 minutes elapsed → 5 minutes remain
    if (seconds === 300) {
      server.tell(Text.of("§8[§cSystem§8] §c5 minutes remain... The air grows colder, and the shadows lengthen.§r"));
    }
    // 9 minutes elapsed → 1 minute remains
    else if (seconds === 540) {
      server.tell(Text.of("§8[§cSystem§8] §41 minute remains. The grace is spent. Seek shelter immediately.§r"));
    }
    // 10 minutes elapsed → grace period ends
    else if (seconds >= 600) {
      server.runCommandSilent("gamerule doDaylightCycle true");
      server.tell(Text.of("§8[§cSystem§8] §4The sun resumes its descent. Natura non contristatur. True survival begins now.§r"));
      server.persistentData.remove("gracePeriodSeconds");
    }
  });
})();