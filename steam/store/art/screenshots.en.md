# Eight screenshots, in this order

For whoever takes the pictures and whoever uploads them. For each one: what has to be in it, why it is on the page, and what must not be in it.

Most people see only the first four, small and on a phone. So each of those four shows a hand of cards being played, and each says something new: she can be read, it can go wrong, the light gets enormous, and she does not take it well.

Every picture exists twice, in English and in Spanish: same cards, same moment.

---

## 1 · Which card is safe?

`01_safe_card`

**In it:** Night 4, eight lamps, 2,880 of 4,800 watts, a fan of five cards. The tag of her mouth hangs on the first card, the tag of her antennae on the last. On the tag of her mouth there are only pink waves, and in the notebook its row is pink: she has nothing left but lies. So the first card is safe.

**Why:** Whoever looks for three seconds can solve it, and has already played.

**Not in it:** a speech bubble in front of the cards, a white lesson paper, the pointer on a card (it turns the pink row yellow).

## 2 · Mine or yours?

`02_mine_yours`

**In it:** All the lamps are out. Only her eyes and her teeth glow. You are holding the Blackout, you are 48 watts short, and there are two bubbles: **Mine!** and **Yours!** Her eyes have put a tag on the first, her mouth on the second. The row of her mouth is pink again, so this one can be solved too: "Yours!" is right.

**Why:** It shows what can go wrong. And a nearly black picture stands out in a row of loud ones.

**Not in it:** a lamp that is still lit.

## 3 · The number

`03_watts`

**In it:** Night 7, eight lamps, the switch has just gone down. 28 V x 5,835 A, and below it in big yellow digits **163,380 W**. She can take 120,000.

**Why:** Lamps that set each other off, one big switch, a number with six digits. Whoever likes this kind of game needs no more words.

**Not in it:** a speech bubble. People should look at the number.

## 4 · Four in a row

`04_caught`

**In it:** Night 4. You have just caught her fourth lie in a row. On the right it says 22 V x 11 A, the lamps turn that into 4,752 W, and that is only 48 short. Her eyes are wide. She may say any of her lines about many lies, but the same one in both languages, for example:
- EN: I only have four liars. Did you want a FIFTH?
- ES: Solo tengo cuatro mentirosas. ¿Querías una QUINTA?

**Why:** Reading her is the game, and she has opinions about it.

**Not in it:** a second bubble.

## 5 · Asleep

`05_asleep`

**In it:** Night 4 is won: 7,326 of 4,800 watts. Her forehead is on the table, and next to her is what she says in her sleep. Any sentence will do, but the same one in both languages, for example:
- EN: the dark is fine. it's the click before it.
- ES: la oscuridad está bien. lo malo es el clic de antes.

**Why:** This is how a night is won, and this is what you get for it. It is also the first quiet picture.

**Not in it:** the bill, or anything else that covers her.

## 6 · Watt's counter

`06_shop`

**In it:** The evening before night 4. The sign, four lamps with prices, the jar of dust, the newspaper, and on the lower left her two notes for tomorrow: FLAT ANTENNAE or OPEN BOOK, each with its own number of watts.

**Why:** It shows the other half of the game: you build something, and you choose your own trouble.

**Not in it:** an explanation that covers the prices.

## 7 · Her mouth

`07_mouth`

**In it:** Her face fills the screen, her eyes are shut, and a black line is half drawn. The lipstick is the pointer.

**Why:** No other picture on the page looks like this. With the line half finished you can see that somebody is drawing it.

**Not in it:** a finished, pretty mouth. Crooked is better.

## 8 · The wall

`08_lamps`

**In it:** The collection with all 71 lamps lit, and her next to it.

**Why:** It says how much there is, without a list.

**Not in it:** the page with the endings or the one with her sentences. Those are for players.

---

## In reserve

- **The last night.** The lamps are off, the window is open, the moon fills it behind her: "can i?" It is beautiful, but it is the last scene of the week. Only if one of the eight does not work.
- **A night with a house rule:** FULL MOON, or COLD START with snow at the window.
- **The start page** with the seven strings.

**Not at all:** the endings, the options, the credits.

---

## Uploading

- Valve wants at least five, 1920 x 1080 or larger, 16:9, straight from the game, with nothing written on top.
- Numbers 1 to 7 get the mark "gameplay". Number 8 is a page of the menu. Valve has its own label for those and takes them only if they show something special about the game. If a reviewer objects, take one from "In reserve". All eight are "suitable for all ages".
- Upload the English picture first, then drop the Spanish one onto the same small picture. The end of the file name tells Steam the language: `01_safe_card_latam.png`, and the same file once more as `01_safe_card_spanish.png`.
- Wherever else the game shows up in the store, Steam takes the first five with the mark "gameplay". So keep the order.

**Look at every picture once more, on a phone, at half size:**

- [ ] The words can be read.
- [ ] No pointer, except the one on the switch in number 3 and the lipstick in number 7.
- [ ] Nothing in English on the Spanish pictures.
- [ ] Two arms, two hands, five fingers each. She is a grown woman in her long black dress.
- [ ] It is the newest version of the game. In number 8 the collection counts 40 deeds.

---

## For whoever takes them

One command takes all eight, and a second one takes the same moments in Spanish:

    node tools/trailer/make.mjs en only=screenshots
    node tools/trailer/make.mjs es only=screenshots

They land in `out/store/en/screenshots` and `out/store/es/screenshots` and already have their right names. What happens in front of the camera is written in `tools/trailer/shots/stills.mjs`.

If the rules of the game change, her cards change too. Then a picture stops with a message, or it shows something else than it says here. How to find another night: [`tools/trailer/README.md`](../../../tools/trailer/README.md).
