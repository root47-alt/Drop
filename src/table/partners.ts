/** Your side of the table: the partner of every picture in her fan, and the pile of finished pairs. */
import { h } from '../engine/dom.ts';
import type { Pt } from '../engine/stage.ts';
import type { Game } from '../game.ts';
import type { Picture, Run } from '../rules/model.ts';
import { PICTURES, PICTURE_IDS, type PictureId } from '../rules/pictures.ts';
import type { CardView } from '../scenes/world.ts';
import type { TableSounds } from './sounds.ts';
import { stickerUrl } from './stickerart.ts';

const FIRST_ID = 200;
const FIRST_PILE_ID = 300;
/** How far your pictures go down when they make room: out of the picture. */
const DUCK = 190;
/** Where finished pairs lie, between your pictures and the switch. */
const PILE = { x: 1466, y: 966 } as const;

/** The volts come up together with their cards. */
const RISING = { duration: 320, easing: 'cubic-bezier(.2, .9, .3, 1)', fill: 'backwards' } as const;

/** On no card. */
const NOBODY = -1;

const idOf = (picture: PictureId): number => FIRST_ID + PICTURE_IDS.indexOf(picture);

export class Partners {
  private readonly labels = new Map<PictureId, HTMLElement>();
  private pile: CardView[] = [];
  private ducked = false;
  /** Your pictures while they are out of the way. */
  private below: number[] = [];

  constructor(
    private readonly g: Game,
    private readonly layer: HTMLElement,
    private readonly sounds: TableSounds,
  ) {}

  private get world() {
    return this.g.world;
  }

  /** Lays out one picture for every picture that is still in her fan, the cheapest first. */
  lay({ table, tonight }: Run): void {
    this.clear();
    this.layer.classList.toggle('no-stickers', tonight.includes('cleanBacks'));
    const pictures = table.fan.flatMap(({ picture }) => (picture ? [picture] : []));
    pictures.sort((a, b) => PICTURES[a.id].volts - PICTURES[b.id].volts);
    for (const picture of pictures) this.add(picture);
    this.arrange();
    for (const id of this.world.you) this.world.cards.get(id)!.flip.snap(1);
  }

  /** Pairs have gone back into her fan: their partners come back as well. */
  catchUp(run: Run): void {
    const pictures = run.table.fan.filter((card) => card.picture).length;
    if (pictures !== this.labels.size) this.lay(run);
  }

  private add(picture: Picture): void {
    const view = this.world.add({ id: idOf(picture.id), sym: picture.id, bow: false }, 'you');
    view.jump(960, 1260, 0, 1);
    this.world.you.push(view.id);
    const { id, sticker } = picture;
    const volts = h('span.volts', null, h('b', null, `${PICTURES[id].volts}`), 'V');
    const label = h('div.tb-mine', null, volts);
    if (sticker) label.append(h('i.sticker', { style: { backgroundImage: stickerUrl(sticker) } }));
    this.labels.set(id, label);
    this.layer.append(label);
    label.animate([{ opacity: 0, translate: '0 130px' }, {}], RISING);
  }

  /** Which of your pictures lies here? */
  at(p: Pt): PictureId | null {
    const id = this.ducked ? NOBODY : this.world.cardAt(p, 'you');
    return id === NOBODY ? null : PICTURE_IDS[id - FIRST_ID];
  }

  /** All of them from left to right, and where they lie. */
  get places(): { picture: PictureId; at: readonly [x: number, y: number] }[] {
    if (this.ducked) return [];
    return [...this.labels.keys()].map((picture) => {
      const { x, y } = this.world.cards.get(idOf(picture))!;
      return { picture, at: [x.to, y.to] as const };
    });
  }

  /** You look at this picture, and it comes a little nearer. Answers how far from the left it lies. */
  look(picture: PictureId | null): number {
    const id = picture ? idOf(picture) : NOBODY;
    if (this.world.hoverYou !== id) {
      this.world.hoverYou = id;
      this.arrange();
    }
    return this.world.cards.get(id)?.x.to ?? 0;
  }

  /**
   * Your pictures make room for something more important, or come back. Meanwhile the world does not know them: it would
   * lay them out again with every card of hers that you lift.
   */
  duck(on: boolean): void {
    if (on === this.ducked) return; // her own cards would jump back to their places, too
    this.ducked = on;
    const { you, cards } = this.world;
    if (on) {
      this.below = you.splice(0);
      for (const id of this.below) cards.get(id)!.y.to += DUCK;
    } else you.push(...this.below.splice(0));
    this.arrange();
  }

  /** Cards slide together, and their volts go with them. */
  private arrange(): void {
    this.world.layout();
    for (const [picture, label] of this.labels) {
      const view = this.world.cards.get(idOf(picture))!;
      const x = view.x.to - 58 + Math.sin(view.r.to) * 100;
      const y = view.y.to - 112;
      label.style.transform = `translate(${x}px, ${y}px) rotate(${view.r.to}rad)`;
    }
  }

  clear(): void {
    const { world } = this;
    this.ducked = false;
    this.below = [];
    for (const id of world.cards.keys()) if (id >= FIRST_ID) world.cards.delete(id);
    world.you.length = 0;
    this.pile = [];
    for (const label of this.labels.values()) label.remove();
    this.labels.clear();
  }

  /** All finished pairs hop for joy. */
  jump(): void {
    this.pile.forEach((view, i) => {
      view.y.kick(-520 - i * 50);
      view.r.kick((i % 2 ? 1 : -1) * 2.4);
    });
  }

  /** The table shakes, and your cards slide off it, the finished pairs as well. */
  scatter(): void {
    const { you, cards } = this.world;
    for (const view of [...you.map((id) => cards.get(id)!), ...this.pile]) {
      view.zone = 'fly';
      view.to(view.x.x + (Math.random() - 0.5) * 300, 1400, (Math.random() - 0.5) * 3, view.s.x);
    }
    you.length = 0;
    for (const label of this.labels.values()) label.remove();
    this.labels.clear();
  }

  /** Her card and its partner find each other. */
  async pair(hers: CardView, picture: PictureId): Promise<void> {
    const { world, g } = this;
    const mine = world.cards.get(idOf(picture))!;
    this.labels.get(picture)?.remove();
    this.labels.delete(picture);
    world.you.splice(world.you.indexOf(mine.id), 1);
    mine.zone = 'fly';
    mine.z = 199;
    mine.to(872, 740, -0.1, 1.2);
    hers.to(1050, 740, 0.08, 1.2);
    this.arrange();
    await g.wait(170);
    this.sounds.pair();
  }

  /** Her next fan uses the same numbers again, so whatever lies on the pile gets a new one. */
  private rename(view: CardView, id: number): void {
    this.world.cards.delete(view.id);
    view.id = id;
    this.world.cards.set(id, view);
  }

  /** The pair that has just been made goes to the pile. */
  toThePile(hers: CardView, picture: PictureId): void {
    const mine = this.world.cards.get(idOf(picture))!;
    const height = this.pile.length / 2;
    [mine, hers].forEach((view, i) => {
      this.rename(view, FIRST_PILE_ID + this.pile.length);
      view.zone = 'fly';
      view.z = 20 + this.pile.length;
      view.to(PILE.x + i * 14, PILE.y - height * 9 + i * 5, -0.16 + i * 0.12 + height * 0.05, 0.44);
      this.pile.push(view);
    });
  }
}
