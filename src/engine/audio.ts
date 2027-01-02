/** Web Audio mixer: effects with variations, layered music that stays in sync, and the voice of Lumi, who hums. */
import type { Looseness } from './audio/loose.ts';
import { filesOf, type Manifest, type Slot } from './audio/manifest.ts';
import { Player } from './audio/player.ts';
import { SoundFiles } from './audio/soundfiles.ts';

export type { Manifest, Track } from './audio/manifest.ts';

export type Bus = 'music' | 'sfx' | 'voice' | 'amb';

export interface SfxOpt {
  /** Which of the variations, from 0 on. Left out: another one every time. */
  take?: number;
  vol?: number;
  rate?: number;
  /** By how much the pitch may be different every time. */
  vary?: number;
  pan?: number;
  /** In milliseconds. */
  delay?: number;
  bus?: Bus;
}

/** A track that somebody asked for. */
interface Order {
  slot: Slot;
  name: string;
  levels?: Record<string, number>;
  fade: number;
  door?: number;
}

const BUSES: readonly Bus[] = ['music', 'sfx', 'voice', 'amb'];
/** As in the files: less memory, and loops that fit exactly. */
const SAMPLE_RATE = 44100;
/** The same effect twice within so many milliseconds is one effect. */
const TOO_SOON = 28;
/** So thick is the menu that lies over the music (see `muffle`). */
const COVER = 0.62;
/** Everything up to here gets through a clear and a completely muffled filter. */
const CLEAR_HZ = 20_000;
const UNDER_WATER_HZ = 320;

export class Sound {
  ctx: AudioContext | null = null;
  private readonly files = new SoundFiles();
  private readonly volumes: Record<Bus | 'master', number> = {
    master: 0.9,
    music: 0.7,
    sfx: 0.9,
    voice: 0.9,
    amb: 0.7,
  };
  private readonly bus = {} as Record<Bus, GainNode>;
  private master!: GainNode;
  /** Music and ambience go through this filter: see `muffle`. */
  private filter!: BiquadFilterNode;
  private playing: Partial<Record<Slot, Player>> = {};
  /** What was asked for before there was any sound. */
  private waiting: Order[] = [];
  /** Which variation of an effect was heard last, and when. */
  private readonly lastTake = new Map<string, number>();
  private readonly lastTime = new Map<string, number>();
  /** The last one of every effect. */
  private readonly ringing = new Map<string, GainNode>();
  /** How far away the game wants the music to be. */
  private muffled = 0;
  private isCovered = false;

  private get manifest(): Manifest {
    return this.files.manifest;
  }

  async init(folder = 'audio/'): Promise<void> {
    await this.files.open(folder);
  }

  // ---------------------------------------------------------------- the mixer

  /** Browsers only allow sound after a click or a key. Safe to call many times. */
  unlock(): void {
    if (!this.ctx) this.build();
    if (this.ctx && this.ctx.state !== 'running') void this.ctx.resume();
  }

  /** effects, voice → master → compressor → loudspeaker; music, ambience → filter → master. */
  private build(): void {
    const Context =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Context) return;
    const ctx = new Context({ latencyHint: 'interactive', sampleRate: SAMPLE_RATE });
    this.ctx = ctx;
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -10;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.18;
    this.master = ctx.createGain();
    this.master.connect(compressor).connect(ctx.destination);
    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = CLEAR_HZ;
    this.filter.connect(this.master);
    for (const name of BUSES) {
      this.bus[name] = ctx.createGain();
      this.bus[name].connect(name === 'music' || name === 'amb' ? this.filter : this.master);
    }
    this.applyVolumes();
    const orders = this.waiting;
    this.waiting = [];
    for (const order of orders) void this.start(order);
  }

  setVol(which: Bus | 'master', volume: number): void {
    this.volumes[which] = volume;
    this.applyVolumes();
  }

  private applyVolumes(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const turn = (node: GainNode, volume: number) => node.gain.setTargetAtTime(volume ** 2 * 1.2, now, 0.03);
    turn(this.master, this.volumes.master);
    for (const name of BUSES) turn(this.bus[name], this.volumes[name]);
  }

  /** Pause everything while the window is hidden. */
  sleep(isAsleep: boolean): void {
    if (this.ctx) void (isAsleep ? this.ctx.suspend() : this.ctx.resume());
  }

  // ---------------------------------------------------------------- effects

  /** Loads effects ahead of time, so that the first one is not late. */
  async preload(names = Object.keys(this.manifest.sfx)): Promise<void> {
    if (!this.ctx) return;
    await this.files.loadAll(
      this.ctx,
      names.flatMap((name) => this.manifest.sfx[name] ?? []),
    );
  }

  sfx(name: string, how: SfxOpt = {}): void {
    const takes = this.manifest.sfx[name];
    if (!takes?.length || !this.ctx) return;
    const time = performance.now() + (how.delay ?? 0); // when it is heard, not when it is ordered
    if (Math.abs(time - (this.lastTime.get(name) ?? -TOO_SOON)) < TOO_SOON) return;
    this.lastTime.set(name, time);
    const take = how.take ?? this.anotherTake(name, takes.length);
    this.play(takes[take] ?? takes[0], how, how.bus ?? 'sfx', name);
  }

  /** One hummed syllable. Moods come from the manifest: happy, sad, curious, giggle, sulk, gasp, sleepy, sing... `hush('hum')` interrupts the last one. */
  hum(mood: string, how: SfxOpt = {}): void {
    const takes = this.manifest.hum[mood] ?? this.manifest.hum.happy;
    if (!takes?.length) return;
    const take = this.anotherTake(`hum${mood}`, takes.length);
    this.play(takes[take], { vary: 0.05, ...how }, 'voice', 'hum');
  }

  /** Her fan played like a keyboard: one note for each card. */
  note(nth: number, vol = 1): void {
    const notes = this.manifest.hum.note;
    if (!notes?.length || nth < 0) return;
    this.play(notes[Math.min(notes.length - 1, nth)], { vol: 0.55 * vol, vary: 0 }, 'voice');
  }

  /** An effect that is still ringing fades away. It begins after `wait` seconds. */
  hush(name: string, secs: number, wait = 0): void {
    if (!this.ctx) return;
    this.ringing.get(name)?.gain.setTargetAtTime(0, this.ctx.currentTime + wait, secs / 3);
  }

  /** Never the same one twice in a row. */
  private anotherTake(name: string, count: number): number {
    if (count < 2) return 0;
    const last = this.lastTake.get(name);
    let take = Math.floor(Math.random() * (last === undefined ? count : count - 1));
    if (last !== undefined && take >= last) take++;
    this.lastTake.set(name, take);
    return take;
  }

  private play(file: string, how: SfxOpt, bus: Bus, name?: string): void {
    const { ctx } = this;
    if (!ctx) return;
    const gain = ctx.createGain();
    gain.gain.value = how.vol ?? 1;
    if (name) this.ringing.set(name, gain); // now, so that it can be hushed while it is still loading
    const begin = (buffer: AudioBuffer | null) => {
      if (!buffer) return;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = (how.rate ?? 1) * (1 + (Math.random() * 2 - 1) * (how.vary ?? 0.03));
      source.connect(gain);
      this.fromItsSide(gain, how.pan).connect(this.bus[bus]);
      source.start(ctx.currentTime + (how.delay ?? 0) / 1000);
    };
    const atHand = this.files.atHand(file);
    if (atHand) begin(atHand);
    else void this.files.load(ctx, file).then(begin);
  }

  private fromItsSide(node: AudioNode, pan: number | undefined): AudioNode {
    if (!pan || !this.ctx) return node;
    const panner = this.ctx.createStereoPanner();
    panner.pan.value = pan;
    return node.connect(panner);
  }

  // ---------------------------------------------------------------- music and ambience

  /** Cross-fade to a track. Layers not mentioned play at full level. With a `door` a track that did not play yet begins at that one of its doors, at once and on the beat. */
  music(name: string | null, levels?: Record<string, number>, fade = 1.6, door?: number): void {
    void this.start({ slot: 'music', name: name ?? '', levels, fade, door });
  }

  ambience(name: string | null, levels?: Record<string, number>, fade = 2): void {
    void this.start({ slot: 'amb', name: name ?? '', levels, fade });
  }

  private async start(order: Order): Promise<void> {
    const { slot, name, levels, fade, door } = order;
    const { ctx } = this;
    if (!ctx) {
      this.waiting = this.waiting.filter((other) => other.slot !== slot);
      if (name) this.waiting.push(order);
      return;
    }
    const before = this.playing[slot];
    if (before?.name === name) {
      for (const [layer, level] of Object.entries(levels ?? {})) before.setLevel(layer, level, fade);
      return;
    }
    before?.fadeOut(fade);
    delete this.playing[slot];
    const track = this.manifest[slot][name];
    if (!track) return;
    const player = new Player(ctx, this.bus[slot], name, track, levels);
    this.playing[slot] = player;
    this.forgetWhatIsOver();
    const buffers = await this.loadTrack(ctx, track.stems);
    // While it was loading, somebody may have wanted something else.
    if (this.playing[slot] === player) player.begin(buffers, fade, door);
  }

  private async loadTrack(
    ctx: AudioContext,
    stems: Record<string, string>,
  ): Promise<Map<string, AudioBuffer>> {
    const loaded = await Promise.all(
      Object.entries(stems).map(async ([layer, file]) => [layer, await this.files.load(ctx, file)] as const),
    );
    return new Map(loaded.filter((entry): entry is [string, AudioBuffer] => entry[1] !== null));
  }

  private forgetWhatIsOver(): void {
    const { music, amb } = this.playing;
    this.files.forgetTracksExcept(new Set([...filesOf(music?.track), ...filesOf(amb?.track)]));
  }

  /** Loads a track ahead of time, so that it starts at once when it is wanted. */
  prepare(name: string): void {
    if (!this.ctx) return;
    for (const file of filesOf(this.manifest.music[name])) void this.files.load(this.ctx, file);
  }

  /** Changes the level of one layer of the running track. */
  layer(name: string, level: number, secs = 1.2, slot: Slot = 'music'): void {
    this.playing[slot]?.setLevel(name, level, secs);
  }

  /** Lets one layer of the running music fall behind the others, or sway in pitch. */
  loosen(name: string, looseness: Looseness): void {
    this.playing.music?.loosen(name, looseness);
  }

  /** Slows the whole music down like a record on a turntable without power (0 stands still), or brings it up to speed again (1). All layers stay together. It begins after `wait` seconds. */
  spin(speed: number, secs: number, wait = 0): void {
    this.playing.music?.spin(speed, secs, wait);
  }

  /** Dips the music for a moment. */
  duck(level: number, secs: number): void {
    this.playing.music?.duck(level, secs);
  }

  /** Muffles music and ambience (0 clear, 1 under water), for held breaths and the dark. It begins after `wait` seconds, unless something else is asked for before that. */
  muffle(k: number, secs = 0.3, wait = 0): void {
    this.muffled = k;
    if (!this.ctx) return;
    const start = this.ctx.currentTime + wait;
    const thickness = this.isCovered ? Math.max(k, COVER) : k;
    const highest = CLEAR_HZ * (UNDER_WATER_HZ / CLEAR_HZ) ** thickness;
    this.filter.frequency.cancelScheduledValues(start);
    this.filter.frequency.setTargetAtTime(highest, start, secs / 3);
  }

  /** The menu lies over the game like a blanket. When it is gone, the music is as near or as far as it was before. */
  cover(isCovered: boolean): void {
    this.isCovered = isCovered;
    this.muffle(this.muffled, 0.4);
  }
}
