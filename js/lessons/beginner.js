// Level 1: only straight valley and mountain folds.
import { across, bring, halve, ray, turn, upright } from '../fold/geom.js';
import { R } from './bases.js';

const diamond = { m: turn(45) };

export const dog = {
  id: 'dog', name: 'Dog face', level: 1, minutes: 3, sheet: diamond, up: 'white', colour: '#9a5b2c', paper: 'One square, any size',
  intro: 'Five folds and you have a dog. This is the best place to start, because every fold is a straight one.',
  build(p) {
    p.step({ title: 'Start with a corner at the top', text: 'Put the paper on the table with the white side up. Turn it so that one corner points away from you.' });
    p.step({ title: 'Fold the top corner down', skill: 'valley', text: 'Bring the top corner down to the bottom corner. Line up the two points first, then press the fold flat.', tip: 'Hold the corners together with one hand and run a fingernail of the other hand along the fold.' }, () => p.valley(across(0), { move: [0, 1] }));
    p.step({ title: 'Fold the ears', text: 'Fold the left and right corners down at a slant. Try to make both ears the same size.' }, () => p.together(() => {
      p.valley([[-0.5, 0], [-1.06, -0.354]], { move: [-1.3, -0.05] }); p.valley([[0.5, 0], [1.06, -0.354]], { move: [1.3, -0.05] });
    }));
    p.step({ title: 'Fold the nose', text: 'There are two layers at the bottom corner. Fold only the top one up a little way.' }, () => p.valley(across(-1.08), { move: [0, -1.35], layers: 1 }));
    p.step({ title: 'Fold the chin back', skill: 'mountain', text: 'Fold the corner that is left behind the head.', final: true, face: [{ at: [-0.3, -0.42], r: 0.062 }, { at: [0.3, -0.42], r: 0.062 }, { at: [0, -0.93], r: 0.08, wide: 1.35 }], tip: 'Draw two eyes and a nose with a pen.' }, () => p.mountain(across(-1.18), { move: [0, -1.35], layers: 1 }));
  },
};

export const cat = {
  id: 'cat', name: 'Cat face', level: 1, minutes: 3, sheet: diamond, up: 'white', colour: '#5a5f6b', paper: 'One square, any size',
  intro: 'Nearly the same folds as the dog, but this time you turn the paper over at the end. Turning over is a step many beginners miss.',
  build(p) {
    p.step({ title: 'Start with a corner at the top', text: 'White side up, with one corner pointing away from you.' });
    p.step({ title: 'Fold the bottom corner up', skill: 'valley', text: 'Bring the bottom corner up to the top corner and press the fold flat. You now have a triangle.' }, () => p.valley(across(0), { move: [0, -1] }));
    p.step({ title: 'Fold the ears up', text: 'Fold the left and right corners up at a slant, so that the tips stick out past the sides.', tip: 'If the ears look too small, slide the fold line a little closer to the middle.' }, () => p.together(() => {
      p.valley(bring([-R, 0], [-0.95, 0.95]), { move: [-1.3, 0.02] }); p.valley(bring([R, 0], [0.95, 0.95]), { move: [1.3, 0.02] });
    }));
    p.step({ title: 'Fold the top down', text: 'Fold the top corner down, both layers together. This makes the flat top of the head.' }, () => p.valley(across(0.78), { move: [0, 1.2], layers: 2 }));
    p.step({ title: 'Turn it over', text: 'Pick the whole model up and turn it over like a page in a book. The cat was looking at the table.', tip: 'Draw the eyes, nose and whiskers.', final: true, face: [{ at: [-0.27, 0.42], r: 0.07 }, { at: [0.27, 0.42], r: 0.07 }, { at: [0, 0.22], r: 0.045, wide: 1.4 }] }, () => p.turnOver());
  },
};

const V = -R / 4;
export const heart = {
  id: 'heart', name: 'Heart', level: 1, minutes: 5, sheet: diamond, up: 'white', colour: '#d6293e', paper: 'One square, red on one side',
  intro: 'A flat heart that fits in a card. It teaches you to fold to a middle line, which nearly every model uses.',
  build(p) {
    p.step({ title: 'Make two guide creases', skill: 'crease', text: 'Fold the paper in half from corner to corner and open it again. Do the same with the other two corners. The creases cross in the exact middle.' }, () => p.crease(across(0), { move: [0, 1] }).crease(upright(0), { move: [1, 0] }));
    p.step({ title: 'Top corner to the middle', text: 'Fold the top corner down until its point touches the place where the creases cross.' }, () => p.valley(across(R / 2), { move: [0, 1.2] }));
    p.step({ title: 'Bottom corner to the top edge', text: 'Fold the bottom corner up until its point touches the top edge.' }, () => p.valley(across(V), { move: [0, -1] }));
    p.step({ title: 'Fold up the right side', text: 'Fold the right side up so that its bottom edge lies along the middle crease.' }, () => p.valley(ray([0, V], 45), { move: [1, 0] }));
    p.step({ title: 'Fold up the left side', text: 'Do the same on the left. The two sides should meet in the middle and not overlap.' }, () => p.valley(ray([0, V], 135), { move: [-1, 0] }));
    p.step({ title: 'Turn it over', text: 'Turn the model over. You will round off the corners from this side.' }, () => p.turnOver());
    p.step({ title: 'Fold down the two top points', text: 'Fold each top point down a little. They should be the same height.' }, () => p.valley(across(0.86), { move: [0.354, 1.0] }));
    p.step({ title: 'Fold in the side points', text: 'Fold in the points at the far left and right by the same amount.' }, () => p.together(() => {
      p.valley(upright(-0.76), { move: [-0.86, 0.53] }); p.valley(upright(0.76), { move: [0.86, 0.53] });
    }));
    p.step({ title: 'Turn it over again', text: 'Turn it back to the front. Your heart is finished.', final: true }, () => p.turnOver());
  },
};

const q = 2 * R / (Math.sin(Math.PI / 8) + Math.cos(Math.PI / 8)) * Math.sin(Math.PI / 8), Q = [q - R, q], Q2 = [R - q, q];
export const cup = {
  id: 'cup', name: 'Drinking cup', level: 1, minutes: 4, sheet: diamond, up: 'white', colour: '#2f7fb8', paper: 'One square. Use clean baking paper if you want to drink from it',
  intro: 'A cup that holds water for a few minutes. You learn to find a landmark on the paper and to tuck a flap into a pocket.',
  build(p) {
    p.step({ title: 'Fold the bottom corner up', skill: 'valley', text: 'Start with the white side up and a corner at the top. Fold the bottom corner up to the top corner.' }, () => p.valley(across(0), { move: [0, -1] }));
    p.step({ title: 'Find the landmark', text: 'Fold the right edge of the top layer down to the bottom edge and open it again. The crease meets the left edge at the point you need next.' }, () => p.crease(ray([R, 0], 157.5), { move: [0, 1.2], layers: 1 }));
    p.step({ title: 'Right corner to the left edge', text: 'Fold the right corner across until its tip touches the end of that crease on the left edge. The upper edge of the flap should be level.' }, () => p.valley(bring([R, 0], Q), { move: [1.3, 0.02] }));
    p.step({ title: 'Left corner to the right edge', text: 'Fold the left corner across to the opposite side in the same way.' }, () => p.valley(bring([-R, 0], Q2), { move: [-1.3, 0.02] }));
    p.step({ title: 'Tuck in the front flap', text: 'Two loose corners stand at the top. Take the front one, fold it down and slide it into the pocket of the flap you just made.', tip: 'The pocket is between the two layers of the top flap.' }, () => p.valley(across(q), { move: [0, 1.2], layers: 1, tuck: { at: [0, 0.6], under: 1 } }));
    p.step({ title: 'Fold the other corner behind', skill: 'mountain', text: 'Fold the last corner down behind the cup. Squeeze the sides gently and the cup opens.', final: true }, () => p.mountain(across(q), { move: [0, 1.2], layers: 1 }));
  },
};

const W = 0.75, H = W * R, noseR = halve([0, H], [W, H - W], [0, -H]), noseL = halve([0, H], [-W, H - W], [0, -H]);
const wing = 0.19;
export const plane = {
  id: 'plane', name: 'Paper plane', level: 1, minutes: 4, sheet: { outline: [[-W, -H], [W, -H], [W, H], [-W, H]] }, up: 'white', colour: '#1f8a8a', paper: 'One A4 sheet, or any printer paper',
  intro: 'The classic dart. It flies far because it is thin and heavy at the front. Neat, matching folds make it fly straight.',
  build(p) {
    p.step({ title: 'Fold in half and open', skill: 'crease', text: 'Put the sheet upright in front of you. Fold it in half the long way, press the fold, and open it again.' }, () => p.crease(upright(0), { move: [W / 2, 0] }));
    p.step({ title: 'Top corners to the middle', text: 'Fold both top corners in so that their edges lie along the middle crease.' }, () => p.together(() => {
      p.valley(ray([0, H], -45), { move: [W - 0.05, H - 0.05] }); p.valley(ray([0, H], -135), { move: [0.05 - W, H - 0.05] });
    }));
    p.step({ title: 'Slanted edges to the middle', text: 'Fold the two slanted edges in to the middle crease again. The nose gets sharp.' }, () => p.together(() => {
      p.valley(noseR, { move: [W - 0.02, -0.1] }); p.valley(noseL, { move: [0.02 - W, -0.1] });
    }));
    p.step({ title: 'Fold in half backwards', skill: 'mountain', text: 'Fold the left half behind the right half along the middle crease. The flaps stay on the outside.' }, () => p.mountain(upright(0), { move: [-0.2, -0.8] }));
    p.step({ title: 'Fold down the first wing', text: 'Fold the front wing over to the left. The fold runs from the nose to the back edge, a finger’s width from the middle.' }, () => p.valley([[0.02, H], [wing, -H]], { move: [0.1, 0.5], layers: 4 }));
    p.step({ title: 'Fold down the second wing', text: 'Fold the back wing behind in the same way, so that the two wings match.' }, () => p.mountain([[0.02, H], [wing, -H]], { move: [0.1, 0.5], layers: 4 }));
    p.step({ title: 'Open the wings', text: 'Hold the plane by its body and lift the wings until they are level. Throw it gently and slightly upwards.', final: true, view: 'plane', tip: 'If it dives, bend the back edge of both wings up a little.' }, () => p.tilt([
      { line: [[0.02, H], [wing, -H]], move: [0.035, 0.5], layers: 4, angle: -88 }, { line: [[0.02, H], [wing, -H]], move: [0.035, 0.5], layers: 4, from: 'bottom', angle: 88 },
    ]));
  },
};

export const bookmark = {
  id: 'bookmark', name: 'Corner bookmark', level: 1, minutes: 4, sheet: diamond, up: 'white', colour: '#7d4cc2', paper: 'One square, 10 to 15 cm. Printer paper works well',
  intro: 'A little monster that bites the corner of a page and keeps your place. You make a real pocket, and nothing needs glue.',
  build(p) {
    p.step({ title: 'Fold the bottom corner up', skill: 'valley', text: 'Start with the white side up and a corner at the top. Fold the bottom corner up to the top corner.' }, () => p.valley(across(0), { move: [0, -1] }));
    p.step({ title: 'Crease the two sides', skill: 'crease', text: 'Fold the right corner up to the top corner, press, and open it again. Do the same with the left corner.' }, () => p.crease(ray([0, 0], 45), { move: [1.2, 0.05] }).crease(ray([0, 0], 135), { move: [-1.2, 0.05] }));
    p.step({ title: 'Fold one layer down', text: 'There are two layers at the top corner. Fold only the front one down to the middle of the bottom edge. This makes the pocket.' }, () => p.valley(across(R / 2), { move: [0, 1.2], layers: 1 }));
    p.step({ title: 'Fold the right corner up', text: 'Fold the right corner up again along its crease, over the pocket.' }, () => p.valley(ray([0, 0], 45), { move: [1.2, 0.05] }));
    p.step({ title: 'Tuck it into the pocket', text: 'Fold the same corner down over the edge of the pocket and slide it inside.', tip: 'Open the pocket a little with one finger first.' }, () => p.valley(across(R / 2), { move: [0.05, 1.25], layers: 2, tuck: { at: [0.1, 0.4], under: 4 } }));
    p.step({ title: 'Do the left corner too', text: 'Fold the left corner up along its crease, then down into the pocket in the same way.' }, () => {
      p.valley(ray([0, 0], 135), { move: [-1.2, 0.05] }); p.valley(across(R / 2), { move: [-0.05, 1.25], layers: 2, tuck: { at: [-0.1, 0.4], under: 4 } });
    });
    p.step({ title: 'Turn it round', text: 'Turn the bookmark upside down, so that the mouth looks down. Push it over the corner of a page.', final: true, face: [{ at: [-0.19, 1.0], r: 0.075 }, { at: [0.19, 1.0], r: 0.075 }], tip: 'Draw eyes, and glue on paper teeth if you like.' }, () => p.spin(180));
  },
};
