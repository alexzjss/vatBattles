# Ato III: armaduras (I02 e I03)

Distribuição das celestes aprovada pelo autor (Umbra no Mikhail, Águia no Shinkai, Yeti no Thomas, Peixes na Adella (Andrômeda). A Pedra Primeva e as celestes ficam ambas no equipamento. **Nada registrado no jogo** (o registro é do trecho do capítulo).

| Chave (item e `wear`) | Nome proposto | Arquivo | Quem |
|---|---|---|---|
| `primeva` | Armadura de Pedra Primeva | `fighters/<id>/gear/primeva.glb` | os três, um desenho para cada |
| `umbra` | Armadura Celeste de Umbra | `.../mikhail/gear/umbra.glb` | Mikhail |
| `aguia` | Armadura Celeste da Águia | `.../shinkai/gear/aguia.glb` | Shinkai |
| `yeti` | Armadura Celeste do Yeti | `.../thomas/gear/yeti.glb` | Thomas |
| `peixes` | Armadura Celeste de Peixes | `fighters/andromeda/gear/peixes.glb` | Adella (não tem equipamento: no capítulo, `outfit('peixes')` no modelo dela) |

Acabamento no jeito dos Cavaleiros do Zodíaco (ombreiras em camadas, pedras, filetes, constelação, tiara), aprovado pelo autor
com tiara: `forge/gear/a3/adorno.mjs`. A tiara vai por cima do cabelo, sem mudar o cabelo nem o rosto. Cada traje tem de 150 a 240 mil
triângulos (o modelo sozinho com o traje; conferir o peso numa luta ao registrar).

Receitas em `forge/gear/a3/` (as celestes servem em qualquer um dos três). `node forge/gear/a3/build.mjs` refaz a proposta;
`ALL=1 node forge/gear/a3/build.mjs` gera todas para os três; `ONLY=peixes node forge/gear/a3/build.mjs thomas` gera uma;
`node forge/gear/a3/build.mjs andromeda` refaz a da Adella.

Ver no jogo: `lab.html?items=mikhail:idle:0:15:rubra:umbra&down=0`. Folhas de frente, lado e costas: `node tools/a3-trajes.mjs <pasta>`;
fotos da tela de equipamento: `node tools/a3-trajes.mjs art`; ícones: `node tools/a3-icones.mjs folha.png`.

## Para registrar (no trecho do capítulo)
- `src/combat/gear.js`: um item `kind: 'outfit'`, `wear` igual à chave; pôr o id só na lista de quem veste.
- `src/ui/icons.js`: somar `src/ui/items/armaduras.js` ao `ART` e dar `icon: '<chave>'` ao item.
- `docs/EQUIPMENT.md`: a linha de cada traje.
