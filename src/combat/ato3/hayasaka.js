// Ato III, interlúdio solo 3.8a, "Hayasaka" (Shinkai): o capítulo inteiro. Na torre com o olho (a3c5, torreOlho), a voz do Demogorgon mostra um futuro, e Hayasaka, a antiga noiva, luta com ele.
// A luta usa os golpes de Ômega e a animação de omegaClips, como o interlúdio "Nuvem" (ato3/nuvem.js). Modelo: fighters/hayasaka (316).
// Entradas de BOSSES: bosses.js pega HAYASAKA.
import { OMEGA_ATTACKS } from '../omega.js'; import { omegaClips, OS } from '../../anim/omegaClips.js'; import { PAL } from '../../vfx/vfx.js';
// a princesa demônio: prata e roxo, com o brilho dos olhos vermelhos cortado
Object.assign(PAL, { hayasaka: { a: '#c8b0ff', b: '#2a1a4a', hot: '#f4eaff', style: 2 } });
// as seis técnicas que o modelo de omegaClips tem, com um pouco menos de dano
const soft = (A, k = .55) => ({ ...A, hits: A.hits.map(h => ({ ...h, dmg: Math.round(h.dmg * k) })) });
const ATTACKS = Object.fromEntries(['combo', 'dash', 'waves', 'rifts', 'flurry', 'step'].map(k => [k, soft(OMEGA_ATTACKS[k])]));

export const HAYASAKA = {
  hayasaka: {
    battle: 1, solo: 1, name: 'Hayasaka', fig: 'hayasaka', attacks: ATTACKS, clips: omegaClips, stance: OS,
    style: { freq: 1.5, stride: .4, lean: 11 },
    tune: { phaseHp: [3400], rate: [1.25], gap: [[.4, .7]], postureDecay: 3, brokenFor: 3, tell: .3, rift: { r: 2.1, delay: .7, dmg: 8 }, lane: { w: 1.4, delay: .8, dmg: 8 } },
    opener: [[]], special: 'step', fallback: 'dash', counter: ['step', 'combo', 'step'], aura: [.6, .3, .8], warm: '#d8c0ff', eye: 1.7, arena: 'torreOlho',
    title: 'A torre do olho', vs: '#2a1a4a', phases: [['A voz mostra um futuro', 'Hayasaka']],
    win: ['A voz se cala', 'Hayasaka cai. O olho da torre se fecha.'],
    lose: ['O futuro não se muda de graça', ['Não fique parado onde ela sumiu: ela volta pelas costas.', 'Depois de uma sequência ela fica aberta.', 'O que vem de longe se esquiva melhor do que se apara.']],
  },
};
