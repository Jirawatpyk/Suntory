/* Edge cases that cut across templates. Usage: node test/edge.cjs  (needs Playwright)
   Locks seen at real speed, Back, preferences kept between visits, sound that fails, and what a return visit reads out. */
const { chromium } = require('./browser.cjs'); const path = require('path'); const assert = require('assert');
const file = 'file://' + path.resolve(__dirname, '../src/index.html');
const ok = (n) => console.log('  ok  ' + n);
(async () => {
  const b = await chromium.launch(); const errors = [];
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  const open = async (q, init) => { const p = await ctx.newPage(); p.on('pageerror', e => errors.push(String(e))); if (init) await p.addInitScript(init); await p.goto(file + q); await p.click('#gate-go'); return p; };
  const idx = (p, id) => p.evaluate((id) => COURSE.screens.findIndex(s => s.id === id), id);
  const at = (p) => p.evaluate(() => COURSE.screens[__course.engine.current].id);
  const nextLocked = (p) => p.evaluate(() => document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));

  // real speed: the lock is there while the line plays, and gone on a screen already done
  { const g = await ctx.newPage(); await g.goto(file + '?fast=1'); assert.equal(await g.locator('#hdr [data-act="leave"]').count(), 0); await g.close(); }
  let p; const nav = async (act) => { await p.waitForTimeout(450); await p.click('[data-act="' + act + '"]'); };   // real speed: a press within 0.4 s of a screen change is ignored (SH-25)
  p = await open(''); await p.click('#home-go'); await nav('next');
  assert.equal(await at(p), 'c1-who'); assert.equal(await nextLocked(p), true); assert.equal(await p.evaluate(() => __course.audio.playing), true);
  await p.evaluate(() => document.querySelector('[data-act="next"]').click()); assert.equal(await at(p), 'c1-who');
  await p.evaluate(() => __course.engine.go(__course.engine.current + 1)); assert.equal(await at(p), 'c1-who');
  ok('[SH-03 SH-02] at real speed: Next is locked while the first line plays; pressing it or jumping ahead does nothing');
  await p.waitForSelector('.t-who__card:not([aria-disabled])', { timeout: 90000 }); await p.locator('.t-who__card').first().click();   // the Chapter 1 choice: then the feedback plays
  await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), null, { timeout: 90000 }); await nav('next'); assert.equal(await at(p), 'c2-intro');
  await nav('back'); assert.equal(await at(p), 'c1-who'); assert.equal(await nextLocked(p), false);
  ok('[SH-03 SH-23] Back crosses the chapter boundary to the screen before; a screen that was done has Next open at once');
  assert.equal(await p.evaluate(() => __course.audio.playing), true); await nav('next');
  assert.deepEqual(await p.evaluate(() => ({ playing: __course.audio.playing, sub: !!document.querySelector('.sf-subtitle') && !document.querySelector('.sf-subtitle').hidden && document.querySelector('.sf-subtitle').textContent.trim() !== '' })), { playing: false, sub: false });
  ok('[SH-11] Next while a line is playing: the sound stops and no subtitle is left on the next screen');
  await nav('back'); await nav('back'); assert.equal(await at(p), 'c1-intro'); assert.equal(await p.evaluate(() => __course.audio.playing), false);
  await nav('back'); assert.ok(await p.locator('#home-go').count()); ok('[SH-23 SH-11] Back from the first screen opens course home; Back stops the sound');
  { await p.click('#home-go'); await p.waitForTimeout(450); await p.evaluate(() => __course.engine.go(0)); await p.waitForTimeout(450);
    await p.dblclick('[data-act="next"]'); assert.equal(await at(p), 'c1-who'); await p.waitForTimeout(450); await p.dblclick('[data-act="back"]'); assert.equal(await at(p), 'c1-intro');
    ok('[SH-25] a double click on Next or Back moves one screen only'); }
  { await p.evaluate(() => __course.engine.go(1)); await p.waitForFunction(() => __course.audio.playing); await p.click('[data-act="help"]');
    assert.deepEqual(await p.evaluate(() => [__course.audio.playing, __course.audio.paused]), [true, true]); const sub = await p.textContent('.sf-subtitle'); await p.waitForTimeout(700); assert.equal(await p.textContent('.sf-subtitle'), sub);
    await p.keyboard.press('Escape'); await p.waitForFunction(() => !__course.audio.paused); assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-act')), 'help');
    await p.click('[data-act="pause"]'); await p.click('[data-act="chapters"]'); await p.locator('dialog[open] [data-leave]').click(); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    assert.deepEqual(await p.evaluate(() => [__course.audio.paused, document.activeElement.getAttribute('data-act')]), [true, 'chapters']); await p.click('[data-act="pause"]');
    await p.click('[data-act="chapters"]'); await p.locator('dialog[open] [data-leave]').click(); await p.keyboard.press('Escape'); await p.waitForFunction(() => !__course.audio.paused);
    ok('[SH-26] a dialog pauses the narration and Esc resumes it, also through a second dialog; a pause the learner made stays; focus returns to the button that opened the dialog (or the first header button)'); }
  { await p.click('[data-act="chapters"]'); await p.locator('dialog[open] a[data-chapter]').first().click(); await p.waitForTimeout(100);
    assert.deepEqual(await p.evaluate(() => [COURSE.screens[__course.engine.current].id, document.activeElement.tagName, !!document.activeElement.closest('#main')]), ['c1-intro', 'H1', true]);
    ok('[SH-12 SH-10] choosing a done chapter in the Chapters menu opens its opening screen with focus on the heading'); }
  { await p.evaluate(() => __course.engine.home()); await p.click('#home-reset'); await p.click('dialog [data-go]'); await p.waitForTimeout(100);
    assert.deepEqual(await p.evaluate(() => [document.activeElement.id, __course.state.data.m]), ['home-t', 0]); await p.click('#home-go'); await nav('next'); await p.waitForSelector('.t-who__card:not([aria-disabled])', { timeout: 90000 }); await p.locator('.t-who__card').first().click(); await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), null, { timeout: 90000 }); await nav('next');
    ok('[SH-16 SH-10] Start over: focus goes to the course home heading, not to a header button'); }
  { await p.evaluate((i) => { __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, await idx(p, 'a-q1')); assert.equal(await p.locator('[data-act="back"]').count(), 0); }
  ok('[SH-23] a question has no Back');
  { const has = () => p.evaluate(() => { const b = document.querySelector('#hdr [data-act="leave"]'); return !!b && b.getAttribute('aria-label') === 'Leave course' && b.getBoundingClientRect().width >= 44; }); const seen = {};
    seen.question = await has(); await p.click('#hdr [data-act="leave"]'); assert.ok((await p.textContent('dialog[open]')).includes('Leave the course?')); await p.keyboard.press('Escape');
    await p.evaluate(() => __course.engine.home()); seen.home = await has(); await p.evaluate(() => __course.engine.go(1)); seen.story = await has();
    assert.deepEqual(seen, { question: true, home: true, story: false }); await p.click('[data-act="chapters"]'); assert.equal(await p.locator('dialog[open] [data-leave]').count(), 1); await p.keyboard.press('Escape');
    ok('[SH-24] Leave course: a header button on a question and on course home; in the Chapters menu on a story screen'); }

  { const r = await p.evaluate(() => { const st = __course.state; const keep = st.serialize(); st.load(JSON.stringify({ v: 1, m: 'c1-who', c: 'c1-who', a: {}, k: 0, s: ['x'], p: 2, f: 0 })); const out = [st.muted, st.subtitles, st.data.s.join()]; st.load(keep); return out; });
    assert.deepEqual(r, [true, true, '0,0,0']); ok('[AU-13 SH-22] a save that says muted with subtitles off loads as subtitles on; a broken score record starts fresh'); }
  // preferences: both are kept for the next visit
  await p.evaluate(() => __course.engine.go(1)); await p.click('[data-act="subs"]'); assert.equal(await p.getAttribute('[data-act="subs"]', 'aria-pressed'), 'false'); await p.close();
  p = await open('?fast=1'); await p.evaluate(() => __course.engine.go(1));
  assert.equal(await p.getAttribute('[data-act="subs"]', 'aria-pressed'), 'false'); assert.equal(await p.evaluate(() => __course.state.subtitles), false); assert.ok(await p.locator('.sf-subtitle').isHidden());
  ok('[SH-09] subtitles switched off stay off on the next visit'); await p.close();

  // a recording that will not load (the file does not exist): the learner is told, subtitles come on and stay on, the line still ends
  p = await open('?fast=1', () => { Object.defineProperty(window, 'COURSE_AUDIO', { get: () => ['C4-01'], set: () => {} }); });
  assert.equal(await p.evaluate(() => __course.state.subtitles), false);
  await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c4-meet'); __course.state.data.m = i; __course.engine.go(i); });
  await p.waitForFunction(() => /Sound didn’t load/.test(document.querySelector('#notice').textContent));
  assert.deepEqual(await p.evaluate(() => ({ pressed: document.querySelector('[data-act="subs"]').getAttribute('aria-pressed'), on: __course.state.subtitles, role: document.querySelector('#notice [role]').getAttribute('role') })), { pressed: 'true', on: true, role: 'alert' });
  await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled')); await p.close();
  p = await open('?fast=1'); assert.equal(await p.evaluate(() => __course.state.subtitles), true);
  ok('[AU-12] a recording that fails: warning shown, subtitles on, the button shows on, the line still ends, the choice is kept for the next visit');

  // return to an inbox where everything is decided: nothing is read out
  const said = []; await p.exposeFunction('__said', (t) => said.push(t));
  await p.evaluate(() => { const a = SF.chrome.announce; SF.chrome.announce = function (t) { window.__said(t); return a.apply(this, arguments); }; const i = COURSE.screens.findIndex(s => s.id === 'c3-inbox'); const d = __course.state.data; d.m = i + 1; d.a['c3-inbox'] = 'aaa'; __course.engine.go(i); });
  await p.waitForTimeout(200);
  assert.equal(await nextLocked(p), false); assert.equal(await p.locator('.sf-mailrow .sf-badge').count(), 3); assert.ok(!said.some(t => /You can continue|Principles:/.test(t)), said.join(' | '));
  ok('[IB-06] return with every request decided: Next is open and no feedback and no "You can continue" is read out'); await p.close();

  assert.deepEqual(errors, []); ok('[SH-18] no console errors');
  await b.close(); console.log('All edge tests passed.');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
