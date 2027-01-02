/** A text without spaces still says where its lines may not end: at its signs. */

/** Never the first one of a line: whatever closes something, and the small kana. */
export const CLOSES =
  /^[、。，．・·：；！？!?,.:;…‥—–ー〜～」』）】〉》〕｝)\]”’%％々ゝゞぁぃぅぇぉっゃゅょァィゥェォッャュョ]/;
/** Never the last one of a line. */
export const OPENS = /(?:[「『（【〈《〔｛(\[“‘@#$]|^[…‥—–]+)$/;
/** Nothing but signs that open something. */
export const ONLY_OPENS = /^[「『（【〈《〔｛(\[“‘@#$…‥—–]+$/;
/** After these, a part of the sentence is over. */
export const STOPS = /[、。，．・：；！？!?,.:;…‥—–」』）】〉》〕｝)\]”’]$/;
