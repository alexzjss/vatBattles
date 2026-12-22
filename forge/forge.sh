#!/bin/bash
# npm run forge -- shinkai omega      recipe -> sewn cloth -> drawn folds -> fighters/<id>/model.glb
# PY: Python with bpy, pymeshlab, scipy, pillow (Linux also needs libopengl0). ART: folder with the character sheets named in <id>.trace.json
cd "$(dirname "$0")/.." && PY=${PY:-python3}
for id in "$@"; do node forge/cut.mjs "$id" && "$PY" forge/sew.py "$id" && "$PY" forge/trace.py "$id" && node forge/pack.mjs "$id" || exit 1; done
