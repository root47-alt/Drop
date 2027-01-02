/** The very first start. One sheet of paper before anything else: the language, and the two switches that matter. */
import type { P2 } from '../../art/brush.ts';
import { BEFORE_SHE_COMES } from '../../content/title.ts';
import { h } from '../../engine/dom.ts';
import { speak, spoken } from '../../engine/langs.ts';
import type { Game } from '../../game.ts';
import { snug, whole } from '../../ui/loud.ts';
import { Nav } from '../../ui/nav.ts';
import { btn, flip, lettering, pic } from '../../ui/parts.ts';
import { area, INK, line, paper, PINK, solid, svg, swash, tape } from '../../ui/scrawl.ts';
import './welcome.css';

const WIDE = 1010;
const HIGH = 850;
/** More languages than this, and their names are written smaller. */
const A_FEW = 2;
/** She already waits at the window, far away on the right. */
const AT_THE_WINDOW = { x: -470, y: -96, zoom: 1.7 } as const;
const HER_EYES = { x: 1360, y: 330 } as const;
/** Where she looks before the mouse has moved: at the sheet. */
const AT_THE_SHEET = { x: -0.5, y: 0.3 } as const;

/** Resolves when the window is open, in the dark. By then there is a save file, so nobody sees this page twice. */
export async function welcome(g: Game): Promise<void> {
  const stopWatching = letHerWait(g);
  await new Promise<void>((done) => new Sheet(g, done));
  await g.dir.tween(420, (part) => {
    g.gfx.post.fade = part;
  });
  stopWatching();
}

/** Two eyes in the night, and they follow the mouse. */
function letHerWait(g: Game): () => void {
  const { world } = g;
  const { lumi } = world;
  world.outside = world.peek = true;
  world.showTable = 0;
  world.dusk = 0.5;
  world.look(AT_THE_WINDOW.x, AT_THE_WINDOW.y, AT_THE_WINDOW.zoom, true);
  lumi.pose({ eyes: 'wide', ant: 'up', wings: 'open', body: 'sit' });
  lumi.snap();
  g.gfx.post.fade = 0;
  g.snd.ambience('night');
  const follow = (): void => {
    const { x, y } = g.input.p;
    const isOnTheStage = x > -999;
    lumi.gaze = isOnTheStage ? { x: (x - HER_EYES.x) / 900, y: (y - HER_EYES.y) / 600 } : AT_THE_SHEET;
  };
  g.ticks.add(follow);
  return () => {
    g.ticks.delete(follow);
    world.outside = world.peek = false;
    world.showTable = 1;
    world.dusk = 0;
  };
}

class Sheet {
  private readonly el = h('div.tm.tm-hello');
  private readonly nav: Nav;
  private isOver = false;

  constructor(
    private readonly g: Game,
    private readonly done: () => void,
  ) {
    g.ui.hud.append(this.el);
    this.write();
    this.nav = new Nav(g, this.el, { first: () => this.tab(g.data.settings.lang) });
    this.el.animate([{ transform: 'translateY(900px) rotate(6deg)' }, { transform: 'none' }], {
      duration: 460,
      easing: 'cubic-bezier(.2, 1.2, .4, 1)',
    });
  }

  private tab(lang: string): HTMLElement | null {
    return this.el.querySelector(`[data-lang="${lang}"]`);
  }

  private get start(): HTMLElement | null {
    return this.el.querySelector('.start');
  }

  /** Once for every language that somebody tries. */
  private write(): void {
    const { g } = this;
    const words = BEFORE_SHE_COMES;
    this.el.replaceChildren(
      h(
        'div.sheet0',
        { html: svg(WIDE, HIGH, paper(WIDE, HIGH, EATEN_PAPER)) },
        h('div.tp', { html: svg(230, 64, tape(230, 64, 7)) }),
        h('h1', null, lettering(g.tr(words.title), 5)),
        this.languages(),
        this.flashes(),
        this.shaking(),
        h('p.phones', null, pic(headphones(), 128, 122), h('span', null, ...whole(g.tr(words.headphones)))),
        h('p.later', null, ...whole(g.tr(words.later))),
      ),
      btn(g.tr(words.openTheWindow), () => this.open(), { seed: 7, go: 'start', cls: 'start', key: 'ok' }),
    );
    snug(this.el.querySelector<HTMLElement>('.phones span:last-child')!, 92);
    this.brush();
  }

  // ---------------------------------------------------------------- the languages
  private languages(): HTMLElement {
    const { lang } = this.g.data.settings;
    const tabs = spoken.map(({ id, name }, i) =>
      h(
        `button.lang.lang-${id}${id === lang ? '.yes' : ''}`,
        { 'data-lang': id, 'data-perch': 'inside', onclick: () => this.choose(id) },
        h('span'),
        lettering(name, i * 2 + 2),
      ),
    );
    return h(`div.langs${spoken.length > A_FEW ? '.many' : ''}`, null, ...tabs);
  }

  private choose(id: (typeof spoken)[number]['id']): void {
    const { g } = this;
    const { settings } = g.data;
    g.snd.sfx('stamp');
    g.snd.sfx('pencil');
    if (id === settings.lang) {
      // "Yes, this one." With keys that is an answer too, and it leads on.
      if (g.input.mode === 'keys') this.nav.focus(this.start);
      return;
    }
    void speak(id).then((canSpeak) => {
      if (!canSpeak) return;
      settings.lang = id;
      g.apply();
      g.store();
      if (this.isOver) return;
      this.write();
      this.nav.focus(this.tab(id), true);
    });
  }

  /** The stroke of the brush behind the language that counts. A little longer than the word, or its last letter would lie where the brush runs dry. */
  private brush(): void {
    const mine = this.el.querySelector<HTMLElement>('.lang.yes');
    if (!mine) return;
    const areMany = spoken.length > A_FEW;
    const wide = mine.offsetWidth + (areMany ? 62 : 0);
    const high = areMany ? 104 : 120;
    const seed = this.g.data.settings.lang === 'es' ? 8 : 3;
    const stroke = swash(wide, high, { seed, fill: PINK, edge: INK, run: areMany ? 0.06 : 0.25 });
    mine.firstElementChild!.innerHTML = svg(wide, high, stroke);
  }

  // ---------------------------------------------------------------- the two switches
  private flashes(): HTMLElement {
    const { g } = this;
    const { settings } = g.data;
    const set = (isOn: boolean): void => {
      settings.flash = isOn;
      g.apply();
    };
    const button = flip(() => settings.flash, set, g.tr(BEFORE_SHE_COMES.flashes), g, 2);
    return withWords(button, g.tr(BEFORE_SHE_COMES.flashesMean));
  }

  private shaking(): HTMLElement {
    const { g } = this;
    const { settings } = g.data;
    const set = (isOn: boolean): void => {
      settings.shake = isOn;
      g.apply();
      if (isOn) this.shake();
    };
    const button = flip(() => settings.shake, set, g.tr(BEFORE_SHE_COMES.shake), g, 3);
    return withWords(button, g.tr(BEFORE_SHE_COMES.shakeMeans));
  }

  private shake(): void {
    this.g.world.shake(0.7);
    this.el.firstElementChild?.animate(
      [
        { transform: 'translate(-9px, 4px) rotate(-2deg)' },
        { transform: 'translate(8px, -5px) rotate(-.6deg)' },
        { transform: 'rotate(-1.4deg)' },
      ],
      { duration: 260 },
    );
  }

  // ---------------------------------------------------------------- out
  private open(): void {
    const { g } = this;
    this.isOver = true;
    g.store();
    g.snd.sfx('ui_ok');
    this.nav.end();
    g.snd.sfx('window_open');
    this.done();
    const falls = this.el.animate(
      [{ transform: 'none' }, { transform: 'translateY(1100px) rotate(-7deg)' }],
      { duration: 320, easing: 'ease-in', fill: 'forwards' },
    );
    falls.onfinish = () => this.el.remove();
  }
}

/** What a switch means, in small letters below its name. */
function withWords(button: HTMLElement, words: string): HTMLElement {
  button.querySelector('.lb')!.append(h('small', null, words));
  return button;
}

/** A moth has been here before. */
const EATEN_PAPER: Parameters<typeof paper>[2] = {
  seed: 21,
  torn: 'b',
  drop: 16,
  line: 6.5,
  eaten: 'br',
  bites: [
    [846, 664, 17],
    [742, 772, 11],
  ],
};

function headphones(): string {
  const bow = line(
    [
      [26, 66, 9],
      [25, 36, 13],
      [62, 13, 15],
      [103, 34, 14],
      [103, 66, 10],
    ],
    INK,
    2,
  );
  const shine = line(
    [
      [28, 44, 0],
      [46, 24, 4],
      [70, 17, 0],
    ],
    '#b7a9d6',
    3,
  );
  const cable = line(
    [
      [20, 106, 4],
      [18, 116, 5],
      [34, 118, 5],
      [44, 112, 1],
    ],
    INK,
    5,
  );
  return bow + shine + cup(-1) + cup(1) + cable;
}

/** The left one (-1) or the right one (1). */
function cup(side: 1 | -1): string {
  const isRight = side > 0;
  const shape: P2[] = [
    [2, 60],
    [18, 54],
    [27, 62],
    [28, 92],
    [20, 104],
    [4, 100],
    [-4, 80],
  ];
  const edge = shape.map(([x, y]): P2 => [64 + side * (30 + x), y]);
  const from = isRight ? 100 : 24;
  const shade: P2[] = [
    [from + 12, 50],
    [from + 30, 60],
    [from + 24, 110],
    [from, 110],
  ];
  const light = line(
    [
      [64 + side * 38, 66, 0],
      [64 + side * 34, 78, 6],
      [64 + side * 38, 92, 0],
    ],
    '#ffb3cf',
    3,
  );
  return solid(edge, PINK, area(shade, '#a3215f') + light, 8, isRight ? 3 : 6);
}
