// Light versions of the fighters' bodies, for where the difference is not seen: half the triangles for whoever is far from the
// camera, a quarter for the shadows. They are made once per body (model or outfit) in a worker, while the game goes on; until
// they arrive the whole body is drawn. They share every attribute with it: only the list of triangles differs.
import * as THREE from 'three';
import LodWorker from './lod.worker.js?worker&inline';

const SHARES = [.5, .25], LEAST = 30000; // bodies already light (crowds) are left alone
const made = new WeakMap(), asked = new Map();
let worker, next = 0;

function ask(geo) {
  const I = geo.index, A = geo.attributes; if (!I || I.count / 3 < LEAST || !A.aColor || !A.aMat || typeof Worker === 'undefined') return;
  if (!worker) { worker = new LodWorker(); worker.onmessage = ({ data: { id, lods } }) => { const g = asked.get(id); asked.delete(id); made.set(g, lods.map(idx => { const l = new THREE.BufferGeometry(); l.attributes = g.attributes; l.setIndex(new THREE.BufferAttribute(idx, 1)); l.boundingSphere = g.boundingSphere; return l; })); }; }
  const n = A.position.count, pos = new Float32Array(n * 3), att = new Float32Array(n * 7);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { pos[i * 3 + k] = A.position.getComponent(i, k); att[i * 7 + k] = A.normal.getComponent(i, k); att[i * 7 + 3 + k] = A.aColor.getComponent(i, k); } att[i * 7 + 6] = A.aMat.getX(i); }
  const index = Uint32Array.from(I.array), id = next++; asked.set(id, geo); worker.postMessage({ id, index, pos, att, shares: SHARES }, [index.buffer, pos.buffer, att.buffer]);
}

/** the light version of a body: 1 half of it, 2 a quarter. The body itself while there is none. */
export function light(geo, level) {
  if (!level) return geo; const l = made.get(geo); if (l) return l[level - 1];
  if (l === undefined) { made.set(geo, null); ask(geo); } return geo;
}
