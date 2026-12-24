# Prólogo A: criaturas

Corpos, animações e efeitos prontos. **Nada está registrado no jogo** (`bosses.js`, `roster.json`, `chapters.js`): isso é da batalha.

Ver sem registrar: `npx vite` e `lab-pa.html?items=nsblade:twin:.62:30,voidwolf:orb:1:90` (parâmetros no começo de `src/lab-pa.js`).

## O que existe

| id | O quê | Corpo | Clipes / ids de golpe (instante do acerto, s) |
|---|---|---|---|
| `nightslasher` | forma inicial | `fighters/nightslasher` | `intro`, `forge` (cresce e cria a espada; trocar o corpo em `forge.swap` = 1,25), `chain` (.9), `die` |
| `nsblade` | com a espada | `fighters/nsblade` | `intro`, `taunt`, `chain` (.92), `twin` (.6, 1.16), `dash` (1.12; correr de `run` .5 a 1.05), `hurl` (agarra .62, solta 1.45), `wall` (de pé na parede, .5 a 1.8), `die` |
| `redfury` | Red Fury | `fighters/redfury` | `intro`, `taunt`, `claws` (.54), `slash` (.6), `pounce` (.9), `glide` (planar .4 a 2.1), `die` |
| `nswolf` | forma de lobo | `NightWolf` | `claws` (.62, 1.15), `pounce` (.95) |
| `voidwolf` | Lobo do Void | `VoidWolf` | `orb` (sai em 1,15), `sniff` |
| `golem` | cogumelo-golem | `MushroomGolem` | `cower` (vira cogumelos roxos), `bow`; sem ataque |
| `hatchling` | filhote | `Hatchling` | `bark`, `sleep`, `fly`; sem ataque nem morte |

Parado e andar: os de esqueleto usam `stance` e `STYLE` (`src/anim/prologueClips.js`); os de código leem a própria velocidade.
Ferido, postura quebrada e execução dos três com esqueleto são os de `bossClips`.

Os corpos com esqueleto são refeitos com `node forge/prologue.mjs` (sem Blender).

## Registro

Testado no jogo com um registro provisório (os sete viraram chefe, atacaram e morreram sem erro). Em `src/combat/bosses.js`:

```js
import { creature, stills, BODY } from './hunts/kit.js';
import { PROLOGUE_BODIES } from '../characters/prologue/index.js';
import { nightslasherClips, nsbladeClips, redfuryClips, NF, NSB, RFS, STYLE } from '../anim/prologueClips.js';

// com esqueleto: o modelo é carregado pelo id (fighters/<id>/model.glb)
BOSSES.nsblade = creature({ name: 'Nightslasher', clips: nsbladeClips, stance: NSB, style: STYLE.nsblade, blade: 1, attacks: NSBLADE_ATTACKS, arena: '...' });
// iguais: nightslasher (NF, STYLE.nightslasher), redfury (RFS, STYLE.redfury, blade: 1)

// corpo em código
BOSSES.voidwolf = creature({ name: 'Lobo do Void', figure: PROLOGUE_BODIES.voidwolf, own: BODY, clips: stills({ orb: 2 }), attacks: VOIDWOLF_ATTACKS, arena: '...' });
```

Cada id também precisa de uma entrada em `PAL` (`src/vfx/vfx.js`). As tabelas `*_ATTACKS` (dano, alcance, `kind`) são da batalha; use os instantes acima. `creature()` traz regras das Caçadas (`spared`, textos em inglês): sobrescreva `spared`, `art`, `win`, `lose`, `vs`.

## Efeitos (`src/vfx/prologueFx.js`)

Todos têm `dispose()`. `scene` é `g.scene`.

| Uso | Chamada |
|---|---|
| Nightslasher se parte como vidro e vira cinza | `s = new Shatter(fig, g.scene)` na morte; `s.update(dt)` até `s.done`. Esconde `fig.group`: religue ao reiniciar. A rachadura começa no pescoço (`from`) |
| Corrente de chamas | `c = new FlameChain(g.scene)`; a cada quadro `c.update(dt); c.set(fig.rig.world('haL'), alvo, k)` |
| Fumaça da forma inicial | `s = new Smoke(g.scene)`; `s.step(dt, fig.rig.pos)`; `s.rate = 0` para sumir |
| Aura azul da formação | `fig.power('#3a6cff', .5)` |
| Esferas do Lobo do Void | `o = new VoidOrbs(g.scene)`; em 1,15 s do `orb`, `o.fire(fig.muzzle(), alvo)`; `o.update(dt, alvo)`. Dano: testar `o.shots` e `o.kill(tiro)` |
| Red Fury invisível | `c = new Cloak(fig)`; `c.set(true, dt)` a cada quadro, `c.set(false)` para voltar. Pós-imagem: `fig.ghost(cor, .4)` |
| Criar a espada | `fig.steel(false)` esconde a arma de `nsblade` |

O golem também responde a `fig.fear = true` e `fig.bowing = true`; o filhote a `fig.nap`, `fig.bark = segundos` e `fig.fly = 0..1`. O salto do filhote rompendo a cúpula é da cena: mova `fig.rig.pos.y`.
A inclinação de `wall` supõe a parede às costas do chefe.
