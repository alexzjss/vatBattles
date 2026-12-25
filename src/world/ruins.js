// Loose ruins around the ring. A boss thrown against one goes through it.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { celEnv } from '../render/cel.js'; import { box } from './arena.js'; import { V, rng, TAU, wrap } from '../core/math.js';
const TINT = { courtyard: ['#a08f80', '#756a70', '#c4b197'], bunker: ['#75654e', '#5c4c3a', '#877760'], babel: ['#cdb48c', '#9c8464', '#e6d3ac'], spire: ['#8088a0', '#565d76', '#a3abc0'], keep: ['#6f778e', '#4a5168', '#8f99b0'], bridge: ['#7a8298', '#525a72', '#98a2b8'], hall: ['#7d84a0', '#50566f', '#a0a8be'] };
const N = 10;
function pillar(R, [A, D, L]) { const g = [], h = 1.6 + R() * 1.7, w = .8 + R() * .25; g.push(box(w + .5, .35, w + .5, 0, .17, 0, D)); let y = .35; while (y < h) { const q = .42 + R() * .2; g.push(box(w * (.94 + R() * .1), q, w * (.94 + R() * .1), (R() - .5) * .05, y + q / 2, (R() - .5) * .05, R() < .3 ? L : A, 0, (R() - .5) * .12)); y += q; } g.push(box(w * .7, .34, w * .8, .08, y + .1, 0, L, 0, .4, .22)); return g; }
function wall(R, [A, D, L]) { const g = [], n = 4; for (let i = 0; i < n; i++) { const h = .8 + R() * 1.7; for (let y = 0; y < h; y += .5) g.push(box(.66, .47, .6, (i - 1.5) * .67 + (R() - .5) * .04, y + .25, (R() - .5) * .06, R() < .25 ? L : R() < .3 ? D : A)); } return g; }
export class Ruins {
  constructor(scene, radius) { this.scene = scene; this.r = radius + .45; this.sets = {}; }
  use(name, r = this.r, h = 1) { for (const k in this.sets) this.sets[k].forEach(p => { p.m.visible = false; }); if (!r) { this.list = []; return; } if (!this.sets[name]) { const R = rng(name.length * 7 + 3), mat = celEnv(), T = TINT[name] || TINT.courtyard; this.sets[name] = Array.from({ length: N }, (_, i) => { const a = i / N * TAU + .31 + (R() - .5) * .2, m = new THREE.Mesh(mergeGeometries(i % 3 === 1 ? wall(R, T) : pillar(R, T)), mat); m.layers.enable(1); m.position.set(Math.sin(a) * r, 0, Math.cos(a) * r); m.rotation.y = a; m.scale.y = h; this.scene.add(m); return { m, a, up: true }; }); } this.list = this.sets[name]; this.reset(); }
  reset() { this.list?.forEach(p => { p.up = true; p.m.visible = true; }); }
  near(a, w) { let b = null, q = w; for (const p of this.list || []) { const d = Math.abs(wrap(p.a - a)); if (p.up && d < q) { q = d; b = p; } } return b; }
  /** nudge a throw toward the ruin closest to its line */
  aim(from, dir) { let b = null, q = .82; for (const p of this.list || []) { if (!p.up) continue; const d = V(p.m.position.x - from.x, 0, p.m.position.z - from.z).normalize(), k = d.dot(dir); if (k > q) { q = k; b = d; } } return b; }
  smash(pos, f) { const p = this.near(Math.atan2(pos.x, pos.z), .2); if (!p) return false; p.up = false; p.m.visible = false; this.dirty = true; const c = p.m.position; for (let i = 0; i < 4; i++) f.chunks(c.clone().setY(.4 + i * .5), 12, 9, i % 2 ? '#8f8076' : '#6b5e57'); f.puff(c.clone().setY(1), '#c9bdb4', 14, 2, 4, .7, 1.1); return true; }
}
