# Teste na Godot

Pergunta do teste: **com o mesmo visual e o mesmo trajeto, a Godot roda bem melhor que o Three.js nos computadores de vocês?**
O jogo não muda: tudo o que é do teste fica nesta pasta.

## O que entra

Um retrato do mundo aberto perto do Cemitério Dourado (terreno, construções, árvores, capim, céu, sombras) e o Mikhail com roupas e armas,
tirados do jogo rodando, num trajeto de 15 s: parado, andando, correndo e um golpe.

## Como rodar (no seu computador, com placa de vídeo)

**Godot:** baixar a [Godot 4.8](https://godotengine.org/download) (não precisa instalar), abrir, `Importar` → `godot/project.godot`, e apertar `F5`.
Ao fim da primeira volta o resultado fica em `godot/resultado-godot.txt`. Esc sai, F1 esconde o medidor, espaço pausa.

**Jogo atual:** `npm install`, `npm run dev`, abrir `http://localhost:5173/godot/bench.html` no Chrome e apertar F11 antes de o trajeto começar.
Ao fim da volta ele baixa `resultado-threejs.txt`.

O navegador trava os quadros no ritmo do monitor e a Godot do teste não. Para comparar a folga de cada um, abrir o Chrome com
`--disable-frame-rate-limit --disable-gpu-vsync` (com o Chrome fechado antes).

## Critério (combinado antes)

Migrar só se as três coisas acontecerem: o Three.js não chegar a uns 60 quadros por segundo mesmo otimizado; a Godot chegar, ou acabar com as travadas; e o visual for aprovado lado a lado.

## Diferenças conhecidas (o que a Godot ainda não faz)

- Brilho (bloom), sombra do herói sobre ele mesmo, sombra de contato nas dobras do corpo e desfoque do fundo.
- Balanço das partes moles do corpo; a roupa que balança foi gravada a 15 quadros por segundo.
- Partículas, fumaça, pássaros e brilhos (escondidos nos dois lados).
- Carregamento em pedaços: o retrato é carregado inteiro de uma vez.
- O trajeto e as animações são gravados; não há controle nem combate.

## Refazer o retrato

```bash
npx vite --port 5199 --strictPort &
```
```bash
sh godot/tools/build.sh
```

`export.mjs` grava do jogo, `shaders.py` traduz os sombreadores e `pack.py` empacota (`godot/data`).
