# Trailer: 14 shots, 58 seconds

Everything you see is the real game. Nobody explains anything: somebody taps on a window, says hello to a lamp, notices you, deals cards. Somebody who watches without sound has to understand it too.

**The words.** Almost all of them are the game's own speech boxes, so they are already there. Only the five lines marked **paper** are added, on the white paper of the game. Two versions, English and Spanish, with the same cuts to the frame.

---

## The shots

**1 · 0:00 to 0:03 · no words, no music**
Your room at night, one lamp. Outside the window two pink eyes. They do not blink. Tap. Tap.
*Sound: the hum of the lamp, knuckles on glass.*

**2 · 0:03 to 0:06**
Cold air, dust, a great deal of wing. She sits at your table and beams. Not at you.
- EN: Hi, GORGEOUS.
- ES: Hola, PRECIOSA.

**3 · 0:06 to 0:09**
Her eyes move to you. The smile goes out.
- EN: Oh. / You come with it.
- ES: Ah. / Tú vienes con ella.

*Sound: a pause, one low note.*

**4 · 0:09 to 0:16**
The music starts. Four dark cards. Your pointer goes along them. First card: nothing. Second: a huge grin, and a pair of lips is stamped on the card. Third: nothing. Fourth: her antennae shoot up.
- EN: Just watch my mouth. The rest of me is FURNITURE.
- ES: Tú mírame la boca. El resto de mí son MUEBLES.
- **paper** EN: Point at a card. Watch her.
- **paper** ES: Señala una carta. Mírala a ella.

**5 · 0:16 to 0:19**
Click on the fourth. It turns over: your own window, dark, a moon above it. All the lights in the room jump. She dances with her eyes shut.
- EN: Dancing? No. It's a CRAMP.
- ES: ¿Bailando? No. Es un CALAMBRE.

**6 · 0:19 to 0:23**
She leans over to a bulb and kisses it. It goes out. The print of her lips stays on the glass.
- **paper** EN: Lose a hand, lose a light.
- **paper** ES: Pierdes la mano, pierdes una luz.

**7 · 0:23 to 0:27**
Another night. Rain, an empty chair. Three polite knocks, from inside your wardrobe.
- EN: I AM in. I'd like to come OUT.
- ES: Ya estoy ADENTRO. Quisiera SALIR.

**8 · 0:27 to 0:32**
Her face, very close. Your pointer draws her a mouth, a wobbly zigzag. She blushes. Cut: she wears it at the table.
- EN: Draw her mouth. / I look like someone who sends back SOUP.
- ES: Dibújale la boca. / Tengo cara de alguien que devuelve la SOPA.

**9 · 0:32 to 0:37**
Evening, your phone. A pink page full of herself. A thumb taps on the moon next to it. A black page.
- EN: This is my ONLY account. There isn't another one. Stop LOOKING. / i have one follower. nobody move
- ES: Esta es mi ÚNICA cuenta. No hay otra. Dejen de BUSCAR. / me sigue una persona. que nadie se mueva

**10 · 0:37 to 0:40**
You look up. She comes down from the ceiling, upside down.
- EN: What DAY is it?
- ES: ¿Qué DÍA es hoy?

**11 · 0:40 to 0:44**
A lost hand in a bright room. The sheet fills in line by line: ACTING, REAL, ACTING, REAL.
- **paper** EN: Some of her is acting.
- **paper** ES: Una parte de ella actúa.

**12 · 0:44 to 0:48**
You hold a bulb until it goes out. Dust flies up. Eyes, antennae and wings all jump at the same card.
- **paper** EN: Less light, less acting.
- **paper** ES: Menos luz, menos teatro.

**13 · 0:48 to 0:52 · no words**
Two cards left. The music falls away. She holds both in front of her mouth and looks at you. The pointer goes left. Right. Left. Click. Cut before the card turns.

**14 · 0:52 to 0:58**
The title, she sits behind it. The pointer takes the lamp cord with the little tag "do not pull" and pulls. Black. The title is out, two eyes are left.
- **paper** EN: 7 nights. 14 endings.
- **paper** ES: 7 noches. 14 finales.
- handwriting EN: i can still see you
- handwriting ES: yo sí te veo

*Sound: the music stops with the click. One short hum. End.*

---

## Why this order

- Steam plays the first seconds without being asked and often without sound. So: eyes, no logo, no studio name.
- Second 9: people see what they would do. That is late enough for the joke with the lamp and early enough for the impatient.
- Shots 7 to 10 say "every night is different" without writing it.
- Shots 11 to 13 say why you would think about a card. The click without an answer is the reason to press the wishlist button.
- Shot 14 was not invented for the trailer. The title of the game really does that.

**Stays out:** anything after the power cut in the fifth night, her face without cards on that night, every ending. No "coming soon", no prices, no quotes. The video on Steam also carries no "wishlist now": the button is right next to it.

---

## Short version for phones, 22 seconds, upright

Shots 1, 2, 4, 5, 8 and 14, picture 1080 x 1920. Her face and the cards fill the middle, the words sit in the upper third. The last paper reads "Wishlist on Steam" / "Agrégalo a tu lista de deseados en Steam".

Shot 8 also works alone as an eight-second clip. It is the moment people will send to each other.

---

## Recording

- 1920 x 1080, 60 pictures per second. Both languages from the same take list.
- Interface stays on. Her speech boxes are the words of the trailer, and Valve likes to see the real screen.
- Interface off, for shots 1 and 13 and for the three pictures inside the store text: open the console of the browser version and enter `game.stage.ui.style.visibility = 'hidden'`. Back on: `'visible'`.
- The game can show the five paper lines itself: `game.ui.put('paper', { en: 'Lose a hand, lose a light.', es: 'Pierdes la mano, pierdes una luz.' })`
- Move the pointer slowly and rest on a card for about 0.7 seconds, or her reaction is cut off.
- The project has a tool that films exact frames, however slow the computer is: `docs/BUILD.md`, look for "film".

**Where each shot starts.** Add these to the end of the address, in the browser version for builders. Tested on 26 December 2026; if the texts or rules change, try another number after `seed=`.

| Shot | Start | Then |
|---|---|---|
| 1, 2, 3 | `?jump=0&seed=5` | read on to "Two eyes", then "Open the window" |
| 4, 5 | `?jump=1&hand=2&seed=4&fast=1` | pointer to 775, 899, 1023, 1147 at height 715, click on the last one |
| 6 | `?jump=1&hand=1&seed=5` | take the Blackout, lose |
| 7, 8 | `?jump=3&seed=8` | read on; draw between 850 and 1150 at height 560 to 630; "Done" |
| 9 | the evening after night 1 | tap the lips, then the moon |
| 10 | `?jump=4&seed=5` | read on |
| 11 | `?jump=2&hand=2&seed=8` | lose the hand |
| 12 | `?jump=2&hand=2&seed=8` | hold F, then pointer to 899 |
| 13 | `?jump=4&seed=5` | play the first hand down to two cards |
| 14 | the title | wait for the paper line, then pull the cord (key F) |

`&lang=es` at the end switches to Spanish. Numbers for the pointer count on a stage of 1920 x 1080.

---

## Files for Steam

- `trailer_en.mp4` and `trailer_latam.mp4`, H.264, sound AAC at 48 kHz. Valve asks for at least 5,000 kbps; take 15,000 to 20,000.
- Out of any editor, this makes a good file: `ffmpeg -i trailer.mov -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -r 60 -c:a aac -b:a 256k -ar 48000 -movflags +faststart trailer_en.mp4`
- One trailer in Steamworks, two languages: English is the base, the Spanish file goes into Advanced Settings.
- Poster picture: a frame from shot 4 with the antennae up, 1920 x 1080, no paper line on it.
- Category "Gameplay", tick "Visible on Store", then Publish. Steam needs some hours for the conversion.
- Steam cuts six single seconds out of the first trailer by itself for small previews. That is why no shot is only text.

**Before the upload**

- [ ] Watch it once without sound, on a phone, at arm's length.
- [ ] Show it to somebody who knows nothing. Ask: "What do you do in this game?" The answer should contain a card and a face.
- [ ] 7 and 14 are still the right numbers.
- [ ] The Spanish file has no English in it, except the title and the names of her accounts.
