// Os cenários do Ato III, C05 a C08. Registrados em world/arenas.js; nenhuma luta os usa ainda. Clima em moods.js, pela chave.
// Fotos: npx vite --port 5199 && node tools/a3c2.mjs saida/ [nome ...]
import { SalaRoleta } from './roleta.js';
import { Cela } from './cela.js';
import { PrisaoGelo } from './gelo.js';
import { TorreSino, TorreSinoAlto } from './torre.js';
export { CORES } from './roleta.js';
export const A3C2_ARENAS = {
  salaRoleta: [SalaRoleta, 'A sala da roleta de cores'],
  celaSetimo: [Cela, 'A cela do 7º subsolo'],
  prisaoGelo: [PrisaoGelo, 'A prisão de gelo'],
  torreSino: [TorreSino, 'A torre do sino'],
  torreSinoAlto: [TorreSinoAlto, 'O campanário'],
};
