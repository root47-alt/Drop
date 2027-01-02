/** The files in public/audio: fetched when they are needed, decoded once, and forgotten when no track needs them any more. */
import { filesOf, type Manifest } from './manifest.ts';

const AT_ONCE = 6;

export class SoundFiles {
  manifest: Manifest = { sfx: {}, music: {}, amb: {}, hum: {} };
  private folder = '';
  private readonly packs = new Map<string, Promise<ArrayBuffer>>();
  private readonly asked = new Map<string, Promise<AudioBuffer | null>>();
  private readonly decoded = new Map<string, AudioBuffer>();

  /** Without its manifest the game is silent. A silent game is still a game. */
  async open(folder: string): Promise<void> {
    this.folder = folder;
    try {
      const answer = await fetch(`${folder}manifest.json`);
      if (answer.ok) this.manifest = await answer.json();
    } catch {
      /* silent */
    }
  }

  /** If it can sound this very moment. */
  atHand(file: string): AudioBuffer | undefined {
    return this.decoded.get(file);
  }

  /** `null`: this file is missing or broken, and nobody will hear it. */
  load(ctx: AudioContext, file: string): Promise<AudioBuffer | null> {
    let asked = this.asked.get(file);
    if (!asked) {
      asked = this.decode(ctx, file);
      this.asked.set(file, asked);
    }
    return asked;
  }

  async loadAll(ctx: AudioContext, files: string[]): Promise<void> {
    for (let i = 0; i < files.length; i += AT_ONCE) {
      await Promise.all(files.slice(i, i + AT_ONCE).map((file) => this.load(ctx, file)));
    }
  }

  /** Music takes a lot of memory once it is decoded: whatever none of these files is goes away. */
  forgetTracksExcept(kept: Set<string>): void {
    const { music, amb } = this.manifest;
    for (const file of [...Object.values(music), ...Object.values(amb)].flatMap(filesOf)) {
      if (kept.has(file)) continue;
      this.asked.delete(file);
      this.decoded.delete(file);
    }
  }

  private async decode(ctx: AudioContext, file: string): Promise<AudioBuffer | null> {
    try {
      const buffer = await ctx.decodeAudioData(await this.bytesOf(file));
      this.decoded.set(file, buffer);
      return buffer;
    } catch {
      return null;
    }
  }

  private async bytesOf(file: string): Promise<ArrayBuffer> {
    const inPack = this.manifest.pack?.[file];
    if (!inPack) return this.fetch(file);
    const [pack, start, bytes] = inPack;
    let whole = this.packs.get(pack);
    if (!whole) {
      whole = this.fetch(pack);
      this.packs.set(pack, whole);
    }
    return (await whole).slice(start, start + bytes);
  }

  private async fetch(file: string): Promise<ArrayBuffer> {
    return (await fetch(this.folder + file)).arrayBuffer();
  }
}
