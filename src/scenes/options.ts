/** The options: how loud, how fast, in which language, five switches, and the way to forget everything. The words: src/content/options.ts. */
import { BUTTONS } from '../content/buttons.ts';
import { OPTIONS } from '../content/options.ts';
import { h } from '../engine/dom.ts';
import { speak, spoken } from '../engine/langs.ts';
import { canFill, fillScreen, filled } from '../engine/shell.ts';
import { erase } from '../engine/store.ts';
import type { Game } from '../game.ts';
import type { Settings } from '../savefile.ts';
import { pace } from '../ui/line.ts';
import { ask, btn, cap, cutout, flip, lettering, picker, slider, win } from '../ui/parts.ts';
import { PINK, kissed, line, svg } from '../ui/scrawl.ts';
import { photo } from './photo.ts';
import './options.css';

/** Every switch works at once and is remembered at once. Opens over the title or over the pause sheet and resolves when it is closed. */
export async function openOptions(g: Game): Promise<void> {
  for (let at = ''; ;) {
    const again = await page(g, at);
    if (again === null) return;
    at = again;
  }
}

/** One showing of the page. After a change of language it is drawn again: the name of the control that had the focus comes back. */
function page(g: Game, at: string): Promise<string | null> {
  return new Promise((over) => {
    const s = g.data.settings;
    let again: string | null = null;
    const keep = (): void => g.store();
    const set = <K extends keyof Settings>(k: K, v: Settings[K], quiet = false): void => {
      s[k] = v;
      g.apply();
      if (!quiet) keep();
    };
    const w = win(g, {
      w: 1780,
      h: 1010,
      y: 34,
      rot: -0.5,
      cls: at ? 'tm-options.still' : 'tm-options',
      sheet: {
        seed: 14,
        eaten: 'tr',
        holes: 't',
        bites: [
          [58, 868, 19],
          [96, 914, 10],
        ],
      },
      first: (p) =>
        (at ? p.querySelector<HTMLElement>(at) : null) ?? p.querySelector<HTMLElement>('.tm-slide'),
      onClose: () => {
        keep();
        over(again);
      },
      round: true,
      // Down goes on where the left column ends: at the top of the right one. Left and right belong to the sliders and the circles.
      rows: (p) => {
        const all = (q: string): HTMLElement[] => [...p.querySelectorAll<HTMLElement>(q)];
        return [
          ...all('.tm-slide').map((e) => [e]),
          ...all('.tm-pick').map((e) => [e]),
          all('.flips > *'),
          all('.tm-btn'),
        ];
      },
    });
    const vol = (k: 'master' | 'music' | 'sfx' | 'voice' | 'amb', label: string, n: number): HTMLElement =>
      slider(
        () => s[k],
        (v) => {
          set(k, v, true);
          mood();
        },
        label,
        g,
        n,
        () => {
          keep();
          if (k === 'voice') g.snd.hum('yes');
          else if (k === 'sfx' || k === 'master') g.snd.sfx('bell', { vol: 0.6 });
        },
      );
    // Her note next to the kiss. Whoever turns her voice off gets her face instead of the kiss.
    const plea = h('p.plea');
    let hurt: boolean | null = null;
    const mood = (): void => {
      const off = s.voice === 0 || s.master === 0;
      if (off === hurt) return;
      const first = hurt === null;
      hurt = off;
      plea.classList.toggle('hurt', off);
      plea.replaceChildren(
        h(
          'span.kiss',
          off ? null : { html: svg(200, 130, kissed()) },
          off
            ? cutout(
                photo(
                  g,
                  {
                    pose: { eyes: 'cross', mouth: 'pout', ant: 'flat', wings: 'fold', body: 'back' },
                    zoom: 2.5,
                    y: 60,
                    tilt: -0.07,
                    back: [0.29, 0.12, 0.4],
                  },
                  520,
                  420,
                ),
                260,
                210,
                7,
              )
            : null,
        ),
        h('span', null, g.tr(off ? OPTIONS.iHeardThat : OPTIONS.leaveMyVoiceOn)),
      );
      if (!first) {
        g.snd.sfx(off ? 'ui_deny' : 'bulb_kiss', { vol: 0.6 });
        plea.firstElementChild!.animate([{ transform: 'rotate(26deg) scale(1.5)', opacity: 0 }, {}], {
          duration: 240,
          easing: 'cubic-bezier(.2,1.6,.4,1)',
        });
      }
    };
    const sample = h('p.sample');
    let run = 0;
    const type = (): void => {
      const id = ++run,
        text = g.tr(OPTIONS.sample),
        signs = [...text];
      sample.textContent = '';
      if (s.text > 5) {
        sample.textContent = text;
        return;
      }
      let i = 0;
      const go = (): void => {
        if (id !== run || !sample.isConnected) return;
        sample.textContent = signs.slice(0, ++i).join('');
        if (i < signs.length) setTimeout(go, 1000 / (pace('speech') * s.text));
      };
      go();
    };
    const left = h(
      'div.col.a',
      null,
      vol('master', g.tr(OPTIONS.everything), 1),
      vol('music', g.tr(OPTIONS.music), 2),
      vol('sfx', g.tr(OPTIONS.sounds), 3),
      vol('voice', g.tr(OPTIONS.herVoice), 4),
      vol('amb', g.tr(OPTIONS.room), 5),
    );
    const right = h(
      'div.col.b',
      null,
      picker(
        spoken.map((l) => ({ v: l.id, t: l.name, cls: `lang-${l.id}` })),
        () => s.lang,
        (v) => {
          if (v === s.lang) return;
          void speak(v).then((ok) => {
            if (!ok) return;
            set('lang', v);
            again = '.tongue';
            w.close();
          });
        },
        g.tr(OPTIONS.language),
        g,
        21,
        450,
      ),
      picker(
        [
          { v: 0.7, t: g.tr(OPTIONS.slow) },
          { v: 1, t: g.tr(OPTIONS.normal) },
          { v: 1.6, t: g.tr(OPTIONS.fast) },
          { v: 9, t: g.tr(OPTIONS.atOnce) },
        ],
        () => s.text,
        (v) => {
          set('text', v);
          type();
        },
        g.tr(OPTIONS.textSpeed),
        g,
        31,
      ),
      sample,
      h('p.rush', null, cap('skip'), h('span', null, g.tr(OPTIONS.hurry))),
      h(
        'div.flips',
        null,
        flip(
          () => s.flash,
          (v) => set('flash', v),
          g.tr(OPTIONS.flashes),
          g,
          2,
          true,
        ),
        flip(
          () => s.shake,
          (v) => {
            set('shake', v);
            if (v)
              w.page.animate([{ translate: '-10px 5px' }, { translate: '9px -6px' }, { translate: '0 0' }], {
                duration: 240,
              });
          },
          g.tr(OPTIONS.shake),
          g,
          3,
          true,
        ),
        flip(
          () => s.auto,
          (v) => set('auto', v),
          g.tr(OPTIONS.goesOnByItself),
          g,
          4,
          true,
        ),
        flip(
          () => s.scenes,
          (v) => set('scenes', v),
          g.tr(OPTIONS.scenes),
          g,
          6,
          true,
        ),
        canFill()
          ? flip(
              () => (window.shell ? s.full : filled()),
              (v) => {
                fillScreen(v);
                set('full', v);
              },
              g.tr(OPTIONS.fullScreen),
              g,
              5,
              true,
            )
          : null,
      ),
    );
    right.firstElementChild!.classList.add('tongue', ...(spoken.length > 3 ? ['rows'] : []));
    // Two questions, and tools/monkey.mjs keeps away from `data-danger`.
    const wipe = async (): Promise<void> => {
      if (
        !(await ask(g, g.tr(OPTIONS.eraseAll), g.tr(OPTIONS.eraseYes), g.tr(OPTIONS.keep), { danger: true }))
      )
        return;
      if (
        !(await ask(g, g.tr(OPTIONS.eraseReally), g.tr(OPTIONS.eraseReallyYes), g.tr(OPTIONS.keep), {
          danger: true,
        }))
      )
        return;
      erase('save');
      g.snd.sfx('power_down');
      w.nav.end();
      await new Promise((r) => setTimeout(r, 500));
      g.pause(false);
      location.reload();
    };
    w.page.append(
      h('h1', null, lettering(g.tr(BUTTONS.options), 3)),
      h('span.under', {
        html: svg(
          420,
          40,
          line(
            [
              [4, 22, 4],
              [120, 14, 13],
              [300, 20, 10],
              [412, 12, 1],
            ],
            PINK,
            4,
          ),
        ),
      }),
      left,
      right,
      plea,
      btn(g.tr(OPTIONS.erase), () => void wipe(), {
        seed: 12,
        paper: true,
        danger: true,
        cls: 'wipe',
        fill: '#e6dcec',
      }),
      btn(
        g.tr(BUTTONS.back),
        () => {
          g.snd.sfx('ui_back');
          w.close();
        },
        { seed: 9, fill: PINK, go: 'back', cls: 'big.end', key: 'back' },
      ),
    );
    g.snd.sfx('page');
    type();
    mood();
    if (at) w.nav.focus(w.page.querySelector<HTMLElement>(at), true);
  });
}
