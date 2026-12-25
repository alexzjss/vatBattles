// Os cenários do 3.2 e 3.3 (Ato III): C01 a C04. Registrados em world/arenas.js; o clima está em world/moods.js, pela mesma chave.
// Fotos: npx vite --port 5199 && node tools/a3c1.mjs saida/ [nome ...]
import { Cinzeiro } from './cinzeiro.js'; import { NavioVoador } from './navio.js';
import { CavernaMemorias } from './caverna.js'; import { TemploDeuses } from './templo.js';
export { CONVES, REUNIAO } from './navio.js'; export { BESTA, BEIRA, MEMORIAS } from './caverna.js'; export { SALAO, DRAGOES } from './templo.js';
export const A3C1_ARENAS = {
  cinzeiroArautos: [Cinzeiro, 'O Cinzeiro dos Arautos'],
  navioVoador: [NavioVoador, 'O navio voador do Jack Ward'],
  cavernaMemorias: [CavernaMemorias, 'A caverna das memórias'],
  temploDeuses: [TemploDeuses, 'O Templo dos Deuses'],
};
