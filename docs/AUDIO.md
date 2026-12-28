# Sound brief

Lumi has no mouth, so she **hums**. One eight-note hummed hook is the theme of everything: title, duel, phone, dark, endings.
**The hook never resolves.** It always stops one step before home. Only in MOONRISE does a ninth note land. (Do not explain this anywhere in the game.)

Character: a clingy, vain, funny moth lady in a small messy bedroom at 3 AM. Gothic toy box plus late-night groove: harpsichord, celesta, music box, upright bass, brushed or dusty drums, a little tape wobble, warm bulbs humming. Sly and danceable while the lights are on, bare and honest in the dark. Never horror, never lullaby-sweet, never epic.

Rights: only our own compositions, our own synthesis, and instruments under licences that allow a commercial game without attribution trouble (public domain, MIT, CC0). Keep the licence texts in `public/audio/LICENSES.txt`. No AI voice, no lyrics, no recordings of other music.

## Technical
- Everything is rendered offline by scripts in `tools/audio/` (Python). Source of truth is the script; output goes to `public/audio/`.
- Format: mp3, 44.1 kHz, music stems stereo about 128 kbit/s, effects mono or stereo about 112 kbit/s. Whole folder under 45 MB.
- **Loops are periodic files.** Layout: `[last 0.5 s of the loop][the whole loop][first 0.5 s of the loop]`. The engine plays from `pre` = 0.5 with loopStart = pre and loopEnd = pre + len, so encoder delay does not matter. Reverb tails must wrap round (render the loop twice, keep the second pass).
- All stems of a track have exactly the same length. `len` in seconds with full precision.
- Loudness: full mix of a track about -18 LUFS integrated, true peak under -1.5 dB. Effects peak about -6 dB, small interface sounds about -16 dB. No DC, no clicks at the start or end, no silence longer than 15 ms before the attack of an effect.
- `public/audio/manifest.json`:
```json
{ "sfx": { "card_take": ["sfx/card_take_1.mp3", "sfx/card_take_2.mp3"] },
  "music": { "duel": { "len": 34.2857, "pre": 0.5, "stems": { "bass": "music/duel_bass.mp3" } } },
  "amb": { "room": { "len": 20, "pre": 0.5, "stems": { "all": "amb/room.mp3" } } },
  "hum": { "happy": ["hum/happy_1.mp3"] } }
```
Two people write to this file: build it with `tools/audio/manifest.py`, which scans the folders and reads small `*.json` sidecar files for loop lengths, so nobody overwrites the other.

## Music (loops with stems)
| Track | Stems | Use |
|---|---|---|
| `title` | bed, keys, hum | Title screen. The hook, slow, lamp light. |
| `duel` | bass, drums, keys, pluck, bells, pad, hum, tension | The main loop, nights 1 to 3. 104 to 118 BPM with swing, 24 to 40 bars so it does not tire. **Each pair of lit bulbs adds a layer**: any order of bass, pluck, keys, drums, bells must sound finished. `tension` replaces the rest at the last two cards: a pulse, a held string, one creeping line, same tempo and harmony. `hum` alone must work in the dark. |
| `duel2` | same names | Nights 4, 6 and Insomnia. Same hook, sharper, more syncopated, a little faster. |
| `late` | bass, drums, keys, pluck, bells, pad, hum, box | The card table, nights 1 and 2. Three in the morning in the kitchen: D dorian, 98 BPM, a swung limp of 3+3+2, 98 s. The fridge hums an A, and every chord was chosen so that it may stay. |
| `waltz` | bass, drums, keys, pluck, bells, pad, hum, box | The card table, nights 3 to 5. A moth goes round a lamp and bumps into it twice: A minor, a waltz that breathes (156 BPM), 94 s. In every eighth bar the threes become twos. |
| `glare` | bass, drums, keys, pluck, bells, pad, hum, box | The card table, nights 6 and 7. A synthesizer that has had too much light: E minor, 125 BPM, 92 s. The sparks repeat after seven sixteenths, the bells after three eighths, the band counts to four. |
| `phone` | bed, keys | The evening. Small, warm, from a phone speaker next door. |
| `candle` | music, hum | Night 5. Music box and air. The hook in slow three-four. |
| `last` | bass, drums, keys, pluck, bells, pad, hum, tension | Night 7. The same material grown up, warm, a little too bright. |
| `moonrise` | all | Ending 12, about 90 seconds, starts with the hum alone, opens up, **the ninth note lands**. Loops quietly on the last chord. |
| `knock` | all | Ending 13. Daylight. The hook as a small happy walk, resolved. |
| `fake` | all | WINNER: false credits in lipstick. A far too cheerful little variety-show version of the hook, 20 to 30 s loop, toy trumpet and claps. It is cut off in the middle of a bar by the game. |
| `gone` | all | LIGHTS OUT and other odd endings. Bulbs buzzing in the harmony of the hook. |

## The card table
The new game has its own music and its own sounds. In the code every moment has a name in `src/table/sounds.ts` (the table), `src/table/hersounds.ts` (what she does, and what you do to her) or `src/table/countersounds.ts` (Watt's counter), and these files alone decide what is heard.

**The music comes apart while she gets dizzier** (`src/table/tipsy.ts`). All layers run all the time, only their levels change, so nothing ever has to wait for a bar line.

| How dizzy | What is left |
|---|---|
| 0 cool | bass, drums, keys, pluck, pad. Everything is tight. |
| 1 pink cheeks | A bell joins. |
| 2 giggling | The drums fall 45 ms behind, the keys begin to sway, she hums along. |
| 3 sees double | The bass is gone. The keys sway by 30 cents, the drums stumble after them. |
| 4 nearly out | Only the music box (`box`) and her humming, a little out of tune with each other. |
| she sways | The chair creaks, and the whole band leans to one side with her: a little slower, a little faster, a little slower. |
| she flops | The music falls with her like a record without power and stops when her forehead meets the table. The recording `face_down` and the picture share one number for that: `FALL_MS` in `src/table/moments/flop.ts`. One breath of nothing, then crickets, and she snores as often as one sees her breathe (`src/table/sleeper.ts`). Only then does the dust fall: one shower, and every flake that lands in your purse is a step higher. |
| you draw the Blackout | The light fails and the band with it. For a second there is nothing but the wires, while the light tries to come back, and then her voice. No other moment is as quiet as this one (`lightFails` in `src/table/nightmusic.ts`). |
| you hold the Blackout | The band plays behind a wall until it is decided: you hold your breath. Opening the menu in between does not let you breathe again (`cover` in `src/engine/audio.ts`). |
| she shakes her head | All the light runs out again, and the band is tight at once, as if nothing had happened. |
| fingers in her ears | A house rule: she hums along all night long, however cool she is. |
| the light goes out | A house rule, the loose contact: only the bass goes on, on tiptoe, and she hums to herself. When the light is back, so is the band. |
| the run is lost | Every lamp that goes out takes an instrument with it: drums, pluck, keys, bell, pad, music box, and the bass at last. Her humming is still there when the last light dies. |
| a run ends in a painting | The picture has its own music, and nobody snores in it. On the bill after a won run she snores again. |

Falling behind and swaying is done while the game runs (`src/engine/loose.ts`: a short delay for every layer), not in the files. For a new piece that means: eight layers of the same length, written with `tools/audio/music_table.py`. The band is mixed to -18 LUFS without `hum` and `box`. `box` never plays together with the band and has to carry the tune alone, with `hum` beside it. `python tools/audio/check.py level` measures all five states.

**Every night has its piece, and the piece has doors** (`src/table/pieces.ts`): bars in which it may begin. On the second night of a piece the music comes in through the second door, so nobody always hears the same first minute. While you are in the shop the next piece is loaded, so it starts at once.

**The lamps climb** (`src/table/lightsounds.ts`, `ladder.ts`, `climb.ts`). Every lamp that flares in one go plays the next note of a scale of five (`src/table/pieces.ts`), a little louder than the one before. Of all such scales it rubs least against the chords of the piece: one note in ten stands a semitone beside a note of the band. Most chains have three or four lamps, so the first four already gain half of the strength. Lamps that follow each other quickly ring into each other, and each of them is quieter for it. The lamp is recorded at nine heights. The upper ones are built of octaves only, so after the top the ladder goes round and still seems to climb: twenty lamps never become shrill. A lamp that multiplies hits harder than one that adds: a blow like gas that catches fire (`lamp_times`), and it climbs as many steps at once as it multiplies. A lamp that gives dust rustles, and one that breaks does not ring at all. Within a round every further pair starts one step higher. The switch starts from the bottom. If the mouse runs along the string, every lamp whispers its note, and it rings if you flick it.

**Fifteen lamps have a word of their own** (`src/table/lampwords.ts`): the cuckoo calls, the toast pops up, the telephone rings. The word (`lamp_says`) lies on top of the note, 3 to 6 dB below it. Only one of them talks at a time, and whoever has said it once says it more quietly for the rest of the night. At Watt's a new lamp says its word as soon as it is screwed in, and in the collection when you flick it. Your tricks do the same there: the flashlight clicks, a spoon goes round in the sugar water. Everything else hangs there on paper and only rustles.

**Nothing is dead** (`src/table/notnow.ts`). The switch before there are enough pairs, a trick that does not help now, a trick pointed at the wrong thing, something at Watt's that you cannot pay: it knocks (`ui_deny`), and whatever says why gives a jump.

**The row of caught lies** (`src/table/hersounds.ts`). "Ha!" climbs for ten steps, and the last two of them are a laugh: a row can last for the whole night. When she gets away with one, the row tumbles down as many wooden steps as it had climbed, up to six, and a long one is louder: that is how one hears what one has lost.

**She has one mouth.** Whatever she hums on the table ends as soon as she hums something else (`HerSounds.hum`). If a lot is at stake at the Blackout, she says nothing at first and laughs when her lips get a picture of their own: low, slow and very pleased (`laugh`).

**The light in her head** (`src/table/gulp.ts`). The hum has seven recordings, the more light the longer and the higher, and the one is played that arrives together with the number over her head. Every mark on the way (enough, twice as much, three times …) is the next note of the same climb, so it goes on from where the last lamp has stopped. At the first mark a kitchen bell rings: `enough`. From twice, five times and ten times as much on comes a shimmer, then sparks, then the whole tube sings. If the times of the gauge change (`fillingTime` in `src/table/hud/headgauge.ts`), `tests/table/gulp.test.ts` says whether the recordings still fit.

**In a hurry** (`src/table/chain.ts`). A click during a show finishes it, and then a whole card happens in one moment. The ear would only get a thud. So the sounds keep their distance from each other: the card lands, the pair clicks, the lamps run up the scale in one go (36 ms apart), the light is gulped (0.4 s, however much it is), and only then does she fall. Small noises are left out. What you do next is answered at once, whatever is still ringing. For a new sound of the table that means: `this.answer(name, room)` for something that you do yourself, `this.next(name, room)` for everything that follows from it. `room` is how many milliseconds the sound after it stays away; at a normal pace nobody ever has to wait.

**Dose.** What is heard most often is short, dry and quiet, and has the most variations. Shuffling comes before every card and stays in the back. Loud is only what somebody has waited for: the switch, the lamps, the light in her head, the fall. What must not be late by a blink is loaded when the table is set (`AT_ONCE` in `src/table/soundnames.ts`).

The three pieces take the place of the music of the old duel (`duel`, `duel2`, `last`: 24 MB). As long as both are in the folder it is larger than it should be, and `manifest.py` says so.

## Ambience (loops, 20 to 40 s)
`room` (fridge hum, a clock, far city), `rain`, `dark` (room without electricity, breath, wood), `candle` (flame, distant thunder rumble), `dawn` (first birds, far traffic), `day` (open window, noon), `evening` (half past six: a tram far away, plates in another flat, somebody else's television through the wall), `night` (the first start screen: a window left open, one cricket)
For the card table (`music_amb_table.py`): `asleep` (she lies on the table: three crickets, and somebody small who snores through her nose), `counter` (Watt's shop: a neon sign, a clock, and in the back room an old radio that plays the piece of the first nights)

## Effects (number = how many variations)
Interface: `ui_move` 3, `ui_ok` 2, `ui_back`, `ui_deny`, `ui_open`, `ui_type` 4 (soft tick for text)
Cards: `card_deal` 4, `card_hover` 4, `card_lift` 2, `card_take` 3, `card_place` 3, `card_pair` 3 (satisfying), `card_shuffle` 2, `card_flip` 3
The Blackout: `blackout_take` (a small cold blackout: buzz, drop, silence), `blackout_give` (relief), `heartbeat`, `rise` (3 s of held breath)
Bulbs: `bulb_on` 3, `bulb_off` 3, `bulb_squeak` 2 (unscrewing), `bulb_buzz` (1.2 s), `bulb_kiss` 2 (a kiss, a fizz, the filament dies), `bulb_flicker` 2, `plug`, `power_down`, `power_up`
Lumi: `wing_flap` 3, `wing_open`, `wing_fold`, `ant_twitch` 3 (tiny spring), `bell` 3 (the bell on her bow), `flop` (face on the table), `dust` 3 (shimmer), `pat` 3 (her hand on your head, heard from the inside)
Reading her: `press` 3 (an icon is stamped on a card), `mask` 2 (a paper mask falls), `reveal`, `real`, `acting`
Results: `win` and `lose` (under 2.5 s, made from the hook), `called` (caught!), `reward`, `trick`, `double`, `stamp` 2 (rubber stamp on paper, used for ACTING / REAL on the result sheet), `award` (an achievement: the tiny bell and a breath of dust), `poster` (a sheet of paper unrolls and is pinned to the wall), `cord` 2 (the pull cord of a lamp: a bead chain, a click)
World: `tap` 3 (fingernail on glass), `knock` 2, `door`, `window_open`, `window_close`, `thud`, `crash`, `fridge`, `thunder` 3, `page` 3, `pencil` 3, `lipstick`, `draw` (0.8 s of lipstick on skin or paper), `match`, `blow`, `toast`, `wind`, `scratch` 3
Phone: `phone_buzz`, `phone_send`, `phone_get`, `phone_post`, `shop` (door bell of the lamp shop), `pay`
Tricks: `t_flashlight`, `t_photo`, `t_sugar`, `t_takeback`, `t_sweater`, `t_letter`, `t_magnifier` (a lens catches the light), `t_plugs` (pardon?), `t_gloves` (rubber, up to the elbow), `t_box` (a carton of bulbs), `t_coffee`, `t_alarm` (a small clock, and the hand that stops it)

### The card table
Cards: `deal` 3 (seven cards fly into her hands, or twelve onto Watt's counter), `shuffle` 5, `pull` 6 (a card leaves her fingers), `turn` 6, `land` 6 (it lies on the table), `pair` 6 (two cards kiss, a plug clicks; if the pair counts twice, the plug clicks twice)
She points: `tag` 6 (a small dry stamp), `tag_lie` 4 (the same stamp, but this one must be a lie: a cross is scratched into the wet ink), `eyes` 4, `ants` 4, `wings` 4. A lie is caught: `whip` 4 (chalk across a slate), `ha` 10 (in order, every one a step higher; the ninth is "ha-HA!", the tenth "ha-ha-HA!"). A lie gets away: `got_away` 6 (in order: a row of one to six wooden steps tumbles down, and a thumb wipes the slate)
Lamps: `lamp` 9 (in order, from A3 on every fourth semitone), `lamp_spark` 5 (on top, the more the merrier), `lamp_times` 3 (in order: x2, x3, x4 and more), `lamp_breaks` 2, `lamp_says` 15 (in order: cuckoo clock, toast, doorbell, telephone, siren, egg timer, ship's bell, dice, piggy bank, UFO, sparkler, emergency light, old radio, microphone, cat), `jackpot`, `in_dark` (nothing is lit, two eyes open)
The switch and her head: `clack` 3 (heavy, with a spring in it), `into_head` 7 (in order: a drop, a cup, a jug, a bucket, a bathtub of light; it arrives after 0.85 to 2.7 s), `no_better` 2 (only her best round counts, and this was not it), `enough` 2 (full to the brim: a kitchen bell), `over` 3 (in order: twice, five times, ten times too much), `sober` 2 (everything runs out again and she shakes her head), `sway` 3 (her chair creaks), `face_down` 2 (her forehead arrives after 0.17 s), `flake` 4 (one flake of light lands in your purse)
You hold the Blackout: `bubbles` 2 (two speech bubbles blow up), `say` 2 (in order: "Mine!" is a flat hand on the card, "Yours!" is one finger that sends it across the table)
The charge is lost: `run_down` 2 (a turntable without power), `saved` (a fuse catches it), `puff` 3 (a free Blackout), `drip` 3 (an umbrella), `word_works`, `word_fails`
Watt's counter: `shop_buy` 3 (the till), `shop_sell` 2 (the till, lower), `shop_drawer` 2 (in order: opens, shuts), `shop_receipt` 3 (his little printer, seven lines), `shop_swap` 4 (a bulb is turned into its socket), `shop_others` 3 (the bell on the counter, four other lamps swing in), `shop_sticker` 2, `shop_pocket` 3 (a small thing falls into a pocket), `shop_leave` 2 (the door and its bell)
Before and after a run: `lamp_dies` 8 (in order, every one a step lower), `run_lost`, `run_won`, `print_line` 4 (one line of the electricity bill), `comes_down` 4 (a lamp on its cord), `new_lamp` 10 (in order, every one a step higher; if there are more, the upper five go round), `deed` (a tick on a list), `again` (the button that everybody presses)

## Her voice (`hum`)
Closed-mouth female hum, adult, low and warm (speaking pitch about 220 to 330 Hz), a little nasal, cute through timing and pitch, not through being high. 0.25 to 1.1 s each.
Moods, 4 variations each: `happy`, `curious`, `sly`, `giggle`, `gasp`, `sulk`, `sad`, `sleepy`, `yes`, `no`, `hmm`, `proud`, `coo` (the two notes every mother calls with, for lines that end in ~). Two each: `sing` (the hook, about 4 s), `sing_dark` (the hook, slower, closer, almost whispered).
Notes for pointing at cards: `note` 8 files in order, from the scale of the duel track, short and soft, so sweeping over her fan plays her like a keyboard. Also: `hiccup` 3 (caught, or proud of nothing), `talk` 8 (she is just telling you something), `laugh` 3 (she holds all the cards: "hm, hm, hmmm", lower and slower than her giggle).
