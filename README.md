# Orikata

An origami tutorial for the browser, from first folds to the crane, the lily and the Miura fold.

The paper on the screen is a real 3D sheet. It folds step by step, and you can turn it, slow it down, move through a step with a slider and play it again.

| Level | Models |
| --- | --- |
| 1. First folds | Dog face, cat face, corner bookmark, heart, drinking cup, paper plane |
| 2. Layers | House, cicada, shirt, samurai helmet, swan, jumping frog |
| 3. Bases | Pinwheel, paper boat, masu box, flapping bird |
| 4. Mastery | Crane, lily, classic frog, Miura fold |

The **fold school** has ten short lessons, one for each technique: valley, mountain, guide crease, pleat, inside reverse, outside reverse, preliminary base, waterbomb base, squash and petal. The models link to them.

## Start it

You need [Node.js](https://nodejs.org). The page itself has no build step.

```
npm run serve
```

Then open <http://localhost:8100>. To put it online, copy `index.html`, `css`, `js` and `vendor` to any static web host. Everything works offline except the two web fonts, which fall back to system fonts.

## In a lesson

- **Next step / Back**, or the right and left arrow keys
- **Slider** to move through the fold, space bar to play and pause
- **Slow**, **Repeat** and **Read aloud**, for when both hands are on the paper
- **Creases on the open paper** shows the crease pattern up to this step
- Drag the paper to turn it

Progress and paper colours are saved in the browser. Nothing is sent anywhere.

## Check it

```
npm install
npx playwright install chromium
npm run folds
npm run check
```

`folds` folds every model and looks for tears, paper that passes through paper, and lost paper. `check` clicks through every step of every lesson on a desktop and a phone screen. Both save pictures to `tools/out`.

## Licence and credits

Orikata is free to use under the MIT licence, see `LICENSE`.

The models are traditional or widely shared, and no designer is known for them, except the Miura fold, which was designed by Koryo Miura. 3D drawing by [three.js](https://threejs.org) (MIT licence, see `vendor/LICENSE-three.txt`).
