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

4. Ponha `portrait.webp` com fundo transparente em `fighters/<id>/` e confira em `lab.html?items=<id>:idle:0:20,<id>:A:0:180`.

## Herói

`fighters/<id>/fighter.json` traz nome, textos, `palette`, `stats` e `moves`: `katana`, `spear` ou `sword`. O campo `tune` troca qualquer número do estilo. Acrescente o id em `heroes`, em `fighters/roster.json`.

O estilo também decide a habilidade e o elemento: hoje `katana` é raio, `spear` é ácido e `sword` é vento. Um elemento novo exige código em `src/combat/player.js`.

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

Golpes com efeitos próprios usam `cues: [[tempo, (chefe, jogo) => ...]]`, sem mexer em `boss.js`.

O terno do Azazel é o casaco de `hunter()` com `suit: 1`: mangas justas, calça reta e sapato. `veil`, em `face`, pinta a sombra do chapéu no rosto.

Trecho de corrida: um cenário com `track` (`src/world/descent.js`) prende o herói a um caminho, e a `task` cuida da câmera, dos perigos e do fim. O herói fica sempre na altura 0 e é o cenário que sobe. O exemplo é `src/combat/escape.js`; `solo: 1` esconde as barras do chefe e `prompt` mostra uma dica de botão.

## Vários inimigos

`src/combat/squad.js` põe vários inimigos em cena. `g.boss` continua sendo um só: o que o herói está encarando. `Squad` troca quem é, move e desenha os outros, e dá a vez de atacar a um por vez. O exemplo é `src/combat/square.js`.

1. Registro em `bosses.js` com uma fase só e `shield` se ele tiver escudo (peça em `props.js`).
2. Na `task`: `new Squad(g, n, { down, hit, hunt })`, com `n` figuras reaproveitadas; `send(de, para)` traz mais um; `drill(dt, golpes)` escolhe quem ataca. `foes`, `render` e `dispose` da `task` são chamados pelo jogo.
3. Na receita do modelo, `lod: 34000` limita os triângulos do corpo. Figuras assim não têm pano solto.

`src/combat/folk.js` são os civis: dois modelos, `citizen` e `citizena`, tingidos em seis visuais por `LOOKS`.
