// Os cenários do Ato II, capítulos 2.4 (Vanagard) e 2.5 (Whitechapel). Estão registrados em world/arenas.js; quem montar as batalhas usa
//   BOSSES.x.arena = 'vanagardPorto' | 'navioTempestade' | 'praiaNaufragio' | 'whitechapel' | 'casaHarry' | 'poraoHarry'
// A hora e o clima de cada um estão em world/moods.js. Na rua: g.arena.pontos (pontas da corrida e fundo dos becos). Na casa:
// g.arena.alcapao(on, instant) abre o alçapão. No navio: g.arena.thunder(k) solta um relâmpago.
// Fotos: npx vite --port 5199 && node tools/a2c3.mjs saida/ [nome ...]
import { VanagardPorto } from './vanagard.js'; import { NavioTempestade } from './navio.js'; import { PraiaNaufragio } from './praia.js';
import { Whitechapel } from './whitechapel.js'; import { CasaHarry, PoraoHarry } from './casa.js';
export const A2C3_ARENAS = {
  vanagardPorto: [VanagardPorto, 'O porto de Vanagard'],
  navioTempestade: [NavioTempestade, 'O navio na tempestade'],
  praiaNaufragio: [PraiaNaufragio, 'A praia do naufrágio'],
  whitechapel: [Whitechapel, 'Os becos de Whitechapel'],
  casaHarry: [CasaHarry, 'A casa do Harry'],
  poraoHarry: [PoraoHarry, 'O porão do Harry'],
};
