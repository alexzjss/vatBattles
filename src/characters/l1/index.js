// The scene cast of Leva 1: who is a forged fighter (fighters/<id>/model.glb), who is a body built in code, and how each of them stands.
import * as THREE from 'three';
import { loadFighter, Fighter } from '../fighter.js'; import { BI } from '../rig.js';
import { L1_POSES } from '../../anim/l1Poses.js';
/** id -> name, pose he stands in, and how he is put together when he is not just his model */
export const L1_FIGHTERS = {
  morpheus: {}, morpheusm: {}, ayato: {}, ivan: {}, ravina: {}, espectro: { pose: 'oni' }, benjamin: { pose: 'hunch' }, supremo: { pose: 'lofty' }, oni: { pose: 'oni' }, onifogo: { pose: 'oni' }, suna: {}, akashi: {}, kaizer: {},
};
export const poseOf = id => L1_POSES[L1_FIGHTERS[id]?.pose || 'ease'];
export async function l1Fighter(id) { return new Fighter(await loadFighter(id)); }
export { L1_POSES };
const _a = new THREE.Matrix4(), _b = new THREE.Matrix4(), _p = new THREE.Vector3();
/** the Supreme's neck goes all the way round. Call after fig.update(), every frame the head should stay turned; angle in radians */
export function turnHead(fig, angle) {
  const m = fig.rig.bones[BI.head].matrixWorld; _p.setFromMatrixPosition(m);
  m.premultiply(_a.makeTranslation(-_p.x, -_p.y, -_p.z)).premultiply(_b.makeRotationY(angle)).premultiply(_a.makeTranslation(_p.x, _p.y, _p.z));
}
