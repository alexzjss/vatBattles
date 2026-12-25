# Leva 2: Ato II (201 a 211)

Modelos prontos. **Nada está registrado no jogo** (`bosses.js`, `roster.json`, `chapters.js`): isso é das batalhas e capítulos. O 208 usa o Ômega atual, sem modelo novo.

Ver sem registrar: `npx vite --port 5199` e `lab-l2a.html?items=morto:idle:0,samael:idle:0,rio:slam:0:1.55&d=30&y=3` (parâmetros no começo de `src/lab-l2a.js`).
Refazer modelos: `PY=python3 npm run forge -- <id>` (nenhum tem folha de dobras). Retratos: `node tools/l2a-art.mjs <id>`. Capturas de frente, lado e costas: `node tools/l2a-galeria.mjs <pasta>`.

## Lutadores (`forge/fighters/<id>.js`, `fighters/<id>/`)

| Cód. | id | Quem | Parado (`l2aPoses.js`) | Na mão | Posto por cima (`dressL2a`) |
|---|---|---|---|---|---|
| 201 | `morto` | homem de colete (século passado) | `dead` | — | — |
| 201 | `mortoa` | mulher de vestido longo | `dead2` | — | — |
| 201 | `mortob` | o mais antigo, túnica e capuz | `dead` | — | — |
| 202 | `renegado` | Renegado das Sombras | `shade` | garras | fumaça (`Unmaking`) |
| 204 | `carter` | Carter Slade, o coveiro vivo | `ease` | `pa` | — |
| 205 | `kennyfogo` | Kenny, cavaleiro de Mephisto | `ease` | corrente | fogo (`Flames`) e corrente solta (`HandChain`) |
| 206 | `chamas` | Cavaleiro das Chamas (base dos soldados) | `ease` | `templaria` | fogo nas juntas |
| 209 | `salazar` | Salazar, o Antigo | `ancient` | `varinha` (anel na mesma mão) | — |
| 210 | `samael` | o anjo verde | `ancient` | `lanceta` | seis asas (`SixWings`) |
| 211 | `garikl` | terno e chapéu; braçadeira no antebraço esquerdo | `ease`; `brace` mostra a braçadeira | — | — |

```js
import { l2aFighter, dressL2a, poseOf } from './characters/l2a/index.js';
const fig = await l2aFighter('kennyfogo'); scene.add(fig.group);
const extra = dressL2a('kennyfogo', fig, scene);      // fogo, fumaça, corrente e asas não vêm no model.glb
fig.update(dt, poseOf('kennyfogo')); extra.step(dt, camera);   // a cada quadro
extra.dispose();                                       // ao sair
const [fogo, corrente] = extra.list; corrente.lash(ponto);     // a ponta vai até o ponto por 0,4 s; o dano é da batalha
const [asas] = extra.list; asas.spread = 0; asas.beat = 1;     // no samael: 0 recolhidas, 1 abertas
```

## Corpos em código (`src/characters/l2a/`)

| Cód. | Chave em `L2A_CREATURES` | Classe | Controle | Instante do acerto / duração |
|---|---|---|---|---|
| 203 | `rio` | `RiverGuardian({ height = 9 })` | `grow` 0..1; `state` `'submerge'`, `'dying'` | `sweepL`, `sweepR` 1.2 / 2.6 · `slam` 1.55 / 2.6 · `spout` 1.4 / 2.8 |
| 207 | `peao-preta`, `torre-preta`, `cavalo-preta` e `-branca` | `ChessPiece(tipo, lado)` | `state` `'still'`, `'walk'`, `'dying'`; `wake` 0 apaga a luz | `slam` 1.2 / 2.4 · `charge` 0.9 / 2.2 |
| 210 | `ouroboros` | `Ouroboros({ radius = 3, flat, spin })` | `open` 0..1 (solta o rabo); `flat: true` deita no chão como círculo de ritual; `state` `'dying'` | — |

Todos respondem a `rig.pos`, `rig.yaw`, `rig.world('head' | 'chest' | 'mouth')`, `update(dt)` e `dispose()`. Fora de uma luta, `fig.act = { id, t }` e `fig.state`; dentro de uma, deixe `state` e `act` em `null` e eles leem o chefe.

## Registro

Testado no jogo com um registro provisório, só na memória da página (Guardião, cavalo e Ouroboros viraram chefe, atacaram e levaram golpes). Em `src/combat/bosses.js`:

```js
import { creature, stills, BODY } from './hunts/kit.js';
import { RiverGuardian } from '../characters/l2a/guardian.js';

BOSSES.rio = creature({ name: 'Guardião dos Rios', figure: () => new RiverGuardian(), own: BODY, clips: stills({ sweepL: 2.6, sweepR: 2.6, slam: 2.6, spout: 2.8 }), attacks: RIO_ATTACKS, fallback: 'sweepL', special: 'slam', arena: '...' });
```

Para um lutador da forja: `BOSSES.renegado = { name: 'Renegado das Sombras', fig: 'renegado', /* golpes, clipes, arena */ };`, com o `dressL2a` chamado pela `task` da batalha. Cada id novo precisa de uma cor em `PAL` (`src/vfx/vfx.js`). `creature()` traz regras das Caçadas: sobrescreva `spared`, `art`, `win`, `lose`, `vs`. Retratos dos corpos em código: `fighters/rio`, `ouroboros`, `peao`, `torre`, `cavalo`.

## O que fica para a batalha

- Guardião com 9 m: precisa de `big`, `girth` e câmera própria (como `guardian.js`); a bolha refletora e o arco d'água da bíblia são efeitos da luta.
- Renegado: a nuca (ponto fraco) é `fig.rig.world('neck')`; `Unmaking.k` afina ou adensa a fumaça.
- Salazar: os raios verdes saem de `fig.rig.weapon.m` (a ponta fica em y = .395).
- Cavaleiro das Chamas: o movimento de peça de xadrez é da batalha; o modelo usa os clipes de qualquer lutador de espada.
