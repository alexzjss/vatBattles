# Generated bodies: from one drawing to a fighter

All tools are free and run locally (CPU is enough, no art leaves the machine). `GEN` is a work folder outside the repository that holds the models and the intermediate files.

1. **Neutral pose** `canon.py`: StdGEN (Apache 2.0) redraws the fighting-pose drawing in a neutral pose. About 2.5 min each; try 3 seeds and keep the best sleeves and belt.
2. **Simplify** (`mikhail/simp.py`, `mikhail/legs.py`): flat colours, big shapes, a clear gap between the legs, back view painted by hand. The mesh repeats whatever the drawing says, so fix the drawing first.
3. **Volume** `run_hy.py` + `dec.py`: Hunyuan3D-2mv turbo, front + back drawing. About 2.5 min.
4. **Fit** `bind.py <mesh> <prefix>`: smooths, reduces, removes head and bare arms, moves the body to the game's rest pose, skins it, paints flat regions and thin crease lines. About 10 s. Per fighter: `<prefix>.cfg.json` (joints in drawing pixels, girth per bone, triangle budget) and `<prefix>_paint.py` (regions and colours).
5. **Head** `node forge/cut.mjs <id>` (run before step 4): head, face, hair (`mane` + `curtain`) and bare arms are sculpted by the recipe.
6. **Join** `node forge/join.mjs <id> <prefix path>` writes `fighters/<id>/model.glb`.

## Style rules (measured on the reference games)
- Hair is one mass with a jagged edge: short wide wedges, thin strand lines, no shine.
- One quiet shadow tone, muted colours, thin outline, a few thin crease lines at knees and elbows.
- Waist 14-19% of the height, shoulders wide, trousers and sleeves full.

## Licence
Hunyuan3D's community licence does not cover the EU, the UK and South Korea. Settle this before publishing its output worldwide; TripoSG (MIT) is a candidate replacement for step 3, not yet tried here.
