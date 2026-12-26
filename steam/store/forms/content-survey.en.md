# Content survey: answers

Steamworks > your app > Edit Store Page > Content Survey. It has three parts: general content, mature content, generative AI. The questions are visible only after login, so the answers here are sorted by topic. The wording in the form can differ.

Three rules:
1. Answer for everything inside the files you upload, also for scenes most players never reach.
2. Answer again when the texts change. After approval some answers are locked and only Steam Support can open them.
3. When in doubt, tell the reviewer more. A survey that is too modest costs a second review.

---

## Part 1. General content

| Topic | Answer | If there is a text box |
|---|---|---|
| Violence | None | Nobody is hit, shot or hurt. Threats are jokes (a mothball landlord, a bug zapper that catches nothing). |
| Blood, injury | None | |
| Fear | Mild | Eyes at a dark window, knocks from inside a wardrobe, a guest on the ceiling, a power cut. No monsters and no chase. |
| Nudity | None | Lumi wears a long black dress with a lace collar in every scene. |
| Sexual content | None | |
| Flirting, romance | Mild | She is 26, says so on the first page, and flirts mostly with a lamp. She kisses light bulbs. |
| Bad language | None | |
| Alcohol, tobacco, drugs | None | Searched in both languages. The strongest drink is coffee. |
| Gambling | None | A pair-matching card game. The stake is light bulbs. No money, no chips, no casino game, nothing to buy. The player may raise the stake by one bulb for a second reward. |
| Purchases, loot boxes, ads | None | |
| Online play, chat, sharing | None | The game never goes online. |
| Content made by players | Nobody else sees it | The player can draw a mouth and type up to 12 letters. Both are saved with the game. |
| Personal data | None collected | |
| Discrimination, politics, religion | None | |
| Crime | Petty theft as a joke | She borrows string lights, a spoon, half a curtain. She leaves a leaf. |
| Flashing light | Yes, short | Camera flash, lightning, lamps. A switch in the options turns it down, and the game asks about it before the first evening. |

"None" for gambling is my reading, and the topic is strict in some countries. If the form asks "Is there a simulated casino game?", the answer is no. If it asks "Can the player wager anything?", say: light bulbs, never money.

---

## Part 2. Mature content

Tick **nothing**: no violence, no nudity, no sexual content, no adult-only content.

"General mature content" stays empty as well. The page needs no warning screen.

If a reviewer still wants a description, paste `mature.en.txt`.

---

## Part 3. Generative AI

- Pre-generated content: **yes**.
- Live-generated content: **no**.
- Text: `ai.en.txt`. Notes and answers for comments: `ai-notes.en.md`.

---

## Every line a careful reader might ask about

**This list gives away scenes and parts of some endings.** You do not need it for the form. If you want to play the week first, jump to "Ratings to expect".

Read on 26 December 2026 in the folder `src/content`. To find a line, search the file for its words.

**Uneasy**
- night0.ts · "Two eyes. They are not looking at you. They are looking at your lamp."
- night0.ts · "HELLO? I can see you breathing."
- night3.ts · You lock the window. Three polite knocks come from inside your wardrobe.
- night4.ts · Title of night 4: "I've been watching you"
- night4.ts · She comes down from the ceiling, slowly and head first.
- night4.ts · Her report on you: "1:55. falls asleep for six minutes. says 'hm'. i nearly answered."
- night4.ts · "BREATHE. One of us should."
- night5.ts · Power cut. "Out in the dark, something changes direction."
- endings.ts · In one ending you wake up with a lipstick mouth drawn on your hand.

**Danger, played as a joke**
- evenings.ts · An unknown number offers "One display case. Glass. Lady-sized. Label included." If you buy it, she climbs in by herself, reads the label, is offended and leaves.
- evenings.ts · The same number offers "One bug zapper. Silent." If you buy it, she acts being zapped, sees through it and leaves. She is not hurt.
- endings.ts · She wraps you in silk like a blanket. "Nod if it's too tight. You can't nod? PERFECT."
- endings.ts · You sold all the dust from her wings. She works in a shop now.
- night3.ts · "My last landlord put out mothballs. I was PAYING him."
- truths.ts · Her friend: "a bat. she wants to eat me. she never cancels."
- truths.ts · What she fears: "a glass, upside down, with a postcard under it."
- items.ts · "It's a present or a trap."
- insomnia.ts · "Put the scissors down." Scissors are also one of the card pictures.

**Flirting**
- night1.ts · "Keep your lights. I already LICKED two."
- night1.ts · "The kiss stays on the glass." (a light bulb)
- night2.ts · About the moon: "Look at its SKIN. No. DON'T look."
- night2.ts · "You've touched that card three times. Buy it DINNER."
- night3.ts · You draw a smile on her face with her lipstick.
- night3.ts · "Good like a hug, or good like a DISCOUNT?"
- night3.ts · "Come here, GORGEOUS. Not you, lampy." (to the bulb)
- night4.ts · Her notes: "Breathes funny when I'm close."
- night6.ts · "When's the WEDDING? I'm giving you a TOASTER!"

**Taking things**
- night1.ts · String lights from the neighbour's balcony. "Stealing is when you DON'T leave a leaf."
- night1.ts · She takes a spoon and your electricity bill.
- night2.ts · Half a curtain, also the neighbour's.

**Stakes**
- strings.ts (folder `src/ui`) · "TWO LIGHTS?" One more bulb at stake, two rewards.
- night1.ts · "This is my poker face. It takes TWO cards."
- night6.ts · "cards. no bets."
- strings_menu.ts (folder `src/ui`), a greeting on the title screen · "You came BACK. I had a bet with the clock."
- insomnia.ts · "Flip a coin."

**For the reviewer only, it spoils the story**
- night6.ts · A page from a moth guide says how long some moths live. Nobody dies in the game, and no ending is written as a death.

---

## Ratings to expect

Steam makes three ratings from the survey: Brazil, Germany, Indonesia. These are **estimates**, read from what similar games got.

| Country | My estimate | Neighbours for comparison |
|---|---|---|
| Brazil | L to 10, at most 12 | Balatro L, Burn With Me 10, Coffee Talk 12, Drunken Goddess Reflux 12 |
| Germany | 6 to 12 | Balatro 0, Burn With Me 12, Coffee Talk 12, Drunken Goddess Reflux 16 |
| Indonesia | hard to say, 3+ to 18 | Demon Bluff, a card game with demons, got 18 here, but 10 in Brazil and 6 in Germany |

Most neighbours are higher because of alcohol, bad language and blood. We have none of those. If Brazil or Germany comes out much higher than this table, one answer was probably misread: go through the form once more, then write to Steam Support with this file. A high number in Indonesia alone is no alarm.

Never type a German USK rating by hand. Valve accepts it only from a direct USK test, and ratings from other shops do not count.

---

## IARC, for other shops

Steam does not use IARC. You need it for Google Play, the Epic, Microsoft or Nintendo stores: one form, all countries, free of charge inside those stores.

| IARC question | Answer |
|---|---|
| Violence of any kind | No |
| Scary elements | Yes, mild: dark room, knocks, surprise visit |
| Sexual themes, nudity | No nudity, no sexual acts. If "mild innuendo" is a choice, tick it: LICKED two, buy it DINNER |
| Language | No |
| Drugs, alcohol, tobacco: seen, named or used | No |
| Gambling: real | No |
| Gambling: simulated or taught | No. Not a casino game |
| Crude humour | No |
| Players can talk or share content | No |
| Shares location or personal data | No |
| Digital purchases, random items for money | No |
| Free access to the web | No |

Expected, again an estimate: PEGI 7 or 12, ESRB E10+ or T, USK 6 or 12.
