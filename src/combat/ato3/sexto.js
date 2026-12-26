// Ato III, interlúdio solo 3.6a, "O sexto maculado" (Shinkai): o capítulo inteiro. Shinkai sai de um caixão enterrado no deserto (a3c5, desertoCaixao) e encontra Marik.
// A luta usa os golpes de Ômega e a animação de omegaClips, como o interlúdio "Nuvem" (ato3/nuvem.js). Modelo: fighters/marik (337).
// Entradas de BOSSES: bosses.js pega SEXTO.
import { OMEGA_ATTACKS } from '../omega.js'; import { omegaClips, OS } from '../../anim/omegaClips.js'; import { PAL } from '../../vfx/vfx.js';
// a areia do fim de tarde, sem estourar a luz
Object.assign(PAL, { sexto: { a: '#e8b06a', b: '#3c2410', hot: '#fff0c8', style: 2 } });
// as seis técnicas que o modelo de omegaClips tem, com um pouco menos de dano
const soft = (A, k = .55) => ({ ...A, hits: A.hits.map(h => ({ ...h, dmg: Math.round(h.dmg * k) })) });
const ATTACKS = Object.fromEntries(['combo', 'dash', 'waves', 'rifts', 'flurry', 'step'].map(k => [k, soft(OMEGA_ATTACKS[k])]));

export const SEXTO = {
  sexto: {
    battle: 1, solo: 1, name: 'Marik', fig: 'marik', attacks: ATTACKS, clips: omegaClips, stance: OS,
    style: { freq: 1.5, stride: .42, lean: 11 },
    tune: { phaseHp: [3400], rate: [1.25], gap: [[.4, .7]], postureDecay: 3, brokenFor: 3, tell: .3, rift: { r: 2.1, delay: .7, dmg: 8 }, lane: { w: 1.4, delay: .8, dmg: 8 } },
    opener: [[]], special: 'step', fallback: 'dash', counter: ['step', 'combo', 'step'], aura: [.35, .12, 1.0], warm: '#ffd8a0', eye: 1.7, arena: 'desertoCaixao',
    title: 'O deserto do caixão', vs: '#5a3218', phases: [['Fim de tarde, sem sombra', 'Marik']],
    win: ['Seis se cala', 'Marik cai na areia. O deserto volta a ser só deserto.'],
    lose: ['A areia não perdoa', ['Não fique parado onde ele sumiu: ele volta pelas costas.', 'Depois de uma sequência ele fica aberto.', 'O que vem de longe se esquiva melhor do que se apara.']],
  },
};
