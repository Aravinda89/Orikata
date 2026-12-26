// Opens the page in a hidden browser, uses it like a person, and saves pictures to tools/out/.
//
//   node tools/check.mjs                      the click-through on a desktop and a phone, side by side
//   node tools/check.mjs --sheets             also one picture per lesson: every step at its start, on the way and at its end
//   node tools/check.mjs --sheets=crane,box   only these lessons, without the click-through
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { ROOT, serve } from './serve.mjs';

const OUT = path.join(ROOT, 'tools', 'out'); fs.mkdirSync(OUT, { recursive: true });
const flag = process.argv.find((a) => a.startsWith('--sheets')), only = flag?.includes('=') ? flag.split('=')[1].split(',') : null, errors = [];
const { url, close } = await serve(0), gpu = process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({ args: gpu });

async function openPage(name, options) {
  const page = await browser.newPage(options), say = (m) => errors.push(`${name}: ${m}`);
  page.on('pageerror', (e) => say(`page error: ${e.message}`)); page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|ERR_/.test(m.text())) say(`console: ${m.text()}`); });
  await page.goto(url); await page.waitForFunction(() => window.orikata, null, { timeout: 20000 }); return { page, say };
}

/** Walk through the page like a person. Each half of the lessons has its own visitor, so the halves run at the same time. */
async function clickThrough(name, half, options) {
  const { page, say } = await openPage(`${name} ${half + 1}`, { ...options }), shot = (n) => page.screenshot({ path: path.join(OUT, `${name}_${n}.png`) });
  const wide = async (where) => { const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 0) say(`${where} is ${w}px too wide`); };
  // the page reacts to a new address a moment after the click, so wait for the text; a step that takes long to open is a fault too
  const shows = (sel, text) => page.waitForFunction(([q, t]) => document.querySelector(q).textContent.startsWith(t), [sel, text], { timeout: 3000 }).then(() => true, () => false); let slowest = [0, ''];
  await page.waitForFunction(() => document.body.dataset.pictures === 'ready', null, { timeout: 60000 }); await wide('home'); if (!half) { await shot('home'); await page.screenshot({ path: path.join(OUT, `${name}_all.png`), fullPage: true }); }
  const everything = await page.evaluate(() => [...orikata.lessons, ...orikata.school].map((l) => ({ id: l.id, name: l.name, school: !!l.school, steps: orikata.fold(l).steps.length }))), total = everything.reduce((n, l) => n + l.steps, 0); let sum = 0;
  const list = everything.filter((l) => { const first = sum < total / 2; sum += l.steps; return first === !half; }), models = list.filter((l) => !l.school).length, folded = `folded ${models} of 13`;
  for (const l of list) {
    await page.click(`a.card[href="#/${l.id}/1"]`); if (!(await shows('#name', l.name))) say(`${l.id} did not open`);
    for (let i = 1; i <= l.steps; i++) {
      const from = Date.now(); if (!(await shows('#count', `Step ${i} of`))) say(`${l.id}: step ${i} did not open`); const ms = Date.now() - from; if (ms > slowest[0]) slowest = [ms, `${l.id} step ${i}`];
      if (i === Math.min(4, l.steps) && l.id === 'crane') { await page.waitForTimeout(2400); const a = await page.evaluate(() => orikata.table.now); await page.waitForTimeout(300); const b = await page.evaluate(() => orikata.table.now); if (a === b) say('the fold does not play'); await page.click('#play'); await shot('lesson'); await wide('lesson'); }
      const hidden = await page.evaluate(() => { const r = document.querySelector('#next').getBoundingClientRect(); return r.bottom > innerHeight + 1 || r.top < 0; }); if (hidden) say(`${l.id}: the Next button is off the screen at step ${i}`);
      await page.click('#next');
    }
    if (l.school) { await page.waitForSelector('#home:not([hidden])', { timeout: 3000 }).catch(() => say(`${l.id}: did not return home`)); continue; }
    if (!(await page.isVisible('#done'))) say(`${l.id}: no finish message`); if (l.id === 'crane') { await page.waitForTimeout(700); await shot('finish'); } await page.click('#leave'); await page.waitForSelector('#home:not([hidden])');
  }
  await page.waitForSelector('#progress:not([hidden])'); if (!(await page.textContent('#progress')).includes(folded)) say(`progress says "${await page.textContent('#progress')}"`);
  await page.reload(); await page.waitForFunction(() => window.orikata); if (!(await page.textContent('#progress')).includes(folded)) say('progress is lost after a reload');
  if (slowest[0] > 700) say(`${slowest[1]} took ${slowest[0]} ms to open`);
  if (half) { await page.close(); console.log(`${name}, second half: ${list.length} lessons, slowest step ${slowest[1]} in ${slowest[0]} ms`); return; }
  // the slider, a colour, a jump by dot, the link to the fold school and back
  await page.goto(`${url}#/crane/4`); await page.waitForSelector('#lesson:not([hidden])'); await page.fill('#time', '500'); const at = await page.evaluate(() => orikata.table.now / orikata.table.length); if (Math.abs(at - 0.5) > 0.01) say('the slider does not move the paper');
  await page.click('#colours button >> nth=5'); await page.click('#dots button >> nth=1'); if (!(await shows('#count', 'Step 2'))) say('the step dots do not work');
  await page.click('#skill'); if (!(await shows('#name', 'Preliminary base'))) say('the fold school link does not work'); await page.click('#leave'); if (!(await shows('#name', 'Crane')) || !(await shows('#count', 'Step 2 of 14'))) say('the way back from the fold school is wrong');
  await page.close(); console.log(`${name}, first half: ${list.length} lessons and the controls, slowest step ${slowest[1]} in ${slowest[0]} ms`);
}

/** One picture per lesson with every step at five moments. */
async function sheets() {
  const { page } = await openPage('sheets', { viewport: { width: 1200, height: 800 } }), ids = only || await page.evaluate(() => [...orikata.lessons, ...orikata.school].map((l) => l.id));
  for (const id of ids) {
    await page.goto(`${url}#/${id}/1`); await page.waitForSelector('#lesson:not([hidden])');
    const data = await page.evaluate((id) => {
      const o = orikata, l = [...o.lessons, ...o.school].find((x) => x.id === id), steps = o.fold(l).steps, W = 250, H = 200, c = document.createElement('canvas'), T = o.table; c.width = W * 5; c.height = H * steps.length; const g = c.getContext('2d'); g.font = '13px sans-serif'; T.resize(W * 2, H * 2);
      steps.forEach((s, i) => { T.show(l, i); [0.4 / T.length, 0.4, 0.62, 0.8, 1].forEach((k, j) => { T.seek(k * T.length); T.snap = true; T.draw(); g.fillStyle = getComputedStyle(document.querySelector('.stage')).backgroundColor; g.fillRect(j * W, i * H, W, H); g.drawImage(T.canvas, j * W, i * H, W, H); g.fillStyle = l.level === 4 ? '#fff' : '#000'; if (!j) g.fillText(`${i + 1}. ${s.title}`, 6, i * H + 16); }); });
      return c.toDataURL('image/png');
    }, id);
    fs.writeFileSync(path.join(OUT, `sheet_${id}.png`), Buffer.from(data.split(',')[1], 'base64'));
  }
  console.log(`pictures of ${ids.length} lessons in tools/out/`); await page.close();
}

const jobs = []; if (!only) [0, 1].forEach((half) => jobs.push(clickThrough('desktop', half, { viewport: { width: 1360, height: 820 } }), clickThrough('phone', half, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }))); if (flag) jobs.push(sheets());
for (const r of await Promise.allSettled(jobs)) if (r.status === 'rejected') errors.push(r.reason.message);
await browser.close(); close();
if (errors.length) { console.error(`\nFAILED\n  ${errors.slice(0, 25).join('\n  ')}`); process.exit(1); }
console.log('OK');
