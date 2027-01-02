# The game: she gets dizzy on light

A card game for one player. One run takes about half an hour, every run is different, and the next one starts with one click.

## In three sentences
A moth lady sits at your table and holds seven cards: six pictures and the **Blackout**. You draw the pictures, every pair makes light with your lamps, and when you flip the switch all of it goes to **her head**. Fill her head before the rounds are over and she flops onto the table, asleep: the night is won.

The twist: before every card two parts of her body point at a card and say "that one is the Blackout". **A part that tells the truth points at the Blackout. A part that lies points at a harmless card.** So a lie you see through is the best tip there is: *follow the liar*.

## A round
1. She holds six pictures and the Blackout. Your partners of the six pictures lie in front of you, each with its volts.
2. Two of her four parts (mouth, eyes, antennae, wings) point at cards, one paper tag each. With two pictures left only one part still points, and a line under her hands says so. Both can speak about the same card: then a paper clip holds their tags together, and both tell the truth or both lie.
3. You take a card.
   - A picture: it finds its partner. **Volts** go up by the worth of the picture (key 1 … cat 5). Every part that lied about this card is caught. The first lie you catch brings **1 amp**, the next one in a row 2, then 3 and so on. The row lasts all night. It ends when a liar gets away with it, or when you hold the Blackout.
   - The Blackout: now it comes to words (below). Lose them, and the light of this round is gone. The very first card of a round is free: there she takes the Blackout back.
4. She shuffles and points again.
5. From the second pair on you may flip the **switch**. All lamps flare from left to right, then **volts × amps = watts** go to her head. All six pictures without the Blackout: **jackpot**. The switch flips by itself, all lamps flare, and at the very end the whole light counts twice.

### "Mine!" or "Yours!"
You hold the Blackout, and you may say one of two **words**. One of them makes her take it back. Parts of her point at the words by the same rule as at the cards: whoever tells the truth points at the word that does *not* work. The first time in a round two parts point, after that only one: she learns. It never becomes none, so there is always something to read.
What else helps: for dust one part more points at a word. It costs as much dust as the night has for a number, and every further one in the same night 1 more (`bribePrice`): whoever pays for every word pays more and more. Give her the lamp she has kissed, and whoever points tells the truth. The love letter always works.

## How you can know: slips
Every part draws its next claim from a little pile of paper slips. Her mouth has two lies and one truth, the other parts one lie and two truths each. The notebook always shows what is left in every pile, the lies above the truths. When the last lie of a part is gone, it takes all its slips back. So counting makes some claims certain: a part that has only lies left has a pink wave on its tag, one that can only tell the truth a tiny black card.
The glass of your lamps **tempts her to lie**: every lit red lamp gives her mouth one more lie, rose her eyes, mint her antennae, violet her wings. More lies are good for you: a lie is a tip *and* amps.
In the first night of a player's very first run (`run.gentle`) her mouth only lies, and the rest of her knows no lies but those of the lamps.

## A night
Four rounds (the moons on the paper). "She can take 60 watts tonight." Seven nights: 60, 240, 1,200, 4,800, 16,000, 40,000 and 120,000 watts (`LIMITS` in `night.ts`). She trains during the day, that is why it is always more. The first two nights are won in one round, from the fourth night on the middle night takes two or more.
- Full before the rounds are over: she flops, falls asleep and mumbles something true. **Dust:** 4 for the night, 1 for every round that was not needed, and 1 more for every step that she is filled over: twice what she can take is the first one, then x3, x5, x8, x12 and so on up to x1,000 (`OVERLOAD_STEPS`). So there is always a next goal, also when the night is already won. It is not more than that on purpose: with a full jar no lamp and no word is a real choice any more. The more light, the more she says in her sleep: one sentence more each at x3, x8 and x20.
- Not dizzy at the end: she takes a lamp home (a kissed one first) and the same night comes again. That costs the spare fuse, and 4 dust fall off her wings. Without a fuse: **lights out**, the run is over. A night that cannot be won any more need not be played to its end: then a paper beside the switch offers to let her win (`hope.ts`), and the pause offers it at any time.
- She **kisses** one lamp in every round, never the same one twice in a row, and never one that would do nothing. If she has promised more kisses than there are other lamps, one of them stays where it is. A kissed lamp works twice, but it goes out for tonight if you lose the round. Only the very first round of a run has no kiss.
- **Give her this lamp**: only one that she has kissed. She puts her cards down and takes it in her hand. It is hers for good, but everything she says until your next card is true.
- **House rules** from the third night on, always announced the evening before. There are two notes to choose from. The nastier one pays dust. In the first two nights (with a tariff that has house rules there) so much dust would buy half a week, and on the last one dust is worth nothing: there it makes her 5 percent weaker for every dust instead. Of two rules on one note only the milder one pays. A rule that would change nothing for this run is never offered. Hard ones come from the second and third night on.

## Between the nights
Watt's counter. He buys dust and sells: four lamps, one trick (three pockets), one sticker for one of your twelve pictures (from the second evening on), a spare fuse. The first fuse costs 6 dust and every other one 4 more than the one before (`fusePrice`): a lost night may be a loan, but nobody can lose night after night on purpose while the lamps grow. A lamp costs 2 to 8 dust, and what it costs follows what it is worth on a string that people really hang up. The order of the lamps matters, because they work from left to right. Her two notes for tomorrow lie there as well, each with its own watts and dust (`limitWith`, `dustWith`).

## After the run
Every run ends in one of fourteen pictures, and which one depends on how it was played. If a run has earned several, the others wait: they come at the end of the next runs that end the same way. Its photo is clipped to the electricity bill that is printed at the end, and it hangs in the collection: a click plays it once more. No run leads to the fourteenth. Whoever has all the others finds the title dark, and somebody knocks. A run that is given up in the first night does not count.

**Goals:** six deeds are open at a time, the first six of the list that are not done yet. They are fixed when a run begins; when it is over, the next ones move up. The reward comes at once: a new lamp or trick lies on Watt's counter the same evening, with a ribbon. Every deed brings exactly one thing, for good. Four of them only bad luck can bring (`SURPRISES`): they always count, and no page names them before they are done. The list goes from easy to hard, in six groups. Two of the six add up over all runs (`addsUp`), so something comes with time alone, and the other four can be done in one run. Whoever does something before it is on the list has done it early: the list never asks for it, it counts at once as an achievement, and its thing comes later: one after every run, two while more than ten are waiting, and a string before everything else, because nothing changes a run as much (`comingNow`). So no run empties the list, and every run leaves something. At Watt's, a lamp, trick or sticker that you have never had says so on its paper while a goal asks for different ones ("For your list: 4 of 6").

**Strings of lights:** what hangs there when a run begins, and each of them asks for another way to play (`strings.ts`). WATT'S LEFTOVERS are there from the start: a rose, a mint and a violet bulb, and 4 dust. Deeds bring the others: BIRTHDAY (two candle bulbs, and she can take 1.5 times as much light), SAVINGS (one warm bulb and 8 dust), GOSSIP (a bulb of every color that tempts her to lie, and 4 dust), STICKER ALBUM (one warm bulb, and six pictures that already have a sticker), SHORT CORD (four sockets, but five rounds a night, and she can take only half as much light) and JUMP START (a battery lamp, a safety bulb and a red bulb: lose a round, and it was not for nothing). They are about equally hard. In a player's very first run the jar is empty.

**Tariffs:** a won run opens the next one, and a week without a single lost night opens the one after it as well (`skippedTo`): nobody has to prove twice that it is too easy. The start page offers the newest by itself. Each of them changes one thing and keeps what the ones before it brought (`tariffs.ts`):
1. The normal week.
2. Every night has two house rules. You get dust only for the milder one.
3. Every night is one round shorter.
4. Every night that you win pays 1 dust less.
5. If she stays awake, she takes two lamps home.
6. The first card of a round is no longer free.
7. She can take a quarter more light.
8. When she asks, only one part of her points at a word.

Every lamp on the string that won gets a moon, which grows with the tariff.

**Endless:** after the seventh night you may stay up. What she can take grows faster and faster (`limitOf` in `night.ts`): twice as much on night 8 and again on night 9, 2.25 times as much on night 10, 4.5 times on night 13, nine times on night 16. So even the best string meets its night one day. There are always two house rules at once. Watt now sells **a kiss under glass** (10 dust, 4 more each time): that lamp works twice for good, never goes out, and she can never take it.

**Just cards** is for everybody who only wants to play (`run.justCards`). It is the second paper tag on the page before a run, and the first week that somebody wins opens it. No scenes, no endings, no story on the night card, and no last night: after the seventh she simply comes back, so Watt's counter opens there as well, and daring notes pay on every evening. Everything else is the same game with the same rules. The run ends when she wins. If it went past the seventh night, it counts as a won run, with a tariff, moons and all (`books.ts`). Instead of an ending the bill carries a stamp that says what all that light was enough for, from ONE ROOM to THE SUN (`ranks.ts`), and a card with the farthest night of this player. Half of the robots that read well come as far as night 9, one in ten sees night 13.

Whoever wants none of the story from the very beginning switches off "Story scenes" in the options. Then a normal week has no scenes either, she says nothing in her sleep, and after it the bill comes at once. The ending is still noted, and its photo can be looked at from there.

**Tonight's string** is the run of the day: the same cards for everybody on that date, a gentle tariff on Monday and a hard one on Sunday, the hardest under a full moon. Only the first try counts. It opens no tariff and no string.

## The free demo
The first four nights, as often as you like, with the same rules: 41 lamps, eight tricks, the first string of lights, the first tariff. It takes about a quarter of an hour (robots at the pace of a person: a newcomer 12 minutes, without reading and without the scenes). What four nights can do is in it: 33 of the 40 deeds and four of the fourteen endings (`src/content/demo.ts`). No Tonight's string, no endless nights, no "Just cards", no achievements on Steam.

The fourth night is the one before which the player draws her a mouth. When she falls asleep in it, the demo is over, and she keeps the mouth. The run is not lost: it waits, and so does everything that was unlocked. The full game looks into the demo's folder at its first start and goes on with night five at Watt's counter, with the same lamps (`src/rules/waiting.ts`).

## How she arrives
The first time a player reaches a night, a short scene shows how she comes in: half a minute, once in a lifetime, one key ends it. From then on a night begins with its paper and the cards.

| Night | |
|---|---|
| 1 | Something taps on the glass. She has come for the lamps; you come with them. |
| 2 | Toast. "And the butter? What is the BUTTER doing?" |
| 3 | All your lamps share one old outlet, and it quits. In the dark she writes instead of talking, and she writes the truth. |
| 4 | Rain. She knocks from inside your wardrobe with a smile that has run, and you paint her a new one. She wears it until the week is over, also in the last picture. |
| 5 | She has been on the ceiling for a while. |
| 6 | No power. A birthday candle, and a Lumi without a mouth. |
| 7 | The lamps are off. She comes anyway, with the whole moon behind her, and asks first. |

The mouth of the fourth night is not the last one: on her page of the collection you draw her another one whenever you like, or give her own lipstick back to her. What she wears there she wears in every run.

## How a newcomer learns it
Nobody has to read a page. In the first runs one short white paper at a time says what matters right now, with an arrow to the thing it talks about, and it leaves as soon as you have chosen. Every paper comes once in a lifetime. Those about this very moment (take a card, what a tag says, the switch, enough light, she has learned to lie, the kiss, the two words) come when they are needed; all the others wait until you have had a turn without a paper. When each one is due: `src/table/lessons/plan.ts`.
Whoever wants to know everything at once gets it in pictures: "How it works" is a comic of five pages. She offers it before the first card ("Just deal." or "Show me how."), and the question mark in the corner opens it at any time, with the key H as well.
The cards of the very first run are always the same (`FIRST_RUN_SEED` in `src/content/lessons.ts`). Whatever a newcomer takes first, her mouth then lies about one card, and another part of her tells the truth about the Blackout.

## What she says
A speech bubble is her painted mouth: capitals, a brush, sometimes a lie. A small pink paper is her own hand: lowercase, always true. In her sleep she talks in the dust on the table, and that is always true as well. White paper is the game. She has a line for about every third choice, nothing waits for it, and nothing comes twice in a run. She also notices when you play with something instead of choosing a card: poke her, flick a lamp or pull at the locked switch, and the third time she says what she thinks of it. How to write one: `WRITING.md`, "The card table".

## Who she is
- **Lumi**, 26, a moth lady and an adult. She has come for your lamps. Vain, warm, bossy, funny, bad at secrets. Jealous only of things that glow, never of people. She cannot eat and never says so: she asks you to describe your toast.
- **Her mouth is painted on**, with a black lipstick whose color is called MOMMY. She took that for instructions, so the mouth calls itself Mommy, dotes, scolds and sings. It is an act, it may lie, and it is never sexual. Her own hand is lowercase and true. How both of them talk: `WRITING.md`.
- She cannot speak without the mouth, so she **hums**. One little melody is the theme of all the music: `AUDIO.md`.
- **You** have no name and no gender, and nobody remarks on it.
- **Watt** has the lamp shop at the corner. He buys dust and asks nothing. He is gluing a wing.
- Everybody stays dressed. No blood, no alcohol, no death, and no ending shames the player.

## How it looks
- Nearly flat colors, loose and uneven brush lines, solid blacks, ringed eyes, hot pink light from behind, paper grain. Every picture of her follows one drawing: `art-src/lumi_master.png`.
- A small messy bedroom at three in the morning, a low table, and a tall window with the full moon behind her. The window really opens. Your lamps hang on a string over the table.
- Ink `#07050b`, night `#1a1033`, violet `#4b2a86`, hot pink `#ff3d8b`, mint `#dfe5c8`, cream `#fff3dc`, warm light `#ffc861`, lipstick `#ff2f6e`. The five that every page uses stand at the top of `src/ui/style.css`.
- Nothing from other games: no picture of them as a model, no names of artists. Also no shelves of bottles, felt tables, cathedral windows, crosses or stitches.
- The stage is always 1920 x 1080 and is made to fit the screen. Whatever matters is written with 40 pixels or more, nothing with less than 28.

## Principles
- **The gameplay is the main thing.** A story moment is short, is seen once and can be skipped with one key.
- Her body is the information. Whatever a player needs is visible on the table, nothing has to be remembered.
- The game never lies on white paper. Only she lies. Every sentence about a lamp, a trick or a house rule is true to the letter, and a test stands behind it. Never show a percentage, only counts, and never a hint that names the card.
- Whatever is gray or blocked says why.
- Not more than 2.5 seconds from a click to the next choice. A click during a show finishes it. Nothing is unskippable.
- There is a real risk on most cards, and it can be read. The round that is already won must still ask: one more card for more dust?
- No lamp wins a week by itself, and none is worse than a plain bulb. A kiss, a mirror and fairy lights may double anything: that is the fun of it.
- She is dizzy, light-headed, asleep. Never drunk, and never sober.
- She always wears her normal outfit. Two arms, two hands, black nails.
- Every rule fits into one sentence.

## Where it is in the code

### The rules: `src/rules/`
Pure functions and plain data: no graphics, no clock, and all luck comes from `run.random`, so the same seed is the same run. `run.ts` is the door: `newRun(seed, options, tell)`, `choices(run)`, `play(run, choice, tell)`. `model.ts` has every type. `tell` receives events: what happened, in order.

| | |
|---|---|
| `round.ts` with `dealing.ts`, `blackout.ts`, `meter.ts` | A round: how it begins, the Blackout and its two words, volts and amperes and what the lamps make of them. |
| `night.ts`, `shop.ts` | A night with its limit and its dust, Watt's counter. |
| `claims.ts`, `slips.ts`, `odds.ts`, `hope.ts` | Who points where, what is left in every pile, and what a careful player can know: the risk of every card, the chance of every word, what the switch would bring (`afterSwitch`), and whether the night can still be won at all. |
| `sockets.ts`, `flares.ts`, `kisses.ts`, `magic.ts` | Lamps that work, what they answer, her kisses, tricks. |
| `lamps.ts`, `tricks.ts`, `stickers.ts`, `houserules.ts`, `strings.ts`, `tariffs.ts`, `deeds.ts` | What there is: names, texts, numbers. New things are added here. |
| `goals.ts`, `profile.ts`, `books.ts` | The six open goals, what a player has earned, and how a run is entered into it while it is played and when it is over. |
| `endings.ts`, `ranks.ts`, `daily.ts`, `saved.ts` | How a run can end, what it is called in "Just cards", the run of the day, and which saved run still fits the game. |

### The picture: `src/table/`
| | |
|---|---|
| `flow.ts` | Leads through a run: start, nights, shop, result. |
| `cardtable.ts` | The table with everything on it. |
| `steps.ts`, `show.ts`, `moments/` | One choice becomes steps (an event and a picture of the run at that moment). `show.ts` has one line for every event, the big moments have their own files: the power cut, the charge, the fall, the lights going out. |
| `truesum.ts`, `release.ts`, `landings.ts`, `pace.ts` | The numbers: what the switch will really send, how it goes off lamp by lamp, that every number lands in its turn, and how fast one follows the other. |
| `asking.ts`, `duel.ts`, `looking.ts`, `explaining.ts`, `aiming.ts` | Waiting for your choice: cards, lamps, words, tricks that need a target, and what everything on the table says about itself. |
| `mouse.ts`, `keys.ts`, `walking.ts`, `spots.ts` | What lies under the mouse, and how the arrow keys walk over the table. |
| `notnow.ts`, `poking.ts` | What is not a choice answers as well: a lamp rings, the locked switch rattles, she gives a start. |
| `fan.ts`, `partners.ts`, `tags.ts`, `strand.ts`, `tube.ts`, `mood.ts`, `sleeper.ts` | Her cards, your pictures, the paper tags, lamps, the tube over her head, her face, and her asleep on the table. |
| `visit.ts` | Plays how she arrives. The scenes are in `src/content/visits.ts`. |
| `signs.ts` | Everything that lasts: a silent part, a full moon, a sticky finger. |
| `ways.ts` | Whatever flies over the table flies around her face. |
| `hud/` | Everything made of paper and numbers. |
| `shop/`, `start/`, `daily/`, `frame/`, `collection/`, `pause/` | Watt's counter, the start page, the page of the day, papers that several pages share, the collection, the pause with the comic that explains the game. The page after a run is `result.ts`. |
| `ending.ts`, `knock.ts` | The last picture of a run, with its lines and its photo. The one that no run leads to. |
| `voice.ts`, `voice/` | What she says while you play: when (`moments.ts`), which line (`choosing.ts`), on which side of her head (`room.ts`), what her hands do meanwhile (`hands.ts`), and what she mumbles in her sleep. The lines are in `src/content/barks.ts` and its folder. |
| `lessons.ts`, `lessons/` | The papers for newcomers: which one comes when (`plan.ts`) and what its arrow points at (`places.ts`). The sentences are in `src/content/lessons.ts`. |
| `sounds.ts`, `countersounds.ts`, `nightmusic.ts` | Every sound, named after what happens: see `docs/AUDIO.md`, "The card table". |
| `testbench.ts` | Switches in the address bar, only while developing. |

Look at it: `?table=7` starts a run with seed 7. `&auto=reader` lets a robot play (`glance`, `blind`), `&until=word` stops it when there is a word to say, and `&cards` plays "Just cards". `&lamps=disco,siren&night=3&rules=bow&tricks=sugar` puts things on the table.

## How to measure
`tests/rules/` holds a test for every sentence, `tests/table/` for the numbers that are shown. Whether the game is any good is told by robots. They play whole runs without a picture (`tools/run/`):

| Robot | Reads the tags | Buys |
|---|---|---|
| `blind` | not at all | anything |
| `newcomer` | at a glance | anything |
| `reader` | counts and thinks | anything |
| `builder` | at a glance | tries every lamp in the head first |
| `expert` | counts and thinks | tries every lamp in the head first |

Good human players are about as strong as `builder` and `expert`.

- `node tools/run/measure.ts 200 builder expert tariff=3` who wins how often, night by night. `limits=60,240,...` tries other limits, `start=birthday` another string, `measure.ts 400 lamps` compares runs with and without every lamp
- `node tools/run/farthest.ts 12 builder expert` how far they come in "Just cards"
- `node tools/run/lamps.ts 40` what every lamp is worth in strings that people really hang up, against a plain bulb (`tariff=4`: some lamps like two house rules every night)
- `node tools/run/picks.ts 100 builder` which lamps good buyers take when they can pay them, and how often they win with them: is a price right?
- `node tools/run/strings.ts` searches for strings of lamps that are far too strong
- `node tools/run/rounds.ts 40 builder` risks, words, how fast the light grows, and how often a night is won before the last card
- `node tools/run/deeds.ts 40` how far a run gets in everything a deed asks for
- `node tools/run/career.ts 40 newcomer runs=25` what a new player finds, run after run. With `aims` they read the list of goals as well, and do on purpose what can be done so
- `node tools/run/firstrun.ts` finds cards for the very first run, after a change of the rules
- `node tools/run/play.ts` the game as text, to be played by hand

Change one number at a time, measure at least 200 runs (then a result is right within 3 or 4 points), and look at every night, not only at the end.

**What we aim at.** Tariff 1: `newcomer` wins 8 to 15 of 100 runs, `reader` 25 to 35, `builder` 50 to 60, `expert` 65 to 75. Every tariff costs the expert 7 to 9 more, the hardest one leaves him 12 to 18. Nearly everybody survives the first two nights, and every later one stops some.

**What we have.** Measured on 28 December 2026 with WATT'S LEFTOVERS, 200 whole runs for every number:

| Tariff 1 | wins | nights 1 to 7: so many of 100 are won | rounds of a night in the middle | a run |
|---|---|---|---|---|
| `newcomer` | 10 | 100, 98, 94, 72, 40, 28, 22 | 1, 1, 1, 2, 3, 3, 3 | 31 minutes |
| `reader` | 24 | 100, 100, 94, 88, 62, 42, 30 | 1, 1, 1, 2, 3, 3, 3 | 33 minutes |
| `builder` | 55 | 100, 100, 98, 91, 74, 63, 58 | 1, 1, 1, 2, 2, 2, 2 | 28 minutes |
| `expert` | 72 | 100, 100, 98, 94, 86, 77, 69 | 1, 1, 1, 2, 2, 2, 2 | 29 minutes |

| Tariff | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| the `expert` wins | 72 | 64 | 56 | 46 | 37 | 28 | 23 | 17 |

The other strings on tariff 1, wins of `newcomer` and `builder` (80 runs each): BIRTHDAY 15 and 63, SAVINGS 19 and 64, GOSSIP 8 and 53, STICKER ALBUM 13 and 53, SHORT CORD 9 and 51, JUMP START 8 and 46. With only the lamps and tricks that a brand-new player finds (`new`) it is 7 and 49 on the leftovers.
