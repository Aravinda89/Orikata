// Level 4: the Miura fold. Every corner obeys one rule between its fold angles, so the movement is exact.
import { across, dist, unit, sub } from '../fold/geom.js';
import { middle, put, vec } from '../fold/space.js';

const ROWS = 5, COLS = 7, S = 0.3, SLANT = 0.062, W = COLS * S / 2, H = ROWS * S / 2;
const rowOf = (y) => Math.floor((y + H) / S), lean = (r) => (r % 2 ? -1 : 1);
/** The slanted crease number k in row r, in paper coordinates. */
const slanted = (k, r) => { const x = -W + k * S, y = -H + r * S; return [[x - lean(r) * SLANT / 2, y], [x + lean(r) * SLANT / 2, y + S]]; };
const COS = SLANT / dist(...slanted(1, 0));

/** Fold angles in degrees when the slanted creases are folded by rho. */
const bent = (rho) => ([x, y], [dx]) => {
  const flat = 2 * Math.atan(COS * Math.tan(rho * Math.PI / 360)) * 180 / Math.PI;
  if (Math.abs(dx) > 0.999) return ((Math.round((y + H) / S) + Math.floor((x + W) / S)) % 2 ? -1 : 1) * flat;
  return (Math.round((x + W) / S) % 2 ? 1 : -1) * rho;
};
/** Keep the sheet level and centred while it folds. */
const level = (E, faces) => {
  const sum = (k) => vec.unit(E.reduce((a, e) => vec.add(a, e[k]), [0, 0, 0])), x = sum('u'), y0 = sum('w'), y = vec.unit(vec.sub(y0, vec.mul(x, vec.dot(x, y0)))), z = vec.cross(x, y);
  const c = vec.mul(E.reduce((a, e, i) => vec.add(a, put(e, middle(faces[i].poly))), [0, 0, 0]), 1 / E.length), r = (p) => [vec.dot(p, x), vec.dot(p, y), vec.dot(p, z)];
  return E.map((e) => ({ o: r(vec.sub(e.o, c)), u: r(e.u), w: r(e.w) }));
};
const move = (from, to) => ({
  angle: bent(to), settle: level, root: [0.01, 0.01],
  path: (t, js) => { const a = bent(from + (to - from) * t); return (k) => a([(js[k].seg[0][0] + js[k].seg[1][0]) / 2, (js[k].seg[0][1] + js[k].seg[1][1]) / 2], unit(sub(js[k].seg[1], js[k].seg[0]))) * Math.PI / 180; },
});

export const miura = {
  id: 'miura', name: 'Miura fold', level: 4, minutes: 20, sheet: { outline: [[-W, -H], [W, -H], [W, H], [-W, H]] }, up: 'colour', colour: '#45c4b5', paper: 'One rectangle, 7 parts wide and 5 parts high. 28 × 20 cm works well',
  intro: 'Astrophysicist Koryo Miura designed this pattern to pack solar panels for space. The whole sheet opens and closes in one pull. No crease is hard, but all of them must move together.',
  build(p) {
    p.step({ title: 'Mark five strips', skill: 'pleat', text: 'Put the sheet with the long side at the bottom, coloured side up. Mark five strips of equal height. Start from the top and fold the strips backwards and forwards like a fan.', tip: 'Mark the paper every 4 cm with a pencil. Exact strips matter more here than in any other model.' }, () => {
      p.valley(across(H - S), { move: [0, H - 0.05] }); p.mountain(across(H - 2 * S), { move: [0, H - 1.5 * S] }); p.valley(across(H - 3 * S), { move: [0, H - 2.5 * S] }); p.mountain(across(H - 4 * S), { move: [0, H - 3.5 * S] });
    });
    p.step({ title: 'Fold the slanted fan', text: 'Now fold the narrow strip into a fan as well, starting at the right. Tilt every fold a little, about 12 degrees from upright. All these folds run side by side.', tip: 'The tilt is the secret. With upright folds it would be an ordinary map that jams when you pull it.' }, () => {
      for (let k = COLS - 1; k >= 1; k--) { const l = slanted(k, 0); p.fold(l, { move: [-W + (k + 0.5) * S, -H + S / 2], dir: (COLS - 1 - k) % 2 ? 'mountain' : 'valley' }); }
    });
    p.step({ title: 'Open everything', text: 'Unfold the whole sheet. The creases make a pattern of leaning tiles, with zigzag lines from bottom to top.' }, () => p.unfold(2));
    p.step({ title: 'Bring the creases alive', text: 'Pinch every zigzag line along its full length, one as a ridge, the next as a valley. Then push the left and right sides gently together. The straight lines start to fold by themselves.', view: 'miura', tip: 'About half of the creases must bend the other way than before. Work from one corner and do not hurry.' }, () => p.raise({
      cuts: [...Array.from({ length: ROWS - 1 }, (_, r) => ({ line: across(-H + (r + 1) * S) })), ...Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS - 1 }, (_, k) => ({ line: slanted(k + 1, r), where: ([, y]) => rowOf(y) === r }))).flat()], ...move(0, 105),
    }));
    p.step({ title: 'Close it', text: 'Keep pushing. The sheet gets shorter in both directions at once, until it is a small flat packet.', view: 'miura' }, () => p.raise(move(105, 172)));
    p.step({ title: 'Open it with one pull', text: 'Hold two opposite corners and pull. The whole sheet opens at once. Push and it closes again.', view: 'miura', final: true, tip: 'Use the slider to open and close it here.' }, () => p.raise(move(172, 62)));
  },
};
