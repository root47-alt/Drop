# All the paperwork that Steam asks for

Texts, answers, pictures and lists, from today to the release. Start with **[`CHECKLIST.md`](CHECKLIST.md)**. It says what to do on which day, and which file you need for it.

En español: [`README.es.md`](README.es.md). How the program gets into Steam: [`../README.md`](../README.md).

## How to use this on a phone

- **`.txt`** is for pasting: the whole file, nothing else. Open it on GitHub and tap the two overlapping squares. If you don't see them: **Raw**, hold your finger on the text, select all, copy.
- **`.md`** is for reading. What you paste from there has a gray line on its left, is in a gray box, or is between two long lines.
- **[SQUARE BRACKETS]** mean: something is missing here, fill it in. Nothing in brackets goes online. The one exception is the two `about` files: there the brackets are Steam's formatting and stay as they are.
- **`en`** is English, **`es`** is Latin American Spanish.
- **`zh`, `ja` and `pt`** (Chinese, Japanese, Portuguese) are left over from an older version of the game. Leave them alone and paste nothing from them.

## What is where

**`page/`** · the store page

| File | Goes to |
|---|---|
| `short.*.txt` | Description > Short Description |
| `about.*.txt` | Description > About This Game |
| `short-variants.md` | three versions of the short description to choose from |
| `fields.*.md` | tags, genre, features, languages, accessibility and the three pictures in the text. Also taglines, answers for streamers, and where every number on the page comes from |

**`forms/`** · answers for Steam's forms

| File | Goes to |
|---|---|
| `content-survey.*.md` | Content Survey. Also the answers for IARC, the age ratings of other stores |
| `mature.*.txt` | only if a reviewer asks for a description |
| `ai.*.txt` | Content Survey > generative AI. Steam shows it on the page |
| `ai-notes.*.md` | nowhere. What the AI text covers, one more sentence for later, answers for comments |
| `system-requirements.*.md` | System Requirements. Still guesses |
| `legal.*.md` | support contact, names, legal lines. Also the check whether the title is free |
| `privacy.*.txt` | your website, or a store that asks for it |
| `prices.*.md` | price, regional prices, discount. Also tax, and how much you keep |
| `reviewer-notes.*.txt` | notes for the second review. Paste the English one. The Spanish one is for you |

**`art/`** · pictures and trailer

| File | For |
|---|---|
| `pictures/` | all pictures for the page and the library, finished. Its `README.md` says which one goes into which box |
| `logo/` | the name of the game as a picture, for press and posts |
| `screenshots.*.md` | the eight screenshots: what is on them, their order, their file names |
| `trailer.*.md` | the trailer, 95 seconds of the real game, and four short films for phones |
| `capsule-brief.*.md` | only if you want a person to paint the cover again |

**`launch/`** · telling people about it

| File | When |
|---|---|
| `posts.*.md` | from the day the page goes up |
| `devlogs.*.md` | page, demo, two weeks before the release |
| `mails.*.md` | 4 May and mid June |
| `press-kit.*.md` | before the first email |
| `announcement.*.txt` | release day. The first line is the title |

## If something changes in the game

For whoever builds the game. You can skip this table.

The game is still being worked on. Left: what changes. Right: which files say something about it, in both languages.

| What changes | Look here |
|---|---|
| How many lamps, tricks, stickers, house rules, strings, tariffs, deeds, endings or sentences from her sleep there are | `page/about`, `page/fields` sections 2 and 4, `forms/reviewer-notes`, `forms/prices`, `art/screenshots`, `launch/press-kit`, `launch/announcement`, `launch/mails`, `launch/posts` |
| The watts, or the number of nights and rounds | the same files and `launch/devlogs` |
| How long a run takes | `page/about`, `page/fields`, `forms/prices`, `launch/press-kit`, `launch/announcement`, `launch/mails`, `launch/posts`, both checklists step 3 |
| A rule: what a lie means, the switch, the Blackout | `page/short`, `page/short-variants`, `page/about`, `page/fields`, `forms/reviewer-notes`, everything in `launch/`, `art/screenshots` |
| Something is gone: Tonight's string, the endless nights, "Just cards", the mouth you draw, the seven scenes | `page/about`, `page/fields`, all `forms/` except the prices, `art/screenshots`, everything in `launch/`, both checklists step 8 |
| Achievements | `page/fields` section 7, `forms/reviewer-notes`, `launch/press-kit`, both checklists step 7 |
| Options, keys, start options, saving, going online | `page/fields` sections 7 and 9, `forms/reviewer-notes`, `forms/privacy`, `forms/legal`, `forms/system-requirements`, `forms/ai-notes`, `launch/press-kit`, `launch/posts` number 8 |
| Something new flashes, frightens or sounds like a casino | `forms/content-survey`, `forms/mature`, `forms/reviewer-notes` |
| A line she says | `page/about`, `forms/content-survey`, `launch/press-kit`, `launch/posts`, `launch/devlogs`, `art/screenshots` |
| Where the demo ends, or what moves into the full game | both checklists step 8, `forms/privacy`, `launch/mails` numbers 1 to 3, `launch/devlogs` numbers 2 and 3, `launch/posts` numbers 7 to 10, `launch/announcement` |
| Release date, demo date | both checklists, everything in `launch/` |
| Price, discount | both checklists, `forms/prices`, everything in `launch/` |
| A new language | `page/fields` section 8, new `about` and `short`, the texts of 54 achievements, screenshots, trailer, and where the languages are named: `page/about`, `forms/reviewer-notes`, `launch/press-kit`, `launch/mails`, `launch/announcement` |
| Fonts or instruments | `forms/legal` section 3, `forms/ai-notes`, `launch/press-kit` |
| Anything about AI | `forms/ai`, `forms/ai-notes`, `forms/content-survey`, `forms/reviewer-notes`, `launch/mails`, `launch/press-kit`, `launch/posts` |

What still has to be tried in the finished program: **VERIFY BEFORE RELEASE**, at the end of [`CHECKLIST.md`](CHECKLIST.md#verify-before-release).
