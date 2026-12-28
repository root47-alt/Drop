/**
 * The only file that knows Steam. Without Steam everything in here does nothing, and the game runs all the same.
 * The binding is steamworks.js 0.4.0. On Windows it needs the Visual C++ runtime (steam/README.md says where to tick that); if that is
 * missing the binding does not load, the game still starts, and the log says why there are no achievements.
 */
const { app, shell } = require('electron');
const { appId, store, isDemo, achievement } = require('./edition.cjs');
/** Set by the pack script, and only in the package that goes to Steam. */
const steamBuild = require('../package.json').steamBuild === true;

let lib = null,
  client = null,
  why = null,
  log = () => {};
/** Test builds only: MGB_FAKE_STEAM='{"language":"latam","deck":true,"name":"Robin"}' plays the part of Steam, so that what hangs on its answers can be tried without it. */
const fake = !steamBuild && process.env.MGB_FAKE_STEAM ? JSON.parse(process.env.MGB_FAKE_STEAM) : null;
const pretend = (f, have = new Set(f.done)) => ({
  localplayer: {
    getSteamId: () => ({ steamId64: f.user ?? '76561190000000000' }),
    getName: () => f.name ?? '',
  },
  apps: { currentGameLanguage: () => f.language ?? '' },
  utils: { isSteamRunningOnSteamDeck: () => !!f.deck },
  achievement: {
    isActivated: (n) => have.has(n),
    activate: (n) => {
      if ((f.busy ?? 0) > 0) {
        f.busy--;
        return false;
      }
      have.add(n);
      return true;
    },
  },
  input: { init() {}, getControllers: () => (f.pad ? [{ getType: () => f.pad }] : []) },
  overlay: { activateToStore() {} },
});
if (!fake && !process.argv.includes('--no-steam'))
  try {
    lib = require('steamworks.js');
  } catch (e) {
    why = e;
  }
const ask = (f, or) => {
  try {
    return client ? f(client) : or;
  } catch {
    return or;
  }
};

exports.steamBuild = steamBuild;
/**
 * True: Steam starts the game again by itself, with overlay, cloud and controllers, and this process has to go. Before everything else.
 * It also says true when there is no Steam at all, and then the game would just vanish. That is why only the build for Steam asks.
 */
exports.relaunch = () => {
  try {
    return steamBuild && app.isPackaged && !!lib && lib.restartAppIfNecessary(appId);
  } catch {
    return false;
  }
};
/** Before the first window. */
exports.init = (logger) => {
  log = logger;
  if (fake) client = pretend(fake);
  else if (lib)
    try {
      client = lib.init(appId);
    } catch (e) {
      why = e;
    }
  if (client)
    try {
      client.input.init();
    } catch (e) {
      log('steam input', String(e));
    }
  log(
    'steam',
    client
      ? { app: appId, language: exports.info().language, deck: exports.info().deck, fake: !!fake }
      : `not there: ${why?.message ?? why ?? 'switched off'}`,
  );
};
/** `language` is Steam's own word: "english", "spanish" (Spain), "latam" (Latin America), "german"... `name` is what the player calls himself there. */
exports.info = () => ({
  ok: !!client,
  /** The game does not have to show its achievements itself. A demo has none in Steam: the full game sends them on. */ awards:
    !!client && !isDemo,
  name: ask((c) => c.localplayer.getName(), null) || null,
  account: ask((c) => String(c.localplayer.getSteamId().steamId64), null),
  language: ask((c) => c.apps.currentGameLanguage(), null) || null,
  deck: ask((c) => !!c.utils.isSteamRunningOnSteamDeck(), false),
});

// Steam knows its achievements only a moment after the start. What it refuses is tried again for about two minutes, and at the next start the game sends everything once more.
const open = new Set();
let tries = 0,
  timer = null;
const send = () => {
  timer = null;
  for (const n of [...open])
    if (ask((c) => c.achievement.isActivated(n), false)) open.delete(n);
    else if (ask((c) => c.achievement.activate(n), false)) {
      open.delete(n);
      log('steam: achievement', n);
    }
  if (!open.size) return;
  if (++tries < 12) timer = setTimeout(send, Math.min(15000, 500 * 2 ** tries));
  else log('steam: does not know these achievements', [...open]);
};
exports.unlock = (id) => {
  if (!client || isDemo) return;
  open.add(achievement(id));
  tries = 0;
  timer ??= setTimeout(send, 30);
};

/** The page of the full game, also from the demo. On the Deck the overlay always works. Elsewhere Steam's own window is the safe way: nobody can tell from here whether the overlay is on. */
exports.openStore = () => {
  if (exports.info().deck) ask((c) => c.overlay.activateToStore(store, 0));
  else
    void shell.openExternal(
      client ? `steam://store/${store}` : `https://store.steampowered.com/app/${store}/`,
    );
};

/** Which kind of pad is in the player's hands, for the right button pictures: Steam knows it even when it shows the game a made-up Xbox pad. */
exports.pad = () => {
  const t = ask((c) => c.input.getControllers()[0]?.getType(), null);
  return !t || t === 'Unknown' ? null : /^PS\d/.test(t) ? 'ps' : /^Switch/.test(t) ? 'nin' : 'xbox';
};
