# How to make a fighter

1. Copy the closest recipe in `forge/fighters/` and pick a body mould from `forge/kit/tailor.js`:
   - `YOUNG` (Mikhail, Shinkai, Thomas): trained teenager, about 7 heads tall, slim waist and arms.
   - `ADULT` (Cronos, Omega, White Thunder): grown fighter, about 7.5 heads tall, broad shoulders and chest.
   Override only what makes the character different. `lift` sets leg length, `scale` sets height.
2. Hair is one mass, never a pile of thin strands: `mane` (big wedges in rows, all flowing one way) and `forelock` (tufts that arch forward clear of the forehead and drop in a point). Leave the brow bare by skipping `forelock`. `halo` makes a round crown of short hooked flames with the same jagged outline from every side (Mikhail). `lay` makes hair that lies on the skull: use it alone for cropped or slicked-back hair, or for the sides and nape under a `mane` crown. `lower(b, k)` brings down only how high the points reach.
   The three heroes use clean locks instead, few and large, each shaded as one shape: `shell` (the mass under them), `flames` (rows of thick curved locks; `rise`, `dir`, `curl` and `fan` say where they point) and `drape` (the fringe, one entry per lock). Shinkai's short crop is placed point by point in his own recipe (`spike` in `fighters/shinkai.js`), keeping `shell` and `drape`. They call `lock` with `clean: 1`, which sets `aFold.w` so that `cel.js` draws one tone, one highlight and two strand lines per lock.
   Skin-tight suits: `printer` in `kit/suit.js` prints stripes on the body mesh; with `ends: 1` the mark tapers at both ends (scars). Skirts and capes: `legScale` in the recipe keeps them off thick boots.
3. `npm run forge -- <id>`, then `node forge/measure.mjs` and compare with the table.

| Measure (share of height) | YOUNG | ADULT |
|---|---|---|
| Heads tall | 6.9-7.1 | 7.3-7.5 |
| Arm span | 1.04-1.05 | 1.05-1.09 |
| Shoulder joints | .23 | .26-.28 |
| Waist width | .15 | .15-.16 |
| Crotch height | .50-.51 | .45-.46 (thick thighs touch below the joint) |

**Muscle.** `kit/muscle.js` adds the same anatomical bumps to everybody; `build` in the recipe scales them (YOUNG 1.12, ADULT 1.15).

**Arms.** The upper arm is longer than the forearm (`elbow` in `shaper.arm`), `elbows()` keeps the bend short, and the profile peaks just below the elbow. Sleeves must end clear of the elbow or cover it completely. In the game `uElb` in `cel.js` pushes the elbow bone out when the arm bends.

**Clothes.** Tight cloth: `mat: 16`, a thin push, and the muscles are drawn through it. Loose cloth: `sim.soft: (x, y, z) => 0..1` says how free each spot is (0 = tailored to the body, 1 = hangs and swings). Keep shoulders, waist and belt near 0 and hems, sleeves and shirt tails high. `kit/cage.mjs` turns it into a coarse net of points that `src/characters/soft.js` moves in the game.

**The heroes' coat.** `hunter()` in `kit/hunter.js` dresses Mikhail, Shinkai and Thomas in black leather (coat, vest, trousers, boots; no gloves). The coat is cut on a tailor's form (`ring()`, `SR`), not on the muscles. Collars, lapels, cuffs and the shoulder cape are thick sheets built from a grid (`sheet()`). Seams, stitches, creases, pockets and worn edges are painted by `kit/leather.js` into `folds.webp`, so these three have no `trace.json`. The style is one object: sleeve, hem, front opening, collar, lapel, boot, cape and skirt. `blacks(tint, k, lift)` gives the leather its faint hue. What sets the three apart: `mould` (chest, waist, hip and depth of the form), `pad`, `limb` and `loose` for the build; `shirt`, `sash`, `belt`, `piping` and `crest` for the outfit; `skirt.rag` for a torn hem; `C.lining` for the inside of the lapels and tails. Fighters without a `mould` keep the plain coat. Skirts set `skirt: 1`, which keeps the cloth outside the legs (`outside()` in `src/characters/cloth.js`).

Look: flat colour, a cut shadow with one deeper tone inside, thin outline, few folds, hard shine on hair and skin (`src/render/cel.js`).

**Small pieces.** `dress(b, A)` in `kit/dress.js` gives straps, belts, pouches, bracers, shin ties, knee plates, spaulders, pendants, badges, beads and hanging tails that fit any body. Each recipe picks its own pieces and colours; `D.hang(...)` adds moving cloth.
