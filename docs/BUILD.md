# Builders' guide

MOTH GIRL BLACKOUT is written in TypeScript and built with Vite. There is no framework: an own small WebGL2 renderer draws the room and Lumi, and everything one can read or press is HTML on top of it. `GAME.md` says what the game is. This page says how it is built.

The first version of the game, a story week, was taken out after commit `1835e23`.

## 1. Start, test, pack

| | |
|---|---|
| `npm install` | once |
| `npm run dev` | the game in a browser, http://127.0.0.1:5173. `npm run dev -- --mode film` does not reload the page while you type |
| `npm run typecheck`, `npm test` | the compiler, and all tests (Vitest). Both have to be quiet before you commit |
| `node tools/lint_text.ts` | checks every text of the game: length, capitals, forbidden words |
| `npm run build` | the finished game in `dist/` |
| `npm run build:demo` | the free demo in `dist-demo/` (chapter 9) |
| `npm run desktop` | the finished game in its Windows, Linux or Mac program (Electron) |
| `npm run pack:win`, `pack:linux`, `pack:mac`, `pack:demo` | the program that goes to Steam, in `release/`. What to do with it: `steam/README.md` |
| `npm run check:desktop` | plays with a packed game: saves, crashes, Steam, the way out |
| `npm run steam:files` | writes the lists for Steam: achievements (`src/content/achievements.ts`, deeds in `src/rules/deeds.ts`) and what the buttons of a pad do (`src/content/pad.ts`). Run it after a change of one of them, or when a language is complete |
| `node tools/phone.mjs` | a light version for the browser of a phone, in `dist-phone/` |

Node 22.18 or newer runs the tools and the tests without a build. That is why `src/rules`, `src/content`, `tools` and `tests` use no enums and no constructor parameter properties.

## 2. A map of the folders

| | |
|---|---|
| `src/main.ts` | The start: loads everything, then opens the title. |
| `src/game.ts` | `Game` holds the parts together and runs the clock. Everybody gets it as `g`. |
| `src/savefile.ts` | What is remembered after the game was closed. |
| `src/rules/` | The rules of the card game, without any picture. See `GAME.md`, "Where it is in the code". |
| `src/table/` | The card table and all its pages: start, shop, result, collection, pause. The same chapter has the list. |
| `src/content/` | Every word of the game, sorted by subject, and the scripts of the scenes. `lang/` is made by a tool. |
| `src/scenes/` | The room (`world.ts`) and what happens in it: title, options, credits, playing a scene (`play.ts`, `stagehand.ts`), drawing her mouth. |
| `src/art/` | How things are drawn: Lumi (`lumi.ts`), cards, icons, window, brush strokes. |
| `src/ui/` | Lines, buttons, pages, shapes of paper, the way keys walk over a page. |
| `src/engine/` | What any game would need: renderer, sound, input, time, languages, save file, the door to the desktop program. |
| `src/lab/` | Three pages for looking at single things (chapter 7). They are not in the finished game. |
| `public/art`, `public/audio` | Pictures and sounds. `docs/AUDIO.md` is about the sounds. |
| `art-src/` | The drawing that every picture of her follows. |
| `tests/` | One file for one subject, in the same folders as `src`. `desktop/` is about `electron/` and `steam/`. |
| `tools/` | Programs for us (chapter 7). |
| `electron/`, `steam/`, `build-res/` | The desktop program (chapter 10), everything for Steam, the icon. |

A subject that needs more than one file has a folder with its own name beside it: `shop.ts`, `shop/`, `shop.css`. Style sheets are imported by the file that needs them, and their classes begin with two letters of their own (`sp-` for the shop).

## 3. How the program works

- **Scenes are async functions**: `(g: Game) => Promise<void>`. `g.flow(scene)` starts one and silently ends the one before. Whatever that one was waiting for never comes, its keys and buttons are gone, and the room is put back in order (`World.reset`). What a scene puts into `ui.layer`, `ui.hud` or `ui.top` is cleared as well.
- **Time belongs to the game.** Never use `setTimeout` in a scene. `await g.wait(ms)`, `await g.dir.tween(ms, (part) => …, ease)`, `await g.dir.until(() => …)` and `g.ticks.add((seconds) => …)` stop when the game is paused, hurry when the player hurries, and end with the scene.
- `g.pause(true)` freezes all of that while a page lies over the game. On such a page use CSS or `element.animate`.
- **The way through the game:** title (`scenes/title.ts`) → start page → nights and shop (`table/flow.ts`) → last picture → bill → next run. The first time a night is reached, one of the seven scenes is played (`table/visit.ts`).
- **The save file** is written after every choice (`g.store()`). `readSave` accepts every old file: it takes what it knows, puts something sensible in the place of what is missing, and drops the rest. A new field needs a default there and nothing else.

### The parts
| | |
|---|---|
| `Game` | `flow, wait, listen` (keys and pointer, until the scene ends) `, store, apply` (after a change of the settings) `, pause, playMusic, first(key)` (true only once in a lifetime) `, bag(name, list)` (nothing comes again before everything was there) `, tr(text, values), data, dir, q` (the address) |
| `World` | The room. A scene sets what it wants, and the room moves there by itself: `candle, noon, moon, rain, full, windowOpen, outside, peek, showTable, fridge` … Also `look(x, y, zoom), shake, dust, cut()` (everything is there at once), the cards on the table, `strand` (the lamps), `things`, `arms`, `dustWriting`. |
| `Lumi` | The puppet. `pose({ eyes, mouth, ant, wings, body, look, blush, hands })`, small moves (`jump nod shake flutter shiver tilt sway`), `drawn` (the mouth that the player drew), `gaze`. All words for a pose: `src/content/types.ts`. |
| Her hands | `hands: 'arms'` lie on the table. A gesture (`chin cheek hush` …) is a painting of its own and lasts until her next face. How they are put together: `src/art/gestures.ts`. |
| `Ui` | The voices: `line(voice, text)` waits for the reader, `put` does not, `hush` ends them. `choose(options)`, `corner('menu' \| 'skip', …)`, `toast`. Layers from below: `hud`, `layer`, `top`. |
| `Nav` (`ui/nav.ts`) | Keys, pad and mouse for a page made of HTML. **Every such page needs one.** Whatever carries the class `sel` is chosen. |
| `Sound` | `g.snd.sfx(name, { vol, rate, delay }), hum(mood), music, layer, ambience, muffle`. The names: `docs/AUDIO.md`. A name that does not exist is silent, never an error. |
| `photo(g, { pose, … }, w, h)` (`scenes/photo.ts`) | A picture of the puppet for a page. It takes about 100 ms, so make it once and not in every frame. |
| `h('button.big#go', { onclick }, …)` (`engine/dom.ts`) | Makes HTML. |
| `ui/ink.ts`, `ui/scrawl.ts`, `art/icons.ts`, `art/brush.ts` | Torn paper, brush strokes, blots, small drawings. |
| `ui/loud.ts` | Words outside of the typed lines: `loud(text)` prints her CAPITALS big, `whole(text)` never tears a Chinese or Japanese word apart, `snug(el, height)` makes a text smaller until it fits. |

## 4. How one picture is made

`Game.loop` runs with every frame of the screen:
1. **`step(seconds)`**: the waiting functions of the scene (`dir`), the `ticks`, the lines (`ui.update`), then the room (`world.update`). Nearly everything that moves is a `Spring` or is damped towards its goal (`engine/ease.ts`), so nobody has to tell it how to get there.
2. **`world.draw()`** paints from back to front: sky, weather and flying figure behind the glass, the room, light on the wall, Lumi, the lamps, the table and what lies on it, your cards, her hands, dust. The end of it (`gfx.end`) puts glow, colors, paper grain and the lids of your eyes over the whole picture.
3. **HTML** lies on top. The stage is always 1920 x 1080 and is scaled as one piece (`engine/stage.ts`). On an upright phone it is turned by a quarter.

If an opaque page covers everything (`g.covered`), step 2 is left out. If many pictures in a row are late, the game paints with fewer pixels (`watchTheSpeed`). A picture never waits for the clock of the computer, so the camera in `tools/trailer/record/` can make a film frame by frame.

## 5. Scenes and stage directions

A scene is a list of beats in `src/content/visits.ts`; `src/content/types.ts` explains each kind. `scenes/play.ts` plays them, `scenes/stagehand.ts` does what the directions say. TypeScript knows all names, so a wrong one does not compile.

**A direction says how things have to be from now on**, never "the other way round": it may come twice, or in a hurry. Most of them take less than half a second.

| You want | You write |
|---|---|
| somebody speaks | `{ say: t(…), pose: {…} }` her painted mouth, `{ write: t(…) }` her own hand, `{ tell: t(…) }` the narrator |
| her lips from very near | `near: 'smile' \| 'grin' \| 'laugh'` beside `say` |
| her voice, and nobody sees her | `from: 'wardrobe' \| 'ceiling'` beside `say` |
| she writes into the dust on the table | `on: 'table'` beside `write`. It stays there until `wipe` |
| you answer | `{ ask: [{ t: t(…), then: […] }] }` |
| she moves, and nobody speaks | `{ pose: {…}, ms: 600 }` |
| silence | `{ wait: 600 }`. From 900 on the last line leaves, too |
| a picture on the table | `{ show: 'id' \| 'spoon' }`, `{ show: null }`. The spoon is a real mirror |
| one hears | `tap knock door toast click` (her lipstick)`, silence music` |
| the weather, the window | `thunder rain wind window-open window-shut` |
| light | `flicker power-off power-on candle match no-candle moonlight no-moon` |
| things on the table | `plate no-plate crumbs shed` (the dust of her wings) `wipe` |
| what she does | `hang` (from the ceiling) `thud dust pat` (your head) `smear` (the rain gets at her lipstick) |
| where you look | `near far` |
| you draw her mouth | `camera` |

- A direction of its own plays **before** the next line: `{ fx: 'window-open' }, { tell: … }`.
- `meanwhile` plays **beside** a line: `{ tell: t(…), meanwhile: [{ at: 0.6 }, { fx: 'window-open' }] }`. `at` is how much of the line has been typed, so it fits every language and every reading speed.
- One key skips the whole scene, and the table looks the same afterwards (`World.cut`).
- Look at it: `?table=7&visit=3`. `tests/table/visits.test.ts` goes through all scenes and answers.
- Something new: a direction needs its name in `Fx` (`types.ts`) and its line in `DIRECTIONS` (`stagehand.ts`), a thing its painting in `scenes/things.ts`, a light or a sky two fields in `World` (what is wanted, and what can be seen just now in `now`) that also appear in `reset` and `cut`.

Where things are on the stage: the edge of the table y 845, the window x 710 to 1190 and y 135 to 670, her eyes y 440, her mouth 530 to 560. The narrator speaks from y 892 on, her handwriting stands left of her, her bubble right of her from x 1262. White writing on her cream wings cannot be read.

## 6. Switches in the address

They are for trying things out. `?table=7` starts a run with seed 7 at once; everything in the second table needs it.

| | |
|---|---|
| `all` | everything is open, a run waits on its fifth night, and nothing is saved (`src/allnights.ts`). The desktop program does the same with `--all-nights`: this is how the people who check the game at Steam see the late nights |
| `lang=es` | this language, without changing the options |
| `fast` | lines are there at once, everything else four times as fast |
| `clock=3` | the title at three o'clock |
| `silly=<id>` | what she does when somebody pulls the cord of the title (`SILLY` in `src/scenes/title.ts`) |
| `credits=room`, `moon`, `door` | the three kinds of credits. Only while developing |
| `day=2027-01-01` | "Tonight's string" of this day. Only while developing |

| With `?table=7` | only while developing, except the first two |
|---|---|
| `start=birthday` | with another string of lights |
| `tariff=3` | with another tariff |
| `lamps=disco,siren&tricks=sugar&dust=9&night=3&head=0.5&rules=bow&kissed=0,1&open=2` | other things on the table |
| `visit=3` | how she comes in on night 3 |
| `end=winner,moonrise` | these last pictures, one after the other |
| `auto=reader` | a robot plays (`reader`, `glance`, `blind`) |
| `until=word` | … until this moment, and then it is your turn: `word again letter shop sticker rule dizzy full charged last` |

In the console `game` is the `Game`: `game.data.profile`, `game.store()`. `__table.run` is the run on the table.

## 7. Tools

Tools that look at the game need a running one (`npm run dev`, or another address in `BASE`) and Playwright, installed anywhere on the computer.

| | |
|---|---|
| `node tools/tour.mjs <folder>` | photographs every page of the game and reports letters that are cut off, too small or on top of each other. `lang=es only=shop,visit4 size=844x390` |
| `node tools/shot.mjs <picture.png> "?table=7"` | one picture |
| `node tools/monkey.mjs "?table=7" 300 12` | 300 seconds of somebody who presses everything. Reports errors, and when nothing moves any more |
| `node tools/trailer/make.mjs <en\|es> [quick]` | the trailer, the upright films, the screenshots and the moving pictures of the store page, all filmed in the real game. See `tools/trailer/README.md` |
| `node tools/logo.mjs` | the name of the game as files for the press, in `steam/store/art/logo/`. It needs Playwright, but no running game |
| `npm run format` | every file in the same shape (Prettier). Run it before you commit; texts in Markdown stay as they are |
| `node tools/run/measure.ts` and its neighbors | robots play whole runs without a picture: is the game any good? See `GAME.md`, "How to measure" |
| `node tools/run/papers.ts` | which teaching papers somebody reads in the very first run, and when |
| `node tools/lint_text.ts` | the rules of `WRITING.md`; what they are stands in `tools/textrules.ts` |
| `node tools/review/make.ts <folder>` | one page with every line of the game, to read, search and mark |
| `node tools/strings.ts`, `node tools/fonts.mjs` | translations, and the letters they need. See `TRANSLATING.md` |
| `tools/audio/` | the programs that make every sound (Python). They read their samples from the folder in `MGB_SAMPLES` and keep what is half done in `MGB_TMP`. See `AUDIO.md` |

Three pages show single things while `npm run dev` is running: `lab.html` (Lumi in any pose and light, `?hands=chin&eyes=sly`), `lab-face.html` (her face from near, `?only=sly,wide&mouths=grin,pout`), `lab-logo.html` (what is drawn as SVG).

## 8. Rules

### For the code
- Somebody who has learned TypeScript last year has to understand it. Full words as names, small functions that do one thing, a comment that says why. No abstraction before the second place that needs it.
- New files: `.prettierrc.json` says how they are formatted. Lists of points of a drawing stay on one line (`// prettier-ignore`).
- Strict TypeScript, no `any`, no new packages without a good reason.
- Texts stand in `src/content`, English and Spanish side by side: `t('Skip', 'Saltar')`. **Never join two texts** before they are translated, because translations are found by their words. `glue(lang, a, b)` joins two finished sentences.
- Nobody writes into `src/content/lang/` or `steam/achievements` by hand.
- Pictures and sounds have relative paths (`art/…`, `audio/…`), or the desktop program does not find them.

### For everything one can see
- Important text has 40 pixels or more on the stage of 1920 x 1080, nothing has less than 28. What one can press is at least 96 pixels high.
- It works with mouse, keyboard, pad and finger. Nothing needs a mouse that hovers, nothing asks for typing.
- Everything can be skipped or hurried, from the first time on. Every press answers within a tenth of a second, with a sound and a movement.
- It looks like ink and not like an app: uneven brush lines, solid blacks, flat color, paper. No gradients of a web page, no rounded cards with shadows, no emoji.
- Letters by role: `--title` for big names, `--num` for numbers and buttons, `--body` for speech and reading, `--hand` for her handwriting. On a canvas: `face('hand')` in `ui/loud.ts`.
- Flashes and shaking respect the options (`data.settings.flash`, `shake`).
- Lumi: two arms, two hands with five fingers and black nails, always her normal outfit. Nothing lies over an arm so that it looks cut off. Nothing white or glowing near her mouth. No crosses, no stitches.

## 9. The free demo

`npm run build:demo` builds with `--mode demo`. Everything about it stands in four places:
- `src/demo.ts`: `DEMO` is true in the demo, `openStore()` opens the page of the full game. For the tools and the robots, which run under Node, it is never the demo.
- `src/content/demo.ts`: what the demo says about itself.
- `tools/demo.ts`: a part of the build that takes texts, pictures and sounds out of the files, so that nobody finds in the demo what is not in it. The build stops if something that has been taken out turns up in the finished files.
- `steam/README.md`, `electron/edition.cjs`: its own program, its own number on Steam, its own save folder.

What is not in it (12 MB and about 145 texts; `node tools/demo.ts` lists the files):
- **Texts** (`CUT` in `tools/demo.ts`): the words of the other ten endings, the scenes before nights five to seven, the later nights and the endless ones, four newspapers, the correction on the very last bill. `CUT` names a file of `src/content` and says what stays of it. That works for files which hold nothing but data.
- **Pictures and music** (`LEFT_OUT` in `src/content/demo.ts`): the same endings and newspapers, and the music that only plays there.

Names stay in: of lamps, tricks, deeds and endings, because the collection counts them, and of the achievements, because both programs share the list.

To look at the demo while working on it: `npx vite --mode demo`. A file that is left out answers 404 there, as it would later. `tests/demo.test.ts` watches over both lists.

## 10. The desktop program

On a computer the game runs in a program of its own. It is Electron: a browser that shows nothing but the game and does not reach the internet. `electron/main.cjs` is the start, one step after the other, and every step has a file in `electron/main/`. Some steps have to come before Electron is ready, in this order; the comment there says why. Everything that was learned on the way stands in `docs/steam/desktop-shell.md`, above all in chapter 21.

| What you want to change | Where |
|---|---|
| the name of the studio, the numbers from Steam | `electron/config.cjs`, made to be changed by hand. `steam/README.md` leads from there to the upload |
| how a save gets onto the disk, and what happens when it is broken | `electron/saves.cjs` |
| what a player reads when there is no page to say it | `electron/main/messages.cjs`, in five languages |
| something new that the game wants from the computer | three places: `src/engine/shell.ts` asks, `electron/preload.cjs` lets the question through, `electron/main/door.cjs` answers |
| what a button of a pad does on Steam | `steam/files/pads.mjs` (which key it presses), `src/engine/steam.ts` (what the game does then), `src/content/pad.ts` (what Steam writes beside it). Then `npm run steam:files` |
| what goes into the package | `electron/pack/contents.mjs`: only what is named there |

The `.cjs` files are the program, the `.mjs` files are tools for us and never get into the package.

`npm run check:desktop` plays with the packed game as a player would, and as an accident would. Every check has a file in `electron/check/`. After a small change you do not have to pack: `npm run build`, then `npm run check:desktop -- dev`.

## 11. Traps

- The small drawings on the bill of the credits, the bell on Watt's counter, the lipstick for drawing and the figure that flies to the moon are pictures now, but a program drew them. To change one, draw a new picture.
- `world.lumi.pose({ eyes })` lets her look at you again. Set `gaze` afterwards.
- `hands` lasts until her next pose with a face or a body. Repeat it in every pose that should keep it.
- A class field must not use `this.g` in its initialiser: with the class fields of modern JavaScript it runs before the constructor has set it.
- Class names of the interface are global. `.toast`, `.line`, `.paper` and `.choice` are taken (`src/ui/style.css`).
- A server with `--mode film` can still deliver old files after a merge: start it again.
