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
- Todos os mapas são pintados do próprio terreno (`src/ui/chart.js`): estilo `relevo` (escolha do autor), realista, visto de cima. Os pontos ficam minúsculos e só abrem (marca e nome) sob o mouse ou o toque.
- Falta: inimigos, segredos e enfeites fora da terra antiga; começar capítulos a partir do local; capítulos sem local no atlas continuam fora do mapa.
