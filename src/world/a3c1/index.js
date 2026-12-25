// Os cenários do 3.2 e 3.3 (Ato III): C01 a C04. Registrados em world/arenas.js; o clima está em world/moods.js, pela mesma chave.
// Fotos: npx vite --port 5199 && node tools/a3c1.mjs saida/ [nome ...]
import { Cinzeiro } from './cinzeiro.js'; import { NavioVoador } from './navio.js';
export { CONVES, REUNIAO } from './navio.js';
export const A3C1_ARENAS = {
  cinzeiroArautos: [Cinzeiro, 'O Cinzeiro dos Arautos'],
  navioVoador: [NavioVoador, 'O navio voador do Jack Ward'],
};
