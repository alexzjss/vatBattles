#!/bin/sh
# retrato do jogo -> sombreadores da Godot -> pacote (precisa do vite na porta 5199)
set -e
cd "$(dirname "$0")/../.."
node tools/play.mjs godot/tools/export.mjs
python3 -I godot/tools/shaders.py
python3 -I godot/tools/pack.py
