// The pieces of the board (207): pawn, rook and knight of stone, as tall as a man, black on Mikhail's side and white on the other.
// Carved, cracked, with a light in the cracks and the eyes when they wake. A body built in code that answers to the names of a fighter.
//   const p = new ChessPiece('peao' | 'torre' | 'cavalo', 'preta' | 'branca'); scene.add(p.group); p.rig.pos, p.rig.yaw, p.update(dt)
//   p.state = 'still' | 'idle' | 'walk' | 'dying'      p.act = { id: 'slam' | 'charge', t }      p.wake = 0..1 (the light inside)
import * as THREE from 'three';
import { Creature, attacking, wind, snap } from '../hunts/creature.js'; import { prep } from '../../render/cel.js'; import { V, clamp, lerp, damp, smooth, rng, TAU } from '../../core/math.js';

export const SIDES = {
  preta: { stone: '#2e2b33', dark: '#18161d', light: '#48434f', trim: '#6a5a3c', glow: '#ff5a2a' },
  branca: { stone: '#a9a294', dark: '#777065', light: '#c4bdae', trim: '#b09a62', glow: '#8ad8ff' },
};
const fit = g => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); return g; };
const grime = (x, y, z) => Math.sin(x * 19 + Math.sin(z * 13)) * Math.sin(y * 15 + Math.sin(x * 21)) * Math.sin(z * 17 + y * 6 + 2);
/** stone: each facet takes its tone from where it is */
function stone(g, c, m = 5) {
  g = prep(fit(g), c.stone, m); const P = g.attributes.position, C = g.attributes.aColor, a = new THREE.Color(c.stone), d = new THREE.Color(c.dark), l = new THREE.Color(c.light), o = new THREE.Color();
  for (let i = 0; i < P.count; i += 3) { const x = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, z = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3, n = grime(x, y, z), n2 = grime(x * 2.7 + 3, y * 2.7, z * 2.7);
    o.copy(a).lerp(n > 0 ? l : d, Math.min(1, Math.abs(n) * 1.3)); if (n2 > .5) o.lerp(d, .6); for (let k = 0; k < 3; k++) C.setXYZ(i + k, o.r, o.g, o.b); }
  return g;
}
const lathe = (c, pts, n = 28, m = 5) => stone(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n), c, m);
const box = (c, w, h, d, x, y, z, ry = 0, rx = 0, rz = 0, m = 5) => { const g = new THREE.BoxGeometry(w, h, d, Math.ceil(w * 14), Math.ceil(h * 14), Math.ceil(d * 14)); g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1))); return stone(g, c, m); };
/** a jagged crack over a surface of revolution of radius r(y) */
function crack(col, r, y0, y1, a0, seed, w = .006) {
  const R = rng(seed), out = [], pts = []; let a = a0; for (let i = 0; i <= 7; i++) { const y = lerp(y0, y1, i / 7); a += (R() - .5) * .55; pts.push(V(Math.sin(a) * (r(y) + .003), y, Math.cos(a) * (r(y) + .003))); }
  for (let i = 0; i < 7; i++) { const A = pts[i], B = pts[i + 1], d = B.clone().sub(A), g = fit(new THREE.CylinderGeometry(w * (1 - (i + 1) / 9), w * (1 - i / 9), d.length(), 4)); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(...A.clone().add(B).multiplyScalar(.5).toArray()); out.push(prep(g, col, 7)); }
  return out;
}
const along = pts => y => { for (let i = 1; i < pts.length; i++) if (y <= pts[i][1]) { const a = pts[i - 1], b = pts[i]; return lerp(a[0], b[0], clamp((y - a[1]) / (b[1] - a[1] || 1))); } return pts[pts.length - 1][0]; };

/** each returns { base: parts that stay, top: parts that move on their own, lit: the glowing bits, pivot: height the top turns on, height, r } */
const BUILD = {
  peao(c) {
    const P = [[.001, 0], [.40, 0], [.42, .09], [.36, .13], [.37, .19], [.27, .25], [.17, .55], [.13, .88], [.24, .95], [.26, 1.00], [.15, 1.05], [.001, 1.06]];
    const head = [stone(new THREE.SphereGeometry(.23, 28, 20).translate(0, 1.26, 0), c), lathe(c, [[.10, 1.04], [.125, 1.06], [.10, 1.085]])];
    return { base: [lathe(c, P), lathe({ ...c, stone: c.trim }, [[.262, .985], [.272, 1.0], [.262, 1.015]], 28, 4)], top: head, pivot: 1.05, height: 1.52, r: .42,
      lit: [...crack(c.glow, along(P), .22, .9, .5, 3), ...crack(c.glow, along(P), .15, .7, 3.6, 5), ...[-1, 1].map(s => prep(fit(new THREE.SphereGeometry(.028, 8, 6)).scale(1.6, .45, .6).translate(s * .085, 1.28, .215), c.glow, 7))], litTop: 2 };
  },
  torre(c) {
    const P = [[.001, 0], [.52, 0], [.54, .12], [.47, .17], [.48, .25], [.37, .33], [.32, 1.30], [.42, 1.40], [.46, 1.46], [.46, 1.64], [.001, 1.64]];
    const top = [lathe(c, [[.001, 1.62], [.47, 1.62], [.48, 1.68], [.48, 1.76], [.34, 1.76], [.33, 1.68], [.001, 1.68]], 32)];
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .26; top.push(box(c, .27, .22, .13, Math.sin(a) * .41, 1.87, Math.cos(a) * .41, a)); }
    const base = [lathe(c, P, 32), lathe({ ...c, stone: c.trim }, [[.432, 1.405], [.447, 1.425], [.432, 1.445]], 32, 4)];
    for (let j = 0; j < 7; j++) { const y = .42 + j * .135, r = along(P)(y); base.push(lathe({ ...c, stone: c.dark, light: c.dark }, [[r + .001, y], [r + .004, y + .006], [r + .001, y + .012]], 32)); for (let i = 0; i < 7; i++) { const a = (i + (j % 2) * .5) / 7 * TAU; base.push(box({ ...c, stone: c.dark, light: c.dark }, .012, .125, .012, Math.sin(a) * (r - .003), y + .07, Math.cos(a) * (r - .003), a)); } }
    return { base, top, pivot: 1.62, height: 1.98, r: .54, lit: [...crack(c.glow, along(P), .4, 1.3, -.5, 7, .009), ...crack(c.glow, along(P), .35, 1.0, 2.9, 9), ...[-1, 1].map(s => prep(fit(new THREE.BoxGeometry(.045, .20, .03)).translate(s * .13, 1.02, along(P)(1.02) - .006), c.glow, 7))], litTop: 0 };
  },
  cavalo(c) {
    const P = [[.001, 0], [.46, 0], [.48, .10], [.41, .14], [.42, .21], [.31, .27], [.27, .44], [.32, .52], [.001, .54]];
    // the horse's head and neck: a side profile cut thick, its edges rounded, with mane teeth, ears, eyes and nostrils
    const shape = new THREE.Shape(); shape.moveTo(-.26, 0); shape.bezierCurveTo(-.36, .34, -.34, .74, -.10, .98); shape.lineTo(-.02, 1.02); shape.lineTo(.03, 1.17); shape.lineTo(.10, 1.01); shape.bezierCurveTo(.24, .95, .34, .82, .52, .64); shape.bezierCurveTo(.58, .58, .56, .46, .48, .43); shape.bezierCurveTo(.40, .40, .34, .48, .24, .51); shape.bezierCurveTo(.12, .54, .06, .50, .08, .40); shape.bezierCurveTo(.16, .26, .28, .18, .27, 0); shape.lineTo(-.26, 0);
    const slab = (s, d, bevel, z = 0) => { const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel * .6, bevelSegments: 3, curveSegments: 18 }); g.translate(0, 0, -d / 2 + z); g.rotateY(-Math.PI / 2); g.translate(0, .52, 0); return stone(g, c); };
    const head = [slab(shape, .30, .085)];
    for (let i = 0; i < 9; i++) { const t = i / 8, y = lerp(.16, .98, t), x = lerp(-.31, -.09, smooth(.45, 1, t)) - .012; const g = new THREE.ConeGeometry(.062, .17, 4); g.scale(.62, 1, 1); g.rotateX(-1.9 + t * .9); g.translate(0, .52 + y, x - .02); head.push(stone(g, { ...c, stone: c.dark, light: c.stone })); }
    for (const s of [1, -1]) { const ear = new THREE.ConeGeometry(.055, .19, 4); ear.rotateZ(-s * .25); ear.rotateX(-.2); ear.translate(s * .095, .52 + 1.08, .0); head.push(stone(ear, c)); head.push(stone(new THREE.TorusGeometry(.058, .016, 6, 16).rotateY(Math.PI / 2).translate(s * .215, .52 + .80, .19), c)); head.push(stone(new THREE.SphereGeometry(.026, 8, 6).scale(.5, 1, 1.3).translate(s * .17, .52 + .55, .49), { ...c, stone: c.dark, light: c.dark })); head.push(box({ ...c, stone: c.dark, light: c.dark }, .012, .018, .22, s * .208, .52 + .50, .38, 0, .22)); }
    const lit = [...crack(c.glow, along(P), .2, .5, .3, 11), ...[-1, 1].map(s => prep(fit(new THREE.SphereGeometry(.034, 10, 8)).scale(.5, .75, 1.25).translate(s * .222, .52 + .80, .19), c.glow, 7))];
    return { base: [lathe(c, P), lathe({ ...c, stone: c.trim }, [[.322, .50], [.335, .525], [.322, .55]], 28, 4)], top: head, pivot: .54, height: 1.70, r: .48, lit, litTop: 2 };
  },
};

export class ChessPiece extends Creature {
  constructor(kind = 'peao', side = 'preta', { size = 1 } = {}) {
    super({ out: .009 }); const c = this.colors = SIDES[side], d = this.d = BUILD[kind](c); this.kind = kind; this.side = side; this.size = size; this.state = null /* null: it reads the boss */; this.act = null; this.wake = 1; this.since = 0; this.was = ''; this.last = null; this.phase = 0; this.lean = 0;
    this.body.scale.setScalar(size); this.hop = this.joint(this.body);
    this.top = this.joint(this.hop, 0, d.pivot, 0); this.part(d.base, this.hop); const down = g => g.translate(0, -d.pivot, 0); this.part(d.top.map(down), this.top);
    const n = d.lit.length - d.litTop; this.litA = this.part(d.lit.slice(0, n), this.hop); if (d.litTop) this.litB = this.part(d.lit.slice(n).map(down), this.top);
    // the ink hull would swallow the thin lit lines: they get none
    for (const [o, parent] of [[this.litA, this.hop], [this.litB, this.top]]) if (o) parent.children.forEach(m => { if (m.geometry === o.geometry && m !== o) m.visible = false; });
    this.point('head', this.top, 0, d.height - d.pivot - .25, .1); this.point('chest', this.hop, 0, d.height * .6, .1); this.point('mouth', this.top, 0, d.height - d.pivot - .5, d.r);
    this.cap('body', [0, .2 * size, 0], [0, (d.height - .2) * size, 0], d.r * size);
    // what it breaks into
    const R = rng(31); this.rubble = this.joint(this.body); this.rubble.visible = false; this.bits = Array.from({ length: 26 }, () => { const o = this.joint(this.rubble), s = .06 + R() * .13; this.part([stone(new THREE.DodecahedronGeometry(s, 0).scale(1, .6 + R() * .7, 1), c)], o); return { o, s, p: V((R() - .5) * d.r * 1.4, R() * d.height, (R() - .5) * d.r * 1.4), v: V((R() - .5) * 2.6, R() * 1.6, (R() - .5) * 2.6), r: V(R() * 6, R() * 6, R() * 6), spin: V(R() - .5, R() - .5, R() - .5).multiplyScalar(9) }; });
  }
  animate(dt, B) {
    const t = this.t, st = this.state ?? B?.st ?? 'idle', A = this.act ?? attacking(B), dead = st === 'dying' || st === 'die' || st === 'yield'; if (st !== this.was) { this.was = st; this.since = 0; } this.since += dt;
    const p = this.rig.pos, moved = this.last ? Math.hypot(p.x - this.last.x, p.z - this.last.z) : 0; (this.last ||= V()).copy(p); const going = st === 'walk' || (!A && !dead && dt > 0 && moved / dt > .3);
    this.phase = going ? this.phase + dt * 2.2 : Math.ceil(this.phase * 2 - 1e-6) / 2; const hop = going ? Math.abs(Math.sin(this.phase * Math.PI)) : 0;
    let y = hop * .26, pitch = going ? .08 : 0, roll = going ? Math.sin(this.phase * Math.PI) * .09 : 0, z = 0, turn = st === 'still' ? 0 : Math.sin(t * .6 + this.kind.length) * .16, nod = 0;
    if (A) { const at = A.t;
      if (A.id === 'slam') { const up = wind(at, 1.2, .9), hit = snap(at, 1.2, .55); y += .9 * up; pitch = -.28 * up + .55 * hit; z = .5 * hit; nod = -.3 * up + .35 * hit; }
      else if (A.id === 'charge') { const back = wind(at, .9, .8), go = smooth(.82, 1.0, at) * (1 - smooth(1.5, 2.1, at)); pitch = -.18 * back + .34 * go; z = -.35 * back + 1.1 * go; nod = -.25 * back + .30 * go; y += go * .08; } }
    if (st === 'recoil' || st === 'stagger') { pitch = -.20; z = -.15; }
    if (st === 'broken' || st === 'kneel') { pitch = .22; roll = .30; nod = .4; }
    const e = 1 - Math.exp(-(A ? 24 : 10) * dt), H = this.hop; H.position.y = lerp(H.position.y, y, e); H.position.z = lerp(H.position.z, z, e); H.rotation.x = lerp(H.rotation.x, pitch, e); H.rotation.z = lerp(H.rotation.z, roll, e); this.top.rotation.y = lerp(this.top.rotation.y, this.kind === 'torre' ? (st === 'still' ? 0 : turn * 2.4) : turn, e); this.top.rotation.x = lerp(this.top.rotation.x, this.kind === 'torre' ? 0 : nod, e);
    const lit = !dead && this.wake > .05; for (const o of [this.litA, this.litB]) if (o) o.visible = lit;
    // death: the stone parts into pieces that fall
    this.rubble.visible = dead && this.since > .25; H.visible = !this.rubble.visible;
    if (dead && this.since < .25) H.position.x = Math.sin(this.since * 90) * .03; else H.position.x = 0;
    if (this.rubble.visible) { const s = this.since - .25; for (const b of this.bits) { const q = b.p, fall = Math.max(b.s * .5, q.y + b.v.y * s - 4.9 * s * s), landed = fall <= b.s * .5 + .001, k = landed ? Math.min(s, (b.v.y + Math.sqrt(b.v.y ** 2 + 19.6 * q.y)) / 9.8) : s; b.o.position.set(q.x + b.v.x * k * .6, fall, q.z + b.v.z * k * .6); b.o.rotation.set(b.r.x + b.spin.x * k, b.r.y + b.spin.y * k, b.r.z + b.spin.z * k); } }
  }
  dispose() { this.group.removeFromParent(); this.body.traverse(o => o.geometry?.dispose()); this.mat.dispose(); this.ink.dispose(); }
}
