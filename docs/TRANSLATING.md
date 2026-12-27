# Translators' brief

The game is written in English and Spanish at the same time. Every other language is a new version of the jokes, not a copy of the words. Read `docs/DESIGN.md` (sections 1, 2, 4 and 5) and `docs/WRITING.md` (voices, the chapter **Mommy** and the hard rules) first. The rules there count for every language: nobody says *lonely, dying, dead, sexy, drunk*; "love you" belongs to her painted mouth, her own hand uses it only in the few places that the chapter names; nothing is explained; the funny word comes last.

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
**`say`**: her painted mouth. Fast, vain, warm, bossy, sparkling; a grown woman of 26 who calls herself Mommy and is far too sure of herself (see the next chapter). Not a child, not a maid, no baby talk, neither from her nor to the player. In Japanese a confident おねえさん voice (わたし, 〜よ, 〜わ only when it is funny), never 〜にゃ or 〜でちゅ. In Chinese a quick, dramatic city voice that would fit a live stream.
**`write`**: her own hand. The quiet, dry, true voice. If a line in this voice makes you smile a second later, it is right.
**`tell`**: narration. Second person, present tense, very dry. Leave out 你 / あなた / você where the language does not need it.
**`paper`**: the rules of the game. Short, clear, friendly, never a joke about the player. The same thing always has the same name.
**`choice`**: what the player says. Short enough for a button (Chinese and Japanese at most 17 signs).
**Noa**: phone messages of a funny, sceptical friend. **Watt**: a shopkeeper who pays by the word.
**`@lumi.glows`** is `say` on a phone, **`@nolights`** is `write` on a phone.

## Mommy
The colour of her black lipstick is called MOMMY, and she took it for instructions. With the mouth on she is Mommy to the lamp, to the light bulbs and to you. The warmth is real, the authority is painted on. Teasing and doting, never sexual, and never a word that makes the player a child.

**The word.** Chinese 妈咪, Japanese ママ, Portuguese Mamãe, in the third person. Not 老母, not お母さん, not mãe: those are a real mother, and this one is a costume.

**Mommy or I is a clue.** When she wins, deals or shows off she says *Mommy*. When she is caught, losing, startled or honest by accident she says *I*. Keep it line by line as in the English: a line with *I* there never becomes *Mommy* here, only because it would sound nice. Languages that like to leave the *I* out leave it out: no word at all counts as *I*.

**Every language has its own mother.** The jokes are sentences that every mother says, bent by a moth, a lamp or a card. Do not translate the sentence. Ask what a mother says at this moment in your country, and bend that one. The list "Who has which mother sentence" in `docs/WRITING.md` shows the bend for each line: the bend has to survive, the sentence may be another. One sentence, one place, also in your language. A few that everybody knows at home:
- Chinese: 有一种冷叫妈妈觉得你冷 (the cold cards, the curtain), 你看看别人家的孩子 (→ 别人家的灯), 我数三下 (count to three), 妈咪不生气，你说实话 (won't be angry), 等你爸回来 (→ the lamp), 吃了没, 妈咪都是为你好, 又熬夜.
- Japanese: よしよし, いい子ね (the pat; rather for the lamp than for the player), あらあら～, うちはうち、よそはよそ (the neighbour's lamp), もうしりません！ (offended), ちゃんと食べてる？, 何時だと思ってるの, 電気つけっぱなし！ (she LOVES it).
- Portuguese: você não é todo mundo, na volta a gente compra, leva um casaco, eu não sou sócia da companhia de luz (made for this game), quando eu contar até três, "nada" (what's wrong?), tira o pé daí.

**She sings.** `~` after a word means that she sings that bit, and the letters sway. Chinese and Japanese know the sign (～) from every chat: write it as `~`, the game draws it. At most one line in three, at most two in one line, only with the mouth on, and never when she has been caught. The number is the same as in English.

**LOVE you.** She says it the way people say it at the end of a phone call: loudly, by reflex, to you, to the lamp and to a bus. It is the running joke of the week and at the end it is true, so it needs **one** short sentence that stands everywhere: 爱你！ / 大好き！ / Te amo! are candidates. In Japanese 愛してる would be a declaration, and that is what it must not sound like before the last ending. Then look at all the places in one go (they are listed under "how she leaves" in `docs/WRITING.md`): night 1, evening 1, nights 2, 3 and 5, the two corrections with the number thirty-one, and "Love you." without stars and without a tilde in KNOCK KNOCK.

**Four things that need an idea of their own:**
- Night 3, through her fingers: "MMPH mmf!~". The number of syllables has to be the one of your LOVE you, so that it can be guessed.
- Night 3, after "Thank you, Mommy.": she stammers. Stammer the way your language stammers.
- "You're GROUNDED. Some of us have WINGS.": an order that mothers give, and that a creature with wings has to laugh at.
- "they had two left. the other one was called accountant.": the lipstick beside MOMMY had another, very dull name. Take the dullest profession in your language.

## Decide once, write it down
Put your decisions into `tools/lang/<lang>/GLOSSARY.md` before you translate the first scene, with one line of reasoning each:
- **Lumi, Noa, Watt.** In Chinese and Japanese *Watt* is also the unit (瓦特, ワット): keep that.
- **lampy / lamparita**: her pet name for the player: a lamp, small, a little silly, no gender. **sweetie / mi cielo**: the second one, more rarely. Take one that can also be something bright or high up if there is one (*mi cielo* is "my sky", and night 6 plays with it).
- **Mommy** and **LOVE you**: see above.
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

The English or Spanish line has changed since you translated it? Then its id has changed too: `list` shows it as missing, and `strings.ts` counts the old one as outdated. Do not copy the old translation without looking at the new line: something in it was not good enough.
