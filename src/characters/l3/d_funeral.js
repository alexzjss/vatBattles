// P05, the funeral parlour: four talking crows, each with one thing that tells him apart, and the ghost that burns there.
// Both are bodies built in code. Nothing here is registered in the game (docs/L3D.md).
import * as THREE from 'three';
import { Raven } from '../prologuebc/raven.js'; import { S } from '../hunts/creature.js';
import { G, LIT_ADD } from '../../render/cel.js'; import { V } from '../../core/math.js';

const BRASS = '#d0a84a', WHITE = '#f2f0ea', BONE = '#d8cfae';
/** which: 'monoculo' | 'sino' | 'pena' | 'bico'. The same bird as the raven of Prologue B, with its one mark */
export class ParlorCrow extends Raven {
  constructor(which = 'monoculo', size = 1) {
    super(size); this.which = which;
    if (which === 'monoculo') {
      const C = [.0445, .012, .030], p = a => [C[0], C[1] + Math.cos(a) * .019, C[2] + Math.sin(a) * .019];
      this.part([...Array.from({ length: 16 }, (_, i) => S.rod(BRASS, p(i / 16 * 6.283), p((i + 1) / 16 * 6.283), .0036)), ...Array.from({ length: 9 }, (_, i) => S.ball(BRASS, .0034, .046 - i * .0012, -.008 - i * .0095, .036 - i * .006 - .004 * Math.sin(i), 1, 1, 1, 4, 6))], this.head);
    }
    if (which === 'sino') {
      // a red ribbon round the neck and a brass bell at the breast
      this.part([...Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283, n = (i + 1) / 16 * 6.283; return S.rod('#b02030', [Math.sin(a) * .050, -.004 + .010 * Math.cos(a) * -1, Math.cos(a) * .050 + .016], [Math.sin(n) * .050, -.004 + .010 * Math.cos(n) * -1, Math.cos(n) * .050 + .016], .0075); }),
        S.cone(BRASS, [0, -.052, .078], [0, -.008, .070], .030), S.ball(BRASS, .019, 0, -.030, .074), S.ball('#2a2018', .0085, 0, -.056, .080)], this.neck);
    }
    if (which === 'pena') {
      // three white feathers: a crest on the crown and one long one in the tail
      this.part([[-.006, .060, -.020, .018], [.0, .085, -.055, .022], [.008, .062, -.080, .016]].flatMap(([x, y, z, w]) => [S.rod(WHITE, [x * .5, .040, .000], [x, y, z], w * .5, w * .12)]), this.head);
      this.part([S.rod(WHITE, [0, .012, 0], [.010, .000, -.215], .016, .004)], this.tail);
      this.part([S.rod(WHITE, [.02, .012, -.02], [.12, .002, -.17], .012, .003)], this.wings[0].w);
    }
    if (which === 'bico') {
      // the chipped beak: a pale splinter where the tip broke off
      this.part([S.rod(BONE, [0, .000, .072], [0, -.004, .100], .0165, .0125), S.cone(BONE, [-.006, .002, .098], [-.012, .016, .118], .0065), S.cone(BONE, [.006, -.006, .098], [.008, -.016, .108], .0055)], this.head);
    }
  }
}
export const CROWS = ['monoculo', 'sino', 'pena', 'bico'];

const VERT = `uniform float uTime,uAmp; varying vec3 vN,vW; varying float vY;
void main(){ vec3 p=position; float t=max(0.,-p.y)+max(0.,p.y-.16);
 p.x+=sin(uTime*3.1+p.y*11.)*uAmp*(.15+t*1.6); p.z+=cos(uTime*2.4+p.y*9.)*uAmp*(.10+t); p+=normal*sin(uTime*5.+p.y*23.+p.x*17.)*uAmp*.22;
 vY=position.y; vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
const FRAG = `uniform float uTime,uK; uniform vec3 uA,uB; varying vec3 vN,vW; varying float vY;
void main(){ float f=1.-abs(dot(normalize(vN),normalize(cameraPosition-vW))); float n=sin(vY*31.-uTime*5.+sin(vW.x*19.))*.5+.5;
 vec3 c=mix(uA,uB,smoothstep(.25,.95,f+n*.18)); float a=(.34+.62*pow(f,1.6)+.10*n)*uK*smoothstep(-.42,-.12,vY); gl_FragColor=vec4(c,a); }`;

/**
 * The ghost of the parlour: a small flame of a spirit, cold blue-green, with a round head, two hollow eyes, two stubby hands and a long
 * tail that never touches the floor. `lift` is its height, `reach(point)` stretches the hands towards somebody (it drags people about).
 */
export class ParlorGhost {
  constructor(size = 1) {
    this.group = new THREE.Group(); this.rig = { pos: V(), yaw: 0, world: (bone, out = V()) => out.set(0, bone === 'head' ? .10 : -.04, 0).applyMatrix4(this.body.matrixWorld) };
    const body = this.body = new THREE.Group(); body.scale.setScalar(size); this.group.add(body); this.lift = 1.15; this.t = 0; this.state = null; this.aim = null; this.gone = 0;
    const flame = (a, b, k = 1, amp = .016) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...LIT_ADD, uniforms: { uTime: G.uTime, uK: { value: k }, uAmp: { value: amp }, uA: { value: new THREE.Color(a) }, uB: { value: new THREE.Color(b) } } });
    // the outline of the flame: tail, belly, head and the tip that licks upwards, turned round one axis
    const lathe = (k, profile) => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r * k, y * (k > 1 ? 1.04 : 1))), 36);
    const P = [[.001, -.42], [.018, -.34], [.040, -.25], [.085, -.16], [.130, -.07], [.150, .02], [.146, .09], [.122, .15], [.085, .195], [.048, .235], [.026, .285], [.012, .34], [.001, .40]];
    this.mats = [flame('#0f6e68', '#7affd8', .80, .036), flame('#1a8a80', '#7ae8d0', .42, .030), flame('#04141a', '#0a2a30', 1, 0)];
    this.mats[2].blending = THREE.NormalBlending;
    const add = (g, m, o = 2) => { const mesh = new THREE.Mesh(g, m); mesh.renderOrder = o; mesh.frustumCulled = false; body.add(mesh); return mesh; };
    add(lathe(1, P), this.mats[0]); { const c = add(new THREE.SphereGeometry(.085, 24, 18), this.mats[1], 3); c.scale.set(.95, 1.15, .85); c.position.y = -.005; }
    // tongues of flame that lick up from the crown and the shoulders
    for (const [x, y, z, h, tilt] of [[0, .24, -.01, .24, 0], [.07, .17, -.02, .17, -.45], [-.075, .165, -.01, .15, .5], [.02, .15, -.09, .16, -.1]]) { const g = new THREE.ConeGeometry(.045, h, 14, 8, true), m = add(g, this.mats[0]); m.position.set(x, y + h * .3, z); m.rotation.z = tilt; }
    // a shell that only hides what is behind: the eyes do not show through the back of his head
    add(new THREE.SphereGeometry(.118, 20, 14), new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, side: THREE.DoubleSide }), 3.5).position.y = .03;
    for (const s of [1, -1]) { const e = add(new THREE.SphereGeometry(.033, 14, 10), this.mats[2], 4); e.scale.set(.85, 1.3, .5); e.position.set(s * .052, .055, .140); e.rotation.z = s * -.18; }
    { const m = add(new THREE.SphereGeometry(.016, 12, 8), this.mats[2], 4); m.scale.set(1, 1.3, .5); m.position.set(0, -.002, .151); }
    this.hands = [1, -1].map(s => { const g = new THREE.SphereGeometry(.042, 16, 12).scale(.8, .8, 1.25), h = add(g, this.mats[0], 3); h.userData.s = s; return h; });
    this.sparks = Array.from({ length: 7 }, (_, i) => { const m = add(new THREE.OctahedronGeometry(.012), this.mats[1], 3); m.userData.i = i; return m; });
  }
  reach(point) { this.aim = point ? point.clone() : null; }
  update(dt) {
    const t = this.t += dt; this.gone = this.state === 'dying' ? Math.min(1, this.gone + dt / 1.2) : 0; const k = 1 - this.gone, b = this.body, r = this.rig;
    b.position.copy(r.pos); b.position.y += this.lift + .06 * Math.sin(t * 1.9) + this.gone * .5; b.rotation.set(0, r.yaw, .08 * Math.sin(t * 1.1));
    this.mats[0].uniforms.uK.value = .75 * k; this.mats[1].uniforms.uK.value = .42 * k; this.group.visible = k > .02; b.updateMatrixWorld(true);
    const to = this.aim && b.worldToLocal(this.aim.clone());
    for (const h of this.hands) { const s = h.userData.s; h.position.set(s * (.175 + .012 * Math.sin(t * 2.6 + s)), -.045 + .025 * Math.sin(t * 2.2 + s * 2), .055); if (to) h.position.lerp(to, .55); }
    for (const m of this.sparks) { const i = m.userData.i, u = (t * .35 + i / this.sparks.length) % 1, a = i * 2.4 + t * .8; m.position.set(Math.sin(a) * (.20 - .08 * u), -.25 + .75 * u, Math.cos(a) * (.20 - .08 * u)); m.scale.setScalar(Math.sin(u * Math.PI) * k); }
  }
  dispose() { this.group.removeFromParent(); this.body.traverse(o => o.geometry?.dispose()); this.mats.forEach(m => m.dispose()); }
}
