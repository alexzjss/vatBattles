// I04, the Ocean Grey flute and the green stone it leaves behind. A transverse flute of deep sea-green lacquer with worn silver: three keys,
// a swell of engraved waves; with blood on it, it lights what is round about. Item space: middle at the origin, +y to the mouthpiece, +z the keys.
import * as THREE from 'three'; import { build, Peca, T, cyl, box, ball, torus, bar } from './kit.js'; import { Poeira, Halo } from './efeitos.js'; import { BI } from '../rig.js'; import { V, damp } from '../../core/math.js'; import { lights } from '../../render/cel.js';

const G = '#0f6a4c', G2 = '#0a4535', S = '#aab3bd', S2 = '#6d7580', D = '#0a0c10', B = '#7a0e14';
export function flauta() {
  const L = .62, R = .0135, keys = [-.075, .000, .075];
  const body = build([
    [cyl(R, R * 1.04, L, 14), G, 4], ...[-1, 1].map(s => [cyl(R * 1.18, R * 1.18, .022, 14), S, 4, T(0, s * (L / 2 - .006), 0)]), [ball(R * 1.05), S, 4, T(0, L / 2 + .008, 0, 0, 0, 0, [1, .6, 1])],
    ...[.165, -.150].flatMap(y => [[torus(R * 1.04, .0022, 5, 20), S, 4, T(0, y, 0, Math.PI / 2)], [torus(R * 1.04, .0022, 5, 20), S, 4, T(0, y - .012, 0, Math.PI / 2)]]),
    // lip plate and the hole
    [cyl(R * 1.22, R * 1.22, .062, 14, 1), S, 4, T(0, .222, .001)], [box(.028, .040, .008), S, 4, T(0, .222, R + .002)], [cyl(.0058, .0058, .004, 10), D, 0, T(0, .222, R + .0065, Math.PI / 2)],
    // the three keys on their rod
    [cyl(.0022, .0022, .230, 6), S2, 4, T(R * .95, 0, R * .55)],
    ...keys.flatMap(y => [[cyl(.0115, .0115, .006, 14), S, 4, T(0, y, R + .0045, Math.PI / 2)], [torus(.0095, .0018, 5, 18), S2, 4, T(0, y, R + .0078)], [box(R * .9, .007, .004), S2, 4, T(R * .55, y, R + .001, 0, .5)], [cyl(.004, .004, .012, 6), S2, 4, T(R * .95, y, R * .55)]]),
    // waves cut along it, silver inlay
    ...[0, 1].flatMap(k => [[bar(Array.from({ length: 25 }, (_, i) => { const u = i / 24, a = Math.PI * (.75 + k * .5) + Math.sin(u * Math.PI * 6 + k) * .32; return [Math.sin(a) * R * 1.02, -.285 + u * .115, Math.cos(a) * R * 1.02]; }), .0011, 48, 4), S, 4]]),
  ]);
  const p = new Peca(body, { w: { y0: -L / 2, y1: L / 2 }, hold: { lo: -L / 2, hi: L / 2, r: R, handle: R }, k: 0, on: 0, note: 0 });
  const blood = p.add(build([
    [torus(R * 1.015, .0026, 5, 20, 4.4), B, 7, T(0, .262, 0, Math.PI / 2)], [bar([[.004, .252, R * 1.05], [.007, .215, R * 1.3], [.002, .185, R * 1.05], [.006, .140, R]], .0022, 14, 4), B, 7], [bar([[-.008, .255, R * .85], [-.010, .200, R * .8], [-.005, .172, R * .95]], .0017, 10, 4), B, 7], [ball(.0046, 8, 6), B, 7, T(.006, .138, R)],
    ...keys.map(y => [torus(.0075, .0011, 4, 16), '#35d8a0', 7, T(0, y, R + .0085)]),
  ])); blood.visible = false;
  /** blood on the mouthpiece: it wakes and lights the room. Give it the scene */
  p.sangue = scene => { p.on = 1; blood.visible = true; if (scene) { p.halo ||= new Halo(scene, '#1f9a78'); p.fx ||= new Poeira(scene, { color: '#7fe8c8', n: 60, radius: .55, rise: .2 }); } return p; };
  p.apagar = () => { p.on = 0; return p; };
  /** carried to the lips and played: give it the fighter (both hands up beside the face) */
  p.naBoca = fig => { p.soltar(); p.hand = { fig, mode: 'boca' }; fig.steel?.(false); return p; };
  const base = p.update.bind(p);
  p.update = dt => {
    const h = p.hand;
    if (h?.mode !== 'boca') base(dt);
    else {
      p.t += dt; const { fig } = h, { rig } = fig, q = rig.q[BI.head], head = rig.p[BI.head], right = V(-1, 0, 0).applyQuaternion(q), fwd = V(0, 0, 1).applyQuaternion(q), up = V(0, 1, 0).applyQuaternion(q);
      // the lip plate sits under the lower lip; the tube runs out to his right, a little down
      const Y = right.clone().addScaledVector(up, .10).addScaledVector(fwd, -.12).normalize().negate(), Z = up.clone().addScaledVector(Y, -up.dot(Y)).normalize(), lip = head.clone().addScaledVector(up, .006).addScaledVector(fwd, .122);
      const m = p.group.matrix.makeBasis(V().crossVectors(Y, Z), Y, Z).setPosition(lip.addScaledVector(Y, -.222).addScaledVector(Z, -R)); m.premultiply(rig.root); p.group.matrixAutoUpdate = false; p.group.matrixWorldNeedsUpdate = true; p.tick(dt);
    }
  };
  p.tick = dt => {
    p.k = damp(p.k, p.on, 3, dt); if (!p.halo) return; p.group.updateMatrixWorld(); const at = p.body.getWorldPosition(V()), pulse = 1 + .18 * Math.sin(p.t * 6);
    p.halo.set(at, .34 * pulse, p.k * .28); p.fx.update(dt, at, p.k);
    if (p.k > .2 && (p.glow = (p.glow || 0) - dt) < 0) { p.glow = .12; lights.flash(at, '#3fe0ac', 1.1 * p.k * pulse, .3, 1); }
  };
  const end = p.dispose.bind(p); p.dispose = () => { p.halo?.dispose(); p.fx?.dispose(); end(); };
  return p;
}

/** the green stone: a long dark-green crystal, iron-capped at both ends. It trembles, and its long point turns to the body it was broken from */
export function pedra() {
  const n = 6, ring = (r, y, tw = 0) => Array.from({ length: n }, (_, i) => { const a = (i + tw) / n * Math.PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r * .72]; });
  const gem = rows => { const P = []; for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; P.push(...rows[j][i], ...rows[j][k], ...rows[j + 1][k], ...rows[j][i], ...rows[j + 1][k], ...rows[j + 1][i]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
  const p = new Peca(build([
    [gem([ring(.0170, -.040), ring(.0215, -.012, .25), ring(.0190, .020), ring(.0150, .044, .2)]), '#0d5a38', 4],
    [gem([ring(.001, -.064), ring(.0182, -.040)]), '#2b2f36', 4], [gem([ring(.0162, .044, .2), ring(.0125, .060), ring(.001, .074)]), '#2b2f36', 4],
    [bar([[.004, -.034, .0150], [.010, -.006, .0158], [-.004, .016, .0142], [.002, .038, .0112]], .0016, 14, 4), '#38e890', 7], [bar([[-.010, -.028, -.0128], [.002, .002, -.0158], [-.006, .028, -.0118]], .0014, 10, 4), '#38e890', 7],
  ]), { w: { y0: -.06, y1: .07 }, k: 0, alvo: null });
  /** point to a place of the world (null to rest) */
  p.apontar = (alvo, scene) => { p.alvo = alvo || V(3, 1, 0); if (scene) p.halo ||= new Halo(scene, '#1fd070'); return p; };
  p.tick = () => {
    const b = p.body, t = p.t;
    if (p.alvo) {
      p.group.updateMatrixWorld(); const here = p.group.getWorldPosition(V()), dir = p.alvo.clone().sub(here).normalize().applyQuaternion(p.group.getWorldQuaternion(new THREE.Quaternion()).invert());
      b.quaternion.setFromUnitVectors(V(0, 1, 0), dir); b.position.set(Math.sin(t * 61) * .0016, Math.sin(t * 47) * .0012 + .012, Math.sin(t * 53) * .0016);
      if (p.halo) { p.halo.set(here, .11 * (1 + .25 * Math.sin(t * 9)), .5); if ((p.glow = (p.glow || 0) - .016) < 0) { p.glow = .15; lights.flash(here, '#35e890', 1.4, .3, .8); } }
    } else { b.quaternion.identity(); b.position.set(0, 0, 0); }
  };
  const end = p.dispose.bind(p); p.dispose = () => { p.halo?.dispose(); end(); };
  return p;
}
