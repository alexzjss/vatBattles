// Os cenários do Ato III, C17 a C20. Registrados em world/arenas.js; nenhuma luta os usa ainda. Clima em moods.js, pela chave.
// Fotos: npx vite --port 5199 && node tools/a3c5.mjs saida/ [nome ...]
import { SalaoTronos } from './tronos.js';
export const A3C5_ARENAS = {
  salaoTronos: [SalaoTronos, 'O salão dos três tronos'],
};
