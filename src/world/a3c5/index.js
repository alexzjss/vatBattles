// Os cenários do Ato III, C17 a C20. Registrados em world/arenas.js; nenhuma luta os usa ainda. Clima em moods.js, pela chave.
// Fotos: npx vite --port 5199 && node tools/a3c5.mjs saida/ [nome ...]
import { SalaoTronos } from './tronos.js';
import { TorreOlho } from './olho.js';
import { Restaurante } from './restaurante.js';
import { RuaRestaurante } from './rua.js';
import { EspacoBranco } from './branco.js';
import { PrisaoMental } from './prisao.js';
import { DesertoCaixao } from './deserto.js';
export const A3C5_ARENAS = {
  salaoTronos: [SalaoTronos, 'O salão dos três tronos'],
  torreOlho: [TorreOlho, 'A torre do olho'],
  restaurante: [Restaurante, 'O restaurante'],
  ruaRestaurante: [RuaRestaurante, 'A rua do restaurante'],
  espacoBranco: [EspacoBranco, 'O espaço branco'],
  prisaoMental: [PrisaoMental, 'A prisão mental'],
  desertoCaixao: [DesertoCaixao, 'O deserto do caixão'],
};
