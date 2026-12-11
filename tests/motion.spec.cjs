// Motion (board "Motion", approved 3 Dec 2026; spec MO-01 to MO-05): course home, the first screen with motion. These run at real timing
// (motion is off in the tests' fast mode, MO-02), so they wait on what the page reports (animation end times, the clip's own events), never
// on fixed sleeps.
'use strict';
const { test, expect } = require('@playwright/test');
const { SIZES, openCourse, goTo, settle: motionEnds } = require('./helpers.cjs');
const { inject } = require('./fixtures/scene-c4.cjs');   // Chapter 4 as it was built with T03: the scene these tests check (T17 since 7 Dec 2026)

test.use({ reducedMotion: 'no-preference' });   // the suite's default is reduce (playwright.config): motion is what these look at

// The first visit at real timing: the start gate's press clears its veil onto course home, which is already in place (SH-37) and wakes: the
// welcome plays, Erica's clip starts. Returns when the veil has gone; window.__t0 is when course home woke.
async function firstVisit(page, size = SIZES.desktop) {
  await page.setViewportSize(size);
  const errors = await openCourse(page, '');
  await page.locator('#gate-go').click();
  await page.waitForFunction(() => !document.querySelector('.t-veil'));
  await page.evaluate(() => { window.__t0 = performance.now(); });
  return errors;
}
// Course home opened from a screen at real timing, so its arrival plays (MO-04; after the gate on a first visit it is already in place).
// Returns when home has rendered; its animations start now.
async function home(page, size = SIZES.desktop) {
  const errors = await firstVisit(page, size);
  await page.evaluate(() => { __course.engine.home(); window.__t0 = performance.now(); });   // when course home opened
  await page.locator('#home-t').waitFor();
  return errors;
}

// Every animation on the page: its name, what it is on, and when it ends (ms after it started, delays included).
const anims = () => document.getAnimations().map(a => {
  const t = a.effect.getComputedTiming(), el = a.effect.target;
  return { name: a.animationName || '', on: (el.id || el.className.baseVal || el.className || el.tagName) + (a.effect.pseudoElement || ''), end: t.endTime, iterations: t.iterations, fill: t.fill };
});

for (const [name, size] of Object.entries(SIZES)) {
  test(`course home at ${name}: in place by 1.5 s, everything still by 5 s, nothing widens the page @MO-01 @MO-04`, async ({ page }) => {
    const errors = await home(page, size);
    const list = await page.evaluate(`(${anims})()`);   // read at once, while every motion of the opening is still listed
    // the page's widest moment while it arrives, read every frame for 1.6 s
    const wide = await page.evaluate(() => new Promise(done => {
      const t0 = performance.now(); let most = 0;
      (function frame() { most = Math.max(most, document.documentElement.scrollWidth - document.documentElement.clientWidth); if (performance.now() - t0 < 1600) requestAnimationFrame(frame); else done(most); })();
    }));
    expect(wide).toBe(0);
    expect(await page.evaluate(() => document.documentElement.classList.contains('sf-motion'))).toBe(true);
    expect(list.every(a => Number.isFinite(a.end) && a.end <= 5000), JSON.stringify(list)).toBe(true);
    expect(list.filter(a => a.name === 't-drift')).toHaveLength(2);   // the wave: one pass of each layer
    expect(list.filter(a => a.name !== 't-drift').every(a => a.end <= 1500), JSON.stringify(list)).toBe(true);   // in place at about 1.5 s
    expect(errors).toEqual([]);
  });
}

test('course home: every arrival starts with the screen and ends by 1.5 s; the rows and faces arrive in turn @MO-01 @MO-04', async ({ page }) => {
  const errors = await home(page);
  const list = await page.evaluate(`(${anims})()`);
  expect(list.length).toBeGreaterThanOrEqual(20);   // Erica, the light, the words, the mark, the faces, the rows, the wave
  expect(list.every(a => Number.isFinite(a.end) && a.end <= 5000)).toBe(true);
  expect(list.filter(a => a.name !== 't-drift').every(a => a.end <= 1500), JSON.stringify(list)).toBe(true);
  const order = await page.evaluate(() => ({
    rows: [...document.querySelectorAll('.sf-home-list .sf-chapter')].map(r => r.style.getPropertyValue('--r')),
    faces: [...document.querySelectorAll('.sf-hero__cast .sf-avatar')].map(a => a.style.getPropertyValue('--r'))
  }));
  expect(order.faces).toEqual(['0', '1', '2']);
  expect(order.rows.length).toBeGreaterThanOrEqual(9);
  expect(order.rows.map(Number)).toEqual(order.rows.map((_, i) => i + 1));   // the progress bar is 0
  expect(errors).toEqual([]);
});

test('a control focused while the screen is still arriving is shown at once, focus ring and all @MO-04', async ({ page }) => {
  const errors = await home(page);
  // after the page fade every screen has (SH-33, 0.3 s), the arrival is frozen where it is, so a loaded machine cannot make it end first
  const frozen = await page.evaluate(async () => {
    await Promise.all(document.getAnimations().filter(a => a.animationName === 'sf-fade').map(a => a.finished));
    const list = document.getAnimations().filter(a => a.playState === 'running' && a.animationName !== 't-drift');
    list.forEach(a => a.pause());
    return list.length;
  });
  expect(frozen).toBeGreaterThanOrEqual(10);
  const seen = [];
  for (let i = 0; i < 4; i++) {   // the first controls after the heading: Replay, Pause, Mute, Start course
    await page.keyboard.press('Tab');
    seen.push(await page.evaluate(() => {
      let el = document.activeElement, o = 1;
      const name = el.id || el.getAttribute('data-act') || el.className;
      for (; el; el = el.parentElement) o *= +getComputedStyle(el).opacity;
      return { name, opacity: o };
    }));
  }
  expect(seen.map(s => s.name)).toContain('home-go');
  expect(seen.filter(s => s.opacity < 0.99), JSON.stringify(seen)).toEqual([]);
  expect(errors).toEqual([]);
});

/* A heading's text as a screen reader reads it in browse mode: its text outside what is hidden from screen readers (the arriving words; the
   spaces between them are left, and read as nothing) */
const HEARD = el => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let s = '', n;
  while ((n = w.nextNode())) if (!n.parentElement.closest('[aria-hidden="true"]')) s += n.data; return s.replace(/\s+/g, ' ').trim(); };

test('the headline arrives word by word, keeps its text and name, and underlines the marked word\'s letters only @MO-03', async ({ page }) => {
  const errors = await home(page);
  const h = await page.evaluate(heard => {
    const t = document.getElementById('home-t');
    return { heard: eval(heard)(t), label: t.getAttribute('aria-label'), words: [...t.querySelectorAll('.t-word')].map(w => w.textContent), hidden: [...t.querySelectorAll('.t-word')].every(w => w.closest('[aria-hidden="true"]')),
      mark: [...t.querySelectorAll('.t-word__mark')].map(m => m.textContent), data: COURSE.home.headline };
  }, HEARD.toString());
  expect(h.heard).toBe(h.data);   // not "Fraud rarelylooks likea crime ." (Firefox, Safari: inline-block words where a line wraps)
  expect(h.label).toBe(null);
  expect(h.hidden).toBe(true);
  expect(h.words).toEqual(h.data.split(' '));
  expect(h.mark).toEqual(['crime']);   // not "crime."
  await expect(page.getByRole('heading', { level: 1, name: h.data })).toBeVisible();
  expect(errors).toEqual([]);
});

test('Erica\'s clip: laid over her still, framed to it, plays once and has ended by 5 s; or the still stays @MO-05 @MO-01', async ({ page }) => {
  for (const [name, size] of Object.entries(SIZES)) {
    const errors = await home(page, size);
    // within the cut-off (0.5 s) the clip either takes over or is gone
    await page.waitForFunction(() => { const v = document.querySelector('video.t-clip'); return !v || !v.classList.contains('t-pending'); }, null, { timeout: 3000 });
    const r = await page.evaluate(() => new Promise(done => {
      const v = document.querySelector('video.t-clip'), img = document.querySelector('img.sf-hero__character');
      if (!v) { Promise.all(img.getAnimations().map(a => a.finished)).then(() => done({ took: false, still: getComputedStyle(img).opacity, alt: img.alt })); return; }
      const box = () => { const a = v.getBoundingClientRect(), b = img.getBoundingClientRect(); return { h: a.height / b.height, cx: (a.left + a.width / 2) - (b.left + b.width / 2), top: (b.top - a.top) / b.height }; };
      const c = COURSE.home.clip, info = { scale: c.scale, lift: c.lift, took: true, still: getComputedStyle(img).opacity, alt: img.alt, hidden: v.getAttribute('aria-hidden'), tab: v.tabIndex, muted: v.muted, loop: v.loop };
      let started = v.paused ? null : 0, plays = v.paused ? 0 : 1;
      v.addEventListener('play', () => plays++);   // a play() call; 'playing' also fires again after a stall (Firefox under load)
      v.addEventListener('playing', () => { if (started === null) started = performance.now() - window.__t0; });
      const end = () => done({ ...info, ...box(), started, plays, duration: v.duration, at: v.currentTime });
      if (v.ended) end(); else v.addEventListener('ended', end, { once: true });
      setTimeout(() => done({ ...info, ...box(), started, plays, duration: v.duration, at: v.currentTime, never: true }), 9000);
    }));
    if (r.took) {
      expect(r, name).toMatchObject({ still: '0', alt: 'Erica, Senior Accounts Officer', hidden: 'true', tab: -1, muted: true, loop: false });
      expect(r.never, name).toBeUndefined();   // it ended
      expect(Math.abs(r.h - r.scale), name).toBeLessThan(0.01);
      expect(Math.abs(r.cx), name).toBeLessThan(1);
      expect(Math.abs(r.top - r.lift), name).toBeLessThan(0.005);   // its top lift × the still's height above the still's
      expect(r.plays, name).toBe(1);
      expect(Math.abs(r.at - r.duration), name).toBeLessThan(0.1);   // stopped on its last frame
      // by design it has ended within 5 s: it starts by the cut-off (0.5 s) and lasts 4.5 s. When it started is read from the page, which a
      // loaded test machine can delay, so it is checked loosely; the design sum is checked exactly.
      expect(r.started, name).toBeLessThan(2000);
      expect(500 + r.duration * 1000, name).toBeLessThanOrEqual(5000);
    } else {
      expect(r, name).toMatchObject({ still: '1', alt: 'Erica, Senior Accounts Officer' });
    }
    expect(errors).toEqual([]);
  }
});

test('a clip that cannot load leaves the still picture seen @MO-05', async ({ page, browserName }) => {
  const errors = await home(page);
  await page.evaluate(() => { COURSE.home.clip = Object.assign({}, COURSE.home.clip, { src: 'media/video/missing.webm' }); __course.engine.home(); });
  await page.waitForFunction(() => !document.querySelector('video.t-clip'), null, { timeout: 3000 });
  const still = await page.evaluate(async () => { const i = document.querySelector('img.sf-hero__character'); await Promise.all(i.getAnimations().map(a => a.finished)); return { opacity: getComputedStyle(i).opacity, still: i.classList.contains('t-still'), pending: i.classList.contains('t-pending'), shown: i.classList.contains('t-shown') }; });
  // it waited unseen for the clip, then rose in its place; WebKit never tries a clip, so the still just rises with the screen
  expect(still).toEqual({ opacity: '1', still: false, pending: false, shown: browserName !== 'webkit' });
  expect(errors.filter(e => !/missing\.webm|ERR_FILE_NOT_FOUND|Failed to load/.test(e))).toEqual([]);
});

/* Erica is seen under the start gate's veil, so after the press she never vanishes to wait for her clip: every frame from the press shows
   her (the still, or the clip over it), and the clip takes over where she stands, with no rise. A clip that cannot load leaves the still. */
test('after the start gate\'s press Erica stays seen: the still until the clip has drawn over it, then the clip in place, no rise; or the still stays @MO-05 @SH-37', async ({ page, browserName }) => {
  for (const missing of [false, true]) {
    await page.setViewportSize(SIZES.desktop);
    const errors = await openCourse(page, '');
    await page.evaluate(missing => {
      if (missing) COURSE.home.clip = Object.assign({}, COURSE.home.clip, { src: 'media/video/missing.webm' });
      window.__f = []; let t0 = 0;
      const seen = el => { let o = 1; for (let e = el; e && e !== document.body; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
      /* the clip's own frames, where the browser reports them (requestVideoFrameCallback): an opacity of 1 does not mean it has drawn yet */
      window.__drawn = null; let watched = null;
      const tick = () => {
        const img = document.querySelector('img.sf-hero__character'), v = document.querySelector('video.t-clip');
        if (v && v !== watched && v.requestVideoFrameCallback) { watched = v; v.requestVideoFrameCallback(() => { if (__drawn === null) __drawn = __f.length; }); }
        __f.push({ t: performance.now() - t0, still: img ? seen(img) : 0, clip: v ? seen(v) : 0, rise: !!(v && v.getAnimations().some(a => a.animationName === 't-rise')) || !!(img && img.classList.contains('t-shown')) });
        if (performance.now() - t0 < 2500) requestAnimationFrame(tick);
      };
      document.getElementById('gate-go').addEventListener('click', () => { t0 = performance.now(); requestAnimationFrame(tick); }, { once: true });
    }, missing);
    await page.locator('#gate-go').click();
    await page.waitForFunction(() => __f.length && __f[__f.length - 1].t >= 2500, null, { timeout: 15000 });
    const f = await page.evaluate(() => __f), r = await page.evaluate(() => ({ clip: !!document.querySelector('video.t-clip'), still: getComputedStyle(document.querySelector('img.sf-hero__character')).opacity }));
    const label = missing ? 'no clip' : 'the clip';
    expect(f.length, label + ': frames sampled').toBeGreaterThan(10);
    expect(f.filter(x => Math.max(x.still, x.clip) < 0.95).map(x => Math.round(x.t)), label + ': frames where Erica is not fully seen').toEqual([]);
    expect(f.some(x => x.rise), label + ': nothing rises again').toBe(false);
    /* the still goes only two page frames after the clip's first drawn frame: hidden at that frame, Erica was gone for one frame in Chromium
       (a blink; user, 8 Dec 2026, seen frame by frame in a capture of the screen) */
    const drawn = await page.evaluate(() => __drawn), gone = f.findIndex(x => x.still < 0.05);
    if (gone > -1 && drawn !== null) expect(gone - drawn, label + ': page frames between the clip’s first frame and the still going').toBeGreaterThanOrEqual(2);
    if (missing || browserName === 'webkit') expect(r, label).toEqual({ clip: false, still: '1' });   // WebKit never tries a clip
    else expect([{ clip: true, still: '0' }, { clip: false, still: '1' }], label).toContainEqual(r);   // the clip took over and the still went under it; or, with no frame by the cut-off (a loaded machine), the still stayed
    expect(errors.filter(e => !/missing\.webm|ERR_FILE_NOT_FOUND|Failed to load/.test(e))).toEqual([]);
  }
});

test('Start course glows three times when the welcome has played through, then keeps a still ring; not on a later visit @MO-04 @MO-01', async ({ page }) => {
  test.slow();   // the welcome plays at its real length (about 11 s)
  const errors = await firstVisit(page);
  await page.waitForFunction(() => !__course.audio.playing, null, { timeout: 40000 });
  const glow = await page.evaluate(() => {
    const b = document.getElementById('home-go');
    return { on: b.classList.contains('is-glowing'), ends: document.getAnimations().filter(a => a.effect.target === b && a.effect.pseudoElement === '::after').map(a => [a.effect.getComputedTiming().endTime, a.effect.getComputedTiming().iterations]) };
  });
  expect(glow).toEqual({ on: true, ends: [[4200, 1]] });   // within 5 s of the narration cue
  // when the pulses end the ring stays, still: nothing on the page is moving
  await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished)));
  const still = await page.evaluate(() => {
    const b = document.getElementById('home-go');
    return { on: b.classList.contains('is-glowing'), ring: +getComputedStyle(b, '::after').opacity, running: document.getAnimations().filter(a => a.playState === 'running').length };
  });
  expect(still).toEqual({ on: true, ring: 1, running: 0 });   // as strong as the pulses at their brightest
  // a later visit: the welcome waits for Play, and there is no ring
  await page.evaluate(() => __course.engine.home());
  expect(await page.evaluate(() => [__course.audio.playing, document.getElementById('home-go').classList.contains('is-glowing')])).toEqual([false, false]);
  expect(errors).toEqual([]);
});

test('on a phone Start rises into its bar and never drops into it; its glow is seen in the window @MO-04 @MO-01 @LY-07', async ({ page }) => {
  test.slow();   // the welcome plays at its real length (about 11 s)
  const errors = await firstVisit(page, SIZES.phone);
  // when the welcome has played through, the glow's ring (5 px outside the button) is inside the window
  await page.waitForFunction(() => !__course.audio.playing, null, { timeout: 40000 });
  const ring = await page.evaluate(() => { const b = document.getElementById('home-go'), r = b.getBoundingClientRect();
    return { on: b.classList.contains('is-glowing'), inside: r.top - 8 >= 0 && r.bottom + 8 <= innerHeight && r.left - 8 >= 0 && r.right + 8 <= innerWidth }; });
  expect(ring).toEqual({ on: true, inside: true });
  // course home opened again (its arrival plays): every frame while the screen arrives, Start only rises into its place (a moving row would
  // carry the fixed button and drop it at the end)
  await page.evaluate(() => __course.engine.home());
  const path = await page.evaluate(() => new Promise(done => {
    const t0 = performance.now(), seen = [];
    (function frame() { const b = document.getElementById('home-go').getBoundingClientRect(); seen.push([Math.round(b.left), b.top]); if (performance.now() - t0 < 1700) requestAnimationFrame(frame); else done(seen); })();
  }));
  expect(path.length).toBeGreaterThan(2);   // WebKit in the CI container may draw only about 4 frames a second (7 in 1.7 s, 7 Dec 2026); a drop into the bar still shows as a move down
  const lefts = new Set(path.map(p => p[0])), steps = path.slice(1).map((p, i) => p[1] - path[i][1]);
  expect([...lefts], 'Start moved sideways').toHaveLength(1);
  expect(steps.filter(s => s > 0.5), 'Start moved down (dropped into the bar)').toEqual([]);   // its own rise may step several px a frame on a slow machine: only a move down gives a drop away
  expect(errors).toEqual([]);
});

// A chapter opening at real timing: its animations start when the screen opens (MO-08).
async function opening(page, id, size, plain) {
  await page.setViewportSize(size);
  const errors = await openCourse(page, '');
  await page.locator('#gate-go').click();
  await page.waitForFunction(() => !document.querySelector('.t-veil'));   // course home, or on a later pass the screen the last one left (a reload resumes)
  await page.locator('#main h1').first().waitFor();
  /* every chapter has a picture since Chapter 8 was built (6 Dec 2026): an opening with no picture is tested on Chapter 8's with its picture taken away */
  if (plain) await page.evaluate(() => { const c = COURSE.chapters.find(x => x.n === 8); delete c.img; delete c.crop; });
  await goTo(page, id);
  await page.locator('#ci-t').waitFor();
  return errors;
}

for (const [name, size] of Object.entries(SIZES)) {
  test(`chapter openings at ${name}: words in place by 1.5 s, everything still by 5 s, nothing widens the page @MO-08 @MO-01`, async ({ page }) => {
    let seen = 0;
    for (const [id, kind] of [['c1-intro', 'spot'], ['c6-intro', 'picture'], ['c4-intro', 'character'], ['c8-intro', 'plain']]) {
      const errors = await opening(page, id, size, kind === 'plain');
      const list = await page.evaluate(`(${anims})()`);
      const wide = await page.evaluate(() => new Promise(done => {
        const t0 = performance.now(); let most = 0;
        (function frame() { most = Math.max(most, document.documentElement.scrollWidth - document.documentElement.clientWidth); if (performance.now() - t0 < 1600) requestAnimationFrame(frame); else done(most); })();
      }));
      const long = ['t-push', 't-band', 't-breath', 't-drift-s', 't-intro-dim', 't-intro-glow'];   // the light's one pass ends at 1.9 s, the spot's light at 3.2 s; the rest are the slow ones
      expect(wide, id).toBe(0);
      expect(list.every(a => Number.isFinite(a.end) && a.end <= 5000), id + JSON.stringify(list)).toBe(true);
      expect(list.filter(a => !long.includes(a.name)).every(a => a.end <= 1500), id + JSON.stringify(list)).toBe(true);
      expect(list.filter(a => a.name === 't-word').length, id).toBe(await page.evaluate(() => document.querySelectorAll('#ci-t .t-word').length));
      expect(list.filter(a => a.name === 't-breath').map(a => a.iterations), id).toEqual(kind === 'character' ? [1] : []);
      expect(list.filter(a => a.name === 't-push').length, id).toBe(kind === 'plain' ? 0 : 1);
      expect(list.filter(a => a.name === 't-band').length, id).toBe(kind === 'plain' || kind === 'spot' ? 0 : 1);   // a spot replaces the band of light
      expect(list.filter(a => a.name === 't-intro-dim').length, id).toBe(kind === 'spot' ? 1 : 0);
      expect(list.filter(a => a.name === 't-intro-glow').map(a => a.end <= 3200), id).toEqual(kind === 'spot' ? [true] : []);
      expect(list.filter(a => a.name === 't-drift-s').length, id).toBe(kind === 'plain' ? 2 : 0);
      expect(list.filter(a => a.name === 't-push').map(a => a.fill), id).toEqual(kind === 'plain' ? [] : ['both']);   // the picture stays at 103%: no jump back at 4.5 s
      // Stopped mid-way: the band of light shows on the picture (it is painted above it), and the wave at the far end of its drift still reaches both edges of the card.
      await page.evaluate(() => document.getAnimations().forEach(a => { a.pause(); a.currentTime = 1150; }));
      if (kind === 'spot') {   // at 2.4 s the edges are darker and the light is on the thing the sentence names: both show on the picture
        await page.evaluate(() => document.getAnimations().forEach(a => { a.currentTime = 2400; }));
        const card = page.locator('.t-intro'), lit = await card.screenshot();
        await page.addStyleTag({ content: '.t-intro__spot, .t-intro__spot::after { visibility: hidden !important; }' });
        expect(lit.equals(await card.screenshot()), id + ': the spot shows').toBe(false);
      } else if (kind !== 'plain') {
        const card = page.locator('.t-intro'), lit = await card.screenshot();
        await page.addStyleTag({ content: '.t-intro__pic::before { visibility: hidden !important; }' });
        expect(lit.equals(await card.screenshot()), id + ': the band of light shows').toBe(false);
      } else {
        await page.evaluate(() => document.getAnimations().forEach(a => { a.currentTime = 2250; }));
        const ends = await page.evaluate(() => { const c = document.querySelector('.t-intro__text').getBoundingClientRect(); return [...document.querySelectorAll('.t-intro .sf-wave path')].map(p => { const r = p.getBoundingClientRect(); return [Math.round(r.left - c.left), Math.round(c.right - r.right)]; }); });
        expect(ends.length, id).toBe(2);
        expect(ends.every(([l, r]) => l <= 0 && r <= 0), id + JSON.stringify(ends)).toBe(true);
      }
      const h = await page.evaluate(([id, heard]) => ({ heard: eval(heard)(document.getElementById('ci-t')), label: document.getElementById('ci-t').getAttribute('aria-label'), title: COURSE.chapters[+id.match(/^c(\d+)/)[1] - 1].title,
        words: document.querySelectorAll('#ci-t .t-word[aria-hidden="true"]').length }), [id, HEARD.toString()]);
      expect(h.heard, id).toBe(h.title);
      expect(h.label, id).toBe(null);
      expect(h.words, id).toBe(h.title.split(' ').length);
      await expect(page.getByRole('heading', { level: 1, name: h.title, exact: true }), id).toBeVisible();
      expect(errors).toEqual([]);
      seen++;
    }
    expect(seen).toBe(4);
  });
}

test('reduced motion and the fast mode show a chapter opening as built: no motion, no split words @MO-08 @MO-02', async ({ browser }) => {
  for (const [query, reducedMotion] of [['', 'reduce'], ['fast=1', 'no-preference']]) {
    const context = await browser.newContext({ viewport: SIZES.desktop, reducedMotion });
    const page = await context.newPage();
    const errors = await openCourse(page, query);
    await page.locator('#gate-go').click();
    await page.locator('#home-t').waitFor();
    await goTo(page, 'c4-intro');
    await page.locator('#ci-t').waitFor();
    const r = await page.evaluate(() => ({ words: document.querySelectorAll('.t-word').length, label: document.getElementById('ci-t').hasAttribute('aria-label'), motion: document.getAnimations().filter(a => /^t-/.test(a.animationName)).length }));
    expect(r, query || 'reduce').toEqual({ words: 0, label: false, motion: 0 });
    expect(errors).toEqual([]);
    await context.close();
  }
});

test('reduced motion and the fast mode show course home as built: no motion, no split words, no clip @MO-02', async ({ browser }) => {
  for (const [query, reducedMotion] of [['', 'reduce'], ['fast=1', 'no-preference']]) {
    const context = await browser.newContext({ viewport: SIZES.desktop, reducedMotion });
    const page = await context.newPage();
    const errors = await openCourse(page, query);
    await page.locator('#gate-go').click();
    await page.locator('#home-t').waitFor();
    const r = await page.evaluate(() => ({
      motion: document.documentElement.classList.contains('sf-motion'), words: document.querySelectorAll('.t-word').length,
      label: document.getElementById('home-t').hasAttribute('aria-label'), clip: !!document.querySelector('video'),
      still: getComputedStyle(document.querySelector('img.sf-hero__character')).opacity, anims: document.getAnimations().length
    }));
    expect(r, query || 'reduce').toEqual({ motion: false, words: 0, label: false, clip: false, still: '1', anims: 0 });
    expect(errors).toEqual([]);
    await context.close();
  }
});

// The start gate (MO-09, SH-37; board "Start gate", direction A, approved 7 Dec 2026): a card on a veil over course home (or, on a return to
// a chapter, over that chapter's picture). The card arrives once; nothing loops, so there is no pause button; the press clears the veil.
const gateState = () => {
  const main = document.getElementById('main'), under = main.querySelector(':scope > .sf-split, :scope > .t-gate__place-pic'), d = document.documentElement;
  const reach = [...main.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])')].filter(e => !e.closest('[inert]')).map(e => e.id || e.textContent.trim().slice(0, 20));
  return { under: under ? under.className : null, inert: !!under && under.hasAttribute('inert'), hidden: under && under.getAttribute('aria-hidden'),
    heading: [...main.querySelectorAll('h1')].filter(h => !h.closest('[aria-hidden="true"]')).map(h => h.id), focus: document.activeElement.id, reach,
    pause: !!document.getElementById('gate-motion'), hdr: [...document.querySelectorAll('#hdr button')].map(b => b.id || b.getAttribute('data-act')),
    scroll: d.scrollHeight - d.clientHeight, wide: d.scrollWidth - d.clientWidth, playing: SF.audio.playing, clip: !!main.querySelector('video'),
    centred: (s => Math.abs(s.top - (innerHeight - s.bottom)) <= 2 || s.top <= 0)(document.getElementById('stage').getBoundingClientRect()) };   // on a larger window the stage keeps its height and stays centred (LY-02)
};

for (const [name, size] of [...Object.entries(SIZES), ['wide', { width: 1920, height: 1080 }]]) {
  test(`start gate at ${name}: the card arrives once and rests by about 1 s; nothing loops or moves under the veil; no pause button; nothing scrolls @MO-09 @MO-01 @SH-37`, async ({ page }) => {
    await page.setViewportSize(size);
    const errors = await openCourse(page, '');
    await page.locator('#gate-go').waitFor();
    const list = await page.evaluate(`(${anims})()`);   // read at once, while the card's arrival is still listed
    expect(list.length, 'the card and its rows arrive').toBeGreaterThan(4);
    expect(list.every(a => Number.isFinite(a.end) && a.end <= 1100), JSON.stringify(list)).toBe(true);   // the card's rows; nothing of course home under the veil
    expect(await page.evaluate(() => document.getAnimations().filter(a => !a.effect.target.closest('.t-veil')).length)).toBe(0);
    const r = await page.evaluate(gateState);
    expect(r).toMatchObject({ under: 'sf-split sf-split--hero', inert: true, hidden: 'true', heading: ['gate-t'], focus: 'gate-t', reach: ['gate-go'], pause: false, scroll: 0, wide: 0, playing: false, clip: false, centred: true });
    expect(r.hdr[r.hdr.length - 1]).toBe('help');
    expect(errors).toEqual([]);
  });
}

test('start gate: the press clears the veil onto course home, which then wakes (the welcome, focus, Leave course); nothing sounds before it; a double press opens it once @SH-37 @SH-01 @AU-14 @MO-09', async ({ page }) => {
  await page.setViewportSize(SIZES.desktop);
  const errors = await openCourse(page, '');
  await page.locator('#gate-go').waitFor();
  await page.waitForTimeout(1200);   // the card at rest
  expect(await page.evaluate(gateState)).toMatchObject({ playing: false, clip: false });
  const t = await page.evaluate(() => new Promise(done => {
    const b = document.getElementById('gate-go'), card = document.querySelector('.t-gate__card'), t0 = performance.now();
    /* the moment the veil goes, read in the page: a later read from the test adds the polling and the round trip (WebKit on a busy CI machine once read 1346 ms) */
    const mo = new MutationObserver(() => { if (!document.querySelector('.t-veil')) { window.__gone = performance.now() - t0; mo.disconnect(); } });
    mo.observe(document.body, { childList: true, subtree: true });
    b.click(); b.click();
    const r = { open: document.getElementById('main').classList.contains('t-veiled--open'), saved: __course.state.data.w }; let least = 1;
    (function frame() { if (!card.isConnected) return done({ ...r, faded: least < 0.5 }); least = Math.min(least, +getComputedStyle(card).opacity); requestAnimationFrame(frame); })();
  }));
  expect(t).toEqual({ open: true, saved: 0, faded: true });   // the welcome is not marked heard until course home wakes; the card fades before it goes
  await page.waitForFunction(() => !document.querySelector('.t-veil') && window.__gone !== undefined);
  const took = await page.evaluate(() => window.__gone);
  expect(took).toBeLessThan(1000);
  const r = await page.evaluate(() => ({ focus: document.activeElement.id, playing: SF.audio.playing, inert: !!document.querySelector('#main [inert]'), cur: __course.engine.current,
    leave: !!document.querySelector('#hdr [data-act="leave"], #hdr [data-leave]'), start: getComputedStyle(document.getElementById('home-go')).visibility, w: __course.state.data.w,
    endless: document.getAnimations().filter(a => a.effect.getComputedTiming().iterations === Infinity).length }));
  expect(r).toEqual({ focus: 'home-t', playing: true, inert: false, cur: -1, leave: true, start: 'visible', w: 1, endless: 0 });
  expect(errors).toEqual([]);
});

test('start gate under reduced motion: at rest at once; the press clears the veil at once and course home wakes @MO-09 @MO-02 @SH-37', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize(SIZES.phone);
  const errors = await openCourse(page, '');
  await page.locator('#gate-go').waitFor();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  expect(await page.evaluate(gateState)).toMatchObject({ inert: true, heading: ['gate-t'], reach: ['gate-go'], scroll: 0, wide: 0 });
  const r = await page.evaluate(() => { document.getElementById('gate-go').click(); return { veil: !!document.querySelector('.t-veil'), focus: document.activeElement.id, playing: SF.audio.playing }; });
  expect(r).toEqual({ veil: false, focus: 'home-t', playing: true });
  expect(errors).toEqual([]);
});

test('start gate, return visits: to a chapter over its opening picture, the press lands there; to course home over course home; a notice row keeps it from scrolling @SH-37 @SH-07 @LY-08', async ({ page }) => {
  await page.setViewportSize(SIZES.desktop);
  const errors = await openCourse(page, '');
  await page.locator('#gate-go').click();
  await page.locator('#home-t').waitFor();
  await page.waitForFunction(() => !document.querySelector('.t-veil'));
  await goTo(page, 'c3-intro');
  await page.reload();
  await expect(page.locator('#gate-t')).toHaveText('Welcome back');
  const pic = await page.evaluate(() => ({ src: (document.querySelector('#main > .t-gate__place-pic > img') || {}).getAttribute && document.querySelector('#main > .t-gate__place-pic > img').getAttribute('src'), want: COURSE.chapters[2].img }));
  expect(pic.src).toContain(pic.want);
  expect(await page.evaluate(gateState)).toMatchObject({ under: 't-gate__place-pic', inert: true, heading: ['gate-t'], reach: ['gate-go'], scroll: 0, playing: false });
  await page.locator('#gate-go').click();
  await page.waitForFunction(() => __course.engine.current >= 0 && COURSE.screens[__course.engine.current].id === 'c3-intro');
  expect(await page.evaluate(() => ({ veil: !!document.querySelector('.t-veil'), top: document.getElementById('main').style.getPropertyValue('--t-veil-top') }))).toEqual({ veil: false, top: '' });
  await page.evaluate(() => __course.engine.home());
  await page.reload();
  await expect(page.locator('#gate-t')).toHaveText('Welcome back');
  await expect(page.locator('#gate-go')).toHaveText(/Resume course/);
  await page.evaluate(() => SF.chrome.notice('lms'));   // a warning that arrives after the gate: the veil fits under its row
  await page.waitForTimeout(200);
  expect(await page.evaluate(gateState)).toMatchObject({ under: 'sf-split sf-split--hero', inert: true, scroll: 0, wide: 0 });
  await page.locator('#gate-go').click();
  await page.waitForFunction(() => !document.querySelector('.t-veil'));
  expect(await page.evaluate(() => [document.activeElement.id, __course.engine.current])).toEqual(['home-t', -1]);
  expect(errors).toEqual([]);
});

test('"Your progress is saved" keeps its wave, still @MO-09', async ({ page }) => {
  await page.setViewportSize(SIZES.phone);
  await page.addInitScript(() => { window.close = () => { window.__closeAsked = true; }; });   // Leave calls window.close(), which Firefox under automation obeys (helpers.cjs keepOpen)
  const errors = await openCourse(page, '');
  await page.locator('#gate-go').click();
  await page.locator('#home-t').waitFor();
  await goTo(page, 'c5-intro');
  await page.locator('#hdr [data-act="chapters"]').click();
  await page.locator('#dlg-chapters').getByRole('button', { name: /Leave course/ }).click();
  await page.locator('#dlg-leave [data-go]').click();
  await page.locator('#bye-t').waitFor();
  expect(await page.evaluate(() => [document.querySelectorAll('#main > .sf-wave path').length, document.getAnimations().filter(a => a.effect.getComputedTiming().iterations === Infinity).length])).toEqual([2, 0]);
  expect(errors).toEqual([]);
});

test('reduced motion and the fast mode: nothing moves on the gate and there is no pause button @MO-09 @MO-02', async ({ browser }) => {
  for (const [query, reducedMotion] of [['', 'reduce'], ['fast=1', 'no-preference']]) {
    const context = await browser.newContext({ viewport: SIZES.desktop, reducedMotion });
    const page = await context.newPage();
    const errors = await openCourse(page, query);
    await page.locator('#gate-go').waitFor();
    const r = await page.evaluate(() => ({ anims: document.getAnimations().length, shown: !!document.getElementById('gate-motion'), tabs: [...document.querySelectorAll('#hdr button')].filter(b => b.offsetParent).length }));
    expect(r, query || 'reduce').toEqual({ anims: 0, shown: false, tabs: 1 });
    expect(errors).toEqual([]);
    await context.close();
  }
});

// Chapter 1 (MO-10 to MO-12), WorkdayPanels. The narration is held: its lines are started by hand (as .claude/skills/verify/course.cjs
// does), so the cues come when the test says, not after 25 s of real narration. hold() keeps the next play's lines and hooks; line(i) starts
// line i; prog(i, p) reports it p of the way through (0 to 1, by words); askNow() ends the introductions.
const hold = page => page.evaluate(() => { const A = __course.audio; if (!A.__play) A.__play = A.play; A.play = function (lines, o) { window.__n = { lines, o }; }; });
const line = (page, i) => page.evaluate(i => __n.o.onLine(__n.lines[i], i), i);
const prog = (page, i, p) => page.evaluate(([i, p]) => __n.o.onProgress(__n.lines[i], i, p), [i, p]);
const askNow = page => page.evaluate(() => { const cb = __n.o.onEnd; __n.o.onEnd = null; cb(); });
// every animation on Chapter 1's screen that is still to play: its name, the class of what it is on, its delay and its end (ms after its start)
const wdAnims = () => document.querySelector('.t-wd').getAnimations({ subtree: true }).filter(a => a.playState !== 'finished').map(a => {
  const t = a.effect.getComputedTiming(), el = a.effect.target;
  return { name: a.animationName || (a.transitionProperty ? 'transition:' + a.transitionProperty : 'wait'), on: (el.className.baseVal || el.className || el.tagName).toString().split(' ')[0], delay: Math.round(t.delay), end: Math.round(t.endTime) };
});
// read in the page (the list above as source text, so no function crosses into it)
const wd = page => page.evaluate(`(${wdAnims})()`);
const settle = page => page.evaluate(() => document.querySelector('.t-wd').getAnimations({ subtree: true }).forEach(a => { try { a.finish(); } catch (e) { /* never ends */ } }));
async function who(page, size = SIZES.desktop) {
  await page.setViewportSize(size);
  const errors = await openCourse(page, '');
  await page.locator('#gate-go').click();
  await page.locator('#home-t').waitFor();
  await hold(page);
  await goTo(page, 'c1-who');
  await page.locator('.t-wd__panel').first().waitFor();
  return errors;
}

for (const [name, size] of Object.entries(SIZES)) {
  test(`Chapter 1 at ${name}: the four open like shutters (two covers part), in turn, by 1.06 s; a panel widening never widens the page @MO-10 @MO-12`, async ({ page }) => {
    const errors = await who(page, size);
    // read from the stylesheet, not the running animations: a slow engine may have finished them before the read
    const open = await page.evaluate(() => [...document.querySelectorAll('.t-wd__frame')].map(f => ['::before', '::after'].map(p => { const cs = getComputedStyle(f, p), d = Math.round(parseFloat(cs.animationDelay) * 1000), dur = Math.round(parseFloat(cs.animationDuration) * 1000); return [cs.animationName, d, d + dur].join(':'); }).join(' ')));
    expect(open).toEqual([0, 120, 240, 360].map(d => `t-wd-shut-up:${d}:${d + 700} t-wd-shut-down:${d}:${d + 700}`));
    expect(await page.evaluate(() => [...document.querySelectorAll('.t-wd__panel')].map(c => getComputedStyle(c).animationName).join()), 'the panel itself is not animated (no clip)').toBe('none,none,none,none');
    const widest = () => page.evaluate(() => new Promise(done => { const t0 = performance.now(); let most = 0; (function f() { most = Math.max(most, document.documentElement.scrollWidth - document.documentElement.clientWidth); if (performance.now() - t0 < 1100) requestAnimationFrame(f); else done(most); })(); }));
    expect(await widest(), 'the shutters').toBe(0);
    await line(page, 4);   // Ryan, the last panel, widens
    expect(await widest(), 'a panel widening').toBe(0);
    expect(errors).toEqual([]);
  });
}

test('Chapter 1: while a person is introduced their panel widens, then the picture pushes in flat, the person steps forward and settles, one glow, the badge swings in; only that person moves, all still by 4.5 s @MO-10 @MO-01', async ({ page }) => {
  const errors = await who(page);
  await page.waitForTimeout(1100);   // the shutters are open
  // C1-02, Erica: her panel widens at once, the tracks easing over 0.7 s, and the person waits at rest meanwhile (read in the step that starts the line)
  expect(await page.evaluate(() => { __n.o.onLine(__n.lines[1], 1); const n = document.querySelector('.t-wd__panel[data-k="0"] .t-wd__near'), cs = getComputedStyle(n);
    return [document.querySelector('.t-wd__panel[data-k="0"]').classList.contains('is-current'), document.querySelector('.t-wd__panels').getAnimations().map(a => a.transitionProperty + ':' + Math.round(a.effect.getComputedTiming().duration)).join(),
      [cs.translate, cs.scale].map(v => v.replace(/^0px( 0(px|%))?$/, 'none').replace(/^1$/, 'none')).join()].join('|'); }), 'wide at once, the person at rest while it widens')
    .toBe('true|grid-template-columns:700|none,none');
  await page.waitForFunction(() => document.querySelector('.t-wd__panel[data-k="0"]').classList.contains('is-current'), null, { timeout: 3000 });
  const r = await page.evaluate(() => {
    const p = document.querySelector('.t-wd__panel[data-k="0"]'), one = (sel) => { const a = p.querySelector(sel).getAnimations()[0]; if (!a) return null; const t = a.effect.getComputedTiming(); return [a.animationName, Math.round(t.delay), Math.round(t.endTime)]; };
    const kf = (sel) => JSON.stringify(p.querySelector(sel).getAnimations()[0].effect.getKeyframes());
    return { pic: one('.t-wd__pic'), near: one('.t-wd__near'), glow: one('.t-wd__glow'), badge: one('.t-wd__badge'),
      widen: (cs => [cs.transitionProperty.split(', ')[0] + ':' + Math.round(parseFloat(cs.transitionDuration) * 1000)])(getComputedStyle(document.querySelector('.t-wd__panels'))),   // from the stylesheet: a slow engine may have ended it before the read
      others: [...document.querySelectorAll('.t-wd__panel:not([data-k="0"])')].flatMap(c => [...c.querySelectorAll('.t-wd__pic, .t-wd__near, .t-wd__glow, .t-wd__front, .t-wd__person')].flatMap(e => e.getAnimations())).length,
      front: p.querySelector('.t-wd__front').getAnimations().length, peak: Math.max(...p.querySelector('.t-wd__glow').getAnimations()[0].effect.getKeyframes().map(k => +k.opacity)),
      flat: !/rotate|perspective|3d|matrix|skew/.test(kf('.t-wd__pic') + kf('.t-wd__near')) };
  });
  expect(r).toEqual({ pic: ['t-push', 700, 4500], near: ['t-wd-pop', 700, 3100], glow: ['t-wd-glow', 1600, 3000], badge: ['t-wd-swing', 700, 1700], widen: ['grid-template-columns:700'], others: 0, front: 0, peak: 0.8, flat: true });
  await settle(page);
  // the next person (C1-03, Alex): from the cue on, Erica's badge shows only her name and Alex's the whole card, whatever the panels'
  // widths on the way (read in the step that starts the line: nothing on a badge changes half way through the widening)
  const badges = await page.evaluate(() => { __n.o.onLine(__n.lines[2], 2); const b = k => { const p = document.querySelector(`.t-wd__panel[data-k="${k}"]`); return [getComputedStyle(p.querySelector('.t-wd__role')).position, getComputedStyle(p.querySelector('.t-wd__name')).fontSize].join(' '); }; return [b(0), b(1)]; });
  expect(badges, 'Erica name only, Alex the whole card, at once').toEqual(['absolute 15px', 'static 17px']);
  await page.evaluate(() => __n.o.onLine(__n.lines[1], 1)); await settle(page);   // back to Erica, at rest
  const rest = await page.evaluate(() => { const p = document.querySelector('.t-wd__panel[data-k="0"]'); return [getComputedStyle(p.querySelector('.t-wd__pic')).scale, getComputedStyle(p.querySelector('.t-wd__near')).scale.replace('none', '1'), getComputedStyle(p.querySelector('.t-wd__glow')).opacity].join(); });
  expect(rest, 'at rest: the picture stays at 103%, the person in place, the glow gone').toBe('1.03,1,0');
  expect(errors).toEqual([]);
});

test('Chapter 1, first visit: the question arrives word by word when it is asked, not unseen at the opening @MO-10 @MO-03', async ({ page }) => {
  const errors = await who(page);
  await page.waitForTimeout(1600);   // longer than any word's arrival at the opening
  const words = await page.evaluate(() => { const cb = __n.o.onEnd; __n.o.onEnd = null; cb();
    return [...document.querySelectorAll('.t-wd__q .t-word')].map(w => w.getAnimations().filter(a => a.animationName === 't-word' && a.playState === 'running').length); });
  expect(words.length).toBeGreaterThan(5);
  expect(words.every(n => n === 1), 'every word arrives now').toBe(true);
  expect(errors).toEqual([]);
});

test('Chapter 1: a panel lifts under the pointer or with keyboard focus only once the four can be chosen @MO-11', async ({ page }) => {
  const errors = await who(page);
  await page.waitForTimeout(1100);
  await page.mouse.move(5, 700);
  await page.locator('.t-wd__panel[data-k="2"]').hover({ force: true });
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.t-wd__panel[data-k="2"]')).translate), 'while the four are introduced').toBe('none');
  await askNow(page); await settle(page);
  await page.mouse.move(5, 700); await page.locator('.t-wd__panel[data-k="2"]').hover(); await settle(page);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.t-wd__panel[data-k="2"]')).translate)).toBe('0px -4px');
  await page.mouse.move(5, 700);
  for (let i = 0; i < 12 && await page.evaluate(() => !document.activeElement.classList.contains('t-wd__panel')); i++) await page.keyboard.press('Tab');
  await settle(page);
  expect(await page.evaluate(() => getComputedStyle(document.activeElement).translate), 'keyboard focus').toBe('0px -4px');
  expect(errors).toEqual([]);
});

test('Chapter 1: the press, a beat that Pause holds, the four fade out and come back, the lens, the badges lift, the reveal on the name; each still within 5 s of its cue @MO-11 @MO-01 @AU-03', async ({ page }) => {
  test.setTimeout(60000);
  const errors = await who(page);
  await page.waitForTimeout(1100);
  await askNow(page); await settle(page);
  // class changes logged on the wall clock and on the animations' own clock (document.timeline): under load a frame's time lags the wall
  // clock and the waits run on it, so the steps between two changes are read on the frame clock
  await page.evaluate(() => { window.__cls = []; const r = document.querySelector('.t-wd'); new MutationObserver(() => __cls.push([performance.now(), r.className, document.timeline.currentTime])).observe(r, { attributes: true, attributeFilter: ['class'] });
    /* every wait of the screen (character.js wait(): an animation on the lens's layer), with the screen's state when it was made, kept so its
       own clock can be read */
    const clock = document.querySelector('.t-wd__sweep'), make = clock.animate; window.__waits = []; clock.animate = function (k, o) { const a = make.call(this, k, o); a.made = r.className; __waits.push(a); return a; }; });
  // the press, and Pause at once: a wait held in its first moments must not end (motion.hold() ends a just-started motion on a control)
  await page.evaluate(() => { document.querySelector('.t-wd__panel[data-k="2"]').click(); SF.motion.hold(true); });
  const all = await wd(page);
  const beat = { ...await page.evaluate(() => { const r = document.querySelector('.t-wd');
    return { picked: r.classList.contains('is-picked'), chosen: r.classList.contains('is-chosen'), status: document.getElementById('ftr-status').textContent, dimmed: [...document.querySelectorAll('.t-wd__pic')].map(p => getComputedStyle(p, '::after').opacity).join() }; }),
    waits: all.filter(a => a.name === 'wait').map(a => a.end), tag: all.filter(a => a.on === 'sf-badge').map(a => a.name) };
  expect(beat).toEqual({ picked: true, chosen: false, status: 'Listen, then continue.', waits: [900], tag: ['t-pop'], dimmed: '0,0,0,0' });
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => [...document.querySelector('.t-wd').classList].filter(c => /is-(picked|leaving|chosen)/.test(c)).join()), 'held').toBe('is-picked');
  /* Play, and the steps after it, each read on its own wait's clock (an animation: character.js wait()), with every frame's time after Play.
     Not on the wall clock or between frames: a loaded WebKit drew no frame for 0.45 s and Play's first frame came 0.17 s late, so the four
     left 1,174 ms after Play with the beat itself on time (CI, and the CI image at 2 CPUs, 5 in 30 runs); later the fade out measured 1.2 to
     1.7 s between frames for its 170 ms wait (4 in 30). Each step must change the screen in the first frame that reaches its wait's end, and
     each wait keeps its length: a course that waited more, by a timer or a poll, changes frames later (tried: 120 ms more fails) */
  expect(await page.evaluate(() => __waits.length), 'the beat is a wait on .t-wd__sweep (character.js wait()); if it no longer is, read the steps another way').toBeGreaterThan(0);
  await page.evaluate(() => { window.__t0 = performance.now(); window.__W = __waits[0]; window.__held = __W.currentTime; SF.motion.hold(false);
    window.__fr = []; requestAnimationFrame(function f(t) { __fr.push(t - __t0); if (performance.now() - __t0 < 10000) requestAnimationFrame(f); }); });
  await page.waitForFunction(() => document.querySelector('.t-wd').classList.contains('is-chosen') && !document.querySelector('.t-wd').classList.contains('is-arriving'), null, { timeout: 10000 });
  const steps = await page.evaluate(() => { const at = (re, from = 0) => __cls.find(([t, c]) => t >= from && re.test(c));
    const leave = at(/is-leaving/, __t0), chosen = at(/is-chosen/, __t0), arrived = __cls.find(([t, c]) => t > chosen[0] && !/is-arriving/.test(c));
    /* a wait and the class change it leads to: its length, and whether the change came in the first frame that reached its end */
    const step = (w, change) => { const dur = w.effect.getComputedTiming().endTime, end = w.startTime + dur - __t0, left = change[2] - __t0;
      return { dur, atItsEnd: left >= end - 1, framesBetween: __fr.filter(f => f > end + 1 && f < left - 1).length }; };
    const resumed = __W.startTime + __held - __t0, made = re => __waits.find(w => re.test(w.made));   // the wait the course starts with that change
    return { held: __held,
      beat: { ...step(__W, leave), resumed: resumed <= (__fr.find(f => f > 1) || Infinity) + 1 }, leave: step(made(/is-leaving/), chosen), arrive: step(made(/is-arriving/), arrived),
      seen: JSON.stringify({ wall: Math.round(leave[0] - __t0), resumed, starts: __waits.map(w => Math.round(w.startTime - __t0)), changes: [leave, chosen, arrived].map(x => Math.round(x[2] - __t0)), frames: __fr.filter(f => f < arrived[2] - __t0 + 50).map(Math.round) }) }; });
  expect(steps.held, 'the beat held in its first moments ' + steps.seen).toBeLessThan(100);
  expect(steps.beat, 'the rest of the beat after Play: on from where it was held, in the first frame after Play ' + steps.seen).toEqual({ dur: 900, atItsEnd: true, framesBetween: 0, resumed: true });
  expect(steps.leave, 'the fade out ' + steps.seen).toEqual({ dur: 170, atItsEnd: true, framesBetween: 0 });
  expect(steps.arrive, 'the arrival ' + steps.seen).toEqual({ dur: 600, atItsEnd: true, framesBetween: 0 });
  // the feedback's cues; each one's motions end within 5 s
  await line(page, 0);   // C1-07: the lens, once the four are in their new place
  await page.waitForFunction(() => document.querySelector('.t-wd').classList.contains('is-sweep'), null, { timeout: 3000 });
  const lens = (await wd(page)).filter(a => /^t-wd-(show|across|bob)$/.test(a.name)).map(a => a.name + ':' + a.end);
  expect(lens).toEqual(['t-wd-show:2600', 't-wd-across:2600', 't-wd-bob:2600']);
  const ANY = await page.evaluate(() => SF.words.startOf('Any of them', __n.lines[0].text));
  await prog(page, 0, ANY - 0.01);
  expect(await page.evaluate(() => document.querySelector('.t-wd').classList.contains('is-any'))).toBe(false);
  await prog(page, 0, ANY);   // "Any of them": the four badges lift together (from the stylesheet: a slow engine may have ended them before the read)
  expect(await page.evaluate(() => [...document.querySelectorAll('.t-wd__badge')].map(b => { const cs = getComputedStyle(b); return cs.animationName + ':' + Math.round(parseFloat(cs.animationDuration) * 1000); }))).toEqual(Array(4).fill('t-wd-hop:800'));
  await settle(page);
  await line(page, 1);
  const REV = await page.evaluate(() => SF.words.startOf('Erica', __n.lines[1].text));
  // the name: Erica's panel widens (read in the step that reaches the name), the reveal's motion starts
  expect(await page.evaluate((rev) => { __n.o.onProgress(__n.lines[1], 1, rev); return document.querySelector('.t-wd__panels').getAnimations().filter(a => a.transitionProperty === 'grid-template-columns').length; }, REV)).toBe(1);
  await page.waitForFunction(() => document.querySelector('.t-wd').classList.contains('is-revealing'), null, { timeout: 3000 });
  const rev = (await wd(page)).filter(a => a.name !== 'wait');
  // the reveal's parts, from the stylesheet (name, delay and end in ms): a slow engine may have ended the shorter ones before the read
  expect(await page.evaluate(() => ['.t-wd__panel.is-revealed .t-wd__near', '.t-wd__panel.is-revealed .t-wd__glow', '.t-wd__panel.is-revealed .t-wd__it'].map(sel => {
    const cs = getComputedStyle(document.querySelector(sel)), d = Math.round(parseFloat(cs.animationDelay) * 1000); return [cs.animationName, d, d + Math.round(parseFloat(cs.animationDuration) * 1000)].join(':'); })))
    .toEqual(['t-wd-reveal:700:3100', 't-wd-glow:1400:2800', 't-pop:700:1100']);   // each once the panel has widened (0.7 s)
  expect(Math.max(...rev.map(a => a.end)), 'the reveal: all still within 5 s (with the others fading and the line fading in)').toBeLessThanOrEqual(5000);
  await settle(page);
  // C1-09: the four ease back to equal widths (read in the step that starts the line)
  expect(await page.evaluate(() => { __n.o.onLine(__n.lines[2], 2); return document.querySelector('.t-wd__panels').getAnimations().filter(a => a.transitionProperty === 'grid-template-columns' && a.playState === 'running').length; })).toBe(1);
  expect(Math.max(...(await wd(page)).map(a => a.end))).toBeLessThanOrEqual(5000);
  await settle(page);
  await askNow(page);   // C1-09 spoken: the figure's numbers count up
  await page.waitForFunction(() => document.querySelectorAll('.t-wd__fig').length === 2, null, { timeout: 3000 });
  /* within 5 s on the motions' own clock (as the cues above), then their end is waited for rather than slept for: a loaded WebKit can draw
     no frame for over a second, and the count shows its figure a frame after its clock ends */
  expect(Math.max(0, ...(await wd(page)).map(a => a.end)), 'everything still within 5 s').toBeLessThanOrEqual(5000);
  await page.waitForFunction(() => [...document.querySelectorAll('.t-wd__fig .t-countup')].map(e => e.textContent).join() === '12 months,US$104,000', null, { timeout: 15000 })
    .catch(() => {});   // the check below says what was there
  expect(await page.evaluate(() => [...document.querySelectorAll('.t-wd__fig .t-countup')].map(e => e.textContent).join()), 'the numbers counted up to the figure').toBe('12 months,US$104,000');
  await page.waitForFunction(`(${wdAnims})().length === 0`, null, { timeout: 15000 }).catch(() => {});
  expect((await wd(page)).length, 'everything still within 5 s').toBe(0);
  expect(errors).toEqual([]);
});

test('Chapter 1: Replay plays the person\'s motion again from its first frame @MO-12 @AU-04', async ({ page }) => {
  const errors = await who(page);
  await page.waitForTimeout(1100);
  await line(page, 1);
  await page.waitForFunction(() => document.querySelector('.t-wd__panel[data-k="0"]').classList.contains('is-current'), null, { timeout: 3000 });
  await settle(page);
  const r = await page.evaluate(() => { SF.motion.again(); return [...document.querySelectorAll('.t-wd__panel[data-k="0"] .t-wd__pic, .t-wd__panel[data-k="0"] .t-wd__near, .t-wd__panel[data-k="0"] .t-wd__glow')].map(e => { const a = e.getAnimations()[0]; return a ? a.animationName + ':' + (a.playState === 'running' && a.currentTime < 200) : 'none'; }); });   // read in the same step: a loaded runner may be past 200 ms by the next
  expect(r).toEqual(['t-push:true', 't-wd-pop:true', 't-wd-glow:true']);
  expect(errors).toEqual([]);
});

test('Chapter 1: Pause in the middle of the shutters or of a widening holds the screen with the four in sight; Play goes on @MO-11 @MO-12 @AU-03', async ({ page }) => {
  const errors = await who(page);
  await page.waitForTimeout(300);   // mid-shutter for the later panels
  await page.evaluate(() => SF.motion.hold(true));
  await page.waitForTimeout(1200);
  expect(await page.evaluate(() => { const f = document.querySelector('.t-wd__panel[data-k="3"] .t-wd__frame'); return document.getAnimations().filter(a => a.effect.target === f && a.effect.pseudoElement).map(a => a.playState).join(); }), 'held: the covers have parted').toBe('finished,finished');
  await page.evaluate(() => SF.motion.hold(false));
  await page.evaluate(() => __n.o.onLine(__n.lines[1], 1));
  await page.waitForTimeout(150);   // mid-widening (0.7 s)
  const held = await page.evaluate(() => { SF.motion.hold(true); return document.querySelector('.t-wd__panels').getAnimations().map(a => a.playState).join(); });
  await page.waitForTimeout(700);
  const after = await page.evaluate(() => [getComputedStyle(document.querySelector('.t-wd__panels')).opacity, document.querySelector('.t-wd__panels').getAnimations().map(a => a.playState).join()].join('|'));
  // held: the widening stops where it is, or (under 10% eased, as motion.hold() treats a control's arrival) ends at once; the four stay in sight
  expect(held).toMatch(/^(paused)?$/);
  expect(after, 'the four in sight while held').toBe('1|' + held);
  await page.evaluate(() => SF.motion.hold(false));
  await page.waitForFunction(() => !document.querySelector('.t-wd__panels').getAnimations().length, null, { timeout: 3000 });   // and goes on to its end
  expect(errors).toEqual([]);
});

test('Chapter 1: a panel focused while the four are opening is open at once, and is not opened again when focus leaves @MO-12 @MO-04', async ({ page }) => {
  const errors = await who(page);
  // Ryan's opens last (0.36 s delay): focused at once, its covers have parted
  const k = await page.evaluate(() => { const p = document.querySelector('.t-wd__panel[data-k="3"]'); p.focus(); const f = p.querySelector('.t-wd__frame');
    return { delays: ['::before', '::after'].map(x => parseFloat(getComputedStyle(f, x).animationDelay)), covers: document.getAnimations().filter(a => a.effect.target === f && a.effect.pseudoElement).map(a => a.playState) }; });
  expect(Math.max(...k.delays), 'its delay is in the past').toBeLessThan(-4);
  expect(k.covers).toEqual(['finished', 'finished']);
  await page.waitForTimeout(1100);   // the others have opened
  await page.evaluate(() => document.querySelector('.t-wd__panel[data-k="3"]').blur());
  expect(await page.evaluate(() => { const f = document.querySelector('.t-wd__panel[data-k="3"] .t-wd__frame'); return document.getAnimations().filter(a => a.effect.target === f && a.playState === 'running').length; }), 'not opened again: still open').toBe(0);
  expect(errors).toEqual([]);
});

test('Chapter 1: after the reveal has played, Replay does not play it again (the narration restarts a line before the name) @MO-12 @MO-11 @AU-04', async ({ page }) => {
  const errors = await who(page);
  await page.waitForTimeout(1100);
  await askNow(page); await settle(page);
  await page.locator('.t-wd__panel[data-k="1"]').click();
  await page.waitForFunction(() => document.querySelector('.t-wd').classList.contains('is-chosen'), null, { timeout: 5000 });
  await line(page, 0); await line(page, 1); await prog(page, 1, 1);
  await page.waitForFunction(() => document.querySelector('.t-wd').classList.contains('is-revealing'), null, { timeout: 3000 });
  await page.waitForFunction(() => !document.querySelector('.t-wd').classList.contains('is-revealing'), null, { timeout: 5000 });   // ended with its motion
  const r = await page.evaluate(() => { SF.motion.again(); const p = document.querySelector('.t-wd__panel[data-k="0"]');
    return { running: [...p.querySelectorAll('.t-wd__near, .t-wd__glow')].flatMap(e => e.getAnimations()).filter(a => a.playState === 'running').map(a => a.animationName), scale: getComputedStyle(p.querySelector('.t-wd__near')).scale }; });
  expect(r).toEqual({ running: [], scale: '1.03' });   // at rest, the revealed person stays nearer
  // a return after choosing: the end state at once, nothing played again (a11y review)
  await page.evaluate(() => { __course.audio.play = __course.audio.__play; __course.engine.go(__course.engine.current); });
  await page.locator('.t-wd.is-chosen').waitFor();
  expect((await wd(page)).map(a => a.name).filter(n => /^t-wd-(reveal|glow|pop)$/.test(n))).toEqual([]);
  expect(await page.evaluate(() => document.querySelector('.t-wd__panel[data-k="0"]').classList.contains('is-revealed'))).toBe(true);
  expect(await page.evaluate(() => [document.querySelectorAll('.t-wd .t-countup').length, [...document.querySelectorAll('.t-wd__fig')].map(e => e.textContent).join()].join('|')), 'the figure at once, not counted again').toBe('0|12 months,US$104,000');
  expect(errors).toEqual([]);
});

test('reduced motion and the fast mode: Chapter 1 arrives at once, every state in its place, nothing moves @MO-12 @MO-02', async ({ browser }) => {
  for (const [query, reducedMotion] of [['', 'reduce'], ['fast=1', 'no-preference']]) {
    const context = await browser.newContext({ viewport: SIZES.desktop, reducedMotion });
    const page = await context.newPage();
    const errors = await openCourse(page, query);
    await page.locator('#gate-go').click();
    await page.locator('#home-t').waitFor();
    await hold(page);
    await goTo(page, 'c1-who');
    await page.locator('.t-wd__panel').first().waitFor();
    const moved = [];
    const look = async (when) => { const a = (await wd(page)).map(x => x.name); if (a.length) moved.push(when + ': ' + a.join()); };
    await look('opened');
    await line(page, 1); await look('introduced');
    await askNow(page); await look('asked');
    await page.locator('.t-wd__panel[data-k="1"]').click();
    expect(await page.evaluate(() => document.querySelector('.t-wd').className), 'the feedback at once').toContain('is-chosen');
    await look('chosen');
    await line(page, 0); await prog(page, 0, 1); await look('C1-07');
    await line(page, 1); await prog(page, 1, 1); await look('the reveal');
    await line(page, 2); await askNow(page); await look('the figure');
    expect(moved, query || 'reduce').toEqual([]);
    expect(await page.evaluate(() => [getComputedStyle(document.querySelector('.t-wd__pic')).scale, [...document.querySelectorAll('.t-wd__fig')].map(e => e.textContent).join()].join('|'))).toBe('1.03|12 months,US$104,000');
    expect(errors).toEqual([]);
    await context.close();
  }
});

test('a browser that cannot play WebM (Safari) is given the MP4 of a clip; one that plays neither is given none @MO-13', async ({ page }) => {
  await page.addInitScript(() => { HTMLMediaElement.prototype.canPlayType = function (t) { return /mp4/.test(t) && window.__mp4 ? 'probably' : ''; }; });
  const errors = await openCourse(page, '');
  const r = await page.evaluate(() => { const none = SF.motion.source('media/video/bg08-wake'); window.__mp4 = true; return { none, mp4: SF.motion.source('media/video/bg08-wake'), kept: SF.motion.source('media/video/bg08-wake.webm') }; });
  expect(r).toEqual({ none: null, mp4: 'media/video/bg08-wake.mp4', kept: 'media/video/bg08-wake.webm' });
  expect(errors).toEqual([]);
});

test('an arrival ended by focus is not played again when focus leaves: course home rows @MO-04', async ({ page }) => {
  const errors = await home(page);
  await page.waitForTimeout(2000);   // home has arrived
  for (let i = 0; i < 8; i++) await page.keyboard.press('Tab');
  const again = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && /^t-(in-left|up|pop)$/.test(a.animationName)).length);
  expect(again).toBe(0);
  expect(errors).toEqual([]);
});

// A story scene opened with the narration held (MO-14).
async function desk(page, id, size = SIZES.desktop) {
  await page.setViewportSize(size);
  const errors = await openCourse(page, '');
  await page.locator('#gate-go').click();
  await page.locator('#home-t').waitFor();
  await hold(page);
  if (/^c4-/.test(id)) await inject(page);
  await goTo(page, id);
  await page.locator('.sf-scene__bg').waitFor({ state: 'attached' });
  await page.waitForFunction(() => document.querySelector('.sf-scene__bg').complete && document.querySelector('.sf-scene__bg').naturalWidth);
  return errors;
}
// Story scenes (MO-14): the picture's push and band, people sliding in and breathing once, cues arriving with the narration.
const sceneAnims = () => document.getAnimations().filter(a => !(a instanceof CSSTransition)).flatMap(a => {   // every running motion of the picture and the people, pseudo-elements too
  const el = a.effect.target, sel = ['.sf-scene__bg', '.sf-scene', '.t-cast', '.t-contact'].find(s => el.matches(s)); if (!sel) return [];
  const t = a.effect.getComputedTiming(); return [{ on: sel + (a.effect.pseudoElement || ''), name: a.animationName, end: Math.round(t.endTime), fill: t.fill }];
});
for (const [name, size] of Object.entries(SIZES)) {
  test(`story scene at ${name}: the picture pushes and holds, one band of light, Erica slides in and breathes once, all still by 5 s @MO-14 @MO-01`, async ({ page }) => {
    const errors = await desk(page, 'c4-meet', size);
    // read from the stylesheet, not the running animations: on a slow runner the slide and the band may be over before the picture has loaded
    const css = await page.evaluate(() => {
      const ms = v => v.split(',').map(x => Math.round(parseFloat(x) * (/ms$/.test(x.trim()) ? 1 : 1000)));
      const of = (el, pseudo) => { const cs = getComputedStyle(el, pseudo || null), n = cs.animationName.split(',').map(x => x.trim()), d = ms(cs.animationDuration), w = ms(cs.animationDelay);
        return n.map((name, i) => ({ name, end: d[i] + w[i], fill: cs.animationFillMode.split(',')[i].trim() })); };
      return { bg: of(document.querySelector('.sf-scene__bg')), band: of(document.querySelector('.sf-scene'), '::after'), cast: [...document.querySelectorAll('.t-cast')].map(c => of(c)) };
    });
    expect(css.bg).toEqual([{ name: 't-push', end: 4500, fill: 'both' }]);
    expect(css.band).toEqual([{ name: 't-band', end: 2200, fill: 'forwards' }]);
    expect(css.cast).toHaveLength(1);
    expect(css.cast[0].map(a => a.name)).toEqual([expect.stringMatching(/^t-slide(-r)?$/), 't-breath']);
    expect(Math.max(...css.cast[0].map(a => a.end))).toBe(4800);   // from 0.3 s, one breath after the slide: still by 4.8 s
    expect(css.cast[0][0].end).toBe(1300);   // the slide starts after the page fade, so it is seen
    const wide = await page.evaluate(() => new Promise(done => { const t0 = performance.now(); let most = 0; (function f() { most = Math.max(most, document.documentElement.scrollWidth - document.documentElement.clientWidth); if (performance.now() - t0 < 1500) requestAnimationFrame(f); else done(most); })(); }));
    expect(wide).toBe(0);
    expect(errors).toEqual([]);
  });
}

test('c6-bridge: no band of light over the clip of the three talking, while a scene with no clip keeps its band @MO-14 @MO-13', async ({ page }) => {
  const errors = await desk(page, 'c6-bridge');
  const band = () => page.evaluate(() => { const cs = getComputedStyle(document.querySelector('.sf-scene'), '::after'); return { content: cs.content, name: cs.animationName,
    running: document.getAnimations().filter(a => a.animationName === 't-band').length }; });
  expect(await band()).toEqual({ content: 'none', name: 'none', running: 0 });
  await page.evaluate(() => { const s = COURSE.screens.find(x => x.id === 'c6-bridge'); delete s.detail; });   // the same screen without its clip: the band is back
  await goTo(page, 'c5-intro'); await goTo(page, 'c6-bridge');
  expect((await band()).name).toBe('t-band');
  expect(errors).toEqual([]);
});

test('story scene: a cue arrives with its line and has ended within 1 s of it @MO-14', async ({ page }) => {
  const errors = await desk(page, 'c4-meet');
  await line(page, 0);
  const cues = await page.evaluate(() => [...document.querySelectorAll('.t-beat.is-on, .t-beat.is-on *, .t-trait.is-on')].flatMap(el => el.getAnimations().filter(a => !(a instanceof CSSTransition)).map(a => [a.animationName, Math.round(a.effect.getComputedTiming().endTime)])));
  expect(cues.length).toBeGreaterThan(0);
  expect(cues.every(([n, end]) => /^t-(up|pop)$/.test(n) && end <= 1000), JSON.stringify(cues)).toBe(true);
  expect(errors).toEqual([]);
});

test('reduced motion and the fast mode: a story scene is as built, no push, no slide @MO-14 @MO-02', async ({ browser }) => {
  for (const [query, reducedMotion] of [['', 'reduce'], ['fast=1', 'no-preference']]) {
    const context = await browser.newContext({ viewport: SIZES.desktop, reducedMotion });
    const page = await context.newPage();
    const errors = await openCourse(page, query);
    await page.locator('#gate-go').click();
    await page.locator('#home-t').waitFor();
    await inject(page); await goTo(page, 'c4-meet');
    await page.locator('.sf-scene__bg').waitFor({ state: 'attached' });
    expect(await page.evaluate(`(${sceneAnims})()`), query || 'reduce').toEqual([]);
    expect(errors).toEqual([]);
    await context.close();
  }
});

test('story scene on an upright tablet: the person slides in from the side they stand on in that cut; the breath is from the foot of what is seen @MO-14', async ({ page }) => {
  const errors = await desk(page, 'c4-trust', SIZES.tablet);
  const r = await page.evaluate(() => { const c = document.querySelector('.t-cast'), cs = getComputedStyle(c), sc = document.querySelector('.sf-scene').getBoundingClientRect(), b = c.getBoundingClientRect();
    return { name: cs.animationName.split(',')[0].trim(), right: b.left + b.width / 2 > sc.left + sc.width / 2, origin: cs.transformOrigin.split(' ').map(parseFloat), h: c.offsetHeight }; });
  expect(r.right).toBe(true);   // c4-trust stands right of centre in the upright cut (cut.upright 64)
  expect(r.name).toBe('t-slide-r');
  expect(r.origin[1] / r.h).toBeCloseTo((172 - 80) / 172, 2);   // the scene's foot, not the picture's, 80% of the scene below it
  expect(errors).toEqual([]);
});


// Chapter 2 (MO-20): each side's picture, its key thing coming forward. The narration is held (hold()) and its lines are called by hand.
async function tri(page, id = 'c2-triangle', size = SIZES.desktop) {
  await page.setViewportSize(size);
  const errors = await openCourse(page, '');
  await page.locator('#gate-go').click();
  await page.locator('#home-t').waitFor();
  await hold(page);
  await page.evaluate(id => { delete __course.state.data.a[id]; }, id);
  await goTo(page, id);
  await page.locator('.t-tri').waitFor();
  return errors;
}
/* what moves on a side's picture, from the stylesheet: name:delay:duration (ms) for its push, its key thing, the shadow and the glow */
const spotMotion = sel => [...document.querySelectorAll(sel)].map(s => ['.t-spot__push', '.t-spot__lift', '.t-spot__shade', '.t-spot__glow'].map(q => { const cs = getComputedStyle(s.querySelector(q));
  return cs.animationName + ':' + Math.round(parseFloat(cs.animationDelay) * 1000) + ':' + Math.round(parseFloat(cs.animationDuration) * 1000); }).join(' '));
const running = () => document.querySelector('.t-tri').getAnimations({ subtree: true }).filter(a => a.playState === 'running').map(a => (a.animationName || a.transitionProperty) + '@' + (a.effect.target.className.baseVal || a.effect.target.className).toString().split(' ')[0]);

test('Chapter 2: a side\'s line opens its picture, which pushes in while its key thing alone lifts out and glows once; the triangle moves to its column first; all still within 5 s @MO-20 @MO-01', async ({ page }) => {
  const errors = await tri(page);
  expect(await page.evaluate(() => document.querySelector('.t-tri').classList.contains('is-hero'))).toBe(true);
  await line(page, 0);
  expect(await page.evaluate(`(${spotMotion})('.t-tri__slide')`), 'nothing plays on C2-01').toEqual(Array(3).fill('none:0:0 none:0:0 none:0:0 none:0:0'));
  await line(page, 1);
  const p = await page.evaluate(() => ({ play: [...document.querySelectorAll('.t-tri__slide')].map(s => s.classList.contains('is-play') ? 1 : 0).join(''),
    home: (cs => cs.animationName + ':' + Math.round(parseFloat(cs.animationDuration) * 1000))(getComputedStyle(document.querySelector('.t-tri__fig'))),
    bar: getComputedStyle(document.querySelector('.t-tri__bar--p')).transitionDelay.split(',')[0].trim(), tag: getComputedStyle(document.querySelector('.t-tri__tag--p')).transitionDelay.split(',')[0].trim() }));
  expect(p).toEqual({ play: '100', home: 't-tri-home:700', bar: '0.55s', tag: '0.7s' });   // the side waits for the triangle to reach its column
  expect(await page.evaluate(`(${spotMotion})('.t-tri__slide.is-play')`)).toEqual(['t-push:0:4500 t-spot-pop:250:2400 t-spot-shade:250:2400 t-spot-glow:2450:1300']);
  await line(page, 2);
  expect(await page.evaluate(() => [...document.querySelectorAll('.t-tri__slide')].map(s => s.classList.contains('is-play') ? 1 : 0).join('')), 'one key thing at a time').toBe('010');
  // waited for, not slept on: every animation of the line has ended (a slow runner draws late), and none was set to end after 5 s (below)
  await page.waitForFunction(() => document.querySelector('.t-tri').getAnimations({ subtree: true }).every(a => a.playState !== 'running'), null, { timeout: 15000 });
  expect(await page.evaluate(`(${running})()`), 'still once the motion of the line has ended').toEqual([]);
  // nothing lasts without end, and nothing ends later than 5 s after its line (read from what is left on the page: the fills of the last side)
  expect(await page.evaluate(() => document.querySelector('.t-tri').getAnimations({ subtree: true }).every(a => a.effect.getComputedTiming().iterations !== Infinity && a.effect.getComputedTiming().endTime <= 5000))).toBe(true);
  expect(errors).toEqual([]);
});

test('Chapter 2: Pause holds the key thing where it is, Play goes on; Replay plays the picture\'s motion again @MO-20 @AU-03 @AU-04', async ({ page }) => {
  const errors = await tri(page);
  await line(page, 0); await line(page, 1);
  await page.waitForTimeout(600);
  const lift = () => page.evaluate(() => { const a = document.querySelector('.t-tri__slide.is-play .t-spot__lift').getAnimations()[0]; return a ? [a.playState, Math.round(a.currentTime)] : ['none', 0]; });
  await page.evaluate(() => SF.motion.hold(true));
  await page.waitForFunction(() => { const a = document.querySelector('.t-tri__slide.is-play .t-spot__lift').getAnimations()[0]; return !a || a.playState === 'paused'; }, null, { timeout: 5000 });   // a pause takes effect on the next frame
  // WebKit reports 'paused' a frame before its clock stops, and on a loaded runner draws no frame for a while: read the held time once it
  // has stopped moving (two reads 100 ms apart agree, 3 s at most), then again 500 ms later
  const a = await page.evaluate(async () => { const an = document.querySelector('.t-tri__slide.is-play .t-spot__lift').getAnimations()[0], t0 = performance.now(); let last = an.currentTime;
    for (;;) { await new Promise(r => setTimeout(r, 100)); if (an.currentTime === last || performance.now() - t0 > 3000) return [an.playState, Math.round(an.currentTime)]; last = an.currentTime; } });
  await page.waitForTimeout(500); const b = await lift();
  expect(a[0]).toBe('paused'); expect(b).toEqual(a);
  await page.evaluate(() => SF.motion.hold(false));
  await page.waitForFunction(() => { const a = document.querySelector('.t-tri__slide.is-play .t-spot__lift').getAnimations()[0]; return a && a.playState === 'running'; }, null, { timeout: 5000 });
  expect((await lift())[0]).toBe('running');
  await page.evaluate(() => document.querySelector('.t-tri').getAnimations({ subtree: true }).forEach(x => { try { x.finish(); } catch (e) { /* never ends */ } }));
  const again = await page.evaluate(() => { SF.motion.again(); return ['.t-spot__push', '.t-spot__lift', '.t-spot__glow'].map(q => { const x = document.querySelector('.t-tri__slide.is-play ' + q).getAnimations()[0]; return x ? x.animationName + ':' + (x.playState === 'running' && x.currentTime < 300) : 'none'; }); });
  expect(again).toEqual(['t-push:true', 't-spot-pop:true', 't-spot-glow:true']);
  expect(errors).toEqual([]);
});

test('Chapter 2: the payoff lifts the open drawer away once, from its words, and Replay does not play it again; on a later visit it is simply gone @MO-20 @CB-10 @CB-14', async ({ page }) => {
  const errors = await tri(page, 'c2-ask');
  await askNow(page);
  await page.locator('.t-tri__opt[data-side="p"]').click();
  const at = await page.evaluate(() => { const s = COURSE.screens.find(x => x.id === 'c2-ask'); return SF.words.startOf(s.payoff.from, s.why.text); });
  await line(page, 1); await prog(page, 1, at - 0.05);
  expect(await page.evaluate(() => document.querySelector('.t-tri__opt[data-side="o"] .t-spot').className)).not.toMatch(/is-take|is-gone/);
  await prog(page, 1, at);
  expect(await page.evaluate(() => { const l = document.querySelector('.t-tri__opt[data-side="o"] .t-spot__lift'), cs = getComputedStyle(l); return [l.closest('.t-spot').classList.contains('is-take'), cs.animationName, Math.round(parseFloat(cs.animationDuration) * 1000)].join(); })).toBe('true,t-spot-take,1400');
  // Replay after the answer does not play the lifting again (the payoff stays done, CB-10)
  await page.evaluate(() => document.querySelector('.t-tri__opt[data-side="o"] .t-spot__lift').getAnimations().forEach(a => a.finish()));
  expect(await page.evaluate(() => { SF.motion.again(); return document.querySelector('.t-tri__opt[data-side="o"] .t-spot__lift').getAnimations().map(a => a.playState).join(); }), 'Replay played the payoff again').toBe('finished');
  await askNow(page);
  await page.evaluate(() => __course.engine.go(__course.engine.current));
  await page.locator('.t-tri').waitFor();
  expect(await page.evaluate(() => { const l = document.querySelector('.t-tri__opt[data-side="o"] .t-spot__lift'); return [l.closest('.t-spot').classList.contains('is-gone'), getComputedStyle(l).animationName, getComputedStyle(l).opacity].join(); })).toBe('true,none,0');
  expect(errors).toEqual([]);
});

test('reduced motion and the fast mode: Chapter 2 as built @MO-20 @MO-02', async ({ browser }) => {
  let n = 0;
  for (const [query, reducedMotion] of [['', 'reduce'], ['fast=1', 'no-preference']]) {
    const context = await browser.newContext({ viewport: SIZES.desktop, reducedMotion });
    const page = await context.newPage();
    const errors = await openCourse(page, query);
    await page.locator('#gate-go').click();
    await page.locator('#home-t').waitFor();
    await hold(page);
    await goTo(page, 'c2-triangle');
    await page.locator('.t-tri').waitFor();
    for (const i of [0, 1, 2, 3, 4]) {
      await line(page, i); await prog(page, i, 0.9);
      expect(await page.evaluate(() => document.querySelector('.t-tri').getAnimations({ subtree: true }).map(a => a.animationName || a.transitionProperty)), (query || 'reduce') + ' c2-triangle, line ' + i).toEqual([]); n++;
    }
    expect(errors).toEqual([]);
    await context.close();
  }
  expect(n).toBe(10);
});

// A clip of the whole picture (MO-13) at its edges: one that never shows a frame, and a Pause pressed before its first frame.
async function clipScreen(page, id) {
  const errors = await openCourse(page, '');
  await page.locator('#gate-go').click();
  await page.locator('#home-t').waitFor();
  await hold(page);
  await goTo(page, id);
  return errors;
}
const STILL = { 'c6-bridge': '.sf-scene__bg', 'c7-intro': '.t-intro__pic > img' };
for (const id of Object.keys(STILL)) {
  test(`${id}: a clip that never shows a frame goes, and the still stays at rest: the picture does not start its push late @MO-13 @MO-01 @MO-08`, async ({ page }) => {
    /* every browser is given the WebM (Playwright's WebKit on Windows plays none: it fails to load), and the clip is never played, so it
       has no frame: it goes by its 1 s, or by its error, whichever comes first */
    await page.addInitScript(() => {
      const P = HTMLMediaElement.prototype, can = P.canPlayType, play = P.play;
      P.canPlayType = function (t) { return /^video\/webm/.test(t) ? 'probably' : can.call(this, t); };
      P.play = function () { return this.classList && this.classList.contains('t-patch') ? Promise.resolve() : play.call(this); };
    });
    const errors = await clipScreen(page, id), sel = STILL[id];
    await page.locator('#main video.t-patch').waitFor({ state: 'attached' });
    await page.locator('#main video.t-patch').waitFor({ state: 'detached', timeout: 4000 });
    /* the moment it went and a second later: no push on the still (its fade-in, on the opening, is not a push), and it is at rest */
    for (const after of [0, 1000]) {
      await page.waitForTimeout(after);
      const r = await page.evaluate(sel => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => { const img = document.querySelector(sel);
        done({ pushes: img.getAnimations().filter(a => a.animationName === 't-push').map(a => a.playState), scale: getComputedStyle(img).scale, mark: img.parentNode.classList.contains('has-clip') }); }))), sel);
      expect(r, `${after} ms after the clip went`).toEqual({ pushes: [], scale: 'none', mark: true });
    }
    expect(await page.locator(sel).evaluate(i => getComputedStyle(i).opacity)).toBe('1');
    expect(errors.filter(e => !/^Failed to load resource\b.*\b(br01-talk|bg08-wake)\.webm\b/.test(e))).toEqual([]);   // only the clip's own file failing to load, where a browser reports it (Playwright's WebKit on Windows plays no WebM)
  });
}

test('c6-bridge: Pause pressed before the clip\'s first frame keeps it, and Play goes on with it @MO-13 @AU-03 @AU-27', async ({ page, browserName }) => {
  /* the screen is held in the window between the clip's first "playing" and its frame on the screen, where it is not yet seen: as its first
     frame is decoded, before patch() shows it (a browser with requestVideoFrameCallback), or else at its first "playing", before the
     listeners of patch() (a capture on the document comes first) */
  await page.addInitScript(() => {
    const isClip = v => v.classList && v.classList.contains('t-patch'), pause = () => { if (!window.__heldAt) { window.__heldAt = performance.now(); SF.motion.hold(true); } };
    const P = window.HTMLVideoElement && HTMLVideoElement.prototype, rvfc = P && P.requestVideoFrameCallback;
    if (rvfc) P.requestVideoFrameCallback = function (cb) { return rvfc.call(this, isClip(this) ? (...a) => { pause(); cb(...a); } : cb); };
    else document.addEventListener('playing', e => { if (isClip(e.target)) pause(); }, true);
  });
  const errors = await clipScreen(page, 'c6-bridge');
  const first = await page.waitForFunction(() => { const v = document.querySelector('#main video.t-patch'); return !v ? 'gone' : window.__heldAt ? 'held' : null; }, null, { timeout: 5000 }).then(h => h.jsonValue(), () => 'none');
  if (first !== 'held') {   // a browser that plays neither the WebM nor the MP4 (Playwright's WebKit on Windows), or a loaded WebKit that gave no frame in 1 s
    expect(browserName, 'only WebKit has been seen to play no clip, or none in time').toBe('webkit');
    test.skip(true, 'this browser played no clip'); return;
  }
  /* held for twice the 1 s: the clip stays, unseen, paused */
  await page.waitForTimeout(2000);
  const held = await page.evaluate(() => { const v = document.querySelector('#main video.t-patch'); return v && { on: v.classList.contains('is-on'), paused: v.paused, held: SF.motion.held }; });
  expect(held, 'the clip was removed while the screen was held').toEqual({ on: false, paused: true, held: true });
  /* Play: it is seen, and plays on */
  await page.evaluate(() => SF.motion.hold(false));
  const on = await page.waitForFunction(() => { const v = document.querySelector('#main video.t-patch'); return !v ? 'gone' : v.classList.contains('is-on') ? 'on' : null; }, null, { timeout: 4000 }).then(h => h.jsonValue(), () => 'never');
  if (on === 'gone' && browserName === 'webkit') { test.skip(true, 'a loaded WebKit gave no frame within 1 s of Play'); return; }
  expect(on, 'after Play the clip is seen').toBe('on');
  const t0 = await page.evaluate(() => document.querySelector('#main video.t-patch').currentTime);
  await page.waitForTimeout(1200);
  const r = await page.evaluate(() => { const v = document.querySelector('#main video.t-patch'); return v && { t: v.currentTime, seen: getComputedStyle(v).opacity, pushes: document.querySelector('.sf-scene__bg').getAnimations().filter(a => a instanceof CSSAnimation).length }; });
  expect(r, 'the clip is still there over 1 s after Play').not.toBeNull();
  expect(r.t).toBeGreaterThan(t0); expect(r.seen).toBe('1'); expect(r.pushes).toBe(0);
  expect(errors).toEqual([]);
});

/* Next lit (MO-22): on a first visit, once Next is the way on, its ring blinks in (two pulses, 2.8 s, outside #main so Pause does not hold
   them) and then stays, still, until the learner goes on; the footer says "Select Next to continue." with "You can continue." (SH-04). After
   Check answer too (quietly: the question's own status), and on an opening once it is still (the template's settle). Not on a later visit.
   With reduced motion the ring is there at once, still. The narration is held; its end is called as it would be. */
test('Next is lit on a first visit when it is the way on: it blinks in and stays, with "Select Next to continue."; after Check answer and on an opening too; not on a later visit; still with reduced motion; on a phone the words are not drawn @MO-22 @SH-04 @MO-01 @LY-16', async ({ page, browser }) => {
  const held = p => p.evaluate(() => { const A = __course.audio; if (!A.__play) A.__play = A.play; A.play = function (lines, o) { window.__n = { lines, o }; }; });
  const ended = p => p.evaluate(() => { const cb = __n && __n.o.onEnd; if (__n) __n.o.onEnd = null; if (cb) cb(); });
  const lit = p => p.evaluate(() => { const b = document.querySelector('#ftr [data-act="next"]'), r = getComputedStyle(b, '::after');
    const a = document.getAnimations().find(x => x.animationName === 't-glow-twice' && x.effect.target === b);
    return { lit: b.classList.contains('is-lit'), ring: r.content !== 'none' && r.content !== 'normal' && r.borderTopStyle === 'solid', blinking: !!a && a.playState === 'running', ms: a ? Math.round(a.effect.getTiming().duration) : 0,
      open: b.getAttribute('aria-disabled') !== 'true', status: (document.getElementById('ftr-status') || {}).textContent || '' }; });
  const said = p => p.waitForFunction(() => /You can continue\./.test((document.getElementById('live') || {}).textContent || ''), null, { timeout: 3000 }).then(() => true, () => false);
  const READY = 'Select Next to continue.';
  let cases = 0;
  await page.setViewportSize(SIZES.desktop);
  const errors = await openCourse(page, ''); await page.locator('#gate-go').click();
  /* the first visit: the narration ends, Next opens and blinks in; Pause does not hold it; the blink ends and the ring stays, at full strength */
  await held(page); await goTo(page, 'c4-meet');
  expect((await lit(page)).lit, 'not lit while it is locked').toBe(false);
  await ended(page);
  expect(await lit(page), 'first visit').toEqual({ lit: true, ring: true, blinking: true, ms: 2800, open: true, status: READY });
  expect(await said(page), 'announced with it').toBe(true);
  expect(await page.evaluate(() => { const b = document.querySelector('#ftr [data-act="next"]'), a = document.getAnimations().find(x => x.animationName === 't-glow-twice' && x.effect.target === b);
    return String(a.effect.getKeyframes().slice(-1)[0].opacity); }), 'the blink ends at full strength, where the still ring takes over').toBe('1');
  await page.evaluate(() => SF.motion.hold(true));
  expect((await lit(page)).blinking, 'Pause does not hold it').toBe(true);
  await page.evaluate(() => SF.motion.hold(false));
  expect(await motionEnds(page, '#ftr [data-act="next"]'), 'the blink ends').toBe(true);
  expect(await lit(page), 'and the ring stays').toMatchObject({ lit: true, ring: true, blinking: false, status: READY });
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('#ftr [data-act="next"]'), '::after').opacity), 'at full strength').toBe('1'); cases++;
  /* a screen's own task done (c2-ask: the answer's feedback ends, ctx.done(false)): Next is lit, though focus is already on it */
  await held(page); await page.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c2-ask'); __course.state.data.m = i; delete __course.state.data.a['c2-ask']; __course.engine.go(i); }); await ended(page);   // a first visit (c4-meet, later, was reached above): the question ends, the answers open
  await page.waitForFunction(() => document.querySelector('.t-tri__opt') && getComputedStyle(document.querySelector('.t-tri__opt')).visibility === 'visible', null, { timeout: 3000 });
  await page.waitForTimeout(500);   // the double-click guard after the screen opened (400 ms, engine.js `moved`) has passed
  await page.locator('.t-tri__opt').first().focus(); await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__n && __n.o.onEnd, null, { timeout: 3000 }); await ended(page);   // the feedback ends
  expect(await lit(page), 'a task done').toEqual({ lit: true, ring: true, blinking: true, ms: 2800, open: true, status: READY }); cases++;
  /* a later visit: Next is open from the start and never lit */
  await held(page); await page.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c4-meet'); __course.state.data.m = Math.max(__course.state.data.m, i + 1); __course.engine.go(i); });
  await ended(page); await page.waitForTimeout(300);
  expect(await lit(page), 'a later visit').toEqual({ lit: false, ring: false, blinking: false, ms: 0, open: true, status: '' }); cases++;
  /* a quiz answer checked (a first visit): Next is lit quietly, the status is the question's own */
  await goTo(page, 'a-q1'); await page.locator('.t-opt').first().click(); await page.locator('#ftr [data-act="next"]').click(); await page.waitForTimeout(300);
  const q = await lit(page);
  expect(q, 'after Check answer').toMatchObject({ lit: true, ring: true, blinking: true, open: true });
  expect(q.status, 'the question\'s own status').not.toBe(READY); cases++;
  /* an opening (open from the start): lit once it is still (intro's settle, 3.2 s), not before; a later visit to it: never */
  await page.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c5-intro'); __course.state.data.m = i; __course.engine.go(i); }); await page.waitForTimeout(1500);   // a first visit (the quiz, later, was reached above)
  expect((await lit(page)).lit, 'an opening, while it moves').toBe(false);
  await page.waitForFunction(() => document.querySelector('#ftr [data-act="next"]').classList.contains('is-lit'), null, { timeout: 4000 });
  expect(await lit(page), 'an opening, once still').toMatchObject({ lit: true, ring: true, open: true, status: 'Select Next to begin.' });
  await page.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c5-intro'); __course.state.data.m = Math.max(__course.state.data.m, i + 1); __course.engine.go(i); });
  await page.waitForTimeout(4000);
  expect((await lit(page)).lit, 'an opening on a later visit').toBe(false); cases++;
  expect(errors).toEqual([]);
  /* reduced motion: announced, said in the footer, the ring at once and still */
  const ctx = await browser.newContext({ viewport: SIZES.desktop, reducedMotion: 'reduce' }), p2 = await ctx.newPage();
  const e2 = await openCourse(p2, ''); await p2.locator('#gate-go').click();
  await held(p2); await goTo(p2, 'c4-meet'); await ended(p2);
  expect(await lit(p2), 'reduced motion').toEqual({ lit: true, ring: true, blinking: false, ms: 0, open: true, status: READY });
  expect(await said(p2), 'still announced').toBe(true); cases++;
  await goTo(p2, 'c6-intro'); await p2.waitForTimeout(200);
  expect((await lit(p2)).lit, 'an opening with reduced motion: at once').toBe(true); cases++;
  expect(e2).toEqual([]); await ctx.close();
  /* a phone: the words are Next's description but not drawn, so the footer goes back to its one row as the status line goes (LY-16) */
  const ctx3 = await browser.newContext({ viewport: SIZES.phone, isMobile: true, hasTouch: true }), p3 = await ctx3.newPage();
  const e3 = await openCourse(p3, ''); await p3.locator('#gate-go').click();
  await held(p3); await goTo(p3, 'c4-meet');
  const tall = await p3.evaluate(() => Math.round(document.getElementById('ftr').getBoundingClientRect().height));
  await ended(p3); await p3.waitForTimeout(500);
  const ph = await p3.evaluate(() => { const s = document.getElementById('ftr-status'); return { lit: document.querySelector('#ftr [data-act="next"]').classList.contains('is-lit'), words: s.textContent, drawn: getComputedStyle(s).display !== 'none', h: Math.round(document.getElementById('ftr').getBoundingClientRect().height) }; });
  expect(ph, 'a phone').toMatchObject({ lit: true, words: READY, drawn: false });
  expect(ph.h, 'the footer one row again').toBeLessThan(tall - 15); cases++;
  expect(e3).toEqual([]); await ctx3.close();
  expect(cases).toBe(8);
});
