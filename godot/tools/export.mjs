// Grava, do jogo rodando, o que o teste na Godot desenha: cena, materiais, texturas e o Mikhail quadro a quadro (godot/data).
//   npx vite --port 5199 --strictPort &   então   node tools/play.mjs godot/tools/export.mjs
import fs from 'fs'; import zlib from 'zlib';
export default async function ({ p }) {
  const dir = 'godot/data'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir + '/tex', { recursive: true });
  const scene = await p.evaluate(async () => {
    const Rt = await import('/godot/tools/route.js'), R = window.R = await Rt.setup(__game); window.Rt = Rt; const g = R.g, hero = R.hero;
    const first = Rt.frame(R, 0); g.scene.updateMatrixWorld(true);
    const chunks = window.BIN = []; let off = 0;
    const put = a => { const o = off; chunks.push(a); off += a.byteLength; const pad = (4 - off % 4) % 4; if (pad) { chunks.push(new Uint8Array(pad)); off += pad; } return o; };
    const tex = {}, texOf = t => {
      if (!t) return null; if (tex[t.uuid]) return t.uuid; const im = t.image; const d = tex[t.uuid] = { flip: !!t.flipY, srgb: t.colorSpace === 'srgb', repeat: t.wrapS === 1000 };
      if (t.isDataArrayTexture) d.stack = true;
      else if (im?.data) { d.raw = [im.width, im.height]; d.type = im.data.constructor.name; d.format = t.format; d.at = put(new Uint8Array(im.data.buffer.slice(0))); }
      else if (im instanceof HTMLImageElement || im instanceof HTMLCanvasElement || im instanceof ImageBitmap) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); d.png = c.toDataURL('image/png').split(',')[1]; }
      else d.none = true;
      return t.uuid;
    };
    const val = v => v === null || v === undefined ? null : v.isTexture ? { tex: texOf(v) } : v.isMatrix4 ? { m4: [...v.elements] } : v.toArray ? v.toArray() : Array.isArray(v) ? v.map(val) : typeof v === 'object' ? null : v;
    const mats = {}, matOf = m => { if (!mats[m.uuid]) mats[m.uuid] = { vs: m.vertexShader, fs: m.fragmentShader, defines: m.defines || {}, side: m.side, transparent: m.transparent, uniforms: Object.fromEntries(Object.entries(m.uniforms).map(([k, u]) => [k, val(u.value)])) }; return m.uuid; };
    const geos = {}, geoOf = G => { if (geos[G.uuid]) return G.uuid; const d = geos[G.uuid] = { count: G.attributes.position.count, attrs: {} };
      for (const [k, a] of Object.entries(G.attributes)) { const n = a.isInstancedBufferAttribute ? a.count : d.count, f = new Float32Array(n * a.itemSize); for (let i = 0; i < n; i++) for (let j = 0; j < a.itemSize; j++) f[i * a.itemSize + j] = a.getComponent(i, j); d.attrs[k] = { at: put(f), size: a.itemSize, n, inst: !!a.isInstancedBufferAttribute }; }
      if (G.index) { d.index = put(new Uint32Array(G.index.array)); d.indices = G.index.count; }
      const r = G.drawRange; if (r.count !== Infinity) d.draw = [r.start, r.count]; if (G.isInstancedBufferGeometry) d.instances = Math.min(G.instanceCount, ...Object.values(G.attributes).filter(a => a.isInstancedBufferAttribute).map(a => a.count));
      return G.uuid; };
    const clothSet = new Set(hero.cloths.flatMap(c => [c.mesh, c.hull])), skin = [], rigid = [], cloth = [], meshes = [];
    g.scene.traverseVisible(o => {
      if (!o.isMesh || !o.material.vertexShader || o.material.defines?.GLOW || o.material.defines?.GHOST) return;
      let q = o, mine = false; while (q) { if (q === hero.group || q.userData.hero) mine = true; q = q.parent; }
      const d = { geo: geoOf(o.geometry), mat: matOf(o.material), m: [...o.matrixWorld.elements], order: o.renderOrder, hero: mine };
      if (o.isInstancedMesh) { d.count = o.count; d.inst = put(new Float32Array(o.instanceMatrix.array.slice(0, o.count * 16))); if (o.instanceColor) d.icolor = put(new Float32Array(o.instanceColor.array.slice(0, o.count * 3))); }
      if (o.isSkinnedMesh) { d.kind = 'skin'; skin.push(o); } else if (clothSet.has(o)) { d.kind = 'cloth'; d.slot = cloth.length; cloth.push(o); } else if (mine) { d.kind = 'rigid'; d.slot = rigid.length; rigid.push(o); } else d.kind = 'static';
      meshes.push(d);
    });
    window.LIVE = { skin, rigid, cloth, put };
    const C = g.post.comp.uniforms, post = Object.fromEntries(['near', 'far', 'sat', 'contrast', 'mSat', 'mExpo', 'mTint', 'uInk', 'vign', 'uPaint'].map(k => [k, val(C[k].value)]));
    return { fps: Rt.FPS, frames: Rt.LENGTH, mats, geos, meshes, tex, post, first, bones: hero.rig.skeleton.bones.length, h0: R.h0 };
  });
  const rec = await p.evaluate(async () => {
    const R = window.R, Rt = window.Rt, { hero } = R, { skin, rigid, cloth } = window.LIVE, frames = [];
    const q16 = (a, o, k) => { const f = new Int16Array(a.count * 3); for (let i = 0; i < a.count; i++) for (let j = 0; j < 3; j++) f[i * 3 + j] = Math.max(-32767, Math.min(32767, Math.round((a.getComponent(i, j) - (o ? o[j] : 0)) * k))); return f; };
    const put = window.LIVE.put; R.hit = false;
    for (let n = 0; n < Rt.LENGTH; n++) {
      const s = Rt.frame(R, n); if (n % 1 === 0) { R.g.scene.updateMatrixWorld(true); hero.rig.skeleton.update(); }
      const u = hero.u, f = { name: s.name, pos: s.pos, from: s.from, to: s.to, u: {} };
      for (const k of ['uElb', 'uSway', 'uSwayC', 'uSwayA', 'uSmear', 'uSmearL', 'uSmearR', 'uKey', 'uElbZ', 'uFlash']) { const v = u[k]?.value; if (v !== undefined && v !== null) f.u[k] = v.toArray ? v.toArray().map(x => +x.toFixed(4)) : +v.toFixed(4); }
      f.bones = put(new Float32Array(hero.rig.skeleton.boneMatrices.slice(0, hero.rig.skeleton.bones.length * 16)));
      f.rigid = rigid.map(o => o.matrixWorld.elements.map(x => +x.toFixed(5)));
      if (n % 2 === 0) f.cloth = cloth.map(o => { const G = o.geometry, M = o.matrixWorld.elements; return { p: put(q16(G.attributes.position, s.pos, 8000)), n: put(q16(G.attributes.normal, null, 32000)), m: [...M] }; });
      frames.push(f);
    }
    return frames;
  });
  // os bytes saem da página em pedaços
  const total = await p.evaluate(() => { const b = new Blob(window.BIN); window.BLOB = b; return b.size; });
  const parts = []; for (let o = 0; o < total; o += 1 << 23) parts.push(Buffer.from(await p.evaluate(async o => { const u = new Uint8Array(await window.BLOB.slice(o, o + (1 << 23)).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, o), 'base64'));
  for (const [id, t] of Object.entries(scene.tex)) if (t.png) { fs.writeFileSync(`${dir}/tex/${id}.png`, Buffer.from(t.png, 'base64')); delete t.png; t.file = `tex/${id}.png`; }
  scene.rec = rec; const bin = Buffer.concat(parts); scene.size = bin.length;
  fs.writeFileSync(dir + '/scene.bin.gz', zlib.gzipSync(bin, { level: 9 })); fs.writeFileSync(dir + '/scene.json', JSON.stringify(scene));
  console.log('meshes', scene.meshes.length, 'mats', Object.keys(scene.mats).length, 'tex', Object.keys(scene.tex).length, 'bin MB', (bin.length / 1e6).toFixed(1), 'gz', (fs.statSync(dir + '/scene.bin.gz').size / 1e6).toFixed(1), 'json', (fs.statSync(dir + '/scene.json').size / 1e6).toFixed(1));
}
