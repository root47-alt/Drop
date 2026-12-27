/** The game finds its content files through Vite. Here Node reads the same files by name. */
import { readdirSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const dir = resolve(import.meta.dirname, '../../src/content'), skip = ['index.ts', 'types.ts', 't.ts'];
export const all: Record<string, unknown> = {}; for (const f of readdirSync(dir)) if (f.endsWith('.ts') && !skip.includes(f)) Object.assign(all, await import(pathToFileURL(join(dir, f)).href));
export const nights = Array.from({ length: 8 }, (_, i) => all[`night${i}`]);
