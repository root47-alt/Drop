# Builders' guide

MOTH GIRL BLACKOUT. TypeScript + Vite, no framework, own WebGL2 renderer, DOM on top. Read `DESIGN.md` first (what the game is), then this (how it is built).

## 1. How the program works
- `src/main.ts` makes one `Game` (`src/game.ts`). It holds everything: `stage, gfx, input, snd, world, ui, data (save), run (the running week), dir (time)`.
- **Scenes are async functions** `(g: Game) => Promise<…>`. `g.flow(scene)` starts a new one and silently kills the old one: pending `g.wait`, `g.dir.tween`, `ui.line`, `ui.choose` never resolve any more, `g.ticks`, `g.listen` layers and `Nav`s are removed, `ui` and `world` are reset. HTML that you put into `ui.layer`, `ui.hud` or `ui.top` is cleared; anything you put elsewhere you remove yourself.
- **Never use `setTimeout` for the flow.** `await g.wait(ms)`, `await g.dir.tween(ms, (k) => …, ease)`, `await g.dir.until(() => test)`, `g.ticks.add((dt) => …)`. They respect skipping, pausing and the robot (which runs the clock 100 times faster).
- `g.pause(true)` freezes everything (used by windows over the game). While paused `g.wait` does not run: use CSS or the Web Animations API there.
- Flow of the game: `title` → `week` → `runNight` (0 to 7) → `evening` → … → `ending` → `title`. Insomnia: `insomniac` with `lampShop` between nights. The first ending unlocks the rest.

### The parts
| | |
|---|---|
| `Game` | `flow, wait, listen(layer)→off, store()` settings, album and counters only`, checkpoint()` saves the running week as it is now: at the start of a night, after every hand, after an evening`, recall()→Run | null` the saved week, to go on with`, apply() (settings → everything), pause(on), playMusic(name, fade), tuneMusic(), first(key)` true only once in a lifetime`, bag(name, list)` no repeats until all were used`, tally(key, d), unlock(id), tr(text, vars), run, data, navs` |
| `SaveData` | `settings{lang master music sfx voice amb text(0.7/1/1.6/9) shake flash full auto hold}, run, nights[], endings[], done[] (achievements), truths[], dares[], mouths[] (drawn lines), taught[], bags, best, weeks, name, n{} (counters)` |
| `Run` (`src/game/run.ts`) | `night hand bulbs[{kind,on}] dust att(0..10) trust(0..6) wings(5..0) noes stayed flags words why tricks[] rules[] practised again endless mouth3 mouth7 seen{}`; helpers `lights(r), newRun(seed, again), sleepless(seed), shop(r), costOf(r, ware), canBuy→'ok'|'dust'|'full', buy, nextNight, apply` |
| `Ui` (`src/ui/ui.ts`) | the four voices `line(kind, text, vars)` (waits for the player), `put` (does not), `fadeAfter`, `hush()`; `choose([{t, sub, big, dark, off, html}], {cols, high, cls: 'wide' | 'side'})→index`; `toast(text, vars)`, `shout(text, 'stay small cold')`, `title(clock, name)`, `corner('menu' | 'skip', fn)`; layers `hud, layer, top, root` |
| `play(g, beats, options(g))` | plays what the writers wrote and returns an ending or null. `options` comes from `night.ts`. |
| barks | `{ say?, write?, pose?, fx?, late? }` in the scripts: a line during a hand. `fx` plays an effect with it, `late` delays that effect in ms (`thunder` after the joke about thunder). |
| `{ write: t('{habit}', '{habit}') }` | the line of her report on night 4 that quotes your real habits (`src/content/habits.ts`) |
| `World` | `lumi, look(x, y, zoom), setBulbs(list, snap), plug, snuff, flicker, bulbAt(i), bulbs[i].swing.kick(0.9), showBulbs, showTable, outside, peek (her eyes behind the glass), black, shake(k), cut() (everything jumps to its target), reset()`. **Light:** `candle` + `candleNo` (8 or 9), `noon, dawn, dusk`, `moon` (every lamp out, moonlight), `stripe` (moon on the table), `rosy`, `rain`, `rim`, `bare` (lamp without shade), `gfx.post.fade`. **Window:** `windowOpen` (the two leaves swing), `fly = 0` starts her flight to the moon, `flight` seconds. **Things she left in your room:** `things` (a set of `umbrella toaster spoons leaves slippers mug bean scarf`), decided by `leftHere(w, run)`. What a story puts down, opens, writes and lights: chapter 8. `stand` (a picture behind her), `board` (another table top), `burst('dot' \| 'star', x, y, n, color)`, `dust(n)`, `blow()`. |
| Cards in `World` | `you`, `hers` (ids in order), `fan(n)`, `layout()`, `cardAt(p, 'hers' \| 'you')`, `cardSpot(id)` (the visible corner of a card in her fan), `above(id)` (over a card of yours), `pack(k)` (her fan closed into a packet, for shuffling), `liftedYou`, `finger = {x, y, to?}` (her hand over your cards), `mark(id, part)` |
| `Lumi` | `pose({eyes, mouth, ant, wings, body, look, blush, hold, hands, item})`: eyes `calm happy wide sly sad closed away cross fluster`, mouth `smile grin smirk open laugh pout flat wobble kiss hey none`, antennae `calm up flat droop left right twitch ears`, wings `calm open fold flap droop`, body `sit lean back low flop turn gone`, look `you lamp window table candle hand ceiling paper fridge phone`. Fields: `drawn` (the mouth the player drew), `smear`, `mouthAlpha`, `hands` (`cards arms fan none`), `gaze` (`pose()` with eyes resets it: set it after), `follow`, `flush` (a blush that fades), `gape` (the drawn mouth opens), `costume` (`mask hat blanket curtain`), `maskDown`, `hold` (where her packet of cards is), `wear` 0..4 (torn wings); `jump, nod, shake, flutter, shiver, tilt, snap, focus, pop`. On stage her eyes are at y ≈ 440, her mouth at 530 to 560, her chin at 590. |
| Her hands | `pose({ hands })`, a gesture that ends with her next face: `chin cheek hush hide hold dangle wave heart kiss cheer point pinky` (and `air`: five cards that are not there). Each is up to four pictures cut from one painting (`src/art/gestures.ts`): `low` arms and body, `front` what lies before the table edge, `over` hands in front of her face, `grip` the thumb over the thing she holds. `pose({ item })` puts one small thing between her fingers and brings the arm up by itself, the next pose without `item` puts it away: `card back spoon lipstick leaf slice nine one page square bike` (`src/art/items.ts`: picture, width, where she holds it, how far it leans). A lamp is not held like that: with `dangle` it hangs down from her fingers by its cord (`inHerFingers` in `src/table/mood.ts`), in front of the table. Look at both in the game before you write them into a scene: hands over the mouth hide the only thing that lies. |
| `photo(g, {pose, drawn, zoom, tilt, lit, back, wear}, w, h)` | a canvas with a picture of the puppet: profile pictures, album, pictures to save. About 100 ms each: make them once, before the screen appears, not every frame. |
| `Nav` (`src/ui/nav.ts`) | keyboard, pad, mouse and robot for HTML screens. Read its comment. **Every screen made of HTML needs one.** `scroller(g, el)` for long lists. |
| `Sound` | `g.snd.sfx(name, {vol, rate, delay}), hum(mood), music, ambience, muffle, duck`. Names: `docs/AUDIO.md`. A missing sound is silent, never an error. |
| `ink.ts` | `paperShape(w, h, seed, fill, ink, lined)`, `tissueShape` (toilet paper), `washShape`, `brushShape(w, h, seed, fill, edge)`, `blotShape(size, seed, fill, edge)` return CSS `url(…)` backgrounds with a hand-inked outline. Measure the element first, then set `backgroundImage` with `background-size: 100% 100%`. |
| `icons.ts` | `iconUrl(name, size, color)` tricks, rules, parts of her body; `bulbUrl(kind)` |
| `dom.ts` | `h('button.big#go', {onclick, style, html}, kids…)`, `clear(el)`, `show(el, on)` |
| `i18n.ts`, `words.ts`, `loud.ts` | `t('English', 'Español')` makes a text, `g.tr(text, {n: 3})` prints it, `onLang(fn)`. `loud(text)` prints her CAPITALS big and sings what stands before a `~`; `whole(string)` keeps Chinese and Japanese words in one piece; `snug(el, high)` makes a text smaller until it fits; `keyed(text)` colours REAL and ACTING. `glue(lang, a, b)` joins two sentences. **Never join two `T` objects** (their translations are found by their words); join the translated strings. |
| `closeUp(g, near)` | the comic panel with her painted mouth: `near: 'smile grin laugh shout oh sulk kiss'` (one of them) on a `say` beat |
| `cutin(g, name)`, `{ show: name }` | a torn picture on the table, `public/art/cut/<name>.webp`, its place in `PLACE` (`src/ui/cutin.ts`); `{ show: null }` takes it away |
| `g.purse` | your dust, top right: book first, then `gain(n)` makes it fly in; `pin(true)` keeps it visible; `counting` while it flies |
| `notice(g)` | the strip for an achievement. It never comes while a night is running (`g.atTable`, from the title card until the curtain falls): what was earned there is shown on the black after the night, all together (`g.awards()`). It also waits on the poster and on the wall of endings (`quiet`) |
| `first(key)`, `Duel.lesson()`, `TEACH` | one thing is taught once in a lifetime; a lesson that matters waits for a click; `ui.keep()` = this paper is a rule, so when it leaves it flies into the menu button, where the rules page is |
| `gift(g, trick)` | a new trick: the first of its kind lies on the table until you have read what it does, later only its picture flies into your pocket |
| `Run.told`, `heard()`, `hear()` | what was said and shown tonight, by keys. Scenes between the hands and lines at the table never come twice in a night, also not in the second try after LIGHTS OUT. `short` in `content/relight.ts` has the short way through a scene she remembers, `leaves()` in `play.ts` what a scene has done to the room |
| `nextLine()` (`src/game/lines.ts`) | which of her short lines comes next. A list lasts for weeks, nothing comes twice in a night, and when a list is used up tonight she only makes the face. `node tools/sim_lines.ts 200` counts it |
| `questions(run, ever)` (`src/game/ask.ts`) | the two questions of the reward Truth: first what has just happened, then one that nobody should miss |
| `reader.ts`, `PAGE`, `hud.about()` | **her page about you.** From night 4 she reads your word and your lifted card. Three notes on her page say what she does with them, and she always does what they say. She learns only from what she saw. |
| `presents.ts` | presents for Lumi in Watt's shop (`presentFor(run)`, `wrapped`, `GIVEN` in `night.ts` says on which night she gets them), questions about the old bulb (`asks`) |

| `DEMO`, `have(file)`, `hold(run)` (`src/demo.ts`) | the free demo, see 6. Files that Node reads directly (content, rules) must not import it |

## 2. Interface rules
- Stage is always 1920 × 1080 and scaled; portrait phones turn it a quarter. Use `stage.map` for pointer positions, never raw client coordinates.
- Important text 40 px or more, **nothing under 28 px**, nothing you tap smaller than 120 px in one direction and 96 px in the other. Imagine it on a 6 inch phone.
- Works with mouse, touch, keyboard and pad. Never need hover, never need a keyboard. `.sel` is the one style for hover and focus. No text fields.
- Everything can be skipped or hurried from the first viewing.
- Both languages, always: strings live next to the scene in their own `strings_*.ts` with `t('…', '…')`. Spanish is Latin American, "tú", and the player has no gender ("listo", "solo" are wrong). No em dashes in texts, no exclamation inflation, plain words.
- Chinese, Japanese and Portuguese come out of `tools/lang/` (`docs/TRANSLATING.md`), nobody writes into `src/content/lang/`. Chinese and Japanese have letters of their own in `src/ui/fonts/`, with only the signs that the texts use. **When these texts have changed: `node tools/fonts.mjs all`**, and `npm run steam:files` if it was an achievement or a button. `npx vitest run` goes red until then.
- So that a text works in every language: no font name in the code, but `var(--hand)`, on a canvas `face('hand')` (`ui/loud.ts`). `loud(text)` for everything outside of the typed lines, or a star may be seen. `snug(e, height)` where a paper has a fixed size and a translation may be longer. `glue(lang, a, b)` puts two sentences on one line, `small(name, lang)` writes a name in her hand, `pace()` is the speed of reading. No `toUpperCase()`, no counting of letters.
- Look: ink, not "app". Loose uneven brush lines, solid blacks, flat colour, paper, lipstick pink `--pink`, one warm bulb yellow `--warm`. Fonts by role: `--title` (Grenze Gotisch) big names only, `--num` (Londrina Solid) numbers, buttons, labels, `--body` (Itim) speech and reading, `--hand` (Caveat Brush) her handwriting. No gradients that look like a web page, no rounded cards with shadows, no emoji, no default system look.
- Things move: they slip in, wobble, land. 120 to 350 ms, with a little overshoot. Respect `data.settings.flash` and `shake`.
- Every action answers within 100 ms: a sound and a movement.
- Lumi's painted mouth speaks in Capitals and may lie. lowercase handwriting is always true. White paper is the game and always true. Never explain that; never write "she is lying".
- She is an adult woman (26) in a black gothic dress, fully clothed. Flirty, vain, clingy, funny. Never sexual, no fan service.

## 3. Code rules
- Dense but readable, like the files that exist: `.ts` in imports, no semicolon-free style, short names inside, a comment that says *why* on top of each file and at each surprise. Strict TypeScript, no `any`, no new packages.
- Your own CSS file, imported by your own scene file. Prefix classes with your screen (`.ph-…`, `.tm-…`, `.en-…`).
- Do not change files that are not yours (section 5). If you must, make the smallest possible change and list it in your report.
- Pictures live in `public/art/…` and are loaded with a relative path `art/…`. At the moment many are labelled **placeholders** with the right size and name: the paintings arrive one by one and replace them. Do not touch or hide them, and do not judge them.

## 4. Testing
- Your own copy of the project and your own server: `NOHMR=1 npx vite --host 127.0.0.1 --port <yours>` (run it in the background).
- `BASE=http://127.0.0.1:<yours> node tools/play.mjs "?jump=2&hand=0&seed=5&fast=1" size=1280x720 <steps>`; steps `500` (ms), `tap:x,y`, `move:x,y`, `key:Enter`, `next:3` (skip lines), `pick:0` (choice), `shot:/path/x.png`, `until:text`, `js:code`. Look at the pictures with the Read tool. Without `?jump` the title starts. `lang=es` for Spanish, `touch` for a phone: `size=844x390 touch`.
- `BASE=… node tools/walk.mjs "?jump=3&seed=8&fast=1" outdir max=110 secs=420 [size=844x390 touch] [until=text]` plays like a slow reader and photographs every line, choice, draw and offer.
- `BASE=… node tools/film.mjs shots.mjs outdir [only=a,b] [fps=30] [size=1920x1080]` films exact frames (all clocks are replaced) and writes down every sound; `python tools/mix.py edit.json out.wav` mixes that sound with one piece of music over all cuts. Used for the trailer.
- `window.game` is the Game: `js:game.data.endings=['goodnight'];game.store()` prepares any state.
- Test switches in the address: `?jump=<night>&hand=<n>&seed=<n>&fast=1`, `&again` (second week), `&endless`, `&flag=gift-mug,has-light` (what she remembers), `lang=es`; `?ending=<id>&at=poster|wall|credits|false|news|picture&have=5&roll=room|moon|door&name=Robin&trust=5&noes=2&why=dark`; `?state=run|done|all|none|endless|low` (what the title finds); `window.eve(day, {att, trust, dust, again})` opens an evening (day 0: the shop of Insomnia); `window.__duel` is the running hand (`import('/src/scenes/duel.ts')` would load a second copy). A change of `g.run.bulbs` also needs `g.world.setBulbs(g.run.bulbs, true)`.
- `tools/live.mjs start <port> "<query>" [size=960x540]`, then `tools/live.mjs do <port> "look:/path/file.jpg click:x,y …"`: a browser that stays open between commands, for playing by hand. `tools/tour.mjs outdir lang=en,es only=title,album,evening,ending,table size=1280x720` photographs every screen and reports text that does not fit. `tools/clock.mjs` times a week, `tools/script.ts <night0…night7|endings|evenings|insomnia|dares|truths|relight|habits> [en|es]` prints a script for reading, `tools/play.mjs` also knows `waitfor[:js]` and `story[:draw|offer|lights]` (reads on until that moment).
- `BASE=… node tools/stage.mjs "?jump=5&hand=2&seed=5&fast=1" outdir "N.night5.leave"` plays one scene of the scripts by itself and makes a picture of every line. For whoever directs (chapter 8).
- `node tools/lint_text.ts` checks every text in `src/content`, `src/rules` and `src/table` (capitals in her handwriting, length, words we do not use). The checks themselves: `tools/textrules.ts`.
- `node tools/strings.ts` counts the texts, `list <lang> <file…>` makes a worklist, `build <lang>` makes the book of a language and lists what is missing. A changed English or Spanish line needs new translations.
- `BASE=… V=1 C=1 LIMIT=60 node tools/robot.mjs "robot=notes&weeks=2&seed=1"` plays whole weeks. The robot answers `ui.choose` by itself; in `Nav` screens it presses random buttons that carry `data-go`. `?monkey=30` mashes everything (`…robot.mjs "monkey=30&seed=2"`, add `&jump=3` for a night).
- `…robot.mjs "robot=notes&weeks=1&seed=5&pace"` plays at the speed of a person who reads everything and thinks a few seconds before each card. Its report has the minutes of every night: that is how the length of the game was measured.
- `BASE=… node tools/keys.mjs` plays the table once with the keyboard and once with a pad (40 seconds) and says which key does not do what it promises. The robot never presses a key.
- Before you finish: `npx tsc --noEmit`, `npx vitest run`, robot and monkey without errors, `tools/keys.mjs`, every state photographed at 1280×720 and 844×390, in both languages.
- The machine has 4 cores and is painting pictures and rendering music at the same time. One browser at a time, no command over 90 seconds, close what you open. Software rendering is slow: a 1280×720 picture takes a few seconds. That is the machine, not your code.

## 5. Who owns what
| Part | Files |
|---|---|
| A. Evening | `src/scenes/evening.ts`, `src/scenes/phone/*`, `src/ui/phone.css`, `src/ui/strings_phone.ts` |
| B. Title, pause, options, album | `src/scenes/title.ts`, `menu.ts`, `album.ts`, `src/ui/logo.ts`, `src/ui/menu.css`, `src/ui/strings_menu.ts` |
| C. Endings, credits, achievements | `src/scenes/ending.ts`, `credits.ts`, `week.ts`, `src/game/achieve.ts`, `src/ui/ending.css`, `src/ui/strings_ending.ts` |
| Lead | everything else |

## 6. The free demo
- Nights 0 to 3, ending in the rain (`src/scenes/demo.ts`). It is a build of its own: `npm run build:demo` writes `dist-demo`, `npx vite --mode demo` runs it while you work, `npm run pack:demo` makes the Windows program. Texts and limits: `src/content/demo.ts`.
- **Nothing of the later nights may be in its files.** `tools/demo.ts` cuts texts, translations, pictures and music out and checks the finished build for them. A new content file that imports a later night, or holds one of its lines, needs a row in `CUT`; a new picture of a later night belongs into `LATER`. If you forget it, the build stops and names the line.
- The demo has its own save folder. The full game takes the week over when it finds one (`electron/saves.cjs`).

## 7. All the lines on one page
- `node tools/review/make.ts <folder>` writes a page with every line of the script in playing order, to read, search and mark. The ids are made from the words, so marks stay with a line until somebody rewrites it.

## 8. The stage: the picture shows what the text says
The scripts (`src/content/night*.ts`, `dares.ts`, `relight.ts`) carry stage directions between and beside the lines. Every name is explained in `src/content/types.ts`, and TypeScript knows them all, so a wrong one does not compile.

**Three promises.** A direction says how things have to be from now on, never "the other way round": it may come twice, in a hurry, or after a break. Nobody waits for one longer than half a second. What it put down stays until the scripts take it away, also when the player saves, quits and comes back.

### The directions
| You want | You write |
|---|---|
| something on the table | `{ fx: 'leaf' }` and later `{ fx: 'no-leaf' }`. Also `leaf2 tin stolen-spoon stolen-bill plate crumbs toaster bike wheel candle tube phone`. The two stolen things stick out of the tin and leave with it. `toaster` glows under her chin until `{ fx: 'toast' }`, then she jumps |
| something elsewhere in the room | `sock` (on the lamp, and the light turns the color of it), `stub` (last week's candle on the sill), `curtain` (the neighbor's, around her shoulders) |
| her handwriting **on** a thing | `{ write: t(…), on: 'table' }` dust, `'glass'` and `'fog'` the window (it shuts by itself), `'book'` the notebook, `'square'` one square of toilet paper, `'bill'` and `'roll'` pages that keep every line of the night, `'note'` the door of the fridge. `mirrored: true` = back to front, `above: [t(…)]` = older lines on the same page. Her hand comes by itself. Without `on` it is her inner voice and stands in the air on the left; the picture moves over until no wing lies under it |
| an empty page first, or gone | `{ fx: 'square' }`, `{ fx: 'no-square' }`. `{ book: [t(…), t(…)] }` = the notebook with these lines in it |
| one word in the dust while somebody talks | `{ dust: t('hi.', 'hola.') }`. `{ tell: …, on: 'table' }` = the word in quotation marks stands there and stays all night. `{ sketch: 'you' }` = she draws you, `'lamp'` = and the lamp beside you |
| dust, and away with it | `shed` (from a wing onto the table), `wipe`, `wipe-both` |
| the rules on the bill | `{ four: null }` number four is still blank, `{ four: t(…) }` you write it, `underline` = twice, under the last one |
| the window | `window-open`, `window-shut`, with the wind in the curtains. Every arrival and goodbye by the window needs them, `tests/stage.test.ts` goes red otherwise |
| the sky | `rain` (behind the glass, the clouds lie over the moon), `dawn` (a little lighter with every night), `moon` (as big as the window, behind her), `city` (every window of the street goes on), `plane` … `plane-lands` (goes where her antennae say), `red-dot` (a bicycle light goes down to the street and out) |
| light that belongs to a thing | `fridge-open`, `fridge-shut`, `fridge-ease` (very gently): cold, from the right. `toaster`, `bike`, `phone` and `sock` bring their own |
| your candle | `light` strikes the match (night 5), `candle-up` and `candle-down`: you hold it to the window and put it back, `candle-hers`: she puts it closer to herself, `burnt`: the 9 is a 1 now |
| her color | goes a little every night by itself, `green` gives it back while you watch |
| where she is | `to-window` (small, and with `body: 'turn'` she looks out), `to-mirror` (there too, and the dark glass shows her face), `to-lamp` (she has pulled her chair over), `to-drapes` (behind your curtain, first `body: 'gone'`), `to-table`. When cards are dealt or she leaves she is back by herself. `{ pose: { body: 'gone', eyes: 'wide' } }` = she stands outside and looks in, without eyes or with closed ones she is away |
| a voice from elsewhere | `{ say: t(…), from: 'wardrobe' }` or `'ceiling'`: nobody sees her yet, so the tail of her bubble points at the place where she is |
| the camera | `see-table see-window see-bulbs see-lamp see-candle see-leaf see-plate see-bike see-hand see-stub see-curtain`, `near`, and `far` to come back. A new line does not bring it back |
| her face, her hands | `{ pose: … }`, see `Lumi` and `Her hands` in chapter 1. `look: 'paper'` finds the paper or picture that is up, on whichever side. `ant: 'ears'` = both folded into points. `eyes: 'calm', mouth: 'none'` is her soft face. `stare: true` = she does not blink until her eyes change again |
| small events | `startle` (both of you), `wobble` (her chair), `card-falls` (one of yours, only during a hand), `that-bulb` (somebody has touched the brightest one), `tap-page` (she taps on the picture that is up), `wing-eyes`, `wing-eye-lamp` (the rings on her wings look at you, one looks at the lamp), `wipe-face`, `hand-over` (night 6), `smear` (the rain gets a corner of her smile) |
| your own eyes | `eyes-shut`, `eyes-peek` (a slit, with the window in it), `eyes-open` |
| a picture in front of you | `{ show: 'spoon' }`, `{ show: null }`: `id tin hand report guide bike leaf toast spoon fridge`. It leaves by itself when a hand starts, when she goes, and when something is written where it lies. The spoon is a real mirror: she hangs in it upside down, the way she looks just now, with the mouth that she wears and with the big moon if there is one. `{ fx: 'spoon-back' }` turns it over, and there she is the right way up |

### When it happens
- A direction of its own plays **before** the next line: `{ fx: 'window-open' }, { tell: … }`. `ms` and `{ wait: 600 }` are silences. From 900 on the last line leaves, too.
- `meanwhile` plays **beside** a line: `{ tell: t('She sits down. The window is open.', …), meanwhile: [{ at: 0.6 }, { fx: 'window-open' }] }`. `at` = when this much of the line has been typed, so it fits every language and every text speed. Prefer it to `wait`. Whoever reads faster gets the rest at once, and the next line finds the room as it has to be.
- Lines during a hand (`barks`) have one `fx` (with `late` in ms) and one `pose`, no `on` and no `meanwhile`: there are cards on the table.

### What lasts
`World.kept` is the list of what lies there, `r.stage` its copy in the saved run, `w.restore()` puts it back. `usual(r, hand)` in `stagehand.ts` says what is there on a night that was saved without it (the open window of night 4, the rules of night 3): change it when you move such a thing in the script. A scene that is not told a second time still does its work: `remains()` plays the last word about every thing. A new night starts empty.

### How to look at it
- `node tools/script.ts night5 es` prints the scene with its directions, the ones beside a line stand in «…» where they happen.
- `BASE=… node tools/stage.mjs "?jump=5&hand=2&seed=5&fast=1&lang=es" outdir "N.night5.leave"` makes a picture of every line. `at="She stops on the sill@800,2600"` looks at one line more closely, `&again` is the second week, `pick="Hold"` takes that answer, and your own list works too: `"[{ fx: 'city' }, { tell: { en: 'Look.', es: 'Mira.' } }]"`.
- `npx vitest run tests/stage.test.ts` walks through all scenes of both weeks with every answer and says where somebody goes through a shut window.

### Where things are on the screen
Stage pixels: the edge of the table y 845, the free window x 710 to 1190 and y 135 to 670, her eyes y 440, her mouth 530 to 560. The box of the narrator x 330 to 1590 from y 892, her handwriting in the air from x 58, y 452, the papers from x 50, y 440, 570 wide, her bubble x 1262 to 1870 from y 446, answers from y 910. A thing for the eye belongs above or beside these. HTML pictures (`show`) lie over her painted hands.

### Something new
- **A thing:** its name in `Prop` (`types.ts`), its sound in `DOWN` (`stagehand.ts`), its place in `THINGS` (`things.ts`) with a painting (`pic`) or a drawing (`draw`). `no-…`, saving and going on work by themselves. If it stands in the middle of the table give it a `side` for when there are cards. Things with their own light: look at `bike` and `phone` in `Things.table()`.
- **A page to write on:** `Spot` in `types.ts`, `KIND` in `slate.ts` (paper, size, place, letters).
- **A place for her:** `Place`, `World.go()` and `lumiCam`. **A view:** `Sight` and `SIGHTS`. **A picture:** `CutName` and `PLACE` in `cutin.ts`.
- **A light or a sky:** two fields in `World` like `city` and `cityNow`, and it has to appear in `kept`, `restore`, `reset`, `cut` and `update`, or it stays on into the next night. Then a case in `put()` or `direct()`.
- Everything is drawn with `src/art/brush.ts` (`stroke`, `shape`, `curve`): uneven lines, flat color, solid blacks. `src/art/street.ts` and `phone()` in `things.ts` are short examples.

### Traps
- `eyes: 'down'` and `'half'` do not exist. Looking down is `look: 'table'`.
- A pose with `eyes` but without `look` makes her look at you again. In a bark `body: 'turn'` becomes `low`: her cards would lie on her back.
- What she can hold (`item`): `card back spoon lipstick leaf slice nine one page square bike` (`one` = what is left of the 9).
- `hands` and `item` last until her next pose with a face or a body: repeat them in every pose that should keep them. The paintings load after the start, the wanted one first.
- Hands in front of her mouth hide the only thing that lies. White writing on her cream wings cannot be read.
- `'window'` turns the window round and belongs to the endings, `'fridge'` alone is only its hum.
