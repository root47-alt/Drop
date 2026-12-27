# Steam release requirements and checklist for a first-time solo developer

State: 26 December 2026. Main sources: Valve's Steamworks documentation and Valve's developer blog, read directly. Press and analyst pages are used only where Valve publishes nothing.

Tags used below:

- **[Valve]** stated in the linked Valve page
- **[Reported]** stated by press, an analyst or another developer, not by Valve
- **[Inference]** my own conclusion
- **[Unconfirmed]** checked, could not be settled

This is a working checklist, not legal or tax advice.

Contents: 1 What decides the plan. 2 Timeline. 3 Master checklist. 4 Account, fee, identity, tax, bank. 5 Store page and graphical assets. 6 Content survey, mature content, AI. 7 Build upload (SteamPipe). 8 Features. 9 Review. 10 Demo, Playtest, keys, Next Fest, events. 11 Price and discounts. 12 Wishlists and visibility. 13 Comparable games. 14 Lessons for our design. 15 Conflicts and open points.

---

## 1. What decides the plan

1. **Only the account owner can start this, and the clock starts then.** Signing, identity check, tax, bank and the $100 fee need the owner in person. Paperwork takes 15 to 30 days, and release is blocked until 21 days after the fee is paid. [Valve] (section 4)
2. **Build review is slow right now.** Target 3 to 5 business days, but up to 12 as of November 2026. Submit the final build five weeks before launch, which leaves room for one failed review; 17 business days is the latest sensible date. (section 9)
3. **The February 2027 Next Fest is cancelled.** Next one: 14 to 21 June 2027, registration closes 25 April 2027. A game gets one Next Fest ever, and only before release. [Valve] (section 10)
4. **The new Personal Calendar rewards an exact date that is public at least 60 days ahead**, and removes a game that slips by more than 24 hours inside the last two weeks. [Valve] (section 12)
5. **AI use must be disclosed for this project**: art, music, sound, story text, translation, store art and marketing. AI help with code is not the focus of the rule. (section 6.4)
6. **Lumi must read as an adult at first glance**, with no nudity or sexual content. Valve's judgement on apparent minors is final and "intentions" do not matter. (section 6.3)
7. **All capsule art must be PG-13**, whatever the game itself shows. At least five screenshots should be clean enough to mark as suitable for all ages. [Valve] (section 5)
8. **Day-one build list** that reviewers actually test: quit button in the menu, every listed language selectable, controller support as declared, cloud saves that sync between two computers, achievements complete, at most 100 achievements, five minutes played through Steam. [Valve] (section 9)
9. **$4.99 with a 10 to 15% launch discount**, configured before release. (section 11)
10. **The page has to say what is special in the first two lines**: a moth girl who plays Old Maid for your light bulbs, whose mouth lies while the rest of her cannot. The two games it will be compared with are named in section 13; both sell for about the same price.

---

## 2. Timeline

Assumes sign-up and payment on Monday 4 January 2027. If the owner starts later, everything up to the live store page moves by the same number of days. All dates computed from the rules in the later sections.

| Milestone | Date | Rule behind it |
|---|---|---|
| Sign up, pay fee, start paperwork | Mon 4 Jan 2027 | |
| Paperwork cleared, Steamworks access | 19 Jan to 3 Feb | 15 to 30 days |
| Fee waiting period over | Mon 25 Jan | 21 days |
| Store page approved and live | about 28 Jan to 23 Feb | 3 to 5 business days review, submit 7 or more business days ahead |

Two launch paths:

| Milestone | Path A: launch Tue 20 Apr 2027, no Next Fest | Path B: June Next Fest, launch Tue 13 Jul 2027 |
|---|---|---|
| Exact date public (60 days) | by Fri 19 Feb | by Fri 14 May |
| Next Fest registration | not possible | by Sun 25 Apr, 11:59pm PDT |
| Demo build and page submitted | when ready | Mon 10 May for the Press Preview, Mon 24 May at the latest |
| Final build submitted, recommended (5 weeks) | Tue 16 Mar | Tue 8 Jun |
| Final build submitted, latest (12 + 5 business days) | Fri 26 Mar | Wed 16 Jun |
| Can appear in the front page's calendar (21 days before; only with an exact date that has been public since the first line) | Tue 30 Mar | Tue 22 Jun |
| Date can no longer move (14 days) | Tue 6 Apr | Tue 29 Jun |
| 14-day launch discount ends | Tue 4 May | Tue 27 Jul |
| Next own discount possible (30 days after that) | Thu 3 Jun | Thu 26 Aug |
| Summer Sale (24 Jun to 8 Jul) | eligible | not released yet |

- **Decision gate: Sunday 25 April 2027.** A game released before 14 June can never take part in a Next Fest. [Valve]
- To join the Summer Sale with a discount the game must be out by **Tuesday 25 May 2027** (30 days before). [Valve rule, date computed]
- **Recommendation [Inference]:** Path B. With no existing audience, the one-time Next Fest slot is the largest free exposure available, and it gives twelve extra weeks of wishlist building. Take Path A only if finishing early matters more than sales. If the demo is not ready by 24 May, withdraw and wait for the October 2027 edition rather than burn the slot.

---

## 3. Master checklist, in order

### Phase A: account (owner only)

- [ ] Choose the Steam account that will own everything. The app credit attaches to the account that pays, and only that person can activate it.
- [ ] Add a phone number or the Steam Mobile app to that account now. Setting a build live on a released game needs it, and security changes cause a 3-day wait.
- [ ] Have ready: legal name, government ID, tax number, bank account in the same name. No nicknames, no accented letters in the forms.
- [ ] Sign the digital agreements, pay the $100 fee, then bank, tax interview (one sitting, 5 to 10 minutes), identity photo.
- [ ] Watch the email inbox. Requests for extra documents stop the clock.
- [ ] Create a dedicated support email address. It is shown publicly.
- [ ] Create the app (AppID) as soon as access is granted. The three-week wait for Steam keys starts there.

### Phase B: store page

- [ ] Final name. It cannot be changed after pre-release review.
- [ ] English text for every field, plus each supported language.
- [ ] All required images (section 5.1), at least 5 gameplay screenshots, at least 1 gameplay trailer.
- [ ] Tags: at least 5, better 15 to 20, the best five first.
- [ ] Languages, supported features and platforms: only what the build has.
- [ ] Controller Support Wizard and, optionally, Accessibility Wizard.
- [ ] Content Survey: ratings questions, mature content, AI.
- [ ] Minimum system requirements per platform.
- [ ] Support contact, developer name, publisher name.
- [ ] Planned release date (hidden from players until you choose to show it).
- [ ] Submit for review at least 7 business days before you want it live, then press **Post as Coming Soon** yourself.
- [ ] Wait at least two weeks (hard minimum), better several months.
- [ ] Show an exact date at least 60 days before launch.

### Phase C: build

- [ ] One depot per operating system, each with the OS set, all of them in the store package and in the Developer Comp package.
- [ ] One launch option per operating system.
- [ ] Install folder name, redistributables selected or marked as not needed.
- [ ] Upload with SteamPipe to a beta branch, test on a computer that never had the game, then set live on the default branch.
- [ ] Achievements, Steam Cloud, controller, languages tested in that build.
- [ ] Played at least 5 minutes through the green Play button.
- [ ] Price proposal approved (1 to 2 business days) and published.
- [ ] Reviewer notes: how to reach the bite scene, a save file or debug build, what is AI-made, no external accounts.
- [ ] Publish all pending Steamworks changes, then **Mark as ready for review**.

### Phase D: demo

- [ ] Add Demo from the base game, own depots, own build, own short review.
- [ ] Achievements off in the demo, wishlist button on the end screen.
- [ ] Send the one-time wishlist notification within 14 days of the demo going live.

### Phase E: launch

- [ ] Launch discount set before release (it cannot be added afterwards).
- [ ] No date change in the last two weeks.
- [ ] Release on a weekday during US Pacific working hours, so Valve support can help, by pressing **Release App** yourself.
- [ ] Post a launch announcement, watch the forum, fix crashes first.

### Phase F: after launch

- [ ] No price increase and no other discount in the first 30 days.
- [ ] Five Update Visibility Rounds: use them only with real content updates.
- [ ] Join the next seasonal sale once the 30-day release cooldown is over.

---

## 4. Account, fee, identity, tax, bank

### 4.1 Fee

- $100 USD or equivalent per app, payable with any Steam payment method except Steam Wallet. VAT or similar tax may be added. [Valve] ([appfee](https://partner.steamgames.com/doc/gettingstarted/appfee))
- "The Steam Direct Fee is not refundable, but will be recoupable in the payment made after your product has at least $1,000.00 Adjusted Gross Revenue for Steam Store or in-app purchases." [Valve] (same page)
- Calculation: $1,000 is 201 copies at $4.99, or 223 copies at the 10% launch discount price of $4.49, before returns and taxes.

### 4.2 How long each step takes

| Step | What Valve states | Source | Plan with |
|---|---|---|---|
| Bank, tax and identity | "This process takes between 15-30 days to complete." | [Steam Direct](https://partner.steamgames.com/steamdirect) | 30 days |
| Tax check alone | "This process may take up to 30 days" / "2-7 business days" (two pages differ) | [onboarding](https://partner.steamgames.com/doc/gettingstarted/onboarding), [FAQ](https://partner.steamgames.com/doc/gettingstarted/faq) | inside the 30 days |
| Wait after payment | "A 21-day waiting period between when you paid the app fee and when you can release your game." | [Steam Direct](https://partner.steamgames.com/steamdirect) | 21 days |
| Coming Soon page | "at least two weeks" | [coming_soon](https://partner.steamgames.com/doc/store/coming_soon) | 60 days or more |
| Store page review | "typically takes 3-5 business days to complete" | [releasing](https://partner.steamgames.com/doc/store/releasing) | 10 business days |
| Build review | "typically within 3-5 business days", currently "taking up to 12 business days" | [blog, 3 Nov 2026](https://store.steampowered.com/news/group/4145017/view/696528162820984745) | 17 business days at least, 5 weeks if possible |
| Price approval | "usually processed within one or two business days" | [pricing](https://partner.steamgames.com/doc/store/pricing) | 2 business days |
| First Steam keys | "must wait three weeks after the creation of an AppID" | [keys](https://partner.steamgames.com/doc/features/keys) | 3 weeks |

**The widely repeated "30 days after payment" is outdated.** Both Valve pages that state the rule now say 21 days. I could not find when or why it changed.

**Backlog.** On 30 November 2026 Valve said new sign-ups "are waiting longer than normal to complete the onboarding process" ([blog](https://store.steampowered.com/news/group/4145017/view/696530069632320391)). On 18 December it reported "substantial progress in both build review timing and new partner onboarding" ([blog](https://store.steampowered.com/news/group/4145017/view/689776572217952829)). Neither post gives new numbers.

### 4.3 Identity, name, tax, bank [Valve]

Sources: [onboarding](https://partner.steamgames.com/doc/gettingstarted/onboarding), [identity documents](https://partner.steamgames.com/doc/gettingstarted/documents), [FAQ](https://partner.steamgames.com/doc/gettingstarted/faq), [tax FAQ](https://partner.steamgames.com/doc/finance/taxfaq), [payments](https://partner.steamgames.com/doc/finance/payments_salesreporting).

- **Individual without a company:** company form is "Sole Proprietorship", company name is your legal first and last name. No alias, no trade name, no special characters unique to a language other than English.
- **Studio name:** the store page has separate Developer and Publisher fields that decide what players see. I found no rule that these must equal the legal name, so a studio name should be fine there. [Inference]
- **Identity photo:** a selfie holding the same ID you submitted, whole face visible, no hat or glasses unless they are in the ID photo, all four corners of the ID visible and readable, sent as JPEG.
- **Bank:** the account holder's name must match the legal name. Payment in USD, by ACH in the US and SWIFT elsewhere, by the 30th of the following month, once at least $100 is owed.
- **Tax interview:** W-9 for US persons, W-8BEN for others. A foreign or US tax number is needed for a reduced treaty rate. Withholding on US-source income is 30% without a treaty claim and 0 to 30% with one. Valve does not refund it.
- **Excluded:** regions under US sanctions.
- **Minimum age:** not stated in any page I read. If the owner is under 18, ask Valve support before signing. [Unconfirmed]

### 4.4 Revenue share [Reported]

30% to Valve up to $10 million, 25% up to $50 million, 20% above ([Fortune, 2018](https://fortune.com/2018/12/01/steam-valve-developer-revenue-agreement/); still matched 2025 data at [GameDiscoverCo](https://newsletter.gamediscover.co/p/revealed-the-numbers-behind-steams)). The rate is in the agreement you sign, not in the public documentation I read.

### 4.5 Content Valve does not accept [Valve]

From the [onboarding page](https://partner.steamgames.com/doc/gettingstarted/onboarding), the entries that could touch this project: content you lack the rights to; content that is "patently offensive or intended to shock or disgust viewers"; content that exploits children in any way; adult content that is not labelled and age-gated; and content that may break the rules of "payment processors and related card networks and banks".

---

## 5. Store page and graphical assets

### 5.1 Image list [Valve]

Sources: [store assets](https://partner.steamgames.com/doc/store/assets/standard), [library assets](https://partner.steamgames.com/doc/store/assets/libraryassets), [icons](https://partner.steamgames.com/doc/store/assets/community), [event assets](https://partner.steamgames.com/doc/store/assets/eventassets), [trailers](https://partner.steamgames.com/doc/store/trailer).

| Asset | Required | Pixels | Rules |
|---|---|---|---|
| Header capsule | yes | 920 x 430 | Top of the store page, recommendations. Art plus title only |
| Small capsule | yes | 462 x 174 | Search and lists. Steam makes 184 x 69 and 120 x 45 from it; the logo should nearly fill it |
| Main capsule | yes | 1232 x 706 | Front-page carousel |
| Vertical capsule | yes | 748 x 896 | Seasonal sale pages |
| Screenshots | yes, 5 or more | 1920 x 1080 minimum, 16:9 | Gameplay, no marketing text |
| Page background | no | 1438 x 810 | Quiet, low contrast. If empty, Steam uses the last screenshot |
| Library capsule | yes | 600 x 900 | Must contain the logo, no other text |
| Library header | yes | 920 x 430 | Falls back to the header capsule |
| Library hero | yes | 3840 x 1240 | **No text at all.** Face and key content inside the central 860 x 380 safe area |
| Library logo | yes | 1280 wide and/or 720 tall, transparent PNG | Logo only. Position chosen after upload |
| App icon | yes | 184 x 184 JPG | Library list, notifications |
| Shortcut icon | yes | 256 x 256 or 512 x 512, ICO or PNG | Desktop shortcut. Add an ICNS file for macOS |
| Event cover | per event | 800 x 450 | Announcements and events |
| Event header | suggested | 1920 x 622 | Top of the event page |
| Trailer poster | no | 1920 x 1080 JPG or PNG | Must be a frame from the video |
| Bundle header | only for bundles | 707 x 232 | |
| Broadcast side panels | no | **not stated in the pages I read** | Uploaded in the event's Broadcasting tab ([setup](https://partner.steamgames.com/doc/store/broadcast/setting_up)). An unofficial blog quoted in a search result says 155 x 337. Check the upload form. [Unconfirmed] |

**Efficient production order [Inference]:** paint one textless key image at 3840 x 1240 with her face in the central 860 x 380 area; one vertical composition that crops to both 748 x 896 and 600 x 900; one transparent logo; and a separate logo-only small capsule tested at 120 x 45. Everything else is a crop.

### 5.2 Rules for capsules [Valve]

Source: [asset rules](https://partner.steamgames.com/doc/store/assets/rules), [review guide](https://partner.steamgames.com/doc/store/review_process).

- Only game artwork, the name and an official subtitle.
- "No award names, symbols, or logos", no review scores or quotes, no discount text, no call to action such as "Wishlist now!", no other products, "No other miscellaneous text."
- The logo must be readable, also at small size. An illegible logo is a named cause of failed reviews ([blog](https://store.steampowered.com/news/group/4145017/view/696528162820984745)).
- "All capsule images (store and library) must have PG-13 appropriate artwork." Graphics "should not contain nudity, extreme violence, gore, or other adult imagery. This applies even if your game is marked Adult Only."
- Breaking the rules can limit visibility and exclude the game from official sales.
- Temporary text is allowed only as an Artwork Override about new content that players can already play, translated into the game's languages. The rules page says 14 days at most, the [override page](https://partner.steamgames.com/doc/store/assets/overrides) says 30.

### 5.3 Screenshots [Valve]

- At least five categorised as gameplay. Menus, concept art and cinematics are allowed only under their own category label ([blog, Nov 2026](https://store.steampowered.com/news/group/4145017/view/696528162820984745)).
- No awards, quotes or marketing copy in the image.
- "If your game does have mature content, make sure to upload and tag at least five all-ages screenshots so your page can appear in more places on the store." ([review guide](https://partner.steamgames.com/doc/store/review_process); the [asset page](https://partner.steamgames.com/doc/store/assets/standard) still says four). "Suitable screenshots should not contain gore, violence, or suggestive themes."
- Localised versions can be uploaded per language.

### 5.4 Trailer [Valve]

Source: [trailers](https://partner.steamgames.com/doc/store/trailer), [best practice post](https://store.steampowered.com/news/group/4145017/view/532104920883527803).

- At least one, marked as gameplay, visible on the store, and shown first.
- Up to 1920 x 1080, 30 or 60 fps, 5,000 Kbps or more, H.264 video and AAC audio, .mp4, .mov or .wmv, audio at 44 or 48 kHz.
- Must work without sound and show the game within the first ten seconds. Steam builds a short preview from six one-second clips of the first trailer.
- Upload early: you cannot release while a trailer is still being processed.

### 5.5 Description, tags, languages [Valve]

Source: [description](https://partner.steamgames.com/doc/store/page/description), [page assets](https://partner.steamgames.com/doc/store/page/assets), [tags](https://partner.steamgames.com/doc/store/tags), [localization](https://partner.steamgames.com/doc/store/localization).

- No external links, no QR codes, no imitation of Steam buttons, no other games, no prices or dates that will go stale.
- Images in the text: under 5 MB each and 15 MB in total, animations up to 12 seconds, with alt text. The text column is 780 px wide. The documentation recommends 1170 px for images and video, a [2025 post](https://store.steampowered.com/news/group/4145017/view/532106189043925405) recommends 1560 px for still images. Use 1170 for animations and 1560 for stills. [Inference]
- Tags: at least 5 required, up to 20 recommended. The first five should describe the game; some store filters use only the first 15.
- Over 60% of Steam users use a language other than English.
- Spanish is two entries on Steam, Spain and Latin America. Reviewers check that you ticked the right one.

---

## 6. Content survey, mature content, AI

The survey has three parts, all required before review ([documentation](https://partner.steamgames.com/doc/gettingstarted/contentsurvey)). After approval some answers are locked and need Valve support to change. [Valve]

### 6.1 Ratings

- Part one generates age ratings for Brazil, Germany and Indonesia. [Valve]
- Germany has hidden games without a rating since 15 November 2024 ([page](https://partner.steamgames.com/doc/gettingstarted/contentsurvey/germany)). [Valve]
- Indonesia was added in March 2026, including four questions about gambling ([post](https://store.steampowered.com/news/group/4145017/view/528746250052306249)). [Valve]
- What similar games received (public store data, 26 December 2026): *Drunken Goddess Reflux* Brazil 12, Germany 16; *Needy Streamer Overload* Brazil 14, Germany 16; *Buckshot Roulette* Brazil 14, Germany 16.

### 6.2 Violence and other mature content

- "You must disclose all the adult content you've uploaded in your builds, even if it's not accessible or presented in your product." This includes cut content left in the files. [Valve]
- Players filter on five descriptors: General Mature Content; Frequent Violence or Gore; Some Nudity or Sexual Content; Frequent Nudity or Sexual Content; Adult Only Sexual Content ([Gamepressure](https://www.gamepressure.com/newsroom/how-to-remove-hentai-and-mature-content-games-from-your-steam-fee/z477b4)). [Reported]
- The text you write about mature content is shown on the store page and on the warning screen ([age gate](https://partner.steamgames.com/doc/store/age_gate)). [Valve]
- Precedent: *Drunken Goddess Reflux* carries only General Mature Content, with the public note "This game depicts characters drinking large amounts of alcohol from Hell, becoming heavily intoxicated, and vomiting." *Buckshot Roulette* and *Needy Streamer Overload* show no descriptor at all.
- **For us [Inference]:** declare the biting honestly. Draft note: "The player's fingers can be bitten off. This is shown in a stylised cartoon way, with optional blood. Themes include obsession and emotional manipulation. There is no nudity or sexual content." Ship a blood toggle, and do not leave harsher unused art in the build.

### 6.3 Characters who look young

Valve's wording in the rejection of *Horses*: "regardless of a developer's intentions with their product, we will not distribute content that appears, in our judgment, to depict sexual conduct involving a minor". Raising the character's age later did not reverse it ([GamesRadar](https://www.gamesradar.com/games/horror/valves-final-decision-is-that-surreal-horror-game-horses-will-not-be-sold-on-steam-despite-the-acclaimed-studio-behind-it-likely-closing-after-sinking-2-years-and-usd100-000-into-it/), [Game Informer](https://gameinformer.com/2025/12/03/steam-and-the-epic-games-store-refuse-to-sell-indie-horror-game-horses-heres-why)). [Reported, quoting Valve]

Other cases, causes not confirmed by Valve:

- *This Game is Not Real*, a psychological horror visual novel, was refused with about 24,000 wishlists ([Automaton](https://automaton-media.com/en/news/japanese-psychological-horror-bl-visual-novel-about-two-obsessive-game-creators-no-longer-coming-to-steam-due-to-not-meeting-platform-criteria/)).
- *BrownDust 2* cancelled its Steam release after more than 200,000 wishlists; young-looking characters are the public guess ([PC Gamer](https://www.pcgamer.com/games/after-accumulating-more-than-200-000-wishlists-a-nsfw-gacha-game-cancels-its-planned-steam-release-over-a-policy-requirements-problem-that-cannot-be-reasonably-resolved/)).
- *Future? No Thanks!* waited more than three weeks and was marked adult-only over crude low-polygon nudity ([PC Gamer](https://www.pcgamer.com/gaming-industry/indie-game-gets-last-minute-steam-delay-while-valve-reviews-its-dozens-of-untextured-polygons-depicting-ass-and-boobs/)).

**For us [Inference]:** the rule is about sexual content, so the safe position has two halves. First, no nudity, no sexual acts, no fetish framing of the open-mouth view. Second, an unmistakably adult design: adult height and proportions, adult face and voice, age stated in the text, no school clothing, no child characters anywhere, including in "lost baby tooth" jokes and flashbacks. The character name Tooth Fairy points at children, so the first screenshot has to settle the question.

### 6.4 AI disclosure

**Documentation wording, verbatim** ([content survey](https://partner.steamgames.com/doc/gettingstarted/contentsurvey)) [Valve]:

> "We are aware that many modern game development environments have AI powered tools built into them. Efficiency gains through the use of these tools is not the focus of this section. Instead, it is concerned with the use of AI in creating content that ships with your game, and is consumed by players. This includes content such as artwork, sound, narrative, localization, etc."

> "Pre-Generated: Any kind of content that ships with your game and is consumed by players that is created with the help of AI tools during development. Under the Steam Distribution Agreement, you promise Valve that your game will not include illegal or infringing content, and that your game will be consistent with your marketing materials. In our prerelease review, we will evaluate the output of AI generated content in your game the same way we evaluate all non-AI content - including a check that your game meets those promises."

> "Live-Generated: Any kind of content created with the help of AI tools while the game is running."

For live generation you must also describe the guard rails against illegal content. Live AI combined with adult-only sexual content is not accepted.

**Form wording** (first question confirmed in the text of [GosuGamers](https://www.gosugamers.net/entertainment/news/77861-steam-revises-ai-policy-while-keeping-generative-content-disclosure-intact); the rest read from the screenshot published by [PCGamesN](https://www.pcgamesn.com/steam/new-gen-ai-disclosure-form)) [Reported]:

> "Does this game use generative artificial intelligence to generate content for the game, either pre-rendered or live-generated? This includes the game itself, the store page, and any Steam community assets or marketing materials."

If yes, you write a message that Steam shows under "About This Game". It can be translated and changed at any time. A separate question asks: "Does this game use artificial intelligence to generate content or code during gameplay?"

**What changed in January 2026.** The older policy from [January 2024](https://store.steampowered.com/news/group/4145017/view/3862463747997849618) covered "Any kind of content (art/code/sound/etc)", and the old form said its focus was AI that runs during play. Store page and marketing material were already included. The new text drops code from the examples, adds narrative and localization, and says efficiency tools are not the focus. Valve made no announcement; analyst Simon Carless noticed it and reads it as: studios using "code helpers" need not flag that, as long as no generated content reaches the player ([PC Gamer](https://www.pcgamer.com/software/ai/steam-updates-ai-disclosure-form-to-specify-that-its-focused-on-ai-generated-content-that-is-consumed-by-players-not-efficiency-tools-used-behind-the-scenes/), [VGC](https://www.videogameschronicle.com/news/valve-has-significantly-rewritten-steams-rules-for-how-developers-much-disclose-ai-use/), [GamingOnLinux](https://www.gamingonlinux.com/2026/01/valve-tweak-steam-ai-disclosure-form-for-developers-to-clarify-its-for-content-consumed-by-players/)). [Reported]

**Applied to this project:**

| AI use | Disclose? | Basis |
|---|---|---|
| Character art, backgrounds, interface art, endings | yes | "artwork" |
| Art drawn by code that an AI wrote | yes | "created with the help of AI tools" [Inference] |
| Music, sound effects, voice | yes | "sound" |
| Story, phone messages, endings text | yes | "narrative" |
| Spanish and other translations | yes | "localization" |
| Capsules, trailer, screenshots with AI art, icons, store text, marketing posts | yes | form wording |
| AI help with programming, testing, planning | not required by the current text | "not the focus of this section" |
| AI that generates anything while the game runs | yes, plus guard rails | avoid it completely |

**Draft message (adapt to the facts):**

> English: "The artwork, music, sound effects, story text and translations in this game were created with the help of generative AI tools and directed by the developer. The game does not generate any AI content while you play."
>
> Spanish: "El arte, la música, los efectos de sonido, los textos y las traducciones de este juego se crearon con ayuda de herramientas de IA generativa bajo la dirección del desarrollador. El juego no genera contenido con IA mientras juegas."

**What disclosure costs in the market [Reported]:**

- 49.9% of October 2026 releases disclosed AI, but only 14% of games with 1,000 or more reviews, against 47% of games with fewer than 10 ([Dexerto](https://www.dexerto.com/gaming/almost-half-of-all-new-steam-games-use-ai-now-3423933/)).
- Among titles with at least 50 reviews the average positive share is 77% with AI and 83% without ([Respawn](https://respawn.outlookindia.com/gaming/gaming-news/steam-ai-disclosures-near-50-in-october-2026)). This is correlation: low-effort games disclose AI more often.
- Some festivals exclude AI art, music and voice, for example the "Games Without AI" event of November 2026 ([Notebookcheck](https://www.notebookcheck.net/New-Steam-festival-demands-proof-that-games-were-made-without-generative-AI.1460902.0.html)).
- Valve's own position: "We don't want to be gatekeepers telling developers which tools they should or shouldn't use" ([GamesRadar](https://www.gamesradar.com/games/valve-acknowledges-steams-ai-problem-as-next-fest-exposes-thousands-of-low-quality-games-but-says-it-doesnt-want-to-tell-devs-which-tools-they-should-or-shouldnt-use/)).
- None of the three comparable games I checked shows an AI disclosure, including *Drunken Goddess Reflux*.

---

## 7. Build upload with SteamPipe

Sources: [uploading](https://partner.steamgames.com/doc/sdk/uploading), [depots](https://partner.steamgames.com/doc/store/application/depots), [packages](https://partner.steamgames.com/doc/store/application/packages), [builds](https://partner.steamgames.com/doc/store/application/builds), [platforms](https://partner.steamgames.com/doc/store/application/platforms), [testing](https://partner.steamgames.com/doc/store/testing). Current SDK: 1.65 (July 2026).

### 7.1 Set-up order [Valve]

1. **Depots:** create one per operating system and set the OS on each. Leave the language as "All Languages".
2. **Packages:** add every depot to the store package **and** the Developer Comp package. Forgetting one is a common reason why Steam installs nothing.
3. **Launch options** (Installation, General): one per OS, path relative to the install folder, without a leading slash or dots. Windows `YourGame.exe`, Linux `YourGame`, macOS `YourGame.app`.
4. **Redistributables:** tick what the engine needs, or state that nothing is needed.
5. **Publish** the Steamworks changes. Unpublished changes cause the "invalid app config" error.
6. **Build account:** a separate Steam account with only "Edit App Metadata" and "Publish App Changes To Steam". Its login token lives in `config/config.vdf`; treat that file as a password and never commit it.

### 7.2 Folder layout

```
sdk/tools/ContentBuilder/
  builder/         steamcmd.exe (Windows)
  builder_linux/   steamcmd.sh
  builder_osx/     steamcmd.sh
  content/
    windows/       YourGame.exe and files
    linux/         YourGame and files
    macos/         YourGame.app
  output/          logs and cache, do not commit
  scripts/         the four files below
```

### 7.3 Sample scripts

Replace 1000 with your AppID and 1001 to 1003 with your real depot IDs. I checked the files with a strict parser: syntax, documented key names, matching depot numbers and folder paths. They were **not** run against real steamcmd, because that needs a partner account. Valve's samples use backslashes; forward slashes here are my choice so the same files can be used on all three systems. Do the first upload with `"Preview" "1"`.

`scripts/app_build_1000.vdf`

```
"AppBuild"
{
	"AppID" "1000"                    // your game's AppID
	"Desc" "v1.0.0 (1a2b3c4)"         // internal note, only you see it
	"Preview" "0"                     // "1" = dry run: writes logs and manifests, uploads nothing
	"SetLive" ""                      // name of a BETA branch, or empty; "default" cannot be set live here
	"ContentRoot" "../content/"       // relative to this file
	"BuildOutput" "../output/"        // logs and chunk cache, do not commit
	"Depots"
	{
		"1001" "depot_build_1001.vdf"   // Windows
		"1002" "depot_build_1002.vdf"   // Linux + SteamOS
		"1003" "depot_build_1003.vdf"   // macOS
	}
}
```

`scripts/depot_build_1001.vdf` (Windows)

```
"DepotBuild"
{
	"DepotID" "1001"
	"FileMapping"
	{
		"LocalPath" "windows/*"         // everything in content/windows
		"DepotPath" "."                 // goes to the root of the install folder
		"Recursive" "1"
	}
	"FileExclusion" "*.pdb"
	"FileExclusion" "*.map"
	"FileExclusion" "steam_appid.txt" // development helper file, never ship it
}
```

`scripts/depot_build_1002.vdf` (Linux and SteamOS)

```
"DepotBuild"
{
	"DepotID" "1002"
	"FileMapping"
	{
		"LocalPath" "linux/*"
		"DepotPath" "."
		"Recursive" "1"
	}
	"FileExclusion" "*.map"
	"FileExclusion" "steam_appid.txt"
}
```

`scripts/depot_build_1003.vdf` (macOS)

```
"DepotBuild"
{
	"DepotID" "1003"
	"FileMapping"
	{
		"LocalPath" "macos/*"           // content/macos/YourGame.app, already signed, notarized and stapled
		"DepotPath" "."
		"Recursive" "1"
	}
	"FileExclusion" "*.DS_Store"
	"FileExclusion" "steam_appid.txt"
}
```

### 7.4 Upload

Windows, from the `ContentBuilder` folder:

```
builder\steamcmd.exe +login <build_account> <password> +run_app_build ..\scripts\app_build_1000.vdf +quit
```

Linux or macOS:

```
./builder_linux/steamcmd.sh +login <build_account> +run_app_build "$PWD/scripts/app_build_1000.vdf" +quit
```

- In Valve's Windows example the script path is relative to the steamcmd folder. On Linux and macOS use a full path, as above (macOS: `builder_osx`). [Inference]
- Automated builds: log in once by hand with password and Steam Guard code, type `info`, then `quit`. Afterwards use `+login <build_account>` without the password.
- **The default branch cannot be set live by the script.** Do it in App Admin, SteamPipe, Builds. For a released game Steam then asks for confirmation by phone or Mobile Authenticator.
- Put review-only builds on a password-protected beta branch.
- If files are missing after install, start Steam with `-dev` and type `licenses_for_app <appID>` in the console.
- Steam patches in pieces of about 1 MB. Do not compress or encrypt pack files, and keep single files under 1 to 2 GB.
- A graphical uploader (SteamPipeGUI) exists for Windows if the command line is a problem.

### 7.5 Per platform

- **Windows (93.57% of users in the [November 2026 survey](https://store.steampowered.com/hwsurvey/Steam-Hardware-Software-Survey-Welcome-to-Steam)):** the build that must be perfect.
- **Linux (4.18%, SteamOS alone 0.91%):** a native build is optional because Proton runs the Windows build. If a native build exists, Valve tests it first on Deck and then falls back to the Windows build ([compatibility](https://partner.steamgames.com/doc/steamhardware/compat)). [Valve]
- **macOS (2.25%):** must be 64-bit and notarised by Apple. Needs the entitlements `com.apple.security.cs.disable-library-validation` and `com.apple.security.cs.allow-dyld-environment-variables`, and must not use the app sandbox. Tick "64 Bit Binaries Included" and "App Bundles Are Notarized". [Valve] The Apple Developer Program costs 99 USD per year ([Apple](https://developer.apple.com/programs/whats-included/)).
- **Execute permission:** uploading Linux or macOS files from Windows can lose it, so the game will not start. Upload those depots from Linux or macOS. [Reported, [Unreal forum](https://forums.unrealengine.com/t/steam-install-on-mac-fails-to-open-descriptor-file/375022); not in Valve's pages]
- **DRM wrapper:** optional and "not an anti-piracy solution" ([DRM](https://partner.steamgames.com/doc/features/drm)). Skip it. [Inference]

### 7.6 If the game is built with web technology

- Valve on the Steam overlay: it "requires a game consistently render frames, not pausing rendering or rendering only part of the screen based on dirty rects. Unfortunately, web browsers do not support this model." The suggested workaround is an embedded Chromium inside a native window ([overlay](https://partner.steamgames.com/doc/features/overlay)). [Valve]
- For Electron, two community libraries exist: `steamworks.js` 0.4.0 (August 2024) and `steamworks-ffi-node` 0.13.0 (21 December 2026, built for SDK 1.65). [Reported, npm registry]
- **[Inference]** Draw the whole canvas every frame, never only on change. Test overlay, achievement pop-ups, controller input and cloud saves on a real Steam install in the first engine week, not at the end. The overlay is not a listed review item in the pages I read, but the store page may only claim what works.

---

## 8. Features

### 8.1 Achievements [Valve]

Source: [achievement guide](https://partner.steamgames.com/doc/features/achievements/ach_guide).

- Icons 256 x 256 PNG recommended, 64 x 64 minimum, square. The locked icon can be generated in greyscale.
- **100 achievements at most until Valve has vetted the game**, 5,000 afterwards. New games also cannot count towards profile showcases or have trading cards until they reach sales and engagement levels ([profile features](https://partner.steamgames.com/doc/marketing/profile)).
- Every achievement needs a unique name, description and icon. No placeholders. Names and icons must be suitable for all audiences, so no severed fingers in icons.
- Bulk import by CSV, icons named `API_NAME_ACHIEVED.png` and `API_NAME_UNACHIEVED.png`.
- In code: `SetAchievement`, then `StoreStats`. Reset for tests with `reset_all_stats <appid>` in the Steam console.
- Comparable games have 16 to 35. Plan 20 to 30. [Inference]

### 8.2 Steam Cloud [Valve]

Source: [cloud](https://partner.steamgames.com/doc/features/cloud).

- Simplest way: Auto-Cloud, no code. Set the quota in bytes and the number of files, add a root path, publish.
- Use the OS setting [Cross-Platform] and add Root Overrides for macOS and Linux.
- Roots for typical save folders: `WinAppDataRoaming`, `MacAppSupport`, `LinuxXdgDataHome` or `LinuxHome`.
- Never sync video settings or other per-computer options.
- Reviewers check that a save moves between two computers. "Cloud support for developers only" must be off, and a member of the partner group must have written a save first.
- Do not share cloud saves with the demo before the base game is out.
- **[Inference]** Write one small JSON save file yourself. If the game runs in Electron, do not rely on browser storage, and note that Electron's default data folder on Linux is under `~/.config`, which needs `LinuxHome` plus a subfolder rather than `LinuxXdgDataHome`.

### 8.3 Controller [Valve]

- Declared in the store page's Controller Support Wizard: full or partial support, separately for Xbox, DualShock and DualSense controllers ([post](https://store.steampowered.com/news/group/4145017/view/3684558162504860650)).
- Claim "full" only if every screen works without a mouse, including settings, the phone and quitting.

### 8.4 Steam Deck and Steam Machine Verified [Valve]

Source: [compatibility review](https://partner.steamgames.com/doc/steamhardware/compat).

- The default controller layout reaches all content.
- On-screen button symbols match the device in use, no keyboard or mouse symbols while a controller is active.
- Any text entry opens the on-screen keyboard. Better: no typing at all.
- 30 fps or more at 800p on Deck and at 1080p on Steam Machine with default settings.
- Supports 1280 x 800 (preferred) or 1280 x 720. Smallest letters never below 9 px high at 1280 x 800; aim for 12.
- No warnings about unsupported systems, no launcher that needs a mouse.
- The test starts after build review, takes about a week and does not delay release. The store on Deck opens on Verified titles by default, so the badge is worth having.

### 8.5 Accessibility tags [Valve]

Optional, shown on the page and searchable ([list](https://partner.steamgames.com/doc/accessibility_features)). Realistic for a 2D choice-driven game [Inference]: Adjustable Difficulty, Save Anytime, Custom Volume Controls, Stereo Sound, Adjustable Text Size, Color Alternatives, Camera Comfort, Keyboard Only Option, Mouse Only Option, Playable without Quick Time Events, Playable at Your Own Pace. The last two fail if any press has a hard time limit that cannot be switched off.

### 8.6 Languages

Steam users by language, November 2026 ([survey](https://store.steampowered.com/hwsurvey/Steam-Hardware-Software-Survey-Welcome-to-Steam)): English 39.50%, Simplified Chinese 21.90%, Russian 10.22%, Spanish (Spain) 4.68%, Portuguese (Brazil) 4.34%, German 2.89%, French 2.44%, Japanese 2.27%, Korean 1.30%, Spanish (Latin America) 0.86%.

*Drunken Goddess Reflux* ships in 15 languages. English plus Spanish reaches about 45%. Simplified Chinese alone would add 22 points, so build the text system for it from day one even if it comes later. [Inference]

---

## 9. Review: how to pass the first time

### 9.1 What reviewers do [Valve]

Source: [review guide](https://partner.steamgames.com/doc/store/review_process), [blog, 3 Nov 2026](https://store.steampowered.com/news/group/4145017/view/696528162820984745).

They install through Steam on a wiped computer, start with the Play button, play, and compare the game with the store page. They look at three things: is the page clear and complete; does the build match the page; is sensitive content, including AI use, disclosed.

New since autumn 2026: five minutes played through Steam in the last 7 days or since the last build; redistributables confirmed; achievements complete; a cloud save written by a partner member; five gameplay screenshots.

### 9.2 Pre-submission test

- [ ] Fresh install on a computer that never had the game.
- [ ] Starts with no missing library, no installer, no login.
- [ ] Quit from the in-game menu works.
- [ ] No crash in a full run.
- [ ] Every listed language can be selected and is complete.
- [ ] Every listed feature works; anything unfinished is removed from the page.
- [ ] Each listed platform has a depot, a launch option and a working build.
- [ ] Achievements unlock.
- [ ] Save on computer one, continue on computer two.
- [ ] Screenshots and trailer show things that are in the build.
- [ ] No request for reviews inside the game, no advertising.
- [ ] No game content downloaded from outside Steam.
- [ ] Notes for the reviewer: where the bite happens, a late-game save, password of the debug branch, statement on AI use.

### 9.3 What went wrong for others [Reported]

- *Food Devils* submitted about 20 days early, review took nearly a month, and launch slipped from 3 to 24 November. It lost its Personal Calendar slot. The developer says front-page views "went from a minimum of 1,400,000 to 17,000". It was also wrongly filtered as adult for days ([GamesRadar](https://www.gamesradar.com/games/devs-of-fire-emblem-like-rpg-say-valves-screwups-cost-them-98-percent-of-their-steam-launch-momentum-im-now-selling-my-house/)).
- A game by Rami Ismail failed on a small controller fault, was fixed the same day and then still waited in the queue until 14 November ([Dexerto](https://www.dexerto.com/gaming/steam-review-backlog-forces-indie-developers-to-delay-game-releases-as-ai-submissions-reportedly-clog-queue-3428233/)).

**Lesson [Inference]:** a failed review can cost a full second wait. Two waits of 12 business days fit into five weeks, so submit five weeks before launch, and do not make the exact date public until the build is close to final. Because the calendar wants 60 days, that means a nearly finished game two months before launch.

---

## 10. Demo, Playtest, keys, Next Fest, events

### 10.1 Demo [Valve]

Source: [demos](https://partner.steamgames.com/doc/store/application/demos), [wishlists](https://partner.steamgames.com/doc/marketing/wishlist).

- A demo is its own app: base game, "All associated packages, DLC, demos and tools", **Add Demo**. It has its own depots, build, checklist and review.
- It can appear as a button on the base page, or have its own store page with its own trailer, at least five demo screenshots and its own user reviews. The button is there in both cases.
- Turn achievements off in the demo. Open the full game's page through the overlay (`ActivateGameOverlayToStore`) from the end screen.
- One notification to all wishlisters, sent by hand, within two weeks of the demo release.
- Whether a demo costs a second $100 fee is not stated anywhere I looked. It is created from the base game and not with an app credit, so probably not. [Unconfirmed]

### 10.2 Playtest and keys [Valve]

- [Playtest](https://partner.steamgames.com/doc/features/playtest): free child app with a lighter review, sign-up button on the base page. Do not run it at the same time as Next Fest.
- [Keys](https://partner.steamgames.com/doc/features/keys): up to 5,000 normal keys and 2,500 pre-release keys. Never sell pre-release keys. First-time developers can request keys only three weeks after the AppID was created, so plan streamer keys around that.

### 10.3 Next Fest [Valve]

Sources: [general rules](https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest), [June 2027](https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest/june_2027), [cancellation](https://store.steampowered.com/news/group/4145017/view/696530069632320391).

- **February 2027 is cancelled.** "We're not planning on running a fest later to replace the February edition." Demo-centred events by third parties at that time are not being approved either.
- **June 2027: 14 June 10:00 to 21 June 10:00 Pacific.** October 2027 is planned, no dates yet.

| Date | Step |
|---|---|
| March, date open | Live Q&A for developers |
| 25 April, 11:59pm PDT | Registration closes. Page and trailer should be at their best |
| 3 May | Valve collects trailers for the official video |
| 10 May | Demo build and page submitted, if you want the Press Preview |
| 24 May | Last date to submit everything |
| 3 June | Press Preview starts |
| 14 June | Demo live, at least 30 minutes before 10am |
| 21 June | Ends. Release allowed afterwards |

- Rules: public store page, public demo, not released before the end, no prologue or "chapter 1", one appearance per game ever.
- Tips from Valve: feedback link in the demo menu; use the option to show the demo button above the purchase options.

### 10.4 Livestream on the store page [Valve]

Optional. Needs a Steam account that has spent at least $5 and the "Broadcast Live" permission. Video H.264 at 30 or 60 fps, 16:9, keyframe every 2 seconds, at most 7,000 kbps constant bitrate; audio AAC-LC, at most 128 kbps ([setup](https://partner.steamgames.com/doc/store/broadcast/setting_up)). Side images are uploaded in the event's Broadcasting tab.

### 10.5 Other 2027 events [Valve]

Source: [event calendar](https://partner.steamgames.com/doc/marketing/upcoming_events).

| Event | Dates 2027 | Fit for us [Inference] |
|---|---|---|
| Shop Keeper | 25 Jan to 1 Feb | too early, weak fit |
| Spring Sale | 18 to 25 Mar | needs release by 16 Feb, not feasible |
| Witch Fest | 22 to 26 Apr | possible, if magic and a fairy count as the main theme |
| Next Fest | 14 to 21 Jun | main target |
| Summer Sale | 24 Jun to 8 Jul | only on Path A |
| Autumn Sale | not dated yet | first big discount on Path B |

Themed events accept unreleased games and demos, but the theme must be central to the game and the tags must match ([rules](https://partner.steamgames.com/doc/marketing/upcoming_events/themed_sales)). The Witch Fest and Shop Keeper detail pages returned a server error on both attempts, so their exact eligibility is open. [Unconfirmed]

---

## 11. Price and discounts

### 11.1 Rules [Valve]

Sources: [pricing](https://partner.steamgames.com/doc/store/pricing), [discounts](https://partner.steamgames.com/doc/marketing/discounts), [seasonal sales](https://partner.steamgames.com/doc/marketing/discounts/seasonalsales).

- 37 currencies and 4 region groups. A missing currency means the game cannot be bought there. Valve offers three conversion methods that fill in all of them from the US price.
- Minimum price is the $0.99 tier.
- No price increase in the first 30 days after release.
- **Launch discount:** optional, 10 to 40%, 7 to 14 days. Valve suggests "around 10% to 15%". It is set next to the release date and "can only be set up prior to product's release date, not after."
- **Three cooldowns of 30 days each:** after release, after a price increase, and after the end of any discount. Seasonal sales ignore only the last one.
- Later discounts: 10 to 95%, 1 to 14 days. 20% or more triggers an email to wishlisters.

### 11.2 Refunds [Valve]

Players get their money back within 14 days if they played less than 2 hours ([refund policy](https://store.steampowered.com/steam_refunds/)). A game that ends in 90 minutes with no reason to replay invites refunds. [Inference]

### 11.3 Is $4.99 right?

- *Drunken Goddess Reflux* launched at $4.99, *Buckshot Roulette* costs $2.99, *Needy Streamer Overload* $15.99 (store data, 26 December 2026).
- The median price of the top 50 new paid games fell from $19.50 to $15.64 between February 2023 and October 2025; several hits cost $3 to $8 ([TechSpot](https://www.techspot.com/community/topics/indie-games-on-steam-are-getting-cheaper-and-the-10-hit-is-taking-over.295556/), [GamesRadar](https://www.gamesradar.com/games/the-median-price-of-best-selling-new-games-on-steam-has-dropped-in-the-past-2-years-research-finds-charging-usd25-is-getting-trickier-as-players-compare-value-to-the-usd10-usd15-indie-titles/), both citing GameDiscoverCo). [Reported]
- **Rough income per copy at $4.99 [Inference]:** $2.27 to $2.97 after Valve's 30% and 15 to 35% for refunds, sales tax and regional prices; $2.04 to $2.67 at the 10% launch discount. Income tax and US withholding come on top.

---

## 12. Wishlists and visibility for a $5 game

### 12.1 What Valve says

- Publish the page as early as possible. Someone who wishlists two years ahead is as likely to buy as someone who does it two weeks ahead ([coming soon](https://partner.steamgames.com/doc/store/coming_soon)).
- Wishlisters get an email at release, at discounts of 20% or more, and once for the demo. There is a cooldown of up to two weeks between emails ([wishlists](https://partner.steamgames.com/doc/marketing/wishlist)).
- Review score affects visibility mainly when it is very low ([visibility](https://partner.steamgames.com/doc/marketing/visibility)).
- **Personal Calendar** ([documentation](https://partner.steamgames.com/doc/marketing/visibility/personalcalendar), out since [October 2026](https://store.steampowered.com/news/group/4145017/view/677385962174549810)): every player gets an own list of recent and upcoming games, on the front page and on a page of its own.
  - Needs a visible Coming Soon page with an exact date. Set it "at least 60 days in advance" for the calendar page and "at least three weeks in advance" for the front page.
  - "there is no hard wishlist threshold". It looks at what players with similar taste have wishlisted.
  - "if you delay your release date by more than 24 hours once your game is within two weeks of launch your game will be removed from the calendar."
  - Demos do not appear. A Mostly Negative score pushes the game down.

### 12.2 What analysts report

Typical values of games by what they ended up earning in total, gross ([How To Market A Game benchmarks](https://howtomarketagame.com/benchmarks/), all prices mixed, not specific to $5 games):

| Measure | Games that earned under $10,000 | $10,000 to $249,000 | $250,000 to $999,000 | Study |
|---|---|---|---|---|
| Wishlists when the page launches | 23 to 68 | 79 to 441 | 134 to 1,575 | Sept 2026 |
| Wishlists per normal week | 0 to 40 | 15 to 120 | 100 to 700 | Aug 2022 |
| Gain from Next Fest | 0 to 999 | 1,000 to 6,999 | 7,000 to 9,999 | Feb 2026 |
| Median demo playtime | 7 min | 18 min | 38 min | undated |
| Wishlists at launch | 5,000 | 8,000 | 50,000 | June 2026 |

- **First-week sales:** median 15% of launch wishlists for games under 5,000 wishlists and 20% for 5,000 to 39,999, in a June 2020 study (same page). A 2025 study gives a median of 0.15 sales per wishlist for games above 25,000 wishlists, says very cheap games convert better, and warns that results differ by a factor of 10 to 20 ([GameDiscoverCo](https://newsletter.gamediscover.co/p/the-state-of-steam-wishlist-conversions)). **No source gives a figure for $4.99 games.**
- **What that means [Inference]:** 8,000 wishlists would be about 1,200 to 1,600 first-week copies, roughly $2,400 to $4,800 income.
- **Popular Upcoming is out of reach.** The entry point reportedly rose from about 7,000 to about 100,000 wishlists in June 2026 ([HTMAG](https://howtomarketagame.com/2026/06/25/how-the-steam-personal-calendar-affects-your-launch/), [PCGuide](https://www.pcguide.com/news/steams-new-100000-wishlist-rule-means-many-indie-devs-will-have-to-rely-on-a-different-feature-to-be-discovered/)). The same analyst's own sample had a median of 13,270 ([HTMAG](https://howtomarketagame.com/2022/09/26/how-many-wishlists-should-i-have-when-i-launch-my-game/)), so treat the number as uncertain. The Personal Calendar is the realistic target. The same analyst estimates that a game needs 8,000 to 30,000 wishlists to appear there; Valve says there is no threshold.

### 12.3 Working plan [Inference, based on the sources above]

1. Page live as soon as three things exist: a strong capsule, five real screenshots and a short gameplay trailer. A weak page launched early wastes the first impression.
2. Demo one to two months before Next Fest, not on its first day. Use the notification.
3. Demo length 20 to 40 minutes, ending at the first night where she lies to the player.
4. Send keys or the demo to 50 to 100 small streamers who played *Drunken Goddess Reflux*, *Buckshot Roulette* or *Needy Streamer Overload*. A bite is a clip, so make the moment readable in five seconds without sound.
5. Goal 7,000 to 8,000 wishlists. If the number stalls far below that after several months, release anyway.
6. Avoid December and the first days of a seasonal sale.

---

## 13. Comparable games (public store data, 26 December 2026)

| Game | Price | Platforms | Languages and features | Descriptor | AI note |
|---|---|---|---|---|---|
| *Drunken Goddess Reflux* (8 Dec 2026) | $4.99 | Windows | 15 languages, full controller, cloud, 35 achievements, 7 screenshots, 2 trailers | General Mature Content | none |
| *Needy Streamer Overload* | $15.99 | Windows, macOS | 33 achievements | none | none |
| *Buckshot Roulette* | $2.99 | Windows, Linux | 16 achievements, partial controller | none | none |

Links: [Drunken Goddess Reflux](https://store.steampowered.com/app/4150720/), [Needy Streamer Overload](https://store.steampowered.com/app/1451940/), [Buckshot Roulette](https://store.steampowered.com/app/2835570/).

*Drunken Goddess Reflux* had 96% positive of 16,299 reviews in the page's language view and about 58,000 in total, 18 days after release. Top tags: Gambling, Anime, Demons, Multiple Endings, Indie, Roguelite, Psychological Horror, Cute.

**Overlap to watch:** [Shark Dentist](https://store.steampowered.com/app/3423280/) (Alice Games, Windows, coming soon) describes itself as a "horror roguelike where you play as a shark dentist": keep the shark asleep, manage its stress, anaesthetic and tools, with random dental problems. A separate demo page exists, also marked coming soon. Also [Newbie Dentist Simulator](https://store.steampowered.com/app/5611850/) ($2.99, December 2026) and [You Are ¿Not? A Dentist](https://store.steampowered.com/app/4491650/) (announced).

**Name:** "Crocodile Dentist" is a registered US word mark listed under Hasbro ([record](https://trademark.justia.com/741/30/crocodile-74130441.html), seen only as a search summary, not opened). Do not use it in the title, tags, store text or trailer.

---

## 14. Lessons for our design [all Inference]

**Character and tone**
1. She reads as an adult in the first screenshot, capsule and demo minute. No nudity, no sexual content, no children in the game.
2. The bite is stylised, with a blood toggle. Keep the severed finger out of capsules, icons, achievements and at least five screenshots.
3. No betting of money or casino framing. It avoids the gambling questions and a crowded comparison with *Drunken Goddess Reflux*.

**Positioning**
4. Lead with "she lies about where it hurts": relationship, bluffing, ten fingers as health. That is what *Shark Dentist* does not have, as far as its page shows.
5. Style may be similar to the reference games; characters, logo shapes, screens and texts must not be copied.

**Build requirements from day one**
6. Everything playable with a controller: select a tooth with the stick or D-pad, no hidden hover information, button symbols that switch with the device.
7. Layout tested at 1280 x 800 with letters of 12 px or more, and at 1920 x 1080 and 2560 x 1440, together about 72% of players.
8. Quit button, language switch in the menu, separate volume sliders, pause when the overlay opens.
9. No forced quick reactions, or a switch to turn the timer off.
10. One JSON save per slot in a fixed folder per system, video settings in a separate file.
11. All text in external files, with a font that covers accents and Chinese characters.
12. 20 to 30 achievements that also cover several endings.
13. Redraw every frame if the game uses web technology, and test the overlay early.
14. No review prompts and no online calls during play. No live AI.

**Content volume**
15. The seven nights should take more than two hours, or the endings must give a clear reason to replay before the refund limit.

**Platforms**
16. Windows first, then Steam Deck through Proton, macOS last or never: 2.25% of users against notarisation, a yearly fee and a Mac for uploads.

**What the owner has to do and nobody else can**
17. Steam account, agreements, ID photo, bank, tax interview, $100, final press of the release button.

---

## 15. Conflicts and open points

**Sources disagree**

| Topic | Version 1 | Version 2 | Use |
|---|---|---|---|
| Wait after payment | 21 days (Valve, two pages) | 30 days (common in older guides) | 21 |
| Tax check | up to 30 days (onboarding page) | 2 to 7 business days (FAQ) | 30 days |
| Review time | 1 to 5 days (sign-up page) | 3 to 5 business days, now up to 12 (blog) | 12 plus reserve |
| All-ages screenshots | at least 4 (asset page) | at least 5 (review guide) | 5 or more |
| Moving the date in the last two weeks | not possible (release dates page) | possible, but more than 24 hours later removes the game from the calendar (Personal Calendar page) | do not move it |
| Artwork Override | 14 days (rules page) | 30 days (override page) | 14 |
| Description image width | 1170 px (documentation) | 1560 px for stills (2025 post) | 1170 animated, 1560 still |
| Popular Upcoming | about 100,000 wishlists | sample median 13,270 | do not plan on it |
| Personal Calendar | no threshold (Valve) | 8,000 to 30,000 wishlists (analyst) | aim for 8,000 |

**Not confirmed**

- Pixel size of the broadcast side panels.
- Whether a demo costs a separate fee.
- Minimum age for the account owner.
- Eligibility details for Witch Fest and Shop Keeper Fest 2027.
- Current onboarding time after Valve's December improvements.
- Whether the SteamPipe samples run without changes on a real account.
- Whether the overlay works with the final engine.
- Copyright status of AI-made art and music. Not researched here; Valve only asks you to promise that you have the rights.
- Dates of the October 2027 Next Fest and the Autumn Sale 2027.

**Method note.** Valve pages were read directly on 26 December 2026. Three press sites refused automated access and were left out. Store figures are snapshots of that day. Asset sizes, dates and all quotations were checked a second time against the downloaded pages.
