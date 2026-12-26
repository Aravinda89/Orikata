// The page: home, lessons, player and saved progress. The address shows where you are: #/crane/5 is step 5 of the crane.
import { Stage, fold } from './stage.js';
import { lessons, levels, school } from './lessons/index.js';

const $ = (s) => document.querySelector(s), all = [...lessons, ...school], find = (id) => all.find((l) => l.id === id);
const FIELD = { 0: ['#f9c3cd', '#14162a'], 1: ['#ffc93c', '#14162a'], 2: ['#ff9d85', '#14162a'], 3: ['#74c7ec', '#14162a'], 4: ['#2b2f77', '#ffffff'] };
const COLOURS = [['Red', '#d8352f'], ['Orange', '#ef7a2a'], ['Yellow', '#f2b01e'], ['Green', '#2f8f4e'], ['Teal', '#2aa198'], ['Blue', '#2f6fb8'], ['Violet', '#8d5bb5'], ['Black', '#33343f']];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- saved progress (the page also works when storage is blocked) ----------
const KEY = 'orikata', saved = { done: {}, last: null, colour: {} };
try { Object.assign(saved, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* start fresh */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* not kept */ } };

// ---------- home ----------
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const low = (l) => l.name.replace(/^./, (c) => (l.id === 'miura' ? c : c.toLowerCase()));            // the name inside a sentence
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const pictures = [], MOMENT = { valley: 0.72, mountain: 0.72, crease: 0.72, pleat: 0.72, inside: 0.66, outside: 0.72, preliminary: 0.76, waterbomb: 0.76, squash: 0.72, petal: 0.74 };   // a technique shows best half way
function card(l) {
  const a = el('a', 'card'); a.href = `#/${l.id}/1`; const c = el('canvas'); c.width = 500; c.height = 400; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Picture of the ${low(l)}`);
  a.append(c, el('h3', '', l.name), el('p', 'size', l.school ? l.short : `About ${l.minutes} minutes`)); const t = el('p', 'tick', 'Folded'); t.hidden = true; t.dataset.done = l.id; a.append(t);
  pictures.push({ l, c }); return a;
}
levels.forEach((v) => {
  const s = el('section', `level l${v.n}`), head = el('div', 'head'), grid = el('div', 'cards'); head.append(el('h2', '', `${v.n}. ${v.name}`), el('p', '', v.text));
  lessons.filter((l) => l.level === v.n).forEach((l) => grid.append(card(l))); s.append(head, grid); $('#models').append(s);
});
school.forEach((l) => $('#school .cards').append(card(l)));

function refreshHome() {
  document.querySelectorAll('[data-done]').forEach((t) => { t.hidden = !saved.done[t.dataset.done]; });
  const n = lessons.filter((l) => saved.done[l.id]).length, last = saved.last && find(saved.last.id), next = lessons.find((l) => !saved.done[l.id]) || lessons.at(-1);
  const go = last && !saved.done[last.id] && saved.last.step > 1 ? { l: last, step: saved.last.step, text: `Continue the ${low(last)}` } : { l: next, step: 1, text: n ? `Next: ${low(next)}` : 'Start with the dog' };
  $('#start').textContent = go.text; $('#start').href = `#/${go.l.id}/${go.step}`; $('#progress').hidden = !n; $('#progress').textContent = `You have folded ${n} of ${lessons.length} models.`;
}

/** Draw the picture on every card, one at a time so that the page stays quick. */
function drawPictures() {
  const canvas = document.createElement('canvas'), st = new Stage(canvas, { control: false }); st.margin = 1.12; st.resize(500, 400); let i = 0;
  const one = () => {
    if (i >= pictures.length) { st.dispose(); document.body.dataset.pictures = 'ready'; return; }
    const { l, c } = pictures[i++], n = fold(l).steps.length; if (!l.school) c.parentElement.querySelector('.size').textContent = `${plural(n, 'step')}, about ${l.minutes} minutes`;
    st.show(l, n - 1); st.seek(l.school ? MOMENT[l.id] * st.length : st.length); st.snap = true; st.draw(); c.getContext('2d').drawImage(canvas, 0, 0); setTimeout(one, 0);
  };
  one();
}

// ---------- the two 3D views ----------
let film = null, table = null, current = null;            // current: { l, step }
const S = { playing: false, loop: !calm, slow: false, speak: false, rest: 0, filming: false };
const fit = (st) => { const r = st.canvas.parentElement.getBoundingClientRect(); if (r.width && r.height) st.resize(Math.round(r.width), Math.round(r.height)); };
const room = () => { const small = innerWidth <= 860, end = !$('#done').hidden; table.frame(end ? Math.min(small ? 150 : 230, table.high * 0.45) : small ? 22 : 16, small ? 30 : 34); };
const range = (input, k) => { input.value = Math.round(k * 1000); input.style.setProperty('--at', `${k * 100}%`); };

let before = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - before) / 1000); before = now;
  if (current) {
    if (S.playing) {
      const end = table.now >= table.length - 1e-6;
      if (!end) { table.seek(table.now + dt * (S.slow ? 0.45 : 1)); S.rest = 0; } else if (S.loop) { S.rest += dt; if (S.rest > 2.6) { table.seek(0); S.rest = 0; } } else setPlaying(false);
      range($('#time'), table.length ? table.now / table.length : 1);
    }
    if (table.dirty || table.moving) table.moving = table.draw(dt);
  } else if (film && filmSeen) {
    if (S.filming) { S.rest += dt; if (film.now >= film.length) { if (S.rest > 4) { film.seek(0); S.rest = 0; } } else { S.rest = 0; film.seek(film.now + dt); } range($('#filmBar'), film.now / film.length); }
    if (film.dirty || film.moving) film.moving = film.draw(dt);
  }
  requestAnimationFrame(frame);
}
let filmSeen = true; new IntersectionObserver((e) => { filmSeen = e.at(-1).isIntersecting; }).observe($('#film'));
const sizes = new ResizeObserver(() => { if (film && !current) fit(film); if (table && current) { fit(table); room(); } });

// ---------- a lesson ----------
function setPlaying(on) { S.playing = on; $('#play').classList.toggle('stopped', !on); $('#play').setAttribute('aria-label', on ? 'Pause' : 'Play'); }

function open(l, step) {
  const steps = fold(l).steps, n = steps.length, i = Math.min(n, Math.max(1, step)) - 1, s = steps[i], fresh = !current || current.l !== l; current = { l, step: i };
  $('#home').hidden = true; $('#lesson').hidden = false; $('#done').hidden = true; document.title = `${l.name}, step ${i + 1} | Orikata`;
  const [field, on] = FIELD[l.level]; $('#lesson').style.setProperty('--field', field); $('#lesson').style.setProperty('--on-field', on); document.querySelector('meta[name=theme-color]').content = field;
  if (!table) { table = new Stage($('#table')); sizes.observe($('#table').parentElement); } fit(table); room(); if (fresh) table.snap = true;
  $('#name').textContent = l.name; $('#count').textContent = `Step ${i + 1} of ${n}`; $('#title').textContent = s.title; $('#text').textContent = s.text; $('#tip').textContent = s.tip || '';
  $('#need').textContent = i ? '' : l.school ? l.intro : `${l.intro} You need: ${l.paper.charAt(0).toLowerCase()}${l.paper.slice(1)}.`;
  const sk = s.skill && !l.school && find(s.skill); $('#skill').hidden = !sk; if (sk) { $('#skill').textContent = `Practise the ${low(sk)}`; $('#skill').href = `#/${sk.id}/1`; }
  if (fresh) $('#dots').replaceChildren(...steps.map((x, k) => { const li = el('li'), b = el('button'); b.type = 'button'; b.setAttribute('aria-label', `Step ${k + 1}: ${x.title}`); b.title = x.title; b.onclick = () => go(k + 1); li.append(b); return li; }));
  document.querySelectorAll('#dots button').forEach((b, k) => { b.classList.toggle('past', k < i); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  $('#prev').disabled = !i; $('#next').textContent = i === n - 1 ? 'I folded it' : 'Next step';
  if (l.school) { if (!back) back = '#/'; } else { back = null; saved.last = { id: l.id, step: i + 1 }; save(); }
  $('#leave').textContent = back && back !== '#/' ? `Back to the ${low(find(back.split('/')[1]))}` : 'All models'; $('#leave').href = back || '#/';
  $('#key').hidden = !s.moves.some((m) => m.lines.length);
  colours(l); pattern(s, steps[0].before[0].poly); $('.panel .scroll').scrollTop = 0;
  table.show(l, i, saved.colour[l.id] || l.colour); if (calm) table.seek(table.length); S.rest = 0; setPlaying(!calm && s.moves.length > 0); range($('#time'), calm ? 1 : 0);
  if (S.speak) say(s); table.warm([...s.moves, ...(steps[i + 1]?.moves || [])]);
}
let back = null;                                            // where a fold school lesson was opened from
$('#skill').addEventListener('click', () => { back = location.hash; });
const go = (step) => { location.hash = `#/${current.l.id}/${step}`; };

function colours(l) {
  const list = COLOURS.some(([, c]) => c === l.colour) ? COLOURS : [['Usual colour', l.colour], ...COLOURS.slice(0, -1)], now = saved.colour[l.id] || l.colour;
  $('#colours').replaceChildren(...list.map(([name, c]) => { const b = el('button'); b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-label', name); b.title = name; b.setAttribute('aria-pressed', c === now); b.onclick = () => { saved.colour[l.id] = c; save(); table.paint(c, l.up); colours(l); }; return b; }));
}

/** The open sheet with its creases: old ones light, the ones made in this step dark. */
function pattern(s, outline) {
  const xs = outline.map((p) => p[0]), ys = outline.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, NS = 'http://www.w3.org/2000/svg', at = ([x, y]) => [x - x0, y0 + h - y].map((v) => v.toFixed(3));
  const svg = document.createElementNS(NS, 'svg'), add = (tag, o) => { const e = document.createElementNS(NS, tag); Object.entries(o).forEach(([k, v]) => e.setAttribute(k, v)); svg.append(e); };
  svg.setAttribute('viewBox', `-0.03 -0.03 ${w + 0.06} ${h + 0.06}`); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Crease pattern');
  add('polygon', { points: outline.map((p) => at(p).join()).join(' '), fill: 'var(--page)', stroke: 'currentColor', 'stroke-width': 0.014 });
  s.marks.forEach(([a, b], i) => { const [p, q] = [at(a), at(b)], old = i < s.marksBefore.length; add('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: 'currentColor', 'stroke-width': old ? 0.008 : 0.016, opacity: old ? 0.38 : 1 }); });
  $('#pattern').replaceChildren(svg);
}

function finish() {
  const l = current.l; saved.done[l.id] = true; save(); setPlaying(false); table.seek(table.length); range($('#time'), 1);
  if (l.school) { location.hash = back || '#/'; return; }
  const next = lessons.slice(lessons.indexOf(l) + 1).find((x) => !saved.done[x.id]) || lessons.find((x) => !saved.done[x.id]);
  $('#doneTitle').textContent = `You folded the ${low(l)}`; $('#doneText').textContent = next ? `Next is the ${low(next)}, about ${next.minutes} minutes.` : 'That was the last model. You have folded all of them.';
  $('#doneNext').hidden = !next; if (next) { $('#doneNext').textContent = `Fold the ${low(next)}`; $('#doneNext').href = `#/${next.id}/1`; } $('#done').hidden = false; room(); (next ? $('#doneNext') : $('.done .plain')).focus({ preventScroll: true });
}

// ---------- reading aloud, for when both hands are on the paper ----------
const say = (s) => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(`${s.title}. ${s.text}`); u.lang = 'en'; u.rate = 0.95; speechSynthesis.speak(u); };
const hush = () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); };
if ('speechSynthesis' in window) $('#speak').hidden = false;

// ---------- controls ----------
const toggle = (id, key, then) => { $(id).setAttribute('aria-pressed', S[key]); $(id).onclick = () => { S[key] = !S[key]; $(id).setAttribute('aria-pressed', S[key]); then?.(S[key]); }; };
toggle('#loop', 'loop', (on) => { if (on) setPlaying(true); }); toggle('#slow', 'slow'); toggle('#speak', 'speak', (on) => (on ? say(fold(current.l).steps[current.step]) : hush()));
const replay = () => { if (!S.playing && table.now >= table.length - 1e-6) table.seek(0); S.rest = 0; setPlaying(!S.playing); };
const forward = () => { if (current.step === fold(current.l).steps.length - 1) finish(); else go(current.step + 2); };
$('#play').onclick = replay; $('#next').onclick = forward; $('#prev').onclick = () => go(current.step); $('#resetView').onclick = () => table.reset();
$('#time').addEventListener('input', (e) => { setPlaying(false); const k = e.target.value / 1000; table.seek(k * table.length); range(e.target, k); });
$('#filmBar').addEventListener('input', (e) => { S.filming = false; const k = e.target.value / 1000; film.seek(k * film.length); range(e.target, k); });
addEventListener('keydown', (e) => {
  if (!current || e.target.matches('input') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'ArrowRight') forward(); else if (e.key === 'ArrowLeft' && current.step) go(current.step); else if (e.key === ' ' && !e.target.matches('button, a, summary')) { e.preventDefault(); replay(); } else if (e.key === 'Escape') location.hash = $('#leave').getAttribute('href');
});

// ---------- the address ----------
function home() {
  const was = current; current = null; hush(); $('#home').hidden = false; $('#lesson').hidden = true; document.title = 'Orikata: learn origami, fold by fold'; document.querySelector('meta[name=theme-color]').content = '#ffc93c'; refreshHome();
  if (!film) { film = new Stage($('#film')); film.orbit.enableZoom = false; film.margin = 1.1; film.show(find('crane'), null); sizes.observe($('#film').parentElement); film.seek(film.length); range($('#filmBar'), 1); S.filming = !calm; S.rest = 0; film.warm(film.parts.map((p) => p.move)); }
  fit(film); film.touch(); if (was) document.querySelector(`a.card[href="#/${was.l.id}/1"]`)?.scrollIntoView({ block: 'center', behavior: 'instant' });
}
function route() {
  const m = location.hash.match(/^#\/([a-z]+)(?:\/(\d+))?$/), l = m && find(m[1]); hush();
  if (l) open(l, Number(m[2] || 1)); else if (current || !film) { home(); if (location.hash.length > 2 && !m) document.querySelector(location.hash)?.scrollIntoView(); }
}
addEventListener('hashchange', route);

try {
  route(); requestAnimationFrame(frame); setTimeout(drawPictures, 60);
} catch (e) {
  $('#fail').hidden = false; $('#fail').textContent = 'The 3D paper could not start. This page needs a browser with WebGL. Please update your browser or try another one.'; console.error(e);
}
window.orikata = { S, get table() { return table; }, get film() { return film; }, lessons, school, fold };
