// The regime's mark: a sickle crossed by a hammer. Used on the guards' vests and shields and all over the city.
import * as THREE from 'three';
/** flat geometry in the xy plane facing +z, about 2 * r tall, d thick */
export function emblem(r = 1, d = .1) {
  const S = [], poly = P => { const s = new THREE.Shape(); P.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
  // sickle: a crescent that thins towards its point, and a short handle
  const out = [], inn = [], N = 26; for (let i = 0; i <= N; i++) { const t = i / N, a = -2.25 + t * 4.25, w = .30 * Math.pow(1 - t, .62) * Math.min(1, .45 + t * 4); out.push([Math.cos(a) * .92, Math.sin(a) * .92]); inn.push([Math.cos(a) * (.92 - w), Math.sin(a) * (.92 - w)]); } S.push(poly([...out, ...inn.reverse()]));
  const bar = (x0, y0, x1, y1, w) => { const l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l * w, ny = (x1 - x0) / l * w; return poly([[x0 + nx, y0 + ny], [x0 - nx, y0 - ny], [x1 - nx, y1 - ny], [x1 + nx, y1 + ny]]); };
  S.push(bar(-.50, -.60, -.88, -.98, .13), bar(.72, -.86, -.34, .42, .085), bar(-.66, .20, -.08, .72, .19));
  const g = new THREE.ExtrudeGeometry(S, { depth: d / r, bevelEnabled: false, curveSegments: 2 }); g.scale(r, r, r); return g;
}
