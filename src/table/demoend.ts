/**
 * The end of the free demo. She has fallen asleep for the last time here, and it gets dark. Then one lamp goes on, and
 * there she sits, wide awake, with the mouth that you have drawn for her. This run is not over: it goes on in the full
 * game (waiting.ts).
 */
import { FULL_GAME, THE_END } from '../content/demo.ts';
import { RESULT } from '../content/frame.ts';
import type { Pose } from '../content/types.ts';
import { openStore } from '../demo.ts';
import { h } from '../engine/dom.ts';
import type { Key } from '../engine/input.ts';
import type { T } from '../engine/i18n.ts';
import { Nav } from '../ui/nav.ts';
import { btn, type BtnOpt } from '../ui/parts.ts';
import { PINK } from '../ui/scrawl.ts';
import type { CardTable } from './cardtable.ts';
import { Facts } from './demoend/facts.ts';
import { HerNote } from './demoend/hernote.ts';
import { LastSounds } from './demoend/sounds.ts';
import { AWAKE, itGetsDark, oneLampGoesOn, theOthersFollow } from './demoend/waking.ts';
import { clearTheTable } from './frame/cleartable.ts';
import { isDeedNoteUp, takeDeedNotesAway } from './frame/deednote.ts';
import { Dimmer } from './frame/dimmer.ts';
import { OwnString } from './frame/ownstring.ts';
import { putAside } from './waiting.ts';
import './demoend.css';

export type AfterTheDemo = 'again' | 'title';

/** Shows it over the living picture and waits for what you want next. */
export async function showTheEnd(table: CardTable): Promise<AfterTheDemo> {
  putAside(table.g, table.run);
  const page = new EndOfTheDemo(table);
  void page.play();
  const next = await page.answer;
  page.close();
  return next;
}

/** The keys that lead away from here. */
const ANSWERS: readonly Key[] = ['ok', 'back', 'menu'];
/** You may still be clicking to make her fall asleep faster. That was not meant for this page. */
const NOT_MEANT_FOR_THIS_MS = 1200;
/** Her face while you look at a button. */
const TO_THE_STORE: Pose = { eyes: 'wide', mouth: 'smile', ant: 'up', wings: 'open' };
const ONCE_MORE: Pose = { eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' };
const GOODBYE: Pose = { eyes: 'sad', mouth: 'pout', ant: 'droop', wings: 'fold' };

class EndOfTheDemo {
  readonly answer: Promise<AfterTheDemo>;
  private choose!: (next: AfterTheDemo) => void;
  private readonly root = h('div.rs.de');
  private readonly room: Dimmer;
  private readonly sounds: LastSounds;
  private readonly facts: Facts;
  private readonly note: HerNote;
  private readonly lamps: OwnString;
  /** They come last. */
  private buttons: HTMLElement[] = [];
  private readonly nav: Nav;
  private readonly putTheTableBack: () => void;
  private readonly stopListening: () => void;
  /** Everything has been shown, and the buttons are there. */
  private isComplete = false;

  constructor(private readonly table: CardTable) {
    const { g, run, strand } = table;
    this.answer = new Promise((resolve) => (this.choose = resolve));
    this.room = new Dimmer(strand);
    this.sounds = new LastSounds(g.snd);
    this.facts = new Facts(g, this.sounds, run);
    this.note = new HerNote(g, this.sounds);
    this.lamps = new OwnString(table, this.sounds);
    this.putTheTableBack = clearTheTable(table, this.room);
    this.root.append(this.facts.el, this.note.el);
    g.ui.hud.append(this.root);
    this.nav = new Nav(g, this.root, {
      first: () => this.buttons[0],
      rows: () => [this.lamps.buttons, this.buttons],
      back: () => this.choose('title'),
      escape: true,
      key: (key) => ANSWERS.includes(key) && (this.hurry() || !this.nav.grace.counts()),
      stay: true,
    });
    this.nav.grace.begin(NOT_MEANT_FOR_THIS_MS);
    this.stopListening = g.listen({ down: () => void this.hurry() });
    this.root.addEventListener('pick', () => this.lamps.forget(), { capture: true });
  }

  /** One thing after the other. One click, or one key, and all of it is there. */
  async play(): Promise<void> {
    const { table, sounds, note, facts } = this;
    const { g, voice, mood } = table;
    g.dir.hold();
    await this.untilNewThingsAreSeen();
    await itGetsDark(this.moment);
    await oneLampGoesOn(this.moment);
    await theOthersFollow(this.moment);
    sounds.sheSpeaks();
    voice.hasTheLastWord(this.root, { say: THE_END.say });
    await voice.untilSaid();
    await note.write();
    await facts.print();
    mood.watch(null);
    this.offerTheWays();
    g.dir.hold();
  }

  private get moment() {
    const { table, room, sounds } = this;
    return { table, room, sounds };
  }

  /** The last night has done a deed as well, and a paper shows what it has brought. */
  private async untilNewThingsAreSeen(): Promise<void> {
    const { g } = this.table;
    await g.dir.until(() => !isDeedNoteUp(g) || g.dir.hurried);
    takeDeedNotesAway(g);
  }

  /** Is something still coming? Then it is there at once. The answer tells whether the press was used up by that. */
  private hurry(): boolean {
    if (this.isComplete) return false;
    if (this.nav.grace.counts()) this.table.g.dir.rush();
    return true;
  }

  private offerTheWays(): void {
    this.buttons = this.waysOn();
    this.root.append(this.lamps.el, h('div.rs-buttons', null, ...this.buttons));
    this.isComplete = true;
    this.nav.grace.begin();
    this.nav.rest();
    this.table.g.world.lumi.pose(AWAKE); // until you look around
  }

  private waysOn(): HTMLElement[] {
    const { sounds } = this;
    const fromNightOne = this.table.g.tr(THE_END.fromNightOne);
    return [
      this.button(FULL_GAME, TO_THE_STORE, { seed: 4, fill: PINK, key: 'ok', cls: 'store' }, () => {
        sounds.opensTheStore();
        openStore();
      }),
      this.button(
        RESULT.again,
        ONCE_MORE,
        { seed: 9, cls: 'once-more', go: 'again', sub: fromNightOne },
        () => {
          sounds.lightsOn();
          this.choose('again');
        },
      ),
      this.button(RESULT.toTitle, GOODBYE, { seed: 8, cls: 'title', go: 'title' }, () => {
        this.choose('title');
      }),
    ];
  }

  private button(words: T, face: Pose, look: BtnOpt, press: () => void): HTMLElement {
    const { g } = this.table;
    const button = btn(g.tr(words), press, look);
    button.addEventListener('pick', () => g.world.lumi.pose({ ...face, hands: 'chin' }));
    return button;
  }

  close(): void {
    this.table.voice.hush();
    this.stopListening();
    this.nav.end();
    this.lamps.close();
    this.root.remove();
    this.putTheTableBack();
  }
}
