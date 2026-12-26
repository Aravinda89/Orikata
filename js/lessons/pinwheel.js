// Level 3: the pinwheel. Four corners are pulled out of a cupboard fold, two at a time.
import { across, ray, upright } from '../fold/geom.js';

const h = 0.5, P = [h, h], Q = [h, -h], flip = (poly) => poly.map(([x, y]) => [-x, y]), down = (poly) => poly.map(([x, y]) => [x, -y]);
const ear = [P, [1, 0], [1, 1]], lid = [P, [1, 1], [-1, 1], [-h, h]];
/** The layers with the top corners pulled out, and with all four corners pulled out. */
const door = [P, [1, 0], [1, -1], [h, -1]], TOP = [[[-h, h], P, [h, -1], [-h, -1]], door, flip(door), ear, flip(ear), lid];
const side = [P, [1, 0], Q], ALL = [[[-h, h], P, Q, [-h, -h]], side, flip(side), ear, flip(ear), lid, down(ear), down(flip(ear)), down(lid)];

export const pinwheel = {
  id: 'pinwheel', name: 'Pinwheel', level: 3, minutes: 8, up: 'white', colour: '#e0508c', paper: 'One square. You also need a pin and a stick or a pencil with a rubber end',
  intro: 'It really turns in the wind. The new idea here is to pull a hidden corner out of its layers and press it flat.',
  build(p) {
    p.step({ title: 'Crease the middle both ways', skill: 'crease', text: 'White side up. Fold the paper in half from side to side and open it. Then fold it in half from top to bottom and open it.' }, () => p.crease(upright(0), { move: [0.9, 0] }).crease(across(0), { move: [0, 0.9] }));
    p.step({ title: 'Crease both diagonals', text: 'Fold corner to corner both ways and open the paper each time.', tip: 'These creases show the corners which way to go later.' }, () => p.crease(ray([0, 0], 45), { move: [-0.9, 0.8] }).crease(ray([0, 0], 135), { move: [0.9, 0.8] }));
    p.step({ title: 'Top and bottom to the middle', text: 'Fold the top and bottom edges to the middle crease. Press hard and open them again.' }, () => p.crease(across(h), { move: [0, 0.9] }).crease(across(-h), { move: [0, -0.9] }));
    p.step({ title: 'Sides to the middle', text: 'Fold the left and right edges to the middle crease. Leave them folded, like the doors of a cupboard.' }, () => p.together(() => { p.valley(upright(h), { move: [0.9, 0] }); p.valley(upright(-h), { move: [-0.9, 0] }); }));
    p.step({ title: 'Pull out the top corners', text: 'Two corners meet at the top of the doors. Pull both out to the sides. The top edge comes down to the middle. Press flat. It looks like the roof of a house.' }, () => p.refold(TOP, { lines: [{ seg: [[-h, h], P] }], arrows: [{ from: [0.04, 0.96], to: [0.97, 0.04], type: 'open' }, { from: [-0.04, 0.96], to: [-0.97, 0.04], type: 'open' }] }));
    p.step({ title: 'Pull out the bottom corners', text: 'Do the same at the bottom. Now four points lie on the middle line, two on each side.' }, () => p.refold(ALL, { lines: [{ seg: [[-h, -h], Q] }], arrows: [{ from: [0.04, -0.96], to: [0.97, -0.04], type: 'open' }, { from: [-0.04, -0.96], to: [-0.97, -0.04], type: 'open' }] }));
    p.step({ title: 'Turn two points', text: 'Fold the upper point on the left straight up. Fold the lower point on the right straight down. All four points now follow each other round.', final: true, tip: 'Push a pin through the middle into a stick. Leave it a little loose and blow.' }, () => p.together(() => {
      p.valley(ray([0, 0], 135), { move: [-0.8, 0.08], layers: 2 }); p.valley(ray([0, 0], -45), { move: [0.8, -0.08], layers: 2 });
    }));
  },
};
