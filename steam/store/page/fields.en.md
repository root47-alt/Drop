# Store page: every other field

For filling in the page of the game on Steam. Go from top to bottom. The two big texts are in `short.en.txt` and `about.en.txt`; everything else is here.

Every number was counted in the game's files on 28 December 2026. What nobody has seen on a real PC or inside Steam yet stands in one place only: **VERIFY BEFORE RELEASE**, at the top of `../CHECKLIST.md`.

Section 5 names other games. It is for you. Never copy it to the page: Valve forbids it and so does good manners.

---

## 1. Name, taglines

**Name:** `MOTH GIRL BLACKOUT`, the same in every language. The one bad card is called the Blackout in English and *el Apagón* in Spanish. The title stays as it is.

**Tagline** (trailer, press kit, profiles):

> Cute with the lights on. Honest in the dark.

**The second one,** when it is about the rules:

> Follow the liar.

Neither may go on a capsule picture. Valve allows only the art, the name and an official subtitle there.

---

## 2. The facts on the page and where they come from

| On the page | Where it comes from |
|---|---|
| 71 lamps, 12 tricks, 8 stickers, 16 house rules, 7 strings, 8 tariffs, 40 deeds, 14 endings | counted in `src/rules/`, one file for each |
| Seven nights, eight sockets, 60 watts on the first night and 120,000 on the seventh | `src/rules/night.ts`. A night has four rounds |
| Six pictures and one Blackout. Four parts of her body, and some of them lie | `src/rules/dealing.ts` and `slips.ts` |
| Every deed brings one thing, and it stays | 30 lamps, 4 tricks and 6 strings. The other 41 lamps, 8 tricks and one string are there from the first run |
| A house rule every night from the third on, you choose between two | on the first tariff. From the second tariff on every night has two, even the very first one |
| One run, 20 to 30 minutes | the plan in `docs/GAME.md`. No person has been timed yet, so it stands in the list VERIFY |
| The next run has new cards and other lamps | `src/table/flow.ts`. Only your very first run and Tonight's string have fixed cards |
| You draw her a new mouth, and she wears it until the week is over | `src/content/visits.ts`, fourth night. It happens once, the first time you get that far. In the collection you can let her keep it on for good |
| Everything she says in her sleep is true | 109 sentences in `src/content/mumbles.ts`, written by that rule |
| Tonight's string: the same cards for everybody, once a day | `src/rules/daily.ts`. The date makes the cards, and only the first try counts |
| Nobody times you | no clock in the rules, every choice waits |
| She is 26 | her ID card in the first scene, `src/content/idcard.ts` |
| All the music was made for this game | `docs/AUDIO.md` |

---

## 3. A line for streamers

> Safe to stream: no nudity, no licensed songs, no timer while you read chat. Chat can draw her mouth. Chat should think first.

Answers if somebody asks:

- **Where do I put my camera?** At the left edge, halfway up, between the paper with the night and the notebook. There is room for a fifth of the width. From the third night on a house rule hangs under that paper and the gap gets smaller, with two rules it is gone. All four corners are in use. What always works: make the picture of the game a little smaller in your streaming program.
- **What will my chat want to do?** Draw her mouth. That comes only once, the first time you reach the fourth night, so do not get there alone before the stream. She wears it until the week is over, also in the last picture. Decide beforehand how you deal with chat's ideas. And when the Blackout comes, let chat vote: "Mine!" or "Yours!" The game itself has no connection to chat.
- **What if I have to stop?** The game saves after every choice. The run waits under "Continue".
- **Can I earn money with my videos?** Yes. The permission is written down in `../launch/press-kit.en.md`.
- **For you:** if you ever publish the soundtrack, tell the distributor to switch Content ID off. Otherwise streamers get claims for music we promised is free.

---

## 4. Tags, heaviest first

Edit Store Page > Basic Info > Tags > Tag Wizard. The first five describe the game to everybody. Some filters read only the first 15. Rare tags count more than common ones when Steam looks for similar games. The demo takes over the tags of the game.

| # | Tag | Why |
|---|---|---|
| 1 | Card Game | What you do. |
| 2 | Roguelite | Runs of seven nights. You lose, you begin again, and what you have earned stays. |
| 3 | Strategy | Count, stop in time, hang the lamps in the right order. |
| 4 | Comedy | The promise. Many of the neighbors are sold as horror, this one is not. |
| 5 | Anime | What people see in the first picture. |
| 6 | Replay Value | Runs, 40 deeds, 8 tariffs, endless nights. |
| 7 | Cute | With the lights on. |
| 8 | Turn-Based | Nothing moves until you do. |
| 9 | Multiple Endings | 14, one at the end of every run. |
| 10 | Roguelike | The same shelf under its older name. Many people search for this word. |
| 11 | Psychological | She lies to your face. Reaches players of darker games without using the word horror. |
| 12 | Resource Management | One jar of dust, four lamps you want. |
| 13 | Supernatural | Moth, 26. Rarer than "Fantasy", so it weighs more. |
| 14 | Dark Humor | Her best friend is a bat who wants to eat her. She never cancels. |
| 15 | Casual | The rules fit into a comic of five pages. |
| 16 | Tabletop | One table, all week. |
| 17 | Stylized | Ink lines, flat color. |
| 18 | 2D | True, and a useful filter. |
| 19 | Atmospheric | One room at 3 AM, lit by whatever you hang up. |
| 20 | Singleplayer | Common, so it stays last. |

In reserve, if Valve or you throw one out: **Choices Matter** (how you play decides which picture a run ends in) and **Procedural Generation** (cards, lamps and house rules come in another order every time).

---

## 5. The neighbors (for you, not for the page)

Read from their public store pages on 28 December 2026. "Shared" = how many of their 20 tags are on our list. "Letters" = the length of their short description. Ours has 277.

| Game | Their heaviest tags | Shared | Letters |
|---|---|---|---|
| Demon Bluff | Strategy, Social Deduction, Card Game, Roguelike, Puzzle | 11 | 219 |
| Balatro | Card Game, Roguelike, Roguelike Deckbuilder, Deckbuilding, Singleplayer | 9 | 187 |
| CloverPit | Gambling, Roguelike, Roguelite, Psychological Horror, Strategy | 8 | 91 |
| Luck be a Landlord | Roguelike Deckbuilder, Deckbuilding, Roguelite, Strategy, Procedural Generation | 7 | 196 |
| Nubby's Number Factory | Roguelike, Strategy, Surreal, Arcade, Singleplayer | 7 | 221 |
| Needy Streamer Overload | Psychological Horror, Anime, Visual Novel, Sexual Content, Cute | 7 | 201 |
| Drunken Goddess Reflux | Gambling, Anime, Demons, Multiple Endings, Indie | 7 | 255 |
| Buckshot Roulette | Multiplayer, Gambling, Dark, Horror, First-Person | 5 | 111 |

What they cost and from which age they are, for the price (`../forms/prices.en.md`) and the ratings (`../forms/content-survey.en.md`):

| Game | Full price | Brazil | Germany |
|---|---|---|---|
| Demon Bluff | not out yet | 10 | 6 |
| Balatro | $14.99 | L | 0 |
| CloverPit | $9.99 | 14 | 16 |
| Luck be a Landlord | $9.99 | L | 6 |
| Nubby's Number Factory | $4.99 | 10 | 12 |
| Needy Streamer Overload | $15.99 | 14 | 16 |
| Drunken Goddess Reflux | $4.99 | 12 | 16 |
| Buckshot Roulette | $2.99 | 14 | 16 |

What that says: the shelf is the card roguelites, and most of our list is theirs. The other half, Anime, Cute and Comedy, is what makes somebody stop there. Nobody else in this row has a liar with a face.

**Left out on purpose**

- **Deckbuilding, Roguelike Deckbuilder.** Four of these eight have one or both, and people will expect them. But there is no deck to build: the twelve pictures stay the same twelve, and what grows is the string of eight lamps. If somebody asks: "You build a string of lamps, not a deck." Players may add the tag after the release. Leave it then, games without a single card carry it too.
- **Gambling.** Tempting, five of these eight have it. But nobody bets money here, and the content survey says so. Page and survey have to agree.
- **Psychological Horror, Horror.** We have uneasy minutes and no horror. People who come for horror would leave bad reviews, and they would be right.
- **Hand-drawn.** The pictures were made with AI tools and the page says so a few lines further down. This tag would be a lie. The same goes for the word in any text.
- **Card Battler.** Nobody has hit points. She falls asleep.
- **Visual Novel, Story Rich.** Seven scenes of half a minute. The cards are the game.
- **Social Deduction.** People expect other players.
- **Sexual Content, Nudity.** Untrue.
- **Dating Sim, Romance.** She flirts, mostly with the lamps. There are no dates and no routes.
- **Female Protagonist.** You play yourself. Lumi would like to be the protagonist.

Players can add tags after the release. A wrong one can be removed on the page: "+" next to the tags, then the flag.

**Words that stay off the page, the posts and the press kit:** the names of other games (also "Old Maid", the old card game that this one comes from), everything about drinking (she gets dizzy on light), "hand-drawn" and "handmade", promises (updates, languages, consoles), and praise that nobody has said.

---

## 6. Genre

Primary: **Strategy**. Also: **Casual**, **Indie**. Two of the neighbors use the same three. Not "Adventure": the story is the smallest part here.

---

## 7. Supported features

Tick only what works in the build you upload. Reviewers test every tick.

- [ ] **Single-player:** yes.
- [ ] **Steam Achievements:** yes, once all 54 exist in Steamworks with name, text and picture in both languages and one has popped up in a real Steam.
- [ ] **Steam Cloud:** only after a save has moved from one computer to another.
- [ ] **Controller:** "Full" only if the whole game works through Steam without a mouse: cards, Watt's counter, her mouth, quitting. Works partly: "Partial". Not tested: leave it empty. This is the feature most likely to fail.
- **Family Sharing:** Steam adds it by itself.
- **Leave empty:** trading cards (new games cannot have them yet), leaderboards (Tonight's string has none), Workshop, Remote Play Together, "captions available" (nobody speaks), HDR, VR.

---

## 8. Languages

| Language | Interface | Full audio | Subtitles |
|---|---|---|---|
| English | yes | no | no |
| Spanish - Latin America | yes | no | no |

- Nobody speaks, so there is nothing to subtitle. Many text games tick "Subtitles" as well. If a reviewer asks for it, tick it.
- Do **not** tick "Spanish - Spain" in this table. It is a separate entry, and the text says *tú, cobija, clóset* and *foco*.
- The **texts of the page** are another matter: paste the Spanish ones under "Spanish - Latin America" and again under "Spanish - Spain". In November 2026 about 4.7% of Steam users had the Spanish of Spain and 0.9% the Latin American one. We assume that many of the first group live in Latin America. Valve does not say.
- For the same reason the game itself starts in Spanish for both settings (Steam calls them `latam` and `spanish`).
- For each new language: a row here, both big texts, the pictures with words, and all 54 achievements. An unfinished language stays off the list, and out of the game's own menu.

---

## 9. Accessibility wizard (optional, two minutes, searchable)

Yes, after a look at the final build:
- Custom Volume Controls (music, sounds, her voice and the room have a slider each)
- Camera Comfort (the shaking can be switched off; another switch turns the flashes down)
- Playable without Quick Time Events
- Playable at Your Own Pace
- Mouse Only Option
- Keyboard Only Option (where you draw, ready-made mouths can be picked with the arrows)

Maybe:
- Color Alternatives. No color stands alone: a lie is a wave and a truth a black card, and every lamp that tempts a part of her has a little sign with that part on it. Look at the table through a color-blind filter first.
- Stereo Sound. The lamps ring from left to right. Listen with headphones first.
- Touch Only Option, after a whole run on a touch screen.

No: Adjustable Difficulty (the tariffs only make it harder, and they have to be won), Save Anytime (Valve means saving by hand as well; ours saves by itself after every choice), Adjustable Text Size, Narrated Game Menus, Captions, Playable without Vision.

---

## 10. The three pictures inside "About this game"

Description tab > Upload Custom Image. 1170 pixels wide, under 5 MB each and 15 MB together, loops at most 12 seconds. The line `[img]{STEAM_APP_IMAGE}/extras/…[/img]` in the text marks the place. That code is known from other pages and not described in Valve's documents: if the preview shows it as text, delete the line and insert the uploaded picture there with the button. If you upload a loop instead of a still, its name ends differently (`.gif`, `.webm`, `.mp4`): change the ending in both texts too.

**BUILD** They come out of the running game, cut so that no word is in them. Then one file serves both languages.

**01_point** (a still, or a loop of 6 seconds)
Her face, her fan of dark cards and her hands. Two paper tags hang on two of the cards, one from her eyes, one from her wings. The pointer goes to the card of the liar.
Alt text: *Lumi, a woman with moth wings and pink feathery antennae, holds a fan of dark cards. Paper tags hang on two of them. She smiles too much.*

**02_lights** (a loop of 6 seconds)
The switch goes down. The lamps on the string flare one after the other, the number under her hands grows to six digits, and she covers her eyes.
Alt text: *Eight lamps on a string flare up one after the other. A yellow number grows on the table, and Lumi covers her eyes with both hands.*

**03_mouth** (a loop of 6 seconds, the best one of the three)
Her face, very close, eyes shut, no mouth. The tip of a black lipstick draws a crooked line. One eye opens a little to check.
Alt text: *Close-up of Lumi with her eyes shut. Somebody is drawing a crooked mouth on her face with a black lipstick. One of her eyes peeks.*
