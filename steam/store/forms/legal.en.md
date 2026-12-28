# Support, legal lines, EULA, privacy

Not legal advice. This file collects what Valve asks for and what a small game needs.

---

## 1. Support contact

Steam wants one public way to reach you: an email address, a phone number or a website. One is enough.

- Email: [SUPPORT EMAIL]
- Website: [WEBSITE, OPTIONAL]
- Phone: leave it empty

Make a **new** mailbox for this, for example with the name of the game in it. The address is public. It should not contain your name and should not be the mailbox of your bank.

Automatic answer for that mailbox:

> Hi, and thanks for writing. One person reads this mailbox, so an answer can take a few days. If the game does not start, please tell me your Windows version and what you see on the screen. If you want your money back, Steam does that itself: help.steampowered.com. If Lumi took one of your lamps, that is not a bug.

---

## 2. Names on the page

- Developer: [STUDIO NAME]
- Publisher: [STUDIO NAME], the same

Both are visible to everybody. A studio name is fine here. The legal name from your papers is only for the contract, the tax form and the bank.

In two texts you will find [STUDIO FOLDER]. That is the studio name without spaces and accents, exactly as it stands in `electron/config.cjs`.

---

## 3. Legal lines

Edit Store Page > Basic Info > Legal Lines. Plain text, no links, no EULA in here.

> © 2027 [STUDIO NAME]. All music was made for this game. Instruments: VCSL and VSCO 2 Community Edition by Versilian Studios (CC0), MuseScore_General and FluidR3 (MIT License). Fonts: Caveat Brush, Grenze Gotisch, Itim, Londrina Solid, Long Cang, New Rocker, Reggae One, RocknRoll One, Yomogi, Yusei Magic, ZCOOL KuaiLe and ZCOOL QingKe HuangYou (SIL Open Font License 1.1).

Seven of these fonts are only for Chinese and Japanese: Long Cang, Reggae One, RocknRoll One, Yomogi, Yusei Magic and the two ZCOOL. If those languages leave the program and their fonts with them, take the seven names out of this line.

The full license texts have to be inside the game folder as well. The package for Steam puts them there by itself. Open the folder once and look:
- [ ] `LICENSES.txt`: Electron, the part that talks to Steam, the fonts, the instruments
- [ ] `LICENSES.chromium.html`: the browser inside the program

---

## 4. EULA: not needed

Leave App Admin > Installation > EULA empty.

Why:
1. Every buyer has already accepted the Steam Subscriber Agreement. It allows them to use the game for personal, non-commercial purposes. That is the license.
2. Valve asks for one only "if your game has a EULA". Nobody has to have one.
3. A EULA of your own pays off when a game has accounts, online play, purchases inside the game or content that players share. We have none of these.
4. It would put a wall of legal text in front of a game that starts with a tap on a window.

One thing the Steam agreement does not cover: videos and streams that earn money. That permission is written in `../launch/press-kit.en.md`.

You would need one if you add mods, online scores or an editor later. Then ask a lawyer.

---

## 5. Privacy

**Short version**, for a website, a pinned post or an answer to a mail:

> The game collects nothing and does not go online. The mouth you draw and everything else you do in it is saved on your computer and, if you use it, in the Steam Cloud of your own account.

The long version is `privacy.en.txt`. We found no field on Steam that asks for it. Keep it for your website and for other shops. Some of them insist on a link.

This is only true as long as nobody adds statistics, crash reports or online scores. Ask before you say yes to a tool that "just counts players". Steam already gives you numbers without names.

- [ ] Play for ten minutes with the network cable out or the Wi-Fi off. Everything has to work.
- [ ] Whoever builds the final version confirms that it blocks connections to the outside. The program of 28 December does: only its own files may be loaded (`electron/main.cjs`). The demo has one button that opens the store page, in Steam or in the browser.

---

## 6. The name

"Blackout" is a common word, and at least one other card game on Steam uses it. Before you pay the fee:

- [ ] Search Steam for the full title.
- [ ] Search the web for the full title in quotation marks.
- [ ] Look in the free trademark search of your country, and in WIPO's Global Brand Database.

If the full title is free, fine. If you find something close, ask before you go on: after the review of the page, only Valve can change the name, and they will want to know why.
