// Pause and Replay as a video's (decided 4 Dec 2026; spec AU-03, AU-04, AU-06, AU-21, AU-27): Pause holds the whole screen at its frame,
// the narration, the music and every motion; Play goes on from there; Replay plays the screen's timeline again. At real timing (motion is
// off in the fast mode), reading the animations' own clocks, never fixed sleeps alone.
'use strict';
const { test, expect } = require('@playwright/test');
const { SIZES, openCourse, goTo, settle } = require('./helpers.cjs');
const { inject } = require('./fixtures/scene-c4.cjs');   // Chapter 4 as it was built with T03: the scene these tests check (T17 since 7 Dec 2026)

test.use({ reducedMotion: 'no-preference' });

async function open(page) {
  await page.setViewportSize(SIZES.desktop);
  const errors = await openCourse(page, '');
  await page.locator('#gate-go').click();
  await page.locator('#home-t').waitFor();
  await inject(page);   // c4-meet as a T03 scene: the picture's push and the person's slide these tests read
  return errors;
}
// the scene picture's push and the person's slide/breath: [name, currentTime, playState]
const clocks = () => [...document.querySelectorAll('.sf-scene__bg, .t-cast')].flatMap(el => el.getAnimations()).filter(a => !(a instanceof CSSTransition))
  .map(a => [a.animationName, Math.round(a.currentTime), a.playState]);
const label = page => page.getAttribute('#ftr [data-act="pause"]', 'aria-label');

test('Pause holds the scene at its frame, the narration with it; Play goes on from that frame @AU-03', async ({ page }) => {
  const errors = await open(page);
  await goTo(page, 'c4-meet');
  await page.waitForFunction(() => __course.audio.playing && document.querySelector('.sf-scene__bg').getAnimations().some(a => a.currentTime > 300));
  expect(await label(page)).toBe('Pause');
  await page.click('#ftr [data-act="pause"]');
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));   // a pause takes effect on the next frame
  const a = await page.evaluate(`(${clocks})()`);
  expect(a.length).toBeGreaterThan(0);
  expect(a.every(([, , s]) => s === 'paused'), JSON.stringify(a)).toBe(true);
  expect(await page.evaluate(() => [__course.audio.paused, document.documentElement.classList.contains('sf-held')])).toEqual([true, true]);
  expect(await label(page)).toBe('Play');
  await page.waitForTimeout(400);
  expect(await page.evaluate(`(${clocks})()`)).toEqual(a);   // nothing moved while held
  await page.click('#ftr [data-act="pause"]');
  expect(await label(page)).toBe('Pause');
  await page.waitForFunction(t => document.querySelector('.sf-scene__bg').getAnimations().some(x => x.currentTime > t + 100), a[0][1]);   // the push goes on from where it was
  expect(await page.evaluate(() => [__course.audio.paused, document.documentElement.classList.contains('sf-held')])).toEqual([false, false]);
  expect(errors).toEqual([]);
});

test('Replay plays the screen\'s timeline again: the narration from its first line, the picture\'s motion from its first frame @AU-04 @AU-05', async ({ page }) => {
  const errors = await open(page);
  await goTo(page, 'c4-meet');
  await page.waitForFunction(() => document.querySelector('.sf-scene__bg').getAnimations().some(a => a.currentTime > 1500));
  await page.click('#ftr [data-act="pause"]');   // also when paused
  await page.click('#ftr [data-act="replay"]');
  const after = await page.evaluate(() => ({ push: Math.round(document.querySelector('.sf-scene__bg').getAnimations()[0].currentTime), playing: __course.audio.playing, paused: __course.audio.paused, held: document.documentElement.classList.contains('sf-held') }));
  expect(after.push).toBeLessThan(400);
  expect(after).toMatchObject({ playing: true, paused: false, held: false });
  expect(errors).toEqual([]);
});


test('after the last line, a screen with a motion that never ends keeps Pause: it holds the screen and the music, Play lets them go on @AU-27 @AU-06', async ({ page }) => {
  const errors = await open(page);
  // the desk inbox: its intro is taken (so the test need not wait for it), then the first request is decided and its feedback plays for real;
  // when the feedback ends, the next request's ready-to-open dot pulses (MailList, MO-15), and the button the course itself shows is Pause
  await page.evaluate(() => { const A = __course.audio; A.__play = A.play; A.play = function (lines, o) { window.__n = { lines, o }; }; });
  await goTo(page, 'c3-inbox');
  await page.evaluate(() => { __course.audio.play = __course.audio.__play; const cb = __n.o.onEnd; __n.o.onEnd = null; if (cb) cb(); });
  await page.click('[data-choice="p"]');
  await page.waitForFunction(() => __course.audio.playing);
  await page.waitForFunction(() => !__course.audio.playing, null, { timeout: 40000 });
  expect(await page.evaluate(() => SF.motion.loops())).toBe(true);
  expect(await label(page)).toBe('Pause');
  await page.click('#ftr [data-act="pause"]');
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));   // a pause takes effect on the next frame
  const dot = () => document.querySelector('.sf-mailrow.is-next .sf-mailrow__dot').getAnimations({ subtree: true }).map(a => [a.playState, Math.round(a.currentTime)]);
  const held = await page.evaluate(`(${dot})()`);
  expect(held.length).toBeGreaterThan(0);
  expect(held.every(([s]) => s === 'paused')).toBe(true);
  expect(await label(page)).toBe('Play');
  await page.waitForTimeout(300);
  expect(await page.evaluate(`(${dot})()`)).toEqual(held);
  await page.click('#ftr [data-act="pause"]');
  expect(await label(page)).toBe('Pause');
  expect(await page.evaluate(() => [__course.audio.playing, document.documentElement.classList.contains('sf-held')])).toEqual([false, false]);   // Play let the dot go on: it did not start the narration (Replay does)
  // opening the next request stops the dot: with nothing playing and nothing moving, the button is unavailable again (AU-07), on the next frame
  await page.click('.sf-mailrow.is-next');
  await expect(page.locator('#ftr [data-act="pause"]')).toHaveAttribute('aria-disabled', 'true');
  expect(errors).toEqual([]);
});

test('a dialog holds the screen\'s motion while it is open, and lets it go on when it closes @AU-21', async ({ page }) => {
  const errors = await open(page);
  await goTo(page, 'c4-meet');
  await page.waitForFunction(() => document.querySelector('.sf-scene__bg').getAnimations().some(a => a.currentTime > 300));
  await page.click('#hdr [data-act="help"]');
  await page.locator('#dlg-help[open]').waitFor();
  expect(await page.evaluate(() => document.querySelector('.sf-scene__bg').getAnimations().every(a => a.playState === 'paused'))).toBe(true);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('.sf-scene__bg').getAnimations().some(a => a.playState === 'running'));
  expect(await page.evaluate(() => document.documentElement.classList.contains('sf-held'))).toBe(false);
  expect(errors).toEqual([]);
});

test('a new screen is never held: Pause does not carry over @AU-15 @AU-03', async ({ page }) => {
  const errors = await open(page);
  await goTo(page, 'c4-meet');
  await page.waitForFunction(() => __course.audio.playing);
  await page.click('#ftr [data-act="pause"]');
  await goTo(page, 'c4-trust');
  await page.waitForFunction(() => __course.audio.playing);
  expect(await page.evaluate(() => [__course.audio.paused, document.documentElement.classList.contains('sf-held'), SF.motion.held])).toEqual([false, false, false]);
  expect(errors).toEqual([]);
});

test('the start gate has nothing a dialog would need to hold: no motion that lasts, no pause control of its own; Help opens and closes and nothing sounds @MO-09 @AU-14', async ({ page }) => {
  await page.setViewportSize(SIZES.desktop);
  const errors = await openCourse(page, '');
  await page.locator('#gate-go').waitFor();
  /* "no motion that lasts": each motion running now ends within 5 s (WCAG 2.2.2), waited for rather than slept for. The fixed sleeps found
     one still running once in CI's WebKit (PR #136; not seen again in 30 runs in the CI image): a loaded WebKit can draw no frame for over
     a second, longer than a sleep sized for a fast machine */
  expect(await settle(page, 'body', 5000), 'the card comes to rest within 5 s').toBe(true);
  await page.click('#hdr [data-act="help"]');
  await page.locator('#dlg-help[open]').waitFor();
  /* the pointer leaves Help before the dialog closes: WebKit gives the button its hover look a moment after the dialog goes, sometimes
     after settle() has found the page still, and that 160 ms colour change was then counted as motion that lasts (CI, 9 Dec) */
  await page.mouse.move(0, 0);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.documentElement.classList.contains('sf-held'));
  expect(await settle(page, 'body', 5000), 'Help\'s own button eases back from its pressed look within 5 s').toBe(true);
  expect(await page.evaluate(() => ({ running: document.getAnimations().filter(a => a.playState === 'running').length, endless: document.getAnimations().filter(a => a.effect.getComputedTiming().iterations === Infinity).length, pause: !!document.getElementById('gate-motion'),
    playing: __course.audio.playing, focus: document.activeElement.getAttribute('data-act') }))).toEqual({ running: 0, endless: 0, pause: false, playing: false, focus: 'help' });
  expect(errors).toEqual([]);
});

test('a control still waiting to arrive when Pause is pressed arrives at once: nothing held is unseen yet focusable @AU-03', async ({ page }) => {
  const errors = await open(page);
  await goTo(page, 'c4-meet');
  await page.waitForFunction(() => __course.audio.playing);
  // a control on the screen that waits 1 s before it rises in (as a row or a card does), and a picture that does the same
  const seen = await page.evaluate(() => {
    const st = document.createElement('style'); st.textContent = '@keyframes t-test { from { opacity: 0; } to { opacity: 1; } } .t-test { animation: t-test .5s 1s backwards; }';
    document.head.appendChild(st);
    const m = document.querySelector('#main .sf-scene-area'); m.insertAdjacentHTML('beforeend', '<div class="t-test" id="tt-box"><button type="button">x</button></div><div class="t-test" id="tt-pic"></div>');
    const before = ['#tt-box', '#tt-pic'].map(q => getComputedStyle(document.querySelector(q)).opacity).join();   // the animations exist now, both in their wait
    if (before !== '0,0') return ['not waiting', before];
    document.querySelector('#ftr [data-act="pause"]').click();
    return ['#tt-box', '#tt-pic'].map(q => getComputedStyle(document.querySelector(q)).opacity);
  });
  expect(seen).toEqual(['1', '0']);   // the control has arrived; a picture with no control waits with the rest of the screen
  expect(errors).toEqual([]);
});
