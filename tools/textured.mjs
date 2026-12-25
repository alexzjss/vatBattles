// Every large piece of scenery of every stage must carry the photographs (CLAUDE.md, "Padrão de cenário"). usage: npm run test:texturas (vite on 5199)
export default async ({ p }) => {
  const bad = await p.evaluate(async () => {
    const g = __game, { ARENAS } = await import('/src/world/arenas.js'); const src = await (await fetch('/src/game.js')).text(), out = [];
    const ids = new Set([...Object.keys(ARENAS), ...[...(src.match(/WAYS\s*=\s*\{([^}]*)\}/)?.[1] || '').matchAll(/(\w+)\s*:/g)].map(m => m[1])]);
    for (const id of ids) {
      g.build(id).scene.traverse(o => { if (!o.isMesh || !o.geometry?.attributes.position) return; for (const m of [].concat(o.material)) {
        if (m.uniforms?.uTexOn || m.userData.interior || m.userData.photo || m.userData.effect || /discard/.test(m.fragmentShader || '') || m.transparent || (m.blending !== 0 && m.blending !== 1)) continue; // see-through things, torn shapes (flames, veils), light and pictures are not surfaces
        o.geometry.computeBoundingSphere(); const r = o.geometry.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z); if (r < 4) continue;
        out.push(`${id}: ${m.type} ${o.geometry.type} r${Math.round(r)}`); } });
    }
    return { n: ids.size, out };
  });
  console.log(bad.out.join('\n')); console.log(`${bad.n} stages; ${bad.out.length} without photographs`); if (bad.out.length) process.exitCode = 1;
};
