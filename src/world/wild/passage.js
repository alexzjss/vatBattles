// The passage through the mountain of the start: the rock overhead, the faces of its two mouths, and what stands along its walls. The cut itself and the roof seen from outside are the land's (land.js, flora.js).
import { N, NZ, STEP, HALF, FLOOR, PASS, crest, roofed, vn } from './land.js'; import * as THREE from 'three'; import { rng, TAU } from '../../core/math.js'; import { Site, M4, box, cone, crag } from './parts.js'; import { prep } from '../../render/cel.js'; import { fires } from './regions.js';

/** how high the rock hangs over a point */
const hang = (x, z, top) => Math.min(FLOOR + 8.6 + vn(x * .22, z * .22) * 3.4 + vn(x * .6 + 9, z * .6) * 1.2, top - 1.2);

/** the ceiling, and the walls of rock that close the roof at the mouths */
function vault() {
  const g = crest(), n = N + 1, P = [], cells = [], top = (i, j) => g[j * n + i];
  for (let j = 0; j < NZ && j * STEP - HALF < 500; j++) for (let i = 0; i < N; i++) if (j * STEP - HALF > 340 && roofed(i, j)) cells.push([i, j]);
  const has = new Set(cells.map(([i, j]) => i + ',' + j));
  // a point of the ceiling, in halves of a cell
  const at = (i, j, u, v) => { const x = (i + u) * STEP - HALF, z = (j + v) * STEP - HALF, a = (top(i, j) * (1 - u) + top(i + 1, j) * u) * (1 - v) + (top(i, j + 1) * (1 - u) + top(i + 1, j + 1) * u) * v; return [x, hang(x, z, a), z]; };
  for (const [i, j] of cells) {
    for (const u of [0, .5]) for (const v of [0, .5]) { const a = at(i, j, u, v), b = at(i, j, u + .5, v), c = at(i, j, u, v + .5), d = at(i, j, u + .5, v + .5); P.push(...a, ...b, ...c, ...c, ...b, ...d); }
    for (const [di, dj, e] of [[-1, 0, [[0, 0], [0, 1]]], [1, 0, [[1, 1], [1, 0]]], [0, -1, [[1, 0], [0, 0]]], [0, 1, [[0, 1], [1, 1]]]]) {
      if (has.has((i + di) + ',' + (j + dj))) continue;
      for (const k of [0, .5]) { const q = t => [e[0][0] + (e[1][0] - e[0][0]) * t, e[0][1] + (e[1][1] - e[0][1]) * t], a = at(i, j, ...q(k)), b = at(i, j, ...q(k + .5)), up = p => { const u = (p[0] + HALF) / STEP - i, v = (p[2] + HALF) / STEP - j; return [p[0], (top(i, j) * (1 - u) + top(i + 1, j) * u) * (1 - v) + (top(i, j + 1) * (1 - u) + top(i + 1, j + 1) * u) * v, p[2]]; }, c = up(a), d = up(b); P.push(...a, ...c, ...b, ...b, ...c, ...d, ...a, ...b, ...c, ...b, ...d, ...c); }
    }
  }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.computeVertexNormals(); return prep(G, '#4f4a4c', 0);
}

/** every few steps along the passage: its point, the way it runs and how wide it is */
function walk(step) {
  const out = []; for (let i = 1; i < PASS.length; i++) { const [ax, az, aw] = PASS[i - 1], [bx, bz, bw] = PASS[i], L = Math.hypot(bx - ax, bz - az); for (let s = step / 2; s < L; s += step) { const t = s / L; out.push({ x: ax + (bx - ax) * t, z: az + (bz - az) * t, w: aw + (bw - aw) * t, nx: -(bz - az) / L, nz: (bx - ax) / L }); } } return out;
}

export function passage(T) {
  const S = new Site(T, { x: 0, z: 0, h: FLOOR }), R = rng(41); S.g.push(vault());
  // rock at the foot of both walls, so that the cut does not look ruled
  walk(4.6).forEach((p, i) => { for (const side of [-1, 1]) { const d = p.w - .6 + R() * 1.4, x = p.x + p.nx * side * d, z = p.z + p.nz * side * d, r = 1.5 + R() * 1.3, h = 3.5 + R() * R() * 6; S.put([crag(i * 2 + side + 90, i % 3 ? '#57524f' : '#625b56').applyMatrix4(M4(0, -.6, 0, R() * TAU, 0, 0, r, h, r))], x, z); S.post(x, z, r * .85, h * .8); } });
  // lamps on posts, and crystals that shine where no lamp reaches
  walk(13).forEach((p, i) => {
    const side = i % 2 ? 1 : -1, at = (d, q = side) => [p.x + p.nx * q * d, p.z + p.nz * q * d];
    const [x, z] = at(p.w - 3.2); S.put([box(.14, 2.3, .14, 0, 1.15, 0, '#4a3a30', 2), box(.34, .12, .34, 0, 2.3, 0, '#2b2c36', 2)], x, z); S.post(x, z, .25, 2.4); fires.push({ x, z, y: FLOOR + 2.4, s: .55, c: 'fire' });
    const [cx, cz] = at(p.w - 2.2, -side), c = i % 3 ? '#4aa8ff' : '#b06cff'; for (let k = 0; k < 5; k++) { const a = R() * TAU, h = .4 + R() * 1.3; S.put([cone(.13 + R() * .14, h, 0, 0, 0, c, 7, 5)], cx + Math.sin(a) * R(), cz + Math.cos(a) * R(), a); }
    // and teeth of stone overhead
    for (let k = 0; k < 3; k++) { const q = (R() - .5) * p.w * 1.2, h = .8 + R() * 2.2; S.put([prep(new THREE.ConeGeometry(.25 + R() * .4, h, 5).toNonIndexed().rotateX(Math.PI).translate(0, 9.8 - h / 2, 0), '#4f4a4c', 0)], p.x + p.nx * q + (R() - .5) * 8, p.z + p.nz * q + (R() - .5) * 8); }
  });
  return S;
}
