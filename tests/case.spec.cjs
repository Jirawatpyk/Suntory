// Chapter 6's case studies (case.js, the bridge on scene.js; spec CA-01 to CA-08, AU-28, SC-14; board "Chapter 6", approved 4 Dec 2026).
'use strict';
const { test, expect } = require('@playwright/test');
const { SIZES, openCourse, goTo, settle } = require('./helpers.cjs');

const DESKTOPS = { 'desktop 1280 x 720': { width: 1280, height: 720 }, 'short window 1280 x 620': { width: 1280, height: 620 }, 'laptop 1024 x 700': { width: 1024, height: 700 } };
async function open(page, size, query = 'fast=1') {
  await page.setViewportSize(size);
  const errors = await openCourse(page, query);
  await page.locator('#gate-go').click();
  await page.locator('#home-t').waitFor();
  return errors;
}
/* the narration held: SF.audio.play keeps its lines in window.__n, and line(i, f) calls the screen's own hooks as the narration would */
const hold = page => page.evaluate(() => { const A = __course.audio; if (!A.__play) A.__play = A.play; A.play = function (lines, o) { window.__n = { lines, o }; }; });
const line = (page, i, f) => page.evaluate(([i, f]) => { __n.o.onLine(__n.lines[i], i); if (f !== undefined) __n.o.onProgress(__n.lines[i], i, f); }, [i, f]);
const share = (page, id, k, phrase) => page.evaluate(([id, k, p]) => SF.words.startOf(p, COURSE.screens.find(s => s.id === id).vo[k].text), [id, k, phrase]);
/* what a learner sees of the card: each item shown or not */
const seen = page => page.evaluate(() => {
  const on = el => !!el && getComputedStyle(el).visibility === 'visible' && getComputedStyle(el).display !== 'none' && +getComputedStyle(el).opacity > 0.5;
  return { points: [...document.querySelectorAll('.t-case__pt')].map(on), figure: on(document.querySelector('.t-case__fig')), ask: on(document.querySelector('.t-case__ask')),
    answer: on(document.querySelector('.t-case__answer')), quote: on(document.querySelector('.t-case__quote')), ring: document.querySelector('.t-case').classList.contains('is-speaking') };
});
/* a two-line subtitle, as the longest cue of a case line shows it */
const longCue = page => page.evaluate(() => SF.chrome.subtitle({ id: 'C6-03', speaker: 'Narrator', text: 'At another company, a payroll administrator added employees who didn’t exist, and paid their salaries into his own accounts.' }));
/* the case line's phrases at which something arrives (the points and the figure), in order */
const phrases = (page, id) => page.evaluate(id => { const sc = COURSE.screens.find(s => s.id === id), t = sc.vo[sc.caseAt].text;
  return [...new Set(sc.points.map(p => p.at).concat(sc.figure.at).map(a => SF.words.startOf(a, t)))].sort((a, b) => a - b); }, id);
/* An arrival with motion on, seeked rather than watched (headless Firefox and WebKit give few frames): act() makes something arrive, then the
   card's transitions are held and set to 0, to 8% of the room's time and to their ends; y() is measured before and at each. act and y are
   function bodies run in the page. Returns { before, at0, mid, end, rooms } and leaves every transition finished. */
const seek = (page, act, y) => page.evaluate(([act, y]) => {
  const Y = new Function(y), before = Y(); new Function(act)();
  const all = document.querySelector('.t-case').getAnimations({ subtree: true }).filter(a => a instanceof CSSTransition);
  const rooms = all.filter(a => a.transitionProperty === 'grid-template-rows'), dur = rooms.length ? rooms[0].effect.getTiming().duration : 0;
  all.forEach(a => a.pause());
  const to = t => { all.forEach(a => { a.currentTime = t; }); return Y(); };
  const r = { before, at0: to(0), mid: to(0.08 * dur), rooms: rooms.length, dur };
  all.forEach(a => a.finish()); r.end = Y(); return r;
}, [act, y]);
/* CSS transitions on the card's rooms, slots and question now */
const roomTransitions = page => page.evaluate(() => [...document.querySelectorAll('.t-case__room, .t-case__slot, .t-case__ask, .t-case__pt, .t-case__fig')].reduce((n, e) => n + e.getAnimations().filter(a => a instanceof CSSTransition).length, 0));

test.describe('with motion off', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the chapter is an opening with the warehouse, the bridge and three case screens in order; the bridge names its three tellers, in order in the hidden description @CA-01 @SC-14', async ({ page }) => {
    const errors = await open(page, SIZES.desktop);
    const r = await page.evaluate(() => ({ ch: COURSE.screens.filter(s => s.chapter === 6).map(s => s.id + ':' + s.template), img: COURSE.chapters[5].img }));
    expect(r.ch).toEqual(['c6-intro:intro', 'c6-bridge:scene', 'c6-case-1:case', 'c6-case-2:case', 'c6-case-3:case']);
    expect(r.img).toBe('media/img/bg-warehouse.webp');
    await goTo(page, 'c6-bridge');
    const said = await page.locator('#main').evaluate(m => m.textContent);
    expect(said).toContain('On screen: Ryan, Payroll; Jamie, Procurement; Alex, Sales.');
    expect(errors).toEqual([]);
  });

  for (const [name, size] of Object.entries({ ...DESKTOPS, 'tablet 768 x 1024': SIZES.tablet })) {
    test(`at ${name}: the bridge's three name tags each sit apart, at least 16 px @SC-14`, async ({ page }) => {
      await open(page, size); await goTo(page, 'c6-bridge');
      const gaps = await page.evaluate(() => { const r = [...document.querySelectorAll('.sf-nametag')].filter(t => t.getClientRects().length).map(t => t.getBoundingClientRect()).sort((a, b) => a.left - b.left);
        return r.slice(1).map((b, k) => Math.max(b.left - r[k].right, b.top - r[k].bottom, r[k].top - b.bottom)); });
      expect(gaps).toHaveLength(2);
      for (const g of gaps) expect(g, name).toBeGreaterThanOrEqual(16);
    });
  }

  test('on a phone the three name tags sit in one row under the picture @SC-14', async ({ page }) => {
    await open(page, SIZES.phone); await goTo(page, 'c6-bridge');
    const r = await page.evaluate(() => { const pic = document.querySelector('.sf-scene').getBoundingClientRect(), t = [...document.querySelectorAll('.sf-nametag')].map(x => x.getBoundingClientRect());
      return { under: t.every(x => x.top >= pic.bottom), row: Math.max(...t.map(x => x.top)) - Math.min(...t.map(x => x.top)), inside: t.every(x => x.right <= innerWidth) }; });
    expect(r.under).toBe(true); expect(r.row).toBeLessThanOrEqual(1); expect(r.inside).toBe(true);
  });

  for (const [name, size] of Object.entries(DESKTOPS)) {
    test(`at ${name}: every case fits the window with a two-line subtitle, the picture left of the card, and the card does not scroll in itself @CA-02`, async ({ page }) => {
      const errors = await open(page, size);
      for (const id of ['c6-case-1', 'c6-case-2', 'c6-case-3']) {
        await goTo(page, id); await longCue(page);
        const r = await page.evaluate(() => { const pic = document.querySelector('.t-case__pic').getBoundingClientRect(), card = document.querySelector('.t-case__card');
          return { page: document.documentElement.scrollHeight - innerHeight, side: document.documentElement.scrollWidth - innerWidth, card: card.scrollHeight - card.clientHeight, left: pic.right <= card.getBoundingClientRect().left, w: card.getBoundingClientRect().width }; });
        expect(r.page, name + ' ' + id).toBeLessThanOrEqual(0);
        expect(r.side).toBeLessThanOrEqual(0);
        expect(r.card, name + ' ' + id).toBeLessThanOrEqual(0);
        expect(r.left).toBe(true);
        expect(r.w).toBeLessThanOrEqual(size.height < 700 ? 600 : 460);
      }
      expect(errors).toEqual([]);
    });
  }

  test('with a reader’s own text spacing (WCAG 1.4.12) the card grows and the page scrolls; the card never scrolls in itself @CA-02', async ({ page }) => {
    await open(page, DESKTOPS['short window 1280 x 620']); await goTo(page, 'c6-case-1');
    await page.addStyleTag({ content: '* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; } p { margin-bottom: 2em !important; }' });
    const r = await page.evaluate(() => { const c = document.querySelector('.t-case__card'); return { card: c.scrollHeight - c.clientHeight, lesson: document.querySelector('.t-case__answer').getBoundingClientRect().bottom <= c.getBoundingClientRect().bottom + 1 }; });
    expect(r.card).toBeLessThanOrEqual(0); expect(r.lesson).toBe(true);
  });

  test('on a tablet the picture is a 21:9 band over the card; on a phone the teller sits under the band @CA-02', async ({ page }) => {
    await open(page, SIZES.tablet); await goTo(page, 'c6-case-1');
    const t = await page.evaluate(() => { const pic = document.querySelector('.t-case__pic').getBoundingClientRect(), card = document.querySelector('.t-case__card').getBoundingClientRect(); return { ratio: pic.width / pic.height, above: pic.bottom <= card.top }; });
    expect(t.ratio).toBeCloseTo(21 / 9, 1); expect(t.above).toBe(true);
    await page.setViewportSize(SIZES.phone);
    const p = await page.evaluate(() => { const plate = document.querySelector('.t-case__plate').getBoundingClientRect(), lead = document.querySelector('.t-case__lead').getBoundingClientRect(); return { under: lead.top >= plate.bottom, side: document.documentElement.scrollWidth - innerWidth }; });
    expect(p.under).toBe(true); expect(p.side).toBeLessThanOrEqual(0);
  });

  test('what appears follows the lines: the question first, each point at its phrase, then the figure, and the lesson in the question\'s place, with its principle; a screen seen before shows everything @CA-03 @CA-05', async ({ page }) => {
    await open(page, SIZES.desktop); await hold(page); await goTo(page, 'c6-case-1');
    await line(page, 0, 0.5);
    let s = await seen(page);
    expect(s).toMatchObject({ points: [false, false, false], figure: false, ask: true, answer: false, ring: true });
    expect(await page.locator('.t-case__points').evaluate(u => getComputedStyle(u).visibility)).toBe('hidden');   // no empty list is read before the case is told
    await line(page, 1, 0);
    expect(await page.locator('.t-case__points').evaluate(u => getComputedStyle(u).visibility)).toBe('hidden');   // nor once the case line has begun, before its first point (CA-02; a11y review, 6 Dec 2026)
    const second = await share(page, 'c6-case-1', 1, 'paid their salaries');
    await line(page, 1, second + 0.01);
    s = await seen(page);
    expect(s).toMatchObject({ points: [true, true, false], figure: false, ask: true, answer: false, ring: false });
    await line(page, 1, 1);
    expect(await seen(page)).toMatchObject({ points: [true, true, true], figure: true, ask: true, answer: false });
    await line(page, 2, 0);
    expect(await seen(page)).toMatchObject({ ask: false, answer: true });
    expect(await page.locator('.t-case__principle').innerText()).toBe('Principle: Keep incompatible duties separate');
    await goTo(page, 'c6-case-2'); await goTo(page, 'c6-case-1');   // seen: everything at once, nobody ringed
    expect(await seen(page)).toMatchObject({ points: [true, true, true], figure: true, ask: false, answer: true, ring: false });
  });

  test('Case 3\'s lesson arrives with its own sentence, not at the start of C6-09; it names both principles @CA-03', async ({ page }) => {
    await open(page, SIZES.desktop); await hold(page); await goTo(page, 'c6-case-3');
    const from = await share(page, 'c6-case-3', 2, 'Check the supporting evidence');
    await line(page, 2, from - 0.05);
    expect(await seen(page)).toMatchObject({ ask: true, answer: false });
    await line(page, 2, from + 0.01);
    expect(await seen(page)).toMatchObject({ ask: false, answer: true });
    expect(await page.locator('.t-case__principle').innerText()).toBe('Principle: Maintain accurate records; Exercise independent judgement');
  });

  test('the card is the screen\'s one h1, the picture one image named by its alt, the teller and every arrived item text in reading order @CA-06', async ({ page }) => {
    await open(page, SIZES.desktop); await goTo(page, 'c6-case-2');
    const r = await page.evaluate(() => ({ h1: [...document.querySelectorAll('h1')].map(h => h.textContent), img: document.querySelector('.t-case__plate').getAttribute('role') + ':' + document.querySelector('.t-case__plate').getAttribute('aria-label'),
      inside: [...document.querySelectorAll('.t-case__plate img')].every(i => i.getAttribute('alt') === ''), face: document.querySelector('.t-case__face').getAttribute('alt'), told: document.querySelector('.t-case__told').textContent }));
    expect(r.h1).toEqual(['Kickbacks from one supplier']);
    expect(r.img).toMatch(/^img:At another company, two arms reach across a table/);
    expect(r.inside).toBe(true); expect(r.face).toBe('');
    expect(r.told).toBe('Told by Jamie, Procurement');
    const tree = await page.locator('#main').ariaSnapshot();
    expect(tree.indexOf('Told by')).toBeLessThan(tree.indexOf('Kickbacks from one supplier'));
    expect(tree).toContain('In procurement, the risk is a supplier who always wins.');
  });

  test('Jamie\'s line has no voice: it asks for no sound file and leaves the desktop subtitle empty, while her bubble shows and her face is ringed; on a phone it is in the subtitle place with her name @CA-05 @AU-28', async ({ page }) => {
    await open(page, SIZES.desktop, '');   // real timing: the line plays
    await page.evaluate(() => { window.COURSE_AUDIO = [undefined, 'undefined']; window.__srcs = []; const A = window.Audio; window.Audio = function () { const a = new A(); Object.defineProperty(a, 'src', { set(v) { window.__srcs.push(v); }, get() { return ''; } }); return a; }; });
    await goTo(page, 'c6-case-2');
    await page.waitForTimeout(400);
    const d = await page.evaluate(() => ({ bar: (document.querySelector('.sf-subtitle') || {}).innerText || '', srcs: window.__srcs.length, playing: SF.audio.playing }));
    expect(d.playing).toBe(true); expect(d.bar.trim()).toBe(''); expect(d.srcs).toBe(0);
    expect(await page.locator('#live').textContent()).toBe('Jamie: In procurement, the risk is a supplier who always wins.');   // read out once: no subtitle carries it here
    expect(await seen(page)).toMatchObject({ quote: true, ring: true });
    const w = await page.locator('.t-case__quote').evaluate(q => q.getBoundingClientRect().width);
    expect(w).toBeLessThanOrEqual(260);
    await page.setViewportSize(SIZES.phone); await page.evaluate(() => __course.audio.replay()); await page.waitForTimeout(400);
    const p = await page.evaluate(() => (document.querySelector('.sf-subtitle') || {}).innerText || '');
    expect(p).toContain('Jamie'); expect(p).toContain('In procurement, the risk is a supplier who always wins.');
    expect(await page.locator('.t-case__quote').evaluate(q => q.getBoundingClientRect().width)).toBeLessThanOrEqual(1);   // kept for screen readers only
  });

  test('on a phone with Subtitles off, Jamie\'s line shows beside her face; with them on it is kept for screen readers only @CA-05 @AU-28', async ({ page }) => {
    await open(page, SIZES.phone); await hold(page); await goTo(page, 'c6-case-2'); await line(page, 0, 0);
    const q = () => page.locator('.t-case__quote').evaluate(e => ({ w: Math.round(e.getBoundingClientRect().width), read: e.textContent.trim() }));
    let r = await q(); expect(r.w).toBeLessThanOrEqual(1); expect(r.read).toContain('a supplier who always wins');
    await page.locator('[data-act="subs"]').click();   // Subtitles off
    r = await q(); expect(r.w).toBeGreaterThan(100);
  });

  test('Replay takes the card back to the question, and the items arrive again with their words @CA-03', async ({ page }) => {
    await open(page, SIZES.desktop); await hold(page); await goTo(page, 'c6-case-1');
    await line(page, 0, 1); await line(page, 1, 1); await line(page, 2, 1);
    expect(await seen(page)).toMatchObject({ points: [true, true, true], figure: true, ask: false, answer: true });
    await line(page, 0, 0);   // Replay: the first line again
    expect(await seen(page)).toMatchObject({ points: [false, false, false], figure: false, ask: true, answer: false, ring: true });
    await line(page, 1, 1);
    expect(await seen(page)).toMatchObject({ points: [true, true, true], figure: true, ask: true });
  });

  test('with reduced motion nothing on the card eases: on a phone each item takes its room at once, and the question goes at once @CA-03 @MO-02', async ({ page }) => {
    await open(page, SIZES.phone, ''); await hold(page); await goTo(page, 'c6-case-1');   // real timing, reduced motion: no sf-motion
    expect(await page.evaluate(() => document.documentElement.classList.contains('sf-motion'))).toBe(false);
    await line(page, 0, 0.5); await line(page, 1, 1);
    expect(await roomTransitions(page)).toBe(0);
    expect(await seen(page)).toMatchObject({ points: [true, true, true], figure: true, ask: true, answer: false });
    await line(page, 2, 0);
    expect(await roomTransitions(page)).toBe(0);
    expect(await seen(page)).toMatchObject({ ask: false, answer: true });
  });
});

test.describe('with motion on', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('only Case 3 counts up: from 0 to the figure at its phrase, its digits hidden from screen readers, held by Pause; the others appear at once @CA-04', async ({ page }) => {
    await open(page, SIZES.desktop, ''); await hold(page);
    await goTo(page, 'c6-case-1');
    expect(await page.locator('.t-countup').count()).toBe(0);
    await goTo(page, 'c6-case-3'); await page.waitForTimeout(300);
    const at = await share(page, 'c6-case-3', 1, 'It added up');
    const r0 = await page.evaluate(([f]) => { __n.o.onProgress(__n.lines[1], 1, f); const c = document.querySelector('.t-countup'); return { text: c.textContent, hidden: c.getAttribute('aria-hidden'), said: c.nextElementSibling.textContent }; }, [at + 0.01]);
    expect(r0.hidden).toBe('true'); expect(r0.said).toBe('S$ 6,000');
    expect(r0.text).not.toBe('S$ 6,000');
    /* the figure's text follows its clock one frame behind: once Pause has stopped the clock, give it two frames to show where it stopped */
    await page.evaluate(() => new Promise(done => { SF.motion.hold(true); requestAnimationFrame(() => requestAnimationFrame(done)); }));
    const held = await page.locator('.t-countup').textContent(); await page.waitForTimeout(700);
    expect(await page.locator('.t-countup').textContent()).toBe(held);
    await page.evaluate(() => { SF.motion.hold(false); });
    await expect(page.locator('.t-countup')).toHaveText('S$ 6,000', { timeout: 4000 });
    await page.evaluate(() => { __course.state.data.m = COURSE.screens.findIndex(s => s.id === 'c6-case-3') + 1; });   // the screen done, as a learner who went on
    await goTo(page, 'c6-case-2'); await goTo(page, 'c6-case-3');   // seen before: the figure as it is, at once
    expect(await page.evaluate(() => (document.querySelector('#main .t-countup') || document.querySelector('#main .t-case__fig strong')).textContent)).toBe('S$ 6,000');   // at once: no count
  });

  test('the bridge: the three talk once, a clip of the whole picture laid on it, then it holds its last frame, at its own speed, with no push-in; or the still stays @CA-01 @MO-13', async ({ page, browserName }) => {
    await open(page, SIZES.desktop, '');
    await goTo(page, 'c6-bridge');
    const plays = await page.evaluate(() => new Promise(done => {
      const v = document.querySelector('video.t-patch'); if (!v) return done(false);
      if (v.readyState >= 2) return done(true);
      v.addEventListener('loadeddata', () => done(true)); v.addEventListener('error', () => done(false)); setTimeout(() => done(v.readyState >= 2), 4000);
    }));
    if (!plays) {   // a browser that plays neither the WebM nor the MP4 (Playwright's WebKit on Windows): the still is all there is
      expect(await page.locator('.sf-scene__bg').evaluate(i => getComputedStyle(i).opacity)).toBe('1');
      test.skip(true, 'this browser plays no clip: the still stays'); return;
    }
    /* laid on once it has a frame on the screen; a clip with none within 1 s is removed and the still stays (MO-13): a loaded runner's WebKit can be that slow */
    const on = await page.waitForFunction(() => { const v = document.querySelector('video.t-patch'); return !v ? 'gone' : v.classList.contains('is-on') ? 'on' : null; }, null, { timeout: 4000 }).then(h => h.jsonValue());
    if (on === 'gone') {
      expect(browserName, 'only a loaded WebKit has been seen to give no frame within 1 s').toBe('webkit');
      expect(await page.locator('.sf-scene__bg').evaluate(i => getComputedStyle(i).opacity)).toBe('1');
      test.skip(true, 'the clip had no frame within 1 s, so the still stays'); return;
    }
    const r = await page.evaluate(() => { const v = document.querySelector('video.t-patch'), img = document.querySelector('.sf-scene__bg'), a = v.getBoundingClientRect(), b = img.getBoundingClientRect();
      /* the picture as it is drawn (object-fit: cover at its crop, 22% 50%): the clip lies exactly on it */
      const k = Math.max(b.width / img.naturalWidth, b.height / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k, left = b.left + (b.width - w) * 0.22, top = b.top + (b.height - h) * 0.5;
      return { fit: Math.max(Math.abs(a.left - left), Math.abs(a.top - top), Math.abs(a.width - w), Math.abs(a.height - h)), muted: v.muted, hidden: !!v.closest('[aria-hidden="true"]'), mask: getComputedStyle(v).maskImage || getComputedStyle(v).webkitMaskImage, dur: v.duration }; });
    expect(r.fit).toBeLessThanOrEqual(1.5); expect(r.muted).toBe(true); expect(r.hidden).toBe(true);
    expect(r.mask).toBe('none');   // no soft edge: the still would show through
    expect(await page.evaluate(() => [document.querySelector('video.t-patch').getAnimations().filter(a => a instanceof CSSAnimation).length, document.querySelector('.sf-scene__bg').getAnimations().filter(a => a instanceof CSSAnimation).length])).toEqual([0, 0]);   // the clip is the motion: no push-in as well
    expect(r.dur).toBeGreaterThan(5.9); expect(r.dur).toBeLessThan(6.2);   // the whole clip at its own speed (the user's choice, 4 Dec 2026)
    // its end, sought to just before it (a slow runner's decoding speed does not decide the test): it stays, on its last frame
    await page.evaluate(() => { const v = document.querySelector('video.t-patch'); v.currentTime = v.duration - 0.2; });
    /* it ends, or, where a loaded WebKit stalls after the seek, the clock stops it: 0.5 s past its length from the screen opening at the latest */
    await page.waitForFunction(() => { const v = document.querySelector('video.t-patch'); return v && (v.ended || v.paused); }, null, { timeout: 7000 });
    await page.waitForTimeout(600);
    const end = await page.evaluate(() => { const v = document.querySelector('video.t-patch'); return v && { near: v.duration - v.currentTime, seen: getComputedStyle(v).opacity }; });
    expect(end).not.toBeNull(); expect(end.near).toBeLessThan(0.3); expect(end.seen).toBe('1');
    await page.waitForTimeout(6500);   // and by the clock it is stopped, half a second after its length at the latest
    expect(await page.evaluate(() => document.querySelector('video.t-patch').paused)).toBe(true);
  });

  test('the bridge’s three name tags pop up one after another, 0.3 s apart, all in place by 1.7 s @SC-14', async ({ page }) => {
    await open(page, SIZES.desktop, ''); await hold(page);
    await goTo(page, 'c6-bridge'); await line(page, 0);
    const t = await page.evaluate(() => [...document.querySelectorAll('.t-over--tag .sf-nametag')].map(n => { const a = n.getAnimations()[0]; return a ? [a.effect.getTiming().delay, a.effect.getTiming().delay + a.effect.getTiming().duration] : null; }));
    expect(t).toHaveLength(3); expect(t.every(Boolean)).toBe(true);
    expect(t[1][0] - t[0][0]).toBeCloseTo(300, -1); expect(t[2][0] - t[1][0]).toBeCloseTo(300, -1);
    expect(t[2][1]).toBeLessThanOrEqual(1700);
  });

  test('a case screen arrives in order, in place by about 1.3 s, and the teller’s face comes nearer while they speak @CA-10', async ({ page }) => {
    await open(page, SIZES.desktop, ''); await hold(page);
    /* opened and read in one step: a loaded WebKit can take longer than the first arrivals between two steps, and an ended one is no longer
       listed (CA-10 failed so in the CI image at 2 CPUs) */
    const r = await page.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c6-case-1'); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i);
      return ['.t-case__title', '.t-case__where', '.t-case__face', '.t-case__told', '.t-case__ask'].map(q => { const a = document.querySelector(q).getAnimations()[0]; return a ? a.effect.getTiming().delay + a.effect.getTiming().duration : -1; }); });
    expect(r.every(t => t > 0)).toBe(true);
    for (let k = 1; k < r.length; k++) expect(r[k]).toBeGreaterThanOrEqual(r[k - 1]);   // in order
    expect(Math.max(...r)).toBeLessThanOrEqual(1300);
    expect(await settle(page, '.t-case__ask'), 'the card has arrived (the question comes last)').toBe(true);
    /* the face's zoom is a transition: wait for where it ends, not a fixed time (CI's WebKit at --cpus=2 is slower than its duration) */
    const scaleIs = re => page.waitForFunction(re => new RegExp(re).test(getComputedStyle(document.querySelector('.t-case__face')).scale), re, { timeout: 3000 });
    await line(page, 0, 0.5); await scaleIs('^1\.1$');
    await line(page, 1, 0); await scaleIs('^(none|1)$');
  });

  test('a case picture in depths settles to the picture within 5 s @CA-02', async ({ page }) => {
    await open(page, SIZES.desktop, '');
    await goTo(page, 'c6-case-2');
    /* within 5 s on the motions' own clock, then their end waited for rather than slept for (a loaded WebKit can draw no frame for a second) */
    const ends = await page.evaluate(() => [...document.querySelectorAll('.t-case .t-plate, .t-case .t-layer')].flatMap(e => e.getAnimations()).map(a => a.effect.getComputedTiming().endTime));
    expect(ends.length, 'the picture moves').toBeGreaterThan(0);
    expect(Math.max(...ends), 'its motions end within 5 s').toBeLessThanOrEqual(5000);
    expect(await settle(page, '.t-case', 15000)).toBe(true);
    const r = await page.evaluate(() => [...document.querySelectorAll('.t-case .t-plate, .t-case .t-layer')].map(e => getComputedStyle(e).translate + ' ' + getComputedStyle(e).scale));
    expect(r.length).toBe(4);
    for (const t of r.slice(1)) expect(t.split(' ')[0]).toMatch(/^(none|0px|0%)$/);
    expect(r[0]).toMatch(/1\.03/);
  });
  test('at the lesson the question fades out as the lesson fades in, and is hidden from everyone once gone; Replay brings it back at once @CA-03 @MO-01', async ({ page }) => {
    await open(page, SIZES.desktop, ''); await hold(page); await goTo(page, 'c6-case-1');
    /* the question's own arrival (t-up, 1.25 s in) has ended: a fixed wait could end first on CI's WebKit, and while it runs no fade starts */
    expect(await settle(page, '.t-case__ask'), 'the question has arrived').toBe(true);
    await line(page, 0, 0.5); await line(page, 1, 1); await page.waitForTimeout(400);
    const r = await page.evaluate(() => {
      __n.o.onLine(__n.lines[2], 2);
      const ask = document.querySelector('.t-case__ask'), fade = ask.getAnimations().find(a => a.transitionProperty === 'opacity');
      if (!fade) return { fade: false };
      const after = document.querySelector('.t-case__answer').getAnimations().find(a => a.transitionProperty === 'opacity');   // the lesson comes once the question has gone
      const order = after ? after.effect.getTiming().delay >= fade.effect.getTiming().duration : false;
      fade.pause(); fade.currentTime = 0;
      const at0 = { o: +getComputedStyle(ask).opacity, v: getComputedStyle(ask).visibility };
      fade.currentTime = fade.effect.getTiming().duration / 2;
      const half = { o: +getComputedStyle(ask).opacity, v: getComputedStyle(ask).visibility };
      document.querySelector('.t-case').getAnimations({ subtree: true }).forEach(a => a.finish());
      return { fade: true, order, at0, half, end: getComputedStyle(ask).visibility };
    });
    expect(r.fade).toBe(true);
    expect(r.order, 'the lesson fades in after the question has faded out (ui review: their words lay over each other)').toBe(true);
    expect(r.at0).toEqual({ o: 1, v: 'visible' });
    expect(r.half.v).toBe('visible'); expect(r.half.o).toBeGreaterThan(0); expect(r.half.o).toBeLessThan(1);
    expect(r.end).toBe('hidden');
    expect(await seen(page)).toMatchObject({ ask: false, answer: true });
    await line(page, 0, 0);   // Replay: the question is back at once (only its way out is eased)
    expect(await page.locator('.t-case__ask').evaluate(e => getComputedStyle(e).visibility)).toBe('visible');
  });

  test('on a phone each item\u2019s room opens over 0.55 s with its words after, so the question box moves down smoothly; the lesson\u2019s room opens as the question\u2019s closes; the end is as with motion off @CA-03 @MO-01', async ({ page, browser }) => {
    await open(page, SIZES.phone, ''); await hold(page); await goTo(page, 'c6-case-1'); expect(await settle(page, '.t-case__ask'), 'the card has arrived (the question comes last)').toBe(true);
    await line(page, 0, 0.5); await line(page, 1, 0);
    const at = await phrases(page, 'c6-case-1');
    expect(at.length).toBe(4);   // three points and the figure, each at its own phrase
    const askY = 'const a = document.querySelector(".t-case__lesson"); return a.getBoundingClientRect().top + scrollY;';
    for (const f of at) {
      const r = await seek(page, `__n.o.onProgress(__n.lines[1], 1, ${f + 0.001});`, askY);
      expect(r.rooms, `one room opens at ${f}`).toBe(1);
      expect(r.dur).toBeGreaterThanOrEqual(500);
      expect(Math.abs(r.at0 - r.before), `at its start the question box is where it was (${f})`).toBeLessThanOrEqual(2);
      expect(r.end - r.before, `it ends lower by the item (${f})`).toBeGreaterThan(15);
      expect(r.mid, `part way (${f})`).toBeGreaterThan(r.at0 + 1); expect(r.mid).toBeLessThan(r.end - 1);
    }
    const delay = await page.evaluate(() => { const p = document.querySelector('.t-case__pt'); p.classList.remove('is-on'); p.getAnimations().forEach(a => a.finish()); p.classList.add('is-on');
      const o = p.getAnimations().find(a => a.transitionProperty === 'opacity'); const d = o ? o.effect.getTiming().delay : -1; p.getAnimations().forEach(a => a.finish()); return d; });
    expect(delay, 'the words fade in once the room is half open').toBeGreaterThanOrEqual(250);
    const card = 'return document.querySelector(".t-case__card").getBoundingClientRect().height;';
    const r = await seek(page, '__n.o.onLine(__n.lines[2], 2);', card);
    expect(r.rooms, 'the question\u2019s slot closes as the lesson\u2019s opens').toBe(2);
    expect(Math.abs(r.at0 - r.before)).toBeLessThanOrEqual(2);
    expect(r.mid).toBeGreaterThan(r.at0 + 1); expect(r.mid).toBeLessThan(r.end - 1);
    expect(await seen(page)).toMatchObject({ points: [true, true, true], figure: true, ask: false, answer: true });
    /* open, the lesson's slot stops clipping: at 200% zoom its words reach past the strip (ui review, 6 Dec 2026) */
    await page.waitForFunction(() => document.querySelector('.t-case__answer').closest('.t-case__slot').classList.contains('is-open'), null, { timeout: 3000 });
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.t-case__answer').parentElement).overflow)).toBe('visible');
    const other = await browser.newContext(), off = await other.newPage();   // the same walk with motion off, in a context of its own (a shared one would resume this walk's screen)
    await open(off, SIZES.phone); await hold(off); await goTo(off, 'c6-case-1');
    await line(off, 0, 0.5); await line(off, 1, 1); await line(off, 2, 0);
    expect(Math.abs(r.end - await off.locator('.t-case__card').evaluate(e => e.getBoundingClientRect().height))).toBeLessThanOrEqual(0.5);
    await other.close();
  });

  test('on a phone Pause holds a room as it opens, and it opens after Play @CA-03 @AU-03', async ({ page }) => {
    await open(page, SIZES.phone, ''); await hold(page); await goTo(page, 'c6-case-1'); expect(await settle(page, '.t-case__ask'), 'the card has arrived (the question comes last)').toBe(true);
    await line(page, 0, 0.5); await line(page, 1, 0);
    const [f] = await phrases(page, 'c6-case-1');
    await page.evaluate(f => { __n.o.onProgress(__n.lines[1], 1, f + 0.001); window.__room = document.querySelector('.t-case__room').getAnimations().find(a => a.transitionProperty === 'grid-template-rows');
      window.__opened = false; __room.finished.then(() => { window.__opened = true; }); SF.motion.hold(true); }, f);
    await page.waitForTimeout(900);   // longer than the room's 0.55 s
    expect(await page.evaluate(() => [__room.playState, __opened])).toEqual(['paused', false]);
    await page.evaluate(() => SF.motion.hold(false));
    await page.waitForFunction(() => __opened, null, { timeout: 3000 });
    /* open, it stops clipping, so no glyph reaching past its line is cut; the list is still a list to VoiceOver, which drops the role of a list with no list style */
    await page.waitForFunction(() => document.querySelector('.t-case__pt').classList.contains('is-open'), null, { timeout: 3000 });
    expect(await page.evaluate(() => [getComputedStyle(document.querySelector('.t-case__pt .t-case__room > span')).overflow, getComputedStyle(document.querySelectorAll('.t-case__pt .t-case__room > span')[1]).overflow])).toEqual(['visible', 'hidden']);
    expect(await page.locator('.t-case__points').getAttribute('role')).toBe('list');
  });

  test('a case seen before is drawn at rest on a phone: nothing on the card eases @CA-03', async ({ page }) => {
    await open(page, SIZES.phone, ''); await hold(page); await goTo(page, 'c6-case-1');
    await page.evaluate(() => { __course.state.data.m = COURSE.screens.findIndex(s => s.id === 'c6-case-1') + 1; });
    await goTo(page, 'c6-case-2'); await goTo(page, 'c6-case-1');
    expect(await roomTransitions(page)).toBe(0);
    expect(await seen(page)).toMatchObject({ points: [true, true, true], figure: true, ask: false, answer: true });
    expect(await page.evaluate(() => [...document.querySelectorAll('.t-case__pt, .t-case__fig, .t-case__answer')].map(e => getComputedStyle(e.querySelector('.t-case__room > *') || e.parentElement).overflow)))
      .toEqual(['visible', 'visible', 'visible', 'visible', 'visible']);   // nothing clips at rest (verify, 6 Dec 2026: the lesson's slot did)
  });

  test('on a phone an item that arrives below the fold is brought into view once its room has opened, not before @CA-07', async ({ page }) => {
    await open(page, SIZES.phone, ''); await hold(page); await goTo(page, 'c6-case-3'); expect(await settle(page, '.t-case__ask'), 'the card has arrived (the question comes last)').toBe(true);
    await line(page, 0, 0.5); await line(page, 1, 1);
    /* settled: every point's room open and the page still for a few frames (CI's WebKit is slow: no fixed wait) */
    await page.waitForFunction(() => new Promise(done => { const y = scrollY; requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() =>
      done(scrollY === y && document.querySelectorAll('.t-case__pt.is-open').length === document.querySelectorAll('.t-case__pt').length)))); }), null, { timeout: 5000 });
    const y1 = await page.evaluate(() => scrollY);
    const r = await page.evaluate(() => { __n.o.onLine(__n.lines[2], 2); __n.o.onProgress(__n.lines[2], 2, 1); const slot = document.querySelector('.t-case__answer').closest('.t-case__slot');
      const t = slot.getAnimations().find(a => a.transitionProperty === 'grid-template-rows'); return { y: scrollY, opening: !!t && t.playState === 'running' }; });
    expect(r).toEqual({ y: y1, opening: true });   // not scrolled while the room opens: measured then, the lesson would have no height
    await page.waitForFunction(() => { const a = document.querySelector('.t-case__answer').getBoundingClientRect(), bar = document.querySelector('.sf-subtitle.is-docked');
      return a.bottom <= (bar ? bar.getBoundingClientRect().top : innerHeight) + 1; }, null, { timeout: 5000 });
    const e = await page.evaluate(() => { const a = document.querySelector('.t-case__answer').getBoundingClientRect(), bar = document.querySelector('.sf-subtitle.is-docked'); return { bottom: a.bottom, limit: bar ? bar.getBoundingClientRect().top : innerHeight, y: scrollY }; });
    expect(e.y).toBeGreaterThan(y1);
    expect(e.bottom).toBeLessThanOrEqual(e.limit + 1);
  });
});

test('on a phone an item that arrives below the fold is brought into view @CA-07', async ({ page }) => {
  await open(page, SIZES.phone); await hold(page); await goTo(page, 'c6-case-3');
  await page.evaluate(() => scrollTo(0, 0));
  await line(page, 1, 1); await line(page, 2, 1); await page.waitForTimeout(200);
  const r = await page.evaluate(() => { const a = document.querySelector('.t-case__answer').getBoundingClientRect(), bar = document.querySelector('.sf-subtitle.is-docked'); return { bottom: a.bottom, limit: bar ? bar.getBoundingClientRect().top : innerHeight, y: scrollY }; });
  expect(r.y).toBeGreaterThan(0);
  expect(r.bottom).toBeLessThanOrEqual(r.limit + 1);
});
