// Loose hair: the model stays as forged; on screen only the free part of every lock moves. A spring per fighter lags
// behind the head (running, turning, being thrown, a blast) and the vertex shader spreads that offset from root to point.
import * as THREE from 'three';
import { BI } from './rig.js'; import { blow } from '../vfx/gust.js'; import { smooth } from '../core/math.js'; import { TUNE } from '../combat/tuning.js';

/** how free each vertex is, 0 (root, scalp, everything that is not hair) .. 1 (the point of a lock) */
export function weigh(geo) {
  if (geo.attributes.aSway) return geo;
  const P = geo.attributes.position, M = geo.attributes.aMat, F = geo.attributes.aFold, n = P.count, out = new Float32Array(n), cell = .03, grid = new Map(), paint = [];
  const key = (x, y, z) => x + ',' + y + ',' + z, at = i => [Math.floor(P.getX(i) / cell), Math.floor(P.getY(i) / cell), Math.floor(P.getZ(i) / cell)];
  for (let i = 0; i < n; i++) {
    if (Math.abs(M.getX(i) - 3) > .5) continue;
    if (Math.abs(F.getZ(i) - .18) < .02) { paint.push(i); continue; } // strokes of paint laid on the locks
    out[i] = Math.pow(smooth(.22, 1, F.getY(i)), 1.3); if (out[i] > 0) { const k = key(...at(i)); (grid.get(k) || grid.set(k, []).get(k)).push(i); }
  }
  for (const i of paint) { // a stroke goes with the lock it lies on, or it would come away from it
    const [cx, cy, cz] = at(i); let best = .02 ** 2, w = 0;
    for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const j of grid.get(key(cx + x, cy + y, cz + z)) || []) { const d = (P.getX(i) - P.getX(j)) ** 2 + (P.getY(i) - P.getY(j)) ** 2 + (P.getZ(i) - P.getZ(j)) ** 2; if (d < best) { best = d; w = out[j]; } }
    out[i] = w;
  }
  geo.setAttribute('aSway', new THREE.BufferAttribute(out, 1)); return geo;
}

const a = new THREE.Vector3(), up = new THREE.Vector3(), v = new THREE.Vector3(), acc = new THREE.Vector3(), aim = new THREE.Vector3();
export class Sway {
  constructor(rig, u) { this.rig = rig; this.u = u; this.o = new THREE.Vector3(); this.s = new THREE.Vector3(); this.last = new THREE.Vector3(); this.vel = new THREE.Vector3(); this.on = false; }
  update(dt) {
    const H = TUNE.hair, e = this.rig.bones[BI.head].matrixWorld.elements, u = this.u; up.set(e[4], e[5], e[6]).normalize(); a.set(e[12], e[13], e[14]).addScaledVector(up, .12);
    u.uSwayC.value.copy(a); u.uSwayA.value = H.breeze * H.amount;
    if (!this.on || a.distanceTo(this.last) > 1.2) { this.on = true; this.last.copy(a); this.o.set(0, 0, 0); this.s.set(0, 0, 0); this.vel.set(0, 0, 0); u.uSway.value.set(0, 0, 0); return; }
    if (!(dt > 1e-4)) return;
    v.subVectors(a, this.last).divideScalar(dt); this.last.copy(a); acc.subVectors(v, this.vel).divideScalar(dt).clampLength(0, H.jolt); this.vel.copy(v);
    // where the points want to be: trailing behind the run, hanging when the head tips, pushed by a blast
    const B = blow(a.x, a.z); aim.copy(v).multiplyScalar(-H.drag); aim.x += up.x * H.hang + B[0] * .004; aim.y += (up.y - 1) * H.hang + B[1] * .004; aim.z += up.z * H.hang + B[2] * .004; aim.clampLength(0, H.reach);
    for (let t = Math.min(dt, .1); t > 1e-5; t -= 1 / 120) { const h = Math.min(t, 1 / 120); this.s.addScaledVector(aim, H.stiff * h).addScaledVector(this.o, -H.stiff * h).addScaledVector(this.s, -H.damp * h).addScaledVector(acc, -H.lag * h); this.o.addScaledVector(this.s, h); }
    this.o.clampLength(0, H.reach); u.uSway.value.copy(this.o).multiplyScalar(H.amount);
  }
}
