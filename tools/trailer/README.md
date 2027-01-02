# Films and pictures for the shop page

One command for each language films the real game and makes everything that the shop page shows:

    node tools/trailer/make.mjs en
    node tools/trailer/make.mjs es

It lands in `out/store/en` and `out/store/es`:

| File | What it is |
|---|---|
| `trailer_steam_en.mp4` | the trailer for Steam. It asks for nothing: the button for the wishlist is beside it |
| `trailer_wishlist_en.mp4` | the same film for every other place, with "WISHLIST IT NOW." at the end |
| `trailer_out_now_en.mp4` | instead of that one, from the day of the release on |
| `phone_a_follow_the_liar_en.mp4` … `phone_d_her_mouth_en.mp4` | four short upright films for phones |
| `screenshots/01_safe_card.png` … | the eight screenshots. The end of a name tells Steam the language: `_latam`, `_spanish` |
| `extras/01_point.webm` … | the three loops in the text of the page, as `.webm`, `.mp4` and `.gif` |

## Before the first time

- Node 22 or newer, and `npm install` in the project.
- Playwright with its Chromium: `npm install -g playwright && npx playwright install chromium`.
- `ffmpeg`.
- Python 3.11 or newer with three packages: `pip install numpy pillow opencv-python-headless`. If it is not called `python3`, say so: `PYTHON=path/to/python node tools/trailer/make.mjs en`.
- Two gigabytes of free disk.

## How long it takes

Every picture is drawn, photographed and written down on its own, so a slow computer makes the same film as a fast one. It only needs longer: hours. Whoever stops it loses at most one shot. Started again, it goes on where it was. A shot is only filmed again after something in `src/` or `public/` has changed.

**Always have a rehearsal first.** It is small and quick and lands in `out/rehearsal/`:

    node tools/trailer/make.mjs es quick

Parts of it, and single shots once more:

    node tools/trailer/make.mjs es quick only=phones
    node tools/trailer/make.mjs en only=screenshots again=03_watts,05_asleep

## How it works

1. **`shots/` says what happens** in front of the camera: take the third card, wait for the next turn, flip the switch. A shot never waits for seconds, always for something in the game. It can set *marks*: `camera.mark('flipped')`.
2. **`record/` films it.** The clock of the page is stopped and moves on by one picture at a time. Chance is not chance: the same `dice`, the same film. Next to each film lie its real sound and its notes: the marks, and when each sound was heard.
3. **`films/` is the cut**, one file for each film. All times are counted from the marks, so a cut still fits when a shot has become a little longer. The painted words of both languages are in `films/words.json`.
4. **`cutter/` puts it together.**

To work on a cut nothing has to be filmed again. `cut.py` shows single moments, the plan, and how loud everything is:

    python3 tools/trailer/cut.py trailer en --shots out/rehearsal/en/shots --look 12.5 13 88
    python3 tools/trailer/cut.py trailer en --shots out/rehearsal/en/shots --plan
    python3 tools/trailer/cut.py trailer en --shots out/rehearsal/en/shots --loudness

## When the rules of the game have changed

Then the nights of the shots have other cards, and a shot stops with a message: it has waited in vain for something, or a wrong card was taken. Look for another night with the same story. `table=19804` in `shots/night.mjs` is the number of a night. On the night of the trailer her mouth, eyes, antennae and wings are caught one after the other, then the switch leaves her a little short, and in the second round her mouth tells the truth about the Blackout.

## What a picture may show

- Only the real game. No prices, no quotes, no promises.
- She wears her normal dress, always. Two arms, two hands, five fingers on each: count them in every still.
- Nothing bright passes over her face or her mouth.
