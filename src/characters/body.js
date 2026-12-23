// The body as solid volumes: capsules measured on the fighter's own mesh, clothes included, so arms and weapons have something to touch.
import { V, clamp } from '../core/math.js';
const pct = (a, k) => { a.sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(a.length * k))]; };
/** P: rest positions, I/W: four bone names per vertex and their weights, J: rest joints. weapon: positions of the weapon mesh (it points along +y from the palm). */
export function measure(J, P, bone, weapon) {
  const by = {}; for (let i = 0; i < P.length / 3; i++) (by[bone(i)] ||= []).push(i); const pick = (...b) => b.flatMap(n => by[n] || []), out = [];
  // torso: three capsules lying from side to side, as wide and as deep as the body is at that height
  const slab = (name, on, bones, y0, y1) => { const x = [], f = [], b = []; for (const i of pick(...bones)) { const y = P[i * 3 + 1]; if (y < y0 || y > y1) continue; const X = Math.abs(P[i * 3]), z = P[i * 3 + 2]; x.push(X); if (X < .09) (z > J[on].z ? f : b).push(z); } if (x.length < 20 || !f.length || !b.length) return; const zf = pct(f, .6), zb = pct(b, .4), r = clamp((zf - zb) / 2, .07, .16), w = Math.max(.01, Math.min(pct(x, .8), J.upL.x - .02) - r), y = (y0 + y1) / 2, z = (zf + zb) / 2; out.push({ name, bone: on, a: V(-w, y, z), b: V(w, y, z), r }); };
  const hy = J.thL.y, cy = J.upL.y, h = cy - hy; slab('pelvis', 'hips', ['hips', 'spine', 'thL', 'thR'], hy - .02, hy + h * .18); slab('belly', 'spine', ['hips', 'spine', 'mid'], hy + h * .25, hy + h * .48); slab('chest', 'chest', ['mid', 'chest', 'clavL', 'clavR'], hy + h * .6, cy - .02);
  // round parts: a line between two joints and the distance most of the surface keeps from it
  const tube = (name, on, A, B, bones, k0, k1, lo, hi) => { const d = B.clone().sub(A), l2 = d.lengthSq(), r = [], q = V(); for (const i of pick(...bones)) { q.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).sub(A); const t = q.dot(d) / l2; if (t < k0 || t > k1) continue; r.push(q.addScaledVector(d, -t).length()); } out.push({ name, bone: on, a: A.clone(), b: B.clone(), r: r.length > 8 ? clamp(pct(r, .6), lo, hi) : lo }); };
  { const a = J.head.clone().add(V(0, .06, .015)), b = a.clone().add(V(0, .075, 0)); out.push({ name: 'head', bone: 'head', a, b, r: .098 }); }
  for (const s of ['L', 'R']) { tube('thigh' + s, 'th' + s, J['th' + s].clone().lerp(J['sh' + s], .12), J['sh' + s], ['th' + s], .25, .9, .06, .11); tube('shin' + s, 'sh' + s, J['sh' + s], J['ft' + s], ['sh' + s], .1, .9, .045, .075); tube('upper' + s, 'up' + s, J['up' + s], J['fo' + s], ['up' + s, 'ut' + s], .3, .9, .035, .062); tube('fore' + s, 'fo' + s, J['fo' + s], J['ha' + s], ['fo' + s, 'fw' + s], .15, .95, .028, .05); }
  let w = null; if (weapon) { let lo = 1e9, hi = -1e9; const h = []; for (let i = 0; i < weapon.length; i += 3) { lo = Math.min(lo, weapon[i + 1]); hi = Math.max(hi, weapon[i + 1]); const q = Math.hypot(weapon[i], weapon[i + 2]); if (weapon[i + 1] < .03 && weapon[i + 1] > -.3 && q < .034 && q > .008) h.push(q); } w = { lo, hi, r: .016, handle: h.length ? clamp(pct(h, .5), .011, .024) : .016 }; }
  return { caps: out, weapon: w };
}
const d1 = V(), d2 = V(), rr = V();
/** closest points of two segments: distance, places along them (0..1) and the direction from the second to the first */
export function near(p1, q1, p2, q2, o) {
  d1.subVectors(q1, p1); d2.subVectors(q2, p2); rr.subVectors(p1, p2); const a = d1.lengthSq(), e = d2.lengthSq(), f = d2.dot(rr); let s = 0, t = 0;
  if (a < 1e-9) t = e < 1e-9 ? 0 : clamp(f / e); else { const c = d1.dot(rr); if (e < 1e-9) s = clamp(-c / a); else { const b = d1.dot(d2), D = a * e - b * b; s = D > 1e-9 ? clamp((b * f - c * e) / D) : .5; t = (b * s + f) / e; if (t < 0) { t = 0; s = clamp(-c / a); } else if (t > 1) { t = 1; s = clamp((b - c) / a); } } }
  o.s = s; o.t = t; o.n.copy(rr).addScaledVector(d1, s).addScaledVector(d2, -t); o.d = o.n.length(); if (o.d > 1e-6) o.n.divideScalar(o.d); else o.n.set(0, 0, 1); return o;
}
