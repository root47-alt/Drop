# From here to release day

The whole way from today until the game is out, step by step. Start at step 1 and go down.

You have never done this. That is fine. It is mostly forms, waiting, and pressing green buttons in the right order.

**Right now:** step 1, half an hour on the phone. **On Monday 4 January:** step 2. The rest can wait.

[Go straight to the steps](#the-way-in-fifteen-steps). Spanish version: [`CHECKLIST.es.md`](CHECKLIST.es.md). Rules checked on Valve's pages on 26 December 2026.

---

## VERIFY BEFORE RELEASE

For whoever builds the game. Our texts promise these things, and nobody has seen them yet where it counts: in the finished program, on a real Windows computer, inside Steam. State: 28 December 2026.

If one of them turns out wrong, change the texts too. Which ones: [`README.md`](README.md#if-something-changes-in-the-game), "If something changes in the game".

### Before the page goes public (step 6)

- [ ] **One version.** The game without the old story week is still on a branch of its own, `build/clean`. Everything that goes to Steam comes from there. Then count again what the page says: [`page/fields.en.md`](page/fields.en.md#2-the-facts-on-the-page-and-where-they-come-from), section 2.
- [ ] **"One run takes 20 to 30 minutes."** An estimate. Step 3 measures it.
- [ ] **Pictures.** Eight screenshots, the trailer and the three pictures in the page text. They show the version that will be uploaded.
- [ ] **Preview.** The three pictures appear in it. The code `{STEAM_APP_IMAGE}` in the text is not in Valve's documents.
- [ ] **System requirements.** The numbers in brackets are guesses. How to measure them: [`forms/system-requirements.en.md`](forms/system-requirements.en.md#measure-this-before-the-numbers-go-public), last section.

### Before the first upload (step 7, Tue 9 March)

- [ ] **Names.** Studio, folder of the saves and AppID are placeholders in `electron/config.cjs`, and its copyright still says 2026, our papers say 2027. The studio name has a second place in `src/content/credits.ts`.
- [ ] **Two languages.** The menu still offers Portuguese, Chinese and Japanese, and only about 280 of 2,160 texts are translated. A player whose Steam speaks one of these gets it without asking. They have to go.
- [ ] **54 achievements.** The program knows 14 so far, the endings. The 40 deeds are missing.

### Before the demo is handed in (step 8, Tue 13 April)

- [ ] **The demo itself.** Today `npm run build:demo` still makes the whole game. What it has to be: step 8a.
- [ ] **Its files** hold no scene, no line, no picture and no ending from after the fourth night.
- [ ] **What moves along.** Play the demo to the end, then start the full game on the same computer, both installed from Steam. The mouth is there, and everything that was unlocked. On another computer nothing moves, and our texts say so.
- [ ] **How long it takes.** Time three people who have never seen it. The number is still missing in [`launch/mails.en.md`](launch/mails.en.md#1-to-a-small-streamer), number 1.

### Before the game is handed in (step 11, Tue 8 June)

- [ ] **It starts from Steam** on a real Windows 10 and a real Windows 11 that never had it, also with Smart App Control switched on. If Steam is in Spanish, the game is too.
- [ ] **Achievements** pop up in Steam, each with its own picture.
- [ ] **Cloud:** a run moves from one computer to another. **Controller:** a whole night without a mouse, quitting included. What does not work gets no tick on the page.
- [ ] **Flashes and shaking,** both switched off: seven scenes, the power cut, eight lamps at once. Two things do not obey the switch yet: one flicker in the scene of the third night (`flicker` in `src/scenes/stagehand.ts`), and the flash of the camera after her mouth has been drawn (`src/scenes/souvenir.ts`).
- [ ] **At most three flashes in a second** for the whole picture. The content survey promises it, and so far only the code was read. Film a jackpot and a power cut, then count.
- [ ] **Accessibility.** Every tick from [`page/fields.en.md`](page/fields.en.md#9-accessibility-wizard-optional-two-minutes-searchable), section 9, tried by hand.
- [ ] **Notes for the reviewer.** Do once what they say: start, quit, first achievement, first ending. The way into the late nights, `--all-nights`, is not built yet.
- [ ] **Content survey.** The lines it quotes are still in the game.
- [ ] **Keys.** F11, Alt+F4, Esc, H and `--safe-graphics` do what the notes for the reviewer say. In Steam, F12 takes a picture.
- [ ] **Offline.** Ten minutes with the Wi-Fi off.
- [ ] **Privacy.** The folders and `game.log` hold what [`forms/privacy.en.txt`](forms/privacy.en.txt) says.
- [ ] **Devlogs.** If the rules changed, try their numbers again: [`launch/devlogs.en.md`](launch/devlogs.en.md#if-the-rules-change), last section.

### What nobody can look up from outside

- The exact wording of the survey, the controller questions and the tax form. You see them after the login.
- A minimum age for partners, and a second fee for the demo. Valve's pages name neither.
- How long sign-ups take in January. The rule is 15 to 30 days. In November it was more.
- The final age ratings. The survey works them out.
- How far pictures and music from AI tools are protected by copyright. It differs by country.

---

## The way in fifteen steps

| Step | What | When, plan B |
|---|---|---|
| 1 | Before you pay | this week |
| 2 | Sign up and pay | Mon 4 January |
| 3 | Valve checks you | until about Wed 3 February |
| 4 | Create the game | the day they are done |
| 5 | Fill in the store page | one evening after that |
| 6 | First review: the page | public by about Tue 23 February |
| 7 | Upload the game | by Tue 9 March |
| 8 | The demo | hand in Tue 13 April, public Tue 4 May |
| 9 | Next Fest | register by Fri 23 April, runs 14 to 21 June |
| 10 | Price | Tue 1 June |
| 11 | Second review: the game | Tue 8 June |
| 12 | The last 60 days | from Fri 14 May |
| 13 | Release day | Tue 13 July |
| 14 | The first week | 13 to 20 July |
| 15 | Later | from Tue 27 July |

Steps 8 to 12 overlap. The [calendar](#calendar-plan-b) further down puts every day in order.

### The marks

- **YOU** · Only you can do it: your name, your signature, your face, your money, your login.
- **COPY** · The text is ready in this folder. Copy, paste, done.
- **BUILD** · A job for whoever builds the game. You only have to know that it exists.
- **WAIT** · Valve is working. Do something else meanwhile.
- No mark: a small thing, also for you.
- (PC) · Needs a computer. Everything else works on a phone.

**The boxes.** GitHub shows them here, but you cannot tap them. If you want to tick, open a new issue in the project and paste this whole text into it. There the boxes work. The links to the files work only here.

---

## Which plan?

| | Plan A, the earliest sensible date | Plan B, recommended |
|---|---|---|
| Release | Tue 20 April 2027 | **Tue 13 July 2027** |
| Next Fest | gone for good | yes, 14 to 21 June |
| Time to collect wishlists | about 8 to 12 weeks | about 5 months |
| Summer Sale | yes | no |

**Take plan B.** Next Fest is a free stage in front of everybody who likes demos. A game may stand on it once in its life, and only before its release. A game that nobody knows yet needs exactly that.

You can change your mind until **Friday 19 February**. On that day plan A would have to show its date on the page.

A release in late February or March would be allowed. It would be a release in an empty room.

---

## Step 1. Before you pay

*30 minutes, on the phone, this week*

### 1a. Your account and your names

- [ ] **YOU** Pick the Steam account that will own the game. The one that pays the fee is the owner. Your normal account is fine. Look at its profile first: its name and picture will stand under every news post about the game.
- [ ] **YOU** Install the Steam app on your phone and switch on Steam Guard, the login with a code from the phone. Once the game is out, Steam asks there before a new version goes live. After a new mail address or phone number that is blocked for three days, so do it now.
- [ ] **YOU** Decide on a studio name. Players will see it. Search for it on Steam first. It does not have to be your own name, and you do not need a company.
- [ ] **YOU** Open a new mailbox for players. The address becomes public. **COPY** The automatic answer: [`forms/legal.en.md`](forms/legal.en.md#1-support-contact), section 1.
- [ ] **YOU** Check that the title is free: [`forms/legal.en.md`](forms/legal.en.md#6-the-name), section 6. After the first review the name is fixed.

### 1b. Your papers

- [ ] **YOU** Put these on the table: ID card or passport, your tax number, and from the bank the account number, the SWIFT code and the address. The account must be in your own legal name.
- [ ] **YOU** Ask your bank whether this account can receive US dollars from abroad, and what that costs. Outside the USA Valve pays no other way.
- [ ] Under 18? Valve's pages name no minimum age. Ask Steam Support first, or let a parent own the account and sign.

Valve does no business with people in Cuba, Iran, North Korea and Crimea.

**Your ID, your tax number and your bank details go into Valve's forms and nowhere else.** Not into a chat, not into this folder, not to people who help with the game. The real address is `partner.steamgames.com`.

---

## Step 2. Sign up

*One to two hours in one go (PC). Plan: Mon 4 January 2027*

### 2a. Name, contracts, fee

- [ ] **YOU** Open [partner.steamgames.com/steamdirect](https://partner.steamgames.com/steamdirect) and log in with the account from step 1.
- [ ] **YOU** Company name: your legal first and last name, the same as at the bank. No studio name, no nickname, no accents: á becomes a, ñ becomes n. Company form: `Sole Proprietorship`.
- [ ] **YOU** Read and sign the two agreements: one about keeping secrets (Non Disclosure Agreement), one about selling on Steam (Steam Distribution Agreement).
- [ ] **YOU** Pay the fee of 100 dollars. Money in your Steam Wallet does not work here. In some countries tax is added. There is no refund, but the fee comes back with a payment once the game has taken in 1,000 dollars.
- [ ] Write down the day you paid: `__________`. The game can come out 21 days later at the earliest. Old guides say 30.

### 2b. Bank, tax, face

- [ ] **YOU** Bank details, in the same name.
- [ ] **YOU** Tax questions, 5 to 10 minutes. You cannot stop halfway. The page is run by another company for Valve and calls itself TaxIdentity. That is correct as long as you came there through the link in Steamworks. Outside the USA it leads to the form W-8BEN.
- [ ] **YOU** There, type in the tax number of your own country straight away. If it comes later, Valve does not give back what was held back until then. What to expect: [`forms/prices.en.md`](forms/prices.en.md#tax-in-the-usa), "Tax in the USA".
- [ ] **YOU** Show who you are. If they want a photo of you holding your ID: whole face, no hat, no glasses unless they are in the ID picture, all four corners of the card visible, letters readable, JPEG.

---

## Step 3. Valve checks you

*15 to 30 days*

- [ ] **WAIT**
- [ ] **YOU** Look into your mailbox every day, spam too. If they ask for a document, answer the same day. The clock stands still until you do.

In November 2026 Valve wrote that sign-ups take longer than usual, in December that it is getting better. Plan with 30 days. As long as bank and tax data are not accepted, no game can come out.

### 3a. What you do meanwhile

- [ ] **YOU** (PC) Start the game on a real Windows computer. Nobody has done that yet (28 December). You can do it without Steam and without an AppID: [`steam/README.md`](../README.md#the-first-hour-on-a-real-windows-computer), "The first hour on a real Windows computer". No other hour of this whole way is worth as much.
- [ ] **YOU** Play three runs in English and three in Spanish. Write down everything that bothers you. Then tick the four boxes in [`forms/ai-notes.en.md`](forms/ai-notes.en.md#one-more-sentence-as-soon-as-it-is-true).
- [ ] **YOU** Let two people play who have never seen it. Say nothing, only watch. Write down how long one run takes and after how many they stop. The page says 20 to 30 minutes, and the price counts on people who play again.
- [ ] **YOU** Choose one of the three short descriptions: [`page/short-variants.md`](page/short-variants.md). The first one is already in the files.
- [ ] **YOU** Make a list of 50 small streamers who play odd card games. Name, language, address. The mail comes in May.

### 3b. What is being built meanwhile

- [x] **BUILD** Cover, library pictures, icons, the name as a picture. Finished.
- [x] **BUILD** Pictures for the 54 achievements. Finished.
- [ ] **BUILD** Eight screenshots, the trailer, the three pictures for the page text.
- [ ] **BUILD** The demo.
- [ ] **BUILD** The rest of the list at the top, "VERIFY BEFORE RELEASE".

---

## Step 4. Create the game

*15 minutes, as soon as Valve lets you in*

- [ ] **YOU** On the Steamworks dashboard: "Create new app". The game gets a number, the AppID. Write it down: `__________`. It is not secret. Pass it on to whoever builds the game.
- [ ] **YOU** Under Users & Permissions, for your own account: switch on "Receive Steamworks Communication" and confirm the mail. The invitation to Next Fest comes that way.
- [ ] **YOU** Make a second Steam account just for uploads ([`steam/README.md`](../README.md#step-6-an-account-only-for-uploading), step 6). Under Users & Permissions invite its mail address, accept over there, and approve it here within 7 days. It gets two rights: "Edit App Metadata" and "Publish App Changes To Steam". So the upload never touches your bank details.

From this day on, count three weeks. Then you can ask for keys for streamers.

---

## Step 5. Fill in the store page

*One evening (PC). On the page of the game in Steamworks: "Edit Store Page"*

### 5a. The words

English first, Steam wants it in every field.

- [ ] **COPY** Name, developer, publisher, support contact, legal lines: [`forms/legal.en.md`](forms/legal.en.md)
- [ ] **COPY** Genre, features, languages, tags, accessibility: [`page/fields.en.md`](page/fields.en.md). Achievements, cloud and controller stay empty until step 7 has proved them.
- [ ] **COPY** Short description: [`page/short.en.txt`](page/short.en.txt)
- [ ] **COPY** About this game: [`page/about.en.txt`](page/about.en.txt). Steam opens a visual editor here. Switch to the old BBCode editor **before** you paste. Otherwise everybody can read brackets like `[h2]` on your page.
- [ ] **COPY** Switch the language of the text boxes to **Spanish - Latin America** and paste [`page/short.es.txt`](page/short.es.txt) and [`page/about.es.txt`](page/about.es.txt).
- [ ] **COPY** Do the same once more for **Spanish - Spain**, with the same texts. We assume that many players in Latin America have that setting. This is only the page: in the language table you tick Latin America.

### 5b. Pictures and questions

- [ ] Cover, library pictures, icons. Which file goes into which box: [`art/pictures/README.md`](art/pictures/README.md)
- [ ] Eight screenshots, in English and Spanish: [`art/screenshots.en.md`](art/screenshots.en.md)
- [ ] The three pictures inside the page text: [`page/fields.en.md`](page/fields.en.md#10-the-three-pictures-inside-about-this-game), section 10
- [ ] Trailer, if it is ready. The page may go up without one. The second review and Next Fest need it.
- [ ] **COPY** System requirements: [`forms/system-requirements.en.md`](forms/system-requirements.en.md)
- [ ] **COPY** Content survey: [`forms/content-survey.en.md`](forms/content-survey.en.md)
- [ ] **COPY** AI text: [`forms/ai.en.txt`](forms/ai.en.txt) and [`forms/ai.es.txt`](forms/ai.es.txt)

### 5c. The date, then publish

- [ ] Back on the page of the game, right side, "Specified release date". Inside Steamworks: 13 July 2027. What players see: "Q3 2027".
- [ ] No text in [SQUARE BRACKETS] left anywhere.
- [ ] Press **Save** on every tab. Then open the tab **Publish**, press **Prepare for Publishing** and follow the buttons to the end. What is only saved never reaches the store.

---

## Step 6. First review: the page

*3 to 5 working days*

- [ ] Open the preview ("Preview changes in store", top right) and read the whole page aloud, once per language.
- [ ] On the page of the game press **Mark as ready for review**, at least 7 working days before you want the page up.
- [ ] **WAIT**
- [ ] Something is missing? They write what. Fix it, press again.
- [ ] **YOU** Approved: press the green button **Post as Coming Soon**. The page does not go up by itself.
- [ ] Look at it in a private browser window. Ask a friend to put it on the wishlist.
- [ ] **COPY** Post the first devlog, [`launch/devlogs.en.md`](launch/devlogs.en.md#devlog-1), and number 1 from [`launch/posts.en.md`](launch/posts.en.md).
- [ ] With the page a forum opens. Look in once a week.

The page has to be public for two weeks at the very least. In plan B it will be about five months. Later changes need no new review: Save, Publish, done.

---

## Step 7. Upload the game

*One afternoon the first time, ten minutes later on (PC with Windows). Plan: by Tue 9 March*

The technical guide, [`steam/README.md`](../README.md), has every box and every value for this step. The numbers in brackets are its steps.

### 7a. Once

- [ ] **YOU** Studio name and AppID go into one file, `electron/config.cjs` (1). It also names the folder with the saves. After the release that folder name must never change again. The studio name goes into the credits of the game as well, `src/content/credits.ts`.
- [ ] The launch option is `MothGirlBlackout.exe`, and **Visual C++** gets a tick (2). Without the tick there are no achievements on a fresh Windows.
- [ ] One depot, that is the box with the game's files, for both languages (3). It has to be in the store package **and** in "Developer Comp" (4). Forgetting one is the classic reason why Steam installs nothing.
- [ ] Press **Publish** in Steamworks (5). Without that, Steam says "invalid app config".

### 7b. Send it and play it

- [ ] **BUILD** GitHub makes the package to upload (7). You can start that on the phone.
- [ ] **YOU** Log in with the upload account and start the upload with `upload.bat` (8).
- [ ] **YOU** SteamPipe > Builds: put the new build on the branch `default`, the one every player gets (9).
- [ ] **YOU** On a computer that never had the game: install from Steam, press the green Play button, play for five minutes (10). Steam checks that somebody did this during the last 7 days or since the last upload.

### 7c. What the page may promise

- [ ] **BUILD** All 54 achievements are in the program, and the tables for Steam are written (28 December: 14).
- [ ] **YOU** Put them into Steam: names in both languages, two finished pictures for each, reached and not reached (11). One has popped up for real.
- [ ] Cloud: play on one computer, go on playing on another (12).
- [ ] Controller: a whole night without touching the mouse, quitting included (13).
- [ ] What worked gets its tick on the store page now. Save, Publish. What nobody tried gets none.
- [ ] **YOU** Everything in the guide's list "The first hour on a real Windows computer", now with Steam.

---

## Step 8. The demo

*Hand in Tue 13 April, public Tue 4 May*

### 8a. What it is

- [ ] **BUILD** The demo is finished. It was not on 28 December. This is what it has to be:

The first four nights of a run, as often as you like, with the lamps that are there from the start. The fourth night begins with the scene in which you draw her a new mouth. When that night is over, the demo ends, and she keeps the mouth.

The mouth and everything you unlocked move into the full game, on the same computer. Not in the demo: achievements, Tonight's string, endless nights. Nobody has measured yet how long it takes.

### 8b. Hand it in

- [ ] **YOU** Page of the game in Steamworks > "All associated packages, DLC, demos and tools" > **Add Demo**. It is a small app of its own: own number, own upload, own review.
- [ ] **YOU** (PC) Give the demo its number and send it: [`steam/README.md`](../README.md#the-free-demo), "The free demo".
- [ ] **COPY** Content survey and AI text again. Same answers.
- [ ] **YOU** Tue 13 April: hand it in. The demo has two lists, one for its pictures and texts, one for the build. Both go to review, even though a store page of its own is not needed.
- [ ] **YOU** Put the press kit online, [`launch/press-kit.en.md`](launch/press-kit.en.md) with the pictures, as a page or as a shared folder. The mails link to it.

### 8c. The day it comes out, Tue 4 May

- [ ] **YOU** Press **Release Demo**. Then go to the main game: Edit Store Page > Special Settings > Associated Demos. The demo has to stand there. If it does not, type in its number. Choose the big green box.
- [ ] **YOU** Save and **Publish** the page of the main game once more. Without that, nobody sees a download button.
- [ ] **YOU** Open a thread in the forum of the main game ("Which mouth did you draw?") and pin it.
- [ ] **COPY** The mail to streamers, [`launch/mails.en.md`](launch/mails.en.md#1-to-a-small-streamer), the second devlog, [`launch/devlogs.en.md`](launch/devlogs.en.md#devlog-2), and number 7 from [`launch/posts.en.md`](launch/posts.en.md). The demo needs no key.
- [ ] **YOU** Until Tue 18 May you can send **one** message to everybody with the game on the wishlist. The button is on the demo's page in Steamworks. Press it when the demo has run for a few days without crashing.

---

## Step 9. Next Fest

*14 to 21 June 2027*

- [ ] **YOU** Register on the page of the game in Steamworks, by Fri 23 April. It closes on **Sun 25 April 2027, 23:59 Pacific**. Choose one or two categories.
- [ ] By then the page needs a public trailer. Valve picks games for its own video from those. If they write to you, answer within two weeks.
- [ ] About Mon 10 May Valve shows how the fest will be sorted ("Developer Preview"). Is the game in the wrong corner? Correct its tags.
- [ ] Only if our demo is late: hand it in by Mon 10 May for the press, by Mon 24 May at the very latest. Make it public 30 minutes before the start, Mon 14 June, 10:00 Pacific.
- [ ] That week: read comments every day and repair crashes first. **COPY** Number 9 from [`launch/posts.en.md`](launch/posts.en.md).
- [ ] Demo not good? Until Wed 2 June you can take the tick away on the registration page and go in October. A game gets one Next Fest only.

---

## Step 10. Price

*20 minutes, then 1 to 2 working days*

- [ ] **COPY** Numbers and reasons: [`forms/prices.en.md`](forms/prices.en.md). Short: 4.99 dollars, seven currencies lowered by hand.
- [ ] **YOU** Submit the price, by Tue 1 June. Without an approved and published price the list for the second review does not turn green.
- [ ] **WAIT**
- [ ] Press **Publish** for the price too.
- [ ] **YOU** Launch discount: 10%, 14 days, right below the release date. It can only be set **before** the release.

---

## Step 11. Second review: the game

*3 to 5 working days, up to 12 in November 2026*

- [ ] **BUILD** The list at the top, "VERIFY BEFORE RELEASE", is done.
- [ ] The list on the right side of the Steamworks page is completely green: build, price, trailer, achievements, five minutes played.
- [ ] **COPY** Notes for the reviewer: [`forms/reviewer-notes.en.txt`](forms/reviewer-notes.en.txt)
- [ ] **YOU** Press **Mark as ready for review** on Tue 8 June. The latest day is Wed 16 June. Fri 18 June and Mon 5 July are holidays in the USA.
- [ ] **WAIT**
- [ ] Refused? Read, repair, hand in again. You stand in the queue again. That is why it is five weeks.
- [ ] You may keep updating the game after the approval. Small repairs only: nobody checks them for you.

---

## Step 12. The last 60 days

- [ ] Fri 14 May: under "Specified release date" switch from "Q3 2027" to the exact date, 13 July 2027. With 60 days or more the game can appear in Steam's personal calendar. Write it into the press kit too: until this day our texts only say "July".
- [ ] **YOU** Mid June: "Request Steam Product Keys", about 50 of the kind "Release State Override", for people who may play before the release. Only the account that asked can download them. **COPY** [`launch/mails.en.md`](launch/mails.en.md), numbers 2 and 3.
- [ ] **COPY** Mid June: Curator Connect. Up to 100 Steam curators get the game, without keys. [`launch/mails.en.md`](launch/mails.en.md#4-for-steam-curators), number 4.
- [ ] Tue 29 June: from now on the date stands. A delay of more than 24 hours throws the game out of the calendar. **COPY** Third devlog: [`launch/devlogs.en.md`](launch/devlogs.en.md#devlog-3)
- [ ] Is the launch discount set?
- [ ] In the last three days do not touch the trailers. While one is being converted, the game cannot come out.
- [ ] **COPY** Prepare the announcement as a draft: [`launch/announcement.en.txt`](launch/announcement.en.txt)

---

## Step 13. Release day

*Tuesday 13 July 2027, 10:00 Pacific*

That is 11:00 in Mexico City, Guatemala and San José, 12:00 in Bogotá, Lima, Quito and Panama, 13:00 in Santiago, Caracas, La Paz and New York, 14:00 in Buenos Aires, Montevideo and São Paulo, 19:00 in Madrid.

A Tuesday during the office hours of Steam, so that somebody is there if a button does not work.

- [ ] One hour before: price, discount, final build on `default`, phone charged.
- [ ] **YOU** Press **Release App**, then **Publish Now**, then **Release Now**. Nobody does it for you, also not at midnight.
- [ ] Ten minutes later: look at the page in a private window. Ask a friend to buy it and to tell you if it starts.
- [ ] Steam mails everybody who has the game on the wishlist. You do nothing for that.
- [ ] **COPY** Publish the announcement, and number 10 from [`launch/posts.en.md`](launch/posts.en.md).
- [ ] Stay two hours for questions.

---

## Step 14. The first week

- [ ] Every morning: forum, mailbox, reviews. In this order: does not start, loses progress, everything else.
- [ ] Put the repairs into one or two updates, not into ten. After each one write two lines about it.
- [ ] Never argue with a review. If somebody reports a bug in one, you may answer once: "Repaired today, thank you."
- [ ] Some refunds are normal, also from people who liked it.
- [ ] Do not ask for reviews inside the game and do not trade anything for them. Valve forbids both.
- [ ] Mails that ask for free keys "for my 2 million followers": most are resellers. Offer the demo.
- [ ] Take one day off.

---

## Step 15. Later

- [ ] Tue 27 July: the launch discount ends by itself.
- [ ] End of August: the first money, if at least 100 dollars are waiting. It counts as income where you live. Spend twenty minutes with an accountant before that.
- [ ] From Thu 26 August: the next discount of your own is possible. 20% or more sends a mail to the wishlists.
- [ ] First big sale: autumn 2027, not dated yet.
- [ ] If you ever make a real update (new lamps, another language), it can use one of five "Update Visibility Rounds". Do not waste them on repairs.
- [ ] Middle of March 2028: if you live outside the USA, Valve sends you the form 1042-S. It says what was earned and held back in the USA. The accountant wants it.

---

## Calendar, plan B

Counted backwards from the release, written forwards.

| Day | What |
|---|---|
| this week | Step 1 |
| **Mon 4 January 2027** | **Sign up and pay** |
| Tue 19 January to Wed 3 February | Valve is done with your papers |
| Mon 25 January | 21 days after the payment are over |
| about Thu 28 January to Tue 23 February | The page goes public. First devlog |
| Fri 19 February | Last day to switch to plan A |
| Tue 9 March | First upload of the game is done |
| Tue 13 April | Hand in the demo |
| Fri 23 April | Registered for Next Fest. It closes on Sun 25 April |
| Mon 3 May | Valve collects trailers |
| **Tue 4 May** | **Our demo goes public.** Mails, second devlog |
| Mon 10 May | Last day for a demo that the press should see |
| Fri 14 May | Exact date public, 60 days before the release |
| Mon 24 May | Last day to hand in any demo |
| Tue 1 June | Submit the price |
| Thu 3 June | Press can look at the demos |
| **Tue 8 June** | **Hand in the final game,** five weeks before the release |
| Mon 14 to Mon 21 June | Next Fest. Mail to press, keys, curators |
| Wed 16 June | Last sensible day to hand in the game |
| Thu 24 June to Thu 8 July | Summer Sale, without us. It ends five days before our release |
| Tue 29 June | The date cannot move any more. Third devlog |
| **Tue 13 July 2027** | **Release, 10:00 Pacific** |
| Tue 27 July | The launch discount ends |

If you start a week later, only the lines up to the first upload move. Everything from 13 April on stays, as long as the page is public by the end of March.

## Calendar, plan A

| Day | What |
|---|---|
| **Mon 4 January 2027** | **Sign up and pay** |
| about Thu 28 January to Tue 23 February | The page goes public |
| Fri 19 February | Exact date public, 60 days before the release |
| Tue 2 March | First upload of the game is done |
| Tue 9 March | Submit the price |
| **Tue 16 March** | **Hand in the final game** |
| Fri 26 March | Last sensible day to hand in the game |
| Tue 6 April | The date cannot move any more |
| **Tue 20 April 2027** | **Release, 10:00 Pacific** |
| Tue 4 May | The launch discount ends |
| from Thu 24 June | Summer Sale, with a discount if you like |

The weak point: if the page is not public on 19 February, the date has to move. Rule: day of the page plus 60 days, then the next Tuesday. And the demo comes out with nobody watching.

---

## What it costs

| What | Dollars |
|---|---|
| Fee for the game | 100, comes back after 1,000 taken in |
| Cover picture | 0, it is finished |
| Trailer | 0, it is made from the game |
| Signature for Windows | open, see below |
| Music, fonts, tools | 0 |

Only if you want a person to paint the cover once more: that costs money and some weeks. We have asked nobody yet, so get two or three offers. What to send them: [`art/capsule-brief.en.md`](art/capsule-brief.en.md).

**Signature for Windows.** Windows 11 can stop programs that have none, even when they come from Steam. Steam does not ask for a signature. The cheap offer from Microsoft (from 10 dollars a month) takes private persons only in the USA and Canada; other providers have to be compared. **BUILD** This has to be tried on a real Windows 11 before anybody pays.

## What can go wrong

| What | Then |
|---|---|
| Valve needs more than 30 days | Plan B has weeks of room. Keep working on the demo |
| The page is refused | Repair, hand in again. Costs a week |
| The game review takes 12 working days | That is what the five weeks are for |
| The demo is not ready | October instead of June. The release moves behind it |
| Few wishlists | Normal for a first game. Games that earned between 10,000 and 249,000 dollars got about 80 to 440 when their page went up and had about 8,000 on release day. Release anyway |
| You lose the fun | Leave the page up, take a month. A date that is not public yet can move as often as you like |

## If a button is called something else by now

Valve's own pages, in English. They open without a login.

- Signing up: [partner.steamgames.com/doc/gettingstarted/onboarding](https://partner.steamgames.com/doc/gettingstarted/onboarding)
- Editing the page: [partner.steamgames.com/doc/store/page](https://partner.steamgames.com/doc/store/page)
- Both reviews: [partner.steamgames.com/doc/store/review_process](https://partner.steamgames.com/doc/store/review_process)
- Coming Soon: [partner.steamgames.com/doc/store/coming_soon](https://partner.steamgames.com/doc/store/coming_soon)
- Demo: [partner.steamgames.com/doc/store/application/demos](https://partner.steamgames.com/doc/store/application/demos)
- Next Fest: [partner.steamgames.com/doc/marketing/upcoming_events/nextfest/june_2027](https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest/june_2027)
- Price: [partner.steamgames.com/doc/store/pricing](https://partner.steamgames.com/doc/store/pricing)
- Keys: [partner.steamgames.com/doc/features/keys](https://partner.steamgames.com/doc/features/keys)
- Release: [partner.steamgames.com/doc/store/releasing](https://partner.steamgames.com/doc/store/releasing)
