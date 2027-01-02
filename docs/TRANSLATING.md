# Translators' brief

The game is written in English and Spanish at the same time. Every other language is a new version of the jokes, not a copy of the words. Read `docs/GAME.md` (what the game is, and who she is) and `docs/WRITING.md` (voices, the chapter **Mommy**, "The card table" and the hard rules) first. The rules there count for every language: nobody says *lonely, dying, dead, sexy, drunk*; "love you" belongs to her painted mouth and never to her own hand; nothing is explained; the funny word comes last.

**Where we are.** The game speaks English and Spanish, and the menu offers only these two. Portuguese, Chinese and Japanese were begun for the first version of the game: about 280 of 2,300 texts (credits, options, a good part of the title and of the first scenes) are in `tools/lang/<lang>`. Everything about the card table is still to be done. **A language comes into the menu by itself as soon as its book exists** (`src/content/lang/<lang>.ts`, made by the `build` command below). So build it when its last text is there, and not before: a text without a translation is shown in English. The letters of Chinese and Japanese (`src/ui/fonts`) and the rules for their lines are ready. `node tools/strings.ts` counts the texts file by file.

## How it works
- `node tools/strings.ts list <lang> <file…>` prints a worklist: id, voice, English, Spanish, and what is translated so far. Files are for example `visits.ts`, `lamps.ts`, `barks/kisses.ts`.
- Write `tools/lang/<lang>/<any name>.json`: `{ "<id>": "<text>", … }`. One file for each source file, with its name, is easiest to find again: `visits.json`, `rules_lamps.json`, `barks_kisses.json`.
- `node tools/strings.ts build <lang>` checks every line and writes `src/content/lang/<lang>.ts`. Zero remarks is the goal.
- Chinese and Japanese: then `node tools/fonts.mjs <lang>`. The game only carries the signs that its texts use. A new sign comes from some other font until you do that, and `npx vitest run tests/langs.test.ts` names it.
- Chinese and Japanese have no spaces, so the game decides where a line may end (`src/engine/words.ts`) and picks the ends where a reader would stop: after a sentence, a comma, a particle. If you see a word torn in two on the screen, 身份|证 or しゃ|べって, do not rewrite the text: add the word to `KNOWN` (Chinese), `HOLD` or `FRESH` (Japanese). If a single phrase is too long for its paper, make the text shorter.
- Read the source file as well. A line without its moment cannot be translated: who speaks, what her body does, what has just happened on the table. The comment above every list of barks says when they are heard.
- When English and Spanish tell a different joke, take the better one or find a third.
- Keep `{slots}` exactly: the game puts a number or a name there. The source file shows which.

## Languages
| | loud words | her handwriting (`write`, @nolights) | the player |
|---|---|---|---|
| Simplified Chinese (zh) | between stars: `*真的*` | short, plain, spoken language, no exclamation marks, hardly any 啦/呢, no full stop at the very end | 你 |
| Japanese (ja) | between stars: `*ほんと*` | plain form, no 。at the end, no ！, more hiragana, quiet | no 俺/僕/私 |
| Brazilian Portuguese (pt) | CAPITALS, as in English | no capital letter at all | no adjective or participle that gives a gender away |

One or two loud words per line are enough, on the word that a person would stress. They are drawn bigger and pink.

## Voices
**Her painted mouth** (`say`, and every bark): fast, vain, warm, bossy, sparkling; a grown woman of 26 who calls herself Mommy and is far too sure of herself (see the next chapter). Not a child, not a maid, no baby talk, neither from her nor to the player. In Japanese a confident おねえさん voice (わたし, 〜よ, 〜わ only when it is funny), never 〜にゃ or 〜でちゅ. In Chinese a quick, dramatic city voice that would fit a live stream.
**Her own hand** (`write`, the small pink papers, `mumbles.ts`): the quiet, dry, true voice. If a line in this voice makes you smile a second later, it is right.
**Narration** (`tell`): second person, present tense, very dry. Leave out 你 / あなた / you where the language does not need it.
**White paper**: the rules of the game and the names of things. Short, clear, friendly, never a joke about the player. The same thing always has the same name, and a rule has to stay true to the letter.
**Buttons and answers** (`choice`): what the player says. Short enough for a button (Chinese and Japanese at most 17 signs).
**Watt**: a shopkeeper who pays by the word.
**The newspaper**: `glows` is her painted mouth in public, `nolights` is her own hand.

The dizzier she gets, the more her sentences come apart, and the friendlier she becomes (`cool`, `giggly`, `dizzy`). People have to hear that in your language as well: shorter, a word lost, a thought that ends somewhere else. Never slurred.

## Mommy
The colour of her black lipstick is called MOMMY, and she took it for instructions. With the mouth on she is Mommy to the lamps, to the cards and to you. The warmth is real, the authority is painted on. Teasing and doting, never sexual, and never a word that makes the player a child.

**The word.** Chinese 妈咪, Japanese ママ, Portuguese Mamãe, in the third person. Not 老母, not お母さん, not mãe: those are a real mother, and this one is a costume.

**Mommy or I is a clue.** When she wins, deals or shows off she says *Mommy*. When she is caught, losing, startled or honest by accident she says *I*. Keep it line by line as in the English: a line with *I* there never becomes *Mommy* here, only because it would sound nice. Languages that like to leave the *I* out leave it out: no word at all counts as *I*.

**Every language has its own mother.** The jokes are sentences that every mother says, bent by a moth, a lamp or a card. Do not translate the sentence. Ask what a mother says at this moment in your country, and bend that one. The list "Who has which mother sentence" in `docs/WRITING.md` shows the bend for each line: the bend has to survive, the sentence may be another. One sentence, one place, also in your language. A few that everybody knows at home:
- Chinese: 有一种冷叫妈妈觉得你冷 (take a jacket), 你看看别人家的孩子 (→ 别人家的灯), 我数三下 (count to three), 妈咪不生气，你说实话 (won't be angry), 等你爸回来 (→ the lamp), 吃了没, 妈咪都是为你好, 又熬夜.
- Japanese: よしよし, いい子ね (the pat; rather for the lamp than for the player), あらあら～, うちはうち、よそはよそ (the neighbour's lamp), もうしりません！ (offended), ちゃんと食べてる？, 何時だと思ってるの, 電気つけっぱなし！ (she LOVES it).
- Portuguese: você não é todo mundo, na volta a gente compra, leva um casaco, eu não sou sócia da companhia de luz (made for this game), quando eu contar até três, "nada" (what's wrong?), tira o pé daí.

**She sings.** `~` after a word means that she sings that bit, and the letters sway. Chinese and Japanese know the sign (～) from every chat: write it as `~`, the game draws it. At most one line in three, at most two in one line, only with the mouth on, and never when she has been caught. The number is the same as in English.

**LOVE you.** She says it the way people say it at the end of a phone call: loudly, by reflex, to you, to the lamp and to a chair. It is a running joke, so it needs **one** short sentence that stands everywhere: 爱你！ / 大好き！ / Te amo! are candidates. In Japanese 愛してる would be a declaration, and that is what it must not sound like. Then look at all the places in one go (`barks/goodnight.ts`, `dealing.ts`, `kisses.ts`, `told.ts`, `endinglines.ts`).

## Decide once, write it down
Your decisions stand in `tools/lang/<lang>/GLOSSARY.md`, with one line of reasoning each. Read it before you begin, and add what the card table needs:
- **Volts, amps, watts.** They multiply: volts × amps = watts. Use the short everyday words of an electricity bill, not the ones of a schoolbook, and take care that the three look different at a glance.
- **To light, to be out, the switch, the string, a socket.** Lamps hang on a string and work from left to right.
- **Tag, truth, lie, to catch a lie.** The papers that parts of her hold to a card. The whole game hangs on these four: "follow the liar" must be understood at once.
- **"Mine!" and "Yours!"**: the two words when you hold the Blackout. Two words that nobody confuses, both with an exclamation mark.
- **Jackpot, a round, a night, a run, a house rule, a deed, a sticker, dust, the spare fuse.**
- **Dizzy, sees double, falls asleep.** Never a word for drunk, and never one for sober.
- **The names of the lamps** (`src/rules/lamps.ts`): about seventy, at most 30 letters each. The name is what stands on the box; the joke, if there is one, is in the rule. Four colours of glass tempt four parts of her to lie, so red, rose, mint and violet must be told apart by name.
- **lampy / lamparita**: her pet name for the player: a lamp, small, a little silly, no gender. **sweetie / mi cielo**: the second one, more rarely. Take one that can also be something bright or high up if there is one (*mi cielo* is "my sky").
- **Watt.** In Chinese and Japanese the name is also the unit (瓦特, ワット): keep that.
- **Blackout / Apagón**: the odd card, the one you do not want. A power cut.
- **Old Maid / la Solterona**: the classic game behind this one has a well-known name in every country (抽鬼牌, ババ抜き, …). One of the endings plays with it.
- **The title.** *Moth Girl Blackout* may stay in English. If you translate it: she is an adult. Never 少女, 萝莉, 女の子, 娘 or menina.

## Things that must survive
- She says one thing and her body shows the opposite. The words may not give the body away: no line tells whether a claim is true.
- The candle is a number, a 9. She takes it for the 9 bus.
- Her very last sentence of a lost run breaks off in the middle of a word, because the last lamp goes out. Break your word where the reader can still guess it, and never let her finish a goodbye.
- On nights 3 and 6 (`visits.ts`) she writes instead of talking, and everything loud stops at once. In Chinese and Japanese there are no capitals: there the stars, the exclamation marks and the dramatic particles stop. The change must be felt without being named.
- What she says in her sleep is always true, and never sad for longer than one breath.

## Before you hand it over
Print a whole file with `list` and read only your own column, aloud in your head, from top to bottom. Rewrite whatever sounds translated. Then `build`, then look at it in the game: `?lang=<lang>&table=7`, and the scenes with `?lang=<lang>&table=7&visit=1` to `7`.

The English or Spanish line has changed since you translated it? Then its id has changed too: `list` shows it as missing, and `strings.ts` counts the old one as outdated. Do not copy the old translation without looking at the new line: something in it was not good enough.
