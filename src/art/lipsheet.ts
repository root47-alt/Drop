/** Where each painted mouth lies on public/art/lumi/lips.webp: x, y, width, height in pixels, then its upper left corner in units of the drawing, seen from the middle of her mouth. BIG is the same for lips_big.webp, which the close-up uses. Made by the painting tools; do not edit. */
export const LIP_PX = 5.4;
export const LIP_SHEET = {smile: [0, 0, 622, 250, -61.74, -28.98], half: [626, 0, 330, 164, -30.51, -12.24], open: [0, 254, 540, 286, -53.28, -27.63], shout: [544, 254, 406, 270, -42.75, -25.74], oh: [0, 544, 371, 170, -37.98, -12.15], kiss: [375, 544, 345, 175, -34.29, -13.14]} as const;
export const BIG_LIP_PX = 8.34;
export const BIG_LIP_SHEET = {smile: [0, 0, 961, 387, -61.74, -28.98], half: [965, 0, 510, 253, -30.51, -12.24], open: [0, 391, 834, 442, -53.28, -27.63], shout: [838, 391, 628, 417, -42.75, -25.74], oh: [1470, 391, 573, 262, -37.98, -12.15], kiss: [0, 837, 533, 271, -34.29, -13.14]} as const;
