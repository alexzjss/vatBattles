// The base body: the hero with nothing on but plain compression shorts. The same skin, joints, proportions and hands his clothes were cut on.
// Hair, face and weapons are not copied: the game takes them from model.glb.
import { builder, clear, nearest, fighterBody, part, write, THREE } from './lib.mjs';

/** the head and hands of the body, scalp painted as in kit/tailor.js skull() */
export function skin(b, H, f, name = 'skin') {
  const { A, look } = H, hk = A.fm.k / 1.13, m = f ? H.body.clip(f) : H.body;
  b.mesh(m, { color: look.skin, mat: 1, colorFn: (x, y, z, c) => y > A.ny && (y - 1.461) / hk > .199 - Math.max(0, -z - .02) * .55 && z < .06 ? c.set(look.scalp) : c });
}
/** the feet: the base body stops at the ankle, its shoe last stands in, rounded into a bare foot */
export function feet(b, H, color, mat = 1, grow = .001) { b.mesh(H.shoes.clip((x, y) => .135 - y).push(() => grow), { color, mat }); }

/** marks printed on the finished model that belong to the man and not to his clothes (Mikhail's scars) */
async function scars(H, hex = '#c8745a') {
  const D = await fighterBody(H.id), c = new THREE.Color(hex), q = part(D, i => Math.abs(D.M[i] - 1) < .5 && Math.abs(D.C[i][0] - c.r) + Math.abs(D.C[i][1] - c.g) + Math.abs(D.C[i][2] - c.b) < .01);
  if (!q.src.length) return [];
  const pick = (a, w, T = Float32Array) => T.from(q.src.flatMap(i => a[i].slice(0, w)));
  return [{ name: 'scars', P: Float32Array.from(q.P), N: pick(D.N, 3), S: pick(D.S, 3), C: pick(D.C, 3), M: pick(D.M.map(x => [x]), 1, Uint8Array), F: new Float32Array(q.src.length * 4), si: pick(D.J, 4, Uint8Array), sw: pick(D.W, 4), I: Uint32Array.from(q.I) }];
}

export async function base(H) {
  const b = builder(), near = nearest(H.body);
  // no skin is left under the shorts but a finger's width at each hem, so a bent hip can never push it through
  skin(b, H, (x, y) => Math.max(.718 - y, y - 1.018, Math.abs(x) - .295)); feet(b, H, H.look.skin);
  // compression shorts, waist to mid thigh: relaxed until they are one smooth surface
  const s = builder(), band = (y0, y1) => H.body.clip((x, y) => Math.min(y - y0, y1 - y, .30 - Math.abs(x)));
  const shorts = clear(band(.70, 1.035)._relax(18).push(() => .004), near, .0045);
  s.mesh(shorts, { color: '#2b2e3a', th: .002, mat: 0 });
  s.mesh(clear(band(1.008, 1.040)._relax(18).push(() => .007), near, .0075), { color: '#3c4052', th: .002, mat: 0 });
  await write(H, 'base', { body: b, shorts: s }, await scars(H));
}
