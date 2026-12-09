// The end of the course: the Final Takeaways (takeaways.js, TK-01 to TK-05), the closing screen and Finish with the Course complete card
// (closing.js, engine.js finish(); FN-01 to FN-05), drawn to the board "After Chapter 8" (approved 6 Dec 2026). Each cue is reached by the
// screen's own hooks with the narration held, as the narration would call them. What Finish tells the LMS is in lms.spec.cjs.
'use strict';
const { test, expect } = require('@playwright/test');
const { SIZES, openCourse, goTo, settle } = require('./helpers.cjs');

test.describe.configure({ timeout: 120000 });

async function open(page, size = SIZES.desktop, query = 'fast=1') {
  await page.setViewportSize(size);
  await page.addInitScript(() => { window.close = () => { window.__closeAsked = true; }; });   // Finish closes the window; Firefox under automation would really close the page (helpers.cjs keepOpen)
  const errors = await openCourse(page, query);
  await page.locator('#gate-go').click();
  await page.locator('#home-t').waitFor();
  return errors;
}
/* the narration held: SF.audio.play keeps its lines in window.__n, and line(i, f) calls the screen's own hooks as the narration would */
const hold = page => page.evaluate(() => { const A = __course.audio; if (!A.__play) A.__play = A.play; A.play = function (lines, o) { window.__n = { lines, o }; }; });
const line = (page, i, f) => page.evaluate(([i, f]) => { __n.o.onLine && __n.o.onLine(__n.lines[i], i); if (f !== undefined && __n.o.onProgress) __n.o.onProgress(__n.lines[i], i, f); }, [i, f]);
const end = page => page.evaluate(() => { const cb = __n.o.onEnd; __n.o.onEnd = null; if (cb) cb(); });
/* the share of line k of the takeaways at which a phrase starts (where its cue is) */
const at = (page, k, phrase) => page.evaluate(([k, p]) => SF.words.startOf(p, COURSE.screens.find(s => s.id === 't-takeaways').vo[k].text), [k, phrase]);
const on = page => page.evaluate(() => [...document.querySelectorAll('.t-tk__card')].map(c => c.classList.contains('is-on') ? 1 : 0).join(''));
const rt = page => page.evaluate(() => { const r = document.querySelector('.t-tk__rt'); return (r.classList.contains('is-go') ? 'go' : '') + (r.classList.contains('is-stop') ? '+stop' : ''); });
const scroll = page => page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
const foot = page => page.evaluate(() => { const n = document.querySelector('[data-act="next"]'); return { label: n.textContent.trim(), locked: n.hasAttribute('aria-disabled') }; });
/* the course as a learner who has passed with 90% and reached the closing screen (or upTo, a first visit there) */
const passed = (page, upTo = 'z-closing') => page.evaluate(id => { const d = __course.state.data; d.s = [90, 1, 1]; d.m = Math.max(d.m, COURSE.screens.findIndex(s => s.id === id)); }, upTo);
/* a fake SCORM 2004 LMS with only a learner's name, and a mode ('review' for a review visit, LMS-23); the course needs nothing else of it here */
function nameLMS(o) {
  const name = typeof o === 'string' ? o : o.name;
  window.COURSE_CFG = Object.assign({ version: '2004', passMark: 0.8 }, window.COURSE_CFG || {}, { version: '2004' });
  const store = { 'cmi.learner_name': name }; if (o.mode) store['cmi.mode'] = o.mode; window.__refuse = o.refuse || null; window.__failCommit = false; window.__store = store; window.__terminated = 0;
  const t = () => 'true';
  window.API_1484_11 = { Initialize: t, Terminate: () => { window.__terminated++; return 'true'; }, GetValue: k => store[k] == null ? '' : String(store[k]), SetValue: (k, v) => { if (k === window.__refuse) return 'false'; store[k] = String(v); return 'true'; },
    Commit: () => window.__failCommit ? 'false' : 'true', GetLastError: () => '0', GetErrorString: () => '', GetDiagnostic: () => '' };
}

test.describe('with motion off', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the takeaways: dark, the picture hidden, five cards in the narration’s words with their cue icons, "honest employees" marked; Chapter 3’s approval card on the last; no subtitle bar @TK-01 @TK-03 @LY-13', async ({ page }) => {
    const errors = await open(page); await passed(page); await goTo(page, 't-takeaways');
    const r = await page.evaluate(() => {
      const sc = COURSE.screens.find(s => s.id === 't-takeaways'), key = COURSE.screens.find(s => s.id === 'c3-key'), main = document.getElementById('main');
      const sent = t => t.match(/[^.!?]+[.!?]+(\s|$)/g).map(s => s.trim());
      return { theme: document.body.dataset.theme, h1: main.querySelector('h1').textContent, h1Hidden: main.querySelector('h1').className, focus: document.activeElement === main.querySelector('h1'),
        vo: sc.vo.map(v => v.id).join(), cards: [...document.querySelectorAll('.t-tk__card p')].map(p => p.textContent),
        want: [sent(sc.vo[0].text)[0], sent(sc.vo[0].text)[1], sent(sc.vo[1].text)[0], sent(sc.vo[1].text)[1], sc.vo[2].text],
        list: document.querySelector('.t-tk__list').tagName, icons: [...document.querySelectorAll('.t-tk__n')].map(n => n.getAttribute('aria-hidden')).join(),
        mark: document.querySelector('.t-tk__mark').textContent, pic: document.querySelector('.t-tk__pic').getAttribute('aria-hidden'), alts: [...document.querySelectorAll('.t-tk__pic img')].every(i => i.getAttribute('alt') === ''),
        worded: main.classList.contains('sf-main--worded'), bar: [...main.querySelectorAll('.sf-subtitle')].some(s => !s.hidden),
        rt: document.querySelector('.t-tk__rt').getAttribute('aria-hidden'), inLast: !!document.querySelector('.t-tk__card--last .t-tk__rt'),
        checks: [...document.querySelectorAll('.t-tk__rt .t-rt__checks li')].map(l => l.textContent), keyChecks: key.checks, btn: document.querySelector('.t-tk__rt .t-rt__btn').textContent, keyBtn: key.button };
    });
    expect(r.theme).toBe('dark'); expect(r.h1).toBe('Final Takeaways'); expect(r.h1Hidden).toContain('sf-visually-hidden'); expect(r.focus).toBe(true);
    expect(r.vo).toBe('C9-01,C9-02,C9-03'); expect(r.cards).toEqual(r.want); expect(r.list).toBe('OL'); expect(r.icons).toBe('true,true,true,true,true');
    expect(r.mark).toBe('honest employees'); expect(r.pic).toBe('true'); expect(r.alts).toBe(true);
    expect(r.worded).toBe(true); expect(r.bar).toBe(false);
    expect(r.rt).toBe('true'); expect(r.inLast).toBe(true); expect(r.checks).toEqual(r.keyChecks); expect(r.btn).toBe(r.keyBtn);
    expect(errors).toEqual([]);
  });

  test('each card comes with its sentence and stays; the pointer comes as C9-03 starts and the checks tick at "you’ve done your checks"; Replay starts again from the first card; a later visit shows the end at once @TK-02 @TK-03 @TK-04', async ({ page }) => {
    const errors = await open(page); await passed(page, 't-takeaways'); await hold(page); await goTo(page, 't-takeaways');
    expect(await on(page)).toBe('00000');
    const s2 = await at(page, 0, 'Submit accurate information'), s4 = await at(page, 1, 'Following them'), stop = await at(page, 2, 'you’ve done your checks');
    await line(page, 0, 0); expect(await on(page)).toBe('10000');
    await line(page, 0, s2 - 0.01); expect(await on(page)).toBe('10000');
    await line(page, 0, s2); expect(await on(page)).toBe('11000');
    await line(page, 1, 0); expect(await on(page)).toBe('11100');
    await line(page, 1, s4); expect(await on(page)).toBe('11110');
    await line(page, 2, 0); expect(await on(page)).toBe('11111'); expect(await rt(page)).toBe('go');
    await line(page, 2, stop - 0.01); expect(await rt(page)).toBe('go');
    await line(page, 2, stop); expect(await rt(page)).toBe('go+stop');
    expect(await page.evaluate(() => document.querySelector('.t-tk').classList.contains('is-key'))).toBe(true);
    await line(page, 0, 0); expect(await on(page)).toBe('10000'); expect(await rt(page)).toBe('');   // Replay: from the first card again
    await end(page); expect((await foot(page)).locked).toBe(false);
    await hold(page); await goTo(page, 'z-closing'); await goTo(page, 't-takeaways');   // a later visit
    expect(await on(page)).toBe('11111'); expect(await rt(page)).toBe('go+stop');
    expect(await page.evaluate(() => document.querySelector('.t-tk').classList.contains('t-tk--seen') && document.querySelector('.t-tk__rt').classList.contains('t-rt--seen'))).toBe(true);
    expect(errors).toEqual([]);
  });

  for (const [name, size, desk] of [['1280×720', SIZES.desktop, true], ['1366×640', { width: 1366, height: 640 }, true], ['1024×700', { width: 1024, height: 700 }, true], ['1024×768', { width: 1024, height: 768 }, true],
    ['768×1024', SIZES.tablet, false], ['390×664', SIZES.phone, false], ['320×568', { width: 320, height: 568 }, false]]) {
    test(`at ${name}: the takeaways ${desk ? 'fit with no scroll, every card whole' : 'scroll down, never sideways'}; the closing ${desk || size.width >= 768 ? 'fits with no scroll' : 'never scrolls sideways'}, Finish in the footer @TK-05 @FN-02`, async ({ page }) => {
      const errors = await open(page, size); await passed(page); await goTo(page, 't-takeaways');
      await page.waitForFunction(() => document.querySelectorAll('.t-tk__card.is-on').length === 5);
      await page.waitForFunction(() => [...document.querySelectorAll('.t-tk__pic img')].every(i => i.complete));
      expect(await sideways(page)).toBe(false);
      if (desk) {
        expect(await scroll(page)).toBeLessThanOrEqual(0);
        const cut = await page.evaluate(() => { const m = document.getElementById('main').getBoundingClientRect(); return [...document.querySelectorAll('.t-tk__card')].filter(c => { const b = c.getBoundingClientRect(); return b.top < m.top - 1 || b.bottom > m.bottom + 1; }).length; });
        expect(cut).toBe(0);
      }
      await goTo(page, 'z-closing'); await page.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
      expect(await sideways(page)).toBe(false);
      if (size.width >= 768) expect(await scroll(page)).toBeLessThanOrEqual(0);
      expect((await foot(page)).label).toBe('Finish');
      expect(errors).toEqual([]);
    });
  }

  test('the closing: light, the badge, C9-04 as the heading, the done line with the best score, the ten areas; Finish locked until C9-04 is heard, open at once later @FN-01 @FN-02', async ({ page }) => {
    const errors = await open(page); await passed(page); await hold(page); await goTo(page, 'z-closing');
    const r = await page.evaluate(() => ({ theme: document.body.dataset.theme || '', h1: document.querySelector('#main h1').textContent, focus: document.activeElement === document.querySelector('#main h1'),
      vo: COURSE.screens.find(s => s.id === 'z-closing').vo.map(v => v.id + ':' + v.text).join(), badge: document.querySelector('.t-close__badge').textContent, done: document.querySelector('.t-close__done').textContent,
      areas: document.querySelectorAll('.t-close__areas li').length, areasHidden: document.querySelector('.t-close__areas').getAttribute('aria-hidden'), pic: document.querySelector('.t-close__pic').getAttribute('aria-hidden'),
      worded: document.getElementById('main').classList.contains('sf-main--worded') }));
    expect(r.theme).not.toBe('dark'); expect(r.vo).toBe('C9-04:Thank you for completing this course.'); expect(r.h1).toBe('Thank you for completing this course.'); expect(r.focus).toBe(true);
    expect(r.badge).toBe('Course complete'); expect(r.done).toBe('You’ve completed the course and passed the Final Assessment with 90%.');
    expect(r.areas).toBe(10); expect(r.areasHidden).toBe('true'); expect(r.pic).toBe('true'); expect(r.worded).toBe(true);
    expect(await foot(page)).toEqual({ label: 'Finish', locked: true });
    await line(page, 0, 0); expect(await page.evaluate(() => document.querySelector('.t-close').classList.contains('is-on'))).toBe(true);
    await end(page); expect(await foot(page)).toEqual({ label: 'Finish', locked: false });
    await goTo(page, 't-takeaways'); await goTo(page, 'z-closing');
    expect(await foot(page)).toEqual({ label: 'Finish', locked: false });
    expect(await page.evaluate(() => document.querySelector('.t-close').classList.contains('t-close--seen'))).toBe(true);
    expect(errors).toEqual([]);
  });

  test('Finish: the course is finished and saved, the chrome goes, the Course complete card with the course title in place of a name; a second press does nothing; a reopened course opens on course home, complete @FN-03 @FN-04 @FN-05', async ({ page }) => {
    const errors = await open(page); await passed(page); await goTo(page, 'z-closing');
    await page.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
    await page.click('[data-act="next"]'); await page.locator('.t-byeb').waitFor();
    const r = await page.evaluate(() => ({ h1: document.querySelector('#main h1').textContent, focus: document.activeElement === document.querySelector('#main h1'), theme: document.body.dataset.theme,
      card: document.querySelector('.t-byeb__card').dataset.theme, name: document.querySelector('.t-byeb__name').textContent, course: document.querySelector('.t-byeb__course').textContent,
      day: document.querySelector('.t-byeb__day').textContent, iso: document.querySelector('.t-byeb__day').getAttribute('datetime'), today: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
      done: document.querySelector('.t-byeb__done').textContent, close: document.querySelector('.t-byeb__close').textContent, seal: document.querySelector('.t-byeb__seal').getAttribute('aria-hidden'),
      closeAsked: window.__closeAsked === true, hdr: document.getElementById('hdr').hidden, ftr: document.getElementById('ftr').hidden, playing: __course.audio.playing, f: __course.state.data.f, c: __course.state.data.c,
      saved: JSON.parse(__course.state.serialize()), title: COURSE.title, org: COURSE.org }));
    expect(r.h1).toBe('Course complete'); expect(r.focus).toBe(true); expect(r.theme).toBe('dark'); expect(r.card).toBe('light'); expect(r.seal).toBe('true');
    expect(r.name).toBe(r.title); expect(r.course).toBe(r.org + r.today); expect(r.day).toBe(r.today); expect(new Date(r.iso + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })).toBe(r.today);
    expect(r.done).toBe('You’ve completed the course and passed the Final Assessment with 90%.'); expect(r.close).toBe('You can close this window.');
    expect(r.closeAsked).toBe(true); expect(r.hdr).toBe(true); expect(r.ftr).toBe(true); expect(r.playing).toBe(false); expect(r.f).toBe(1); expect(r.c).toBe(-1); expect(r.saved.c).toBe('');
    const html = await page.evaluate(() => document.getElementById('main').innerHTML);
    await page.evaluate(() => __course.engine.finish()); expect(await page.evaluate(() => document.getElementById('main').innerHTML)).toBe(html);   // runs once
    await page.reload(); await page.locator('#gate-go').waitFor();
    expect((await page.textContent('#gate-t'))).toBe('Welcome back'); expect((await page.textContent('#gate-go')).trim()).toBe('Resume course');
    await page.click('#gate-go'); await page.locator('#home-t').waitFor();
    expect(await page.evaluate(() => document.querySelector('#main').textContent.includes('Course complete'))).toBe(true);
    expect(errors).toEqual([]);
  });

  for (const [what, given, want] of [['a name from the LMS, "Last, First" turned round', 'Tan, Mei Ling', 'Mei Ling Tan'],
    ['a name with markup, shown as text', '<b>Lee</b> & <i>Ana</i>', '<b>Lee</b> & <i>Ana</i>'],
    ['a name over 80 characters, cut with an ellipsis', 'A'.repeat(50) + ' ' + 'B'.repeat(50), 'A'.repeat(50) + ' ' + 'B'.repeat(28) + '…'],
    ['a long name cut beside a character outside the BMP, never half of it', 'A'.repeat(78) + '\u{1F600}' + 'B'.repeat(10), 'A'.repeat(78) + '\u{1F600}…']]) {
    test(`the Course complete card with ${what} @FN-04`, async ({ page }) => {
      await page.addInitScript(nameLMS, given);
      const errors = await open(page, SIZES.phone); await passed(page); await goTo(page, 'z-closing');
      await page.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
      await page.click('[data-act="next"]'); await page.locator('.t-byeb').waitFor();
      const r = await page.evaluate(() => ({ name: document.querySelector('.t-byeb__name').textContent, tags: document.querySelectorAll('.t-byeb__name *').length, title: document.querySelector('.t-byeb__course b').textContent,
        saved: JSON.stringify(__store), sideways: document.documentElement.scrollWidth > innerWidth, terminated: window.__terminated }));
      expect(r.name).toBe(want); expect(r.tags).toBe(0); expect(r.title).toBe(await page.evaluate(() => COURSE.title));
      expect(r.saved.includes('"cmi.suspend_data"')).toBe(true); expect(JSON.parse(JSON.parse(r.saved)['cmi.suspend_data']).learner).toBeUndefined();   // the name is never saved by the course
      expect(r.sideways).toBe(false); expect(r.terminated).toBe(1);
      expect(errors).toEqual([]);
    });
  }

  test('a double click on the takeaways’ Next, on a later visit (Finish open at once), opens the closing and does not press Finish @FN-03', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, ''); await passed(page); await page.evaluate(() => { __course.state.data.m = COURSE.screens.length; });   // everything seen: the real double-click guard (no fast mode)
    await hold(page); await goTo(page, 't-takeaways'); await page.waitForTimeout(700);
    await page.dblclick('[data-act="next"]');
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => ({ id: COURSE.screens[__course.engine.current].id, byeb: !!document.querySelector('.t-byeb'), ftr: document.getElementById('ftr').hidden, f: __course.state.data.f })))
      .toEqual({ id: 'z-closing', byeb: false, ftr: false, f: 0 });
    await page.waitForTimeout(500); await page.click('[data-act="next"]'); await page.locator('.t-byeb').waitFor();   // a press of its own still finishes
    expect(errors).toEqual([]);
  });

  test('Finish sends a pass the LMS never took, and ends nothing while the LMS still refuses it or the save fails; pressed again once it is taken, it finishes @FN-03', async ({ page }) => {
    await page.addInitScript(nameLMS, { name: 'Tan, Mei Ling', refuse: 'cmi.completion_status' });
    const errors = await open(page);
    /* every answer right, but the pass not recorded (the LMS refused it at the result): best score 0, not passed */
    await page.evaluate(() => { const d = __course.state.data; SF.assessment.questions().forEach(q => { d.a[q.id] = q.correct; }); d.s = [0, 0, 0]; d.m = COURSE.screens.findIndex(s => s.id === 'z-closing'); });
    await goTo(page, 'z-closing'); await page.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
    const state = () => page.evaluate(() => ({ byeb: !!document.querySelector('.t-byeb'), id: COURSE.screens[__course.engine.current].id, ftr: document.getElementById('ftr').hidden, terminated: window.__terminated,
      warn: !!document.querySelector('#notice .sf-notice'), f: __course.state.data.f, s: __course.state.data.s.join(), status: __store['cmi.completion_status'] || '' }));
    await page.click('[data-act="next"]'); await page.waitForTimeout(200);
    expect(await state()).toMatchObject({ byeb: false, id: 'z-closing', ftr: false, terminated: 0, warn: true, f: 0, s: '0,0,0' });   // still refused: nothing ended
    await page.evaluate(() => { window.__refuse = null; window.__failCommit = true; });   // the pass is taken now, but the save's commit fails
    await page.click('[data-act="next"]'); await page.waitForTimeout(200);
    expect(await state()).toMatchObject({ byeb: false, id: 'z-closing', terminated: 0, warn: true, f: 0 });
    await page.evaluate(() => { window.__failCommit = false; });
    await page.click('[data-act="next"]'); await page.locator('.t-byeb').waitFor();
    expect(await state()).toMatchObject({ byeb: true, terminated: 1, warn: false, f: 1, s: '100,1,1', status: 'completed' });
    expect(await page.textContent('.t-byeb__done')).toBe('You’ve completed the course and passed the Final Assessment with 100%.');
    expect(errors).toEqual([]);
  });

  test('Finish after the session has already ended (the page was hidden, then shown again) still shows the Course complete card @FN-03', async ({ page }) => {
    await page.addInitScript(nameLMS, { name: 'Tan, Mei Ling' });
    const errors = await open(page); await passed(page); await goTo(page, 'z-closing');
    await page.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));   // as a bfcache restore or a cancelled unload leaves it: the session is over
    expect(await page.evaluate(() => window.__terminated)).toBe(1);
    await page.click('[data-act="next"]'); await page.locator('.t-byeb').waitFor();
    expect(await page.evaluate(() => ({ terminated: window.__terminated, h1: document.activeElement.textContent }))).toEqual({ terminated: 1, h1: 'Course complete' });
    expect(errors).toEqual([]);
  });

  test('Finish in a review visit: "You’ve finished the review." on the light goodbye card, nothing recorded @FN-04 @SH-39', async ({ page }) => {
    await page.addInitScript(nameLMS, { name: 'Tan, Mei Ling', mode: 'review' });
    const errors = await open(page); await passed(page); await goTo(page, 'z-closing');
    await page.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
    await page.click('[data-act="next"]');
    await expect(page.locator('#main .t-bye h1')).toHaveText('You’ve finished the review.');
    await expect(page.locator('#main .t-bye__body')).toHaveText('Nothing from this visit is recorded, so your record stays as it was.');
    expect(await page.evaluate(() => ({ theme: document.body.dataset.theme || '', byeb: !!document.querySelector('.t-byeb'), view: __course.scorm.viewOnly, sets: Object.keys(__store).filter(k => !['cmi.learner_name', 'cmi.mode', 'adl.nav.request'].includes(k)) })))
      .toEqual({ theme: '', byeb: false, view: true, sets: [] });
    expect(errors).toEqual([]);
  });
});

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('Pause holds the takeaways at real timing: the cards so far stay, the next waits, the picture stops; Play lets them go on @TK-02 @AU-03', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, ''); await passed(page, 't-takeaways'); await goTo(page, 't-takeaways');
    await page.waitForFunction(() => document.querySelectorAll('.t-tk__card.is-on').length === 1 && __course.audio.playing);
    await page.click('#ftr [data-act="pause"]');
    const held = () => page.evaluate(() => ({ on: document.querySelectorAll('.t-tk__card.is-on').length, plate: document.querySelector('.t-tk__plate').getAnimations().map(a => a.playState).join() || 'none' }));
    const a = await held(); await page.waitForTimeout(7000); const b = await held();   // longer than the rest of C9-01's first sentence
    expect(b.on).toBe(a.on); expect(['paused', 'none']).toContain(b.plate);
    await page.click('#ftr [data-act="pause"]');
    await page.waitForFunction(n => document.querySelectorAll('.t-tk__card.is-on').length > n, a.on, { timeout: 15000 });
    expect(errors).toEqual([]);
  });

  test('Replay on the takeaways, first and later visit: the cards fade out and come back with their sentences; the picture stays at rest, its key thing forward @TK-04 @TK-02', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, ''); await passed(page, 't-takeaways'); await hold(page); await goTo(page, 't-takeaways');
    await page.evaluate(() => __n.lines.forEach((l, i) => { __n.o.onLine(l, i); __n.o.onProgress(l, i, 1); }));
    expect(await settle(page, '.t-tk', 15000), 'at rest').toBe(true);   // waited for, not slept for (a loaded WebKit can draw no frame for a second)
    const replay = () => page.evaluate(() => {
      const key = document.querySelector('.t-tk__key'), card = document.querySelectorAll('.t-tk__card')[1], before = getComputedStyle(key).transform;
      __n.o.onLine(__n.lines[0], 0); __n.o.onProgress(__n.lines[0], 0, 0);   // Replay: the first line again
      const fade = card.getAnimations().filter(a => a instanceof CSSTransition && a.transitionProperty === 'opacity').length;
      return { key: getComputedStyle(key).transform === before, keyForward: before !== 'none', fade, op: +getComputedStyle(card).opacity, on: document.querySelectorAll('.t-tk__card.is-on').length,
        plate: document.querySelector('.t-tk__plate').getAnimations().filter(a => a.playState === 'running').length, again: document.querySelector('.t-tk').classList.contains('t-tk--again'), ticks: document.querySelector('.t-tk__rt').classList.contains('is-stop') };
    });
    expect(await replay()).toEqual({ key: true, keyForward: true, fade: 1, op: 1, on: 1, plate: 0, again: false, ticks: true });   // first visit: the card fades from where it was, its approval card as it was
    await page.waitForTimeout(700); expect(await page.evaluate(() => document.querySelector('.t-tk__rt').classList.contains('is-stop'))).toBe(false);   // reset once faded
    await page.evaluate(() => __n.o.onEnd && __n.o.onEnd()); await hold(page); await goTo(page, 'z-closing'); await hold(page); await goTo(page, 't-takeaways');   // a later visit
    await page.waitForTimeout(300);
    await page.evaluate(() => { __n.o.onLine(__n.lines[0], 0); __n.o.onProgress(__n.lines[0], 0, 0.5); });   // Play on a later visit: the lines play again and the screen keeps its end
    expect(await page.evaluate(() => document.querySelectorAll('.t-tk__card.is-on').length)).toBe(5);
    expect(await replay()).toEqual({ key: true, keyForward: true, fade: 1, op: 1, on: 1, plate: 0, again: true, ticks: true });
    await page.waitForTimeout(100);
    expect(await page.evaluate(() => [...document.querySelectorAll('.t-tk__key, .t-tk__glow')].flatMap(e => e.getAnimations()).filter(a => a.playState === 'running').length)).toBe(0);
    expect(errors).toEqual([]);
  });

  for (const [name, size] of [['960×540 (200% zoom)', { width: 960, height: 540 }], ['844×390 (a phone on its side)', { width: 844, height: 390 }]]) {
    test(`at ${name}: each takeaway card that arrives out of view is brought into view @TK-04`, async ({ page }) => {
      const errors = await open(page, size, ''); await passed(page, 't-takeaways'); await hold(page); await goTo(page, 't-takeaways');
      const cues = [[0, 0], [0, await at(page, 0, 'Submit accurate information')], [1, 0], [1, await at(page, 1, 'Following them')], [2, 0]];
      const seen = [];
      for (const [i, f] of cues) { await line(page, i, f); await page.waitForTimeout(1200);
        seen.push(await page.evaluate(() => { const c = [...document.querySelectorAll('.t-tk__card.is-on')].pop(); return SF.chrome.clear(c); })); }
      expect(seen).toEqual([true, true, true, true, true]);
      expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
      expect(errors).toEqual([]);
    });
  }

  test('a phone, a later visit, scrolled to the end: Play, then Replay brings the first card back into view as it returns @TK-04', async ({ page }) => {
    const errors = await open(page, SIZES.phone, ''); await passed(page); await hold(page); await goTo(page, 't-takeaways');
    await page.waitForTimeout(300); await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await page.evaluate(() => { __n.o.onLine(__n.lines[0], 0); __n.o.onProgress(__n.lines[0], 0, 0.5); });   // Play: the screen keeps its end
    await page.evaluate(() => { __n.o.onLine(__n.lines[0], 0); __n.o.onProgress(__n.lines[0], 0, 0); });     // Replay: the first card again
    // brought back into view as it returns: waited for, not slept for (a busy CI runner can take longer than 1.2 s)
    expect(await page.waitForFunction(() => SF.chrome.clear(document.querySelector('.t-tk__card.is-on')), null, { timeout: 5000 }).then(() => true, () => false)).toBe(true);
    expect(errors).toEqual([]);
  });

  test('844×390, keyboard focus on Replay in a footer that scrolls with the page: the cards do not move the page, so the focused control stays in view @TK-04', async ({ page }) => {
    const errors = await open(page, { width: 844, height: 390 }, ''); await passed(page, 't-takeaways'); await hold(page); await goTo(page, 't-takeaways');
    expect(await page.evaluate(() => getComputedStyle(document.getElementById('ftr')).position)).toBe('static');
    await page.focus('#ftr [data-act="replay"]'); await page.waitForTimeout(300); const y0 = await page.evaluate(() => scrollY);   // focusing it brings the footer into view
    for (const [i, f] of [[0, 0], [1, 0], [2, 0]]) { await line(page, i, f); await page.waitForTimeout(900); }
    const r = await page.evaluate(() => { const b = document.activeElement.getBoundingClientRect(); return { act: document.activeElement.dataset.act, y: scrollY, inView: b.top >= 0 && b.bottom <= innerHeight }; });
    expect(r).toEqual({ act: 'replay', y: y0, inView: true });
    expect(errors).toEqual([]);
  });

  for (const [name, size] of [['390×664', SIZES.phone], ['320×568', { width: 320, height: 568 }], ['960×540', { width: 960, height: 540 }]]) {
    test(`at ${name}: while the approval card's pointer travels, the page never widens or grows (it stays inside its card) @TK-05 @LY-03`, async ({ page }) => {
      const errors = await open(page, size, ''); await passed(page, 't-takeaways'); await hold(page); await goTo(page, 't-takeaways');
      for (const i of [0, 1, 2]) await line(page, i, 0);   // the last card, and the pointer's travel (from 0.3 s, 1.9 s)
      const r = await page.evaluate(() => new Promise(res => { const de = document.documentElement, h0 = de.scrollHeight, t0 = performance.now(); let wide = 0, grow = 0;
        (function f() { wide = Math.max(wide, de.scrollWidth - innerWidth); grow = Math.max(grow, de.scrollHeight - h0); if (performance.now() - t0 < 2600) requestAnimationFrame(f); else res({ wide, grow, ran: document.querySelector('.t-tk__rt .t-rt__ptr').getAnimations().length > 0 || document.querySelector('.t-tk__rt').classList.contains('is-go') }); })(); }));
      expect(r).toEqual({ wide: 0, grow: 0, ran: true });
      expect(errors).toEqual([]);
    });
  }

  test('the takeaways and the closing move only on their cues and are at rest within 5 s @TK-02 @FN-01', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, ''); await passed(page, 't-takeaways'); await hold(page); await goTo(page, 't-takeaways');
    await page.evaluate(() => __n.lines.forEach((l, i) => { __n.o.onLine(l, i); __n.o.onProgress(l, i, 1); }));
    await page.waitForTimeout(150);
    const longest = () => page.evaluate(() => Math.max(0, ...document.getAnimations().filter(a => a instanceof CSSAnimation || a instanceof CSSTransition).filter(a => a.effect.target.closest('#main'))
      .map(a => { const t = a.effect.getComputedTiming(); return t.endTime === Infinity ? Infinity : t.endTime - (a.currentTime || 0); })));
    expect(await longest()).toBeLessThan(5000);
    await hold(page); await goTo(page, 'z-closing'); await line(page, 0, 0); await page.waitForTimeout(150);
    expect(await page.evaluate(() => document.querySelector('.t-close__badge').getAnimations().length)).toBeGreaterThan(0);
    expect(await longest()).toBeLessThan(5000);   // the picture's slow push is sf-dur-drift (4.5 s); every other cue ends by 1.6 s
    expect(errors).toEqual([]);
  });
});
