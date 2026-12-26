# Everything on paper that Steam needs

Texts, answers and lists for the way to the release. Start with **`CHECKLIST.md`**. It says which file you need on which day.

En español: `README.es.md`. How the program gets into Steam: `../README.md`.

## How to use this on a phone

- **`.txt`** is for pasting: the whole file, nothing else. Open it on GitHub and tap the two overlapping squares. If you don't see them: **Raw**, hold your finger on the text, select all, copy.
- **`.md`** is for reading. What you paste from there stands behind a `>`, in a grey box or between two lines.
- **[SQUARE BRACKETS]** mean: fill this in, or check it. Nothing in brackets goes online. The one exception are the two `about` files. There the brackets are Steam's formatting and stay as they are.
- **`en`** is English, **`es`** is Latin American Spanish.

## What is where

**`page/`** · the store page

| File | Goes to |
|---|---|
| `short.*.txt` | Description > Short Description |
| `about.*.txt` | Description > About This Game |
| `short-variants.md` | three versions of the short description, ranked |
| `fields.*.md` | tagline, facts, streamer line, tags, genre, features, languages, accessibility, the three pictures in the text |

**`forms/`** · questions with boxes

| File | Goes to |
|---|---|
| `content-survey.*.md` | Content Survey. Also the answers for IARC, in case you sell elsewhere |
| `mature.*.txt` | only if a reviewer asks for a description |
| `ai.*.txt` | Content Survey > generative AI. Steam shows it on the page |
| `ai-notes.*.md` | what the AI text promises, and answers for comments |
| `system-requirements.*.md` | System Requirements |
| `legal.*.md` | support contact, names, legal lines, why no EULA, the name check |
| `privacy.*.txt` | your website, or a shop that asks for it |
| `prices.*.md` | price, regional prices, discount, tax, how much is left |
| `reviewer-notes.*.txt` | notes for the second review. Paste the English one, the Spanish one is for you |

**`art/`** · pictures and film

| File | For |
|---|---|
| `capsule-brief.*.md` | the person who paints the cover |
| `trailer.*.md` | whoever cuts the trailer: 14 shots, words in both languages |
| `screenshots.*.md` | whoever takes the eight screenshots |

**`launch/`** · telling people

| File | When |
|---|---|
| `posts.*.md` | from the day the page goes up |
| `devlogs.*.md` | page, demo, two weeks before the release |
| `mails.*.md` | 4 May and mid June |
| `press-kit.*.md` | before the first mail |
| `announcement.*.txt` | release day. First line = title |

## If something changes in the game

| What changes | Look here |
|---|---|
| Number of nights, endings, achievements, bulbs, tricks | `page/about`, `page/short`, `page/short-variants`, `page/fields`, `launch/press-kit`, `launch/announcement`, `art/trailer` shot 14 |
| Texts of the game | `forms/content-survey`, lines quoted in `art/` and `launch/press-kit` |
| Rules or balance | `page/about`, `launch/devlogs` number 2 |
| A new language | `page/fields` section 8, both page texts, 26 achievements, screenshots, trailer |
| Release date, demo date, price | both checklists, `forms/prices`, everything in `launch/` |
| Where the demo ends | both checklists step 8, `launch/mails` number 1, `launch/devlogs` number 2, `launch/posts` number 8 |
| Anything about AI | `forms/ai`, `forms/ai-notes`, `launch/mails`, `launch/press-kit` |

---

# Facts to check in the game

For whoever builds it. Nothing here was invented, but nobody has seen it in a finished build. State: 26 December 2026.

**Before the page goes up**

- [ ] **Length of the first week.** From the texts and the pace of the hands: 55 to 80 minutes. Not two hours. Time a person who has never played. The page says "fits into one evening".
- [ ] Still 7 nights, 14 endings, 26 achievements, 16 Truths, 10 Dares, 7 bulbs, 6 tricks.
- [ ] In the build: album with a hint for every missing ending, second week, Insomnia, the evening phone with both accounts, the lamp shop, night 3 with the lipstick.
- [ ] No time limit anywhere.
- [ ] No empty picture frames left on the phone.
- [ ] The switches for flashes and shaking do what they say.
- [ ] Space, memory and the weakest graphics chip: `forms/system-requirements.en.md`. The numbers in brackets are guesses.
- [ ] The preview of the page shows three pictures and not `{STEAM_APP_IMAGE}`. That code is not in Valve's documents.

**Before the game is handed in**

- [ ] It starts on a real Windows 10 and Windows 11, also with Smart App Control switched on.
- [ ] Achievements and Cloud in a real Steam install.
- [ ] A whole night with a controller, quitting included.
- [ ] A way for reviewers into the late nights. Today `?jump=` works in the browser version only, and the album offers only nights somebody has seen. A start option that opens all nights would do. Then fill in [HOW TO JUMP] in `forms/reviewer-notes`.
- [ ] The first won hand comes about five minutes after the start. (estimate)
- [ ] The credits in the game name four fonts. The title is cut from a fifth one, New Rocker. The instruments are missing there too.
- [ ] 26 achievement pictures, 256 x 256.
- [ ] The top right corner stays free for a camera, except in the evening.
- [ ] The files and lines in `forms/content-survey` still fit.
- [ ] The numbers in devlog 2: `node tools/ladder.ts 400`.

**Before the demo**

- [ ] There is a demo. It ends after the lipstick scene on night 3 and takes 15 to 25 minutes.
- [ ] Does the week go on in the full game? `launch/announcement` has two sentences for that, one of them has to go.

**Cannot be found out from outside**

- The exact wording of the survey, the controller questions and the tax form. They are visible only after login.
- Whether the demo costs a second fee. Valve's pages name none.
- A minimum age for partners. Valve's pages name none.
- How far pictures and music from AI tools are protected. It differs by country.
- Whether the title is free. Another card game on Steam has "Blackout" in its name. The search is a step for you: `forms/legal.en.md`, section 6.
- Whether Windows 11 stops the game without a signature.
