/** What she has said in her sleep, sorted by what it was about. Choose a sentence, and she says it again. */
import { COLLECTION } from '../../content/frame.ts';
import { MUMBLES, SUBJECTS, type Mumble, type Subject } from '../../content/mumbles.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { doodlePic } from '../../ui/parts.ts';
import type { Doodle } from '../../ui/scrawl.ts';
import { mouthsToChoose } from './drawnmouths.ts';
import type { Board } from './exhibit.ts';
import type { Showcase } from './showcase.ts';
import './sleeptalk.css';

const SIGNS: Record<Subject, Doodle> = {
  moon: 'moon',
  street: 'bus',
  lamps: 'bulb',
  neighbor: 'toast',
  you: 'heart',
  herself: 'moth',
  fears: 'eye',
  cards: 'cards',
  dreams: 'star',
};
const LIGHT = '#ffe9b8';
const DARK = '#493a78';

export class SleepTalk implements Board {
  readonly el = h('div.co-sleep');
  readonly first: HTMLElement;

  constructor(
    private readonly g: Game,
    private readonly showcase: Showcase,
  ) {
    const subjects = Object.keys(SUBJECTS) as Subject[];
    this.el.append(...subjects.map((subject) => this.row(subject)), ...mouthsToChoose(g, showcase));
    if (this.heard.length < MUMBLES.length) this.el.append(h('p', null, g.tr(COLLECTION.howToHear)));
    this.first = this.el.querySelector('.heard') ?? this.el.querySelector('button')!;
  }

  private get heard(): string[] {
    return this.g.data.profile.mumbles;
  }

  private row(subject: Subject): HTMLElement {
    const mumbles = MUMBLES.filter((mumble) => mumble.subject === subject);
    return h(
      'div.co-subject',
      null,
      h('span', null, this.g.tr(SUBJECTS[subject])),
      ...mumbles.map((mumble, nth) => this.sign(mumble, nth)),
    );
  }

  private sign({ id, subject, write }: Mumble, nth: number): HTMLElement {
    const isHeard = this.heard.includes(id);
    const picture = doodlePic(SIGNS[subject], 60, isHeard ? LIGHT : DARK, isHeard ? 12 : 8, nth);
    const sign = h(`button.co-sign${isHeard ? '.heard' : ''}`, null, picture);
    sign.addEventListener('pick', () => this.showcase.talkInHerSleep(isHeard ? write : null));
    return sign;
  }
}
