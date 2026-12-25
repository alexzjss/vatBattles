// I10, the Kazerehai after Mikhail's trial: the same sword (the Retalhadora of characters/props.js, not a second model), its blade gone black-green.
// Kumoze is the name of the strikes, not of another sword. kazerehaiProp() has the shape of a PROPS entry, for whoever registers it later.
import * as THREE from 'three'; import { prop } from '../props.js'; import { Peca } from './kit.js';

// colour of the Retalhadora -> [colour, material]
const COR = { '#9aa3ac': ['#0c3020', 4], '#d9fff8': ['#2e5c46', 4], '#7fe6da': ['#1f7a50', 7], '#d8b25a': ['#a88a45', 4], '#8a6a2e': ['#5f4a22', 4] };
let made;
export function kazerehaiProp() {
  if (made) return made;
  const base = prop('retalhadora'), geo = base.geo.clone(), C = geo.attributes.aColor, M = geo.attributes.aMat, P = geo.attributes.position;
  const table = Object.entries(COR).map(([k, [c, m]]) => [new THREE.Color(k), new THREE.Color(c), m]), c = new THREE.Color();
  for (let i = 0; i < C.count; i++) {
    c.fromBufferAttribute(C, i); const hit = table.find(([a]) => Math.abs(a.r - c.r) + Math.abs(a.g - c.g) + Math.abs(a.b - c.b) < .004); if (!hit) continue;
    const eye = M.getX(i) === 7 && P.getY(i) < .09 && hit[2] === 7; // the dragon's eyes stay lit
    const col = eye ? c.set('#8dffc0') : hit[1]; C.setXYZ(i, col.r, col.g, col.b); M.setX(i, eye ? 7 : hit[2]);
  }
  return made = { w: base.w, hold: base.hold, geo };
}
export function kazerehai() { const p = kazerehaiProp(); return new Peca(p.geo, { w: p.w, hold: p.hold }); }
