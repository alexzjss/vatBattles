# Leva 1: personagens de cena do Ato I

Modelos prontos. **Nada está registrado no jogo** (`bosses.js`, `roster.json`, `chapters.js`): isso é das batalhas e capítulos.

Ver sem registrar: `npx vite --port 5199` e `lab-l1.html?items=morpheus:idle:0,supremo:idle:30,dragaofogo:fly:60` (parâmetros no começo de `src/lab-l1.js`).
Refazer modelos: `PY=python3 npm run forge -- <id>` (só as dobras desenhadas ficam de fora: nenhum tem folha). Refazer as artes: `node tools/l1-art.mjs <id>` com o `vite` na 5199.

## Lutadores (`forge/fighters/<id>.js`, `fighters/<id>/`)

| Cód. | id | Quem | Parado (`l1Poses.js`) | Na mão |
|---|---|---|---|---|
| 101 | `morpheus` / `morpheusm` | sem máscara (presa na têmpora) / com máscara | `ease` | — |
| 102 | `ayato` | haori branco e azul | `ease` | — |
| 103 | `ivan` | o olho de sete pontas no peito | `ease` | `hirehai` (`fig.steel(false)` esconde, antes da entrega) |
| 104 | `ravina` | o encapuzado | `ease`; `point` é o gesto de apontar | — |
| 104 | `espectro` | a criatura azul | `oni` | garras |
| 105 | `benjamin` | corcunda, caixas nas costas | `hunch` | — |
| 106 | `supremo` | pescoço longo com anéis | `lofty`; `turnHead` gira a cabeça | garras |
| 107 | `oni` | base (36 mil triângulos, para aparecer em bando) | `oni` | garras |
| 108 | `onifogo` | a mesma receita, maior e em brasa | `oni` | `brasa` |
| 111 | `suna` | Domino City | `ease` | — |
| 112 | `akashi` | Kodama | `ease` | `kodama` (katana) |

Cada um é um lutador da forja como outro qualquer:

```js
import { l1Fighter, poseOf, L1_POSES, turnHead } from './characters/l1/index.js';
const fig = await l1Fighter('supremo'); scene.add(fig.group);
fig.rig.pos.set(0, 0, 0); fig.rig.yaw = 0;
fig.update(dt, poseOf('supremo'));      // a cada quadro; ou L1_POSES.point etc.
turnHead(fig, angulo);                  // depois do update, em radianos (2π é a volta inteira)
```

Variações do Oni: outra receita de uma linha (`export default oni(false)` com outro `id`, escala e cores dentro de `forge/fighters/oni.js`).

## Criaturas (`src/characters/l1/wyverns.js`)

| Cód. | id | Quem | Altura de referência |
|---|---|---|---|
| 109 | `voador` | o que passa na tempestade: menor, cinza-azulado, com gelo | cerca de um homem e meio |
| 110 | `dragaofogo` | o do cubo de Azrael: cristas em lâmina, asas de couro | o dobro do voador |
| 110 | `dragaogelo` | o do cubo de Newt: cristais e penas | igual ao de fogo |

```js
import { WYVERNS } from './characters/l1/wyverns.js';
const d = WYVERNS.dragaofogo(); scene.add(d.group);
d.state = 'fly';   // 'idle' | 'walk' | 'fly' | 'breath' | 'die'
d.rig.pos.set(x, 0, z); d.rig.yaw = y; d.update(dt);
d.rig.world('seat'); d.rig.world('mouth');   // montaria e origem do sopro
```

O sopro é só a pose: o fogo e o gelo são efeito do trecho que usar. Não há sela nem a cena de sair do cubo.

## Registro

Para uma luta, em `src/combat/bosses.js` (dano, alcance e clipes são da batalha):

```js
BOSSES.supremo = { name: 'Supremo', fig: 'supremo', /* golpes, clipes, arena */ };
BOSSES.voador = creature({ name: 'Voador', figure: () => WYVERNS.voador(), own: BODY, clips: stills({ /* golpe: duração */ }), attacks: /* ... */ });
```

Como aliado de cena, basta o id em `then` do registro da batalha, ou `l1Fighter(id)` na cena. Cada id de chefe precisa de cor em `PAL` (`src/vfx/vfx.js`).
