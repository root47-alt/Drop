/** Hands and eyes in the page: over the door that Chromium has for developers (the DevTools protocol). */
import fs from 'node:fs';
import path from 'node:path';
import { pictures } from './command.mjs';

/** The numbers of the keys, as Windows and Chromium know them. */
const CODES = {
  Enter: 13,
  Escape: 27,
  F1: 112,
  F2: 113,
  F3: 114,
  F6: 117,
  F7: 118,
  F8: 119,
  F9: 120,
  F11: 122,
  F12: 123,
  PageUp: 33,
  PageDown: 34,
  End: 35,
  Home: 36,
  ArrowRight: 39,
  ArrowDown: 40,
  Equal: 187,
  KeyR: 82,
};
/** The letters they write, if that is not their name. */
const LETTERS = { Equal: '=', KeyR: 'r' };

/** `address` begins with ws://. What comes back can look and press. */
export async function connect(address) {
  const ask = await openLine(address);

  /** Runs a piece of JavaScript in the page and brings back what it says. */
  async function run(expression) {
    const answer = await ask('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    const mistake = answer.exceptionDetails;
    if (mistake) throw new Error(mistake.exception?.description ?? mistake.text);
    return answer.result.value;
  }

  /** Two frames later the game has seen a key. */
  const frames = () =>
    run('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(0))))');

  /** `modifiers`: 1 is Alt, 2 is Ctrl. */
  async function press(code, modifiers = 0) {
    await key('rawKeyDown', code, modifiers);
    await frames();
    await key('keyUp', code, modifiers);
    await frames();
  }

  /** With a "native" code the key takes the whole way, through the window and then to the page, like a real one. */
  const key = (type, code, modifiers) =>
    ask('Input.dispatchKeyEvent', {
      type,
      code,
      key: LETTERS[code] ?? code,
      windowsVirtualKeyCode: CODES[code],
      nativeVirtualKeyCode: CODES[code],
      modifiers,
    });

  /** A picture to look at, if somebody wants pictures. */
  async function shot(name) {
    if (!pictures) return;
    const { data } = await ask('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(pictures, `${name}.png`), Buffer.from(data, 'base64'));
  }

  return { ask, run, frames, press, shot };
}

/** Returns a function: a question goes out with a number, and the answer that carries this number comes back. */
async function openLine(address) {
  const line = new WebSocket(address);
  const open = new Map();
  let number = 0;
  await new Promise((done, fail) => {
    line.onopen = done;
    line.onerror = () => fail(new Error('no connection to the page'));
  });
  line.onmessage = (message) => {
    const { id, result, error } = JSON.parse(message.data);
    const question = open.get(id);
    if (!question) return;
    open.delete(id);
    if (error) question.fail(new Error(error.message));
    else question.done(result);
  };
  line.onclose = () => {
    for (const question of open.values()) question.fail(new Error('the page is gone'));
    open.clear();
  };
  return (method, params = {}) =>
    new Promise((done, fail) => {
      if (line.readyState !== WebSocket.OPEN) {
        fail(new Error('the page is gone'));
        return;
      }
      open.set(++number, { done, fail });
      line.send(JSON.stringify({ id: number, method, params }));
    });
}
