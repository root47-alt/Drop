/** What happens to the whole picture at the end, like in a darkroom. Scenes change these numbers while they play. */
import { H, W } from '../stage.ts';

export type RGB = [red: number, green: number, blue: number];

export interface Post {
  /** How much light runs over the edges of bright things, and from which brightness on (0 to 1). */
  bloom: number;
  bloomAt: number;
  /** Darker corners, and their colour. */
  vignette: number;
  vignetteColor: RGB;
  grain: number;
  paper: number;
  /** Red and blue drift apart toward the edges. */
  aberration: number;
  exposure: number;
  saturation: number;
  tint: RGB;
  /** One colour over everything: for a moment, and for a change of scene. */
  flash: RGB;
  flashK: number;
  fade: number;
  fadeColor: RGB;
  /** Tired eyes: 0 open, 1 closed. */
  lids: number;
  /** The room sways. */
  wave: number;
  /** Everything larger, around the point (zx, zy) of the stage. */
  zoom: number;
  zx: number;
  zy: number;
}

export const defaultPost = (): Post => ({
  bloom: 0.5,
  bloomAt: 0.93,
  vignette: 0.5,
  vignetteColor: [0.03, 0.01, 0.05],
  grain: 0.05,
  paper: 0.35,
  aberration: 0,
  exposure: 1,
  saturation: 1,
  tint: [1, 1, 1],
  flash: [1, 1, 1],
  flashK: 0,
  fade: 0,
  fadeColor: [0.02, 0.01, 0.03],
  lids: 0,
  wave: 0,
  zoom: 1,
  zx: W / 2,
  zy: H / 2,
});
