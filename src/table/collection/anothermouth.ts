/** On her page of the collection: you draw her another mouth, whenever you like, and she wears it from then on. */
import { drawMouth } from '../../scenes/drawing/drawmouth.ts';
import { showSouvenir } from '../../scenes/drawing/souvenir.ts';
import type { Game } from '../../game.ts';
import { collectionPage } from '../collection.ts';
import { hangHouseLamps } from '../frame/houselamps.ts';
import { wearForGood } from '../hermouth.ts';

/** A scene of its own: the wall is gone, and there are only you and her. */
export async function drawAnotherMouth(g: Game): Promise<void> {
  const backToHerPage = (): void => g.flow((game) => collectionPage(game, 'her mouth'));
  hangHouseLamps(g);
  const mouth = await drawMouth(g, backToHerPage);
  wearForGood(g, mouth);
  g.store();
  await g.wait(400);
  await showSouvenir(g, mouth);
  backToHerPage();
}
