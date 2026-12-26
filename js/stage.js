// The 3D table: draws any moment of any fold. Everything on it is worked out from the step and the time,
// so the slider, the player and the pictures all show exactly the same thing.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { Folding, joints } from './fold/sheet.js';
import { ends, player } from './fold/motion.js';
import { GAP, angleOf, front, middle, put, vec } from './fold/space.js';
import { overlap, shared } from './fold/geom.js';

const TRIS = 4000, LINES = 6000, WHITE = '#fdfcf8', INK = '#14162a';
const smooth = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

// How the model lies on the table (which way its x, y and z axes point), and where the camera looks from.
const LIE = { table: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], stand: [[1, 0, 0], [0, 0, 1], [0, -1, 0]], plane: [[0, 0, 1], [0, 1, 0], [-1, 0, 0]] };
const look = (turn, height) => { const a = turn * Math.PI / 180, e = height * Math.PI / 180; return new THREE.Vector3(Math.sin(a) * Math.cos(e), -Math.cos(a) * Math.cos(e), Math.sin(e)); };
const VIEWS = {
  table: { lie: 'table', from: look(0, 62) }, box: { lie: 'table', from: look(28, 40) }, miura: { lie: 'table', from: look(-24, 48) }, low: { lie: 'table', from: look(148, 30) },
  stand: { lie: 'stand', from: look(24, 17) }, boat: { lie: 'stand', from: look(28, 30) }, plane: { lie: 'plane', from: look(-150, 30) },
};
Object.values(VIEWS).forEach((v) => { v.q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(...LIE[v.lie].map((a) => new THREE.Vector3(...a)))); });

const built = new Map();
/** Fold a lesson from start to end (once). */
export function fold(lesson) {
  if (!built.has(lesson.id)) { const p = new Folding(lesson.sheet); lesson.build(p); built.set(lesson.id, p); }
  return built.get(lesson.id);
}

/** What drawing one move needs, worked out once per move. */
function prepare(move) {
  if (move.ready) return move.ready;
  const faces = move.faces, E = ends(move), js = move.joints || joints(faces.map((f) => ({ poly: f.poly, m: f.m1 })));
  // write a paper point as a mix of three corners of its face, so it follows the face when that moves or bends
  const base = faces.map((f) => { const p = f.poly; let best = [0, 1, 2], a = 0; for (let i = 1; i < p.length - 1; i++) for (let j = i + 1; j < p.length; j++) { const k = Math.abs((p[i][0] - p[0][0]) * (p[j][1] - p[0][1]) - (p[i][1] - p[0][1]) * (p[j][0] - p[0][0])); if (k > a) { a = k; best = [0, i, j]; } } return best; });
  const mix = (k, q) => { const [a, b, c] = base[k].map((i) => faces[k].poly[i]), d = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), s = ((q[0] - a[0]) * (c[1] - a[1]) - (q[1] - a[1]) * (c[0] - a[0])) / d, t = ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / d; return { k, i: base[k], s, t }; };
  const flat = js.map((j) => ['0', '1'].every((e) => Math.abs(angleOf(E[j.i][`E${e}`], E[j.i][`q${e}`], E[j.j][`E${e}`], E[j.j][`q${e}`], j.seg, middle(faces[j.i].poly))) < 0.02));
  const hems = js.filter((_, n) => !flat[n]).map((j) => {
    const c = middle(faces[j.i].poly), [p, q] = j.seg, left = (q[0] - p[0]) * (c[1] - p[1]) - (q[1] - p[1]) * (c[0] - p[0]) > 0, [a, b] = left ? [p, q] : [q, p];
    return [mix(j.i, a), mix(j.j, a), mix(j.j, b), mix(j.i, b)];
  });
  const soft = faces.map((f, k) => f.poly.map((p, i) => { const e = [p, f.poly[(i + 1) % f.poly.length]]; return js.some((j, n) => flat[n] && (j.i === k || j.j === k) && shared(e, j.seg)); }));
  const creases = [];
  (move.marks || []).forEach(([a, b]) => faces.forEach((f, k) => {
    let lo = 0, hi = 1; const P = f.poly;
    for (let i = 0; i < P.length; i++) { const u = P[i], w = P[(i + 1) % P.length], h = (p) => (w[0] - u[0]) * (p[1] - u[1]) - (w[1] - u[1]) * (p[0] - u[0]) - 1e-5, s = h(a), t = h(b); if (s <= 0 && t <= 0) return; if (s < 0) lo = Math.max(lo, s / (s - t)); else if (t < 0) hi = Math.min(hi, s / (s - t)); }
    if (hi - lo > 1e-3) creases.push([lo, hi].map((t) => mix(k, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])));
  }));
  const corners = (e) => faces.flatMap((f, i) => f.poly.map((p) => put(E[i][e], p)));
  move.ready = { E, hems, soft, creases, first: corners('E0'), last: corners('E1') };
  return move.ready;
}
const play = (move) => (move.player ??= player(move));

const grain = () => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256);
  let seed = 7; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 2600; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.02 + r() * 0.035})`; g.beginPath(); const x = r() * 256, y = r() * 256, a = r() * 6.3, l = 3 + r() * 12; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.5, 1.5); t.colorSpace = THREE.SRGBColorSpace; return t;
};

export class Stage {
  constructor(canvas, { shadows = true, control = true } = {}) {
    this.canvas = canvas; this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !control });
    this.gl.shadowMap.enabled = shadows; this.gl.shadowMap.type = THREE.PCFSoftShadowMap; this.gl.setPixelRatio(control ? Math.min(2, devicePixelRatio) : 1);
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60); this.camera.up.set(0, 0, 1);
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#c9c4d6', 1.9));
    const sun = new THREE.DirectionalLight('#fff6e6', 2.1); sun.position.set(-2.7, -2.3, 4.8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 1, far: 12 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.006; sun.shadow.radius = 5; this.scene.add(sun);
    const table = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: '#14162a', opacity: 0.2 })); table.receiveShadow = true; this.scene.add(table);

    this.model = new THREE.Group(); this.scene.add(this.model);
    const paper = (n) => { const a = new THREE.BufferAttribute(new Float32Array(n * 3), 3); a.setUsage(THREE.DynamicDrawUsage); return a; };
    this.geo = new THREE.BufferGeometry(); this.geo.setAttribute('position', paper(TRIS * 3)); this.geo.setAttribute('normal', paper(TRIS * 3)); this.geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(TRIS * 6), 2));
    const map = grain(), mat = (side) => new THREE.MeshStandardMaterial({ side, roughness: 0.92, metalness: 0, map, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    this.mats = [mat(THREE.FrontSide), mat(THREE.BackSide)];
    this.mats.forEach((m) => { const s = new THREE.Mesh(this.geo, m); s.castShadow = true; s.receiveShadow = true; s.frustumCulled = false; m.shadowSide = THREE.DoubleSide; this.model.add(s); });
    this.lines = [0.42, 0.17].map((opacity) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', paper(LINES)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity })); l.frustumCulled = false; this.model.add(l); return l; });
    this.guide = new THREE.Group(); this.model.add(this.guide); this.face = new THREE.Group(); this.model.add(this.face);
    if (control) {
      this.orbit = new OrbitControls(this.camera, canvas); this.orbit.enablePan = false; this.orbit.enableDamping = false; this.orbit.minDistance = 2; this.orbit.maxDistance = 14; this.orbit.maxPolarAngle = Math.PI * 0.49;
      this.orbit.addEventListener('start', () => { this.free = true; }); this.orbit.addEventListener('change', () => this.touch());
    }
    this.parts = []; this.now = 0; this.length = 0; this.free = false; this.center = new THREE.Vector3(); this.far = 6; this.snap = true; this.pad = [0, 0];
  }

  // ---------- what to show ----------
  paint(colour, up) { const [a, b] = up === 'white' ? [WHITE, colour] : [colour, WHITE]; this.mats[0].color.set(a); this.mats[1].color.set(b); this.touch(); }

  /** Show one step, or with step = null the whole model as one film. */
  show(lesson, step, colour = lesson.colour) {
    const p = fold(lesson), steps = step === null ? p.steps : [p.steps[step]], film = step === null; this.lesson = lesson; this.parts = []; this.free = false; let t = 0;
    let past = 'table'; if (!film) p.steps.slice(0, step).forEach((s) => { past = s.view || 'table'; });
    steps.forEach((s) => {
      const view = s.view || 'table', n = s.moves.length;
      s.moves.forEach((m, k) => {
        const base = { hinge: 1.5, turn: 1.2, solve: 2.4, reverse: 2.2, tilt: 1.8, rigid: 2.6 }[m.kind], run = m.quick ? 0.28 : m.back ? 0.8 : film ? base * 0.62 : n > 6 ? base * 0.7 : base, guided = m.lines.length || m.arrows.length;
        const hold = film ? 0.06 : m.back || m.quick ? 0.12 : guided ? (k ? 0.7 : 1.3) : 0.25;
        this.parts.push({ step: s, move: m, start: t, hold, run, from: k ? view : past, to: view, share: [k / n, (k + 1) / n] }); t += hold + run;
      });
      if (!n) { this.parts.push({ step: s, move: null, start: t, hold: 0, run: 0.01, from: view, to: view, share: [0, 1] }); t += 0.01; }
      past = view;
    });
    this.length = t; this.now = 0; this.paint(colour, lesson.up); this.last = null; this.drawFace(steps.at(-1)); this.seek(0);
  }
  /** Work out the slow movements before they are needed, one at a time so that the page stays quick. */
  warm(moves) { clearTimeout(this.job); const todo = moves.filter((m) => m && !m.player), next = () => { const m = todo.shift(); if (!m) return; prepare(m); play(m); this.job = setTimeout(next, 30); }; this.job = setTimeout(next, 150); }

  /** Go to a moment, in seconds from the start of what is shown. */
  seek(t) {
    this.now = Math.min(this.length, Math.max(0, t));
    let part = this.parts[0]; for (const p of this.parts) if (p.start <= this.now + 1e-9) part = p;
    const local = this.now - part.start, k = part.move ? smooth((local - part.hold) / part.run) : 1; this.k = k;
    this.pose(part, k);
    const whole = part.share[0] + (part.share[1] - part.share[0]) * k, A = VIEWS[part.from], B = VIEWS[part.to], b = part.from === part.to ? 1 : smooth(whole);
    this.model.quaternion.slerpQuaternions(A.q, B.q, b); this.aim = A.from.clone().lerp(B.from, b).normalize();
    this.settle(part, k);
    this.guide.visible = !!part.move && k < 0.16 && part.hold > 0.1; if (this.guide.visible) { this.drawGuide(part.move); const o = Math.min(1, local / 0.25) * (1 - k / 0.16); this.guide.children.forEach((m) => { m.material.opacity = m.userData.o * o; }); }
    this.face.visible = part === this.parts.at(-1) && k > 0.9; this.face.children.forEach((m) => { m.material.opacity = smooth((k - 0.9) / 0.1); });
    this.touch();
  }

  // ---------- drawing the paper ----------
  pose(part, k) {
    if (!part.move) { this.sheet(part.step); return; }
    const m = part.move, R = prepare(m), t = m.back ? 1 - k : k, P = [];
    // the exact start and end need no solving, which keeps the page quick
    if (t <= 0 || t >= 1) m.faces.forEach((f, i) => { const e = t <= 0 ? '0' : '1', E = R.E[i][`E${e}`], n = vec.unit(front(E)), q = R.E[i][`q${e}`]; P.push({ c: f.poly.map((p) => vec.add(put(E, p), vec.mul(n, q))), n }); });
    else play(m).at(t, (i, c, n, q) => { P[i] = { c: c.map((p) => vec.add(p, vec.mul(n, q))), n }; });
    this.fill(m.faces, P, R);
  }
  /** A step in which nothing moves: the sheet as it lies. */
  sheet(step) {
    step.still ??= { kind: 'hinge', faces: step.before.map((f) => ({ poly: f.poly, m0: f.m, z0: 0, m1: f.m, z1: 0, trail: [] })), marks: step.marks, lines: [], arrows: [] };
    this.pose({ move: step.still }, 1);
  }
  fill(faces, P, R) {
    const pos = this.geo.attributes.position.array, nor = this.geo.attributes.normal.array, uv = this.geo.attributes.uv.array; let v = 0;
    const tri = (a, b, c, n, ua, ub, uc) => { [a, b, c].forEach((p, i) => { pos.set(p, v * 3); nor.set(n, v * 3); const u = [ua, ub, uc][i]; uv[v * 2] = u ? u[0] : 0; uv[v * 2 + 1] = u ? u[1] : 0; v++; }); };
    const side = (a, b, c) => vec.unit(vec.cross(vec.sub(b, a), vec.sub(c, a)));
    P.forEach(({ c }, k) => { const U = faces[k].poly; for (let i = 1; i < c.length - 1; i++) tri(c[0], c[i], c[i + 1], side(c[0], c[i], c[i + 1]), U[0], U[i], U[i + 1]); });
    const at = ({ k, i, s, t }) => { const [a, b, c] = i.map((x) => P[k].c[x]); return [0, 1, 2].map((d) => a[d] + (b[d] - a[d]) * s + (c[d] - a[d]) * t); };
    R.hems.forEach((h) => { const q = h.map(at), u = vec.sub(q[1], q[0]); if (vec.len(u) < 1e-6) return; const n = side(q[0], q[1], q[2]); tri(q[0], q[1], q[2], n); tri(q[0], q[2], q[3], n); });
    this.geo.setDrawRange(0, v); ['position', 'normal', 'uv'].forEach((a) => { this.geo.attributes[a].needsUpdate = true; });
    const out = this.lines.map((l) => l.geometry.attributes.position.array), n = [0, 0], seg = (w, a, b) => { if (n[w] + 6 > LINES * 3) return; out[w].set(a, n[w]); out[w].set(b, n[w] + 3); n[w] += 6; };
    P.forEach(({ c }, k) => c.forEach((p, i) => seg(R.soft[k][i] ? 1 : 0, p, c[(i + 1) % c.length]))); R.creases.forEach((s) => seg(1, at(s[0]), at(s[1])));
    this.lines.forEach((l, i) => { l.geometry.setDrawRange(0, n[i] / 3); l.geometry.attributes.position.needsUpdate = true; });
    this.count = v;
  }

  /** Rest the model on the table and point the camera at it. */
  settle(part, k) {
    const pos = this.geo.attributes.position.array, p = new THREE.Vector3(), q = this.model.quaternion; let low = Infinity, reach = 0;
    for (let i = 0; i < this.count; i++) { p.fromArray(pos, i * 3).applyQuaternion(q); low = Math.min(low, p.z); }
    this.model.position.set(0, 0, -low + 0.002);
    const ball = (list, view) => { const b = new THREE.Box3(), c = new THREE.Vector3(); list.forEach((a) => b.expandByPoint(p.fromArray(a).applyQuaternion(VIEWS[view].q))); b.getCenter(c); let r = 0; list.forEach((a) => { r = Math.max(r, p.fromArray(a).applyQuaternion(VIEWS[view].q).distanceTo(c)); }); c.z -= b.min.z; return { c, r }; };
    const m = part.move || part.step.still, R = prepare(m), tips = part.hold > 0.1 ? m.arrows.flatMap((w) => [[...w.from, 0], [...w.to, 0]]) : [], a = (part.a ??= ball([...(m.back ? R.last : R.first), ...tips], part.from)), b = (part.b ??= ball(m.back ? R.first : R.last, part.to));
    this.wantCenter = a.c.clone().lerp(b.c, k);
    // whatever the paper does on its way, it stays in the picture
    for (let i = 0; i < this.count; i++) { p.fromArray(pos, i * 3).applyQuaternion(q); p.z -= low; reach = Math.max(reach, p.distanceTo(this.wantCenter)); }
    this.wantRadius = Math.max(0.62, a.r + (b.r - a.r) * k, reach);
  }

  // ---------- fold lines, arrows and faces ----------
  drawGuide(move) {
    if (this.last === move) return; this.last = move; this.guide.children.forEach((c) => c.geometry.dispose()); this.guide.clear();
    const add = (geo, color, o, order) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: o, depthTest: false, side: THREE.DoubleSide })); m.renderOrder = order; m.userData.o = o; this.guide.add(m); };
    const z = GAP * 4 + Math.max(0, ...move.faces.map((f) => (f.z0 || 0) * GAP)), long = move.lines.reduce((s, l) => s + Math.hypot(l.seg[1][0] - l.seg[0][0], l.seg[1][1] - l.seg[0][1]), 0), thin = long < 1 ? 0.72 : 1;
    const strips = (w, pad) => {
      const v = []; move.lines.forEach(({ seg: [a, b], type }) => {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1] * w, u[0] * w], pat = type === 'mountain' ? [0.085, 0.032, 0.016, 0.032] : [0.06, 0.036]; let s = 0, i = 0;
        while (s < L) { const d = pat[i % pat.length] * thin, e = Math.min(L, s + d); if (i % 2 === 0) { const A = [a[0] + u[0] * (s - pad), a[1] + u[1] * (s - pad)], B = [a[0] + u[0] * (e + pad), a[1] + u[1] * (e + pad)], c = [[A[0] - n[0], A[1] - n[1]], [B[0] - n[0], B[1] - n[1]], [B[0] + n[0], B[1] + n[1]], [A[0] + n[0], A[1] + n[1]]]; [0, 1, 2, 0, 2, 3].forEach((j) => v.push(c[j][0], c[j][1], z)); } s = e; i++; }
      }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return g;
    };
    if (move.lines.length) { add(strips(0.0165 * thin, 0.008), '#ffffff', 0.9, 8); add(strips(0.0075 * thin, 0), INK, 1, 9); }
    move.arrows.forEach(({ from: a, to: b, type }) => {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 0.04) return; const s = (b[0] >= a[0] ? 1 : -1) * 0.2 * d, n = [-(b[1] - a[1]) / d * s, (b[0] - a[0]) / d * s], rise = (type === 'mountain' ? -0.12 : 0.26) * d;
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(a[0], a[1], z), new THREE.Vector3((a[0] + b[0]) / 2 + 2 * n[0], (a[1] + b[1]) / 2 + 2 * n[1], z + rise * 2), new THREE.Vector3(b[0], b[1], z)), size = Math.min(1, 0.45 + d * 0.5), end = 1 - Math.min(0.3, 0.075 * size / d);
      const part = new THREE.QuadraticBezierCurve3(curve.v0, curve.v0.clone().lerp(curve.v1, end), curve.getPoint(end)), head = (r, h) => { const g = new THREE.ConeGeometry(r, h, 20), dir = curve.v2.clone().sub(curve.getPoint(end)); dir.z *= 0.3; dir.normalize(); g.translate(0, -h / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)); g.translate(...curve.v2.toArray()); return g; };
      add(new THREE.TubeGeometry(part, 28, 0.017 * size, 8), '#ffffff', 0.9, 8); add(head(0.056 * size, 0.125 * size), '#ffffff', 0.9, 8); add(new THREE.TubeGeometry(part, 28, 0.0095 * size, 8), INK, 1, 9); add(head(0.042 * size, 0.1 * size), INK, 1, 9);
    });
  }
  /** Eyes and noses, drawn on whatever paper lies on top at that place. */
  drawFace(step) {
    this.face.clear(); if (!step?.face) return; const m = step.moves.at(-1), E = ends(m);
    step.face.forEach(({ at: [x, y], r, wide = 1, square }) => {
      const spot = [[x - 0.01, y - 0.01], [x + 0.01, y - 0.01], [x, y + 0.01]]; let z = 0;
      m.faces.forEach((f, i) => { const flat = f.poly.map((p) => put(E[i].E1, p)); if (flat.some((p) => Math.abs(p[2]) > 1e-3)) return; let P = flat.map((p) => [p[0], p[1]]); if (front(E[i].E1)[2] < 0) P = P.reverse(); if (overlap(P, spot)) z = Math.max(z, E[i].q1 * Math.sign(front(E[i].E1)[2])); });
      const d = new THREE.Mesh(square ? new THREE.PlaneGeometry(2 * r, 2 * r) : new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ color: '#1b1a20', transparent: true })); d.scale.x = wide; d.position.set(x, y, z + 0.004); this.face.add(d);
    });
  }

  // ---------- picture ----------
  resize(w, h) { this.gl.setSize(w, h, false); this.wide = w; this.high = h; this.camera.aspect = w / h; this.frame(...this.pad); }
  /** Keep some pixels free above and below the model, for buttons and labels. */
  frame(above, below) { this.pad = [above, below]; this.camera.setViewOffset(this.wide, this.high, 0, (below - above) / 2, this.wide, this.high); this.touch(); }
  touch() { this.dirty = true; }
  /** One frame. Returns whether the camera is still moving. */
  draw(dt = 0.016) {
    const e = this.snap ? 1 : 1 - Math.exp(-dt * 5), half = this.camera.fov * Math.PI / 360, [above, below] = this.pad, room = 1 - (above + below) / this.high, fit = Math.min(Math.atan(Math.tan(half) * room), Math.atan(Math.tan(half) * this.camera.aspect)); let moving = false;
    if (this.wantCenter) {
      const want = this.wantRadius / Math.sin(fit) * (this.margin || 1.06), shift = this.wantCenter.clone().sub(this.center).multiplyScalar(e); this.center.add(shift); this.far += (want - this.far) * e;
      moving = shift.length() > 1e-4 || Math.abs(want - this.far) > 1e-3;
      if (this.free) this.camera.position.add(shift); else {
        const d = this.camera.position.clone().sub(this.orbit ? this.orbit.target : this.center); this.dir = this.snap || d.lengthSq() < 1e-6 ? this.aim.clone() : (this.dir || this.aim).clone().lerp(this.aim, e).normalize(); moving ||= this.dir.distanceTo(this.aim) > 1e-3;
        this.camera.position.copy(this.center).addScaledVector(this.dir, this.far);
      }
      if (this.orbit) { this.orbit.target.copy(this.center); this.orbit.update(); } else this.camera.lookAt(this.center);
    }
    this.snap = false; this.dirty = false; this.gl.render(this.scene, this.camera); return moving;
  }
  /** Look from the usual place again. */
  reset() { this.free = false; this.dir = null; this.touch(); }
  dispose() { this.gl.dispose(); this.gl.forceContextLoss(); }
}
