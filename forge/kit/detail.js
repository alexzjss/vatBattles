// Fine costume work for the forge: stitches, piping, rivets, buttons, laces, plates, buckles. Each piece is snapped onto a surface
// (the body, or any garment mesh) and takes the skin weights of the spot it sits on, so it bends with the body.
// In a recipe:  import { detail } from '../kit/detail.js';   const F = detail(b, A);  F.costura(F.anel(1.02), '#d8c7a0');
// Points are [x, y, z] in the rest pose, in metres (waist about .975, chest 1.20-1.35, knee .50; arms along x). A point only has to be
// near the surface: it is pulled onto it and lifted by `fora` (how far out: clothes sit .01 to .05 off the bare body).
import { THREE, V, lerp } from './tailor.js';
import { BONES } from '../../src/characters/rig.js';

export function detail(b, A, mesh = A.body) {
  const N = mesh.normals(), cell = .04, grid = new Map(), key = (x, y, z) => `${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`;
  for (let i = 0; i < mesh.n; i++) { const k = key(...mesh.v(i)); (grid.get(k) || grid.set(k, []).get(k)).push(i); }
  /** nearest vertex of the surface */
  const near = p => { let best = -1, d = 1e9; for (let r = 1; r <= 8 && best < 0; r++) for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) for (let e = -r; e <= r; e++) for (const i of grid.get(key(p[0] + a * cell, p[1] + c * cell, p[2] + e * cell)) || []) { const v = mesh.v(i), q = (v[0] - p[0]) ** 2 + (v[1] - p[1]) ** 2 + (v[2] - p[2]) ** 2; if (q < d) { d = q; best = i; } } return best; };
  const weights = i => Object.fromEntries(BONES.map((n, k) => [n, mesh.W[i][k]]).filter(e => e[1] > .001));
  /** p pulled onto the surface and lifted: { p, n, w } */
  const snap = (p, fora = .004) => { const i = near(p), v = V(...mesh.v(i)), n = V(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]), q = V(...p), side = q.sub(v); side.addScaledVector(n, -side.dot(n)); if (side.length() > .012) side.setLength(.012); return { p: v.add(side).addScaledVector(n, fora), n, w: weights(i) }; };
  /** a polyline walked in equal steps over the surface */
  const walk = (pts, step, fora) => { const P = pts.map(p => V(...p)), out = []; let rest = 0; for (let i = 0; i < P.length - 1; i++) { const l = P[i].distanceTo(P[i + 1]); for (; rest <= l; rest += step) out.push(snap(P[i].clone().lerp(P[i + 1], l ? rest / l : 0).toArray(), fora)); rest -= l; } return out; };
  /** places a shape with its local +z along the normal and +y along `along` */
  const place = (geo, s, color, mat, along) => { const z = s.n.clone().normalize(), y = (along ? along.clone() : V(0, 1, 0)); y.addScaledVector(z, -y.dot(z)); if (y.lengthSq() < 1e-8) y.set(1, 0, 0).addScaledVector(z, -z.x); y.normalize(); const x = y.clone().cross(z); b.geo(geo, s.w, color, mat, new THREE.Matrix4().makeBasis(x, y, z).setPosition(s.p)); };

  const F = {
    snap,
    /** points round the torso at height y; from/to in degrees, 0 = front, 90 = his left */
    anel(y, { from = -180, to = 180, raio = .25, n = 36 } = {}) { return Array.from({ length: n + 1 }, (_, i) => { const a = lerp(from, to, i / n) * Math.PI / 180; const d = V(Math.sin(a), 0, Math.cos(a)); let far = null, best = -1; for (let k = 0; k < mesh.n; k++) { const v = mesh.v(k); if (Math.abs(v[1] - y) > .012 || Math.hypot(v[0], v[2]) > raio) continue; const u = v[0] * d.x + v[2] * d.z, off = Math.abs(v[0] * d.z - v[2] * d.x); if (off < .022 && u > best) { best = u; far = v; } } return far ? [far[0], y, far[2]] : [d.x * .12, y, d.z * .12]; }); },
    /** points round a limb between two joints (A.J names), t 0..1 along it, seen as a ring */
    punho(de, ate, t, { n = 20, raio = .08 } = {}) { const a = A.J[de], c = A.J[ate], o = a.clone().lerp(c, t), axis = c.clone().sub(a).normalize(), u = V(0, 1, 0).cross(axis); if (u.lengthSq() < 1e-4) u.set(1, 0, 0); u.normalize(); const v = axis.clone().cross(u); return Array.from({ length: n + 1 }, (_, i) => { const g = i / n * 6.28318, dir = u.clone().multiplyScalar(Math.cos(g)).addScaledVector(v, Math.sin(g)); let r = .02; for (let k = 0; k < mesh.n; k++) { const q = V(...mesh.v(k)).sub(o), h = q.dot(axis); if (Math.abs(h) > .015) continue; q.addScaledVector(axis, -h); const l = q.length(); if (l < raio && q.dot(dir) > l * .97) r = Math.max(r, l); } return o.clone().addScaledVector(dir, r).toArray(); }); },
    /** dashes along a path: stitching */
    costura(pts, color, { ponto = .008, vao = .005, grosso = .0011, fora = .012, mat = 0 } = {}) { const S = walk(pts, ponto + vao, fora); for (let i = 0; i < S.length; i++) { const next = S[i + 1] || S[i - 1]; if (!next) continue; place(new THREE.BoxGeometry(grosso * 2, ponto, grosso), S[i], color, mat, next.p.clone().sub(S[i].p).multiplyScalar(S[i + 1] ? 1 : -1)); } },
    /** a cord sewn along a path: piping, hems, raised seams, engraved lines */
    vivo(pts, color, { grosso = .0032, fora = .012, mat = 0, passo = .016 } = {}) { const S = walk(pts, passo, fora); if (S.length < 2) return; const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(S.map(s => s.p)), (S.length - 1) * 2, grosso, 6).toNonIndexed(); const at = (x, y, z) => { let best = S[0], d = 1e9; for (const s of S) { const q = (s.p.x - x) ** 2 + (s.p.y - y) ** 2 + (s.p.z - z) ** 2; if (q < d) { d = q; best = s; } } return best.w; }; b.geo(g, at, color, mat); },
    /** round metal heads along a path, `passo` apart */
    rebites(pts, color, { raio = .0045, passo = .03, fora = .014, mat = 4 } = {}) { for (const s of walk(pts, passo, fora)) place(new THREE.SphereGeometry(raio, 8, 6).scale(1, 1, .7), s, color, mat); },
    /** buttons at the given points */
    botoes(pts, color, { raio = .009, fora = .016, mat = 4, borda } = {}) { for (const p of pts) { const s = snap(p, fora); place(new THREE.CylinderGeometry(raio, raio, .005, 14).rotateX(Math.PI / 2), s, color, mat); place(new THREE.TorusGeometry(raio, raio * .2, 5, 16), s, borda || color, mat); } },
    /** crossed lacing between two paths of the same length (boots, bracers, corsets) */
    cadarco(esq, dir, color, { grosso = .0022, fora = .014, mat = 5 } = {}) { const n = Math.min(esq.length, dir.length); for (let i = 0; i + 1 < n; i++) { F.vivo([esq[i], dir[i + 1]], color, { grosso, fora, mat, passo: .008 }); F.vivo([dir[i], esq[i + 1]], color, { grosso, fora, mat, passo: .008 }); } F.botoes([...esq.slice(0, n), ...dir.slice(0, n)], '#8d8a86', { raio: grosso * 1.8, fora }); },
    /** a small plate of armour or leather lying on the surface; lames overlapping if `n` > 1, going down by `desce` */
    placa(p, color, { larg = .07, alt = .04, grosso = .006, n = 1, desce = .03, fora = .018, mat = 4, aresta } = {}) { for (let i = 0; i < n; i++) { const s = snap([p[0], p[1] - i * desce, p[2]], fora + (n - i) * .0015), sh = new THREE.Shape(); const w = larg / 2 * (1 - i * .07), h = alt / 2; sh.moveTo(-w, h); sh.lineTo(w, h); sh.quadraticCurveTo(w, -h * .4, 0, -h * 1.25); sh.quadraticCurveTo(-w, -h * .4, -w, h); const g = new THREE.ExtrudeGeometry(sh, { depth: grosso, bevelEnabled: true, bevelThickness: grosso * .4, bevelSize: grosso * .5, bevelOffset: -grosso * .5, bevelSegments: 2, curveSegments: 8 }); g.deleteAttribute('uv'); place(g, s, color, mat); if (aresta) F.vivo([[s.p.x - w * .9, s.p.y + h * .8, s.p.z], [s.p.x + w * .9, s.p.y + h * .8, s.p.z]], aresta, { grosso: .0018, fora: fora + grosso + .002, mat: 4, passo: .01 }); } },
    /** a square buckle with its tongue */
    fivela(p, color, { larg = .036, alt = .028, fora = .02 } = {}) { const s = snap(p, fora), bar_ = (w, h, x, y) => { const g = new THREE.BoxGeometry(w, h, .006).translate(x, y, 0); place(g, s, color, 4); }; bar_(larg, .005, 0, alt / 2); bar_(larg, .005, 0, -alt / 2); bar_(.005, alt, larg / 2, 0); bar_(.005, alt, -larg / 2, 0); bar_(larg * .8, .0035, .003, 0); },
  };
  return F;
}
