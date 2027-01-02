/** One track that plays. All its layers start in the same moment and stay together. */
import { LooseEnd, TIGHT, type Looseness } from './loose.ts';
import type { Track } from './manifest.ts';

/** So many seconds pass until a layer is as loose as it shall be. */
const LOOSENING = 1.5;
/** A track that comes in through a door is there after so many seconds, just before its first beat. */
const UPBEAT = 0.1;
/** All layers are told to start a little later than now, so that none of them is late. */
const TIME_TO_GET_READY = 0.06;

interface Layer {
  source: AudioBufferSourceNode;
  /** It can come loose from the others: see loose.ts. */
  end: LooseEnd;
  gain: GainNode;
}

export class Player {
  private readonly out: GainNode;
  private readonly layers = new Map<string, Layer>();
  private readonly levels: Record<string, number>;
  private readonly looseness: Record<string, Looseness> = {};
  /** 1 as recorded, 0 stands still. */
  private speed = 1;

  constructor(
    private readonly ctx: AudioContext,
    bus: AudioNode,
    readonly name: string,
    readonly track: Track,
    levels: Record<string, number> = {},
  ) {
    this.levels = { ...levels };
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.connect(bus);
  }

  /** With a `door` it begins at that one of its doors, at once and on the beat. Otherwise it fades in. */
  begin(buffers: Map<string, AudioBuffer>, fade: number, door?: number): void {
    const { pre, doors } = this.track;
    const at = this.ctx.currentTime + TIME_TO_GET_READY;
    const isThroughADoor = door !== undefined;
    const from = isThroughADoor ? (doors?.[door % doors.length] ?? 0) - UPBEAT : 0;
    for (const [name, buffer] of buffers) this.addLayer(name, buffer).start(at, pre + from);
    this.out.gain.setValueAtTime(0, at);
    this.out.gain.linearRampToValueAtTime(1, at + (isThroughADoor ? UPBEAT : fade));
  }

  private addLayer(name: string, buffer: AudioBuffer): AudioBufferSourceNode {
    const { ctx, track } = this;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = track.pre + (track.from ?? 0);
    source.loopEnd = Math.min(buffer.duration, track.pre + track.len);
    source.playbackRate.value = this.speed;
    const end = new LooseEnd(ctx, this.layers.size);
    end.set(this.looseness[name] ?? TIGHT, 0.01);
    const gain = ctx.createGain();
    gain.gain.value = this.levelOf(name);
    source.connect(end.node).connect(gain);
    this.onItsPlace(gain, track.pan?.[name]).connect(this.out);
    this.layers.set(name, { source, end, gain });
    return source;
  }

  /** A layer in one channel gets its place on the stage. */
  private onItsPlace(node: AudioNode, pan: number | undefined): AudioNode {
    if (!pan) return node;
    const place = this.ctx.createStereoPanner();
    place.pan.value = pan;
    const asBefore = this.ctx.createGain();
    asBefore.gain.value = Math.SQRT2; // a panner takes 3 dB from a single channel
    return node.connect(asBefore).connect(place);
  }

  fadeOut(secs: number): void {
    this.out.gain.setTargetAtTime(0, this.ctx.currentTime, secs / 3);
    setTimeout(() => this.stop(), secs * 1000 + 600);
  }

  private stop(): void {
    for (const { source, end } of this.layers.values()) {
      source.stop();
      end.stop();
    }
    this.out.disconnect();
  }

  setLevel(name: string, level: number, secs: number): void {
    this.levels[name] = level;
    const now = this.ctx.currentTime;
    for (const [file, { gain }] of this.layers)
      if (file === name || this.track.groups?.[file]?.includes(name))
        gain.gain.setTargetAtTime(this.levelOf(file), now, secs / 3);
  }

  /** A file with several layers in it is as loud as they are on average. */
  private levelOf(file: string): number {
    const inside = this.track.groups?.[file] ?? [file];
    return inside.reduce((sum, name) => sum + (this.levels[name] ?? 1), 0) / inside.length;
  }

  loosen(name: string, looseness: Looseness): void {
    this.looseness[name] = looseness;
    this.layers.get(name)?.end.set(looseness, LOOSENING);
  }

  /** Like a record on a turntable: see `Sound.spin`. */
  spin(speed: number, secs: number, wait: number): void {
    if (speed === this.speed) return;
    this.speed = speed;
    const now = this.ctx.currentTime;
    const start = now + wait;
    for (const { source } of this.layers.values()) {
      const rate = source.playbackRate;
      const before = rate.value;
      rate.cancelScheduledValues(now);
      rate.setValueAtTime(before, now);
      rate.setValueAtTime(before, start);
      rate.linearRampToValueAtTime(speed, start + secs);
    }
    const { gain } = this.out;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(speed ? 1 : 0, start + (speed ? 0 : secs * 0.7), secs * 0.12);
  }

  /** Softer for a moment. If it stands still, it stays silent. */
  duck(level: number, secs: number): void {
    if (!this.speed) return;
    const now = this.ctx.currentTime;
    const { gain } = this.out;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(level, now, 0.05);
    gain.setTargetAtTime(1, now + secs, 0.5);
  }
}
