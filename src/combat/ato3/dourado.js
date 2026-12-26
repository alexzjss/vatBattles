// Ato III, interlúdio solo 3.7a, "Trovão dourado" (Thomas): o capítulo inteiro. Na cratera do meteoro (a3c4, crateraMeteoro), Thomas enfrenta o Espadachim da espada vermelha.
// A luta usa os golpes de Ômega e a animação de omegaClips, como o interlúdio "Nuvem" (ato3/nuvem.js). Modelo: fighters/espadachim (P08) com o figurino espectro de characters/l3/montanha.js.
// Não há forma dourada nova da Lança da Criação aqui: nenhum item aprovado a traz. Entradas de BOSSES: bosses.js pega DOURADO.
import { OMEGA_ATTACKS } from '../omega.js'; import { omegaClips, OS } from '../../anim/omegaClips.js'; import { l3eFighter } from '../../characters/l3/montanha.js'; import { PAL } from '../../vfx/vfx.js';
// o trovão e a espada vermelha: a paleta dourada no raio, a cor cheia só na lâmina
Object.assign(PAL, { dourado: { a: '#ffd24a', b: '#4a3000', hot: '#fff8d0', style: 2 } });
// as seis técnicas que o modelo de omegaClips tem, com um pouco menos de dano
const soft = (A, k = .55) => ({ ...A, hits: A.hits.map(h => ({ ...h, dmg: Math.round(h.dmg * k) })) });
const ATTACKS = Object.fromEntries(['combo', 'dash', 'waves', 'rifts', 'flurry', 'step'].map(k => [k, soft(OMEGA_ATTACKS[k])]));

export const DOURADO = {
  dourado: {
    battle: 1, solo: 1, name: 'Espadachim da espada vermelha', fig: 'espadachim', figure: () => l3eFighter('espadachim'), attacks: ATTACKS, clips: omegaClips, stance: OS,
    style: { freq: 1.5, stride: .42, lean: 12 },
    tune: { phaseHp: [3400], rate: [1.25], gap: [[.4, .7]], postureDecay: 3, brokenFor: 3, tell: .3, rift: { r: 2.1, delay: .7, dmg: 8 }, lane: { w: 1.4, delay: .8, dmg: 8 } },
    opener: [[]], special: 'step', fallback: 'dash', counter: ['step', 'combo', 'step'], aura: [1.0, .8, .4], warm: '#ffe08a', eye: 1.7, arena: 'crateraMeteoro',
    title: 'A cratera do meteoro', vs: '#4a3000', phases: [['A espada vermelha', 'Espadachim']],
    win: ['A luz fica', 'O espadachim se desfaz. O trovão de Thomas segue dourado por um instante.'],
    lose: ['A luz não espera', ['Não fique parado onde ele sumiu: ele volta pelas costas.', 'Depois de uma sequência ele fica aberto.', 'O que vem de longe se esquiva melhor do que se apara.']],
  },
};
