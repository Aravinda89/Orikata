// Level 2: folds through some of the layers, and the first reverse folds.
import { across, ap, bring, halve, lerp, mirror, ray, turn, upright } from '../fold/geom.js';
import { R } from './bases.js';

const diamond = { m: turn(45) };

export const helmet = {
  id: 'helmet', name: 'Samurai helmet', level: 2, minutes: 6, sheet: diamond, up: 'white', colour: '#2c4a7c', paper: 'One square. A newspaper square of 50 cm fits a child’s head',
  intro: 'The kabuto, folded in Japan for Children’s Day. Here you learn to choose which layers to fold and which to leave.',
  build(p) {
    p.step({ title: 'Fold the top corner down', text: 'Start with the white side up and a corner at the top. Fold the top corner down to the bottom corner.' }, () => p.valley(across(0), { move: [0, 1] }));
    p.step({ title: 'Side corners to the bottom', text: 'Fold the left and right corners down to the bottom corner. You get a smaller square standing on its point.' }, () => p.together(() => {
      p.valley(ray([0, 0], -45), { move: [1.2, -0.1] }); p.valley(ray([0, 0], -135), { move: [-1.2, -0.1] });
    }));
    p.step({ title: 'Fold the loose points up', text: 'Take the two loose points at the bottom, one on each side, and fold them up to the top corner.' }, () => p.together(() => {
      p.valley([[0, -R / 2], [1, -R / 2]], { move: [0.05, -1.3], layers: 2 }); p.valley([[0, -R / 2], [-1, -R / 2]], { move: [-0.05, -1.3], layers: 2 });
    }));
    p.step({ title: 'Make the horns', text: 'Fold each point outwards at a slant so that it sticks out past the edge. These are the horns.' }, () => p.together(() => {
      p.valley(ray([0, -R / 2], 67.5), { move: [0.04, -0.1], layers: 2 }); p.valley(ray([0, -R / 2], 112.5), { move: [-0.04, -0.1], layers: 2 });
    }));
    p.step({ title: 'Fold up the front corner', text: 'At the bottom there are two layers. Fold only the top one up, so that its point covers the place where the horns meet.' }, () => p.valley(across(-0.87), { move: [0, -1.3], layers: 1 }));
    p.step({ title: 'Fold up the brim', text: 'Fold the same layer up once more along the lower edge of the horns. This makes the brim.' }, () => p.valley(across(-R / 2), { move: [0, -0.8], layers: 2 }));
    p.step({ title: 'Fold the back away', skill: 'mountain', text: 'Fold the last bottom corner behind the helmet. Open it from below and put it on.', final: true, tip: 'You can also push the last corner inside. Then the helmet looks clean from the back.' }, () => p.mountain(across(-R / 2), { move: [0, -1.2], layers: 1 }));
  },
};

const T = [-R, 0];
// The neck crease runs back into the body, because an outside reverse fold turns towards the folded edge.
const NECK = ray([-0.42, 0], 146), HEAD = (() => { const M = mirror(NECK), tip = ap(M, T), base = NECK[0]; return [ray(lerp(base, tip, 0.76), 157), { move: ap(M, [-R + 0.08, -0.008]), outside: true }]; })();
export const swan = {
  id: 'swan', name: 'Swan', level: 2, minutes: 7, sheet: diamond, up: 'colour', colour: '#8fb6cf', paper: 'One square, white on one side',
  intro: 'The swan starts from the kite base and ends with two outside reverse folds, one for the neck and one for the head. A reverse fold turns paper inside out, so take it slowly.',
  build(p) {
    p.step({ title: 'Crease the middle', skill: 'crease', text: 'Put the coloured side up, with corners pointing left and right. Fold the paper in half from bottom to top and open it again.' }, () => p.crease(across(0), { move: [0, -1] }));
    p.step({ title: 'Fold a kite', text: 'Fold the two edges on the left in to the middle crease. This shape is called the kite base.' }, () => p.together(() => {
      p.valley(halve(T, [0, 0], [0, R]), { move: [-0.1, 1.1] }); p.valley(halve(T, [0, 0], [0, -R]), { move: [-0.1, -1.1] });
    }));
    p.step({ title: 'Turn it over', text: 'Turn the kite over from top to bottom. The sharp point still looks to the left.' }, () => p.turnOver('across'));
    p.step({ title: 'Fold to the middle again', text: 'Fold the two long edges in to the middle line. The point becomes thin. It will be the neck.' }, () => p.together(() => {
      p.valley(halve(T, [0, 0], [0, 0.5858]), { move: [-0.02, 0.55] }); p.valley(halve(T, [0, 0], [0, -0.5858]), { move: [-0.02, -0.55] });
    }));
    p.step({ title: 'Fold in half', text: 'Fold the upper half behind the lower half along the middle line. The folded edge is now at the top. It becomes the back of the swan.' }, () => p.mountain(across(0), { move: [0.3, 0.1] }));
    p.step({ title: 'Raise the neck', skill: 'outside', text: 'Open the thin point a little, wrap it around the outside of the body and press it flat, so that the neck stands up. This is an outside reverse fold.', tip: 'Fold the point up and unfold it first. The crease then shows the paper where to go.' }, () => p.reverse(NECK, { move: [-1.1, -0.03], outside: true }));
    p.step({ title: 'Fold the head', skill: 'outside', text: 'Make a second, smaller outside reverse fold near the tip. This one points the head forwards.', final: true }, () => p.reverse(...HEAD));
  },
};

const top = 0.5;
export const frog = {
  id: 'frog', name: 'Jumping frog', level: 2, minutes: 8, sheet: { outline: [[-0.5, -1], [0.5, -1], [0.5, 1], [-0.5, 1]] }, up: 'white', colour: '#2f8f4e', paper: 'A strip twice as long as it is wide. Half a square, or a card for a stronger jump',
  intro: 'Press its back and it jumps. The head is a waterbomb base, which you will meet again in many other models.',
  build(p) {
    p.step({ title: 'Crease the top square', text: 'The upper half of the strip is a square. Fold both of its diagonals and open them again.' }, () => {
      p.crease([[-0.5, 1], [0.5, 0]], { move: [0.4, 0.9] }); p.crease([[0.5, 1], [-0.5, 0]], { move: [-0.4, 0.9] });
    });
    p.step({ title: 'Crease across the middle', text: 'Now fold the top edge backwards, level with the point where the diagonals cross, and open it again.' }, () => p.crease(across(top), { move: [0, 0.8], dir: 'mountain' }));
    p.step({ title: 'Collapse the head', skill: 'waterbomb', text: 'Push the two ends of the last crease in towards the middle. The top edge comes down and the paper folds itself into a triangle.', tip: 'If it will not go, press the middle of the square with one finger. The sides pop up and show you the way.' }, () => p.collapse({
      folds: [[[-0.5, 1], [0, top]], [[0, top], [0.5, 1]], [[-0.5, 0], [0, top]], [[0, top], [0.5, 0]], [[-0.5, top], [0, top]], [[0, top], [0.5, top]]],
      cuts: [across(0)], only: (c) => c[1] > 0, root: [0, 0.2], order: [[0, 0.2], [0, -0.5], [-0.3, 0.35], [-0.3, 0.6], [0.3, 0.35], [0.3, 0.6], [0, 0.8]],
      arrows: [{ from: [-0.5, top], to: [-0.03, 0.05], type: 'valley' }, { from: [0.5, top], to: [0.03, 0.05], type: 'valley' }],
    }));
    p.step({ title: 'Fold the front legs', text: 'Fold the two loose points of the triangle up and outwards, so that they stick out past the head.' }, () => p.together(() => {
      p.valley(ray([0.05, 0], 35), { move: [0.45, 0.01], layers: 2 }); p.valley(ray([-0.05, 0], 145), { move: [-0.45, 0.01], layers: 2 });
    }));
    p.step({ title: 'Sides to the middle', text: 'Fold the long sides in to the middle line. Slide their upper ends under the front legs.' }, () => p.together(() => {
      p.valley(upright(0.25), { move: [0.45, 0.02], layers: 2, from: 'bottom', tuck: { at: [0.06, 0.15], under: 4 } });
      p.valley(upright(-0.25), { move: [-0.45, 0.02], layers: 2, from: 'bottom', tuck: { at: [-0.06, 0.15], under: 4 } });
    }));
    p.step({ title: 'Fold the bottom edge up', text: 'Fold the bottom edge up until it touches the triangle.' }, () => p.valley(across(-0.5), { move: [0, -0.9] }));
    p.step({ title: 'Make the spring', skill: 'pleat', text: 'Fold the same part back down in half. This pleat is the spring that makes the frog jump. Do not press it too hard.' }, () => p.valley(across(-0.25), { move: [0.1, -0.05], layers: 2 }));
    p.step({ title: 'Turn it over', text: 'Turn the frog over and put it on a smooth table.' }, () => p.turnOver());
    p.step({ title: 'Make it jump', text: 'Press the back edge down with a fingertip and let your finger slip off.', final: true, view: 'low', face: [{ at: [-0.09, 0.3], r: 0.035 }, { at: [0.09, 0.3], r: 0.035 }] }, () => p.tilt([{ line: across(-0.25), move: [0.1, -0.4], layers: 2, from: 'bottom', angle: -32 }, { line: across(-0.5), move: [0.1, -0.3], layers: 4, from: 'bottom', angle: -26 }]));
  },
};

export const cicada = {
  id: 'cicada', name: 'Cicada', level: 2, minutes: 5, sheet: diamond, up: 'white', colour: '#5d7d2b', paper: 'One square, coloured on one side',
  intro: 'Cicadas sing all summer in Japan, and children fold this one at school. It shows how folding one layer at a time makes a pattern of stripes.',
  build(p) {
    p.step({ title: 'Fold the bottom corner up', text: 'Start with the white side up and a corner at the top. Fold the bottom corner up to the top corner.' }, () => p.valley(across(0), { move: [0, -1] }));
    p.step({ title: 'Side corners to the top', text: 'Fold the left and right corners up to the top corner. You get a smaller square standing on its point.' }, () => p.together(() => {
      p.valley(ray([0, 0], 45), { move: [1.2, 0.1] }); p.valley(ray([0, 0], 135), { move: [-1.2, 0.1] });
    }));
    p.step({ title: 'Fold the wings down', text: 'Fold the two loose points down at a slant, so that their tips stick out below the body.' }, () => p.together(() => {
      p.valley(bring([0, R], [0.52, -0.13]), { move: [0.03, R - 0.06], layers: 2 }); p.valley(bring([0, R], [-0.52, -0.13]), { move: [-0.03, R - 0.06], layers: 2 });
    }));
    p.step({ title: 'Fold one layer down', text: 'Two layers are left at the top corner. Fold the front one down over the wings.' }, () => p.valley(across(0.83), { move: [0, 1.3], layers: 1 }));
    p.step({ title: 'Fold the other layer down', text: 'Fold the last layer down as well, but a little higher, so that a stripe of the first one still shows. This is the head.' }, () => p.valley(across(0.93), { move: [0, 1.3], layers: 1 }));
    p.step({ title: 'Fold the sides back', skill: 'mountain', text: 'Fold the left and right sides behind the body. Make both the same.', final: true, face: [{ at: [-0.31, 0.865], r: 0.045 }, { at: [0.31, 0.865], r: 0.045 }], tip: 'Draw an eye on each side of the head.' }, () => p.together(() => {
      p.mountain([[0.47, 1], [0.58, 0]], { move: [0.66, 0.7] }); p.mountain([[-0.47, 1], [-0.58, 0]], { move: [-0.66, 0.7] });
    }));
  },
};

export const house = {
  id: 'house', name: 'House', level: 2, minutes: 4, up: 'white', colour: '#c4452f', paper: 'One square, coloured on one side',
  intro: 'White walls and a coloured roof from one sheet. The roof is your first squash fold, and it is an easy one.',
  build(p) {
    p.step({ title: 'Fold the top edge down', text: 'Start with the white side up and an edge at the top. Fold the top edge down to the bottom edge.' }, () => p.valley(across(0), { move: [0, 0.9] }));
    p.step({ title: 'Crease the middle', skill: 'crease', text: 'Fold the paper in half from side to side and open it again.' }, () => p.crease(upright(0), { move: [0.9, -0.5] }));
    p.step({ title: 'Sides to the middle', text: 'Fold the left and right edges in to the middle crease.' }, () => p.together(() => {
      p.valley(upright(0.5), { move: [0.95, -0.5] }); p.valley(upright(-0.5), { move: [-0.95, -0.5] });
    }));
    p.step({ title: 'Open the right side', skill: 'squash', text: 'Put a finger between the two layers of the right flap. Swing the top layer back out to the right and press the top flat. A roof appears.' }, () => p.squash({ from: [0.5, 0], hinge: [0.5, -1], edge: [0, 0] }));
    p.step({ title: 'Open the left side', skill: 'squash', text: 'Do the same on the left. Your house is finished.', final: true, face: [{ at: [0, -0.86], r: 0.14, wide: 0.62, square: true }, { at: [-0.72, -0.76], r: 0.075, square: true }, { at: [0.72, -0.76], r: 0.075, square: true }], tip: 'Draw a door and windows, or make a whole street of houses.' }, () => p.squash({ from: [-0.5, 0], hinge: [-0.5, -1], edge: [0, 0] }));
  },
};

// The collar points must hang lower than the shoulders, or the front could not slide under them.
const SW = 0.7, SH = 1.12, TOP = SH - 0.27, side = SW / 2, tipX = 0.13, tipY = TOP - 0.315, chest = TOP - 0.24;
export const shirt = {
  id: 'shirt', name: 'Shirt', level: 2, minutes: 7, sheet: { outline: [[-SW, -SH], [SW, -SH], [SW, SH], [-SW, SH]] }, up: 'white', colour: '#2f6fb8', paper: 'One sheet, about 14 × 22 cm, coloured on one side. A5 also works',
  intro: 'A shirt with sleeves and a white collar, for the front of a card. Fold it from striped paper and it looks as if a tailor made it.',
  build(p) {
    p.step({ title: 'Crease the middle', skill: 'crease', text: 'Put the sheet upright in front of you, white side up. Fold it in half the long way and open it again.' }, () => p.crease(upright(0), { move: [SW - 0.1, 0] }));
    p.step({ title: 'Fold the top edge back', skill: 'mountain', text: 'Fold a strip at the top behind the sheet. It should be about two fingers wide. It becomes the collar.' }, () => p.mountain(across(TOP), { move: [0.1, SH - 0.03] }));
    p.step({ title: 'Sides to the middle', text: 'Fold the two long edges in to the middle crease.' }, () => p.together(() => {
      p.valley(upright(side), { move: [SW - 0.05, 0] }); p.valley(upright(-side), { move: [0.05 - SW, 0] });
    }));
    p.step({ title: 'Fold out the sleeves', text: 'At the bottom there are two loose corners in the middle. Fold each one outwards at a slant, so that it sticks out past the side.' }, () => p.together(() => {
      p.valley([[side, -SH], [0, -SH + 0.72]], { move: [0.03, -SH + 0.05], layers: 1 }); p.valley([[-side, -SH], [0, -SH + 0.72]], { move: [-0.03, -SH + 0.05], layers: 1 });
    }));
    p.step({ title: 'Make the collar', text: 'Fold the two top corners to the front. Their points come close to the middle line, but they do not quite touch it.' }, () => p.together(() => {
      p.valley(bring([side, TOP], [tipX, tipY]), { move: [side - 0.02, TOP - 0.03] }); p.valley(bring([-side, TOP], [-tipX, tipY]), { move: [0.02 - side, TOP - 0.03] });
    }));
    p.step({ title: 'Fold the bottom up', text: 'Fold the bottom edge up to the shoulders and slide it under the two points of the collar. The sleeves come up with it.', final: true, tip: 'Draw buttons, or fold a tiny tie.', face: [0.34, 0.18, 0.02].map((y) => ({ at: [0, y], r: 0.022 })) }, () => p.valley(across((chest - SH) / 2), { move: [0.1, -SH + 0.03], tuck: { at: [0.16, TOP - 0.19], under: 4 } }));
  },
};
