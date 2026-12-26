// The armours of Ato III, one drawing each (rules in CLAUDE.md, "Ícones"). The chapter that hands each one out registers it
// in ui/icons.js (primeva: chapter 3.2) under these keys, which are also the names of fighters/<id>/gear/<key>.glb.
import { PAPER, K, W, k, c, hole, G, mirror, star } from './kit.js';
/** both halves of a thing drawn on the right of the middle */
const both = d => d + mirror(d);

export default {
  // meteor stone: broad slabs cut in facets, a vein running down through them
  primeva: both(K('M62 17L84 14 92 30 86 45 70 40 61 29Z') + c('M62 29L77 26 84 14M77 26L86 45', 1.5))
    + K('M28 28L40 20 48 26 56 20 68 28 72 48 63 66 67 80 48 88 29 80 33 66 24 48Z') + c('M28 28L40 44 24 48M40 44L48 26M68 28L57 46 72 48M40 44L48 66 57 46M33 66L48 66 63 66M48 66L48 88', 1.5)
    + c('M52 22L44 38 54 47 43 59 51 70 46 86', 4.2),
  // Umbra: every edge ends in a thorn, a diamond in the V of the breast
  umbra: both(K('M60 26L71 17 74 3 80 19 94 11 86 27 96 33 80 37 74 46 62 39Z') + K('M55 29L58 9 65 27Z'))
    + K('M30 32L48 42 66 32 68 56 60 63 70 92 56 78 48 95 40 78 26 92 36 63 28 56Z') + c('M31 35L48 53 65 35M36 63H60', 2.2) + W('M48 46L54 57 48 70 42 57Z'),
  // Águia: the two wings raised over a breast with the hooked head of the eagle
  aguia: both(K('M58 30C68 14 80 7 95 5L91 16 96 17 89 28 94 30 85 40 90 43 79 51 82 57 70 60 72 68 61 62Z') + c('M62 34C71 24 80 17 90 11M62 42C70 35 78 30 86 26M63 50C69 46 75 43 80 40', 1.8))
    + K('M34 34L48 28 62 34 64 58 58 66 62 86 52 76 48 92 44 76 34 86 38 66 32 58Z') + W('M40 42C47 36 57 39 58 47C59 52 56 56 52 58C54 52 51 50 47 51L40 49Z') + hole(49, 45, .1) + k('M50.5 44.5h.1', 3.4) + c('M36 62H60', 2),
  // Yeti: a shaggy collar of fur, shards of ice standing out of the shoulders
  yeti: both(K('M64 32L70 6 76 27 90 13 83 33 96 30 82 43Z') + c('M70 14L73 28', 1.4))
    + K('M32 44L64 44 66 66 62 74 68 88 56 80 48 92 40 80 28 88 34 74 30 66Z')
    + K('M10 40L22 32 27 24 34 28 41 21 48 27 55 21 62 28 69 24 74 32 86 40 81 45 90 56 77 52 78 64 68 54 65 65 58 53 53 62 48 52 43 62 38 53 31 65 28 54 18 64 19 52 6 56 15 45Z') + c('M27 37l4 10M41 32l2 12M55 32l-2 12M69 37l-4 10M16 46l8 3M80 46l-8 3', 1.8)
    + W('M48 66L55 75 48 86 41 75Z'),
  // Peixes: round shell-like fans on the shoulders, a coat of scales and the broad forked tail of the fish
  peixes: both(K('M62 46C60 28 70 18 80 20C84 14 92 18 91 25C97 27 97 36 91 39C96 45 90 52 84 50C78 54 66 52 62 46Z') + c('M65 44L80 24M66 45L89 28M67 46L89 39M67 47L83 48', 1.8))
    + K('M48 68C56 76 70 80 80 96C66 90 56 90 48 94C40 90 30 90 16 96C26 80 40 76 48 68Z') + c('M48 72V92M46 76L26 90M50 76L70 90', 1.7)
    + K('M48 20C64 20 68 34 68 46C68 62 58 70 48 74C38 70 28 62 28 46C28 34 32 20 48 20Z')
    + c('M31 36q4.3 8 8.6 0q4.2 8 8.4 0q4.2 8 8.4 0q4.3 8 8.6 0M35.5 46q4.2 8 8.4 0q4.1 8 8.2 0q4.2 8 8.4 0M31 56q4.3 8 8.6 0q4.2 8 8.4 0q4.2 8 8.4 0q4.3 8 8.6 0', 2),
};
