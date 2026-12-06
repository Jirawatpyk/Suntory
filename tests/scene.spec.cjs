// T03 Story scene, with the Chapter 4 screens (rules SC-01 to SC-04, SC-06, SC-07, LY-19 and the shell and sound rules the older file checked here).
// Moved from test/scene.cjs when the chapter was rebuilt from the board "Chapter 4: meet Erica" (approved 3 Dec 2026): one test for each block
// of the older file that opened its own pages, each checking that all its named checks ran; new tests for the storyboard's "Never takes leave"
// (SC-01), the taller cuts on a phone and an upright tablet (SC-06, LY-19), the prompts of C4-05 brought into view on a phone (SC-04), and the
// smaller pictures of a laptop window (SC-07: the tags and the card clear of Erica's face, the prompts under the card at every size).
'use strict';
const { test } = require('@playwright/test');
const assert = require('assert');
const http = require('http'), fs = require('fs'), path = require('path');
const { courseUrl, newPage } = require('./helpers.cjs');

test.describe.configure({ timeout: 240000 });
const base = courseUrl('');
const check = n => test.info().annotations.push({ type: 'check', description: n });
const checks = () => test.info().annotations.filter(a => a.type === 'check').length;
const LEAVE = 'Never takes leave', CUE = 'She hasn’t taken a proper holiday';

/* a page as the older file made it: motion on (the config's default is reduced motion) unless asked, errors kept, past the start gate, on c4-meet */
const pager = (browser, errors) => async (vp, query, opts) => { const p = await newPage(browser, Object.assign({ viewport: vp, reducedMotion: 'no-preference' }, opts || {}));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(String(e)));
  await p.goto(base + (query || '')); await p.click('#gate-go');
  if (query !== null) await go(p, 'c4-meet');
  return p; };
const go = (p, id) => p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
const nextOpen = p => p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
/* open a scene with the narration held: its hooks are kept in __n and called by step() */
const held = (p, id) => p.evaluate((id) => { const A = __course.audio; if (!A.__play) A.__play = A.play; A.play = function (lines, o) { window.__n = { lines, o }; };
  const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); return __n.lines.map(l => l.id).join(); }, id);
const step = (p, i, f) => p.evaluate(([i, f]) => { if (f === undefined) __n.o.onLine(__n.lines[i], i); else __n.o.onProgress(__n.lines[i], i, f); }, [i, f]);
/* the subtitle as the course shows it for one cue of line i (k: the cue's index, -1 the last) */
const cue = (p, i, k) => p.evaluate(([i, k]) => { const l = __n.lines[i], c = SF.audio.cues(l.text, 90).map(x => x.text || x); SF.chrome.subtitle({ id: l.id, speaker: l.speaker, text: c[k < 0 ? c.length + k : k] }); return c.length; }, [i, k]);
/* the picture, Erica and what is on: boxes in px */
const look = p => p.evaluate(() => { const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; };
  const sc = R(document.querySelector('.sf-scene')), c = R(document.querySelector('.sf-scene__character')), f = R(document.getElementById('ftr'));
  const face = { l: c.l + c.w * 0.25, r: c.r - c.w * 0.25, t: Math.max(c.t, sc.t), b: c.t + c.h * 0.14 };
  const on = [...document.querySelectorAll('.t-beat.is-on')].map(e => ({ cls: e.className, ...R(e) })), hit = r => r.l < face.r && r.r > face.l && r.t < face.b && r.b > face.t;
  return { ratio: +(sc.w / sc.h).toFixed(2), centre: +((c.l + c.r) / 2 - sc.l).toFixed(1), sceneW: sc.w, ericaW: Math.round(c.w), ericaH: Math.round(c.h), scroll: document.documentElement.scrollHeight - innerHeight,
    side: document.documentElement.scrollWidth - innerWidth, onFace: on.filter(hit).map(x => x.cls), on, sc, f,
    shadow: [...document.querySelectorAll('.sf-scene__contact')].filter(e => e.getClientRects().length).length }; });

test('the Chapter 4 scenes at 1280 × 720: layout, words for screen readers, the lines, what stays to the end, Replay, on to Chapter 5 @LY-01 @LY-07 @SC-01 @SC-02 @SC-03 @AU-04 @AU-10 @SH-05 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const p = await page({ width: 1280, height: 720 }, '?fast=1');
  const lay = await p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); const s = r('#stage'), h = r('#hdr'), m = r('#main'), f = r('#ftr');
    return { footer: Math.round(s.bottom - f.bottom), main: Math.round(m.top - h.bottom), fill: Math.round(f.top - m.bottom), scroll: document.documentElement.scrollHeight - innerHeight }; });
  assert.deepEqual(lay, { footer: 0, main: 0, fill: 0, scroll: 0 }, JSON.stringify(lay)); check('[LY-01] 1280 x 720: header, scene and footer fit with no scrolling');
  const fit = await p.evaluate(() => { const s = document.querySelector('.sf-scene').getBoundingClientRect(); return { ratio: +(s.width / s.height).toFixed(2), inside: s.bottom <= document.querySelector('#ftr').getBoundingClientRect().top }; });
  assert.deepEqual(fit, { ratio: 2.22, inside: true }); check('[LY-07] scene keeps its 1232 : 554 shape on a desktop (a cut is for a phone and an upright tablet) and stays above the footer');

  // words for screen readers: the picture, the three lines, and the storyboard's tag, which no line speaks, after its line; the moving picture is hidden
  assert.equal(await p.locator('#main h1').textContent(), 'Meet Erica');
  const sr = await p.evaluate(() => [...document.querySelectorAll('#main .sf-visually-hidden p')].map(x => x.textContent));
  assert.equal(sr.length, 5, JSON.stringify(sr)); assert.ok(sr[1].startsWith('Narrator: This is Erica.') && sr[2] === 'On screen: Never takes leave.' && sr[3].startsWith('Erica:'), JSON.stringify(sr));
  assert.equal(await p.getAttribute('.t-scene', 'aria-hidden'), 'true'); assert.equal(await p.locator('.t-scene button, .t-scene a, .t-scene [tabindex]').count(), 0);
  check('[SC-03] picture described, all 3 lines listed, and "Never takes leave" (on screen only) read after C4-01; nothing focusable in the hidden scene');

  // lines are the VO script, word for word (spot check); what shows is taken from the line, or cued by words of it
  const vo = await p.evaluate(() => COURSE.built[4].flatMap(s => s.vo.map(l => l.id + '|' + l.text)));
  assert.deepEqual(vo, [
    'C4-01|This is Erica. Fourteen years with the company. Reliable. Helpful. She hasn’t taken a proper holiday in years.',
    'C4-02|Leave it with me. I’ll sort it out.',
    'C4-03|If Erica approved it, it must be okay.',
    'C4-04|Trust is a good thing. But trust is never a control. An earlier approval – even Erica’s – never replaces your own checks.',
    'C4-05|Watch the requests and decisions that follow. Some may seem routine. Consider which checks are needed and whether anything deserves clarification.' ]); check('[AU-10] Chapter 4 lines match VO script v1.2 (C4-01 to C4-05)');

  await nextOpen(p);
  assert.deepEqual(await p.locator('.t-trait.is-on').allTextContents(), ['Fourteen years with the company', 'Reliable', 'Helpful', LEAVE]); assert.equal(await p.locator('.t-beat.is-on .sf-bubble').count(), 1);
  assert.equal((await p.locator('.t-beat.is-on .sf-bubble').textContent()), '“If Erica approved it, it must be okay.”'); check('[SC-02] end of screen 1: 4 traits kept, only the last bubble shows');
  await p.click('[data-act="replay"]'); await p.waitForFunction(() => document.querySelectorAll('.t-trait.is-on').length === 4 && document.querySelectorAll('.t-beat.is-on .sf-bubble').length === 1 && !__course.audio.playing); check('[AU-04] replay runs the scene again');
  await p.click('[data-act="next"]'); await nextOpen(p);
  assert.equal(await p.locator('.t-beat.is-on .sf-lesson__text').textContent(), 'Trust is never a control.');
  assert.deepEqual(await p.locator('.t-trait.is-on').allTextContents(), ['Which checks are needed', 'Whether anything deserves clarification']);
  const trust = await look(p); assert.deepEqual([trust.ratio, trust.scroll, trust.onFace], [2.22, 0, []], JSON.stringify(trust));
  const lr = trust.on.find(x => /t-over/.test(x.cls) && !/traits/.test(x.cls)), tr = trust.on.find(x => /traits/.test(x.cls)); assert.ok(lr && tr && tr.t > lr.b, 'the prompts are not under the lesson card');
  check('[SC-01 SC-02] screen 2, the nearer picture: the lesson card stays to the end, the two prompts of C4-05 under it, nothing over Erica’s face, no scroll');
  await p.click('[data-act="next"]'); assert.ok((await p.textContent('#main')).includes('Red Flags')); check('[SH-05] Next goes on to Chapter 5');
  await p.close();
  assert.equal(checks(), 8, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('at the Narrator’s pace: traits wait for their words, Pause holds them, Erica’s bubble with her line, Replay while paused, nothing over her face @SC-01 @AU-03 @AU-04 @LY-07 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const p = await page({ width: 1280, height: 720 }, '');
  await p.waitForTimeout(400); assert.equal(await p.locator('.t-trait.is-on').count(), 0); check('[SC-01] traits wait for their words');
  const btn = () => p.evaluate(() => { const b = document.querySelector('[data-act="pause"]'); return b.getAttribute('aria-label') + '|' + (b.querySelector('polygon') ? 'play' : 'pause') + '|' + b.hasAttribute('aria-pressed') + '|' + b.hasAttribute('aria-disabled'); });
  assert.equal(await btn(), 'Pause|pause|false|false');
  // the count and the pause in one step, so nothing can arrive between them: what is on then (none, or on a loaded machine the first trait,
  // about 1.3 s into the line) must stay exactly as it is while paused
  const held0 = await p.evaluate(() => { const n = document.querySelectorAll('.t-trait.is-on').length; document.querySelector('[data-act="pause"]').click(); return n; });
  assert.equal(await btn(), 'Play|play|false|false'); assert.ok(held0 <= 1, 'too much on before the pause: ' + held0);
  await p.waitForTimeout(2500); assert.equal(await p.locator('.t-trait.is-on').count(), held0); assert.equal(await p.evaluate(() => __course.audio.paused), true); check('[AU-03] pause holds the scene; the button turns into Play (icon and name, no pressed state)');
  await p.click('[data-act="pause"]'); assert.equal(await btn(), 'Pause|pause|false|false'); await p.waitForFunction((n) => document.querySelectorAll('.t-trait.is-on').length === n + 1, held0, { timeout: 4000 });
  await p.waitForFunction(() => document.querySelectorAll('.t-trait.is-on').length === 4, null, { timeout: 8000 }); check('[SC-01] traits appear one by one, the storyboard’s "Never takes leave" last');
  assert.equal(await p.locator('.t-beat.is-on .sf-bubble').count(), 0);
  await p.waitForFunction(() => document.querySelectorAll('.t-beat.is-on .sf-bubble').length === 1, null, { timeout: 8000 });
  assert.ok((await p.textContent('.sf-subtitle')).startsWith('Erica:')); check('[SC-01] Erica’s bubble comes with her line and subtitle');
  // Replay while paused starts again and plays
  await p.click('[data-act="pause"]'); await p.click('[data-act="replay"]');
  assert.equal(await btn(), 'Pause|pause|false|false'); assert.equal(await p.evaluate(() => __course.audio.playing && !__course.audio.paused), true);
  assert.ok((await p.textContent('.sf-subtitle')).startsWith('Narrator: This is Erica.')); assert.equal(await p.locator('.t-beat.is-on .sf-bubble').count(), 0); check('[AU-04] Replay while paused starts the scene again from the first line, playing');
  await p.waitForFunction(() => document.querySelectorAll('.t-beat.is-on .sf-bubble').length === 1 && document.querySelector('.sf-subtitle').textContent.startsWith('Erica:'), null, { timeout: 15000 });
  // nothing on the scene covers Erica's face (top 30% of her picture)
  const clash = await p.evaluate(() => { const c = document.querySelector('.sf-scene__character').getBoundingClientRect(); const face = { l: c.left, r: c.right, t: c.top, b: c.top + c.height * .3 };
    return [...document.querySelectorAll('.t-beat.is-on')].filter(e => { const r = e.getBoundingClientRect(); return r.left < face.r && r.right > face.l && r.top < face.b && r.bottom > face.t; }).length; });
  assert.equal(clash, 0); check('[LY-07] nothing covers Erica’s face');
  await p.close();
  assert.equal(checks(), 6, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('"Never takes leave" arrives with "She hasn’t taken a proper holiday", not before; a cue not in the line is reported @SC-01 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const p = await page({ width: 1280, height: 720 }, null);
  assert.equal(await held(p, 'c4-meet'), 'C4-01,C4-02,C4-03'); await step(p, 0);
  const at = await p.evaluate((c) => SF.words.startOf(c, __n.lines[0].text), CUE);
  assert.ok(at > 0.5 && at < 0.6, 'the cue is not where it should be in C4-01: ' + at);
  const on = () => p.locator('.t-trait.is-on').allTextContents();
  await step(p, 0, at - 0.01); assert.deepEqual(await on(), ['Fourteen years with the company', 'Reliable', 'Helpful']);
  await step(p, 0, at); assert.deepEqual(await on(), ['Fourteen years with the company', 'Reliable', 'Helpful', LEAVE]);
  check('[SC-01] the storyboard’s "Never takes leave" (no line speaks it) shows when the Narrator says "She hasn’t taken a proper holiday", after the three spoken traits, not before');
  const warn = await p.evaluate(() => { const sc = JSON.parse(JSON.stringify(COURSE.screens.find(s => s.id === 'c4-meet'))), out = [];
    sc.vo[0].traits.items[3].at = 'She took a long holiday'; SF.templates.scene.check(sc, m => out.push('stop: ' + m), m => out.push('warn: ' + m)); return out; });
  assert.deepEqual(warn, ['warn: the trait "Never takes leave" of line C4-01: its cue "She took a long holiday" is not in the line']);
  check('[SC-01] a storyboard trait cued by words that are not in its line is reported by the data check');
  await p.close();
  assert.equal(checks(), 2, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('replay, a screen with no narration, a notice, progress on the old placeholder @AU-06 @AU-07 @LY-05 @SH-08 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const p = await page({ width: 1280, height: 720 }, '?fast=1');
  const READ = () => ['pause', 'replay'].map(a => { const b = document.querySelector('[data-act="' + a + '"]'); return (b.querySelector('polygon') ? 'play' : a) + ':' + b.getAttribute('aria-label') + ':' + b.hasAttribute('aria-disabled'); }).join(' ');
  const state = () => p.evaluate(READ);
  await p.waitForFunction(() => !__course.audio.playing);
  assert.equal(await state(), 'play:Play:false replay:Replay:false');
  assert.equal(await p.evaluate(() => { document.querySelector('[data-act="pause"]').click(); return __course.audio.playing + ' ' + document.querySelector('[data-act="pause"]').getAttribute('aria-label'); }), 'true Pause');
  await p.waitForFunction(() => document.querySelectorAll('.t-trait.is-on').length === 4 && !__course.audio.playing); check('[AU-06] after the last line the button reads Play, and Play runs the scene again');
  await p.evaluate(() => __course.engine.go(COURSE.screens.findIndex(s => s.id === 'c4-intro')));
  assert.equal(await state(), 'play:Play:true replay:Replay:true');
  await p.click('[data-act="pause"]', { force: true }); await p.click('[data-act="replay"]', { force: true }); assert.equal(await p.evaluate(() => __course.audio.playing), false); check('[AU-07] a screen with no narration: Replay and Play are marked unavailable and do nothing');
  assert.equal(await p.evaluate((read) => { __course.engine.go(COURSE.screens.findIndex(s => s.id === 'c4-meet')); return (0, eval)('(' + read + ')')(); }, READ.toString()), 'pause:Pause:false replay:Replay:false');   // opened and read in one step: in fast mode the lines can be over before a separate read await p.waitForFunction(() => !__course.audio.playing);
  /* AU-08, how a line is cut into cues, is tested without a browser: unit/audio.test.mjs */
  // a notice (review mode, sound problem) takes a row: the scene gets smaller, the page still does not scroll
  const withNotice = await p.evaluate(() => { SF.chrome.notice('review'); const r = e => document.querySelector(e).getBoundingClientRect();
    return { scroll: document.documentElement.scrollHeight - innerHeight, clear: r('.sf-scene').bottom <= r('#ftr').top, under: r('.sf-scene').top >= r('#notice .sf-notice').bottom }; });
  assert.deepEqual(withNotice, { scroll: 0, clear: true, under: true }); check('[LY-05] with a notice showing, the scene still fits at 1280 x 720');
  // progress saved on a placeholder that has since become real screens stays in its chapter
  const kept = await p.evaluate(() => { const st = __course.state; st.load(JSON.stringify({ v: 1, m: 'c4-stub', c: 'c4-stub', a: {}, k: 0, s: [0, 0, 0], p: 1, f: 0 })); const id = COURSE.screens[st.data.c].id, m = COURSE.screens[st.data.m].id; st.reset(); return id + ' ' + m; });
  assert.equal(kept, 'c4-meet c4-meet'); check('[SH-08] progress saved on the old Chapter 4 placeholder resumes at the first Chapter 4 scene');
  await p.close();
  assert.equal(checks(), 4, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('recorded sound served slowly: pausing or replaying while it loads keeps the whole line @AU-09', async ({ browser }) => {
  const errors = [];
  const root = path.resolve(__dirname, '../src'), mp3 = fs.readFileSync(path.resolve(__dirname, '../test/fixtures/silence-3s.mp3'));
  const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg' };
  const srv = http.createServer((q, r) => { const f = decodeURIComponent(q.url.split('?')[0]); const ext = f.split('.').pop();
    if (ext === 'mp3') return setTimeout(() => { r.writeHead(200, { 'Content-Type': types.mp3, 'Content-Length': mp3.length }); r.end(mp3); }, 800);
    const file = path.resolve(root, '.' + (f === '/' ? '/index.html' : f)); if (!file.startsWith(root)) { r.writeHead(404); return r.end(); }
    fs.readFile(file, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(res => srv.listen(0, '127.0.0.1', res));
  try {
    const sound = async (act) => {
      const q = await newPage(browser, { reducedMotion: 'no-preference' }); q.on('pageerror', e => errors.push(String(e)));
      await q.addInitScript(() => { Object.defineProperty(window, 'COURSE_AUDIO', { get: () => ['C4-01'], set: () => {} }); });
      await q.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await q.click('#gate-go');
      const t0 = Date.now();
      await q.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c4-meet'); __course.state.data.m = i; __course.engine.go(i); });
      await act(q);
      await q.waitForFunction(() => (document.querySelector('.sf-subtitle') || {}).textContent && document.querySelector('.sf-subtitle').textContent.startsWith('Erica:'), null, { timeout: 15000 });
      const took = Date.now() - t0, notice = await q.locator('#notice .sf-notice').count(); await q.close(); return { took, notice };
    };
    const r1 = await sound(async q => { await q.waitForTimeout(200); await q.click('[data-act="pause"]'); await q.waitForTimeout(300); await q.click('[data-act="pause"]'); });
    assert.ok(r1.took >= 3300 && r1.took < 6000 && r1.notice === 0, JSON.stringify(r1)); check('[AU-09] pause and resume while the sound loads: the recording still plays to its end (' + r1.took + ' ms)');
    const r2 = await sound(async q => { await q.waitForTimeout(200); await q.click('[data-act="replay"]'); });
    assert.ok(r2.took >= 3300 && r2.took < 6000 && r2.notice === 0, JSON.stringify(r2)); check('[AU-09] replay while the sound loads: the line lasts as long as the recording (' + r2.took + ' ms)');
  } finally { srv.close(); }
  assert.equal(checks(), 2, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('a phone, 390 px: scene, subtitle, traits; bubbles hidden; no sideways scroll @SC-04 @LY-03 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const p = await page({ width: 390, height: 780 }, '?fast=1&m=1'); await nextOpen(p);
  const ph = await p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); const sc = r('.sf-scene'), sub = r('.sf-subtitle'), tr = r('.sf-traits');
    return { wide: document.documentElement.scrollWidth <= innerWidth, bubble: getComputedStyle(document.querySelector('.sf-bubble')).display, order: sc.bottom <= sub.top && sub.bottom <= tr.top }; });
  assert.deepEqual(ph, { wide: true, bubble: 'none', order: true }); check('[SC-04 LY-03] 390 px: scene, then subtitle, then traits; bubbles hidden; no sideways scroll');
  await p.close();
  assert.equal(checks(), 1, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('the taller cuts on a phone: Erica bigger and centred, the first scene not scrolling with every subtitle cue, at 390 × 664 and 360 × 640 @SC-06 @SC-04 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let n = 0;
  for (const [w, hh] of [[390, 664], [360, 640]]) {
    const p = await page({ width: w, height: hh }, null, { reducedMotion: 'reduce' });
    assert.equal(await held(p, 'c4-meet'), 'C4-01,C4-02,C4-03');
    for (let i = 0; i < 3; i++) { await step(p, i); await step(p, i, 1); const cues = await cue(p, i, 0);
      for (let k = 0; k < cues; k++) { await cue(p, i, k); await p.waitForTimeout(60); const m = await look(p); n++;
        assert.deepEqual([m.scroll, m.side, Math.abs(m.ratio - 3 / 2) < 0.02, Math.abs(m.centre - m.sceneW / 2) <= 1, m.shadow], [0, 0, true, true, 0], w + '×' + hh + ' C4-0' + (i + 1) + ' cue ' + (k + 1) + ': ' + JSON.stringify({ ...m, on: undefined })); } }
    assert.equal(await p.locator('.t-trait.is-on').count(), 4);
    const big = await look(p); assert.ok(big.ericaW >= (w === 390 ? 60 : 55), 'Erica is not bigger: ' + big.ericaW + ' px wide');
    assert.equal(await held(p, 'c4-trust'), 'C4-04,C4-05'); await step(p, 0); await step(p, 0, 1); await cue(p, 0, -1);
    const t = await look(p); assert.deepEqual([Math.abs(t.ratio - 16 / 9) < 0.02, Math.abs(t.centre - t.sceneW / 2) <= 1, t.scroll], [true, true, 0], w + '×' + hh + ' c4-trust: ' + JSON.stringify({ ...t, on: undefined }));
    await p.close();
  }
  assert.ok(n >= 8, 'too few subtitle cues measured: ' + n);
  check('[SC-06] on a phone (390 × 664, 360 × 640) the first scene is a 3 : 2 cut and the second a 16 : 9 cut, Erica centred and bigger (no shadow under her feet); the first scene does not scroll with any subtitle cue of its three lines and its four traits, the second not with its lesson');

  // at the Narrator's pace: the two prompts of C4-05 arrive under the fold and are brought into view, the lesson card with them
  const s = await page({ width: 390, height: 664 }, null, { reducedMotion: 'reduce' });
  await go(s, 'c4-trust');
  await s.waitForFunction(() => document.querySelectorAll('.t-trait.is-on').length === 2, null, { timeout: 40000 }); await s.waitForTimeout(700);
  const seen = await s.evaluate(() => { const f = document.getElementById('ftr').getBoundingClientRect(), h = document.getElementById('hdr').getBoundingClientRect(), last = [...document.querySelectorAll('.t-trait.is-on')].pop().getBoundingClientRect(), les = document.querySelector('.sf-lesson').getBoundingClientRect();
    return { y: scrollY > 0, last: last.bottom <= f.top, lesson: les.top >= h.bottom && les.bottom <= f.top, playing: __course.audio.playing }; });
  assert.deepEqual(seen, { y: true, last: true, lesson: true, playing: true }, JSON.stringify(seen));
  check('[SC-04] 390 × 664, at the Narrator’s pace: the prompts of C4-05 arrive below the fold and are brought into view, with the lesson card still in view');
  await s.close();
  assert.equal(checks(), 2, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('a tablet held upright, 768 × 1024: the square cut, Erica bigger and placed, the traits, the bubbles and the prompts clear of her face @SC-06 @LY-19 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const p = await page({ width: 768, height: 1024 }, null, { reducedMotion: 'reduce' });
  assert.equal(await held(p, 'c4-meet'), 'C4-01,C4-02,C4-03'); let n = 0;
  for (let i = 0; i < 3; i++) { await step(p, i); await step(p, i, 1); await cue(p, i, -1); await p.waitForTimeout(60); const m = await look(p); n++;
    assert.deepEqual([Math.abs(m.ratio - 1) < 0.02, Math.round(m.centre / m.sceneW * 100), m.onFace, m.scroll, m.shadow], [true, 55, [], 0, 0], 'C4-0' + (i + 1) + ': ' + JSON.stringify(m));
    const inside = m.on.every(x => x.l >= m.sc.l && x.r <= m.sc.r && x.t >= m.sc.t && x.b <= m.sc.b); assert.ok(inside, 'C4-0' + (i + 1) + ': something sticks out of the picture'); }
  const meet = await look(p), bub = meet.on.find(x => /sf-scene__layer/.test(x.cls));
  assert.ok(meet.ericaH >= 600, 'Erica is not bigger: ' + meet.ericaH);
  assert.ok(bub.r >= meet.sc.r - meet.sc.w * 0.05 && bub.t <= meet.sc.t + meet.sc.h * 0.1, 'the colleague’s bubble is not at the top right: ' + JSON.stringify(bub));
  assert.equal(await held(p, 'c4-trust'), 'C4-04,C4-05'); await step(p, 0); await step(p, 0, 1); await step(p, 1); await step(p, 1, 1); await cue(p, 1, -1); await p.waitForTimeout(60);
  const t = await look(p), lr = t.on.find(x => /t-over/.test(x.cls) && !/traits/.test(x.cls)), tr = t.on.find(x => /traits/.test(x.cls)); n++;
  assert.deepEqual([Math.abs(t.ratio - 1) < 0.02, Math.round(t.centre / t.sceneW * 100), t.onFace, t.scroll], [true, 64, [], 0], 'c4-trust: ' + JSON.stringify(t));
  assert.ok(lr && tr && tr.t > lr.b && tr.t - lr.b < 40 && tr.b <= t.sc.b, 'the prompts are not just under the lesson card, on the picture: ' + JSON.stringify([lr, tr]));
  assert.ok(n >= 4);
  check('[SC-06 LY-19] upright tablet: a square cut, Erica 600 px or more and at 55% (64% on the lesson screen); the traits at their upright place, the colleague’s bubble top right, the prompts just under the lesson card; nothing over her face or out of the picture, no scroll');
  await p.close();
  assert.equal(checks(), 1, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('smaller pictures (the desktop and tablet sizes of the matrix held wide, and a 900 × 600 window): the tags and the lesson card clear of Erica’s face, the prompts under the card at the same gap @SC-07 @LY-07 @LY-01', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let n = 0;
  for (const [w, hgt] of [[1280, 720], [1280, 620], [1366, 640], [1024, 700], [1024, 768], [1000, 700], [900, 600]]) {
    const p = await page({ width: w, height: hgt }, null, { reducedMotion: 'reduce' });
    for (const id of ['c4-meet', 'c4-trust']) {
      const k = (await held(p, id)).split(',').length;
      for (let i = 0; i < k; i++) { await step(p, i); await step(p, i, 1); await cue(p, i, -1); await p.waitForTimeout(60); const m = await look(p); n++;
        const at = `${w} × ${hgt} ${id} line ${i + 1}: `, inside = m.on.filter(x => /t-over/.test(x.cls)).every(x => x.l >= m.sc.l && x.r <= m.sc.r && x.t >= m.sc.t && x.b <= m.sc.b);
        assert.deepEqual([m.onFace, m.scroll, inside], [[], 0, true], at + JSON.stringify(m));
        if (id === 'c4-trust' && i === 1) { const lr = m.on.find(x => /t-over/.test(x.cls) && !/traits/.test(x.cls)), tr = m.on.find(x => /traits/.test(x.cls));
          assert.ok(lr && tr && Math.abs(tr.t - lr.b - 12) <= 1, at + 'the prompts are not 12 px under the lesson card: ' + JSON.stringify([lr, tr])); } } }
    await p.close();
  }
  assert.ok(n >= 35, 'too few moments looked at: ' + n);
  check('[SC-07 LY-07 LY-01] from 900 × 600 to 1280 × 720 held wide: on every line of both screens nothing over Erica’s face or out of the picture, no scroll; the prompts 12 px under the lesson card');
  assert.equal(checks(), 1, 'not every named check ran'); assert.deepEqual(errors, []);
});

/* WCAG 2.1 1.4.12 Text Spacing on c3-bridge (found by the a11y review of survey change 4, 3 Dec 2026): with the criterion's spacing the lesson card
   grew under its points, which had a place of their own. Now they sit under it in one column, so no point or the group's heading meets the card.
   Where the card and its points do not fit on the picture beside the requests and above the subtitle (with the spacing on the smaller pictures,
   and at 900 × 600 for everyone), they go under the picture with the subtitle (t-scene--under; survey item 14, board "Chapter 3" row 2b, approved
   3 Dec 2026). So at the desktop sizes of the matrix held wide and a 900 × 600 window, as built, with the spacing added after the card has shown,
   and with the spacing there from the start, every point is clear of the card, the requests and the subtitle at every cue of the line, and either
   inside the picture or under it (a subtitle docked over the foot of the window is left out: the page keeps room to scroll anything out from under
   it, AU-01). Where everything fits (1280 × 720, and the others without the spacing but 900 × 600) nothing moves. */
const SPACING = '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}';
/* wait until the scene has settled: whether it went under the picture, the picture, the card, the points, the requests and the subtitle unchanged
   for three drawn frames and then 200 ms more, longer than the 120 ms the course waits after a size change before it looks again (scene.js soon()).
   Counted in frames, so a browser that draws nothing for a while under load (WebKit in CI) makes the wait longer instead of beating it; a fixed
   sleep lost that race, and a cue set every 40 ms kept putting off the course's look until the loop ended (CI runs 47294438038, 47302524250).
   Bounded: false if it never settles. */
const settled = p => p.waitForFunction(k => {
  const s = window.__settle && window.__settle.k === k ? window.__settle : (window.__settle = { k }), t = performance.now();
  const now = JSON.stringify([!!document.querySelector('.t-scene--under'), ...[...document.querySelectorAll('.sf-scene, .t-beat.is-on .sf-lesson, .t-mail.is-on, .sf-subtitle, .t-trait.is-on, .t-over--traits .sf-traits__label')]
    .map(e => { const r = e.getBoundingClientRect(); return [e.className, r.left, r.top, r.right, r.bottom].join(); })]);
  if (now !== s.last) { s.last = now; s.frames = 0; return false; }
  if (++s.frames === 2) s.at = t;
  return s.frames >= 3 && t - s.at >= 200; }, Math.random(), { polling: 'raf', timeout: 5000 }).then(() => true, () => false);
test('c3-bridge with the text spacing of WCAG 1.4.12, added late or there from the start: its points clear of the lesson card, the requests and the subtitle at every cue, on the picture where they fit and under it where they do not @SC-07 @LY-07', async ({ browser }) => {
  const errors = [], page = pager(browser, errors), bad = [], where = {}, spill = new Set(); let n = 0, cues = 0;
  for (const [w, hgt] of [[1280, 720], [1366, 640], [1024, 768], [1024, 700], [900, 600]]) {
    for (const when of ['none', 'late', 'early']) {
      const p = await page({ width: w, height: hgt }, null, { reducedMotion: 'reduce' });
      if (when === 'early') await p.addStyleTag({ content: SPACING });
      await held(p, 'c3-bridge'); await step(p, 0); await step(p, 0, 1); const k = await cue(p, 0, -1);
      const at = `${w} × ${hgt} spacing ${when}: `;
      let calm = true; const settle = async why => { if (calm && !await settled(p)) { calm = false; bad.push(at + 'did not settle ' + why); } };   // once it has not, the page reads on without waiting, so the test ends and says so
      if (when === 'late') { await p.waitForTimeout(60); await p.addStyleTag({ content: SPACING }); }   // soon after the card, maybe while the course is still deciding: a time to act, not to read
      await settle('at the start of the line');
      for (let c = 0; c < k; c++) {
        await cue(p, 0, c); await settle('at cue ' + c); cues++;
        const m = await p.evaluate(() => { const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; };
          const one = s => { const e = document.querySelector(s); return e && e.getClientRects().length ? R(e) : null; };
          return { under: !!document.querySelector('.t-scene--under'), card: one('.t-beat.is-on .sf-lesson'), mail: one('.t-mail.is-on'), sub: one('.sf-scene-area > .sf-subtitle:not(.is-docked)'), sc: one('.sf-scene'),
            pills: [...document.querySelectorAll('.t-trait.is-on, .t-over--traits .sf-traits__label')].map(e => ({ text: e.textContent, ...R(e) })) }; });
        const meet = (a, b) => !!(a && b) && a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
        where[at] = m.under;
        if (!m.card || m.pills.length < 8) bad.push(at + 'not all on: ' + JSON.stringify(m));
        for (const x of [m.card, ...m.pills]) { if (!x) continue; n++; const name = '"' + (x.text || 'the lesson card') + '"';
          if (x !== m.card && meet(x, m.card)) bad.push(at + name + ' meets the lesson card');
          if (meet(x, m.mail)) { if (m.mail.b > m.sc.b + 0.5) spill.add(at.slice(0, -2)); else bad.push(at + name + ' meets the requests panel'); }   // a panel taller than the picture: docs/survey.md item 15
          if (meet(x, m.sub)) bad.push(at + name + ' meets the subtitle at cue ' + c);
          if (x.l < m.sc.l - 0.5 || x.r > m.sc.r + 0.5) bad.push(at + name + ' runs past the picture’s sides');
          if (!m.under && (x.t < m.sc.t || x.b > m.sc.b + 0.5)) bad.push(at + name + ' leaves the picture');
          if (m.under && x.t < m.sc.b) bad.push(at + name + ' is not under the picture'); }
      }
      await p.close();
    }
  }
  assert.ok(n >= 1000 && cues >= 100, 'too few items or cues looked at: ' + n + ', ' + cues);
  assert.deepEqual(bad.filter(b => /lesson card/.test(b)), []);
  check('[SC-07] c3-bridge from 900 × 600 to 1366 × 640 held wide, as built and with the 1.4.12 spacing added late or early: no point or heading meets the lesson card');
  assert.deepEqual(bad, []);
  check('[LY-07] c3-bridge at those sizes and 1280 × 720, as built and with the spacing late or early, at every cue: the card, every point and the heading clear of the requests and the subtitle, inside the picture or wholly under it');
  assert.ok([...spill].every(k => /^900 × 600 spacing (late|early)$/.test(k)), 'the requests panel taller than the picture somewhere new: ' + [...spill]);
  check('[LY-07] the requests panel runs past the foot of the picture only at 900 × 600 with the spacing, as before this change (docs/survey.md item 15)');
  // which windows move is measured, so it follows the browser's font metrics: at 900 × 600 without the spacing the points just fit in Firefox, and at
  // 1280 × 720 with it one browser's last point comes within the subtitle; without the spacing nothing moves from 1024 wide up
  const moved = Object.keys(where).filter(k => where[k]).map(k => k.slice(0, -2)), must = moved.filter(k => !/^(900 × 600 spacing none|1280 × 720 spacing (late|early))$/.test(k)).sort();
  assert.deepEqual(must, ['1024 × 700 spacing early', '1024 × 700 spacing late', '1024 × 768 spacing early', '1024 × 768 spacing late', '1366 × 640 spacing early', '1366 × 640 spacing late',
    '900 × 600 spacing early', '900 × 600 spacing late'].sort());
  check('[SC-07] under the picture only where they do not fit on it: with the spacing below 1280 × 720, and at 900 × 600 and 1280 × 720 where the browser’s fonts need it; 1024 to 1366 wide as built unchanged');
  assert.equal(checks(), 4, 'not every named check ran'); assert.deepEqual(errors, []);
});

/* At the Narrator's pace, 900 × 600 with the 1.4.12 spacing (item 14; under the picture in every browser): the course decides once, before the card arrives, and does not change its mind while the line plays;
   each item that arrives under the picture is brought into view, and the requests, which arrive on the picture, are brought back into view. The
   other scenes with traits under a card (c4-meet, c4-trust: under a card kept from an earlier line) never move under the picture. */
test('c3-bridge at 900 × 600 with the 1.4.12 spacing, at the Narrator’s pace: under the picture from the start of the line, once; each item brought into view as it arrives, then the requests; c4-meet and c4-trust stay on their pictures @SC-07 @LY-07', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const p = await page({ width: 900, height: 600 }, null);
  await p.evaluate(() => { window.__flips = []; window.__u = false; new MutationObserver(() => { const t = document.querySelector('.t-scene'); const u = !!(t && t.classList.contains('t-scene--under'));
    if (t && u !== window.__u) { window.__u = u; window.__flips.push({ u, card: !!document.querySelector('.t-stack--own > .t-beat.is-on:not(.t-over--traits)'), at: Math.round(performance.now()) }); } })
    .observe(document.getElementById('main'), { subtree: true, attributes: true, attributeFilter: ['class'], childList: true }); });
  await p.addStyleTag({ content: SPACING }); await go(p, 'c3-bridge');
  const seen = [];
  await p.waitForFunction(() => window.SF && SF.audio.playing);
  while (await p.evaluate(() => SF.audio.playing)) {
    seen.push(await p.evaluate(() => { const top = document.getElementById('hdr').getBoundingClientRect().bottom, foot = document.getElementById('ftr').getBoundingClientRect().top;
      const vis = e => { const r = e.getBoundingClientRect(); return Math.min(r.bottom, foot) - Math.max(r.top, top) >= r.height / 2; };   // at least half: a cue that takes two lines pushes what is under the subtitle down after it was brought into view, as on a phone
      const last = [...document.querySelectorAll('.t-trait.is-on')].pop(), mail = document.querySelector('.t-mail.is-on');
      return { on: document.querySelectorAll('.t-trait.is-on').length, last: last ? last.textContent : '', lastSeen: last ? vis(last) : true, mail: !!mail, mailSeen: mail ? vis(mail) : true, y: Math.round(scrollY) }; }));
    await p.waitForTimeout(400);
  }
  const flips = await p.evaluate(() => window.__flips);
  assert.ok(seen.length >= 20, 'too few moments looked at: ' + seen.length);
  assert.equal(flips.filter(f => f.u).length, 1, JSON.stringify(flips)); assert.ok(flips.every(f => f.u && !f.card), 'under once, before the card: ' + JSON.stringify(flips));
  check('[SC-07] at the Narrator’s pace at 900 × 600 with the spacing the card and points go under the picture once, before the card arrives, and stay there for the line');
  // an item is brought into view 180 ms after it arrives, smoothly: a moment that has not had 0.8 s since the last arrival does not count
  const settled = seen.filter((s, i) => i >= 2 && seen[i - 1].on === s.on && seen[i - 2].on === s.on && seen[i - 1].mail === s.mail && seen[i - 2].mail === s.mail);
  const unseen = settled.filter(s => !s.mail && !s.lastSeen), mail = settled.filter(s => s.mail);
  assert.ok(settled.filter(s => s.on > 0 && !s.mail).length >= 5 && mail.length >= 1, 'too few settled moments: ' + JSON.stringify(seen));
  assert.deepEqual(unseen, []); assert.ok(mail.every(s => s.mailSeen), 'the requests out of view: ' + JSON.stringify(mail));
  check('[SC-07] while the line plays each point is in view once it has arrived, and the requests are in view once they have arrived');
  for (const id of ['c4-meet', 'c4-trust']) {
    const lines = (await held(p, id)).split(','); assert.ok(lines.length >= 2, id + ' has too few lines');
    for (let i = 0; i < lines.length; i++) { await step(p, i); await step(p, i, 1); await p.waitForTimeout(120);
      assert.equal(await p.evaluate(() => !!document.querySelector('.t-scene--under')), false, id + ' line ' + i + ' moved under its picture'); }
  }
  check('[SC-07] c4-meet and c4-trust, every line at 900 × 600: their items stay on the picture');
  assert.equal(checks(), 3, 'not every named check ran'); assert.deepEqual(errors, []);
});

/* Survey change 4 (3 Dec 2026): a scene's places come from the data as custom properties, and the template's classes choose which to use at
   each size, so the stylesheet never has to beat an inline place with !important or find it with [style*=]. Every built scene, every line. */
test('a speaker change: the bubble that leaves fades where it was while the next pops in; where the two lie over each other it goes at once; nothing fades with motion off @SC-01 @SC-02 @AU-03', async ({ browser }) => {
  const cases = [[{ width: 1280, height: 720 }, 'c5-scene-2', 'no-preference', true], [{ width: 768, height: 1024 }, 'c5-scene-6', 'no-preference', false], [{ width: 1280, height: 720 }, 'c5-scene-2', 'reduce', false]];
  for (const [viewport, id, reducedMotion, fades] of cases) {
    const p = await newPage(browser, { viewport, reducedMotion });
    await p.goto(courseUrl('')); await p.click('#gate-go'); await p.locator('#home-t').waitFor();
    await p.evaluate(() => { __course.audio.play = function (lines, o) { window.__n = { lines, o }; }; });   // the lines are stepped here
    await p.evaluate(sid => { const i = COURSE.screens.findIndex(s => s.id === sid); __course.state.data.m = i; __course.engine.go(i); }, id);
    await p.waitForFunction(() => window.__n);
    await p.evaluate(() => __n.o.onLine(__n.lines[0], 0)); await p.waitForTimeout(400);
    const r = await p.evaluate(() => { __n.o.onLine(__n.lines[1], 1); const g = document.querySelector('.t-beat--leaving');
      return { copy: !!g, hidden: g ? g.getAttribute('aria-hidden') === 'true' && !g.classList.contains('is-on') : null, fading: g ? g.getAnimations().some(a => a.effectiveness !== 0 && a.effect.getKeyframes().some(k => k.opacity === '0' || k.opacity === 0)) : null,
        shown: document.querySelectorAll('.t-beat.is-on > .sf-bubble').length }; });
    assert.deepStrictEqual(r, fades ? { copy: true, hidden: true, fading: true, shown: 1 } : { copy: false, hidden: null, fading: null, shown: 1 }, id + ' ' + viewport.width + ' ' + reducedMotion);
    if (fades) {
      await p.evaluate(() => SF.motion.hold(true));   // Pause ends the fade at once
      assert.strictEqual(await p.evaluate(() => document.querySelectorAll('.t-beat--leaving').length), 0, 'Pause ends the fading copy');
      assert.strictEqual(await p.evaluate(() => { __n.o.onLine(__n.lines[0], 0); return document.querySelectorAll('.t-beat--leaving').length; }), 0, 'a line changed while held: no fade starts');
      await p.evaluate(() => SF.motion.hold(false));
    }
    await p.close();
  }
  check('[SC-01] a speaker change fades the old bubble while the next pops in, at once where they lie over each other or with motion off; Pause ends the fade');
});

test('every scene places its items, characters and shadows with custom properties only; the stylesheet needs no !important or [style*=] for them @LY-07 @SC-06 @LY-19 @SH-18', async ({ browser }) => {
  const errors = [], bad = []; let n = 0;
  const p = await pager(browser, errors)({ width: 1280, height: 720 }, '?fast=1', { reducedMotion: 'reduce' });
  const ids = await p.evaluate(() => COURSE.screens.filter(s => s.template === 'scene').map(s => s.id));
  for (const id of ids) {
    const lines = (await held(p, id)).split(',');
    for (let i = 0; i < lines.length; i++) {
      await step(p, i); await step(p, i, 1);
      const r = await p.evaluate(() => [...document.querySelectorAll('.t-scene, .t-beat, .t-stack, .sf-scene__character, .sf-scene__contact, .t-over .sf-lesson')].map(e => ({ cls: e.className, style: e.getAttribute('style') || '' })));
      for (const e of r) { n++; const plain = e.style.split(';').map(s => s.trim()).filter(Boolean).filter(s => !/^--[\w-]+\s*:/.test(s)); if (plain.length) bad.push(id + ' line ' + i + ' .' + e.cls.split(' ')[0] + ': ' + plain.join('; ')); }
    }
  }
  assert.ok(ids.length >= 4 && n >= 40, 'too few scenes or items looked at: ' + ids.length + ' scenes, ' + n + ' items');
  assert.deepEqual([...new Set(bad)], []);
  check('[LY-07 SC-06 LY-19] every built scene, every line: the items, the characters, their shadows and the lesson card carry their places as custom properties only');
  // whole rules, comments left out: a selector and its block may sit on different lines
  const rules = fs.readFileSync(path.join(__dirname, '..', 'src', 'css', 'course.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').match(/[^{};]+\{[^{}]*\}/g);
  const scene = /t-over|t-stack|t-at|t-cast|t-contact|sf-scene|t-scene|sf-lesson|sf-bubble/;
  assert.ok(rules.length >= 300, 'too few rules read from course.css: ' + rules.length);
  const forced = rules.map(r => r.replace(/\s+/g, ' ').trim()).filter(r => (r.includes('!important') && scene.test(r.split('{')[0])) || /\[style\b/.test(r));
  assert.deepEqual(forced.map(r => r.slice(0, 160)), []);
  check('[LY-07 SC-06 LY-19] course.css places nothing on a scene with !important, and finds no place by matching the style attribute');
  assert.equal(checks(), 2, 'not every named check ran'); assert.deepEqual(errors, []);
});
