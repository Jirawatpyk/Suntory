/* Smoke test of the course shell with the mock LMS (Chromium). Usage: node test/run.cjs  (needs Playwright) */
const { chromium } = require('playwright'); const path = require('path'); const assert = require('assert');
(async () => {
  const url = 'file://' + path.resolve(__dirname, '../src/index.html') + '?fast=1';
  const b = await chromium.launch(); const errors = [];
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  const p = await ctx.newPage();
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(String(e)));
  const ok = (name) => console.log('  ok  ' + name);
  await p.goto(url);
  assert.equal(await p.textContent('#gate-go'), 'Start course ' ); ok('start gate, first visit');
  await p.click('#gate-go');
  assert.equal(await p.locator('.sf-chapter.is-locked').count(), 8); ok('home: chapters 2-8 and the assessment are locked');
  assert.ok((await p.textContent('#home-go')).startsWith('Start course'));
  await p.click('#home-go');
  assert.ok((await p.textContent('#main')).includes('Fraud Isn’t Always Obvious')); ok('chapter 1 intro opens');
  assert.equal(await p.getAttribute('[data-act="next"]', 'aria-disabled'), null); ok('intro: Next is open');
  await p.click('[data-act="next"]');
  // screen with narration: Next is locked until the line ends
  const locked = await p.evaluate(() => { __course.engine.go(2); return null; });
  assert.equal(await p.evaluate(() => __course.engine.current), 1); ok('cannot jump past a locked screen');
  await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled')); ok('Next unlocks when the narration ends');
  assert.ok(await p.locator('.sf-subtitle').isVisible()); ok('subtitle shown');
  const sub = await p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); const s = r('.sf-subtitle'), f = r('#ftr'), m = r('#main'); return { gap: Math.round(f.top - s.bottom), centred: Math.abs((s.left + s.right) / 2 - (m.left + m.right) / 2) < 2 }; });
  assert.ok(sub.gap >= 16 && sub.gap <= 40 && sub.centred, JSON.stringify(sub)); ok('on a screen without a scene the subtitle sits at the bottom, just above the footer');
  await p.click('[data-act="subs"]'); assert.ok(await p.locator('.sf-subtitle').isHidden()); ok('subtitles toggle');
  await p.click('[data-act="mute"]'); assert.ok(await p.locator('.sf-subtitle').isVisible()); ok('mute turns subtitles on');
  await p.click('[data-act="next"]');   // chapter 2 intro
  await p.click('[data-act="chapters"]');
  assert.equal(await p.locator('dialog .sf-chapter.is-done').count(), 1); assert.equal(await p.locator('dialog .sf-chapter.is-current').count(), 1); ok('Chapters menu: 1 done, 1 current');
  await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('dialog'));
  assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-act')), 'chapters'); ok('Esc closes the menu and focus returns');
  await p.click('[data-act="help"]'); assert.ok(await p.locator('dialog h2').textContent() === 'How this course works'); await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('dialog')); ok('Help opens and closes');
  // resume
  await p.reload();
  assert.ok((await p.textContent('#gate-go')).startsWith('Resume course')); await p.click('#gate-go');
  assert.ok((await p.textContent('#main')).includes('Why Good People Commit Fraud')); assert.ok((await p.textContent('#notice')).includes('Chapter 2')); ok('resume at the same screen, with the notice');
  for (const vp of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }, { width: 390, height: 780 }]) {
    await p.setViewportSize(vp);
    const g = await p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); const n = r('#notice .sf-notice'), h = r('#hdr'), m = r('#main'), s = r('#stage'); return { gap: n.top - h.bottom, clear: m.top - n.bottom, in: n.left >= s.left && n.right <= s.right }; });
    assert.ok(g.gap >= 8 && g.gap <= 24 && g.clear >= 0 && g.in, 'notice position at ' + vp.width + ': ' + JSON.stringify(g));
  }
  await p.setViewportSize({ width: 1280, height: 720 }); ok('notice sits between the header and the screen, inside the stage, at 1920, 1280 and 390');
  assert.equal(await p.getAttribute('[data-act="mute"]', 'aria-pressed'), 'true'); ok('preferences remembered');
  // run to the end
  for (let i = 0; i < 60; i++) {
    if (await p.evaluate(() => __course.engine.current) < 0) break;
    while (await p.locator('#ib-count').count() && !(await p.textContent('#ib-count')).startsWith('All')) await p.locator('[data-choice="p"]:not([aria-disabled])').click();   // the Chapter 3 inbox
    if (await p.locator('.sf-vote__btn:not([disabled])').count()) await p.locator('.sf-vote__btn:not([disabled]):not([aria-disabled])').first().click();   // a Chapter 7 vote
    if (await p.locator('.sf-option:not([disabled])').count()) {   // an assessment question: choose the right answer, then Check answer
      const k = await p.evaluate(() => 'ABCD'.indexOf(COURSE.screens[__course.engine.current].correct)); await p.locator('.sf-option').nth(k).click(); await p.click('[data-act="next"]'); }
    if (await p.locator('[data-do="continue"]').count()) { await p.click('[data-do="continue"]'); continue; }   // the result screen has its own buttons
    await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
    await p.click('[data-act="next"]');
  }
  assert.equal(await p.locator('.sf-chapter.is-done').count(), 9); ok('all chapters and the assessment done; back at home');
  // worst-case suspend_data size (SCORM 1.2 limit: 4,096 characters)
  const size = await p.evaluate(() => { const d = __course.state.data; d.m = 1e6; d.c = 0; for (let i = 0; i < 40; i++) d.a['c8-speak-up-screen-' + i] = 'abcd'; d.k = 63; d.s = [100, 9, 1]; const n = __course.state.serialize().length; __course.state.reset(); return n; });
  assert.ok(size < 2500, 'suspend_data ' + size); ok('worst-case suspend_data = ' + size + ' characters (limit 4,096)');
  // phone width: no sideways scroll
  const m = await b.newPage({ viewport: { width: 390, height: 780 } });
  m.on('pageerror', e => errors.push(String(e)));
  await m.goto(url + '&m=1'); await m.click('#gate-go');
  for (const step of ['home', 'intro']) {
    assert.ok(await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), step + ' overflows at 390px');
    if (step === 'home') await m.locator('[data-chapter]').first().click();
  }
  ok('390 px: no sideways scroll on home and intro');
  assert.deepEqual(errors, []); ok('no console errors');
  await b.close(); console.log('All shell tests passed.');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
