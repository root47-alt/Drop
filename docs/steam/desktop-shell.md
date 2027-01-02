# Shipping an HTML5/TypeScript canvas + WebGL game on Steam (state: 26 December 2026)

Labels used below:
- **[S]** stated by the linked source, which I opened
- **[T]** tested on this Linux machine
- **[I]** my inference
- **[W]** seen only as a web-search excerpt; I could not open the page (github.com pages, construct.net and gitlab.steamos.cloud refuse automated access here), so treat it as weaker

## 1. Bottom line

1. **Use Electron 45.8.2 and ship one Windows x64 depot first.** Steam Deck and Linux players get it through Proton. NW.js has no advantage for us; Tauri's Windows webview does not work with the Steam overlay.
2. **Controllers are the biggest technical risk, bigger than the overlay.** Since Electron 27, Chromium reads Windows gamepads through Windows.Gaming.Input instead of XInput. Developers report that with Steam Input switched on, the browser Gamepad API then sees no controller, on Windows and on the Deck through Proton. The switch that undid this was removed in Electron 42. Design the game around abstract actions, make everything playable by keyboard/mouse, and read controllers on Steam through the Steam Input API, not only `navigator.getGamepads()`. See section 7.
3. **The Windows overlay needs `--in-process-gpu` and `--disable-direct-composition`** set before `ready`, plus a canvas that repaints every frame. Valve says browsers do not fit the overlay's model, so never depend on it.
4. **Packaging Windows, Linux and macOS from Linux without wine works.** I did it with both `@electron/packager` and `electron-builder`, with icon, version info, fuses and asar integrity. The Windows build is 313 MiB on disk and about 105 MiB compressed, before game assets.
5. **Unsigned Windows builds can be blocked by Windows 11 Smart App Control even when started from Steam.** Signing works from Linux, but Microsoft's cheap service accepts individuals only in the USA and Canada.
6. **A native Linux build is optional.** If made, target Steam Linux Runtime 3.0 (sniper): Electron 45 did not start in Steam Linux Runtime 4.0, because that runtime has no GTK 3.
7. **Skip macOS at launch:** 2.25% of Steam users, and Valve requires notarisation.
8. **None of the four shipped web-technology games I checked is Deck Verified.** They failed on controller glyphs, controller configuration, small text and text entry. None failed on performance.

## 2. What was tested, and what was not

Machine: Ubuntu 24.04, Node 22.24, no wine, no GPU, no Steam client.

Tested here:
- Electron 45.8.2 start-up, switches, custom protocol, sandboxed preload, WebGL fallbacks
- packaging for all three systems, resources, fuses, asar integrity hashes, sizes
- Electron 45.8.2 run inside Valve's real Steam Linux Runtime 3 and 4 file systems, and its libraries checked against version 2
- `steamworks.js` 0.4.0 and `steamworks-ffi-node` 0.13.0 loading inside Electron 45.8.2 on Linux
- Windows signing with `jsign` (self-signed test certificate) and macOS ad-hoc signing with `rcodesign`
- the complete shell in section 18, in development and packaged form on Linux

**Not tested, because it is impossible here:** the Steam client and overlay, any run on Windows, macOS, Proton or a real Deck, real controllers, real certificates.

**Not tested, because it was blocked:** loading the Pipelab fork of steamworks.js. The session's automatic permission check refused the command that would have installed it into my test folder and run it in Electron and in the unpacked sniper file system. I did not retry it. Everything said about that fork comes from reading its published files.

## 3. Electron, NW.js and Tauri compared

| | Electron 45.8.2 | NW.js 0.123.0 | Tauri 2.13 |
|---|---|---|---|
| Engine | Chromium 156, Node 24.24, pinned by us ([schedule](https://releases.electronjs.org/schedule)) [S] | Chromium 160.0.8195.45, Node 26.12.1, 2026-12-20 ([versions.json](https://nwjs.io/versions.json)) [S] | System webview: WebView2 on Windows, WKWebView on macOS, WebKitGTK on Linux. WebView2 updates itself ([Tauri docs](https://v2.tauri.app/reference/webview-versions/)) [S] |
| Steam overlay, Windows | Works with the two switches, by developer reports [W] | Same mechanism and switches [W] | Does not attach ([WebView2Feedback 4019](https://github.com/MicrosoftEdge/WebView2Feedback/discussions/4019)) [W]; Construct [reached the same conclusion](https://www.construct.net/en/blogs/ashleys-blog-2/trying-show-steam-overlay-1861) for WebView2 [W]. The needed GPU setting "can be forced in Electron but not in Tauri", says a [web-game developer](https://forum.babylonjs.com/t/your-experience-with-desktop-runtimes/63031) [S] |
| Overlay, Deck Game Mode | gamescope draws Steam's overlay as its own window layer ([source](https://raw.githubusercontent.com/ValveSoftware/gamescope/master/src/steamcompmgr.cpp)) [S], so no hook into the game is needed [I] | same [I] | same [I] |
| Linux runtime | Runs in sniper; not in SLR 4 or soldier [T] | Not tested; similar libraries [I] | WebKitGTK is in none of Valve's three runtimes [T], so it would have to be bundled |
| Same rendering everywhere | Yes | Yes | No: three engines, and Windows changes under you |
| Download size | about 105 MiB before assets [T] | about 116 MB for an empty Construct export [W] | under 1 MB for a minimal app [W] |
| Steam bindings | Best choice | Same N-API modules; `greenworks` last released 2022 | Rust `steamworks` crate |
| Gamepad on Windows | WGI only since 42 (section 7) [S] | Same Chromium code, so same risk [I] | Same family of risk through WebView2 [I] |
| Shipped on Steam | Cookie Clicker, shapez, Bitburner | CrossCode, many RPG Maker and Construct games | Nothing comparable found |

**Decision: Electron.** Size is its only real weakness, and about 105 MiB is normal for a Steam game. A pinned Chromium means the art renders the same for every player, which matters for a hand-drawn canvas/WebGL look.

## 4. Verified versions (`npm view`, 26 December 2026)

| Package | Version | Modified | Use |
|---|---|---|---|
| electron | 45.8.2 | 2026-12-22 | pin exactly |
| @electron/packager | 20.3.1 | 2026-11-27 | build tool; ESM only, Node 22.12 or later |
| @electron/fuses | 2.1.3 | 2026-06-29 | hardening; ESM only |
| @electron/asar | 4.3.4 | 2026-11-24 | inspect packages |
| electron-builder | 26.18.0 | 2026-12-18 | alternative |
| resedit | 3.1.1 | 2026-11-15 | icons and version info; used inside packager |
| steamworks.js | 0.4.0 | 2024-08-06 | binding, stale |
| @pipelab/steamworks.js | 0.12.2 | 2026-06-02 | maintained fork |
| steamworks-ffi-node | 0.13.0 | 2026-12-21 | active binding |
| greenworks | 0.1.0 | 2022-06-18 | avoid |
| nw / nw-builder | 0.123.0 / 4.28.2 | 2026-12-21 / 24 | not used |
| @tauri-apps/cli | 2.13.1 | 2026-12-13 | not used |
| typescript / esbuild | 7.1.2 / 0.28.2 | 2026-12-17 / 2026-08-08 | game build |

`electron-packager` (17.1.2, 2024) is the old name. Use `@electron/packager`.

**Electron support windows** ([schedule](https://releases.electronjs.org/schedule)) [S]: 45 until 27 April 2027, 46 stable on 5 January 2027, 44 until 2 March 2027, 43 until 5 January 2027. Versions 41 and 42 are already unsupported.

**Breaking changes that matter** ([45-x-y list](https://raw.githubusercontent.com/electron/electron/45-x-y/docs/breaking-changes.md)) [S]:
- v45: sandboxed preload scripts lose `events`, `timers`, `url`, `Buffer`, `setImmediate`. Keep the preload to `contextBridge` and `ipcRenderer`.
- v44: macOS 12, 32-bit Windows and armv7l dropped.
- v42: npm no longer downloads the binary at install time. Run `npx install-electron` in CI. I saw this: install finished in 2 seconds with no binary.
- v38: Linux picks native Wayland by itself.

## 5. Steam bindings

| | steamworks.js 0.4.0 | @pipelab/steamworks.js 0.12.2 | steamworks-ffi-node 0.13.0 |
|---|---|---|---|
| Maintenance | Last release August 2024, last commit September 2025 | Ten releases, December 2025 to June 2026 | Release five days ago |
| Loaded in Electron 45.8.2 | Yes [T] | Not tested (blocked) | Module and koffi load; called `SteamAPI_IsSteamRunning` [T] |
| Steam libraries included | Yes, about SDK 1.60 [I] | Yes, newer (DLL 09.60.44.10) | No: download from the Steamworks partner site |
| Achievements, stats, cloud | Yes | Yes, plus `names()`, leaderboards | Yes |
| Overlay opened/closed event | No | Yes | Yes |
| Steam Input | Yes, refreshed at 30 Hz | Yes, 30 Hz | Yes, with `runFrame()`, bundled manifest and glyph images |
| Linux requirement | glibc 2.34 | glibc 2.30 | only its overlay module needs 2.38 |
| Extra Windows need | `VCRUNTIME140.dll` | `VCRUNTIME140.dll` | none |
| Machine detection | Deck only | Deck only | Deck, Machine, Frame, Proton |

Sources: the published npm packages; [steamworks.js](https://github.com/ceifa/steamworks.js), [Pipelab fork](https://github.com/CynToolkit/steamworks.js), [steamworks-ffi-node](https://github.com/ArtyProf/steamworks-ffi-node).

**Recommendation:** hide the binding behind one file (`steam.cjs`, section 18).
- **Now, without a Steamworks account:** steamworks.js 0.4.0. It installs and loads.
- **Before release:** move to steamworks-ffi-node, because section 7 needs its Steam Input functions. It is young, by one author, and calls its own overlay "experimental" in one document and "working" in another. Do not use that overlay by default.
- Bitburner, a shipped game, uses [its own fork](https://raw.githubusercontent.com/bitburner-official/bitburner-src/dev/electron/package.json) of steamworks.js [S]. So a fork in production is normal.
- `steam-bridge` 0.4.17 also exists. It renders the game off-screen into its own Direct3D window. That is too heavy for us, but it is the fallback if the overlay must work and the switches fail.

**Traps found:**
- **Missing DLL.** Every steamworks.js variant imports `VCRUNTIME140.dll` [T], and Electron does not ship it [T]. Tick the Visual C++ redistributable under Installation > Redistributables in Steamworks ([issue 75](https://github.com/ceifa/steamworks.js/issues/75)) [W]. Bitburner [checks for the DLL](https://raw.githubusercontent.com/bitburner-official/bitburner-src/dev/electron/steamworksUtils.js) and shows a message [S].
- **Silent exit.** `restartAppIfNecessary()` returned `true` on a machine without Steam, so my packaged game closed with no window [T]. Call it only in builds made for the Steam depot; the shell in section 18 uses a build flag.
- **`steam_appid.txt`** switches that check off. Use it in development and never upload it ([Valve](https://partner.steamgames.com/doc/api/steam_api)) [S].
- The README suggests `nodeIntegration: true`. Do not. Keep Steam calls in the main process and use IPC.

**Main calls (steamworks.js):** `init(appId)`, `restartAppIfNecessary(appId)`, `achievement.activate(id)`, `achievement.isActivated(id)`, `stats.getInt/setInt/store`, `cloud.readFile/writeFile`, `overlay.activateToWebPage(url)`, `apps.currentGameLanguage()`, `utils.isSteamRunningOnSteamDeck()`, `utils.showFloatingGamepadTextInput(...)`. Call `init` before creating the first window.

Achievement rules: names and icons must be suitable for all ages, and new games start with a limit of 100 ([Valve](https://partner.steamgames.com/doc/features/achievements)) [S].

## 6. Steam overlay

**How it works.** Steam hooks the process that presents frames through Direct3D, OpenGL, Metal or Vulkan. Valve says it needs consistently rendered frames and that "web browsers do not support this model" ([overlay docs](https://partner.steamgames.com/doc/features/overlay)) [S]. Chromium normally presents from a separate GPU process, so the hook misses.

**What developers do on Windows:**

| Step | Why |
|---|---|
| `in-process-gpu` | Presenting happens in the main process. The separate GPU process disappears [T, on Linux] |
| `disable-direct-composition` | Stops Chromium from bypassing the hooked swap chain |
| Repaint every frame | The overlay only updates when the game presents. A game loop on `requestAnimationFrame` does this already |
| Start Steam before the first window | Valve wants the API started before the graphics device |

Set the switches yourself. `steamworks.js` sets both in `electronEnableSteamOverlay()`; the Pipelab fork removed the second one [T, by comparing the files].

**The evidence conflicts on `disable-direct-composition`:**
- One steamworks.js user says removing it cured ghost windows and the overlay still worked ([issue 95](https://github.com/ceifa/steamworks.js/issues/95)) [W].
- Another project reports a black screen on Windows with Steam after the Pipelab fork dropped it ([Disco-Dungeon PR 206](https://github.com/aleasdeck/Disco-Dungeon/pull/206)) [W].
- shapez starts with both ([package.json](https://raw.githubusercontent.com/tobspr-games/shapez.io/master/electron/package.json)) [S].

So use both by default and give players switches to turn them off: `--safe-graphics` and `--keep-dcomp`.

**By platform:**
- **Windows:** works by many reports; NVIDIA-specific failures are reported too [W]. Nothing I found covers Electron 43 to 45 specifically.
- **Deck Game Mode:** works, because gamescope draws it.
- **Desktop Linux:** a December 2026 Valve tracker issue says the overlay and screenshot key never work in Electron games there, while Windows and gamescope work ([issue 14079](https://github.com/ValveSoftware/steam-for-linux/issues/14079)) [W].
- **macOS:** one developer reports it not working ([Babylon.js forum](https://forum.babylonjs.com/t/your-experience-with-desktop-runtimes/63031)) [S].

**Risk of `in-process-gpu`:** a graphics driver crash takes down the whole game. Autosave after every decision.

**Design rule:** nothing may require the overlay. Achievements still unlock without it; only the pop-up is missing.

## 7. Controllers: the main technical risk

**What is reported.** All of these are developer reports; I could not reproduce them here.

| Source | Report |
|---|---|
| [Electron issue 45732](https://github.com/electron/electron/issues/45732) [W] | Since Electron 27, controllers do nothing on Steam when Steam Input is on. Windows only; versions 27 to 35 listed; 26 was the last good one |
| [Electron issue 45989](https://github.com/electron/electron/issues/45989) [W] | Same, only when started from Steam. The reporter blames Chromium and mentions only patching it or hidden flags as workarounds |
| [Phaser forum, February 2025](https://phaser.discourse.group/t/steam-electron-and-steam-input-issue/15161) [S] | Same symptom since Electron 27; no reply |
| [Proton issue 8154](https://github.com/ValveSoftware/Proton/issues/8154) [W] | Electron app under Proton on the Deck sees no controller, not even the built-in controls. Turning Steam Input off did not help on the Deck |

**Likely cause: found in Chromium's source.** I compared the Windows gamepad code at the exact Chromium version of each Electron release [S for the code, I for the link to the reports].

| Electron | Chromium | Windows gamepad reader | Can XInput be restored? |
|---|---|---|---|
| 26 | [116](https://raw.githubusercontent.com/chromium/chromium/116.0.5845.188/device/gamepad/public/cpp/gamepad_features.cc) | XInput | It is the default |
| 27 to 41 | [118](https://raw.githubusercontent.com/chromium/chromium/118.0.5993.54/device/gamepad/public/cpp/gamepad_features.cc) to 146 | Windows.Gaming.Input | Yes: `--disable-features=EnableWindowsGamingInputDataFetcher` |
| 42 to 45 | 148 to [156](https://raw.githubusercontent.com/chromium/chromium/156.0.8078.159/device/gamepad/gamepad_platform_data_fetcher.h) | Windows.Gaming.Input | **No, the option was removed** |

The default changed in exactly the version where the reports begin.

**Conflict:** Valve's documentation says the overlay hooks XInput, DirectInput, RawInput *and* Windows.Gaming.Input ([gamepad emulation](https://partner.steamgames.com/doc/features/steam_controller/steam_input_gamepad_emulation_bestpractices)) [S]. The reports say it fails in Electron. I found no report for or against Electron 42 to 45. Only a test with a real Steam client settles it.

**Why we cannot shrug it off.** Valve says about a quarter of controller sessions in 2020 used Steam Input, including nearly half of PlayStation sessions (same page) [S]. On the Deck everything goes through it.

**Plan: the game asks for actions, never for buttons.** Use names such as `ok`, `back`, `light` (the switch), `trick`, `menu` (the list is `Key` in `src/engine/input.ts`). Feed them from several sources, all active at once:

1. **Steam Input API, read in the main process and sent to the game by IPC.** It talks to Steam directly and does not involve Chromium's gamepad code [I]. Valve recommends it for Deck Verified, and it supplies the correct button pictures as PNG or SVG files. `steamworks-ffi-node` has every call needed: `setInputActionManifestFilePath`, `runFrame`, `getDigitalActionData`, `getDigitalActionOrigins`, `getGlyphPNGForActionOrigin`. Its README warns that this part was only tested with a virtual gamepad.
2. **XInput read directly in the main process** through `koffi`. This is the same Windows interface that worked in Electron 26. My short reader is below; I checked the memory layout (12 and 16 bytes) but could not run it on Windows.
3. **`navigator.getGamepads()`** for launches outside Steam and for Linux.
4. **Keyboard and mouse**, always on. Valve asks for mixed input to work at the same time.

**Emergency fallback:** Electron 41.10.7 with `--disable-features=EnableWindowsGamingInputDataFetcher`. Our shell passes its self-test on it, on Linux [T]. Electron ended support for that version on 24 August 2026, so use it only if sources 1 and 2 both fail. Put both feature names into one switch, `disable-features=HardwareMediaKeyHandling,EnableWindowsGamingInputDataFetcher`, because a second `disable-features` replaces the first.

```js
// Reads Xbox-style pads directly in the main process. Windows only; elsewhere it returns null.
const SLOTS = 4, OK = 0;
exports.open = (koffi) => {
  const PAD = koffi.struct('XINPUT_GAMEPAD', { wButtons: 'uint16', bLeftTrigger: 'uint8', bRightTrigger: 'uint8', sThumbLX: 'int16', sThumbLY: 'int16', sThumbRX: 'int16', sThumbRY: 'int16' });
  const STATE = koffi.struct('XINPUT_STATE', { dwPacketNumber: 'uint32', Gamepad: PAD });
  exports.sizes = [koffi.sizeof(PAD), koffi.sizeof(STATE)];            // must be 12 and 16
  if (process.platform !== 'win32') return null;
  const get = koffi.load('xinput1_4.dll').func('uint32 __stdcall XInputGetState(uint32 slot, _Out_ XINPUT_STATE *state)');
  return () => { for (let i = 0; i < SLOTS; i++) { const s = {}; if (get(i, s) === OK) return { slot: i, ...s.Gamepad }; } return null; };
};
```

**Latency note:** `steamworks.js` refreshes Steam's data only 30 times a second (`setInterval(runCallbacks, 1000 / 30)`), which can add up to 33 ms. With the ffi binding, call `runFrame()` right before each read at 120 Hz or more, and send an IPC message only when something changed.

**Steamworks settings for this:** opt all controller types into Steam Input, tick "Any Future Devices", and choose "Custom Configuration (Bundled with Game)" under Steam Input Template ([guide](https://partner.steamgames.com/doc/features/steam_controller/getting_started_for_devs), [manifest format](https://partner.steamgames.com/doc/features/steam_controller/action_manifest_file)) [S].

**Native Linux is no escape.** Chromium on Linux finds controllers only through `libudev`. Valve's runtime guide says `libudev` gives no hot-plug and no guaranteed device list inside the Steam container, and recommends the Steam Input API or SDL instead ([guide, in the published source package](https://repo.steampowered.com/steamrt4/images/latest-container-runtime-depot/sources/)) [S].

## 8. Building Windows, Linux and macOS packages on Linux without wine

Both tools work. Neither needs wine, because both now write Windows resources with `resedit` instead of `rcedit`.

| Tested on this machine [T] | @electron/packager 20.3.1 | electron-builder 26.18.0 `--dir` |
|---|---|---|
| Windows x64 | 2.9 s | 5.1 s |
| Linux x64 | 1.0 s | 3.4 s |
| macOS, unsigned | 2.0 s (arm64) | 3.6 s |
| Icon, version info, manifest | Correct when read back | Correct, but `OriginalFilename` is empty |
| Asar integrity hash | Written and matches | Written and matches |
| Fuses | Separate `@electron/fuses` call | Built-in `electronFuses` |
| Trim languages | Small hook (below) | Built-in `electronLanguages` |

**Choice: `@electron/packager` plus `@electron/fuses`.** Steam does its own installing and updating, so an installer builder adds nothing. It also pulls in far less code: 56 npm packages in my test project, against 284 [T].

**Sizes [T]:**

| Build | On disk | xz-compressed |
|---|---|---|
| Windows x64, 3 languages kept | 313 MiB | 104.6 MiB |
| Linux x64, 3 languages kept | 270 MiB | about 89 MiB |
| macOS arm64, all languages | 270 MiB | about 81 MiB |

- Unused Chromium languages cost 49 MB on disk on Windows. Keep `en-US`, `es` and `es-419`.
- `dxcompiler.dll` (26 MB) appears to serve only WebGPU [I]. Removing it would save about 7 MiB of download. Try it only when a Windows PC is available.
- Steam uses its own compression, so real download sizes will differ a little.

**Traps I hit:**
- **An `ignore` deny-list leaked my test saves and logs into the shipped `app.asar`.** Use an allow-list, as in section 18, and list the archive after every build.
- Since Electron 42, `npm install` does not fetch the binary. `packager` downloads its own copy; for development run `npx install-electron`.
- `packager`, `fuses` and `asar` are ES modules and need Node 22.12 or later.
- `electron-builder --mac --dir` ignored the configured arm64 target and built x64. Name the architecture on the command line.
- Building for macOS on Linux cannot embed the asar integrity hash, because `codesign` is missing.
- I did not test a universal macOS build. Single-architecture builds work.

## 9. Asar, fuses and security settings

**Asar:** pack everything, but unpack native files with `asar: { unpack: '**/*.{node,dll,so,dylib}' }`. Windows cannot load a DLL from inside an archive.

**Fuses.** The defaults are loose: `ELECTRON_RUN_AS_NODE`, `NODE_OPTIONS`, `--inspect` and extra `file://` rights are all enabled ([docs](https://raw.githubusercontent.com/electron/electron/45-x-y/docs/tutorial/fuses.md)). Set:

| Fuse | Value | Effect |
|---|---|---|
| RunAsNode | off | The exe cannot be used as a plain Node runtime. Confirmed blocked [T] |
| EnableNodeOptionsEnvironmentVariable | off | No code injection by environment variable |
| EnableNodeCliInspectArguments | off | No debugger by command line |
| OnlyLoadAppFromAsar | on | No loose `app` folder takes over |
| EnableEmbeddedAsarIntegrityValidation | on, except macOS builds made on Linux | A changed `app.asar` stops the game. Windows and macOS only; Linux ignores it ([docs](https://raw.githubusercontent.com/electron/electron/45-x-y/docs/tutorial/asar-integrity.md)) |
| GrantFileProtocolExtraPrivileges | off | We use `game://`, not `file://` |

Fuses are tamper resistance, not copy protection. If you want modding later, leave asar integrity off.

**Runtime security in the shell.** Confirmed by the self-test [T]: no Node in the page, a Content-Security-Policy that blocks every remote request, a private `game://` protocol that refuses paths outside the game folder, no pop-ups, no navigation away, permission requests refused (checked with notifications), and save names limited to lowercase letters, digits, `-` and `_`. Also switched on, but not separately tested: sandboxed renderer, context isolation, and IPC that checks its sender.

**Do not add `--no-sandbox` on Windows.** It is for Linux only (section 15).

## 10. Saves and Steam Cloud

**Where files go:**

| System | Folder |
|---|---|
| Windows and Proton | `%APPDATA%\StudioName\GameTitle\` |
| macOS | `~/Library/Application Support/StudioName/GameTitle/` |
| Linux | `$XDG_DATA_HOME` or `~/.local/share`, then `/StudioName/GameTitle/` |

| Inside it | Content | In the cloud? |
|---|---|---|
| `saves/<SteamID64>/*.json` | Runs, endings, unlocks | Yes |
| `settings.json` | Fullscreen, volume, text size | No. Valve asks for graphics settings per device |
| `webdata/` | Chromium profile and caches | Never |
| `crashes/`, `game.log` | Diagnostics | No |

Two details matter:
- By default Electron mixes Chromium's cache into the same folder as your files. Setting `sessionData` to a subfolder separates them [T].
- Electron's normal Linux folder is `~/.config`, but Auto-Cloud has no root for it. It does have `LinuxXdgDataHome`, so use `~/.local/share`.

**Auto-Cloud setup** ([Valve](https://partner.steamgames.com/doc/features/cloud)) [S]:

| Field | Value |
|---|---|
| Root | `WinAppDataRoaming` |
| Subdirectory | `StudioName/GameTitle/saves/{64BitSteamID}` |
| Pattern | `*.json` |
| OS | Cross-Platform (Valve recommends this even for Windows-only games) |
| Recursive | off |
| Root overrides, only if those builds ship | Linux: `LinuxXdgDataHome`; macOS: `MacAppSupport`; same subdirectory |
| Quota | Must be set. My suggestion: 10 MB and 50 files |

- Test in the Steam console with `testappcloudpaths <AppID>` and `set_spew_level 4 4`.
- Use Auto-Cloud, not the Cloud API. It needs no code and works the same without Steam.
- Leave Dynamic Cloud Sync off. Valve warns of data loss in games that do not handle its callbacks.
- A demo can share its saves with the full game through "Shared cloud APP ID".
- Auto-Cloud syncs only at start and exit, so a clean quit matters.

**Saving safely:** write a temporary file, flush it, keep the old one as `.bak`, then rename. Fall back to `.bak` if the main file is broken. The shell does this [T]. Do not use `localStorage` or IndexedDB for progress: they live in Chromium's database files, which Auto-Cloud cannot merge.

## 11. Window, fullscreen, zoom and developer tools

- **Fullscreen:** use the window's fullscreen (`fullscreen: true`, `setFullScreen`), on by default. Do not use the web page's fullscreen, because Esc leaves it by default and we want Esc for pause. Valve wants fullscreen when the `SteamTenfoot` variable is set ([guide](https://partner.steamgames.com/doc/features/steam_controller/getting_started_for_devs)) [S].
- **Shortcuts:** F11 and Alt+Enter toggle fullscreen, and the choice is saved.
- **Any size must work.** My fullscreen test window came out 1279 x 799. Scale from a fixed design size and letterbox; never assume exact pixels.
- **Sharpness:** size the canvas at CSS size times `devicePixelRatio`, and update it when the window moves to another monitor.
- **Zoom:** `webContents.setZoomMode('disabled')` in Electron 45. It does not exist in Electron 41, where `setVisualZoomLevelLimits(1, 1)` is the substitute.
- **Menu:** `Menu.setApplicationMenu(null)` also removes Ctrl+R, Ctrl+W, Ctrl+Plus and Ctrl+Shift+I. On macOS keep the app menu so Cmd+Q works.
- **Developer tools:** `devTools: !app.isPackaged`. They open in development and not in the packaged game [T].
- **Sound:** set `autoplayPolicy: 'no-user-gesture-required'`, or the title music stays silent until the first click. Disable `HardwareMediaKeyHandling` so keyboard media keys do not pause the soundtrack.
- **Background:** `backgroundThrottling: false`; pause the game yourself when it loses focus.
- **Quit:** Valve's reviewers check for an in-game way to quit ([review process](https://partner.steamgames.com/doc/store/review_process)) [S].

## 12. Crash handling

- **Keep crash dumps local:** `crashReporter.start({ uploadToServer: false })`. No server, no privacy text needed. Tell players where the folder is.
- **Rename the Windows crash helper.** Electron ships `electron_wer.dll`, which must be renamed to `<exe name>_wer.dll` when the exe is renamed ([docs](https://raw.githubusercontent.com/electron/electron/45-x-y/docs/api/crash-reporter.md)) [S]. The packager does not do this [T]; the hook in section 18 does.
- **Catch start-up errors.** My first shell had a real bug: an error inside `app.whenReady()` left an invisible process running, which Steam would show as "running" with no window. The shell now logs the error, shows a message and exits. A forced failure exited with an error code and left nothing running [T; the automated test skips the message box].
- **Page crash:** reload once, because the game autosaves. With a forced crash, the page came back by itself and the save was intact [T]. On a second crash, show an error box with the log path.
- **GPU crash:** with `in-process-gpu` this ends the whole game, and nothing can catch it. Autosave after every decision.
- **WebGL context loss:** handle `webglcontextlost` and `webglcontextrestored` by rebuilding textures. Driver updates and sleep can cause it.
- **Ignore Steam Error Reporting.** It handles 32-bit Windows programs only and is near its end of life ([Valve](https://partner.steamgames.com/doc/features/error_reporting)) [S].

## 13. Performance and input latency

| Measured here, all in software rendering [T] | Result |
|---|---|
| WebGL2 test scene, 1280x800, llvmpipe | about 60 fps |
| Same with SwiftShader | about 61 fps |
| Default switches on a machine without a usable GPU | **No WebGL2 at all** |
| Memory of the empty shell on Linux, all processes | about 360 MiB |

- **Keep the two fallback switches** `ignore-gpu-blocklist` and `enable-unsafe-swiftshader`. Without them, a player with a blocked driver gets a black screen. Automated tests on a server need them too.
- **Frame rate varies:** screens run at 60, 90, 120, 144 Hz and more. Move everything by elapsed time, and cap one step at about 100 ms so waking from sleep does not skip a turn.
- **Latency:** I found no measured comparison of Electron and native games. Chrome offers a `desynchronized: true` canvas option to cut a few milliseconds ([Chrome docs](https://developer.chrome.com/blog/desynchronized)) [S], but it may interfere with the overlay [I]. Our duel is decided by reading tells, not by single frames, so leave it off.
- **Do not time a mechanic tighter than about 100 ms.** Steam Input, the browser and a TV can together add that much [I].
- **Video:** use VP9 or AV1, never Windows Media formats ([Valve](https://partner.steamgames.com/doc/steamdeck/recommendations)) [S].

## 14. Code signing

**Windows: worth paying for.**
- SmartScreen judges downloaded files. **Smart App Control** on Windows 11 checks every executable, not only downloaded ones, and blocks unsigned files without a good reputation ([Microsoft](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation)) [S].
- It has hit a Steam game: a player reports [Menace.exe blocked](https://steamcommunity.com/app/2432860/discussions/0/568176211023434607/) with error 0x11C7, apparently because the file was unsigned [S].
- An unsigned game starts from zero reputation **after every update** [S].
- Expensive EV certificates no longer skip the warning [S].

| Way to sign | Who | Cost |
|---|---|---|
| Microsoft Artifact Signing | Companies in the USA, Canada, EU, UK, Australia, New Zealand, Japan, South Korea, Singapore, Switzerland, Norway, Israel. **Individuals only in the USA and Canada** ([rules](https://learn.microsoft.com/en-us/azure/artifact-signing/quickstart)) [S] | From $9.99 a month [S] |
| Certum cloud, SSL.com eSigner, SignPath and others | Check each provider | Not checked |

- [jsign 7.7](https://ebourg.github.io/jsign/) signs from Linux and supports all of these [S]. I signed the packaged exe on Linux with a test certificate [T].
- **Sign last**, after icon, fuses and the DLL rename; any later change breaks the signature. Sign every unsigned `.exe`, `.dll` and `.node`: the game exe, `ffmpeg.dll`, `vk_swiftshader.dll`, `vulkan-1.dll`, `dxcompiler.dll`, the crash helper and the Steam binding. `steam_api64.dll` and `d3dcompiler_47.dll` are already signed [T].
- Signing is not a Steam requirement. If there is no budget, ship unsigned and pin a help post.

**macOS: skip at launch.** Valve requires 64-bit and notarised apps, with two entitlements: `disable-library-validation` and `allow-dyld-environment-variables` ([Valve](https://partner.steamgames.com/doc/store/application/platforms)) [S]. That needs a paid Apple Developer account. `rcodesign` 0.29.0 signed the app on Linux with a test identity [T] and also has notarisation commands. macOS is 2.25% of Steam users ([survey, November 2026](https://store.steampowered.com/hwsurvey/)) [S].

## 15. Steam Deck and Linux

**Decision: no native Linux depot at launch. Let Proton run the Windows build.** Valve tests a Linux build first if one exists, then the Windows build if that fails, and publishes the better result ([compatibility](https://partner.steamgames.com/doc/steamhardware/compat)) [S]. So a weak Linux build only adds work.

If a native build is wanted later, this is what I found by running Electron 45.8.2 inside Valve's real runtime images:

| Runtime | Result [T] |
|---|---|
| Steam Linux Runtime 4.0 | **Does not start:** `libgtk-3.so.0` is missing. Runs after adding three GTK libraries (about 10 MB) next to the exe |
| Steam Linux Runtime 3.0 (sniper) | Starts, about 61 fps |
| Steam Linux Runtime 2.0 (soldier) | `libgbm` is missing, and Valve does not support releasing games on it [S] |
| Legacy 1.0 (scout) | Used if you choose nothing; not tested |

- **Choose sniper explicitly** under Installation > Linux Runtime.
- **Put `--no-sandbox --ozone-platform=x11` in the launch option's Arguments field.** Setting them in code with `app.commandLine.appendSwitch` had no effect [T].
- Use X11: an [NVIDIA crash with native Wayland](https://github.com/ValveSoftware/steam-runtime/issues/830) is reported for Electron 42 [W].
- `steamworks.js` 0.4.0 needs a newer glibc (2.34) than sniper has (2.31). It works only when the player's own system is newer. The forks need 2.30.
- Give the install folder a plain ASCII name, leave Working Dir empty, and do not touch `LD_LIBRARY_PATH` or `LD_PRELOAD` [S].

**On the Deck through Proton:** the Windows switches stay as they are. Whether `in-process-gpu` causes trouble under Proton is untested; `--safe-graphics` removes it for a quick comparison.

## 16. Deck Verified: requirements and what they mean for this game

Requirements are from Valve's [compatibility page](https://partner.steamgames.com/doc/steamhardware/compat) [S]. The right column is my recommendation.

| Requirement | Design decision |
|---|---|
| Default controller setup reaches all content, with no settings to change | The cursor jumps from card to card, to the lamps and to the switch; the shop and every menu work with stick and buttons |
| Button pictures match the device; no keyboard or mouse pictures while a pad is active | Take pictures from Steam Input; switch on the last device used |
| Text entry must open the on-screen keyboard | **No typing anywhere.** |
| 30 fps at 1280x800 on Deck, 1080p on Steam Machine | Easy for 2D; test the heaviest effects |
| Smallest character at least 9 px high at 1280x800; Valve suggests 12 | **Font size 28 px or more on a 1920x1080 layout**, about 19 px on the Deck, so even small letters are about 9 px high |
| Supports 1280x800 | Layout works at 16:10 and 16:9 without cutting anything |
| No warnings about unsupported hardware | No "your GPU is not supported" pop-ups |
| No launcher | None |

- Valve also recommends a text-size setting and good contrast. Handwritten-style fonts in Spanish and English need this check most.
- **Valve's page contradicts itself:** one line says Deck Verified guarantees Steam Machine Verified, another says the ratings are independent [S]. Design for the Deck and both are covered.
- The review never blocks release, and takes about a week.

**What Valve found in comparable games** (Steam store compatibility data, read 26 December 2026) [S]:

| Game | Technology | Deck | Failed on |
|---|---|---|---|
| Cookie Clicker | Electron | Playable | Button pictures, small text |
| Bitburner | Electron | Playable | Button pictures, on-screen keyboard |
| shapez | Electron | Playable | Default controller setup, button pictures |
| CrossCode | NW.js | Playable | Default controller setup |

All four pass on performance. Every failure is a design matter that we can plan for.

## 17. Steamworks settings and upload

**Settings checklist:**
- [ ] Launch option for Windows: `GameTitle.exe`, no arguments. One option only, so Steam shows no choice window.
- [ ] Installation > Redistributables: Visual C++ x64, if any steamworks.js variant is used. Valve reviews on clean machines. Without it the binding cannot load: our shell should still start, because it catches that error, but achievements would silently not work [I].
- [ ] Steam Input: all controllers opted in, bundled configuration.
- [ ] Steam Cloud: section 10. Use "developers only" until tested.
- [ ] Languages: English, Spanish - Spain (`spanish`) and Spanish - Latin America (`latam`) are separate entries ([list](https://partner.steamgames.com/doc/store/localization/languages)) [S]. Tick only what the game really contains.
- [ ] Achievements: unique names and icons, suitable for all ages.
- [ ] Store images: no gore, even for an adult-rated game ([review process](https://partner.steamgames.com/doc/store/review_process)) [S].
- [ ] Content survey (`steam/store/forms/content-survey.en.md`): **declare which parts were made with AI**. Valve asks for this explicitly [S].

**Upload from Linux:** `steamcmd` has a Linux version. A script can put a build live on a test branch, but not on the default branch; that needs a click in Steamworks ([docs](https://partner.steamgames.com/doc/sdk/uploading)) [S]. Not tested: it needs a Steamworks account.

```
"AppBuild"
{
  "AppID" "1000"
  "Desc" "0.1.0"
  "ContentRoot" "../release/GameTitle-win32-x64/"
  "BuildOutput" "../steam_output/"
  "SetLive" "beta"
  "Depots"
  {
    "1001"
    {
      "FileMapping" { "LocalPath" "*" "DepotPath" "." "recursive" "1" }
      "FileExclusion" "steam_appid.txt"
    }
  }
}
```

Steam updates files in pieces of about 1 MB. Keep big assets as separate files instead of one large shuffled archive, and updates stay small.

## 18. Recommended setup

This exact code passed its self-test in development and as a packaged Linux build, and it packages for Windows [T]. It has **not** run on Windows.

**Versions:** Electron 45.8.2 (exact), @electron/packager 20.3.1, @electron/fuses 2.1.3, steamworks.js 0.4.0 now, steamworks-ffi-node 0.13.0 once the Steamworks SDK can be downloaded. Look at Electron 46 in late January, then freeze the version for release.

**Switches:**

| Switch | Where | Why |
|---|---|---|
| `in-process-gpu` | Windows | Steam overlay |
| `disable-direct-composition` | Windows | Steam overlay |
| `ignore-gpu-blocklist` | all | WebGL on old drivers |
| `enable-unsafe-swiftshader` | all | Software WebGL as a last resort |
| `disable-features=HardwareMediaKeyHandling` | all | Media keys do not pause music |
| `--no-sandbox --ozone-platform=x11` | Linux, on the command line only | Steam's container, Wayland crashes |

**Our own flags for players and testing:** `--safe-graphics` (no overlay switches), `--keep-dcomp`, `--no-steam`.

**`package.json`**
```json
{
  "name": "game-desktop",
  "productName": "Game Title",
  "version": "0.1.0",
  "description": "Desktop shell",
  "author": "Studio Name",
  "private": true,
  "main": "dist/main/main.cjs",
  "engines": { "node": ">=22.12.0" },
  "scripts": {
    "build": "node scripts/build.mjs",
    "start": "npm run build && electron .",
    "pack:win": "npm run build && node scripts/pack.mjs win32 x64",
    "pack:linux": "npm run build && node scripts/pack.mjs linux x64",
    "pack:mac": "npm run build && node scripts/pack.mjs darwin arm64"
  },
  "dependencies": { "steamworks.js": "0.4.0" },
  "devDependencies": {
    "@electron/fuses": "2.1.3",
    "@electron/packager": "20.3.1",
    "electron": "45.8.2",
    "esbuild": "0.28.2",
    "typescript": "7.1.2"
  }
}
```

**`src/main/main.cjs`**
```js
const { app, BrowserWindow, Menu, crashReporter, dialog, ipcMain, net, protocol, session, shell } = require('electron');
const fs = require('node:fs'); const os = require('node:os'); const path = require('node:path'); const { pathToFileURL } = require('node:url');
const steam = require('./steam.cjs'); const makeSaves = require('./saves.cjs');
const STUDIO = 'StudioName', GAME = 'GameTitle';  // plain ASCII: these become Steam Auto-Cloud paths

// ---- 1. Paths. Before anything touches userData, and before the single-instance lock.
const base = process.platform === 'linux' ? (process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local/share')) : app.getPath('appData');
const root = path.join(base, STUDIO, GAME);
app.setPath('userData', root);                           // our own files only
app.setPath('sessionData', path.join(root, 'webdata'));  // Chromium profile and caches: never synced
app.setPath('crashDumps', path.join(root, 'crashes'));
fs.mkdirSync(root, { recursive: true });
const log = (...a) => { const l = `${new Date().toISOString()} ${a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ')}\n`; try { fs.appendFileSync(path.join(root, 'game.log'), l); } catch {} if (!app.isPackaged) process.stdout.write(l); };
const fatal = (e) => {                                   // without this, a start-up error leaves an invisible process that Steam shows as "running"
  log('fatal', String(e?.stack || e));
  if (!process.env.SHELL_SELFTEST) dialog.showErrorBox('Game Title', `The game could not start.\nLog: ${path.join(root, 'game.log')}`);
  app.exit(1);
};
process.on('uncaughtException', fatal); process.on('unhandledRejection', fatal);
crashReporter.start({ uploadToServer: false });           // local minidumps only

if (steam.relaunchThroughSteam()) { log('relaunching through Steam'); app.exit(0); }
if (!app.requestSingleInstanceLock()) { log('already running'); app.exit(0); }

// ---- 2. Switches. Before 'ready'. --safe-graphics is the player-facing escape hatch (Steam launch options).
const safe = process.argv.includes('--safe-graphics');
const sw = (k, v) => v === undefined ? app.commandLine.appendSwitch(k) : app.commandLine.appendSwitch(k, v);
if (process.platform === 'win32' && !safe) {             // lets the Steam overlay hook the process that presents
  sw('in-process-gpu');
  if (!process.argv.includes('--keep-dcomp')) sw('disable-direct-composition');
}
sw('ignore-gpu-blocklist'); sw('enable-unsafe-swiftshader');   // WebGL still works, slowly, on bad drivers
sw('disable-features', 'HardwareMediaKeyHandling');      // media keys must not pause the soundtrack
app.disableDomainBlockingFor3DAPIs();

protocol.registerSchemesAsPrivileged([{ scheme: 'game', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
let win = null, saves = null, reloads = 0;
const settingsFile = path.join(root, 'settings.json');    // per device: not in the cloud
let settings = { fullscreen: true }; try { settings = { ...settings, ...JSON.parse(fs.readFileSync(settingsFile, 'utf8')) }; } catch {}
const saveSettings = () => { try { fs.writeFileSync(settingsFile, JSON.stringify(settings)); } catch (e) { log('settings', String(e)); } };
const setFullscreen = (on) => { settings.fullscreen = !!on; saveSettings(); win?.setFullScreen(!!on); };

const handle = (ch, fn) => ipcMain.handle(ch, (e, ...a) => { if (!e.senderFrame?.url.startsWith('game://app/')) throw new Error('blocked'); return fn(...a); });

app.whenReady().then(() => {
  if (process.env.SHELL_SELFTEST === 'fail') throw new Error('forced start-up failure');
  const steamOk = steam.init();                          // before the first window
  const info = steam.info(); log('start', app.getVersion(), process.versions.electron, { steamOk, err: info.error });
  saves = makeSaves(path.join(root, 'saves', info.userId));

  const www = path.join(__dirname, '../renderer');
  protocol.handle('game', async (req) => {
    const u = new URL(req.url); const f = path.normalize(path.join(www, decodeURIComponent(u.pathname)));
    if (u.host !== 'app' || !f.startsWith(www + path.sep)) return new Response('forbidden', { status: 403 });
    try { return await net.fetch(pathToFileURL(f).toString()); } catch { return new Response('not found', { status: 404 }); }
  });
  session.defaultSession.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));

  handle('app:info', () => ({ version: app.getVersion(), platform: process.platform, locale: app.getLocale(), steam: steam.info(), fullscreen: win.isFullScreen() }));
  handle('save:read', (n) => saves.read(n)); handle('save:write', (n, d) => saves.write(n, d));
  handle('steam:unlock', (id) => steam.unlock(String(id)));
  handle('win:fullscreen', (on) => setFullscreen(on)); handle('app:quit', () => { app.quit(); });

  if (process.platform === 'darwin') Menu.setApplicationMenu(Menu.buildFromTemplate([{ role: 'appMenu' }])); // keep Cmd+Q
  else Menu.setApplicationMenu(null);                    // removes Ctrl+R, Ctrl+W, Ctrl+Plus, Ctrl+Shift+I

  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 960, minHeight: 540, useContentSize: true, show: false,
    fullscreen: settings.fullscreen, backgroundColor: '#000000', title: 'Game Title', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), sandbox: true, contextIsolation: true, nodeIntegration: false,
      devTools: !app.isPackaged, backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required', spellcheck: false, navigateOnDragDrop: false }
  });
  const wc = win.webContents;
  if (wc.setZoomMode) wc.setZoomMode('disabled'); else wc.setVisualZoomLevelLimits(1, 1); // setZoomMode is missing in Electron 41
  wc.setWindowOpenHandler(({ url }) => { if (/^https:\/\/(store\.steampowered\.com|steamcommunity\.com)\//.test(url) && !steam.openUrl(url)) shell.openExternal(url); return { action: 'deny' }; });
  wc.on('will-navigate', (e) => e.preventDefault());
  wc.on('before-input-event', (e, i) => {
    if (i.type === 'keyDown' && (i.key === 'F11' || (i.key === 'Enter' && i.alt))) { e.preventDefault(); setFullscreen(!win.isFullScreen()); }
    if (i.key === 'F12' && !app.isPackaged && i.type === 'keyDown') wc.toggleDevTools();
  });
  wc.on('render-process-gone', (_e, d) => {              // the game autosaves, so one silent reload is safe
    log('renderer gone', d); if (d.reason === 'clean-exit') return;
    if (reloads++ < 1) wc.reload(); else { dialog.showErrorBox('Game Title', `The game stopped working (${d.reason}).\nLog: ${path.join(root, 'game.log')}`); app.exit(1); }
  });
  win.once('ready-to-show', () => { win.show(); win.focus(); });
  win.loadURL('game://app/index.html');
  if (process.env.SHELL_SELFTEST) { try { require('./selftest.cjs')(win, app, root, log); } catch {} } // file is absent from Steam builds
});
app.on('child-process-gone', (_e, d) => log('child gone', d));
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
```

**`src/main/steam.cjs`** (the only file that knows the binding)
```js
// The ONLY file that knows which Steam binding is used. Everything degrades to no-ops without Steam.
const { app } = require('electron');
const APP_ID = 480; // replace with the real AppID
const STEAM_BUILD = require('../../package.json').steamBuild === true; // set by pack.mjs only for the Steam depot
let client = null, sw = null, error = null;
try { sw = require('steamworks.js'); } catch (e) { error = e; }
exports.relaunchThroughSteam = () => {            // call before anything else
  if (!sw || !STEAM_BUILD || !app.isPackaged || process.argv.includes('--no-steam')) return false;
  // Returns true even when Steam is not installed: the process then just quits. Hence the build flag.
  try { return sw.restartAppIfNecessary(APP_ID); } catch { return false; }
};
exports.init = () => {                            // call before the first BrowserWindow
  if (!sw || process.argv.includes('--no-steam')) return false;
  try { client = sw.init(APP_ID); return true; } catch (e) { error = e; return false; }
};
exports.info = () => ({
  ok: !!client, error: error ? String(error.message || error) : null,
  userId: client ? String(client.localplayer.getSteamId().steamId64) : 'local',
  language: client ? client.apps.currentGameLanguage() : null,   // 'english', 'spanish', 'latam'
  deck: client ? client.utils.isSteamRunningOnSteamDeck() : false
});
exports.unlock = (id) => { try { return !!client && client.achievement.activate(id); } catch { return false; } };
exports.openUrl = (url) => { try { if (client) { client.overlay.activateToWebPage(url); return true; } } catch {} return false; };
```

**`src/main/saves.cjs`**
```js
const fs = require('node:fs'); const path = require('node:path');
const NAME = /^[a-z0-9_-]{1,40}$/;                // no paths or dots from the renderer
module.exports = (dir) => {
  fs.mkdirSync(dir, { recursive: true });
  const file = (n) => { if (!NAME.test(n)) throw new Error('bad save name'); return path.join(dir, n + '.json'); };
  const parse = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
  return {
    read: (n) => parse(file(n)) ?? parse(file(n) + '.bak'),
    write: (n, data) => {                         // atomic: temp file, fsync, keep .bak, rename
      const f = file(n), tmp = f + '.tmp', fd = fs.openSync(tmp, 'w');
      try { fs.writeFileSync(fd, JSON.stringify(data)); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
      if (parse(f)) fs.copyFileSync(f, f + '.bak');
      fs.renameSync(tmp, f); return true;
    }
  };
};
```

**`src/main/preload.cjs`**
```js
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('shell', {
  info: () => ipcRenderer.invoke('app:info'),
  read: (name) => ipcRenderer.invoke('save:read', name),
  write: (name, data) => ipcRenderer.invoke('save:write', name, data),
  unlock: (id) => ipcRenderer.invoke('steam:unlock', id),
  setFullscreen: (on) => ipcRenderer.invoke('win:fullscreen', on),
  quit: () => ipcRenderer.invoke('app:quit')
});
```

**`src/renderer/index.html`**
```html
<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob:; font-src 'self'; connect-src 'self'">
<title>Game Title</title><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}canvas{display:block;width:100vw;height:100vh;cursor:none}</style></head>
<body><canvas id="c"></canvas><script src="game.js"></script></body></html>
```

**`scripts/build.mjs`**
```js
import { build } from 'esbuild'; import fs from 'node:fs/promises';
await fs.rm('dist', { recursive: true, force: true }); await fs.mkdir('dist/renderer', { recursive: true });
await build({ entryPoints: ['src/renderer/game.ts'], bundle: true, minify: true, format: 'iife', target: 'chrome156', outfile: 'dist/renderer/game.js' });
await fs.copyFile('src/renderer/index.html', 'dist/renderer/index.html'); await fs.cp('src/main', 'dist/main', { recursive: true });
```

**`scripts/pack.mjs`**
```js
import { packager } from '@electron/packager'; import { flipFuses, FuseVersion, FuseV1Options as F } from '@electron/fuses';
import fs from 'node:fs/promises'; import path from 'node:path';
const [platform, arch] = process.argv.slice(2); const EXE = 'GameTitle'; const KEEP = new Set(['en-US', 'es', 'es-419']);
const NATIVE = { win32: 'win64', linux: 'linux64', darwin: 'osx' }[platform];
const [out] = await packager({
  dir: '.', out: 'release', overwrite: true, platform, arch, prune: true, name: EXE, executableName: EXE, icon: 'build-res/icon',
  asar: { unpack: '**/*.{node,dll,so,dylib}' },          // native files must be real files on disk
  ignore: (p) => {                                       // allow-list: a deny-list once shipped our test saves
    if (['', '/package.json', '/dist', '/node_modules', '/node_modules/steamworks.js'].includes(p)) return false;
    if (p.startsWith('/dist/')) return p.endsWith('.map') || (process.env.STEAM_BUILD === '1' && p.endsWith('selftest.cjs'));
    if (!p.startsWith('/node_modules/steamworks.js/')) return true;
    return /\.(d\.ts|md|lib)$/.test(p) || ['win64', 'linux64', 'osx'].some((d) => d !== NATIVE && p.includes(`/dist/${d}`));
  },
  appBundleId: 'com.studioname.gametitle', appCategoryType: 'public.app-category.games', appCopyright: 'Copyright 2027 Studio Name',
  win32metadata: { CompanyName: 'Studio Name', FileDescription: 'Game Title', ProductName: 'Game Title', OriginalFilename: `${EXE}.exe`, InternalName: EXE },
  afterCopy: [async ({ buildPath }) => {                  // buildPath = the app folder before it becomes app.asar
    const f = path.join(buildPath, 'package.json'); const j = JSON.parse(await fs.readFile(f, 'utf8'));
    j.steamBuild = process.env.STEAM_BUILD === '1'; delete j.devDependencies; delete j.scripts; await fs.writeFile(f, JSON.stringify(j));
  }],
  afterComplete: [async ({ buildPath }) => {
    if (platform === 'darwin') return;
    for (const f of await fs.readdir(path.join(buildPath, 'locales'))) if (!KEEP.has(f.replace('.pak', ''))) await fs.rm(path.join(buildPath, 'locales', f));
    if (platform === 'win32') await fs.rename(path.join(buildPath, 'electron_wer.dll'), path.join(buildPath, `${EXE}_wer.dll`)); // crash helper must match the exe name
  }]
});
const bin = platform === 'darwin' ? path.join(out, `${EXE}.app`) : path.join(out, EXE + (platform === 'win32' ? '.exe' : ''));
await flipFuses(bin, { version: FuseVersion.V1, resetAdHocDarwinSignature: false, [F.RunAsNode]: false, [F.EnableNodeOptionsEnvironmentVariable]: false, [F.EnableNodeCliInspectArguments]: false,
  [F.OnlyLoadAppFromAsar]: true, [F.EnableEmbeddedAsarIntegrityValidation]: platform !== 'darwin', [F.GrantFileProtocolExtraPrivileges]: false });
console.log('packed', out);
```

**You add two things:** `src/renderer/game.ts` (the game itself) and `build-res/icon.ico`, `icon.icns`, `icon.png`. I copied these code blocks out of this report into an empty folder, ran the commands below, and got a working development run plus Linux and Windows packages [T].

**Commands:**
```
npm install && npx install-electron
npm start                              # development
npm run pack:win                       # test build, runs without Steam
STEAM_BUILD=1 npm run pack:win         # build for the Steam depot
npm run pack:linux                     # quick check on Linux
```

To switch to `steamworks-ffi-node`, change `steam.cjs`, and in `pack.mjs` let `steamworks-ffi-node`, `koffi`, `@koromix` and the Steam DLL folder through the allow-list and the `unpack` pattern.

## 19. First tests on real hardware, in this order

Do these with the empty shell before building the game around it. They need a Windows PC with Steam. AppID 480 is Valve's public test app: add the packaged exe to Steam as a non-Steam game, and tests 1 to 5 should work without our own Steamworks account [I]. Cloud and the bundled Steam Input configuration need one.

1. **Controller on Windows, started from Steam, Steam Input on.** Print which of the four sources sees it: Steam Input API, XInput, `getGamepads()`, keyboard.
2. **The same on a Steam Deck through Proton,** using the built-in controls.
3. **Overlay on Windows:** Shift+Tab, screenshot key and an achievement pop-up, on NVIDIA, AMD and Intel if possible. Repeat with `--keep-dcomp` and `--safe-graphics`.
4. **Clean Windows 11** without the Visual C++ runtime, and one with Smart App Control on.
5. **Quit and relaunch** ten times; check that no process stays behind.
6. **Cloud:** play on PC, quit, continue on the Deck.
7. **Readability** on the Deck at arm's length, in both languages.

## 20. Conflicts and open questions

| Topic | State |
|---|---|
| Steam Input in Electron 42 to 45 | Unknown. Valve says its hook covers Windows.Gaming.Input; developers say it fails in Electron 27 to 35 |
| `disable-direct-composition` | One report says removing it fixes ghost windows, another says removing it causes a black screen |
| Overlay in current Electron | No source names Electron 43 to 45 |
| Linux runtime | Valve's guide calls 4.0 "the recommended runtime" in one place and says sniper is recommended for now in another. My test decides it: Electron needs sniper |
| Deck and Machine ratings | "Guaranteed" and "independent" on the same page |
| Pipelab fork | Read, never run (the test was blocked) |
| `steamworks-ffi-node` | Loads here; Steam Input part tested by its author only with a virtual gamepad |
| Execute permission of Linux files uploaded from Linux | No guidance found |
| Prices of signing services other than Microsoft's | Not checked |

GitHub issue pages could not be opened from this machine, so every [W] entry deserves a look in a normal browser before relying on details.

## 21. What the finished program taught (tests of 26 December 2026)

Everything here was seen on the packages in `release/`, on Linux and with the Windows package under Wine 9. On 28 December 2026 the package also passed every check of `npm run check:desktop` on a Windows 11 machine at GitHub (build 26100, no graphics card, "Microsoft Basic Render Driver"): 3.4 seconds from the start to the title, full screen, five screen sizes, F11 and Alt+Enter, a crash, a full disk, a save that cannot be opened, Chinese letters. The workflow "Desktop packages" does it again (`.github/workflows/desktop.yml`, "only a test on Windows"). Still missing: a computer with a real graphics card, sound that somebody hears, a real pad, and the real Steam.

1. **"No save" and "a save that cannot be opened" are two things.** A virus scanner, a backup or OneDrive can hold a file on Windows (`EBUSY`, `EPERM`). The first version took that for "no save", began with an empty save and wrote it over the real one. Now the program waits for a second and a half, and then says so and ends (`electron/saves.cjs`, `load`). The `.bak` only stands in for a file that is broken or gone, not for one that is held: the cloud carries only `*.json`, so the `.bak` of a second computer can be weeks old.
2. **A deleted save stays a file.** It says `null`. A file that is newer wins on all computers; a file that is missing may be brought back by the cloud (Valve's page does not say what happens to it).
3. **On Windows a fall of the graphics driver takes the whole program down, without a word and with exit code 0.** That is the price of `in-process-gpu`, which the overlay needs: there is no `child-process-gone` any more. So the program counts its starts in `settings.json` and only takes one back when the first picture is there: after one start that went down the next one is careful (`electron/starts.cjs`).
4. **`app.getPath('appData')` can throw,** before `ready`, and then a program without a window stays in the task list. It needs a second way (`%APPDATA%`) and a message.
5. **The way out must not wait for the driver.** With the graphics inside the main process, `win.destroy()` and `app.quit()` wait until its queue is empty: 9 seconds with software 3D under Wine, and with a shader that never ends the process was still there after 50 seconds, without a window. Steam would call that "running", and nobody could start the game again. A timer cannot catch it, because the main thread itself is waiting. So on Windows the program hides the window, writes everything down and then ends itself with `TerminateProcess` (`end` in `electron/main/leave.cjs`). The same two tests: 0.14 and 0.24 seconds.
6. **`restartAppIfNecessary` also says yes without Steam's files on Linux.** Only packages for Steam ask it (`npm run pack:win -- --steam`); under Wine with Steam in the registry it handed over and ended within 2 seconds.
7. **The Windows package under Wine 9,** good for everything but the picture: the saves, the log, steamworks.js, koffi and XInput work. Windows of Electron 45 crash it in `show()`, and its Direct3D is not enough. It takes a small wrapper around `electron/main.cjs` that never shows the window, plus `--use-angle=swiftshader --enable-unsafe-swiftshader --no-sandbox`, a UTF-8 locale, an empty `TMPDIR` and some fonts under the names Tahoma, Segoe UI and Arial.
