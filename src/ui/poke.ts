/** Whoever pokes her in the eye gets a blink, everywhere in the game. */
import { EYE_AT } from '../art/face.ts';
import type { Game } from '../game.ts';

/** Is this point of the stage one of her eyes? */
export function onEye(g: Game, x: number, y: number): boolean {
  const { black, herCam, lumi } = g.world;
  if (black || !herCam || !lumi.show || lumi.body === 'gone') return false;
  const eyes = EYE_AT.map((eye) => lumi.at(herCam, eye.x, eye.y));
  const [left, right] = eyes;
  const width = Math.hypot(left[0] - right[0], left[1] - right[1]) * 0.42;
  const height = width * 0.8;
  return eyes.some(([eyeX, eyeY]) => ((x - eyeX) / width) ** 2 + ((y - eyeY) / height) ** 2 < 1);
}

/** Buttons and pages lie in front of her: whoever clicks on them does not mean her eye. */
const IN_FRONT_OF_HER = 'button, .hit, .tm-page';

/** The click still does whatever else it does. */
export function pokes(g: Game): void {
  const poke = ({ clientX, clientY, target }: PointerEvent): void => {
    if (g.paused || (target as HTMLElement).closest?.(IN_FRONT_OF_HER)) return;
    const { x, y } = g.stage.map(clientX, clientY);
    if (!onEye(g, x, y)) return;
    g.world.lumi.shut();
    g.snd.sfx('tap', { vol: 0.25, rate: 1.7 });
    dispatchEvent(new CustomEvent('poke'));
  };
  addEventListener('pointerdown', poke, true);
}
