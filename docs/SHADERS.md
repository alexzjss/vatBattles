# Shader e contorno

A referência é o anime de arena: Naruto Storm e Dragon Ball Sparking. O que foi copiado é o método, não arte, modelos ou texturas desses jogos.

| Ideia | De onde vem | Onde está |
|---|---|---|
| Borrão pintado no membro que se move | Palestra da CyberConnect2 na GDC 2011 | `streak()` em `fighter.js`, `vSm` em `cel.js` |
| Traços brutos sobre o corpo, na direção do golpe | Idem ("rosto gekiga") | `geki()` em `fighter.js`, `uGeki` em `cel.js` |
| Explosão em camadas de cor chapada | Idem | `burst()` em `vfx.js` |
| Fundo que corre atrás da ação, câmera em órbita | Idem | `execCam` em `game.js` |
| Cenário pintado, sem linha preta | Idem | `line_` em `cel.js`, contorno em `post.js` |
| Brilho na pele e no cabelo, luz de recorte, aura em chamas | Observação de Sparking, sem fonte técnica publicada | `uGloss`, `uRimK`, `aura()` |

**Ajuste rápido.** `TUNE.look` em `tuning.js`: `gloss` (0 fosco, 1.3 polido), `rim` (contorno do lado do sol), `rim2` (contorno frio do outro lado), `shadow`, `deep` (segundo tom de sombra), `energy` (luz dos impactos no corpo), `line`, `saturation`, `contrast`, `glow` (brilho da energia), `dim` (quanto o cenário escurece com o poder, 0 desliga), `edge` (contorno de energia) e `light` (cor da energia no corpo). Para testar sem editar: `lab.html?items=shinkai:idle:0:10&d=3&gloss=0`.

**Luz em faixas** (`src/render/cel.js`). Os lutadores têm luz própria (`uKey`, apontada por `aimKey()` a cada quadro): sempre do alto e de um lado da câmera, então a divisa da sombra está sempre à vista e o rosto continua legível. São tons chapados: a cor, uma sombra recortada (a pele puxa para o vermelho, o cabelo quebra em pontas) e um tom mais fundo dentro dela. As sombras do cenário não caem sobre eles. O cenário usa a luz do sol (`uSunDir`), com luz, sombra e sombra profunda. O rosto usa normais aproximadas por uma esfera, para a sombra cair em forma limpa.

**Materiais** (`aMat` por vértice): 0 tecido com dobras, 1 pele, 2 pele com marcas do Cronos, 3 cabelo, 4 metal, 5 tecido liso, 6 faixas, 7 emissivo, 8 e 9 partes do olho, 17 a 20 couro preto: 17 casaco, 18 calça, 19 saia do casaco, 20 couro liso (gola, lapela, punho, bota). Três tons chapados, brilho duro (força em `uGloss`) e, menos no 20, o trabalho pintado em `folds.webp`: vermelho é sombra, verde é nanquim, azul é brilho. `hide()` desenrola a peça; quem pinta é `forge/kit/leather.js`.

**Volumes limpos, detalhe desenhado.** As normais de tecido e pele são relaxadas sobre a malha (`snormals()` em `meshkit.js`), então a sombra vira uma forma grande e limpa em vez de seguir cada ondulação. O detalhe vem de pinceladas: `stk()` desenha uma linha que afina e uma cunha de sombra de um lado dela. `drapery()` tem as pinceladas de roupa (tronco, mangas, calças) e `anatomy()` as de braço e pescoço. As coordenadas são da pose de repouso, em metros, então cada linha acompanha o corpo. As marcas do Cronos (`tattoo()`) usam a mesma ideia.

**Cabelo.** `blades()` em `cast.js` monta fileiras de lâminas grandes. Cada fileira define altura, quantidade, direção da ponta, comprimento, largura e gancho.

**Brilho do cabelo.** Uma faixa dentada por mecha (`vFo.y` é a posição ao longo da mecha, `vFo.x` a largura), discreta por padrão. A força vem de `TUNE.look.gloss`; com 0 ela some.

**Cabelo das art sheets** (`forge/kit/sheet.js`, dos três heróis; `aFold.w` = 0.75). Chapado como no desenho: sem a faixa de brilho nem os fios do shader. Os riscos de luz, as mechas pretas e as separações são geometria própria, e o cabelo claro sombreia em cinza-azulado em vez de lilás.

**O canal alfa diz o que é cada pixel.** 0 é energia ou fumaça, 1 é cenário, 2 é lutador (`WHO` em `cel.js`). `post.js` usa isso para dar brilho fácil e colorido só à energia, e para escurecer só o cenário (`post.fx.power`, em `game.js`) na transformação, no supremo e na troca de fase.

**Corpo com energia.** `Fighter.power(cor, k)` liga duas coisas: um terceiro casco atrás do nanquim (`glowChar`, afundado na profundidade para só a silhueta acender) e a luz da própria energia, em dois tons, no lado oposto à luz (`uEn`).

**Pedra e terra.** `grain()`, `carve()` e `vein()` em `cel.js` dão relevo, um matiz por pedra, quina iluminada, rachadura e pedrinhas. `uFine` desliga tudo na qualidade Low, junto com o contorno de energia.

**Contorno em duas camadas.**
1. Casco invertido: a malha é desenhada de novo, só com as faces de trás, empurrada pela normal suavizada `aSN`. A espessura cresce com a distância (`uOut`), para a linha parecer constante na tela.
2. Bordas em `post.js`: segunda diferença de 1/z. O valor é zero em qualquer plano e alto em quinas. A linha usa a cor escurecida do que está embaixo e some com a distância, para o fundo não competir com os lutadores. A fumaça zera o canal alfa, e onde ele é zero nenhuma linha é desenhada.

**Luz de recorte.** Banda dura do lado do sol, por `uRimAmt` e `uRimCol`, e uma segunda, mais fria e fina, do lado oposto (`uRim2K`).

**Três tons.** Luz, sombra e um tom mais fundo onde o corpo vira as costas para o sol (`uDeepK`). O rosto fica de fora do terceiro, para não sujar a expressão. Couro, tecido e cabelo ganham também um plano claro de luz, por `uGloss`. `uAura` colore o chefe conforme a fase.

**Tempo de compilação.** No Windows, o compilador copia cada função em todo lugar onde ela é chamada, e um shader grande leva segundos na abertura. Por isso o ruído do `cel.js` lê uma textura (`CEL_NOISE`, `uNoise`) em vez de fazer a conta, `muscle()` e `anatomy()` são chamadas uma vez só e os traços vêm de uma tabela (`ANA`, `ANW`). Antes de repetir uma chamada ou criar uma variante de shader, meça num PC com Windows.

O título não mostra lutadores, então os shaders deles ficam fora do `warm()` e são compilados na primeira vez em que aparecem, com um aviso na tela (`introduce()` em `game.js`).

**Cor final.** `tone()` em `post.js` comprime só o canal mais forte, para a cor não desbotar como em filme.

**Impacto.** `post.fx` controla borrão radial, linhas de velocidade, aberração cromática e o quadro de impacto em alto contraste. O quadro de impacto respeita a opção "Impact flashes".

**Sombras.** Dois mapas: arena (só redesenhado quando muda) e personagens (todo quadro). A própria placa compara a profundidade (`sampler2DShadow`), quatro leituras filtradas por mapa.

**Terreno do mundo aberto.** Os mapas de sombra só alcançam perto do herói. A sombra dos morros e quanto céu cada ponto vê são calculados uma vez das alturas (`hillLight()` em `world/wild/flora.js`) e vão no atributo `aLay` do chão e na cor do capim.

**Perto e longe no mundo aberto.** Os lugares têm uma segunda malha sem as peças miúdas (`Site.far()`), usada a mais de 90 m; lápides e pedras pequenas somem ao longe; árvores além de 210 m viram um cone. Perto do herói há um segundo capim, curto e denso (desligado em Low).

**Último passe.** A cena é desenhada na resolução que a máquina aguenta; o canvas tem os pixels da tela. O último passe de `post.js` alisa os degraus (FXAA), estica e devolve um pouco da nitidez.

## Energia e explosões

`src/vfx/power.js` guarda tudo que é energia e é somado a `VFX`.

- **Tinta em vez de luz.** Efeitos grandes usam a mistura `paint`: cobrem o que está atrás em vez de somar luz, senão somem na arena clara. O alfa vai a zero, e por isso o contorno não os desenha.
- `dome()` é a explosão em cúpula, `aura()` o ki em camadas (nível 2 na transformação), `ray()` e `orb()` feixes e esferas, `hitMark()` o impacto por elemento em três tamanhos, com `shatter()` por baixo (estilhaços em duas cores, agulhas de luz e, nos golpes fortes, uma nuvem de chama rasgada), `rush()` o fundo de energia dos closes.
- `scar()` deixa crateras, queimaduras, cortes e sulcos por 26 s, no máximo 24. `fx.noScars` desliga em arenas que se movem.
- `storm()` escurece o céu e colore o cenário (`post.tint`). `src/vfx/gust.js` guarda o vento que empurra roupa e cabelo.
- `warm()` compila os shaders na tela de carregamento. Um efeito novo entra ali, senão trava na primeira vez.
- `fx.low` (qualidade Low) usa uma cúpula só e menos camadas.

**Quadros de impacto.** `post.mode` escolhe: 0 alto contraste, 1 silhueta em duas cores, 2 traços de tinta, 3 negativo. A silhueta usa a profundidade e retira o chão por conta, porque ele é um plano.

## Efeitos em tinta e cenas dos especiais

- `src/vfx/tinta.js`: os efeitos novos (estilo "misto": corpo em tinta, rastro e impacto em luz). `fx.risca(forma, tinta, ponto, vida, opções)` desenha uma forma: `arco`, `chao`, `feixe`, `choque`, `cruz`, `fagulha`. `TINTA` tem as cores e o elemento (0 fogo, 1 raio, 2 vento, 3 veneno). `pancada()` é o impacto completo. Tudo anda a doze desenhos por segundo.
- Enquanto há tinta em cena, `post.fx.seco` segura o brilho da tela, senão o contorno some.
- Um golpe passa para o estilo novo com `ink: 'ouro'` na sua arte: rastro da arma, impacto e aura velhos são trocados. Com `cena: { vai, bate, fim, mundo, far }` (segundos do clipe) ele ganha a cena de `src/combat/cena.js`: olhos, golpe no mundo pintado, volta à arena. Ninguém mais se move até o golpe acertar; qualquer ataque ou esquiva pula os olhos; a opção de cortes de câmera desliga tudo.
- O mundo pintado fica em `post.js` (`mundo`): troca só os pixels do cenário, pelo alfa. As cores estão em `MUNDO`. Com "Impact flashes" reduzido ele usa só as cores escuras.
- Feito: todos os especiais de Shinkai, Mikhail e Thomas, os supremos, os feixes, as auras e os golpes dos chefes.

- `src/vfx/formas.js`: as formas grandes (arco, meia-lua, estouro, cúpula, pilar, aura, raio, esfera, onda, muro, giro, tornado, relâmpago). Servem a heróis e chefes: basta passar a paleta.
- `tintaDe(pal)` (`src/vfx/tinta.js`): transforma qualquer paleta `{a, b, hot, style}` nas cinco tintas e no elemento (chama, raio, vento, veneno, aço). `mundoDe(pal)` faz o mundo pintado da mesma cor.
- Cena de um especial: `ink: 1, cena: { vai, bate, fim, mundo, far }` na ficha do golpe, em segundos do clipe. `vai: 0` dispensa o close; `solta` é para o que é arremessado; `larga` abre a câmera do avanço.
- `g.clarao(mundo, segundos, ponto, quadro)`: o mundo pintado por um instante, sem mexer na câmera (feixe, supremo, despertar, troca de fase). Não aparece com os clarões reduzidos.
- Durante o close (`fx.olhos`), nada desenhado cruza a frente do rosto; durante a cena (`fx.limpo`), não há poeira.

## Dobras desenhadas

Roupas costuradas usam os materiais 11 (tronco e mangas), 12 (pernas) e 13 (capa). O shader desenrola a peça em uma faixa (ângulo em volta do membro por altura) e lê `folds.webp`: vermelho é sombra, verde é traço de nanquim. A cor continua sendo a da peça. A sombra desses materiais é de pintor: pano claro fica cinza, pano escuro fica quase preto.

O contorno é um pouco mais grosso na sombra. A cor é a versão mais escura do material; na pele, castanho avermelhado.

## Roupa viva

Roupa solta se mexe no jogo: `soft.js` simula uma malha grossa de pontos, e o vertex shader (`SOFT`) soma o deslocamento de 4 pontos a cada vértice (`_SOFTI`, `_SOFTW`). Um ponto pode se afastar do corpo, mas nunca entrar nele. O ajuste fica em `TUNE.cloth`: `weight` é o peso, `hold` puxa de volta ao corte da peça, `drag` segura o balanço, `reach` é o alcance em metros e `wind` é o vento. O material 16 é roupa colada, com os músculos desenhados.

## Roupa de anime (nanquim forte, aprovado)

`TUNE.look.anime` (está em 3): 0 desligado, 1 limpo, 2 com o grão das fotos, 3 nanquim forte. Vale para os materiais de roupa (tecido, faixas e couro) de todos os lutadores. `TUNE.look.animeHead: 1` leva o mesmo traço ao rosto, à pele e ao cabelo (`lab.html?...&head=0` compara). Metal, olhos e a forma dos modelos não mudam. Luz e sombra em dois tons com divisa dura, um terceiro tom no lado de trás, e dobras desenhadas na pose de repouso (`garb()` em `cel.js`), só no corpo com esqueleto (os panos soltos e a arma não têm). Comparar com `lab.html?items=...&anime=1`.

## Cenário de anime (nanquim, aprovado)

`TUNE.look.scene: 2` (`?scene=0` ou `1` na URL para comparar): 0 como antes, 1 pintado, 2 nanquim. Liga juntos: sol e sombra com divisa recortada (`uScene` em `cel.js`), o conjunto pintado de texturas (`world/tex/p`, `tools/textures_paint.py`; CC0 do ambientCG: Bricks075A, Planks021, Bark007, mais grama, terra, telha e rocha repintadas) e peças novas nas funções de base (`box()` vira pedra lavrada com quinas quebradas, `rock()` vira pedregulho facetado, em `world/arena.js`), que os outros cenários também usam. Escolhido pelo autor (B, nanquim) e ligado em todos os cenários. O piso fica calmo: a pintura quase não aparece nele e as juntas são suaves. Só pedra de obra (`mt` 0, 1, 26) é lavrada; reboco e concreto liso usam `mt` 9.

## Animação

- `TUNE.anim.hold` segura cada pose de golpe como um quadro desenhado (0, o padrão, deixa tudo fluido). `snap` demora um pouco mais na preparação e no contato do golpe, sem mudar o instante do acerto.
- `TUNE.anim.drag` limita, em metros, quanto um avanço rápido estica o corpo para trás.
- `TUNE.anim.snap` prolonga a preparação e a pose de contato e acelera o meio do golpe (`snapTime()` em `pose.js`). O instante do impacto não muda, então o parry continua igual.
- `TUNE.anim.smear` é o tamanho do borrão da mão entre dois desenhos.

## Esqueleto

Os golpes são escritos como alvos de mão e pé, e `rig.js` os resolve dentro dos limites de um corpo humano (`JOINT`, em graus). Se um golpe pede o impossível, quem cede é a mão ou a arma, nunca a junta.

- `human()` gira o cotovelo e estica o braço até achar uma posição possível para o ombro e para o punho.
- `socket()` é a palavra final do braço: alcance do ombro, lado para onde o antebraço dobra e velocidade máxima da junta.
- `grip()` vira a mão só até onde o antebraço permite, e `slide()` corre a mão de apoio pelo cabo da arma.
- `node tools/joints.mjs -v` toca todos os golpes dos seis personagens e falha se alguma junta sair do limite. Rode depois de criar ou mudar um golpe. `bladeTurned` avisa quando a arma ficou longe da direção escrita: quase sempre a mão está perto demais do corpo.

## Vidro

- `fx.pane`: ar que trinca do meio para fora e cai caco a caco (células de Voronoi).
- Estilo 4 em `styl`: o arco da lâmina feito de cacos.
- `post.fx.glass`: trinca a tela inteira, deslocando a imagem dentro de cada célula. Com "Impact flashes" em "Reduced", o efeito cai para 35%.

## Corpo sólido, contato e pegada
- `src/characters/body.js` mede, na malha de cada lutador (roupa incluída), 13 volumes em forma de cápsula: tronco, cabeça, coxas, canelas e braços. Também mede a grossura do cabo da arma. Lutador novo não precisa de ajuste manual.
- `rig.js` usa esses volumes nesta ordem: `clear()` tira a arma do corpo (perto da mão empurra a mão, longe dela gira a arma), `human()`/`touch()` escolhe o cotovelo que não encosta em nada, `yield_()` deixa a mão ceder, `contact()` dá a palavra final sobre o braço.
- A arma passa por dentro da mão: `palmR/palmL` ficam no túnel da mão fechada, e `details()` dobra cada dedo até tocar no cabo. Uma mão de apoio que não alcança solta o cabo por um instante.
- `edges()` em `pose.js` vira o fio da lâmina para onde o corte vai (hasuji). Uma chave com `e` próprio manda mais.
- Escolas: Shinkai usa kenjutsu/iaidō, Mikhail usa Messer alemão, Thomas usa machadinha de combate (guarda fechada, mão livre que agarra e empurra). Todos podem usar rapieira ou lutar de mãos nuas. Uma arma `arm: 1` (a Perfuradora) segue o antebraço: `gauntlet()` aponta o braço inteiro.
- `node tools/joints.mjs -v` mostra quanto (cm) uma parte entra na outra: `armInBody`, `weaponInBody`, `armInArm`, `gripGap`… `--body` lista os volumes medidos.

## The look of the open world

- **Hours** (`wild/sky.js`, `DAYS`): bright blue by day, gold and green in the evening, violet at night. The clouds are painted in layers, with thin streaks above and a lit edge towards the light.
- **The great tree**: boughs of light far wider than its leaves, and shafts falling from them. Both, and the halo, add light with `LIGHT`, which leaves the alpha the last pass reads untouched (plain additive blending with alpha 0 draws nothing).
- **Sea of cloud**: seen from high up (camera over 24 m), the low land far away is veiled (`fogged` in `render/cel.js`).
- **In the air** (`airborne`): golden leaves round the tree, embers at the farm and castle, petals by day and fireflies by night.
- **Land**: meadow flowers and bushes (`wild/flora.js`), golden trees round the tree, rock split into columns (`crag`), and on the horizon an aqueduct, keeps on rock pillars and lone towers (`wild/vistas.js`).

Low quality turns off the near tufts, the flowers, the shafts and what drifts in the air.

## Cenário pintado e golpes

- `TUNE.look.paint` (cel.js + post.js): o cenário vira fundo pintado (cor chapada, sombra azulada, fundo distante suave); os lutadores ficam nítidos.
- `brush()` (vfx.js): cortes em camadas (lavagem, cor, núcleo branco, borda de tinta), línguas na borda, cauda em fios e gotas.
- Acerto (power.js `hitMark`): riscos de luz, brasas, onda de choque (`lens.shock`), pedras e poeira. `burst()` solta `blast()`, fogo que vira fumaça.
- Golpe pesado chama `game.impact()` (quadro de impacto, no máximo um a cada 0,55 s; respeita a opção de flash).

## Clima de cada cenário

A regra: cada arena é marcada pela hora e pelo tempo que faz nela, mas o cenário nunca disputa atenção com os golpes e os poderes. Cada arena já acende a própria luz; por cima, `src/world/moods.js` define o quanto o cenário (só ele) perde cor, luz e brilho em `post.js`, e quanto brilho os lutadores têm ali. `padrao` vale para todas; `sombrio` (escuro, seco, sem brilho) está no pátio em ruínas. Um clima novo entra em `MOODS` e é ligado à arena em `OF`.

## Lutadores

Todo `Fighter` usa: sombra do próprio corpo (um mapa por lutador, `shadows.js`), passagem suave de luz para sombra, cor do cenário na luz e na sombra, pouco brilho, contorno fino e materiais pintados (pele, couro, pano sujo de baixo para cima). A sombra de contato e o brilho menor ao redor do corpo estão em `post.js` e valem para todos. Até 4 lutadores em cena recebem sombra própria ao mesmo tempo (os mais perto do centro da luta).

O cabelo é acabado só por pintura, a forma é a do modelo: fios que descem pela cabeça, uma faixa de brilho quebrada em volta dela, camadas de baixo mais escuras e, no cabelo claro, fios no cinza-azulado da sombra.

## Efeitos semirrealistas (substitui o que acima fala em tinta)

Os poderes não usam mais contorno, cores chapadas nem mundo pintado: `stroke()`/`zap()` (`vfx/tinta.js`), as formas (`vfx/formas.js`) e os raios e a fumaça (`vfx/real.js`) são massas suaves com núcleo claro. As cenas escurecem a arena (`combat/cena.js`, `g.clarao`). Não há distorção de imagem.
