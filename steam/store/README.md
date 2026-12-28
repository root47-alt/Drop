# Everything on paper that Steam needs

Texts, answers, pictures and lists for the way to the release. Start with **[`CHECKLIST.md`](CHECKLIST.md)**. It says which file you need on which day.

En español: [`README.es.md`](README.es.md). How the program gets into Steam: [`../README.md`](../README.md).

## How to use this on a phone

- **`.txt`** is for pasting: the whole file, nothing else. Open it on GitHub and tap the two overlapping squares. If you don't see them: **Raw**, hold your finger on the text, select all, copy.
- **`.md`** is for reading. What you paste from there stands behind a `>`, in a gray box or between two lines.
- **[SQUARE BRACKETS]** mean: something is missing here, fill it in. Nothing in brackets goes online. The one exception: the two `about` files. There the brackets are Steam's formatting and stay as they are.
- **`en`** is English, **`es`** is Latin American Spanish.
- **`zh`, `ja` and `pt`** (Chinese, Japanese, Portuguese) are left over from an older version of the game. Paste nothing from them. Other languages come later, maybe.

## What is where

**`page/`** · the store page

| File | Goes to |
|---|---|
| `short.*.txt` | Description > Short Description |
| `about.*.txt` | Description > About This Game |
| `short-variants.md` | three versions of the short description, ranked, with their length |
| `fields.*.md` | taglines, where every number comes from, a line for streamers, tags, neighbors, genre, features, languages, accessibility, the three pictures in the text |

**`forms/`** · questions with boxes

| File | Goes to |
|---|---|
| `content-survey.*.md` | Content Survey. Also the answers for IARC, in case you sell elsewhere |
| `mature.*.txt` | only if a reviewer asks for a description |
| `ai.*.txt` | Content Survey > generative AI. Steam shows it on the page |
| `ai-notes.*.md` | what the AI text covers, one more sentence for later, answers for comments |
| `system-requirements.*.md` | System Requirements. Still guesses |
| `legal.*.md` | support contact, names, legal lines, why no EULA, the name check |
| `privacy.*.txt` | your website, or a shop that asks for it |
| `prices.*.md` | price, regional prices, discount, tax, how much is left |
| `reviewer-notes.*.txt` | notes for the second review. Paste the English one, the Spanish one is for you |

**`art/`** · pictures and film

| File | For |
|---|---|
| `pictures/` | all pictures for the page and the library, finished. Its `README.md` says which one goes into which box |
| `logo/` | the name of the game as a picture, for press and posts |
| `screenshots.*.md` | the eight screenshots: what is on them, their order, their file names |
| `trailer.*.md` | the trailer: about 80 seconds of the real game, words in both languages |
| `capsule-brief.*.md` | nobody needs it, unless you want a person to paint the cover once more |

**`launch/`** · telling people

| File | When |
|---|---|
| `posts.*.md` | from the day the page goes up |
| `devlogs.*.md` | page, demo, two weeks before the release |
| `mails.*.md` | 4 May and mid June |
| `press-kit.*.md` | before the first mail |
| `announcement.*.txt` | release day. First line = title |

## If something changes in the game

The game is still being worked on. Left: what changes. Right: which files say something about it, in both languages.

| What changes | Look here |
|---|---|
| How many lamps, tricks, stickers, house rules, strings, tariffs, deeds, endings or sentences from her sleep there are | `page/about`, `page/short-variants`, `page/fields` section 2, `forms/reviewer-notes`, `forms/prices`, `art/screenshots`, `launch/press-kit`, `launch/announcement`, `launch/mails`, `launch/posts` |
| The watts, or the number of nights and rounds | the same files and `launch/devlogs` |
| How long a run takes | `page/about`, `page/short-variants`, `page/fields`, `forms/prices`, `launch/press-kit`, `launch/announcement`, `launch/mails`, `launch/posts`, both checklists step 3 |
| A rule: what a lie means, the switch, the Blackout | `page/short`, `page/about`, `page/fields`, `forms/reviewer-notes`, everything in `launch/`, `art/screenshots` |
| Something is gone: Tonight's string, the endless nights, the mouth you draw, the seven scenes | `page/about`, `page/fields`, all `forms/` except the prices, `art/screenshots`, everything in `launch/`, both checklists step 8 |
| Achievements | `page/fields` section 7, `forms/reviewer-notes`, `launch/press-kit`, both checklists step 7 |
| Options, keys, saving, going online | `page/fields` sections 7 and 9, `forms/reviewer-notes`, `forms/privacy`, `forms/legal`, `forms/system-requirements`, `launch/press-kit` |
| Something new flashes, frightens or sounds like a casino | `forms/content-survey`, `forms/mature`, `forms/reviewer-notes` |
| A line she says | `forms/content-survey`, `launch/press-kit`, `launch/posts`, `launch/devlogs`, `art/screenshots` |
| Where the demo ends, or what moves into the full game | both checklists step 8, `forms/privacy`, `launch/mails` numbers 1 to 3, `launch/devlogs` numbers 2 and 3, `launch/posts` numbers 7 to 10, `launch/announcement` |
| Release date, demo date | both checklists, everything in `launch/` |
| Price, discount | both checklists, `forms/prices`, everything in `launch/` |
| A new language | `page/fields` section 8, new `about` and `short`, the texts of 54 achievements, screenshots, trailer, and where the languages are named: `forms/reviewer-notes`, `launch/press-kit`, `launch/mails`, `launch/announcement` |
| Fonts or instruments | `forms/legal` section 3, `forms/ai-notes`, `launch/press-kit` |
| Anything about AI | `forms/ai`, `forms/ai-notes`, `forms/reviewer-notes`, `launch/mails`, `launch/press-kit`, `launch/posts` |

## What nobody has seen in a finished build yet

It stands in one place only: **VERIFY BEFORE RELEASE**, at the top of [`CHECKLIST.md`](CHECKLIST.md#verify-before-release).
