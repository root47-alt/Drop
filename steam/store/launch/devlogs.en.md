# Three devlogs

Short posts for the news on your Steam page. Each one explains one thing, shows one picture and ends with a question. Paste everything between two long lines.

**Where.** Steamworks, page of the game > Hub Admin > new event or announcement, a category for news. The bold line is the title. Where it says [PICTURE], press the picture button instead. The cover is ready: `../art/pictures/event_800x450.png`. The name and the picture of your own Steam account appear under every post, so look at your profile before the first one.

**Languages.** One post, both languages. The window has a language switch. Paste the texts from `devlogs.es.md` there, once under Spanish - Latin America and once under Spanish - Spain.

**Truth.** Nowhere does it say that you drew, composed or wrote something yourself. Keep it that way if you change a text. If somebody asks how the game was made: `../forms/ai-notes.en.md`.

| | What it is about | When |
|---|---|---|
| 1 | How to build a liar that people can read | the day the page goes up |
| 2 | The notebook, and what is in the demo | the day the demo comes out: plan B, Tue 4 May |
| 3 | Why you want her to lie more | two weeks before the release: plan B, Tue 29 June, plan A, Tue 6 April |

---

## Devlog 1

**How do you build a liar that people can read?**

This is Lumi. She is holding five cards, and one of them is the Blackout. Take that one, and the lights go out.

[PICTURE: 01_safe_card]

Two parts of her have hung a paper tag on a card, and both tags say the same thing: "This card is the Blackout!" Her mouth says it about the first card. Her antennae say it about the last one.

Which card is safe?

A liar is harder to build than it sounds. If she always lies, you do the opposite, and she might as well be honest. If she lies whenever she feels like it, you might as well flip a coin.

So her lies have one rule. A part of her that tells the truth points at the Blackout. A part that lies points at a card that cannot hurt you.

That turns the whole evening around. The lie is not the dangerous thing anymore. The card she lies about is the one card you know is safe. You stop being afraid of the liar, and you start to follow her.

Now look at the notebook, lower left. A pink wave is a lie, a black card is a truth. Her mouth has two waves left and nothing else. It could not say anything true if it wanted to.

So the first card is safe. You have it from the liar herself.

She has seen the notebook, by the way. "Who gave you that notebook? I want a WORD with it."

A question for you: when somebody you know is bluffing, what gives them away? The hands? The eyebrows? I will read all the answers to Lumi.

---

## Devlog 2

**She never runs out of lies. She does run out of truth.**

Every part of Lumi starts a round with a few lies and a few truths. Her mouth has two lies and one truth. Her eyes, her antennae and her wings have one lie and two truths each. Whenever a part of her says something, one of them is used up. The notebook shows what is left.

[PICTURE: the notebook, cut out of 01_safe_card]

When a part has used its last lie, it takes all of its lies and truths back. So she never runs out of lies. But she does run out of truth, and then you know: the next thing this part says is a lie, and the card it points at is safe.

She puts it like this: "I ran out of TRUTH. It happens to everybody."

Is it worth counting? There is a small program that plays the game by itself, to check the rules. One version of it takes any card, buys any lamp and never looks at her. It has played the week 200 times. It has won none of them.

You do not have to count from the first minute. On your very first night her mouth does nothing but lie. You can begin with that.

The demo is out today. It is free: the first four nights, as often as you like, and what you unlock moves into the full game, on the same computer. The first time you get to the fourth night, the rain has moved her smile, and she gives you the lipstick.

There is a thread in the forum for the mouths. So here is the question: what did you draw her?

---

## Devlog 3

**Please lie to me more**

Most of the lamps above the table have a color, and it shows on her. A red one gives her mouth one more lie. Rose is for her eyes, mint for her antennae, violet for her wings.

So the more color you hang up, the more she lies. That sounds like a punishment. It is what you pay for.

[PICTURE: 04_caught]

Take an evening like this one. Night 4, eight lamps. Her mouth lies, and you take its card: one more amp. Then her eyes: two more. Her antennae: three more. Her wings: four more. Every lie in a row gives one amp more than the one before, and the amps multiply everything.

"I only have four liars. Did you want a FIFTH?"

You flip the switch, the lamps do the rest, and 4,752 watts go to her head. Tonight she can take 4,800.

48 short.

There are easier ways to put somebody to sleep.

The count starts over when all of her lies get past you, or when you are left holding the Blackout. Then the lights go out, and you may say one word: "Mine!" or "Yours!" One of the two makes her take it back. Parts of her have an opinion about that, too, and by now you know what to do with her opinions.

MOTH GIRL BLACKOUT comes out on 13 July. It costs 4.99 dollars, or the price you see in the store of your country, with 10% off for the first two weeks. If you played the demo, what you unlocked comes with you, on the same computer.

One question until then: which lamp is on in your room while you read this? Lumi is asking for a friend.

---

## Two in reserve

**The mouths you drew.** After the release. Ask for pictures of the mouths, show ten of them, with permission, and with names if people like. The pictures do the work.

**What the tools made and what a person did.** Only if many people ask, and then calmly: what came out of the tools, what was thrown away, one picture before and after. No defense, no lecture.

---

## If the game changes

Two things here were tried out on 2 January 2027. Try them again if the rules change:

- The program in devlog 2: `node tools/run/measure.ts 200 blind`
- The evening in devlog 3: `node tools/trailer/seek/night.ts 19804 19804 4 toast,rose,mirror,disco,lava,moon,siren,chandelier`. To look at it: address 4 at the end of [`../art/screenshots.en.md`](../art/screenshots.en.md)

Her three sentences come from `src/content/barks/nerve.ts` (the notebook, the truth) and `many.ts` (the four liars). If they change there, change them here.

With plan A, devlog 3 says "20 April" instead of "13 July".
