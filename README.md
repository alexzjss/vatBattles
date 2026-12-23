# Vínculos Além do Tempo

Duelos 3D contra chefes, no navegador, com visual de anime (cel shading e contorno de nanquim). O combate é baseado em tempo: leia o golpe, apare no instante certo e devolva.

## Rodar

```bash
npm install
```

```bash
npm run dev
```

A página de desenvolvimento é `play.html`. É preciso WebGL 2. `npm run build` gera `dist/index.html` e copia para `index.html` na raiz, que é o que o GitHub Pages publica. Não edite `index.html` à mão. Os modelos ficam em `fighters/` e são baixados pela página, então o jogo precisa de um servidor: abrir o arquivo com dois cliques não funciona.

## Controles

| Ação | Xbox | PlayStation | Teclado e mouse |
|---|---|---|---|
| Mover / câmera | LS / RS | LS / RS | WASD / mouse |
| Golpe leve | X | □ | Botão esquerdo ou J |
| Golpe pesado, executar (segure: 3 níveis) | Y | △ | E ou K |
| Parry | B ou LB | ○ ou L1 | Botão direito, F ou L |
| Esquiva; duas vezes, avanço (gastam estamina) | A | ✕ | Espaço ou Shift |
| Especial (40 de energia) + direção | RB | R1 | Q ou I |
| Agarrão | RT | R2 | G |
| Carregar energia (segure) | LT | L2 | R |
| Supremo (energia cheia) | Direcional ▼ | ▼ | V |
| Despertar (vida baixa ou energia cheia) | Direcional ▲ | ▲ | T |
| Parceiros | Direcional ◀ ▶ | ◀ ▶ | C e X |
| Travar mira | R3 | R3 | Tab |
| Pausa | Menu | Options | Esc ou P |

Brilho **dourado** pode ser aparado. Círculo **vermelho** só pode ser esquivado. Aparar o golpe final de uma sequência abre a riposta; encher a barra de postura abre a execução.

### Toque (celular e tablet)

Os controles aparecem sozinhos em telas de toque e somem se um controle, teclado ou mouse for usado. Jogue com o aparelho deitado.

| Gesto | Ação |
|---|---|
| Arrastar na metade esquerda | Mover (o joystick nasce onde o dedo toca) |
| Arrastar em qualquer outro espaço livre | Girar a câmera |
| Light, Heavy, Parry, Dodge, Special | Ações de combate; segure Heavy para carregar |
| Charge (segure), Grab | Carregar energia e agarrar |
| Ultimate, Awaken, Partner 1 e 2 | Supremo, despertar e parceiros |
| Lock, Pause | Travar mira e pausar |
| Skills no topo da tela | Usa a skill própria do herói, sem segurar Charge |

## Modos

| Modo | Heróis | Chefes |
|---|---|---|
| Duel | 1 | 1 |
| Team Battle | até 3: os reservas ajudam como parceiros e entram quando o atual cai | até 3, em sequência |
| Boss Rush | até 3 | todos, com a vida mantida e 40 pontos de descanso entre lutas |
| Training | 1, não cai e a energia volta sozinha | 1, parado ou lutando (muda na pausa) |

O caminho é título, menu, modo, personagens, equipamentos, luta. Q ou RB/R1 troca a dificuldade na tela de personagens e o herói na de equipamentos. Como mexer: [docs/MENU.md](docs/MENU.md).

## Combate

| Sequência | Efeito |
|---|---|
| Leve, pesado | Quebra a guarda |
| Leve, leve, pesado | Lança para o alto. Leve em seguida abre o combo aéreo (4 golpes, o último crava no chão) |
| Leve, leve, lado + pesado | Rasteira |
| Leve x3, pesado | Arremessa. Esquiva quando o anel aparecer persegue e rebate, até 3 vezes |
| Leve x3, trás + pesado | Tempestade de cortes |
| Correndo, saindo da esquiva ou para trás + leve | Golpe próprio de cada situação |
| Especial parado, para frente, lado ou trás | Quatro especiais por herói |

### Skills próprias

Segure **carregar energia** (R / LT / L2) e aperte o botão da skill. Onde diz "para trás", puxe também o direcional para trás. No toque, cada skill tem o próprio botão. Supremo e despertar continuam nos botões deles (V e T, ou ▼ e ▲).

Na tela **Equipment**, antes da luta, escolha uma skill para mudar o botão dela ou deixá-la de fora. Se o botão já tiver dona, as duas trocam de lugar; se a outra não couber, sai do kit. Passo Trovejante e Esquiva Doentia só ficam na esquiva, e Absorver Carga só no parry. As tabelas abaixo mostram os botões padrão.

**Shinkai**

| Skill | Botão | Energia | Efeito |
|---|---|---|---|
| Lâmina de Indra | Golpe leve | 40 | Por 16 s, uma lâmina de raio substitui a katana: +25% de dano, +20% de postura e mais alcance |
| Cintilação | Golpe forte | 25 | Por 12 s, a esquiva fica invencível por 60% mais tempo |
| Manto da Tempestade | Agarrão | 35 | Por 14 s, corre 30% e ataca 12% mais rápido, a esquiva custa 40% menos e a estamina volta mais rápido |
| Passo Trovejante | Esquiva | 14 | Some e reaparece a cerca de 5,6 m na direção do direcional, atravessando o chefe. Sem energia, vira esquiva comum |
| Absorver Carga | Parry | 0 | Um parry perfeito guarda a carga, até 3. Cada uma dá +35% ao próximo especial. Com raio, absorve até golpe que não se apara |
| Soco da Dualidade | Especial | 50 | Só com Shinkai e Thomas na equipe: os dois socam juntos |
| Forma Dourada | Despertar | | Golpes leves acertam duas vezes e uma corrente queima quem está a até 3 m |
| Caça-Relâmpago | Golpe leve | 35 | Só na Forma Dourada: raio disparado por uma mão, até 16 m |
| Azrael | Golpe forte | 55 | Só na Forma Dourada: seis explosões à queima-roupa |

**Thomas**

| Skill | Botão | Energia | Efeito |
|---|---|---|---|
| Chute Doentio | Golpe leve | 20 | Chute que lança longe. +1 estágio de Doença |
| Inconsciência | Golpe forte | 45 | Por 12 s, +40% de dano; o mundo perde a cor e a aura do inimigo fica visível |
| Suplex | Agarrão | 15 | Agarra e crava no chão atrás dele. +1 estágio de Doença |
| Esquiva Doentia | Esquiva | 6 | Salto invencível de cerca de 6,4 m. +1 estágio de Doença |
| Clareza | Parry | 30 | Por 12 s, janela de parry 50% maior, +35% de dano enquanto o chefe ataca, e desvia sozinho do primeiro golpe |
| Soco da Dualidade | Especial | 50 | O mesmo do Shinkai |

A **Doença** vai até 5 estágios. Cada um tira 0,18 de vida por segundo e um estágio passa a cada 8 s sem usar essas skills. Ela nunca deixa a vida abaixo de 5.

**Mikhail**

| Skill | Botão | Energia | Efeito |
|---|---|---|---|
| Corrente de Vento | Golpe leve | 20 | Empurrão de até 8 m |
| Tentáculo de Vento | Para trás + golpe leve | 25 | Três chicotadas de até 4 m |
| Wakaze | Golpe forte | 35 | Avança com uma esfera de vento que explode no contato |
| Wakaze: Estilo Criogênico | Para trás + golpe forte | 45 | A esfera se estilhaça e congela |
| Canhão de Aura | Especial | 35 | Esfera de energia disparada de longe |
| Canhão de Aura Gélido | Para trás + especial | 60 | Raio longo que congela |
| Dente-de-leão | Agarrão | 40 | Campo de 5,5 m por 12 s: inimigo dentro causa 25% menos dano, sempre sobe quando lançado, e sobe o dobro |
| Forma Prateada | Despertar | | Esquiva mais longa e barata, corre 20% mais rápido, e o chefe que erra demora a atacar de novo |

**Congelado** dura 7 s: o chefe anda e ataca mais devagar. Os números estão em `src/combat/skillset.js`.

A barra amarela é a **estamina**: a esquiva gasta 32 de 100 e o avanço gasta 20. Ela volta 0,75 s depois do último uso; um parry perfeito devolve 16. Só os primeiros 0,20 s da esquiva são invencíveis, e a câmera lenta só vem se o golpe chegar nos primeiros 0,12 s.

Fim de golpe pode ser cancelado com esquiva, especial ou parry por 15 de energia. Lançar só funciona com a postura do chefe abalada. Um combo longo demais faz o chefe escapar com uma explosão. Os números estão em `src/combat/arts.js` (`RULES`) e `src/combat/tuning.js`.

## Estilos de luta dos chefes

| Chefe | Base | Onde |
|---|---|---|
| Cronos | Caratê: kizami, gyaku e oi-zuki com o punho puxado ao quadril, mawashi, mae e ushiro-geri, uraken girando | `src/anim/bossClips.js` |
| Ômega | Iaijutsu: saque que já corta, cortes de uma mão com a outra na bainha, corte vertical de duas mãos, chiburi e noto | `src/anim/omegaClips.js` |
| Trovão Branco | Kali filipino, cinco ângulos com a mão livre em guarda e passo em triângulo; montado, sabre de cavalaria | `src/anim/trovaoClips.js` |

Uma técnica é uma *form* (`src/anim/forms.js`): preparo, impacto, fim. `string()` monta a sequência com cada impacto no instante exato da tabela de ataques.

## Corpos sólidos

Cada personagem é medido na própria malha (`src/characters/body.js`) e vira 12 volumes, mais a arma. O esqueleto resolve braços, mãos, pernas, pés e arma contra eles. A bainha de Ômega (`sheath.js`) é um corpo rígido preso à faixa. `contact.js` impede que dois lutadores ocupem o mesmo espaço, dragão incluído. `node tools/joints.mjs` audita todos os clipes.

## Chefes

| Chefe | Cenário | Como vence |
|---|---|---|
| Cronos | Pátio em ruínas | Três barras de vida e uma execução final |
| Ômega | Bunker invadido, 12 a 15 de janeiro de 2022 | Uma barra só: a luta acaba quando ele chega a 30%. Ele não morre, ele se retira |
| White Thunder | Topo da Torre de Babel, com a Cidade Dourada ao fundo | Duas fases, uma barra para cada: sozinho com a adaga, depois montado no dragão Slash. Ele se rende |

O limite de Ômega é `TUNE.omega.winAt` em `src/combat/tuning.js`.

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `src/game.js` | Estados do jogo, câmera, hitstop, perigos da arena |
| `src/combat/` | Jogador, chefe, lista de ataques e `tuning.js` com todos os números |
| `src/anim/` | Poses por alvo de mão e pé, clipes e mistura |
| `src/combat/bosses.js` | Um registro por chefe: golpes, clipes, fases, textos, cenário |
| `src/characters/` | Elenco (`roster.js`), esqueleto de 56 ossos com IK, tecido e rosto |
| `fighters/` | Um diretório por personagem: `fighter.json`, `model.glb`, `folds.webp`, `portrait.webp` |
| `forge/` | A oficina que fabrica os modelos. Não vai para o jogo |
| `src/render/` | Cel shader, sombras e pós-processamento |
| `src/vfx/`, `src/world/`, `src/ui/`, `src/core/` | Efeitos, arena, interface, entrada e áudio |

`lab.html` mostra modelos e poses: `lab.html?items=shinkai:idle:0:20,cronos:A:0:0&d=5`.

Leia também [docs/ROSTER.md](docs/ROSTER.md) (novo personagem ou chefe), [docs/SHADERS.md](docs/SHADERS.md) e [docs/TUNING.md](docs/TUNING.md).

## Teste automático

`tools/bot.mjs` joga o duelo inteiro sem tela. Precisa do servidor na porta 5199 (`npx vite --port 5199`) e do Playwright.

```bash
FOE=omega HERO=thomas SKILL=.04 npm run test:duel
```

`TEAM=thomas,mikhail` leva um time e `FOES=cronos,omega` põe vários chefes.

## Créditos

O corte do casaco dos três heróis tem como referência visual "Hunter Set | Bloodborne", de vishnevsky.yaroslav no Sketchfab (CC BY-NC 4.0). Nenhuma malha ou textura desse modelo está no jogo: as peças são cortadas em `forge/kit/hunter.js`.

A anatomia, os rostos e o cabelo do Thomas partem dos avatares de exemplo do VRoid `HairSample_Male` e `Sakurada_Fumiriya` (CC0, conforme os metadados dos arquivos), do repositório `madjin/vrm-samples`. O arquivo compacto em `forge/base` é gerado por `forge/pack_base.py`. Fontes: Grenze Gotisch e Barlow Condensed (OFL).
