// The folding engine. A sheet is a stack of faces, bottom to top. Each face keeps its outline on the
// flat paper (poly) and where it lies now (m, an isometry). A fold cuts faces along a line, mirrors the
// part that moves and puts it in a new place in the stack. Nothing is drawn by hand: every picture on
// the page comes from these folds, and check() proves that the paper never tears or passes through itself.
import { EPS, ID, across, add, ap, area, bring, centre, cut, ccw, det, dist, halve, inside, inv, lerp, mid, meet, mirror, mul, overlap, sameIso, scale, shared, side, sub, turn, unit, dot } from './geom.js';
import { GAP, angleOf, carry, flatPlace, front, frame, layOut, middle, put, vec } from './space.js';

const placed = (f) => (f.at ??= ccw(f.poly.map((p) => ap(f.m, p))));
const edges = (poly) => poly.map((p, i) => [p, poly[(i + 1) % poly.length]]);
const box = (P) => { let a = 9, b = 9, c = -9, d = -9; for (const [x, y] of P) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
const apart = (A, B) => A[0] > B[2] + EPS || B[0] > A[2] + EPS || A[1] > B[3] + EPS || B[1] > A[3] + EPS;

const known = new WeakMap();                                // the joints of a finished move, kept for the next one
/** Every pair of faces that share an edge on the flat paper: { i, j, seg, flat }. */
export function joints(faces) {
  if (known.has(faces)) return known.get(faces);
  const out = [], boxes = faces.map((f) => box(f.poly));
  for (let i = 0; i < faces.length; i++) for (let j = i + 1; j < faces.length; j++) {
    if (apart(boxes[i], boxes[j])) continue;
    for (const e of edges(faces[i].poly)) for (const g of edges(faces[j].poly)) {
      const seg = shared(e, g); if (seg) out.push({ i, j, seg, flat: sameIso(faces[i].m, faces[j].m) });
    }
  }
  return out;
}

/** Faces joined by an unfolded crease form one layer. Returns a layer number for each face. */
export function layers(faces, js = joints(faces)) {
  const g = faces.map((_, i) => i), root = (i) => { while (g[i] !== i) i = g[i]; return i; };
  js.forEach((k) => { if (k.flat) g[root(k.i)] = root(k.j); });
  return faces.map((_, i) => root(i));
}

/** Height of each face in the stack, counted in layers of paper. */
export function heights(faces, js = joints(faces)) {
  const g = layers(faces, js), over = [], boxes = faces.map((f) => box(placed(f)));
  for (let i = 0; i < faces.length; i++) for (let j = 0; j < i; j++) {
    if (g[i] === g[j] || apart(boxes[i], boxes[j])) continue;
    if (overlap(placed(faces[i]), placed(faces[j]))) over.push([j, i]);
  }
  const rise = (g) => { const z = g.map(() => 0); for (let n = 0; n <= faces.length; n++) { let moved = false; for (const [lo, hi] of over) if (z[g[hi]] < z[g[lo]] + 1) { z[g[hi]] = z[g[lo]] + 1; moved = true; } if (!moved) return g.map((k) => z[k]); } return null; };
  // layers that lie on each other in a circle, like the points of a pinwheel, have no single height: count their faces instead
  return rise(g) || rise(faces.map((_, i) => i));
}

/** Does any part of a segment run through the inside of a convex polygon? */
function runsInside([a, b], poly) {
  let lo = 0, hi = 1;
  for (const e of edges(poly)) {
    const s = side(e, a) - 1e-4, t = side(e, b) - 1e-4; if (s <= 0 && t <= 0) return false;
    if (s < 0) lo = Math.max(lo, s / (s - t)); else if (t < 0) hi = Math.min(hi, s / (s - t));
  }
  return (hi - lo) * dist(a, b) > 2e-3;
}

/** Look for tears and for layers that pass through each other. Returns a list of problems. */
export function check(faces) {
  const js = joints(faces), bad = [], where = (p) => `(${p.map((v) => v.toFixed(3)).join(', ')})`;
  const total = faces.reduce((a, f) => a + area(f.poly), 0);
  for (const { i, j, seg } of js) for (const p of seg) {
    const a = ap(faces[i].m, p), b = ap(faces[j].m, p);
    if (dist(a, b) > 1e-4) bad.push(`tear of ${dist(a, b).toFixed(3)} at paper point ${where(p)}`);
  }
  // each joint as it lies now, with the side of its line that each face is on
  const lie = js.map((k) => ({ ...k, now: k.seg.map((p) => ap(faces[k.i].m, p)) }));
  for (const k of lie) {
    k.si = side(k.now, centre(placed(faces[k.i]))) > 0; k.sj = side(k.now, centre(placed(faces[k.j]))) > 0;
    if (!k.flat && k.si !== k.sj) bad.push(`a joint at ${where(k.now[0])} is neither flat nor folded`);
    if (k.flat) continue;
    const lo = Math.min(k.i, k.j), hi = Math.max(k.i, k.j), m = mid(...k.now);
    for (let c = lo + 1; c < hi; c++) if (runsInside(k.now, placed(faces[c]))) bad.push(`layer ${c} passes through the fold between ${lo} and ${hi} at ${where(m)}`);
  }
  for (let a = 0; a < lie.length; a++) for (let b = a + 1; b < lie.length; b++) {
    const A = lie[a], B = lie[b]; if (!shared(A.now, B.now)) continue;
    const sA = side(A.now, centre(placed(faces[B.i]))) > 0, sB = side(A.now, centre(placed(faces[B.j]))) > 0;
    if (!A.flat && !B.flat) {
      if (A.si !== sA) continue;
      const [p, q] = [Math.min(A.i, A.j), Math.max(A.i, A.j)], [r, s] = [Math.min(B.i, B.j), Math.max(B.i, B.j)];
      if ((p < r && r < q && q < s) || (r < p && p < s && s < q)) bad.push(`two folds cross at ${where(mid(...A.now))} (layers ${p}-${q} and ${r}-${s})`);
    } else if (A.flat && B.flat) {
      const [x, y] = sA === A.si ? [B.i, B.j] : [B.j, B.i];
      if ((x < A.i) !== (y < A.j)) bad.push(`two flat layers cross at ${where(mid(...A.now))} (${A.i}/${A.j} and ${x}/${y})`);
    } else {
      const F = A.flat ? B : A, L = A.flat ? A : B, s0 = side(F.now, centre(placed(faces[L.i]))) > 0, c = s0 === F.si ? L.i : L.j;
      if (c > Math.min(F.i, F.j) && c < Math.max(F.i, F.j)) bad.push(`flat layer ${c} is caught in the fold between ${F.i} and ${F.j} at ${where(mid(...F.now))}`);
    }
  }
  return { bad: [...new Set(bad)], area: total };
}

/** Everything joined to the seed pieces, without crossing any of the lines (as they lie now) or entering `stop`. */
function spread(parts, seeds, lines, stop) {
  const js = joints(parts).filter((k) => { const now = k.seg.map((x) => ap(parts[k.i].m, x)); return !lines.some((l) => now.every((x) => Math.abs(side(l, x)) < 1e-4)); });
  const set = new Set(seeds), todo = [...seeds];
  while (todo.length) {
    const p = parts.indexOf(todo.pop());
    for (const k of js) { const q = k.i === p ? k.j : k.j === p ? k.i : -1; if (q < 0 || set.has(parts[q]) || parts[q] === stop) continue; set.add(parts[q]); todo.push(parts[q]); }
  }
  return set;
}

/** Join pieces of one line that touch, so that a fold line is drawn once. */
function merge(segs) {
  const out = [];
  for (const s of segs) {
    let [a, b] = s;
    for (let i = 0; i < out.length; i++) {
      const [c, d] = out[i], u = unit(sub(b, a));
      if (Math.abs(side([a, b], c)) > 1e-4 || Math.abs(side([a, b], d)) > 1e-4) continue;
      const t = [0, dot(u, sub(b, a)), dot(u, sub(c, a)), dot(u, sub(d, a))], lo = Math.min(t[2], t[3]), hi = Math.max(t[2], t[3]);
      if (lo > t[1] + 1e-4 || hi < -1e-4) continue;
      const p = [a, b, c, d]; let x = 0, y = 0; t.forEach((v, k) => { if (v < t[x]) x = k; if (v > t[y]) y = k; });
      a = p[x]; b = p[y]; out.splice(i, 1); i = -1;
    }
    out.push([a, b]);
  }
  return out;
}

export class Folding {
  /** outline: corners of the sheet. m: how it lies at the start. */
  constructor({ outline = [[-1, -1], [1, -1], [1, 1], [-1, 1]], m = ID } = {}) {
    this.outline = outline; this.faces = [{ poly: outline, m }]; this.marks = []; this.steps = []; this.moves = []; this.held = false; this.start();
  }

  // ---------- steps and moves ----------
  /** One numbered step of the lesson. do(this) makes the folds. */
  step(info, make) {
    this.moves = []; const before = this.faces, marks = this.marks;
    try { make?.(this); } catch (e) { e.message = `step ${this.steps.length + 1} "${info.title}": ${e.message}`; throw e; }
    this.steps.push({ ...info, moves: this.moves, before, marksBefore: marks, after: this.faces, marks: this.marks });
    return this;
  }
  start(js = joints(this.faces), z = heights(this.faces, js)) { this.faces = this.faces.map((f, i) => ({ poly: f.poly, m: f.m, tag: f.tag, half: f.half, pose: f.pose, E: f.E, q: f.q, m0: f.m, z0: z[i], trail: [] })); known.set(this.faces, js); this.lines = []; this.arrows = []; }
  /** Finish a move: note where each face came from and where it went. */
  commit(kind) {
    if (this.held) return;
    const js = joints(this.faces), z = heights(this.faces, js);
    this.moves.push({ kind, faces: this.faces.map((f, i) => ({ poly: f.poly, m0: f.m0, z0: f.z0, m1: f.m, z1: z[i], trail: f.trail, pose: f.pose })), joints: js, lines: this.lines.flatMap((l) => merge(l.segs).map((s) => ({ seg: s, type: l.type }))), arrows: this.arrows, marks: this.marks });
    if (kind === 'tilt') this.faces.forEach((f) => { f.pose = [...(f.pose || []), ...f.trail]; });
    this.start(js, z);
  }
  /** Several folds that happen at the same time. */
  together(make) { this.held = true; make(this); this.held = false; this.commit('hinge'); return this; }

  // ---------- choosing paper ----------
  /** Cut every face by the line and find what moves: the top n layers at a point, and all paper joined to them. */
  pick(line, at, n, from) {
    const s = Math.sign(side(line, at)), g = layers(this.faces);
    const parts = this.faces.flatMap((f, i) => cut(f.poly, line.map((p) => ap(inv(f.m), p))).map((poly, k) => {
      if (!poly) return null; const now = ccw(poly.map((p) => ap(f.m, p)));
      return { ...f, poly, i, now, at: undefined, side: Math.sign(side(line, centre(now))) === s, k };
    }).filter(Boolean));
    const here = parts.filter((p) => p.side && inside(p.now, at));
    if (!here.length) throw new Error(`no paper at ${at.map((v) => v.toFixed(3))}`);
    if (from === 'top') here.reverse();
    const seen = []; const seeds = here.filter((p) => { if (!seen.includes(g[p.i])) seen.push(g[p.i]); return seen.length <= n; });
    if (n !== Infinity && seen.length < n) throw new Error(`only ${seen.length} layers at ${at.map((v) => v.toFixed(3))}, not ${n}`);
    const near = parts.filter((p) => p.side), moving = n === Infinity ? new Set(near) : spread(near, seeds, [line]);
    return { parts, moving, sign: s };
  }
  /** Rebuild the stack: whole faces stay whole, cut faces become two. */
  rebuild(parts, moving) {
    const hit = new Set([...moving].map((p) => p.i)), done = new Set(), rest = [];
    for (const p of parts) {
      if (moving.has(p)) continue;
      if (hit.has(p.i)) rest.push(p); else if (!done.has(p.i)) { done.add(p.i); rest.push({ ...this.faces[p.i], i: p.i }); }
    }
    return { rest, go: parts.filter((p) => moving.has(p)) };
  }
  /** Fold lines to draw, and crease marks to leave on the paper. */
  note(line, go, type, arrow) {
    const segs = [], marks = [];
    go.forEach((p) => edges(p.poly).forEach((e) => {
      const now = e.map((q) => ap(p.m, q));
      if (now.every((q) => Math.abs(side(line, q)) < 1e-5)) { segs.push(now); marks.push(e); }
    }));
    this.lines.push({ segs, type }); this.marks = [...this.marks, ...marks];
    if (arrow !== false) {
      // one arrow for each separate piece, from the middle of its farthest edge
      const js = joints(go), g = go.map((_, i) => i), root = (i) => { while (g[i] !== i) i = g[i]; return i; }; js.forEach((k) => { g[root(k.i)] = root(k.j); });
      const tips = arrow ? [arrow] : [...new Set(go.map((_, i) => root(i)))].map((r) => {
        let ends = [], d = 0; go.forEach((p, i) => { if (root(i) === r) p.now.forEach((q) => { const e = Math.abs(side(line, q)); if (e > d + 1e-4) { d = e; ends = [q]; } else if (e > d - 1e-4) ends.push(q); }); });
        return scale(ends.reduce((s, q) => add(s, q), [0, 0]), 1 / ends.length);
      });
      tips.forEach((a) => { const to = ap(mirror(line), a); if (!this.arrows.some((b) => dist(a, b.from) < 0.05 && dist(to, b.to) < 0.05)) this.arrows.push({ from: a, to, type }); });
    }
    return marks;
  }

  // ---------- simple folds ----------
  /**
   * Fold along a line. move: a point on the part that moves. layers: how many layers at that point
   * (default all). tuck: { at, under } puts the flap below the top `under` layers at a point. tag: a name for the part that moves.
   */
  fold(line, { move, layers: n = Infinity, from, dir = 'valley', tuck, behind, arrow, tag } = {}) {
    from ??= dir === 'valley' ? 'top' : 'bottom';
    const { parts, moving, sign } = this.pick(line, move, n, from), { rest, go } = this.rebuild(parts, moving), R = mirror(line);
    this.note(line, go, dir, arrow);
    const hinge = { line, sign, up: dir === 'valley' ? 1 : -1, angle: 180 };
    const moved = go.map((p) => ({ ...p, tag: tag ?? p.tag, m: mul(R, p.m), at: undefined, trail: [...p.trail, hinge] })).reverse();
    let k = dir === 'valley' ? rest.length : 0;
    if (behind) k = rest.findIndex((f) => go.some((p) => p.i === f.i));                    // tucked in right behind its own layer
    if (tuck) {
      const g = layers(rest), here = rest.map((f, i) => i).filter((i) => inside(placed(rest[i]), tuck.at)).reverse(), seen = [];
      for (const i of here) { if (!seen.includes(g[i])) seen.push(g[i]); if (seen.length <= tuck.under) k = i; }
    }
    this.faces = [...rest.slice(0, k), ...moved, ...rest.slice(k)];
    this.commit('hinge'); return this;
  }
  valley(line, o) { return this.fold(line, { ...o, dir: 'valley' }); }
  mountain(line, o) { return this.fold(line, { ...o, dir: 'mountain' }); }

  /** Fold and unfold, leaving a crease. */
  crease(line, o = {}) {
    const before = this.faces, dir = o.dir || 'valley'; this.fold(line, { ...o, dir });
    this.moves.push({ ...this.moves.at(-1), back: true, lines: [], arrows: [] });
    this.faces = before; this.start(); return this;
  }
  /** Undo the folds of the last n steps, so the paper is open again with its creases. */
  unfold(n) {
    const past = this.steps.slice(-n), moves = past.flatMap((s) => s.moves).filter((m) => m.kind !== 'solve');
    moves.reverse().forEach((m) => this.moves.push({ ...m, back: !m.back, lines: [], arrows: [], quick: true }));
    this.faces = past[0].before; this.start(); return this;
  }
  /** Turn the whole model over, like a page. at: where the axis is (default the middle of the model). */
  turnOver(axis = 'upright', at) {
    const b = box(this.faces.flatMap((f) => placed(f))), c = at ?? (axis === 'upright' ? (b[0] + b[2]) / 2 : (b[1] + b[3]) / 2);
    const line = axis === 'upright' ? [[c, -1], [c, 1]] : [[-1, c], [1, c]], R = mirror(line);
    const far = axis === 'upright' ? [b[0], (b[1] + b[3]) / 2] : [(b[0] + b[2]) / 2, b[3]], sign = Math.sign(side(line, far));
    this.faces = this.faces.map((f) => ({ ...f, m: mul(R, f.m), at: undefined, trail: [{ line, sign, up: 1, angle: 180 }] })).reverse();
    this.commit('turn'); return this;
  }
  /** Turn the model on the table, in degrees anticlockwise. */
  spin(deg) {
    const b = box(this.faces.flatMap((f) => placed(f))), about = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], R = turn(deg, about);
    this.faces = this.faces.map((f) => ({ ...f, m: mul(R, f.m), at: undefined, trail: [{ spin: deg, about }] }));
    this.commit('turn'); return this;
  }

  // ---------- folds that open the paper ----------
  /** Reverse fold: the end of a flap swings between its own layers, or outside around them. */
  reverse(line, { move, layers: n = Infinity, skip = 0, outside = false, arrow } = {}) {
    const g = layers(this.faces), here = this.faces.map((f, i) => i).filter((i) => inside(placed(this.faces[i]), move)).reverse();
    const order = []; here.forEach((i) => { if (!order.includes(g[i])) order.push(g[i]); });
    const flap = order.slice(skip, n === Infinity ? undefined : skip + n); if (flap.length % 2) throw new Error(`a flap to reverse needs an even number of layers, found ${flap.length}`);
    const { parts, sign } = this.pick(line, move, Infinity), near = parts.filter((p) => p.side), moving = spread(near, near.filter((p) => flap.includes(g[p.i]) && inside(p.now, move)), [line]);
    const { rest, go } = this.rebuild(parts, moving), R = mirror(line), half = flap.slice(0, flap.length / 2);
    const gap = Math.min(...here.filter((i) => half.includes(g[i])));                       // first face of the front half
    this.note(line, go, outside ? 'valley' : 'mountain', arrow);
    const role = this.swinging(line, go, gap);
    const flip = (list) => list.map((p) => ({ ...p, m: mul(R, p.m), at: undefined, went: true })).reverse(), low = flip(go.filter((p) => p.i < gap)), high = flip(go.filter((p) => p.i >= gap));
    if (outside) this.faces = [...low, ...rest, ...high];
    else {
      // the end goes between the two halves; where other paper lies there too, take the place that crosses nothing
      const below = Math.max(...here.filter((i) => flap.includes(g[i]) && !half.includes(g[i]))), first = rest.filter((f) => f.i <= below).length, last = rest.filter((f) => f.i < gap).length;
      const at = (k) => [...rest.slice(0, k), ...low, ...high, ...rest.slice(k)]; let best = null;
      for (let k = first; k <= last && !(best && !best.n); k++) { const faces = at(k), n = first === last ? 0 : check(faces).bad.length; if (!best || n < best.n) best = { faces, n }; }
      this.faces = best.faces;
    }
    role.faces = this.faces.map((f) => role.of(f)); this.commit('reverse'); this.moves.at(-1).reverse = role; return this;
  }
  /** What a reverse fold needs to move: where the spine meets the crease, and the two directions from there. */
  swinging(line, go, gap) {
    const spine = joints(go).find((k) => (go[k.i].i < gap) !== (go[k.j].i < gap)); if (!spine) throw new Error('the flap has no spine to reverse');
    const pts = joints(go).filter((k) => (go[k.i].i < gap) !== (go[k.j].i < gap)).flatMap((k) => k.seg.map((p) => ap(go[k.i].m, p)));
    const by = pts.map((p) => [Math.abs(side(line, p)), p]).sort((a, b) => a[0] - b[0]), at = by[0][1], tip = unit(sub(by.at(-1)[1], at));
    let far = at; go.forEach((p) => p.now.forEach((q) => { if (Math.abs(side(line, q)) < 1e-5 && dist(q, at) > dist(far, at)) far = q; }));
    const cutFaces = new Set(go.map((p) => p.i));
    // an outside reverse fold turns towards the folded edge, so its crease runs back into the model
    let crease = unit(sub(far, at)), flip = 1; if (dot(crease, tip) < 0) { crease = scale(crease, -1); flip = -1; }
    return { at, tip, crease, flip, of: (f) => (f.went ? { moves: true, high: f.i >= gap } : f.k !== undefined && cutFaces.has(f.i) ? { moves: false, high: f.i >= gap } : null) };
  }

  /**
   * Squash fold: the top flap (two layers, joined along its outer edge) stands up, opens and is pressed flat.
   * from: the closed point the creases meet at. hinge: a second point on the line the flap turns on.
   * edge: a second point on the flap's outer edge, which lands on the hinge line.
   */
  squash({ from: O, hinge: H, edge: S }) {
    const h = [O, H], b = halve(O, H, S), Mh = mirror(h), probe = lerp(lerp(O, H, 0.2), lerp(O, S, 0.4), 0.7);
    const { parts } = this.pick(h, probe, Infinity), g = layers(this.faces), right = parts.filter((p) => p.side), here = right.filter((p) => inside(p.now, probe)).reverse();
    const T = here[0], B = here.find((p) => g[p.i] !== g[T.i]); if (!B) throw new Error('squash needs two layers');
    const top = spread(right, [T], [[O, S], h], B), bot = spread(right, [B], [[O, S], h], T), moving = new Set([...top, ...bot]), { rest, go } = this.rebuild(parts, moving);
    const Mb = mirror(b), near = Math.sign(side(b, H)), nearT = [], farT = [], nearB = [], farB = [];
    go.forEach((p) => {
      const isTop = top.has(p);
      cut(p.poly, b.map((q) => ap(inv(p.m), q))).forEach((poly) => {
        if (!poly) return; const f = { ...p, poly, at: undefined }, close = Math.sign(side(b, centre(poly.map((q) => ap(p.m, q))))) === near;
        if (isTop) { (close ? nearT : farT).push({ ...f, m: mul(close ? Mh : mul(Mh, Mb), p.m) }); } else (close ? nearB : farB).push({ ...f, m: close ? p.m : mul(Mb, p.m) });
      });
    });
    const all = [...go].map((p) => ({ ...p })), segs = [], marks = [];
    [...farT, ...farB].forEach((f) => edges(f.poly).forEach((e) => { const l0 = e.map((q) => ap(all.find((p) => p.i === f.i).m, q)); if (l0.every((q) => Math.abs(side(b, q)) < 1e-5)) { segs.push(l0); marks.push(e); } }));
    this.lines.push({ segs, type: 'valley' }); this.marks = [...this.marks, ...marks]; this.arrows.push({ from: lerp(O, S, 0.8), to: ap(Mh, lerp(O, S, 0.8)), type: 'open' });
    const at = rest.filter((f) => f.i < Math.min(...[...bot].map((p) => p.i))).length;
    this.faces = [...rest.slice(0, at), ...nearB, ...rest.slice(at), ...nearT.reverse(), ...farB.reverse(), ...farT];
    this.commit('solve'); return this;
  }

  /**
   * Petal fold: the front layer's point (tip) lifts over the line k1-k2 while its two sides come to the middle.
   * foot: where the side creases of the layer underneath end (the tip itself, unless given).
   */
  petal({ tip, k1, k2, foot = tip, probe = add(lerp(mid(k1, k2), tip, 0.4), scale(sub(k2, k1), 0.02)) }) {
    const g = layers(this.faces), hinge = [k1, k2], Mh = mirror(hinge), low = Math.sign(side(hinge, tip));
    const top = this.faces.map((f, i) => i).filter((i) => inside(placed(this.faces[i]), probe)).pop(); if (top === undefined) throw new Error('no paper to petal fold');
    const G = g[top], stay = [], side1 = [], middle = [], under = [], others = [];
    const js = joints(this.faces), partner = new Map();
    const split = (f, lines) => lines.reduce((ps, l) => ps.flatMap((p) => cut(p, l.map((q) => ap(inv(f.m), q))).filter(Boolean)), [f.poly]);
    const segs = [], marks = [], mark = (f, l) => edges(f.poly).forEach((e) => { const now = e.map((q) => ap(f.old, q)); if (now.every((q) => Math.abs(side(l, q)) < 1e-5)) { segs.push(now); marks.push(e); } });
    this.faces.forEach((f, i) => {
      if (g[i] !== G) return;
      split(f, [hinge, [k1, tip], [k2, tip]]).forEach((poly) => {
        const c = ap(f.m, centre(poly)), p = { ...f, poly, i, at: undefined, old: f.m };
        if (Math.sign(side(hinge, c)) !== low) { stay.push(p); return; }
        const k = [k1, k2].find((q, n) => Math.sign(side([q, tip], c)) !== Math.sign(side([q, tip], n ? k1 : k2)));
        if (!k) { middle.push({ ...p, m: mul(Mh, f.m) }); return; }
        const s = { ...p, m: mul(mul(Mh, mirror([k, tip])), f.m), k }; side1.push(s);
      });
    });
    // the layers under the two sides, joined to them along the outer edges
    js.forEach(({ i, j, flat, seg }) => {
      if (flat || (g[i] === G) === (g[j] === G)) return; const a = g[i] === G ? i : j, b = a === i ? j : i;
      const end = seg.map((q) => ap(this.faces[a].m, q)).sort((x, y) => low * (side(hinge, y) - side(hinge, x)))[0], k = low * side(hinge, end) < 1e-4 ? null : [k1, k2].find((q) => side([q, tip], end) * side([q, tip], q === k1 ? k2 : k1) < -1e-6);
      if (k && b < a) partner.set(b, k);
    });
    // the partner's own layer may be cut into several faces already
    [...partner].forEach(([b, k]) => this.faces.forEach((f, i) => { if (g[i] === g[b] && !partner.has(i)) partner.set(i, k); }));
    this.faces.forEach((f, i) => {
      if (g[i] === G) return; const k = partner.get(i);
      if (!k) { others.push({ ...f, i }); return; }
      const l = [k, foot], inner = Math.sign(side(l, k === k1 ? k2 : k1)), parts = split(f, [l]);
      parts.forEach((poly) => {
        const p = { ...f, poly, i, at: undefined, old: f.m }; if (Math.sign(side(l, ap(f.m, centre(poly)))) === inner) { others.push(parts.length > 1 ? p : { ...f, i }); return; }
        const s = { ...p, m: mul(mirror(l), f.m) }; under.push(s); mark(s, l);
      });
    });
    [...side1, ...middle].forEach((f) => { mark(f, hinge); mark(f, [k1, tip]); mark(f, [k2, tip]); });
    this.lines.push({ segs, type: 'valley' }); this.marks = [...this.marks, ...marks]; this.arrows.push({ from: tip, to: ap(Mh, tip), type: 'valley' });
    const cutAt = others.filter((f) => f.i < top).length;
    this.faces = [...others.slice(0, cutAt), ...stay, ...middle.reverse(), ...under.reverse(), ...side1, ...others.slice(cutAt)];
    this.commit('solve'); return this;
  }

  /**
   * Collapse an open sheet along several folds at once. folds: segments on the table, as they lie now.
   * root: a point on the face that stays. cuts: lines that only divide the sheet. only: which part to fold. order: sample points of the faces, bottom to top.
   */
  collapse({ folds, root, order, arrows = [], cuts = [], only }) {
    const ps = this.faces.flatMap((f) => [...cuts, ...folds].reduce((qs, l) => qs.flatMap((q) => (only && folds.includes(l) && !only(ap(f.m, centre(q))) ? [q] : cut(q, l.map((x) => ap(inv(f.m), x))).filter(Boolean))), [f.poly]).map((poly) => ({ ...f, poly, at: undefined, old: f.m })));
    const js = joints(ps), seen = new Set(), first = ps.findIndex((p) => inside(ccw(p.poly.map((q) => ap(p.old, q))), root)), todo = [first]; seen.add(first);
    while (todo.length) {
      const a = todo.pop();
      for (const k of js) {
        const b = k.i === a ? k.j : k.j === a ? k.i : -1; if (b < 0 || seen.has(b)) continue;
        const flatSeg = k.seg.map((q) => ap(ps[a].old, q)), fold = folds.some((l) => shared(l, flatSeg)), move = mul(ps[a].m, inv(ps[a].old));
        ps[b].m = mul(fold ? mul(mirror(k.seg.map((q) => ap(ps[a].m, q))), move) : move, ps[b].old); seen.add(b); todo.push(b);
      }
    }
    const rank = (p) => { const now = ccw(p.poly.map((q) => ap(p.old, q))), i = order.findIndex((q) => inside(now, q)); return i; };
    const missing = ps.find((p) => rank(p) < 0); if (missing) throw new Error(`no order given for the face round ${ap(missing.old, centre(missing.poly)).map((v) => v.toFixed(2))}`);
    this.lines.push({ segs: folds, type: 'valley' }); this.marks = [...this.marks, ...folds.map((l) => l.map((q) => ap(inv(this.faces[0].m), q)))]; this.arrows.push(...arrows);
    this.faces = ps.sort((a, b) => rank(a) - rank(b)); this.commit('solve'); return this;
  }

  /**
   * Bring the paper from one flat shape to another in one movement. shape: the layers of the new shape as outlines
   * on the open paper, bottom to top; where two of them meet, the paper is folded. root: the layer that stays.
   */
  refold(shape, { root = 0, lines = [], arrows = [] } = {}) {
    const next = shape.map((poly) => ({ poly: ccw(poly) })), js = joints(next.map((f) => ({ ...f, m: ID }))), seen = new Set([root]), todo = [root];
    const home = this.faces.find((f) => inside(f.poly, centre(next[root].poly))); next[root].m = home.m;
    while (todo.length) {
      const a = todo.pop();
      for (const k of js) { const b = k.i === a ? k.j : k.j === a ? k.i : -1; if (b < 0 || seen.has(b)) continue; next[b].m = mul(next[a].m, mirror(k.seg)); seen.add(b); todo.push(b); }
    }
    const old = this.marks; this.marks = [...old, ...js.map((k) => k.seg)];
    this.lines.push(...lines.map((l) => ({ segs: [l.seg], type: l.type || 'valley' }))); this.arrows.push(...arrows);
    this.faces = next.flatMap((n) => this.faces.map((f) => { const poly = overlap(n.poly, f.poly); return poly && { ...f, poly, m: n.m, at: undefined }; }).filter(Boolean));
    this.commit('solve'); this.moves.at(-1).pin = true; return this;
  }

  // ---------- stiff parts that turn together ----------
  /**
   * Move whole blocks of paper as if they were cardboard: nothing bends, so the movement is exact. block(face, index):
   * a name for the block a face belongs to. motion(name, t, z): where the block is at time t, as a turn R and a shift o; z is
   * the height of the hinges in the stack. The tear is measured without the thickness of the paper.
   */
  turning(block, motion, { arrows = [], lines = [] } = {}) {
    const names = this.faces.map(block), js = joints(this.faces); let tear = 0;
    for (let t = 0; t <= 1.001; t += 0.05) { const E = this.faces.map((f, i) => carry(motion(names[i], Math.min(1, t), 0), flatPlace(f.m))); js.forEach((k) => k.seg.forEach((p) => { tear = Math.max(tear, vec.len(vec.sub(put(E[k.i], p), put(E[k.j], p)))); })); }
    this.lines.push(...lines.map((l) => ({ segs: [l.seg], type: l.type || 'valley' }))); this.arrows.push(...arrows); return { names, motion, tear };
  }
  /**
   * Open the pocket of a hat and press it flat the other way: the middles of the front and the back go to the sides,
   * and the two side corners meet in the middle. apex: the closed top. behind: how many layers lie behind the pocket at the
   * point probe; leave it out for the pocket between the two halves that an earlier pocket made.
   */
  pocket({ apex: A, probe, behind }) {
    const line = [A, [A[0], A[1] - 1]], g = layers(this.faces), here = this.faces.map((f, i) => i).filter((i) => inside(placed(this.faces[i]), probe)), seen = [];
    let split = 0; for (const i of here) { if (!seen.includes(g[i])) seen.push(g[i]); if (seen.length > behind) { split = i; break; } }
    const parts = this.faces.flatMap((f, i) => cut(f.poly, line.map((p) => ap(inv(f.m), p))).filter(Boolean).map((poly) => ({ ...f, poly, at: undefined, up: behind === undefined ? f.half > 0 : i >= split })));
    parts.forEach((f) => { f.right = centre(placed(f))[0] > A[0]; f.half = f.right ? 1 : -1; });
    const a = Math.max(...parts.flatMap((f) => placed(f).filter((p) => dist(p, A) > 0.05).map((p) => Math.atan2(Math.abs(p[0] - A[0]), A[1] - p[1])))), S = Math.sin(a), C = Math.cos(a), O = [...A, 0];
    this.faces = parts; const middleLine = joints(parts).filter((k) => parts[k.i].right !== parts[k.j].right).map((k) => k.seg);
    const M = this.turning((f) => `${f.up ? 'front' : 'back'} ${f.right ? 'right' : 'left'}`, (name, t) => {
      // the middle of the front leans out by th while the side corners come in to ph; together they always span the same angle
      const f = name.startsWith('front') ? 1 : -1, r = name.endsWith('right') ? 1 : -1, th = Math.acos(C ** t), ph = Math.acos(Math.min(1, C ** (1 - t))), b = Math.PI / 2 * t, cb = Math.cos(b), sb = Math.sin(b);
      const spin = ([x, y, z]) => [x * cb - z * sb, y, x * sb + z * cb];
      return frame(O, [0, -1, 0], [r * S, -C, 0], O, spin([0, -Math.cos(th), f * Math.sin(th)]), spin([r * Math.sin(ph), -Math.cos(ph), 0]));
    }, { arrows: [{ from: [A[0] + 0.05, probe[1]], to: [A[0] - 0.55 * S, probe[1]], type: 'open' }] });
    parts.forEach((f, i) => { const { R, o } = M.motion(M.names[i], 1); f.m = mul([R[0][0], R[1][0], R[0][1], R[1][1], o[0], o[1]], f.m); f.at = undefined; f.name = M.names[i]; });
    const of = (n) => parts.filter((f) => f.name === n);
    this.faces = [...of('front left').reverse(), ...of('back left'), ...of('front right'), ...of('back right').reverse()]; M.names = this.faces.map((f) => f.name);
    this.marks = [...this.marks, ...middleLine]; this.commit('rigid'); Object.assign(this.moves.at(-1), { rigid: M, tear: M.tear }); return this;
  }

  /**
   * Pull the two outer flaps of a flat square apart, so that they become the ends of a boat. The flaps carry a tag and the
   * rest is the sail. apex: the top. d: from the middle of the square to its side corner. open: how far the sides of the hull turn, in degrees.
   */
  launch({ apex: A, d, open }) {
    const js0 = joints(this.faces), z = heights(this.faces, js0), y = A[1] - d; this.faces.forEach((f, i) => { f.q = z[i] * GAP * Math.sign(det(f.m)); f.z = z[i]; });
    const keel = Math.max(...this.faces.filter((f) => f.half < 0).map((f) => f.z)) * GAP + GAP / 2;
    this.faces = this.faces.flatMap((f) => (f.tag ? [f] : cut(f.poly, across(y).map((p) => ap(inv(f.m), p))).filter(Boolean).map((poly) => ({ ...f, poly, at: undefined }))));
    const M = this.turning((f) => { const [x, h] = centre(placed(f)); return f.tag ? [f.half, Math.sign(x - A[0])] : [f.half, 0, h > y]; }, ([half, end, sail], t, z = keel) => {
      const th = open * Math.PI / 180 * t, c = Math.cos(th), s = half * Math.sin(th), V = [A[0] + end * d, y, z];
      if (sail) return { R: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], o: [0, 0, 0] };
      return end ? frame(V, [-end, -1, 0], [-end, 1, 0], V, [-end, -c, s], [-end * c, 1, 0]) : frame(V, [0, -1, 0], [1, 0, 0], V, [0, -c, s], [1, 0, 0]);
    }, { arrows: [-1, 1].map((e) => ({ from: [A[0] + e * 0.05, A[1] - 0.06], to: [A[0] + e * 2 * d, A[1] - 0.1], type: 'open' })) });
    const js = joints(this.faces), fresh = js.filter((k) => !this.faces[k.i].tag && !this.faces[k.j].tag && k.seg.every((p) => Math.abs(ap(this.faces[k.i].m, p)[1] - y) < 1e-5)).map((k) => k.seg);
    this.moves.push({ kind: 'rigid', joints: js, rigid: M, tear: M.tear, marks: this.marks, arrows: this.arrows, lines: [], faces: this.faces.map((f, i) => { const E0 = flatPlace(f.m); f.E = carry(M.motion(M.names[i], 1), E0); return { poly: f.poly, E0, q0: f.q, E1: f.E, q1: f.q, trail: [] }; }) });
    this.marks = [...this.marks, ...fresh]; return this;
  }

  // ---------- shapes that stand up ----------
  /**
   * Bend the sheet into a solid shape. cuts: { line, where } in paper coordinates, new creases for the faces whose
   * centre passes where(). angle(middle of a joint, along, now): the new fold angle in degrees, + towards the front.
   * stack(centre): which layer a face is, counted from the outside in. path(t, joints): angles on the way, when they are known. root: a paper point on the face that stays.
   */
  raise({ cuts = [], angle, stack = () => 0, root = [0, 0], arrows = [], lines = [], path, settle }) {
    const js0 = joints(this.faces), z = heights(this.faces, js0);
    let fs = this.faces.map((f, i) => ({ ...f, at: undefined, E: f.E || flatPlace(f.m), q: f.q ?? z[i] * GAP * Math.sign(det(f.m)) }));
    cuts.forEach(({ line, where = () => true }) => { fs = fs.flatMap((f) => (where(centre(f.poly)) ? cut(f.poly, line).filter(Boolean).map((poly) => ({ ...f, poly })) : [f])); });
    const js = joints(fs), now = js.map((k) => angleOf(fs[k.i].E, fs[k.i].q, fs[k.j].E, fs[k.j].q, k.seg, middle(fs[k.i].poly))), k0 = fs.findIndex((f) => inside(f.poly, root));
    const want = js.map((k, n) => { const m = mid(...k.seg), a = angle(m, unit(sub(k.seg[1], k.seg[0])), now[n] * 180 / Math.PI); return a === undefined ? now[n] : a * Math.PI / 180; });
    let E1 = layOut(fs, js, k0, fs[k0].E, (n) => want[n]); if (settle) E1 = settle(E1, fs);
    const tear = Math.max(...js.flatMap((k) => k.seg.map((p) => vec.len(vec.sub(put(E1[k.i], p), put(E1[k.j], p))))));
    this.moves.push({
      kind: 'solve', joints: js, tear, root: k0, path, settle, marks: this.marks, arrows, lines: lines.map((l) => ({ ...l, solid: true })),
      faces: fs.map((f, n) => { const q1 = stack(centre(f.poly), Math.sign(front(E1[n])[2])) * GAP; const out = { poly: f.poly, E0: f.E, q0: f.q, E1: E1[n], q1, trail: [] }; f.E = E1[n]; f.q = q1; return out; }),
    });
    this.marks = [...this.marks, ...js.filter((k, n) => Math.abs(want[n]) > 0.01).map((k) => k.seg)]; this.faces = fs; return this;
  }

  // ---------- the finished shape ----------
  /** Fold parts of the finished model only part of the way, to stand it up. Each: { line, move, layers, from, angle }. */
  tilt(list) {
    for (const { line, move, layers: n = Infinity, from = 'top', angle, all } of list) {
      const { parts, moving, sign } = this.pick(line, move, all ? Infinity : n, from), hit = new Set([...moving].map((p) => p.i)), out = [], done = new Set();
      parts.forEach((p) => {
        if (moving.has(p)) out.push({ ...p, at: undefined, trail: [...p.trail, { line, sign, up: Math.sign(angle), angle: Math.abs(angle) }] });
        else if (hit.has(p.i)) out.push(p); else if (!done.has(p.i)) { done.add(p.i); out.push(this.faces[p.i]); }
      });
      this.faces = out;
    }
    this.commit('tilt'); return this;
  }
}

export { bring, halve, det };
