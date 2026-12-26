// O despertar do capítulo 3.8, o que ele põe em cena além dos modelos: as correntes de água da Adella, o leão de fogo do Kaiser (a cabeça e a
// juba da estátua do leão do Cinzeiro, em chama) e a terra que o Gadreel ergue. Nada aqui é criatura: são os poderes dos três.
import * as THREE from 'three';
import { V, clamp, lerp, rng, TAU } from '../../core/math.js'; import { G, NOISE, LIT_ADD, celEnv, prep } from '../../render/cel.js';
import { BESTAS } from '../../world/a3c1/cinzeiro.js'; import { blueChains } from '../l3/d_fx.js';

/** as correntes de água: dos punhos e do peito até quatro pontos do chão em volta. k 0 solta */
export function waterChains(fig, scene) {
  const c = blueChains(fig, scene, '#7fd4ff'), at = [V(), V(), V(), V()]; c.anchor(at); c.k = 0;
  /** em volta de p, com os pontos presos no chão */
  c.prender = (p, yaw) => { [[1.9, -1.2], [-1.9, -1.2], [1.5, 1.4], [-1.5, 1.4]].forEach(([x, z], i) => at[i].set(p.x + Math.cos(yaw) * x + Math.sin(yaw) * z, .05, p.z - Math.sin(yaw) * x + Math.cos(yaw) * z)); c.k = 1; };
  c.ends = at; return c;
}

const lionMat = () => new THREE.ShaderMaterial({ userData: { effect: 1 }, transparent: true, depthWrite: false, ...LIT_ADD, uniforms: { k: { value: 0 }, uTime: G.uTime, fill: { value: .1 } },
  vertexShader: `varying vec3 p,n,v;uniform float uTime;void main(){p=position;vec3 q=position;q.x+=sin(uTime*11.+position.y*9.)*.025;q.y+=sin(uTime*13.+position.x*11.)*.03;vec4 w=modelViewMatrix*vec4(q,1.);n=normalMatrix*normal;v=-w.xyz;gl_Position=projectionMatrix*w;}`,
  fragmentShader: `varying vec3 p,n,v;uniform float k,uTime,fill;${NOISE}void main(){float f=fbm(vec2(p.x*3.+p.z*2.,p.y*3.-uTime*3.)),rim=pow(1.-abs(dot(normalize(n),normalize(v))),1.6),a=(rim*.9+fill)*smoothstep(.22-fill*.3,.72-fill*.3,f+rim*.3)*k;if(a<.01)discard;vec3 c=mix(vec3(.55,.05,.01),vec3(1.,.55,.12),smoothstep(.35,.85,f));c=mix(c,vec3(1.,.85,.5),rim*rim*.6);if(fill>.3){float l=max(0.,dot(normalize(n),normalize(vec3(.3,.7,.65))));c=mix(vec3(.3,.05,.0),vec3(1.,.5,.08),l*l)*(.7+.6*f)+vec3(1.,.7,.3)*rim*rim*.5;a=(.5+rim*.4)*k;}gl_FragColor=vec4(c*a*(fill>.3?1.:.6),1.);}` });

/** a cabeça do leão, com o focinho para +z e o centro na origem */
export function fireLion(scene) {
  const mat = lionMat(), group = new THREE.Group(), geos = BESTAS.leao().filter(g => { g.computeBoundingBox(); return (g.boundingBox.min.y + g.boundingBox.max.y) / 2 > 1.5; });
  /* the mane is thin flame; the face is denser, and has eyes, or the head reads as a ring of fire */
  const face = lionMat(); face.uniforms.fill = { value: .8 };
  for (const g of geos) { const m = new THREE.Mesh(g, g.attributes.position.count === 960 /* the ovals: skull and muzzle */ ? face : mat); g.translate(0, -1.98, -.3); m.frustumCulled = false; m.renderOrder = 12; group.add(m); }
  const eye = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, depthTest: false, ...LIT_ADD }), ball = new THREE.SphereGeometry(1, 10, 6);
  /* the nose and the line of the mouth are what says lion and not sun */
  const dark = new THREE.MeshBasicMaterial({ color: '#1c0602', transparent: true, depthWrite: false, depthTest: false }), part = (x, y, z, sx, sy, rz) => { const m = new THREE.Mesh(ball, dark); m.position.set(x, y, z); m.scale.set(sx, sy, .02); m.rotation.z = rz; m.renderOrder = 13; group.add(m); };
  part(0, -.075, .58, .075, .045, 0); part(0, -.14, .58, .012, .06, 0); for (const s of [-1, 1]) { part(s * .07, -.21, .55, .085, .016, -s * .42); part(s * .14, .075, .385, .12, .022, s * .42); }
  for (const s of [-1, 1]) { const m = new THREE.Mesh(ball, eye); m.position.set(s * .14, .035, .4); m.scale.set(.095, .03, .03); m.rotation.z = s * .4; m.renderOrder = 13; group.add(m); }
  group.visible = false; scene.add(group);
  return { group, set(p, yaw, size, k) { group.visible = k > .01; group.position.copy(p); group.rotation.y = yaw; group.scale.setScalar(size); mat.uniforms.k.value = face.uniforms.k.value = clamp(k); eye.opacity = dark.opacity = clamp(k); }, dispose() { group.removeFromParent(); for (const g of geos) g.dispose(); mat.dispose(); face.dispose(); eye.dispose(); dark.dispose(); ball.dispose(); } };
}

/** lajes de rocha que sobem em volta de um ponto e se fecham nele. u 0..1: quanto já subiram */
export function earth(scene) {
  const R = rng(38), group = new THREE.Group(), geos = [];
  const stones = Array.from({ length: 11 }, (_, i) => { const h = 1.1 + R() * 1.1, g = prep(new THREE.ConeGeometry(.28 + R() * .18, h, 5, 2).toNonIndexed().translate(0, h / 2, 0), i % 3 ? '#6e5c4a' : '#857260', 24), m = new THREE.Mesh(g, celEnv()); geos.push(g); group.add(m); return { m, h, a: i / 11 * TAU + R() * .2, r: 1.15 + R() * .55 }; });
  group.visible = false; scene.add(group);
  return { group, set(p, u) { group.visible = u > 0; const k = 1 - (1 - clamp(u)) ** 3; for (const s of stones) { s.m.position.set(p.x + Math.sin(s.a) * s.r, lerp(-s.h - .1, -.05, k), p.z + Math.cos(s.a) * s.r); s.m.rotation.set(-Math.cos(s.a) * .34, 0, Math.sin(s.a) * .34); } }, dispose() { group.removeFromParent(); for (const g of geos) g.dispose(); } };
}

/** compila os programas novos junto com os dos outros poderes (vfx/power.js) */
export function aquecer(scene) {
  const l = fireLion(scene); l.set(V(0, -40, 0), 0, 1, 1); l.group.visible = false;
  return { show: v => { l.group.visible = v; } };
}
