// Level 4: the lily, from the frog base. Four squash folds, then four petal folds.
import { across, ray, turn, upright } from '../fold/geom.js';
import { R, preliminary, preliminaryCreases } from './bases.js';

const O = [0, 0], C = [0, -R], M = R / 2, P = [-0.29289322, -M], P2 = [-P[0], -M];
const squashRight = (p) => p.squash({ from: O, hinge: C, edge: [M, -M] }), squashLeft = (p) => p.squash({ from: O, hinge: C, edge: [-M, -M] });
const petal = (p) => p.petal({ tip: [0, -1], k1: P, k2: P2, foot: C });
export const over = (p) => p.turnOver('upright', 0);
/** Turn the top layers on the left over to the right, like pages. at: a point that tells which layers. */
export const page = (p, n, at = [-0.06, -0.3]) => p.valley(upright(0), { move: at, layers: n });
/** Steps from a flat square to the frog base. */
export function frogBase(p) {
  p.step({ title: 'Crease the square', skill: 'crease', text: 'White side up. Fold one diagonal towards you and open it. Fold the paper in half both ways backwards and open it each time.' }, () => preliminaryCreases(p));
  p.step({ title: 'Collapse to a preliminary base', skill: 'preliminary', text: 'Bring the side corners down to the bottom corner. The top corner follows. The four loose corners are now at the bottom.' }, () => preliminary(p));
  p.step({ title: 'Squash the first flap', skill: 'squash', text: 'Lift the flap on the right until it stands straight up. Open it with a finger and press it flat, so that its edge lies exactly on the middle line.', tip: 'Look into the flap as you press. Both sides must be the same width.' }, () => squashRight(p));
  p.step({ title: 'Squash the back flap', text: 'Turn the model over and squash the flap on the right in the same way.' }, () => { over(p); squashRight(p); });
  p.step({ title: 'Squash the third flap', text: 'Turn the left half of the top layer over to the right, like a page. A new flap appears on the left. Squash it.' }, () => { page(p, 2); squashLeft(p); });
  p.step({ title: 'Squash the last flap', text: 'Turn the model over. Turn one page and squash the last flap. All four sides now look the same.' }, () => { over(p); page(p, 2); squashLeft(p); });
  p.step({ title: 'Petal fold the first side', skill: 'petal', text: 'The top layer has a straight edge near the bottom. Lift the middle of this edge up while the two sides come to the middle line.', tip: 'Fold the two lower edges to the middle first and open them. These creases guide the petal fold.' }, () => petal(p));
  p.step({ title: 'Petal fold the other sides', text: 'Turn the model over and petal fold. Then turn two pages, petal fold, turn over, turn two pages and petal fold the last side. This is the frog base.' }, () => {
    over(p); petal(p); page(p, 4); petal(p); over(p); page(p, 4); petal(p);
  });
}
/** Turn one page on the front and one on the back: from the sides with small flaps to the smooth sides, or the other way. */
export const turnPages = (p) => { page(p, 2); over(p); page(p, 2); };
/** Fold the edges next to the closed point to the middle. */
const narrow = (p) => p.together(() => { p.valley(ray(O, -101.25), { move: [-0.27, -0.72], layers: 2 }); p.valley(ray(O, -78.75), { move: [0.27, -0.72], layers: 2 }); });

export const lily = {
  id: 'lily', name: 'Lily', level: 4, minutes: 25, sheet: { m: turn(45) }, up: 'white', colour: '#e58fc4', paper: 'One square, 15 cm or larger, coloured on one side',
  intro: 'The frog base has four identical sides, so you do each fold four times. It is good practice for working evenly and for turning layers like the pages of a book.',
  build(p) {
    frogBase(p);
    p.step({ title: 'Show the smooth sides', text: 'Turn one page on the front and one on the back. The small flaps are now hidden inside and the outside is smooth.' }, () => turnPages(p));
    p.step({ title: 'Make the stem thin', text: 'Fold the two edges next to the closed point in to the middle line.' }, () => narrow(p));
    p.step({ title: 'Thin the other three sides', text: 'Do the same on the back. Then turn the pages and thin the last two sides.' }, () => {
      over(p); narrow(p); page(p, 6, [-0.03, -0.3]); narrow(p); over(p); page(p, 6, [-0.03, -0.3]); narrow(p);
    });
    p.step({ title: 'Stand it up', text: 'Turn the model round so that the four loose points are at the top.' }, () => p.spin(180));
    p.step({ title: 'Pull out the side petals', skill: 'inside', text: 'Four petals stand at the top, one inside the other. Pull the left and right ones out and down.' }, () => {
      p.reverse(ray([0, -0.5], 35), { move: [0.012, -0.2], skip: 2, layers: 4 }); p.reverse(ray([0, -0.5], 145), { move: [-0.012, -0.2], skip: 2, layers: 4 });
    });
    p.step({ title: 'Fold down the front and back petals', text: 'Bend the last two petals outwards. Roll all four round a pencil so that the tips curl.', final: true, view: 'stand', tip: 'Push a thin stick or a pipe cleaner into the point below to make a stem.' }, () => p.tilt([
      { line: across(-0.5), move: [0.012, -0.2], layers: 1, angle: 112 }, { line: across(-0.5), move: [0.012, -0.2], layers: 1, from: 'bottom', angle: -112 },
    ]));
  },
};
