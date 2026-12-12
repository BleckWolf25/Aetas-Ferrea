/*
 * @file starter_items.js
 *
 * @version 1.0.0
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
 * @updated 07/06/2026
 */
// ---------- INITIALIZATION
PlayerEvents.loggedIn((event) => {
  const { player } = event;

  if (!player.persistentData.contains("receivedStarterItems")) {
    player.give("ftbquests:book");
    
    player.persistentData.putBoolean("receivedStarterItems", true);
  }
});