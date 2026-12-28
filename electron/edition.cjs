/**
 * Which of the two programs is this: the game or its free demo? On Steam the demo is an app of its own, and a player can have both. So it has its own number,
 * its own name and its own folder. Everything that runs on the player's computer takes its names and numbers from here, never from config.cjs.
 * The package of the demo says `demo: true` in its package.json (pack.mjs --demo).
 */
const config = require('./config.cjs');
exports.of = (c, demo) =>
  demo
    ? {
        ...c,
        isDemo: true,
        store: c.appId,
        game: `${c.game} Demo`,
        gameFolder: `${c.gameFolder}Demo`,
        exe: `${c.exe}Demo`,
        bundleId: `${c.bundleId}.demo`,
        ...c.demo,
      }
    : {
        ...c,
        isDemo: false,
        store: c.appId,
        /** Where the demo keeps its saves: the full game goes on with what was played there. */ demoFolder: `${c.gameFolder}Demo`,
      };
Object.assign(exports, exports.of(config, require('../package.json').demo === true));
