# Mundo aberto: decisões aprovadas pelo autor

O que já está no jogo está marcado com **feito**; o resto está aprovado e por construir.

## Acessórios (ocupam os três espaços normais de equipamento)

| Acessório | Herói | Achado em | Faz | Aparência |
|---|---|---|---|---|
| Lampião Azul (**feito**) | Thomas | As Catacumbas | dentro da luz o lugar aparece como era; pode ser deixado no chão | seis lados, ferro enegrecido, vidro azul grosso, chama fria, no cinto |
| Carretel de Cobre (**feito**) | Shinkai | A Casa das Máquinas | crava três estacas e leva a descarga por um fio | carretel de ferro e madeira de um palmo, com manivela, no quadril esquerdo; estacas curtas com argola de cobre numa tira de couro |
| Botas de Ferro (**feito**) | Mikhail | O Fundo do Poço | pesado: anda no fundo da água, resiste a rajadas, afunda placas, quebra piso podre | até a canela, placas rebitadas, sola grossa, correias, trava lateral; por cima de qualquer traje |

Cada masmorra dessas ganha, depois do baú, uma sala que ensina o uso sem texto.

## Fabricar (uso único, em qualquer acampamento; a forja continua só para armas)

**Feito** (`src/combat/wild/brew.js`), com a aparência ainda por aprovar. Na mão como uma ferramenta: mirar, pesado passa à próxima, leve usa. Leva dois de cada (quatro com o bornal). Custos: geada 1 coração de gelo; óleo 2 ossos; isca 1 chifre e 1 osso. Receitas: óleo na Fazenda, geada nas Encostas, isca na mata; bornal no Castelo. Falta só o que depende dos puzzles: a geada travar engrenagem e a isca levar inimigo a uma placa.

- Frasco de Geada (coração de gelo): congela água para pisar, trava uma engrenagem; na luta, a arma esfria.
- Óleo de Cova (osso de cova): o archote não apaga; na luta, a arma pega fogo por pouco tempo.
- Isca de Chifre (chifre e osso): atrai inimigos até uma placa ou para longe de uma passagem.

## Achar

Receitas (liberam cada fabricável, **feito**), bornal (leva mais consumíveis, **feito**), quarta estaca do Carretel, vidro que alarga a luz do Lampião, trava que faz as Botas pesarem mais. A aparência destes ainda passa pelo autor.

## Relíquias (**feito**; todas ativas, no lugar dos 6% de vida; o Vigor pode ser ajustado depois do teste)

Cotovia: aparada perfeita esfria. Pálpebra: tilintar perto de corvo de ferro. Aliança: heróis fora do controle recuperam vida. Anel: choque de poderes mais fácil. Auréola: levantar-se devolve mais vida. Brasa: golpe pesado queima. Chave: um material a mais por baú. Corda: viajar de qualquer lugar fora de luta. Cravelha: ferramentas recarregam 20% mais rápido. Dente: derrubar inimigo devolve vida. Farpa: o frasco cura mais. Moeda: 15% mais almas. Veludo: os inimigos demoram a notar. Água: beber mais rápido. Último suspiro: com pouca vida, bate mais forte. Amuleto do feiticeiro: menos dano à distância. Talismã: mais material de inimigos.

## Interações

Esperar aqui (um herói fica segurando placa ou alavanca), carregar objetos (sem poder lutar), comportas (nível da água).

## Puzzles grandes (só o cenário e os bilhetes explicam)

- A represa, na Cidade Soterrada: três alturas de água; comportas, Botas, Frasco de Geada.
- A casa lembrada, na fazenda: o Lampião mostra como estava; arrumar o presente igual (carregar).
- O castelo acorda, no Castelo Salazar: levar a força por pátios em etapas; Carretel, esperar aqui, os três.

## O mundo inteiro (espaço reservado; o conteúdo vem depois)

- O terreno cobre os continentes do mapa da campanha (`src/story/geography.js`), a 70 m por grau. A terra antiga continua igual, dentro da Nação da Natureza; além das bordas, quem manda é `src/world/wild/globe.js` e o chão é montado em pedaços em volta do herói (`outer.js`).
- Todo local do atlas tem um ponto no mundo, um marco para examinar e construções provisórias pelo tipo. Barreira, Fazenda isolada, Torre do Feiticeiro e Battoran são os lugares que já existiam.
- Entre nações vai-se de navio, do porto. Fogo e Gelo têm terra, mas não têm porto. Mar aberto não se nada.
- Saídas a pé da terra antiga: quatro estradas (`GATES`).
- O mapa é um só (`src/ui/tacmap/`): o mundo inteiro em relevo 3D, lido do próprio terreno. `worker.js` faz cada quadrado (alturas e foto de satélite), `terrain.js` monta a árvore de quadrados (mais finos perto da câmera), `tacmap.js` é a tela (marcas, nomes, névoa do que não foi andado, câmera). Arrastar move, botão direito ou Shift gira e inclina, roda aproxima; no controle, direcional escolhe a marca, analógico direito move e os gatilhos aproximam.
- **Grandes lugares** (feitos; `src/world/wild/great.js` guarda as medidas, e o terreno, o que se pisa, as paredes e o mapa saem delas):
  - **Akademia** (M-04, `academy.js`): colina murada, salão das mesas, biblioteca, claustro, salas de alquimia, duelos, dormitórios e enfermaria, torre do diretor, torre das estrelas com escada por fora, estádio, casa de barcos e duas pontes. Sem inimigos.
  - **Floresta proibida** (M-05, `thicket` em `academy.js`): a mata em volta do castelo e a clareira da cabana.
  - **Montanha da Forja** (M-17, `forgemount.js`): fenda, cratera com lava, a grande bigorna e a porta para o Coração da Forja. A forja de armas funciona lá.
  - **Pirâmides do Egito** (T-07, `giza.js`): três pirâmides que se escalam, as das rainhas, a Esfinge, templos, mastabas, oásis e a porta da Grande Pirâmide.
  - Os dois interiores (`giza` e `forja`) estão em `deep.js`; entrada e saída em `task.js` (`descend`).
  - Chega-se pelo atlas (Metal ou Terra, "Explorar a pé"), pelas estradas ou, com a fogueira acesa, pela viagem rápida.
  - São montados aos poucos quando o herói chega a 1150 m: gerador novo deve ter `yield` entre as partes pesadas.
  - Material 26: pedra lavrada de qualquer cor (a pedra comum vira tábua quando a cor é quente). Areia: quarto valor de `skin(x, z)`.
- Falta: segredos nos grandes lugares; inimigos, segredos e enfeites no resto das terras fora da antiga; começar capítulos a partir do local; capítulos sem local no atlas continuam fora do mapa.

## A história no mundo (pedido do autor)

Os prólogos e os capítulos até o 2.3 acontecem na Nação da Natureza, com o cemitério e a Árvore de Luz no centro. Os lugares são construídos no próprio terreno e se entra neles a pé, sem corte.

- **Lugares:** `src/world/wild/story.js` (posição, terreno, estágios, acampamento, onde o capítulo começa). `relive.js` tira a geometria da arena do capítulo e a assenta no chão do mundo; mudar a arena muda o lugar. `{ trees: 0 }` deixa de fora as árvores que só fechavam o palco.
- **Estradas:** `CHAIN` em `story.js`; `WAYS` em `globe.js`. Uma pousada no meio de cada uma (fogueira que vira ponto de viagem) e uma placa em cada encruzilhada (`wayside.js`). O próximo lugar só é marcado no mapa.
- **Dezoito terras:** `lands.js` (`TERRAS`): relevo, cor, capim, árvores, o que está espalhado, o que se acha, quem se esconde e o ar de cada uma. A divisa é uma faixa larga em que as duas se misturam (`blend`: relevo, cor; `lot`: o que nasce). Modelos em `nature.js`; o que se acha e as emboscadas em `src/combat/wild/finds.js` (só dá materiais, almas e cura: item novo pediria ícone).
- **Marcos:** dezesseis lugares vistos de longe, um no meio de cada caminho (`SIGHTS` em `story.js`, construídos em `sights.js`), com uma pedra que se lê (almas na primeira vez, um ponto a cada quatro) e o mapa em volta revelado. Peça que gira: devolver `spin`. Pontes onde a estrada cruza rio (`BRIDGES` em `globe.js`).
- **Domino City:** `seacity.js`, uma zona: túnel de vidro de 520 m, a cidade sob a cúpula, moradores, pousada e o poço em que o Prólogo A começa. O chão fica acima de y = 4 de propósito: abaixo disso a névoa do abismo (`cel.js`) apaga os heróis.
- **Interiores:** `rooms.js`: o próprio estágio do capítulo, vazio, como zona. Bar (e a academia, atrás da estante), biblioteca da mansão e templo de San Venganza. Interior novo é uma linha em `ROOMS`.
- **Segredos nas estradas:** o fim de `sites.js`, posto por script sobre o chão pronto: por quilômetro, um enigma, um corvo e três coisas pequenas, e mais em volta de cada marco. São 155 corvos ao todo. Quem mudar estrada ou relevo confere com `tools/secrets.mjs`.
- **Barreira roxa** (pedido do autor): no mar, ao longo de toda a costa leste (`BARRIER` em `land.js`); o atracadouro N-01 fica na praia diante dela. No canto sudoeste da terra antiga, onde ela ficava, há uma serra de rocha (`SCAR`).
- **Contorno da terra antiga:** as serras da borda sobem e descem (`jag`) e soltam contrafortes para fora (`beyondEdge`), para não aparecer um retângulo no mapa.
- **Vídeo do alto:** `npm run voo` (ao vivo no navegador, com placa de vídeo; grava um `.webm`) ou `tools/flight.mjs` (quadro a quadro, sem placa); `VIEW` (`outer.js`) só é aumentado para filmar.
- **Quem viaja:** só os heróis do próximo capítulo, quando ele tem `heroes` (Prólogo A: Shinkai; 1.5: Thomas e Shinkai); `absent()` em `jump.js`. Vale para jornadas começadas do zero (`F.road`); quem já tinha um jogo salvo continua com os três.

### Ambiente vivo (pedido do autor: "ambientação, shaders e estética mudando dependendo da hora do dia e da região")

- `ambience.js` (`CLIMES`): cada terra tem distância que se enxerga, saturação, traço, neblina, cor do ar, partículas e nuvens, em quatro horas (aurora, dia, fim de tarde, noite); nas divisas, tudo se mistura. `climate()` dá os números, `Wild.air_()` os leva aos shaders e `task.js` à cor final (`game.mood`, só no cenário, nunca nos personagens).
- Nos shaders (`cel.js`): `uMist` neblina no chão baixo, `uCloudS` sombra de nuvem que atravessa o campo, `uWet` chão molhado e poça depois da chuva, `uLamp` janelas que acendem à noite; no céu, `uAur` aurora boreal nos fiordes e na serra. O tempo de cada terra: `weathers()`.
- `src/combat/wild/life.js`: rebanhos que pastam e fogem, bandos que levantam voo, morcegos e corujas à noite, patos na água, borboletas, e o canto de cada hora. Quem vive em cada terra: `WHO`. Nada disso luta nem fica salvo.
- Fumaça sai das chaminés (`plume` em `outer.js`); moinhos e roda d'água giram.
- **Gente na estrada:** `src/combat/wild/road.js`: viajantes, caravanas e moradores da Cidade do Norte, só de dia. Onis no Distrito até o 1.5 ser vencido (`HELD` em `task.js`).
- **A campanha toda no mundo:** todo capítulo com batalha tem um ponto de partida (`src/world/wild/chapterspots.js`): o lugar construído, ou a pedra do lugar no atlas; os de outros reinos ganharam um lugar em `ELSEWHERE` (escolha provisória). Vencer pela primeira vez é a pé; o menu repete. Escolher um capítulo na História marca o lugar dele no mapa (`S.aim`). Falta o cenário próprio de cada um no terreno.
- **A campanha toda no mundo:** todo capítulo com batalha tem um ponto de partida (`src/world/wild/chapterspots.js`): o lugar construído, ou a pedra do lugar no atlas; os de outros reinos ganharam um lugar em `ELSEWHERE` (escolha provisória). Vencer pela primeira vez é a pé; o menu repete. Escolher um capítulo na História marca o lugar dele no mapa (`S.aim`). Falta o cenário próprio de cada um no terreno.
- **Começar um capítulo:** no lugar dele, "Começar 1.2: …". Tudo aberto desde o começo. No fim, "Seguir a pé pelo mundo" volta ao mesmo ponto (`S.trail`).
- **Falta:** a serraria e a estrada de ladrilhos como lugares próprios.
