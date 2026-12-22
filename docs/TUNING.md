# Guia de ajuste

Tudo fica em `src/combat/tuning.js`. Tempos em segundos, distâncias em metros.

## Parry

| Valor | Padrão | Efeito |
|---|---|---|
| `parry.perfect` | 0,15 | Antecedência máxima para o parry perfeito |
| `parry.late` | 0,045 | Tolerância depois do impacto |
| `parry.guard` | 0,32 | Até aqui vira bloqueio, com parte do dano |
| `parry.spamWindow`, `spamScale` | 0,50 e 0,55 | Apertar repetidamente encolhe a janela |
| `parry.riposteWindow` | 1,0 | Tempo para a riposta |
| `boss.tell` | 0,44 | Antecedência do brilho dourado |

A dificuldade multiplica a janela: Acolyte 1,45, Duelist 1, Executioner 0,72. Para facilitar, mexa primeiro em `late` e `boss.tell`; aumentar `perfect` demais tira a tensão.

Os tempos de cada golpe estão em `attacks.js` e precisam bater com os clipes em `src/anim/bossClips.js`.

## Duração do duelo

`boss.phaseHp` define a vida por fase, `boss.strikePosture` quanto os golpes comuns quebram a postura e `boss.gap` a pausa entre ataques.

## Câmera

| Valor | Padrão | Efeito |
|---|---|---|
| `camera.dist` | 3,55 | Distância mínima |
| `camera.distPerMetre` | 0,13 | Recuo por metro entre os lutadores |
| `camera.angle` | -0,5 | Ângulo de repouso, em radianos, para ver o chefe ao lado do jogador e não atrás dele |
| `camera.shoulder` | -0,7 | Deslocamento lateral; mantenha o mesmo sinal de `angle` |
| `camera.lookBias` | 0,46 | 0 enquadra o jogador, 1 enquadra o chefe |
| `camera.yawStiff`, `posStiff` | 5,2 e 11 | Rapidez com que a câmera acompanha |

Se os braços do chefe saírem da tela, aumente `dist` antes de `fov`.
