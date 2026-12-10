// Smoke test of the course shell with the mock LMS. Moved from test/run.cjs. One walk through the whole course on one page (each step
// builds on the last: resume, preferences, the end), and one test for each page the older file opened beside it.
'use strict';
const { test } = require('@playwright/test');
const assert = require('assert');
const { courseUrl, newPage, watch } = require('./helpers.cjs');

const url = courseUrl();
test.describe.configure({ timeout: 300000 });
const check = n => test.info().annotations.push({ type: 'check', description: n });
const checks = () => test.info().annotations.filter(a => a.type === 'check').length;

test('the walk: start gate, home, locks, subtitles and mute, the Chapters menu and Help, resume with its notice, preferences kept, every chapter to the end, the largest suspend_data @AU-01 @AU-02 @LMS-03 @LY-05 @SH-01 @SH-02 @SH-03 @SH-05 @SH-06 @SH-07 @SH-09 @SH-12 @SH-14 @SH-18', async ({ browser }) => {
  const errors = [], p = watch(await newPage(browser, { reducedMotion: 'no-preference' }), errors);   // as the older file: motion as the system has it
  await p.goto(url);
  assert.equal(await p.textContent('#gate-go'), 'Open the course ' ); check('[SH-01] start gate, first visit');
  await p.click('#gate-go');
  assert.equal(await p.locator('.sf-chapter.is-locked').count(), 9); check('[SH-02] home: chapters 2-8, the assessment and the takeaways are locked');
  assert.ok((await p.textContent('#home-go')).startsWith('Start course'));
  await p.click('#home-go');
  assert.ok((await p.textContent('#main')).includes('Fraud Isn’t Always Obvious')); check('[SH-06] chapter 1 intro opens');
  assert.equal(await p.getAttribute('[data-act="next"]', 'aria-disabled'), null); check('[SH-06] intro: Next is open');
  // screen with narration: Next is locked until the line ends (opened and tried in one step, so the line cannot have ended in between)
  const stayed = await p.evaluate(() => { document.querySelector('[data-act="next"]').click(); const locked = document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'); __course.engine.go(2); return [__course.engine.current, locked]; });
  assert.deepEqual(stayed, [1, true]); check('[SH-02] cannot jump past a locked screen');
  // chapter 1 is the character choice: the cards open when the introductions end; Next opens when the feedback ends
  await p.click('[data-act="subs"]'); assert.equal(await p.evaluate(() => SF.state.subtitles), false); check('[AU-01] subtitles toggle');
  await p.click('[data-act="mute"]'); assert.equal(await p.evaluate(() => SF.state.subtitles), true);
  await p.click('[data-act="replay"]');   // with ?fast=1 the introductions may already have ended (WebKit is there first); the replayed line must show its subtitle
  await p.waitForSelector('.sf-subtitle', { state: 'visible' }); check('[AU-02] mute turns subtitles on');
  await p.waitForSelector('.t-wd__panel:not([aria-disabled])', { timeout: 60000 }); await p.locator('.t-wd__panel').first().click();
  await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled')); check('[SH-03] Next unlocks when the narration ends');
  await p.click('[data-act="next"]');   // chapter 2 intro
  await p.click('[data-act="chapters"]');
  assert.equal(await p.locator('dialog .sf-chapter.is-done').count(), 1); assert.equal(await p.locator('dialog .sf-chapter.is-current').count(), 1); check('[SH-12] Chapters menu: 1 done, 1 current');
  await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('dialog'));
  assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-act')), 'chapters'); check('[SH-12] Esc closes the menu and focus returns');
  await p.click('[data-act="help"]'); assert.ok(await p.locator('dialog h2').textContent() === 'How this course works'); await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('dialog')); check('[SH-14] Help opens and closes');
  // resume
  await p.reload();
  assert.ok((await p.textContent('#gate-go')).startsWith('Resume Chapter 2')); assert.equal(await p.textContent('.t-gate__place'), 'We’ve kept your place in Chapter 2.'); await p.click('#gate-go');
  assert.ok((await p.textContent('#main')).includes('Why Good People Commit Fraud')); assert.equal(await p.evaluate(() => document.getElementById('notice').hidden), true); check('[SH-07] resume at the same screen; the gate says where (Chapter 2) and the screen has no notice row');
  /* clear is measured to the hundredth of a pixel: a notice that just touches the screen is 0 there, where Firefox's sub-pixel layout gave
     -0.000015 at 1920 (CI, 10 Dec 2026) */
  await p.evaluate(() => SF.chrome.notice('review'));   // a notice to place (since 2 Dec 2026 a return visit has none: SH-07)
  for (const vp of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }, { width: 390, height: 780 }]) {
    await p.setViewportSize(vp);
    const g = await p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); const n = r('#notice .sf-notice'), h = r('#hdr'), m = r('#main'), s = r('#stage'); return { gap: n.top - h.bottom, clear: m.top - n.bottom, in: n.left >= s.left && n.right <= s.right }; });
    assert.ok(g.gap >= 8 && g.gap <= 24 && Math.round(g.clear * 100) / 100 >= 0 && g.in, 'notice position at ' + vp.width + ': ' + JSON.stringify(g));
  }
  await p.setViewportSize({ width: 1280, height: 720 }); check('[LY-05] notice sits between the header and the screen, inside the stage, at 1920, 1280 and 390');
  await p.evaluate(() => SF.chrome.clearNotice('review'));
  assert.equal(await p.getAttribute('[data-act="mute"]', 'aria-pressed'), 'true'); check('[SH-09] preferences remembered');
  // run to the end
  for (let i = 0; i < 60; i++) {
    if (await p.evaluate(() => __course.engine.current) < 0) break;
    while (await p.locator('#ib-count').count() && !(await p.textContent('#ib-count')).startsWith('All')) { await p.waitForSelector('[data-choice="p"]:not([aria-disabled]), .sf-mailrow.is-next', { timeout: 60000 }); if (await p.locator('[data-choice="p"]:not([aria-disabled])').count()) await p.locator('[data-choice="p"]:not([aria-disabled])').click(); else await p.locator('.sf-mailrow.is-next').click(); }   // the Chapter 3 inbox: decide, then open the next request
    if (await p.locator('.t-hunt').count() && !(await p.locator('.t-ask .sf-feedback').count())) {   // the Chapter 5 clue hunt: find the six, then answer
      for (const k of await p.evaluate(() => COURSE.screens[__course.engine.current].clues.map(c => c.key))) await p.locator(`.sf-hotspot[data-k="${k}"]:visible`).click();
      await p.locator('.t-ask .sf-vote__btn[data-a="y"]').click(); }
    if (await p.locator('.sf-vote__btn:not([disabled])').count()) await p.locator('.sf-vote__btn:not([disabled]):not([aria-disabled])').first().click();   // a Chapter 7 vote
    if (await p.locator('.t-wd__panel').count()) { await p.waitForSelector('.t-wd__panel:not([aria-disabled])', { timeout: 60000 }); if (await p.locator('.t-wd__panel:not([disabled])').count()) await p.locator('.t-wd__panel').nth(1).click(); }   // the Chapter 1 choice
    if (await p.locator('.t-tri__opt').count()) { await p.waitForSelector('.t-tri__opt:not([aria-disabled])', { timeout: 60000 }); if (await p.locator('.t-tri__opt:not([disabled])').count()) await p.locator('.t-tri__opt').nth(1).click(); }   // the Chapter 2 question (the answers open when it has been asked)
    if (await p.locator('.t-opt:not([disabled])').count()) {   // an assessment question: choose the right answer, then Check answer
      const k = await p.evaluate(() => 'ABCD'.indexOf(COURSE.screens[__course.engine.current].correct)); await p.locator('.t-opt').nth(k).click(); await p.click('[data-act="next"]'); }
    if (await p.locator('[data-do="continue"]').count()) { await p.click('[data-do="continue"]'); continue; }   // the result screen has its own buttons
    await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
    await p.click('[data-act="next"]');
    if (await p.locator('.t-byeb').count()) { await p.evaluate(() => __course.engine.home()); break; }   // Finish on the closing screen shows the Course complete card (FN-04); home from there, as a reopened course would (FN-05)
  }
  assert.equal(await p.locator('.sf-chapter.is-done').count(), 10); check('[SH-05 SH-03] all chapters, the assessment and the takeaways done; back at home');
  // worst-case suspend_data size (SCORM 1.2 limit: 4,096 characters): an answer on every screen, the same case as unit/state.test.mjs
  const size = await p.evaluate(() => { const d = __course.state.data; d.m = 1e6; d.c = 0; COURSE.screens.forEach(x => { d.a[x.id] = 'ABCD'; }); d.s = [100, 99, 1]; const n = __course.state.serialize().length; __course.state.reset(); return n; });
  assert.ok(size < 4096, 'suspend_data ' + size); check('[LMS-03] worst-case suspend_data = ' + size + ' characters (limit 4,096)');
  assert.deepEqual(errors, []); check('[SH-18] no console errors');
  assert.ok(checks() >= 17, 'fewer checks ran than the older file had');
  await p.close();
});

test('a screen whose subtitle closes the page (c8-controls): the subtitle is shown at the bottom, just above the footer, and goes when subtitles are off @AU-01 @LY-04 @SH-18', async ({ browser }) => {
  const errors = [], q = await newPage(browser, { reducedMotion: 'no-preference' }); q.on('pageerror', e => errors.push(String(e)));
  await q.goto(url); await q.click('#gate-go'); await q.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c8-controls'); if (i < 0) throw new Error('no screen c8-controls'); __course.state.data.m = i; __course.engine.go(i); });
  await q.waitForFunction(() => !__course.audio.playing);
  assert.ok(await q.locator('.sf-subtitle').isVisible()); check('[AU-01] subtitle shown');
  const sub = await q.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); const s = r('.sf-subtitle'), f = r('#ftr'), m = r('#main'); return { gap: Math.round(f.top - s.bottom), centred: Math.abs((s.left + s.right) / 2 - (m.left + m.right) / 2) < 2 }; });
  assert.ok(sub.gap >= 16 && sub.gap <= 40 && sub.centred, JSON.stringify(sub)); check('[LY-04] on a screen without a scene the subtitle sits at the bottom, just above the footer');
  await q.click('[data-act="subs"]'); assert.ok(await q.locator('.sf-subtitle').isHidden()); check('[AU-01] subtitles toggle off and the bar goes');
  assert.deepEqual(errors, []);
  assert.equal(checks(), 3);
  await q.close();
});

test('390 px: no sideways scroll on home and the chapter intro @LY-03 @SH-18', async ({ browser }) => {
  const errors = [], m = await newPage(browser, { viewport: { width: 390, height: 780 }, reducedMotion: 'no-preference' });
  // phone width: no sideways scroll
  m.on('pageerror', e => errors.push(String(e)));
  await m.goto(url + '&m=1'); await m.click('#gate-go');
  for (const step of ['home', 'intro']) {
    assert.ok(await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), step + ' overflows at 390px');
    if (step === 'home') await m.locator('[data-chapter]').first().click();
  }
  check('[LY-03] 390 px: no sideways scroll on home and intro');
  assert.deepEqual(errors, []);
  await m.close();
});
