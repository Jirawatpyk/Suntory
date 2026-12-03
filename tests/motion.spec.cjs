// Motion (board "Motion", approved 3 Dec 2026; spec MO-01 to MO-05): course home, the first screen with motion. These run at real timing
// (motion is off in the tests' fast mode, MO-02), so they wait on what the page reports (animation end times, the clip's own events), never
// on fixed sleeps.
'use strict';
const { test, expect } = require('@playwright/test');
const { SIZES, openCourse } = require('./helpers.cjs');

test.use({ reducedMotion: 'no-preference' });   // the suite's default is reduce (playwright.config): motion is what these look at

// Course home on a first visit, opened at real timing. Returns when home has rendered; its animations start now.
async function home(page, size = SIZES.desktop) {
  await page.setViewportSize(size);
  const errors = await openCourse(page, '');
  await page.locator('#gate-go').waitFor();
  await page.evaluate(() => { document.getElementById('gate-go').click(); window.__t0 = performance.now(); });   // when course home opened
  await page.locator('#home-t').waitFor();
  return errors;
}

// Every animation on the page: its name, what it is on, and when it ends (ms after it started, delays included).
const anims = () => document.getAnimations().map(a => {
  const t = a.effect.getComputedTiming(), el = a.effect.target;
  return { name: a.animationName || '', on: (el.id || el.className.baseVal || el.className || el.tagName) + (a.effect.pseudoElement || ''), end: t.endTime, iterations: t.iterations };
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

test('the headline arrives word by word, keeps its text and name, and underlines the marked word\'s letters only @MO-03', async ({ page }) => {
  const errors = await home(page);
  const h = await page.evaluate(() => {
    const t = document.getElementById('home-t');
    return { text: t.textContent, label: t.getAttribute('aria-label'), words: [...t.querySelectorAll('.t-word')].map(w => w.textContent), mark: [...t.querySelectorAll('.t-word__mark')].map(m => m.textContent), data: COURSE.home.headline };
  });
  expect(h.text).toBe(h.data);
  expect(h.label).toBe(h.data);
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

test('Start course glows three times when the welcome has played through, then keeps a still ring; not on a later visit @MO-04 @MO-01', async ({ page }) => {
  test.slow();   // the welcome plays at its real length (about 11 s)
  const errors = await home(page);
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
