/* Edge cases that cut across templates. Usage: node test/edge.cjs  (needs Playwright)
   Locks seen at real speed, Back, preferences kept between visits, sound that fails, and what a return visit reads out. */
const { chromium } = require('playwright'); const path = require('path'); const assert = require('assert');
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
  let p = await open(''); await p.click('#home-go'); await p.click('[data-act="next"]');
  assert.equal(await at(p), 'c1-stub'); assert.equal(await nextLocked(p), true); assert.equal(await p.evaluate(() => __course.audio.playing), true);
  await p.evaluate(() => document.querySelector('[data-act="next"]').click()); assert.equal(await at(p), 'c1-stub');
  await p.evaluate(() => __course.engine.go(__course.engine.current + 1)); assert.equal(await at(p), 'c1-stub');
  ok('[SH-03 SH-02] at real speed: Next is locked while the first line plays; pressing it or jumping ahead does nothing');
  await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), null, { timeout: 60000 }); await p.click('[data-act="next"]'); assert.equal(await at(p), 'c2-intro');
  await p.click('[data-act="back"]'); assert.equal(await at(p), 'c1-stub'); assert.equal(await nextLocked(p), false);
  ok('[SH-03 SH-23] Back crosses the chapter boundary to the screen before; a screen that was done has Next open at once');
  assert.equal(await p.evaluate(() => __course.audio.playing), true); await p.click('[data-act="next"]');
  assert.deepEqual(await p.evaluate(() => ({ playing: __course.audio.playing, sub: !!document.querySelector('.sf-subtitle') && !document.querySelector('.sf-subtitle').hidden && document.querySelector('.sf-subtitle').textContent.trim() !== '' })), { playing: false, sub: false });
  ok('[SH-11] Next while a line is playing: the sound stops and no subtitle is left on the next screen');
  await p.click('[data-act="back"]'); await p.click('[data-act="back"]'); assert.equal(await at(p), 'c1-intro'); assert.equal(await p.evaluate(() => __course.audio.playing), false);
  await p.click('[data-act="back"]'); assert.ok(await p.locator('#home-go').count()); ok('[SH-23 SH-11] Back from the first screen opens course home; Back stops the sound');
  { await p.evaluate((i) => { __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, await idx(p, 'a-q1')); assert.equal(await p.locator('[data-act="back"]').count(), 0); }
  ok('[SH-23] a question has no Back');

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
  assert.equal(await nextLocked(p), false); assert.equal(await p.locator('.sf-inbox-item[data-state]').count(), 3); assert.ok(!said.some(t => /You can continue|Principles:/.test(t)), said.join(' | '));
  ok('[IB-06] return with every request decided: Next is open and no feedback and no "You can continue" is read out'); await p.close();

  assert.deepEqual(errors, []); ok('[SH-18] no console errors');
  await b.close(); console.log('All edge tests passed.');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
