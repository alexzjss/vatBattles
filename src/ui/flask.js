// The healing flask of the HUD: a small 3D bottle (round glass belly, bronze collar and foot, cork), photographed once for every level the
// liquid can stand at and kept as pictures, so nothing 3D runs while the game is played.
import * as THREE from 'three';

const W = 132, H = 176, cache = {};
/* half profile of the glass, from the bottom up: [radius, height] */
const GLASS = [[0, 0], [.46, .0], [.60, .06], [.80, .28], [.86, .56], [.82, .84], [.66, 1.10], [.40, 1.30], [.27, 1.42], [.25, 1.80], [.33, 1.86], [.33, 1.94], [.24, 1.96]];
const radiusAt = y => { for (let i = 1; i < GLASS.length; i++) { const [r0, y0] = GLASS[i - 1], [r1, y1] = GLASS[i]; if (y <= y1 && y1 > y0) return r0 + (r1 - r0) * Math.max(0, (y - y0) / (y1 - y0)); } return 0; };
const lathe = (pts, s = 1) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r * s, y)), 40);

/* glass: clear in front, pale where it turns away, with two hard glints */
const glass = lit => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { uTint: { value: new THREE.Color(lit ? '#ffd9d2' : '#aeb4ba') } },
  vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader: 'uniform vec3 uTint;varying vec3 n,v;void main(){vec3 N=normalize(n),V=normalize(v);float f=pow(1.-abs(dot(N,V)),2.2);float g=pow(max(dot(N,normalize(vec3(-.55,.45,.7))),0.),60.)+.55*pow(max(dot(N,normalize(vec3(.8,.1,.55))),0.),90.);gl_FragColor=vec4(mix(uTint,vec3(1.),g),clamp(.10+f*.85+g,0.,1.));\n#include <colorspace_fragment>\n}'
});

function paint(n) {
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H, false); r.localClippingEnabled = true;
  const cam = new THREE.PerspectiveCamera(22, W / H, .1, 30); cam.position.set(0, 2.5, 6.9); cam.lookAt(0, 1.08, 0);
  const bronze = new THREE.MeshStandardMaterial({ color: '#b98a45', metalness: .75, roughness: .34 }), cork = new THREE.MeshStandardMaterial({ color: '#8a5f3a', roughness: .9 });
  const out = Array.from({ length: n + 1 }, (_, k) => {
    const sc = new THREE.Scene(), add = (g, m, y = 0) => { const o = new THREE.Mesh(g, m); o.position.y = y; sc.add(o); return o; }, lit = k > 0;
    sc.add(new THREE.HemisphereLight('#dfe8ff', '#2a1a12', 1.5)); const sun = new THREE.DirectionalLight('#fff1d8', 2.6); sun.position.set(-3, 4, 4); sc.add(sun); const back = new THREE.DirectionalLight('#9fc4ff', 2); back.position.set(3, 2, -3); sc.add(back);
    if (lit) {
      const top = .07 + 1.29 * k / n, cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), top);
      add(lathe(GLASS, .91), new THREE.MeshStandardMaterial({ color: '#d8142c', emissive: '#8c0716', roughness: .25, side: THREE.DoubleSide, clippingPlanes: [cut] }), .02);
      const face = add(new THREE.CircleGeometry(radiusAt(top) * .91, 40), new THREE.MeshBasicMaterial({ color: '#ff6a62' }), top); face.rotation.x = -Math.PI / 2;
      for (const [x, y, z, s] of [[-.2, .22, .55, .06], [.26, .4, .5, .04], [.04, .62, .6, .03]]) if (y < top - .1) { const b = add(new THREE.SphereGeometry(s, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffb2a8' }), y); b.position.x = x; b.position.z = z; }
    }
    add(lathe(GLASS), glass(lit));
    add(new THREE.CylinderGeometry(.52, .62, .12, 40), bronze, .0);
    for (const [y, rr, t] of [[1.42, .29, .055], [1.86, .34, .045]]) add(new THREE.TorusGeometry(rr, t, 10, 40), bronze, y).rotation.x = Math.PI / 2;
    add(new THREE.CylinderGeometry(.25, .2, .3, 24), cork, 2.07);
    r.render(sc, cam); const url = r.domElement.toDataURL(); sc.traverse(o => { o.geometry?.dispose(); if (o.material && o.material !== bronze && o.material !== cork) o.material.dispose(); }); return url;
  });
  bronze.dispose(); cork.dispose(); r.dispose(); r.forceContextLoss(); return out;
}
/** the picture of a flask holding k of its n doses */
export const flaskImg = (k, n) => (cache[n] ||= paint(n))[Math.max(0, Math.min(n, k))];
