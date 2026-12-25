# Leva 3, Ato III: personagens 1 (301 a 307 e 311)

Modelos prontos. **Nada está registrado no jogo** (`bosses.js`, `roster.json`, `chapters.js`, `scenes.js`, `gear.js`): isso é das batalhas e capítulos.

Ver sem registrar: `npx vite --port 5199` e `lab-l3a.html?items=satan:idle:0,garra:slam:75:1.3&d=16&y=1.6` (parâmetros no começo de `src/lab-l3a.js`).
Refazer modelos: `PY=python3 npm run forge -- <id>` (nenhum tem folha de dobras). Retratos: `node tools/l3a-art.mjs <id>`. Galeria: `node tools/l3a-galeria.mjs <pasta>`.

## Lutadores (`forge/fighters/<id>.js`, `fighters/<id>/`)

| Cód. | id | Quem | Parado (`l3aPoses.js`) | Na mão | Posto por cima |
|---|---|---|---|---|---|
| 301 | `satan` | armadura negra, chifres, olhos vermelhos (só cena) | `lord` | — | — |
| 302 | `ira` | Pecado da Ira (chefe): vermelho escuro, garras longas | `wrath` | garras | — |
| 303 | `barqueiro` | manto negro, capuz sem rosto | `ferry` | `bastao` (luz na ponta) | — |
| 304 | `trovao2` | segundo Trovão Branco: a armadura do `trovao` em preto e branco, com outro capacete | `thunder` | — | — |
| 305 | `jackward` | capitão Jack Ward | `ease` | — (alfanje na bainha) | — |
| 306 | `mona` | Mona Aristmongard, com o Codex na cintura | `still` | — | brilho espectral (`Aura`) |
| 307 | `gadreelaliado` | Gadreel aliado: o modelo do `gadreel` com a espada às costas | `ease` | — | — |

```js
import { l3aFighter, dressL3a, poseOf } from './characters/l3/a.js';
const fig = await l3aFighter('mona'); scene.add(fig.group);
const extra = dressL3a('mona', fig, scene);                     // o brilho não vem no model.glb
fig.update(dt, poseOf('mona')); extra.step(dt, camera);         // a cada quadro
extra.dispose();                                                // ao sair
```

## Corpos em código (`src/characters/l3/`)

| Cód. | Chave em `L3A_CREATURES` | Classe | Controle | Acerto / duração |
|---|---|---|---|---|
| 303 | `barco` | `Barco` (`barco.js`) | `rig.pos`, `rig.yaw`; `sway` 0 em terra; `deck` é a altura do piso | — |
| 311 | `garra` | `GarraHades({ size })` (`garra.js`) | `state` `null` (lê o chefe), `'idle'`, `'dying'`; `act = { id, t }` | `grab` 1,0 / 2,2 · `slam` 1,3 / 2,6 · `sweep` 1,1 / 2,4 |

O barqueiro em pé no barco: `fig.rig.pos.y = barco.deck` (com o balanço, somar `barco.body.position.y`).
A mão alcança cerca de 2,5 m à frente. No acerto a ponta fica a 1,4 m (`grab`), 0,5 m (`slam`) e 1,0 m (`sweep`) do chão.

## O que fica para a batalha

- 302: ficar mais forte a cada golpe recebido (bíblia) é regra da luta; o modelo usa os clipes de lutador desarmado.
- 311: registrar com `creature()` (`hunts/kit.js`), dano e marcas no chão são da luta.
- Cada id novo de lutador precisa de uma cor em `PAL` (`src/vfx/vfx.js`); o brilho do 306 precisa entrar em `warm()` se for usado em luta.
