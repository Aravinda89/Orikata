// Levels 3 and 4: the bird base and what grows out of it.
import { ap, halve, lerp, mirror, ray, sub, turn } from '../fold/geom.js';
import { K1, K2, R, birdCreases, birdPetal, preliminary, preliminaryCreases } from './bases.js';

const diamond = { m: turn(45) }, C = [0, -R], O = [0, 0];

/** The crease for a head: t is how far up the neck it lies, beak the direction the beak points in degrees. */
const headFold = (neck, t, beak) => {
  const R1 = mirror(neck), tip = ap(R1, C), base = neck[0], d = sub(tip, base), angle = Math.atan2(d[1], d[0]) * 180 / Math.PI;
  return [ray(lerp(base, tip, t), (angle + beak) / 2), { move: ap(R1, [-0.006, -1.36]) }];
};

/** Steps from a flat square to the bird base, the same for both birds. */
function birdBase(p) {
  p.step({ title: 'Crease the square', skill: 'crease', text: 'Start with the white side up. Fold one diagonal towards you and open it. Then fold the paper in half both ways, edge to edge and backwards, and open it each time.', tip: 'Folding backwards matters. It makes the creases bend the right way for the next step.' }, () => preliminaryCreases(p));
  p.step({ title: 'Collapse to a preliminary base', skill: 'preliminary', text: 'Bring the left and right corners down to the bottom corner. The top corner follows by itself. Press everything flat.', tip: 'The four loose corners must all be at the bottom. The closed corner is at the top.' }, () => preliminary(p));
  p.step({ title: 'Crease the front sides', text: 'Fold the two lower edges of the top layer in to the middle line. Open them again.' }, () => birdCreases(p));
  p.step({ title: 'Petal fold the front', skill: 'petal', text: 'Lift the bottom corner of the top layer and swing it up as far as it goes. The sides come in along the creases you just made. Press flat.', tip: 'Crease the line across the top of the two side creases first. The paper then lifts evenly.' }, () => birdPetal(p));
  p.step({ title: 'Turn it over', text: 'Turn the model over from side to side.' }, () => p.turnOver());
  p.step({ title: 'Crease this side too', text: 'Fold the two lower edges in to the middle and open them, exactly as before.' }, () => birdCreases(p));
  p.step({ title: 'Petal fold the back', skill: 'petal', text: 'Swing the bottom corner up on this side as well. This is the bird base. It has two wings at the top and two thin points at the bottom.' }, () => birdPetal(p));
}

const birdNeck = ray([0, -0.42], 208), craneNeck = ray([0, -0.47], 196);

export const flapping = {
  id: 'flapping', name: 'Flapping bird', level: 3, minutes: 12, sheet: diamond, up: 'white', colour: '#f2b01e', paper: 'One square, 15 cm or larger',
  intro: 'Pull its tail and it flaps its wings. On the way you learn the bird base, the most useful base in origami.',
  build(p) {
    birdBase(p);
    p.step({ title: 'Raise the neck', skill: 'inside', text: 'Take the thin point on the left. Open its layers a little, push it up between them and press flat. This is an inside reverse fold.', tip: 'Fold the point to the front and to the back first. The crease is then easy to turn inside out.' }, () => p.reverse(birdNeck, { move: [-0.04, -1.2] }));
    p.step({ title: 'Raise the tail', skill: 'inside', text: 'Do the same with the point on the right, but set it lower.' }, () => p.reverse(ray([0, -0.6], -22), { move: [0.04, -1.2] }));
    p.step({ title: 'Fold the head', skill: 'inside', text: 'Reverse fold the tip of the neck downwards to make the beak.' }, () => p.reverse(...headFold(birdNeck, 0.7, 222)));
    p.step({ title: 'Lower the wings', text: 'Fold the front wing down towards you and the back wing down behind.', final: true, view: 'stand', tip: 'Hold the chest below the neck and pull the tail gently in and out. The wings flap.' }, () => p.tilt([
      { line: ray([0, -0.25], 0), move: [0, 0.4], layers: 1, angle: 74 }, { line: ray([0, -0.25], 0), move: [0, 0.4], layers: 1, from: 'bottom', angle: -74 },
    ]));
  },
};

const narrow = (p) => p.together(() => {
  p.valley(halve(C, O, K1), { move: [-0.33, -0.5], layers: 2 }); p.valley(halve(C, O, K2), { move: [0.33, -0.5], layers: 2 });
});

export const crane = {
  id: 'crane', name: 'Crane', level: 4, minutes: 20, sheet: diamond, up: 'white', colour: '#d8352f', paper: 'One square, 15 cm. Thin paper is easier',
  intro: 'The most famous origami model of all. In Japan, people fold a thousand cranes to make a wish. Every fold in it is one you have already practised.',
  build(p) {
    birdBase(p);
    p.step({ title: 'Make the front thin', text: 'Fold the two lower edges in to the middle line once more. These thin points become the neck and the tail.', tip: 'Leave a gap as wide as a hair at the middle. The next reverse folds need the room.' }, () => narrow(p));
    p.step({ title: 'Turn it over', text: 'Turn the model over from side to side.' }, () => p.turnOver());
    p.step({ title: 'Make the back thin', text: 'Fold the two lower edges in to the middle line on this side too.' }, () => narrow(p));
    p.step({ title: 'Raise the neck', skill: 'inside', text: 'Inside reverse fold the left point. Swing it up between its layers until it leans outwards a little, then press flat.' }, () => p.reverse(craneNeck, { move: [-0.02, -1.2] }));
    p.step({ title: 'Raise the tail', skill: 'inside', text: 'Inside reverse fold the right point in the same way.' }, () => p.reverse(ray([0, -0.47], -16), { move: [0.02, -1.2] }));
    p.step({ title: 'Fold the head', skill: 'inside', text: 'Reverse fold the tip of one point down to make the head and beak.' }, () => p.reverse(...headFold(craneNeck, 0.74, 212)));
    p.step({ title: 'Lower the wings', text: 'Fold both wings down. Hold them near the body and pull gently apart, so that the back opens and becomes round.', final: true, view: 'stand' }, () => p.tilt([
      { line: ray([0, -0.2], 0), move: [0, 0.4], layers: 1, angle: 72 }, { line: ray([0, -0.2], 0), move: [0, 0.4], layers: 1, from: 'bottom', angle: -72 },
    ]));
  },
};
