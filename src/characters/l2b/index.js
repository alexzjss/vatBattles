// The cast of Leva 2 (Act II, codes 212-221): forged fighters (fighters/<id>/model.glb), what each one carries, how each stands.
import { loadFighter, Fighter } from '../fighter.js';
import { L2B_POSES } from '../../anim/l2bPoses.js';
import { jackBlades, helm, kite, brokStones } from './parts.js';
/** id -> code, pose he stands in, and the pieces he carries */
export const L2B_FIGHTERS = {
  garras: { code: 212, pose: 'broad' }, harry: { code: 213 }, asmodeus: { code: 214, pose: 'spear' }, jack: { code: 215, parts: { blades: jackBlades } }, dean: { code: 216 },
  brok: { code: 217, pose: 'broad', parts: { stones: brokStones } }, hermione: { code: 218, parts: { helm } }, sindri: { code: 219 }, sindrianao: { code: 219 }, cavazul: { code: 221, pose: 'spear', parts: { shield: kite } },
};
export const poseOf = id => L2B_POSES[L2B_FIGHTERS[id]?.pose || 'ease'];
/** a Fighter with its pieces: fig.blades / fig.stones / fig.helm / fig.shield. fig.update(dt, pose) moves them too */
export function dressUp(fig) {
  const list = Object.entries(L2B_FIGHTERS[fig.id]?.parts || {}).map(([name, make]) => (fig[name] = make(fig)));
  if (list.length) { const update = fig.update.bind(fig); fig.update = (dt, pose) => { update(dt, pose); for (const p of list) p.update(dt); }; }
  return fig;
}
export async function l2bFighter(id) { return dressUp(new Fighter(await loadFighter(id))); }
export { L2B_POSES };
