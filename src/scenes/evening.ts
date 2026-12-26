import type { EndingId } from '../content/types.ts';
import type { Game } from '../game.ts';
import { spendEvening } from '../game/run.ts';
/** The phone between two nights. Returns an ending when a choice leads to one. */
export async function evening(g: Game): Promise<EndingId | null> { spendEvening(g.run!, 'fix'); await g.wait(200); return null; }
/** Only Watt's shop, for Insomnia. */
export async function lampShop(g: Game): Promise<void> { await g.wait(200); }
