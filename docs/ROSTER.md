# Novo personagem

Tudo é feito à mão e de graça: uma receita em código, uma simulação de tecido no Blender e as dobras copiadas do seu próprio desenho. Nenhum serviço externo recebe a arte.

## Modelo

1. **Receita**, `forge/fighters/<id>.js`. Parte do corpo base e corta as roupas como moldes. Copie o personagem mais parecido.
   - `avatar({...})` define proporções, queixo, olhos e sobrancelhas.
   - `b.mesh(body.clip(...).push(...), { color, sim })` corta uma peça. Com `sim`, a peça é costurada e cai com a gravidade.
   - `traced(...)` monta o cabelo a partir das pontas medidas no desenho, em % da imagem. Para um penteado próprio, use `b.lock` mecha por mecha, como em `omega.js`.
   - `cloth` lista o que balança durante o jogo: capa, abas do casaco.
2. **Dobras**, `forge/fighters/<id>.trace.json`. Diz onde ficam tronco, pernas e capa no desenho de frente e de costas, e quais cores são luz, sombra e nanquim. Sem um desenho limpo, deixe `views` vazio e pinte as dobras em `brush`, como em `omega.trace.json`.
3. **Forjar**:

```bash
ART=/pasta/dos/desenhos PY=/venv/bin/python npm run forge -- <id>
```

Requer Python com `bpy`, `pymeshlab`, `scipy` e `pillow`; no Linux, também `libopengl0`. A primeira vez leva perto de um minuto. Depois, só as peças alteradas são simuladas de novo.

4. Ponha em `fighters/<id>/` a `splash.webp` (recorte com fundo transparente) e a `face.webp` (quadrado no rosto, 192 px). Em `fighter.json`, `focus: [x, y]` diz onde ficam os olhos na splash, de 0 a 1. Confira o modelo em `lab.html?items=<id>:idle:0:20,<id>:A:0:180`.

## Herói

`fighters/<id>/fighter.json` traz nome, textos, `palette`, `stats`, `element` (`Lightning`, `Corrosion` ou `Wind`) e `moves`, o estilo da arma do modelo. O campo `tune` troca qualquer número do estilo. Acrescente o id em `heroes`, em `fighters/roster.json`.

Um elemento novo exige código em `src/combat/player.js`.

### Armas

O estilo vem da arma equipada, não do herói. Estilos: `katana`, `sword`, `rapier`, `drill`, `hatchet`, `karate`, `brawl`, `sambo`. Para uma arma nova:

1. O corpo dela em `src/characters/props.js` (`arm: 1` a prende no antebraço; `bare` é não ter arma).
2. Os números em `MOVES` (`src/combat/tuning.js`) e a forma dos golpes em `SHAPE` (`src/combat/arts.js`).
3. Os clipes em `src/anim/weaponClips.js` ou `fistClips.js`, ligados em `playerClips.js`. Os tempos de dano são iguais para todos (`AT`, em `strikes.js`).
4. O item em `ITEMS` e quem pode levá-lo em `GEAR` (`src/combat/gear.js`), com um ícone em `src/ui/icons.js`.

Veja uma pose em `lab.html?items=shinkai:l1:.15:60:drill` e teste os golpes com `HERO=shinkai WEAPON=drill node tools/play.mjs tools/arts.mjs`.

### Skills próprias

`GEAR`, em `src/combat/gear.js`, diz o que cada herói pode equipar e com o que começa. Todo herói precisa de uma entrada. Cada skill é uma entrada em `SKILLS`, em `src/combat/skillset.js`, com nome, ícone (`src/ui/icons.js`), custo e números. O HUD, o toque e a tela de equipamentos leem essas listas sozinhos. Há quatro tipos:

- **Golpe**: tem `art`, no mesmo formato de `src/combat/arts.js`, mais `pal` (cores próprias), `tick` (efeito a cada passo) e `chill` num acerto (congela).
- **Reforço**: tem `time` e `clip`, e precisa de `cast_<id>()` em `src/combat/skills.js` com o efeito visual da ativação.
- **Passo**: tem `dist`, `gone`, `safe` e `next`.
- **Feixe**: tem `ray`, um raio que se carrega, mira e arrasta. Cada campo está explicado no começo de `src/combat/ray.js`.

`quick: 1` marca uma defesa, que pode interromper um golpe como a esquiva. Skills com `form` não são equipadas: `slots`, em `FORMS`, diz quais espaços elas ocupam durante a forma. `with` exige heróis na equipe. `sick` soma Doença. `cool` é a espera, em segundos, até usar de novo; `once: 1` limita a um uso por combate.

`form`, em `fighter.json`, diz em que forma o despertar transforma o herói (`FORMS`, em `src/combat/skillset.js`). Sem `form`, o herói não se transforma. A cena usa a animação `forma` dele, em `src/anim/heroPoses.js`.

## Chefe

1. Lista de golpes: `src/combat/omega.js` é o exemplo comentado. `kind: 'p'` pode ser aparado, `'r'` só esquivado.
2. Clipes: `src/anim/omegaClips.js`. `cuts([['l1', .5], ...])` recorta os golpes de katana e encaixa cada corte no tempo do dano.
3. Registro em `src/combat/bosses.js`, cor em `PAL` (`src/vfx/vfx.js`) e id em `bosses`, em `fighters/roster.json`.

Com `hp` e `winAt` no ajuste, o chefe usa uma barra só e a luta termina naquele nível. Sem eles, usa `phaseHp`, uma barra por fase. O número de fases é o de entradas em `phases`; `w`, `rate`, `gap` e `opener` precisam de um valor para cada uma. Com `spared: 1` o chefe se rende em vez de morrer.

Montaria: `beast` liga o dragão (`src/characters/dragon.js`) e `rideFrom` diz em que fase ele chega. Golpes com `foot: 1` tiram o chefe da sela enquanto o dragão ataca do alto. Veja `src/combat/trovao.js`.

## Batalha fixa

Um encontro com regras próprias, fora das listas de chefes. O exemplo é `ritual`:

1. Registro em `src/combat/bosses.js` com `battle: 1` e `fig`, o id do lutador que empresta modelo, nome e retrato. Cor em `PAL`.
2. Modo em `MODES` (`src/ui/front.js`) com `foes: ['<id>']`, e o nome no cartão de modos em `go()`.
3. `task`: uma classe com o objetivo além da vida do chefe e as saídas da luta. O cabeçalho de `src/combat/ritual.js` lista os métodos que o jogo chama. A barra aparece sozinha embaixo da vida do chefe.

Um cenário com `open`, `R` (raio da luta), `rim` (onde o piso acaba) e `wall(ângulo)` tem borda aberta: o herói pode cair e o jogo chama `task.fell()`. O exemplo é `src/world/spire.js`.

Uma batalha pode continuar em outro lugar, com outro chefe: `next()` da `task` devolve `{ boss, arena, drop }` e `Game.shift()` faz a troca, mantendo vida, energia e tempo. Os outros chefes da batalha vão em `then`, para carregarem junto. O exemplo é `src/combat/azazel.js`.

A batalha dos dragões tem três arquivos: `src/combat/trent.js` (a ponte, e os golpes de Trent), `src/combat/sky.js` (no ar) e `src/combat/keep.js` (as ruínas, com Cronos). Os cenários são `src/world/bridge.js`, `heights.js` e `keep.js`. `fighters/trentface` é o Trent sem o elmo, da mesma receita, e só aparece no fim. Uma `task` com `ult()` recebe o botão do supremo antes do herói; é assim que os quatro são chamados. `entering` diz se a entrada ainda corre, para quem dirige a câmera a luta toda. `breath: [de, até]`, num golpe, é o tempo em que ele enche os pulmões; `volley()` põe flechas no ar e as solta uma a uma. `src/characters/wyrm.js` é o Dragão Negro provisório: o corpo do Charlie em outra cor.

Herói montado: `saddle(P, dragão, passo)`, em `src/combat/mount.js`, prende um `Player` à sela, troca o passo dele pelo da `task` e deixa os clipes tocarem só da cintura para cima; `unseat(P)` desfaz. A luta aérea inteira está em `src/combat/sky.js`, com os números em `TUNE.sky`, e o cenário em `src/world/heights.js`. `keys`, na `task`, troca a lista de botões da tela.

Neve no chão: material 21 em `cel.js`. `dust`, no cenário, dá a cor da poeira que os golpes levantam.

Splash a partir do modelo: em `lab.html`, `paint('#000000')` e `paint('#303030')` devolvem o mesmo instante em dois fundos, e a diferença entre eles é a transparência.

Golpes com efeitos próprios usam `cues: [[tempo, (chefe, jogo) => ...]]`, sem mexer em `boss.js`.

O terno do Azazel é o casaco de `hunter()` com `suit: 1`: mangas justas, calça reta e sapato. `veil`, em `face`, pinta a sombra do chapéu no rosto.

Chefe gigante: `big` (tamanho dos sinais na mão; ele não pode ser lançado, agarrado nem entrar em choque) e `girth` (metros somados a toda distância entre ele e o herói). `own` é um objeto com métodos que substituem os de `Boss` só para esse chefe. Uma `task` com `exec()` troca a execução por uma cena própria, e `seals` acende as palavras embaixo da vida. O exemplo é `src/combat/guardian.js`; a corrente física está em `src/world/chain.js` e o modelo em `forge/fighters/guardian.js` (a altura é `scale`).

Distorção da imagem: `g.fx.lens.add(ponto, raio, força, duração)` (`src/vfx/lens.js`) entorta o que está na tela em volta de um ponto do mundo. `Limb` (`src/characters/limb.js`) mostra só um braço de um lutador em outro lugar. Palavras novas entram em `WRIT`, em `src/world/seals.js`, como contornos SVG. Os três são usados em `src/combat/crono.js`.

Arma que é parte do corpo: o braço de lâmina do Mamon é geometria presa ao osso `fwR` em `forge/fighters/mamon.js`, sem `weapon`. O rastro e o brilho dele saem de `edgeAt()`, em `src/combat/mamon.js`. `marks`, em `face`, desenha marcas no rosto por cima da pintura.

Trecho de caminhada, sem inimigo: `src/combat/kansas.js` e `src/world/woods.js`. `unarmed: 1` na `task` abaixa a arma e deixa só a esquiva, `cold: 1` no registro pula a tela de VS, e `far` no cenário deixa a câmera ir além do raio normal.

Caminhada antes da batalha: um arquivo em `src/world/roads/` e uma linha em `ROADS` (`roads/index.js`), com o id do chefe como chave. A classe é `walk(Cenário)`, que herda o céu, a luz e as cores da arena. `trail()` descreve o caminho (`mid`, `half`, recuos em `nooks`, obstáculos em `solids`, subida em `rise`), `things(T)` lista os objetos com nome, texto e dica, e `lay(add, R, T)` monta o cenário. `pass(P, g, dt)` roda enquanto o herói anda e `live(dt)` a cada quadro. A estrada vai de z = 56 a z = -48. Uma descida em espiral usa `road(o)` devolvendo um `SpiralTrail` (veja `roads/temple.js`): z continua sendo a distância andada. As dicas repetem as de `lose`, em `bosses.js`: mude nos dois lugares.

Sala que não é redonda: `fit(lutador, dt, herói)` no cenário segura os dois dentro das paredes e fora dos móveis, e `eye` esconde a parede que ficar entre a câmera e a luta. `ward(P)` na `task` pode anular golpes de sangue. `post.fx.dark` apaga tudo que não brilha sozinho. O exemplo é `src/world/parlor.js` com `src/combat/reaper.js`.

A Sombra do Mal (`fighters/shade`, receita em `forge/fighters/shade.js`) serve a mais de uma batalha. Com o sabre: `shadeClips` e a guarda `SH` (`src/anim/shadeClips.js`). Sem ele: `fig.steel(false)` e a guarda `SHB`. `seal(id)` na `task` recusa uma skill (devolve o motivo) e `fizzle(id)` mostra a recusa; `dark: 1` no registro troca fogo e faíscas por fuligem. Fogo de cenário: `tongues()`, em `src/world/parlor.js`.

Trecho de corrida: um cenário com `track` (`src/world/descent.js`) prende o herói a um caminho, e a `task` cuida da câmera, dos perigos e do fim. O herói fica sempre na altura 0 e é o cenário que sobe. O exemplo é `src/combat/escape.js`; `solo: 1` esconde as barras do chefe e `prompt` mostra uma dica de botão.

Trecho de exploração: `src/world/prison.js` e `src/combat/prison.js`. `use()` da `task` recebe o golpe pesado antes do jogador (alavancas, tochas). `ROOMS` são os andares em que o herói sai da escada e anda livre. `check()` grava o ponto de retorno. No registro do chefe, `shade: 1` desenha a figura emprestada só como vulto e `art` diz a pasta das imagens dela em `fighters/`.

Tochas que iluminam a pedra: `Torches` (`src/world/torch.js`). O vulto que ronda e ataca do escuro é `Haunt` (`src/combat/haunt.js`), classe base das duas partes da prisão. Investida em linha reta que o cenário pode parar: `X09` (`src/combat/x09.js`) com `snares` e `crosses()` de `src/world/den.js`.

A Sombra de mãos vazias é `depths` (`src/combat/depths.js`): usa o modelo `shade` com `fig.steel(false)` e os clipes de `src/anim/gripClips.js`. Cair e voltar pela escada fica em `Brink.fell` e `Brink.climb`, com o cenário `src/world/abyss.js`.

A paleta `x09`, em `vfx.js`, é o vermelho da energia da Besta de Kansas; use a mesma onde ela aparecer.

O Castelo Maquiavel é a batalha com mais trocas: `castle.js` (masmorras), `hall.js` (soldados e Bruce), `alkor.js`, `omen.js` (Agouro e Alice) e `flight.js` (fuga). Os cenários são `dungeon.js`, `dome.js`, `crypt.js` e `gallery.js`. `extras`, no registro do chefe, lista figuras que só entram em cena (Alice, Alice livre, Alkor sem elmo). Alice é um `Actor` com um alvo em `g.things`; `first: 1` faz o golpe do herói preferi-la ao chefe quando ela está mais perto ou na direção do controle.

A Brecha do Eclipse usa `mine.js` (The Icebound e a porta que ele carrega), `camp.js` (soldados, torre, fogueiras e a classe `Frost`, da Mordida Gélida) e `rift.js` (The Hooded One). Os cenários são `world/mine.js` e `world/camp.js`. Em `world/camp.js`, `eTo` move a Lua (0 longe, 1 eclipse total, 2 passou), `tearTo` abre a brecha, `pull` a faz puxar e `run` é a velocidade dos relógios.

`ui/gauges.js` cria barras pequenas extras: `gauges.set('me' ou 'boss', id, { label, text, k, state })`; sem o último argumento a barra some.

## Corpo próprio e criatura colossal

O exemplo é a Besta de Kansas.

- `figure`, em `bosses.js`, é uma função que devolve o corpo quando ele não é um lutador da forja. Ele precisa responder aos nomes de um lutador: `u`, `group`, `rig.world`, `rig.vol`. O da Besta é `src/characters/beast.js`: sem clipes, recebe alvos para mãos, cabeça e caudas e se dobra até eles. A malha sai de `node forge/beast.mjs` (`draft` para um rascunho rápido), com o esqueleto de `src/characters/beastbones.js` e o material de `src/render/pelt.js`.
- O chefe fica fora da arena. `B.pos` não é onde ele está, e sim o chão sob a parte que o herói encara (`B.part`); por isso golpes, avanço e skills funcionam sem mudança. `expose(parte, segundos)` abre uma parte.
- `frame(pos, look, dt, t)` assume a câmera da luta e da entrada, e `bulk()` devolve as cápsulas em que o herói esbarra.
- `ult`, em `bosses.js`, troca a cena do supremo (`src/combat/colossus.js`).
- No cenário, `far` é até onde a câmera pode ir e `leave()` desfaz o que ele mudou nos valores comuns. `src/world/throng.js` desenha uma multidão ao longe em uma só chamada.

## Criaturas sem Blender

`forge/creatures.mjs` monta humanoides (Wendigo, Frogman, Cavaleiro) direto no esqueleto dos lutadores, com formas simples, como o boneco. Eles usam os clipes, as quedas e os arremessos de qualquer chefe.

O que não tem forma de gente é um `Creature` (`src/characters/hunts/creature.js`): o corpo é feito em código, responde aos nomes de um lutador (`rig.world`, `rig.vol`) e se move lendo o estado do chefe em `animate()`. No registro: `figure`, `own: BODY` e clipes `stills({ golpe: duração })`, só para marcar o tempo (`src/combat/hunts/kit.js`).

A Fronteira (`src/combat/frontier.js`) junta três modelos numa batalha: corpo próprio gigante (`characters/judge.js`, com `JUDGE` em `combat/rhadamanthus.js`), dois chefes diferentes no mesmo `Squad` (`combat/court.js`, quarto argumento do construtor e `who` em cada golpe) e um chefe com cena fora da arena (`combat/sirius.js`: o herói escala uma parede construída acima do salão, porque a câmera nunca desce abaixo do chão). `open` num cenário quer dizer borda aberta: não use o nome para outra coisa.

## Vários inimigos

`src/combat/squad.js` põe vários inimigos em cena. `g.boss` continua sendo um só: o que o herói está encarando. `Squad` troca quem é, move e desenha os outros, e dá a vez de atacar a um por vez. O exemplo é `src/combat/square.js`.

1. Registro em `bosses.js` com uma fase só e `shield` se ele tiver escudo (peça em `props.js`).
2. Na `task`: `new Squad(g, n, { down, hit, hunt })`, com `n` figuras reaproveitadas; `send(de, para)` traz mais um; `drill(dt, golpes)` escolhe quem ataca. `foes`, `render` e `dispose` da `task` são chamados pelo jogo.
3. Na receita do modelo, `lod: 34000` limita os triângulos do corpo. Figuras assim não têm pano solto.

Para misturar tipos (cada um com registro, golpes e clipes próprios), crie os `Boss` antes em `g.boss.pool` e estenda `Squad`: o exemplo é `src/combat/akademia.js`. Uma figura só aceita arma por código (`fig.arm(prop)`) se o modelo já trouxer uma (`weapon` na receita).

`src/combat/folk.js` são os civis: dois modelos, `citizen` e `citizena`, tingidos em seis visuais por `LOOKS`.

Aliado de batalha: `task.guest` é o id de quem ocupa o botão do segundo parceiro, e `task.call(i)` responde a ele. O exemplo é `Hunter`. Cenas com botão no tempo certo usam `task.beat`, que o jogo desenha como um anel.

## Kaiser

Modelo em `forge/fighters/kaiser.js`. Hoje só aparece no Cataclismo de The One; não é jogável. O estilo previsto para quando entrar em combate é **luta sem armas com fogo vermelho** (`moves: karate`, `element: Fire` em `fighter.json`; o elemento Fire ainda não tem efeito no código do jogador).

Para usá-lo em outra batalha: ponha `'kaiser'` no `then` do registro, use a figura `g.figs.kaiser` com os clipes de `src/anim/kaiserClips.js` (`KS` é a postura) e acenda o poder com `Ember` (`src/characters/kaiser.js`): `on(fig)`, `step(dt)` a cada quadro e `off()`.

## O Gigante Vermelho (capítulo `giant`)

- **Travessia:** `src/world/redwaste.js` (céu, areia e coliseu), `src/world/roads/redway.js` (deserto, ponte que toca sozinha, colina do empalado), `src/combat/redroad.js` (a caminhada e o final dela) e `src/world/lance.js` (a Lança do Empalador do Abismo).
- **Luta:** `src/combat/redgiant.js` (golpes, `GIANT` e a `task` `Stand`), `src/anim/redgiantClips.js` e a receita `forge/fighters/redgiant.js`, que também define a espada dele (`WEAPONS.redsword`), sem mexer em `tailor.js`.
- A armadura não tem ponto fraco: o último pedaço da barra (`winAt`) não sai. Ali, quebrar a postura o põe de joelho por um tempo; o herói corre até a lança e a pega com o botão de agarrar.
- **Arremesso:** o gigante se levanta enquanto o herói mira no rosto (mouse, analógicos, teclas de movimento ou arrastando o dedo) e atira com o golpe leve ou pesado. O acerto gasta o elemento do herói até o fim da cena. Errar, desistir com a esquiva ou deixar a espada dele descer devolve a lança ao lugar.
- `node tools/testpage.mjs <pasta>` monta uma página de teste privada com atalho para cada etapa.
