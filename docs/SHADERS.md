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

**Ajuste rápido.** `TUNE.look` em `tuning.js`: `gloss` (0 fosco, 1.3 polido), `rim`, `shadow`, `line` e `saturation`. Para testar sem editar: `lab.html?items=shinkai:idle:0:10&d=3&gloss=0`.

**Luz em faixas** (`src/render/cel.js`). A sombra dos personagens é uma segunda tinta, não um cinza por cima: cada material escurece na própria cor e fica mais saturado. Pele vai para um castanho avermelhado, com uma linha quente onde a luz vira sombra. Pano branco vai para lilás. A luz principal pende para a câmera, então o rosto continua legível com o sol atrás. A sombra do cenário só escurece um pouco o personagem. O rosto usa normais aproximadas por uma esfera, para a sombra cair em forma limpa.

**Materiais** (`aMat` por vértice): 0 tecido com dobras, 1 pele, 2 pele com marcas do Cronos, 3 cabelo, 4 metal, 5 tecido liso, 6 faixas, 7 emissivo, 8 e 9 partes do olho.

**Volumes limpos, detalhe desenhado.** As normais de tecido e pele são relaxadas sobre a malha (`snormals()` em `meshkit.js`), então a sombra vira uma forma grande e limpa em vez de seguir cada ondulação. O detalhe vem de pinceladas: `stk()` desenha uma linha que afina e uma cunha de sombra de um lado dela. `drapery()` tem as pinceladas de roupa (tronco, mangas, calças) e `anatomy()` as de braço e pescoço. As coordenadas são da pose de repouso, em metros, então cada linha acompanha o corpo. As marcas do Cronos (`tattoo()`) usam a mesma ideia.

**Cabelo.** `blades()` em `cast.js` monta fileiras de lâminas grandes. Cada fileira define altura, quantidade, direção da ponta, comprimento, largura e gancho.

**Brilho do cabelo.** Uma faixa dentada por mecha (`vFo.y` é a posição ao longo da mecha, `vFo.x` a largura). Só vale acima de 1,5 m, para não afetar golas de pena.

**Contorno em duas camadas.**
1. Casco invertido: a malha é desenhada de novo, só com as faces de trás, empurrada pela normal suavizada `aSN`. A espessura cresce com a distância (`uOut`), para a linha parecer constante na tela.
2. Bordas em `post.js`: segunda diferença de 1/z. O valor é zero em qualquer plano e alto em quinas. A linha usa a cor escurecida do que está embaixo e some com a distância, para o fundo não competir com os lutadores. A fumaça zera o canal alfa, e onde ele é zero nenhuma linha é desenhada.

**Luz de recorte.** Banda dura do lado do sol, por `uRimAmt` e `uRimCol`. `uAura` colore o chefe conforme a fase.

**Cor final.** `tone()` em `post.js` comprime só o canal mais forte, para a cor não desbotar como em filme.

**Impacto.** `post.fx` controla borrão radial, linhas de velocidade, aberração cromática e o quadro de impacto em alto contraste. O quadro de impacto respeita a opção "Impact flashes".

**Sombras.** Dois mapas: arena (só redesenhado quando muda) e personagens (todo quadro).

## Dobras desenhadas

Roupas costuradas usam os materiais 11 (tronco e mangas), 12 (pernas) e 13 (capa). O shader desenrola a peça em uma faixa (ângulo em volta do membro por altura) e lê `folds.webp`: vermelho é sombra, verde é traço de nanquim. A cor continua sendo a da peça. A sombra desses materiais é de pintor: pano claro fica cinza, pano escuro fica quase preto.

O contorno é um pouco mais grosso na sombra. A cor é a versão mais escura do material; na pele, castanho avermelhado.

## Animação

- `TUNE.anim.hold` segura cada pose de golpe por 1/30 s. Andar e respirar são sempre suaves.
- `TUNE.anim.snap` prolonga a preparação e a pose de contato e acelera o meio do golpe (`snapTime()` em `pose.js`). O instante do impacto não muda, então o parry continua igual.
- `TUNE.anim.smear` é o tamanho do borrão da mão entre dois desenhos.

## Vidro

- `fx.pane`: ar que trinca do meio para fora e cai caco a caco (células de Voronoi).
- Estilo 4 em `styl`: o arco da lâmina feito de cacos.
- `post.fx.glass`: trinca a tela inteira, deslocando a imagem dentro de cada célula. Com "Impact flashes" em "Reduced", o efeito cai para 35%.
