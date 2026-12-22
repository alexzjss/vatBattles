# Vat Battles: Cronos, The Last Hour

Duelo 3D contra um único chefe, no navegador, com visual de anime (cel shading e contorno de nanquim). O combate é baseado em tempo: leia o golpe, apare no instante certo e devolva.

## Rodar

```bash
npm install
```

```bash
npm run dev
```

A página de desenvolvimento é `play.html`. É preciso WebGL 2. `npm run build` gera o jogo em um único arquivo, em `dist/index.html`, e copia para `index.html` na raiz, que é o que o GitHub Pages publica. Não edite `index.html` à mão.

## Controles

| Ação | Xbox | PlayStation | Teclado e mouse |
|---|---|---|---|
| Mover / câmera | LS / RS | LS / RS | WASD / mouse |
| Golpe leve | X | □ | Botão esquerdo ou J |
| Golpe pesado, executar | Y ou RT | △ ou R2 | E ou K |
| Parry | B, LB ou LT | ○, L1 ou L2 | Botão direito, F ou L |
| Esquiva | A | ✕ | Espaço ou Shift |
| Habilidade (50 de energia) | RB | R1 | Q ou I |
| Travar mira | R3 | R3 | Tab |
| Pausa | Menu | Options | Esc ou P |

Brilho **dourado** pode ser aparado. Círculo **vermelho** só pode ser esquivado. Aparar o golpe final de uma sequência abre a riposta; encher a barra de postura abre a execução.

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `src/game.js` | Estados do jogo, câmera, hitstop, perigos da arena |
| `src/combat/` | Jogador, chefe, lista de ataques e `tuning.js` com todos os números |
| `src/anim/` | Poses por alvo de mão e pé, clipes e mistura |
| `src/characters/base.js` | Carrega e deforma o corpo base para as proporções de cada um |
| `src/characters/meshkit.js` | Subdivisão, recorte e cascas de roupa |
| `src/characters/rig.js` | Esqueleto de 56 ossos com IK, torção de braço e dedos |
| `src/characters/face.js` | Rosto, olhos, piscadas e expressões |
| `src/characters/cast.js` | Os quatro personagens |
| `src/render/` | Cel shader, sombras e pós-processamento |
| `src/vfx/`, `src/world/`, `src/ui/`, `src/core/` | Efeitos, arena, interface, entrada e áudio |

`lab.html` mostra modelos e poses: `lab.html?items=shinkai:idle:0:20,cronos:A:0:0&d=5`.

Leia também [docs/SHADERS.md](docs/SHADERS.md) e [docs/TUNING.md](docs/TUNING.md).

## Teste automático

`tools/bot.mjs` joga o duelo inteiro sem tela. Precisa do servidor na porta 5199 (`npx vite --port 5199`) e do Playwright.

```bash
HERO=thomas SKILL=.04 npm run test:duel
```

## Créditos

A anatomia, os rostos e o cabelo do Thomas partem dos avatares de exemplo do VRoid `HairSample_Male` e `Sakurada_Fumiriya` (CC0, conforme os metadados dos arquivos), do repositório `madjin/vrm-samples`. O arquivo compacto em `assets/base` é gerado por `tools/pack_base.py`. Fontes: Grenze Gotisch e Barlow Condensed (OFL).
