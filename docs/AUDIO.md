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
| `phone` | bed, keys | The evening. Small, warm, from a phone speaker next door. |
| `candle` | music, hum | Night 5. Music box and air. The hook in slow three-four. |
| `last` | bass, drums, keys, pluck, bells, pad, hum, tension | Night 7. The same material grown up, warm, a little too bright. |
| `moonrise` | all | Ending 12, about 90 seconds, starts with the hum alone, opens up, **the ninth note lands**. Loops quietly on the last chord. |
| `knock` | all | Ending 13. Daylight. The hook as a small happy walk, resolved. |
| `fake` | all | WINNER: false credits in lipstick. A far too cheerful little variety-show version of the hook, 20 to 30 s loop, toy trumpet and claps. It is cut off in the middle of a bar by the game. |
| `gone` | all | LIGHTS OUT and other odd endings. Bulbs buzzing in the harmony of the hook. |

## Ambience (loops, 20 to 40 s)
`room` (fridge hum, a clock, far city), `rain`, `dark` (room without electricity, breath, wood), `candle` (flame, distant thunder rumble), `dawn` (first birds, far traffic), `day` (open window, noon), `evening` (half past six: a tram far away, plates in another flat, somebody else's television through the wall)., `night` (the first start screen: a window left open, one cricket)

## Effects (number = how many variations)
Interface: `ui_move` 3, `ui_ok` 2, `ui_back`, `ui_deny`, `ui_open`, `ui_type` 4 (soft tick for text)
Cards: `card_deal` 4, `card_hover` 4, `card_lift` 2, `card_take` 3, `card_place` 3, `card_pair` 3 (satisfying), `card_shuffle` 2, `card_flip` 3
The Blackout: `blackout_take` (a small cold blackout: buzz, drop, silence), `blackout_give` (relief), `heartbeat`, `rise` (3 s of held breath)
Bulbs: `bulb_on` 3, `bulb_off` 3, `bulb_squeak` 2 (unscrewing), `bulb_buzz` (1.2 s), `bulb_kiss` 2 (a kiss, a fizz, the filament dies), `bulb_flicker` 2, `plug`, `power_down`, `power_up`
Lumi: `wing_flap` 3, `wing_open`, `wing_fold`, `ant_twitch` 3 (tiny spring), `bell` 3 (the bell on her bow), `flop` (face on the table), `dust` 3 (shimmer), `pat` 3 (her hand on your head, heard from the inside)
Reading her: `press` 3 (an icon is stamped on a card), `mask` 2 (a paper mask falls), `reveal`, `real`, `acting`
Results: `win` and `lose` (under 2.5 s, made from the hook), `called` (caught!), `reward`, `trick`, `double`, `stamp` 2 (rubber stamp on paper, used for ACTING / REAL on the result sheet), `award` (an achievement: the tiny bell and a breath of dust), `poster` (a sheet of paper unrolls and is pinned to the wall), `cord` 2 (the pull cord of a lamp: a bead chain, a click)
World: `tap` 3 (fingernail on glass), `knock` 2, `door`, `window_open`, `window_close`, `thud`, `crash`, `fridge`, `thunder` 3, `page` 3, `pencil` 3, `lipstick`, `draw` (0.8 s of lipstick on skin or paper), `match`, `blow`, `toast`, `wind`, `scratch`
Phone: `phone_buzz`, `phone_send`, `phone_get`, `phone_post`, `shop` (door bell of the lamp shop), `pay`
Tricks: `t_flashlight`, `t_photo`, `t_sugar`, `t_takeback`, `t_sweater`, `t_letter`

## Her voice (`hum`)
Closed-mouth female hum, adult, low and warm (speaking pitch about 220 to 330 Hz), a little nasal, cute through timing and pitch, not through being high. 0.25 to 1.1 s each.
Moods, 4 variations each: `happy`, `curious`, `sly`, `giggle`, `gasp`, `sulk`, `sad`, `sleepy`, `yes`, `no`, `hmm`, `proud`, `coo` (the two notes every mother calls with, for lines that end in ~). Two each: `sing` (the hook, about 4 s), `sing_dark` (the hook, slower, closer, almost whispered).
Notes for pointing at cards: `note` 8 files in order, from the scale of the duel track, short and soft, so sweeping over her fan plays her like a keyboard. Also: `hiccup` 3 (caught, or proud of nothing), `talk` 8 (she is just telling you something).
