import { KEYS, SWITCH } from '../content/buttons.ts';
import { h } from '../engine/dom.ts';
import { getLang, tr } from '../engine/i18n.ts';
import { weigh, words } from '../engine/words.ts';
import type { Game } from '../game.ts';
import { Nav, type NavOpt } from './nav.ts';
import {
  CREAM,
  INK,
  PINK,
  area,
  at,
  dice,
  doodle,
  drift,
  line,
  paper,
  poly,
  edges,
  solid,
  spot,
  svg,
  swash,
  tape,
  uri,
  wob,
  type Doodle,
  type Sheet,
} from './scrawl.ts';
import type { P2, P3 } from '../art/brush.ts';
import { snug, whole } from './loud.ts';

/** Pieces that the title, the pause sheet, the options and the collection are built from. All of them are ink, none of them is a box. */

/** Hand lettering: every letter stands a little crooked. A line ends between words, also where words have no spaces. */
export function lettering(text: string, seed = 1, k = 1): HTMLElement {
  const e = h('span.tm-let', { 'aria-label': text });
  let n = 0;
  for (const { s: w, space } of words(text, getLang())) {
    if (space) {
      e.append(' ');
      continue;
    }
    const b = h('span.tm-w', { 'aria-hidden': 'true' });
    for (const ch of w) {
      const s = n++ + seed * 17;
      b.append(
        h(
          'i',
          {
            style: `transform:translateY(${(wob(s, 3) * 0.035 * k).toFixed(3)}em) rotate(${(wob(s, 5) * 3.4 * k).toFixed(1)}deg)`,
          },
          ch,
        ),
      );
    }
    e.append(b);
  }
  return e;
}
/** Paints the background of an element that is on the screen: before that it has no size. */
export function paint(e: HTMLElement, f: (w: number, h: number) => string): void {
  const w = e.offsetWidth,
    hh = e.offsetHeight;
  if (w && hh) e.style.backgroundImage = uri(w, hh, f(w, hh));
}
/** The black or pink brush stroke behind a word. */
export const stripe = (e: HTMLElement, seed: number, fill: string, edge: string, dry: number): void =>
  paint(e, (w, hh) => swash(w, hh, { seed, fill, edge, dry, run: 0.3 }));
export const note = (e: HTMLElement, o: Sheet): void => paint(e, (w, hh) => paper(w, hh, o));
/** The cap of a key. With a pad in the hands it shows that button instead (menu.css). */
const CAPS = {
  ok: ['A', KEYS.enter],
  light: ['X', KEYS.space],
  /** Out of a window. */ back: ['B', 'Esc'],
  /** Out of a scene, where Esc is the menu. */ del: ['B', KEYS.backspace],
  prev: ['LB', 'Q'],
  next: ['RB', 'E'],
  help: ['LB', 'H'],
  skip: ['RB', 'Shift'],
  arrows: ['PAD', '\u25C0 \u25B6'],
  updown: ['PAD', '\u25B2 \u25BC'],
} as const;
export const cap = (k: keyof typeof CAPS): HTMLElement => {
  const [b, t] = CAPS[k];
  return h(`kbd.kc${k === 'updown' ? '.up' : ''}`, { 'data-b': b }, typeof t === 'string' ? t : tr(t));
};
export const pic = (inner: string, w: number, hh: number, cls = ''): HTMLElement =>
  h(`span.tm-pic${cls ? '.' + cls : ''}`, { html: svg(w, hh, inner), 'aria-hidden': 'true' });
export const doodlePic = (k: Doodle, size: number, c = INK, w = 5, seed = 1, cls = ''): HTMLElement =>
  h(`span.tm-pic${cls ? '.' + cls : ''}`, {
    html: `<svg viewBox="-6 -6 112 112" width="${size}" height="${size}">${doodle(k, c, w, seed)}</svg>`,
    'aria-hidden': 'true',
  });

/** A photo on its own sheet of paper, with a line of handwriting below. `body` is a canvas or a picture. */
export function print(
  body: HTMLElement,
  w: number,
  hh: number,
  o: { seed?: number; cap?: string; pad?: number; foot?: number; cls?: string } = {},
): HTMLElement {
  const s = o.seed ?? 1,
    p = o.pad ?? 20,
    f = o.foot ?? 78,
    W = w + p * 2 + 32,
    H = hh + p + f + 32;
  const edge: P2[] = [];
  const run = (a: P2, b: P2, q: number): void => {
    for (let i = 0; i < 6; i++) {
      const t = i / 6;
      edge.push([
        a[0] + (b[0] - a[0]) * t + drift(t * 3 + q, s) * 2.6,
        a[1] + (b[1] - a[1]) * t + drift(t * 3 + q, s + 4) * 2.6,
      ]);
    }
  };
  run([3, 3], [w - 3, 2], 1);
  run([w - 3, 2], [w - 2, hh - 3], 5);
  run([w - 2, hh - 3], [2, hh - 2], 9);
  run([2, hh - 2], [3, 3], 13);
  body.style.cssText += `;position:absolute;left:0;top:0;width:${w}px;height:${hh}px;clip-path:polygon(${edge.map((q) => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join(',')})`;
  const cap =
    o.cap === undefined
      ? null
      : h(`span.cap${weigh(o.cap) > 21 ? '.long' : ''}`, { style: `height:${f}px` }, o.cap);
  if (cap?.classList.contains('long'))
    requestAnimationFrame(() => {
      if (cap.isConnected) snug(cap, f - 8);
    });
  return h(
    `div.tm-print${o.cls ? '.' + o.cls : ''}`,
    { style: `width:${W}px;height:${H}px` },
    h('span.sheet1', {
      html: svg(W, H, paper(W, H, { seed: s, fill: '#fffaf0', drop: 9, line: 4.5, bow: 0.5 })),
    }),
    h(
      'span.shot',
      { style: `left:${p + 16}px;top:${p + 16}px` },
      body,
      h('span.rim', {
        html: svg(
          w,
          hh,
          edges(
            [
              [3, 3],
              [w - 3, 2],
              [w - 2, hh - 3],
              [2, hh - 2],
            ],
            Math.max(4.5, Math.min(8, w / 90)),
            s,
            4,
          ),
        ),
      }),
    ),
    cap,
  );
}
/** Cut out of a magazine with bad scissors: a pale edge, an ink line, a shadow. */
export function cutout(body: HTMLElement, w: number, hh: number, seed = 1): HTMLElement {
  const n = 15,
    ring = (k: number): P2[] =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * 6.283 + 0.2,
          c = Math.cos(a),
          z = Math.sin(a),
          q = 1 / Math.max(Math.abs(c), Math.abs(z)) ** 0.62;
        return [
          w / 2 + c * q * (w / 2) * (0.82 + 0.1 * dice(i, seed)) * k,
          hh / 2 + z * q * (hh / 2) * (0.82 + 0.1 * dice(i, seed + 7)) * k,
        ] as P2;
      });
  const inner = ring(0.94),
    outer = ring(1.06),
    o3 = [...outer, outer[0]].map((q, i) => [q[0], q[1], 5 + 3 * dice(i, seed + 3)] as P3);
  body.style.cssText += `;position:absolute;left:0;top:0;width:${w}px;height:${hh}px;clip-path:polygon(${inner.map((q) => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join(',')})`;
  return h(
    'span.tm-cut',
    { style: `width:${w}px;height:${hh}px` },
    h('span', {
      html: svg(
        w,
        hh,
        at(poly(outer), INK, 'transform="translate(9 12)"') +
          at(poly(outer), '#fffaf0') +
          line(o3, INK, seed, 0.6),
      ),
    }),
    body,
  );
}

export interface BtnOpt {
  seed?: number;
  /** Colour of the brush stroke. */ fill?: string;
  icon?: Doodle;
  go?: string;
  danger?: boolean;
  cls?: string;
  sub?: string;
  /** Paper instead of a brush stroke. */ paper?: boolean;
  /** The key that does the same. */ key?: keyof typeof CAPS;
}
/** Two skins for one button: how it lies there, and how it looks while it is chosen. In every menu pink means: this one. (menu.css) */
export const skins = (
  e: HTMLElement,
  rest: (w: number, h: number) => string,
  on: (w: number, h: number) => string,
): void => {
  const w = e.offsetWidth,
    hh = e.offsetHeight;
  if (!w || !hh) return;
  e.style.setProperty('--rest', uri(w, hh, rest(w, hh)));
  e.style.setProperty('--on', uri(w, hh, on(w, hh)));
};
/** A button that is one stroke of ink (or one scrap of paper) with crooked letters on it. A `fill` of PINK is the answer we suggest: it is pink until something else is chosen. */
export function btn(text: string, fn: (e: HTMLElement) => void, o: BtnOpt = {}): HTMLElement {
  const s = o.seed ?? 1,
    b = h(
      `button.tm-btn${o.paper ? '.scrap' : ''}${o.fill === PINK ? '.hot' : ''}${o.cls ? '.' + o.cls : ''}`,
      {
        onclick: () => fn(b),
        ...(o.go !== undefined ? { 'data-go': o.go } : {}),
        ...(o.danger ? { 'data-danger': '' } : {}),
      },
      o.icon ? doodlePic(o.icon, 56, o.paper ? INK : CREAM, 7, s, 'ic') : null,
      h('span.tx', null, lettering(text, s)),
      o.sub ? h('small', null, ...whole(o.sub)) : null,
      o.key ? cap(o.key) : null,
    );
  const dress = (): void => {
    if (o.paper)
      skins(
        b,
        (w, hh) => paper(w, hh, { seed: s + 2, fill: o.fill ?? CREAM, drop: 7, line: 4.5, bow: 0.8 }),
        (w, hh) => paper(w, hh, { seed: s + 2, fill: '#ff8fb8', drop: 9, line: 6, bow: 0.8 }),
      );
    else
      skins(
        b,
        (w, hh) => swash(w, hh, { seed: s, fill: INK, edge: PINK, run: 0.16 }),
        (w, hh) => swash(w, hh, { seed: s, fill: PINK, edge: INK, run: 0.16 }),
      );
  };
  requestAnimationFrame(dress);
  if (o.key)
    requestAnimationFrame(() => {
      /* the cap comes and goes with the keys, and the stroke grows with it */ new ResizeObserver((_e, q) => {
        if (b.isConnected) dress();
        else q.disconnect();
      }).observe(b);
    });
  return b;
}

/** A sheet of paper over the frozen game. Resolves when it is closed. */
export interface Pane {
  el: HTMLElement;
  page: HTMLElement;
  nav: Nav;
  close: () => void;
  done: Promise<void>;
}
export interface WinOpt {
  w: number;
  h: number;
  x?: number;
  y?: number;
  rot?: number;
  sheet?: Sheet;
  cls?: string;
  tape?: boolean;
  /** Where the focus starts. Asked again once the page has been filled by the caller. */ first?: (
    page: HTMLElement,
  ) => HTMLElement | null;
  /** See Nav. Asked while the page may still be empty. */ rows?: (page: HTMLElement) => HTMLElement[][];
  round?: boolean;
  turn?: NavOpt['turn'];
  edge?: NavOpt['edge'];
  bare?: boolean;
  key?: NavOpt['key'];
  dim?: number;
  from?: 'left' | 'right' | 'top' | 'bottom';
  onClose?: () => void;
}
export function win(g: Game, o: WinOpt): Pane {
  const x = o.x ?? (1920 - o.w) / 2,
    y = o.y ?? (1080 - o.h) / 2,
    r = o.rot ?? -1,
    page = h('div.tm-page', {
      style: `left:${x}px;top:${y}px;width:${o.w}px;height:${o.h}px;--r:${r}deg;--fx:${{ left: -140, right: 140, top: 0, bottom: 0 }[o.from ?? 'bottom']}%;--fy:${{ left: 6, right: 6, top: -130, bottom: 130 }[o.from ?? 'bottom']}%`,
    });
  const back = h('div.tm-paper', {
    html: svg(o.w, o.h, paper(o.w, o.h, { seed: 3, drop: 14, line: 6, ...o.sheet })),
  });
  page.append(back);
  if (o.tape !== false)
    page.append(
      h('div.tm-tape', {
        html: svg(210, 62, tape(210, 62, 4)),
        style: `left:${o.w / 2 - 105}px;top:-24px;transform:rotate(2deg)`,
      }),
    );
  const el = h(
    `div.tm.tm-win${o.cls ? '.' + o.cls : ''}`,
    null,
    h('div.tm-dim', { style: `--dim:${o.dim ?? 0.62}` }),
    page,
  );
  g.ui.root.append(el);
  let open = true,
    res: () => void = () => {};
  const done = new Promise<void>((d) => {
    res = d;
  });
  const close = (): void => {
    if (!open) return;
    open = false;
    nav.end();
    el.classList.add('out');
    g.snd.sfx('page', { vol: 0.5, rate: 0.9 });
    o.onClose?.();
    res();
    setTimeout(() => el.remove(), 260);
  };
  const nav: Nav = new Nav(g, el, {
    modal: true,
    back: close,
    first: () => o.first?.(page) ?? null,
    key: o.key,
    ...(o.rows ? { rows: () => o.rows!(page) } : {}),
    round: o.round,
    turn: o.turn,
    edge: o.edge,
    bare: o.bare,
  });
  queueMicrotask(() => {
    if (open && !nav.el && g.input.mode === 'keys') nav.focus(o.first?.(page) ?? nav.list()[0], true);
  });
  return { el, page, nav, close, done };
}
/** One question, two answers. True means yes. The careful answer is chosen first, and where something can be lost for good it is the pink one. */
export function ask(
  g: Game,
  text: string,
  yes: string,
  no: string,
  o: {
    danger?: boolean;
    /** A run goes: not everything, but the pink stroke is not on that either. */ loss?: boolean;
    sub?: string;
  } = {},
): Promise<boolean> {
  const keep = o.danger || o.loss;
  return new Promise((r) => {
    let v = false;
    const w = win(g, {
      w: 980,
      h: 470,
      rot: 1.4,
      cls: 'tm-ask',
      sheet: { seed: 9, torn: 'b', drop: 16 },
      dim: 0.5,
      first: (p) => p.querySelector<HTMLElement>('.stay'),
      onClose: () => r(v),
    });
    const stay = btn(
      no,
      () => {
        g.snd.sfx('ui_back');
        w.close();
      },
      { seed: 5, go: 'stay', cls: 'big.stay', ...(keep ? { fill: PINK, edge: INK } : {}) },
    );
    const row = h(
      'div.row',
      null,
      btn(
        yes,
        () => {
          v = true;
          g.snd.sfx('ui_ok');
          w.close();
        },
        {
          seed: 8,
          ...(keep ? {} : { fill: PINK }),
          danger: o.danger,
          go: o.danger ? undefined : 'yes',
          cls: 'big',
        },
      ),
      stay,
    );
    w.page.append(h('p.q', null, ...whole(text)), o.sub ? h('p.s', null, ...whole(o.sub)) : '', row);
    g.snd.sfx('page', { vol: 0.7 });
    const two = [...row.children] as HTMLElement[];
    for (let s = 60; s > 42 && two[0]!.offsetWidth + two[1]!.offsetWidth > 860;) {
      s--;
      for (const b of two) b.style.fontSize = `${s}px`;
    } // both have to stay on the paper
  });
}

// ---------------------------------------------------------------- the controls of the options page
/** A lamp switch. In a `panel` several of them stand side by side with the word below. */
export function flip(
  on: () => boolean,
  set: (v: boolean) => void,
  label: string,
  g: Game,
  seed = 1,
  panel = false,
): HTMLElement {
  const face = h('span.sw'),
    lb = h('span.lb', null, ...(panel ? whole(label) : [label])) as HTMLElement;
  /* フルスクリーン stays in one piece */ const draw = (): void => {
    const v = on();
    face.innerHTML = svg(154, 104, switchArt(v, seed));
    e.classList.toggle('yes', v);
    e.setAttribute('aria-pressed', String(v));
    state.textContent = g.tr(v ? SWITCH.on : SWITCH.off);
  };
  const state = h('em');
  const e = h(
    `button.tm-flip${panel ? '.panel' : ''}`,
    {
      onclick: () => {
        set(!on());
        g.snd.sfx(on() ? 'bulb_on' : 'bulb_off', { vol: 0.5 });
        draw();
        face.animate([{ transform: 'scale(1.18) rotate(-4deg)' }, { transform: 'none' }], {
          duration: 220,
          easing: 'cubic-bezier(.2,1.7,.4,1)',
        });
      },
      ...(panel ? {} : { 'data-lr': '' }),
    },
    lb,
    face,
    state,
  ) as HTMLElement;
  if (panel)
    requestAnimationFrame(() => {
      if (lb.isConnected) snug(lb, 120, 214);
    });
  e.addEventListener('lr', (ev) => {
    if ((ev as CustomEvent<number>).detail > 0 !== on()) e.click();
  });
  draw();
  return e;
}
/** A small lamp whose cap is at (x, 0). */
function lampArt(x: number, on: boolean, s: number): string {
  const glass: P2[] = [
    [x - 10, 20],
    [x - 24, 34],
    [x - 29, 52],
    [x - 20, 72],
    [x, 80],
    [x + 20, 72],
    [x + 29, 52],
    [x + 24, 34],
    [x + 10, 20],
  ];
  return (
    at(
      poly([
        [x - 12, 2],
        [x + 12, 1],
        [x + 11, 23],
        [x - 11, 23],
      ]),
      INK,
      `stroke="${INK}" stroke-width="7" stroke-linejoin="round"`,
    ) +
    line(
      [
        [x - 11, 7, 3],
        [x, 9, 6],
        [x + 11, 6, 3],
      ],
      '#b7a9d6',
      s,
    ) +
    line(
      [
        [x - 10, 16, 3],
        [x, 18, 6],
        [x + 10, 15, 3],
      ],
      '#8d7fb8',
      s + 1,
    ) +
    solid(
      glass,
      on ? '#ffc94f' : '#8d84ab',
      area(
        [
          [x + 6, 14],
          [x + 40, 30],
          [x + 40, 86],
          [x - 20, 86],
          [x + 10, 70],
          [x + 18, 46],
        ],
        on ? '#f2992c' : '#6a6090',
      ) +
        (on ? spot(x - 4, 50, 15, '#fff3b8', s, 1.1) : '') +
        line(
          [
            [x - 7, 22, 1.4],
            [x - 11, 46, 3],
            [x - 5, 54, 3],
            [x - 1, 42, 3],
            [x + 4, 54, 3],
            [x + 10, 45, 3],
            [x + 7, 22, 1.4],
          ],
          on ? '#d9551e' : '#4d4470',
          s,
        ) +
        line(
          [
            [x - 16, 60, 0],
            [x - 19, 46, 6],
            [x - 10, 32, 0],
          ],
          on ? '#fff' : '#cfc7e4',
          s,
        ),
      7,
      s,
    )
  );
}
/** A lamp on a stroke of the brush: pushed to the right it is lit. */
function switchArt(on: boolean, s: number): string {
  const x = on ? 110 : 42,
    track = (w: number, c: string, q: number, k = 0): string =>
      line(
        [
          [22 + k, 61 + wob(s, 6) * 2, w * 0.7],
          [34 + k, 60, w],
          [76, 62 + wob(s, 2) * 2, w * 0.94],
          [120 - k, 60, w],
          [132 - k, 61 + wob(s, 4) * 2, w * 0.68],
        ],
        c,
        q,
        0.9,
      );
  return (
    (on ? spot(x, 60, 44, '#ffe7a3', s + 5) : '') +
    track(48, INK, s) +
    track(33, on ? PINK : '#b7a9d6', s, 4) +
    line(
      [
        [28, 52, 0],
        [60, 49, 6],
        [on ? 74 : 122, 51, 0],
      ],
      on ? '#ff9dc0' : '#e0d8ee',
      s + 3,
    ) +
    `<g transform="translate(0 10)">${lampArt(x, on, s)}</g>`
  );
}
/** An ink line with a moth on it. The nearer she is to the lamp, the brighter the lamp. */
export function slider(
  get: () => number,
  set: (v: number) => void,
  label: string,
  g: Game,
  seed = 1,
  done: () => void = () => {},
): HTMLElement {
  const W = 470,
    X0 = 24,
    X1 = 384,
    fill = h('span.fill'),
    knob = h('span.knob', { html: svg(92, 92, mothArt(seed)) }),
    lit = h('i', {
      html: svg(
        110,
        110,
        `<g transform="translate(55 6)">${spot(0, 50, 47, '#ffe7a3', seed)}${lampArt(0, true, seed)}</g>`,
      ),
    }),
    lamp = h(
      'span.lamp',
      null,
      h('i', { html: svg(110, 110, `<g transform="translate(55 6)">${lampArt(0, false, seed)}</g>`) }),
      lit,
    ),
    num = h('em');
  const rail = h(
    'span.rail',
    {
      html: svg(
        W,
        92,
        line(
          [
            [14, 50, 3],
            [120, 47, 8],
            [260, 51, 8],
            [390, 48, 4],
          ],
          INK,
          seed,
        ) +
          [0, 1, 2, 3, 4]
            .map((i) =>
              line(
                [
                  [X0 + i * 90, 60, 2],
                  [X0 + i * 90 + wob(i, seed) * 2, 72, 5],
                ],
                INK,
                i,
              ),
            )
            .join(''),
      ),
    },
    fill,
    lamp,
    knob,
  );
  const e = h('button.tm-slide', { 'data-lr': '' }, h('span.lb', null, label), rail, num) as HTMLElement;
  const draw = (): void => {
    const v = get(),
      x = X0 + v * (X1 - X0);
    knob.style.transform = `translate(${x - 46}px, ${-8 - Math.sin(v * 3.14) * 5}px) rotate(${8 + v * 14}deg)`;
    fill.style.width = `${x - 12}px`;
    lit.style.opacity = v > 0.02 ? String(0.25 + v * 0.75) : '0';
    num.textContent = String(Math.round(v * 10));
  };
  const put = (v: number): void => {
    const q = Math.round(Math.max(0, Math.min(1, v)) * 20) / 20;
    if (q === get()) return;
    set(q);
    draw();
    g.snd.sfx('ui_move', { vol: 0.5, rate: 0.8 + q * 0.6 });
    done();
  };
  e.addEventListener('lr', (ev) => put(get() + (ev as CustomEvent<number>).detail * 0.1));
  let id = -1;
  const at = (ev: PointerEvent): number => {
    const b = rail.getBoundingClientRect(),
      s = g.stage,
      a = s.map(b.left, b.top),
      c = s.map(b.right, b.bottom),
      p = s.map(ev.clientX, ev.clientY);
    return (p.x - Math.min(a.x, c.x) - X0) / (X1 - X0);
  };
  rail.addEventListener('pointerdown', (ev) => {
    id = ev.pointerId;
    try {
      rail.setPointerCapture(id);
    } catch {
      /* fine without */
    }
    knob.classList.add('hold');
    put(at(ev));
    ev.preventDefault();
  });
  rail.addEventListener('pointermove', (ev) => {
    if (ev.pointerId === id) put(at(ev));
  });
  const end = (ev: PointerEvent): void => {
    if (ev.pointerId !== id) return;
    id = -1;
    knob.classList.remove('hold');
    done();
  };
  rail.addEventListener('pointerup', end);
  rail.addEventListener('pointercancel', end);
  draw();
  return e;
}
/** One of a few words. The chosen one is circled. With a mouse every word is a button; with keys the whole row is one stop and left and right move the circle, so that nothing else on the page can look chosen. `late`: waits until the circle stands still, for something that takes a while. */
export function picker<A>(
  items: readonly { v: A; t: string; cls?: string }[],
  get: () => A,
  set: (v: A) => void,
  label: string,
  g: Game,
  seed = 1,
  late = 0,
): HTMLElement {
  const row = h('span.opts'),
    e = h('div.tm-pick.hit', { 'data-lr': '' }, h('span.lb', null, label), row);
  let now = Math.max(
      0,
      items.findIndex((x) => x.v === get()),
    ),
    wait = 0;
  const n = items.length;
  const to = (i: number, ms = 0): void => {
    now = (i + n) % n;
    g.snd.sfx('pencil', { vol: 0.7 });
    draw();
    clearTimeout(wait);
    const v = items[now].v;
    if (ms)
      wait = window.setTimeout(() => {
        if (e.isConnected) set(v);
      }, ms);
    else set(v);
  };
  const bs = items.map(
    (x, i) =>
      h(
        `button.tm-opt${x.cls ? '.' + x.cls : ''}`,
        {
          onclick: (ev: Event) => {
            ev.stopPropagation();
            to(i);
          },
        },
        lettering(x.t, seed + i, 0.6),
      ) as HTMLElement,
  );
  row.append(...bs);
  e.addEventListener('lr', (ev) => to(now + (ev as CustomEvent<number>).detail, late));
  e.addEventListener('click', () => to(now + 1, late));
  const draw = (): void =>
    bs.forEach((b, i) => {
      const on = i === now;
      b.classList.toggle('yes', on);
      b.setAttribute('aria-pressed', String(on));
      if (on)
        requestAnimationFrame(() => {
          if (i === now) paint(b, (w, hh) => loop(w, hh, seed + i));
        });
      else b.style.backgroundImage = '';
    });
  requestAnimationFrame(() => {
    for (let s = 42; s > 32 && !e.classList.contains('rows') && row.offsetWidth > 604;)
      row.style.setProperty('--fs', `${--s}px`);
    draw();
  });
  return e;
}
/** A word circled in one go with a red pen. Fuller than an ellipse, so that it keeps off the first and the last letter. */
export const loop = (w: number, hh: number, seed = 1, c = '#d9155a'): string =>
  line(
    Array.from({ length: 17 }, (_, i) => {
      const t = i / 16,
        a = -2.5 + t * 6.9,
        kx = w / 2 - 9 - 5 * dice(i, seed),
        ky = hh / 2 - 9 - 5 * dice(i, seed + 3),
        q = (v: number): number => Math.sign(v) * Math.abs(v) ** 0.72;
      return [
        w / 2 + q(Math.cos(a)) * (kx + 3 - t * 3),
        hh / 2 + q(Math.sin(a)) * (ky - t * 4),
        3 + 3.4 * Math.sin(t * 3.1),
      ] as [number, number, number];
    }),
    c,
    seed,
  );
export function mothArt(s = 1): string {
  const wing = '#dfe5c8',
    P = (p: number[][]): string => p.map((q, i) => `${i ? 'L' : 'M'}${q[0]} ${q[1]}`).join('') + 'Z';
  const l = P([
      [45, 48],
      [30, 24],
      [10, 14],
      [5, 32],
      [16, 48],
      [32, 54],
      [20, 64],
      [24, 80],
      [36, 74],
      [45, 58],
    ]),
    r = P([
      [48, 48],
      [62, 24],
      [82, 13],
      [88, 31],
      [77, 48],
      [61, 54],
      [73, 64],
      [70, 80],
      [57, 74],
      [48, 58],
    ]);
  return (
    `<g class="wl"><path d="${l}" fill="${INK}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="${l}" fill="${wing}"/>${spot(20, 32, 6, PINK, s)}</g><g class="wr"><path d="${r}" fill="${INK}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="${r}" fill="${wing}"/>${spot(73, 32, 6, PINK, s + 1)}</g>` +
    line(
      [
        [46, 34, 8],
        [46.5, 50, 12],
        [47, 72, 4],
      ],
      INK,
      s,
    ) +
    line(
      [
        [45, 33, 2.6],
        [40, 20, 2.6],
        [30, 10, 1.6],
      ],
      INK,
      s,
    ) +
    line(
      [
        [48, 33, 2.6],
        [54, 20, 2.6],
        [63, 9, 1.6],
      ],
      INK,
      s + 1,
    )
  );
}
