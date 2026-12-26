// The stages of the chapters, set down on the ground of the open world. A stage (world/arenas.js) is built on a scene of its own, off the world; what is solid of it (cel surfaces) is kept,
// its painted sky, its floor as wide as the horizon and whatever lies past `reach` are not: the land takes their place. Nothing is drawn twice: change the stage of a chapter and the world changes with it.
//   relive(p, track, first)   a generator, one step a frame: it yields nothing and returns { main, fine, extra } - pieces seen from afar, pieces only seen from near by, and meshes of many copies
import * as THREE from 'three'; import { G, lights } from '../../render/cel.js'; import { V, clamp } from '../../core/math.js';
const LOW = .5, HIGH = 1.7, CELL = .5, KEEP = ['position', 'normal', 'aColor', 'aMat', 'aSN'];
/** the light belongs to whoever is on stage: a stage built aside must leave it as it was */
export function aside(f) {
  const was = Object.entries(G).filter(([k]) => k !== 'uTime').map(([k, u]) => [u, u.value?.isColor || u.value?.isVector2 || u.value?.isVector3 || u.value?.isVector4 || u.value?.isMatrix4 ? u.value.clone() : Array.isArray(u.value) ? u.value.map(v => v.clone?.() ?? v) : u.value]), pool = lights.pool.map(p => ({ ...p, col: p.col.clone(), pos: p.pos.clone() }));
  try { return f(); } finally { for (const [u, v] of was) if (v?.clone && u.value?.copy) u.value.copy(v); else if (Array.isArray(v) && v[0]?.clone) v.forEach((q, i) => u.value[i].copy(q)); else u.value = v; pool.forEach((p, i) => Object.assign(lights.pool[i], p)); }
}
/** what of a mesh hangs together: for each triangle the number of its piece, and the bounds of each piece */
function pieces(P, n) {
  const up = new Int32Array(n), at = new Map(), find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (let i = 0; i < n; i++) up[i] = i;
  for (let i = 0; i < n; i++) { const k = Math.round(P[i * 3] * 200) * 73856093 + Math.round(P[i * 3 + 1] * 200) * 19349663 + Math.round(P[i * 3 + 2] * 200) * 83492791, o = at.get(k); if (o === undefined) at.set(k, i); else up[find(i)] = find(o); }
  for (let i = 0; i < n; i += 3) { up[find(i + 1)] = find(i); up[find(i + 2)] = find(i); }
  const box = new Map(), of = new Array(n / 3); for (let i = 0; i < n; i++) { const r = find(i); let b = box.get(r); if (!b) box.set(r, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); for (let a = 0; a < 3; a++) { const v = P[i * 3 + a]; if (v < b[a]) b[a] = v; if (v > b[a + 3]) b[a + 3] = v; } if (i % 3 === 0) of[i / 3] = b; }
  return { of, all: [...box.values()] };
}
/** how a stage is made: world/arenas.js says it, so that neither has to import the other */
export const STAGES = { make: null };
export function* relive(p, stages, track, first, make) {
  const main = [], fine = [], extra = [];
  for (const [id, sx, sz, turn, reach, o = {}] of stages) {
    const scene = new THREE.Group(); aside(() => make(id, scene)); scene.updateMatrixWorld(true); yield;
    const cs = Math.cos(turn), sn = Math.sin(turn), y0 = p.h + (o.lift || 0) + .03, M = new THREE.Matrix4().makeRotationY(turn).setPosition(p.x + sx, y0, p.z + sz), hits = new Map(), meshes = []; scene.traverse(m => { if (m.isMesh) meshes.push(m); });
    for (const m of meshes) {
      const mat = m.material, a = m.geometry.attributes; if (!a.aMat || !a.aColor || mat.transparent || !mat.isShaderMaterial || mat.uniforms?.uSunCol === undefined || !m.visible || o.trees === 0 && (mat.defines?.CARD || mat.defines?.SEE)) { m.geometry.dispose(); continue; }
      if (m.isInstancedMesh) {
        const Q = new THREE.Matrix4(), list = [], card = mat.defines?.CARD || mat.defines?.SEE; m.geometry.computeBoundingBox(); const B = m.geometry.boundingBox, grow = Math.max(B.max.x - B.min.x, B.max.z - B.min.z) / 2;
        for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, Q); Q.premultiply(m.matrixWorld); const e = Q.elements; if (Math.hypot(e[12], e[14]) > reach) continue; const s = Math.hypot(e[4], e[5], e[6]), top = e[13] + B.max.y * s, w = card ? .42 : clamp(grow * Math.hypot(e[0], e[2]) * .8, 0, 1.6); if (first && top > 1 && e[13] < 1 && w > .2) track.solid('land', { x: p.x + sx + cs * e[12] + sn * e[14], z: p.z + sz - sn * e[12] + cs * e[14], r: w, top: y0 + top }); list.push(Q.clone().premultiply(M)); }
        if (list.length) { const I = new THREE.InstancedMesh(m.geometry, mat, list.length); list.forEach((q, i) => I.setMatrixAt(i, q)); if (m.instanceColor) I.instanceColor = m.instanceColor; I.computeBoundingSphere(); I.layers.mask = m.layers.mask; if (grow < 1.2) I.userData.fine = 1; extra.push(I); } continue;
      }
      const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrixWorld), P = g.attributes.position.array, Q = g.attributes.aMat.array, n = g.attributes.position.count, { of } = pieces(P, n), out = [[], []];
      for (let t = 0; t < n / 3; t++) {
        const b = of[t]; if (o.trees === 0 && (Q[t * 3] === 22 || Q[t * 3] === 23)) continue; const w = b[3] - b[0], d = b[5] - b[2], h = b[4] - b[1], cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2;
        if (Math.hypot(cx, cz) > reach || b[4] < -.02 || Math.max(w, d) > 24 && h < .6 && b[1] < .4 || Math.hypot(Math.max(-b[0], b[3]), Math.max(-b[2], b[5])) > reach * 1.7 || Math.max(w, d, h) < .11) continue;
        out[Math.max(w, d, h) < (o.small || 1.3) ? 1 : 0].push(t);
        if (first && b[1] < HIGH && b[4] > .75 && Math.max(w, d, h) > .4) { // where it stands in the way of somebody walking
          const y = [0, 1, 2].map(k => P[t * 9 + k * 3 + 1]); if (Math.min(...y) > HIGH || Math.max(...y) < LOW) continue; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const S = [];
          for (let k = 0; k < 3; k++) { const i = t * 9 + k * 3, j = t * 9 + (k + 1) % 3 * 3; if (P[i + 1] >= LOW && P[i + 1] <= HIGH) S.push([P[i], P[i + 2]]); for (const L of [LOW, HIGH]) if ((P[i + 1] - L) * (P[j + 1] - L) < 0) { const u = (L - P[i + 1]) / (P[j + 1] - P[i + 1]); S.push([P[i] + (P[j] - P[i]) * u, P[i + 2] + (P[j + 2] - P[i + 2]) * u]); } }
          if (!S.length) continue; for (const [x, z] of S) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
          const mark = (x, z) => { const k = Math.floor(x / CELL) * 4096 + Math.floor(z / CELL); if (!(hits.get(k) >= b[4])) hits.set(k, b[4]); };
          for (let i = 0; i < S.length; i++) { const [ax, az] = S[i], [bx, bz] = S[(i + 1) % S.length], c = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / (CELL * .7))); for (let q = 0; q <= c; q++) mark(ax + (bx - ax) * q / c, az + (bz - az) * q / c); }
        }
      }
      out.forEach((list, f) => { if (!list.length) return; const q = new THREE.BufferGeometry(); for (const k of KEEP) { const src = g.attributes[k] || g.attributes.normal, s = src.itemSize, A = new Float32Array(list.length * 3 * s); list.forEach((t, i) => A.set(src.array.subarray(t * 3 * s, (t * 3 + 3) * s), i * 3 * s)); q.setAttribute(k, new THREE.BufferAttribute(A, s)); } q.applyMatrix4(M); if (turn) q.attributes.aSN.applyMatrix4(new THREE.Matrix4().makeRotationY(turn)); (f ? fine : main).push(q); });
      g.dispose(); m.geometry.dispose(); yield;
    }
    // the cells in the way, joined into runs, then runs into blocks
    if (first) {
      const seen = new Set(), has = (i, j) => { const k = i * 4096 + j; return hits.has(k) && !seen.has(k); };
      for (const key of [...hits.keys()].sort((a, b) => a - b)) {
        const i = Math.round(key / 4096), j = key - i * 4096; if (!has(i, j)) continue; let l = 1, w = 1, top = hits.get(key); while (l < 24 && has(i, j + l)) l++; for (; w < 24; w++) { let ok = true; for (let q = 0; q < l; q++) if (!has(i + w, j + q)) { ok = false; break; } if (!ok) break; }
        for (let a = 0; a < w; a++) for (let q = 0; q < l; q++) { const k = (i + a) * 4096 + j + q; seen.add(k); top = Math.max(top, hits.get(k)); }
        const x = (i + w / 2) * CELL, z = (j + l / 2) * CELL; track.solid('land', { x: p.x + sx + cs * x + sn * z, z: p.z + sz - sn * x + cs * z, hw: w * CELL / 2, hd: l * CELL / 2, c: cs, s: sn, top: y0 + top });
      }
    }
    yield;
  }
  return { main, fine, extra };
}
