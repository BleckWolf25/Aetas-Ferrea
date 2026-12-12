/*
 * @file interactive_fletching.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Interactive Fletching Progression
 *
 * @description BEHAVIOR:
 * - Converts the static vanilla fletching table into an interactive multi-stage crafting station.
 * - Bypasses the lack of a vanilla BlockEntity by securely storing state data via coordinate keys in level memory.
 * - Stages: Flint -> Stick -> Feather -> String = 4 Arrows.
 * - Mid-craft breaking or sneak-clicking safely refunds inserted materials to prevent data/item loss.
 *
 * @since 29/05/2026
 * @updated 07/06/2026
 */
(function () {
  // ---------- UTILS
  /**
   * Generates a unique string key based on block coordinates to store data in the level.
   */
  const getPosKey = (block) => `fletch_${block.x}_${block.y}_${block.z}`;

  /**
   * Drops the currently invested materials back into the world.
   */
  function refundItems(block, progress) {
    const stageIds = ["minecraft:flint", "minecraft:stick", "minecraft:feather", "minecraft:string"];
    for (let i = 0; i < progress; i++) {
      block.popItem(stageIds[i]);
    }
  }

  // ---------- MAIN
  BlockEvents.rightClicked("minecraft:fletching_table", (event) => {
    const { player, item, hand, block, level } = event;
    if (hand !== "main_hand" || player.isCreative()) return;

    const key = getPosKey(block);
    let progress = level.persistentData.getInt(key) || 0;

    // 1. Reset & Refund (Sneak + Empty Hand)
    if (player.isCrouching() && item.isEmpty()) {
      if (progress > 0) {
        refundItems(block, progress);
        level.persistentData.remove(key);

        player.statusMessage = "§6Fletching progress cleared.";
        level.playSound(null, block.x, block.y, block.z, "minecraft:block.wood.break", "blocks", 1.0, 1.2);
        event.success();
      }
      return;
    }

    // Define the required sequence and immersive feedback
    const stages = [
      { id: "minecraft:flint", msg: "§7You place the sharp flint head on the table...", sound: "minecraft:block.stone.place" },
      { id: "minecraft:stick", msg: "§7You align the wooden shaft...", sound: "minecraft:block.wood.place" },
      { id: "minecraft:feather", msg: "§7You attach the fletching...", sound: "minecraft:entity.parrot.fly" },
      { id: "minecraft:string", msg: "§7You bind it all together with string.", sound: "minecraft:block.wool.place" },
    ];

    // 2. Progression Sequence
    if (progress < 4 && item.id === stages[progress].id) {
      player.statusMessage = stages[progress].msg;
      level.playSound(null, block.x, block.y, block.z, stages[progress].sound, "blocks", 1.0, 1.0);

      item.count--;
      progress++;

      // Completion State
      if (progress >= 4) {
        level.persistentData.remove(key); // Clear memory
        block.popItem("4x minecraft:arrow");

        level.playSound(null, block.x, block.y, block.z, "minecraft:entity.villager.work_fletcher", "blocks", 1.0, 1.0);
        level.playSound(null, block.x, block.y, block.z, "minecraft:entity.arrow.shoot", "blocks", 0.5, 1.5);
        level.spawnParticles("minecraft:crit", true, block.x + 0.5, block.y + 1.0, block.z + 0.5, 0.2, 0.1, 0.2, 5, 0.05);

        player.tell("§aYou have crafted 4 Arrows.");
      }
      // Incremental State
      else {
        level.persistentData.putInt(key, progress);
        level.spawnParticles("minecraft:composter", true, block.x + 0.5, block.y + 1.0, block.z + 0.5, 0.2, 0.1, 0.2, 3, 0.05);
      }

      event.success();
    }
    // 3. Error Handling (Wrong Item)
    else {
      if (progress > 0 && progress < 4 && !item.isEmpty()) {
        const needed = stages[progress].id.split(":")[1].replace("_", " ");
        player.statusMessage = `§cYou need a ${needed} for the next step.`;
        event.cancel(); // Prevent accidental block placement
      }
    }
  });

  // ---------- CLEANUP
  BlockEvents.broken("minecraft:fletching_table", (event) => {
    const { block, level } = event;
    const key = getPosKey(block);
    let progress = level.persistentData.getInt(key) || 0;

    if (progress > 0) {
      refundItems(block, progress);
      level.persistentData.remove(key);
    }
  });
})();