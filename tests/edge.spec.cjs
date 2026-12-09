// Edge cases that cut across templates. Moved from test/edge.cjs: locks seen at real speed, Back, preferences kept between visits, sound
// that fails, and what a return visit reads out. One test: every page shares one browser context, as in the older file, so what one
// visit saves (subtitles off, a failed recording) is what the next visit finds. The real-speed narration runs on Playwright's clock: time
// still flows, and runFor() moves it on at once where the older file waited up to 90 s for a line to end.
'use strict';
const { test } = require('@playwright/test');
const assert = require('assert');
const { courseUrl } = require('./helpers.cjs');

test.describe.configure({ timeout: 180000 });
const check = n => test.info().annotations.push({ type: 'check', description: n });

/* moves the course's clock on in steps until fn() is true in the page (a line at real speed ends, a lock opens) */
async function until(p, fn, most = 120000) {
  for (let t = 0; t <= most; t += 250) { if (await p.evaluate(fn)) return; await p.clock.runFor(250); }
  throw new Error('still not true after ' + most / 1000 + ' s of course time: ' + fn);
}

test('locks at real speed, Back, double clicks, dialogs and the narration, Start over, Leave course, a broken save, preferences kept, a recording that fails, a return to a decided inbox @AU-12 @AU-13 @IB-06 @SH-02 @SH-03 @SH-09 @SH-10 @SH-11 @SH-12 @SH-16 @SH-22 @SH-23 @SH-24 @SH-25 @SH-26 @SH-18', async ({ browser }) => {
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'no-preference' });   // as the older file: motion as the system has it
  await ctx.clock.install();
  /* the gate is gone before the test moves on: with motion on, a press that returns to a kept place goes there after the card has lifted
     (sf-dur-fast, a timer), and a loaded runner can run that timer after the test has opened another screen: c4-meet was replaced by the
     kept c1-who 1 ms after asking for C4-01, so the recording's failure came for a line already stopped and no notice was shown (the
     "Sound didn't load" wait ran out: CI's WebKit, and Chromium and WebKit on Windows at 4 workers) */
  const open = async (q, init) => { const p = await ctx.newPage(); p.on('pageerror', e => errors.push(String(e))); if (init) await p.addInitScript(init); await p.goto(courseUrl(q)); await p.click('#gate-go');
    await until(p, () => !document.querySelector('.t-veil, #main.t-veiled')); return p; };
  const idx = (p, id) => p.evaluate((id) => COURSE.screens.findIndex(s => s.id === id), id);
  const at = (p) => p.evaluate(() => COURSE.screens[__course.engine.current].id);
  const nextLocked = (p) => p.evaluate(() => document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));

  // real speed: the lock is there while the line plays, and gone on a screen already done
  { const g = await ctx.newPage(); await g.goto(courseUrl('fast=1')); assert.equal(await g.locator('#hdr [data-act="leave"]').count(), 0); await g.close(); }
  let p; const nav = async (act) => { await p.clock.runFor(450); await p.click('[data-act="' + act + '"]'); };   // real speed: a press within 0.4 s of a screen change is ignored (SH-25)
  // the word clock, which the installed clock moves (a recorded line ends on the audio's own `ended`, which it does not): recordings play in tests/vo.spec.cjs
  p = await open('', () => { Object.defineProperty(window, 'COURSE_AUDIO', { get: () => ['music-calm', 'music-tension'], set: () => {} }); }); await p.click('#home-go'); await nav('next');
  assert.equal(await at(p), 'c1-who'); assert.equal(await nextLocked(p), true); assert.equal(await p.evaluate(() => __course.audio.playing), true);
  await p.evaluate(() => document.querySelector('[data-act="next"]').click()); assert.equal(await at(p), 'c1-who');
  await p.evaluate(() => __course.engine.go(__course.engine.current + 1)); assert.equal(await at(p), 'c1-who');
  check('[SH-03 SH-02] at real speed: Next is locked while the first line plays; pressing it or jumping ahead does nothing');
  await until(p, () => !!document.querySelector('.t-wd__panel:not([aria-disabled])')); await p.locator('.t-wd__panel').first().click();   // the Chapter 1 choice: then the feedback plays
  await until(p, () => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled')); await nav('next'); assert.equal(await at(p), 'c2-intro');
  await nav('back'); assert.equal(await at(p), 'c1-who'); assert.equal(await nextLocked(p), false);
  check('[SH-03 SH-23] Back crosses the chapter boundary to the screen before; a screen that was done has Next open at once');
  assert.equal(await p.evaluate(() => __course.audio.playing), true); await nav('next');
  assert.deepEqual(await p.evaluate(() => ({ playing: __course.audio.playing, sub: !!document.querySelector('.sf-subtitle') && !document.querySelector('.sf-subtitle').hidden && document.querySelector('.sf-subtitle').textContent.trim() !== '' })), { playing: false, sub: false });
  check('[SH-11] Next while a line is playing: the sound stops and no subtitle is left on the next screen');
  await nav('back'); await nav('back'); assert.equal(await at(p), 'c1-intro'); assert.equal(await p.evaluate(() => __course.audio.playing), false);
  await nav('back'); assert.ok(await p.locator('#home-go').count()); check('[SH-23 SH-11] Back from the first screen opens course home; Back stops the sound');
  { await p.click('#home-go'); await p.clock.runFor(450); await p.evaluate(() => __course.engine.go(0)); await p.clock.runFor(450);
    await p.dblclick('[data-act="next"]'); assert.equal(await at(p), 'c1-who'); await p.clock.runFor(450); await p.dblclick('[data-act="back"]'); assert.equal(await at(p), 'c1-intro');
    check('[SH-25] a double click on Next or Back moves one screen only'); }
  { await p.evaluate(() => __course.engine.go(1)); await p.waitForFunction(() => __course.audio.playing); await p.click('[data-act="help"]');
    assert.deepEqual(await p.evaluate(() => [__course.audio.playing, __course.audio.paused]), [true, true]); const sub = await p.textContent('.sf-subtitle'); await p.clock.runFor(700); assert.equal(await p.textContent('.sf-subtitle'), sub);
    await p.keyboard.press('Escape'); await p.waitForFunction(() => !__course.audio.paused); assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-act')), 'help');
    await p.click('[data-act="pause"]'); await p.click('[data-act="chapters"]'); await p.locator('dialog[open] [data-leave]').click(); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    assert.deepEqual(await p.evaluate(() => [__course.audio.paused, document.activeElement.getAttribute('data-act')]), [true, 'chapters']); await p.click('[data-act="pause"]');
    await p.click('[data-act="chapters"]'); await p.locator('dialog[open] [data-leave]').click(); await p.keyboard.press('Escape'); await p.waitForFunction(() => !__course.audio.paused);
    check('[SH-26] a dialog pauses the narration and Esc resumes it, also through a second dialog; a pause the learner made stays; focus returns to the button that opened the dialog (or the first header button)'); }
  { await p.click('[data-act="chapters"]'); await p.locator('dialog[open] a[data-chapter]').first().click(); await p.waitForTimeout(100);
    assert.deepEqual(await p.evaluate(() => [COURSE.screens[__course.engine.current].id, document.activeElement.tagName, !!document.activeElement.closest('#main')]), ['c1-intro', 'H1', true]);
    check('[SH-12 SH-10] choosing a done chapter in the Chapters menu opens its opening screen with focus on the heading'); }
  { await p.evaluate(() => __course.engine.home()); await p.click('#home-reset'); await p.click('dialog [data-go]'); await p.waitForTimeout(100);
    assert.deepEqual(await p.evaluate(() => [document.activeElement.id, __course.state.data.m]), ['home-t', 0]); await p.click('#home-go'); await nav('next'); await until(p, () => !!document.querySelector('.t-wd__panel:not([aria-disabled])')); await p.locator('.t-wd__panel').first().click(); await until(p, () => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled')); await nav('next');
    check('[SH-16 SH-10] Start over: focus goes to the course home heading, not to a header button'); }
  { await p.evaluate((i) => { __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, await idx(p, 'a-q1')); assert.equal(await p.locator('[data-act="back"]').count(), 0); }
  check('[SH-23] a question has no Back');
  { const has = () => p.evaluate(() => { const b = document.querySelector('#hdr [data-act="leave"]'); return !!b && b.getAttribute('aria-label') === 'Leave course' && b.getBoundingClientRect().width >= 44; }); const seen = {};
    seen.question = await has(); await p.click('#hdr [data-act="leave"]'); assert.ok((await p.textContent('dialog[open]')).includes('Leave the course?')); await p.keyboard.press('Escape');
    await p.evaluate(() => __course.engine.home()); seen.home = await has(); await p.evaluate(() => __course.engine.go(1)); seen.story = await has();
    assert.deepEqual(seen, { question: true, home: true, story: false }); await p.click('[data-act="chapters"]'); assert.equal(await p.locator('dialog[open] [data-leave]').count(), 1); await p.keyboard.press('Escape');
    check('[SH-24] Leave course: a header button on a question and on course home; in the Chapters menu on a story screen'); }

  { const r = await p.evaluate(() => { const st = __course.state; const keep = st.serialize(); st.load(JSON.stringify({ v: 1, m: 'c1-who', c: 'c1-who', a: {}, k: 0, s: ['x'], p: 2, f: 0 })); const out = [st.muted, st.subtitles, st.data.s.join()]; st.load(keep); return out; });
    assert.deepEqual(r, [true, true, '0,0,0']); check('[AU-13 SH-22] a save that says muted with subtitles off loads as subtitles on; a broken score record starts fresh'); }
  // preferences: both are kept for the next visit
  await p.evaluate(() => __course.engine.go(1)); await p.click('[data-act="subs"]'); assert.equal(await p.getAttribute('[data-act="subs"]', 'aria-pressed'), 'false'); await p.close();
  p = await open('fast=1'); await p.evaluate(() => __course.engine.go(1));
  assert.equal(await p.getAttribute('[data-act="subs"]', 'aria-pressed'), 'false'); assert.equal(await p.evaluate(() => __course.state.subtitles), false); assert.ok(await p.locator('.sf-subtitle').isHidden());
  check('[SH-09] subtitles switched off stay off on the next visit'); await p.close();

  // a recording that will not load (the file does not exist): the learner is told, subtitles come on and stay on, the line still ends
  p = await open('', () => { Object.defineProperty(window, 'COURSE_AUDIO', { get: () => ['C4-01'], set: () => {} });   // real timing: fast mode times every line by its words and never asks for the file (AU-16)
    const d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src');   // C4-01 is recorded: its file is asked for under a name that does not exist
    Object.defineProperty(HTMLMediaElement.prototype, 'src', { configurable: true, get: d.get, set(v) { d.set.call(this, String(v).replace(/C4-01\.mp3$/, 'missing-C4-01.mp3')); } }); });
  assert.equal(await p.evaluate(() => __course.state.subtitles), false);
  await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c4-meet'); __course.state.data.m = i; __course.engine.go(i); });
  await p.waitForFunction(() => /Sound didn’t load/.test(document.querySelector('#notice').textContent));
  assert.deepEqual(await p.evaluate(() => ({ pressed: document.querySelector('[data-act="subs"]').getAttribute('aria-pressed'), on: __course.state.subtitles, role: document.querySelector('#notice [role]').getAttribute('role') })), { pressed: 'true', on: true, role: 'alert' });
  await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled')); await p.close();
  p = await open('fast=1'); assert.equal(await p.evaluate(() => __course.state.subtitles), true);
  check('[AU-12] a recording that fails: warning shown, subtitles on, the button shows on, the line still ends, the choice is kept for the next visit');

  // return to an inbox where everything is decided: nothing is read out
  const said = []; await p.exposeFunction('__said', (t) => said.push(t));
  await p.evaluate(() => { const a = SF.chrome.announce; SF.chrome.announce = function (t) { window.__said(t); return a.apply(this, arguments); }; const i = COURSE.screens.findIndex(s => s.id === 'c3-inbox'); const d = __course.state.data; d.m = i + 1; d.a['c3-inbox'] = 'aaa'; __course.engine.go(i); });
  await p.waitForTimeout(200);
  assert.equal(await nextLocked(p), false); assert.equal(await p.locator('.sf-mailrow .sf-badge').count(), 3); assert.ok(!said.some(t => /You can continue|Principles:/.test(t)), said.join(' | '));
  check('[IB-06] return with every request decided: Next is open and no feedback and no "You can continue" is read out'); await p.close();

  assert.deepEqual(errors, []); check('[SH-18] no console errors');
  assert.ok(test.info().annotations.filter(a => a.type === 'check').length >= 15, 'fewer checks ran than the older file had');
  await ctx.close();
});
