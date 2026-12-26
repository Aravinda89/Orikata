# Orikata

Origami tutorial. Plain JavaScript modules and three.js 0.160, no build step. The page needs a web server: `npm run serve` (port 8100).

## Files

- `js/fold/geom.js`: points, mirrors and fold lines (`bring`, `halve`, `ray`, `across`, `upright`)
- `js/fold/sheet.js`: class `Folding`. The paper is a stack of flat faces, bottom to top. Folds mirror faces and reorder the stack. `refold` goes from one flat shape to another (pinwheel), `pocket` and `launch` turn stiff parts exactly (boat)
- `js/fold/space.js`, `js/fold/motion.js`: how faces move in 3D between two flat states
- `js/lessons/*.js`: the models. A lesson is data plus `build(p)`, which calls `p.step(info, make)` once per step
- `js/stage.js`: draws any moment of any step. `js/app.js`: home, lessons, player, saved progress
- `tools/sheet.mjs` (`npm run folds`), `tools/check.mjs` (`npm run check`)

## Rules

- Never fake a fold. Write it with the operations in `sheet.js` and let `npm run folds` prove it. A `BAD` line means that real paper could not do it, or that the paper stretches on the way
- The words of a step must match what moves: side, direction, number of layers, coloured or white side up
- Paper is about 2 units wide. `x` is right, `y` is away from you, `z` is up. The corner-up sheet is turned with `turn(45)`
- `GAP` in `space.js` is the paper thickness. Stack order is drawn as an offset along each face's own front
- Reverse folds bend the paper a little on the way, as real paper does, so their stretch limit is higher (see `sheet.mjs`). All other folds stay within 2%
- An inside reverse fold can only turn a point towards its open edge, and the open edge changes sides with each fold
- `start` remembers the joints for the next move, so never change a face's `m` in place after it
- The home page folds the models one by one after it has appeared. Keep all of them together under a second in Node
- Slow movements are solved when first needed and kept on the move. `Stage.warm` does this ahead of time

## Add a model

1. Write it in `js/lessons/`, then add it to `js/lessons/index.js`
2. `node tools/sheet.mjs <id>` until it says `ok`, and look at `tools/out/<id>.svg`
3. `node tools/check.mjs --sheets=<id>` and look at `tools/out/sheet_<id>.png`: every step at five moments
4. `npm run check`. The test expects 20 models, so change that number, and the number in the text on the home page

## Page

- One flat colour for each level, set in `css/style.css` and in `FIELD` in `js/app.js`
- Short sentences and common words: many readers fold while they read
- Touch targets are at least 44 px. The page must work at 320 px wide, on a phone on its side, in dark mode and with reduced motion
