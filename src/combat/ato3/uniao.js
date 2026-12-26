// Ato III, interlúdio solo 3.2b, "Uma só entidade" (Mikhail): o capítulo inteiro. No cinzeiro (a3c1), o Trovão Branco que se separou de Mikhail faz a proposta de ser um só.
// A luta usa os golpes de Ômega e a animação de omegaClips, como o interlúdio "Nuvem" (ato3/nuvem.js). Modelo: fighters/trovao2 (o segundo Trovão Branco).
// Entradas de BOSSES: bosses.js pega UNIAO.
import { OMEGA_ATTACKS } from '../omega.js'; import { omegaClips, OS } from '../../anim/omegaClips.js'; import { PAL } from '../../vfx/vfx.js';
// o Trovão Branco: a paleta dourada dos raios
Object.assign(PAL, { uniao: { a: '#ffd27a', b: '#4a300c', hot: '#fff6dc', style: 2 } });
// as seis técnicas que o modelo de omegaClips tem, com um pouco menos de dano
const soft = (A, k = .55) => ({ ...A, hits: A.hits.map(h => ({ ...h, dmg: Math.round(h.dmg * k) })) });
const ATTACKS = Object.fromEntries(['combo', 'dash', 'waves', 'rifts', 'flurry', 'step'].map(k => [k, soft(OMEGA_ATTACKS[k])]));

export const UNIAO = {
  uniao: {
    battle: 1, solo: 1, name: 'Trovão Branco', fig: 'trovao2', attacks: ATTACKS, clips: omegaClips, stance: OS,
    style: { freq: 1.5, stride: .4, lean: 11 },
    tune: { phaseHp: [3400], rate: [1.25], gap: [[.4, .7]], postureDecay: 3, brokenFor: 3, tell: .3, rift: { r: 2.1, delay: .7, dmg: 8 }, lane: { w: 1.4, delay: .8, dmg: 8 } },
    opener: [[]], special: 'step', fallback: 'dash', counter: ['step', 'combo', 'step'], aura: [1.1, .85, .4], warm: '#ffe6a8', eye: 1.95, arena: 'cinzeiroArautos',
    title: 'Cinzeiro dos Arautos', vs: '#6b4a12', phases: [['Uma só entidade', 'Trovão Branco']],
    win: ['Os dois são um só', 'O Trovão Branco se desfaz em raios, e a lâmina de Mikhail fica quieta.'],
    lose: ['A proposta é antiga', ['Não fique parado onde ele sumiu: ele volta pelas costas.', 'Depois de uma sequência ele fica aberto.', 'O que vem de longe se esquiva melhor do que se apara.']],
  },
};
