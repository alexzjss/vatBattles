// Starting files of `npm run ia -- novo`. Each one already works: it is seen with the matching command before it is edited.
export const MODELOS = {
  armas: id => `// Rascunho de arma "${id}".  Ver: npm run ia -- arma ${id}
// Espaço: a palma é a origem, +y vai para a ponta, +z é o fio. Metros. Peças prontas em src/characters/armkit.js.
import * as K from '../../../src/characters/armkit.js';
const { T, THREE, ACO, METAL } = K;

export default () => K.montar([
  K.lamina({ de: .07, ate: 1.02, largura: .022, ponta: .16, curva: .04, costas: .7, sulco: ACO.escuro, fio: '#ffffff' }),
  K.cabo({ de: -.16, ate: .045, enrolamento: 'losango', cor: ACO.negro, corFita: '#5a2a2a' }),
  K.guarda({ tipo: 'asas', y: .058, largura: .075, cor: ACO.medio, detalhe: METAL.ouro }),
  K.joia({ y: .058, cor: '#39c0ff' }),
  K.pomo({ tipo: 'anel', y: -.168, cor: METAL.ouro }),
  // peça solta: [geometria, cor, material, matriz]
  [[new THREE.BoxGeometry(.012, .03, .03), METAL.ouro, 4, T(0, .088, 0)]],
], { corte: [.14, 1.02] });
`,
  skills: id => `// Rascunho de skill "${id}".  Ver: npm run ia -- skill ${id}
// Mesmo formato de SKILLS em src/combat/skillset.js (leia o cabeçalho de lá e use uma skill parecida de modelo).
export default {
  name: 'Nova skill', cost: 25, note: 'O que ela faz, em uma frase',
  art: {
    special: 1, clip: 'sickKick', reach: 3.6, cancel: .8, pal: { a: '#7ad1ff', b: '#1d4ea8', hot: '#f2fbff', style: 2 },
    hits: [{ t: .42, dmg: 120, post: 14, react: 'blast', heavy: 1, range: 3, hs: .14 }],
    ev: [[.38, (P, g, B, f) => { f.arc(P.pal, P.at(1.2), P.yaw, .3, 2.8, .3); g.audio.swing(1); }]],
  },
};
`,
  cenarios: id => `// Rascunho de cenário "${id}".  Ver: npm run ia -- cenario ${id}
// Segue o padrão do CLAUDE.md: sólidos com prep(geo, cor, mt) para nascerem com as fotos; o cenário não disputa atenção com a luta.
import { Wild, cyl, box, rng, TAU } from '../../../src/world/hunts/wild.js';

export default class extends Wild {
  make() {
    this.R = 14; this.camR = 16; this.dust = '#8a7c6e'; const R = rng(7);
    this.floor('#5c5348', 9);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, x = Math.sin(a) * 17, z = Math.cos(a) * 17, h = 2.5 + R() * 3; this.put(cyl('#8d8078', .6, .45, h, x, 0, z, 0), box(1.5, .35, 1.5, x, h, z, '#a29183', 0)); }
    this.rocks(R, 24, '#6a625a', () => { const a = R() * TAU, d = 16 + R() * 12; return [Math.sin(a) * d, .2, Math.cos(a) * d, .6 + R() * 1.8]; });
    this.flush();
    this.sky([{ sun: [1.2, 1.02, .86], shade: [.55, .52, .62], deep: [.36, .33, .44], rim: [1.3, 1.1, .9], fog: [.55, .46, .44], far: [24, 80, .75], top: [.20, .26, .42], low: [.78, .56, .42], cloud: [.92, .74, .62], cover: .45 }]);
  }
}
`,
};
