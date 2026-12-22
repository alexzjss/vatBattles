# Shader e contorno

**Luz em faixas** (`src/render/cel.js`). Cada superfície tem três tons: luz, sombra e sombra profunda. A sombra não é preta; é a cor base multiplicada por violeta (`uShade`, `uDeep`). O rosto usa normais aproximadas por uma esfera, para a sombra cair em forma limpa.

**Materiais** (`aMat` por vértice): 0 tecido com dobras, 1 pele, 2 pele com marcas do Cronos, 3 cabelo, 4 metal, 5 tecido liso, 6 faixas, 7 emissivo, 8 e 9 partes do olho.

**Dobras desenhadas.** `drapery()` cria cunhas de sombra com um traço de nanquim, em coordenadas da pose de repouso, então acompanham o corpo. As marcas do Cronos (`tattoo()`) e as linhas do tronco (`muscle()`) usam a mesma ideia e ficam nítidas em qualquer resolução.

**Contorno em duas camadas.**
1. Casco invertido: a malha é desenhada de novo, só com as faces de trás, empurrada pela normal suavizada `aSN`. A espessura cresce com a distância (`uOut`), para a linha parecer constante na tela.
2. Bordas em `post.js`: segunda diferença de 1/z. O valor é zero em qualquer plano e alto em quinas, então o chão não ganha linhas falsas.

**Luz de recorte.** Banda dura do lado do sol, por `uRimAmt` e `uRimCol`. `uAura` colore o chefe conforme a fase.

**Impacto.** `post.fx` controla borrão radial, linhas de velocidade, aberração cromática e o quadro de impacto em alto contraste. O quadro de impacto respeita a opção "Impact flashes".

**Sombras.** Dois mapas: arena (só redesenhado quando muda) e personagens (todo quadro).
