# Menu

Título, menu principal, capítulo (Campaign) ou modo (Duel), personagens, equipamentos, luta. Training vai direto aos personagens. Tudo antes da luta fica em `src/ui/front.js` (lógica), `src/ui/front.css` (visual) e nas seções de `play.html`.

## Modos

`MODES`, em `front.js`. `team` é o máximo de heróis (sem ele, um só). `foes` é o máximo de chefes, ou `'all'` para o elenco inteiro em ordem. `fixed` é a campanha: o chefe vem do capítulo. As opções do menu principal estão em `MENU`. Uma lista de ids em `foes` é uma batalha fixa: ninguém escolhe o chefe, como em `ritual`.

A escolha fica em `game.setup`: `{ mode, team: [ids], foes: [ids] }`. O primeiro de cada lista começa. Em luta, `game.reserve` são os heróis de pé que esperam: eles aparecem como parceiros e entram, em ordem, quando o atual cai (`tagIn`). Entre chefes, `enter` mantém a vida e devolve `REST` pontos.

## Campanha

`src/campaign.js` lista os capítulos: `foe` é o chefe, `art` troca a imagem (senão é a splash do chefe). Os 22 capítulos seguem a ordem do guia de batalhas. Sem `foe`, o capítulo aparece como "Coming soon" e ninguém espera por ele: um capítulo abre quando o jogável anterior é vencido (`near`, `open`). Para ligar uma batalha pronta, ponha o id dela em `foe`; uma batalha fixa, como `ritual`, também serve. Os vencidos ficam em `localStorage`, chave `vat-campaign`, pelo `id` do capítulo, que por isso não deve mudar.

## Boneco de treino

`fighters/dummy/model.glb` é gerado por `node forge/dummy.mjs`. No jogo é um chefe com `still: 1`: não anda, não ataca, não escapa de combos e não morre. Só aparece no Training.

## Tela de equipamentos

`src/ui/equip.js` é o único ponto de contato. O menu chama `panel(id, el, game)` ao abrir a tela e a cada troca de herói. Todos os heróis têm os mesmos espaços: 3 skills, supremo, arma e 3 acessórios. O que cada um pode levar está em `GEAR` (`src/combat/gear.js`). As cartas de `src/combat/skillset.js` viram itens sozinhas; os outros são criados em `ITEMS`, com o efeito em `src/combat/kit.js`. Item sem `prop` na arma usa a que veio no modelo. `tools/gear.mjs` testa a tela e os botões.

- Todo `<button>` colocado em `el` já responde a controle, setas e mouse. A ação vai no `click` dele. Não use neles os atributos `data-go`, `data-mode`, `data-pick`, `data-diff`, `data-next`, `data-who`, `data-fight` e `data-click`, que são do menu.
- Se o painel for redesenhado, o botão em foco some: chame `game.front.focus(novoBotao, 1)`.
- O botão em foco recebe o evento `focused`, que sobe até o painel. `inward()` devolve `true` quando Voltar só saiu da lista de itens.
- A escolha fica em `gear.js` (`loadout`, `equip`) e é lembrada entre visitas (`localStorage`, chave `vat-gear`).
- A luta começa em `Game.begin()`, que cria o `Player` de `team[0]`. Os outros são criados em `tagIn()`. Os dois passam por `mkPlayer`, que veste o equipamento (`dress`).
