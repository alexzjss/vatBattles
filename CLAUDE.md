# Vínculos Além do Tempo: como trabalhar neste jogo

Responda em português. Estas são decisões do autor do jogo; siga-as a menos que ele peça outra coisa.

## Oficina das IAs (pedido do autor: ambiente de testes completo e fácil para as IAs, com mais detalhe nos modelos)

- Para criar ou olhar arma, skill, cenário ou personagem, use `npm run ia` (guia em `docs/IA.md`). Rascunhos não mexem no jogo; só entram depois de aprovados.
- Mais detalhe nos modelos: miudezas de `forge/kit/detail.js` e, se valer o custo, `detail: 2`. Em lutador que já existe, só com aprovação (antes e depois: `npm run ia -- ver <id> --comparar`).

## Direção visual

- Referências: *Demon Slayer: The Hinokami Chronicles* e *Naruto Shippuden: Ultimate Ninja Storm 4*. Copie o método (luz, shader, cor, desenho dos efeitos), nunca arte, personagens ou interface.
- Mais sério, menos brilhante e menos infantil.
- **O cenário nunca disputa atenção com os golpes e os poderes.** Cada arena é marcada pela hora e pelo clima que tem (`src/world/moods.js`). O pátio em ruínas é `sombrio`; isso não vale para todas, depende da iluminação de cada uma.

## Dificuldade

- **Uma só, para todos** (pedido do autor: média-difícil, como um soulsborne): não há seletor nem níveis. Os números ficam em `DIFF` (`src/combat/tuning.js`).
- **Nível soulslike** (pedido do autor), somado ao `DIFF`:
  - Ninguém é levantado no meio da luta (o "Levante-se" individual, uma vez, continua). Entre adversários de uma sequência, quem caiu volta com 30%; no mundo aberto, só fora de combate.
  - Frasco: 1 dose de base (as melhorias somam), cura 35% só de quem bebe, com animação lenta que um golpe interrompe e perde a dose; o chefe ataca quem bebe. Não enche entre adversários.
  - Aliados: 20% do dano, quase sem barra de guarda, dano cheio recebido, um ataca por vez e o outro espera longe.
  - Chefe: +60% de vida contra três, mira quem está quase caindo, troca de alvo no combo, explode após 4 golpes; pausas 35% menores, ataques 10% mais rápidos, mais atrasos e fintas. Aparo perfeito de 0,11 s reais (`parry.perfect` .128 × `DIFF.win` .86).
  - Números em `TUNE.hard` (`src/combat/tuning.js`). Adiado pelo autor: golpes em área e giros contra o cerco.

## Golpes

- O traçado sai da arma, ou da mão e do pé que batem, seguindo o movimento real (`Trail` em `src/vfx/vfx.js`).
- Ataque básico: traço fino e discreto. Golpe pesado e especial: traço pintado, com impacto.
- **Efeitos de poder são semirrealistas** (aprovado e publicado): raio ramificado com núcleo claro e halo, fogo, vento, água e veneno translúcidos, fumaça com luz; sem contorno preto, sem cor chapada e sem mundo pintado. Os especiais têm cena média, de cerca de 1,2 s: close, impacto com a arena escurecida, volta à arena; feixes, supremos e troca de fase só escurecem a arena. O jogador pode pular o close. Ataque básico não tem cena. A pintura fica em `src/vfx/real.js`, `tinta.js` e `formas.js`.
- **Nada de distorção na imagem** (ar ondulando, bolha, anel que entorta): deixa os personagens ondulados. `src/vfx/lens.js` não faz nada de propósito.
- **Não anunciar ataques** (como um soulsborne, o jogador aprende observando). `TUNE.tells` fica `false`: sem anel fechando, brilho dourado, som de alerta ou anel vermelho em volta do chefe. Textos de lição não devem citar esses avisos. Marcas no chão que são o próprio perigo ficam.

## Ícones (pedido do autor: "imita esses de Dishonored 2, todos em preto/branco"; vale para tudo que vier)

- **Todo item novo (arma, acessório, fabricável, skill, supremo) nasce com o seu ícone**, na mesma leva: um desenho só dele em `src/ui/items/`, sob a chave do item. Nunca reaproveitar o desenho de outro.
- Estilo estêncil: só preto e branco, sem cor, sem degradê. Figura preta chapada num medalhão claro e gasto; os detalhes são recortados no claro (`K`, `W`, `c` em `src/ui/items/kit.js`). O selecionado inverte (CSS). Copie o método de Dishonored 2, nunca a arte deles.
- Desenhe o que a coisa é no jogo: a arma segue o modelo em `characters/props.js` (lâmina, guarda, punho, pomo); a skill mostra o gesto ou o efeito dela, com corpo, mão ou figura em movimento.
- **Skill: o ícone tem de mostrar o que ela faz** (pedido do autor): quem age, o golpe ou efeito e, se atinge alguém, o inimigo (`foe()`). Um símbolo solto do elemento (só um olho, só um raio) não basta.
- A silhueta tem de distinguir sozinha, inclusive a 32 px; várias armas do mesmo tipo mudam de forma, não só de miudeza.
- Confira antes de publicar: `npm run test:icones` (`node tools/icons.mjs folha.png` desenha a folha).

## Interações (botões em cena)

- Estilo **tinta** (aprovado): anéis e barras pintados em `src/ui/ink.js`, sem brilho; a cor é a de quem domina.
- Agarrões passam por `src/combat/struggle.js` (ritmo pela força do inimigo, que também pesa no choque de poderes).
- Anel de cena julgado chama `g.hud.ink.hit(acertou)`.
- Trava de lâminas e levantar-se (uma vez por luta) ficam em `src/combat/duel.js`; os números, em `TUNE.lock` e `TUNE.rise`.

## Personagens

- Luz, sombra própria, sombra de contato, materiais pintados e contorno fino valem para todos os lutadores (`realLook` em `src/render/cel.js`; detalhes em `docs/SHADERS.md`).
- **Cabelo: não mude a forma do modelo.** Mikhail, Shinkai e Thomas estão no modelo certo; acabamento é só pintura. No Mikhail, o cabelo é o antigo.
- **Cabelo solto** (aprovado, intensidade média, nos três heróis): só as pontas das mechas balançam na tela, o modelo não muda (`src/characters/sway.js`, números em `TUNE.hair`). Outros lutadores só com pedido.
- Rosto e proporções: não mexer sem pedido. A pedido do autor, o tronco de Mikhail, Shinkai e Thomas não faz ampulheta e cada um tem a sua massa, sem extremos: Thomas só um pouco mais musculoso que o Mikhail, Shinkai o mais esguio. Os três perfis (e o afinamento dos braços do Thomas) ficam em `src/characters/trunk.js`, aplicados na carga sobre o modelo e todos os trajes.
- Figurino é desenhado por personagem (`forge/fighters/<id>.js`), nunca o mesmo kit em todos. Todos os humanoides com receita têm o seu; as peças que se ajustam ao corpo estão em `forge/kit/dress.js`.

- **Roupa de anime, nanquim forte** (pedido do autor: os trajes pareciam massinha 3D; escolhida a opção B): em todos os lutadores, tecido e couro em dois tons de divisa dura, terceiro tom atrás e dobras desenhadas (`TUNE.look.anime: 3`, `garb()` em `src/render/cel.js`). Aprovado também no rosto, na pele e no cabelo (`animeHead: 1`): sombra quente de divisa dura, cabelo em dois tons com anel de luz serrilhado, só pintura. Isso substitui a textura fotografada e a luz contínua em tudo menos no metal. Traje e lutador novos nascem assim.
- **Superfícies fotografadas nos três heróis** (pedido do autor; escolhida a opção B, textura com luz realista): tecido, couro, metal, pele e cabelo (`tools/skins.py`, `world/tex/c_*.webp`; pele e cabelo são desenhados pelo script). `TUNE.look.photo` (textura) e `photoSoft` (luz contínua); comparar com `lab.html?items=...&photo=0`. Espalhar para outros lutadores só com pedido.

## Menus

- Título: lutador de costas no centro, céu de dia, o nome por cima e "Pressione" embaixo, sobre o cume de `src/ui/palco.js`, trocando os três em contraluz.
- **Menu principal** (pedido do autor: copiar o estilo do menu de *Zelda: Breath of the Wild*): fundo ocre com arabescos que cai no escuro à direita, pinceladas brancas, a splash art dos três juntos (`fighters/menu.webp`), a marca no canto de cima e as opções em itálico à direita, com uma seta na escolhida (`src/ui/keyart.js`, `menus.css`). O mostrador de relógio saiu.
- **Parado, o personagem fica em pé, com os braços soltos e esticados**, nunca com o cotovelo dobrado (`hang` na pose).
- Seleção de personagens: coluna de nomes como no menu, um lutador grande à direita, na arena do adversário; contraluz curta e gesto de arma na troca.
- A marca do jogo é a arte do autor (`src/ui/art/logo.webp`); no título é menor e centrada pelo peso visual, não pelo recorte.
- **História** (aprovada): quadro por ato no jeito do *Storm 4*, caminho pintado a pincel, com a arte do capítulo quase apagada ao fundo (`src/ui/story.js`; detalhes em `docs/MENU.md`).
- **Ficha do personagem** (pedido do autor: copiar a tela de personagem do Genshin Impact, com a nossa tinta): herói no centro, galáxia na cor dele, uma aba para cada coisa. Vale para toda tela em que o personagem é visto ou cuidado, inclusive o lado dos heróis na seleção; nível e árvore aparecem sempre e só se gasta na fogueira; há gesto por aba e gestos de espera (`src/ui/equip.js`, `src/ui/galaxia.js`).
- **Carregamento** (pedido do autor: inspirado no de *Zelda: Breath of the Wild*; vale para todos os loadings): claro em cima, preto embaixo, dica com título na divisa, estado do grupo no canto, armas do trio em silhueta no horizonte, a marca sem cor e os pontos girando. Não volta a tela dividida com os dois lutadores. Uma só tela em `src/ui/loading.js` (abertura e batalhas); o registro da abertura só aparece quando algo dá errado.
- **Fim de jogo** (pedido do autor: copiar a tela de *game over* de *Dishonored 2*): só na derrota; o herói caído pintado de perfil à esquerda, faixas em lâmina, título inclinado em vermelho, escolhas em manchas de tinta e a escolhida numa faixa clara (`src/ui/gameover.js`; retratos tirados dos modelos com `tools/ko.py`). Copie o método, nunca a arte deles. A vitória segue como era.
- **Acampamento** (pedido do autor: refazer todos os menus integrando o que existe; na fabricação, copiar o *Monster Hunter*): uma tela com abas, a ferraria em grade de ícones com o herói à esquerda, materiais, custo e ficha; viagem junto do mapa (`src/ui/camp.js`, detalhes em `docs/MENU.md`). Copie o método, nunca a arte deles.
- Falta refazer no mesmo estilo: cenários, opções e controles.

## Cenas e diálogos (pedido do autor, com imagem de referência)

- Cena é em 3D: o cenário da missão ao fundo (desfocado), os modelos de quem fala e de quem está junto, heróis à esquerda e os outros à direita; nada de recorte chapado (`src/story/stage.js`).
- Texto em faixa de tinta sem moldura: nome em Grenze, traço pintado na cor de quem fala, frase em EB Garamond; narração centrada e sem nome. As falas de dentro da luta seguem o mesmo estilo (`src/story/voice.js`).
- Quem está em cena é escrito junto da fala em `src/story/scenes.js` (`com: 'esquerda | direita'`; `onde` troca de cenário). Toda cena nova nasce com isso.
- **Ícone do capítulo: o inimigo principal no cenário dele**, tirado do próprio jogo (`campaign/icons/`, `tools/chapters.mjs`). Capítulo novo ou inimigo que muda: refaça o ícone.

## Mapa (pedido do autor, com imagem de referência: o mapa tático de *Ghost Recon Breakpoint*)

- **Um só mapa** para o jogo todo (`src/ui/tacmap/`): o mundo inteiro contínuo, com **relevo 3D real** tirado do mesmo chão que se anda. História (`ui/atlas.js`) e mundo aberto (`ui/wild.js`, mapa e viagem) só dizem que marcas e textos vão por cima; nada de folha separada por nação ou região.
- Visual da referência: terreno de satélite apagado, mar liso com curvas de profundidade, placas escuras com nomes em maiúsculas condensadas, marcas em alfinete e anel, seta azul do jogador, missão à esquerda, região no canto de baixo, bússola, abas em cima e zoom embaixo, nuvens nos cantos. Copie o método, nunca a arte deles.
- Lugar, região ou nação novos entram nesse mapa. O que for construído grande aparece em volume (`built()` em `tacmap.js`).

## Mundo aberto (segredos)

- Referências: *Elden Ring* e, mais forte, *Zelda: Ocarina of Time*. Nenhum ponto caminhável a mais de 40 m de algo: `node tools/cover.mjs`.
- O trio começa com as ferramentas de agora; as novas são achadas no mundo. Cada ferramenta é de um herói: trocar faz parte do enigma.
- **O jogador entende o enigma só pelo cenário e pelos bilhetes**: texto de "Examinar" descreve, nunca diz a solução.
- Ao resolver: um toque curto e a câmera mostra o que abriu. Coleção espalhada: corvos de ferro.
- Onde fica cada coisa: `src/world/wild/sites.js` (dados). O que cada tipo faz: `KINDS` em `src/combat/wild/secrets.js`. Teste de todos: `node tools/play.mjs tools/secrets.mjs`.
- Masmorras (feitas): cinco, em `src/world/wild/dungeons.js` (salas, portas, enigmas e inimigos como dados). Entradas: o corte da Velha Árvore leva ao bunker antigo inteiro, o jazigo do cemitério às catacumbas, o poço, o elevador do castelo (uma descarga) à casa das máquinas, o gelo das Encostas à gruta. O teste dos segredos também percorre todas. Falta o templo submerso (pede referência).
- Decisões aprovadas (acessórios, fabricáveis, relíquias, interações, puzzles grandes): `docs/MUNDO.md`. O Lampião Azul (`src/combat/wild/lamp.js`), as Botas de Ferro e o Carretel de Cobre já estão no jogo.
- Falta (pede referência dele): sineta, cargas, fantasmas, toco falante, rancho, templo submerso, espírito das fontes, chefes escondidos.
- Falta (já escolhido): correntes de vento pra planar, luneta, pesca, corrida de cavalo, galeria de tiro, corrente de trocas, trajes e cavalo próprio.

- **Mundo inteiro** (pedido do autor): o terreno cobre todas as nações do mapa da campanha, para no futuro juntar tudo numa área só; a regra dos 40 m vale só na terra antiga. Detalhes em `docs/MUNDO.md`. Já construídos: Akademia, Floresta proibida, Montanha da Forja e Pirâmides do Egito (`src/world/wild/great.js`).
- **A história no mundo** (pedido do autor): prólogos a 2.3 na Nação da Natureza, com a Árvore de Luz no centro, lugares abertos no terreno, estradas longas, pousadas e placas; o próximo destino só no mapa. Cada região tem geografia própria (`TERRAS` em `src/world/wild/lands.js`): região nova nasce com relevo, natureza e coisas para interagir. Detalhes e o que falta em `docs/MUNDO.md`.
- **Jornada real e ambiente vivo** (pedidos do autor): divisas que se misturam, 4 a 7 minutos correndo entre lugares, um marco no meio de cada caminho, Domino City inteira sob o mar, interiores por porta (`rooms.js`), bichos (`src/combat/wild/life.js`) e luz, cor, neblina e partículas que mudam com a hora e a região (`src/world/wild/ambience.js`). Terra nova nasce com `TERRAS`, `CLIMES` e `WHO`.
- **Exploração** (pedido do autor): trote de 5,5 m/s e corrida de 9 (`TUNE.roam`; o combate não mudou), desfoque de longe a 40% só no mundo aberto.
- **Andar e correr** (pedido do autor: "obrigatoriamente humanamente possíveis e realistas"): uma só marcha para heróis e inimigos, em luta e fora dela (`stride` em `src/anim/pose.js`). O pé no chão não escorrega; de lado o quadril vira para onde vai e o peito fica no inimigo; para trás ele recua na ponta dos pés; devagar em luta mantém a guarda, rápido leva a arma. O jeito de cada herói fica em `RUNS`. Quem escrever nos braços por cima (nado, sela, mira) zera `am`.
- **Punho** (pedido do autor: nada de mão torcida): o punho fechado não aponta a lâmina de volta pelo próprio antebraço nem gira além de um giro confortável (`JOINT.gripBack`, `gripTurn` em `src/characters/rig.js`). Pose nova não pede empunhadura invertida. Confira com `node tools/joints.mjs` (a parte "andar e correr").
- Nado em água funda: `src/combat/travel.js` (`SWIM`, `swimPose`). Na água não se ataca nem se é atingido, e o cavalo não entra.

- **Cenário realista** (pedido do autor: "tudo muito mais realista"; feito no mundo aberto): superfícies fotografadas CC0 (`world/tex`, `tools/textures.py`, `src/render/tex.js`), luz contínua de sol e céu em vez das faixas de desenho, árvores de galhos e folhas recortados (`src/world/wild/trees.js`), capim de lâminas, água com reflexo. Os personagens não mudam. A pedido dele foi levado também às arenas, com o piso de luta mantido calmo (juntas desenhadas e só um grão por cima, em `src/render/cel.js`).
- **Céu e montanhas** (pedido do autor: "tudo mais detalhado"): nuvens fotografadas pintadas com as cores de cada cenário, Via Láctea e lua com crateras (`src/render/skyfx.js`, `tools/skytex.py`), sol no mundo aberto, serras com cristas e neve (`ridges()` em `src/world/wild/sky.js`, `peaks()` em `src/world/vista.js`).

## Padrão de cenário (pedido do autor: texturas em tudo, hoje e no futuro)

Todo cenário novo ou refeito nasce com as fotos; não existe mais cenário só pintado.

- Sólidos: use `celEnv()` (ou `celSee`, `celTree`, `celWild`) e `prep(geo, cor, mt)`. O material dá a textura pelo `mt`: 0 e 1 pedra lavrada (telha no telhado, tábua se a cor for de madeira), 2 pedra, 9 terra, 21 neve, 22 casca, 24 rocha, 25 serra distante, 26 pedra lavrada de cor quente (arenito), 27 reboco, 28 tijolo, 29 calçada, 31 palha, 32 tábua de telhado, 33 pedra com musgo, 34 rocha em leitos, 35 areia.
- Superfície com shader próprio (água, lava, mar de nuvem) e céu: termine em `gl_FragColor=vec4(cor,1.);` com `varying vec3 w` (superfície) ou `varying vec3 d` (céu); `enrich()` (`src/render/skyfx.js`) põe a foto. Cena montada fora de `game.build` chama `enrich(cena)`.
- Domo que não é céu (interior): `userData.interior = 1`. Luz, fogo ou pintura que não é superfície: `userData.effect = 1`.
- Textura nova: CC0, por `tools/textures.py`, ou desenhada por `tools/textures_draw.py`, em `world/tex/p`. As de cenário ficam empilhadas num arranjo só (`SHEETS` em `src/render/tex.js`, `P_…` em `cel.js`): somar uma não gasta unidade do aparelho.
- O piso da luta fica calmo (`src/render/cel.js`).
- Confira antes de publicar: `npm run test:texturas`.
- **Cenário de anime, nanquim** (pedido do autor: a melhoria dos personagens nos cenários, com texturas e modelos melhores, de base pro futuro; escolhida a opção B): todo cenário usa as fotos repintadas como fundo de anime (`world/tex/p`, `tools/textures_paint.py`), sol e sombra com divisa recortada, juntas em nanquim, pedra de obra lavrada com quina quebrada (`box()`) e pedregulho facetado (`rock()`), tudo sob `TUNE.look.scene: 2`. Cenário novo nasce assim: use essas peças e, no que for reboco ou concreto liso, `mt` 9. O piso da luta continua calmo.
- Personagens não usam essas texturas (os três heróis têm mapas próprios; ver Personagens).

## Como propor mudanças visuais

- Mostre antes e depois em imagem, tiradas do jogo.
- Ofereça opções para ele escolher.
- Teste em um ou dois personagens ou em uma arena, peça aprovação, depois espalhe.

## Técnica

- `npm run build` recompila `index.html` e `assets.json`, que são versionados: rode antes de cada commit que mexe no código.
- Um push na `main` publica o jogo no GitHub Pages.
- Testes: `npm run test:duel` (`FOE=cronos|ritual|kansas`). O robô usa sorte, então uma derrota isolada não prova regressão. `lab.html?items=<id>:idle:0:<giro>&d=&y=` com `tools/shot.mjs` fotografa um lutador (precisa do `vite` na porta 5199).
- O alfa do quadro diz o que é cada pixel (0 energia, 1 cenário, 2 lutador): material aditivo usa `LIT_ADD`.
- Efeito novo entra em `warm()` (`src/vfx/power.js`).
- **Versões leves dos lutadores** (aprovado): além de `TUNE.lod.far` metros da câmera o corpo é desenhado com metade dos triângulos, e as sombras com um quarto (`src/characters/lod.js`, feitas num worker a cada modelo ou traje). Menus, cenas e o lutador de perto usam o modelo inteiro. Comparar: `lab.html?items=...&lod=1`.
- As arenas reescrevem as cores da luz a cada quadro; ajuste de clima vai em `moods.js` ou no pós-processamento.
- Modelos: `PY=<python com bpy, pymeshlab, scipy, pillow> npm run forge -- <id>`. O passo das dobras precisa das fichas de arte, que não estão no repositório: se falhar, copie `fighters/<id>/folds.webp` para `forge/.work/<id>/` e rode `node forge/pack.mjs <id>`.

## Em aberto

- Conferir se o figurino novo atravessa corpo ou arma nos golpes (`node tools/joints.mjs -v`); o Mikhail tem contatos de arma e braço.
- Textos de caçadas, Fronteira e outros que ainda falam em brilho dourado.
- Manchas tipo camuflagem no couro preto dos outros lutadores (o arranhado somado em `src/render/cel.js`; nos três heróis já saiu).
- Figurino das criaturas sem receita (`beast`, `horseman`, `wendigo` etc.) e clima das outras arenas.
