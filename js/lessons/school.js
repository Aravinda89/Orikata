// Fold school: one short lesson for each fold and base that the models use.
import { across, ray, turn, upright } from '../fold/geom.js';
import { R, birdCreases, birdPetal, preliminary, preliminaryCreases } from './bases.js';

const diamond = { m: turn(45) }, square = {};
const half = (p) => p.valley(across(0), { move: [0, -1] });
const base = { sheet: diamond, up: 'white', school: true, level: 0 };

export const school = [
  {
    ...base, id: 'valley', name: 'Valley fold', short: 'Fold towards you', sheet: square, colour: '#e8703a',
    intro: 'The fold you already know. The paper comes towards you, and the crease lies at the bottom like a river in a valley. Diagrams show it as a dashed line.',
    build(p) { p.step({ title: 'Fold towards you', text: 'Lift the edge, line it up where it has to go, hold it there and only then press the crease. Press from the middle outwards.', final: true }, () => p.valley(across(0.1), { move: [0, 0.9] })); },
  },
  {
    ...base, id: 'mountain', name: 'Mountain fold', short: 'Fold away from you', sheet: square, colour: '#2c4a7c',
    intro: 'The opposite of a valley fold. The paper goes behind, and the crease points at you like a ridge. Diagrams show it as a line of dashes and dots.',
    build(p) { p.step({ title: 'Fold away from you', text: 'Bend the edge backwards, behind the model. If that is hard, turn the paper over and make a valley fold instead. The result is the same.', final: true }, () => p.mountain(across(0.1), { move: [0, 0.9] })); },
  },
  {
    ...base, id: 'crease', name: 'Guide crease', short: 'Fold and open again', sheet: square, colour: '#4f9a4a',
    intro: 'Many folds are made only to be opened again. The crease that stays behind shows where a later fold must go.',
    build(p) { p.step({ title: 'Fold, press, open', text: 'Fold edge to edge, press firmly and open the paper. A sharp guide crease makes every later step easier.', final: true }, () => p.crease(across(0), { move: [0, 0.9] }).crease(upright(0), { move: [0.9, 0] })); },
  },
  {
    ...base, id: 'pleat', name: 'Pleat', short: 'Over and back again', sheet: square, colour: '#8d5bb5',
    intro: 'Two folds side by side, one over and one back. A fan is made of pleats only.',
    build(p) {
      p.step({ title: 'Fold over', text: 'Make a valley fold.' }, () => p.valley(across(0.1), { move: [0, 0.9] }));
      p.step({ title: 'Fold back', text: 'Fold the same part back again, a little above the first crease. The paper now has a step in it.', final: true }, () => p.valley(across(-0.2), { move: [0, -0.6], layers: 1 }));
    },
  },
  {
    ...base, id: 'inside', name: 'Inside reverse fold', short: 'Push a point between its layers', colour: '#c8322f',
    intro: 'A point made of two layers changes direction by going in between them. Necks and tails are made this way.',
    build(p) {
      p.step({ title: 'Start with two layers', text: 'Any folded point will do. Here it is a square folded in half.' }, () => half(p));
      p.step({ title: 'Crease it first', text: 'Fold the point to the front, press, and open it again. Now the paper knows where to bend.' }, () => p.crease(ray([0.35, 0], 62), { move: [1.2, 0.05] }));
      p.step({ title: 'Push it inside', text: 'Open the two layers a little. Push the point down between them so that its folded edge turns inside out. Press flat.', final: true }, () => p.reverse(ray([0.35, 0], 62), { move: [1.2, 0.05] }));
    },
  },
  {
    ...base, id: 'outside', name: 'Outside reverse fold', short: 'Wrap a point round the outside', colour: '#d6293e',
    intro: 'The same change of direction, but the point goes round the outside of its own layers. It shows the other colour of the paper.',
    build(p) {
      p.step({ title: 'Start with two layers', text: 'Fold a square in half from corner to corner, with the folded edge at the top.' }, () => p.valley(across(0), { move: [0, 1] }));
      p.step({ title: 'Crease it first', text: 'Fold the point up, press, and open it again.' }, () => p.crease(ray([0.5, 0], 34), { move: [1.2, -0.05] }));
      p.step({ title: 'Wrap it round', text: 'Spread the two layers apart, turn the point inside out over them, and press flat.', final: true }, () => p.reverse(ray([0.5, 0], 34), { move: [1.2, -0.05], outside: true }));
    },
  },
  {
    ...base, id: 'preliminary', name: 'Preliminary base', short: 'A square with four flaps', colour: '#1f7a78',
    intro: 'The starting point of the crane, the lily and hundreds of other models. It is a small square with one closed corner and four loose ones.',
    build(p) {
      p.step({ title: 'Three creases', text: 'White side up: fold one diagonal towards you and open it. Fold in half both ways, edge to edge and backwards, and open.' }, () => preliminaryCreases(p));
      p.step({ title: 'Collapse', text: 'Bring the left and right corners to the bottom corner. The top corner follows.', final: true }, () => preliminary(p));
    },
  },
  {
    ...base, id: 'waterbomb', name: 'Waterbomb base', short: 'A triangle with four flaps', sheet: square, colour: '#4f9a4a',
    intro: 'The same creases as the preliminary base, bent the other way round. It makes a triangle, like the head of the jumping frog.',
    build(p) {
      p.step({ title: 'Three creases', text: 'White side up: fold both diagonals towards you and open them. Fold the top edge backwards to the bottom edge and open.' }, () => {
        p.crease([[-1, 1], [1, -1]], { move: [0.8, 0.8] }).crease([[1, 1], [-1, -1]], { move: [-0.8, 0.8] }).crease(across(0), { move: [0, 0.8], dir: 'mountain' });
      });
      p.step({ title: 'Collapse', text: 'Push the ends of the middle crease in. The top edge comes down on the bottom edge.', final: true }, () => p.collapse({
        folds: [[[-1, 1], [0, 0]], [[0, 0], [1, 1]], [[-1, -1], [0, 0]], [[0, 0], [1, -1]], [[-1, 0], [0, 0]], [[0, 0], [1, 0]]], root: [0, -0.5],
        order: [[0, -0.5], [-0.8, -0.2], [-0.8, 0.2], [0.8, -0.2], [0.8, 0.2], [0, 0.5]], arrows: [{ from: [-1, 0], to: [-0.05, -0.95], type: 'valley' }, { from: [1, 0], to: [0.05, -0.95], type: 'valley' }],
      }));
    },
  },
  {
    ...base, id: 'squash', name: 'Squash fold', short: 'Open a flap and press it flat', colour: '#e0a21b',
    intro: 'A flap stands up, opens like a small tent and is pressed flat. One flap becomes two, side by side.',
    build(p) {
      p.step({ title: 'Start with a flap', text: 'A preliminary base has four flaps to practise on.' }, () => preliminary(p));
      p.step({ title: 'Stand, open, press', text: 'Lift the flap until it stands. Open it with a finger. Press the edge down exactly onto the middle line.', final: true }, () => p.squash({ from: [0, 0], hinge: [0, -R], edge: [R / 2, -R / 2] }));
    },
  },
  {
    ...base, id: 'petal', name: 'Petal fold', short: 'Lift a point while its sides come in', colour: '#b8475f',
    intro: 'Three folds at once. One point swings up and both sides close behind it. It turns a wide shape into a long, thin one.',
    build(p) {
      p.step({ title: 'Start with a preliminary base', text: 'Keep the loose corners at the bottom.' }, () => preliminary(p));
      p.step({ title: 'Crease the sides', text: 'Fold the lower edges of the top layer to the middle line and open them.' }, () => birdCreases(p));
      p.step({ title: 'Lift and close', text: 'Lift the bottom corner of the top layer all the way up. The sides swing in along their creases. Press flat.', final: true }, () => birdPetal(p));
    },
  },
];
