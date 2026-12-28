/**
 * THE NAMES AND NUMBERS OF THE GAME
 *
 * This file is meant to be changed by hand. Nobody has to know programming for it.
 * What goes where, and when: steam/README.md, step 1.
 *
 * You change   the words between the quotes, and the numbers.
 * You leave    the quotes, the word before a colon, and the comma at the end of a line.
 *
 * Three slips that happen easily:
 *   Curly quotes. Phones like to make them, and they do not work here. The right quote is straight: '
 *   An apostrophe in a name. It needs a \ in front of it: 'Moth\'s Den'
 *   Quotes around a number. A number has none: 480
 *
 * Whatever stands behind // is a note for you. The program does not read it.
 *
 * Afterwards:
 *   node electron/names.mjs    says whether everything is right, and if not, what is wrong and in which line
 *   npm run steam:files        puts the numbers into the files for Steam
 * On GitHub "Desktop packages" does both by itself.
 */
module.exports = {
  // ---------------------------------------------------------------- your name: change it before the first upload

  // The name of your studio, as people read it. It may change at any time.
  studio: 'Studio Name',

  // The same name as a folder: only letters and digits, no spaces, no accents.
  // NEVER change it after the game is out. The saves of every player lie in this folder. With another name
  // the game would look into a new, empty one, and everybody would start from zero.
  studioFolder: 'StudioName',

  // For the details of the program file.
  copyright: 'Copyright 2027 Studio Name',

  // Only a Mac asks for it. Small letters, no spaces: com.yourstudio.mothgirlblackout
  bundleId: 'com.studioname.mothgirlblackout',

  // ---------------------------------------------------------------- your numbers: Steam gives them to you

  // The number of your game, the AppID. 480 is "Spacewar", a test game that Valve lets everybody use:
  // with it the game can be tried out, but not uploaded.
  appId: 480,

  // The numbers of its depots. A depot holds the files for one system: win32 is Windows, darwin is the Mac.
  // Steamworks shows them under SteamPipe > Depots, usually they are the AppID + 1, + 2 and + 3.
  // You only need the one for Windows.
  depots: { win32: 481, linux: 482, darwin: 483 },

  // The free demo is an app of its own on Steam, with its own AppID and its own depots.
  // Until you make one, leave this as it is. How to make one: steam/README.md, "The free demo".
  demo: { appId: 480, depots: { win32: 484, linux: 485, darwin: 486 } },

  // ---------------------------------------------------------------- the game: nothing to do here

  // The name of the game, as people read it.
  game: 'Moth Girl Blackout',

  // The name of its folder. NEVER change it after the game is out, for the same reason as studioFolder.
  // On Windows the saves are in %APPDATA%\StudioName\MothGirlBlackout\saves, and the Steam Cloud entry
  // in Steamworks holds the same path.
  gameFolder: 'MothGirlBlackout',

  // The name of the program, on Windows MothGirlBlackout.exe. The launch option in Steamworks needs exactly this name.
  exe: 'MothGirlBlackout',

  // What upload.bat sends. Windows is enough: Linux and the Steam Deck play that one, too.
  // All three would be ['win32', 'linux', 'darwin'].
  upload: ['win32'],
};
