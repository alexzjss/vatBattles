# Ato III, trecho l3-d: personagens da cidade e do cemitério

Modelos **aprovados pelo autor** pela galeria; as dúvidas abertas nela ficam como foram feitas, salvo resposta em contrário. **Nada está registrado no jogo** (`bosses.js`, `roster.json`, `chapters.js`, `scenes.js`, `gear.js`): isso é das batalhas e capítulos.

Ver sem registrar: `npx vite --port 5199` e `lab-l3d.html?items=parker:idle:0,vinganca:idle:30` (parâmetros no começo de `src/lab-l3d.js`; `&chains=0` solta o Shinkai, `&fx=0` mostra só o modelo).
Refazer modelos: `PY=<python com bpy, pymeshlab, scipy, pillow> npm run forge -- <id>` (nenhum tem folha de dobras).
Refazer as artes: `node tools/l3d-art.mjs <id>`. Capturas de frente, lado e costas: `node tools/l3d-galeria.mjs <pasta>`.

```js
import { l3dFighter, dressL3d, poseOf, L3D_POSES, L3D_CREATURES } from './characters/l3/d.js';
const fig = await l3dFighter('vinganca'); scene.add(fig.group);
const extra = dressL3d('vinganca', fig, scene);      // fogo, livros, escudo, espadas, correntes: não vêm no model.glb
fig.update(dt, poseOf('vinganca')); extra.step(dt, camera);   // a cada quadro
extra.dispose();                                       // ao sair
```

## Lutadores (`forge/fighters/<id>.js`, `fighters/<id>/`)

| Cód. | id | Quem | Na mão | Posto por cima (`extra.list`) |
|---|---|---|---|---|
| 312 | `parker` | criança: óculos redondos, capa azul escura | — | — |
| 313 | `bibliotecario` | velho de colete, óculos de meia-lua, livro preso ao cinto | — | translúcido (`ghost`) e livros no ar e em pilha (`books`) |
| 314 | `policia`, `policiab`, `policiac` | vigia de bigode; jovem da linha de escudos; sargento | `cassetete` | `policiab`: escudo azul (`shield`) |
| 324 | `maximillian` | D. Maximillian Snape (modelo próprio, diferente do B3) | — | cinco espadas flutuantes (`swords`; `aim = ponto` vira as pontas) |
| 325 | `zack` | manto vinho, barba em ponta | livro (`tomo`) | — |
| 327 | `vinganca` | Cavaleiro da Vingança | corrente solta | fogo na caveira; `list[1].chain.lash(ponto)` |
| 328 | `shinkaipossuido` | o modelo do Shinkai, sem arma | — | olhos, presas e garras; raio negro; correntes azuis (`list[2].anchor([4 pontos])`, `list[2].k = 0` solta) |
| 329 | `michael` | moletom cinza, cabelo raspado | — | — |
| P02 | `yanannin`, `yananninb` | povo pequeno: capa com capuz, máscara de osso, lanterna | — | — |
| P03 | `toba`, `tobab`, `tobac` | Toba, a cozinheira, o ajudante | — | — |
| P04 | `cacadeuses` | velho de barba grisalha | revólver antigo (`revolvervelho`) | — |

Poses: todos parados com os braços soltos (`AT_EASE`); o possuído tem a própria, curvada. `L3D_POSES.bound` (preso de braços abertos) é para a cena das correntes.

## Corpos em código (`L3D_CREATURES`)

| Cód. | Chave | Classe (`d_funeral.js`) | Controle |
|---|---|---|---|
| P05 | `corvo_monoculo`, `corvo_sino`, `corvo_pena`, `corvo_bico` | `ParlorCrow` (o corvo do Prólogo B) | `caw()`, `fly` 0..1 |
| P05 | `fantasma` | `ParlorGhost` | `lift` (altura), `reach(ponto)` estica as mãos, `state = 'dying'` |

Respondem a `rig.pos`, `rig.yaw`, `rig.world('head' | 'chest')`, `update(dt)` e `dispose()`. A dona da funerária (323) é de outra sessão.

## Não verificado

- Os modelos foram vistos parados (e na pose presa do Shinkai), não em golpes: rodar `node tools/joints.mjs -v` quando houver clipes.
- Nenhum passou por uma luta registrada; cada id de chefe precisa de cor em `PAL` (`src/vfx/vfx.js`).
- Efeitos novos que entrarem numa luta precisam ir para `warm()` (`src/vfx/power.js`).
