# System requirements

Edit Store Page > System Requirements. One value per field. Fill in the English fields first, then the Spanish ones from `system-requirements.es.md`.

Text in [SQUARE BRACKETS] is a guess until somebody has measured it (last section). Then put in the real value and remove the brackets.

## Windows, minimum

- Requires a 64-bit processor and operating system: **tick**

| Field | Text to paste |
|---|---|
| OS | Windows 10 64-bit |
| Processor | [Any processor with two cores, from 2015 or later] |
| Memory | [4 GB RAM] |
| Graphics | [Intel HD Graphics 520 or anything newer with DirectX 11] |
| DirectX | Version 11 |
| Network | leave empty |
| Storage | 1 GB available space |
| Sound Card | leave empty |
| Additional Notes | Mouse, touch screen or keyboard. No internet needed while you play. One lamp. |

## Windows, recommended

| Field | Text to paste |
|---|---|
| OS | Windows 11 64-bit |
| Processor | [Any processor from 2017 or later] |
| Memory | [8 GB RAM] |
| Graphics | [Intel UHD Graphics 620 or better] |
| DirectX | Version 11 |
| Storage | 1 GB available space |

If a controller works without a mouse (see `../page/fields.en.md`, section 7), add "or controller" to the notes.

## macOS and Linux

Leave them empty and do not tick them. We ship a Windows version. Steam Deck and Linux players start it through Proton, Steam's own translator. Valve tests games for the Deck in its own order, often long after the release, and writes the result on the page. You do not have to ask for it.

## Measure this before the numbers go public

- [ ] **Space.** Install through Steam, right-click the game > Properties > Installed Files. The Windows version packed on 26 December takes about 350 MB. 1 GB leaves room for updates.
- [ ] **Memory.** Play for 30 minutes, open the Task Manager and add up all entries of the game. Today only the empty shell was measured: about 360 MB, and on Linux.
- [ ] **Graphics.** Play night 4 with eight lights on the weakest laptop you can find. It should feel smooth in full screen. That laptop then becomes the minimum: write its real processor and graphics chip into the table.
- [ ] **Clean Windows 10.** Start it on a computer that never had the game or developer tools.
- [ ] **Windows 11 with Smart App Control switched on.** Windows can refuse programs without a signature, even from Steam. If it does, you made no mistake: somebody has to decide whether to buy a signature.

A minimum that is too high costs a few buyers. One that is too low costs refunds and angry reviews. When in doubt, write the computer you really tried.
