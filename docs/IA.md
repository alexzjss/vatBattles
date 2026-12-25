# Oficina: como uma IA cria e testa coisas neste jogo

Um comando só, `npm run ia`. Ele sobe o servidor sozinho (ou usa o que já está na porta 5199), fecha o que abriu e
grava imagens em `oficina/saida/` (fora do git). **Abra a imagem e olhe antes de dizer que ficou bom.**

```bash
npm run ia -- doutor --instalar   # máquina ou contêiner novo
npm run ia                        # lista os comandos
```

## O ciclo

1. `lista` para achar o id mais parecido com o que vai fazer.
2. `novo ...` cria um rascunho que já funciona.
3. Edite e olhe (`arma`, `skill`, `cenario`, `ver`), quantas vezes for preciso. Nada disso mexe no jogo.
4. Mostre antes e depois ao autor e ofereça opções (CLAUDE.md, "Como propor mudanças visuais").
5. Aprovado: leve para o jogo, `conferir`, `testar`, `npm run build`, commit.

| Criar | Ver | Rascunho em | Vai para o jogo em |
|---|---|---|---|
| `novo arma x` | `arma x` | `oficina/rascunhos/armas/` | `PROPS` (characters/props.js), `ITEMS` e `GEAR` (combat/gear.js), ícone em `ui/items/` |
| `novo skill x` | `skill x` | `oficina/rascunhos/skills/` | `SKILLS` (combat/skillset.js), `GEAR`, ícone em `ui/items/` |
| `novo cenario x` | `cenario x` | `oficina/rascunhos/cenarios/` | `src/world/`, `ARENAS` (world/arenas.js), clima em `moods.js` |
| `novo personagem x --de y` | `forjar x --de y`, `ver x --rascunho` | `forge/fighters/x.js` e `oficina/saida/modelos/x/` | `forjar x --publicar` e `docs/ROSTER.md` |

## Ver modelos

```bash
npm run ia -- ver musashi                                   # 10 vistas: corpo, busto, rosto, torso, quadril, mão, pés
npm run ia -- ver musashi --foco rosto,maos --modo arame     # cor | argila | facetas | arame | silhueta
npm run ia -- ver musashi --pose guarda                      # solto | A | guarda | <clip>:<segundos>
npm run ia -- ver musashi --comparar                         # modelo do jogo em cima, rascunho embaixo
npm run ia -- ver meu_novo --comparar --com musashi          # cópia contra o original
```

- **argila** mostra só a forma; **arame**, a malha; **silhueta**, se ele se reconhece de longe.
- Os modos sem cor não passam pelo shader do jogo: cotovelo, tecido solto e balanço do cabelo não aparecem neles.
- Poses próprias de chefe não estão aqui: use `lab.html` (README).

## Mais detalhe nos modelos 3D

**1. Miudezas (`forge/kit/detail.js`), onde está quase todo o ganho visível.** Peças que se colam numa superfície e
acompanham o osso: `costura`, `vivo` (debrum, gravação), `rebites`, `botoes`, `cadarco`, `placa` (lâminas de
armadura) e `fivela`. `anel(y)` e `punho(osso, osso, t)` dão os pontos em volta do tronco e de um membro.

```js
import { detail } from '../kit/detail.js';
const F = detail(b, A);                                    // b: o Builder da receita; A: o avatar
F.costura([[-.045, 1.40, .15], [-.045, 1.02, .15]], '#b8a58a', { fora: .032 });
F.botoes([[.012, 1.36, .15], [.012, 1.28, .15]], '#b08a46', { fora: .034 });
F.vivo(F.anel(1.02, { from: -70, to: 70 }), '#8a6a3a', { fora: .055 });
```

- `fora` é a distância do corpo nu. A roupa fica de .01 a .05: pequeno demais e a peça some dentro dela. Confira de perto.
- As peças seguem o corpo, não o tecido simulado: não ponha em barra de saia, capa ou manga solta.
- Confira também em `--pose guarda`: joelho e cotovelo dobrados são onde a peça atravessa.

**2. Subdivisão (`detail: 2` no `avatar()`, ou `forjar <id> --detalhe 2` para experimentar).** Corpo e roupas com
4× mais triângulos e costura mais fina. Medido no Musashi: 111 mil → 252 mil triângulos, de 1,4 para 2,8 MB, e o
efeito é pequeno (relevo dos músculos um pouco melhor, silhueta igual). Use só em quem aparece de perto e sozinho;
nunca em figurante (`lod` desfaz o ganho).

O padrão (sem `detail`) corta exatamente as mesmas peças de antes. A forja usa sorteio fixo por id: a mesma receita
dá o mesmo corte, então o antes e depois mostra só o que você mudou.

## Armas

`src/characters/armkit.js` monta a arma por partes: `lamina` (curva, fio, sulco, serra), `cabo` (fita, losango,
arame), `guarda` (disco, cruz, asas, copo), `pomo`, `joia`, `rebites`, `corrente`, `haste` e `montar`. Para peças
livres: `bar` (tubo por pontos), `plate` (chapa por contorno), `lathe` (torno) e `gem` (lâmina facetada por linhas),
ou qualquer geometria do three.js como `[geometria, cor, material, matriz]`.

A ficha mostra quatro lados, punho, ponta, na mão do herói (`--heroi`) e o ícone em tamanho grande e a 32 px.
Ao levar para o jogo, copie a função para `PROPS` e importe o kit em `props.js` por dentro dela, ou cole a lista de peças.

## Skills

`skill <id>` entra numa luta, para o chefe, dispara a skill e fotografa. `--quadros 16 --cada 6` controla a sequência,
`--dist` a distância, `--heroi` e `--chefe` quem luta. A saída diz o dano, a aura gasta e os estados por onde passaram.

## Cenários

`cenario <id>` tira oito vistas (quatro da câmera do jogo, beira do ringue, alto, plano aberto e piso), diz o custo
do pior quadro e lista superfícies grandes sem as texturas fotografadas. O modelo de `novo cenario` já segue o padrão
do CLAUDE.md (`prep()` com o material certo).

## Testar antes do commit

```bash
npm run ia -- conferir arma x     # o que falta registrar (também skill, personagem, cenario)
npm run ia -- testar              # build, ícones e texturas
npm run ia -- testar juntas       # quando mexer em pose, clipe ou proporção
npm run ia -- testar duelo        # quando mexer em combate (o robô usa sorte: repita antes de culpar)
```

## Forja

Precisa de Python com `bpy`, `pymeshlab`, `scipy` e `pillow` (`oficina/instalar.sh` cria `.venv-forja`; `PY=` aponta
outro). Um lutador sai em 5 a 15 s; com `--detalhe 2`, a primeira costura leva cerca de 1 min. As dobras desenhadas
(`cronos`, `omega`) precisam das fichas em `ART=`; sem elas o `forjar` reaproveita o `folds.webp` pronto.
