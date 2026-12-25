# Leva 2, Ato II (212 a 221)

Modelos prontos. **Nada está registrado no jogo** (`bosses.js`, `roster.json`, `chapters.js`): isso é das batalhas e capítulos.

Ver sem registrar: `npx vite --port 5199` e `lab-l2b.html?items=garras:idle:0,brok:idle:30` (parâmetros no começo de `src/lab-l2b.js`).
Refazer modelos: `PY=<python com bpy, pymeshlab, scipy, pillow> npm run forge -- <id>` (nenhum tem folha de dobras).
Refazer as artes: `node tools/l2b-art.mjs <id>`. Capturas em arenas do jogo: `OUT=pasta/ node tools/play.mjs tools/l2b-gallery.mjs` (com o `vite` na 5199).

## Lutadores (`forge/fighters/<id>.js`, `fighters/<id>/`)

| Cód. | id | Quem | Parado (`l2bPoses.js`) | Na mão | Peças (`fig.<nome>`) |
|---|---|---|---|---|---|
| 212 | `garras` | samurai de armadura lamelar, máscara, três lâminas em cada mão | `broad` | `kurotachi` (`fig.steel(false)` = só garras) | — |
| 213 | `harry` | uniforme escuro, meia capa verde, carretéis de fio nos pulsos | `ease` | `hunterkatana` | — (fios: `Threads`) |
| 214 | `asmodeus` | armadura vermelha, olhos vermelhos | `spear` | `asmolance` | — |
| 215 | `jack` | capuz; marcas próprias: cachecol vermelho-seco e relógio parado na corrente | `ease` | — | `blades`: `draw(true/false)` |
| 216 | `dean` | cabelo azul escuro, quimono claro | `ease` | `hyoto` | — |
| 217 | `brok` | gigante de gelo, 8,6× (uns 16 m), runas | `broad` | — | `stones`: `crack(i)`, `reset()`, `left`, `at(i, v)` |
| 218 | `hermione` | capa cinza com argola | `ease`; `offer` entrega o elmo | — | `helm`: `hold(true/false)`, `show(v)` |
| 219 | `sindri` | forma humana: ruivo, monóculo, capa escura | `ease` | — | — |
| 219 | `sindrianao` | forma de anão (mesmas cores, barba trançada) | `ease` | — | — |
| 221 | `cavazul` | armadura azul, amuleto, elmo fechado | `spear` | `azurelance` | `shield`: `show(v)` |

```js
import { l2bFighter, poseOf, L2B_POSES } from './characters/l2b/index.js';
const fig = await l2bFighter('brok'); scene.add(fig.group);
fig.rig.pos.set(0, 0, 0); fig.rig.yaw = 0;
fig.update(dt, poseOf('brok'));          // a cada quadro; move também as peças
fig.stones.crack(0);                     // testa; 1 e 2 são as têmporas
fig.stones.at(0, v);                     // posição no mundo, para o teste de golpe
```

As peças só existem quando o lutador vem de `l2bFighter`. Se ele vier do carregador normal do jogo
(`figure(id)` de um chefe), chame `dressUp(fig)` uma vez depois de criar.

## Jörmungandr (220, `src/characters/l2b/jormungandr.js`)

Só a cabeça colossal e o começo do pescoço (uns 17 m de altura), mais os anéis de cenário.

```js
import { Jormungandr, coils } from './characters/l2b/jormungandr.js';
const s = new Jormungandr(1); scene.add(s.group);
s.state = 'rise';      // 'idle' | 'rise' (sai do chão) | 'strike' (bote; acerta em 1,6 s) | 'die'
s.depth = 1;           // 0 à vista .. 1 sob o chão (em 'idle')
s.rig.pos.set(x, 0, z); s.rig.yaw = y; s.update(dt);
s.rig.world('head'); s.rig.world('mouth'); s.rig.world('eyeL');
scene.add(coils({ radius: 70, humps: 5 }));   // voltas do corpo no horizonte (camada de cenário)
```

A fuga pelo corpo da serpente (proposta da bíblia) não foi feita: é da batalha ou do cenário.

## Efeitos (`src/vfx/l2bFx.js`)

| Uso | Chamada |
|---|---|
| Fios de Harry | `t = new Threads(g.scene)`; `t.set(i, fig.rig.world('haL'), alvo, k)` (k 0..1); `t.update(dt)`; `t.dispose()` |
| Cavaleiro some (ou chega) em raios | `b = new BoltStep(g.fx, fig, { appear })`; `b.update(dt)` até `b.done` |
| Lança do Asmodeus com o dragão verde | o `LanceAura(g.scene, 'serpent')` de `vfx/ato1Fx.js`, se a cena pedir; `a.update(dt, fig.rig.weapon.m)` |

A névoa e o sumiço de Jack são da batalha; para invisibilidade há o `Cloak` de `vfx/prologueFx.js`.

## Registro

Em `src/combat/bosses.js` (dano, alcance e clipes são da batalha):

```js
BOSSES.garras = { name: 'Samurai de Garras', fig: 'garras', /* golpes, clipes, arena */ };
BOSSES.jack = { name: 'Jack, o Assassino', fig: 'jack', /* … */ };     // dressUp(fig) e fig.blades.draw(true)
BOSSES.brok = { name: 'Brok', fig: 'brok', big: 1, /* … */ };          // dressUp(fig) e fig.stones
BOSSES.cavazul = { name: 'Cavaleiro Azul', fig: 'cavazul', /* … */ };  // dressUp(fig): escudo
BOSSES.jormungandr = creature({ name: 'Jörmungandr', figure: () => new Jormungandr(), own: BODY, clips: stills({ strike: 3 }), attacks: /* … */ });
```

Como aliado de cena, basta o id em `then` do registro da batalha ou `l2bFighter(id)` na cena.
Cada id de chefe precisa de cor em `PAL` (`src/vfx/vfx.js`).

## Não verificado

- Os modelos foram vistos parados (e na pose de entrega da Hermione), não em golpes: rodar `node tools/joints.mjs -v` quando houver clipes.
- Nenhum passou por uma luta registrada.
- Brok é o modelo de gente ampliado; a escalada até o capacete precisa de pontos de apoio, que são da batalha.
