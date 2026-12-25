// The cast of Act III, trecho l3-d: the city and the graveyard. Who is a forged fighter, what is put on each of them at run time,
// and which are bodies built in code. Nothing here is registered in the game (docs/L3D.md).
import { loadFighter, Fighter } from '../fighter.js'; import { AT_EASE } from '../../anim/l2bPoses.js';
import { ghost, books, shield, swords, possession, blackLightning, blueChains } from './d_fx.js';
import { ParlorCrow, ParlorGhost } from './d_funeral.js';
import { Flames, SKULL_FIRE } from '../l2a/fire.js'; import { HandChain } from '../l2a/chain.js';
const chainHand = (fig, scene) => { const c = new HandChain(scene).on(fig); return { step: dt => c.step(dt), dispose: () => c.dispose(), chain: c }; };

/** id -> code, name, pose he stands in (default: at ease), what is put on him (fx: fig => [{ step(dt, camera), dispose() }]), the model if it is not his own */
export const L3D_FIGHTERS = {
  parker: { code: '312', name: 'Parker (criança)' },
  bibliotecario: { code: '313', name: 'Bibliotecário fantasma', fx: (fig, scene) => [ghost(fig), books(fig, scene)] },
  maximillian: { code: '324', name: 'D. Maximillian Snape', fx: (fig, scene) => [swords(fig, scene)] }, zack: { code: '325', name: 'Zack de Alighieri' },
  vinganca: { code: '327', name: 'Cavaleiro da Vingança', fx: (fig, scene) => [new Flames(scene, SKULL_FIRE.slice(0, 50)).on(fig), chainHand(fig, scene)] },
  michael: { code: '329', name: 'Michael Vance' }, cacadeuses: { code: 'P04', name: 'O velho caça-deuses' },
  yanannin: { code: 'P02', name: 'Yanannin' }, yananninb: { code: 'P02', name: 'Yanannin' },
  toba: { code: 'P03', name: 'Toba' }, tobab: { code: 'P03', name: 'Grupo de Toba (cozinheira)' }, tobac: { code: 'P03', name: 'Grupo de Toba (ajudante)' },
  shinkaipossuido: { code: '328', name: 'Shinkai possuído', pose: { ...AT_EASE, h: [0, .90, 0], s: [11, 0, 0], hd: [2, 0, 0], RF: [-.15, 0, -.01, -12, 0], LF: [.15, 0, .03, 12, 0], fL: .3, fR: .3 }, model: 'shinkai', bare: true, fx: (fig, scene) => [possession(fig, scene), blackLightning(fig, scene), ...(globalThis.noChains ? [] : [blueChains(fig, scene)])] },
  policia: { code: '314', name: 'Policial do regime' }, policiab: { code: '314', name: 'Policial do regime (jovem)', fx: fig => [shield(fig)] }, policiac: { code: '314', name: 'Sargento do regime' },
};
export const L3D_CREATURES = {
  corvo_monoculo: () => new ParlorCrow('monoculo'), corvo_sino: () => new ParlorCrow('sino'), corvo_pena: () => new ParlorCrow('pena'), corvo_bico: () => new ParlorCrow('bico'),
  fantasma: () => new ParlorGhost(),
};
export { ParlorCrow, ParlorGhost };
/** standing poses of this trecho. bound: held open by the chains; loose: the possessed one stooped, claws open */
export const L3D_POSES = {
  bound: { ...AT_EASE, hang: 0, h: [0, .92, -.02], s: [-6, 0, 0], hd: [14, 0, 0], L: [.62, 1.42, -.04], Lp: [.3, -1, -.3], R: [-.62, 1.42, -.04], Rp: [-.3, -1, -.3], fL: .25, fR: .25 },
  loose: { ...AT_EASE, h: [0, .89, 0], s: [14, 0, 0], hd: [-4, 0, 0], RF: [-.17, 0, -.02, -12, 0], LF: [.17, 0, .05, 12, 0], fL: .3, fR: .3 },
};
export const poseOf = id => L3D_FIGHTERS[id]?.pose || AT_EASE;
export async function l3dFighter(id) { const f = new Fighter(await loadFighter(L3D_FIGHTERS[id]?.model || id)); if (L3D_FIGHTERS[id]?.bare) f.steel(false); return f; }
/** puts on him what is not in the model. Returns { list, step(dt, camera), dispose() }; step after fig.update() */
export function dressL3d(id, fig, scene) {
  fig.scene = scene; const list = L3D_FIGHTERS[id]?.fx?.(fig, scene) || [];
  return { list, step: (dt, camera) => list.forEach(f => f.step(dt, camera)), dispose: () => list.forEach(f => f.dispose()) };
}
