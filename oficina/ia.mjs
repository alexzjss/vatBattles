// The AIs' workshop: one command for making and looking at weapons, skills, stages and fighters. Guide: docs/IA.md
//   npm run ia                 (lists the commands)
import { spawn, spawnSync } from 'child_process'; import { createRequire } from 'module'; import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, readdirSync, statSync } from 'fs'; import { fileURLToPath } from 'url'; import { dirname, join, relative } from 'path'; import { MODELOS } from './modelos.mjs';
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..'), SAIDA = join(RAIZ, 'oficina/saida'), RASC = join(RAIZ, 'oficina/rascunhos'), PORTA = +(process.env.PORTA || 5199), URL_ = `http://localhost:${PORTA}`;
process.chdir(RAIZ);
const [cmd = 'ajuda', ...args] = process.argv.slice(2), flags = {}, pos = [];
for (let i = 0; i < args.length; i++) { const a = args[i]; if (!a.startsWith('--')) { pos.push(a); continue; } const [k, v] = a.slice(2).split('='); flags[k] = v ?? (args[i + 1] && !args[i + 1].startsWith('--') && !['rascunho', 'publicar', 'instalar', 'comparar'].includes(k) ? args[++i] : true); }
const die = m => { console.error('✗ ' + m); process.exit(1); }, say = m => console.log(m), rel = p => relative(RAIZ, p);
const out = name => { const f = flags.saida ? join(RAIZ, flags.saida) : join(SAIDA, name); mkdirSync(dirname(f), { recursive: true }); return f; };
const ID = id => { if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) die('falta o id (letras, números, _ e -)'); return id; };
const rasc = (tipo, id) => join(RASC, tipo, id + '.js'), rascUrl = (tipo, id) => `/oficina/rascunhos/${tipo}/${id}.js`;
const draftModel = id => join(SAIDA, 'modelos', id, 'model.glb');
const PY = () => process.env.PY || [join(RAIZ, '.venv-forja/bin/python'), '/root/.venv-forja/bin/python'].find(existsSync) || 'python3';

// ---------- the browser ----------
let server, browser;
const up = () => fetch(URL_ + '/estudio.html').then(r => r.ok, () => false);
async function serve() {
  if (await up()) return; if (!existsSync('node_modules/vite')) die('dependências ausentes: npm run ia -- doutor --instalar');
  server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--port', String(PORTA), '--strictPort'], { stdio: 'ignore' });
  for (let i = 0; i < 100; i++) { if (await up()) return; await new Promise(r => setTimeout(r, 200)); } die('o servidor não subiu na porta ' + PORTA);
}
async function open(path, w = 1120, h = 630) {
  await serve(); let chromium; try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { die('playwright ausente: npm run ia -- doutor --instalar'); }
  browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await browser.newPage({ viewport: { width: w, height: h } }), errors = [];
  p.on('console', m => m.type() === 'error' && errors.push(m.text().slice(0, 600))); p.on('pageerror', e => errors.push(e.stack.slice(0, 900)));
  // the first visit may reload the page while vite prepares a dependency: wait for the one that stays
  for (let i = 0; ; i++) { try { await p.goto(URL_ + path); await p.waitForFunction('window.ready', null, { timeout: 90000 }); break; } catch (e) { if (i) die('a página não abriu: ' + (errors[0] || e.message)); } }
  p.erros = errors; return p;
}
const close = async () => { await browser?.close(); server?.kill(); browser = server = null; };
const save = (file, dataUrl) => writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64'));
async function folha(spec, file) {
  const p = await open('/estudio.html'); let r; try { r = await p.evaluate(s => window.folha(s), spec); } catch (e) { die(e.message.split('\n')[0] + (p.erros.length ? '\n' + p.erros.join('\n') : '')); }
  if (p.erros.length) say('avisos da página:\n  ' + p.erros.slice(0, 5).join('\n  ')); save(file, r.png); say('✓ ' + rel(file)); return r.info;
}
/** pictures side by side, with names */
async function mosaico(shots, cols, file, titulo) {
  const { createCanvas, loadImage } = await import('@napi-rs/canvas'); const imgs = await Promise.all(shots.map(s => loadImage(s.buf))), w = imgs[0].width, h = imgs[0].height, top = titulo ? 34 : 0;
  const cv = createCanvas(w * cols, h * Math.ceil(imgs.length / cols) + top), x = cv.getContext('2d'); x.fillStyle = '#15131a'; x.fillRect(0, 0, cv.width, cv.height); if (titulo) { x.fillStyle = '#f3e9da'; x.font = '20px sans-serif'; x.fillText(titulo, 10, 24); }
  imgs.forEach((im, i) => { const px = (i % cols) * w, py = top + Math.floor(i / cols) * h; x.drawImage(im, px, py); x.font = '14px sans-serif'; const l = x.measureText(shots[i].nome).width; x.fillStyle = 'rgba(0,0,0,.75)'; x.fillRect(px + 4, py + 4, l + 12, 20); x.fillStyle = '#fff'; x.fillText(shots[i].nome, px + 10, py + 19); });
  writeFileSync(file, cv.toBuffer('image/png')); say('✓ ' + rel(file));
}

// ---------- catalogues ----------
async function game() { globalThis.localStorage ||= { getItem: () => null, setItem() { } }; return { gear: await import('../src/combat/gear.js'), skills: await import('../src/combat/skillset.js'), props: await import('../src/characters/props.js'), tuning: await import('../src/combat/tuning.js'), icons: await import('../src/ui/icons.js') }; }
const fighters = () => readdirSync('fighters').filter(d => existsSync(`fighters/${d}/model.glb`)).sort();
const drafts = tipo => existsSync(join(RASC, tipo)) ? readdirSync(join(RASC, tipo)).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)) : [];
async function arenaIds() { const p = await open('/play.html?test'); return p.evaluate(async () => Object.entries((await import('/src/world/arenas.js')).ARENAS).map(([k, v]) => [k, v[1]])); }

const commands = {
  async doutor() {
    const has = (bin, a) => spawnSync(bin, a, { stdio: 'pipe' }).status === 0; let ok = true; const item = (n, v, fix) => { say((v ? '✓ ' : '✗ ') + n + (v ? '' : '  → ' + fix)); ok &&= v; };
    if (flags.instalar) spawnSync('bash', ['oficina/instalar.sh'], { stdio: 'inherit' });
    item('node ' + process.version, +process.versions.node.split('.')[0] >= 20, 'precisa do Node 20+');
    item('dependências npm', existsSync('node_modules/vite') && existsSync('node_modules/three'), 'npm ci');
    let pw = false; try { const { chromium } = createRequire(import.meta.url)('playwright'); const b = await chromium.launch(); await b.close(); pw = true; } catch { } item('navegador (playwright + chromium)', pw, 'npm i -g playwright && npx playwright install chromium');
    item('forja: python com bpy, pymeshlab, scipy, pillow', has(PY(), ['-c', 'import bpy, pymeshlab, scipy, PIL']), 'bash oficina/instalar.sh (só é preciso para forjar modelos)');
    item('libOpenGL (Linux, para a forja)', process.platform !== 'linux' || spawnSync('bash', ['-c', 'ldconfig -p | grep -q libOpenGL.so.0']).status === 0, 'apt-get install libopengl0');
    say(ok ? '\ntudo pronto' : '\nfaltam itens acima'); process.exitCode = ok ? 0 : 1;
  },
  async lista() {
    const t = pos[0] || 'personagens';
    if (t === 'personagens') { const f = fighters(); say(`${f.length} modelos (receita: forge/fighters/<id>.js; * = sem receita própria):\n` + f.map(d => existsSync(`forge/fighters/${d}.js`) ? d : d + '*').join(' ')); }
    else if (t === 'armas' || t === 'skills') { const { gear, props } = await game(), kind = t === 'armas' ? 'weapon' : 'skills'; for (const [k, I] of Object.entries(gear.ITEMS)) if (I.kind === kind) say(`${k.padEnd(16)} ${I.name}${kind === 'weapon' ? `  [${I.moves}${I.prop ? ', prop ' + I.prop : ''}]` : ''}`); if (kind === 'weapon') say('\ncorpos em props.js: ' + Object.keys(props.PROPS).join(' ')); }
    else if (t === 'cenarios') for (const [k, n] of await arenaIds()) say(`${k.padEnd(18)} ${n}`);
    else if (t === 'rascunhos') for (const k of ['armas', 'skills', 'cenarios']) say(`${k}: ${drafts(k).join(' ') || '—'}`);
    else die('lista personagens|armas|skills|cenarios|rascunhos');
  },
  async ver() {
    const id = ID(pos[0]), draft = flags.rascunho || flags.comparar; if (draft && !existsSync(draftModel(id))) die(`não há rascunho forjado: npm run ia -- forjar ${id}`);
    if (!draft && !existsSync(`fighters/${id}/model.glb`)) die(`"${id}" não existe (npm run ia -- lista personagens)`);
    const url = f => f ? `/oficina/saida/modelos/${id}/model.glb` : undefined, base = { id, arma: flags.arma, modo: flags.modo, pose: flags.pose || 'solto' };
    const vistas = flags.foco ? String(flags.foco).split(',').map(f => [f, f, 0]) : [['frente', 'corpo', 0], ['três quartos', 'corpo', -40], ['lado', 'corpo', -90], ['costas', 'corpo', 180], ['busto', 'busto', -20], ['rosto', 'rosto', 0], ['torso', 'torso', 25], ['quadril', 'quadril', -25], ['mão', 'mao', -30], ['pés', 'pes', -35]];
    let itens, cols;
    const antes = flags.com ? ID(flags.com) : id; if (flags.comparar && existsSync(`fighters/${antes}/model.glb`)) { const v = flags.foco ? vistas : [['frente', 'corpo', 0], ['costas', 'corpo', 180], ['busto', 'busto', -20], ['torso', 'torso', 25], ['quadril', 'quadril', -25]]; cols = v.length; itens = [false, true].flatMap(d => v.map(([n, foco, yaw]) => ({ ...base, id: d ? id : antes, url: url(d), titulo: (d ? 'DEPOIS · ' : 'ANTES · ') + n, foco, yaw, grupo: d ? 'rascunho' : 'jogo' }))); }
    else { cols = Math.min(5, vistas.length); itens = vistas.map(([n, foco, yaw]) => ({ ...base, url: url(draft), titulo: n, foco, yaw })); }
    const info = await folha({ tipo: 'modelo', titulo: `${id}${draft ? ' (rascunho)' : ''} · ${base.pose} · ${flags.modo || 'cor'}`, itens, cols, w: 380, h: 560 }, out(`${id}${flags.comparar ? '-antes-depois' : draft ? '-rascunho' : ''}${flags.modo ? '-' + flags.modo : ''}.png`));
    for (const [k, v] of Object.entries(info)) say(`${k}: ${v.total} triângulos ${JSON.stringify(v.triangulos)} · altura ${v.altura} m · ${v.pontosDeTecido} pontos de tecido\n  vértices por material: ${Object.entries(v.materiais).map(([m, n]) => m + ' ' + n).join(', ')}`);
  },
  async arma() {
    const id = ID(pos[0]), draft = existsSync(rasc('armas', id));
    if (!draft) { const { gear, props } = await game(); if (!gear.ITEMS[id] && !props.PROPS[id]) die(`"${id}" não é arma nem rascunho (npm run ia -- lista armas | novo arma ${id})`); }
    const info = await folha({ tipo: 'arma', titulo: id + (draft ? ' (rascunho)' : ''), id, url: draft ? rascUrl('armas', id) : undefined, dono: flags.heroi || 'shinkai' }, out(`arma-${id}.png`));
    say(`comprimento ${info.comprimento} m · largura ${info.largura} m · ${info.triangulos} triângulos · corte ${JSON.stringify(info.corte)} · sólido ${JSON.stringify(info.solido)}`);
  },
  async cenario() {
    const id = ID(pos[0]), draft = existsSync(rasc('cenarios', id)), p = await open('/play.html?test');
    const r = await p.evaluate(async ([id, url]) => {
      const C = await import('/src/render/cel.js'), THREE = await import('/node_modules/.vite/deps/three.js'), { ARENAS } = await import('/src/world/arenas.js'), g = __game; if (url) ARENAS[id] = [(await import(url)).default, 'Rascunho']; else if (!ARENAS[id]) throw Error(`cenário "${id}" não existe`);
      g.state = 'title'; g.setArena(id); const A = g.arena, P = g.player, B = g.boss; P.fig.group.visible = true; B.fig.group.visible = false; const V = (x, y, z) => new THREE.Vector3(x, y, z), shots = [];
      const snap = (nome, pos, look, fov, at, yaw) => { P.pos.copy(at); P.vel.set(0, 0, 0); P.yaw = yaw; P.render(1 / 30); g.cam.fov = fov; g.camPos.copy(pos); A.camIn?.(g.camPos); g.cam.position.copy(g.camPos); g.cam.lookAt(look); g.cam.updateProjectionMatrix(); if ('eye' in A) A.eye = g.camPos; for (let i = 0; i < 90; i++) A.update(1 / 30); g.shadows.dirty = true; g.scene.updateMatrixWorld(); g.cam.updateMatrixWorld(); C.aimKey(g.cam, 9); g.shadows.update(g.scene, at, A.shade, false); g.renderer.info.autoReset = false; g.renderer.info.reset(); g.post.render(g.scene, g.cam); shots.push({ nome, url: g.renderer.domElement.toDataURL(), tris: g.renderer.info.render.triangles, calls: g.renderer.info.render.calls }); };
      const R = A.R || 15;
      for (const [nome, a] of [['jogo: frente', Math.PI], ['jogo: lado', Math.PI / 2], ['jogo: costas', 0], ['jogo: outro lado', -Math.PI / 2]]) { const f = V(Math.sin(a), 0, Math.cos(a)), side = V(-f.z, 0, f.x), at = V(0, 0, 0); A.clampIn?.(at); snap(nome, at.clone().addScaledVector(f, -4.3).addScaledVector(side, .7).setY(1.95), at.clone().addScaledVector(f, 4).setY(1.25), 52, at, a); }
      { const at = V(0, 0, -(R - .7)); A.clampIn?.(at, .7); snap('beira do ringue', at.clone().add(V(.7, 1.95, 4)), at.clone().add(V(0, 1.4, -4)), 60, at, Math.PI); }
      snap('do alto', V(10, 14, 16), V(0, 0, -2), 56, V(0, 0, 0), Math.PI); snap('plano aberto', V(1.5, 3.4, 11), V(-1, 3, -10), 66, V(0, 0, 0), Math.PI); snap('piso', V(0, 3.2, 3.2), V(0, 0, 0), 46, V(1.4, 0, -.6), Math.PI);
      // large surfaces without the photographed textures (CLAUDE.md, "Padrão de cenário")
      const bare = []; A.scene.traverse(o => { if (!o.isMesh || !o.geometry?.attributes.position) return; for (const m of [].concat(o.material)) { if (m.uniforms?.uTexOn || m.userData.interior || m.userData.photo || m.userData.effect || /discard/.test(m.fragmentShader || '') || m.transparent || (m.blending !== 0 && m.blending !== 1)) continue; o.geometry.computeBoundingSphere(); const r = o.geometry.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z); if (r >= 4) bare.push(`${m.type} ${o.geometry.type} raio ${Math.round(r)}`); } });
      return { shots, bare };
    }, [id, draft ? rascUrl('cenarios', id) : null]).catch(e => die(e.message.split('\n')[0] + '\n' + p.erros.join('\n')));
    await mosaico(r.shots.map(s => ({ nome: s.nome, buf: Buffer.from(s.url.split(',')[1], 'base64') })), 2, out(`cenario-${id}.png`), id + (draft ? ' (rascunho)' : ''));
    say(`pior quadro: ${Math.max(...r.shots.map(s => s.tris))} triângulos, ${Math.max(...r.shots.map(s => s.calls))} chamadas de desenho`); say(r.bare.length ? 'sem textura fotografada:\n  ' + r.bare.join('\n  ') : 'texturas: ok'); if (p.erros.length) say(p.erros.slice(0, 5).join('\n'));
  },
  async skill() {
    const id = ID(pos[0]), draft = existsSync(rasc('skills', id)), { gear } = await game(); if (!draft && gear.ITEMS[id]?.kind !== 'skills') die(`"${id}" não existe (npm run ia -- lista skills | novo skill ${id})`);
    const hero = flags.heroi || ['shinkai', 'thomas', 'mikhail'].find(h => gear.GEAR[h].items.includes(id)) || 'shinkai', foe = flags.chefe || 'cronos', n = +(flags.quadros || 12), every = +(flags.cada || 8), dist = +(flags.dist || 3);
    const p = await open('/play.html?test', 720, 405);
    const step = (k, until) => p.evaluate(([k, until]) => { const g = __game, d = g.draw; g.draw = () => { }; for (let i = 0; i < k; i++) { if (until && g.state === until) break; g.frame(1 / 60); } g.draw = d; }, [k, until]);
    await p.evaluate(async ([id, url]) => { if (!url) return; const m = (await import(url)).default, { SKILLS } = await import('/src/combat/skillset.js'), { ITEMS } = await import('/src/combat/gear.js'); SKILLS[id] = m; ITEMS[id] = { kind: 'skills', name: m.name, cost: m.cost, text: m.note }; }, [id, draft ? rascUrl('skills', id) : null]);
    await p.evaluate(async ([hero, foe]) => { __game.toSelect(); await __game.chooseBoss(foe); await __game.choose(hero); }, [hero, foe]); await step(30); await p.evaluate(() => __game.begin()); await step(1500, 'fight');
    await p.evaluate(([id, dist]) => { const g = __game, P = g.player, B = g.boss; g.duel.reset(); g.clearHazards(); B.recover(0); B.inv = false; B.wait = 99; B.hp = B.maxHp; P.toMove(); P.hp = 100; P.energy = 100; P.stamina = 100; P.resetSkills(); P.kit = { ...P.kit, skills: [null, id, null] }; P.pos.set(0, 0, dist); B.pos.set(0, 0, 0); P.vel.set(0, 0, 0); B.vel.set(0, 0, 0); P.yaw = Math.PI; B.yaw = 0; }, [id, dist]);
    await step(20); await p.evaluate(() => __game.input.fire('slot1'));
    const shots = [], log = [];
    for (let i = 0; i < n; i++) { await step(i ? every : 2); const s = await p.evaluate(() => { const g = __game; g.draw(0); return { p: g.player.st + (g.player.st === 'art' ? ':' + g.player.artId : ''), b: g.boss.st, dano: Math.round(g.boss.maxHp - g.boss.hp), aura: Math.round(g.player.energy) }; }); log.push(s); shots.push({ nome: `q${2 + i * every}  ${s.p} | chefe ${s.b}  -${s.dano}`, buf: await p.screenshot() }); }
    await mosaico(shots, 3, out(`skill-${id}.png`), `${id}${draft ? ' (rascunho)' : ''} · ${hero} contra ${foe}`);
    const last = log.at(-1); say(`dano ${Math.max(...log.map(s => s.dano))} · aura gasta ${100 - Math.min(...log.map(s => s.aura))} · estados: ${[...new Set(log.map(s => s.p))].join(' → ')} · chefe: ${[...new Set(log.map(s => s.b))].join(' → ')}`);
    if (log.every(s => s.p === 'move')) say('⚠ a skill não disparou (forma necessária? alvo longe? tente --dist, --heroi)'); if (last.p !== 'move') say('a ação ainda não terminou: aumente --quadros ou --cada'); if (p.erros.length) say(p.erros.slice(0, 5).join('\n'));
  },
  async novo() {
    const [tipo, idRaw] = pos, id = ID(idRaw);
    if (tipo === 'personagem') {
      const base = ID(flags.de || die('use --de <personagem parecido>')), from = `forge/fighters/${base}.js`, to = `forge/fighters/${id}.js`; if (!existsSync(from)) die(from + ' não existe'); if (existsSync(to)) die(to + ' já existe');
      writeFileSync(to, readFileSync(from, 'utf8').replace(new RegExp(`(\\bid: )(['"])${base}\\2`, 'g'), `$1$2${id}$2`)); say(`✓ ${to} (cópia de ${base})\n  edite a receita, depois:  npm run ia -- forjar ${id} --de ${base}  &&  npm run ia -- ver ${id} --rascunho`); return;
    }
    const kind = { arma: 'armas', skill: 'skills', cenario: 'cenarios' }[tipo] || die('novo arma|skill|cenario|personagem <id>'), f = rasc(kind, id); if (existsSync(f)) die(rel(f) + ' já existe');
    mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, MODELOS[kind](id)); say(`✓ ${rel(f)}\n  edite e veja:  npm run ia -- ${tipo} ${id}`);
  },
  async forjar() {
    const id = ID(pos[0]); if (!existsSync(`forge/fighters/${id}.js`)) die(`não há receita forge/fighters/${id}.js (npm run ia -- novo personagem ${id} --de <base>)`);
    const dir = flags.publicar ? join(RAIZ, 'fighters', id) : join(SAIDA, 'modelos', id), work = `forge/.work/${id}`; mkdirSync(dir, { recursive: true }); mkdirSync(work, { recursive: true });
    // drawn folds come from the character sheets, which are not in the repository: keep the ones already painted
    const art = existsSync(`forge/fighters/${id}.trace.json`) || (flags.de && existsSync(`forge/fighters/${flags.de}.trace.json`)), folds = [`fighters/${id}/folds.webp`, `fighters/${flags.de}/folds.webp`].find(existsSync);
    const env = { ...process.env, OUT_DIR: dir, ...(flags.detalhe ? { DETAIL: String(flags.detalhe) } : {}) }; const t0 = Date.now();
    const run = (bin, a) => { const r = spawnSync(bin, a, { env, encoding: 'utf8', maxBuffer: 1 << 26 }); const text = (r.stdout + r.stderr).split('\n').filter(l => !/^Fra:|Removed types/.test(l)); if (r.status !== 0) die(a[0] + ' falhou:\n' + text.slice(-25).join('\n')); return text; };
    run(process.execPath, ['forge/cut.mjs', id]); run(PY(), ['forge/sew.py', id]);
    if (art && process.env.ART) run(PY(), ['forge/trace.py', id]); else if (art && folds) copyFileSync(folds, `${work}/folds.webp`); else if (art) say('⚠ sem as dobras desenhadas (faltam as fichas de arte)');
    const log = run(process.execPath, ['forge/pack.mjs', id]); say(log.filter(l => l.includes(' MB ')).join('\n')); say(`✓ ${rel(dir)}/model.glb em ${((Date.now() - t0) / 1000).toFixed(1)} s${flags.publicar ? '  (modelo do jogo substituído: rode npm run build)' : '  (rascunho: o jogo não mudou)'}`);
  },
  async conferir() {
    const [tipo, idRaw] = pos, id = ID(idRaw), { gear, props, tuning, icons } = await game(), I = gear.ITEMS[id]; let bad = 0; const item = (n, v, fix = '') => { say((v ? '✓ ' : '✗ ') + n + (v || !fix ? '' : '  → ' + fix)); if (!v) bad++; };
    const owners = Object.entries(gear.GEAR).filter(([, g]) => g.items.includes(id)).map(([h]) => h);
    const drawn = () => { const mine = icons.icon(id); item('ícone desenhado', mine !== icons.icon('none'), `desenho "${id}" em src/ui/items/`); item('ícone só dele', !Object.entries(gear.ITEMS).some(([k, o]) => k !== id && o.kind !== 'outfit' && icons.icon(o.icon || k) === mine), 'não repetir desenho de outro item'); };
    if (tipo === 'arma') { item('registrada em ITEMS (combat/gear.js)', I?.kind === 'weapon', `${id}: { kind: 'weapon', moves: 'katana', name, prop: '${id}', text }`); item('golpes existem em MOVES (tuning.js)', !!tuning.MOVES[I?.moves]); item('corpo em PROPS (characters/props.js)', !!props.PROPS[I?.prop || id] || (I && !I.prop)); item('algum herói pode usá-la (GEAR)', owners.length > 0, 'pôr o id em GEAR.<herói>.items'); if (I) drawn(); }
    else if (tipo === 'skill') { const S = (await import('../src/combat/skillset.js')).SKILLS[id]; item('em SKILLS (combat/skillset.js)', !!S); item('em ITEMS', I?.kind === 'skills'); item('tem name, cost e note', !!(S?.name && S?.cost !== undefined && S?.note)); item('algum herói pode usá-la (GEAR)', owners.length > 0, 'pôr o id em GEAR.<herói>.items'); if (I) drawn(); }
    else if (tipo === 'personagem') { for (const f of ['model.glb', 'fighter.json', 'face.webp', 'splash.webp']) item(`fighters/${id}/${f}`, existsSync(`fighters/${id}/${f}`), f === 'model.glb' ? `forjar ${id} --publicar` : 'ver docs/ROSTER.md'); item('receita', existsSync(`forge/fighters/${id}.js`)); if (existsSync(`fighters/${id}/model.glb`)) { const mb = statSync(`fighters/${id}/model.glb`).size / 1e6; item(`tamanho ${mb.toFixed(2)} MB (até 4)`, mb <= 4, 'reduzir detail ou usar lod'); } }
    else if (tipo === 'cenario') { const ids = (await arenaIds()).map(a => a[0]); item('em ARENAS (world/arenas.js)', ids.includes(id)); say('  rode também: npm run ia -- cenario ' + id + '  (texturas e custo)'); }
    else die('conferir arma|skill|personagem|cenario <id>');
    process.exitCode = bad ? 1 : 0;
  },
  async testar() {
    const which = pos[0] || 'tudo', T = { icones: ['tools/icons.mjs'], juntas: ['tools/joints.mjs'], texturas: ['tools/play.mjs', 'tools/textured.mjs'], duelo: ['tools/play.mjs', 'tools/bot.mjs'], build: ['node_modules/vite/bin/vite.js', 'build'] };
    const list = which === 'tudo' ? ['build', 'icones', 'texturas'] : [which]; if (list.some(t => !T[t])) die('testar tudo|build|icones|texturas|juntas|duelo');
    let fail = 0; for (const t of list) { if (t === 'texturas' || t === 'duelo') await serve(); const t0 = Date.now(), r = await new Promise(res => { const c = spawn(process.execPath, T[t], { env: { ...process.env, URL: URL_ + '/play.html?test' } }); let text = ''; c.stdout.on('data', d => text += d); c.stderr.on('data', d => text += d); c.on('close', code => res({ code, text })); }); say(`${r.code ? '✗' : '✓'} ${t} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); if (r.code || which !== 'tudo') say(r.text.trim().split('\n').slice(-30).join('\n')); if (r.code) fail++; }
    if (which === 'tudo' || which === 'build') say('(o build escreve em dist/; antes de um commit que mexe no código use npm run build)'); process.exitCode = fail ? 1 : 0;
  },
  async ajuda() {
    say(`oficina (guia: docs/IA.md). Imagens saem em oficina/saida/.
  doutor [--instalar]                          o ambiente está pronto?
  lista personagens|armas|skills|cenarios|rascunhos
  ver <id> [--rascunho|--comparar] [--modo cor|argila|facetas|arame|silhueta] [--pose solto|A|guarda|clip:t] [--foco rosto,torso,...] [--arma item]
  arma <id> [--heroi h]                        ficha da arma (todos os lados, na mão, ícone)
  skill <id> [--heroi h] [--chefe c] [--quadros 12] [--cada 8] [--dist 3]   a skill em jogo, quadro a quadro
  cenario <id>                                 8 vistas, custo e texturas
  novo arma|skill|cenario <id>  |  novo personagem <id> --de <base>
  forjar <id> [--detalhe 2] [--publicar] [--de base]    receita → modelo (rascunho por padrão)
  conferir arma|skill|personagem|cenario <id>  o que falta registrar
  testar [tudo|build|icones|texturas|juntas|duelo]`);
  },
};
if (!commands[cmd]) die(`comando "${cmd}" não existe (npm run ia)`);
try { await commands[cmd](); } finally { await close(); }
