# Translators' brief

The game is written in English and Spanish at the same time. Every other language is a new version of the jokes, not a copy of the words. Read `docs/DESIGN.md` (sections 1, 2, 4 and 5) and `docs/WRITING.md` (voices and hard rules) first. The rules there count for every language: nobody says *lonely, dying, dead, love you, sexy, drunk*; nothing is explained; the funny word comes last.

## How it works
- `node tools/strings.ts list <lang> <file…>` prints a worklist: id, voice, English, Spanish, and what is translated so far. Files are for example `night3.ts`, `evenings.ts`, `strings.ts`.
- Write `tools/lang/<lang>/<file without .ts>.json`: `{ "<id>": "<text>", … }`.
- `node tools/strings.ts build <lang>` checks every line and writes `src/content/lang/<lang>.ts`. Zero remarks is the goal.
- Chinese and Japanese: then `node tools/fonts.mjs <lang>`. The game only carries the signs that its texts use. A new sign comes from some other font until you do that, and `npx vitest run tests/langs.test.ts` names it.
- Chinese and Japanese have no spaces, so the game decides where a line may end (`src/engine/words.ts`) and picks the ends where a reader would stop: after a sentence, a comma, a particle. If you see a word torn in two on the screen, 身份|证 or しゃ|べって, do not rewrite the text: add the word to `KNOWN` (Chinese), `HOLD` or `FRESH` (Japanese). If a single phrase is too long for its paper, make the text shorter.
- Read the source file as well. A line without its scene cannot be translated: who speaks, what her body does at that moment, which answer the player gave before.
- When English and Spanish tell a different joke, take the better one or find a third.
- Keep `{slots}` exactly. `{name}` is a name the player typed, in any alphabet. `{n}` is a number.

## Languages
| | loud words | her handwriting (`write`, `@nolights`) | the player and Noa |
|---|---|---|---|
| Simplified Chinese (zh) | between stars: `*真的*` | short, plain, spoken language, no exclamation marks, hardly any 啦/呢, no full stop at the very end | 你; Noa has no 他/她, use the name or leave it out |
| Japanese (ja) | between stars: `*ほんと*` | plain form, no 。at the end, no ！, more hiragana, quiet | no 俺/僕/私 for the player; Noa without 彼/彼女 |
| Brazilian Portuguese (pt) | CAPITALS, as in English | no capital letter at all | no adjective or participle that gives a gender away |

One or two loud words per line are enough, on the word that a person would stress. They are drawn bigger and pink.

## Voices
**`say`**: her painted mouth. Fast, vain, warm, bossy, sparkling; a grown woman of 26 who is far too sure of herself. Not a child, not a maid, no catchphrases, no baby talk. In Japanese a confident おねえさん voice (わたし, 〜よ, 〜わ only when it is funny), never 〜にゃ or 〜でちゅ. In Chinese a quick, dramatic city voice that would fit a live stream.
**`write`**: her own hand. The quiet, dry, true voice. If a line in this voice makes you smile a second later, it is right.
**`tell`**: narration. Second person, present tense, very dry. Leave out 你 / あなた / você where the language does not need it.
**`paper`**: the rules of the game. Short, clear, friendly, never a joke about the player. The same thing always has the same name.
**`choice`**: what the player says. Short enough for a button (Chinese and Japanese at most 17 signs).
**Noa**: phone messages of a funny, sceptical friend. **Watt**: a shopkeeper who pays by the word.
**`@lumi.glows`** is `say` on a phone, **`@nolights`** is `write` on a phone.

## Decide once, write it down
Put your decisions into `tools/lang/<lang>/GLOSSARY.md` before you translate the first scene, with one line of reasoning each:
- **Lumi, Noa, Watt.** In Chinese and Japanese *Watt* is also the unit (瓦特, ワット): keep that.
- **lampy / lamparita**: her pet name for the player: a lamp, small, a little silly, no gender.
- **Blackout / Apagón**: the odd card, the one you do not want. A power cut. Short, because it stands on buttons.
- **ACTING / REAL**: stamped on the paper after each hand. *Acting* means "ignore it", not "lying". Two words that are easy to tell apart at a glance.
- **light / bulb, dust, trust, the stake, a hand, a pair, a trick, a house rule, a Truth, a Dare.**
- **"Called it!"**, **"HOLD ON / LET GO"**, **"Two lights?"**, **"one more"**: they come back often and must sound good every time.
- **Old Maid / la Solterona**: the classic game behind this one has a well-known name in every country (抽鬼牌, ババ抜き, …). The last hidden ending plays with it.
- **Luna moth**: the real animal, named once on evening or night 6, and "adults have no mouth. they live about a week." Correct, plain, like a field guide.
- **The title.** *Moth Girl Blackout* may stay in English. If you translate it: she is an adult. Never 少女, 萝莉, 女の子, 娘 or menina.

## Things that must survive
- She says one thing and her body shows the opposite. The words may not give the body away.
- By day she sits in a tree and looks like a leaf. One follower: "nobody move" on day 1, "you can move now" on day 6. The two lines must answer each other.
- The candle is a number, a 9 (an 8 in the second week). She takes it for the 9 bus.
- "in the light i know where to go. in the dark i have to pick."
- "you say no to me. so when you say yes i believe it."
- The sentence that the light cuts off on night 5 must break off in the middle, and the end of it (a secret post on day 5: "the rest of the sentence was: got there") must fit onto it in your language.
- Her capitals stop: on evening 3 at 2:40, on day 6, and when the smile comes off. In Chinese and Japanese there are no capitals. There the stars, the exclamation marks and the dramatic particles stop. The change must be felt without being named; where the text talks about capital letters, find what fits (exclamation marks, for example).

## Before you hand it over
Print a whole night with `list` and read only your own column, aloud in your head, from top to bottom. Rewrite whatever sounds translated. Then `build`, then look at it in the game: `?lang=<lang>&jump=3`.
