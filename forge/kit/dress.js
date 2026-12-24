// Small pieces of costume that fit themselves to any body: straps, belts, pouches, bracers, shin ties, spaulders, pendants, tails.
// Each recipe picks its own pieces, colours and places (never one kit for everybody). Heights are metres of the rest pose, before `lift`:
// waist about .975, chest 1.20-1.35, neck base about 1.47, knee about .50, ankle about .10. Arms lie along x (T pose).
import { THREE, T, V, min, max, abs, lerp, waist } from './tailor.js';

export function dress(b, A) {
  const { J, body } = A, { sx, wx, ny } = A, SIDES = [[1, 'L'], [-1, 'R']];
  const pick = side => SIDES.filter(([, n]) => !side || n === side);
  /** how far the bare body reaches forward (or back) near (x, y) */
  const surf = (x, y, back) => { let z = null; for (let i = 0; i < body.n; i++) { const p = body.v(i); if (abs(p[0] - x) < .028 && abs(p[1] - y) < .028 && (z === null || (back ? p[2] < z : p[2] > z))) z = p[2]; } return z ?? 0; };
  const sheet = (f, off, color, th = .007, mat = 5) => b.mesh(body.clip(f).push(() => off), { color, th, mat });
  const bone = y => y > 1.22 ? 'chest' : y > 1.08 ? 'mid' : y > 1.0 ? 'spine' : 'hips';

  const D = {
    surf, J,
    /** a diagonal strap across the chest and back; dir 1 rises towards +x (his left shoulder) */
    strap(color, { dir = 1, y = 1.22, w = .020, off = .032, buckle } = {}) {
      sheet((x, py) => min(w - abs(py - y - x * dir * 1.12) * .66, .19 - abs(x), py - 1.02, ny - .012 - py), off, color);
      if (buckle) { const x = -dir * .03, py = y + x * dir * 1.12; b.geo(new THREE.TorusGeometry(.025, .0065, 6, 4), 'chest', buckle, 4, T(x, py, surf(x, py) + off + .012, 0, 0, .78)); }
    },
    /** a belt round the waist, with a square buckle if `metal` is given */
    belt(color, { y = .975, h = .036, off = .048, metal, round } = {}) {
      b.mesh(waist(A, y - h / 2, y + h / 2, off), { color, th: .010, mat: 5 });
      if (!metal) return; const z = surf(0, y) + off + .012;
      if (round) b.geo(new THREE.CylinderGeometry(round, round, .014, 22), 'hips', metal, 4, T(0, y, z, Math.PI / 2));
      else { b.geo(new THREE.BoxGeometry(.060, .050, .012), 'hips', metal, 4, T(0, y, z)); b.geo(new THREE.BoxGeometry(.036, .028, .016), 'hips', color, 5, T(0, y, z)); }
    },
    /** a pouch hanging from the belt at x (negative: his right) */
    pouch(color, flap, { x = -.13, y = .915, w = .080, h = .085, off = .055 } = {}) {
      const z = surf(x, y) + off, ry = x * 4.4;
      b.geo(new THREE.BoxGeometry(w, h, .042), 'hips', color, 5, T(x, y, z, 0, ry, 0)); b.geo(new THREE.BoxGeometry(w + .008, h * .36, .050), 'hips', flap, 5, T(x, y + h * .36, z, 0, ry, 0));
      b.geo(new THREE.SphereGeometry(.008, 8, 6), 'hips', '#c9b27a', 4, T(x, y + h * .24, z + .030));
    },
    /** a sleeve of leather or cloth round the forearm, from..to as a share of elbow -> wrist, with raised bands */
    bracer(color, band, { side, from = .38, to = .94, off = .010, at = [.10, .52, .90], mat = 5 } = {}) {
      for (const [s, n] of pick(side)) {
        const e = abs(J['fo' + n].x), h = abs(J['ha' + n].x), ring = (p, q, o, c, th) => sheet((x, y) => min(x * s - lerp(e, h, p), lerp(e, h, q) - x * s, y - 1.0), o, c, th, mat);
        ring(from, to, off, color, .007); if (band) for (const t of at) ring(lerp(from, to, t) - .035, lerp(from, to, t) + .035, off + .009, band, .006);
      }
    },
    /** a band round the upper arm, at a share of shoulder -> elbow */
    armband(color, { side = 'L', at = .55, h = .045, off = .012, trim } = {}) {
      for (const [s, n] of pick(side)) {
        const u = abs(J['up' + n].x), e = abs(J['fo' + n].x), c = lerp(u, e, at), ring = (p, q, o, col) => sheet((x, y) => min(x * s - p, q - x * s, y - 1.0), o, col);
        ring(c - h / 2, c + h / 2, off, color); if (trim) { ring(c - h / 2, c - h / 2 + .009, off + .007, trim); ring(c + h / 2 - .009, c + h / 2, off + .007, trim); }
      }
    },
    /** shin ties or a greave: from y0 to y1 */
    shin(color, band, { side, y0 = .13, y1 = .40, off = .016, at = [.08, .5, .92] } = {}) {
      for (const [s] of pick(side)) {
        const ring = (p, q, o, c) => sheet((x, y) => min(x * s - .005, .3 - x * s, y - p, q - y), o, c, .006);
        if (color) ring(y0, y1, off, color); if (band) for (const t of at) { const c = lerp(y0, y1, t); ring(c - .013, c + .013, off + .009, band); }
      }
    },
    /** a plate over the knee */
    knee(color, trim, { side, r = .058, fwd = .030 } = {}) {
      for (const [, n] of pick(side)) { const k = J['sh' + n], z = k.z + fwd; b.geo(new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, 0, Math.PI * .5), 'sh' + n, color, 4, T(k.x, k.y, z, Math.PI / 2, 0, 0, [1, .7, 1.2])); b.geo(new THREE.TorusGeometry(r * .97, .0055, 5, 22), 'sh' + n, trim, 4, T(k.x, k.y, z, 0, 0, 0, [1, 1.2, 1])); }
    },
    /** a spaulder: overlapping plates on one shoulder */
    pauldron(color, trim, { side = 'L', r = .092, plates = 3, lift = 0 } = {}) {
      for (const [s, n] of pick(side)) { const u = J['up' + n]; for (let i = 0; i < plates; i++) { const q = r - i * .010, x = u.x + s * i * .038, y = u.y + lift + .022 - i * .012, a = -s * (.40 + i * .20);
        b.geo(new THREE.SphereGeometry(q, 18, 8, 0, Math.PI * 2, 0, Math.PI * .46), 'up' + n, color, 4, T(x, y, u.z, 0, 0, a, [1, .78, 1.08]));
        b.geo(new THREE.TorusGeometry(q * .985, .0055, 5, 24), 'up' + n, trim, 4, T(x + s * .004, y + .008, u.z, Math.PI / 2, a, 0, [1, 1.06, 1])); } }
    },
    /** a charm on a cord round the neck */
    pendant(cord, gem, { y = 1.29, off = .030, r = .022, shape = 'drop', mat = 4 } = {}) {
      for (const s of [1, -1]) for (let i = 0; i <= 10; i++) { const t = i / 10, x = s * lerp(.070, .004, t), py = lerp(ny - .012, y + r, t * t * .4 + t * .6); b.geo(new THREE.SphereGeometry(.0058, 6, 4), bone(py), cord, 5, T(x, py, surf(x, py) + off * .8)); }
      const g = shape === 'ring' ? new THREE.TorusGeometry(r, r * .28, 8, 20) : shape === 'tooth' ? new THREE.ConeGeometry(r * .55, r * 2.4, 6).rotateZ(Math.PI) : shape === 'tag' ? new THREE.BoxGeometry(r * 1.3, r * 2, r * .35) : new THREE.OctahedronGeometry(r).scale(.8, 1.3, .55);
      b.geo(g, bone(y), gem, mat, T(0, y, surf(0, y) + off + .004));
    },
    /** a round badge, brooch or medal pinned at (x, y) */
    badge(face, rim, { x = .075, y = 1.32, r = .022, off = .028, ribbon } = {}) {
      const z = surf(x, y) + off;
      if (ribbon) b.geo(new THREE.BoxGeometry(r * 1.3, r * 1.9, .006), bone(y), ribbon, 5, T(x, y + r * 1.5, z - .003));
      b.geo(new THREE.CylinderGeometry(r, r, .008, 20), bone(y), face, 4, T(x, y, z, Math.PI / 2)); b.geo(new THREE.TorusGeometry(r, r * .2, 6, 20), bone(y), rim, 4, T(x, y, z + .004));
    },
    /** a column of buttons or studs down the front */
    studs(color, { x = 0, y0 = 1.06, y1 = 1.34, n = 5, r = .009, off = .030 } = {}) {
      for (let i = 0; i < n; i++) { const y = lerp(y0, y1, n > 1 ? i / (n - 1) : 0); b.geo(new THREE.SphereGeometry(r, 9, 7), bone(y), color, 4, T(x, y, surf(x, y) + off)); }
    },
    /** a flat band of trim round the torso or hips */
    band(color, y, { h = .016, off = .030, w = .3, mat = 5 } = {}) { sheet((x, py) => min(py - y + h / 2, y + h / 2 - py, w - abs(x)), off, color, .005, mat); },
    /** a satchel, scroll case or flask at the small of the back */
    roll(color, strap, { y = 1.0, off = .075, len = .22, r = .040, tilt = 0 } = {}) {
      const z = surf(0, y, true) - off;
      b.geo(new THREE.CylinderGeometry(r, r, len, 16), 'hips', color, 5, T(0, y, z, 0, 0, Math.PI / 2 + tilt));
      for (const s of [-1, 1]) b.geo(new THREE.TorusGeometry(r + .004, .007, 6, 18).rotateY(Math.PI / 2), 'hips', strap, 5, T(s * len * .28 * Math.cos(tilt), y + s * len * .28 * Math.sin(tilt), z, 0, 0, tilt));
    },
    /** beads round one wrist or ankle */
    beads(color, color2, { bone: k = 'ha', side = 'L', r = .040, size = .012, n = 12, dx = 0, dy = 0 } = {}) {
      for (const [s, nm] of pick(side)) { const p = J[k + nm]; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, arm = k === 'ha';
        b.geo(new THREE.SphereGeometry(size, 9, 7), k + nm, i % 2 ? color2 : color, 5, arm ? T(p.x - s * .012 + s * dx, p.y + Math.sin(a) * r + dy, p.z + Math.cos(a) * r) : T(p.x + Math.sin(a) * r, p.y + .04 + dy, p.z + Math.cos(a) * r)); } }
    },
    /** a loose strip hanging from the belt; push the result into the recipe's cloth */
    tail(name, x, { z = -.175, len = .55, w = .09, color, inner, y = .975, k = 0, trim } = {}) {
      return { name, cols: 5, rows: 12, colorOut: color, colorIn: inner || color, trim, grav: 8, wind: .9, body: 1.14, th: .007, bone: 'hips', flat: 1, rest: (u, v) => V(x + (u - .5) * (w - w * .55 * v * v) + k * v, y - v * len * (1 + .12 * abs(u - .5) * 2), z - .050 * v * Math.sign(-z || 1)) };
    },
  };
  D.hang = (...a) => (b.tails ||= []).push(D.tail(...a));
  return D;
}
