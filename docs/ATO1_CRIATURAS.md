# Ato I: criaturas e a Lança da Criação

Corpos, animações e efeitos prontos. **Nada está registrado no jogo** (`bosses.js`, `roster.json`, `chapters.js`, `gear.js`): isso é das batalhas e capítulos.

Ver sem registrar: `npx vite --port 5199` e `lab-a1.html?items=wolf:idle:0:35,snow:stompL:1.2:-50&d=12&y=1&cold=1` (parâmetros no começo de `src/lab-a1.js`).

## O que existe

Corpos em código (`src/characters/ato1/`), feitos sem Blender: um escultor (`sculpt.js`) funde formas numa malha única com esqueleto, e `quad.js` (um `Creature`) planta as patas por IK.

| Chave em `ATO1_BODIES` | Classe (opções) | Capítulo | Parado e andar | Poses e golpes (instante do acerto, s / duração) | Morte |
|---|---|---|---|---|---|
| `snow` | `SnowElemental({ height = 25 })` | 1.3 | sim | `stompL`, `stompR` (1.55 / 2.8), `avalanche` (2.3 / 4.0), `shake` (sacode; cheio em 1.1 / 3.2) | desaba: joelhos, depois a cabeça |
| `fubuki` | `Fubuki({ size = 1 })` | 1.3 | sim, corre | `state = 'sit'`, `bark = segundos` | companheiro, sem cena de morte |
| `wolf` | `ValleyWolf({ size = 1.28 })` | 1.4 | sim, corre | `bite` (.75 / 1.5), `pounce` (1.05 / 2.0), `ward` (.45 / 2.6, ergue o escudo) | cai de lado |
| `horse` | `FlameHorse({ size = 1.05 })` | 1.5 | sim, galopa | `state = 'rear'` (empina, 2 s) | cai e se desfaz em fogo |

Andar e correr saem do deslocamento de `fig.rig.pos`: mova o corpo e as patas acompanham. Ferido, postura quebrada, execução e morte saem do `st` do chefe. Fora de uma luta (cenas), use `fig.state` (`'sit'`, `'rear'`, `'dying'`...) e `fig.act = { id, t }`; `fig.update(dt)` a cada quadro. `fig.dispose()` ao sair.

Pontos: `fig.rig.world('head' | 'chest' | 'mouth' | 'haL'...)`; o cavalo tem `'seat'`. Cápsulas de colisão em `fig.vol`.

### Escalar o Elemental

`fig.rungs` degraus de cristal (7) sobem cada lado: `fig.hold(i, 'l' | 'r', v)` (0 = pata, 6 = testa) e `fig.eye(0 | 1, v)` dão posições no mundo, que acompanham a animação. Os nomes estão em `fig.holds`. A escalada em si (agarrar, andar, cair) é da batalha; `shake` sacode quem sobe (`fig.shaking`, 0..1, diz a força; a neve que voa é `SnowBurst.shed(fig, fig.shaking, dt)`); `broken` deixa a cabeça baixa.

## Registro

Testado no jogo com um registro provisório só na memória da página (lobo, Elemental e cavalo viraram chefe, atacaram e chegaram ao ajoelhado sem erro). Em `src/combat/bosses.js`:

```js
import { creature, stills, BODY } from './hunts/kit.js';
import { ATO1_BODIES, WOLF_CLIPS, SNOW_CLIPS } from '../characters/ato1/index.js';

BOSSES.vale = creature({ name: 'Lobo', figure: () => ATO1_BODIES.wolf(), own: BODY, clips: stills(WOLF_CLIPS), attacks: WOLF_ATTACKS, fallback: 'bite', special: 'pounce', arena: '...' });
BOSSES.neve = creature({ name: 'Elemental de Neve', figure: () => ATO1_BODIES.snow(), own: BODY, clips: stills(SNOW_CLIPS), attacks: SNOW_ATTACKS, fallback: 'stompL', special: 'avalanche', arena: '...' });
```

Cada id precisa de uma entrada em `PAL` (`src/vfx/vfx.js`). As tabelas `*_ATTACKS` (dano, alcance, `kind`) são da batalha; use os instantes da tabela (`WOLF_HITS`, `SNOW_HITS`). `creature()` traz regras das Caçadas: sobrescreva `spared`, `art`, `win`, `lose`, `vs`. O Elemental pede `big`, `girth` e câmera própria (veja `guardian.js` e o corpo colossal em `docs/ROSTER.md`): com o registro simples o herói fica entre as patas.

## Efeitos (`src/vfx/ato1Fx.js`)

| Uso | Chamada |
|---|---|
| Fogo do cavalo (sem isto ele não queima) | `f = new HorseFire(g.scene, fig)`; `f.update(dt)` a cada quadro |
| Escudo de placas do lobo | `s = new HexShield(g.scene, { size: fig.size })`; `s.update(dt, fig.rig.pos, fig.rig.yaw)`; `s.raise()`, `s.lower()`, `s.hit(ponto)`, `s.shatter()`. `s.standing`, `s.radius`, `s.ahead` para o teste de bloqueio, que é da batalha |
| Pisão e avalanche | `n = new SnowBurst(g.fx)`; `n.stomp(fig.rig.world('haL').setY(0), 12)` no acerto; `run = n.avalanche(de, direção, { length, width, speed })`; `n.update(dt)`. `run.front` e `run.width` para o dano |
| Lança viva | `a = new LanceAura(g.scene, 'ra' \| 'serpent')`; `a.update(dt, fig.rig.weapon.m)` |

Todos têm `dispose()`. `warm(scene, renderer, cam)` compila os materiais no carregamento; ao registrar, chame-o (ou junte a `VFX.warm`, em `power.js`).

Montaria de John: `seat = horse.at('seat')`; `john.rig.pos.copy(seat); john.rig.pos.y -= .80 * john.rig.scale`, com as pernas de `RIDE` (`src/anim/trovaoClips.js`), como em `combat/hunts/horse.js`.

## Lança da Criação (`src/characters/props.js`)

`prop('lancara')` e `prop('lancaserp')`, no formato das outras armas (palma na origem, +y até a ponta).

**Thomas luta com ela** (pedido do mestre): itens `lancara` e `lancaserp` em `gear.js`, no menu de equipamento dele, com o estilo `lance` (`src/anim/lanceClips.js`; números em `MOVES.lance`, desenho dos golpes em `SHAPE.lance`). Com ela os cortes e estocadas são da lança; dos chutes dele ficam a subida, a rasteira, o salto para trás e o golpe atrasado. Quem leva o item tem `live`, e `Player` mantém o `LanceAura` na arma. Estão livres no menu; para só liberar no 1.5, marque `found: 1` e responda em `BOON.has`.
