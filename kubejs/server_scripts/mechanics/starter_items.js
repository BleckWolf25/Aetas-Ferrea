/*
 * @file starter_items.js
 *
 * @version 1.1.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Starter Gear Distribution
 *
 * @description BEHAVIOR:
 * - Grants new players the FTB Quests Book upon their very first join.
 * - Uses persistent data to ensure each player receives exactly one book.
 * - Extremely performant check restricted to the login event.
 *
 * @since 01/06/2026
 * @updated 01/06/2026
 */

PlayerEvents.loggedIn((event) => {
  const { player } = event;

  // Give the FTB Quests book once per player lifetime
  if (!player.persistentData.contains("receivedStarterBook")) {
    player.give(Item.of("ftbquests:book"));
    player.give(Item.of("minecraft:steak", 1));
    player.persistentData.putBoolean("receivedStarterBook", true);
  }
});
