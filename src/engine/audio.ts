/** Web Audio mixer: buses, sound effects with variations, layered music that stays in sync, and Lumi's humming voice. */
import { LooseEnd, TIGHT, type Looseness } from './loose.ts';

export type Bus = 'music' | 'sfx' | 'voice' | 'amb';
export interface Track { len: number; pre: number; /** Seconds into the track: after the first time only the part from here on repeats. */ from?: number; stems: Record<string, string>; /** Where a layer stands, from -1 (left) to 1 (right). */ pan?: Record<string, number>; /** Seconds into the track at which it can also begin. */ doors?: number[]; /** The light set for phones mixes several layers into one file: file name → the layers in it. */ groups?: Record<string, string[]> }
export interface Manifest { sfx: Record<string, string[]>; music: Record<string, Track>; amb: Record<string, Track>; hum: Record<string, string[]>; /** Small files glued together: name → [file, start, bytes]. */ pack?: Record<string, [string, number, number]> }
export interface SfxOpt { /** Which of the variations, from 0 on. Left out: another one every time. */ take?: number; vol?: number; rate?: number; vary?: number; pan?: number; delay?: number; bus?: Bus }

/** A track that comes in through a door is there after so many seconds, just before its first beat. */
const UPBEAT = 0.1;
/** So thick is the menu that lies over the music (see `muffle`). */
const COVER = 0.62;

interface Playing {
  name: string;
  out: GainNode;
  layers: Map<string, { g: GainNode; s: AudioBufferSourceNode; end: LooseEnd }>;
  level: Record<string, number>;
  loose: Record<string, Looseness>;
  /** 1 as recorded, 0 stands still. */
  speed: number;
}

export class Sound {
  ctx: AudioContext | null = null;
  private vols: Record<Bus | 'master', number> = { master: 0.9, music: 0.7, sfx: 0.9, voice: 0.9, amb: 0.7 };
  private bus = {} as Record<Bus, GainNode>;
  private master!: GainNode;
  private lp!: BiquadFilterNode;
  private man: Manifest = { sfx: {}, music: {}, amb: {}, hum: {} };
  private buf = new Map<string, Promise<AudioBuffer | null>>();
  private ready = new Map<string, AudioBuffer>();
  private last = new Map<string, number>();
  private now = new Map<string, number>();
  /** The last one of every effect. */
  private ringing = new Map<string, GainNode>();
  private cur: Partial<Record<'music' | 'amb', Playing>> = {};
  private want: { slot: 'music' | 'amb'; name: string; layers?: Record<string, number>; fade: number; door?: number }[] = [];
  /** How far away the game wants the music to be: see `muffle`. */
  private muffled = 0;
  private isCovered = false;
  muted = false;
  base = 'audio/';

  async init(base = 'audio/'): Promise<void> { this.base = base; try { const r = await fetch(base + 'manifest.json'); if (r.ok) this.man = await r.json(); } catch { /* silent game is still a game */ } }

  /** Browsers only allow sound after a tap or key. Safe to call many times. */
  unlock(): void {
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext; if (!AC) return;
      const c = (this.ctx = new AC({ latencyHint: 'interactive', sampleRate: 44100 }) /* as in the files: less memory, exact loops */); this.master = c.createGain(); const comp = c.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.18;
      this.master.connect(comp); comp.connect(c.destination); this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 20000; this.lp.connect(this.master);
      for (const b of ['music', 'sfx', 'voice', 'amb'] as Bus[]) { const g = c.createGain(); this.bus[b] = g; g.connect(b === 'music' || b === 'amb' ? this.lp : this.master); } this.applyVols();
      const w = this.want; this.want = []; for (const x of w) void this.start(x.slot, x.name, x.layers, x.fade, x.door);
    }
    if (this.ctx.state !== 'running') void this.ctx.resume();
  }
  setVol(k: Bus | 'master', v: number): void { this.vols[k] = v; this.applyVols(); }
  private applyVols(): void { if (!this.ctx) return; const t = this.ctx.currentTime; this.master.gain.setTargetAtTime(this.muted ? 0 : this.vols.master ** 2 * 1.2, t, 0.03); for (const b of Object.keys(this.bus) as Bus[]) this.bus[b].gain.setTargetAtTime(this.vols[b] ** 2 * 1.2, t, 0.03); }
  setMuted(m: boolean): void { this.muted = m; this.applyVols(); }

  private packs = new Map<string, Promise<ArrayBuffer>>();
  private async bytes(file: string): Promise<ArrayBuffer> { const get = async (f: string) => (await fetch(this.base + f)).arrayBuffer(); const p = this.man.pack?.[file]; if (!p) return get(file); let a = this.packs.get(p[0]); if (!a) this.packs.set(p[0], (a = get(p[0]))); return (await a).slice(p[1], p[1] + p[2]); }
  private fetchBuf(file: string): Promise<AudioBuffer | null> {
    let p = this.buf.get(file);
    if (!p) { p = (async () => { try { const b = await this.ctx!.decodeAudioData(await this.bytes(file)); this.ready.set(file, b); return b; } catch { return null; } })(); this.buf.set(file, p); }
    return p;
  }
  /** Load effects ahead of time so the first play is not late. */
  async preload(names?: string[]): Promise<void> { if (!this.ctx) return; const f = (names ?? Object.keys(this.man.sfx)).flatMap((n) => this.man.sfx[n] ?? []); for (let i = 0; i < f.length; i += 6) await Promise.all(f.slice(i, i + 6).map((x) => this.fetchBuf(x))); }

  private pickVar(key: string, n: number): number { if (n < 2) return 0; const l = this.last.get(key) ?? -1; let i = Math.floor(Math.random() * (n - (l >= 0 ? 1 : 0))); if (l >= 0 && i >= l) i++; this.last.set(key, i); return i; }
  sfx(name: string, o: SfxOpt = {}): void {
    const files = this.man.sfx[name]; if (!files?.length || !this.ctx) return; const t = performance.now() + (o.delay ?? 0) /* when it is heard, not when it is ordered */; if (Math.abs(t - (this.now.get(name) ?? -99)) < 28) return; this.now.set(name, t);
    this.shot(files[o.take ?? this.pickVar(name, files.length)] ?? files[0], o, o.bus ?? 'sfx', name);
  }
  /** One hummed syllable. Moods come from the manifest: happy, sad, curious, giggle, sulk, gasp, sleepy, sing... `hush('hum')` interrupts the last one. */
  hum(mood: string, o: SfxOpt = {}): void { const files = this.man.hum[mood] ?? this.man.hum.happy; if (files?.length) this.shot(files[this.pickVar('hum' + mood, files.length)], { vary: 0.05, ...o }, 'voice', 'hum'); }
  /** Her fan played like a keyboard: one note for each card. */
  note(i: number, vol = 1): void { const f = this.man.hum.note; if (f?.length && i >= 0) this.shot(f[Math.min(f.length - 1, i)], { vol: 0.55 * vol, vary: 0 }, 'voice'); }
  private shot(file: string, o: SfxOpt, bus: Bus, name?: string): void {
    const c = this.ctx; if (!c) return; const g = c.createGain(); g.gain.value = o.vol ?? 1; if (name) this.ringing.set(name, g); // now, so that it can be hushed while it is still loading
    const go = (b: AudioBuffer | null) => {
      if (!b) return; const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = (o.rate ?? 1) * (1 + (Math.random() * 2 - 1) * (o.vary ?? 0.03));
      s.connect(g); let n: AudioNode = g; if (o.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = o.pan; g.connect(p); n = p; } n.connect(this.bus[bus]); s.start(c.currentTime + (o.delay ?? 0) / 1000);
    };
    const r = this.ready.get(file); if (r) go(r); else void this.fetchBuf(file).then(go);
  }
  /** An effect that is still ringing fades away. It begins after `wait` seconds. */
  hush(name: string, secs: number, wait = 0): void {
    if (this.ctx) this.ringing.get(name)?.gain.setTargetAtTime(0, this.ctx.currentTime + wait, secs / 3);
  }

  /** Cross-fade to a track. Layers not mentioned play at full level. With a `door` a track that did not play yet begins at that one of its doors, at once and on the beat. */
  music(name: string | null, layers?: Record<string, number>, fade = 1.6, door?: number): void { void this.start('music', name ?? '', layers, fade, door); }
  ambience(name: string | null, layers?: Record<string, number>, fade = 2): void { void this.start('amb', name ?? '', layers, fade); }
  private async start(slot: 'music' | 'amb', name: string, layers: Record<string, number> | undefined, fade: number, door?: number): Promise<void> {
    if (!this.ctx) { this.want = this.want.filter((w) => w.slot !== slot); if (name) this.want.push({ slot, name, layers, fade, door }); return; }
    const old = this.cur[slot]; if (old?.name === name) { if (layers) for (const [k, v] of Object.entries(layers)) this.layer(k, v, fade, slot); return; }
    const c = this.ctx; if (old) { old.out.gain.setTargetAtTime(0, c.currentTime, fade / 3); setTimeout(() => { for (const l of old.layers.values()) { try { l.s.stop(); l.end.stop(); } catch { /* already stopped */ } } old.out.disconnect(); }, fade * 1000 + 600); }
    delete this.cur[slot]; const tr = this.man[slot === 'music' ? 'music' : 'amb'][name]; if (!tr) return;
    const out = c.createGain(); out.gain.value = 0; out.connect(this.bus[slot]); const p: Playing = { name, out, layers: new Map(), level: { ...layers }, loose: {}, speed: 1 }; this.cur[slot] = p;
    const keep = new Set(Object.values(this.cur).flatMap((x) => (x ? Object.values(this.man[x === this.cur.music ? 'music' : 'amb'][x.name]?.stems ?? {}) : [])));
    for (const kind of ['music', 'amb'] as const) for (const t of Object.values(this.man[kind])) for (const f of Object.values(t.stems)) if (!keep.has(f)) { this.buf.delete(f); this.ready.delete(f); }
    const bufs = await Promise.all(Object.entries(tr.stems).map(async ([k, f]) => [k, await this.fetchBuf(f)] as const)); if (this.cur[slot] !== p) return;
    const at = c.currentTime + 0.06, rise = door === undefined ? fade : UPBEAT, first = tr.pre + (door === undefined ? 0 : (tr.doors?.[door % tr.doors.length] ?? 0) - UPBEAT);
    for (const [k, b] of bufs) { if (!b) continue; const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = tr.pre + (tr.from ?? 0); s.loopEnd = Math.min(b.duration, tr.pre + tr.len); const g = c.createGain(); g.gain.value = this.levelOf(p, tr, k); s.playbackRate.value = p.speed; const end = new LooseEnd(c, p.layers.size); end.set(p.loose[k] ?? TIGHT, 0.01); s.connect(end.node).connect(g); this.placed(g, tr.pan?.[k]).connect(out); s.start(at, first); p.layers.set(k, { g, s, end }); }
    out.gain.setValueAtTime(0, at); out.gain.linearRampToValueAtTime(1, at + rise);
  }
  /** Change the level of one layer of the running track. */
  layer(name: string, level: number, secs = 1.2, slot: 'music' | 'amb' = 'music'): void { const p = this.cur[slot]; if (!p || !this.ctx) return; p.level[name] = level; const tr = this.man[slot][p.name]; for (const [k, l] of p.layers) if (k === name || tr?.groups?.[k]?.includes(name)) l.g.gain.setTargetAtTime(this.levelOf(p, tr, k), this.ctx.currentTime, secs / 3); }
  private levelOf(p: Playing, tr: Track | undefined, k: string): number { const g = tr?.groups?.[k]; return g ? g.reduce((a, x) => a + (p.level[x] ?? 1), 0) / g.length : p.level[k] ?? 1; }
  /** A layer in one channel gets its place on the stage. */
  private placed(node: AudioNode, pan: number | undefined): AudioNode {
    if (!pan || !this.ctx) return node;
    const place = this.ctx.createStereoPanner();
    place.pan.value = pan;
    const asBefore = this.ctx.createGain();
    asBefore.gain.value = Math.SQRT2; // a panner takes 3 dB from a single channel
    return node.connect(asBefore).connect(place);
  }
  /** Lets one layer of the running music fall behind the others, or sway in pitch. */
  loosen(name: string, looseness: Looseness, secs = 1.5): void {
    const p = this.cur.music;
    if (!p) return;
    p.loose[name] = looseness;
    p.layers.get(name)?.end.set(looseness, secs);
  }
  /** Slows the whole music down like a record on a turntable without power (0 stands still), or brings it up to speed again (1). All layers stay together. It begins after `wait` seconds. */
  spin(speed: number, secs: number, wait = 0): void {
    const p = this.cur.music;
    if (!p || !this.ctx || p.speed === speed) return;
    p.speed = speed;
    const now = this.ctx.currentTime;
    const start = now + wait;
    for (const { s } of p.layers.values()) {
      const from = s.playbackRate.value;
      s.playbackRate.cancelScheduledValues(now);
      s.playbackRate.setValueAtTime(from, now);
      s.playbackRate.setValueAtTime(from, start);
      s.playbackRate.linearRampToValueAtTime(speed, start + secs);
    }
    const { gain } = p.out;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(speed ? 1 : 0, start + (speed ? 0 : secs * 0.7), secs * 0.12);
  }
  /** Loads a track ahead of time, so that it starts at once when it is wanted. */
  prepare(name: string): void {
    if (this.ctx) for (const file of Object.values(this.man.music[name]?.stems ?? {})) void this.fetchBuf(file);
  }
  /** Muffle music and ambience (0 clear, 1 under water). Used for held breaths and the dark. It begins after `wait` seconds, unless something else is asked for before that. */
  muffle(k: number, secs = 0.3, wait = 0): void {
    this.muffled = k;
    if (!this.ctx) return;
    const { frequency } = this.lp;
    const start = this.ctx.currentTime + wait;
    const thickest = this.isCovered ? Math.max(k, COVER) : k;
    frequency.cancelScheduledValues(start);
    frequency.setTargetAtTime(20000 * (320 / 20000) ** thickest, start, secs / 3);
  }
  /** The menu lies over the game like a blanket. When it is gone, the music is as near or as far as it was before. */
  cover(isCovered: boolean): void {
    this.isCovered = isCovered;
    this.muffle(this.muffled, 0.4);
  }
  /** Dip the music for a moment. If it stands still, it stays silent. */
  duck(level: number, secs: number): void { const p = this.cur.music; if (!p?.speed || !this.ctx) return; const t = this.ctx.currentTime; p.out.gain.cancelScheduledValues(t); p.out.gain.setTargetAtTime(level, t, 0.05); p.out.gain.setTargetAtTime(1, t + secs, 0.5); }
  /** Pause everything while the window is hidden. */
  sleep(on: boolean): void { if (this.ctx) void (on ? this.ctx.suspend() : this.ctx.resume()); }
}
