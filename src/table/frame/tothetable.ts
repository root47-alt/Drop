/** From a menu to the card table: the curtain flies away, you sit down in front of her, and the light goes out. */
import { clamp, lerp } from '../../engine/ease.ts';
import type { Game } from '../../game.ts';

/** As long as the curtain needs. */
const WAY_MS = 400;
/** For this part of the way the light stays on: one sees her come closer, and not only that it gets dark. */
const LIGHT_LASTS = 0.4;

/**
 * In the menus she sits on the right, and the left side of the picture belongs to the curtain: the painted room ends
 * behind it. So the camera has to be in the middle before the curtain is gone.
 */
export function goToTheTable({ dir, gfx, world }: Game): Promise<void> {
  const { x, y, z } = world.cam;
  const menu = { x: x.x / z.x, y: y.x / z.x, zoom: z.x };
  const { chair } = world;
  return dir.tween(WAY_MS, (part) => {
    world.look(
      lerp(menu.x, chair.x, part),
      lerp(menu.y, chair.y, part),
      lerp(menu.zoom, chair.zoom, part),
      true,
    );
    gfx.post.fade = clamp((part - LIGHT_LASTS) / (1 - LIGHT_LASTS));
  });
}
