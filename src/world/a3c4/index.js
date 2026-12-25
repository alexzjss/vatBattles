// Os cenários do Ato III, C13 a C16. Registrados em world/arenas.js; nenhuma luta os usa ainda. Clima em moods.js, pela chave.
// Fotos: npx vite --port 5199 && node tools/a3c4.mjs saida/ [nome ...]
import { Cemiterio } from './cemiterio.js'; import { CabanaNeve, CabanaDentro } from './cabana.js';
import { RioGelado } from './rio.js'; import { CrateraMeteoro } from './cratera.js';
export const A3C4_ARENAS = {
  cemiterioVelas: [Cemiterio, 'O cemitério das dezesseis velas'],
  cabanaNeve: [CabanaNeve, 'A cabana na neve'],
  cabanaDentro: [CabanaDentro, 'Dentro da cabana'],
  rioGelado: [RioGelado, 'O rio abaixo da montanha'],
  crateraMeteoro: [CrateraMeteoro, 'A cratera do meteoro'],
};
