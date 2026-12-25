// The cast of Act II, Leva 2 (201 to 211; 208 is the Omega's own model): who is a forged fighter, what burns, smokes or hangs on each of
// them, and which are bodies built in code. Nothing here is registered in the game (docs/L2A.md).
import { loadFighter, Fighter } from '../fighter.js'; import { L2A_POSES } from '../../anim/l2aPoses.js';
import { Flames, SKULL_FIRE, JOINT_FIRE } from './fire.js'; import { Unmaking } from './smoke.js'; import { HandChain } from './chain.js'; import { SixWings } from './wings.js';
import { RiverGuardian } from './guardian.js'; import { ChessPiece } from './pieces.js'; import { Ouroboros } from './ouroboros.js';
export { L2A_POSES, Flames, SKULL_FIRE, JOINT_FIRE, Unmaking, HandChain, SixWings, RiverGuardian, ChessPiece, Ouroboros };

/** id -> pose he stands in and what is put on him beyond his model */
export const L2A_FIGHTERS = {
  morto: { pose: 'dead' }, mortoa: { pose: 'dead2' }, mortob: { pose: 'dead' },
  renegado: { pose: 'shade', fx: fig => [new Unmaking(fig.scene).on(fig)] },
  carter: {},
  kennyfogo: { fx: fig => [new Flames(fig.scene, SKULL_FIRE).on(fig), new HandChain(fig.scene).on(fig)] },
  chamas: { fx: fig => [new Flames(fig.scene, JOINT_FIRE, { k: .75 }).on(fig)] },
  salazar: { pose: 'ancient' },
  samael: { pose: 'ancient', fx: fig => [new SixWings(fig.scene).on(fig)] },
  garikl: {},
};
export const L2A_CREATURES = {
  rio: o => new RiverGuardian(o),
  'peao-preta': () => new ChessPiece('peao', 'preta'), 'torre-preta': () => new ChessPiece('torre', 'preta'), 'cavalo-preta': () => new ChessPiece('cavalo', 'preta'),
  'peao-branca': () => new ChessPiece('peao', 'branca'), 'torre-branca': () => new ChessPiece('torre', 'branca'), 'cavalo-branca': () => new ChessPiece('cavalo', 'branca'),
  ouroboros: o => new Ouroboros(o),
};
export const poseOf = id => L2A_POSES[L2A_FIGHTERS[id]?.pose || 'ease'];
export async function l2aFighter(id) { return new Fighter(await loadFighter(id)); }
/** puts on him what is not in the model (fire, smoke, chain, wings). Returns { list, step(dt, camera), dispose() }; step after fig.update() */
export function dressL2a(id, fig, scene) {
  fig.scene = scene; const list = L2A_FIGHTERS[id]?.fx?.(fig) || [];
  return { list, step: (dt, camera) => list.forEach(f => f.step(dt, camera)), dispose: () => list.forEach(f => f.dispose()) };
}
