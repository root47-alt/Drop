# MOTH GIRL BLACKOUT: game design

Status: draft 1, before the critique round. Numbers marked (tune) are set by simulation.

## 1. The game in one breath

It is 3 AM and yours is the only window with a light on. A needy moth lady climbs in to play **Old Maid** until sunrise.
Reach for a card and she reacts. Some parts of her are lying.
Your string lights are your health. **She is only cute while the lights are on, and only honest when they are off.**

- Genre: first-person card duel + relationship sim, 7 nights, 14 endings, endless mode.
- Session: a night is 5 to 7 minutes, a run is 45 to 60 minutes, everything can be skipped or sped up.
- Price target: about $5. English and Spanish at launch.
- Tone: cute first, funny second, uncanny at the edges, tender at the end.
- Rating line we keep: flirty and possessive in words, always fully clothed, nothing erotic, no gore. Lumi is 26 and says so in the first night.

### Pillars
1. **Her face is the game board.** Every input makes her react. If a feature does not make her react, cut it.
2. **Light is one resource with three jobs:** your health, your build, and her stage. Bright room = she performs. Dark room = she is honest.
3. **Lies are a rule, never noise.** A channel is lying or it is not. Everything can be worked out, and the game writes the evidence down for you.
4. **You choose the danger.** Every spike in risk is something the player agreed to, with the price shown first.
5. **Never make the player wait.** Default result time under 3 seconds, every animation skippable from the first viewing.

## 2. The duel

### 2.1 Old Maid for two
- A hand uses P pairs (3, 5 or 7) plus one odd card, the **Blackout**. Each side gets one card of every pair. Lumi starts with the Blackout unless a rule says otherwise. You draw first.
- Take a card from the other hand. If it matches one of yours, the pair leaves play.
- Whoever still holds the Blackout when the other side runs out of cards loses the hand.
- Because it is a two-player game, everyone always knows *who* has the Blackout. The only question is *which card it is*.
- The side **without** it makes the risky draw (6 cards, then 4, then 2 in a five-pair hand). The holder's own draw is always a free pair and is played fast.
- Random play wins about 57% of five-pair hands. The last draw is always 1 of 2.

### 2.2 Reading her (your risky draw)
Hover a card (touch: drag a finger over the fan) and she reacts to *that* card through four **channels**:

| Channel | Hopeful (up) | Sad (down) | Seen as |
|---|---|---|---|
| Mouth | grin, cat smile | pout | drawn mouth, and everything she says in words |
| Eyes | wide, sparkling | lowered, worried | painted eye states |
| Antennae | perk up and lean in | droop | layer movement |
| Wings | flutter | fold in | layer movement and a soft rustle |

**What honest parts do:** they go *up* on the Blackout (please take it) and *down* on a gold treasure card (please don't). Other cards leave them calm.
**What lying parts do:** they all go *up* on the same harmless **decoy**, and stay calm or fake sadness on the Blackout.

**Who lies tonight.** She has an order: mouth first, then the other three in a hidden order that changes every night and every run. The first F parts in that order lie. F depends on light (2.4).
So each night asks one question: **which part of her cannot lie?**

Ways to answer it:
1. *Logic.* The mouth is always first to lie. (Never told; it is the game's big secret, see 5.2.) Any part that agrees with a known liar is lying too.
2. *Testing.* Early draws are cheap. Take the card her eyes wanted; if it was safe, the eyes lied. The **Field Notes** panel records every proven lie and truth for the night.
3. *Timing.* Honest reactions fire at once. Lies start a beat late (about 300 ms on night 2, shrinking to 140 ms). (tune)
4. *Her phone.* Her posts hint at what she practised today (3.3).
5. *Darkness.* Switch off a light (2.4).

**Patience.** A ribbon drains only while you hover. When it is empty she gets bored and reshuffles her fan (the truth of each card stays the same, its place changes). Option: no patience limit.

**Tug.** Drag a card part-way: she holds on or lets go. A tug repeats her honest *or* lying signal louder, costs patience, and is mostly there because it is adorable. Pull all the way to take it.

### 2.3 Rewards for nerve
- **Called it!** Take a harmless card that some part of her was pushing. You get cash per lying part and she is flustered: one fewer lie on your next draw.
- **Gold cards** (from night 2): one or two pairs have a gold frame. You see yours, so you know the twin is in her hand. Completing a gold pair gives you a Trick card. If she takes it from you first, she keeps it.
- So each risky draw offers a safe card, a treasure, or a bluff to call.

### 2.4 The lights
- Eight sockets. Lit bulbs are your health. Zero lit bulbs ends the night (ending 2, instant retry of the same night).
- Lose a hand and she drinks one bulb. It stays on the string, dead, with a pink lipstick kiss on it.
- More light means more performance. Lying parts F by lit bulbs at the start of the hand: 1 bulb = 0, 2 = 1 (mouth), 3-4 = 2, 5-6 = 3, 7-8 = 4. Capped at 1 on night 1 and 2 on night 2. (tune)
- **Unscrew:** at any moment in a hand, click a lit bulb to switch it off. One lying part drops the act at once. **But if you lose the hand she drinks every unscrewed bulb as well.** The price is shown on the string before you click. Win a hand with a bulb unscrewed and you pick two rewards instead of one.
- When F reaches 0 the room is dark, the mouth is gone, and her eyes shine. Everything she shows you is true.
- The comeback is built in: losing lights makes her easier to read and more frightening.

### 2.5 Being read (her risky draw)
When you hold the Blackout, *she* has to choose:
- Drag to reorder. Click to raise one card, the classic bait.
- She walks a finger along your cards. **Hovering is looking, pressing is clutching.** She watches your cursor (or finger) and says what she thinks.
- She keeps an honest model of you: which side you hide it on, whether you raise it, whether you stare at it or away from it, whether clutching means fear or bait. Each reveal updates it. Bright light makes her read you better; in the dark she guesses.
- So you build a habit when it is cheap and break it when it matters. She says out loud what she has learned, so you can always see the trap you are setting.

### 2.6 She adapts
After each hand she thinks about which part of her you obeyed most. That part moves one step up the lying order, and she tells you so ("You keep staring at my wings, lampy."). Trusting one channel all night stops working. Notes from earlier hands stay useful because only one step changes at a time and it is always announced.

### 2.7 Winning and losing a hand
You win, choose one (two if a bulb was unscrewed):
- **Truth:** ask a question. She answers honestly, lights low. Raises Trust, moves the story, sometimes reveals tonight's liar.
- **Dare:** pick one of two. She does something silly or sweet and hands over a Trick card. Raises Attachment.
- **Dust:** she shakes glittering scales off her wings. The lamp shop pays well for it. Her wings visibly wear out. ("It grows back." Later: "It doesn't grow back.")

She wins: she drinks light, and once a night she turns the question on you: a truth (your answer is remembered and quoted later) or a small interactive dare (do not move the cursor, close your eyes, type her name).

### 2.8 Tricks (one-use, hold 3, one per draw)
| Trick | Effect |
|---|---|
| Flashlight | Shine through one of her cards: Blackout or not |
| Photo | Snap her: the picture shows which parts are lying right now (and has no mouth in it) |
| Sugar water | She is distracted: no lies on this draw |
| Hand mirror | See the faces of two of her cards, chosen at random |
| Bent corner | Mark one of your cards for the rest of the night |
| Espresso | Refill patience |
| Take-backsies | Return the card you just drew and choose again |
| Wool sweater | If you lose this hand she eats the sweater, not a bulb |
| Love letter | She is flustered: her next pick is random |
| Spare fuse | Relight one bulb she drank tonight |

### 2.9 Whims (house rules, from night 3)
Before each hand she offers two; you choose one. Each has a cost and a perk, both printed.
Sleep mask (eyes hidden, she cannot read you) / Big hat (antennae hidden, +1 gold) / Two Blackouts (they are a pair: get both and they cancel) / Open book (one safe card is face up, so you can watch how each part reacts to a card you *know*) / Speed round (half patience, cash x2) / Opposite night (every reaction is reversed) / Lucky Blackout (whoever ends with it wins) / Long game (+2 pairs, +1 reward) / Hot seat (you start with the Blackout, win = 2 rewards) / Candlelight (first unscrew is free) / All that glitters (three gold pairs, but gold makes her fake sadness on the Blackout) / Quiet game (no words, no sound, slower lies).

### 2.10 Bulbs (health that is also your build)
She drinks the tastiest first: warm, then coloured, then LED. Prices by simulation.
| Bulb | While lit |
|---|---|
| Warm white | nothing |
| Rose / Mint / Violet | her eyes / antennae / wings cannot lie |
| Honey | +35% patience |
| Gold | +cash per hand won |
| Neon | "Called it!" pays double |
| LED | tastes awful, drunk last |
| Nightlight | first unscrew each hand adds no stake |
| Darkroom | when she drinks it you see her whole fan on your next draw |
| Old filament | pays you every morning it survives |
| Candle | counts as two lights for one night, then is gone |
| Bug zapper | when she drinks it the hand is void and she is hurt (path to ending 6) |
| Moon lamp | she will not drink it; story item |

## 3. The day (60 to 90 seconds)

The phone fills the screen. Three slots: morning, afternoon, evening. Pick one action per slot:
- **Sleep:** +Sleep. Low Sleep makes your eyelids droop over the picture at night.
- **Work:** +cash, -Sleep.
- **Text her:** +Attachment; topics can raise Trust.
- **Go out:** meet your friend Noa or wander. +You, -Attachment. Finds hints and Tricks.
- **Mend:** repair one dead bulb.
- **Study:** the moth guide and her feeds. Finds what she practised.
The shop (Watt's Lamps, open 24 h) opens every evening and costs no slot.

### 3.1 Stats, each with a loss at both ends
- **Attachment** 0-100. 0: she finds another window (ending 4). 100: she wraps you up (ending 3).
- **Trust** 0-100. Opens her private account, makes Truth answers complete, opens the last endings.
- **Sleep** 0-5. 0: you pass out (ending 5).
- **Wings** (hidden, but always visible on her body).
- **Nerve to say no:** counts honest refusals. The best ending needs some.
Every stat is shown as a word and a picture, never a bare number, and turns pink near a limit.

### 3.2 Messages
One or two per slot, two or three replies. Leaving her unread is fair and visible: badge, then a nudge, then a warning, and time never moves while a message is still arriving. She remembers small facts and quotes them later.

### 3.3 Two accounts
- **@lumi.glow** (public): sweet, polished, lies about tonight. "my eyes are SO expressive today"
- **@nolights** (private, needs Trust): lowercase, funny, true. "practised with my wings for 4 hours. fell off the shelf"
Day play and night play are one system: the feed is evidence for the duel.

## 4. The seven nights

| Night | Name | New idea | Story beat |
|---|---|---|---|
| 0 | Tap, tap | none | A tap on the glass. Open the window, or refuse three times (ending 1) |
| 1 | The Only Light On | hover, take, pairs, Blackout, bulbs, rewards. She barely lies | She has never played with anyone. "I'm twenty-six. I had my quarter-life crisis in a cocoon." |
| 2 | Practice Makes Perfect | a second part learns to lie; gold cards; a bulb dies mid-draw and her act slips, which teaches Unscrew | She rehearsed in a mirror |
| 3 | House Rules | Whims and Tricks | She brings a tin of "legal cheats" |
| 4 | I've Been Watching You | you start as the holder; she reads you; she adapts | She knows your habits better than your friends |
| 5 | Power Cut | the whole city goes dark; candle timer; no performance at all | She is terrified of the dark too. Artificial light does not feed her, it *traps* her |
| 6 | No Mouth | she comes without her drawn mouth; honest but faint tells; she writes instead of talking | Adult luna moths have no mouth. They live about a week |
| 7 | The Last Hand | she asks **you** to draw her mouth; seven pairs; the final choice | see 5.3 |

Hands per night: 2, 3, 3, 4, 3, 3, 1 long. (tune)

## 5. Story

### 5.1 Who they are
- **Lumi**, 26, luna moth. Clingy, theatrical, jealous of your phone, the moon and the fridge light. Offended if you mention clothes moths ("my cousins; we don't talk about them"). Under it: lost, and running out of time.
- **You:** awake every night because you are afraid of the dark quiet. No gender, never seen, only your hands. She calls you *lampy* (Spanish: *lamparita*).
- **Noa:** the friend who keeps asking whether you are sleeping.
- **Watt:** the shopkeeper who buys moth dust and never says why.

### 5.2 The secret of the mouth
Her mouth is lipstick. It is the one part that always lies because it is not real. Clues from the first minute: it only changes while she blinks or hides behind her cards; she never eats or drinks what you offer; bulbs get lipstick kisses; the mouth fades as the night goes on; photos and dark rooms show no mouth; she hums instead of speaking.
A player who works it out early can beat her with it. That is the intended "aha".

### 5.3 The last choice
Seven nights of circling your lamp are what is killing her. Moths steer by the moon and lamps make them circle until they drop. The kind thing is the thing the whole game taught you to avoid: **turn the lights off yourself and take the Blackout on purpose.**

### 5.4 Endings
| # | Name | How | Hint on the wall |
|---|---|---|---|
| 1 | GOOD NIGHT | refuse to open the window | "Have you tried sleeping?" |
| 2 | LIGHTS OUT | she drinks your last bulb | "She was thirsty." |
| 3 | WRAPPED UP | Attachment 100 | "There is such a thing as too close." |
| 4 | SOMEONE ELSE'S WINDOW | Attachment 0 | "Moths don't wait." |
| 5 | SLEEP MODE | Sleep 0 | "You blinked." |
| 6 | BZZT | zapper drunk three times | "The hardware store has a solution." |
| 7 | SPECIMEN | buy the display case, use it on night 6 | "Some people collect." |
| 8 | TOO BRIGHT | all eight sockets lit when night 5 ends | "They can see it from space." |
| 9 | THREADBARE | take Dust until her wings are bare | "It doesn't grow back." |
| 10 | WINNER | win the last hand with the lights on | "Congratulations." |
| 11 | ONE MORE GAME | keep saying yes at sunrise on night 7. Rolls false credits, unlocks Insomnia | "Just one." |
| 12 | MOONRISE (true) | lights off, take the Blackout, wings able to fly | "What does a lamp look like to the moon?" |
| 13 | KNOCK KNOCK (best) | Moonrise with high Trust, Sleep, and at least two honest refusals. She comes back by the door, and asks first | "Doors work both ways." |
| 14 | OLD MAIDS (secret) | reach night 30 in Insomnia | "Who's counting?" |

Early endings are short (one picture, 60 to 150 words, one ironic last line) and always return you to the start of that night.

## 6. After the first ending
- Night select, ending wall with hints, message log, photo album.
- Finished endings add new bulbs and tricks to the pool.
- **Insomnia** (endless): three hands per night, draft one of three bulbs or tricks, whims stack, best night is saved.

## 7. Presentation
- Hand-inked anime look: dark plum lines, flat two-tone cel shading, black spot shadows, hot pink rim light. Palette: black, plum, hot pink, mint, cream, small gold accents.
- Lumi is a layered painted puppet with warp animation; her mouth is drawn by code because in the story it is drawn on. On night 7 the player's own drawing becomes her mouth for the rest of the game.
- The room lights her: every bulb changes the colour and rim light on her. Unscrewing one is visible at once.
- Sound: she hums instead of speaking. Music has layers that follow tension, light and night. Commit, silence, result: the pause depends only on the risk the player can see, never on the real answer.
- Screen effects have toggles. No information depends on colour or sound alone.

## 8. What we will not do
No explicit or erotic art, no gore, no real-money anything, no hidden cheating by the game (the Blackout never moves after the deal; after each hand you can see what every tell meant), no grind, no unskippable scenes.
