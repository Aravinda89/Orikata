// How the paper moves between two states. A straight fold is an exact rotation. Folds that open the paper
// (reverse, squash, petal, collapse) are solved: the fold angles run from their old to their new values
// while every face keeps its size. Real paper bends a little during these folds, so the middle of the
// movement is close to real life, not exact. The start and the end are always exact.
import { det, dist } from './geom.js';
import { joints } from './sheet.js';
import { GAP, angleOf, carry, flatPlace, front, hinge, layOut, leftOf, middle, put, vec as v } from './space.js';

const FRAMES = 25, ROUNDS = 160, OPEN = 0.68;

/** Start and end of every face in a move: place and height along the face's own front. */
export function ends(move) {
  return move.faces.map((f) => {
    if (f.E0) return { E0: f.E0, q0: f.q0, E1: f.E1, q1: f.q1 };
    const s0 = Math.sign(det(f.m0)), s1 = Math.sign(det(f.m1)); let E0 = flatPlace(f.m0), E1 = flatPlace(f.m1);
    if (move.kind === 'tilt') { E0 = flatPlace(f.m1); (f.pose || []).forEach((h) => { E0 = hinge(E0, h, 1); }); E1 = E0; f.trail.forEach((h) => { E1 = hinge(E1, h, 1); }); return { E0, q0: f.z1 * s1 * GAP, E1, q1: f.z1 * s1 * GAP }; }
    return { E0, q0: f.z0 * s0 * GAP, E1, q1: f.z1 * s1 * GAP };
  });
}

/** Solve the frames of a move. Returns { frames, index, strain }: corner positions per frame, and which corners each face uses. */
export function solve(move) {
  const faces = move.faces, js = move.joints || joints(faces.map((f) => ({ poly: f.poly, m: f.m1 }))), E = ends(move);
  // shared corners, including the points where another face's corner touches an edge
  const pts = [], find = (p) => { let i = pts.findIndex((q) => dist(p, q) < 1e-5); if (i < 0) { pts.push(p); i = pts.length - 1; } return i; };
  const index = faces.map((f) => f.poly.map(find));
  const on = faces.map((f, k) => { const s = new Set(index[k]); js.forEach((j) => { if (j.i === k || j.j === k) j.seg.forEach((p) => s.add(find(p))); }); return [...s]; });
  const n = pts.length, at = (key) => { const X = new Float64Array(n * 3); faces.forEach((f, k) => on[k].forEach((i) => { const p = put(E[k][key], pts[i]); X[3 * i] = p[0]; X[3 * i + 1] = p[1]; X[3 * i + 2] = p[2]; })); return X; };
  // a move with a known path (the Miura fold) needs no solving
  if (move.path) {
    const root = move.root, X = Array.from({ length: FRAMES }, (_, k) => { const P = move.settle(layOut(faces, js, root, E[root].E0, move.path(k / (FRAMES - 1), js)), faces), Y = new Float32Array(n * 3); faces.forEach((f, m) => on[m].forEach((i) => Y.set(put(P[m], pts[i]), 3 * i))); return Y; });
    return { frames: X, index, strain: 0, gap: 0, points: n, rods: 0 };
  }
  const X0 = at('E0'), X1 = at('E1');

  const seen = new Set(), rods = [];
  on.forEach((s) => { for (let a = 0; a < s.length; a++) for (let b = a + 1; b < s.length; b++) { const k = Math.min(s[a], s[b]) * 4096 + Math.max(s[a], s[b]); if (!seen.has(k)) { seen.add(k); rods.push([s[a], s[b], dist(pts[s[a]], pts[s[b]])]); } } });
  const folds = js.map((j) => {
    const [a, b] = j.seg, far = (k) => on[k].reduce((m, i) => { const p = pts[i], d = Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])); return d > m.d ? { i, d } : m; }, { i: -1, d: 0 }).i;
    const c = middle(faces[j.i].poly), [p, q] = leftOf(j.seg, c);
    const r = [find(p), find(q), far(j.i), far(j.j)];
    return { r, t0: angleOf(E[j.i].E0, E[j.i].q0, E[j.j].E0, E[j.j].q0, j.seg, c), t1: angleOf(E[j.i].E1, E[j.i].q1, E[j.j].E1, E[j.j].q1, j.seg, c) };
  }).filter((f) => f.r[2] >= 0 && f.r[3] >= 0);
  const still = []; faces.forEach((f, k) => { if (on[k].every((i) => Math.hypot(X0[3 * i] - X1[3 * i], X0[3 * i + 1] - X1[3 * i + 1], X0[3 * i + 2] - X1[3 * i + 2]) < 1e-6)) on[k].forEach((i) => { if (!still.includes(i)) still.push(i); }); });

  const hold = move.pin ? 1 : 0.3;                                                        // paper that lies still: pinned to the table, or held loosely
  const relax = (X, t, rounds) => {
    for (let k = 0; k < rounds; k++) {
      for (const f of folds) bend(X, f.r, f.t0 + (f.t1 - f.t0) * t, k < rounds * 0.8 ? 0.35 : 0.12);
      for (const i of still) for (let c = 0; c < 3; c++) X[3 * i + c] += hold * (X0[3 * i + c] - X[3 * i + c]);
      for (let pass = 0; pass < 2; pass++) for (const [a, b, l] of rods) {
        const x = X[3 * a] - X[3 * b], y = X[3 * a + 1] - X[3 * b + 1], z = X[3 * a + 2] - X[3 * b + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-9, g = 0.5 * (d - l) / d;
        X[3 * a] -= g * x; X[3 * a + 1] -= g * y; X[3 * a + 2] -= g * z; X[3 * b] += g * x; X[3 * b + 1] += g * y; X[3 * b + 2] += g * z;
      }
    }
  };
  // Run forwards from the start and backwards from the end, then blend, so both ends are exact.
  const run = (from, back) => { const out = [from]; let X = Float64Array.from(from), prev = X; for (let k = 1; k < FRAMES; k++) { const t = k / (FRAMES - 1), next = X.map((x, i) => x + 0.9 * (x - prev[i])); relax(next, back ? 1 - t : t, ROUNDS); if (move.pin) still.forEach((i) => { for (let c = 0; c < 3; c++) next[3 * i + c] = X0[3 * i + c]; }); prev = X; X = next; out.push(X); } return back ? out.reverse() : out; };
  const A = run(X0, false), B = run(X1, true), size = (X) => Math.max(...rods.map(([a, b, l]) => Math.abs(Math.hypot(X[3 * a] - X[3 * b], X[3 * a + 1] - X[3 * b + 1], X[3 * a + 2] - X[3 * b + 2]) - l)));
  let strain = 0, gap = 0;
  const frames = A.map((X, k) => {
    const t = k / (FRAMES - 1), s = Math.min(1, Math.max(0, (t - 0.25) / 0.5)), w = s * s * (3 - 2 * s), Y = new Float32Array(X.length);
    for (let i = 0; i < X.length; i++) { Y[i] = X[i] + (B[k][i] - X[i]) * w; if (w > 0 && w < 1) gap = Math.max(gap, Math.abs(B[k][i] - X[i])); }
    strain = Math.max(strain, size(Y)); return Y;
  });
  return { frames, index, strain, gap, points: pts.length, rods: rods.length };
}

/** Push the fold at edge a-b, between corners c and d, towards an angle. */
function bend(X, [a, b, c, d], target, k) {
  const P = (i) => [X[3 * i], X[3 * i + 1], X[3 * i + 2]], pa = P(a), pb = P(b), e = v.sub(pb, pa), L = v.len(e); if (L < 1e-7) return;
  const u = v.mul(e, 1 / L), ac = v.sub(P(c), pa), ad = v.sub(P(d), pa), sc = v.dot(ac, u), sd = v.dot(ad, u);
  const hc = v.sub(ac, v.mul(u, sc)), hd = v.sub(ad, v.mul(u, sd)), lc = v.len(hc), ld = v.len(hd); if (lc < 1e-6 || ld < 1e-6) return;
  const nc = v.mul(v.cross(u, hc), 1 / lc), nd = v.mul(v.cross(hd, u), 1 / ld);                 // fronts of the two faces (c lies on the left of a-b)
  let t = -Math.atan2(v.dot(v.cross(nc, nd), u), v.dot(nc, nd)) - target; while (t > Math.PI) t -= 2 * Math.PI; while (t < -Math.PI) t += 2 * Math.PI;
  t = Math.max(-0.5, Math.min(0.5, t)) * k;
  // moving c along its front closes the fold; the two axis corners take the opposite push
  const wc = 1 / lc, wd = 1 / ld, tc = sc / L, td = sd / L, ga = [(1 - tc) * wc, (1 - td) * wd], gb = [tc * wc, td * wd];
  const sum = wc * wc + wd * wd + ga[0] ** 2 + ga[1] ** 2 + gb[0] ** 2 + gb[1] ** 2 || 1, g = -t / sum;
  for (let i = 0; i < 3; i++) {
    X[3 * c + i] += g * wc * nc[i]; X[3 * d + i] += g * wd * nd[i];
    X[3 * a + i] -= g * (ga[0] * nc[i] + ga[1] * nd[i]); X[3 * b + i] -= g * (gb[0] * nc[i] + gb[1] * nd[i]);
  }
}

/**
 * Reverse fold. The spine of the moving end swings in the plane of the model, and its two halves open just
 * enough to keep their shape. The paper next to the crease bulges out and comes back.
 */
function reversing(move, E) {
  const { at: S, tip, crease, flip, faces: role } = move.reverse, turn = Math.sign(tip[0] * crease[1] - tip[1] * crease[0]), side = [-tip[1] * turn, tip[0] * turn];
  const a0 = Math.acos(tip[0] * crease[0] + tip[1] * crease[1]), k0 = tip[0] * crease[1] - tip[1] * crease[0], O = [S[0], S[1], 0];
  return (t, write) => {
    // Opened by b, the end keeps its exact shape but the paper beside it has to stretch. Real paper meets half way.
    const phi = 2 * a0 * t, b = OPEN * Math.acos(Math.min(1, Math.max(-1, Math.cos(a0) / Math.cos(phi - a0))));
    const T = [tip[0] * Math.cos(phi) + side[0] * Math.sin(phi), tip[1] * Math.cos(phi) + side[1] * Math.sin(phi), 0];
    const edge = [-1, 1].map((z) => [crease[0] * Math.cos(b), crease[1] * Math.cos(b), z * flip * Math.sin(b)]);
    move.faces.forEach((f, n) => {
      const r = role[n], q = E[n].q0 + (E[n].q1 - E[n].q0) * t, P = f.poly.map((p) => put(E[n].E0, p)); if (!r) { write(n, P, front(E[n].E0), q); return; }
      const e = edge[r.high ? 1 : 0];
      const c = P.map((p) => {
        const x = p[0] - S[0], y = p[1] - S[1], along = (x * crease[1] - y * crease[0]) / k0, over = (tip[0] * y - tip[1] * x) / k0;    // p = along * tip + over * crease
        if (r.moves) return v.add(O, v.add(v.mul(T, along), v.mul(e, over)));
        return Math.abs(along) < 1e-5 ? v.add(O, v.mul(e, over)) : p;
      });
      write(n, c, facing(c), q);
    });
  };
}
const facing = (c) => { let n = [0, 0, 0]; for (let m = 1; m < c.length - 1; m++) n = v.add(n, v.cross(v.sub(c[m], c[0]), v.sub(c[m + 1], c[0]))); return v.unit(n); };

/**
 * Everything the page needs to draw a move at any moment: at(t, write) calls write(face, corners, front, height)
 * with t from 0 to 1. Solved moves are worked out once, when they are first shown.
 */
export function player(move) {
  const E = ends(move);
  if (move.kind === 'reverse') return { at: reversing(move, E) };
  if (move.kind === 'rigid') return { at(t, write) { move.faces.forEach((f, k) => { const P = carry(move.rigid.motion(move.rigid.names[k], t), E[k].E0); write(k, f.poly.map((p) => put(P, p)), front(P), E[k].q0 + (E[k].q1 - E[k].q0) * t); }); } };
  if (move.kind !== 'solve') return {
    at(t, write) { move.faces.forEach((f, k) => { let P = E[k].E0; f.trail.forEach((h) => { P = hinge(P, h, t); }); write(k, f.poly.map((p) => put(P, p)), front(P), E[k].q0 + (E[k].q1 - E[k].q0) * t); }); },
  };
  const S = solve(move);
  return {
    solved: S,
    at(t, write) {
      const x = Math.min(FRAMES - 1.0001, Math.max(0, t * (FRAMES - 1))), i = Math.floor(x), r = x - i, A = S.frames[i], B = S.frames[i + 1];
      move.faces.forEach((f, k) => {
        const c = S.index[k].map((j) => [0, 1, 2].map((d) => A[3 * j + d] + (B[3 * j + d] - A[3 * j + d]) * r));
        write(k, c, facing(c), E[k].q0 + (E[k].q1 - E[k].q0) * t);
      });
    },
  };
}
