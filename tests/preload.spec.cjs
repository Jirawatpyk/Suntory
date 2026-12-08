// Pictures loaded ahead (src/js/preload.js): from the start gate, every picture of the course in the background, from where its press leads;
// a screen whose pictures were fetched shows them at once, with no request of its own. Spec LMS-24.
'use strict';
const { test, expect } = require('@playwright/test');
const fs = require('fs'), http = require('http'), path = require('path');
const { openCourse, goTo, newPage } = require('./helpers.cjs');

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

test('none before the page has loaded, at most two on their way at once, and none started while the screen on view still loads a picture (for up to 5 s)', { tag: '@LMS-24' }, async ({ page }) => {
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
  expect(log.first - log.t0).toBeGreaterThan(4500);   // the first picture loaded ahead waited for the screen's own (cap 5 s)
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
  expect(await page.evaluate(() => SF.preload.count())).toBeGreaterThanOrEqual(150);   // the whole course (155 pictures on 8 Dec 2026)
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

/* Clips are kept whole in the page, so a clip reached long after the start plays though the host has forgotten its file. Served over http:
   a page opened from disk does not fetch() its own files (Chromium and WebKit refuse), and then a clip simply loads as before. Every clip
   is slower to come than the 1 s a clip has for its first frame (0.5 s on course home). */
async function slowClips() {
  const root = path.resolve(__dirname, '../src'), asked = [];
  const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg', webm: 'video/webm', mp4: 'video/mp4' };
  const srv = http.createServer((q, r) => {
    const f = decodeURIComponent(q.url.split('?')[0]), ext = f.split('.').pop(), file = path.resolve(root, '.' + (f === '/' ? '/index.html' : f));
    if (!file.startsWith(root) || !fs.existsSync(file)) { r.writeHead(404); return r.end(); }
    const clip = /\/media\/video\//.test(f); if (clip) asked.push(f.split('/').pop());
    setTimeout(() => fs.readFile(file, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream' }); r.end(d); }), clip ? 1500 : 0);
  });
  await new Promise(res => srv.listen(0, '127.0.0.1', res));
  return { srv, asked, url: 'http://127.0.0.1:' + srv.address().port + '/index.html' };
}

test('a clip loaded ahead plays from the page, with no request of its own: c6-bridge on a first visit (the host slow for every clip)', { tag: '@LMS-24' }, async ({ browser, browserName }) => {
  test.setTimeout(120000);
  const { srv, asked, url } = await slowClips();
  try {
    const page = await newPage(browser, { reducedMotion: 'no-preference' }), errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(url);
    await page.locator('#gate-go').click();
    await page.waitForFunction(() => SF.preload.left() === 0 && SF.preload.count() > 100, null, { timeout: 90000 });
    expect(await page.evaluate(() => SF.preload.clip(SF.motion.source('media/video/br01-talk')))).toMatch(/^blob:/);
    const before = asked.length;
    const v = await page.evaluate(() => new Promise(done => {
      const i = COURSE.screens.findIndex(s => s.id === 'c6-bridge'); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i);
      const c = document.querySelector('#main video.t-patch'); if (!c) return done(null);
      setTimeout(() => done({ src: c.src.slice(0, 5), shown: c.isConnected && c.classList.contains('is-on') }), 1200);
    }));
    expect(v, 'the bridge has its clip').not.toBeNull();
    expect(v.src).toBe('blob:');                   // it plays from what was loaded ahead
    expect(asked.length).toBe(before);              // and asks the host for nothing
    if (browserName !== 'webkit') expect(v.shown, 'a frame within its 1 s').toBe(true);   // Playwright's WebKit on Windows plays no clip at all, on main too
    expect(errors).toEqual([]);
    await page.close();
  } finally { srv.close(); }
});

test('course home’s clip of Erica is loaded on the start gate, so it plays from the press on a first visit; Safari, which keeps the still, fetches none', { tag: '@LMS-24' }, async ({ browser, browserName }) => {
  test.setTimeout(90000);
  const { srv, asked, url } = await slowClips();
  try {
    const page = await newPage(browser, { reducedMotion: 'no-preference' }), errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(url);
    await page.waitForFunction(() => SF.preload.left() === 0, null, { timeout: 30000 }); await page.waitForTimeout(300);   // the gate, unpressed
    const kept = await page.evaluate(() => SF.preload.clip(COURSE.home.clip.src));
    if (browserName === 'webkit') {   // Playwright's WebKit is Safari to the course (MO-05): the still stays, and no clip is fetched for it
      expect(kept).toBeNull(); expect(asked.filter(f => /erica-home/.test(f))).toEqual([]);
    } else {
      expect(kept).toMatch(/^blob:/);
      const r = await page.evaluate(() => new Promise(done => {
        document.getElementById('gate-go').click();
        /* the veil opens first, then course home wakes and the clip starts, with 0.5 s for a frame: 2.5 s after the press it has played */
        setTimeout(() => { const c = document.querySelector('video.t-clip'); done(c ? { src: c.src.slice(0, 5), there: c.isConnected, played: c.currentTime > 0 } : null); }, 2500);
      }));
      expect(r, 'course home has its clip').not.toBeNull();
      expect(r).toEqual({ src: 'blob:', there: true, played: true });   // not dropped at its cut-off: it played
      expect(asked.filter(f => /erica-home/.test(f)).length).toBe(1);   // fetched once, ahead
    }
    expect(errors).toEqual([]);
    await page.close();
  } finally { srv.close(); }
});
