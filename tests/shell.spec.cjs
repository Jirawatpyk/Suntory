// Shell and layout rules that are easy to break and hard to see in a logic test (from the UX/UI and accessibility reviews). Moved from
// test/shell.cjs: one test for each block of the older file that opened its own pages; a loop over window sizes stays in its test, and
// each test checks that all its named checks ran.
'use strict';
const { test } = require('@playwright/test');
const assert = require('assert');
const { courseUrl, newPage } = require('./helpers.cjs');
const { inject } = require('./fixtures/scene-c4.cjs');   // Chapter 4 as it was built with T03: the scene these tests check (T17 since 7 Dec 2026)

const base = courseUrl();
test.describe.configure({ timeout: 180000 });
const check = n => test.info().annotations.push({ type: 'check', description: n });
const checks = () => test.info().annotations.filter(a => a.type === 'check').length;

/* a page as the older file made it: its own context, reduced motion, errors kept, past the start gate */
const pager = (browser, errors) => async (vp) => { const p = await newPage(browser, { viewport: vp, reducedMotion: 'reduce' });
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(String(e)));
  await p.goto(base); await p.click('#gate-go'); return p; };
const go = (p, id) => p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); if (i < 0) throw new Error('no screen ' + id + ' (a chapter placeholder goes when its chapter is built: use another)'); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
// course home in its states: nothing started, in progress (the longest Resume), complete
const homeAt = (q, st) => q.evaluate((st) => { const d = __course.state.data;
  if (st === 'mid') d.m = COURSE.screens.findIndex(s => /^a-/.test(s.id));
  if (st === 'passed') { d.m = COURSE.screens.findIndex(s => s.id === 't-takeaways'); d.s = [90, 9, 1]; }
  if (st === 'done') { d.m = COURSE.screens.length; d.s = [90, 9, 1]; }
  __course.engine.go(-1); }, st);
const clear = (q, withButtons) => q.evaluate((withButtons) => { const i = document.querySelector('.sf-hero__character').getBoundingClientRect(), edge = i.left + i.width * 0.0095; let right = 0;
  document.querySelectorAll('.sf-hero__content > *, .sf-hero__cast > *' + (withButtons ? ', .sf-hero__actions .sf-btn' : '')).forEach(e => { const r = document.createRange(); r.selectNodeContents(e); for (const x of [...r.getClientRects(), e.getBoundingClientRect()]) if (x.bottom > i.top && x.width) right = Math.max(right, x.right); });
  return Math.round(edge - right); }, withButtons);

test('1920 × 1080: the stage is centred on every kind of screen, and the Chapters menu stays inside it @LY-02 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let p, d, gap;   // the older file's shared variables; a test uses those it needs
  // large window: the stage is centred, on every kind of screen
  p = await page({ width: 1920, height: 1080 });
  for (const id of [null, 't-takeaways', 'c4-meet', 'c3-inbox', 'a-q1']) { if (id) await go(p, id);
    const g = await p.evaluate(() => { const s = document.querySelector('#stage').getBoundingClientRect(); return { v: Math.round(s.top - (innerHeight - s.bottom)), h: Math.round(s.left - (innerWidth - s.right)), top: Math.round(s.top) }; });
    assert.ok(Math.abs(g.v) <= 2 && Math.abs(g.h) <= 2 && g.top >= 100, (id || 'home') + ' ' + JSON.stringify(g)); }
  check('[LY-02] 1920 x 1080: the stage is centred top to bottom and left to right (home, placeholder, scene, inbox, question)');
  // dialogs stay inside the stage
  await go(p, 't-takeaways'); await p.click('[data-act="chapters"]');
  d = await p.evaluate(() => { const s = document.querySelector('#stage').getBoundingClientRect(), x = document.querySelector('dialog[open]').getBoundingClientRect(); return x.top >= s.top && x.bottom <= s.bottom && x.left >= s.left && x.right <= s.right; });
  assert.equal(d, true); check('[LY-02] 1920 x 1080: the Chapters menu stays inside the stage'); await p.keyboard.press('Escape'); await p.close();

  assert.equal(checks(), 2, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('course home from 1100 px: Erica is there and the hero text stays clear of her, at 13 sizes @LY-07 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let p, d, gap;   // the older file's shared variables; a test uses those it needs
  // course home on a desktop: Erica stands clear of the hero's words at every size (her widest point, the folder, is 1% in from the left of her picture)
  for (const [w, h] of [[1100, 700], [1150, 700], [1234, 650], [1234, 780], [1280, 620], [1280, 720], [1280, 800], [1366, 768], [1440, 900], [1511, 791], [1536, 864], [1920, 1080], [2560, 1440]]) {
    const q = await page({ width: w, height: h });
    const g = await q.evaluate(() => { const i = document.querySelector('.sf-hero__character').getBoundingClientRect(), edge = i.left + i.width * 0.0095; let right = 0;
      document.querySelectorAll('.sf-hero__content > *, .sf-hero__cast > *').forEach(e => { const r = document.createRange(); r.selectNodeContents(e); for (const q of r.getClientRects()) if (q.bottom > i.top) right = Math.max(right, q.right); });
      return Math.round(edge - right); });
    const eh = await q.evaluate(() => document.querySelector('.sf-hero__character').getBoundingClientRect().height / document.querySelector('.sf-hero').getBoundingClientRect().height);
    assert.ok(g >= 16 && eh >= 0.8, w + 'x' + h + ': the hero text is ' + g + ' px from Erica, who is ' + eh.toFixed(2) + ' of the hero high'); await q.close();
  }
  check('[LY-07] course home from 1100 px: Erica is there, at least 0.8 of the hero high, and the hero text stays at least 16 px clear of her at 1100 × 700 to 2560 × 1440 (her height and the text width follow the hero width); from 1000 to 1099 px she is left out');
  assert.equal(checks(), 1, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('course home shows the three colleagues of Chapter 1 by their faces @SH-17 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let p, d, gap;   // the older file's shared variables; a test uses those it needs
  // the colleagues beside Erica on course home are the Chapter 1 people, with their faces
  { const q = await page({ width: 1280, height: 720 });
    await q.waitForFunction(() => [...document.querySelectorAll('.sf-hero__cast .sf-avatar img')].every(i => i.complete), null, { timeout: 5000 }).catch(() => {});   // let the faces finish loading (slow on CI), then check they loaded
    assert.deepEqual(await q.evaluate(() => [[...document.querySelectorAll('.sf-hero__cast .sf-avatar img')].map(i => i.getAttribute('src').split('?')[0].split('/').pop()).join(), document.querySelector('.sf-hero__cast').textContent.trim(), [...document.querySelectorAll('.sf-hero__cast .sf-avatar img')].every(i => i.naturalWidth > 0)]),
      ['alex-home.webp,jamie-home.webp,ryan-home.webp', 'Erica and 3 colleagues', true]); await q.close(); }
  check('[SH-17] course home shows the three colleagues of Chapter 1 by their faces beside "Erica and 3 colleagues"');
  assert.equal(checks(), 1, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('1024 × 700: no character over the hero text; everything on a scene stays inside the scene @LY-07 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let p, d, gap;   // the older file's shared variables; a test uses those it needs
  // narrow desktop: Erica is left out of the hero, nothing covers the text
  p = await page({ width: 1024, height: 700 });
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.sf-hero__character')).display), 'none');
  await inject(p); await go(p, 'c4-meet'); await p.waitForFunction(() => document.querySelectorAll('.t-beat.is-on .sf-bubble').length === 1 && !__course.audio.playing);
  const bub = await p.evaluate(() => { const s = document.querySelector('.sf-scene').getBoundingClientRect(); return [...document.querySelectorAll('.t-beat.is-on')].every(e => { const x = e.getBoundingClientRect(); return x.left >= s.left + 4 && x.right <= s.right - 4 && x.top >= s.top && x.bottom <= s.bottom; }); });
  assert.equal(bub, true); check('[LY-07] 1024 x 700: no character over the hero text; everything on a scene stays inside the scene'); await p.close();

  assert.equal(checks(), 1, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('course home on a tablet held upright, in three states: the hero on top, Erica clear of the words, chapters two to a row @LY-07 @LY-08 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let p, d, gap;   // the older file's shared variables; a test uses those it needs
  // a tablet held upright: the hero on top, as tall as its words, Erica at its right clear of the words and buttons; chapters two to a row
  for (const [w, h] of [[768, 1024], [820, 1180]]) {
    for (const st of ['first', 'mid', 'done']) {
      const q = await page({ width: w, height: h }); await homeAt(q, st);
      const r = await q.evaluate(() => { const hero = document.querySelector('.sf-hero').getBoundingClientRect(), list = document.querySelector('.sf-home-list').getBoundingClientRect(), e = document.querySelector('.sf-hero__character'), er = e.getBoundingClientRect(),
          rows = [...document.querySelectorAll('.sf-home-list > ol.sf-chapters > li')].map(x => Math.round(x.getBoundingClientRect().top));
        return { erica: getComputedStyle(e).display !== 'none' && er.top >= hero.top && er.right <= hero.right, stacked: list.top >= hero.bottom && Math.abs(hero.width - list.width) < 2,
          twoPerRow: rows[0] === rows[1] && rows[2] > rows[1], scroll: document.documentElement.scrollHeight - innerHeight, sideways: document.documentElement.scrollWidth - innerWidth }; });
      const g = await clear(q, true);
      assert.deepEqual(r, { erica: true, stacked: true, twoPerRow: true, scroll: w === 768 ? 0 : r.scroll, sideways: 0 }, w + 'x' + h + ' ' + st + ' ' + JSON.stringify(r));
      assert.ok(g >= 16, w + 'x' + h + ' ' + st + ': the words or buttons are ' + g + ' px from Erica'); await q.close();
    }
  }
  check('[LY-07 LY-08] course home on a tablet held upright (768 × 1024, 820 × 1180), nothing started, in progress and complete: the hero on top, Erica at its right at least 16 px clear of its words and buttons, the chapters two to a row, no sideways scroll, and no scroll at 768 × 1024');
  assert.equal(checks(), 1, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('course home on a phone: Erica in a band across the top of the hero, above its words @LY-07 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let p, d, gap;   // the older file's shared variables; a test uses those it needs
  // a phone: Erica in a band across the top of the hero, above its words
  for (const st of ['first', 'done']) {
    const q = await page({ width: 390, height: 664 }); await homeAt(q, st);
    const r = await q.evaluate(() => { const hero = document.querySelector('.sf-hero').getBoundingClientRect(), e = document.querySelector('.sf-hero__character'), er = e.getBoundingClientRect(), cp = getComputedStyle(e).clipPath, keep = cp.match(/calc\(100% - ([\d.]+)px\)/),   // the bottom inset, "384px" or "calc(100% - 176px)"
        cut = keep ? er.height - parseFloat(keep[1]) : parseFloat(cp.match(/inset\((?:[\d.]+px )?(?:[\d.]+px )?([\d.]+)px/)?.[1] || 0),
        top = document.querySelector('.sf-hero__content').getBoundingClientRect().top;
      return { erica: getComputedStyle(e).display !== 'none' && er.top >= hero.top, above: Math.round(top - (er.bottom - cut)) >= 16, sideways: document.documentElement.scrollWidth - innerWidth }; });
    assert.deepEqual(r, { erica: true, above: true, sideways: 0 }, '390 ' + st + ' ' + JSON.stringify(r)); await q.close();
  }
  check('[LY-07] course home on a phone: Erica in a band across the top of the hero, her picture cut at least 16 px above its words; no sideways scroll');
  assert.equal(checks(), 1, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('course home on a phone: the welcome\'s player and Start in a bar at the window\'s foot, always in view; Tab never leaves a control under it @LY-07 @SH-16 @AU-01 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const phones = [[390, 664], [375, 667], [360, 640], [320, 568], [844, 390], [667, 375]];
  let n = 0;
  for (const [width, height] of phones) for (const st of ['first', 'mid', 'done']) {
    const q = await page({ width, height }); await homeAt(q, st);
    const r = await q.evaluate(() => {
      const go = document.getElementById('home-go'), g = go.getBoundingClientRect(), pl = document.querySelector('.sf-hero__player'), p = pl && pl.getBoundingClientRect();
      const row = document.querySelector('.sf-hero__actions'), bar = innerHeight - parseFloat(getComputedStyle(row, '::before').height);
      const out = { fixed: getComputedStyle(go).position === 'fixed', inView: g.top >= bar && g.bottom <= innerHeight && g.left >= 0 && g.right <= innerWidth,
        player: !p || (p.top >= bar && p.bottom <= innerHeight && p.right <= g.left), label: go.scrollWidth <= go.clientWidth + 1 && go.scrollHeight <= go.clientHeight + 1,
        sideways: document.documentElement.scrollWidth - innerWidth, reset: (b => b ? b.classList.contains('sf-btn--text') && getComputedStyle(b).position !== 'fixed' : null)(document.getElementById('home-reset')) };
      scrollTo(0, 1e6); const last = [...document.querySelectorAll('.sf-home-list .sf-chapter')].pop().getBoundingClientRect(); out.lastClear = last.bottom <= bar; scrollTo(0, 0);
      return out; });
    assert.deepEqual(r, { fixed: true, inView: true, player: true, label: true, sideways: 0, lastClear: true, reset: st === 'mid' ? true : null }, width + '×' + height + ' ' + st);
    n++; await q.close();
  }
  assert.equal(n, phones.length * 3);
  check('[LY-07 SH-16] course home at six phone sizes, upright and on its side, nothing started, in progress and complete: Start (or Resume, Review the course) and the welcome\'s player in the bar at the window\'s foot, inside the window and side by side, the label not cut; the last chapter row clear of the bar at the page\'s end; Start over a text button in the page; no sideways scroll');
  // a returning learner tabs through every control: none is left under the bar, upright or on its side (AU-01)
  let reached = 0;
  for (const [width, height] of [[390, 664], [844, 390], [667, 375]]) {
    const q = await page({ width, height }); await homeAt(q, 'mid'); const hidden = [], moved = [];
    for (let i = 0; i < 24; i++) {
      const y = await q.evaluate(() => scrollY); await q.keyboard.press('Tab');
      const f = await q.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => {
        const a = document.activeElement; if (!a.matches('main button, main a')) return done(null);
        if (a.id === 'home-go' || a.closest('.sf-hero__player')) return done({ bar: true, name: a.id || a.getAttribute('data-act'), y: scrollY });
        const b = a.getBoundingClientRect(), bar = innerHeight - parseFloat(getComputedStyle(document.querySelector('.sf-hero__actions'), '::before').height);
        done({ name: a.textContent.trim().slice(0, 30), top: Math.round(b.top), bottom: Math.round(b.bottom), bar }); }))));
      if (!f) continue; reached++;
      if (f.bar === true) { if (Math.abs(f.y - y) > 1) moved.push(f.name + ' ' + y + '→' + f.y); } else if (f.bottom > f.bar || f.top < 0) hidden.push(f);
    }
    assert.deepEqual(hidden, [], width + '×' + height); assert.deepEqual(moved, [], width + '×' + height + ': the page scrolled for a control drawn in the bar'); await q.close();
  }
  assert.ok(reached >= 3, 'Tab reached ' + reached + ' controls in the page');
  check('[AU-01] course home on a phone (390 × 664, 844 × 390, 667 × 375), in progress: every control reached by Tab is scrolled clear of the bar, and Tab onto a control in the bar never scrolls the page');
  // tablets and desktops have no bar
  for (const vp of [{ width: 768, height: 1024 }, { width: 1024, height: 768 }, { width: 1280, height: 720 }]) {
    const q = await page(vp); await homeAt(q, 'first');
    assert.deepEqual(await q.evaluate(() => [getComputedStyle(document.getElementById('home-go')).position === 'fixed', getComputedStyle(document.querySelector('.sf-hero__actions'), '::before').content]), [false, 'none'], vp.width + '×' + vp.height); await q.close();
  }
  check('[LY-07] tablets and desktops: no bar, Start in the hero as before');
  assert.equal(checks(), 3, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('course home in progress, 1100 to 1920 px: Start over under the longest Resume, both clear of Erica @LY-07 @SH-16 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let p, d, gap;   // the older file's shared variables; a test uses those it needs
  // in progress with the longest Resume: Start over is a text button under it, and neither reaches Erica on a desktop
  for (const [w, h] of [[1100, 700], [1150, 700], [1220, 720], [1280, 720], [1366, 768], [1920, 1080]]) {
    const q = await page({ width: w, height: h }); await homeAt(q, 'mid');
    const r = await q.evaluate(() => { const go = document.getElementById('home-go').getBoundingClientRect(), b = document.getElementById('home-reset'), rr = b.getBoundingClientRect();
      return { resume: document.getElementById('home-go').textContent.trim(), text: b.classList.contains('sf-btn--text') && !b.classList.contains('sf-btn--secondary'), under: rr.top >= go.bottom && Math.abs(rr.left - go.left) <= 8, tall: rr.height >= 44 }; });
    assert.deepEqual(r, { resume: 'Resume Final Assessment', text: true, under: true, tall: true }, w + 'x' + h + ' ' + JSON.stringify(r));
    const g = await clear(q, true); assert.ok(g >= 16, w + 'x' + h + ': the hero buttons are ' + g + ' px from Erica'); await q.close();
  }
  check('[SH-16 LY-07] course home in progress, 1100 to 1920 px: Start over is a text button (44 px high) under "Resume Final Assessment", and both stay at least 16 px clear of Erica');
  assert.equal(checks(), 1, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('course home fits the stage at 1280 × 720, 1024 × 700 and 1000 × 700 in every state @LY-01 @LY-08 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let p, d, gap;   // the older file's shared variables; a test uses those it needs
  // the desktop sizes where the list is tightest: course home fits the stage in every state
  for (const [w, h] of [[1280, 720], [1024, 700], [1000, 700]]) for (const st of ['first', 'mid', 'done']) {
    const q = await page({ width: w, height: h }); await homeAt(q, st);
    assert.equal(await q.evaluate(() => document.documentElement.scrollHeight - innerHeight), 0, w + 'x' + h + ' ' + st + ': course home scrolls'); await q.close();
  }
  check('[LY-08 LY-01] course home fits the stage at 1280 × 720, 1024 × 700 and 1000 × 700, nothing started, in progress and complete');
  assert.equal(checks(), 1, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('course home passed and complete: Resume names the takeaways; the badge, the best score and Review the course @SH-13 @SH-16 @SH-17 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let p, d, gap;   // the older file's shared variables; a test uses those it needs
  // complete: the badge, the best score in the hero's line, Review the course, which opens Chapter 1; no Start over
  { const q = await page({ width: 1280, height: 720 }); await homeAt(q, 'passed');
    assert.equal((await q.textContent('#home-go')).trim(), 'Resume Final Takeaways'); check('[SH-13] passed, the takeaways not yet seen: Resume names the Final Takeaways');
    await homeAt(q, 'done');
    const r = await q.evaluate(() => ({ badge: document.querySelector('.sf-hero__content > .sf-badge')?.textContent, eyebrow: !!document.querySelector('.sf-hero__content .sf-eyebrow'), line: document.querySelector('.sf-hero__content p').textContent,
      buttons: [...document.querySelectorAll('.sf-hero__actions .sf-btn')].map(b => b.textContent.trim()), reset: !!document.getElementById('home-reset'), score: document.querySelector('.sf-chapters--after .is-done .sf-chapter__meta').textContent }));
    assert.deepEqual(r, { badge: 'Course complete', eyebrow: false, line: 'You’ve completed the course and passed the Final Assessment with 90%. You can go back to any chapter, or to the takeaways, at any time.', buttons: ['Review the course'], reset: false, score: 'Best score 90%' });
    await q.click('#home-go'); assert.equal(await q.evaluate(() => __course.engine.current), 0);
    await q.close(); }
  check('[SH-17 SH-16] course home when complete: the badge "Course complete" in place of the eyebrow, the best score in its line (the same as the assessment row), one button, Review the course, which opens Chapter 1, and no Start over');
  assert.equal(checks(), 2, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('390 px course home: the notes stay beside the rows after the chapters @LY-08 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let p, d, gap;   // the older file's shared variables; a test uses those it needs
  // on course home a row after the chapters keeps its note beside its label, also on a phone
  { const q = await page({ width: 390, height: 664 }); await homeAt(q, 'done');
    assert.equal(await q.evaluate(() => [...document.querySelectorAll('.sf-home-list .sf-chapters--after .sf-chapter')].every(r => { const n = r.querySelector('.sf-chapter__name').getBoundingClientRect(), m = r.querySelector('.sf-chapter__meta').getBoundingClientRect(); return m.top < n.bottom && m.left > n.right; })), true); await q.close(); }
  check('[LY-08] 390 px course home: "90%" and "Done" stay beside the Final Assessment and the Final Takeaways');

  assert.equal(checks(), 1, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('390 px: the story header, the Chapters menu, the Leave dialog and Help @LY-10 @SH-15 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let p, d, gap;   // the older file's shared variables; a test uses those it needs
  // phone
  p = await page({ width: 390, height: 780 }); await go(p, 'c3-inbox');
  const hd = await p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); const c = r('#hdr [data-act="chapters"]'), h = r('#hdr [data-act="help"]'), t = r('#hdr .sf-header__title'), s = document.querySelector('#hdr strong');
    return { row1: Math.abs(c.top - h.top) < 6 && h.right > 340, row2: t.top >= c.bottom - 1 && t.width > 300, lines: Math.round(s.getBoundingClientRect().height / parseFloat(getComputedStyle(s).lineHeight)) }; });
  assert.ok(hd.row1 && hd.row2 && hd.lines <= 2, JSON.stringify(hd)); check('[LY-10] 390 px story header: Chapters and Help on the first row, the chapter name on its own row');
  await p.click('[data-act="chapters"]');
  d = await p.evaluate(() => { const x = document.querySelector('dialog[open]').getBoundingClientRect(), bs = [...document.querySelectorAll('dialog[open] .sf-dialog__actions .sf-btn')], cl = document.querySelector('dialog[open] .sf-dialog__head [aria-label="Close"]').getBoundingClientRect();
    return { fits: x.top >= 8 && x.bottom <= innerHeight - 8, row: bs.map(e => e.textContent.trim()).join(' | ') + ' ' + bs.every(e => Math.abs(e.getBoundingClientRect().top - bs[0].getBoundingClientRect().top) < 2), shown: bs.every(e => e.getBoundingClientRect().bottom <= x.bottom), close: cl.top >= x.top && cl.bottom <= x.bottom }; });
  assert.deepEqual(d, { fits: true, row: 'Leave course | Course home true', shown: true, close: true }); check('[LY-10] 390 px Chapters menu: fits the screen, its ✕ in view and Leave course and Course home in one row under the list');
  await p.locator('dialog [data-leave]').click(); assert.equal(await p.evaluate(() => [...document.querySelectorAll('dialog[open] .sf-dialog__actions .sf-btn')].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0].textContent.trim()), 'Stay'); check('[LY-10 SH-15] 390 px Leave dialog: Stay first'); await p.keyboard.press('Escape');
  await p.click('[data-act="help"]'); assert.equal(await p.evaluate(() => { const x = document.querySelector('dialog[open]').getBoundingClientRect(); return x.top >= 8 && x.bottom <= innerHeight - 8; }), true); check('[LY-10] 390 px Help: fits the screen'); await p.close();

  assert.equal(checks(), 4, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('Help and the Chapters menu at four sizes: no scroll bar, focus on ✕, ✕ closes them, nothing scrolls sideways @SH-12 @SH-14 @SH-32 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let p, d, gap;   // the older file's shared variables; a test uses those it needs
  // the panels (Help, Chapters) since 2 Dec 2026: no scroll bar at these sizes, the ✕ has the focus and closes them
  for (const [w, h] of [[1280, 720], [1024, 700], [768, 1024], [390, 664]]) {
    const q = await page({ width: w, height: h }); await go(q, 'c4-meet');
    for (const act of ['help', 'chapters']) {
      await q.click('[data-act="' + act + '"]'); await q.waitForTimeout(120);
      const r = await q.evaluate(() => { const d = document.querySelector('dialog[open]'), bd = d.querySelector('.sf-dialog__body'); const t = d.querySelector('h2').getBoundingClientRect().left, ms = [...d.querySelectorAll('.sf-chapter__mark')].map(m => m.getBoundingClientRect().left), cols = [...new Set(ms.map(x => Math.round(x)))].sort((a, b) => a - b);
        return { body: innerWidth < 768 || bd.scrollHeight <= bd.clientHeight + 1, page: document.documentElement.scrollHeight <= innerHeight, focus: document.activeElement.getAttribute('aria-label'), others: d.querySelectorAll('.sf-dialog__actions .sf-btn--primary').length,
          sideways: bd.scrollWidth <= bd.clientWidth && d.scrollWidth <= d.clientWidth, marks: !ms.length || Math.abs(cols[0] - t) < 1 }; });
      assert.deepEqual(r, { body: true, page: true, focus: 'Close', others: 0, sideways: true, marks: true }, w + 'x' + h + ' ' + act + ' ' + JSON.stringify(r));
      await q.click('dialog[open] [aria-label="Close"]'); await q.waitForFunction(() => !document.querySelector('dialog'), null, { timeout: 2000 });
    }
    await q.close();
  }
  check('[SH-32 SH-14 SH-12] 1280 × 720, 1024 × 700 and 768 × 1024: Help and the Chapters menu open with no scroll bar, the focus on ✕, no Close button at the foot, and ✕ closes them; at these and 390 × 664 nothing in them scrolls sideways and the chapter marks line up with the title');
  assert.equal(checks(), 1, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('the rows after the chapters in the Chapters menu: locked, open, started and done @SH-12 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let p, d, gap;   // the older file's shared variables; a test uses those it needs
  { const q = await page({ width: 1280, height: 720 });
    const rows = async (m, s) => { await q.evaluate(([m, s]) => { const d = __course.state.data, i = COURSE.screens.findIndex(x => x.id === 'c4-meet'); d.m = typeof m === 'number' ? m : COURSE.screens.findIndex(x => x.id === m); if (m === '$') d.m = COURSE.screens.length; d.s = s; __course.engine.go(i); }, [m, s]);
      await q.click('[data-act="chapters"]');
      const r = await q.evaluate(() => [...document.querySelectorAll('dialog[open] .sf-chapters--after > li > *')].map(e => [e.classList.contains('is-locked') ? 'locked' : e.classList.contains('is-done') ? 'done' : 'open', e.querySelector('.sf-chapter__mark').innerHTML.includes('M20 6 9 17l-5-5') ? 'tick' : e.querySelector('.sf-chapter__mark').innerHTML.includes('M5 12h14') ? 'arrow' : 'lock', (e.querySelector('.sf-chapter__meta, .sf-badge') || { textContent: '' }).textContent.trim()].join(' ').trim()));
      await q.keyboard.press('Escape'); await q.waitForTimeout(80); return r.join(' / '); };
    assert.equal(await rows('c8-notice', [0, 0, 0]), 'locked lock Unlocks after Chapter 8 / locked lock Unlocks after a pass');
    assert.equal(await rows('a-intro', [0, 0, 0]), 'open arrow 6 min / locked lock Unlocks after a pass');   // the assessment's first screen is its opening (AI-01)
    assert.equal(await rows('a-q3', [0, 0, 0]), 'open arrow In progress / locked lock Unlocks after a pass');
    assert.equal(await rows('t-takeaways', [90, 1, 1]), 'done tick Best score 90% / open arrow');
    assert.equal(await rows('$', [90, 1, 1]), 'done tick Best score 90% / done tick Done');
    check('[SH-12] the rows after the chapters: locked, open, started and done for the Final Assessment and the Final Takeaways; the tick only once done, the assessment showing the best score');
    await q.close(); }

  assert.equal(checks(), 1, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('screen readers and zoom on a question: letters kept, the last announcement cleared, the heading says where you are, the focused option stays in view at 200% @LY-09 @QU-01 @QU-03 @SH-10 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let p, d, gap;   // the older file's shared variables; a test uses those it needs
  // screen readers: nothing stale in the live region; headings say where you are
  p = await page({ width: 1280, height: 720 }); await go(p, 'a-q1'); await p.locator('.t-opt').nth(0).click(); await p.click('[data-act="next"]');
  await p.waitForFunction(() => document.getElementById('live').textContent.startsWith('Not quite.'));
  const named = await p.evaluate(() => [...document.querySelectorAll('.t-opt')].map(o => o.querySelector('.t-opt__key').textContent).join(''));
  assert.equal(named, 'ABCD'); check('[QU-03] after checking, every option still carries its letter for screen readers');
  await p.click('[data-act="next"]'); await p.waitForTimeout(120);
  const q2 = await p.evaluate(() => ({ live: document.getElementById('live').textContent, h1: document.querySelector('#main h1').textContent, desc: document.getElementById(document.querySelector('#main h1').getAttribute('aria-describedby')).textContent.slice(0, 20), bar: document.querySelector('.t-rail').getAttribute('aria-valuetext') }));
  assert.deepEqual(q2, { live: '', h1: 'Question 2 of 10: What should you do?', desc: 'A regular supplier e', bar: 'Question 2 of 10' }); check('[SH-10 QU-01] a new screen clears the last announcement; the question heading says "Question 2 of 10" and points to the scenario');
  // keyboard at 200% zoom (640 x 360): the focused option is not under the header or the footer
  await p.setViewportSize({ width: 640, height: 360 }); await p.locator('.t-opt').first().focus();
  for (let i = 0; i < 3; i++) { await p.keyboard.press('ArrowDown'); await p.waitForTimeout(60);
    const vis = await p.evaluate(() => { const o = document.activeElement.getBoundingClientRect(), h = document.querySelector('#hdr').getBoundingClientRect(), f = document.querySelector('#ftr').getBoundingClientRect(); return o.top >= h.bottom - 1 && o.bottom <= f.top + 1; });
    assert.equal(vis, true, 'option ' + (i + 2) + ' is under a sticky bar'); }
  check('[LY-09] 640 x 360 (200% zoom): arrowing through the options keeps the focused one between the header and the footer'); await p.close();

  assert.equal(checks(), 3, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('footer or none: home, the chapter intro, the footer status beside the buttons, a lesson card as wide as its words @LY-06 @LY-07 @LY-08 @SH-06 @SH-17 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let p, d, gap;   // the older file's shared variables; a test uses those it needs
  // screens in a sequence have the footer; hubs (gate, home, result) carry their buttons in the content; nothing leaves an empty band
  p = await page({ width: 1280, height: 720 });
  const band = () => p.evaluate(() => { const m = document.getElementById('main'), f = document.getElementById('ftr'), end = f.hidden ? document.getElementById('stage').getBoundingClientRect().bottom : f.getBoundingClientRect().top;
    const low = Math.max(...[...m.querySelectorAll('*')].filter(e => e.offsetParent && !e.closest('.sf-visually-hidden')).map(e => e.getBoundingClientRect().bottom)); return Math.round(end - low); });
  assert.equal(await p.locator('#ftr').isHidden(), true); assert.equal(await p.locator('.sf-hero #home-go').count(), 1); gap = await p.evaluate(() => Math.round(document.getElementById('stage').getBoundingClientRect().bottom - document.querySelector('.sf-split--hero').getBoundingClientRect().bottom)); assert.ok(gap >= 20 && gap <= 44 && await p.evaluate(() => document.documentElement.scrollHeight === innerHeight), 'home leaves ' + gap + 'px under its columns');
  const cols = await p.evaluate(() => { const a = document.querySelector('.sf-hero').getBoundingClientRect(), b = document.querySelector('.sf-home-list').getBoundingClientRect(); return Math.round(Math.abs(a.bottom - b.bottom)); }); assert.ok(cols <= 2, 'home columns end ' + cols + 'px apart');
  check('[SH-17 LY-08] course home: no footer, Start course in the hero, both columns reach the bottom of the screen');
  await go(p, 'c1-intro'); gap = await band(); assert.ok(gap >= 20 && gap <= 44, 'the chapter intro leaves ' + gap + 'px'); assert.equal(await p.textContent('#ftr-status'), 'Select Next to begin.');
  assert.equal(await p.locator('.t-intro__lead').textContent(), 'Meet four colleagues on an ordinary working day. One of them is committing fraud.');
  await go(p, 'c4-intro'); await p.waitForFunction(() => { const w = document.querySelector('.t-intro__who'); return w && w.complete && w.naturalWidth; });
  const ci = await p.evaluate(() => { const R = (s) => document.querySelector(s).getBoundingClientRect(), card = R('.t-intro'), pic = R('.t-intro__pic'), who = R('.t-intro__who'), words = ['.t-intro__text h1', '.t-intro__lead', '.t-intro__row', '.t-intro__goal'].map(R);
    return { fills: Math.abs(card.width - pic.width) < 2 && Math.abs(card.height - pic.height) < 2 && card.height > 400, onPlain: words.every(r => r.right <= card.left + card.width * 0.54 + 1), people: document.querySelectorAll('.t-intro__who').length, clear: words.every(r => r.right <= who.left), cut: who.top >= card.top && who.bottom > card.bottom + 100 && who.right <= card.right && getComputedStyle(document.querySelector('.t-intro')).overflow === 'hidden',
      hidden: document.querySelector('.t-intro__pic').getAttribute('aria-hidden'), wave: !!document.querySelector('.t-intro .sf-wave'), ground: getComputedStyle(document.querySelector('.t-intro')).backgroundColor }; });
  assert.deepEqual(ci, { fills: true, onPlain: true, people: 1, clear: true, cut: true, hidden: 'true', wave: false, ground: 'rgb(216, 241, 248)' });
  check('[SH-06] chapter intro: the panel fills the screen with its one sentence and "Select Next to begin."; with a picture, the picture fills the card, the words stay on the plain left side and clear of the character, who is cut by the card at the hips (no full figure standing on the picture), and the picture is decorative');
  await go(p, 'c8-concern'); await p.waitForFunction(() => !__course.audio.playing);
  const st1 = await p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); document.getElementById('ftr-status').textContent = 'Listen, then continue.'; return [getComputedStyle(document.getElementById('ftr-status')).textAlign, Math.round(r('#ftr [data-act="back"]').left - r('#ftr-status').right)]; });
  await go(p, 'a-q2'); const st2 = await p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); return [getComputedStyle(document.getElementById('ftr-status')).textAlign, Math.round(r('#ftr [data-act="next"]').left - r('#ftr-status').right)]; });
  assert.deepEqual([st1[0], st2[0]], ['right', 'right']); assert.ok(st1[1] <= 16 && st2[1] <= 16, st1 + ' ' + st2); check('[LY-06] the footer status sits right beside the buttons on story and assessment screens alike');
  await inject(p); await go(p, 'c4-trust'); await p.waitForFunction(() => document.querySelector('.t-beat.is-on .sf-lesson') && !__course.audio.playing);
  const hugged = await p.evaluate(() => { const c = document.querySelector('.t-beat.is-on .sf-lesson'), t = c.querySelector('.sf-lesson__text'), r = document.createRange(); r.selectNodeContents(t); const cs = getComputedStyle(c); return Math.round(c.getBoundingClientRect().right - r.getBoundingClientRect().right - parseFloat(cs.paddingRight)); });
  assert.ok(Math.abs(hugged) <= 3, 'the lesson card is ' + hugged + 'px wider than its text'); check('[LY-07] a lesson card on a scene is as wide as its words');
  await p.close();

  assert.equal(checks(), 4, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('a return visit: the gate, the Mute and Subtitles states, hovers and tooltips, the inbox subtitle @AU-13 @CT-03 @CT-04 @LY-04 @LY-08 @SH-01 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let p, d, gap;   // the older file's shared variables; a test uses those it needs
  // return visit
  p = await page({ width: 1280, height: 720 }); await go(p, 'c6-bridge'); await p.reload();
  assert.equal(await p.locator('#main h1').textContent(), 'Welcome back'); assert.ok((await p.textContent('#gate-go')).startsWith('Resume Chapter 6')); check('[SH-01] return visit: the gate says Welcome back');
  { const g = await p.evaluate(() => { const b = document.querySelector('#main > .t-gate__place-pic'); return { pic: !!b && b.querySelector('img').getAttribute('src') === SF.asset(COURSE.chapters[5].img), inert: !!b && b.hasAttribute('inert'), hidden: b && b.getAttribute('aria-hidden'), wave: !!document.querySelector('#main > .sf-wave'), scroll: document.documentElement.scrollHeight - innerHeight }; });
    assert.deepEqual(g, { pic: true, inert: true, hidden: 'true', wave: false, scroll: 0 }); check('[LY-08] [SH-37] a return to a chapter waits over that chapter’s opening picture, out of reach, and the gate does not scroll'); }
  /* the locked toggle's description: the words a screen reader hears on focus, before any press (AU-13); null when it has none */
  const why = () => p.evaluate(() => { const b = document.querySelector('[data-act="subs"]'), id = b.getAttribute('aria-describedby'), d = id && document.getElementById(id); return id ? (d ? d.textContent.trim() : 'missing #' + id) : null; });
  { await p.click('#gate-go'); await p.evaluate(() => __course.engine.go(1)); const bg = (s) => p.evaluate((s) => getComputedStyle(document.querySelector(s)).backgroundColor, s);
    await p.mouse.move(5, 300); const rest = await bg('[data-act="back"]'); await p.hover('[data-act="back"]'); await p.waitForTimeout(250); const over = await bg('[data-act="back"]');
    assert.notEqual(over, rest); assert.notEqual(over, 'rgb(255, 255, 255)');
    await p.click('[data-act="mute"]'); await p.mouse.move(5, 300); await p.waitForTimeout(250); const mRest = await bg('[data-act="mute"]'), sRest = await bg('[data-act="subs"]');
    await p.hover('[data-act="mute"]'); await p.waitForTimeout(250); assert.equal(await p.getAttribute('[data-act="mute"]', 'aria-pressed'), 'true'); const mOver = await bg('[data-act="mute"]'); assert.notEqual(mOver, mRest); assert.notEqual(mOver, over);
    await p.hover('[data-act="subs"]'); await p.waitForTimeout(250); assert.equal(await bg('[data-act="subs"]'), sRest);
    const lock = await p.evaluate(() => { const b = document.querySelector('[data-act="subs"]'); b.click(); const c = getComputedStyle(b, '::after'); return { dis: b.getAttribute('aria-disabled'), on: b.getAttribute('aria-pressed'), subs: __course.state.subtitles, cursor: getComputedStyle(b).cursor, tip: c.content.replace(/"/g, ''), shown: c.visibility }; });
    assert.deepEqual(lock, { dis: 'true', on: 'true', subs: true, cursor: 'not-allowed', tip: 'Subtitles stay on while sound is muted', shown: 'visible' });
    await p.waitForFunction(() => /Subtitles stay on/.test(document.getElementById('live').textContent));
    check('[AU-13] muted: Subtitles shows on and is locked; pressing it changes nothing, and a tip and an announcement say why');
    assert.equal(await why(), 'Subtitles stay on while sound is muted.');
    await p.click('[data-act="mute"]'); assert.equal(await p.getAttribute('[data-act="subs"]', 'aria-disabled'), null); assert.equal(await why(), null); await p.mouse.move(5, 300); await p.waitForTimeout(250); const sFree = await bg('[data-act="subs"]');
    await p.hover('[data-act="subs"]'); await p.waitForTimeout(250); assert.equal(await p.getAttribute('[data-act="subs"]', 'aria-pressed'), 'true'); assert.notEqual(await bg('[data-act="subs"]'), sFree);
    await p.click('[data-act="subs"]'); assert.equal(await p.getAttribute('[data-act="subs"]', 'aria-pressed'), 'false'); await p.click('[data-act="subs"]');
    check('[AU-13] unmuted: Subtitles can be switched off again');
    await p.click('[data-act="mute"]'); await p.mouse.move(5, 300);
    check('[CT-04] Back shows a hover on the white bar; pressed Mute and Subtitles show a hover too, in ink, not the pale fill'); }
  { const tip = (a) => p.evaluate((a) => { const e = document.querySelector('[data-act="' + a + '"]'), c = getComputedStyle(e, '::after'), r = e.getBoundingClientRect(); return c.content.replace(/"/g, '') + '|' + c.opacity + '|' + c.visibility; }, a);
    await p.mouse.move(5, 300); await p.waitForTimeout(300); assert.equal((await tip('replay')).split('|')[2], 'hidden');
    await p.hover('[data-act="replay"]'); await p.waitForTimeout(800); assert.equal(await tip('replay'), 'Replay|1|visible');
    await p.hover('[data-act="mute"]'); await p.waitForTimeout(800); assert.equal(await tip('mute'), 'Unmute|1|visible'); await p.click('[data-act="mute"]'); assert.equal((await tip('mute')).split('|')[0], 'Mute');
    await p.hover('[data-act="help"]'); await p.waitForTimeout(800); assert.equal(await tip('help'), 'Help|1|visible');
    await p.mouse.move(5, 300); await p.keyboard.press('Tab'); const f = await p.evaluate(() => { const e = document.activeElement, c = getComputedStyle(e, '::after'); return e.classList.contains('sf-icon-btn') ? c.visibility : 'n/a'; }); assert.ok(f === 'visible' || f === 'n/a');
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
    check('[CT-03] icon buttons show a tooltip with their own name on hover (Replay, Unmute/Mute, Help); it adds no scroll'); }
  { await p.click('[data-act="mute"]'); await go(p, 'c4-meet'); await p.waitForFunction(() => document.querySelector('#ftr [data-act="subs"][aria-disabled="true"]'));
    assert.equal(await why(), 'Subtitles stay on while sound is muted.');
    check('[AU-13] a screen that opens muted: the locked Subtitles toggle has its reason as its description, so a screen reader hears it on focus, before any press'); }
  { const tip = (a) => p.evaluate((a) => { const c = getComputedStyle(document.querySelector('#ftr [data-act="' + a + '"]'), '::after'); return c.visibility + '|' + c.fontSize; }, a);
    const shown = async (a) => (await tip(a)).split('|')[0];
    const tabTo = async (a) => { for (let i = 0; i < 40; i++) { await p.keyboard.press('Tab'); if (await p.evaluate((a) => document.activeElement && document.activeElement.getAttribute('data-act') === a && !!document.activeElement.closest('#ftr'), a)) return; } throw new Error('Tab never reached ' + a); };
    await p.mouse.move(5, 300);
    // keyboard focus: shown at 14 px; Escape hides it and leaves focus where it was; leaving and coming back shows it again
    await tabTo('replay'); await p.waitForTimeout(300); assert.equal(await tip('replay'), 'visible|14px');
    await p.keyboard.press('Escape'); await p.waitForTimeout(50); assert.equal(await shown('replay'), 'hidden');
    assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-act')), 'replay');
    await p.keyboard.press('Tab'); await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(300); assert.equal(await shown('replay'), 'visible');
    await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(300);
    // hover: Escape hides it without moving the pointer; the pointer leaving and coming back shows it again
    await p.hover('#ftr [data-act="mute"]'); await p.waitForTimeout(800); assert.equal(await shown('mute'), 'visible');
    await p.keyboard.press('Escape'); await p.waitForTimeout(50); assert.equal(await shown('mute'), 'hidden');
    await tabTo('mute'); await p.waitForTimeout(800); assert.equal(await shown('mute'), 'visible');   // reached by keyboard while the mouse still rests on it (the hover rule's 0.4 s delay applies)
    await p.evaluate(() => document.activeElement.blur());
    await p.mouse.move(5, 300); await p.waitForTimeout(300); await p.hover('#ftr [data-act="mute"]'); await p.waitForTimeout(800); assert.equal(await shown('mute'), 'visible');
    await p.mouse.move(5, 300); await p.waitForTimeout(300);
    // the locked toggle's tip after a press (no hover, no focus): 14 px, and Escape ends it before its 3 s
    await p.evaluate(() => document.querySelector('#ftr [data-act="subs"]').click()); assert.equal(await tip('subs'), 'visible|14px');
    await p.keyboard.press('Escape'); await p.waitForTimeout(50); assert.equal(await shown('subs'), 'hidden');
    assert.equal(await p.evaluate(() => document.querySelector('#ftr [data-act="subs"]').classList.contains('is-tip')), false);
    check('[CT-03] Escape hides a shown tip (on focus, under the pointer, after a press) without moving focus, and it shows again next time; tips are 14 px'); }
  { await go(p, 'c3-inbox'); await p.waitForSelector('.sf-subtitle'); const at = () => p.evaluate(() => { const s = document.querySelector('.sf-subtitle'); if (!s) return null; const r = s.getBoundingClientRect(), f = document.querySelector('.sf-footer').getBoundingClientRect(), side = document.querySelector('.t-pad').getBoundingClientRect(), mail = document.querySelector('.t-win__mail').getBoundingClientRect(); return { gap: Math.round(f.top - r.bottom), inSide: r.left >= side.left - 1 && r.right <= side.right + 1 && r.bottom <= side.bottom && r.left >= mail.right }; });
    const a = await at(); assert.ok(a.inSide && a.gap >= 8 && a.gap <= 64, 'inbox subtitle ' + JSON.stringify(a)); check('[LY-04] inbox: the subtitle sits over the note’s foot, beside the email and never over it, ' + a.gap + 'px above the footer'); }
  await p.close();
  assert.equal(checks(), 9, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('coming back to the Final Assessment: the gate names it, the screen has no notice row, and Leave shows no notice @SH-07 @SH-15 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let p, d, gap;   // the older file's shared variables; a test uses those it needs
  { const q = await page({ width: 1280, height: 720 }); await go(q, 'a-q3'); await q.reload();
    assert.deepEqual(await q.evaluate(() => [document.querySelector('.t-gate__place').textContent, document.getElementById('gate-go').textContent.trim()]), ['We’ve kept your place in the Final Assessment.', 'Resume Final Assessment']);
    await q.click('#gate-go'); assert.equal(await q.evaluate(() => [COURSE.screens[__course.engine.current].id, document.getElementById('notice').hidden].join()), 'a-q3,true');
    await q.evaluate(() => __course.engine.leave()); assert.equal(await q.locator('#main h1').textContent(), 'Your progress is saved.'); assert.equal(await q.evaluate(() => document.getElementById('notice').hidden), true);
    check('[SH-07 SH-15] coming back to the Final Assessment: the gate names it and Resume says it; the screen has no notice row; Leave shows no notice'); await q.close(); }
  assert.equal(checks(), 1, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('the start gate gives the minutes left on a return visit, and the closing screen resumes as "Resume course" @SH-07 @SH-13', async ({ browser }) => {
  const errors = [];
  const clock = (q) => q.evaluate(() => document.querySelectorAll('.sf-start__list li')[1].textContent.trim());
  const gateAt = async (ids) => { const q = await newPage(browser, { viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
    q.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); q.on('pageerror', e => errors.push(String(e)));
    await q.goto(base);
    if (ids.length) { await q.click('#gate-go'); for (const id of ids) await go(q, id); await q.reload(); }
    return q; };
  /* what the course data says is left from the chapter reached furthest (the saved furthest screen: once Chapter 6's bridge is done,
     which in some engines is before the reload, that is the next Chapter 6 screen), in full, the chapters after it, the assessment */
  const left = (q) => q.evaluate(() => { const S = COURSE.screens, from = S[Math.min(__course.state.data.m, S.length - 1)].chapter;
    return [from, COURSE.chapters.filter(c => c.n >= from).reduce((t, c) => t + c.min, 0) + COURSE.sections.find(s => s.key === 'assessment').min]; });
  let q = await gateAt([]);
  assert.equal(await clock(q), 'About ' + (await q.evaluate(() => COURSE.minutes)) + ' minutes. Your progress is saved as you go.'); check('[SH-07] first visit: the gate gives the whole course, "About 35 minutes."');
  await q.click('#gate-go'); await q.evaluate(() => __course.engine.go(0)); await q.reload();
  assert.equal(await clock(q), 'About ' + (await q.evaluate(() => COURSE.minutes)) + ' minutes left. Your progress is saved as you go.');
  check('[SH-07] coming back from Chapter 1’s first screen: "About 35 minutes left.", never more than the whole course (the chapters add up to more)'); await q.close();
  q = await gateAt(['c6-bridge']); const [from, five] = await left(q);
  assert.ok((from === 6 || from === 7) && five > 0 && five < 35, from + ' ' + five); assert.equal(await clock(q), 'About ' + five + ' minutes left. Your progress is saved as you go.');
  check('[SH-07] coming back to Chapter 6: "About N minutes left.", from the chapter reached furthest to Chapter 8, and the assessment'); await q.close();
  q = await gateAt(['c6-bridge', 'c2-triangle']); const [from2, again] = await left(q);
  assert.ok(from2 >= 6, String(from2)); assert.ok((await q.textContent('#gate-go')).startsWith('Resume Chapter 2')); assert.equal(await clock(q), 'About ' + again + ' minutes left. Your progress is saved as you go.');
  check('[SH-07] a place kept in Chapter 2 after reaching Chapter 6 is a revisit: the minutes left still count from the chapter reached furthest'); await q.close();
  q = await gateAt(['a-q3']);
  assert.equal(await clock(q), 'About ' + (await q.evaluate(() => COURSE.sections.find(s => s.key === 'assessment').min)) + ' minutes left. Your progress is saved as you go.');
  check('[SH-07] coming back to the Final Assessment: only its minutes are left'); await q.close();
  q = await gateAt(['z-closing']);
  assert.deepEqual(await q.evaluate(() => [document.querySelector('.t-gate__place').textContent, document.getElementById('gate-go').textContent.trim()]), ['We’ve kept your place in the closing screen.', 'Resume course']);
  assert.equal(await clock(q), 'Your progress is saved as you go.');
  check('[SH-07] coming back to the closing screen: the gate names it, its button reads "Resume course", and the clock line gives no minutes');
  await q.click('#gate-go'); const m = await q.evaluate(() => { const d = __course.state.data, was = d.m; d.m = COURSE.screens.findIndex(s => s.id === 'z-closing'); d.s = [40, 4, 0]; __course.engine.home(); return [was, d.m, COURSE.screens.length]; });   // reached, not yet done
  assert.equal((await q.textContent('#home-go', { timeout: 5000 })).trim(), 'Resume course', JSON.stringify(m)); check('[SH-13] course home with the closing screen as the furthest place (not passed): Resume reads "Resume course", not "Resume Closing"'); await q.close();
  assert.equal(checks(), 7, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('Course home from the Chapters menu at 1280 and 390 px: it stops the sound, opens home with focus on its heading, Resume returns to the furthest screen @SH-11 @SH-13 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let p, d, gap;   // the older file's shared variables; a test uses those it needs
  for (const [w, h] of [[1280, 720], [390, 780]]) { const q = await page({ width: w, height: h });
    /* opened with its narration playing and the menu opened in one step: in fast mode a line lasts 30 ms, so waiting for "playing" after a
       round trip could wait for ever */
    assert.equal(await q.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c4-meet'); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); const on = __course.audio.playing; document.querySelector('[data-act="chapters"]').click(); return on; }), true);
    const lay = await q.evaluate(() => { const x = document.querySelector('dialog[open]').getBoundingClientRect(), bs = [...document.querySelectorAll('dialog[open] .sf-dialog__actions .sf-btn')].map(e => ({ t: e.textContent.trim(), r: e.getBoundingClientRect() }));
      const by = (k) => bs.slice().sort((a, b) => a.r[k] - b.r[k]).map(e => e.t).join(' | '); return { row: bs.every(e => Math.abs(e.r.top - bs[0].r.top) < 2), x: by('left'), inside: bs.every(e => e.r.left >= x.left && e.r.right <= x.right && e.r.bottom <= x.bottom), focus: document.activeElement.getAttribute('aria-label') }; });
    assert.deepEqual(lay, { row: true, x: w > 767 ? 'Leave course | Course home' : 'Course home | Leave course', inside: true, focus: 'Close' });
    await q.click('dialog [data-home]'); await q.waitForTimeout(150);
    const hm = await q.evaluate(() => ({ dialogs: document.querySelectorAll('dialog').length, h1: document.querySelector('#main h1').id, focus: document.activeElement.id, go: document.getElementById('home-go').textContent.trim(), reset: !!document.getElementById('home-reset'), playing: __course.audio.playing, c: __course.state.data.c, footer: document.querySelector('.sf-footer').hidden }));
    assert.deepEqual(hm, { dialogs: 0, h1: 'home-t', focus: 'home-t', go: 'Resume Chapter 4', reset: true, playing: false, c: -1, footer: true });
    // pressed and read in one step: in fast mode the screen's line lasts 30 ms, and when it ends the furthest screen moves on
    assert.equal(await q.evaluate(() => { const m = __course.state.data.m; document.getElementById('home-go').click(); return __course.engine.current === Math.min(m, COURSE.screens.length - 1) && COURSE.screens[__course.engine.current].chapter; }), 4);
    check('[SH-13 SH-11] ' + w + ' px: Chapters menu has Course home (' + lay.x + '); it stops the sound, opens home with focus on its heading, and Resume returns to the furthest screen reached'); await q.close(); }
  assert.equal(checks(), 2, 'not every named check ran');
  assert.deepEqual(errors, []);
});

/* SH-25 when the next screen is slow to draw (a busy phone, a loaded runner): the second click of a double click waits in the queue while the
   screen draws, and runs after it. A press is judged by when it was made (its timeStamp), so it still moves one screen only; a deliberate
   press after the hold moves on, whatever count the browser gave it (a slow double-click setting, a dwell or switch clicker). */
test('a double click on Next moves one screen also when the next screen takes long to draw; a later press moves on @SH-25 @SH-18', async ({ browser }) => {
  const errors = [], p = await newPage(browser, { viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  p.on('pageerror', e => errors.push(String(e)));
  await p.goto(courseUrl('')); await p.click('#gate-go'); await p.locator('#home-t').waitFor();   // real timing: the double-click hold is on
  await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c1-intro'); __course.state.data.m = i + 4; __course.engine.go(i);
    const t = SF.templates[COURSE.screens[i + 1].template], draw = t.render;
    t.render = function () { const end = Date.now() + 700; while (Date.now() < end); t.render = draw; return draw.apply(this, arguments); }; });   // 0.7 s to draw
  await p.waitForTimeout(600);
  const b = await p.locator('#ftr [data-act="next"]').boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
  await Promise.all([p.mouse.click(x, y), new Promise(r => setTimeout(r, 120)).then(() => p.mouse.click(x, y))]);   // the second while the next screen draws
  await p.waitForTimeout(300);
  const at = () => p.evaluate(() => COURSE.screens[__course.engine.current].id);
  assert.equal(await at(), 'c1-who', 'a double click during a slow draw moved more than one screen');
  check('[SH-25] a double click on Next while the next screen takes 0.7 s to draw moves one screen only');
  await p.waitForTimeout(500);
  await p.locator('#ftr [data-act="next"]').dispatchEvent('click', { detail: 3 });   // a deliberate press, counted high by the browser
  await p.waitForTimeout(300);
  assert.equal(await at(), 'c2-intro', 'a press after the hold did not move on');
  check('[SH-25] a press after the hold moves on, whatever count the browser gave it');
  assert.deepEqual(errors, []); await p.close();
});
