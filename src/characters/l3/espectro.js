// P08: a man made of the gold light of Thomas's thunder. Body and face are drawn as a translucent glow with a bright rim; the blade keeps its full colour.
import * as THREE from 'three';
import { celChar, LIT_ADD } from '../../render/cel.js';
const FRAG = /* glsl */`uniform vec3 uGold; uniform float uTime; varying vec3 vW,vN,vC,vR;
void main(){ float f=1.-abs(dot(normalize(vN),normalize(cameraPosition-vW))); float shade=.55+.6*dot(vC,vec3(.3,.55,.15));
  float run=.90+.10*sin(vR.y*38.-uTime*3.); float fade=smoothstep(.0,.55,vR.y);
  gl_FragColor=vec4(uGold*(.20*shade+.85*pow(f,2.4))*run*(.45+.55*fade),1.); }`;
export function espectro(fig, gold = '#ffb82e') {
  const u = fig.u, made = m => { const c = celChar(u), base = { vertexShader: c.vertexShader, uniforms: { ...c.uniforms, uGold: { value: new THREE.Color(gold) } }, defines: c.defines, transparent: true, side: m.side }; c.dispose();
    return [new THREE.ShaderMaterial({ ...base, fragmentShader: FRAG, colorWrite: false }), new THREE.ShaderMaterial({ ...base, fragmentShader: FRAG, depthWrite: false, ...LIT_ADD })]; };
  const swap = mesh => { const [depth, light] = made(mesh.material), twin = mesh.clone(); if (mesh.isSkinnedMesh) twin.bind(mesh.skeleton, mesh.bindMatrix); twin.frustumCulled = false; twin.matrixAutoUpdate = false; twin.material = light; twin.renderOrder = 6; mesh.material = depth; mesh.renderOrder = 5; mesh.parent.add(twin); };
  for (const m of [fig.mesh, fig.face?.mesh].filter(Boolean)) swap(m);
  fig.hull.visible = false; if (fig.face) fig.face.hull.visible = false;
  return fig;
}
