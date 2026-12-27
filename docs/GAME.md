# The game: she gets dizzy on light

This is the main game: one run takes 20 to 30 minutes, every run is different, and the next one starts with one click.
(`DESIGN.md` describes the older story week, which is still in the code but no longer on the title.)

## In three sentences
A moth lady sits at your table and holds seven cards: six pictures and the **Blackout**. You draw the pictures, every pair charges your lamps, and when you flip the switch all that light goes to **her head**. Fill her head before the rounds are over and she flops onto the table, asleep: the night is won.

The twist: before every card two parts of her body point at a card and say "that one is the Blackout". **A part that tells the truth points at the Blackout. A part that lies points at a harmless card.** So a lie you see through is the best tip there is: *follow the liar*.

## A round
1. She holds six pictures and the Blackout. Your partners of the six pictures lie in front of you, each with its volts.
2. Two of her four parts (mouth, eyes, antennae, wings) point at cards.
3. You take a card.
   - A picture: it finds its partner. **Volts** go up by the worth of the picture (key 1 … cat 5). Every part that lied about this card is caught: **+1 amp** each. Lamps that work "with a pair" or "when you catch a lie" flare.
   - The Blackout: the charge is lost. The very first card of a round is free: she takes the Blackout back.
4. She shuffles, two parts point again.
5. Whenever you like you flip the **switch**. All lamps flare from left to right, then **volts × amps = watts** go to her head. All six pictures without the Blackout: **jackpot**, amps × 2, and the switch flips by itself.

When you draw the Blackout and there is a charge to lose, you may say one of two **words**, "Mine!" or "Yours!". One of them makes her take it back. The same parts that point at cards point at the words, by the same rule: whoever tells the truth points at the word that does *not* work.

## How you can know: slips
Every part draws its next claim from a little pile of paper slips. Her mouth has two lies and one truth, the other parts one lie and two truths each. The notebook always shows what is left in every pile (✗ lie, ✓ truth). When the last lie of a part is gone, it takes all its slips back. So counting makes some claims certain.
The glass of your lamps **tempts her to lie**: every lit red lamp gives her mouth one more lie, rose her eyes, mint her antennae, violet her wings. More lies are good for you: a lie is a tip *and* an amp.

## A night
Four rounds (the moons on the paper). "She can take 60 watts tonight." Seven nights: 60, 150, 400, 1,100, 3,000, 8,000, 20,000 watts. She trains during the day, that is why it is always more.
- Full before the rounds are over: she flops, falls asleep and mumbles something true. Dust: 4, and 1 for every round that was not needed, and 2 / 4 / 6 more when she got two, five or ten times what she can take.
- Still sober: she takes a lamp home (a kissed one first) and the same night comes again, once. That costs the spare fuse. Without a fuse: **lights out**, the run is over.
- She **kisses** lamps at the beginning of some rounds. A kissed lamp works twice, but it goes out for tonight if you lose the charge.
- **Give her this light**: a lamp you give her is dark for tonight, but everything she shows for this card becomes true.
- **House rules** from the third night on: one change per night, always announced the evening before.

## Between the nights
Watt's counter. He buys dust and sells: four lamps, one trick (three pockets), one sticker for one of your twelve pictures (from the second evening on), a spare fuse. The order of the lamps matters, because they work from left to right.

## After the run
Won or lost: deeds open new lamps, tricks and starting strings, for good. A won run opens the next tariff (eight steps of difficulty). After the seventh night you may stay up: endless.

## Principles
- **The gameplay is the main thing.** A story moment is short, is seen once and can be skipped with one key.
- Her body is the information. Whatever a player needs is visible on the table, nothing has to be remembered.
- The game never lies on white paper. Only she lies. Never show a percentage, only counts.
- Not more than 2.5 seconds from a click to the next choice. A click during a show finishes it. Nothing is unskippable.
- She always wears her normal outfit. Two arms, two hands, black nails.
- Every rule fits into one sentence.

## Where it is in the code
| | |
|---|---|
| `src/rules/` | The rules: pure functions and plain data, no graphics. `run.ts` is the door: `newRun(seed, options, tell)`, `choices(run)`, `play(run, choice, tell)`. `model.ts` has every type. `tell` receives events: what happened, in order. |
| `src/rules/lamps.ts`, `tricks.ts`, `stickers.ts`, `houserules.ts`, `strings.ts`, `tariffs.ts`, `deeds.ts` | What there is: names, texts, numbers. New lamps are added here. |
| `src/table/` | What you see. `flow.ts` leads through a run, `cardtable.ts` is the table, `steps.ts` turns one choice into steps (event + a picture of the run at that moment), `show.ts` has one small function for every event, `asking.ts` waits for your choice. |
| `src/table/{strand,tube,fan,partners,tags,mood}.ts` | Lamps, neon tube, her cards, your pictures, paper tags, her face. Drawn by `src/scenes/world.ts` and Lumi. |
| `src/table/hud/` | Everything made of paper and numbers. |
| `src/table/sounds.ts`, `countersounds.ts` | Every sound, named after what happens, at the table and at Watt's counter. How the music comes apart, how the lamps climb, what a hurry sounds like: `docs/AUDIO.md`, "The card table". |
| `src/table/voice.ts`, `src/content/barks.ts` | What she says while you play. |
| `src/content/table.ts` | Labels of the table. |
| `tests/rules/`, `tools/run/` | Tests, and robots that measure who wins how often: `node tools/run/measure.ts 200 reader`. |

Look at it: `?table=7` starts a run with seed 7. `&auto=reader` lets a robot play (`glance`, `blind`).
