# Writers' brief

Read `docs/DESIGN.md` (sections 1, 2, 4, 5) first, then `src/content/types.ts` (the format) and `src/content/night0.ts` (the sample for voice, length and rhythm). Match that sample.

## Voice
**Lumi, painted mouth (`say`)**: capitals and sparkle. Fast, vain, warm, bossy, funny. One word per line may be in CAPITALS, two at most. Almost every line is a claim her body gives away, and the `pose` shows it (she says "I don't care" while her antennae stand up). Never mean. Never helpless. She flirts by being possessive about your lamp, your window, your toast and then, by accident, you.
**Lumi, own hand (`write`)**: all lowercase, plain, short, dry, true. No exclamation marks. The jokes are quieter and better here. This is the voice people should miss when the game is over.
**Paper (`paper`)**: the game. Rules and results. One or two short sentences. Never a joke at the player's expense.
**Narration (`tell`)**: second person, present tense, dry. Observes, does not explain feelings. "She waits for eleven seconds." is the model.
**Noa**: lowercase phone texting, quick, funny, sceptical, loyal. Sure that Lumi is a scam. Never nags about sleep.
**Watt**: says very little. Sells light, buys dust. Every line sounds like a price.

Good lines to learn from (do not reuse them outside the place named in brackets):
- "You've touched that card three times. Buy it dinner." [thrice, night 2]
- "Your hand's shaking, lampy. Me or the coffee? Say me." with her own hand shaking [last, night 2]
- "Who's Noa? Does Noa GLOW?" antennae flat [night 3]
- "Don't look at the moon. It's borrowed light. It doesn't even PLUG IN." [night 2 or 4]
- "I'm not sulking. This is how I fold my wings." wings over her head [youDodged, night 1]
- "I'm not talking to you. Ask me how it's going." one eye open [youDodged, night 3]
- "Is that TOAST? Describe it. Slowly. Start at the edges." [night 1, before hand 2]
- "I used to eat whole TREES. Anyway! Your turn." eyes down [night 3]
- "These tails are for lying to bats. You're practice." [night 2]
- "My last landlord put out mothballs. I was PAYING him." [night 3]
- "in the light i know where to go. in the dark i have to pick." [night 5]
- "you say no to me. so when you say yes i believe it." [night 6 or 7]
- @nolights: "i have one follower. nobody move" / "trained my left antenna in a spoon for two hours. it can do one thing now. it's the wrong thing" / "left the moon on read again. it's right outside. it can see i'm home" / "they said no to me today. nicely. sat in a tree about it. good tree" / "lights were off for eleven minutes. nothing hurt. not telling them"

## Hard rules (a script checks most of them: `node tools/lint_text.ts`)
1. `say` and barks: at most 90 characters in English, 105 in Spanish. `write`: at most 110. `tell` and `paper`: at most 150. Shorter is better. One idea, one joke, the funny word last.
2. `write` and `@nolights` never contain a capital letter, not even for names or "i".
3. "lampy" / "lamparita" only in `say` and in @lumi.glows.
4. Never write: *lonely, dying, die, dead, kill, love you, sexy, drunk, drink* (she "has" a light or "puts out" a light; the one exception is her mouth claiming to be "thirsty" / "tener sed"), *uwu*, *senpai*, *baby*, emoji, hashtags with more than two words.
5. No "luna moth", no "week to live", no biology before night 6. No explanation of the lamp before night 6.
6. She is jealous only of things that glow: the moon, the fridge, LEDs, your phone screen, the neighbour's television. Never of people. She asks whether Noa glows, and when the answer is no she loses interest.
7. She never uses being sad to win an argument. If it gets sad, she changes the subject to toast.
8. She never asks the player's name and never remarks on it. Do not hint at it.
9. Everybody is an adult. Teasing yes, nothing sexual, everybody stays dressed. No alcohol.
10. Do not explain jokes. Do not write lines such as "It's not X. It's Y." Avoid the pattern of three. No "a testament to", no "somehow", no "something shifted". Avoid dashes: use a full stop or a comma.
11. The player has **no gender and no name**. In Spanish write around adjectives and participles ("no puedes dormir", never "estás cansado/a"). Spanish is Latin American neutral, "tú", never "vosotros", never regional slang. Translate the joke, not the words. ALL-CAPS words may move to where Spanish stresses them.
12. Every text exists in both languages: `t('English', 'Español')`.

## What every night must do
Player choices (`ask`) have two or three options of at most 32 characters (English) and 38 (Spanish). Every option gets its own answer. A night has 2 to 4 of them outside the duel. Choices that matter carry `do`: sweet answers `att: 1`, honest answers `trust: 1`, an honest refusal `{ no: 1, trust: 1, att: -1 }`.

Length: `enter` 10 to 18 beats, `before[i]` 3 to 7, `won[i]` / `lost[i]` 1 to 3 (often null), `leave` 6 to 12. Second week versions 4 to 8.

Barks per night (each `{ say, pose }`, the body contradicting the words): deal 4, last 4, youTook 4, youDodged 4, called 3, sheTook 3, sheDodged 3, won 3, lost 4, fed 2 (use `write`), thrice 2, and from night 4 asks 4. They are heard only that night, so let them mention what happened that night. `last` lines are said from behind the last two cards. Remember what they mean:
- `youTook`: you took the Blackout. She is thrilled and hides it badly.
- `youDodged`: you took a harmless card. She pretends that was her plan.
- `called`: you saw through one of her acting parts. She is flustered, late, a wing in her face.
- `sheTook`: she took the Blackout back from you. She pretends she wanted it.
- `sheDodged`: she avoided it. Insufferable.
- `lost`: you lost and lights go out: she leans over and kisses a bulb. She claims to be thirsty. (She never notices that she always goes for the brightest one first. The narration may, once, on night 4.)
- `won`: you won. She is a terrible loser in a charming way.

## The week, scene by scene
The rules of each hand are explained by the game's own paper lines (already written elsewhere). Do not explain rules, but react to them.

**Night 1, "The only light on" (0:04 after the practice hand).** Lumi has just painted a fresh mouth. She unrolls a string of lights ("They were just HANGING there. On your neighbour's balcony.") and plugs it in. Colour, title card. She declares the stake: if she wins, she gets one of the lights, because she is thirsty. Before hand 2: toast. Before hand 3: she opens the fridge and meets its light. "Who is SHE?" Leave: the sky goes grey, she hurries, insults the sun a little, asks you to leave the light on. She writes one line on the fogged glass.
**Night 2, "Practice".** A crash, and the neighbour one floor down shouting. Wrong window. Then yours. She has practised lying all day with one part of her body (never say which; the game knows). Before hand 2: the plug is loose, the lights flicker, for four seconds in the dark she is calm and completely honest, then the light is back and she denies everything. Before hand 3: the moon is in the window behind her and she refuses to look at it. Leave: she asks if you will be here tomorrow. Options: yes / probably / an honest "I might be out" (first no, she has a tantrum about it, in wings).
**Night 3, "House rules".** Three polite knocks, from inside the wardrobe or the bathroom: she is already in. She has written house rules on the back of your electricity bill. Her lipstick is smudged (it rained). She asks you to fix it: the player draws one stroke (put `{ fx: 'camera' }` where the drawing happens), she looks in a spoon and is delighted with whatever it is. Before hand 2: Noa texts, "Who's Noa? Does Noa GLOW?" Before hand 3: landlords and mothballs. Before hand 4: toast again, or trees. Leave: she takes a no as a sulk now. She leaves her scarf / lamp shade / something ridiculous in your room.
**Night 4, "I've been watching you".** She lowers herself slowly from the ceiling behind you, upside down. "How long were you up there?" "What day is it?" She has noticed that you read her mouth: "You only trust me when I lie. New plan." She paints it on without looking. She has been studying you all night and has numbers. Before hand 2: she repeats one true thing about how you hold your cards. Before hand 3: the moon again, she sits with her back to it on purpose, and there is a small silence. Before hand 4: one line of narration notices which bulb she kisses first. Leave: she says "Fine." to a no, and it is almost fine.
**Night 5, "Power cut".** 3:04 and the whole city goes dark. No lamp. You find a candle. Outside something bumps into the wrong windows, one after the other. You call (options: "Lumi." / hold the candle to the glass / whistle). She comes in without a word. No mouth to be seen in this light, and she does not seem to miss it. All `write`, on the table in wing dust. She is calm, dry, kind, and looks better than she has all week. She tells you which card is the Blackout. She asks "is it this one?" and believes you. The conversation of the game: where she was going ("i was going to the moon. i stopped for a minute."), what she likes about the dark, one thing about you. No explanation, only facts. In the middle of her most important sentence the power comes back: "and that's why i never" / "OH. So BRIGHT. Deal, lampy!" Hand 2 with lights: she denies everything that was said. Leave: at the window she is quiet for a moment, then loud.
**Night 6, "The smile".** She waits outside the glass and does not come in until you open. She is embarrassed about last night and performs at double speed: every line too bright, everything about her is acting. In hand 2 she laughs, wipes her face with the back of her hand, and the smile stays on the hand (`{ pose: { mouth: 'none' } }`, `{ fx: 'silence' }`). From here only `write`, and long pauses. Paper: her signs are all true now. She writes about it plainly: "i used to have one. nobody tells you it's a trade." Toast makes sense now, nobody says so. "no mouth, so i can't refill. what i have is what i have." "we keep our backs to the sky so we know which way is up. you hung a sky in your bedroom." The guide book Noa brought has a page torn out, lipstick on the edge; now she gives you the page: *luna moth. adults have no mouth. they live about a week.* and next to it in her writing: "they counted the ones under lamps. nobody counted the ones who left." Last hand is quiet. Then the line that turns the week over: "if i don't have a mouth, what have i been doing to your lights?" She leaves. You reach for the last bulb and your hand does not do it.
**Night 7, "The last hand".** She stands on the sill and writes "can i?". Options: yes / "you can always come in" / an honest "not yet" (she waits; "ok. thanks for telling me"; then you open). No mouth. She holds out the lipstick: "draw me one that's having a good time." The player draws it (`{ fx: 'camera' }`). She looks in the spoon: "I look like a BUS. I LOVE it." She is loud again, and by now you can hear the difference. Seven pairs. During the hand her mouth jokes and everything else is honest. She quotes the reason you gave on night 0 for keeping the light on (`{ if: { why: 'sleep' } ... }`). Barks: 2 of each kind are enough. The last draw and the endings are written in `src/content/endings.ts`.

## Phone
Evening 1: she got your number from the electricity bill. Evening 2: the lamp shop opens. Evening 3: Noa asks "does she like you or your electricity". Evening 4: an unknown number offers a glass display case, "lady-sized" (ending SPECIMEN, 3 dust). Evening 5: the unknown number offers a bug zapper, "silent" (ending BZZT, 3 dust); Noa brings a moth guide with a page torn out. Evening 6: @lumi.glows is silent. Lumi writes in lowercase: "can i come tomorrow?" An honest no is possible and she takes it well (she comes anyway? No: she writes "ok. thanks for telling me" and the player can change their mind with one more reply).
`practised` posts say in a funny, true way which part she trained today, clearly enough to be used as a hint.
