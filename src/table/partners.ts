/** Your side of the table: the partner of every picture in her fan, and the pile of finished pairs. */
import { h } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import type { Picture, Run } from '../rules/model.ts';
import { PICTURES, PICTURE_IDS, type PictureId } from '../rules/pictures.ts';
import { stickerKind } from '../rules/stickers.ts';
import type { CardView } from '../scenes/world.ts';
import type { TableSounds } from './sounds.ts';

const FIRST_ID = 200;
const FIRST_PILE_ID = 300;
/** Where finished pairs lie, between your pictures and the switch. */
const PILE = { x: 1432, y: 962 } as const;

const idOf = (picture: PictureId): number => FIRST_ID + PICTURE_IDS.indexOf(picture);

export class Partners {
  private readonly labels = new Map<PictureId, HTMLElement>();
  private pile: CardView[] = [];

  constructor(
    private readonly g: Game,
    private readonly layer: HTMLElement,
    private readonly sounds: TableSounds,
  ) {}

  private get world() {
    return this.g.world;
  }

  /** Lays out one picture for every picture that is still in her fan, the cheapest first. */
  lay({ table }: Run): void {
    this.clear();
    const pictures = table.fan.flatMap(({ picture }) => (picture ? [picture] : []));
    pictures.sort((a, b) => PICTURES[a.id].volts - PICTURES[b.id].volts);
    for (const picture of pictures) this.add(picture);
    this.arrange();
    for (const id of this.world.you) this.world.cards.get(id)!.flip.snap(1);
  }

  private add(picture: Picture): void {
    const view = this.world.add({ id: idOf(picture.id), sym: picture.id, bow: false }, 'you');
    view.jump(960, 1260, 0, 1);
    this.world.you.push(view.id);
    const label = h('div.tb-volts', null, h('b', null, `${PICTURES[picture.id].volts}`), 'V');
    if (picture.sticker) label.append(h('i', { title: this.g.tr(stickerKind(picture.sticker).name) }, '★'));
    this.labels.set(picture.id, label);
    this.layer.append(label);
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
    for (const id of [...world.you, ...this.pile.map((view) => view.id)]) world.cards.delete(id);
    world.you.length = 0;
    this.pile = [];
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
    mine.to(872, 716, -0.1, 1.2);
    hers.to(1050, 716, 0.08, 1.2);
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
