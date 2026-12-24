// What the entries of the hunts in BOSSES have in common, and a few short words for their attack tables (same format as attacks.js).
import { NEUTRAL, clip } from '../../anim/pose.js'; import { K } from '../../anim/forms.js'; import { bossClips, BS } from '../../anim/bossClips.js'; import { TUNE } from '../tuning.js';
export const arc = (r = 3.0, a = 75) => ({ type: 'arc', r, a }), h = (t, dmg, o = {}) => ({ t, kind: 'p', dmg, hand: 'R', s: arc(), ...o }), fin = { fin: 1, heavy: 1 };
export const red = (t, dmg, r, o = {}) => ({ t, kind: 'r', dmg, s: { type: 'circle', r }, heavy: 1, ...o });
const DS = { ...NEUTRAL, hr: [0, 0, 0], s: [0, 0, 0] };
/** an attack of a body that poses itself (characters/hunts): only its length is needed */
export const still = dur => clip(DS, [K(0, {}), K(dur, {})]);
export const stills = o => Object.fromEntries(Object.entries({ intro: 1, ...o }).map(([k, d]) => [k, still(d)]).concat(['hop', 'recoil', 'broken', 'phase', 'die', 'execHit', 'yield'].map(k => [k, still(k === 'die' || k === 'yield' ? 6 : 1.4)])));
/** a creature of a hunt: one bar, met only inside The Hunts */
export const creature = (o, tune = {}) => ({ battle: 1, part: 1, cold: 1, art: 'hunts', spared: 1, clips: { ...bossClips, yield: bossClips.die }, stance: o.clips ? DS : BS, style: { freq: 1.2, stride: .38, lean: 8 }, opener: [[]], aura: [0, 0, 0], warm: '#ffc8a0', eye: 1.75, vs: '#2a3a2a', win: ['', ''], lose: ['A caçada termina aqui', ['Brilho dourado se apara, círculo vermelho só se esquiva.']], ...o, tune: { gap: TUNE.hunts.gap, rate: [1], tell: TUNE.hunts.tell, strikePosture: TUNE.hunts.posture, ...tune, phaseHp: [tune.hp || 3000], hp: 0 }, title: o.title || 'As Caçadas', phases: o.phases || [[o.title || 'As Caçadas', o.name]] });
/** laid over Boss (own) for a body built in code: what walks into it are its own capsules */
export const BODY = { render(dt) { this.fig.boss = this; Object.getPrototypeOf(this).render.call(this, dt); }, bulk() { const m = this.fig.group.matrixWorld; return Object.values(this.fig.vol).map(v => ({ a: v.a.clone().applyMatrix4(m), b: v.b.clone().applyMatrix4(m), r: v.r })); } };
