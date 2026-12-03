// Motion (board "Motion", approved 3 Dec 2026; spec MO-01 to MO-05): course home, the first screen with motion. These run at real timing
// (motion is off in the tests' fast mode, MO-02), so they wait on what the page reports (animation end times, the clip's own events), never
// on fixed sleeps.
'use strict';
const { test, expect } = require('@playwright/test');
const { SIZES, openCourse, goTo } = require('./helpers.cjs');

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

// A chapter opening at real timing: its animations start when the screen opens (MO-08).
async function opening(page, id, size) {
  await page.setViewportSize(size);
  const errors = await openCourse(page, '');
  await page.locator('#gate-go').click();
  await page.locator('#main h1').waitFor();   // course home, or on a later pass the screen the last one left (a reload resumes)
  await goTo(page, id);
  await page.locator('#ci-t').waitFor();
  return errors;
}

for (const [name, size] of Object.entries(SIZES)) {
  test(`chapter openings at ${name}: words in place by 1.5 s, everything still by 5 s, nothing widens the page @MO-08 @MO-01`, async ({ page }) => {
    let seen = 0;
    for (const [id, kind] of [['c1-intro', 'picture'], ['c4-intro', 'character'], ['c5-intro', 'plain']]) {
      const errors = await opening(page, id, size);
      const list = await page.evaluate(`(${anims})()`);
      const wide = await page.evaluate(() => new Promise(done => {
        const t0 = performance.now(); let most = 0;
        (function frame() { most = Math.max(most, document.documentElement.scrollWidth - document.documentElement.clientWidth); if (performance.now() - t0 < 1600) requestAnimationFrame(frame); else done(most); })();
      }));
      const long = ['t-push', 't-band', 't-breath', 't-drift-s'];   // the light's one pass ends at 1.9 s; the rest are the slow ones
      expect(wide, id).toBe(0);
      expect(list.every(a => Number.isFinite(a.end) && a.end <= 5000), id + JSON.stringify(list)).toBe(true);
      expect(list.filter(a => !long.includes(a.name)).every(a => a.end <= 1500), id + JSON.stringify(list)).toBe(true);
      expect(list.filter(a => a.name === 't-word').length, id).toBe(await page.evaluate(() => document.getElementById('ci-t').textContent.trim().split(/\s+/).length));
      expect(list.filter(a => a.name === 't-breath').map(a => a.iterations), id).toEqual(kind === 'character' ? [1] : []);
      expect(list.filter(a => a.name === 't-push').length, id).toBe(kind === 'plain' ? 0 : 1);
      expect(list.filter(a => a.name === 't-band').length, id).toBe(kind === 'plain' ? 0 : 1);
      expect(list.filter(a => a.name === 't-drift-s').length, id).toBe(kind === 'plain' ? 2 : 0);
      expect(list.filter(a => a.name === 't-push').map(a => a.fill), id).toEqual(kind === 'plain' ? [] : ['both']);   // the picture stays at 103%: no jump back at 4.5 s
      // Stopped mid-way: the band of light shows on the picture (it is painted above it), and the wave at the far end of its drift still reaches both edges of the card.
      await page.evaluate(() => document.getAnimations().forEach(a => { a.pause(); a.currentTime = 1150; }));
      if (kind !== 'plain') {
        const card = page.locator('.t-intro'), lit = await card.screenshot();
        await page.addStyleTag({ content: '.t-intro__pic::before { visibility: hidden !important; }' });
        expect(lit.equals(await card.screenshot()), id + ': the band of light shows').toBe(false);
      } else {
        await page.evaluate(() => document.getAnimations().forEach(a => { a.currentTime = 2250; }));
        const ends = await page.evaluate(() => { const c = document.querySelector('.t-intro__text').getBoundingClientRect(); return [...document.querySelectorAll('.t-intro .sf-wave path')].map(p => { const r = p.getBoundingClientRect(); return [Math.round(r.left - c.left), Math.round(c.right - r.right)]; }); });
        expect(ends.length, id).toBe(2);
        expect(ends.every(([l, r]) => l <= 0 && r <= 0), id + JSON.stringify(ends)).toBe(true);
      }
      const h =await page.evaluate(id => ({ text: document.getElementById('ci-t').textContent, label: document.getElementById('ci-t').getAttribute('aria-label'), title: COURSE.chapters[+id.match(/^c(\d+)/)[1] - 1].title }), id);
      expect(h.text, id).toBe(h.title);
      expect(h.label, id).toBe(h.title);
      await expect(page.getByRole('heading', { level: 1, name: h.title, exact: true }), id).toBeVisible();
      expect(errors).toEqual([]);
      seen++;
    }
    expect(seen).toBe(3);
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

// The start gate (MO-09): the wave sways without end, and the header has a button that stops it.
const sway = () => [...document.querySelectorAll('#main > .sf-wave path')].map(p => p.getAnimations().map(a => {
  const t = a.effect.getComputedTiming();
  return { name: a.animationName, on: p.getAttribute('class'), duration: t.duration, delay: t.delay, iterations: t.iterations, state: a.playState };
})).flat();

for (const [name, size] of [...Object.entries(SIZES), ['wide', { width: 1920, height: 1080 }]]) {
  test(`start gate at ${name}: the wave sways without end, its ends never show; the pause button sits just before Help @MO-09 @MO-01`, async ({ page }) => {
    await page.setViewportSize(size);
    const errors = await openCourse(page, '');
    await page.locator('#gate-go').waitFor();
    expect(await page.evaluate(`(${sway})()`)).toEqual([
      { name: 't-sway', on: 'back', duration: 8000, delay: 0, iterations: Infinity, state: 'running' },
      { name: 't-sway', on: 'front', duration: 8000, delay: -2000, iterations: Infinity, state: 'running' }
    ]);
    // every other motion on the gate is a one-off that has ended within 5 s
    const others = (await page.evaluate(`(${anims})()`)).filter(a => a.name !== 't-sway');
    expect(others.every(a => Number.isFinite(a.end) && a.end <= 5000), JSON.stringify(others)).toBe(true);
    const r = await page.evaluate(() => {
      const hdr = [...document.querySelectorAll('#hdr button')].map(b => b.id || b.getAttribute('data-act'));
      const m = document.getElementById('main').getBoundingClientRect(), b = document.getElementById('gate-motion').getBoundingClientRect();
      const ends = t => [...document.querySelectorAll('#main > .sf-wave path')].map(p => {
        p.getAnimations().forEach(a => { a.pause(); a.currentTime = t; });
        const r = p.getBoundingClientRect(); return Math.min(Math.round(m.left - r.left), Math.round(r.right - m.right));
      });
      return { hdr, name: document.getElementById('gate-motion').getAttribute('aria-label'), size: [Math.round(b.width), Math.round(b.height)],
        ends: [0, 2000, 4000, 6000].map(ends).flat(), wide: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    expect(r.hdr.slice(-2)).toEqual(['gate-motion', 'help']);
    expect(r.name).toBe('Pause background motion');
    expect(r.size).toEqual([44, 44]);
    expect(Math.min(...r.ends), JSON.stringify(r.ends)).toBeGreaterThan(0);   // both layers reach past both sides of the screen through a round
    expect(r.wide).toBe(0);
    expect(errors).toEqual([]);
  });
}

test('start gate: the button pauses and plays the wave, keeps focus, and Escape hides its tip; Start ends the motion @MO-09 @CT-03', async ({ page }) => {
  await page.setViewportSize(SIZES.desktop);
  const errors = await openCourse(page, '');
  const btn = page.locator('#gate-motion');
  for (let i = 0; i < 6 && await page.evaluate(() => document.activeElement.id !== 'gate-motion'); i++) await page.keyboard.press('Shift+Tab');   // real keyboard focus, so it is :focus-visible in every engine
  expect(await page.evaluate(() => document.activeElement.id)).toBe('gate-motion');
  await page.keyboard.press('Escape');
  expect(await btn.evaluate(b => b.classList.contains('is-tip-off'))).toBe(true);
  await page.keyboard.press('Enter');
  const paused = await page.evaluate(() => ({ focus: document.activeElement.id, name: document.getElementById('gate-motion').getAttribute('aria-label'), icon: !!document.querySelector('#gate-motion svg polygon') }));   // the play icon is a triangle; the pause icon has none
  expect(paused.focus).toBe('gate-motion');
  expect(paused.name).toBe('Play background motion');
  expect(paused.icon).toBe(true);
  expect((await page.evaluate(`(${sway})()`)).map(a => a.state)).toEqual(['paused', 'paused']);
  await btn.click();
  expect(await btn.getAttribute('aria-label')).toBe('Pause background motion');
  expect((await page.evaluate(`(${sway})()`)).map(a => a.state)).toEqual(['running', 'running']);
  await page.locator('#gate-go').click();
  await page.locator('#home-t').waitFor();
  const home = await page.evaluate(() => ({ btn: !!document.getElementById('gate-motion'), endless: document.getAnimations().filter(a => a.effect.getComputedTiming().iterations === Infinity).length }));
  expect(home).toEqual({ btn: false, endless: 0 });
  expect(errors).toEqual([]);
});

test('"Welcome back" sways too, and a pause lasts only for that visit; "Your progress is saved" keeps its wave still @MO-09', async ({ page }) => {
  await page.setViewportSize(SIZES.phone);
  await page.addInitScript(() => { window.close = () => { window.__closeAsked = true; }; });   // Leave calls window.close(), which Firefox under automation obeys (helpers.cjs keepOpen)
  const errors = await openCourse(page, '');
  await page.locator('#gate-motion').click();   // paused on the first visit
  await page.locator('#gate-go').click();
  await page.locator('#home-t').waitFor();
  await goTo(page, 'c5-intro');
  await page.reload();
  await expect(page.locator('#gate-t')).toHaveText('Welcome back');
  expect((await page.evaluate(`(${sway})()`)).map(a => a.name + ' ' + a.state)).toEqual(['t-sway running', 't-sway running']);
  await expect(page.locator('#gate-motion')).toBeVisible();
  await expect(page.locator('#gate-motion')).toHaveAttribute('aria-label', 'Pause background motion');
  await page.locator('#gate-go').click();
  await page.locator('#hdr [data-act="chapters"]').click();
  await page.locator('#dlg-chapters').getByRole('button', { name: /Leave course/ }).click();
  await page.locator('#dlg-leave [data-go]').click();
  await page.locator('#bye-t').waitFor();
  expect(await page.evaluate(`(${sway})()`)).toEqual([]);
  expect(errors).toEqual([]);
});

test('reduced motion and the fast mode: the gate\'s wave is still and the pause button is not shown @MO-09 @MO-02', async ({ browser }) => {
  for (const [query, reducedMotion] of [['', 'reduce'], ['fast=1', 'no-preference']]) {
    const context = await browser.newContext({ viewport: SIZES.desktop, reducedMotion });
    const page = await context.newPage();
    const errors = await openCourse(page, query);
    await page.locator('#gate-go').waitFor();
    const r = await page.evaluate(() => ({ anims: document.getAnimations().length, shown: !!document.getElementById('gate-motion').offsetParent, tabs: [...document.querySelectorAll('#hdr button')].filter(b => b.offsetParent).length }));
    expect(r, query || 'reduce').toEqual({ anims: 0, shown: false, tabs: 1 });
    expect(errors).toEqual([]);
    await context.close();
  }
});

test('reduced motion switched on while the pause button has focus: focus moves to Help @MO-09', async ({ page }) => {
  await page.setViewportSize(SIZES.desktop);
  const errors = await openCourse(page, '');
  await page.locator('#gate-motion').focus();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('#gate-motion')).toBeHidden();
  expect(await page.evaluate(() => document.activeElement.getAttribute('data-act'))).toBe('help');
  expect(errors).toEqual([]);
});
