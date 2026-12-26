// Level 3: the paper boat. Its pockets open with stiff faces, so these movements are exact.
import { across, ray, upright } from '../fold/geom.js';

const W = 0.7, H = 0.99, D = W / Math.SQRT2, A = [0, 0], right = ray(A, -45), left = ray(A, -135);

export const boat = {
  id: 'boat', name: 'Paper boat', level: 3, minutes: 8, sheet: { outline: [[-W, -H], [W, -H], [W, H], [-W, H]] }, up: 'colour', colour: '#d8352f', paper: 'One A4 sheet, or a page of newspaper for a big one',
  intro: 'The boat that children everywhere put on puddles. Half way through it is a paper hat. The trick is to open the pocket and press it flat the other way.',
  build(p) {
    p.step({ title: 'Fold in half', text: 'Put the sheet upright in front of you. The side that is up now will be the outside of the boat. Fold the top edge down to the bottom edge.' }, () => p.valley(across(0), { move: [0, 0.9] }));
    p.step({ title: 'Crease the middle', skill: 'crease', text: 'Fold it in half from side to side and open it again.' }, () => p.crease(upright(0), { move: [0.6, -0.5] }));
    p.step({ title: 'Corners to the middle', text: 'Fold the two top corners down to the middle crease. A strip stays free at the bottom.' }, () => p.together(() => { p.valley(right, { move: [0.65, -0.05] }); p.valley(left, { move: [-0.65, -0.05] }); }));
    p.step({ title: 'Fold up the front strip', text: 'The strip has two layers. Fold the front one up over the triangle.' }, () => p.valley(across(-W), { move: [0.1, -0.95], layers: 1 }));
    p.step({ title: 'Fold its corners back', skill: 'mountain', text: 'Two small corners stick out past the triangle. Fold them behind.' }, () => p.together(() => { p.mountain(right, { move: [0.66, -0.5], layers: 1 }); p.mountain(left, { move: [-0.66, -0.5], layers: 1 }); }));
    p.step({ title: 'Do the same at the back', text: 'Fold the back strip up behind the model. Then fold its two small corners to the front. You now have a paper hat.', tip: 'Made from a sheet of newspaper, it fits your head.' }, () => {
      p.mountain(across(-W), { move: [0.1, -0.95], layers: 1 }); p.together(() => { p.valley(right, { move: [0.66, -0.5], layers: 1 }); p.valley(left, { move: [-0.66, -0.5], layers: 1 }); });
    });
    p.step({ title: 'Open the hat into a square', text: 'Put your thumbs inside the hat and pull the front and the back apart. Keep going until the two side corners meet, and press flat.' }, () => p.pocket({ apex: A, probe: [0.1, -0.3], behind: 1 }));
    p.step({ title: 'Fold the loose corners up', text: 'The bottom corner is open. Fold its front half up to the top corner, and fold its back half up behind. You have a small hat.' }, () => {
      p.valley(across(-D), { move: [-0.03, -0.93], layers: 5, tag: 'bow' }); p.mountain(across(-D), { move: [0.03, -0.93], tag: 'stern' });
    });
    p.step({ title: 'Open the small hat', text: 'Put your thumbs inside again, pull the front and the back apart, and press flat into a smaller square.' }, () => p.pocket({ apex: A, probe: [0.1, -0.3] }));
    p.step({ title: 'Pull the ends apart', text: 'At the top there are two loose points, one on the left and one on the right. Hold one in each hand and pull them gently apart. The sides fold out and the sail stands in the middle.', final: true, view: 'boat', tip: 'Run a finger along the bottom and spread the sides a little. Then the boat stands and floats.' }, () => p.launch({ apex: A, d: D / Math.SQRT2, open: 135 }));
  },
};
