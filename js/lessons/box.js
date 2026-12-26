// Level 3: the masu box. The last steps leave the table, so its faces are placed in space by their fold angles.
import { across, upright } from '../fold/geom.js';
import { R } from './bases.js';

const h = R / 2, a = h / 2, near = (x, y) => Math.abs(x - y) < 1e-4;

/** Fold angles for one end of the box. up: the end stands. over: its flap is folded inside. */
const end = (s, over) => ([x, y], [dx]) => {
  const X = Math.abs(x), Y = y * s, level = Math.abs(dx) > 0.999, plumb = Math.abs(dx) < 0.001; if (Y < a - 1e-4) return undefined;
  if (level && near(Y, a)) return X < h ? 90 : -90;
  if (level && near(Y, h)) return !over ? 0 : X < a ? 180 : -180;
  if (level && near(Y, 3 * a)) return over ? -90 : 0;
  if (plumb && near(X, a)) return 180;
  if (!level && !plumb && Y < h && X < h) return -180;
  return undefined;
};
/** Which layer each face is, from the outside in; the sign says whether the front of the paper looks inwards. */
const stack = (over) => ([x, y]) => {
  const X = Math.abs(x), Y = Math.abs(y), done = over[y > 0 ? 1 : 0];
  if (X > h) return Y > a && done !== undefined ? -3 : -1;
  if (Y < a || done === undefined) return 0;
  if (Y < h) return X < a ? 0 : Y < X ? 2 : -1;
  if (X > a) return done ? 4 : -1;
  return !done ? 0 : Y < 3 * a ? -5 : -2;
};
const endCuts = (s) => [
  { line: across(s * a), where: ([, y]) => y * s > 0 || Math.abs(y) < h }, { line: across(s * h), where: ([x, y]) => y * s > 0 && Math.abs(x) < h }, { line: across(3 * s * a), where: ([, y]) => y * s > h },
  { line: upright(a), where: ([, y]) => y * s > a }, { line: upright(-a), where: ([, y]) => y * s > a },
  { line: [[0, 0], [1, s]], where: ([x, y]) => y * s > a && y * s < h && x > a && x < h }, { line: [[0, 0], [-1, s]], where: ([x, y]) => y * s > a && y * s < h && x < -a && x > -h },
];

export const box = {
  id: 'box', name: 'Masu box', level: 3, minutes: 10, sheet: { outline: [[0, -R], [R, 0], [0, R], [-R, 0]] }, up: 'white', colour: '#c9803a', paper: 'One square. For a lid, use a square 5 mm larger',
  intro: 'In Japan a masu was a wooden box for measuring rice. This is your first model that ends up solid instead of flat. Sharp creases at the start make the walls stand up almost by themselves.',
  build(p) {
    p.step({ title: 'Crease both diagonals', text: 'White side up. Fold the paper corner to corner both ways and open it. The creases cross in the middle.' }, () => p.crease(across(0), { move: [0, 1] }).crease(upright(0), { move: [1, 0] }));
    p.step({ title: 'Four corners to the middle', text: 'Fold all four corners in so that their points meet in the middle. Folders call this a blintz fold.' }, () => p.together(() => {
      p.valley(upright(h), { move: [1.2, 0] }); p.valley(upright(-h), { move: [-1.2, 0] }); p.valley(across(h), { move: [0, 1.2] }); p.valley(across(-h), { move: [0, -1.2] });
    }));
    p.step({ title: 'Top and bottom to the middle', text: 'Fold the top edge and the bottom edge to the middle line. Press hard and open them again.' }, () => p.crease(across(a), { move: [0.05, 0.6] }).crease(across(-a), { move: [0.05, -0.6] }));
    p.step({ title: 'Sides to the middle', text: 'Fold the left and right edges to the middle line. Press hard and open them again. These creases are the edges of the box floor.' }, () => p.crease(upright(a), { move: [0.6, 0.05] }).crease(upright(-a), { move: [-0.6, 0.05] }));
    p.step({ title: 'Open the top and bottom corners', text: 'Open out the top corner and the bottom corner. Leave the left and right corners folded in.' }, () => p.together(() => {
      p.valley(across(h), { move: [0.02, 0.3], layers: 1 }); p.valley(across(-h), { move: [0.02, -0.3], layers: 1 });
    }));
    p.step({ title: 'Raise the two sides', text: 'Stand the left and right sides straight up along the creases. They are the first two walls.', view: 'box' }, () => p.raise({
      cuts: [{ line: upright(a) }, { line: upright(-a) }, { line: upright(3 * a) }, { line: upright(-3 * a) }], root: [0.01, 0.02], stack: stack([]),
      angle: ([x], [dx]) => (Math.abs(dx) > 0.001 ? undefined : near(Math.abs(x), a) ? 90 : near(Math.abs(x), 3 * a) ? -90 : undefined),
      lines: [a, -a].map((x) => ({ seg: [[x, -3 * a], [x, 3 * a]], type: 'valley' })), arrows: [{ from: [h, 0], to: [a, 0], type: 'valley' }, { from: [-h, 0], to: [-a, 0], type: 'valley' }],
    }));
    p.step({ title: 'Raise the far end', text: 'Lift the far end. Push the two corners inwards with your fingers, so that they fold flat against the new wall.', view: 'box', tip: 'Let the paper follow the slanted creases in the corners. If they are weak, pinch them first.' }, () => p.raise({ cuts: endCuts(1), root: [0.01, 0.02], stack: stack([undefined, false]), angle: end(1, false) }));
    p.step({ title: 'Fold the flap over', text: 'Fold the long flap over the wall and down inside the box. Its point goes to the middle of the floor.', view: 'box' }, () => p.raise({ root: [0.01, 0.02], stack: stack([undefined, true]), angle: end(1, true) }));
    p.step({ title: 'Raise the near end', text: 'Do the same with the end nearest to you. Lift it and push the corners in.', view: 'box' }, () => p.raise({ cuts: endCuts(-1), root: [0.01, 0.02], stack: stack([false, true]), angle: end(-1, false) }));
    p.step({ title: 'Lock the box', text: 'Fold the last flap over the wall and press its point into the middle. All four points meet and hold the box together.', view: 'box', final: true, tip: 'Fold a second box from slightly larger paper and you have a lid.' }, () => p.raise({ root: [0.01, 0.02], stack: stack([true, true]), angle: end(-1, true) }));
  },
};
