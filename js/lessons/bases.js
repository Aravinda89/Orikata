// Folds that several models share.
import { halve, meet } from '../fold/geom.js';

export const R = Math.SQRT2;

/** Diamond sheet to preliminary base: closed point at the middle (0, 0), four loose corners at the bottom (0, -R). */
export const preliminary = (p) => p.collapse({
  folds: [[[-R, 0], [0, 0]], [[0, 0], [R, 0]], [[-R / 2, -R / 2], [0, 0]], [[0, 0], [R / 2, R / 2]], [[-R / 2, R / 2], [0, 0]], [[0, 0], [R / 2, -R / 2]]],
  root: [0, -0.5], order: [[0, -0.5], [-0.7, -0.2], [-0.7, 0.2], [0.7, -0.2], [0.7, 0.2], [0, 0.5]],
  arrows: [{ from: [-R, 0], to: [0, -R], type: 'valley' }, { from: [R, 0], to: [0, -R], type: 'valley' }, { from: [0, R], to: [0, -R], type: 'valley' }],
});

/** The three creases a preliminary base needs, on a diamond sheet. */
export const preliminaryCreases = (p) => {
  p.crease([[-1, 0], [1, 0]], { move: [0.01, 0.6] });
  p.crease([[-1, -1], [1, 1]], { move: [-0.5, 0.52], dir: 'mountain' }).crease([[-1, 1], [1, -1]], { move: [0.5, 0.52], dir: 'mountain' });
};

/** Where the side creases of a bird-base petal fold meet the edges. */
const C = [0, -R], O = [0, 0];
export const K1 = meet(halve(C, O, [-R / 2, -R / 2]), [O, [-1, -1]]), K2 = [-K1[0], K1[1]];
export const birdPetal = (p) => p.petal({ tip: C, k1: K1, k2: K2 });
export const birdCreases = (p, n = 1) => {
  p.crease(halve(C, O, [-R / 2, -R / 2]), { move: [-0.68, -0.72], layers: n }).crease(halve(C, O, [R / 2, -R / 2]), { move: [0.68, -0.72], layers: n });
};
