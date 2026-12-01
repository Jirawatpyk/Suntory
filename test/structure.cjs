/* The shared structure: the data check at load, the word clock with recorded cue times, "listen, then act", and the Mark.
   Usage: node test/structure.cjs  (needs Playwright) */
const { chromium } = require('./browser.cjs'); const path = require('path'); const fs = require('fs'); const assert = require('assert'); const { spawnSync } = require('child_process');
(async () => {
  const base = 'file://' + path.resolve(__dirname, '../src/index.html?fast=1'); const b = await chromium.launch(); const errors = [];
  const ok = (name) => console.log('  ok  ' + name);
  const open = async () => { const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); p.on('pageerror', e => errors.push(String(e))); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); await p.goto(base); return p; };
  /* ---- the data check: what it finds is tested without a browser (unit/data.test.mjs); here, that the course runs it at load and how a broken screen is shown ---- */
  let p = await open();
  assert.deepEqual(await p.evaluate(() => __course.engine.problems), []); assert.deepEqual(errors, []);
  await p.evaluate(() => { const S = COURSE.screens, by = id => S.find(s => s.id === id);
    by('c2-triangle').answer = 'x'; by('c3-key').vo[0].text = ''; S.push({ id: 'c7-vote-2', template: 'nothing', chapter: 7, title: 'Twice' }); });
  /* a screen that cannot be shown: its title, Next open; one with a fault only is shown */
  await p.evaluate(() => { __course.state.data.m = COURSE.screens.length - 1; }); await p.click('#gate-go');
  const shown = await p.evaluate(() => { const keep = console.error; console.error = () => {}; const go = id => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = i; __course.engine.go(i); };
    go('c2-triangle'); const a = { h1: document.querySelector('#main h1').textContent, tri: !!document.querySelector('.sf-triangle'), next: !document.querySelector('#ftr [data-act="next"]').disabled && document.querySelector('#ftr [data-act="next"]').getAttribute('aria-disabled') !== 'true', playing: __course.audio.playing, m: __course.state.data.m > __course.engine.current };
    go('c3-key'); const key = !!document.querySelector('#main .sf-scene'); let unknown = ''; try { __course.state.data.m = COURSE.screens.length - 1; __course.engine.go(COURSE.screens.length - 1); unknown = document.querySelector('#main h1').textContent + '|' + (__course.state.data.m > __course.engine.current); } catch (e) { unknown = 'threw ' + e; }
    __course.audio.stop(); console.error = keep; return { a, key, unknown }; });
  assert.deepEqual(shown, { a: { h1: 'The fraud triangle', tri: false, next: true, playing: false, m: true }, key: false, unknown: 'Twice|true' }, JSON.stringify(shown));
  ok('[SH-31] the course checks its data at load and the shipped data has no problem; a screen that cannot be shown, or whose template is unknown, is its title with Next open');
  await p.close(); errors.length = 0;
  /* ---- the word clock ---- */
  p = await open();
  const w = await p.evaluate(() => { const W = __course.audio.warp, r = x => Math.round(x * 1000) / 1000;
    return { even: [W([], 0, 10), W([], 2.5, 10), W([], 10, 10), W([], 12, 10)].map(r), noLength: W([[6, .5]], 3, NaN), bent: [W([[6, .5]], 3, 10), W([[6, .5]], 6, 10), W([[6, .5]], 8, 10)].map(r),
      two: [W([[2, .5], [8, .6]], 2, 10), W([[2, .5], [8, .6]], 5, 10), W([[2, .5], [8, .6]], 9, 10)].map(r), late: r(W([[12, .5]], 5, 10)), back: r(W([[2, .5], [4, .3]], 5, 10)),
      words: [SF.words.startOf('Take one side away', 'Three sides. Take one side away, it falls.'), SF.words.startOf('not there', 'Three sides.'), SF.words.has('S$ 12,000', 'The quote is S$ 12,000 today.')] }; });
  assert.deepEqual(w, { even: [0, 0.25, 1, 1], noLength: 0, bent: [0.25, 0.5, 0.75], two: [0.5, 0.55, 0.8], late: 0.5, back: 0.688, words: [0.25, -1, true] }, JSON.stringify(w));
  const tool = spawnSync(process.execPath, [path.join(__dirname, '../tools/cues.cjs'), '--json'], { encoding: 'utf8' }); const cues = JSON.parse(tool.stdout);
  assert.ok(cues.some(c => c.line === 'C2-05' && c.what === 'side taken away' && c.phrase === 'Take one side away') && cues.some(c => c.what === 'trait') && cues.some(c => c.what === 'lesson'), tool.stdout + tool.stderr);
  ok('[AU-16] the clock is even without timing; with a recorded second for a phrase it passes through that point, before, at and after it; an entry beyond the recording or out of order is left out; the cue list names the triangle’s line, the traits and the lessons');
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
  const src = ['vote', 'inbox', 'concept'].map(f => fs.readFileSync(path.join(__dirname, '../src/js/templates/' + f + '.js'), 'utf8'));
  assert.ok(src.every(s => /ctx\.listen\(/.test(s) && !/\blocked\s*=/.test(s)), 'a template still keeps its own lock');
  ok('[AU-17] first visit: the screen is waiting, the footer says why, Next is locked, and the action runs when the lines end; on a completed screen the lines play, nothing waits and Next is open; the vote, the inbox and the concept build all wait through ctx.listen');
  /* ---- the Mark ---- */
  const M = await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = SF.mark('correct', ', correct answer') + SF.mark('incorrect'); document.body.appendChild(d); const m = d.querySelectorAll('.sf-mark');
    const r = { n: m.length, cls: [m[0].className, m[1].className], hidden: [...m].every(x => x.getAttribute('aria-hidden') === 'true'), words: d.querySelector('.sf-visually-hidden').textContent, round: getComputedStyle(m[0]).borderRadius !== '0px', differ: getComputedStyle(m[0]).backgroundColor !== getComputedStyle(m[1]).backgroundColor, icon: !!m[0].querySelector('svg') }; d.remove(); return r; });
  assert.deepEqual(M, { n: 2, cls: ['sf-mark sf-mark--correct', 'sf-mark sf-mark--incorrect'], hidden: true, words: ', correct answer', round: true, differ: true, icon: true });
  assert.ok(/SF\.mark\(/.test(src[2]) && /SF\.mark\(/.test(src[0]) && !/class="sf-mark/.test(src.join('')), 'a template writes the mark by hand');
  ok('[CT-05] the Mark is a round disc with a tick or a cross, hidden from screen readers, its meaning in words beside it; the templates make it with SF.mark');
  assert.deepEqual(errors, []); ok('[SH-18] no console errors');
  await b.close();
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
