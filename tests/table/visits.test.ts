/** The seven short scenes: the room has to do what the words say, whatever the player answers. */
import { describe, expect, it } from 'vitest';
import type { Beat, Cue, Fx, Pose } from '../../src/content/types.ts';
import { VISITS } from '../../src/content/visits.ts';

/** What a player can see of the way that she takes. */
interface Room {
  isWindowOpen: boolean;
  isSheHere: boolean;
  /** Out of the wardrobe, or down from the ceiling: then nobody looks at the window. */
  hasAnotherWay: boolean;
  /** A scene begins in the dark. The first pose that says where she is brings the light. */
  isBlack: boolean;
  isPowerOff: boolean;
}
const BEFORE_THE_SCENE: Room = {
  isWindowOpen: false,
  isSheHere: true,
  hasAnotherWay: false,
  isBlack: true,
  isPowerOff: false,
};

const CHANGES: Partial<Record<Fx, Partial<Room>>> = {
  'window-open': { isWindowOpen: true },
  'window-shut': { isWindowOpen: false },
  door: { hasAnotherWay: true },
  hang: { hasAnotherWay: true },
  'power-off': { isPowerOff: true },
  'power-on': { isPowerOff: false },
};

/** Walks through a scene with every answer, and writes down what cannot be. */
class Walk {
  readonly faults: string[] = [];
  private place = 'the beginning';

  through(beats: readonly Beat[], start = BEFORE_THE_SCENE): void {
    let room = start;
    for (const beat of beats) {
      if ('fx' in beat) room = { ...room, ...CHANGES[beat.fx] };
      else if ('ask' in beat) for (const { then } of beat.ask) this.through(then ?? [], room);
      else if ('pose' in beat && beat.pose) room = this.move(beat.pose, room);
      if (isLine(beat)) room = this.read(beat, room);
    }
  }

  private move({ body }: Pose, room: Room): Room {
    if (!body) return room;
    const isSheHere = body !== 'gone';
    const isSeen = isSheHere !== room.isSheHere && !room.isBlack && !room.isPowerOff;
    if (isSeen && !room.isWindowOpen && !room.hasAnotherWay)
      this.faults.push(`after ${this.place}: she goes through a shut window`);
    return { ...room, isSheHere, hasAnotherWay: false, isBlack: false };
  }

  /** What happens beside a line happens while it is read. */
  private read(line: Line, room: Room): Room {
    const text = ('say' in line ? line.say : 'write' in line ? line.write : line.tell).en;
    this.place = `"${text}"`;
    const cues = (line.meanwhile ?? []).filter((cue): cue is Extract<Cue, { fx: Fx }> => 'fx' in cue);
    const after = cues.reduce((now, { fx }) => ({ ...now, ...CHANGES[fx] }), room);
    if (/\bwindow is open\b/i.test(text) && !after.isWindowOpen)
      this.faults.push(`${this.place}: the window is shut`);
    return after;
  }
}

type Line = Extract<Beat, { say: unknown } | { write: unknown } | { tell: unknown }>;
const isLine = (beat: Beat): beat is Line => 'say' in beat || 'write' in beat || 'tell' in beat;

describe('how she comes in', () => {
  it('is a scene for each of the seven nights', () => {
    expect(VISITS).toHaveLength(7);
  });

  it('never leads through a shut window, and a window that is called open is open', () => {
    for (const [night, scene] of VISITS.entries()) {
      const walk = new Walk();
      walk.through(scene);
      expect(walk.faults, `night ${night + 1}`).toEqual([]);
    }
  });
});
