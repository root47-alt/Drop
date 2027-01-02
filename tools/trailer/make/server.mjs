/** The game, running on a port of its own for as long as it is filmed. */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { join } from 'node:path';

const PROJECT = join(import.meta.dirname, '../../..');
const VITE = join(PROJECT, 'node_modules/vite/bin/vite.js');
const PATIENCE_MS = 60_000;

/** Returns { base, stop }. It has a mode of its own (vite.config.ts), so it can run beside `npm run dev`. */
export async function startServer() {
  const port = await freePort();
  const words = ['--mode', 'film', '--host', '127.0.0.1', '--port', String(port), '--strictPort'];
  const server = spawn(process.execPath, [VITE, ...words], {
    cwd: PROJECT,
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  const stop = () => server.kill();
  process.on('exit', stop);
  const base = `http://127.0.0.1:${port}`;
  const hasDied = once(server, 'exit').then(() => 'dead');
  if ((await Promise.race([isAnswering(base), hasDied])) !== true)
    throw new Error('The game does not start. Does `npm run dev` work?');
  return { base, stop };
}

async function freePort() {
  const probe = createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const { port } = probe.address();
  probe.close();
  return port;
}

async function isAnswering(base) {
  for (const begin = Date.now(); Date.now() - begin < PATIENCE_MS;) {
    const answer = await fetch(base).catch(() => null);
    if (answer?.ok) return true;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return false;
}
