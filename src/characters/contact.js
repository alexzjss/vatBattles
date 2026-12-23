// Two fighters are two solid bodies: when their torsos, heads or legs meet, the ground between them grows until they only touch.
import { V } from '../core/math.js'; import { near } from './body.js';
const PARTS = ['pelvis', 'belly', 'chest', 'head', 'thighL', 'thighR', 'shinL', 'shinR'], N = { n: V(), d: 0, s: 0, t: 0 }, world = r => PARTS.map(n => { const v = r.vol[n], s = r.scale; return { a: v.a.clone().applyMatrix4(r.root), b: v.b.clone().applyMatrix4(r.root), r: v.r * s }; });
/** horizontal push that takes A out of B (B may also be given as a list of capsules); zero when they do not touch */
export function separate(A, B, extra = 0, out = V()) {
  out.set(0, 0, 0); if (!A.vol) return out; const P = world(A), Q = Array.isArray(B) ? B : world(B); for (let it = 0; it < 6; it++) { let deep = .004, x = 0, z = 0; for (const p of P) for (const q of Q) { p.a.add(out); p.b.add(out); near(p.a, p.b, q.a, q.b, N); p.a.sub(out); p.b.sub(out); const d = p.r + q.r + extra - N.d; if (d > deep) { const h = Math.hypot(N.n.x, N.n.z); if (h < .25) continue; deep = d; x = N.n.x / h; z = N.n.z / h; } } if (deep <= .004) break; out.x += x * deep; out.z += z * deep; } return out;
}
