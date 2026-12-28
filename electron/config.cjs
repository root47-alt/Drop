/**
 * The names of the desktop program, all in one place. The program, `npm run pack:*` and `npm run steam:files` read them from here.
 *
 * WHAT TO CHANGE BEFORE THE FIRST UPLOAD
 *   studio, studioFolder, bundleId, copyright   your name or the name of your studio
 *   appId, depots                               the numbers that Steamworks gives you
 * The quotes have to be straight ones, and an apostrophe in a name needs a \ before it: 'Moth\'s Den'. `node electron/names.mjs` says what is wrong.
 * The files in steam/ take their numbers from here: `npm run steam:files` writes them. (On GitHub, "Desktop packages" does both by itself.)
 *
 * NEVER CHANGE `studioFolder` OR `gameFolder` AFTER THE GAME IS OUT. They are the folder of the saves:
 *   Windows  %APPDATA%\StudioName\MothGirlBlackout\saves
 * With another name the game looks in a new, empty folder, and every player starts from zero. The Steam Cloud entry in
 * Steamworks holds the same path and would have to change too. `studio` and `game`, the names people read, may change at any time.
 */
module.exports = {
  studio: 'Studio Name',
  studioFolder: 'StudioName', // letters and digits only: no spaces, no accents
  game: 'Moth Girl Blackout',
  gameFolder: 'MothGirlBlackout', // letters and digits only
  exe: 'MothGirlBlackout', // MothGirlBlackout.exe on Windows. The launch option in Steamworks needs exactly this name

  /** 480 is Valve's public test game "Spacewar". It works for everybody who has Steam running, until you have your own number. */
  appId: 480,
  /** Steamworks shows them under SteamPipe > Depots. Usually they are the AppID + 1, + 2 and + 3. */
  depots: { win32: 481, linux: 482, darwin: 483 },
  /** What upload.bat sends. Windows alone is enough: Linux and the Steam Deck play that one too. Others: 'linux', 'darwin'. */
  upload: ['win32'],
  /** The free demo is an app of its own on Steam, with numbers of its own: steam/README.md, "The free demo". Until you make one, leave them as they are. */
  demo: { appId: 480, depots: { win32: 484, linux: 485, darwin: 486 } },

  bundleId: 'com.studioname.mothgirlblackout', // macOS only
  copyright: 'Copyright 2027 Studio Name',

  /** The name of an achievement in Steamworks, made from its id in src/content/achievements.ts: "end.goodnight" is END_GOODNIGHT. */
  achievement: (id) =>
    String(id)
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_')
      .slice(0, 60),
};
