/** Our tools run under Node alone. What Vite adds to the game (`import.meta.env`) is not there, and no other test would notice. */
import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';

/** One of each kind: the words, the translations, the robots. They only read, and they are quick. */
const COMMANDS = ['tools/lint_text.ts', 'tools/strings.ts', 'tools/run/career.ts 1 newcomer runs=1'];

test.each(COMMANDS)('node %s', (command) => {
  const { status, stderr } = spawnSync(process.execPath, command.split(' '), { encoding: 'utf8' });
  expect(status, stderr).toBe(0);
});
