// Pictures loaded ahead (src/js/preload.js): from the start gate, every picture of the course in the background, from where its press leads;
// a screen whose pictures were fetched shows them at once, with no request of its own. Spec LMS-24.
'use strict';
const { test, expect } = require('@playwright/test');
const { openCourse, goTo } = require('./helpers.cjs');

const LATER = ['c5-hunt', 'c6-case-1', 'c8-concern'];   // screens far from the start, each drawing its pictures as <img>

/* Every picture the course loads ahead, seen from the page: how many are on their way at once, and whether a picture of the screen on view
   was still loading when one was started. Installed before the course loads (preload.js makes them with new Image()). */
function spy() {
  const I = window.Image, d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'), log = window.__pre = { flight: 0, peak: 0, n: 0, first: null, srcs: [], early: 0 };
  window.Image = function () {
    const im = new I(); let set = false, out = false;
    /* listening from the start, so its end is counted before preload.js's own onload starts the next one */
    const end = () => { if (set && !out) { out = true; log.flight--; } }; im.addEventListener('load', end); im.addEventListener('error', end);
    Object.defineProperty(im, 'src', { get() { return d.get.call(this); }, set(v) {
      if (!set) { set = true; log.n++; log.srcs.push(String(v).split('?')[0]); if (document.readyState !== 'complete') log.early++; log.flight++; log.peak = Math.max(log.peak, log.flight);
        if (log.first === null) log.first = performance.now(); }
      d.set.call(this, v); } });
    return im;
  };
}

/* Gives the start gate a picture that stays loading, at the page's load event, which the queue waits for: this listener is added before the
   course's own, so it runs first. A lazy picture far below the window is not fetched, so it is never complete. */
function stuck() {
  window.addEventListener('load', () => {
    const im = document.createElement('img'); im.loading = 'lazy'; im.alt = ''; im.src = 'media/img/c3desk.webp?wait';
    im.style.cssText = 'position:absolute;top:30000px;left:0;width:10px;height:10px'; document.getElementById('main').appendChild(im);
    window.__t0 = performance.now();
  });
}

test('none before the page has loaded, at most two on their way at once, and none started while the screen on view still loads a picture (for up to 3 s)', { tag: '@LMS-24' }, async ({ page }) => {
  test.setTimeout(90000);
  await page.addInitScript(spy); await page.addInitScript(stuck);
  const errors = await openCourse(page);
  await page.locator('#gate-go').click();   // the rest of the course follows the press
  await page.waitForFunction(() => SF.preload.left() === 0 && SF.preload.count() > 100, null, { timeout: 60000 });
  const log = await page.evaluate(() => Object.assign({ t0: window.__t0 }, window.__pre));
  expect(log.t0).toBeGreaterThan(0);   // the stuck picture was there
  expect(log.n).toBeGreaterThanOrEqual(150);   // the spy saw them all: a spy that saw none cannot pass
  expect(log.peak).toBeLessThanOrEqual(2);
  expect(log.peak).toBeGreaterThanOrEqual(1);
  expect(log.first - log.t0).toBeGreaterThan(2500);   // the first picture loaded ahead waited for the screen's own (cap 3 s)
  expect(log.early).toBe(0);   // none before the page's load event, which they would hold back (an LMS may wait for it)
  expect(errors).toEqual([]);
});

test('on the start gate, before its press, only the pictures of where the press leads are loaded: Chapter 1, or the kept place after a reload', { tag: '@LMS-24' }, async ({ page }) => {
  test.setTimeout(90000);
  await page.addInitScript(spy);
  const errors = await openCourse(page);
  await page.waitForFunction(() => window.__pre.n > 0, null, { timeout: 20000 });   // not pressed: the gate is still up
  expect(await page.locator('#gate-go').isVisible()).toBe(true);
  const [one, start] = await page.evaluate(() => [window.__pre.srcs[0].replace(/^.*?(media\/img\/)/, '$1'), SF.preload.list(COURSE.screens, COURSE.chapters, 0)[0]]);
  expect(start).toMatch(/^media\/img\//); expect(one).toBe(start);   // a first visit: from Chapter 1's first screen
  /* unpressed, only that screen's pictures: a learner who leaves the gate has not fetched the course */
  await page.waitForFunction(() => SF.preload.left() === 0, null, { timeout: 20000 }); await page.waitForTimeout(500);
  const [got0, cap] = await page.evaluate(() => [SF.preload.count(), SF.preload.list([COURSE.screens[0]], COURSE.chapters, 0).length]);
  expect(got0).toBeGreaterThan(0); expect(got0).toBeLessThanOrEqual(cap);
  // a kept place: c6-case-2, then a reload. On the gate, the first picture loaded ahead is that screen's own.
  await page.locator('#gate-go').click();
  await goTo(page, 'c6-case-2'); await page.evaluate(() => __course.state.save());
  await page.reload();
  await page.waitForFunction(() => window.__pre && window.__pre.n > 0, null, { timeout: 20000 });
  expect(await page.locator('#gate-go').isVisible()).toBe(true);
  const [got, want] = await page.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c6-case-2'); return [window.__pre.srcs[0].replace(/^.*?(media\/img\/)/, '$1'), SF.preload.list(COURSE.screens, COURSE.chapters, i)[0]]; });
  expect(want).toMatch(/^media\/img\//); expect(got).toBe(want);
  expect(errors).toEqual([]);
});

test('every picture of the course is fetched, and later screens show theirs at once', { tag: '@LMS-24' }, async ({ page }) => {
  test.setTimeout(90000);
  const errors = await openCourse(page);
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
