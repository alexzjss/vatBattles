// The first cast of Act III (301 to 307 and 311): who is a forged fighter, what hangs or burns around each of them, and which are bodies built in code.
// Nothing here is registered in the game (docs/L3A.md).
import { loadFighter, Fighter } from '../fighter.js'; import { L3A_POSES } from '../../anim/l3aPoses.js';
import { Aura } from './aura.js';
import { Barco } from './barco.js';
import { GarraHades, GARRA_HITS, GARRA_DUR } from './garra.js';
export { L3A_POSES, Aura, Barco, GarraHades, GARRA_HITS, GARRA_DUR };

/** id -> pose he stands in and what is put on him beyond his model */
export const L3A_FIGHTERS = {
  satan: { pose: 'lord' }, ira: { pose: 'wrath' }, barqueiro: { pose: 'ferry' }, trovao2: { pose: 'thunder' }, jackward: {}, mona: { pose: 'still', fx: fig => [new Aura(fig.scene).on(fig)] }, gadreelaliado: {},
};
export const L3A_CREATURES = { barco: () => new Barco(), garra: o => new GarraHades(o) };
export const poseOf = id => L3A_POSES[L3A_FIGHTERS[id]?.pose || 'ease'];
export async function l3aFighter(id) { return new Fighter(await loadFighter(id)); }
/** puts on him what is not in the model (glow, mist). Returns { list, step(dt, camera), dispose() }; step after fig.update() */
export function dressL3a(id, fig, scene) {
  fig.scene = scene; const list = L3A_FIGHTERS[id]?.fx?.(fig) || [];
  return { list, step: (dt, camera) => list.forEach(f => f.step(dt, camera)), dispose: () => list.forEach(f => f.dispose()) };
}
