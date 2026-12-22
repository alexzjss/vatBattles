// The four fighters: full anatomical bodies, tailored garment shells, layered hair and simulated cloth.
import * as THREE from 'three';
import { Builder } from './builder.js';
import { Rig, frame, BI, liftY } from './rig.js';
import { Cloth } from './cloth.js';
import { Face } from './face.js';
import { el as EL } from './sdf.js';
import { base, shaper, jointsFor, bodyMesh, faceMesh } from './base.js';
import { M, prof, total } from './meshkit.js';
import { charUniforms, celChar, outlineChar, ghostChar } from '../render/cel.js';
import { V, rng, lerp, DEG, smooth, clamp } from '../core/math.js';

const metal = '#c9ccd8';
function pieceGeo(list) { const b = new Builder(); for (const [g, color, mat, m] of list) b.geo(g, 'hips', color, mat, m); return b.build(); }
const T = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), typeof s === 'number' ? V(s, s, s) : V(...s));
function bladeGeo(y0, y1, w, curve, tipL, back = 1, n = 14) { // diamond section blade, edge +z
  const pos = [], ring = i => { const t = i / n, y = lerp(y0, y1, t), k = clamp((y1 - y) / tipL), ww = w * (k < 1 ? Math.pow(k, .7) : 1), c = -curve * t * t; return [[0, y, c + ww], [.0075 * Math.min(1, k + .1), y, c], [0, y, c - ww * back], [-.0075 * Math.min(1, k + .1), y, c]]; };
  for (let i = 0; i < n; i++) { const a = ring(i), b = ring(i + 1); for (let q = 0; q < 4; q++) { const r = (q + 1) % 4; pos.push(...a[q], ...a[r], ...b[r], ...a[q], ...b[r], ...b[q]); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); 
  if (g.attributes.normal.getX(0) < 0) { for (let i = 0; i < pos.length; i += 9) for (let q = 0; q < 3; q++) [pos[i + 3 + q], pos[i + 6 + q]] = [pos[i + 6 + q], pos[i + 3 + q]]; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); } return g; }
const WEAPONS = {
  katana: () => ({ y0: .16, y1: 1.02, geo: pieceGeo([[bladeGeo(.05, 1.02, .0185, .07, .07, .8), '#dfe7f5', 4], [new THREE.CylinderGeometry(.0165, .0155, .27, 8), '#1c2036', 0, T(0, -.085, 0, 0, 0, 0, [1, 1, 1.3])], ...[0, 1, 2, 3, 4].map(i => [new THREE.TorusGeometry(.0165, .0035, 5, 8), '#5b8dff', 0, T(0, -.19 + i * .05, 0, Math.PI / 2 + .35)]), [new THREE.CylinderGeometry(.047, .047, .012, 6), '#d8b25a', 4, T(0, .05, 0)], [new THREE.CylinderGeometry(.02, .02, .02, 8), '#d8b25a', 4, T(0, -.225, 0)]]) }),
  spear: () => ({ y0: .75, y1: 1.52, geo: pieceGeo([[new THREE.CylinderGeometry(.0145, .0145, 1.95, 8), '#3a2a2c', 0, T(0, .2, 0)], [bladeGeo(1.1, 1.52, .042, 0, .24, 1), '#cfd8cc', 4], [bladeGeo(1.13, 1.42, .012, 0, .2, 1), '#5dff3a', 7, T(0, 0, 0, 0, 0, 0, [1.35, 1, 1])], [bladeGeo(1.1, 1.24, .085, 0, .13, .1), '#b9a25a', 4], [bladeGeo(1.1, 1.24, .085, 0, .13, .1), '#b9a25a', 4, T(0, 0, 0, 0, Math.PI)], [new THREE.CylinderGeometry(.03, .02, .07, 6), '#b9954a', 4, T(0, 1.08, 0)], [new THREE.TorusGeometry(.02, .008, 5, 10), '#b9954a', 4, T(0, .98, 0, Math.PI / 2)], [new THREE.ConeGeometry(.02, .1, 6), '#b9954a', 4, T(0, -.82, 0, Math.PI)], [new THREE.CylinderGeometry(.0175, .0175, .2, 8), '#7a8a4a', 0, T(0, 0, 0)], [new THREE.CylinderGeometry(.0175, .0175, .2, 8), '#7a8a4a', 0, T(0, .55, 0)]]) }),
  sword: () => ({ y0: .16, y1: 1.02, geo: pieceGeo([[bladeGeo(.06, 1.04, .031, 0, .12, 1), '#e6efea', 4], [bladeGeo(.08, .8, .007, 0, .3, 1), '#7dffd8', 7, T(0, 0, 0, 0, 0, 0, [1.3, 1, 1])], [new THREE.CylinderGeometry(.0155, .0155, .2, 8), '#24463a', 0, T(0, -.05, 0)], [new THREE.BoxGeometry(.03, .026, .17), '#cfd4d8', 4, T(0, .055, 0)], [new THREE.ConeGeometry(.018, .06, 5), '#cfd4d8', 4, T(0, .075, .09, .6)], [new THREE.ConeGeometry(.018, .06, 5), '#cfd4d8', 4, T(0, .075, -.09, -.6)], [new THREE.OctahedronGeometry(.028), '#cfd4d8', 4, T(0, -.17, 0)]]) }),
};

export class Fighter {
  constructor(def) {
    Object.assign(this, def); const u = this.u = charUniforms(); this.rig = def.rig; u.uSho.value = def.sho || .2; const lf = u.uLift.value = this.rig.lift; if (lf) { for (const P of [def.builder.a.pos, def.fm.P]) for (let i = 1; i < P.length; i += 3) P[i] = liftY(P[i], lf); } u.uInkBody.value = def.inkBody || 0; const geo = this.geo = def.builder.build(); this.group = new THREE.Group();
    const mk = m => { const s = new THREE.SkinnedMesh(geo, m); s.bind(this.rig.skeleton, new THREE.Matrix4()); s.frustumCulled = false; s.matrixAutoUpdate = false; return s; };
    this.mesh = mk(celChar(u)); this.mesh.layers.enable(2); this.hull = mk(outlineChar(u)); this.group.add(this.mesh, this.hull); if (def.face) { this.face = new Face(this.rig, u, def.fm, def.face); this.group.add(this.face.mesh, this.face.hull); }
    if (def.weapon) { this.w = WEAPONS[def.weapon](); this.wm = new THREE.Mesh(this.w.geo, celChar(u)); this.wh = new THREE.Mesh(this.w.geo, outlineChar({ ...u, uOut: { value: .0055 } })); for (const m of [this.wm, this.wh]) { m.matrixAutoUpdate = false; m.frustumCulled = false; this.group.add(m); } this.wm.layers.enable(2); }
    this.cloths = (def.cloth ? def.cloth(this.rig) : []).map(o => new Cloth(this.rig, u, { ...o, rest: (a, b) => { const v = o.rest(a, b); v.y = liftY(v.y, lf); return v; } })); for (const c of this.cloths) this.group.add(c.mesh, c.hull);
    this.ghosts = [0, 1, 2, 3].map(() => { const gu = charUniforms(); const sk = this.rig.skeleton.clone(); sk.update = () => { }; sk.computeBoneTexture(); const s = new THREE.SkinnedMesh(geo, ghostChar(gu)); s.bind(sk, new THREE.Matrix4()); s.frustumCulled = false; s.visible = false; this.group.add(s); return { s, sk, gu, life: 0 }; }); this.gi = 0;
    this.caps = [['hips', 'chest', .19], ['thL', 'shL', .118], ['thR', 'shR', .118], ['shL', 'ftL', .088], ['shR', 'ftR', .088], ['upL', 'foL', .068], ['upR', 'foR', .068]].map(([a, b, r]) => ({ an: a, bn: b, a: V(), b: V(), r: r * (def.capScale || 1), l2: 1 })); this.flashK = 8;
  }
  ghost(col, life = .3) { const g = this.ghosts[this.gi++ % 4]; g.sk.boneMatrices.set(this.rig.skeleton.boneMatrices); g.sk.boneTexture.needsUpdate = true; g.gu.uFlashCol.value.set(col); g.life = g.max = life; g.s.visible = true; }
  flash(col, a = 1, k = 9) { this.u.uFlashCol.value.set(col); this.u.uFlash.value = a; this.flashK = k; }
  update(dt, pose) {
    if (pose) this.rig.solve(pose); if (this.wm) { this.wm.matrix.copy(this.rig.weapon.m); this.wh.matrix.copy(this.rig.weapon.m); this.wm.matrixWorldNeedsUpdate = this.wh.matrixWorldNeedsUpdate = true; }
    this.face?.update(dt);
    this.u.uFlash.value *= Math.exp(-this.flashK * dt); if (this.u.uFlash.value < .01) this.u.uFlash.value = 0;
    for (const g of this.ghosts) if (g.life > 0) { g.life -= dt; g.gu.uGhost.value = Math.max(0, g.life / g.max); if (g.life <= 0) g.s.visible = false; }
    if (this.cloths.length) { for (const c of this.caps) { this.rig.world(c.an, c.a); this.rig.world(c.bn, c.b); c.l2 = c.a.distanceToSquared(c.b) || 1e-6; } for (const c of this.cloths) c.update(dt, this.caps); }
  }
}



const both = f => { f(1, 'L'); f(-1, 'R'); };
/** Reshape the shared base into one fighter: body, face, joints. */
function avatar(o) {
  const S = shaper(o), J = jointsFor(S); const fm = faceMesh(S); fm.k = o.headK; const ey = o.eye || [1.1, 1.36], e = S.pt('head', [.0425, 1.603, .09]);
  const br = new Set(fm.G.FaceBrow), by = [0, 0]; for (const i of br) { by[0] += fm.P[i * 3 + 1]; by[1]++; } const bm = by[0] / by[1];
  for (let i = 0; i < fm.n; i++) if (fm.P[i * 3 + 2] > .03) { const P = fm.P, s = Math.sign(P[i * 3]) || 1; if (br.has(i)) { const ax = Math.abs(P[i * 3]); P[i * 3 + 1] = bm + (P[i * 3 + 1] - bm) * (o.browH || 2) + (ax - .045) * (o.browS ?? .16) + (o.browY ?? .001); P[i * 3 + 2] += .003; continue; } const dx = Math.abs(P[i * 3]) - e[0], dy = P[i * 3 + 1] - e[1], g = Math.exp(-((dx / .055) ** 4) - ((dy / .036) ** 4)); P[i * 3] = s * (e[0] + dx * lerp(1, ey[0], g)); P[i * 3 + 1] = e[1] + dy * lerp(1, ey[1], g) + dx * (o.slant ?? .06) * g; }
  if (o.jaw) { const [len, w] = o.jaw, y1 = e[1] - .03; for (let i = 0; i < fm.n; i++) { const y = fm.P[i * 3 + 1], z = fm.P[i * 3 + 2]; if (y < y1 && z > -.02) { const t = min((y1 - y) / .09, 1) * smooth(-.02, .05, z); fm.P[i * 3 + 1] -= len * t; fm.P[i * 3] *= lerp(1, w, t); } } }
  let body = bodyMesh(S, J).loop(); if (o.muscle) body = body.push(o.muscle); const pants = bodyMesh(S, J, 'pants').loop(), shoes = bodyMesh(S, J, 'shoes').loop(); return { S, J, fm, body, pants, shoes, sx: J.upL.x, ex: J.foL.x, wx: J.haL.x, ny: J.neck.y };
}
const HERO = { headK: 1, neckK: 1.08, arm: prof([0, 1.3], [.22, 1.34], [.46, 1.06], [.62, 1.26], [.85, 1.0], [1, .96]), leg: prof([0, 1.2], [.3, 1.16], [.5, 1.0], [.66, 1.16], [1, .98]), hand: 1.04, footK: 1.02, armL: 1.1, X: prof([1.0, 1.06], [1.16, 1.03], [1.34, 1.26], [1.5, 1.14]), Z: () => 1.1, wide: .042 };
const min = Math.min, max = Math.max, abs = Math.abs;
/** wrinkles that ring a limb: u along the limb, a around it */
const ring = (u, a, f, amp, seed = 0) => { const n = Math.floor(u * f + Math.sin(a + seed) * .35), k = .5 + .5 * Math.sin(a + n * 2.4 + seed), p = u * f + Math.sin(a + seed) * .35, q = p - Math.floor(p), h = q < .35 ? q / .35 : 1 - (q - .35) / .65; return [amp * (h * h * (3 - 2 * h)) * (.45 + .55 * k), 0]; };
const legA = (x, z) => Math.atan2(z, abs(x) - .092);
const keepSide = m => { for (let i = 0; i < m.n; i++) if (m.P[i * 3 + 1] < .85) { const w = m.W[i], l = total(w, ['thL', 'shL', 'ftL']), r = total(w, ['thR', 'shR', 'ftR']); if (l > .6) m.P[i * 3] = max(m.P[i * 3], .004); else if (r > .6) m.P[i * 3] = min(m.P[i * 3], -.004); } return m; };
/** band that hugs whatever the body does at that height */
const waist = (A, y0, y1, d) => A.body.clip((x, y) => min(y - y0, y1 - y, .3 - abs(x))).push(() => d);
const sole = (b, A, { h = .024, color, out = .006, heel = 0 }) => { const m = A.shoes.clip((x, y) => h + .012 - y).push((x, y, z, i, nx, ny, nz) => [0, 0, [nx * out, ny < -.5 ? 0 : 0, nz * out]]); b.mesh(m, { color, mat: 5 }); };
function rolled(b, bone, x0, x1, J, s, prof_, color, n = 26) { // lathe around a T-pose arm; prof_: [t, r][]
  const y = J.y, z = J.z, rows = []; const pos = [], idx = [], K = prof_.length; for (let i = 0; i <= n; i++) { const a = i / n * 6.28318; for (const [t, r] of prof_) { const q = r * (1 + .05 * Math.sin(a * 3 + t * 5) + .03 * Math.sin(a * 7)); pos.push(s * (lerp(x0, x1, t) + .006 * Math.sin(a * 2 + t * 3)), y + Math.sin(a) * q, z + Math.cos(a) * q); } } for (let i = 0; i < n; i++) for (let k = 0; k < K - 1; k++) { const p = i * K + k, q = p + K; s > 0 ? idx.push(p, q, p + 1, p + 1, q, q + 1) : idx.push(p, p + 1, q, p + 1, q + 1, q); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); b.geo(g, bone, color, 0); }
/** curved stand / popped collar from a profile function: f(a in -1..1) -> [[inner xyz],[outer xyz]] */
const collar = (b, bone, color, f, n = 26, th = .006, mat = 0) => b.strip(Array.from({ length: n + 1 }, (_, i) => f(i / n * 2 - 1)), bone, color, mat, th);

/* ---------- hair ---------- */
const HC = [0, 1.685, .002], HR = [.112, .112, .122];
const scalp = (az, el, k = .9) => { const a = az * DEG, e = el * DEG, N = V(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)); return { N, p: V(HC[0] + N.x * HR[0] * k, HC[1] + N.y * HR[1] * k, HC[2] + N.z * HR[2] * k) }; };
/** build hair around the canonical head, then fit it to this fighter's head size */
function hairFit(b, k, fn) { const o = b.a.mat.length; fn(); const P = b.a.pos, s = k / 1.13; for (let i = o; i < b.a.mat.length; i++) { P[i * 3] *= s; P[i * 3 + 1] = 1.461 + (P[i * 3 + 1] - 1.461) * s; P[i * 3 + 2] *= s; } }
const WH = V(0, .927, -.375), FR = V(0, .375, .927);
/** Locks that grow from the crown whorl, hug the skull and flick free at the tip.
 *  phi: 0 = forehead, 180 = nape. th0..th1: root and tip angle from the whorl. r: layer height. lift/up: how the tip leaves the head. */
function flow(b, R, color, tip, list) {
  for (const o of list) for (let i = 0; i < o.n; i++) {
    const ph0 = ((i + .5 + (R() - .5) * .6) / o.n * 360), f = min(ph0, 360 - ph0); if (f < (o.skip || 0) || f > (o.max || 181)) continue; const ph = (ph0 + (o.rot || 0)) * DEG, k = .82 + R() * .36, t0 = o.t0 * DEG, t1 = lerp(o.t0, o.t1, k) * DEG, tw = (o.tw || 0) * DEG + (R() - .5) * .5, pts = []; let last;
    for (let j = 0; j <= 6; j++) { const t = j / 6, hug = o.hug || .42, u = min(t / hug, 1), th = lerp(t0, t1, u), a = ph + tw * t * t, sn = Math.sin(th), cs = Math.cos(th), S = FR.clone().multiplyScalar(Math.cos(a)).addScaledVector(V(1), Math.sin(a)), N = WH.clone().multiplyScalar(cs).addScaledVector(S, sn), D = WH.clone().multiplyScalar(-sn).addScaledVector(S, cs), r = (o.r || 1) + .07 * Math.sin(u * 2.4); const f2 = max(0, t - hug) / (1 - hug), q = V(HC[0] + N.x * HR[0] * r, HC[1] + N.y * HR[1] * r, HC[2] + N.z * HR[2] * r).addScaledVector(D, (o.len || .06) * k * f2).addScaledVector(N, (o.lift ?? .03) * k * f2 ** 1.5); q.y += (o.up || 0) * k * f2 ** 1.6; pts.push(q); }
    const w = o.w * (.8 + R() * .45), st = { color, tip, c: HC, th: .4, seg: 14, belly: .52, root: .5, sharp: .85, puff: .75 }; b.lock({ path: pts, w, ...st });
    if (R() < (o.split ?? .6)) { const s = R() < .5 ? 1 : -1, q = pts.map((p, j) => { const n = p.clone().sub(V(...HC)).normalize(), d = pts[min(j + 1, 6)].clone().sub(pts[max(j - 1, 0)]).normalize(), x = V().crossVectors(d, n); return p.clone().addScaledVector(x, s * w * (.45 + .28 * j)).lerp(pts[0], j * .05); }); b.lock({ path: q, w: w * .55, ...st }); }
  }
}
/** Big flat blades set by hand in rows. az: 0 face, 180 nape; el: 90 crown. aim: elevation the tip points to, bend: how the tip hooks (up +, down -) */
function blades(b, color, tip, rows) {
  for (const o of rows) for (let i = 0; i < o.n; i++) {
    const u = o.n > 1 ? i / (o.n - 1) : .5, az = lerp(o.a[0], o.a[1], u), k = (o.k || [1, .78, 1.08, .86])[i % (o.k || [1, 1, 1, 1]).length], L = o.L * k, { p } = scalp(az, o.el + (i % 2 ? 5 : -3), .74), d = scalp(az + (o.sw || 0) + (i % 3 - 1) * 5, o.aim + (i % 2 ? -7 : 5)).N, N = p.clone().sub(V(...HC)).normalize();
    const T = p.clone().addScaledVector(d, L); T.y += (o.bend || 0) * L; const m1 = p.clone().addScaledVector(N, L * .22).addScaledVector(d, L * .14), m2 = p.clone().addScaledVector(d, L * .66).addScaledVector(N, L * .06);
    b.lock({ path: [p, m1, m2, T], w: o.w * (.9 + .1 * k), color, tip, c: HC, th: .42, seg: 14, belly: .3, root: .8, sharp: .92, puff: .9 });
  }
}
function cap(b, color, line = 1.735) { b.part({ prims: [{ ...EL('head', HC, HR) }], clip: (x, y, z) => z > -.0 ? min(z * .9 + .0 - .012 - max(0, (y - line)) * 3.2, .2) : -.05 - y + 1.62, color, mat: 3, res: .011 }); }
/** rows: {el, n, from, to, len, w, out, sweep, drop, curl}. Azimuth 0 = face, 180 = nape. */
function rows(b, R, color, tip, list) {
  for (const o of list) for (let i = 0, n = Math.round(o.n * 1.55); i < n; i++) {
    const az = lerp(o.from ?? 0, o.to ?? 360, (i + .5 + (R() - .5) * .7) / n), e = o.el + (R() - .5) * (o.je ?? 20), { N, p } = scalp(az, e); const L = o.len * (.75 + R() * .7), out = o.out ?? .8, sw = V(...(typeof o.sweep === 'function' ? o.sweep(N) : o.sweep || [0, 0, 0])), side = V(N.z, 0, -N.x).multiplyScalar((R() - .5) * (o.fan ?? .7));
    const d = N.clone().multiplyScalar(out).add(sw).add(side).normalize(); const p1 = p.clone().addScaledVector(N, L * .3).addScaledVector(d, L * .3), p3 = p.clone().addScaledVector(d, L).add(V(side.x * L * .5, -(o.drop || 0) * L, side.z * L * .5)), p2 = p1.clone().lerp(p3, .55).addScaledVector(N, L * (o.curl ?? .1)); const w = o.w * (.8 + R() * .45);
    b.lock({ path: [p, p1, p2, p3], w, color, tip, c: HC, th: o.th || .34, belly: .2, sharp: 1.15, puff: o.puff ?? .62 });
    if (R() < (o.split ?? .5)) { const q = side.clone().normalize().multiplyScalar(w * (R() < .5 ? 1.1 : -1.1)); b.lock({ path: [p.clone().lerp(p1, .4), p1.clone().addScaledVector(q, .5), p2.clone().addScaledVector(q, 1), p3.clone().addScaledVector(q, 1.6).lerp(p1, .22)], w: w * .55, th: .34, belly: .2, sharp: 1.15, color, tip, c: HC, puff: o.puff ?? .62 }); }
  }
}
/** [rootAz, rootEl, tipX, tipY, width, bulge] in face space; tips land just in front of the face */
function bangs(b, R, color, tip, list, zf = .15) { for (const [az, e, tx, ty, w, bu = .03, cx = 0] of list) { const { p, N } = scalp(az * .8, min(82, e + 16), .98); const z = zf - tx * tx * 3.8 - max(0, 1.62 - ty) * .15; const T = V(tx, ty, z), m1 = p.clone().addScaledVector(N, bu + .012), m2 = T.clone().add(V((p.x - tx) * .25 + cx, (p.y - ty) * .45, .018)); b.lock({ path: [p, m1, m2, T], w: w * 1.25, color, tip: color, c: HC, th: .24, seg: 14, belly: .42, sharp: .8, puff: .9 }); } }
/** donor VRoid hair, refitted to this head */
function donorHair(b, A, color, o = {}) { const D = base(), m = D.hairB, jb = D.jointsB.head, jh = { y: 1.5617, z: .0071 }, k = 1.13 * (o.k || 1.02), W = new Float32Array(BN); W[BI.head] = 1; const P = [], Ws = []; for (let i = 0; i < m.n; i++) { P.push((m.P[i * 3] - jb[0]) * k * (o.kx || 1), jh.y + (m.P[i * 3 + 1] - jb[1]) * k + (o.dy || 0), jh.z + (m.P[i * 3 + 2] - jb[2]) * k + (o.dz || 0)); Ws.push(W); } const q = new M(); q.P = P; q.W = Ws; q.I = Array.from(m.G.hair); const N = new Float32Array(m.n * 3); for (let i = 0; i < m.n; i++) { const n = V(m.N[i * 3], m.N[i * 3 + 1], m.N[i * 3 + 2]).normalize(), s = V(P[i * 3] - HC[0], P[i * 3 + 1] - HC[1], P[i * 3 + 2] - HC[2]).normalize(); n.lerp(s, .45).normalize(); N.set([n.x, n.y, n.z], i * 3); } const o0 = b.a.mat.length; b.mesh(q, { color, mat: 3, N, colorFn: o.colorFn }); for (let i = 0; i < m.n; i++) { b.a.fo[(o0 + i) * 4] = m.T[i * 2] * 3; b.a.fo[(o0 + i) * 4 + 1] = clamp((1.80 - P[i * 3 + 1]) / .2); } }
const BN = Object.keys(BI).length;
/** skull and neck that remain visible; everything under clothes is removed */
const skinPart = (A, f) => A.body.clip(f); const neckF = A => (x, y) => min(y - (A.ny - .03), .12 - abs(x)); const armF = (x0) => (x, y) => min(abs(x) - x0, y - 1.2);
const hk = A => A.fm.k / 1.13; const skull = (b, A, hair, skin) => b.mesh(A.body.clip(neckF(A)), { color: skin, mat: 1, colorFn: (x, y, z, c) => (y - 1.461) / hk(A) > .199 - max(0, -z - .02) * .55 && z < .06 ? c.set(hair) : c });

const SH = '#41414f', SH2 = '#3d4154';
export const CAST = {
  shinkai: () => {
    const A = avatar({ ...HERO, headK: .97, jaw: [.006, .93], browS: .42, browY: -.004, browH: 2.3, slant: .13, eye: [1.2, 1.26] }), { J, body, sx, ex, wx, ny } = A, b = new Builder(), R = rng(5), skin = '#f2c3a4', white = '#ece6ee', tee = '#2c2a34', navy = '#2d2e40';
    skull(b, A, SH, skin); b.mesh(skinPart(A, armF(ex - .05)), { color: skin, mat: 1 });
    // tee: crew neck, close to the body
    b.mesh(body.clip((x, y, z) => min(y - .93, sx + .02 - abs(x), ny + .012 + (z < 0 ? .012 : -.012) - y)).push(() => .006), { color: tee, th: .004 });
    // open shirt: torso + sleeves cut from the same shell
    const open = y => prof([.95, .125], [1.1, .098], [1.3, .066], [1.42, .052], [1.5, .05])(y);
    b.mesh(body.clip((x, y, z) => min(y - .985, ex + .01 - abs(x), ny + .02 + abs(x) * .0 - y, z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1)).push((x, y, z) => { const ax = abs(x), arm = smooth(sx - .02, sx + .06, ax); if (arm > .3) { const a = Math.atan2(y - J.upL.y, z), [d, k] = ring((ax - sx), a, 9, .004 * smooth(sx, ex, ax), x > 0 ? 1 : 3); return [.02 + .012 * smooth(sx, ex, ax) + d, k * .9]; } return .016 + .012 * smooth(1.25, 1.0, y); }), { color: white, th: .006, inner: '#b9b2c4' });
    both((s, n) => { const f = J['fo' + n]; rolled(b, { [`fo${n}`]: .8, [`ut${n}`]: .2 }, ex - .02, ex + .075, f, s, [[-.1, .05], [0, .069], [.22, .074], [.36, .066], [.4, .062], [.46, .07], [.7, .073], [.9, .066], [1, .055], [.94, .046]], '#f5f0f6');
      // pointed shirt collar, standing open
      collar(b, 'chest', '#f5f0f6', t => { const u = (t + 1) / 2, a = lerp(178, 38, u) * DEG, S = Math.sin(a) * s, C = Math.cos(a), h = .05 + .035 * smooth(.55, 1, u); return [[S * .072, ny - .005 - .05 * smooth(.5, 1, u), C * .066 + .012 + .02 * smooth(.6, 1, u)], [S * (.079 + .02 * u) + s * .022 * smooth(.6, 1, u), ny - .005 + h - .05 * smooth(.5, 1, u), C * .078 + .008 + .034 * smooth(.6, 1, u)]]; }, 14, .004); });
    // trousers with knee and ankle crumple
    b.mesh(keepSide(A.pants.clip((x, y) => min(1.0 - y, y - .085)).push((x, y, z) => { const a = legA(x, z), m = smooth(.36, .12, y) + .75 * smooth(.09, .0, abs(y - .56)) + .35 * smooth(.08, 0, abs(y - .8)), [d, k] = ring(y, a, 9, .006 * m, x > 0 ? 0 : 2); return [-.004 + d - .006 * smooth(.45, .15, y), k * min(1, m * 1.3)]; })), { color: '#3a3946' });
    both(s => { b.strip([[[s * .07, .975, .118], [s * .076, .975, .117]], [[s * .1, .935, .108], [s * .106, .937, .105]], [[s * .128, .915, .085], [s * .132, .92, .08]]], 'hips', '#1d1c26', 0, .003); }); b.strip([[[-.002, .98, .121], [.003, .98, .121]], [[-.002, .9, .12], [.003, .9, .12]], [[-.001, .86, .108], [.002, .86, .108]]], 'hips', '#1d1c26', 0, .003);
    b.mesh(waist(A, .972, 1.014, .02), { color: '#6e4f43', th: .012, mat: 5 }); buckle(b, .993, .135, '#b4acb0', '#4d362f'); for (const x of [-.085, .085, -.13, .13]) loop(b, A, x, .993);
    boots(b, A, { color: '#ebe4ea', sole: '#1c1a22', top: .235, off: .012, strap: '#26232d' });
    // coat yoke, shoulder capelet and tall popped collar
    b.mesh(body.clip((x, y, z) => min(y - (z > 0 ? 1.335 + abs(x) * .05 : 1.27), sx + .115 - abs(x), ny + .012 - y + abs(x) * .1, z > -.01 ? abs(x) - .088 : 1)).push((x, y, z) => .034 + .014 * smooth(sx - .02, sx + .1, abs(x))), { color: navy, th: .009, inner: '#191922' });
    collar(b, 'chest', navy, t => { const a = (180 - 146 * t) * DEG, f = abs(t), S = Math.sin(a), C = Math.cos(a); const pt = smooth(.55, .92, f) * (1 - .55 * smooth(.92, 1, f)); return [[S * .092, ny + .012 - .055 * f, C * .084 + .006], [S * (.135 + .085 * pt), ny + .14 + .035 * pt - .05 * smooth(.9, 1, f), C * .13 + .012 + .02 * pt]]; }, 34, .007);
    hairFit(b, A.fm.k, () => {
      cap(b, SH); blades(b, SH, '#4b4c5e', [
        { el: -26, n: 5, a: [118, 242], aim: -66, L: .12, w: .052, bend: -.05 },
        { el: -6, n: 6, a: [86, 274], aim: -34, L: .165, w: .062, bend: .1, k: [1, .85] },
        { el: 16, n: 7, a: [70, 290], aim: -4, L: .195, w: .07, bend: .16, sw: 8, k: [1.1, .8, .95] },
        { el: 40, n: 7, a: [56, 318], aim: 24, L: .2, w: .074, bend: .16, sw: 12, k: [1, .8, 1.12] },
        { el: 62, n: 6, a: [40, 340], aim: 48, L: .195, w: .072, bend: .12, sw: 18, k: [.85, 1.1, .95] },
        { el: 76, n: 3, a: [-50, 40], aim: 58, L: .175, w: .066, bend: .06, sw: -30, k: [1, 1.15, .85] }]);
      bangs(b, R, SH, SH2, [[-58, 30, -.112, 1.645, .024, .03], [-44, 44, -.09, 1.635, .031, .045], [-28, 54, -.066, 1.652, .033, .055], [-14, 60, -.036, 1.628, .034, .06], [0, 62, -.012, 1.606, .034, .06, -.01], [10, 60, .018, 1.643, .033, .06, -.012], [24, 54, .046, 1.632, .033, .055], [40, 46, .076, 1.65, .031, .045], [56, 32, .104, 1.63, .025, .03], [-74, 16, -.12, 1.61, .02, .02], [72, 16, .12, 1.605, .02, .02]]);
    });
    return new Fighter({ id: 'shinkai', sho: sx + .01, rig: new Rig(J, .95, .13), builder: b, weapon: 'katana', fm: A.fm, face: { skin, lash: '#15131b', brow: '#1c1b24', eye: { col: '#6d7690', dark: '#1f2130', light: '#b7c0dc' }, iris: .8, hatch: 1, bags: 1 },
      cloth: r => [{ cols: 23, rows: 15, colorOut: navy, colorIn: '#191922', drag: .982, grav: 6.4, wind: 1.1, bone: () => 'chest', rest: (u, v) => { const a = lerp(116, -116, u) * DEG, e = abs(u - .5) * 2, pl = Math.cos(u * 34) * .022 * smooth(0, .4, v); const L = 1.02 + .22 * smooth(.55, .95, e) - .1 * smooth(.9, 1, e) + .05 * (1 - smooth(0, .3, e)); const S = Math.sin(a), C = -Math.cos(a); return V(S * (sx + .085 + .36 * v + pl), 1.415 - .03 * abs(S) - .06 * max(0, C) - L * v, C * (.15 + .34 * v + pl) - .01); } },
        ...[1, -1].map(s => ({ cols: 9, rows: 6, colorOut: white, colorIn: '#a9a2b6', grav: 7, wind: 1, body: 1.02, bone: () => 'spine', rest: (u, v) => { const q = s > 0 ? u : 1 - u, a = lerp(50, 118, q) * DEG * s; return V(Math.sin(a) * (.15 + .05 * v), 1.0 - (.17 + .07 * (1 - q)) * v, Math.cos(a) * (.125 + .06 * v) + .006); } }))] });
  },
  thomas: () => {
    const A = avatar({ ...HERO, headK: .93, jaw: [.009, .92], browS: .32, browY: -.004, slant: .11, eye: [1.14, 1.1] }), { J, body, sx, ex, wx, ny } = A, b = new Builder(), R = rng(11), olive = '#4d5950', gold = '#cfa95c', brown = '#5a4543', dark = '#262129', skin = '#f7d5bf', hair = '#d9d5e4';
    skull(b, A, '#b9b4ca', skin); b.mesh(skinPart(A, armF(wx - .02)), { color: skin, mat: 1 });
    b.mesh(body.clip((x, y) => min(abs(x) - (ex + .12), wx + .045 - abs(x), y - 1.2)).push(() => .006), { color: '#e9dfd8', mat: 6, th: .004 });
    // coat body + sleeves
    b.mesh(body.clip((x, y, z) => min(y - .95, ex + .13 - abs(x), ny + .012 - y)).push((x, y, z) => { const ax = abs(x), arm = smooth(sx - .02, sx + .05, ax); if (arm > .3) { const a = Math.atan2(y - J.upL.y, z), [d, k] = ring(ax - sx, a, 9, .005 * (smooth(.09, 0, abs(ax - ex)) + .4), x > 0 ? 1 : 3); return [.017 + d, k * .9]; } return .013; }), { color: olive, th: .005 });
    const w = y => prof([.95, .046], [1.12, .05], [1.3, .062], [1.38, .075], [1.44, .05], [1.5, .046])(y);
    b.mesh(body.clip((x, y, z) => min(y - .95, w(y) - abs(x), z, ny + .012 - y)).push(() => .017), { color: dark, th: .004 });
    for (const f of [(x, y) => .0085 - abs(abs(x) - w(y)), (x, y) => .006 - abs(x), (x, y) => min(.008 - abs(y - 1.355 - abs(x) * .32), abs(x) - .06, .135 - abs(x))]) b.mesh(body.clip((x, y, z) => min(f(x, y), y - .95, z, ny + .01 - y)).push(() => .025), { color: gold, mat: 4, th: .009 });
    // decorated cuffs
    both((s, n) => { const f = J['fo' + n]; const r = .058; rolled(b, 'fw' + n, ex + .095, ex + .18, f, s, [[0, .045], [0, r], [1, r - .003], [1, .042]], dark); for (const x of [.095, .175]) rolled(b, 'fw' + n, ex + x, ex + x + .011, f, s, [[0, .05], [0, r + .005], [1, r + .005], [1, .05]], gold); for (let i = 0; i < 6; i++) for (const d of [1, -1]) { const p = q => { const a = (i + q * d) / 6 * 6.283; return [s * (ex + .11 + (q + .5) * .058), f.y + Math.sin(a) * (r + .002), f.z + Math.cos(a) * (r + .002)]; }; b.lock({ path: [p(-.5), p(0), p(.5)], w: .004, th: .7, color: gold, mat: 4, bone: 'fw' + n, c: [s * ex, f.y, f.z], seg: 5, belly: .5, root: 1, puff: 0 }); } });
    // stand collar
    collar(b, 'neck', dark, t => { const a = (180 - 172 * t) * DEG; return [[Math.sin(a) * .076, ny - .018, Math.cos(a) * .07 + .004], [Math.sin(a) * .073, ny + .046, Math.cos(a) * .069 + .008]]; }, 28, .005); for (const y of [.046, -.016]) collar(b, 'neck', gold, t => { const a = (180 - 172 * t) * DEG; return [[Math.sin(a) * .077, ny + y, Math.cos(a) * .073 + .007], [Math.sin(a) * .077, ny + y + .009, Math.cos(a) * .073 + .007]]; }, 28, .005, 4);
    // trousers tucked in tall boots
    b.mesh(keepSide(A.pants.clip((x, y) => min(1.0 - y, y - .3)).push((x, y, z) => { const a = legA(x, z), m = smooth(.62, .45, y) + .4 * smooth(.07, 0, abs(y - .8)), [d, k] = ring(y, a, 9, .007 * m, x > 0 ? 0 : 2); return [.002 + d, k * min(1, m * 1.3)]; })), { color: '#2b252c' });
    boots(b, A, { color: '#4d3a3a', sole: '#241a1d', top: .46, off: .015, cuff: '#5e4848' });
    b.mesh(waist(A, .985, 1.035, .028), { color: '#54403a', th: .012, mat: 5 }); for (const y of [.985, 1.027]) b.mesh(waist(A, y, y + .008, .031), { color: '#42281f', th: .006, mat: 5 }); b.geo(new THREE.SphereGeometry(.043, 24, 12), 'hips', '#e0bb68', 4, T(0, 1.01, .148, 0, 0, 0, [1.15, .8, .3])); b.geo(new THREE.TorusGeometry(.044, .005, 6, 28), 'hips', '#a88240', 4, T(0, 1.01, .15, 0, 0, 0, [1.15, .8, 1]));
    // gold tabard mark under the belt
    for (const [p, q] of [[[-.045, .93], [0, .885]], [[.045, .93], [0, .885]], [[-.03, .95], [0, .92]], [[.03, .95], [0, .92]], [[0, .96], [0, .87]]]) b.lock({ path: [[p[0], p[1], .146], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, .148], [q[0], q[1], .147]], w: .005, th: .6, color: gold, mat: 4, bone: 'hips', c: [0, .95, 0], up: [0, 0, 1], root: 1, belly: .7, puff: 0, seg: 4 });
    // fur mantle: base plus five layers of overlapping tufts
    b.mesh(body.clip((x, y, z) => min(y - (1.31 + abs(x) * .06), sx + .03 - abs(x), ny + .015 - y, z > 0 ? abs(x) - .03 : 1)).push((x, y, z) => .04), { color: '#3f2f30', th: .01 });
    const FC = [0, 1.33, -.01]; for (let k = 0; k < 6; k++) { const n = [30, 29, 27, 24, 20, 15][k]; for (let i = 0; i < n; i++) { const a = (i + .5 * (k % 2) + (R() - .5) * .5) / n * 360, da = min(a, 360 - a); if (da < 17 - k * 1.5) continue; const ar = a * DEG, S = Math.sin(ar), C = Math.cos(ar), rr = [sx + .085, sx + .055, sx + .015, sx - .03, .115, .088][k], y = [1.36, 1.395, 1.43, 1.455, 1.478, 1.495][k] - abs(S) * [.03, .025, .02, .01, 0, 0][k] - (C > 0 ? .02 : 0), L = (.135 - k * .008) * (.8 + R() * .5); const p = V(S * rr, y, C * (rr * .62 + .015) - .012), dir = V(S * .85 + (R() - .5) * .5, -.75 + k * .12 + (R() - .5) * .25, C * .85).normalize(); const p1 = p.clone().add(V(S * L * .35, L * .22, C * L * .35)), p3 = p.clone().addScaledVector(dir, L), p2 = p1.clone().lerp(p3, .5).add(V(S * L * .18, 0, C * L * .18)); const up = S > 0 ? 'upL' : 'upR', ws = smooth(.62, .95, abs(S)) * (k < 3 ? .55 : .2); const cols = ['#4c3937', '#5a4543', '#6b5350', '#604a47']; b.lock({ path: [p, p1, p2, p3], w: .03 * (.8 + R() * .5), th: .5, color: cols[(i + k) % 4], tip: '#7c6460', bone: { chest: 1 - ws, [up]: ws }, c: FC, puff: .45, seg: 7 }); } }
    b.geo(new THREE.OctahedronGeometry(.021, 1), 'chest', '#ff3a22', 7, T(0, 1.385, .176, 0, 0, 0, [.72, 1.25, .6])); b.geo(new THREE.TorusGeometry(.0215, .0045, 6, 20), 'chest', gold, 4, T(0, 1.385, .172, 0, 0, 0, [.8, 1.28, 1])); b.geo(new THREE.ConeGeometry(.007, .03, 6), 'chest', gold, 4, T(0, 1.345, .172, Math.PI));
    both(s => b.lock({ path: [[s * .018, 1.4, .17], [s * .05, 1.42, .165], [s * .1, 1.455, .12]], w: .006, th: .8, color: gold, mat: 4, bone: 'chest', c: FC, puff: 0, belly: .8, root: 1 }));
    hairFit(b, A.fm.k, () => {
      donorHair(b, A, hair, { k: 1.06, dy: -.004, colorFn: (x, y, z, c) => c.multiplyScalar(lerp(.72, 1, smooth(1.60, 1.70, y))) });
      blades(b, hair, '#e9e6f2', [
        { el: -14, n: 6, a: [88, 272], aim: -58, L: .13, w: .05, bend: .28 },
        { el: 8, n: 7, a: [74, 286], aim: -30, L: .145, w: .054, bend: .32, k: [1, .85] },
        { el: 32, n: 7, a: [64, 296], aim: -2, L: .145, w: .056, bend: .28, sw: 10, k: [.9, 1.05] },
        { el: 58, n: 5, a: [70, 290], aim: 22, L: .13, w: .056, bend: .2, sw: -12 }]);
      b.lock({ path: [[.0, 1.80, .0], [-.03, 1.90, .02], [.05, 1.945, .03], [.115, 1.875, .045]], w: .02, th: .4, color: hair, tip: '#f4f2fb', c: HC, seg: 14, belly: .45 });
    });
    const panel = sg => ({ cols: 9, rows: 11, colorOut: olive, colorIn: '#2e3831', trim: Object.assign(new THREE.Color(gold), { side: sg }), grav: 8, wind: .5, body: 1.08, bone: () => 'hips', rest: (u, v) => { const q = sg > 0 ? u : 1 - u, a = lerp(12, 138, q) * DEG * sg; return V(Math.sin(a) * (.158 + .1 * v), .99 - (.56 - .05 * q) * v, Math.cos(a) * (.13 + .1 * v) + .004); } });
    return new Fighter({ id: 'thomas', sho: sx + .01, rig: new Rig(J, .965, .15), builder: b, weapon: 'spear', fm: A.fm, face: { skin, blush: '#e8b09a', lash: '#3a3440', brow: '#9a94a8', eye: { col: '#b59b46', dark: '#54421e', light: '#f0e29a' }, iris: .9 },
      cloth: r => [{ cols: 23, rows: 15, colorOut: '#5f4c4d', colorIn: '#2c263e', grav: 7.5, wind: .8, bone: () => 'chest', rest: (u, v) => { const a = lerp(120, -120, u) * DEG, S = Math.sin(a), C = -Math.cos(a), pl = Math.cos(u * 40) * .026 * smooth(0, .3, v); return V(S * (sx + .05 + .3 * v + pl), 1.385 - .03 * abs(S) - 1.06 * v, C * (.15 + .3 * v + pl) - .012); } }, panel(1), panel(-1)] });
  },
  mikhail: () => {
    const A = avatar({ ...HERO, headK: .96, wide: .036, jaw: [.006, .94], browS: .4, browY: -.004, browH: 2.4, slant: .12, eye: [1.18, 1.36] }), { J, body, sx, ex, wx, ny } = A, b = new Builder(), R = rng(8), green = '#20463a', wh = '#e6dfdc', skin = '#efb68e', hair = '#423e49', tip = '#4b4756';
    skull(b, A, hair, skin); b.mesh(skinPart(A, armF(ex - .12)), { color: skin, mat: 1 });
    b.mesh(body.clip((x, y) => min(y - .95, sx + .03 - abs(x), ny + .012 - y)).push((x, y, z) => [.012, 0]), { color: green, th: .005 });
    b.mesh(body.clip((x, y, z) => min(.0035 - abs(x - .022), z, y - .96, ny - y)).push(() => .0185), { color: '#0e2019', th: .003 }); for (let i = 0; i < 5; i++) { const y = 1.41 - i * .078, z = [.115, .137, .139, .131, .126][i]; b.geo(new THREE.SphereGeometry(.0125, 14, 10), 'chest', '#d9d4dc', 4, T(-.002, y, z, 0, 0, 0, [1, 1, .55])); b.geo(new THREE.TorusGeometry(.0125, .0026, 5, 14), 'chest', '#8b8894', 4, T(-.002, y, z)); }
    const cg = (y0, y1, r0, c, th) => collar(b, 'neck', c, t => { const a = (180 - 168 * t) * DEG, f = abs(t) ** 3, S = Math.sin(a), C = Math.cos(a); return [[S * (.08 + r0), ny - .016 + y0, C * (.074 + r0) + .004 + f * .006], [S * (.083 + r0) + Math.sign(t) * f * .008, ny - .016 + y1 + f * .006, C * (.077 + r0) + .008 + f * .012]]; }, 30, th); cg(0, .082, 0, green, .006); cg(.074, .09, .001, '#d2cdd6', .009); collar(b, 'neck', '#d2cdd6', t => [[.012 - .0, ny - .016 + (t + 1) * .04, .089 + (t + 1) * .006], [.024, ny - .016 + (t + 1) * .04, .088 + (t + 1) * .006]], 6, .005);
    // haori
    const open = y => prof([.95, .13], [1.2, .102], [1.38, .078], [1.5, .072])(y), slv = x => prof([sx - .02, .018], [sx + .06, .03], [ex - .03, .066], [ex + .05, .082])(abs(x));
    b.mesh(body.clip((x, y, z) => min(y - 1.02, ex + .035 - abs(x), ny + .014 - y, z > 0 && abs(x) < .22 ? abs(x) - open(y) : 1)).push((x, y, z, i, nx, ny_) => { const ax = abs(x), d0 = ax > sx - .02 ? slv(x) : .018 + .03 * smooth(1.3, 1.02, y); if (ax > sx + .02) { const a = Math.atan2(y - J.upL.y, z), [d, k] = ring(ax - sx, a, 7, .005, x > 0 ? 1 : 3); return [d0 + d, k * .8, [0, ny_ < 0 ? -.03 * smooth(sx + .03, ex, ax) : 0, 0]]; } return d0; }), { color: wh, th: .008, inner: '#a8a0aa' });
    both(s => collar(b, 'chest', '#f4efee', t => { const u = (t + 1) / 2, y = lerp(ny + .02, 1.03, u), x = open(y), z = prof([1.03, .148], [1.2, .15], [1.36, .15], [1.42, .118], [1.46, .07], [1.5, .03])(y); return [[s * x, y, z], [s * (x + .02), y, z - .004]]; }, 16, .007)); 
    // hakama-style baggy trousers
    b.mesh(baggy(A, { top: 1.0, bot: .3, k: prof([.3, .012], [.36, .05], [.46, .074], [.7, .05], [.88, .018], [1.0, .006]), amp: .007, f: 6, drop: .035 }), { color: green }); b.mesh(waist(A, .982, 1.03, .03), { color: '#f0ebee', th: .012, mat: 5 }); buckle(b, 1.006, .15, '#b9b8c4', '#f0ebee'); for (const x of [-.09, .09, -.14, .14]) loop(b, A, x, 1.006, '#cfc9d0');
    b.mesh(body.clip((x, y) => min(.35 - y, y - .1)).push((x, y, z) => .008 + .004 * Math.sin(y * 150 + x * 12)), { color: '#e9e2e0', mat: 6 }); boots(b, A, { color: '#265343', sole: '#e8e3e2', top: .118, off: .006, low: 1 });
    hairFit(b, A.fm.k, () => {
      cap(b, hair, 1.745); blades(b, hair, '#4d4856', [
        { el: -28, n: 5, a: [116, 244], aim: -68, L: .11, w: .05 },
        { el: -8, n: 7, a: [84, 276], aim: -40, L: .145, w: .056, bend: .22, k: [1, .85] },
        { el: 14, n: 8, a: [68, 292], aim: -12, L: .165, w: .062, bend: .28, k: [1.05, .82, .95] },
        { el: 36, n: 8, a: [56, 304], aim: 12, L: .17, w: .066, bend: .28, sw: 8, k: [.85, 1.05] },
        { el: 58, n: 7, a: [40, 320], aim: 36, L: .165, w: .066, bend: .22, sw: -12, k: [1, .85, 1.1] },
        { el: 78, n: 4, a: [-70, 200], aim: 56, L: .14, w: .06, bend: .1, sw: 20 }]);
      bangs(b, R, hair, tip, [[-66, 26, -.124, 1.655, .024, .045], [-48, 42, -.112, 1.70, .029, .065], [-30, 54, -.076, 1.735, .03, .075], [-12, 62, -.034, 1.652, .034, .075, -.02], [0, 64, .012, 1.588, .036, .07, -.022], [12, 62, .03, 1.655, .03, .07], [28, 54, .078, 1.722, .031, .075], [46, 42, .108, 1.665, .031, .06], [64, 26, .125, 1.63, .024, .035]]);
    });
    return new Fighter({ id: 'mikhail', sho: sx + .01, rig: new Rig(J, .945, .125), builder: b, weapon: 'sword', fm: A.fm, face: { skin, blush: '#d98d68', lash: '#17131b', brow: '#1f1b22', eye: { col: '#8a63d0', dark: '#39235c', light: '#cfb2ff' }, iris: .92, scars: 1 },
      cloth: r => [{ cols: 23, rows: 9, colorOut: wh, colorIn: '#a39ba6', grav: 7, wind: 1.3, bone: () => 'spine', rest: (u, v) => { const a = lerp(142, -142, u) * DEG, S = Math.sin(a), C = -Math.cos(a), pl = Math.cos(u * 30) * .016 * v; return V(S * (.205 + .13 * v + pl), 1.05 - .29 * v, C * (.178 + .13 * v + pl)); } }] });
  },
  cronos: () => {
    const blob = [[.325, 1.43, 0, .062, .055, .065, .03], [.39, 1.43, .035, .07, .035, .03, .016], [.40, 1.385, -.03, .08, .035, .03, .013], [.56, 1.42, .02, .06, .04, .04, .013], [.105, 1.345, .13, .085, .055, .055, .026], [.18, 1.29, -.05, .06, .1, .07, .03], [.11, 1.455, -.04, .08, .035, .06, .03], [.11, 1.08, .06, .035, .08, .06, .006], ...[0, 1, 2].map(i => [.036, 1.255 - i * .062, .12, .026, .023, .04, .009]), [.12, .3, -.06, .05, .09, .05, .01]];
    const A = avatar({ headK: .93, jaw: [.008, 1.02], neckK: 1.5, hand: 1.24, wide: .088, armL: 1.12, footK: 1.2, arm: prof([0, 1.85], [.28, 1.85], [.47, 1.5], [.62, 1.85], [1, 1.34]), leg: prof([0, 1.3], [.5, 1.12], [.7, 1.34], [1, 1.08]), X: prof([1.0, 1.12], [1.15, 1.08], [1.3, 1.58], [1.42, 1.48], [1.5, 1.2]), Z: prof([1.0, 1.15], [1.15, 1.12], [1.3, 1.34], [1.45, 1.15]), browS: .5, browH: 2.6, slant: .16, eye: [1.18, 1.42], muscle: (x, y, z) => { let d = 0; for (const [cx, cy, cz, rx, ry, rz, a] of blob) d += a * Math.exp(-(((abs(x) - cx) / rx) ** 2) - ((y - cy) / ry) ** 2 - ((z - cz) / rz) ** 2); return d; } }), { J, body, sx, ex, wx, ny } = A, b = new Builder(), R = rng(3), sk = '#d9d8c6', pk = '#d8466c', pk2 = '#f58aa2', ves = '#7f2d4a', navy = '#1d2d5c', teal = '#1f9f8d';
    b.mesh(body.clip((x, y) => y > 1.2 ? wx + .02 - abs(x) : y - .9).loop(), { color: sk, mat: 2, colorFn: (x, y, z, c) => (y - 1.461) / hk(A) > .209 - max(0, -z - .02) * .5 && z < .07 ? c.set(pk) : c }); b.mesh(body.clip((x, y) => min(y - 1.2, abs(x) - wx - .02)), { color: navy, mat: 1 }); b.mesh(body.clip((x, y, z) => min(.3 - y)), { color: sk, mat: 2, colorFn: (x, y, z, c) => z > .115 && y < .1 ? c.set(navy) : c });
    both((s, n) => { for (let f = 0; f < 5; f++) { const p = J[`f${f}2${n}`], q = J[`f${f}1${n}`], d = p.clone().sub(q).normalize(), c = p.clone().addScaledVector(d, .024).add(f ? V(0, .0105, 0) : V(0, .012, 0)); b.geo(new THREE.SphereGeometry(.0095, 10, 6), `f${f}2${n}`, '#f0502e', 5, T(c.x, c.y, c.z, 0, 0, 0, [1.15, .4, .9])); } });
    b.mesh(body.clip((x, y, z) => min(y - 1.12 - z * .12, y > 1.25 ? sx - .062 - abs(x) + (y - 1.42) * .1 : .4, max(ny + .004 - y, abs(x) - .1), z > 0 ? abs(x) - prof([1.1, .125], [1.3, .1], [1.42, .085], [1.5, .07])(y) : 1)).push((x, y, z) => .013 + .026 * smooth(1.3, 1.1, y)), { color: ves, th: .009, inner: '#4e1c33' });
    b.mesh(baggy(A, { top: 1.005, bot: .26, k: prof([.26, .01], [.31, .05], [.42, .092], [.62, .085], [.84, .055], [.95, .035], [1.0, .014]), amp: .008, f: 6, drop: .045, sk: 1 }), { color: '#e9e6ef', th: .006 });
    b.mesh(waist(A, .955, .998, .045), { color: teal, th: .016, mat: 5 }); b.mesh(waist(A, .972, .98, .049), { color: '#116a5e', th: .01, mat: 5 }); for (const x of [-.085, .115]) { const z = .186 - x * x * 2.2; for (const [dx, dy, r, k] of [[-.02, .014, .026, .5], [.02, .012, .026, -.5], [0, -.012, .026, 0]]) b.geo(new THREE.TorusKnotGeometry(.018, .0095, 40, 7, 2, 3), 'hips', teal, 5, T(x + dx * .6, .977 + dy, z, 0, 0, k, [1, 1, .7])); }
    both((s, n) => { const a = J['ft' + n]; for (let i = 0; i < 14; i++) { const q = i / 14 * 6.283; b.geo(new THREE.SphereGeometry(.0165, 12, 9), 'ft' + n, i % 2 ? '#c93b52' : '#ee7a60', 5, T(a.x + Math.sin(q) * .068, .15, a.z + .004 + Math.cos(q) * .068)); } });
    hairFit(b, A.fm.k, () => {
      cap(b, pk, 1.752); blades(b, pk, '#e2597c', [
        { el: -20, n: 7, a: [100, 260], aim: -64, L: .075, w: .042 },
        { el: 2, n: 9, a: [84, 276], aim: -22, L: .092, w: .046, bend: .3, k: [1, .85] },
        { el: 24, n: 10, a: [62, 298], aim: 6, L: .105, w: .05, bend: .32, sw: 10, k: [1, .85, 1.08] },
        { el: 46, n: 9, a: [38, 322], aim: 32, L: .108, w: .052, bend: .26, sw: 14, k: [.9, 1.08] },
        { el: 58, n: 5, a: [-40, 40], aim: 50, L: .1, w: .05, bend: .22, sw: 28, k: [1, 1.15, .9] },
        { el: 76, n: 6, a: [0, 300], aim: 52, L: .1, w: .05, bend: .16, sw: 24 }]);
    });
    const tas = (x, k, z = .19) => ({ cols: 4, rows: 9, colorOut: pk, colorIn: '#a52c50', grav: 8, wind: .8, body: 1.12, th: .006, bone: () => 'hips', rest: (u, v) => V(x + (u - .5) * (.018 + .03 * v) + k * v * .12, .965 - .3 * v, z + .07 * v) });
    return new Fighter({ id: 'cronos', sho: sx + .01, inkBody: .85, rig: new Rig(J, 1.17, .13), builder: b, capScale: 1.2, fm: A.fm, face: { skin: sk, tattoo: 1, grin: 1, eye: { clock: 1, col: '#ffc21f', dark: '#e07a10', light: '#ffd436', line: '#a3160c' }, sclera: '#6fb4ea', scleraShade: '#2f6fae', brow: pk, lash: '#c02a55' },
      cloth: r => [tas(-.115, -.4, .165), tas(-.095, 0, .175), tas(-.07, .4, .182), tas(.095, -.4, .175), tas(.12, 0, .165), tas(.145, .4, .15)] });
  },
};
/** loose trousers: billow over a gathered cuff */
function baggy(A, { top, bot, k, amp, f, drop, sk }) { return keepSide(A.body.clip((x, y) => min(top - y, y - bot, .32 - abs(x))).push((x, y, z, i, nx) => { const a = legA(x, z), m = smooth(bot, bot + .08, y) * smooth(top, top - .12, y), inn = y < .86 && nx * Math.sign(x) < -.2 ? .55 : 1, [d, c] = ring(y, a, f, amp, x > 0 ? 0 : 2.2); return [k(y) * inn + d * m, c * m * .9, [0, -drop * smooth(bot, bot + .1, y) * smooth(.8, .5, y), 0]]; })); }
function buckle(b, y, z, metal_, inner) { b.geo(new THREE.BoxGeometry(.062, .052, .012), 'hips', metal_, 4, T(0, y, z)); b.geo(new THREE.BoxGeometry(.04, .031, .014), 'hips', inner, 5, T(0, y, z + .001)); b.geo(new THREE.BoxGeometry(.034, .006, .008), 'hips', metal_, 4, T(.006, y, z + .008)); }
function loop(b, A, x, y, c = '#2f2d39') { const z = Math.sqrt(max(0, 1 - (x / .168) ** 2)) * .14; b.geo(new THREE.BoxGeometry(.012, .056, .01), 'hips', c, 0, T(x, y, z, 0, Math.atan2(x * .8, z), 0)); }
/** shoe last from the base plus a fitted shaft, straps and a separate sole */
function boots(b, A, { color, sole: sc, top, off, strap, cuff, low }) {
  b.mesh(A.shoes.clip((x, y) => y - .012).push(() => .004), { color, mat: 5 }); sole(b, A, { color: sc, h: .02, out: .011 });
  b.mesh(A.body.clip((x, y, z) => min(top + (z > 0 ? .012 : -.004) - y, y - .055, .095 + (y < .1 ? 0 : .1) - z)).push((x, y, z) => { const a = legA(x, z), m = low ? 0 : smooth(.2, .13, y), [d, k] = ring(y, a, 14, .004 * m, 1); return [off + d + .008 * smooth(top - .06, top, y), k * m]; }), { color, th: .006, mat: 5, inner: '#17131a' });
  if (cuff) { b.mesh(A.body.clip((x, y) => min(top + .008 - y, y - top + .062)).push(() => off + .012), { color: cuff, th: .008, mat: 5 }); }
  if (strap) for (const [y, h] of [[.13, .01]]) b.mesh(A.body.clip((x, Y, z) => min(h - abs(Y - y + (z - .0) * .1), .12 - z)).push(() => off + .008), { color: strap, th: .006, mat: 5 });
}
