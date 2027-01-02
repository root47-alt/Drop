/** Pads that only Windows knows. On Linux a small library plays the part of Windows: it reads from a file what is pressed. */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { steam, work } from './helpers/player.mjs';
import { launch } from './helpers/program.mjs';
import { leftOut, say } from './helpers/report.mjs';
import { sleep, until } from './helpers/wait.mjs';

export async function pads(me) {
  if (process.platform === 'linux') await playWithPretendPad(me);
  else await askWindows(me);
}

async function askWindows(me) {
  const p = await launch(me);
  await sleep(700);
  say(
    /xinput: listening/.test(me.log()),
    'Windows answers questions about pads',
    /xinput.*/.exec(me.log())?.[0] ?? 'no word about it in the log',
  );
  await p.quit();
}

// ------------------------------------------------------------------ the pretend pad

const library = path.join(work, 'fake-xinput.so');
const pad = path.join(work, 'pad.txt');

/** Buttons as Windows counts them (hexadecimal), then the left stick, across and up. */
const NOTHING = '0 0 0';
const A = '1000 0 0';
const B = '2000 0 0';
const STICK_LEFT = '0 -30000 0';
const hold = (buttons) => fs.writeFileSync(pad, buttons);
const unplug = () => fs.rmSync(pad, { force: true });

/** It is always in the third slot. 1167 is "there is no pad here". */
const LIBRARY_IN_C = `
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
struct State { unsigned number; unsigned short buttons; unsigned char lt, rt; short lx, ly, rx, ry; };
unsigned XInputGetState(unsigned slot, struct State *s) {
  static unsigned number;
  unsigned buttons = 0;
  int x = 0, y = 0;
  FILE *f = slot == 2 ? fopen(getenv("MGB_PAD"), "r") : 0;
  if (!f) return 1167;
  if (fscanf(f, "%x %d %d", &buttons, &x, &y) < 3) buttons = x = y = 0;
  fclose(f);
  memset(s, 0, sizeof *s);
  s->number = ++number;
  s->buttons = buttons;
  s->lx = x;
  s->ly = y;
  return 0;
}
`;

function buildLibrary() {
  try {
    fs.writeFileSync(`${library}.c`, LIBRARY_IN_C);
    execFileSync('cc', ['-shared', '-fPIC', '-o', library, `${library}.c`]);
    return true;
  } catch {
    return false;
  }
}

// ------------------------------------------------------------------ playing with it

async function playWithPretendPad(me) {
  if (!buildLibrary()) {
    leftOut('left out: no C compiler here for the pretend pad');
    return;
  }
  if (!fs.existsSync(path.join(import.meta.dirname, '../../node_modules/koffi'))) {
    leftOut('left out: koffi is not here');
    return;
  }
  const p = await launch(me, {
    MGB_XINPUT: library,
    MGB_PAD: pad,
    ...steam({ language: 'english', pad: 'PS5Controller' }),
  });
  if (await canHearIt(p, me)) {
    await pressA(p);
    await holdTheStick(p);
    await pressThroughSteamToo(p);
    await pullThePlug(p);
    await plugInAgain(p, me);
  }
  await p.quit();
}

async function canHearIt(p, me) {
  if (!/xinput: listening/.test(me.log())) {
    leftOut('left out: this package has no koffi (only the one for Windows needs it)');
    return false;
  }
  await p.run(
    '(() => { window.heard = []; game.input.add({ key: (k) => { heard.push(k); return true; }, keyUp: (k) => { heard.push("-" + k); } }); })()',
  );
  hold(NOTHING);
  await until('the pad', () => /xinput: pad in slot 2/.test(me.log()), 8000);
  if (!(await p.run('document.hasFocus()'))) {
    leftOut('left out: the window has no focus here (no window manager?)');
    return false;
  }
  return true;
}

/** What the game has heard since the last question: "ok" was pressed, "-ok" was let go. */
const heard = (p) => p.run('heard.splice(0).join(" ")');

async function moment(p, ms = 60) {
  await sleep(ms);
  await p.frames();
}

async function tap(p, buttons) {
  hold(buttons);
  await moment(p);
  hold(NOTHING);
  await moment(p);
}

async function pressA(p) {
  await tap(p, A);
  const keys = await heard(p);
  say(keys === 'ok -ok', 'plugged in while the game runs: A arrives once', keys);
  say(
    (await p.run('document.documentElement.dataset.pad')) === 'ps',
    'Steam says it is a PlayStation pad: its signs are shown',
  );
}

async function holdTheStick(p) {
  hold(STICK_LEFT);
  await moment(p, 900);
  hold(NOTHING);
  await moment(p);
  const keys = await heard(p);
  say(/^left left/.test(keys) && / -left$/.test(keys), 'the stick walks on while it is held', keys);
}

/** Steam Input makes the key F1 out of the same button. */
async function pressThroughSteamToo(p) {
  hold(A);
  await p.press('F1');
  hold(NOTHING);
  await moment(p);
  const keys = await heard(p);
  say(keys === 'ok -ok', 'the same button through Steam and through Windows counts once', keys);
}

async function pullThePlug(p) {
  hold(A);
  await moment(p);
  unplug();
  await moment(p);
  const keys = await heard(p);
  say(keys === 'ok -ok', 'unplugged with a button down: nothing stays pressed', keys);
}

async function plugInAgain(p, me) {
  hold(NOTHING);
  await until('the pad again', () => me.log().split('xinput: pad in slot 2').length === 3, 8000);
  await tap(p, B);
  const keys = await heard(p);
  say(keys === 'back -back', 'plugged in again: it plays on', keys);
}
