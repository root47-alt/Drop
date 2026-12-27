# Three devlogs

Short posts for the news on your Steam page. Each one explains one thing, shows one picture and ends with a question. The answers are worth more than the clicks.

**Where.** Steamworks, page of the game > Hub Admin > new event or announcement, a category for news. The bold line is the title. The name and picture of your own Steam account stand under every post, so look at your profile before the first one. Where it says [PICTURE], press the picture button instead. Every post also needs a cover of 800 x 450 pixels: a screenshot from `../art/screenshots.en.md`, made smaller.

**Languages.** One post, several languages. The window has a language switch. Paste the texts from `devlogs.es.md` there, once under Spanish - Latin America and once under Spanish - Spain.

**Truth.** Nowhere does it say that you drew, composed or wrote something yourself. Keep it that way if you change a text. If somebody asks how the game was made: `../forms/ai-notes.en.md`.

| | What it is about | When |
|---|---|---|
| 1 | A hand of cards that the reader can solve | the day the page goes up |
| 2 | Why many lights are good and bad | the day the demo comes out, Tue 4 May |
| 3 | One joke, two languages | Tue 29 June, two weeks before release |

---

## Devlog 1

**Which part of her is acting?**

This is Lumi. She is holding four cards, and one of them is bad. Whoever is left with it loses a light bulb.

[PICTURE: 01_point]

You have just moved your finger along all four. At the second card her mouth lit up. At the fourth her antennae shot into the air. The other two left her cold.

Two things are known tonight. Her mouth is acting. Her antennae are real.

Which card do you not touch?

The fourth. A real part gets excited about the bad card, because she would love you to take it. An acting part picks some harmless card and gets excited about that one instead. So the second card is safe, by the way. Take it, and she needs a moment.

In the first draft of the rules her mouth was LYING. That word made trouble. When somebody lies to you, you believe the opposite, and with four cards there is no opposite. Now the paper on the table says ACTING. It means: ignore this, look at the rest of her.

Tomorrow she starts to rehearse, and then it is not only the mouth any more. So it stays this easy for exactly one evening.

A question for you: when somebody you know is bluffing, what gives them away? The hands? The eyebrows? I will read it all to Lumi. She will not listen.

---

## Devlog 2

**The light is good for you and bad for you**

Your health hangs on a string above the table. It is made of light bulbs. Lose a hand, and Lumi starts kissing them out. With none left you play the night again.

So you want many. The trouble is that Lumi needs light to act.

[PICTURE: the same moment with seven, four and two bulbs]

Three bulbs or fewer: only her mouth is acting. You can believe the rest of her.

Four or five: the mouth and one more part.

Six to eight: the mouth and two more. That is most of her.

There is a small program that plays the cards by itself, thousands of hands in a row, to see if the rules hold. One version takes cards without looking. It wins 56 hands out of 100. Another one has a plan: never take what she gets excited about. With four or five bulbs it wins about 80. Switch on the rest of the lights, change nothing else, and it wins 43. It would do better with its eyes shut.

So the plan that works in half light is wrong in a bright room. Most of the game is noticing when to change it.

And if it gets too much: put your finger on one of your own bulbs and hold it there until it goes out. That bulb is gone. For this one card, everything she shows you is true.

The demo is out today. It is free and takes about half an hour. Tell me how many bulbs you had left, and if you put one of them out yourself.

---

## Devlog 3

**The bill joke is better in Spanish**

On the first night Lumi leaves with one of your spoons and your electricity bill. If you tell her what it is, she says:

"It's a letter from the LIGHT. You never wrote back."

In most of Latin America nobody pays for electricity. People pay for the light. In a power cut they say "se fue la luz", the light has left, and the paper that comes every month is "el recibo de la luz". So in Spanish she says:

"Es una carta de la LUZ. Y tú nunca le contestaste."

And there she is right. It says so on the envelope.

[PICTURE: Lumi with the bill]

The game has been in both languages from the start, and the rule was to translate the joke, not the words. Sometimes that went in two directions.

She calls you "lampy". In Spanish it became "lamparita", little lamp. In Buenos Aires the same word means light bulb, so there the nickname is more honest than she planned.

One achievement is for winning a hand with a single light left. In English it is called "Mood Lighting". In Spanish it is "A media luz", in half light, which is also a very old tango.

And Spanish has at least five words for the thing she kisses: foco, bombillo, bombilla, ampolleta, lamparita. The game says foco. My apologies to everybody who says one of the other four.

The game comes out on 13 July. Until then: which joke in your language falls apart when you translate it?

---

## Two in reserve

**The mouths you drew.** After the release. Ask people for pictures of the mouth from the third night, show ten of them, with permission and with their names if they like. Nothing else is needed, the pictures do the work.

**What the tools made and what a person did.** Only if many people ask, and then calmly: what came out of the tools, what was thrown away, what was changed by hand, one picture before and after. No defence, no lecture.

---

**Numbers in devlog 2:** measured on 26 December 2026 with `node tools/ladder.ts 400`. If the rules change, measure again.
