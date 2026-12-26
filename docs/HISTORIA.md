# Modo história

Substitui a antiga Campaign e reúne o Open World: atos e capítulos, um seletor, cenas curtas e o mapa-múndi. Este arquivo é o contrato entre quem produz cada trecho.

## Decisões do mestre

- O terreno aberto atual (`src/world/wild/`) é a **Nação da Natureza**. Cada outra nação ganha o próprio mapa aberto aos poucos.
- Tudo o que o jogador lê é em **português do Brasil**: história, menus, batalhas.
- Propostas `(P)` e contradições `⚠` da bíblia são perguntadas **por ato, com opções**, antes de produzir o ato.
- Capítulos novos saem **na ordem da história**: prólogos A, B e C, depois Ato I em diante.
- **Nunca criar personagem, criatura, cenário ou item sem referência visual ou descrição do mestre.** Faltou, ou ficou dúbio: pare, não invente, e devolva a pergunta a quem orquestra.
- O seletor deixa todos os capítulos jogáveis abertos.

## Onde a batalha pronta e a bíblia divergem

Decidido pelo mestre. Os finais que mudam são refeitos depois das traduções, com as cenas de `scenes.js` no mesmo trecho.

| Capítulo | Vale | O que muda |
|---|---|---|
| 1.1 | o jogo | nada: a invasão do Ômega é real |
| 4.7 | o jogo | nada: Thomas não perde a mão |
| 6.4 | a bíblia | Kaiser mata Alice e se sacrifica no portal. Três cruzes |
| 6.5 | a bíblia | Touha e o Feiticeiro se sacrificam e a brecha se abre |
| 7.3 | a bíblia | a Akademia explode e surge a Chave de Salomão |
| 7.4 | a bíblia | o Duque no lugar da regente Ysolde, na cidade de Appel-Kai em vez de Velmara |
| 8.5 | a bíblia | o velho da cabana existe e morre |
| 9.3 | a bíblia | Gadreel foge com o fragmento |

## Capítulo 0, o tutorial (pedido do autor)

- "Treino ao luar": Kaizer (controlado) contra Orion num campo à noite, plantas brancas e lua cheia. Os dois são Aurakin e se chamam de irmãos.
- Este Kaizer (`fighters/kaizerluz`, katana dourada, vermelho e amarelo) é outro modelo que o Yaksha das Chamas (`fighters/kaizer`); se são a mesma pessoa, o autor decide.
- Lições na luta (`src/combat/tutorial.js`); vencida, entra a cena final dirigida (`src/combat/despedida.js`, lembrança em `src/world/memoria.js`), com as falas do autor, corte para o preto e tela de título.
- Não conta para o fim da história (`tutorial: 1` em `chapters.js`).

## Prólogo A (Shinkai): decisões

- Shinkai de 14 anos: o modelo atual em menor (sem modelo novo).
- Lobo do Void: lobo negro com energia preta e verde. A forma humana fica em segredo.
- Nightslasher: duas fases; Ekklai é aliado na primeira e a morte dele vira a segunda. Lobo do Void e Red Fury são encontros do caminho.
- Ekklai: franja preta, roupa civil. Dominik: detalhes roxos e faíscas. Ser de manto: capuz vermelho, sem rosto, contorno e rastro azuis, menos de dois segundos.
- Domino City: cúpula de vidro, peixes, luz ondulando. Árvore: oca, com escadas e brasas. Filhote: olhos vermelhos.
- Capítulo pronto: nada acontece com Mizu na árvore; o ser de manto aparece depois da vitória; o Lobo do Void tem a investida além das esferas; o que vem depois da luta fica em texto.
- As referências são de obras e pessoas de terceiros: servem de clima e silhueta. Criar modelos originais, sem retrato de pessoa real, e nunca pôr as imagens no repositório.

## Finais refeitos: decisões

- 6.4: Kaiser surge na luta contra o Príncipe Agouro e corta o vínculo matando Alice; só então o Agouro pode ser vencido. Kaiser se sacrifica no portal no fim.
- 7.3: a Akademia explode numa cena depois da vitória; o trio acha a Chave nos escombros.
- 7.4: o Duque sobrevive ao tiro e some depois da luta na torre, sem explicação.

- 6.5: o Feiticeiro cai durante a última fase (a barreira dele some); Touha, numa cena final com as falas narradas.
- 7.4: o Duque é o garoto de 10 a 12 anos dentro da carruagem; o adulto não leva o título. O jornal é fictício.
- Feiticeiro: velho, capa de inverno pesada, capuz, varinha longa. Chave de Salomão: é um livro de couro escuro, selos originais de metal, fecho em espada. Velho da cabana: lenhador de uns 70 anos, barba branca, morto no porão. Fragmento de Gadreel: cristal vermelho longo e rachado com símbolo em brasa.
- Referências de terceiros: só clima e silhueta, modelos originais, imagens fora do repositório.

- Prólogo A: abre com a estrela vista pelos três ao som do sino, depois Domino City. Amaterasu fica para depois. Sem luz azulada nas ruas.
- 1.3 e 1.4 ficam no norte da Nação da Natureza (N-25 e N-26).

- 6.5, depois da primeira entrega: o acampamento é destruído antes do sacrifício; o Feiticeiro não tem fala (a que havia saiu a pedido do mestre); o Shinkai não pode ser usado no capítulo (a dupla é Mikhail e Thomas); o Kaiser ferido aparece no começo da visão.

- 6.4, depois da primeira entrega: as falas do Kaiser ficam (a bíblia não tem originais); no portal ele ergue um braço com o punho fechado, em homenagem, e entra no portal (no lugar do clarão de fogo); a cruz da Alice fica.

- 6.5: o Shinkai também não pode ser usado no modo avulso "A brecha do eclipse".

- Ato I (1.2 a 1.5): Rei Yamanaka é mulher, sem máscara (Rainha Yamanaka); Kamui é o de casaco azul e branco e Kei o de capuz; a filha da Yae é outra pessoa que não a Alice Maquiavel e se chama Ayame; o chefe do 1.5 é o Mikhail possuído, sem matar.
- Modelos de 1.2 e 1.3 (aprovação): Dankiban sem chifres; Barone mais velho e grisalho; o mestre do castelo é o mesmo estranho do Prólogo C (reusar `fighters/alfa`) e se chama Mestre da Lua; os capangas mantêm as ombreiras; a Rainha segue com a katana, sem bainha.

- 1.5: a luta contra o Mikhail possuído acontece na forja da Yae.

- O lobo Fubuki adota Mikhail no 1.3 (decisão do autor; o 2.2 e o 3.7 da bíblia repetem o lobo e não devem refazer a adoção).

- 1.4: não há adaga no peito de Andrômeda (cena tirada); Suna, Akashi e Kenny são achados na ferraria; Fūhaku é o elemento do vento, não um golpe novo; o resto da montagem (falas, "Lobo do Vale", captura no cristal, 5 ondas) foi aprovado.

- 1.5: Thomas já luta com a Lança da Criação contra Mikhail possuído (emprestada só nessa luta; entra no equipamento ao vencer).

- 1.2: para parar a regeneração do Ômega, quebrar a guarda apaga as chamas azuis por 20 s; na última fase ele não cai com elas acesas (aprovado).

- Ato II (2.1 a 2.7): neblina e serras girando; o Renegado some nas sombras e a luz expõe a nuca; a viagem a San Venganza é cena de texto; o Guardião luta sobre as pedras, emergindo; o Cavaleiro das Chamas só se move como peça de xadrez; Fubuki só aparece junto (sem nova adoção); o 2.3 ganha o Salazar, com barra de ritual; a volta de Azrael fica sem explicação; o Samurai alterna espada e garras, com aparo; Jack tem investigação e perseguição na névoa; as salas do Castelo Infinito giram entre as etapas; Brok em duas fases (chão e capacete); a fuga pela Jörmungandr é jogável; as armas forjadas por Sindri melhoram DE VERDADE no equipamento; Mephisto só em narração; o livro de Thomas e o de Salazar são o mesmo objeto. Referências: ato inteiro recebido, encomendas em docs/trechos/a2-*.md.

- 2.1: Akashi e Kamui são mortos por Azazel na serraria, sem o nome ser dito (o 2.3 é que o revela).

- 2.6 (respostas do autor): lobos espectrais translúcidos de energia verde no Waverly; a Aura é anulada no Domínio de Arquimedes; o Kenny está junto; o amuleto e o Dean ficam como estão.

- 2.3, depois da entrega: falas aprovadas; Salazar sai da torre sem explicação. Kaizer (o Yaksha das Chamas) tem a aparência de base em `fighters/kaizer` (opção A, escolhida pelo autor: desenho original, a referência deu só o clima e a silhueta); o Prólogo A também usa essa aparência. A armadura de `fighters/yaksha` não é a aparência de base dele e hoje não aparece em cena.

- 2.6: o amuleto de Atlas é dado a Andrômeda (como na bíblia, não como no chat).

- O refúgio do 2.3 (C08) é o bunker dos caçadores (decisão do autor): o salão novo de `src/world/a2c2/bunker.js` toma o lugar do antigo na luta com o Ômega, no fim do ritual e nos duelos; o corredor de chegada e a masmorra do mundo aberto passam a usar o mesmo azulejo.
- 2.5: Jack não morre: no fim da luta só vai embora. A chave de portal que a caçada rende é um cristal roxo.

- Galerias do Ato II entregues até aqui (cenários do 2.1, 2.4 a 2.7 e itens I01 a I08): aprovadas; as dúvidas abertas nelas ficam como foram feitas.

- Cenários de 1.2 e 1.3: o salão do trono do Templo do Ar serve como foi feito; o Castelo do Sol Primordial não precisa de exterior (só a Câmara de Jade).

## Arquivos

| Arquivo | O que é |
|---|---|
| `src/story/chapters.js` | `ATOS` e `CAPITULOS`, na ordem. É a única lista de capítulos |
| `src/story/scenes.js` | `CENAS`: as falas de antes e depois de cada capítulo |
| `src/story/scene.js` | O tocador de cenas |
| `src/story/atlas.js` | `NACOES`, `LOCAIS`, `ROTAS`: o que existe no mapa |
| `src/ui/atlas.js`, `atlas.css` | A tela do mapa-múndi e das nações |
| `src/campaign.js` | O que foi vencido (`vat-campaign`) |

## Capítulo

```js
{ id: 'door', ato: 1, cod: '1.1', nome: 'O Bunker', texto: 'Uma frase.', foe: 'omega', art: 'campaign/x.webp', local: 'N-35' }
```

- `id` nunca muda: é o que fica salvo no navegador.
- Sem `foe` nem `abre`, o capítulo aparece como "Em produção".
- `foe`: chave de `BOSSES`. `from`: função ou dado que começa a batalha numa parte posterior. `abre: 'wild'`: abre o terreno aberto em vez de uma batalha.
- `local`: código do atlas (ou lista), para o mapa marcar onde o capítulo acontece.

| Código | id | Usa |
|---|---|---|
| A | `pro-shinkai` | `nightslasher` (o capítulo inteiro: `combat/prologoA.js`) |
| B, C | `pro-mikhail`, `pro-thomas` | em produção |
| 1.1 | `door` | `omega` |
| 1.2 | `norte` | `norte` (o capítulo inteiro: `combat/ato1/norte.js`) |
| 1.3 a 1.5 | `sol`, `vale`, `pecado` | `combat/ato1/` |
| 2.1 | `serraria` | `serraria` (o capítulo inteiro: `combat/ato2/serraria.js`) |
| 2.2 | `venganza` | `venganza` (o capítulo inteiro: `combat/ato2/venganza.js`) |
| 2.3 | `ouroboros` | `ritual`, com Salazar e o fim no bunker (`combat/ato2/ouroboros.js`) |
| 2.4 | `vanagard` | `garras` (o capítulo inteiro: `combat/ato2/vanagard.js`) |
| 2.6 | `infinito` | `infinito` (o capítulo inteiro: `combat/ato2/infinito.js`) |
| 2.5 | `whitechapel` | `jack` (o capítulo inteiro: `combat/ato2/whitechapel.js`) |
| 2.7 | `yggdrasil` | `yggdrasil` (o capítulo inteiro: `combat/ato2/yggdrasil.js`) |
| 2.8 | `babel` | `trovao` |
| 3.1 | `hades` | `ira` (o capítulo inteiro: `combat/ato3/hades.js`) |
| 3.2 | `cinzeiro` | `cinzeiro` (o capítulo inteiro: `combat/ato3/cinzeiro.js`) |
| 3.3 | `deuses` | `deuses` (o capítulo inteiro: `combat/ato3/deuses.js`): a roleta, o Ventarok, os dois elementais e as cenas do Akira e do Azrael |
| 3.4 | `estrela` | `estrela` (`combat/ato3/estrela.js`): a criatura das Garras nas seis torres e no centro, depois Cronos e Mamon |
| 3.5 | `regime` | `regime` (o capítulo inteiro, a pé: `combat/ato3/regime.js`) |
| 3.6 | `visitantes`, `visitantes2` | duas partes (`combat/ato3/visitantes.js`): torre do sino, Monstro do Oceano, Cavaleiro da Vingança, dojo; funerária, Maximillian, Shinkai possuído, The One em cena, Azazel |
| 3.7 | `sabedoria` | `sabedoria` (o capítulo inteiro: `combat/ato3/sabedoria.js`): os dois encontros do Lobisomem, o Cérbero e os soldados do The One |
| 3.8 | `one` | `square`, depois `one`; o olho (Miguel), os aliados, o despertar e o Cataclismo em `combat/ato3/one.js` |
| 4.1 a 4.6 | `alameda`, `loucura`, `purgatorio`, `narkaria`, `montanha`, `relogio` | em produção |
| 4.7 | `dragons` | `trent` |
| 4.8 | `biblioteca` | em produção |
| 5.1 | `kansas` | `kansas` |
| 5.2 a 5.6 | `aurakin`, `oz`, `linha`, `mina-prata`, `infancia` | em produção |
| 6.1 | `prison` | `prison` |
| 6.2 | `beast` | `beast` |
| 6.3 | `encriptorium` | em produção |
| 6.4 | `castle` | `castle` |
| 6.5 | `eclipse` | `eclipse` |
| 6.6 | `coma` | em produção |
| 7.1, 7.2 | `trem`, `aluno` | em produção |
| 7.3 | `hour` | a batalha atual da Akademia |
| 7.4 | `appelkai` | `procession` |
| 8.1 a 8.6 | `hudson`, `mine`, `swamp`, `piasa`, `snow`, `storm` | cada caçada de `ROUTES`, direto. Quem já venceu `hunts` tem as seis |
| 8.7 | `frontier` | `rhadamanthus` |
| 9.1 | `parker` | em produção |
| 9.2 | `cell` | `cell` |
| 9.3 | `gadreel` | `gadreel` |
| 9.4 | `yamaji` | em produção |
| 9.5 | `coliseum` | `colray` |
| 9.6 | `giant` | `redgiant` |
| 9.7 | `shadow` | `mamonfury` |
| 9.8 | `doenca` | em produção |
| 9.9 | `natureza` | `abre: 'wild'` |

## Cena

```js
CENAS.door = { antes: [{ texto: 'Narração.' }, { quem: 'mikhail', texto: 'Fala.' }], depois: [...] }
```

`quem` é o id de um lutador (nome e rosto vêm dele) ou um nome solto, sem retrato. Sem `quem`, é narração. Uma cena tem de 3 a 8 linhas, sempre pode ser pulada, e só afirma o que a história já estabeleceu.

## Mapa

`src/ui/atlas.js` exporta `class Atlas { constructor(front, el); open(o); act(a); close() }`. `front.go('atlas')` a mostra na seção `#atlas` de `play.html`. `act` recebe as ações de menu e devolve `true` se tratou; `back` sem tratar sai da tela. Escolher um local com capítulo chama `front.play(id)`; explorar a Natureza chama `setOut`.

## Como trabalhar

- `index.html` e `assets.json` da raiz são gerados pelo build. Quem produz um trecho não os inclui no commit; a integração os refaz.
- Um trecho só vai para a `main` com `npm run build` sem erro e a batalha ou tela percorrida em `tools/play.mjs`.
- Um texto traduzido pode também ser uma chave (comparação, `split`, nome de ícone, nome de pista). Procure os usos antes de trocar.

## Lança da Criação
Decisão do autor: fica travada até o capítulo 1.5 (`found: 1` em `lancara` e `lancaserp`, `src/combat/gear.js`). Quando o 1.5 for montado, liberar as duas formas ali.

## Ato III: decisões do autor (aprovadas)

1. 3.1: o Pecado da Ira é luta antes do gigante; Satan só em cena.
2. As Garras de Hades são usadas por Azrael e Gadreel, em cena ou como apoio na luta.
3. 3.2: as armaduras são trajes novos que ficam no equipamento.
4. 3.3: os elementais não têm fraqueza por cor (os elementos ainda não foram implementados por inteiro); é luta comum.
5. 3.4: uma fase curta por torre.
6. 3.5: fase furtiva jogável, desarmado.
7. 3.6: duas partes.
8. 3.7: o Lobisomem em dois encontros.
9. 3.8: refazer o olho esquerdo, os aliados e o Cataclismo.
10. Interlúdios solo jogáveis e curtos.

I10: um modelo só, a Kazerehai com a lâmina preto-esverdeada; Kumoze é o nome dos golpes.

Produção: `docs/trechos/l3-*.md` (personagens) e `a3-*.md` (cenários, itens, armaduras). Os capítulos vêm depois que o autor aprovar as galerias.

Itens do Ato III, decididos na galeria aprovada: flauta verde; a pistola de Joseph é do Mikhail; amuleto verde-amarelado; a Kazerehai preto-esverdeada é arma nova (falta entrar em `gear.js` e `PROPS`, com o ícone de `src/ui/items/kazerehai.js`); o Harry usa um lançador de fio em cada braço. As animações de fio (`src/anim/wireClips.js`) ainda não estão ligadas ao combate.

A Sakura (318) é a mesma pessoa que a Yae: no Ato III aparece como Sakura, com o modelo novo. Armaduras aprovadas com mais detalhes e tiara; Peixes é da Adella; Pedra Primeva e celestes ficam ambas no equipamento.
