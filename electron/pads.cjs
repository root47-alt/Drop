/**
 * Pads that the page cannot see. Steam Input can show a game a made-up Xbox pad, and by many reports a Chromium window (118 and later) does not find
 * that one. Here the program asks Windows itself, through XInput, like older games do. The page gets the names of the buttons that are down and
 * joins them with everything else it hears; see feed() and poll() in src/engine/input.ts, and steam/README.md for the whole picture.
 */

/** So often the buttons are read, in milliseconds. */
const BEAT = 8;
/** So often an empty slot is asked whether somebody has plugged a pad in. */
const SEARCH = 500;
const SLOTS = 4;
/** So often Steam is asked which kind of pad it is. */
const KIND = 2000;

/**
 * `awake` says whether the game has the player's attention: a pad must not play a window that lies behind another one. `kind` asks for the kind of pad.
 * `test` is a library that plays the part of XInput. After a start that went wrong (`careful`) Windows is not asked at all.
 * Returns what to do when the page is new and has heard nothing yet.
 */
exports.start = ({ awake, send, kind, log, test, careful }) => {
  const read = openXinput({ test, careful, log });
  const sayButtonsAgain = read ? watchButtons({ read, awake, send, log }) : () => {};
  const sayKindAgain = watchKind({ kind, send, log });
  return () => {
    sayButtonsAgain();
    sayKindAgain();
  };
};

/** Tells the page which buttons are down, whenever that changes. */
function watchButtons({ read, awake, send, log }) {
  const pads = new Set(); // the slots that have one
  let slot = SLOTS - 1;
  let nextSearch = 0;
  let said = '';

  /** Asking an empty slot is slow, because Windows then looks for new pads. One slot at a time is enough for plugging in. */
  const lookForNewPad = () => {
    const now = Date.now();
    if (now <= nextSearch) return;
    nextSearch = now + SEARCH;
    slot = (slot + 1) % SLOTS;
    if (pads.has(slot) || !read(slot)) return;
    pads.add(slot);
    log('xinput: pad in slot', slot);
  };
  const buttonsDown = () => {
    const down = new Set();
    for (const pad of [...pads]) {
      const buttons = read(pad);
      if (buttons) for (const button of buttons) down.add(button);
      else pads.delete(pad); // unplugged
    }
    return [...down].sort();
  };

  setInterval(() => {
    let held = [];
    if (awake()) {
      lookForNewPad();
      held = buttonsDown();
    }
    if (held.join() === said) return;
    said = held.join();
    send({ from: 'xinput', held });
  }, BEAT);
  return () => {
    said = '';
  };
}

/** Tells the page which kind of pad it is, for the right pictures of the buttons. */
function watchKind({ kind, send, log }) {
  let known = null;
  const ask = () => {
    const now = kind();
    if (now === known) return;
    known = now;
    log('steam input: pad is', now ?? 'gone');
    send({ kind: now });
  };
  setInterval(ask, KIND);
  return () => {
    ask();
    send({ kind: known });
  };
}

// ------------------------------------------------------------------ XInput

const BITS = [
  [0x1000, 'ok'],
  [0x2000, 'back'],
  [0x4000, 'light'],
  [0x8000, 'trick'],
  [0x0100, 'note'],
  [0x0020, 'note'],
  [0x0200, 'skip'],
  [0x0010, 'menu'],
  [0x0001, 'up'],
  [0x0002, 'down'],
  [0x0004, 'left'],
  [0x0008, 'right'],
];
/** So far a stick has to be pushed, of 32767: like 0.55 in the page. */
const STICK = 18000;
/** And so far the right trigger, of 255. */
const TRIGGER = 80;

/** Returns read(slot): the names of the buttons that are down, or null when no pad is there. Returns null when there is no XInput. */
function openXinput({ test, careful, log }) {
  const windows = process.platform === 'win32';
  if (!test && (!windows || careful)) return null;
  try {
    const read = bind(test || 'xinput1_4.dll', windows);
    read(0);
    log('xinput: listening');
    return read;
  } catch (e) {
    log('xinput', String(e));
    return null;
  }
}

function bind(library, windows) {
  const koffi = require('koffi');
  const gamepad = koffi.struct('XINPUT_GAMEPAD', {
    wButtons: 'uint16',
    bLeftTrigger: 'uint8',
    bRightTrigger: 'uint8',
    sThumbLX: 'int16',
    sThumbLY: 'int16',
    sThumbRX: 'int16',
    sThumbRY: 'int16',
  });
  koffi.struct('XINPUT_STATE', { dwPacketNumber: 'uint32', Gamepad: gamepad });
  const getState = koffi
    .load(library)
    .func(`uint32 ${windows ? '__stdcall ' : ''}XInputGetState(uint32 slot, _Out_ XINPUT_STATE *state)`);
  return (slot) => {
    const state = {};
    return getState(slot, state) === 0 ? namesOf(state.Gamepad) : null;
  };
}

function namesOf(pad) {
  const down = new Set(BITS.filter(([bit]) => pad.wButtons & bit).map(([, name]) => name));
  if (pad.bRightTrigger > TRIGGER) down.add('skip');
  if (pad.sThumbLX < -STICK) down.add('left');
  if (pad.sThumbLX > STICK) down.add('right');
  if (pad.sThumbLY > STICK) down.add('up');
  if (pad.sThumbLY < -STICK) down.add('down');
  return down;
}
