/** A piece of a line that is never torn apart. */
export interface Word {
  s: string;
  loud: boolean;
  space: boolean;
  /** Stands before a ~: she sings it. */
  sung?: boolean;
  /** Hangs on the word before it, though only one of them is loud: no line ends between them. */
  hangs?: boolean;
}

/** While a text without spaces is being cut, a piece remembers the words of the dictionary that are in it. */
export interface Piece extends Word {
  bits: string[];
}

/** What has to be known about a language without spaces, beside its dictionary. */
export interface Grammar {
  /** The dictionary (Intl.Segmenter). */
  locale: string;
  /** Cuts a text where the dictionary would go wrong. */
  parts(text: string): Part[];
  /** Words that the dictionary would tear apart. */
  unbroken?: RegExp;
  /** `next` cannot stand without `before`: no line ends between them. `rest` begins with `next` and goes on to the end of its part. */
  clings(before: string, next: string, rest: string): boolean;
  /** The same for two pieces of which only one is loud. */
  hangs(before: Word, next: string, isLoud: boolean, part: string): boolean;
  /** The last touch, when everything is cut. */
  finish(pieces: Piece[]): Piece[];
}

export interface Part {
  text: string;
  /** One word as it is: nobody asks the dictionary. */
  isOneWord?: boolean;
  /** A new word begins here, and does not belong to the one before it. */
  isNew?: boolean;
}
