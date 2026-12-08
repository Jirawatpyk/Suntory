// Pictures loaded ahead (src/js/preload.js): nothing before the learner opens the course; after that every picture of the course, in the
// background; a screen whose pictures were fetched shows them at once, with no request of its own. Spec LMS-24.
'use strict';
const { test, expect } = require('@playwright/test');
const { openCourse, goTo } = require('./helpers.cjs');

const LATER = ['c5-hunt', 'c6-case-1', 'c8-concern'];   // screens far from the start, each drawing its pictures as <img>

/* Every picture the course loads ahead, seen from the page: how many are on their way at once, and whether a picture of the screen on view
   was still loading when one was started. Installed before the course loads (preload.js makes them with new Image()). */
function spy() {
  const I = window.Image, d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'), log = window.__pre = { flight: 0, peak: 0, n: 0, first: null };
  window.Image = function () {
    const im = new I(); let set = false, out = false;
    /* listening from the start, so its end is counted before preload.js's own onload starts the next one */
    const end = () => { if (set && !out) { out = true; log.flight--; } }; im.addEventListener('load', end); im.addEventListener('error', end);
    Object.defineProperty(im, 'src', { get() { return d.get.call(this); }, set(v) {
      if (!set) { set = true; log.n++; log.flight++; log.peak = Math.max(log.peak, log.flight);
        if (log.first === null) log.first = performance.now(); }
      d.set.call(this, v); } });
    return im;
  };
}

test('at most two on their way at once, and none started while the screen on view still loads a picture (for up to 3 s)', { tag: '@LMS-24' }, async ({ page }) => {
  test.setTimeout(90000);
  await page.addInitScript(spy);
  const errors = await openCourse(page);
  /* Open the course, and in the same task give course home a picture that stays loading: a lazy one far below the window is not fetched,
     so it is not complete. Nothing may be loaded ahead for the 3 s the queue waits for the screen on view. */
  const t0 = await page.evaluate(() => {
    document.getElementById('gate-go').click();
    const im = document.createElement('img'); im.loading = 'lazy'; im.alt = ''; im.src = 'media/img/c3desk.webp?wait';
    im.style.cssText = 'position:absolute;top:30000px;left:0;width:10px;height:10px'; document.getElementById('main').appendChild(im);
    return performance.now();
  });
  await page.waitForFunction(() => SF.preload.left() === 0 && SF.preload.count() > 0, null, { timeout: 60000 });
  const log = await page.evaluate(() => window.__pre);
  expect(log.n).toBeGreaterThanOrEqual(150);   // the spy saw them all: a spy that saw none cannot pass
  expect(log.peak).toBeLessThanOrEqual(2);
  expect(log.peak).toBeGreaterThanOrEqual(1);
  expect(log.first - t0).toBeGreaterThan(2500);   // the first picture loaded ahead waited for the screen's own (cap 3 s)
  expect(errors).toEqual([]);
});

test('nothing is fetched before the start gate; after it every picture of the course is, and later screens show theirs at once', { tag: '@LMS-24' }, async ({ page }) => {
  test.setTimeout(90000);
  const errors = await openCourse(page);
  await page.waitForTimeout(800);
  expect(await page.evaluate(() => SF.preload.count())).toBe(0);   // the start gate: nothing loaded ahead yet
  await page.locator('#gate-go').click();
  await page.waitForFunction(() => SF.preload.left() === 0 && SF.preload.count() > 0, null, { timeout: 60000 });
  expect(await page.evaluate(() => SF.preload.count())).toBeGreaterThanOrEqual(150);   // the whole course (154 pictures on 8 Dec 2026)
  let checked = 0;
  for (const id of LATER) {
    const i = await page.evaluate(sid => COURSE.screens.findIndex(s => s.id === sid), id);
    await page.evaluate(n => { __course.state.data.m = Math.max(__course.state.data.m, n); }, i);
    /* read in the same task as the screen is drawn: a picture taken from the page's own list of loaded images is complete at once */
    const pics = await page.evaluate(n => { __course.engine.go(n); return [...document.querySelectorAll('#main img')].filter(im => /media\/img\//.test(im.src)).map(im => ({ src: im.src.split('/').pop(), now: im.complete && im.naturalWidth > 0 })); }, i);
    expect(pics.length, id).toBeGreaterThan(0);
    for (const p of pics) { expect(p.now, id + ' ' + p.src).toBe(true); checked++; }
  }
  expect(checked).toBeGreaterThanOrEqual(LATER.length);
  expect(errors).toEqual([]);
});
