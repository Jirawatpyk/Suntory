// The shared structure, the parts that need a screen. Moved from test/structure.cjs; the clock, the cue list and the source checks are in
// unit/structure.test.mjs, what the data check finds in unit/data.test.mjs. The cue list stays here: tools/cues.cjs opens the course in a browser.
// The data check run at load and how a broken screen is shown; "listen, then act"; the Mark as drawn.
'use strict';
const { test } = require('@playwright/test');
const assert = require('assert');
const path = require('path');
const { spawnSync } = require('child_process');
const { courseUrl, newPage, watch } = require('./helpers.cjs');

const base = courseUrl();
test.describe.configure({ timeout: 60000 });
// Each page is made as the older file made it: motion as the system has it (reducedMotion 'no-preference'), not the suite's 'reduce'.

test('the page takes its language from the course data: en-GB as shipped, and whatever COURSE.lang says when it changes @ST-02', async ({ browser }) => {
  const errors = [], p = watch(await newPage(browser), errors);
  await p.goto(base);
  assert.equal(await p.evaluate(() => document.documentElement.lang + '|' + COURSE.lang), 'en-GB|en-GB');
  const q = watch(await newPage(browser), errors);
  /* a translated package: the data says vi-VN and nothing else changes */
  await q.addInitScript(() => { let c; Object.defineProperty(window, 'COURSE', { configurable: true, get: () => c, set: v => { v.lang = 'vi-VN'; c = v; } }); });
  await q.goto(base);
  assert.equal(await q.evaluate(() => document.documentElement.lang), 'vi-VN');
  /* a malformed tag is not put on the page: it keeps en-GB, and the data check reports it */
  const r = watch(await newPage(browser), []);
  await r.addInitScript(() => { let c; Object.defineProperty(window, 'COURSE', { configurable: true, get: () => c, set: v => { v.lang = 'Vietnamese'; c = v; } }); });
  await r.goto(base);
  assert.deepEqual(await r.evaluate(() => [document.documentElement.lang, __course.engine.problems.map(x => x.id + ': ' + x.text)]), ['en-GB', ['course: lang "Vietnamese" is not a language tag such as "en-GB" (ST-02)']]);
  await r.close();
  assert.deepEqual(errors, []);
  await p.close(); await q.close();
});

test('the course checks its data at load and the shipped data has no problem; a screen that cannot be shown, or whose template is unknown, is its title with Next open @SH-31 @SH-18', async ({ browser }) => {
  const errors = [], p = watch(await newPage(browser, { reducedMotion: 'no-preference' }), errors);
  await p.goto(base);
  assert.deepEqual(await p.evaluate(() => __course.engine.problems), []); assert.deepEqual(errors, []);
  await p.evaluate(() => { const S = COURSE.screens, by = id => S.find(s => s.id === id);
    by('c2-ask').answer = 'x'; by('c3-key').vo[0].text = ''; S.push({ id: 'c7-vote-2', template: 'nothing', chapter: 7, title: 'Twice' }); });
  /* a screen that cannot be shown: its title, Next open; one with a fault only is shown */
  await p.evaluate(() => { __course.state.data.m = COURSE.screens.length - 1; }); await p.click('#gate-go');
  const shown = await p.evaluate(() => { const keep = console.error; console.error = () => {}; const go = id => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = i; __course.engine.go(i); };
    go('c2-ask'); const a = { h1: document.querySelector('#main h1').textContent, tri: !!document.querySelector('.t-tri'), next: !document.querySelector('#ftr [data-act="next"]').disabled && document.querySelector('#ftr [data-act="next"]').getAttribute('aria-disabled') !== 'true', playing: __course.audio.playing, m: __course.state.data.m > __course.engine.current };
    go('c3-key'); const key = !!document.querySelector('#main .t-rt'); let unknown = ''; try { __course.state.data.m = COURSE.screens.length - 1; __course.engine.go(COURSE.screens.length - 1); unknown = document.querySelector('#main h1').textContent + '|' + (__course.state.data.m > __course.engine.current); } catch (e) { unknown = 'threw ' + e; }
    __course.audio.stop(); console.error = keep; return { a, key, unknown }; });
  assert.deepEqual(shown, { a: { h1: 'Which part of the triangle?', tri: false, next: true, playing: false, m: true }, key: false, unknown: 'Twice|true' }, JSON.stringify(shown));
  assert.deepEqual(errors, []);
  await p.close();
});

test('listen, then act: first visit waits with the footer saying why and Next locked, the action runs when the lines end; a completed screen plays its lines with Next open. The Mark is a round disc with a tick or a cross, hidden from screen readers, its meaning in words beside it @AU-17 @CT-05 @SH-18', async ({ browser }) => {
  const errors = [], p = watch(await newPage(browser, { reducedMotion: 'no-preference' }), errors);
  await p.goto(base);
  /* ---- listen, then act ---- */
  const L = await p.evaluate(async () => { const log = []; SF.templates.probe = { layout: 'story', ownAudio: true, render: function (sc, ctx) { window.__ctx = ctx; ctx.main.innerHTML = '<h1>Probe</h1>';
      ctx.listen([{ id: 'X-01', speaker: 'Narrator', text: 'One two three.' }], 'Listen, then try.', function (quiet) { log.push('after:' + quiet + ':' + ctx.listening); ctx.done(quiet); }, { before: function () { log.push('before:' + ctx.listening); }, onLine: function () { log.push('line'); } }); } };
    COURSE.screens.push({ id: 'probe', template: 'probe', chapter: 7, title: 'Probe', unlockNext: 'answered' }); const i = COURSE.screens.length - 1; __course.state.data.m = i; document.getElementById('gate-go').click(); __course.engine.go(i);
    const next = () => { const n = document.querySelector('#ftr [data-act="next"]'); return !(n.disabled || n.getAttribute('aria-disabled') === 'true'); };
    const first = { log: log.slice(), status: document.getElementById('ftr-status').textContent, next: next(), listening: __ctx.listening };
    await new Promise(r => { const t = setInterval(() => { if (!__course.audio.playing) { clearInterval(t); r(); } }, 10); });
    const ended = { log: log.slice(), next: next(), listening: __ctx.listening }; log.length = 0;
    __course.engine.go(i); const again = { log: log.slice(), next: next(), listening: __ctx.listening, playing: __course.audio.playing }; __course.audio.stop(); return { first, ended, again }; });
  assert.deepEqual(L, { first: { log: ['before:true', 'line'], status: 'Listen, then try.', next: false, listening: true }, ended: { log: ['before:true', 'line', 'after:false:false'], next: true, listening: false },
    again: { log: ['before:false', 'line', 'after:true:false'], next: true, listening: false, playing: true } }, JSON.stringify(L));
  /* ---- the Mark ---- */
  const M = await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = SF.mark('correct', ', correct answer') + SF.mark('incorrect'); document.body.appendChild(d); const m = d.querySelectorAll('.sf-mark');
    const r = { n: m.length, cls: [m[0].className, m[1].className], hidden: [...m].every(x => x.getAttribute('aria-hidden') === 'true'), words: d.querySelector('.sf-visually-hidden').textContent, round: getComputedStyle(m[0]).borderRadius !== '0px', differ: getComputedStyle(m[0]).backgroundColor !== getComputedStyle(m[1]).backgroundColor, icon: !!m[0].querySelector('svg') }; d.remove(); return r; });
  assert.deepEqual(M, { n: 2, cls: ['sf-mark sf-mark--correct', 'sf-mark sf-mark--incorrect'], hidden: true, words: ', correct answer', round: true, differ: true, icon: true });
  assert.deepEqual(errors, []);
  await p.close();
});

test('the cue list names the triangle’s line, the traits and the lessons @AU-16', () => {
  const tool = spawnSync(process.execPath, [path.join(__dirname, '..', 'tools', 'cues.cjs'), '--json'], { encoding: 'utf8' });
  assert.equal(tool.status, 0, tool.stderr);
  const cues = JSON.parse(tool.stdout);
  assert.ok(cues.some(c => c.line === 'C2-05' && c.what === 'side taken away' && c.phrase === 'Take one side away') && cues.some(c => c.what === 'trait') && cues.some(c => c.what === 'lesson'), tool.stdout + tool.stderr);
});
