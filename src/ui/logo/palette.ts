/** The colours of the logo, with the light on and off. */
export interface Palette {
  /** The words, and the side of every letter that looks away from the bulb. */
  paper: string;
  shade: string;
  wing: string;
  /** Darker and lighter parts of the wings, and the band along their front edge. */
  deep: string;
  high: string;
  rim: string;
  feather: string;
  line: string;
  /** Her eyes. */
  white: string;
  iris: string;
  swirl: string;
  shine: string;
  glass: { base: string; warm: string; hot: string; low: string };
  wire: string;
  lip: string;
  /** The reflections on the wet glass. */
  wet: string;
  /** The screw cap: its colour, its side in the shade, a bright stripe. */
  metal: { base: string; shade: string; shine: string };
}

export const LIT: Palette = {
  paper: '#fff6e4',
  shade: '#ffb3cf',
  wing: '#ff3d8b',
  deep: '#b01e63',
  high: '#ff7fb2',
  rim: '#4d0f3f',
  feather: '#ff5c9f',
  line: '#07050b',
  white: '#fff6e4',
  iris: '#ff3d8b',
  swirl: '#7a0f45',
  shine: '#ffffff',
  glass: { base: '#ffc94f', warm: '#ffe596', hot: '#fffbe6', low: '#f39a2b' },
  wire: '#c8481b',
  lip: '#d9155a',
  wet: '#fff',
  metal: { base: '#8d7fb8', shade: '#5b4a8c', shine: '#c3b8df' },
};

/** Only her eyes and her smile stay on. */
export const DARK: Palette = {
  paper: '#5b4b92',
  shade: '#382968',
  wing: '#2b1c54',
  deep: '#1b1040',
  high: '#35266a',
  rim: '#120a2a',
  feather: '#3b2b6d',
  line: '#040208',
  white: '#ffd3e6',
  iris: '#ff3d8b',
  swirl: '#8a1450',
  shine: '#ffffff',
  glass: { base: '#150d2b', warm: '#1a1136', hot: '#1d1239', low: '#4a1450' },
  wire: '#3a2b68',
  lip: '#ff3d8b',
  wet: '#5a4a8c',
  metal: { base: '#3a2d61', shade: '#241943', shine: '#3a2d61' },
};
