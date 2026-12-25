// Makes the light versions of a body off the main thread (lod.js): fewer triangles over the same vertices.
import { MeshoptSimplifier as M } from 'meshoptimizer/simplifier';
onmessage = async ({ data: { id, index, pos, att, shares } }) => {
  await M.ready;
  // the normal, the colour and the material weigh in, so that edges of cloth and paint are the last to go
  postMessage({ id, lods: shares.map(k => Uint32Array.from(M.simplifyWithAttributes(index, pos, 3, att, 7, [.5, .5, .5, 1, 1, 1, 2], null, Math.floor(index.length * k / 3) * 3, 1, [])[0])) });
};
