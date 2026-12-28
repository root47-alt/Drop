/**
 * Is this the game or its free demo? On Steam the demo is an app of its own, and a player can have both. So it has its own number, its own name
 * and its own folder. Whatever runs on the player's computer takes its names and numbers from here, never from config.cjs.
 * The package of the demo says `demo: true` in its package.json (pack.mjs --demo).
 */
const config = require('./config.cjs');

/** The names and numbers of the game or of its demo, made from what stands in config.cjs. */
function of(names, demo) {
  const shared = {
    ...names,
    achievement,
    isDemo: !!demo,
    store: names.appId, // the page of the full game: the button in the demo leads there
  };
  if (!demo) return { ...shared, demoFolder: demoFolder(names) };
  return { ...shared, ...namesOfTheDemo(names), ...names.demo }; // names.demo has its numbers
}

const namesOfTheDemo = (names) => ({
  game: `${names.game} Demo`,
  gameFolder: demoFolder(names),
  exe: `${names.exe}Demo`,
  bundleId: `${names.bundleId}.demo`,
});

/** The folder of the demo. The full game has to know it as well: it goes on with what was played there. */
const demoFolder = (names) => `${names.gameFolder}Demo`;

/** The name of an achievement in Steamworks, made from its id in src/content/achievements.ts: "end.goodnight" is END_GOODNIGHT. */
const achievement = (id) =>
  String(id)
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .slice(0, 60);

module.exports = { of, ...of(config, require('../package.json').demo === true) };
