/** Watt's tricks and his stickers, and the house rules that she has invented so far. */
import { COLLECTION } from '../../content/frame.ts';
import type { Pose } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { HOUSE_RULE_IDS, houseRule, type HouseRuleId } from '../../rules/houserules.ts';
import { STICKER_IDS, stickerKind, type StickerId } from '../../rules/stickers.ts';
import { TRICK_IDS, trickKind, type TrickId } from '../../rules/tricks.ts';
import { lettering, note } from '../../ui/parts.ts';
import { peg, svg } from '../../ui/scrawl.ts';
import { FrameSounds } from '../frame/sounds.ts';
import { stickerUrl } from '../stickerart.ts';
import { trickUrl } from '../trickart.ts';
import { stateOf, type Board, type Exhibit, type State } from './exhibit.ts';
import type { Showcase } from './showcase.ts';
import { linesAbout, type Ware } from './wares.ts';
import './things.css';

/** She shows you what some of her house rules look like. */
const SIGNS: Partial<Record<HouseRuleId, Pose>> = {
  eyesShut: { eyes: 'closed', mouth: 'smirk' },
  flatAntennae: { ant: 'flat', eyes: 'sly' },
  foldedWings: { wings: 'fold', eyes: 'sly' },
  openBook: { eyes: 'happy', mouth: 'laugh', ant: 'twitch', wings: 'flap' },
  kissyNight: { hands: 'kiss', eyes: 'closed', mouth: 'kiss' },
  hurry: { eyes: 'wide', mouth: 'wobble', ant: 'twitch' },
};

export class ThingsBoard implements Board {
  readonly el = h('div.co-things');
  readonly first: HTMLElement;
  private readonly sounds: FrameSounds;

  constructor(
    private readonly g: Game,
    private readonly showcase: Showcase,
  ) {
    this.sounds = new FrameSounds(g.snd);
    const buttons = {
      tricks: TRICK_IDS.map((id) => this.trick(id)),
      stickers: STICKER_IDS.map((id) => this.sticker(id)),
      houseRules: HOUSE_RULE_IDS.map((id) => this.houseRule(id)),
    };
    this.el.append(
      this.shelf(COLLECTION.tricks, buttons.tricks, 6),
      this.shelf(COLLECTION.stickers, buttons.stickers, 4),
      this.shelf(COLLECTION.houseRules, buttons.houseRules, 4),
    );
    this.first = buttons.tricks[0];
  }

  private shelf(name: T, things: HTMLElement[], columns: number): HTMLElement {
    const shelf = h('div', { style: `--columns:${columns};--rows:${Math.ceil(things.length / columns)}` });
    shelf.append(...things);
    return h('section', null, h('h2', null, lettering(this.g.tr(name), 3)), shelf);
  }

  // ------------------------------------------------------------------ on the wall

  private trick(id: TrickId): HTMLElement {
    const state = stateOf(this.g.data.profile.tricks, id);
    const button = this.picture(`url(${trickUrl(id)})`, state, trickKind(id));
    if (state === 'yours') button.addEventListener('click', () => this.sounds.tries(id));
    return button;
  }

  private sticker(id: StickerId): HTMLElement {
    const state = stateOf(this.g.data.profile.stickers, id);
    return this.picture(stickerUrl(id), state, stickerKind(id));
  }

  private picture(picture: string, state: State, ware: Ware): HTMLElement {
    const small = h('i.co-picture', { style: { backgroundImage: picture } });
    return this.button('button.co-ware', small, state, () => {
      const large = onCord(card(small.cloneNode() as HTMLElement), state);
      return { state, things: [large], lines: linesAbout(this.g, ware, state) };
    });
  }

  private houseRule(id: HouseRuleId): HTMLElement {
    const state = this.g.data.profile.houseRules.includes(id) ? 'yours' : 'unknown';
    const name = state === 'yours' ? this.g.tr(houseRule(id).name) : '?';
    return this.button('button.co-rule', sheet(name, 4), state, () => {
      const large = onCord(sheet(name, 9), state);
      return { state, things: [large], lines: this.linesAboutRule(id, state), look: SIGNS[id] };
    });
  }

  private button(kind: string, thing: HTMLElement, state: State, exhibit: () => Exhibit): HTMLElement {
    const button = h(`${kind}.is-${state}`, null, thing);
    button.addEventListener('pick', () => this.showcase.show(exhibit()));
    button.addEventListener('click', () => {
      nudge(thing);
      this.showcase.touch();
    });
    return button;
  }

  private linesAboutRule(id: HouseRuleId, state: State): HTMLElement[] {
    const { g } = this;
    const { name, text, advice } = houseRule(id);
    if (state !== 'yours') return [h('h2', null, '?'), h('p', null, g.tr(COLLECTION.notMet))];
    return [
      h('h2', null, g.tr(name)),
      h('p', null, g.tr(text)),
      h('hr'),
      h('p.co-advice', null, g.tr(advice)),
    ];
  }
}

/** The same thing in front of her, large, on a cord. Whatever you do not own yet stays dark. */
function onCord(thing: HTMLElement, state: State): HTMLElement {
  const clothespin = h('i.co-pin', { html: svg(60, 110, peg(5)) });
  return h(`span.co-large.is-${state}`, null, h('i.fr-cord'), thing, clothespin);
}

function card(picture: HTMLElement): HTMLElement {
  const paper = h('span.co-card', null, picture);
  requestAnimationFrame(() => note(paper, { seed: 31, fill: '#d9caf3', drop: 9, line: 5 }));
  return paper;
}

/** The name of a house rule on its own scrap of paper. */
function sheet(name: string, seed: number): HTMLElement {
  const paper = h('span.co-sheet', null, name);
  requestAnimationFrame(() => note(paper, { seed: seed + name.length, drop: 6, line: 4 }));
  return paper;
}

const nudge = (thing: HTMLElement): void => {
  thing.animate([{ rotate: '-7deg' }, { rotate: '5deg' }, { rotate: '-2deg' }, {}], { duration: 380 });
};
