// Tools shared by the great places (academy.js, forgemount.js, giza.js, deep.js): walls with doors in them, gabled roofs, melted metal. A Work gathers what is built and hands it over in two lists:
// `main`, seen from afar, and `fine`, what is only looked for from near by. Everything is given round the middle of the place, with y as the height over the sea.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { M4, box, bit, cyl, cone, arch, turn } from '../kit.js'; import { prep, G, NOISE } from '../../render/cel.js'; import { fires } from './regions.js';
const { hypot } = Math;
export class Work {
  /** first: false when the place was built before, so that nothing is made solid or lit twice */
  constructor(p, track, first) { this.p = p; this.T = track; this.first = first; this.main = []; this.fine = []; this.extra = []; this.to = this.main; }
  add(list, x = 0, y = 0, z = 0, ry = 0, s = 1) { for (const g of turn(list, x + this.p.x, z + this.p.z, ry, y, s)) this.to.push(g); return this; }
  /** what is put in `f` is only drawn from near by */
  near(f) { const was = this.to; this.to = this.fine; f(); this.to = was; return this; }
  wall(x, z, hw, hd, top, ry = 0) { if (this.first) this.T.solid('land', { x: this.p.x + x, z: this.p.z + z, hw, hd, c: Math.cos(ry), s: Math.sin(ry), top }); return this; }
  post(x, z, r, top) { if (this.first) this.T.solid('land', { x: this.p.x + x, z: this.p.z + z, r, top }); return this; }
  fire(x, y, z, s = .5, c = 'fire') { if (this.first) fires.push({ x: this.p.x + x, z: this.p.z + z, y, s, c, near: 230 }); return this; }
}
export const merge = list => mergeGeometries(list);
/** a wall along x (or along z when `side`) at `at`, from a to b, y to y + H. open: doors [where, width, height]; windows: { every, w, h, y, lit(), glass } between them; o.ribs: buttresses, outwards to `ribs` */
export function wall(W, side, at, a, b, y, H, o = {}) {
  const t = o.t || .6, c = o.c || '#85807c', trim = o.trim || '#a8a29c', open = (o.open || []).slice().sort((p, q) => p[0] - q[0]), put = (list, u, v = 0) => side ? W.add(list, at + v, y, u, Math.PI / 2) : W.add(list, u, y, at + v);
  let from = a; const run = (p, q) => { if (q - p < .05) return; put([box(q - p, H + (o.deep || 0), t * 2, 0, (H - (o.deep || 0)) / 2, 0, c, 0)], (p + q) / 2); side ? W.wall(at, (p + q) / 2, t, (q - p) / 2, y + H) : W.wall((p + q) / 2, at, (q - p) / 2, t, y + H); };
  for (const [u, w, h] of open) { run(from, u - w / 2); from = u + w / 2; if (H > h) put([box(w, H - h, t * 2, 0, (H + h) / 2, 0, c, 0)], u); put([arch(w - .5, h - w / 2, t * 2 + .5, 0, 0, 0, 0, trim, 0, .55)], u); } run(from, b);
  put([box(b - a + t * 2, .5, t * 2 + .5, 0, H, 0, trim, 0), box(b - a + t * 2, .35, t * 2 + .3, 0, H * .62, 0, trim, 0)], (a + b) / 2); if (o.base !== false) { let f = a; for (const [u, w] of [...open, [b, 0]]) { if (u - w / 2 - f > .2) put([box(u - w / 2 - f, .9, t * 2 + .35, 0, .45, 0, '#595653', 0)], (f + u - w / 2) / 2); f = u + w / 2; } }
  const N = o.win; if (N) { const n = Math.floor((b - a) / N.every); for (let i = 0; i < n; i++) { const u = a + (i + .5) * (b - a) / n; if (open.some(([p, w]) => Math.abs(p - u) < w / 2 + N.w)) continue; put(pane(N.w, N.h, t, N.lit ? N.lit() : 0, N.glass), u); if (N.y) for (const g of W.to.slice(-pane.n)) g.translate(0, N.y, 0);
    if (o.ribs && i < n - 1) { const q = a + (i + 1) * (b - a) / n; if (!open.some(([p, w]) => Math.abs(p - q) < w / 2 + .8)) put([box(.9, H * .8, 1.2, 0, H * .4, 0, '#726d69', 0), box(.7, H * .24, .8, 0, H * .9, -.2 * Math.sign(o.ribs), '#726d69', 0), cone(.5, 2, 0, H + .2, 0, trim, 0, 4)], q, o.ribs * (t + .5)); } } }
}
/** a tall window with a round head, seen from both sides of a wall 2t thick; it stands on y 0 */
export function pane(w, h, t, lit, glass = '#dc9c4e') { const g = [], c = lit ? glass : '#1c2030', m = lit ? 7 : 2; g.push(box(w, h, t * 2 + .06, 0, h / 2, 0, c, m), bit(new THREE.CylinderGeometry(w / 2, w / 2, t * 2 + .06, 14).rotateX(Math.PI / 2), c, m, 0, h, 0), arch(w, h, t * 2 + .28, 0, 0, 0, 0, '#a8a29c', 0, .22), box(.1, h + w * .45, t * 2 + .16, 0, (h + w * .45) / 2, 0, '#2a2638', 2), box(w, .1, t * 2 + .16, 0, h * .5, 0, '#2a2638', 2), box(w, .1, t * 2 + .16, 0, h, 0, '#2a2638', 2), box(w + .7, .22, t * 2 + .6, 0, -.1, 0, '#a8a29c', 0)); pane.n = g.length; return g; }
/** a gabled roof over [x0, z0, x1, z1] from y up, its ridge along x (or z when `side`); its under side is the ceiling, with trusses every `beams` metres */
export function gable(W, x0, z0, x1, z1, y, rise, side, o = {}) {
  const L = side ? z1 - z0 : x1 - x0, w = side ? x1 - x0 : z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, l = hypot(w / 2 + .9, rise * (1 + 1.8 / w)), a = Math.atan2(rise, w / 2), c = o.c || '#39414e', g = [];
  for (const s of [-1, 1]) g.push(box(L + 1.6, .45, l, 0, rise / 2 - .1, s * (w / 4 + .22), c, 2, 0, 0, s * a)); g.push(box(L + 1.8, .5, .8, 0, rise + .2, 0, '#2a303a', 2));
  const S = new THREE.Shape(); S.moveTo(-w / 2, 0); S.lineTo(w / 2, 0); S.lineTo(0, rise - .2); S.closePath(); for (const s of [-1, 1]) g.push(bit(new THREE.ExtrudeGeometry(S, { depth: .9, bevelEnabled: false }).translate(0, 0, -.45), o.wall || '#85807c', 0, s * (L / 2 + .1), 0, 0, Math.PI / 2), bit(new THREE.OctahedronGeometry(.6), '#c9a250', 4, s * (L / 2 + .6), rise + 1.2, 0));
  W.add(g, cx, y, cz, side ? Math.PI / 2 : 0);
  if (o.beams) W.near(() => { const n = Math.max(1, Math.round(L / o.beams)), b = []; for (let i = 0; i <= n; i++) { const u = -L / 2 + i / n * L * .96 + L * .02; b.push(box(.5, .55, w - .4, u, .1, 0, '#4a3830', 2), box(.36, rise * .9, .36, u, rise * .45, 0, '#4a3830', 2)); for (const s of [-1, 1]) b.push(box(.34, .34, l * .42, u, rise * .3, s * w * .13, '#4a3830', 2, 0, 0, s * -a * .55)); } W.add(b, cx, y, cz, side ? Math.PI / 2 : 0); });
}
/** a round tower roof with its ball of old gold */
export const spire = (y, r, h, c = '#39414e') => [cone(r * 1.26, h, 0, y, 0, c, 2, 14), cone(r * 1.4, h * .1, 0, y - .1, 0, '#2a303a', 2, 14), cyl(.08, .03, h * .2, 0, y + h * .96, 0, '#c9a250', 4, 5), bit(new THREE.SphereGeometry(.24, 8, 6), '#c9a250', 4, 0, y + h * 1.17, 0)];
/** rock that has melted: a crust that drifts and splits over the light under it. It carries the photograph of rock itself (enrich) */
export function melt(geo, flow = [0, .25]) {
  return new THREE.Mesh(geo, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTime: G.uTime, uFogCol: G.uFogCol, f: { value: new THREE.Vector2(...flow) } }, vertexShader: 'varying vec3 w;varying vec2 q;uniform vec2 f;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;q=abs(normal.y)>.5?position.xz:vec2(position.x+position.z,position.y);gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;varying vec2 q;uniform vec2 f;uniform float uTime;uniform vec3 uFogCol;${NOISE}void main(){vec2 p=q*.42+f*uTime;float n=fbm(p+fbm(p*.7-uTime*.03)*1.6),c=abs(fbm(p*1.7+3.)-.47),k=smoothstep(.10,.0,c)*.9+smoothstep(.52,.74,n);vec3 a=mix(vec3(.11,.045,.035),vec3(.62,.13,.03),smoothstep(.05,.5,k));a=mix(a,vec3(1.5,.56,.13),smoothstep(.45,.95,k));a=mix(a,uFogCol,smoothstep(160.,700.,length(w-cameraPosition))*.6);gl_FragColor=vec4(a,1.);}` }));
}
export { M4, prep };
