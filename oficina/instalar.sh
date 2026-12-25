#!/bin/bash
# Prepares a clean machine or cloud container for the workshop. Safe to run again.
set -e
cd "$(dirname "$0")/.."
[ -d node_modules/vite ] || npm ci
# playwright: the cloud images bring it; elsewhere it is installed globally with its chromium
node -e "require('module').createRequire('$PWD/x').resolve('playwright')" 2>/dev/null || { npm i -g playwright && npx -y playwright install chromium; }
# the forge (only needed to build models): Blender as a python module. bpy wheels exist for Python 3.11 and 3.13
VENV="${VENV_FORJA:-$PWD/.venv-forja}"
[ -x /root/.venv-forja/bin/python ] && VENV=/root/.venv-forja
if ! "$VENV/bin/python" -c "import bpy, pymeshlab, scipy, PIL" 2>/dev/null; then
  python3 -m venv "$VENV" && "$VENV/bin/pip" install -q bpy pymeshlab scipy pillow
fi
if [ "$(uname)" = Linux ] && ! ldconfig -p | grep -q libOpenGL.so.0; then
  (apt-get install -y libopengl0 || (apt-get update && apt-get install -y libopengl0)) >/dev/null
fi
echo "oficina pronta"
