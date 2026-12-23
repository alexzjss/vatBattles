# Menu

Título, menu principal, capítulo (Campaign) ou modo (Duel), personagens, equipamentos, luta. Training vai direto aos personagens. Tudo antes da luta fica em `src/ui/front.js` (lógica), `src/ui/front.css` (visual) e nas seções de `play.html`.

## Modos

`MODES`, em `front.js`. `team` é o máximo de heróis (sem ele, um só). `foes` é o máximo de chefes, ou `'all'` para o elenco inteiro em ordem. `fixed` é a campanha: o chefe vem do capítulo. As opções do menu principal estão em `MENU`.

A escolha fica em `game.setup`: `{ mode, team: [ids], foes: [ids] }`. O primeiro de cada lista começa. Em luta, `game.reserve` são os heróis de pé que esperam: eles aparecem como parceiros e entram, em ordem, quando o atual cai (`tagIn`). Entre chefes, `enter` mantém a vida e devolve `REST` pontos.

## Campanha

`src/campaign.js` lista os capítulos: `foe` é o chefe, `art` troca a imagem (senão é a splash do chefe). Sem `foe`, o capítulo aparece como anunciado. Para escrever o Ouroboros, crie o chefe (docs/ROSTER.md) e ponha o id nele. Os vencidos ficam em `localStorage`, chave `vat-campaign`.

## Boneco de treino

`fighters/dummy/model.glb` é gerado por `node forge/dummy.mjs`. No jogo é um chefe com `still: 1`: não anda, não ataca, não escapa de combos e não morre. Só aparece no Training.

## Tela de equipamentos

`src/ui/equip.js` é o único ponto de contato. O menu chama `panel(id, el, game)` ao abrir a tela e a cada troca de herói. Quem tem entrada em `GEAR` (`src/combat/gear.js`) escolhe itens; os outros só veem os golpes do estilo. Para dar equipamento a um herói, crie os itens em `ITEMS`, a entrada em `GEAR` e os efeitos em `src/combat/kit.js`.

- Todo `<button>` colocado em `el` já responde a controle, setas e mouse. A ação vai no `click` dele. Não use neles os atributos `data-go`, `data-mode`, `data-pick`, `data-diff`, `data-next`, `data-who`, `data-fight` e `data-click`, que são do menu.
- Se o painel for redesenhado, o botão em foco some: chame `game.front.focus(novoBotao, 1)`.
- O botão em foco recebe o evento `focused`, que sobe até o painel. `inward()` devolve `true` quando Voltar só saiu da lista de itens.
- A escolha fica em `gear.js` (`loadout`, `equip`) e é lembrada entre visitas (`localStorage`, chave `vat-gear`).
- A luta começa em `Game.begin()`, que cria o `Player` de `team[0]`. Os outros são criados em `tagIn()`. Os dois passam por `mkPlayer`, que veste o equipamento (`dress`).
