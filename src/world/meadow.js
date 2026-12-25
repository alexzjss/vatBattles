// The training meadow: a green field at night under a full moon, white plumes of pampas grass, one great rock and a leaning post.
// The middle is kept short and sparse so that the fight reads; the tall grass stands outside the ring.
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Wild, cyl, ball, box, THREE, V, rng, TAU, G, NOISE, prep } from './hunts/wild.js';

const flat = g => g.index ? g.toNonIndexed() : g;
export class Meadow extends Wild {
  make(scene) {
    this.R = 14; this.camR = 16; this.dust = '#7a8a80'; const R = rng(83), put = (...g) => this.put(...g);
    this.floor('#34503c', 9);
    for (let i = 0; i < 130; i++) { const a = R() * TAU, d = R() * 24; this.patch(['#38563f', '#304a38', '#3e5c44'][i % 3], Math.sin(a) * d, Math.cos(a) * d, .5 + R() * 1.8, .3 + R() * .9, 9, .004 + i * 1e-5, R() * 6, 10); }
    // blades, plumes: one stem, one leaning head, made once and copied
    const blade = flat(new THREE.ConeGeometry(.016, 1, 3).translate(0, .5, 0)), head = mergeGeometries([flat(new THREE.ConeGeometry(.030, .30, 5).translate(0, .17, 0)), ...[0, 1, 2, 3, 4, 5].map(i => flat(new THREE.ConeGeometry(.012, .20 - i * .012, 3).translate(0, .10 - i * .006, 0).rotateZ((i % 2 ? 1 : -1) * (.30 + i * .03)).rotateY(i * 2.1).translate(0, .02 + i * .036, 0)))]);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
    const copy = (g, col, x, y, z, rx, ry, rz, sx, sy, sz) => prep(g.clone().applyMatrix4(M.compose(V(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), V(sx, sy, sz))), col, 9);
    const tuft = (x, z, h, n, plumes) => {
      for (let k = 0; k < n; k++) put(copy(blade, k % 3 ? '#4a7250' : '#6a9066', x + (R() - .5) * .3, 0, z + (R() - .5) * .3, (R() - .5) * .9, R() * TAU, (R() - .5) * .5, 1, h * (.4 + R() * .5), 1));
      for (let k = 0; k < plumes; k++) {
        const px = x + (R() - .5) * .34, pz = z + (R() - .5) * .34, rx = .12 + R() * .28, ry = -.9 + (R() - .5) * .7 /* the wind lays them all one way */, len = h * (.75 + R() * .45);
        put(copy(blade, '#a8b89a', px, 0, pz, rx, ry, 0, .6, len, .6)); const d = V(0, 1, 0).applyEuler(E.set(rx, ry, 0, 'YXZ')).multiplyScalar(len);
        put(copy(head, k % 4 ? '#f4faf2' : '#d6e4d2', px + d.x, d.y - .04, pz + d.z, rx + .45, ry, 0, 1.6, (.7 + R() * .6) * Math.min(1.5, .7 + h), 1.6));
      }
    };
    // inside the ring: short grass and a few small white heads
    for (let i = 0; i < 340; i++) { const a = R() * TAU, d = 2 + Math.sqrt(R()) * 11.5; tuft(Math.sin(a) * d, Math.cos(a) * d, .12 + R() * .12, 5, 0); }
    for (let i = 0; i < 170; i++) { const a = R() * TAU, d = 4.5 + Math.sqrt(R()) * 9.5; tuft(Math.sin(a) * d, Math.cos(a) * d, .26 + R() * .18, 3, 3); }
    // the edge of the ring and beyond: the tall white grass, in drifts
    for (let i = 0; i < 520; i++) { const a = R() * TAU, d = 14.3 + Math.pow(R(), 1.3) * 15; tuft(Math.sin(a) * d, Math.cos(a) * d, .70 + R() * .85, 5, 3 + (R() * 4 | 0)); }
    for (let i = 0; i < 620; i++) { const a = R() * TAU, d = 29 + R() * 17, x = Math.sin(a) * d, z = Math.cos(a) * d; for (let k = 0; k < 3; k++) put(copy(head, '#7d918a', x + (R() - .5) * 1.4, .25 + R() * .5, z + (R() - .5) * 1.4, .4, -.9, 0, 3, 1.6, 3)); }
    // the rock he sits on between bouts
    this.rocks(R, 1, '#4a5258', () => [-9.5, .75, -11.5, 3.3, .7]); this.rocks(R, 6, '#3c444a', () => { const a = R() * TAU; return [-9.5 + Math.sin(a) * 2.2, .15, -11.5 + Math.cos(a) * 1.6, .5 + R() * .7]; });
    // the post, leaning, with its cross piece and old cord
    { const x = 9.2, z = -10.5; put(cyl('#3a2c20', .17, .13, 3.1, x, -.05, z, 0, 8, 0, .2), box(.95, .14, .14, x - .55, 2.62, z, '#3a2c20', 0, 0, .2), cyl('#c8c0a8', .175, .175, .14, x - .36, 1.72, z, 2, 10, 0, .2), ball('#2a2018', .16, x - .62, 3.05, z)); }
    // low hills and dark trees on the horizon
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + R() * .2, d = 48 + R() * 6; put(ball('#16262a', 5 + R() * 4, Math.sin(a) * d, -2.8, Math.cos(a) * d, 25, 1.5, .55, 1, 12)); }
    this.flush();
    const air = { sun: [.92, 1.08, 1.22], shade: [.38, .50, .60], deep: [.22, .30, .42], rim: [1.1, 1.3, 1.55], fog: [.11, .17, .21], far: [20, 72, .78], top: [.03, .05, .09], low: [.12, .19, .22], cloud: [.26, .34, .42], cover: .5 };
    this.sky([air]); this.moonSky(scene);
  }
  /** the night itself: the Wild sky is traded for one with a great moon low over the far end of the field and heavy cloud crossing it */
  moonSky(scene) {
    const old = scene.children.find(o => o.renderOrder === -10); old.material = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTime: G.uTime }, vertexShader: old.material.vertexShader,
      fragmentShader: `varying vec3 d;uniform float uTime;${NOISE}
      void main(){ vec3 n=normalize(d);float y=max(n.y,0.);vec3 e=normalize(vec3(.17,.135,-1.));float r=distance(n,e);
        vec3 col=mix(vec3(.10,.17,.20),vec3(.015,.026,.055),smoothstep(0.,.5,y));
        col+=vec3(.22,.34,.40)*exp(-r*4.2)+vec3(.30,.42,.46)*exp(-r*13.);
        col=mix(col,vec3(.90,.97,.95)*(.86+.14*step(.5,fbm(n.xy*26.))),smoothstep(.115,.111,r));
        vec2 q=vec2(atan(n.x,-n.z)*1.6,y*6.5);float m=fbm(q+vec2(uTime*.012,0.))*.65+fbm(q*2.7-vec2(uTime*.018,0.))*.35;float c=smoothstep(.50,.72,m)*smoothstep(.02,.16,y)*(.15+.85*smoothstep(.12,.34,r));
        col=mix(col,mix(vec3(.035,.055,.085),vec3(.34,.46,.52),exp(-r*4.5)),c*.86);
        gl_FragColor=vec4(col,1.);}` });
  }
}
