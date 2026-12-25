// Os cenários do Ato III, C13 a C16. Registrados em world/arenas.js; nenhuma luta os usa ainda. Clima em moods.js, pela chave.
// Fotos: npx vite --port 5199 && node tools/a3c4.mjs saida/ [nome ...]
import { Cemiterio } from './cemiterio.js'; import { CabanaNeve, CabanaDentro } from './cabana.js';
import { RioGelado } from './rio.js'; import { CrateraMeteoro } from './cratera.js';
import { LagoSentinela, CavernaNucleo } from './sentinela.js';
export { CAIXAO } from './cemiterio.js'; export { BEIRA } from './rio.js'; export { METEORO } from './cratera.js'; export { ESTRADO } from './sentinela.js';
export const A3C4_ARENAS = {
  cemiterioVelas: [Cemiterio, 'O cemitério das dezesseis velas'],
  cabanaNeve: [CabanaNeve, 'A cabana na neve'],
  cabanaDentro: [CabanaDentro, 'Dentro da cabana'],
  rioGelado: [RioGelado, 'O rio abaixo da montanha'],
  crateraMeteoro: [CrateraMeteoro, 'A cratera do meteoro'],
  lagoSentinela: [LagoSentinela, 'O lago Sentinela'],
  cavernaNucleo: [CavernaNucleo, 'A caverna do lago Sentinela'],
};
