# Ato III, criaturas grandes (trecho l3-b)

Corpos prontos e **aprovados pelo autor** (galeria das criaturas grandes). Falta definir, para a batalha, que cor de armadura fere cada elemental. **Nada está registrado no jogo** (`bosses.js`, `roster.json`, `chapters.js`, `scenes.js`): batalhas e capítulos vêm depois que o autor aprovar as galerias.

Ver sem registrar: `npx vite --port 5199` e `lab-l3b.html?items=cerbero:idle:35,lobojoseph:lie:60&d=20&y=2` (parâmetros no começo de `src/lab-l3b.js`). Retratos: `node tools/l3b-art.mjs [id]`. Galeria: `node tools/l3b-galeria.mjs <pasta>`.

```js
import { L3_GRANDES } from './characters/l3/grandes.js';
const c = L3_GRANDES.cerbero(); scene.add(c.group);
c.rig.pos.set(x, 0, z); c.rig.yaw = a;
c.state = 'walk';                       // fora de uma luta
c.act = { id: 'flames', t: 0 };         // um golpe; t em segundos, avançado por quem chama
c.update(dt); c.fx?.(dt, camera);       // fx: fogo, raio, vapor, nuvem
c.dispose();                            // ao sair
```

Dentro de uma luta deixe `state` e `act` como estão e ponha `c.boss`: o corpo lê o golpe do chefe (`aid`, `at`) e a queda. Todos respondem a `rig.world('head' | 'chest' | …)` e têm `vol` (cápsulas).

| Cód. | id | O que é | Altura / porte | `state` | Golpes (`act.id`, instante do acerto) |
|---|---|---|---|---|---|
| P07 | `lobojoseph` | lobo branco de Joseph | 1,2 m | `idle walk run sniff lie howl dying` | `bite` .55 · `pounce` .8 · `howl` |
| 333 | `lobomonte` | a fera que uiva | 1,9 m | idem | idem |
| 333 | `cadaver` | o que sai do cadáver (traz a carcaça junto) | 2,7 m | `corpse idle walk dying` | `emerge` (3,4 s) · `claw` .6 e .95 · `slam` .9 · `howl` |
| 334 | `cerbero` | três cabeças, fogo, cauda em tridente, correntes | 4,5 m | `idle walk run dying` | `bite` .6, .85, 1.1 · `flames` 1 a 2.4 · `stomp` .9 · `tail` .8 |
| P01 | `bestaflauta` | a besta da flauta | ~24 m | `idle walk buried dying` | `emerge` · `beam` (acende até 2,2; raio 2,4 a 4,2) · `stomp` 1.1 · `tail` 1.3 · `claw` 1.0 |
| 326 | `monstrooceano` | Monstro do Oceano | ~85 m de comprimento | `idle swim submerged dying` | `breach` · `bite` 1.2 · `tail` 1.8 · `buck` 1.2 a 2.2 |
| 308 | `ventarok` | elemental de vento | ~17 m | `idle dying gone` | `punch` .9 · `slam` 1.3 · `gust` 1.2 a 2.8 · `bolt` 1.4 |
| 309 | `elementaltrevas` | elemental das trevas | idem | idem | idem |
| 310 | `elementaltempestade` | elemental da tempestade | idem | idem | idem (só ele solta o raio) |

## O que cada batalha usa

- **Besta da flauta:** `aim` (Vector3) aponta o raio; `beamK` (0..1) e `hitPoint` dizem se ele está saindo e onde bate. O dano e o escurecer da arena são da luta. As placas acesas são o único aviso.
- **Monstro:** `surface(x, z)` dá a altura do dorso no mundo (ou `null` fora dele); `scales[i].pos(v)`, `shatter(i)`, `exposed` (quantas já quebraram). A origem é a linha d'água; o mar é do cenário. No `buck` e na queda o dorso inclina e `surface` acompanha.
- **Elementais:** o alvo são os olhos, `eyes[i].pos(v)`; `eyes[i].open = 0` fecha um. `vol.eyeL` e `vol.eyeR` são as cápsulas. Não têm contorno de nanquim (são vento, pintados como os poderes) e não distorcem a imagem.
- **Cérbero:** `rig.world('mouthC' | 'mouthL' | 'mouthR')` são as bocas.
- Criaturas enormes precisam de câmera própria e de névoa afastada na arena: com `G.uFog` normal (18 a 95 m), a 100 m a cor lava.
- Os eventos de dano não estão nos corpos. Cada id novo em `bosses.js` precisa de uma cor em `PAL` (`src/vfx/vfx.js`).

## Como são feitos

`src/characters/l3/sculpt.js`: cápsulas fundidas viram uma malha contínua já com esqueleto; pelos, escamas e placas nascem da superfície (`blades`). Cada criatura tem o seu arquivo (`wolf.js`, `cerberus.js`, `rot.js`, `kaiju.js`, `leviathan.js`, `elemental.js`). A montagem leva de 0,2 a 0,8 s por corpo (medida no contêiner de desenvolvimento): monte antes da luta começar, não no meio.
