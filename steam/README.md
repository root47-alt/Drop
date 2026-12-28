# Getting the game into Steam: the technical part

Signing up, the fee, the store page, the reviews and the release day have their own list (`store/CHECKLIST.md`). This page is about the program: how it gets into Steam, and what you type into which box.

- Everything you have to type stands in `this kind of letters`. Copy it, do not retype it.
- Steps 1 to 6 you do **once**. Steps 7 to 10 every time you send a new version. Steps 11 to 13 once, whenever you like before the review.
- A phone is enough for steps 1, 7 and 9. For the rest a computer is nicer, for step 8 you need one with Windows.
- The names of buttons and boxes come from Valve's documentation, December 2026. If one is called a little differently by now, it is still the same box.
- **Honest warning:** nobody has started this program on a real Windows computer yet, and nobody has sent it to Steam. It was built and played on Linux. Its Windows version was tried with Wine, which plays the part of Windows there: the game starts, saves and asks for controllers and for Steam as it should. Windows' own graphics, sound and Steam itself are not in that. The list "The first hour on a real Windows computer" below is therefore not a formality.

The way to almost every box: `partner.steamgames.com` > your game > **Edit Steamworks Settings**. In there are the menus **Application**, **Installation**, **SteamPipe**, **Stats & Achievements** and **Publish**.

Shorter: every page has an address of its own. Put the number of your game (the AppID) at the end.

| Page | Address |
|---|---|
| Install folder, launch option (step 2) | `partner.steamgames.com/apps/config/` |
| Redistributables (step 2) | `partner.steamgames.com/apps/installer/` |
| Depots (step 3) | `partner.steamgames.com/apps/depots/` |
| Packages (step 4) | `partner.steamgames.com/apps/associated/` |
| Publish (step 5) | `partner.steamgames.com/apps/publishing/` |
| Builds (step 9) | `partner.steamgames.com/apps/builds/` |
| Achievements (step 11) | `partner.steamgames.com/apps/achievements/` |
| Cloud (step 12) | `partner.steamgames.com/apps/cloud/` |

---

## Once, before the first upload

### Step 1. Your name and your numbers

*5 minutes, works on the phone*

Open the file `electron/config.cjs` on GitHub and tap the pencil. Change these lines:

| Line | What goes there |
|---|---|
| `studio` | the name of your studio, as people should read it |
| `studioFolder` | the same name, but only letters and digits: no spaces, no accents |
| `copyright` | the year and the name of your studio |
| `bundleId` | only for a Mac: small letters, `com.yourstudio.mothgirlblackout` |
| `appId` | the number of your game (the AppID), instead of `480` |
| `depots`, the number behind `win32` | the number of your depot. Usually the AppID plus 1. Step 3 shows it |

Change only what stands between the quotes, and leave the quotes and the comma at the end of the line. Three things that go wrong easily:

- The quotes have to be straight, `'`. Phones like to make curly ones. On an iPhone hold the quote key down and choose the straight one.
- An apostrophe in the name itself needs a `\` in front of it: `'Moth\'s Den'`.
- The two numbers have no quotes.

Then **Commit changes**. Everything else takes its numbers from this one file. If something in it is not right, step 7 says so after a minute, in words and with the line.

**Decide on `studioFolder` once and never again.** It is the name of the folder where the saves are. If it changes after the release, the game looks into a new, empty folder, and every player starts from zero. The name in `studio` may change whenever you like.

### Step 2. How Steam installs and starts the game

**Installation > General Installation**

| Box | Value |
|---|---|
| Install folder | `Moth Girl Blackout` |

Then one launch option:

| Box | Value |
|---|---|
| Executable | `MothGirlBlackout.exe` |
| Arguments | leave empty |
| Launch type | `Launch (Default)` |
| Operating system | `Windows` |
| everything else | leave as it is |

Only this one. With two, Steam asks every player at every start which one they want.

Press **Save**.

*For later, if players write that the picture stays black:* they can right-click the game in Steam > **Properties** > **Launch options** and type `--safe-graphics`. If it is many of them, make a second launch option: Executable `MothGirlBlackout.exe`, Arguments `--safe-graphics`, Description `Safe mode (if the picture stays black)`. After a start that went wrong the program tries this by itself.

**Installation > Redistributables**

Tick **Visual C++**, the newest one in the list (2022 or later). If you can choose between 32 and 64 bit: 64 bit, x64.

Why: the part that talks to Steam needs it. Without it the game runs, but on a fresh Windows there would be no achievements, and Valve tests on a fresh Windows.

### Step 3. The depot

A depot is the box with the files in it. **SteamPipe > Depots**

1. One depot is probably there already. Click on it.
2. Name: `Windows`
3. Language: `[All languages]`
4. OS: leave at `[All OSes]`. (So Linux and the Steam Deck get it too. They play the Windows version.)
5. Press **Save Changes**.
6. Look at the number of the depot. The same number has to stand in `electron/config.cjs` behind `win32`. If not: step 1 again.

### Step 4. The depot goes into the packages

This is the step everybody forgets. Then Steam installs an empty folder.

1. Go to the page of your game (one level above the settings) and click **All Associated Packages, DLC, Demos And Tools**.
2. Open the store package. It has the name of the game.
3. Under **Depots Included** the depot from step 3 has to be listed. If not: **Add/Remove Depots**, tick it, save.
4. Do the same with the package that has `Developer Comp` in its name. That one is yours: through it you can play before the release.
5. And with the one that has `Beta Testing` in its name, for people who test for you.

### Step 5. Publish

**Publish** tab, and follow the buttons until it says that nothing is waiting any more.

Whatever you change in Steamworks, today or in two years, does not count until you have published it.

### Step 6. An account only for uploading

1. Make a second Steam account at `store.steampowered.com/join`. Switch on Steam Guard for it.
2. In Steamworks, **Users & Permissions**: add this account, with two rights and no more: **Edit App Metadata** and **Publish App Changes To Steam**.

Why: the computer that uploads remembers the login of this account. Should somebody get hold of it, they still cannot reach your money or your papers.

---

## Every time you send a new version

### Step 7. Let GitHub make the package

*2 minutes on the phone, then about a quarter of an hour of waiting*

1. For an update: open `package.json`, tap the pencil, and count up the line `"version"`, for example from `0.1.0` to `0.1.1`.
2. On the page of the project: **Actions** > **Desktop packages** > **Run workflow**. Choose `the package to send to Steam`. Press the green button.
3. Wait until the line has a green tick. Open it. At the bottom, under **Artifacts**, are the downloads:
   - **Upload-to-Steam**: for step 8. The game in there belongs to Steam: double-clicked it closes again at once, and Steam opens the copy it has installed, or says that there is none. That is right.
   - **MothGirlBlackout-Windows**: the same game to try out, without Steam. For yourself and for friends.
   - **check-Windows**: pictures and notes from a computer at GitHub that started the game and played it.

Two choices make the game only to try out. For that you need no AppID, so you can do it today. The last one is the free demo, further down on this page.

The downloads disappear after a week. If GitHub says that there is no more room: open the old runs and delete them (the three dots at the top right).

*With your own computer instead:* install Node 24, then in the folder of the project `npm ci`, `npm run steam:files`, `npm run pack:win -- --steam`. The package is then in `release/steam/`.

### Step 8. Send it

*On a Windows computer. The first time about 15 minutes, later 5*

1. Download **Upload-to-Steam**. Right-click the ZIP > **Extract All**. Do not start anything from inside the ZIP.
2. In the unpacked folder open `steam` and double-click `upload.bat`. If Windows says that it protected your PC: **More info** > **Run anyway**.
3. The first time it gets Valve's upload program, which then updates itself. That takes a while and looks like an old computer. It is fine.
4. Type the login name of the account from step 6, then the password, then the code from the phone or the mail. You do not see the password while you type.
5. At the end there is a line with a **BuildID**. Done.

Afterwards the folder `steam\steamcmd\config` knows your login. Never put it into a ZIP or a chat. If you unpack the next version into a new folder, you can move the folder `steamcmd` over and need no password.

A rehearsal: open `app_build.vdf` with the text editor and change `"Preview" "0"` to `"Preview" "1"`. Then everything is checked and nothing is sent.

### Step 9. Put it live

*1 minute, works on the phone*

**SteamPipe > Builds**. The new one is at the top of the list.

1. Choose `default` under **Set build live for branch**.
2. **Preview Change**
3. **Set Build Live Now**

Before the release only you and your testers get it. After the release everybody gets it within minutes, and Steam asks you on your phone first.

If you would rather look before everybody else does: make a branch `test` on the same page with **Create new app branch**, give it a password, and put the build there first. In Steam: right-click the game > **Properties** > **Game Versions & Betas**.

### Step 10. Play it through Steam

1. On a computer that never had the game: Steam > Library > install > the green Play button.
2. Play for at least five minutes. Valve checks that somebody did that in the seven days before the review.
3. Quit with the button in the game, not with the X.

---

## Once, before the review

### Step 11. Achievements

There are 54: 14 for the endings and 40 for the deeds. The list to read is `achievements/achievements.md`.

You need: the two `.csv` files in `steam/achievements/` and the 108 pictures in `steam/achievements/pictures/`. Every achievement has two of them: `END_GOODNIGHT_ACHIEVED.png` for those who have it, and `END_GOODNIGHT_UNACHIEVED.png`, the same in the dark, for all others.

1. **Stats & Achievements > Achievements**. Click the banner at the top: it opens the new editor.
2. Tab **Bulk Import/Export** > **Configure Languages**: tick English, Spanish - Spain, Spanish - Latin America, Simplified Chinese, Japanese and Portuguese - Brazil. If in doubt, the first line of `achievements-localization.csv` names all languages that are in the file. This comes first, or the texts have nowhere to go.
3. Drag both `.csv` files and all 108 pictures onto the upload box. Leave **Automatically generate unachieved icons** without a tick: the dark ones are among them.
4. Under **Pending Changes** it has to say 54 new ones. Press **Save imported data**. Before that nothing is saved.
5. Publish (step 5).
6. On the store page, under the supported features, tick **Steam Achievements**.

To try them again: type `steam://open/console` into the browser, and in Steam's console `reset_all_stats` and your AppID.

If a text in the game changes or a language is added: `npm run steam:files`, then import the `achievements-localization.csv` again. The names in capitals must never change after the release, or players lose what they have earned.

### Step 12. Steam Cloud

So that a run that was begun on the computer goes on on the Steam Deck. The page is called **Steam Cloud Settings**.

| Box | Value |
|---|---|
| Byte quota per user | `10485760` |
| Number of files allowed per user | `50` |
| Enable cloud support for developers only | no tick |
| Dynamic Cloud Sync | no tick |

Press **Save**. Now there is a section Auto-Cloud. Add a **Root Path**:

| Box | Value |
|---|---|
| Root | `WinAppDataRoaming` |
| Subdirectory | `StudioName/MothGirlBlackout/saves/{64BitSteamID}` |
| Pattern | `*.json` |
| OS | `[Cross-Platform]` |
| Recursive | no tick |

**Instead of `StudioName` write what stands behind `studioFolder` in `electron/config.cjs`.** Letter by letter, capitals too. The part in curly brackets stays exactly like that: Steam puts in the number of the player.

*Only if you also upload the Linux or the Mac version one day,* add two **Root Overrides**:

| Original Root | OS | New Root | Add/Replace Path | Replace Path |
|---|---|---|---|---|
| `WinAppDataRoaming` | Linux | `LinuxXdgDataHome` | empty | no tick |
| `WinAppDataRoaming` | macOS | `MacAppSupport` | empty | no tick |

**Save**, publish, restart Steam. Then try it: play on one computer until the first round is over, quit, and wait until the page of the game in Steam says that the cloud is up to date. Then start it on another computer. The run has to be there. Valve wants to see that you did this once.

### Step 13. Controllers

**Application > Steam Input**

1. **Steam Input Template**: choose `Custom Configuration (Bundled with Game)`
2. The box below: `controller_config/actions.vdf`
3. Tick all kinds of controllers, and **Any Future Devices**.
4. **Save**, publish, restart Steam.

What that does: the files in `controller_config/` tell Steam that the button A of any controller should press a certain key, and the game knows these keys. So it works with every controller that Steam knows, whether the game can see it or not.

| Button | In the game |
|---|---|
| D-pad, left stick | choose |
| A (Cross) | choose, go on |
| B (Circle) | back |
| X (Square), hold | give her a light |
| Y (Triangle) | tricks |
| LB (L1), View | house rules |
| RB (R1), RT (R2), hold | skip text |
| Menu (Options) | menu |
| Steam Deck, right pad | mouse |

**If a controller does nothing in the game:** choose the template `Gamepad` instead of the one in point 1, save, publish, restart Steam, and try again. The game has a second and a third way to hear a controller, and these work with that one.

Afterwards play a whole night without touching the mouse, with quitting at the end. Only then fill in the controller questions on the store page: full support, for Xbox and for PlayStation controllers.

---

## The first hour on a real Windows computer

You do not need Steamworks for the first part, only **MothGirlBlackout-Windows** from step 7. If something is not as it should be, send this file along: press the Windows key and R, type `%APPDATA%\StudioName\MothGirlBlackout` (with your `studioFolder` instead of `StudioName`), and there is `game.log`.

**Without Steam**

Right-click the ZIP > **Extract All**, then double-click `MothGirlBlackout.exe`. If Windows says that it protected your PC: **More info** > **Run anyway**. It says that about every program that was downloaded and has no signature. Through Steam it does not ask.

- [ ] It starts. There is no white flash, no black window, no error message.
- [ ] It fills the screen. F11 makes a window out of it, F11 again fills the screen.
- [ ] There is sound.
- [ ] Play a round, press Alt+F4 right after it, start again: the run is still there.
- [ ] Plug in a controller while the game is running. It works, and the hints show A and X instead of keys.
- [ ] Unplug it. Nothing goes on by itself.
- [ ] Do the same on a computer with two graphics cards or on an old laptop, if you know one.

**With Steam** (after steps 1 to 13)

- [ ] It starts with the green Play button, and Steam says that you are playing.
- [ ] Shift+Tab opens Steam's window over the game, and it does not freeze.
- [ ] Play until a goal of your run is done: in the corner Steam names an achievement.
- [ ] F12 takes a picture, and it is not black.
- [ ] A whole night with an Xbox controller, a whole night with a PlayStation controller. With the second one the hints show the signs of PlayStation.
- [ ] Somebody whose Steam is in Spanish starts it for the very first time: the game speaks Spanish.
- [ ] Switch off the internet: the game still starts and has your run.
- [ ] Quit. The green Play button is back within a second or two, five times in a row.
- [ ] The Cloud, with two computers (step 12).

**On a Steam Deck,** if you know somebody who has one

- [ ] Everything can be done with the buttons, and everything can be read.
- [ ] Put it to sleep in the middle of a hand and wake it up. The game goes on, and so does the music.

---

## Linux and Mac

**Linux: not needed.** Steam runs the Windows version there and on the Steam Deck. An own Linux version would need tests of its own. If you want one all the same: put `linux` into `upload` in `electron/config.cjs`, add a second depot (OS: Linux) and set the first one to Windows, add both to the packages, add a launch option with Executable `MothGirlBlackout`, Arguments `--no-sandbox --ozone-platform=x11`, OS Linux, choose under **Installation > Linux Runtime** the `Steam Linux Runtime 3.0 (sniper)`, and upload from a Linux computer with `bash steam/upload.sh`. From Windows the files lose the mark that says that they are programs. Known trouble: the part that talks to Steam is too new for that runtime, so there would be no achievements in it.

**Mac: not at the start.** `npm run pack:mac` makes a program, but it was never tried, and a Mac refuses programs that Apple has not checked. That costs 99 dollars a year and needs a Mac.

---

## The free demo

The first nights of a run, to try the game out. For Steam it is an app of its own: own AppID, own depot, own review. The program for it is ready. It has only what these nights need: no later text and no later picture is inside, so nobody can find the endings in its files.

**Once**

1. The page of your game in Steamworks > **All Associated Packages, DLC, Demos And Tools** > **Add Demo**. Steam gives it a number.
2. In `electron/config.cjs` there is a line `demo`. Put this number behind `appId`, and the number of the demo's depot behind `win32` (step 3 shows where it stands, this time in the settings of the demo). The game's own numbers stay as they are: the button "The full game on Steam" needs them.
3. Do steps 2 to 5 and step 12 in the settings of the demo. Three things are different there:

| Where | Value |
|---|---|
| Step 2, install folder | `Moth Girl Blackout Demo` |
| Step 2, executable | `MothGirlBlackoutDemo.exe` |
| Step 12, subdirectory | `StudioName/MothGirlBlackoutDemo/saves/{64BitSteamID}`, with your own `studioFolder` |

4. No step 11: a demo has no achievements in Steam. What somebody reaches in it is kept, and the full game tells Steam about it later.
5. The account from step 6 needs its two rights for the demo as well.

**Every time**

Steps 7 to 10, with two changes: in step 7 choose `the free demo, for Steam`, in step 8 double-click `upload-demo.bat` instead of `upload.bat`. With your own computer: `npm run pack:demo -- --steam`.

**From the demo into the game.** Who buys the game goes on with what was played in the demo, on the same computer, without doing anything: at its first start the game looks into the folder of the demo. Across two computers it does not work, except if you type the AppID of the game into the box **Shared cloud APP ID** of the demo. Leave that empty: it is not worth the trouble.

- [ ] Try it once: play the demo until the end, close it, start the full game. Everything that was opened in the demo has to be there.

---

## When something does not work

| What you see | What it is |
|---|---|
| GitHub: no **Desktop packages** under Actions, or no button **Run workflow** | It only shows up when the game is on the main branch of the project (GitHub calls it the default branch). If it is missing in GitHub's app on the phone, open the page in the browser |
| GitHub: a red cross after a minute | Open the run. The first page says what is wrong, mostly a slip in `electron/config.cjs`, with the line. Step 1 again |
| upload: `Failed to get application info for app` | The AppID in step 1 is wrong, the account from step 6 has no rights, or nothing was published yet (step 5) |
| upload: `Failed 'DepotBuild for ...' - status = 6` | No rights for this game, or the folder `release\steam` is not where it was. Unpack the ZIP again |
| upload: login denied | The code from the mail or the phone was old. Start it again |
| Steam installs, but the folder is empty | The depot is not in the package: step 4 |
| `Invalid content configuration` | No build is live yet (step 9), or the launch option is wrong (step 2) |
| Steam says that the executable is missing | The name in step 2 is not exactly `MothGirlBlackout.exe` |
| The game closes again at once, without a word | It is the one from **Upload-to-Steam**: it hands over to Steam and goes. To try the game take **MothGirlBlackout-Windows**. If it closes like that when Steam starts it: the AppID in step 1 is not the number of this game. Correct it, then steps 7 to 9 |
| The game shows a message and closes | The message says why. No 3D picture: a new driver for the graphics card. A folder or a save that cannot be opened: another program holds it, mostly a virus scanner, a backup or OneDrive. The details are in `game.log` |
| No achievements, `game.log` says `steam not there` | Visual C++ is missing (step 2), or the game was started without Steam |
| `game.log` says `steam: does not know these achievements` | They are not published yet (step 11) |
| Windows 11 blocks the game and offers no button to run it anyway | **Smart App Control** is switched on there. It refuses programs without a signature that it has never seen, even when they come from Steam. The way out is a signature, which costs money every year: `docs/steam/desktop-shell.md`, section 14. Steam does not ask for one |
| The picture stays black | Start with `--safe-graphics` and send `game.log` |
| Shift+Tab does nothing, everything else works | Not nice, but not a reason for Valve to refuse the game. Send `game.log` |

Valve's own help: `partner.steamgames.com/doc/sdk/uploading`. Its video "Building Your Game in SteamPipe" shows steps 2 to 9 with a picture.

---

## What is in this folder

| | |
|---|---|
| `upload.bat`, `upload-demo.bat`, `upload.sh` | send the game or its free demo (Windows, Windows, Linux) |
| `app_build*.vdf`, `depot_build_*.vdf` | what is sent where |
| `achievements/` | two tables for step 11, one to read, and the pictures |
| `controller_config/` | the controllers. The package has a copy of it |
| `files.mjs` | writes all of these from `electron/config.cjs`, the achievements, the keys and the languages of the game: `npm run steam:files`. Do not change them by hand |
| `store/` | texts, pictures and forms for the store page |
