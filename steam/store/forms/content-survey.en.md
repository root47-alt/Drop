# Content survey: answers

For the form Steamworks > your app > Edit Store Page > Content Survey. Have this file open next to it. The form has three parts: general content, mature content, generative AI. The questions are visible only after login, so the answers here are sorted by topic. The wording in the form can differ.

Three rules:
1. Answer for everything inside the files you upload, also for scenes most players never reach.
2. Answer again when the texts change. After approval some answers are locked and only Steam Support can open them.
3. When in doubt, tell the reviewer more. A survey that leaves something out costs a second review.

---

## Part 1. General content

| Topic | Answer | If there is a text box |
|---|---|---|
| Violence | None | Nobody is hit, shot or hurt. Danger is a joke: she stands on a roof and waits for lightning. |
| Blood, injury | None | |
| Fear | Mild | A tap on a window on the sixth floor, three knocks from inside a wardrobe, a guest on the ceiling, a power outage. When a round goes wrong the lights go out and only her eyes and teeth glow. No monsters and no chase. |
| Nudity | None | Lumi wears the same black dress in every picture: closed collar, long sleeves, lace cuffs. |
| Sexual content | None | |
| Flirting, romance | Mild | She is 26. It is on the ID card she shows in the first scene. She calls herself Mommy, fusses and flirts, mostly with the lamps. She kisses lamps. |
| Bad language | None | |
| Alcohol, tobacco, drugs | None | Searched in both languages. She gets dizzy on light. The strongest thing in a cup is coffee. |
| Gambling | None | A pair-matching card game for one player. At stake are lamps and light. No money, no chips, no casino game, nothing that costs real money. |
| Purchases, loot boxes, ads | None | |
| Online play, chat, sharing | None | The game never goes online. |
| Content made by players | Nobody else sees it | The player can draw a mouth. It is saved with the game. Nothing can be typed. |
| Personal data | None collected | |
| Discrimination, politics, religion | None | |
| Crime | Petty theft as a joke | When you lose a night, she takes one of your lamps home. By day she comes across coins, a suitcase and a plastic reindeer that are not hers. |
| Flashing light | Yes, short | Lamps that flare one after the other, lightning, a power outage, the flash of a camera. The program lets the whole picture flash at most three times in a second. Single lamps can be faster. A switch turns the flashes down, and the game asks about it before the first scene. |

"None" for gambling is our reading, and some countries are strict about it. If the form asks "Is there a simulated casino game?", the answer is no. If it asks "Can the player wager anything?", say: lamps and light inside the game, never money. The game calls it a "jackpot" when you take all six pictures from her. Mention that. Here it is only a word: no machine, no payout.

---

## Part 2. Mature content

Tick **nothing**: no violence, no nudity, no sexual content, no adult-only content.

"General mature content" stays empty as well. The page needs no warning screen.

If a reviewer still wants a description, paste `mature.en.txt`.

---

## Part 3. Generative AI

- Pre-generated content: **yes**.
- Live-generated content: **no**.
- Text: `ai.en.txt` and `ai.es.txt`. Notes and answers for comments: `ai-notes.en.md`.

---

## Ratings to expect

Steam makes three ratings from the survey: Brazil, Germany, Indonesia. These are **estimates**, read from what similar games got.

| Country | Our estimate | What eight similar games got |
|---|---|---|
| Brazil | L to 10, at most 12 | L, L, 10, 10, 12, 14, 14, 14 |
| Germany | 6 to 12 | 0, 6, 6, 12, 16, 16, 16, 16 |
| Indonesia | hard to say, 3+ to 18 | only one has a rating there: 18 |

Read on 28 December 2026. Which game got which number: `../page/fields.en.md`, section 5. The high numbers come from violence, alcohol, drugs, bad language and suicide, in one game also from sexual content. We have none of those. If Brazil or Germany comes out much higher than this table, one answer was probably misread: go through the form once more, then write to Steam Support with this file. A high number in Indonesia alone is nothing to worry about.

Never type a German USK rating by hand. Valve accepts it only from a direct USK test, and ratings from other stores do not count.

---

## IARC, for other stores

Steam does not use IARC. Google Play and the stores of Microsoft and Nintendo do: one form for all countries, free of charge. You reach it only from inside such a store.

| IARC question | Answer |
|---|---|
| Violence of any kind | No |
| Scary elements | Yes, mild: dark room, knocks, surprise visit |
| Sexual themes, nudity | No nudity, no sexual acts. If "mild innuendo" is a choice, tick it: she kisses lamps, says "Mommy" and "gorgeous" |
| Language | No |
| Drugs, alcohol, tobacco: seen, named or used | No |
| Gambling: real | No |
| Gambling: simulated or taught | No. Not a casino game, only the word "jackpot" |
| Crude humor | No |
| Players can talk or share content | No |
| Shares location or personal data | No |
| Digital purchases, random items for money | No |
| Free access to the web | No |

Expected, again an estimate: PEGI 7 or 12, ESRB E10+ or T, USK 6 or 12.

---

## Lines that Valve might ask about

**This list gives away scenes and some endings.** You do not need it for the form. It is for the day a reviewer wants to know what exactly is in the game.

Read on 28 December 2026 in the folder `src/content`, where all texts of the game are. To find a line, search the file for its words.

**Uneasy**
- visits.ts · Night 1: "Something taps on the glass. You live on the sixth floor."
- visits.ts · Night 4: you have locked the window. "Three polite knocks, from inside your wardrobe."
- visits.ts · Night 5: dust falls on your shoulder, something pats your head from above. "...Don't turn around. Mommy's making an ENTRANCE." She hangs upside down from the ceiling and falls off.
- visits.ts · Night 6: a power outage, one birthday candle, and a Lumi without a mouth who writes in the dust.
- endinglines.ts · Ending LIGHTS OUT: "The sentence does not come back. Two eyes do."
- endinglines.ts · Ending SLEEP MODE: "And on the back of your hand, in lipstick, there is a mouth."
- barks/goodnight.ts · "Don't be scared of the DAR..."

**Danger, played as a joke**
- nights/week.ts · "Lightning. She waited on the roof with her arms up."
- nights/week.ts · A rocket: "Her eyebrows are a little shorter than yesterday."
- nights/week.ts · At the pharmacy: "They gave her a prescription. She says it says: more light."
- barks/told.ts · "Go on, sweetie. Touch the STOVE next." (after you took the bad card)
- endinglines.ts · Ending BZZT, after far too much light: "BZZT! Mommy's TOAST!" She glows and is fine.
- endinglines.ts · Ending SPECIMEN: a museum sends her a small moth behind glass. She is offended by the label, CLOTHES MOTH.
- endinglines.ts · Ending THE STAIRS: you have so much dust from her wings that she cannot fly. She takes the stairs to the roof and writes to you from halfway up.
- mumbles.ts · "my best friend is a bat. i'm on her menu. she never cancels."
- mumbles.ts · "people put a glass over you and say sorry all the way to the window."
- One of the pictures on the cards is a pair of scissors.

**Flirting**
- visits.ts · "Hi, GORGEOUS!~ Mommy's HERE." (to the lamps)
- visits.ts · "oh. you have a face. it's a good one."
- visits.ts · Night 4: you draw a mouth on her face with her lipstick. The color is called MOMMY.
- barks/kisses.ts · "That one looked cold. Now it's MOMMY'S.~" (a lamp)
- barks/kisses.ts · "It FAINTED. Mommy has that effect on lamps."
- barks/dealing.ts · "Mommy LOVES you!~ Mommy also loves this CHAIR."
- barks/playing.ts · If you poke her: "Mommy is not a DOORBELL."
- endinglines.ts · Ending GOOD NIGHT: "Good night, GORGEOUS!~ LOVE you!" (to the lamp)

**Taking things**
- table.ts · When you lose a night: "She is still awake, and she takes a lamp home."
- nights/week.ts · "Her pockets rattle with coins. They are not hers."
- nights/week.ts · "There is a suitcase in the hall. It was going to Lima."
- nights/week.ts · "She has bought everything. She paid with leaves."
- barks/bargains.ts · You can pay a part of her with dust, so that it says more: "Paying under the TABLE? Mommy saw that."

**Stakes and chance**
- table.ts · "Jackpot!" All six pictures are yours, and your light counts twice.
- barks/dealing.ts · "Pick one. The lamp and I have a BET."
- title.ts · "You came BACK. I had a bet with the clock."
- watt.ts · About a lamp in the shape of a die: "I rolled it for the price. You lost." That lamp doubles the amps one time in four.
- endinglines.ts · Ending WINNER: "She holds up the Blackout like a winning ticket. Nobody tells her."

**For the reviewer only, because it touches the end of the story**
- mumbles.ts · "one night the window will be shut. i've practiced for it. i'm not good at it." Nobody dies in the game, and no ending is written as a death.
