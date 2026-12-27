/**
 * The table waits for you.
 * Everything that can be chosen is a button, so mouse, keys and pads all work the same way.
 * Her cards and the lamps are painted on the stage: they get invisible buttons, and the mouse is asked where it is.
 */
import { TABLE } from '../content/table.ts';
import { h } from '../engine/dom.ts';
import type { Pt } from '../engine/stage.ts';
import { lampKind } from '../rules/lamps.ts';
import { PART_OF_COLOUR, type Choice, type Part, type Word } from '../rules/model.ts';
import { choices } from '../rules/run.ts';
import type { TrickId } from '../rules/tricks.ts';
import { btn } from '../ui/parts.ts';
import { Nav } from '../ui/nav.ts';
import type { CardTable } from './cardtable.ts';
import { askAtTheCounter } from './shop.ts';
import { SOCKET_PLACES } from './strand.ts';

export function askForChoice(table: CardTable): Promise<Choice> {
  if (table.run.phase === 'shop') return askAtTheCounter();
  return new Promise((resolve) => new Asking(table, resolve));
}

/** A click that ended the last show is not a choice yet. */
const GRACE_MS = 140;

class Asking {
  private readonly possible: Choice[];
  private readonly root = h('div.tb-asking');
  private readonly cards: HTMLElement[] = [];
  private readonly lamps: HTMLElement[] = [];
  private readonly words: HTMLElement[] = [];
  private readonly nav: Nav;
  private readonly stopListening: () => void;
  private readonly since = performance.now();
  private tip: HTMLElement | null = null;
  /** A trick that still needs a card, a lamp or a part of her. */
  private aiming: TrickId | null = null;

  constructor(
    private readonly table: CardTable,
    private readonly resolve: (choice: Choice) => void,
  ) {
    this.possible = choices(table.run);
    table.g.spot = 'table';
    table.hud.el.append(this.root);
    if (table.run.phase === 'word') this.offerWords();
    else this.offerCards();
    this.offerButtons();
    this.nav = new Nav(table.g, table.hud.el, { rows: () => this.rows(), back: () => this.aim(null) });
    this.stopListening = table.g.listen({
      move: (p, touch) => void (!touch && this.look(p)),
      down: (p) => this.press(p),
    });
  }

  // ------------------------------------------------------------------ what can be chosen

  private allows(test: (choice: Choice) => boolean): Choice | undefined {
    return this.possible.find(test);
  }

  private offerCards(): void {
    const { fan, strand } = this.table;
    for (let card = 0; card < fan.size; card++) {
      const [x, y] = fan.spot(card);
      this.cards.push(
        this.spot(
          x,
          y,
          () => this.takeOrAim(card),
          () => this.lookAtCard(card),
        ),
      );
    }
    SOCKET_PLACES.forEach((_, socket) => {
      const [x, y] = strand.at(socket);
      this.lamps.push(
        this.spot(
          x,
          y,
          () => this.pressLamp(socket),
          () => this.lookAtLamp(socket),
        ),
      );
    });
  }

  /** An invisible button over something that is painted on the stage. */
  private spot(x: number, y: number, press: () => void, look: () => void): HTMLElement {
    const button = h('button.tb-spot', { style: { left: `${x}px`, top: `${y}px` }, onclick: press });
    button.addEventListener('pick', look);
    this.root.append(button);
    return button;
  }

  private offerButtons(): void {
    const { hud } = this.table;
    const canSwitch = this.allows((choice) => choice.do === 'switch');
    hud.meter.allow(!!canSwitch);
    hud.meter.lever.onclick = () => canSwitch && this.done(canSwitch);
    const tricks = this.possible.flatMap((choice) => (choice.do === 'trick' ? [choice.trick] : []));
    hud.pockets.allow(new Set(tricks));
    hud.pockets.onTrick = (trick) => this.useTrick(trick);
  }

  private offerWords(): void {
    const { g, run, hud } = this.table;
    const say = (word: Word) =>
      btn(g.tr(TABLE[word]), () => this.done({ do: 'say', word }), {
        cls: 'big',
        seed: word === 'mine' ? 3 : 8,
      });
    if (this.allows((choice) => choice.do === 'say')) {
      for (const word of ['mine', 'yours'] as const) {
        const pointing = run.table.wordClaims.filter((claim) => claim.word === word).map(({ part }) => part);
        const box = h(`div.tb-word.${word}`, null, say(word), ...pointing.map((part) => this.wordTag(part)));
        this.words.push(box.querySelector('button')!);
        this.root.append(box);
      }
      hud.say(g.tr(TABLE.sayIt));
    } else {
      const button = btn(g.tr(TABLE.giveUp), () => this.done({ do: 'give up' }), { cls: 'big' });
      this.words.push(button);
      this.root.append(h('div.tb-word.mine', null, button));
    }
  }

  private wordTag(part: Part): HTMLElement {
    const { lies, truths } = this.table.run.table.slips[part];
    const marks = '✗'.repeat(lies) + '✓'.repeat(truths);
    return h('span.tb-wordtag', { 'data-part': part }, h('i'), h('b', null, marks));
  }

  private rows(): HTMLElement[][] {
    const { hud } = this.table;
    const tricks = [...hud.pockets.el.querySelectorAll<HTMLElement>('button')];
    return [this.lamps, this.words, [...this.cards, ...tricks, hud.meter.lever]].filter((row) => row.length);
  }

  // ------------------------------------------------------------------ looking

  private look(p: Pt): void {
    const { fan, strand } = this.table;
    if (this.table.run.phase === 'word') return;
    const card = fan.at(p);
    const socket = card === null ? strand.hit(p) : -1;
    if (card !== null) this.nav.focus(this.cards[card]);
    else if (socket >= 0) this.nav.focus(this.lamps[socket]);
    else this.lookAway();
    this.table.g.stage.root.style.cursor = card !== null || socket >= 0 ? 'pointer' : '';
  }

  private lookAway(): void {
    if (this.nav.el && !this.nav.el.classList.contains('tb-spot')) return;
    this.nav.focus(null);
    this.table.fan.select(null);
    this.showSpeakers([]);
    this.hotLamp(-1);
    this.showTip(null);
  }

  /** The parts that point at this card glow, in the notebook and on her. */
  private showSpeakers(parts: readonly Part[]): void {
    this.table.hud.slips.light(parts);
    this.table.mood.light(parts);
  }

  private lookAtCard(card: number): void {
    const { fan, g, sounds } = this.table;
    fan.select(card);
    this.showSpeakers(fan.accusers(card));
    sounds.lookAtCard();
    const [x, y] = fan.spot(card);
    g.world.lumi.gaze = { x: (x - 960) / 330, y: Math.min(1, (y - 430) / 260) };
    this.hotLamp(-1);
    this.showTip(null);
  }

  private lookAtLamp(socket: number): void {
    const lamp = this.table.run.sockets[socket];
    this.table.fan.select(null);
    this.hotLamp(lamp ? socket : -1);
    if (!lamp) return this.showTip(null);
    const { g, strand } = this.table;
    const { name, text, colour } = lampKind(lamp.id);
    const part = PART_OF_COLOUR[colour];
    const [x, y] = strand.at(socket);
    this.showTip(
      h(
        'div.tb-tip',
        { style: { left: `${Math.min(1560, Math.max(30, x - 170))}px`, top: `${y + 110}px` } },
        h('b', null, g.tr(name)),
        h('p', null, g.tr(text)),
        part ? h('p.more', null, g.tr(TABLE.oneMoreLie[part])) : null,
        lamp.grown ? h('p.more', null, g.tr(TABLE.grown, { n: lamp.grown })) : null,
        this.allows((choice) => choice.do === 'give' && choice.socket === socket)
          ? h('p.give', null, g.tr(TABLE.giveLamp))
          : null,
      ),
    );
  }

  private hotLamp(socket: number): void {
    this.table.strand.hangings.forEach((hanging, i) => {
      hanging.hot = i === socket ? 1 : 0;
    });
  }

  private showTip(tip: HTMLElement | null): void {
    this.tip?.remove();
    this.tip = tip;
    if (tip) this.root.append(tip);
  }

  // ------------------------------------------------------------------ choosing

  private press(p: Pt): boolean {
    const { fan, strand, run } = this.table;
    if (run.phase === 'word') return false;
    const card = fan.at(p);
    if (card !== null) this.tapCard(card);
    else {
      const socket = strand.hit(p);
      if (socket >= 0) this.pressLamp(socket);
      else this.aim(null);
    }
    return true;
  }

  /** With a finger the first tap only lifts a card, because nothing can hover. */
  private tapCard(card: number): void {
    const byFinger = this.table.g.input.mode === 'touch';
    if (byFinger && this.nav.el !== this.cards[card]) this.nav.focus(this.cards[card]);
    else this.takeOrAim(card);
  }

  private takeOrAim(card: number): void {
    const trick = this.aiming;
    if (!trick) return this.done({ do: 'take', card });
    const choice = this.allows((c) => c.do === 'trick' && c.trick === trick && c.card === card);
    if (choice) this.done(choice);
  }

  private pressLamp(socket: number): void {
    const trick = this.aiming;
    const choice = trick
      ? this.allows((c) => c.do === 'trick' && c.trick === trick && c.socket === socket)
      : this.allows((c) => c.do === 'give' && c.socket === socket);
    if (choice) this.done(choice);
  }

  private useTrick(trick: TrickId): void {
    const ways = this.possible.filter((choice) => choice.do === 'trick' && choice.trick === trick);
    if (ways.length === 1) this.done(ways[0]);
    else this.aim(trick);
  }

  private aim(trick: TrickId | null): void {
    this.aiming = trick;
    this.table.hud.el.classList.toggle('aiming', !!trick);
  }

  private done(choice: Choice): void {
    if (performance.now() - this.since < GRACE_MS) return;
    const { g, hud, fan } = this.table;
    g.spot = '';
    this.stopListening();
    this.nav.end();
    this.aim(null);
    this.hotLamp(-1);
    this.root.remove();
    hud.meter.allow(false);
    this.showSpeakers([]);
    fan.select(null);
    g.world.lumi.gaze = null;
    g.stage.root.style.cursor = '';
    this.resolve(choice);
  }
}
