// The mountain and interlude cast of Act III (l3-e). Forged fighters (fighters/<id>/model.glb) and the two that are made in code on top of a model.
import * as THREE from 'three';
import { loadFighter, Fighter } from '../fighter.js';
import { L2B_POSES } from '../../anim/l2bPoses.js';
import { espectro } from './espectro.js';
/** id -> code, pose he stands in, the model he wears (itself unless said) */
export const L3E_FIGHTERS = {
  joseph: { code: '330', name: 'Joseph Michael', pose: 'broad' }, miguel: { code: '331', name: 'Templário Miguel' }, gabriel: { code: '332', name: 'Gabriel, o assassino' },
  cacador: { code: '335', name: 'Caçador de armadura', pose: 'broad', model: 'hunter' } /* (V) the Hunter the game already has */, kenjiropb: { code: '336', name: 'Kenjiro em preto e branco', model: 'kenjiro' },
  marik: { code: '337', name: 'Marik' }, assassino: { code: 'P06', name: 'Assassino da Ordem' }, espadachim: { code: 'P08', name: 'Espadachim da espada vermelha' },
};
export const poseOf = id => L2B_POSES[L3E_FIGHTERS[id]?.pose || 'ease'];
/** (V) Kenjiro as Mikhail meets him in the white space: the same body and face with all the colour drawn out */
export function preto_e_branco(fig) {
  // every material of this one fighter ends by turning its colour into grey, with a little more contrast
  const grey = m => { m.fragmentShader = m.fragmentShader.replace('void main(', 'void tinted(') + '\nvoid main(){ tinted(); float l=dot(gl_FragColor.rgb,vec3(.30,.56,.14)); gl_FragColor.rgb=vec3(mix(l,smoothstep(0.,.85,l),.55)); }'; m.needsUpdate = true; };
  const seen = new Set(); fig.group.traverse(o => { if (o.isMesh && !seen.has(o.material)) { seen.add(o.material); grey(o.material); } }); return fig;
}
const DRESS = { kenjiropb: preto_e_branco, espadachim: espectro };
export async function l3eFighter(id) { const f = new Fighter(await loadFighter(L3E_FIGHTERS[id].model || id)); return DRESS[id] ? DRESS[id](f) : f; }
export { THREE };
