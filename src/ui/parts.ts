/** Pieces that the title, the pause sheet, the options and the collection are built from. All of them are ink, none of them is a box. */
import './parts.css'; // first, so that every part can say it differently
export { note, paint, skins, stripe } from './parts/background.ts';
export { btn, type BtnOpt } from './parts/button.ts';
export { flip } from './parts/flip.ts';
export { cap } from './parts/keycap.ts';
export { lettering } from './parts/lettering.ts';
export { mothArt } from './parts/moth.ts';
export { cutout, print } from './parts/photos.ts';
export { loop, picker } from './parts/picker.ts';
export { doodlePic, pic } from './parts/pictures.ts';
export { ask, decide } from './parts/question.ts';
export { slider } from './parts/slider.ts';
export { win, type Pane } from './parts/window.ts';
