// Os cenários do Ato I, capítulos 1.2 (Cidade do Norte) e 1.3 (Castelo do Sol Primordial). Nada aqui está registrado no jogo; quem montar
// o capítulo liga assim, em world/arenas.js:
//   import { NORTE_SOL_ARENAS } from './norte-sol/index.js';  e, depois de ARENAS:  Object.assign(ARENAS, NORTE_SOL_ARENAS);
//   luta: BOSSES.x.arena = 'cidadeNorte' | 'barVelas' | 'academia' | 'temploAr' | 'temploTrono' | 'camaraJade' | 'campoNeve'
// A hora e o clima de cada um já estão em world/moods.js. Estados (g.arena é o cenário em cena; todos aceitam instant):
//   cidadeNorte: visor(on) a portinhola da porta de ferro; abrir(on) a porta; tempestade(on) o céu vermelho com lua roxa.
//   barVelas: passagem(on) afasta a estante da academia. academia: bater(x, z, força) balança o saco mais próximo.
//   campoNeve: setPhase(1) a nevasca aperta (a luta chama sozinha quando o chefe muda de fase).
// Fotos sem registrar nada: npx vite --port 5199 && node tools/norte-sol.mjs saida/ [nome ...]
import { NorthCity } from './cidade.js'; import { CandleBar } from './bar.js'; import { HiddenGym } from './academia.js'; import { TempleTerrace, TempleThrone } from './templo.js'; import { JadeChamber } from './jade.js'; import { SnowField } from './neve.js';
export const NORTE_SOL_ARENAS = {
  cidadeNorte: [NorthCity, 'Cidade do Norte'],
  barVelas: [CandleBar, 'O bar de Oren e Barone'],
  academia: [HiddenGym, 'A academia escondida'],
  temploAr: [TempleTerrace, 'Templo do Ar'],
  temploTrono: [TempleThrone, 'Salão do trono do Templo do Ar'],
  camaraJade: [JadeChamber, 'Câmara de Jade'],
  campoNeve: [SnowField, 'Campo de neve'],
};
