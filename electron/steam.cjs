/**
 * The only file that knows Steam. Without Steam everything in here does nothing, and the game runs all the same.
 * The binding is steamworks.js 0.4.0. On Windows it needs the Visual C++ runtime (steam/README.md says where to tick that); if that is
 * missing the binding does not load, the game still starts, and the log says why there are no achievements.
 */
const { app, shell } = require('electron');
const { appId, store, isDemo, achievement } = require('./edition.cjs');

/** Set by the pack script, and only in the package that goes to Steam. */
const steamBuild = require('../package.json').steamBuild === true;
exports.steamBuild = steamBuild;

/** Only in builds for trying out: what pretend() below shall say. */
const pretended = !steamBuild && process.env.MGB_FAKE_STEAM ? JSON.parse(process.env.MGB_FAKE_STEAM) : null;

let binding = null; // steamworks.js, if it loads
let client = null; // Steam itself, once init() has found it
let whyNot = null;
let log = () => {};

if (!pretended && !process.argv.includes('--no-steam'))
  try {
    binding = require('steamworks.js');
  } catch (e) {
    whyNot = e;
  }

/** Asks Steam something. `otherwise` is the answer when it is not there or does not want to. */
const ask = (question, otherwise) => {
  try {
    return client ? question(client) : otherwise;
  } catch {
    return otherwise;
  }
};

/**
 * True: Steam starts the game again by itself, with overlay, cloud and controllers, and this process has to go. Before everything else.
 * It also says true when there is no Steam at all, and then the game would just vanish. That is why only the build for Steam asks.
 */
exports.relaunch = () => {
  try {
    return steamBuild && app.isPackaged && !!binding && binding.restartAppIfNecessary(appId);
  } catch {
    return false;
  }
};

/** Before the first window. */
exports.init = (logger) => {
  log = logger;
  client = connect();
  if (client) startInput();
  const { language, deck } = exports.info();
  log(
    'steam',
    client
      ? { app: appId, language, deck, fake: !!pretended }
      : `not there: ${whyNot?.message ?? whyNot ?? 'switched off'}`,
  );
};

function connect() {
  if (pretended) return pretend(pretended);
  if (!binding) return null;
  try {
    return binding.init(appId);
  } catch (e) {
    whyNot = e;
    return null;
  }
}

function startInput() {
  try {
    client.input.init();
  } catch (e) {
    log('steam input', String(e));
  }
}

/** Who plays, and on what. */
exports.info = () => ({
  ok: !!client,
  /** The game does not have to show its achievements itself. A demo has none in Steam: the full game sends them on. */
  awards: !!client && !isDemo,
  /** What the player calls himself there. */
  name: ask((c) => c.localplayer.getName(), null) || null,
  account: ask((c) => String(c.localplayer.getSteamId().steamId64), null),
  /** Steam's own word: "english", "spanish" (Spain), "latam" (Latin America), "german"... */
  language: ask((c) => c.apps.currentGameLanguage(), null) || null,
  deck: ask((c) => !!c.utils.isSteamRunningOnSteamDeck(), false),
});

/**
 * The page of the full game, also from the demo. On the Deck the overlay always works. Elsewhere Steam's own window is the safe way:
 * nobody can tell from here whether the overlay is on.
 */
exports.openStore = () => {
  if (exports.info().deck) ask((c) => c.overlay.activateToStore(store, 0));
  else
    void shell.openExternal(
      client ? `steam://store/${store}` : `https://store.steampowered.com/app/${store}/`,
    );
};

/** Which kind of pad is in the player's hands, for the right button pictures: Steam knows it even when it shows the game a made-up Xbox pad. */
exports.pad = () => {
  const type = ask((c) => c.input.getControllers()[0]?.getType(), null);
  if (!type || type === 'Unknown') return null;
  if (/^PS\d/.test(type)) return 'ps';
  if (/^Switch/.test(type)) return 'nin';
  return 'xbox';
};

// ------------------------------------------------------------------ achievements

/** Steam knows its achievements only a moment after the start. So what it refuses is tried again, for about two minutes. */
const MOST_TRIES = 12;
const waiting = new Set();
let tries = 0;
let timer = null;

/** `id` is one of src/content/achievements.ts. At every start the game sends all of them once more: what Steam has, it keeps. */
exports.unlock = (id) => {
  if (!client || isDemo) return;
  waiting.add(achievement(id));
  tries = 0;
  timer ??= setTimeout(send, 30);
};

function send() {
  timer = null;
  for (const name of [...waiting]) if (arrived(name)) waiting.delete(name);
  if (!waiting.size) return;
  tries++;
  if (tries < MOST_TRIES) timer = setTimeout(send, Math.min(15000, 500 * 2 ** tries));
  else log('steam: does not know these achievements', [...waiting]);
}

function arrived(name) {
  if (ask((c) => c.achievement.isActivated(name), false)) return true;
  if (!ask((c) => c.achievement.activate(name), false)) return false;
  log('steam: achievement', name);
  return true;
}

// ------------------------------------------------------------------ for trying out

/**
 * Plays the part of Steam, so that everything that hangs on its answers can be tried without it:
 *   MGB_FAKE_STEAM='{"language":"latam","deck":true,"name":"Robin"}'
 * Also: user (a number as text), done (achievements it has), busy (so many times it refuses one), pad (Steam's word for a kind).
 */
function pretend({ user, name, language, deck, done, busy = 0, pad }) {
  const has = new Set(done);
  return {
    localplayer: {
      getSteamId: () => ({ steamId64: user ?? '76561190000000000' }),
      getName: () => name ?? '',
    },
    apps: { currentGameLanguage: () => language ?? '' },
    utils: { isSteamRunningOnSteamDeck: () => !!deck },
    achievement: {
      isActivated: (achieved) => has.has(achieved),
      activate: (achieved) => {
        if (busy > 0) {
          busy--;
          return false;
        }
        has.add(achieved);
        return true;
      },
    },
    input: { init() {}, getControllers: () => (pad ? [{ getType: () => pad }] : []) },
    overlay: { activateToStore() {} },
  };
}
