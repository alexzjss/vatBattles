// What a hero wears besides the clothes his model came with. fighters/<id>/gear/<name>.glb (made by forge/gear/) holds a whole body
// for the same 56 joints; the hair is taken from the model, and the face, weapon and sheath stay as they are. See docs/EQUIPMENT.md.
import * as THREE from 'three';
import { shapeTrunk } from './trunk.js';

/** the attributes every body shares; soft cloth (aSoftI, aSoftW) belongs to the original clothes only */
const ATTR = ['position', 'normal', 'aSN', 'aColor', 'aMat', 'aFold', 'aArm', 'skinWeight', 'skinIndex'];
/** one geometry out of several, or out of the triangles of one that pass `keep(geo, vertex)` */
export function join(list) {
  const parts = list.map(({ geo, keep }) => { const I = geo.index.array, re = new Int32Array(geo.attributes.position.count).fill(-1), src = [], idx = []; for (let t = 0; t < I.length; t += 3) { if (keep && !(keep(geo, I[t]) && keep(geo, I[t + 1]) && keep(geo, I[t + 2]))) continue; for (let e = 0; e < 3; e++) { const i = I[t + e]; if (re[i] < 0) { re[i] = src.length; src.push(i); } idx.push(re[i]); } } return { geo, src, idx }; });
  const n = parts.reduce((s, p) => s + p.src.length, 0), out = new THREE.BufferGeometry(), index = new Uint32Array(parts.reduce((s, p) => s + p.idx.length, 0));
  for (const name of ATTR) {
    const w = Math.min(...parts.map(p => p.geo.attributes[name].itemSize)), a = name === 'skinIndex' ? new Uint8Array(n * w) : new Float32Array(n * w); let at = 0;
    for (const p of parts) { const from = p.geo.attributes[name]; for (const i of p.src) for (let k = 0; k < w; k++) a[at++] = from.getComponent(i, k); }
    out.setAttribute(name, new THREE.BufferAttribute(a, w));
  }
  let at = 0, base = 0; for (const p of parts) { for (const i of p.idx) index[at++] = i + base; base += p.src.length; }
  out.setIndex(new THREE.BufferAttribute(index, 1)); return out;
}
const hair = (g, i) => Math.abs(g.attributes.aMat.getX(i) - 3) < .5;
const cache = new Map();
/** Fetch once per fighter. unpack: a glTF mesh into the game's geometry (fighter.js). */
export function loadOutfit(D, name, loader, unpack) {
  const key = D.id + '/' + name;
  if (!cache.has(key)) cache.set(key, loader.loadAsync(`fighters/${D.id}/gear/${name}.glb`).then(gltf => {
    const meshes = []; gltf.scene.updateMatrixWorld(true); gltf.scene.traverse(o => { if (o.isMesh) meshes.push(o); });
    // under a hat the hair above its brim is left out: hat = [height at z 0, how much it rises per metre forward]
    const hat = gltf.scene.userData.hat, under = hat ? (g, i) => hair(g, i) && g.attributes.position.getY(i) <= hat[0] + hat[1] * g.attributes.position.getZ(i) + .006 : hair;
    return { geo: join([{ geo: D.parts.body.geo, keep: under }, ...meshes.map(o => ({ geo: shapeTrunk(D.id, unpack(o).geo, D.x.lift || 0) }))]) };
  }).catch(e => { cache.delete(key); throw e; }));
  return cache.get(key);
}
