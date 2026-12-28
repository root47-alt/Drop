/** What keys and pad do at Watt's counter. Where the arrows lead stands in keys.ts. */
import type { Key } from '../../engine/input.ts';
import { Nav } from '../../ui/nav.ts';
import type { Counter } from './counter.ts';
import { ways, type Places } from './keys.ts';

/**
 * Whoever hurries the last things that she says in her sleep goes on pressing for a moment, and that must not buy anything.
 * Nobody can read what is for sale in less time, with keys or with a mouse.
 */
export const FIRST_LOOK_MS = 900;

/** Everything here costs dust, so nothing is chosen in the beginning. */
export function navigate(counter: Counter): Nav {
  const { g, hand, newspaper, table } = counter;
  let nav: Nav | null = null;
  const { rows, first, beyond } = ways(placesOf(counter), () => nav?.el ?? null);

  /** The key of the notebook at the table. Here lies something else to read. */
  const readsTheNews = (key: Key): boolean => {
    if (key !== 'note' || counter.album) return false;
    newspaper.read();
    return true;
  };

  /** With nothing chosen, Enter only shows where you are. */
  const looksFirst = (key: Key): boolean => {
    if (key !== 'ok' || !nav || (nav.el && nav.open(nav.el))) return false;
    const isFirst = !nav.el;
    nav.focus(first?.());
    nav.grace.begin(isFirst ? FIRST_LOOK_MS : 0);
    return true;
  };

  nav = new Nav(g, table.hud.el, {
    rows,
    first,
    calm: true,
    key: (key) => hand.key(key) || readsTheNews(key) || looksFirst(key),
    edge: (dir) => {
      const further = beyond(dir);
      if (further) nav?.focus(further);
      return !!further;
    },
  });
  return nav;
}

function placesOf(counter: Counter): Places {
  const { goods, mine, newspaper, offers, pockets, tomorrow, wayOut } = counter;
  const { trick, sticker, fuse, others, kiss } = goods.all;
  return {
    onYourString: mine.sockets,
    kiss: kiss.el,
    newspaper: newspaper.el,
    onTheCable: offers.all.map(({ el }) => el),
    inYourPockets: () => pockets.things,
    notes: tomorrow.notes.all,
    goods: [trick.el, sticker.el, fuse.el, others.el],
    wayOut,
  };
}
