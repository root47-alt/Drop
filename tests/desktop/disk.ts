/** Folders for one test each. All of them are gone afterwards. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll } from 'vitest';

/** The folder of the whole project. */
export const project = path.join(import.meta.dirname, '../..');

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'mgb-test-'));
afterAll(() => fs.rmSync(work, { recursive: true, force: true }));

export const newFolder = (): string => fs.mkdtempSync(path.join(work, 'folder-'));

export const read = (file: string): string => fs.readFileSync(file, 'utf8');
