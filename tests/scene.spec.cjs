// T03 Story scene, on Chapter 4 as it was built with T03 (rules SC-01 to SC-04, SC-06, SC-07, LY-19 and the shell and sound rules the older file checked here).
// Since 7 Dec 2026 Chapter 4 has its own template (T17, tests/meet.spec.cjs); its T03 data is kept as a fixture (tests/fixtures/scene-c4.cjs),
// put in place of c4-meet and c4-trust in each page, because it is the one scene that uses a storyboard trait, traits under a card, item widths
// and the taller cuts with a character's place in them.
// Moved from test/scene.cjs when the chapter was rebuilt from the board "Chapter 4: meet Erica" (approved 3 Dec 2026): one test for each block
// of the older file that opened its own pages, each checking that all its named checks ran; new tests for the storyboard's "Never takes leave"
// (SC-01), the taller cuts on a phone and an upright tablet (SC-06, LY-19), the prompts of C4-05 brought into view on a phone (SC-04), and the
// smaller pictures of a laptop window (SC-07: the tags and the card clear of Erica's face, the prompts under the card at every size).
'use strict';
const { test } = require('@playwright/test');
const assert = require('assert');
const http = require('http'), fs = require('fs'), path = require('path');
const { courseUrl, newPage } = require('./helpers.cjs');
const { inject } = require('./fixtures/scene-c4.cjs');

test.describe.configure({ timeout: 240000 });
const base = courseUrl('');
const check = n => test.info().annotations.push({ type: 'check', description: n });
const checks = () => test.info().annotations.filter(a => a.type === 'check').length;
const LEAVE = 'Never takes leave', CUE = 'She hasn’t taken a proper holiday';

/* a page as the older file made it: motion on (the config's default is reduced motion) unless asked, errors kept, past the start gate, Chapter 4 as a T03 scene (the fixture), on c4-meet */
const pager = (browser, errors) => async (vp, query, opts) => { const p = await newPage(browser, Object.assign({ viewport: vp, reducedMotion: 'no-preference' }, opts || {}));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(String(e)));
  await p.goto(base + (query || '')); await p.click('#gate-go'); await inject(p);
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

test('held wide on a tablet (768 to 1023 px wide): each scene opens at its final size, its subtitle in its place under the picture from the first frame, never docked; what is laid over the picture stays on it; Subtitles off gives the picture the room @LY-23 @AU-01 @SC-07', async ({ browser }) => {
  // at the Narrator's pace, motion on, from the opening until the first line has been up a second (8 Dec 2026: the picture opened wide and shrank
  // when the first line docked the bar); c5-scene-2 had the largest shrink, c5-reflect and c6-bridge need two lines under 830 px wide
  const errors = [], page = pager(browser, errors); let n = 0;
  for (const [w, hh] of [[900, 600], [768, 560], [1023, 560]]) {
    const p = await page({ width: w, height: hh }, '');
    for (const id of ['c5-scene-2', 'c5-reflect', 'c6-bridge']) {
      await p.evaluate((id) => { window.__f = { widths: [], docked: false, under: 0, n: 0 }; const t0 = performance.now();
        const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i);
        (function f() { const t = document.querySelector('.t-scene'), s = document.querySelector('#main .sf-subtitle:not([hidden])'), foot = document.getElementById('ftr').getBoundingClientRect().top;
          if (t) { const v = Math.round(t.getBoundingClientRect().width); if (__f.widths[__f.widths.length - 1] !== v) __f.widths.push(v); __f.n++; }
          if (document.getElementById('main').classList.contains('has-docked')) __f.docked = true;
          if (s && s.textContent.trim()) { if (!__f.seen) __f.seen = performance.now(); if (!s.classList.contains('is-docked')) __f.under = Math.max(__f.under, Math.round(s.getBoundingClientRect().bottom - foot)); }
          if (__f.seen && performance.now() - __f.seen > 1000 || performance.now() - t0 > 20000) __f.done = true; else requestAnimationFrame(f); })(); }, id);
      await p.waitForFunction(() => __f.done, null, { timeout: 30000 });
      const f = await p.evaluate(() => __f);
      assert.ok(f.seen && f.n >= 2, w + '×' + hh + ' ' + id + ': no subtitle, or too few frames (' + f.n + ')');
      assert.deepEqual([f.widths.length, f.docked, f.under <= 0], [1, false, true], w + '×' + hh + ' ' + id + ': ' + JSON.stringify(f));
      // what is laid over the picture lies in the picture's own box, not the picture and the subtitle under it
      const box = await p.evaluate(() => { const o = document.querySelector('.t-scene__over'), s = document.querySelector('.t-scene .sf-scene').getBoundingClientRect(); if (!o) return null; const r = o.getBoundingClientRect(); return [Math.round(r.top - s.top), Math.round(r.bottom - s.bottom)]; });
      if (box) assert.deepEqual(box.map(x => Math.abs(x) <= 1), [true, true], w + '×' + hh + ' ' + id + ': the overlay is not the picture\'s box ' + box);
      n++;
    }
    // Subtitles off: no bar to keep room for, so the picture is larger, and still no scroll
    const on = await p.evaluate(() => document.querySelector('.t-scene').getBoundingClientRect().width);
    await p.locator('[data-act="subs"]').click(); await p.waitForTimeout(300);
    const off = await p.evaluate(() => ({ w: document.querySelector('.t-scene').getBoundingClientRect().width, scroll: document.documentElement.scrollHeight - innerHeight }));
    assert.ok(off.w > on + 40 && off.scroll === 0, w + '×' + hh + ': Subtitles off ' + JSON.stringify(off) + ' against ' + on);
    await p.locator('[data-act="subs"]').click(); await p.close();
  }
  assert.equal(n, 9);
  check('[LY-23 AU-01 SC-07] 900 × 600, 768 × 560 and 1023 × 560, from the opening through the first line of c5-scene-2, c5-reflect and c6-bridge: one width of the scene in every frame, the subtitle never docked and never under the footer, the overlay the picture\'s own box; with Subtitles off the picture is larger, with no scroll');
  assert.equal(checks(), 1, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('c6-bridge on a small picture: the three name tags clear of every face, at least 16 px apart, inside the picture; compact under 430 px of picture, at its foot under 280 px; the desktop unchanged @SC-14 @SC-07', async ({ browser }) => {
  // the faces of BR-01 in % of the picture (left, top, right, bottom), read once at 1280 × 720 (the shape and the crop are the same at every size)
  const FACES = { Ryan: [19, 18, 25, 32], Jamie: [32, 22, 38, 37], Alex: [43, 18, 49, 32] };
  const errors = [], page = pager(browser, errors); let n = 0;
  for (const [w, hh, off] of [[1280, 720], [1280, 620], [1023, 700], [1000, 650], [900, 600, 1], [900, 600], [768, 560], [1023, 560], [1000, 530], [900, 500], [1023, 450], [800, 431]]) {
    const p = await page({ width: w, height: hh }, '?fast=1', { reducedMotion: 'reduce' }); await go(p, 'c6-bridge'); await nextOpen(p);
    if (off) { await p.locator('[data-act="subs"]').click(); await p.waitForTimeout(200); }   // Subtitles off: the picture takes the bar's room (383 px high)
    const m = await p.evaluate((F) => { const sc = document.querySelector('.t-scene .sf-scene').getBoundingClientRect();
      const R = [...document.querySelectorAll('.t-over--tag')].map(t => { const b = t.querySelector('.sf-nametag').getBoundingClientRect(); return { n: t.querySelector('.sf-nametag__name').textContent, l: b.left, t: b.top, r: b.right, b: b.bottom, fs: parseFloat(getComputedStyle(t.querySelector('.sf-nametag__role')).fontSize) }; });
      const box = f => ({ l: sc.left + sc.width * f[0] / 100, t: sc.top + sc.height * f[1] / 100, r: sc.left + sc.width * f[2] / 100, b: sc.top + sc.height * f[3] / 100 });
      const gap = (a, b) => Math.max(b.l - a.r, a.l - b.r, b.t - a.b, a.t - b.b);
      let face = 1e9; R.forEach(a => Object.values(F).forEach(f => { face = Math.min(face, gap(a, box(f))); }));
      let pair = 1e9; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) pair = Math.min(pair, gap(R[i], R[j]));
      return { h: Math.round(sc.height), n: R.length, face: Math.round(face), pair: Math.round(pair), inside: R.every(a => a.l >= sc.left - 1 && a.r <= sc.right + 1 && a.t >= sc.top - 1 && a.b <= sc.bottom + 1),
        compact: R.every(a => a.r - a.l < 120), role: Math.min(...R.map(a => a.fs)), foot: R.every(a => Math.abs(a.b - R[0].b) < 1 && a.b > sc.top + sc.height * 0.8) }; }, FACES);
    assert.equal(m.n, 3, w + '×' + hh);
    assert.ok(m.face >= 8 && m.pair >= 16 && m.inside && m.role >= 13, w + '×' + hh + (off ? ' Subtitles off' : '') + ': ' + JSON.stringify(m));
    assert.equal(m.compact, m.h < 430, w + '×' + hh + ': compact only under 430 px of picture ' + JSON.stringify(m));
    assert.equal(m.foot, m.h < 280, w + '×' + hh + ': at the foot only under 280 px ' + JSON.stringify(m));
    n++; await p.close();
  }
  assert.equal(n, 12);
  check('[SC-14 SC-07] c6-bridge at 1280 × 720, 1280 × 620, 1023 × 700, 1000 × 650, 900 × 600 (Subtitles on and off), 768 × 560, 1023 × 560, 1000 × 530, 900 × 500, 1023 × 450 and 800 × 431: each tag at least 8 px clear of every face, 16 px from the next, inside the picture, its role 13 px or more; compact under 430 px of picture, at its foot under 280 px'); 
  assert.equal(checks(), 1, 'not every named check ran'); assert.deepEqual(errors, []);
});
