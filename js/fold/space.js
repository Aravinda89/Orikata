// Where faces lie in space. A place { o, u, w } takes the paper point (x, y) to o + x u + y w.
// The front of the paper is the side that u x w points to.
export const GAP = 0.0032;          // how far apart two layers are drawn (the paper is about 2 across)

export const vec = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]), unit: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
};
const v = vec;

export const flatPlace = (m) => ({ o: [m[4], m[5], 0], u: [m[0], m[1], 0], w: [m[2], m[3], 0] });
export const put = (E, p) => [E.o[0] + p[0] * E.u[0] + p[1] * E.w[0], E.o[1] + p[0] * E.u[1] + p[1] * E.w[1], E.o[2] + p[0] * E.u[2] + p[1] * E.w[2]];
export const front = (E) => v.cross(E.u, E.w);
/** Turn a place about an axis in space (angle in radians). */
export function swing(E, a, dir, angle) {
  const c = Math.cos(angle), s = Math.sin(angle), k = v.unit(dir);
  const r = (p) => v.add(v.add(v.mul(p, c), v.mul(v.cross(k, p), s)), v.mul(k, v.dot(k, p) * (1 - c)));
  return { o: v.add(a, r(v.sub(E.o, a))), u: r(E.u), w: r(E.w) };
}
/** The stiff movement that takes a point O with two directions a, b to the point P with directions c, d. */
export function frame(O, a, b, P, c, d) {
  const base = (p, q) => { const x = v.unit(p), z = v.unit(v.cross(p, q)); return [x, v.cross(z, x), z]; }, A = base(a, b), B = base(c, d);
  const R = [0, 1, 2].map((i) => [0, 1, 2].map((j) => A[0][j] * B[0][i] + A[1][j] * B[1][i] + A[2][j] * B[2][i])), r = (p) => R.map((row) => v.dot(row, p));
  return { R, o: v.sub(P, r(O)) };
}
/** Carry a place along with a stiff movement. */
export const carry = ({ R, o }, E) => { const r = (p) => R.map((row) => v.dot(row, p)); return { o: v.add(r(E.o), o), u: r(E.u), w: r(E.w) }; };
/** Apply one hinge of a straight fold, t from 0 to 1. */
export function hinge(E, h, t) {
  if (h.spin) return swing(E, [...h.about, 0], [0, 0, 1], h.spin * Math.PI / 180 * t);
  const [p, q] = h.line; return swing(E, [...p, 0], [q[0] - p[0], q[1] - p[1], 0], h.up * h.sign * h.angle * Math.PI / 180 * t);
}

export const middle = (poly) => { let x = 0, y = 0; poly.forEach((p) => { x += p[0]; y += p[1]; }); return [x / poly.length, y / poly.length]; };
/** The joint a-b with face A on its left. */
export const leftOf = ([a, b], c) => ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 ? [a, b] : [b, a]);

/** Fold angle at a joint in radians: + when the paper folds towards its front, - when it folds away. */
export function angleOf(A, qa, B, qb, seg, ca) {
  const [p, q] = leftOf(seg, ca), d = v.unit(v.sub(put(A, q), put(A, p))), na = front(A), nb = front(B);
  const t = -Math.atan2(v.dot(v.cross(na, nb), d), v.dot(na, nb));
  return Math.abs(Math.abs(t) - Math.PI) < 1e-3 ? (-qb > qa ? Math.PI : -Math.PI) : t;
}

/** Lay every face out in space from the fold angle at each joint, starting from one face. */
export function layOut(faces, js, root, start, angle) {
  const E = faces.map(() => null), todo = [root]; E[root] = start;
  while (todo.length) {
    const a = todo.pop();
    js.forEach((j, k) => {
      const b = j.i === a ? j.j : j.j === a ? j.i : -1; if (b < 0 || E[b]) return;
      const [p, q] = leftOf(j.seg, middle(faces[a].poly)), P = put(E[a], p);
      E[b] = swing(E[a], P, v.sub(put(E[a], q), P), -angle(k)); todo.push(b);
    });
  }
  return E;
}
