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
