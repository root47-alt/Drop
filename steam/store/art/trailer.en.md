# Trailer: 95 seconds of the real game

Every picture in it is the game itself, and so is every sound. The words between the pictures are painted, big and few, so that somebody who watches on a phone without sound understands it too.

It is made by one command for each language, in `out/store/en` and `out/store/es`. How that works: [`tools/trailer/README.md`](../../../tools/trailer/README.md).

---

## What happens

| From | You see | The words |
|---|---|---|
| 0:00 | Your window at night. She comes in and hides behind your cards | SHE PLAYS CARDS FOR YOUR LAMPS. |
| 0:07 | Her fan of cards. One of them has no picture | ONE CARD TURNS THEM ALL OFF. |
| 0:12 | Her mouth, her eyes, her antennae and her wings each hang a tag on a card. Each time the pointer takes that card, and each time it is harmless | SHE TELLS YOU WHICH ONE. HER MOUTH LIES. HER EYES LIE TOO. HER ANTENNAE LIE. HER WINGS LIE. |
| 0:24 | The switch goes down, the lamps flare one after the other, the number grows. It is not quite enough, and she laughs | THEN FLIP THE SWITCH. |
| 0:33 | The next round. This time her mouth tells the truth. The pointer takes that card all the same: everything goes dark | SOMETIMES SHE TELLS THE TRUTH. |
| 0:44 | Watt's shop. New lamps, and three switches with bigger and bigger numbers | BUY MORE LAMPS. 71 LAMPS. 16 HOUSE RULES. ONE MOTH. |
| 1:01 | A lipstick draws a crooked line on her face. She wears it at the table | DRAW HER MOUTH. |
| 1:11 | Eight endings, half a second each | 14 ENDINGS. |
| 1:15 | The last switch. The biggest number. She falls over | SHE FALLS ASLEEP IN THE MIDDLE OF A WO |
| 1:26 | The title. The pointer pulls the cord with the tag "do not pull". Black, and two eyes | |

The Spanish film has the same pictures to the frame, played in the Spanish game. Its words are in `tools/trailer/films/words.json`.

## Why this order

- Steam plays the first seconds without being asked, and often without sound. So there is no logo and no studio name, and after seven seconds everybody knows what this is: cards, lamps, and somebody who plays for them.
- After that the trailer teaches the game. Four lies in a row are funny, and the fifth time it is not a lie. Whoever has seen that has understood why you would think about a card.
- Then it shows how much there is, fast.
- The joke with the cord was not made for the trailer. The title of the game really does that.

**Not in it:** prices, quotes, promises, "coming soon". Eight of the endings flash by, and nobody can read them.

---

## Three versions

| File | For |
|---|---|
| `trailer_steam_en.mp4` | Steam. It asks for nothing, because the button for the wishlist is right beside it |
| `trailer_wishlist_en.mp4` | every other place until the release. At the end it says WISHLIST IT NOW. |
| `trailer_out_now_en.mp4` | every other place from the day of the release on. At the end it says OUT NOW. |

The Spanish ones end in `_es`.

## Four short films for phones

Upright, 1080 x 1920, no words added except the ones of the game. When to post which one: [`../launch/posts.en.md`](../launch/posts.en.md).

| File | What happens |
|---|---|
| `phone_a_follow_the_liar` | her mouth points at a card, the pointer takes it, and it is harmless |
| `phone_b_one_word` | the dark card, the lights go out, two words to choose from. It ends before the answer |
| `phone_c_the_switch` | the switch, the lamps one after the other, the number. Only good with sound |
| `phone_d_her_mouth` | the crooked line, and her face when she sees it. This is the one people will send to each other |

---

## Uploading to Steam

- In Steamworks it is one trailer with two languages. Upload the English file first. The Spanish one goes into its "Advanced Settings", once for Spanish (Latin America) and once for Spanish (Spain).
- Category "Gameplay". Tick "Visible on Store", and publish the page. Steam needs some hours to convert it.
- As its still picture take a frame from about 0:16, where her mouth has just hung its tag on a card. Nothing painted on it.
- Out of the first trailer Steam cuts six single seconds for its small previews. That is why hardly any second is only text.

**Before that**

- [ ] Watch it once without sound, on a phone, at arm's length.
- [ ] Listen to it once with good headphones. Nobody but a computer has checked the loudness.
- [ ] Show it to somebody who knows nothing, and ask: "What do you do in this game?" The answer should have a card, a lie and a lamp in it.
- [ ] 71 lamps, 16 house rules and 14 endings are still the right numbers.
- [ ] No English in the Spanish film, except the title.
