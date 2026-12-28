# The game: she gets dizzy on light

This is the main game: one run takes 20 to 30 minutes, every run is different, and the next one starts with one click.
(`DESIGN.md` describes the older story week, which is still in the code but no longer on the title.)

## In three sentences
A moth lady sits at your table and holds seven cards: six pictures and the **Blackout**. You draw the pictures, every pair charges your lamps, and when you flip the switch all that light goes to **her head**. Fill her head before the rounds are over and she flops onto the table, asleep: the night is won.

The twist: before every card two parts of her body point at a card and say "that one is the Blackout". **A part that tells the truth points at the Blackout. A part that lies points at a harmless card.** So a lie you see through is the best tip there is: *follow the liar*.

## A round
1. She holds six pictures and the Blackout. Your partners of the six pictures lie in front of you, each with its volts.
2. Two of her four parts (mouth, eyes, antennae, wings) point at cards. Both can speak about the same card: then a paper clip holds their tags together, and both tell the truth or both lie.
3. You take a card.
   - A picture: it finds its partner. **Volts** go up by the worth of the picture (key 1 … cat 5). Every part that lied about this card is caught. The first lie you catch brings **1 amp**, the next one in a row 2, then 3 and so on. The row lasts all night. It ends when a liar gets away with it, or when you hold the Blackout.
   - The Blackout: the charge is lost. The very first card of a round is free: she takes the Blackout back.
4. She shuffles, two parts point again.
5. From the second pair on you may flip the **switch**. All lamps flare from left to right, then **volts × amps = watts** go to her head. All six pictures without the Blackout: **jackpot**, amps × 2, and the switch flips by itself.

When you draw the Blackout and there is a charge to lose, you may say one of two **words**, "Mine!" or "Yours!". One of them makes her take it back. The same parts that point at cards point at the words, by the same rule: whoever tells the truth points at the word that does *not* work.

## How you can know: slips
Every part draws its next claim from a little pile of paper slips. Her mouth has two lies and one truth, the other parts one lie and two truths each. (On the first night her mouth only lies, and the rest of her would tell the truth if there were no lamps.) The notebook always shows what is left in every pile (✗ lie, ✓ truth). When the last lie of a part is gone, it takes all its slips back. So counting makes some claims certain: a part that has only lies left gets a big red cross on its tag.
The glass of your lamps **tempts her to lie**: every lit red lamp gives her mouth one more lie, rose her eyes, mint her antennae, violet her wings. More lies are good for you: a lie is a tip *and* amps.

## A night
Four rounds (the moons on the paper). "She can take 60 watts tonight." Seven nights: 60, 150, 420, 1,200, 3,500, 10,000, 26,000 watts. She trains during the day, that is why it is always more.
- Full before the rounds are over: she flops, falls asleep and mumbles something true. Dust: 4, and 1 for every round that was not needed. Too much light pays as well: x2, x3, x5, x8, x12 and so on up to x1,000 of what she can take, a little more dust with every step. So there is always a next goal, also when the night is already won.
- Not dizzy at the end: she takes a lamp home (a kissed one first) and the same night comes again, once. That costs the spare fuse. Without a fuse: **lights out**, the run is over.
- She **kisses** lamps at the beginning of some rounds. A kissed lamp works twice, but it goes out for tonight if you lose the charge.
- **Give her this light**: only a lamp she has kissed. It is hers for good, but everything she shows for this card becomes true.
- **House rules** from the third night on, always announced the evening before. There are two notes to choose from, and the nastier one pays dust.

## Between the nights
Watt's counter. He buys dust and sells: four lamps, one trick (three pockets), one sticker for one of your twelve pictures (from the second evening on), a spare fuse. The order of the lamps matters, because they work from left to right. Her two notes for tomorrow lie there as well.

## After the run
Every run ends in one of fourteen painted pictures, and which one depends on how it was played. Its photo is clipped to the electricity bill that is printed at the end, and it hangs in the collection: a click plays it once more. No run leads to the fourteenth. Whoever has all the others finds the title dark, and somebody knocks.
Won or lost: 34 deeds open new lamps, tricks and starting strings, for good, and each one opens exactly one thing. They stand in the order in which most people will do them. Watt hangs up three new things at most after each of the first three runs, later two, so that there is something left for the next one.
A won run opens the next tariff (eight steps of difficulty), and every lamp on the string that won gets a moon, which grows with the tariff. After the seventh night you may stay up: endless.
**Tonight's string** is the run of the day: the same cards for everybody on that date. Only the first try counts.

## How she arrives
The first time a player reaches a night, a short scene shows how she comes in: half a minute, once in a lifetime, one key ends it. From then on a night begins with its paper and the cards.

| Night | |
|---|---|
| 1 | Something taps on the glass. She has come for the lamps; you come with them. |
| 2 | Toast. "And the butter? What is the BUTTER doing?" |
| 3 | Her foot finds the plug. In the dark she writes instead of talking, and she writes the truth. |
| 4 | Rain. She knocks from inside your wardrobe with a smile that has run, and you paint her a new one. She wears it until the week is over, also in the last picture. |
| 5 | She has been on the ceiling for a while. |
| 6 | No power. A birthday candle, and a Lumi without a mouth. |
| 7 | The lamps are off. She comes anyway, with the whole moon behind her, and asks first. |

## How a newcomer learns it
Nobody has to read a page. In the first runs one short white paper at a time says what matters right now, with an arrow to the thing it talks about, and it leaves as soon as you have chosen. Every paper comes once in a lifetime. Those about this very moment (take a card, what a tag says, the switch, enough light, she has learned to lie, the kiss, the two words) come when they are needed; all the others wait until you have had a turn without a paper. When each one is due: `src/table/lessons/plan.ts`.
Whoever wants to know everything at once gets it in pictures: "How it works" is a comic of five pages. She offers it before the first card ("Just deal." or "Show me how."), and the question mark in the corner opens it at any time, with the key H as well.
The cards of the very first run are always the same (`FIRST_RUN_SEED` in `src/content/lessons.ts`). Whatever a newcomer takes first, her mouth then lies about one card, and another part of her tells the truth about the Blackout.

## What she says
A speech bubble is her painted mouth: capitals, a brush, sometimes a lie. A small pink paper is her own hand: lowercase, always true. In her sleep she talks in the dust on the table, and that is always true as well. White paper is the game. She has a line for about every third choice, nothing waits for it, and nothing comes twice in a run. She also notices when you play with something instead of choosing a card: poke her, flick a lamp or pull at the locked switch, and the third time she says what she thinks of it. How to write one: `WRITING.md`, "The card table".

## Principles
- **The gameplay is the main thing.** A story moment is short, is seen once and can be skipped with one key.
- Her body is the information. Whatever a player needs is visible on the table, nothing has to be remembered.
- The game never lies on white paper. Only she lies. Never show a percentage, only counts, and never a hint that names the card.
- Not more than 2.5 seconds from a click to the next choice. A click during a show finishes it. Nothing is unskippable.
- Nothing that buys certainty may pay well. Nothing copies a multiplier. There is a real risk on most cards.
- She is dizzy, light-headed, asleep. Never drunk, and never sober.
- She always wears her normal outfit. Two arms, two hands, black nails.
- Every rule fits into one sentence.

## Where it is in the code

### The rules: `src/rules/`
Pure functions and plain data, no graphics. `run.ts` is the door: `newRun(seed, options, tell)`, `choices(run)`, `play(run, choice, tell)`. `model.ts` has every type. `tell` receives events: what happened, in order.

| | |
|---|---|
| `round.ts`, `night.ts`, `shop.ts` | A round, a night, Watt's counter. |
| `claims.ts`, `slips.ts`, `odds.ts` | Who points where, what is left in every pile, and what a careful player can know. |
| `sockets.ts`, `flares.ts`, `magic.ts` | Lamps that work, kisses, tricks. |
| `lamps.ts`, `tricks.ts`, `stickers.ts`, `houserules.ts`, `strings.ts`, `tariffs.ts`, `deeds.ts` | What there is: names, texts, numbers. New lamps are added here. |
| `profile.ts`, `books.ts`, `delivery.ts`, `nearly.ts` | What a player has earned, how a run is entered into it, what comes after which run, which deed is close. |
| `endings.ts`, `daily.ts`, `saved.ts` | How a run can end, the run of the day, and which saved run still fits the game. |

### The picture: `src/table/`
| | |
|---|---|
| `flow.ts` | Leads through a run: start, nights, shop, result. |
| `cardtable.ts` | The table with everything on it. |
| `steps.ts`, `show.ts`, `moments/` | One choice becomes steps (an event and a picture of the run at that moment). `show.ts` has one line for every event, the big moments have their own files: the power cut, the charge, the fall, the lights going out. |
| `asking.ts`, `looking.ts`, `aiming.ts` | Waiting for your choice: cards, lamps, words, tricks that need a target. |
| `notnow.ts`, `poking.ts` | What is not a choice answers as well: a lamp rings, the locked switch rattles, she gives a start. |
| `fan.ts`, `partners.ts`, `tags.ts`, `strand.ts`, `tube.ts`, `mood.ts`, `sleeper.ts` | Her cards, your pictures, the paper tags, lamps, the tube over her head, her face, and her asleep on the table. |
| `visit.ts` | Plays how she arrives. The scenes are in `src/content/visits.ts`. |
| `signs.ts` | Everything that lasts: a silent part, a full moon, a sticky finger. |
| `hud/` | Everything made of paper and numbers. |
| `shop/`, `start/`, `frame/`, `collection/`, `pause/` | Watt's counter, the start page, the page after a run (`result.ts`), the collection, the pause with the comic that explains the game. |
| `ending.ts`, `knock.ts` | The last picture of a run, with its lines and its photo. The one that no run leads to. |
| `voice.ts`, `voice/` | What she says while you play: when (`moments.ts`), which line (`choosing.ts`), on which side of her head (`room.ts`), what her hands do meanwhile (`hands.ts`), and what she mumbles in her sleep. The lines are in `src/content/barks.ts` and its folder. |
| `lessons.ts`, `lessons/` | The papers for newcomers: which one comes when (`plan.ts`) and what its arrow points at (`places.ts`). The sentences are in `src/content/lessons.ts`. |
| `sounds.ts`, `countersounds.ts`, `nightmusic.ts` | Every sound, named after what happens: see `docs/AUDIO.md`, "The card table". |
| `testbench.ts` | Switches in the address bar, only while developing. |

### Tests and robots
`tests/rules/`, `tests/table/`. Robots play whole runs without any picture:
- `node tools/run/measure.ts 200 reader` who wins how often, and what every lamp is worth
- `node tools/run/strings.ts` searches for strings of lamps that are far too strong
- `node tools/run/deeds.ts 40` how far a run gets in everything a deed asks for
- `node tools/run/career.ts 12 learner runs=30` what a new player finds, run after run
- `node tools/run/play.ts` the game as text, to be played by hand

Look at it: `?table=7` starts a run with seed 7. `&auto=reader` lets a robot play (`glance`, `blind`), `&until=word` stops it when there is a word to say. `&lamps=disco,siren&night=3&rules=bow&tricks=sugar` puts things on the table.
