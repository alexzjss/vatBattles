# Shader e contorno

**Luz em faixas** (`src/render/cel.js`). Cada superfície tem três tons: luz, sombra e sombra profunda. A sombra não é preta; é a cor base multiplicada por violeta (`uShade`, `uDeep`). O rosto usa normais aproximadas por uma esfera, para a sombra cair em forma limpa.

**Materiais** (`aMat` por vértice): 0 tecido com dobras, 1 pele, 2 pele com marcas do Cronos, 3 cabelo, 4 metal, 5 tecido liso, 6 faixas, 7 emissivo, 8 e 9 partes do olho.

**Volumes limpos, detalhe desenhado.** As normais de tecido e pele são relaxadas sobre a malha (`snormals()` em `meshkit.js`), então a sombra vira uma forma grande e limpa em vez de seguir cada ondulação. O detalhe vem de pinceladas: `stk()` desenha uma linha que afina e uma cunha de sombra de um lado dela. `drapery()` tem as pinceladas de roupa (tronco, mangas, calças) e `anatomy()` as de braço e pescoço. As coordenadas são da pose de repouso, em metros, então cada linha acompanha o corpo. As marcas do Cronos (`tattoo()`) usam a mesma ideia.

**Cabelo.** `blades()` em `cast.js` monta fileiras de lâminas grandes. Cada fileira define altura, quantidade, direção da ponta, comprimento, largura e gancho.

**Contorno em duas camadas.**
1. Casco invertido: a malha é desenhada de novo, só com as faces de trás, empurrada pela normal suavizada `aSN`. A espessura cresce com a distância (`uOut`), para a linha parecer constante na tela.
2. Bordas em `post.js`: segunda diferença de 1/z. O valor é zero em qualquer plano e alto em quinas, então o chão não ganha linhas falsas.

**Luz de recorte.** Banda dura do lado do sol, por `uRimAmt` e `uRimCol`. `uAura` colore o chefe conforme a fase.

**Impacto.** `post.fx` controla borrão radial, linhas de velocidade, aberração cromática e o quadro de impacto em alto contraste. O quadro de impacto respeita a opção "Impact flashes".

**Sombras.** Dois mapas: arena (só redesenhado quando muda) e personagens (todo quadro).

## Dobras desenhadas

Roupas costuradas usam os materiais 11 (tronco e mangas), 12 (pernas) e 13 (capa). O shader desenrola a peça em uma faixa (ângulo em volta do membro por altura) e lê `folds.webp`: vermelho é sombra, verde é traço de nanquim. A cor continua sendo a da peça. A sombra desses materiais é de pintor: pano claro fica cinza, pano escuro fica quase preto.

O contorno muda de espessura como um pincel: grosso na sombra, fino na luz.

`TUNE.anim.hold` segura cada pose por 1/24 s, como quadros desenhados. A posição no chão e o tempo dos golpes seguem a 120 passos por segundo.

## Vidro

- `fx.pane`: ar que trinca do meio para fora e cai caco a caco (células de Voronoi).
- Estilo 4 em `styl`: o arco da lâmina feito de cacos.
- `post.fx.glass`: trinca a tela inteira, deslocando a imagem dentro de cada célula. Com "Impact flashes" em "Reduced", o efeito cai para 35%.
