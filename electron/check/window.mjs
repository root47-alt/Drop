/** Full screen on and off, and the picture on screens of every shape. */
import { read } from './helpers/player.mjs';
import { launch } from './helpers/program.mjs';
import { leftOut, say } from './helpers/report.mjs';
import { sleep, until } from './helpers/wait.mjs';

const ALT = 1;
/** Width and height: a usual one, the Steam Deck, a laptop, a very wide one, an old one. */
const SCREENS = [
  [1920, 1080],
  [1280, 800],
  [1366, 768],
  [3440, 1440],
  [1024, 768],
];

export async function window(me) {
  let p = await launch(me);
  const screen = await look(p);
  if (screen.fills) p = await switchFullScreen(p, me, screen);
  else
    leftOut(
      `full screen left out: nothing here makes windows big (no window manager?) ${JSON.stringify(screen)}`,
    );
  for (const [width, height] of SCREENS) await showWholePicture(p, width, height);
  await p.quit();
}

/** `full` is what the program says, `fills` is what the page sees of it. */
const look = (p) =>
  p.run(
    '({ full: shell.isFullscreen(), fills: innerWidth >= screen.width && innerHeight >= screen.height, w: innerWidth, h: innerHeight })',
  );

/** Returns the program that runs at the end: it has been started again in between. */
async function switchFullScreen(firstStart, me, screen) {
  const remembered = () => JSON.parse(read(me.at('settings.json'))).full;
  say(screen.full, 'full screen from the first start', `${screen.w} x ${screen.h}`);

  await firstStart.press('F11');
  await sleep(900);
  let now = await look(firstStart);
  say(!now.full && !now.fills && !remembered(), 'F11: a window', `${now.w} x ${now.h}`);
  await firstStart.shot('window');
  await firstStart.quit();

  const p = await launch(me);
  await sleep(300);
  now = await look(p);
  say(!now.full && !now.fills, 'the next start remembers it');

  await p.press('Enter', ALT);
  await sleep(900);
  now = await look(p);
  say(now.full && now.fills && remembered(), 'Alt+Enter: full screen again');

  await p.run('(() => { game.data.settings.full = false; game.apply(); })()');
  await sleep(900);
  now = await look(p);
  say(!now.fills && !remembered(), 'the switch in the options does the same');
  return p;
}

async function showWholePicture(p, width, height) {
  await p.ask('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  let place = [];
  let whole = false;
  const isWhole = async () => {
    place = await p.run(
      '(() => { const r = game.stage.canvas.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })()',
    );
    whole = isInTheMiddle(place, width, height);
    return whole;
  };
  await until('the new size', isWhole, 9000).catch(() => {});
  await sleep(300);
  say(
    whole,
    `${width} x ${height}: the whole picture, black bars around it`,
    place.map(Math.round).join(' '),
  );
  await p.shot(`size-${width}x${height}`);
}

/** As large as it fits, in the shape of 16 to 9, with the same room on both sides. */
function isInTheMiddle([left, top, w, h], width, height) {
  const unit = Math.min(width / 16, height / 9);
  const near = (a, b) => Math.abs(a - b) < 2;
  return (
    near(w, unit * 16) && near(h, unit * 9) && near(left, (width - w) / 2) && near(top, (height - h) / 2)
  );
}
