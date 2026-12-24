import { THREE, Builder, T, avatar, YOUNG, hairFit } from '../kit/tailor.js';
import { squadUniform, noFace } from '../kit/prologo.js';
// The squad uniform on its own, on a tailor's dummy: not a character. The same pieces dress Lilian and Dominik (kit/prologo.js squadUniform).
export default () => {
  const A = avatar({ ...YOUNG, build: .6 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), wood = '#b89470', dark = '#6a4e38';
  b.mesh(body.clip((x, y) => Math.min(y - (ny - .05), .10 - Math.abs(x), ny + .045 - y)), { color: wood, mat: 5 });
  b.mesh(body.clip((x, y) => Math.min(Math.abs(x) - (wx - .075), y - 1.2)), { color: wood, mat: 5 });
  b.geo(new THREE.CylinderGeometry(.058, .058, .016, 20), 'neck', dark, 5, T(0, ny + .048, .004)); b.geo(new THREE.SphereGeometry(.026, 14, 10), 'neck', dark, 5, T(0, ny + .072, .004));
  squadUniform(b, A);
  noFace(A);
  return { id: 'uniforme', A, b, scale: .98, lift: .035, sho: sx + .01, weapon: null, face: { skin: '#3a2c20', lash: '#2a1c14', brow: '#2a1c14', eye: { col: '#3a2c20', dark: '#2a1c14', light: '#3a2c20' }, iris: .4 }, cloth: [] };
};
