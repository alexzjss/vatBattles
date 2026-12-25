// Mona's spectral glow: a few soft wisps of pale blue light that turn slowly round her and rise, thin and translucent; nothing solid and no ink line.
//   const a = new Aura(scene).on(fig); a.step(dt); a.k = 0..1 strength; a.dispose()
import * as THREE from 'three';
import { V, rng, lerp } from '../../core/math.js'; import { LIT_ADD } from '../../render/cel.js';

const soft = (() => { let t; return () => { if (t) return t; const n = 64, d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot(x - 31.5, y - 31.5) / 31.5, a = Math.max(0, 1 - r) ** 2.2; d.set([255, 255, 255, a * 255], (y * n + x) * 4); } t = new THREE.DataTexture(d, n, n); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }; })();

export class Aura {
  constructor(scene, { n = 22, color = '#5ab4ff', seed = 9, radius = .42 } = {}) {
    const R = rng(seed); this.k = 1; this.t = 0; this.radius = radius; this.group = new THREE.Group(); scene.add(this.group); this.a = V(); this.fig = null;
    this.mat = new THREE.SpriteMaterial({ map: soft(), color: new THREE.Color(color), transparent: true, depthWrite: false, opacity: .2, ...LIT_ADD });
    this.wisps = Array.from({ length: n }, (_, i) => { const tail = Array.from({ length: 16 }, () => { const s = new THREE.Sprite(this.mat); this.group.add(s); return s; }); return { tail, a: R() * 6.283, h: R(), r: .7 + R() * .6, w: (.25 + R() * .35) * (i % 3 ? 1 : -1), v: .05 + R() * .08, s: i % 9 === 0 ? .075 : .018 + R() * .018 }; });
  }
  on(fig) { this.fig = fig; this.group.visible = true; return this; }
  off() { this.fig = null; this.group.visible = false; }
  step(dt) {
    const fig = this.fig; if (!fig) return; this.group.visible = fig.group.visible; this.t += dt; const p = fig.rig.pos, sc = fig.rig.scale;
    for (const w of this.wisps) { const h = (w.h + this.t * w.v) % 1, fade = Math.min(1, h * 6, (1 - h) * 3) * this.k;
      w.tail.forEach((s, j) => { const a = w.a + (this.t - j * .028) * w.w * 2, r = this.radius * w.r * lerp(1.05, .6, h) * sc; s.position.set(p.x + Math.sin(a) * r, p.y + (.05 + Math.max(0, h - j * .0035) * 1.75) * sc, p.z + Math.cos(a) * r * .8); const k = w.s * (1 - j * .056) * fade * sc * 2; s.scale.set(k, k * 1.25, 1); }); }
  }
  dispose() { this.group.removeFromParent(); this.mat.dispose(); }
}
