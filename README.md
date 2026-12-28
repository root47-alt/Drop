# Moth Girl Blackout

![Lumi hides her face behind her cards. The grin is painted on their backs.](steam/store/art/pictures/main_1232x706.png)

A moth girl plays cards for your lamps. Her mouth lies. So do her eyes, her antennae and her wings. Catch enough lies, flip the switch, send all your light to her head, and she falls asleep in the middle of a wo

A card game for one player, for Windows PC on Steam. One run takes about half an hour, and no two are the same. English and Spanish.

## Start it

You need [Node](https://nodejs.org) 22.18 or newer.

```
npm install
npm run dev
```

Then open http://127.0.0.1:5173 in a browser. The mouse is enough. Keys and a pad work as well.

## Make the Windows program

- **On your computer:** `npm run pack:win` writes it to `release/MothGirlBlackout-win32-x64/`. Start `MothGirlBlackout.exe` in there.
- **Without installing anything:** on GitHub, open **Actions > Desktop packages > Run workflow**. A quarter of an hour later the page of the finished run has the download at the bottom.

## Where to read on

| | |
|---|---|
| [docs/GAME.md](docs/GAME.md) | What the game is: every rule, every number, and why |
| [docs/BUILD.md](docs/BUILD.md) | How it is built, what stands where, how to test it. **Begin here if you want to change something** |
| [docs/WRITING.md](docs/WRITING.md) | How everybody in it talks |
| [docs/TRANSLATING.md](docs/TRANSLATING.md) | How to bring it into another language |
| [docs/AUDIO.md](docs/AUDIO.md) | Music and sounds |
| [steam/README.md](steam/README.md) | From here to Steam, step by step |
| [steam/store/](steam/store/README.md) | The store page: texts, pictures, trailer, forms, and [the checklist](steam/store/CHECKLIST.md) |

## Whose it is

This is not an open source project. There is no licence: nobody may copy, change or publish it without the permission of its owner. The fonts stand under the SIL Open Font License (`src/ui/fonts/licences/`), and `public/audio/LICENSES.txt` says where the sounds come from.

Pictures, music, words and program were made with AI tools. Directed by a person.
