// Folds every lesson and checks it: node tools/sheet.mjs [id]
// Also writes a flat drawing of every step to tools/out/<id>.svg, which is the quickest way to see a mistake.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Folding, check, heights, joints, layers } from '../js/fold/sheet.js';
import { ap, ccw, inside } from '../js/fold/geom.js';
import { ends, player } from '../js/fold/motion.js';
import { put } from '../js/fold/space.js';
import { lessons, school } from '../js/lessons/index.js';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'out'); fs.mkdirSync(OUT, { recursive: true });
const only = process.argv[2], probe = process.argv[3];

/** One step as SVG: the stack drawn from the bottom up. */
function draw(faces, lines, arrows, x, y, label, up) {
  const S = 78, pt = (p) => `${(x + 130 + p[0] * S).toFixed(1)},${(y + 130 - p[1] * S).toFixed(1)}`, z = heights(faces);
  let s = `<text x="${x + 8}" y="${y + 16}" font-size="11" font-family="Arial">${label.replace(/&/g, '&amp;')}</text>`;
  faces.map((f, i) => i).sort((a, b) => z[a] - z[b] || a - b).forEach((i) => {
    const f = faces[i], front = f.m[0] * f.m[3] - f.m[1] * f.m[2] > 0, white = front === (up === 'white'), k = Math.min(1, 0.8 + z[i] * 0.03);
    s += `<polygon points="${f.poly.map((p) => pt(ap(f.m, p))).join(' ')}" fill="${white ? `rgb(${255 * k},${252 * k},${240 * k})` : `rgb(${225 * k},${110 * k},${80 * k})`}" stroke="#333" stroke-width=".5" fill-opacity=".93"/>`;
  });
  (lines || []).forEach((l) => { s += `<polyline points="${l.seg.map(pt).join(' ')}" stroke="${l.type === 'mountain' ? '#0a0' : '#00f'}" stroke-width="1.6" stroke-dasharray="5 3" fill="none"/>`; });
  (arrows || []).forEach((a) => { s += `<polyline points="${pt(a.from)} ${pt(a.to)}" stroke="#c0c" fill="none"/><circle cx="${pt(a.to).split(',')[0]}" cy="${pt(a.to).split(',')[1]}" r="3" fill="#c0c"/>`; });
  return s;
}

let failed = 0;
for (const L of [...lessons, ...school]) {
  if (only && L.id !== only) continue;
  const p = new Folding(L.sheet), bad = []; let crash = '';
  try { L.build(p); } catch (e) { crash = e.message; if (only) console.error(e.stack); }
  const cells = []; let most = 0, worst = 0;
  p.steps.forEach((s, n) => {
    const m = s.moves.filter((x) => !x.back); cells.push([s.before, m.flatMap((x) => x.lines), m.flatMap((x) => x.arrows), `${n + 1}. ${s.title}`]);
    m.forEach((mv, k) => {
      const at = `step ${n + 1}${m.length > 1 ? `.${k + 1}` : ''}`, E = ends(mv), pl = player(mv), size = mv.faces.map((q) => q.poly.map((a, i) => Math.hypot(a[0] - q.poly[(i + 1) % q.poly.length][0], a[1] - q.poly[(i + 1) % q.poly.length][1])));
      // the movement must begin and end exactly where the folds say, and the paper may hardly stretch on the way
      for (const [t, key] of [[0, 'E0'], [1, 'E1']]) { let off = 0; pl.at(t, (i, c) => c.forEach((p, j) => { const q = put(E[i][key], mv.faces[i].poly[j]); off = Math.max(off, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); })); if (off > 2e-3) bad.push(`${at}: the movement ${t ? 'ends' : 'starts'} ${off.toFixed(3)} away from the fold`); }
      let stretch = 0; for (let t = 0.1; t < 1; t += 0.1) pl.at(t, (i, c) => c.forEach((p, j) => { const q = c[(j + 1) % c.length]; stretch = Math.max(stretch, Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) - size[i][j])); }));
      worst = Math.max(worst, stretch); if (stretch > (mv.kind === 'reverse' ? 0.3 : 0.02)) bad.push(`${at}: the paper stretches by ${stretch.toFixed(3)} on the way`);
      if (mv.tear > 1e-4) bad.push(`${at}: tear of ${mv.tear.toFixed(4)} in the solid shape`);
      if (mv.faces[0].E1) return;
      const f = mv.faces.map((q) => ({ poly: q.poly, m: q.m1 })), r = check(f); r.bad.forEach((b) => bad.push(`step ${n + 1}${m.length > 1 ? `.${k + 1}` : ''}: ${b}`)); if (Math.abs(r.area - check(p.steps[0].before).area) > 1e-6) bad.push(`step ${n + 1}: paper lost`); most = Math.max(most, ...heights(f)); });
  });
  cells.push([p.faces, [], [], 'end']);
  const C = 5, svg = cells.map((c, i) => draw(...c.slice(0, 3), (i % C) * 260, Math.floor(i / C) * 260, c[3], L.up)).join('');
  fs.writeFileSync(path.join(OUT, `${L.id}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${C * 260} ${Math.ceil(cells.length / C) * 260}" width="${C * 260}" height="${Math.ceil(cells.length / C) * 260}"><rect width="100%" height="100%" fill="#dfe3e6"/>${svg}</svg>`);
  if (probe) { const at = probe.split(',').map(Number), g = layers(p.faces, joints(p.faces)); console.log('  layers there, bottom to top:', p.faces.map((f, i) => i).filter((i) => inside(ccw(p.faces[i].poly.map((q) => ap(p.faces[i].m, q))), at)).map((i) => `${i}(g${g[i]})`).join(' ')); }
  const ok = !bad.length && !crash; if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'BAD '} ${L.id.padEnd(12)} ${String(p.steps.length).padStart(2)} steps, ${String(p.faces.length).padStart(3)} faces, up to ${most + 1} layers, stretch ${(worst * 50).toFixed(1)}%${crash ? `\n     stopped: ${crash}` : ''}`);
  bad.slice(0, only ? 30 : 4).forEach((b) => console.log(`     ${b}`)); if (bad.length > (only ? 30 : 4)) console.log(`     and ${bad.length - (only ? 30 : 4)} more`);
}
process.exit(failed ? 1 : 0);
