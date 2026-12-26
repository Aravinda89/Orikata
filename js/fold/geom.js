// Plane geometry for folding. Points are [x, y], polygons are convex and counter-clockwise,
// lines are [point, point], and an isometry is [a, b, c, d, e, f]: x' = ax + cy + e, y' = bx + dy + f.

export const EPS = 1e-6;
export const ID = [1, 0, 0, 1, 0, 0];

export const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
export const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
export const scale = (p, k) => [p[0] * k, p[1] * k];
export const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
export const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
export const dist = (p, q) => { const x = p[0] - q[0], y = p[1] - q[1]; return Math.sqrt(x * x + y * y); };        // Math.hypot is much slower
export const cross = (u, v) => u[0] * v[1] - u[1] * v[0];
export const dot = (u, v) => u[0] * v[0] + u[1] * v[1];
export const unit = (u) => scale(u, 1 / Math.sqrt(u[0] * u[0] + u[1] * u[1]));

export const ap = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
/** mul(m, n) applies n first, then m. */
export const mul = (m, n) => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];
export const det = (m) => m[0] * m[3] - m[1] * m[2];
export const inv = (m) => {
  const k = det(m), a = m[3] / k, b = -m[1] / k, c = -m[2] / k, d = m[0] / k;
  return [a, b, c, d, -(a * m[4] + c * m[5]), -(b * m[4] + d * m[5])];
};
export const sameIso = (m, n) => m.every((v, i) => Math.abs(v - n[i]) < 1e-5);

/** Mirror in a line. */
export const mirror = ([p, q]) => {
  const [x, y] = unit(sub(q, p)), a = x * x - y * y, b = 2 * x * y;
  return [a, b, b, -a, p[0] - a * p[0] - b * p[1], p[1] - b * p[0] + a * p[1]];
};
/** Turn by an angle in degrees about a point. */
export const turn = (deg, about = [0, 0]) => {
  const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
  return [c, s, -s, c, about[0] - c * about[0] + s * about[1], about[1] - s * about[0] - c * about[1]];
};

/** Signed distance of a point from a line; positive on its left. */
export const side = ([p, q], r) => { const x = q[0] - p[0], y = q[1] - p[1]; return (x * (r[1] - p[1]) - y * (r[0] - p[0])) / Math.sqrt(x * x + y * y); };

export const area = (poly) => { let a = 0; for (let i = 0; i < poly.length; i++) a += cross(poly[i], poly[(i + 1) % poly.length]); return a / 2; };
export const centre = (poly) => {
  let x = 0, y = 0, a = 0;
  for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], k = cross(p, q); a += k; x += (p[0] + q[0]) * k; y += (p[1] + q[1]) * k; }
  return [x / (3 * a), y / (3 * a)];
};
const tidy = (poly) => poly.filter((p, i) => dist(p, poly[(i + 1) % poly.length]) > EPS);

/** Cut a convex polygon by a line: [part on the left, part on the right], null where there is none. */
export function cut(poly, line) {
  const L = [], R = [], s = poly.map((p) => { const d = side(line, p); return Math.abs(d) < 1e-7 ? 0 : d; });
  poly.forEach((p, i) => {
    const j = (i + 1) % poly.length;
    if (s[i] >= 0) L.push(p); if (s[i] <= 0) R.push(p);
    if (s[i] * s[j] < 0) { const x = lerp(p, poly[j], s[i] / (s[i] - s[j])); L.push(x); R.push(x); }
  });
  const ok = (P) => { P = tidy(P); return P.length > 2 && Math.abs(area(P)) > 1e-7 ? P : null; };
  return [ok(L), ok(R)];
}

/** Make a polygon counter-clockwise again after a mirror. */
export const ccw = (poly) => (area(poly) < 0 ? [...poly].reverse() : poly);

/** Is the point strictly inside a counter-clockwise convex polygon? */
export const inside = (poly, p, margin = 1e-5) => poly.every((a, i) => side([a, poly[(i + 1) % poly.length]], p) > margin);

/** Overlap of two counter-clockwise convex polygons, or null. */
export function overlap(A, B) {
  let P = A;
  for (let i = 0; i < B.length && P; i++) P = cut(P, [B[i], B[(i + 1) % B.length]])[0];
  return P;
}

/** The part two segments share when they lie on one line, or null. */
export function shared([a, b], [c, d]) {
  const L = dist(a, b); if (L < EPS) return null;
  const u = scale(sub(b, a), 1 / L);
  if (Math.abs(cross(u, sub(c, a))) > 1e-5 || Math.abs(cross(u, sub(d, a))) > 1e-5) return null;
  const s = dot(u, sub(c, a)), t = dot(u, sub(d, a)), lo = Math.max(0, Math.min(s, t)), hi = Math.min(L, Math.max(s, t));
  return hi - lo > 1e-5 ? [add(a, scale(u, lo)), add(a, scale(u, hi))] : null;
}

export const meet = ([p, q], [r, s]) => {
  const u = sub(q, p), v = sub(s, r), k = cross(sub(r, p), v) / cross(u, v);
  return add(p, scale(u, k));
};

// ---------- ways to name a fold line, the way a folder would ----------
/** The line that brings point a onto point b. */
export const bring = (a, b) => { const m = mid(a, b), d = sub(b, a); return [m, [m[0] - d[1], m[1] + d[0]]]; };
/** The line through p that halves the angle between the directions to a and b. */
export const halve = (p, a, b) => [p, add(p, add(unit(sub(a, p)), unit(sub(b, p))))];
/** The line through p at an angle in degrees (0 = to the right, 90 = up). */
export const ray = (p, deg) => [p, [p[0] + Math.cos(deg * Math.PI / 180), p[1] + Math.sin(deg * Math.PI / 180)]];
export const across = (y) => [[-1, y], [1, y]];
export const upright = (x) => [[x, -1], [x, 1]];
