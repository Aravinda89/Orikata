// Level 4: the classic frog. It grows out of the same base as the lily; each leg is three inside reverse folds.
import { ap, ID, mirror, mul, ray, turn } from '../fold/geom.js';
import { R } from './bases.js';
import { frogBase, over, page, turnPages } from './lily.js';

const C = [0, -R];
/** Fold the edges next to the loose points to the middle, on the side that is up. */
const thin = (p) => p.together(() => { p.valley(ray(C, 90 + 11.25), { move: [-0.2, -0.75], layers: 2 }); p.valley(ray(C, 90 - 11.25), { move: [0.2, -0.75], layers: 2 }); });

/** The joints of a leg. path: how far down the leg each fold lies, and where the leg points after it, in degrees for the right side. */
const leg = (side, path) => {
  let M = ID, dir = -90;
  return path.map(([d, to]) => { const next = side > 0 ? to : 180 - to, spot = ap(M, [0, d]), line = ray(spot, (dir + next) / 2), move = ap(M, [side * 0.004, -R + 0.05]); M = mul(mirror(line), M); dir = next; return { line, move }; });
};
// An inside reverse fold can only turn a leg towards its open edge, and the open edge changes sides with every fold.
const FRONT = [[-0.74, 56], [-1.08, -12], [-1.27, 52]], BACK = [[-0.76, -24], [-1.03, -116], [-1.24, -42]];
const both = (p, path, k, o) => [-1, 1].forEach((side) => { const { line, move } = leg(side, path)[k]; p.reverse(line, { move, ...o }); });

export const toad = {
  id: 'toad', name: 'Classic frog', level: 4, minutes: 30, sheet: { m: turn(45) }, up: 'white', colour: '#4f8f2a', paper: 'One square, 20 cm or larger. Thin paper helps a lot',
  intro: 'This frog has four real legs, and you can blow it up like a balloon. It starts exactly like the lily. After that come twelve reverse folds, three for each leg.',
  build(p) {
    frogBase(p);
    p.step({ title: 'Show the smooth sides', text: 'Turn one page on the front and one on the back.' }, () => turnPages(p));
    p.step({ title: 'Make the points thin', text: 'Fold the two edges next to the loose points in to the middle line. Do this on the front and on the back.' }, () => { thin(p); over(p); thin(p); });
    p.step({ title: 'Thin the other two', text: 'Turn two pages on the front, so that the next smooth side lies on top, and thin it too. Turn the model over and do the last side.' }, () => { page(p, 4); thin(p); over(p); page(p, 4); thin(p); });
    p.step({ title: 'Show the small flaps', text: 'Turn one page on the front and one on the back. Two thin points now lie on the left and two on the right. These are the legs.' }, () => turnPages(p));
    p.step({ title: 'Raise the front legs', skill: 'inside', text: 'Inside reverse fold the two points that lie on top. Swing them up, so that they stick out on both sides of the head.' }, () => both(p, FRONT, 0, { layers: 8 }));
    p.step({ title: 'Spread the back legs', skill: 'inside', text: 'Inside reverse fold the two points that are left. Swing them out to the sides and a little down.' }, () => both(p, BACK, 0, {}));
    p.step({ title: 'Bend the front legs', text: 'Reverse fold each front leg once more, so that its end points out to the side.' }, () => both(p, FRONT, 1, {}));
    p.step({ title: 'Bend the back legs', text: 'Reverse fold each back leg, so that it points down and back to the body.' }, () => both(p, BACK, 1, {}));
    p.step({ title: 'Fold the feet', text: 'Make one last reverse fold near the tip of each leg, so that the feet point outwards.', final: true, tip: 'Bend the legs down a little and the frog stands. Then blow into the small hole between the back legs. The body fills with air and gets round.' }, () => { both(p, FRONT, 2, {}); both(p, BACK, 2, {}); });
  },
};
