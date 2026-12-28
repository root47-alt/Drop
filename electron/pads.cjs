/**
 * Pads that the page cannot see. Steam Input can show a game a made-up Xbox pad, and by many reports a Chromium window (118 and later) does not find
 * that one. Here the program asks Windows itself, through XInput, like older games do. The page gets the names of the buttons that are down and
 * joins them with everything else it hears; see feed() and poll() in src/engine/input.ts, and steam/README.md for the whole picture.
 */
const BITS = [
  [0x1000, 'ok'],
  [0x2000, 'back'],
  [0x4000, 'light'],
  [0x8000, 'trick'],
  [0x0100, 'note'],
  [0x0020, 'note'],
  [0x0200, 'skip'],
  [0x0010, 'menu'],
  [1, 'up'],
  [2, 'down'],
  [4, 'left'],
  [8, 'right'],
];
const STICK = 18000; // of 32767, like 0.55 in the page

const names = (g) => {
  const s = new Set(BITS.filter(([bit]) => g.wButtons & bit).map(([, k]) => k));
  if (g.bRightTrigger > 80) s.add('skip');
  if (g.sThumbLX < -STICK) s.add('left');
  if (g.sThumbLX > STICK) s.add('right');
  if (g.sThumbLY > STICK) s.add('up');
  if (g.sThumbLY < -STICK) s.add('down');
  return s;
};
/** Returns read(slot): the names of the buttons that are down, or null when no pad is there. */
const xinput = (file, win) => {
  const koffi = require('koffi');
  const PAD = koffi.struct('XINPUT_GAMEPAD', {
    wButtons: 'uint16',
    bLeftTrigger: 'uint8',
    bRightTrigger: 'uint8',
    sThumbLX: 'int16',
    sThumbLY: 'int16',
    sThumbRX: 'int16',
    sThumbRY: 'int16',
  });
  koffi.struct('XINPUT_STATE', { dwPacketNumber: 'uint32', Gamepad: PAD });
  const get = koffi
    .load(file)
    .func(`uint32 ${win ? '__stdcall ' : ''}XInputGetState(uint32 slot, _Out_ XINPUT_STATE *state)`);
  return (slot) => {
    const s = {};
    return get(slot, s) === 0 ? names(s.Gamepad) : null;
  };
};

/** `awake` says whether the game has the player's attention: a pad must not play a window that lies behind another one. Returns what to do when the page is new and has heard nothing yet. */
exports.start = ({ awake, send, kind, log, test, careful }) => {
  let read = null;
  const win = process.platform === 'win32';
  if ((win && !careful) || test)
    try {
      read = xinput(test || 'xinput1_4.dll', win);
      read(0);
      log('xinput: listening');
    } catch (e) {
      read = null;
      log('xinput', String(e));
    }
  const live = new Set();
  let slot = 3,
    search = 0,
    last = '',
    model = null;
  if (read)
    setInterval(() => {
      const held = new Set(),
        now = Date.now();
      if (awake()) {
        // Asking an empty slot is slow, because Windows then looks for new pads. One slot every half second is enough for plugging in.
        if (now > search) {
          search = now + 500;
          slot = (slot + 1) % 4;
          if (!live.has(slot) && read(slot)) {
            live.add(slot);
            log('xinput: pad in slot', slot);
          }
        }
        for (const s of [...live]) {
          const k = read(s);
          if (k) for (const n of k) held.add(n);
          else live.delete(s);
        }
      }
      const list = [...held].sort(),
        key = list.join();
      if (key !== last) {
        last = key;
        send({ from: 'xinput', held: list });
      }
    }, 8);
  const ask = () => {
    const m = kind();
    if (m !== model) {
      model = m;
      log('steam input: pad is', m ?? 'gone');
      send({ kind: m });
    }
  };
  setInterval(ask, 2000);
  return () => {
    last = '';
    ask();
    send({ kind: model });
  };
};
