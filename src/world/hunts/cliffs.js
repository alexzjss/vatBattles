// The cliffs of Illinois: a shelf of pale stone over a wide river, a rock wall with the old painting on it, a watchtower of timber and two iron rods that call the lightning.
import { Wild, piece, cyl, ball, cone, bar, box, THREE, V, rng, TAU, ADD } from './wild.js'; import { water } from './hudson.js'; import { pine } from './camp.js';
export const RODS = [V(-4.4, 0, -7.2), V(4.4, 0, -7.2)], GUN = V(0, 0, 9.4), TOWER = V(-13.2, 0, -3.4), ART = V(14.4, 0, 1.0);
/** the painting on the rock, as somebody long ago saw it */
function painting() {
  const cv = document.createElement('canvas'); cv.width = 768; cv.height = 512; const g = cv.getContext('2d'); g.fillStyle = '#b9a182'; g.fillRect(0, 0, 768, 512); const R = rng(9); for (let i = 0; i < 2600; i++) { g.fillStyle = R() < .5 ? 'rgba(90,70,50,.14)' : 'rgba(230,214,190,.2)'; g.fillRect(R() * 768, R() * 512, 2 + R() * 7, 2 + R() * 5); }
  const line = (w, c, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); }, red = '#8a2a1c', dark = '#2e2018', ochre = '#b9842a';
  line(38, red, 200, 250, 300, 285, 420, 270, 500, 230); for (let i = 0; i < 9; i++) line(5, dark, 220 + i * 30, 272, 240 + i * 30, 250); line(14, ochre, 200, 250, 100, 300, 130, 410, 330, 440, 560, 400, 650, 300, 590, 220, 660, 130); line(12, dark, 640, 140, 690, 120, 668, 168);
  g.fillStyle = '#d8b892'; g.beginPath(); g.arc(528, 190, 52, 0, 7); g.fill(); line(8, dark, 505, 178, 520, 180); line(8, dark, 545, 180, 562, 176); line(7, red, 510, 214, 552, 214); line(6, dark, 528, 186, 528, 200); for (const s of [-1, 1]) { line(12, dark, 528 + s * 30, 144, 528 + s * 62, 90, 528 + s * 100, 46); line(8, dark, 528 + s * 56, 100, 528 + s * 104, 96); line(8, dark, 528 + s * 80, 68, 528 + s * 66, 26); }
  line(12, red, 320, 270, 230, 110, 150, 150, 220, 170, 170, 210, 260, 215); line(12, red, 410, 272, 340, 90, 300, 140, 355, 150, 320, 200, 385, 205);
  // the lesson: two bolts, and one shot through both
  for (const x of [120, 210]) line(9, ochre, x, 330, x + 26, 370, x - 6, 390, x + 20, 470); line(6, dark, 40, 420, 420, 372); line(6, dark, 420, 372, 396, 362); line(6, dark, 420, 372, 400, 388);
  const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return t;
}
export class Cliffs extends Wild {
  make(scene) {
    this.R = 14; this.camR = 17.5; this.dust = '#c0ac8c'; const R = rng(55), put = (...g) => this.put(...g), STONE = '#a8977c', DARK = '#6e6250', WOOD = '#7a5636';
    // the shelf, broken off to the north where the river is far below
    this.put(piece(new THREE.CircleGeometry(48, 48, Math.PI * .18, Math.PI * 1.64), '#8a7e62', 2, 0, -.012, 3, 0, -Math.PI / 2, Math.PI / 2), box(34, .2, 9, 0, -.12, -8, '#8a7e62', 2)); for (let i = 0; i < 80; i++) { const a = R() * TAU, d = R() * 13; this.patch(R() < .5 ? '#7a7056' : '#9a8c6c', Math.sin(a) * d, Math.cos(a) * d, .4 + R() * 1.2, .3 + R(), 2, .005 + i * 1e-5, R() * 6, 9); }
    this.rocks(R, 190, STONE, i => { const x = -30 + R() * 60; return [x, -1 - R() * 8, -12.6 - R() * 2.4 - Math.abs(x) * .05, 1.4 + R() * 2.4, 1.2]; }); this.rocks(R, 40, DARK, () => [-18 + R() * 36, .1, -12.4 - R() * .5, .25 + R() * .5]);
    this.rocks(R, 70, STONE, () => { const a = R() * TAU, d = 16 + R() * 6; if (Math.cos(a) < -.5) return null; return [Math.sin(a) * d, R() * .6, Math.cos(a) * d, .6 + R() * 1.8]; });
    for (let i = 0; i < 90; i++) { const a = R() * TAU, d = 20 + R() * 20, x = Math.sin(a) * d, z = Math.cos(a) * d; if (z < -9) continue; pine(put, x, z, 5 + R() * 7, i % 3 ? '#3c5c3a' : '#56703c'); }
    // the far bank
    this.rocks(R, 90, '#8c8272', () => [-70 + R() * 140, -6 + R() * 6, -62 - R() * 14, 4 + R() * 8, 1.3]); for (let i = 0; i < 70; i++) pine(put, -70 + R() * 140, -58 - R() * 8, 4 + R() * 5, '#3a5440');
    // the painted rock, east
    { const { x, z } = ART; put(box(1.8, 6.4, 8.4, x + 1.4, 3.2, z, STONE, 1)); this.rocks(R, 46, STONE, i => [x + 1.5 + R() * 1.6, i < 14 ? 6.2 + R() : R() * 5.5, z + (i % 2 ? 1 : -1) * (4 + R() * 1.6), 1 + R() * 1.4, 1.1]); }
    this.flush(); { const m = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.8), new THREE.ShaderMaterial({ userData: { effect: 1 }, uniforms: { map: { value: painting() } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D map;varying vec2 v;void main(){vec3 c=texture2D(map,v).rgb;gl_FragColor=vec4(pow(c,vec3(1.3)),1.);}' })); m.position.set(ART.x + .45, 3.0, ART.z); m.rotation.y = -Math.PI / 2; scene.add(m); }
    water(scene, 0, -38, 150, 46, [.36, .62, .72], [.14, .32, .48], .35, -9);
    // the watchtower: whole, and what is left of it
    const { x: tx, z: tz } = TOWER; this.tower = this.grouped(() => { for (const [dx, dz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) this.put(bar(WOOD, [tx + dx, 0, tz + dz], [tx + dx * .72, 6.4, tz + dz * .72], .16, .13)); for (const y of [2.1, 4.3]) for (const s of [-1, 1]) this.put(box(2.3, .14, .14, tx, y, tz + s * 1.15, WOOD, 0), box(.14, .14, 2.3, tx + s * 1.15, y, tz, WOOD, 0), bar(WOOD, [tx - 1.2, y - 2, tz + s * 1.22], [tx + 1.1, y, tz + s * 1.12], .06)); this.put(box(2.6, .2, 2.6, tx, 6.5, tz, '#5e4028', 0), cone('#4a3426', 2.2, 1.5, tx, 8.0, tz, 0, 4)); for (const [dx, dz] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) this.put(cyl(WOOD, .09, .09, 1.5, tx + dx, 6.6, tz + dz, 0, 6)); for (const s of [-1, 1]) this.put(box(2.3, .6, .1, tx, 7.0, tz + s * 1.12, WOOD, 0)); });
    this.stump = this.grouped(() => { for (const [dx, dz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) this.put(bar(WOOD, [tx + dx, 0, tz + dz], [tx + dx * .9, 1 + R(), tz + dz * .9], .16, .15)); for (let i = 0; i < 16; i++) this.put(bar(i % 3 ? WOOD : '#5e4028', [tx + R() * 5 - 1.5, .15, tz + R() * 4 - 1], [tx + R() * 5 - 1.5, .2 + R() * .5, tz + R() * 4 - 1], .11, .09)); });
    // the two rods, and the long gun on its stand
    this.rods = RODS.map(p => { put(cyl('#4a4a54', .3, .22, .5, p.x, 0, p.z, 4, 8), cyl('#6a6a78', .08, .06, 4.2, p.x, .4, p.z, 4, 6), ball('#c9a24e', .2, p.x, 4.75, p.z, 4)); for (let i = 0; i < 3; i++) put(piece(new THREE.TorusGeometry(.2 - i * .04, .025, 5, 14), '#c9a24e', 4, p.x, 3.6 + i * .38, p.z, 0, Math.PI / 2)); return p; });
    { const { x, z } = GUN; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; put(bar(WOOD, [x + Math.sin(a) * .65, 0, z + Math.cos(a) * .65], [x, 1.0, z], .06, .05)); } put(bar('#2a2a32', [x, 1.1, z + .7], [x, 1.14, z - 1.5], .075, .05, 4, 8), box(.16, .24, .8, x, 1.03, z + .6, '#6a4428', 0, 0, 0, .18), box(.1, .14, .4, x, 1.24, z, '#c9a24e', 4)); }
    this.flush(); this.ruin(false);
    this.sky([{ sun: [1.15, 1.0, .80], shade: [.46, .42, .58], deep: [.30, .26, .42], rim: [1.6, 1.1, .6], fog: [.68, .62, .58], far: [28, 130, .6], top: [.22, .42, .72], low: [.98, .76, .54], cloud: [1.02, .88, .78], cover: .46 }, { sun: [.90, .72, .90], shade: [.36, .26, .46], deep: [.22, .14, .32], rim: [1.4, .7, 1.6], fog: [.26, .18, .32], far: [22, 100, .7], top: [.08, .06, .18], low: [.46, .24, .36], cloud: [.30, .18, .34], cover: .62 }]);
    this.clock = 0; this.every(dt => { this.clock += dt; scene.children.forEach(o => o.material?.uniforms?.v && (o.material.uniforms.uTime.value = this.clock)); });
  }
  ruin(on) { this.tower.visible = !on; this.stump.visible = on; this.shadowDirty = true; }
  resetTower() { this.tower && this.ruin(false); }
  /** nobody walks off the edge */
  fit(P) { if (P.pos.z < -11.2) P.pos.z = -11.2; }
}
