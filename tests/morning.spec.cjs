// Chapter 3, Review and Approval Carry Responsibility: one busy morning (chain.js, desk.js, routine.js; spec DK-01 to DK-15, IB-01 to IB-11;
// board "Chapter 3 redesign", approved 6 Dec 2026). Replaces tests/inbox.spec.cjs (the T04 mail client and the T03 scenes of the older chapter).
// Cues are reached by the screen's own hooks with the narration held, as the narration would call them; the walk-through uses the course's own
// narration in the fast mode.
'use strict';
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const { SIZES, openCourse, goTo, settle } = require('./helpers.cjs');

test.describe.configure({ timeout: 240000 });
async function open(page, size, query = 'fast=1') {
  await page.setViewportSize(size);
  const errors = await openCourse(page, query);
  await page.locator('#gate-go').click();
  await page.locator('#home-t').waitFor();
  return errors;
}
/* the narration held: SF.audio.play keeps its lines in window.__n, and line(i, f) calls the screen's own hooks as the narration would */
const hold = page => page.evaluate(() => { const A = __course.audio; if (!A.__play) A.__play = A.play; A.play = function (lines, o) { window.__n = { lines, o }; }; });
const unhold = page => page.evaluate(() => { const A = __course.audio; if (A.__play) A.play = A.__play; });
const line = (page, i, f) => page.evaluate(([i, f]) => { __n.o.onLine && __n.o.onLine(__n.lines[i], i); if (f !== undefined && __n.o.onProgress) __n.o.onProgress(__n.lines[i], i, f); }, [i, f]);
const end = page => page.evaluate(() => { const cb = __n.o.onEnd; __n.o.onEnd = null; if (cb) cb(); });
const at = (page, id, k, phrase) => page.evaluate(([id, k, p]) => SF.words.startOf(p, COURSE.screens.find(s => s.id === id).vo[k].text), [id, k, phrase]);
const just = (f, d = 0.004) => Math.min(1, f + d), before = (f, d = 0.004) => Math.max(0, f - d);
const on = (page, sel) => page.evaluate(s => [...document.querySelectorAll(s)].map(e => e.classList.contains('is-on')), sel);
const has = (page, sel, cls) => page.evaluate(([s, c]) => document.querySelector(s).classList.contains(c), [sel, cls]);
const frames = page => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
const status = page => page.evaluate(() => document.getElementById('ftr-status').textContent);
const nextOpen = page => page.evaluate(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
const saved = page => page.evaluate(() => __course.state.data.a['c3-inbox']);
const scroll = page => page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
const said = page => page.evaluate(() => { window.__said = []; const say = SF.chrome.announce; SF.chrome.announce = function (t) { if (t) __said.push(t); return say.apply(this, arguments); }; });
const ready = page => page.waitForSelector('[data-choice="p"]:not([aria-disabled])');
const SUBJECTS = ['Please confirm goods received today', 'Our bank details have changed', 'Contract award: needed before quarter end'];
const PAUSED = 'You paused · Good call', APPROVED = 'You approved · Let’s look at that again';
const DESKTOP = { desktop: SIZES.desktop, 'short window': { width: 1280, height: 620 }, 'wide short': { width: 1366, height: 640 }, laptop: { width: 1024, height: 700 }, 'laptop 768': { width: 1024, height: 768 } };
const C3 = ['c3-bridge', 'c3-inbox', 'c3-key'];

test.describe('with motion off', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the chapter: the opening at the new desk, then the bridge, the desk inbox and the key screen, with their lines, principles and pictures @DK-01 @IB-11 @IB-09 @AU-10', async ({ page }) => {
    const errors = await open(page, SIZES.desktop);
    const r = await page.evaluate(() => ({ ch: COURSE.screens.filter(s => s.chapter === 3).map(s => s.id + ':' + s.template), img: COURSE.chapters[2].img,
      lines: [].concat(COURSE.built[3][0].vo, COURSE.built[3][1].intro, [COURSE.built[3][1].prefix.right, COURSE.built[3][1].prefix.wrong], COURSE.built[3][1].requests.map(q => q.vo), COURSE.built[3][2].vo).map(l => l.id + '|' + l.text),
      principles: COURSE.built[3][1].requests.map(q => q.principles.join(' / ')) }));
    expect(r.ch).toEqual(['c3-intro:intro', 'c3-bridge:chain', 'c3-inbox:desk', 'c3-key:routine']);
    expect(r.img).toBe('media/img/c3desk.webp');
    expect(r.lines).toEqual([
      'C3-01|Opportunity is the side we control. But controls only work when every reviewer and approver actually does their check. Everyone has a part in preventing fraud. Follow the required approval process, keep records accurate, protect your access and disclose conflicts of interest. Where an independent check is required, make sure it happens. If you review or approve a request, understand its purpose, examine the supporting information and resolve anything unclear before proceeding. Let’s see how you handle a busy morning.',
      'C3-02|Three requests are waiting in your inbox. For each one, choose Approve, or Pause and check.',
      'C3-03|Good call.', 'C3-04|Let’s look at that again.',
      'C3-05|Confirming goods received is a responsibility, not a formality. Verify that the goods have arrived, using the required checks and supporting evidence. Record only what has actually been received.',
      'C3-06|A senior colleague’s endorsement doesn’t replace your own check, and changes to bank details are a common way for money to go missing. Pause. Call the supplier on the number you already have – not the one in the email. Ask Finance before any change goes through.',
      'C3-07|Your manager’s cousin owns this supplier. A family relationship creates a potential conflict of interest that must be disclosed and managed. Pause the decision, follow the policy and seek guidance from Procurement or Compliance. Quarter-end pressure does not remove these requirements.',
      'C3-08|An approval means you’ve done your checks. It’s never a routine click.',
      'C3-09|Now, meet someone everyone trusted to do these checks.']);
    expect(r.principles).toEqual(['Understand your responsibilities / Follow controls and approval requirements / Maintain accurate records',
      'Keep incompatible duties separate / Exercise independent judgement / Verify important information', 'Declare conflicts of interest / Respond to pressure appropriately']);
    let n = 0;
    for (const id of ['c3-inbox', 'c3-key']) {   // the desk in three depths, every layer the picture's size; no clip anywhere in the chapter
      await goTo(page, id);
      await page.waitForFunction(() => [...document.querySelectorAll('.t-desk__room img')].every(i => i.complete && i.naturalWidth));
      const d = await page.evaluate(() => ({ layers: [...document.querySelectorAll('.t-desk__room .t-layer')].map(l => l.className.match(/t-layer--(\w+)/)[1]).sort(),
        sizes: [...new Set([...document.querySelectorAll('.t-desk__room img')].map(i => i.naturalWidth + '×' + i.naturalHeight))], hidden: document.querySelector('.t-desk__room').getAttribute('aria-hidden'), video: document.querySelectorAll('#main video').length }));
      expect(d, id).toEqual({ layers: ['far', 'mid', 'near'], sizes: ['1920×864'], hidden: 'true', video: 0 }); n++;
    }
    await goTo(page, 'c3-bridge'); expect(await page.locator('#main video').count()).toBe(0);
    expect(n).toBe(2); expect(errors).toEqual([]);
  });

  test('c3-bridge: the side becomes the line at its phrase, each duty and its checkpoint at its words, the reviewer’s checks with the request sheet, the duties to chips, then the inbox; Next at the end @DK-02 @DK-03', async ({ page }) => {
    const errors = await open(page, SIZES.desktop); await hold(page); await goTo(page, 'c3-bridge');
    const sc = await page.evaluate(() => COURSE.screens.find(s => s.id === 'c3-bridge'));
    const A = p => at(page, 'c3-bridge', 0, p);
    await line(page, 0, 0);
    expect(await on(page, '.t-chain__duty')).toEqual([false, false, false, false, false]);
    expect(await has(page, '.t-chain', 'is-line')).toBe(false); expect(await nextOpen(page)).toBe(false); expect(await status(page)).toBe('Listen, then continue.');
    const path = await A(sc.path);
    await line(page, 0, before(path)); expect(await has(page, '.t-chain', 'is-line')).toBe(false);
    await line(page, 0, just(path)); expect(await has(page, '.t-chain', 'is-line')).toBe(true); expect(await has(page, '.t-ch__gates', 'is-on')).toBe(true);
    const gates = [0, 1, 3, 4];
    for (let k = 0; k < 4; k++) {
      const f = await A(sc.duties[k].text);
      await line(page, 0, before(f)); expect((await on(page, '.t-chain__duty'))[k], 'duty ' + k + ' before its words').toBe(false); expect((await on(page, '.t-ch__gate'))[gates[k]]).toBe(false);
      await line(page, 0, just(f)); expect((await on(page, '.t-chain__duty'))[k], 'duty ' + k + ' at its words').toBe(true); expect((await on(page, '.t-ch__gate'))[gates[k]]).toBe(true);
    }
    expect((await on(page, '.t-ch__gate'))[2]).toBe(false);   // the empty checkpoint until the independent check
    const ind = await A(sc.independent.text); await line(page, 0, just(ind));
    expect((await on(page, '.t-chain__duty'))[4]).toBe(true); expect((await on(page, '.t-ch__gate'))[2]).toBe(true);
    const rev = await A(sc.review.label);
    await line(page, 0, before(rev)); expect(await has(page, '.t-chain', 'is-doc')).toBe(false);
    await line(page, 0, just(rev)); expect(await has(page, '.t-chain', 'is-doc')).toBe(true);
    const chips = await page.evaluate(() => [...document.querySelectorAll('.t-chain__duty > span')].map(s => { const r = s.getBoundingClientRect(); return r.width <= 1 && s.textContent.length > 5; }));
    expect(chips).toEqual([true, true, true, true, true]);   // the duties are chips: their words visually hidden, still in the page for screen readers
    for (let k = 0; k < 3; k++) {
      const f = await A(sc.review.items[k].text);
      await line(page, 0, before(f)); expect((await on(page, '.t-chain__check'))[k]).toBe(false); expect((await on(page, '.t-ch__row'))[k]).toBe(false);
      await line(page, 0, just(f)); expect((await on(page, '.t-chain__check'))[k]).toBe(true); expect((await on(page, '.t-ch__row'))[k]).toBe(true);
    }
    const tray = await A(sc.inbox.at);
    await line(page, 0, before(tray)); expect(await has(page, '.t-chain__arrive', 'is-on')).toBe(false);
    await line(page, 0, just(tray)); expect(await has(page, '.t-chain__arrive', 'is-on')).toBe(true); expect(await has(page, '.t-chain', 'is-tray')).toBe(true);
    expect(await page.textContent('.t-chain__arrive')).toBe('Three requests are waiting');
    /* the checkpoints the laptop would half cover step away: none still seen crosses the edge of its lid or deck (the line and its two ends stay) */
    await settle(page, '.t-chain');
    expect(await page.evaluate(() => {
      const seen = el => { let o = 1; for (let e = el; e && e.tagName !== 'svg'; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o > 0.01; };
      const parts = [...document.querySelectorAll('.t-ch__tray-in .t-ch__lid, .t-ch__tray-in .t-ch__deck')].map(e => e.getBoundingClientRect());
      return [...document.querySelectorAll('.t-ch__gate')].filter(seen).filter(g => { const b = g.getBoundingClientRect();
        return parts.some(p => b.left < p.right && b.right > p.left && b.top < p.bottom && b.bottom > p.top && !(b.left >= p.left && b.right <= p.right && b.top >= p.top && b.bottom <= p.bottom)); })
        .map(g => g.dataset.gate);
    }), 'checkpoints half behind the laptop').toEqual([]);
    expect(await has(page, '.t-chain', 'is-doc')).toBe(false);   // one act in front at a time; the duties stay chips through the inbox
    expect(await page.evaluate(() => document.querySelector('.t-chain__duty > span').getBoundingClientRect().width)).toBeLessThanOrEqual(1);
    expect(await nextOpen(page)).toBe(false);
    await end(page); expect(await nextOpen(page)).toBe(true);
    expect(errors).toEqual([]);
  });

  test('c3-bridge for screen readers, Replay and a later visit: the drawing is hidden and described once; Replay clears the parts and they come again with the words; a later visit shows the end @DK-04 @AU-04', async ({ page }) => {
    const errors = await open(page, SIZES.desktop); await hold(page); await goTo(page, 'c3-bridge');
    const r = await page.evaluate(() => ({ stage: document.querySelector('.t-chain__stage').getAttribute('aria-hidden'), h1: document.querySelector('#main h1').className, alt: document.querySelector('.t-chain__col > .sf-visually-hidden + .sf-visually-hidden, .t-chain__col p.sf-visually-hidden').textContent.length,
      focusable: [...document.querySelectorAll('.t-chain__stage :is(button, a, [tabindex]), .t-chain__col :is(button, a, [tabindex]:not([tabindex="-1"]))')].map(e => e.outerHTML.slice(0, 60)).join('|') }));
    expect(r.stage).toBe('true'); expect(r.h1).toContain('sf-visually-hidden'); expect(r.alt).toBeGreaterThan(40); expect(r.focusable).toBe('');
    await line(page, 0, 1);
    expect((await on(page, '.t-chain__duty, .t-chain__check, .t-chain__arrive')).every(Boolean)).toBe(true);
    await line(page, 0);   // Replay: the line starts again
    expect((await on(page, '.t-chain__duty, .t-chain__check, .t-chain__arrive')).some(Boolean)).toBe(false);
    expect(await has(page, '.t-chain', 'is-tray')).toBe(false);
    await line(page, 0, 1); expect((await on(page, '.t-chain__duty, .t-chain__check, .t-chain__arrive')).every(Boolean)).toBe(true);
    await end(page);
    await goTo(page, 'c3-intro'); await goTo(page, 'c3-bridge');   // seen: the end at once, Next open
    const seen = await page.evaluate(() => ({ seen: document.querySelector('.t-chain').classList.contains('t-chain--seen'), on: [...document.querySelectorAll('.t-chain__duty, .t-chain__check, .t-chain__arrive')].every(e => e.classList.contains('is-on')), tray: document.querySelector('.t-chain').classList.contains('is-tray') }));
    expect(seen).toEqual({ seen: true, on: true, tray: true }); expect(await nextOpen(page)).toBe(true);
    expect(errors).toEqual([]);
  });

  test('the desk inbox walked through: the instruction first, then each decision as a stamp with its marked words, the note, the next request ready, a decided request again, Replay, Back and on to the key screen @IB-01 @IB-02 @IB-03 @IB-04 @IB-05 @IB-06 @IB-10 @DK-06 @DK-08 @DK-09 @AU-01 @AU-05 @LY-01 @SH-05', async ({ page }) => {
    const errors = await open(page, SIZES.desktop);
    const first = await page.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c3-inbox'); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i);
      const btn = document.querySelector('[data-choice="a"]'), acts = btn.parentNode; btn.click(); document.querySelector('[data-row="1"]').click();
      return { dis: btn.getAttribute('aria-disabled'), vis: getComputedStyle(acts).display, tab: btn.tabIndex, saved: __course.state.data.a['c3-inbox'] || '', rows: document.querySelectorAll('.sf-mailrow').length,
        open: document.querySelector('.sf-mailrow.is-open').getAttribute('data-row'), locked: [...document.querySelectorAll('.sf-mailrow')].map(r => r.disabled).join(), pane: document.querySelector('.sf-mail__subject').textContent,
        h1: document.querySelector('#main h1').textContent, count: document.querySelector('#ib-count').textContent, left: document.querySelector('#ib-count').getAttribute('data-left'), status: document.getElementById('ftr-status').textContent,
        hint: document.querySelector('.t-pad__hint').textContent, bar: document.querySelector('.t-win__day').getAttribute('aria-hidden') + document.querySelector('.t-clock').getAttribute('aria-hidden'), clock: document.querySelector('.t-clock__now').textContent,
        readable: [...document.querySelectorAll('.sf-mailrow')].every(r => getComputedStyle(r).backgroundColor === 'rgb(255, 255, 255)' && getComputedStyle(r).opacity === '1') }; });
    expect(first).toEqual({ dis: 'true', vis: 'none', tab: -1, saved: '', rows: 3, open: '0', locked: 'true,true,true', pane: SUBJECTS[0], h1: 'Your inbox', count: '3 of 3 waiting', left: '3', status: 'Listen, then choose.',
      hint: 'Your feedback will appear here after each decision.', bar: 'truetrue', clock: '09:12', readable: true });
    await ready(page);
    const dots = await page.evaluate(() => [...document.querySelectorAll('.sf-mailrow')].map(r => [r.classList.contains('is-unread'), !!r.querySelector('.sf-mailrow__dot'), (r.querySelector(':scope > .sf-visually-hidden') || {}).textContent || ''].join('|')));
    expect(dots).toEqual(['false|false|', 'true|true|, not opened yet', 'true|true|, not opened yet']);
    await said(page);
    // request A: Approve (not the expected answer)
    const a1 = await page.evaluate(() => { document.querySelector('[data-choice="a"]').click(); document.querySelector('[data-row="1"]').click(); const m = document.querySelector('.t-win__mail'), row = document.querySelector('[data-row="0"]'), sub = document.querySelector('.sf-subtitle');
      return { stamp: m.querySelector('.t-stamp').textContent, cls: m.querySelector('.t-stamp').className, focus: document.activeElement === m.querySelector('.t-stamp'), rowBadge: row.querySelector('.sf-badge').textContent, choices: document.querySelectorAll('[data-choice]').length,
        marked: [...m.querySelectorAll('mark.t-mk')].map(q => SF.readable(q)), body: SF.readable(m.querySelector('.sf-mail__body p')), verdict: document.querySelector('.t-pad__verdict').textContent, steps: [...document.querySelectorAll('.t-steps__step')].map(l => l.textContent),
        principles: document.querySelectorAll('.t-pad__pr li').length, reason: document.querySelector('.t-pad__body').textContent, sub: !sub || sub.hidden, worded: document.getElementById('main').classList.contains('sf-main--worded'),
        locked: [...document.querySelectorAll('.sf-mailrow')].map(r => r.disabled).join(), tick: [...document.querySelector('[data-tick="0"]').classList].sort().join(' ') }; });
    expect(a1).toEqual({ stamp: 'You approved · Let’s look at that again', cls: 't-stamp is-off', focus: true, rowBadge: APPROVED, choices: 0, marked: ['I know you haven’t looked at the delivery yet'],
      body: 'The supplier needs paying today. I know you haven’t looked at the delivery yet, but could you confirm it as received now so Finance can pay?', verdict: 'Let’s look at that again.',
      steps: ['Pause', 'CheckCheck the delivery.', 'AskAsk the warehouse if anything doesn’t match.'], principles: 3, reason: (await page.evaluate(() => COURSE.screens.find(s => s.id === 'c3-inbox').requests[0].vo.text)), sub: true, worded: true,
      locked: 'true,true,true', tick: 'is-done is-now is-off t-win__tick' });
    expect(await saved(page)).toBe('a--');
    expect(await page.evaluate(() => __said[0].startsWith('Let’s look at that again. Confirming goods received') && __said[0].includes('Record only what has actually been received. Pause. Check the delivery. Ask the warehouse if anything doesn’t match. Principles: ') && __said[0].endsWith('Maintain accurate records.'))).toBe(true);
    // the feedback heard: the next request is ready, focus on its row (in view), the note stays
    await page.waitForFunction(() => document.activeElement.getAttribute('data-row') === '1');
    const n1 = await page.evaluate(() => { const r = document.querySelector('[data-row="1"]'); return { next: r.classList.contains('is-next'), words: r.querySelector(':scope > .sf-visually-hidden').textContent, status: document.getElementById('ftr-status').textContent,
      pane: document.querySelector('.sf-mail__subject').textContent, note: !!document.querySelector('.t-pad__verdict'), third: document.querySelector('[data-row="2"]').disabled, still: document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.sf-mailrow') && a.effect.getComputedTiming().iterations === Infinity).length,
      lit: [...document.querySelectorAll('.t-steps__step')].every(s => s.classList.contains('is-on')) && document.querySelector('.t-pad__pr').classList.contains('is-on') }; });
    expect(n1).toEqual({ next: true, words: ', ready to open', status: 'Open the next request.', pane: SUBJECTS[0], note: true, third: true, still: 0, lit: true });
    expect(await page.evaluate(() => __said.slice(1))).toEqual(['Open the next request.']);
    { const was = await saved(page); await page.click('[data-act="replay"]'); expect(await page.evaluate(() => __course.audio.playing)).toBe(true); await page.waitForFunction(() => !__course.audio.playing);
      expect(await saved(page)).toBe(was); expect(await page.locator('.t-stamp').textContent()).toBe('You approved · Let’s look at that again'); }   // AU-05: Replay plays the feedback again, the decision stays
    await page.focus('[data-row="1"]'); await page.keyboard.press('Enter');
    const b1 = await page.evaluate(() => ({ pane: document.querySelector('.sf-mail__subject').textContent, focus: document.activeElement.id, choices: document.querySelectorAll('[data-choice]:not([aria-disabled])').length, note: !!document.querySelector('.t-pad__verdict'),
      marks: document.querySelectorAll('mark.t-mk').length, att: document.querySelector('.t-att figcaption').textContent, img: document.querySelector('.t-att img').getAttribute('src'), fwd: document.querySelector('.t-fwd p').textContent, clock: document.querySelector('.t-clock__now').textContent, status: document.getElementById('ftr-status').textContent, left: document.querySelector('#ib-count').getAttribute('data-left') }));
    expect(b1).toEqual({ pane: SUBJECTS[1], focus: 'ib-m', choices: 2, note: false, marks: 0, att: 'attached letter', img: 'media/img/c3-letter.webp', fwd: '“Looks fine. Please update.”', clock: '10:42', status: 'Answer all 3 requests to continue.', left: '2' });
    await page.click('[data-choice="p"]');
    expect(await page.evaluate(() => [document.querySelector('.t-stamp').textContent, [...document.querySelectorAll('mark.t-mk')].map(q => SF.readable(q)).join(' | '), document.querySelector('.t-pad__body').textContent, [...document.querySelectorAll('.t-steps__step')].map(l => l.textContent).join(' | ')]))
      .toEqual(['You paused · Good call', 'or call the number below | Looks fine. Please update.', 'A senior colleague’s endorsement doesn’t replace your own check, and changes to bank details are a common way for money to go missing.', 'Pause | CheckCall the supplier on the number you already have – not the one in the email. | AskAsk Finance before any change goes through.']);
    expect(await nextOpen(page)).toBe(false);
    await page.waitForFunction(() => document.querySelector('[data-row="2"]').classList.contains('is-next'));
    // a decided request opens its stamp and note again and replays its line; focus on its heading; the next stays ready
    const again = await page.evaluate(() => { document.querySelector('[data-row="0"]').click(); return { stamp: document.querySelector('.t-stamp').textContent, verdict: document.querySelector('.t-pad__verdict').textContent, focus: document.activeElement.id, playing: __course.audio.playing, next: document.querySelector('[data-row="2"]').classList.contains('is-next'), status: document.getElementById('ftr-status').textContent, clock: document.querySelector('.t-clock__now').textContent }; });
    expect(again).toEqual({ stamp: APPROVED, verdict: 'Let’s look at that again.', focus: 'ib-m', playing: true, next: true, status: 'Open the next request.', clock: '09:12' });
    expect(await page.evaluate(() => __said[__said.length - 1].startsWith('Let’s look at that again. Confirming goods received'))).toBe(true);
    await page.waitForFunction(() => !__course.audio.playing);
    await page.click('[data-row="2"]'); await page.click('[data-choice="p"]'); await page.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
    expect(await page.evaluate(() => { const r = COURSE.screens.find(s => s.id === 'c3-inbox').requests[2]; return [[...document.querySelectorAll('.t-steps__step')].map(l => l.textContent).join(' | '), document.querySelector('.t-pad__body').textContent === r.vo.text,
      __said.find(x => x.startsWith('Good call. Your manager’s cousin')) === 'Good call. ' + r.vo.text + ' Principles: Declare conflicts of interest, Respond to pressure appropriately.', [...document.querySelectorAll('mark.t-mk')].map(q => SF.readable(q)).join(' | ')]; }))
      .toEqual(['PausePause the decision. | CheckFollow the policy. | AskSeek guidance from Procurement or Compliance.', true, true, 'My cousin owns it | No need to go back to the other bidders.']);
    expect(await saved(page)).toBe('app'); expect(await page.textContent('#ib-count')).toBe('All 3 answered'); expect(await page.locator('[data-choice]').count()).toBe(0); expect(await page.locator('.sf-mailrow.is-next, .sf-mailrow.is-unread').count()).toBe(0);
    expect(await page.evaluate(() => [...document.querySelectorAll('.t-win__tick')].map(t => t.classList.contains('is-off')))).toEqual([true, false, false]);
    expect(await scroll(page)).toBe(0);
    await page.waitForTimeout(650); await page.click('[data-act="next"]');
    expect(await page.locator('#main h1').textContent()).toBe('An approval means you’ve done your checks. It’s never a routine click.');
    expect(await page.evaluate(() => [...document.querySelectorAll('.t-res')].map(r => r.querySelector('.t-res__sub').textContent + ' = ' + (r.querySelector('.t-res__stamp') || {}).textContent))).toEqual([SUBJECTS[0] + ' = ' + APPROVED, SUBJECTS[1] + ' = ' + PAUSED, SUBJECTS[2] + ' = ' + PAUSED]);
    await page.click('[data-act="back"]');
    expect(await page.locator('.sf-mailrow .sf-badge').count()).toBe(3); expect(await nextOpen(page)).toBe(true); expect(await page.evaluate(() => __course.audio.playing)).toBe(false);
    expect(await page.evaluate(() => [document.querySelector('.sf-mail__subject').textContent, !!document.querySelector('.t-pad__verdict'), document.getElementById('main').classList.contains('is-in'), document.querySelector('.is-pops') === null])).toEqual([SUBJECTS[2], true, true, true]);
    await page.click('[data-act="next"]'); await page.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled')); await page.waitForTimeout(650); await page.click('[data-act="next"]');
    expect(await page.textContent('#main')).toContain('Meet Erica');
    expect(errors).toEqual([]);
  });

  test('the steps light as the Narrator says them, request A’s in turn through its line, and the principles come last @DK-08 @IB-02', async ({ page }) => {
    const errors = await open(page, SIZES.desktop); await goTo(page, 'c3-inbox'); await ready(page);
    for (const [row, k] of [[0, 'A'], [1, 'B']]) {
      if (row) { await page.waitForFunction(() => document.querySelector('[data-row="1"]').classList.contains('is-next')); await page.click('[data-row="1"]'); }
      await hold(page); await page.click('[data-choice="p"]');
      await page.waitForFunction(() => !!document.querySelector('.t-pad__verdict'));   // no beat in the fast mode
      await line(page, 0, 1); await line(page, 1, 0);
      expect(await on(page, '.t-steps__step'), k + ' at the start of its line').toEqual([false, false, false]);
      expect(await has(page, '.t-pad__pr', 'is-on')).toBe(false);
      const id = row ? 'C3-06' : 'C3-05', text = await page.evaluate(id => COURSE.screens.find(s => s.id === 'c3-inbox').requests.find(r => r.vo.id === id).vo.text, id);
      const starts = row ? await page.evaluate(t => ['Pause.', 'Call the supplier on the number you already have – not the one in the email.', 'Ask Finance before any change goes through.'].map(p => SF.words.startOf(p, t)), text) : [0.15, 0.45, 0.75];
      for (let s = 0; s < 3; s++) {
        await line(page, 1, before(starts[s], 0.01)); expect((await on(page, '.t-steps__step'))[s], k + ' step ' + s + ' before').toBe(false);
        await line(page, 1, just(starts[s])); expect((await on(page, '.t-steps__step'))[s], k + ' step ' + s + ' at its words').toBe(true);
      }
      const prAt = Math.min(0.98, Math.max(0.8, starts[2] + 0.04));   // the principles after the last step, from 80 % of the line
      await line(page, 1, before(prAt)); expect(await has(page, '.t-pad__pr', 'is-on'), k + ' principles before').toBe(false);
      await line(page, 1, just(prAt)); expect(await has(page, '.t-pad__pr', 'is-on'), k + ' principles').toBe(true);
      await end(page); await unhold(page);
    }
    expect(errors).toEqual([]);
  });

  test('coming back part-way, during the last feedback, with everything decided, and with saved data that is not decisions @IB-06 @IB-07 @AU-07 @SH-18', async ({ page }) => {
    const errors = await open(page, SIZES.desktop);
    const visit = v => page.evaluate(v => { const i = COURSE.screens.findIndex(s => s.id === 'c3-inbox'), d = __course.state.data; d.m = i; d.a['c3-inbox'] = v; __course.engine.go(i);
      return { pane: document.querySelector('.sf-mail__subject').textContent, badges: document.querySelectorAll('.sf-mailrow .sf-badge').length, count: document.querySelector('#ib-count').textContent, playing: __course.audio.playing,
        pops: document.getElementById('main').classList.contains('is-pops'), in: document.getElementById('main').classList.contains('is-in'), status: document.getElementById('ftr-status').textContent }; }, v);
    expect(await visit('p--')).toEqual({ pane: SUBJECTS[1], badges: 1, count: '2 of 3 waiting', playing: false, pops: false, in: true, status: 'Answer all 3 requests to continue.' });
    expect(await page.locator('[data-choice]:not([aria-disabled])').count()).toBe(2);
    expect(await visit('pa-')).toEqual({ pane: SUBJECTS[2], badges: 2, count: '1 of 3 waiting', playing: false, pops: false, in: true, status: 'Answer all 3 requests to continue.' });
    expect(await visit('ppa')).toEqual({ pane: SUBJECTS[2], badges: 3, count: 'All 3 answered', playing: true, pops: false, in: true, status: 'Listen to the feedback, then continue.' });
    await page.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));   // left during the last feedback: it plays again, then Next opens
    for (const odd of ['xyz', 'pppp', 'p', '']) {
      const r = await page.evaluate(v => { const i = COURSE.screens.findIndex(s => s.id === 'c3-inbox'), d = __course.state.data; d.m = i; d.a['c3-inbox'] = v; __course.engine.go(i); return document.querySelector('#ib-count').textContent + ' ' + document.querySelectorAll('.sf-mailrow .sf-badge').length; }, odd);
      expect(r, JSON.stringify(odd)).toBe({ xyz: '3 of 3 waiting 0', pppp: 'All 3 answered 3', p: '2 of 3 waiting 1', '': '3 of 3 waiting 0' }[odd]);
    }
    // everything decided on an earlier visit (seen): Next open, nothing plays, nothing announced, Replay unavailable
    const i = await page.evaluate(() => COURSE.screens.findIndex(s => s.id === 'c3-inbox'));
    await page.evaluate(i => { const d = __course.state.data; d.m = i + 1; d.a['c3-inbox'] = 'ppp'; }, i); await said(page);
    await goTo(page, 'c3-inbox');
    const done = await page.evaluate(() => ({ next: !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), playing: __course.audio.playing, said: __said.length, replay: document.querySelector('[data-act="replay"]').getAttribute('aria-disabled') }));
    expect(done).toEqual({ next: true, playing: false, said: 0, replay: 'true' });
    expect(errors).toEqual([]);
  });

  test('c3-key: the learner’s results from the inbox as stamps (none for a request not decided or unreadable data), and its cues: the pointer stops, the checks tick, then Erica; Replay; a later visit @DK-12 @DK-13 @AU-04', async ({ page }) => {
    const errors = await open(page, SIZES.desktop);
    for (const [v, want] of [['ppp', [PAUSED, PAUSED, PAUSED]], ['pap', [PAUSED, APPROVED, PAUSED]], ['---', ['', '', '']], ['xx', ['', '', '']]]) {
      await page.evaluate(v => { __course.state.data.a['c3-inbox'] = v; }, v); await goTo(page, 'c3-key');
      expect(await page.evaluate(() => [...document.querySelectorAll('.t-res')].map(r => (r.querySelector('.t-res__stamp') || { textContent: '' }).textContent)), v).toEqual(want);
    }
    expect(await page.evaluate(() => [document.querySelector('.t-rt__card').getAttribute('aria-hidden'), document.querySelector('.t-rt__who').getAttribute('aria-hidden'), document.querySelector('#rt-r').textContent])).toEqual(['true', 'true', 'Your inbox']);
    await goTo(page, 'c3-inbox'); await hold(page); await page.evaluate(() => { __course.state.data.m = COURSE.screens.findIndex(s => s.id === 'c3-key'); }); await goTo(page, 'c3-key');
    const stop = await at(page, 'c3-key', 0, 'It’s never a routine click'), nxt = await at(page, 'c3-key', 1, 'Now, meet someone everyone trusted');
    const st = () => page.evaluate(() => ['is-go', 'is-stop', 'is-next'].filter(c => document.querySelector('.t-rt').classList.contains(c)).join(' '));
    await line(page, 0, 0); expect(await st()).toBe('');
    await line(page, 0, before(stop)); expect(await st()).toBe('is-go');
    await line(page, 0, just(stop)); expect(await st()).toBe('is-go is-stop');
    expect(nxt).toBe(0);   // Erica comes with C3-09's first words
    await line(page, 0, 1); expect(await st()).toBe('is-go is-stop');
    await line(page, 1, 0); expect(await st()).toBe('is-go is-stop is-next');
    await line(page, 0); expect(await st()).toBe('');   // Replay
    await line(page, 1, 1); await end(page);
    await goTo(page, 'c3-inbox'); await goTo(page, 'c3-key');
    expect(await page.evaluate(() => document.querySelector('.t-rt').className)).toBe('t-rt is-go is-near is-stop is-next t-rt--seen');
    expect(errors).toEqual([]);
  });

  for (const [name, size] of Object.entries(DESKTOP)) {
    test(`the desk at ${name}: no page scroll before and after each decision, the buttons and the stamp in view, the window inside the room; the bridge and the key screen too @DK-11 @LY-01`, async ({ page }) => {
      const errors = await open(page, size); let n = 0;
      for (const id of ['c3-bridge', 'c3-key']) { await goTo(page, id); await frames(page); expect(await scroll(page), id).toBe(0); n++; }
      await goTo(page, 'c3-inbox'); await ready(page);
      const fit = () => page.evaluate(() => { const r = e => e.getBoundingClientRect(), ft = r(document.getElementById('ftr')), w = r(document.querySelector('.t-win')), s = document.querySelector('.t-stamp, .sf-mail__actions');
        return { scroll: document.documentElement.scrollHeight - innerHeight, win: w.bottom <= ft.top + 1, inView: !s || (r(s).bottom <= ft.top && r(s).top >= r(document.getElementById('hdr')).bottom) }; });
      expect(await fit()).toEqual({ scroll: 0, win: true, inView: true });
      for (const [k, c] of [[0, 'a'], [1, 'p'], [2, 'p']]) {
        if (k) { await page.waitForFunction(k => document.querySelector('[data-row="' + k + '"]').classList.contains('is-next'), k); await page.click('[data-row="' + k + '"]'); expect(await fit(), name + ' request ' + k + ' open').toEqual({ scroll: 0, win: true, inView: true }); }
        await page.click('[data-choice="' + c + '"]'); await page.waitForFunction(() => !__course.audio.playing && document.querySelector('.t-pad__verdict'));
        expect(await fit(), name + ' after ' + c).toEqual({ scroll: 0, win: true, inView: true }); n++;
      }
      expect(n).toBe(5); expect(errors).toEqual([]);
    });
  }

  test('a short window with a reader’s own text spacing (WCAG 1.4.12): the note scrolls inside itself and is then a named region the keyboard can reach; axe finds no scrollable region it cannot @DK-11 @LY-01', async ({ page }) => {
    const errors = await open(page, { width: 1280, height: 620 });
    await goTo(page, 'c3-inbox'); await ready(page);
    await page.addStyleTag({ content: '* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; } p { margin-bottom: 2em !important; }' });
    await page.click('[data-choice="p"]'); await page.waitForFunction(() => !__course.audio.playing && document.querySelector('.t-pad__verdict'));
    await page.setViewportSize({ width: 1280, height: 621 }); await frames(page);   // a resize reads the note's room again
    const r = await page.evaluate(() => { const p = document.querySelector('.t-pad'); return { scrolls: p.scrollHeight > p.clientHeight, tab: p.getAttribute('tabindex'), name: p.getAttribute('aria-label'), page: document.documentElement.scrollHeight - innerHeight }; });
    expect(r).toEqual({ scrolls: true, tab: '0', name: 'Feedback', page: 0 });
    await page.addScriptTag({ content: fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8') });
    const ax = await page.evaluate(() => axe.run(document.querySelector('.t-win'), { runOnly: { type: 'rule', values: ['scrollable-region-focusable'] } }).then(x => x.violations.map(v => v.id)));
    expect(ax).toEqual([]);
    expect(errors.filter(e => !/XMLHttpRequest cannot load file:.*\.css/.test(e))).toEqual([]);
  });

  test('phone: the requests as tabs, Approve and Pause and check side by side in view above the footer, the stamp brought into view after a decision; no sideways scroll on any Chapter 3 screen at 320 px @IB-08 @LY-12 @LY-03', async ({ page }) => {
    const errors = await open(page, SIZES.phone); let n = 0;
    for (const vp of [SIZES.phone, { width: 360, height: 640 }]) {
      await page.setViewportSize(vp); await page.evaluate(() => { delete __course.state.data.a['c3-inbox']; }); await goTo(page, 'c3-inbox'); await ready(page);
      const o = await page.evaluate(() => { const r = e => e.getBoundingClientRect(), a = r(document.querySelector('[data-choice="a"]')), b = r(document.querySelector('[data-choice="p"]')), ft = r(document.getElementById('ftr')), rows = [...document.querySelectorAll('.sf-mailrow')].map(r);
        return { side: Math.abs(a.top - b.top) < 2 && a.right <= b.left, inView: b.bottom <= ft.top && a.top >= 0, tall: Math.min(a.height, b.height) >= 44, tabs: rows.every(x => Math.abs(x.top - rows[0].top) < 2), wide: document.documentElement.scrollWidth <= innerWidth }; });
      expect(o, vp.width + ' × ' + vp.height).toEqual({ side: true, inView: true, tall: true, tabs: true, wide: true });
      await page.click('[data-choice="p"]'); await page.waitForFunction(() => document.querySelector('.t-pad__verdict'));
      await page.waitForFunction(() => { const s = document.querySelector('.t-stamp').getBoundingClientRect(), h = document.querySelector('#hdr').getBoundingClientRect(), f = document.querySelector('#ftr').getBoundingClientRect(); return s.top >= h.bottom - 1 && s.bottom <= f.top + 1; }, null, { timeout: 3000 });
      expect(await page.evaluate(() => [document.activeElement.classList.contains('t-stamp'), document.querySelector('[data-row="0"] .t-tabmark.is-ok') !== null])).toEqual([true, true]); n++;
    }
    await page.setViewportSize({ width: 320, height: 568 });
    for (const id of C3) { await goTo(page, id); await frames(page); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), id).toBeLessThanOrEqual(0); n++; }
    expect(n).toBe(5); expect(errors).toEqual([]);
  });

  test('with reduced motion nothing on any Chapter 3 screen moves; the desk opens with its window in place @DK-10 @MO-02', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, ''); let n = 0;
    for (const id of C3) {
      await hold(page); await goTo(page, id); await page.waitForTimeout(450);
      await page.evaluate(() => { const o = window.__n && window.__n.o; if (!o) return; __n.lines.forEach((l, i) => { o.onLine && o.onLine(l, i); o.onProgress && o.onProgress(l, i, 1); }); });
      const moving = await page.evaluate(() => document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('#main') && a.playState === 'running').map(a => a.animationName || a.transitionProperty || 'script'));
      expect(moving, id).toEqual([]); n++;
    }
    expect(await page.evaluate(() => [document.getElementById('main').classList.contains('is-in'), document.getElementById('main').classList.contains('is-pops')])).toEqual([true, false]);   // c3-key, last: the desk at rest, no pops
    await hold(page); await goTo(page, 'c3-inbox'); expect(await page.evaluate(() => [document.getElementById('main').classList.contains('is-in'), document.getElementById('main').classList.contains('is-pops')])).toEqual([true, false]);
    expect(n).toBe(3); expect(errors).toEqual([]);
  });
  test('a window held wide, from 500 px high: the drawing and the column side by side; every part of the column is in view as it arrives and the page never scrolls @DK-15 @LY-01', async ({ page }) => {
    const errors = await open(page, SIZES.desktop); let n = 0;
    for (const vp of [[1023, 768], [1023, 700], [960, 540], [900, 600], [800, 600], [900, 500], [768, 500]]) {
      const w = vp.join(' × ');
      await page.setViewportSize({ width: vp[0], height: vp[1] }); await hold(page); await goTo(page, 'c3-bridge');
      const sc = await page.evaluate(() => COURSE.screens.find(s => s.id === 'c3-bridge'));
      const parts = [['.t-chain__lesson', sc.lesson]].concat(sc.duties.map((d, k) => ['[data-duty="' + k + '"]', d.text]), [['[data-duty="ind"]', sc.independent.text], ['.t-chain__review', sc.review.label]],
        sc.review.items.map((d, k) => ['[data-check="' + k + '"]', d.text]), [['.t-chain__arrive', sc.inbox.at]]);
      expect(await page.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); return r('.t-chain__col').left >= r('.t-chain__stage').right; }), w + ': the column beside the drawing').toBe(true);
      for (const [sel, phrase] of parts) {
        await line(page, 0, just(await at(page, 'c3-bridge', 0, phrase))); await frames(page);
        const r = await page.evaluate(sel => { const r = document.querySelector(sel).getBoundingClientRect(); return { on: document.querySelector(sel).classList.contains('is-on'), top: r.top, bottom: r.bottom,
          hdr: document.getElementById('hdr').getBoundingClientRect().bottom, ftr: document.getElementById('ftr').getBoundingClientRect().top }; }, sel);
        expect(r.on, w + ' ' + sel + ' arrived').toBe(true);
        expect(r.top >= r.hdr - 1 && r.bottom <= r.ftr + 1, w + ' ' + sel + ' in view (' + Math.round(r.top) + '–' + Math.round(r.bottom) + ' between ' + Math.round(r.hdr) + ' and ' + Math.round(r.ftr) + ')').toBe(true);
        expect(await scroll(page), w + ' ' + sel + ': no page scroll').toBe(0); n++;
      }
    }
    expect(n).toBe(7 * 11); expect(errors).toEqual([]);
  });
});

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('every Chapter 3 motion ends within 5 s of its cue; the only one without end is the ready-to-open dot’s pulse @MO-01 @MO-15', async ({ page }) => {
    await open(page, SIZES.desktop, '');
    const over = {};
    for (const id of C3) {
      await hold(page); await goTo(page, id); await page.waitForTimeout(400);
      await page.evaluate(() => { const o = window.__n && window.__n.o; if (!o) return; __n.lines.forEach((l, i) => { o.onLine && o.onLine(l, i); o.onProgress && o.onProgress(l, i, 1); }); });
      await page.waitForTimeout(100);
      const long = await page.evaluate(() => document.getAnimations().filter(a => { const t = a.effect && a.effect.getComputedTiming(), g = a.effect && a.effect.target; return t && g && g.closest && g.closest('#main') && (t.iterations === Infinity || t.endTime > 5000); })
        .map(a => (a.animationName || a.transitionProperty || 'script') + ' ' + Math.round(a.effect.getComputedTiming().endTime)));
      if (long.length) over[id] = [...new Set(long)].sort();
    }
    expect(over).toEqual({});
    // the desk's decision: the stamp, the marker, the note: each ends within 5 s of the press
    await unhold(page); await goTo(page, 'c3-inbox'); await page.evaluate(() => { __course.state.data.a['c3-inbox'] = 'p--'; }); await goTo(page, 'c3-key'); await goTo(page, 'c3-inbox');
    await ready(page); await page.click('[data-choice="p"]'); await page.waitForTimeout(1500);
    await page.waitForFunction(() => document.querySelector('.sf-mailrow.is-next'), null, { timeout: 60000 });
    expect(await page.evaluate(() => document.getAnimations().filter(a => { const t = a.effect && a.effect.getComputedTiming(); return t && (t.iterations === Infinity || t.endTime > 5000); }).map(a => (a.animationName || 'script') + ' ' + a.effect.target.className))).toEqual(['sf-pulse sf-mailrow__dot']);
  });

  /* in view: below the header and above the footer, and above a subtitle docked over the page (its own place is then elsewhere) */
  const inView = (page, sel) => page.waitForFunction(sel => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(), h = document.querySelector('#hdr').getBoundingClientRect().bottom,
    f = document.querySelector('#ftr').getBoundingClientRect().top, d = document.querySelector('.sf-subtitle.is-docked:not([hidden])'), b = d ? Math.min(f, d.getBoundingClientRect().top) : f;
    return r.top >= Math.max(0, h) - 1 && r.bottom <= b + 1; }, sel, { timeout: 3000 }).then(() => true, () => false);
  /* in view once every room has eased and the page has stopped moving (a poll would pass on the way past: Safari, with no scroll anchoring, can overshoot) */
  const settled = async (page, sel) => { await page.waitForTimeout(1500); await page.waitForFunction(() => new Promise(r => { const y = scrollY; requestAnimationFrame(() => requestAnimationFrame(() => r(scrollY === y))); }));
    return page.evaluate(sel => { const r = document.querySelector(sel).getBoundingClientRect(), h = document.querySelector('#hdr').getBoundingClientRect().bottom, f = document.querySelector('#ftr').getBoundingClientRect().top,
      d = document.querySelector('.sf-subtitle.is-docked:not([hidden])'), b = d ? Math.min(f, d.getBoundingClientRect().top) : f; return r.top >= Math.max(0, h) - 1 && r.bottom <= b + 1; }, sel); };

  /* a first visit (seen = the screen is before the furthest one reached): the furthest screen is set back to this one */
  const first = (page, id) => page.evaluate(id => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = i; __course.engine.go(i); scrollTo(0, 0); }, id).then(() => page.waitForTimeout(300));

  test('phones: what arrives below the words is brought into view: the bridge\'s checks and "Three requests are waiting", the approval card as the pointer sets off (then Erica), and every request\'s buttons at 360 × 640 @DK-03 @DK-13 @IB-08 @LY-12', async ({ page }) => {
    const errors = await open(page, SIZES.phone, ''); let n = 0;
    for (const vp of [SIZES.phone, { width: 360, height: 640 }]) {
      const w = vp.width + ' × ' + vp.height;
      await page.setViewportSize(vp);
      /* the bridge at real timing: its subtitle docked over the page and the page as long as a learner has it */
      await unhold(page); await first(page, 'c3-bridge');
      await page.waitForFunction(() => document.querySelector('.t-chain').classList.contains('is-doc'), null, { timeout: 60000 });
      expect(await settled(page, '.t-chain__review'), w + ' the checks').toBe(true);
      await page.waitForFunction(() => document.querySelector('.t-chain').classList.contains('is-tray'), null, { timeout: 60000 });
      expect(await settled(page, '.t-chain__arrive'), w + ' the inbox line').toBe(true);
      await hold(page);
      await first(page, 'c3-key');
      expect(await inView(page, '.t-rt__btn'), w + ' before the pointer').toBe(false);
      const stop = await at(page, 'c3-key', 0, await page.evaluate(() => COURSE.screens.find(s => s.id === 'c3-key').stop));
      await line(page, 0, 0.06); expect(await inView(page, '.t-rt__btn'), w + ' not as the pointer sets off: the heading is read first').toBe(false);
      await line(page, 0, before(stop, 0.1)); expect(await inView(page, '.t-rt__btn'), w + ' Approve, just before the pointer stops').toBe(true);
      const nx = await at(page, 'c3-key', 1, await page.evaluate(() => COURSE.screens.find(s => s.id === 'c3-key').next.at));
      await line(page, 1, just(nx)); expect(await inView(page, '.t-rt__who'), w + ' Erica').toBe(true);
      n++;
    }
    // the three requests at 360 × 640: each one's two buttons above the footer once it is opened (request B, with its letter and the forwarded line, is the tallest)
    await page.evaluate(() => { delete __course.state.data.a['c3-inbox']; }); await first(page, 'c3-inbox'); await end(page); await ready(page);
    for (let k = 0; k < 3; k++) {
      if (k) { await page.waitForSelector('.sf-mailrow.is-next'); await page.click('.sf-mailrow.is-next'); await ready(page); }
      expect(await inView(page, '[data-choice="a"]') && await inView(page, '[data-choice="p"]'), 'request ' + 'ABC'[k]).toBe(true);
      await page.click('[data-choice="p"]'); await page.waitForFunction(() => !!document.querySelector('.t-pad__verdict'), null, { timeout: 4000 }); await end(page); n++;
    }
    expect(n).toBe(5); expect(errors).toEqual([]);
  });

  test('a window held wide at real timing: the subtitle stays under the drawing, never docks, never covers what the drawing shows (the checkpoints, the request’s rows, the laptop) and ends above the footer @DK-15 @AU-01', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, ''); let n = 0;
    for (const vp of [{ width: 900, height: 600 }, { width: 768, height: 500 }]) {
      const w = vp.width + ' × ' + vp.height;
      await page.setViewportSize(vp); await unhold(page); await first(page, 'c3-bridge');
      /* every frame while the line plays: the bar, the footer and, until the sheet turns the drawing over, the checkpoints' circles */
      await page.evaluate(() => { window.__bad = []; window.__seen = 0; const ftr = document.getElementById('ftr');
        (function look() { const b = document.querySelector('.sf-subtitle:not([hidden])'), root = document.querySelector('.t-chain');
          if (!root || !root.isConnected) return;
          if (b && b.textContent.trim()) { const r = b.getBoundingClientRect(); window.__seen++;
            if (b.classList.contains('is-docked')) __bad.push('docked');
            if (r.bottom > ftr.getBoundingClientRect().top + 1) __bad.push('under the footer ' + Math.round(r.bottom));
            /* what the drawing shows in front: the checkpoints, then the request's rows, then the laptop */
            const front = root.classList.contains('is-tray') ? '.t-ch__tray.is-on .t-ch__tray-in' : root.classList.contains('is-doc') ? '.t-ch__row.is-on' : '.t-ch__gates.is-on .t-ch__disc';
            document.querySelectorAll(front).forEach(d => { const c = d.getBoundingClientRect();
              if (c.bottom > r.top && c.top < r.bottom && c.right > r.left && c.left < r.right) __bad.push('over ' + front); }); }
          if (!root.classList.contains('is-tray') || SF.audio.playing) requestAnimationFrame(look); })(); });
      await page.waitForFunction(() => document.querySelector('.t-chain').classList.contains('is-tray') && !SF.audio.playing, null, { timeout: 90000 });
      const r = await page.evaluate(() => ({ bad: [...new Set(__bad)], seen: __seen, scroll: scrollY }));
      expect(r.seen, w + ' frames with the subtitle').toBeGreaterThan(100);
      expect(r.bad, w).toEqual([]); expect(r.scroll, w + ' the page never moved').toBe(0); n++;
    }
    expect(n).toBe(2); expect(errors).toEqual([]);
  });

  test('below the side-by-side floor (a phone, a low window held wide): the lesson, each duty and the independent check are brought into view above the docked subtitle as they arrive @DK-15 @LY-12', async ({ page }) => {
    const errors = await open(page, SIZES.phone, ''); let n = 0;
    for (const vp of [SIZES.phone, { width: 360, height: 640 }, { width: 800, height: 431 }]) {
      const w = vp.width + ' × ' + vp.height;
      await page.setViewportSize(vp); await unhold(page); await first(page, 'c3-bridge');
      for (const sel of ['.t-chain__lesson', '[data-duty="0"]', '[data-duty="1"]', '[data-duty="2"]', '[data-duty="3"]', '[data-duty="ind"]']) {
        await page.waitForSelector(sel + '.is-on', { state: 'attached', timeout: 60000 });
        expect(await inView(page, sel), w + ' ' + sel).toBe(true); n++;
      }
    }
    expect(n).toBe(18); expect(errors).toEqual([]);
  });

  test('the window bar: the count keeps the width of its longest words and the clock its even digits, so the morning line beside them never moves as the requests are answered (it moved 9 px at the last answer, its end 4 px in WebKit) @DK-06', async ({ page }) => {
    const errors = await open(page, SIZES.desktop);
    for (const size of [SIZES.desktop, { width: 1024, height: 700 }]) {
      await page.setViewportSize(size);
      const bar = v => page.evaluate(v => { const i = COURSE.screens.findIndex(s => s.id === 'c3-inbox'), d = __course.state.data; d.m = i; d.a['c3-inbox'] = v; __course.engine.go(i);
        const c = document.getElementById('ib-count').getBoundingClientRect(), day = document.querySelector('.t-win__day').getBoundingClientRect();
        const clock = document.querySelector('.t-clock');
        return { text: document.getElementById('ib-count').textContent, w: Math.round(c.width), day: Math.round(day.left), end: Math.round(day.right),
          time: clock.textContent, clock: Math.round(clock.getBoundingClientRect().width * 10) / 10 }; }, v);
      const start = await bar(''), one = await bar('p'), two = await bar('pp'), all = await bar('ppa');
      expect([start.text, one.text, all.text]).toEqual(['3 of 3 waiting', '2 of 3 waiting', 'All 3 answered']);
      expect([one.w, all.w], size.width + ' px: the width of the count').toEqual([start.w, start.w]);
      expect([one.day, all.day], size.width + ' px: the place of the line').toEqual([start.day, start.day]);
      // the clock keeps even digits, so the line's end never moves either (WebKit drew 11:30 4 px narrower than 10:42: Chapter 3 check, 7 Dec 2026)
      expect(new Set([start.time, one.time, two.time]).size, 'three times on the clock').toBe(3);
      expect([one.clock, two.clock], size.width + ' px: the width of the clock (' + [start.time, one.time, two.time] + ')').toEqual([start.clock, start.clock]);
      expect([one.end, two.end, all.end], size.width + ' px: the end of the line').toEqual([start.end, start.end, start.end]);
    }
    expect(errors).toEqual([]);
  });

  test('a tablet: what arrives is already in view, so the page is not moved (the bridge\'s checks and line, c3-key\'s card) @DK-03 @DK-13 @LY-12', async ({ page }) => {
    const errors = await open(page, SIZES.tablet, '');
    await first(page, 'c3-bridge');
    await page.waitForFunction(() => document.querySelector('.t-chain').classList.contains('is-tray'), null, { timeout: 60000 });
    await page.waitForTimeout(1500);
    expect(await page.evaluate(() => scrollY), 'the bridge').toBe(0);
    await hold(page); await first(page, 'c3-key');
    const stop = await at(page, 'c3-key', 0, await page.evaluate(() => COURSE.screens.find(s => s.id === 'c3-key').stop));
    await line(page, 0, before(stop, 0.1)); await page.waitForTimeout(900);
    expect(await page.evaluate(() => scrollY), 'c3-key').toBe(0);
    expect(errors).toEqual([]);
  });

  test('the bridge eases: the side straightens into the line (its transform, not only its fade), and the duties\' room closes to the chips rather than jumping @MO-15 @DK-03', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    await hold(page); await goTo(page, 'c3-bridge');
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.t-ch__base')).transitionProperty.split(', '))).toContain('transform');
    const doc = await page.evaluate(() => { const sc = COURSE.screens.find(s => s.id === 'c3-bridge'); return [SF.words.startOf(sc.path, sc.vo[0].text), SF.words.startOf(sc.review.label, sc.vo[0].text)]; });
    await line(page, 0, just(doc[0]));
    expect(await page.evaluate(() => document.querySelector('.t-ch__base').getAnimations().some(a => a.transitionProperty === 'transform'))).toBe(true);
    /* the cue and the read in one step: the room starts at the old height and eases from there (with no room it would be at its new height at once) */
    const r = await page.evaluate(f => { const d = document.querySelector('.t-chain__duties'), h0 = d.getBoundingClientRect().height;
      __n.o.onProgress(__n.lines[0], 0, f);
      const a = d.getAnimations().filter(x => !(window.CSSAnimation && x instanceof CSSAnimation) && !(window.CSSTransition && x instanceof CSSTransition));
      const now = d.getBoundingClientRect().height; a.forEach(x => x.finish()); return { eased: a.length, now, h0, end: d.getBoundingClientRect().height }; }, just(doc[1]));
    expect(r.eased, 'the duties\' room eases').toBe(1);
    expect(Math.abs(r.now - r.h0), 'it starts at the old height').toBeLessThan(1);
    expect(r.h0 - r.end, 'and closes to the chips').toBeGreaterThan(40);
    expect(errors).toEqual([]);
  });

  test('the desk eases: a decision, the note and opening a request ease the boxes that change height (a tablet: the note under the email); the requests rise only as the window grows, not on a later visit @MO-15 @DK-05 @IB-06', async ({ page }) => {
    const errors = await open(page, SIZES.tablet, '');
    await hold(page); await goTo(page, 'c3-inbox');
    const dAt = await page.evaluate(() => SF.words.startOf('For each one', COURSE.screens.find(s => s.id === 'c3-inbox').intro[0].text));
    await line(page, 0, just(dAt));
    expect(await page.evaluate(() => [document.getElementById('main').classList.contains('is-dolly'), document.querySelector('.t-win__list > li').getAnimations().some(a => a.animationName === 't-up')])).toEqual([true, true]);
    await end(page); await ready(page); await page.waitForTimeout(700);
    /* sel clicked (or nothing) and the rooms read in the same step: the ease lasts 0.45 s, a round trip later it may be over on a loaded machine */
    const rooms = sel => page.evaluate(sel => { if (sel) document.querySelector(sel).click();
      const eased = ['.t-win__mail', '.t-pad', '.sf-mailrow'].map(s => [...document.querySelectorAll(s)].some(e => e.getAnimations().some(a => !(window.CSSAnimation && a instanceof CSSAnimation) && !(window.CSSTransition && a instanceof CSSTransition) && a.playState === 'running')));
      return eased.concat([document.querySelector('.t-win__mail').getAnimations().filter(a => a.effect && a.effect.getKeyframes).map(a => a.effect.getKeyframes()[0].overflow).filter(Boolean).join()]); }, sel);
    const decided = await rooms('[data-choice="p"]');
    expect(decided.slice(0, 2), 'a decision: the email (on a tablet the tabs keep their height)').toEqual([true, false]);
    expect(decided[3], 'the stamp, which has focus, is not cut while the email eases').toBe('visible');
    expect(await page.waitForFunction(() => { if (!document.querySelector('.t-pad__verdict')) return false; return document.querySelector('.t-pad').getAnimations().some(a => !(window.CSSAnimation && a instanceof CSSAnimation) && !(window.CSSTransition && a instanceof CSSTransition)) ? 'eased' : 'none'; }, null, { timeout: 4000, polling: 'raf' }).then(h => h.jsonValue()), 'the note arriving').toBe('eased');
    await end(page); await page.waitForSelector('.sf-mailrow.is-next');
    expect((await rooms('.sf-mailrow.is-next')).slice(0, 2), 'opening request B: the email and the note').toEqual([true, true]);
    // a later visit, part-way: the window is in place and the requests do not rise again
    await unhold(page); await goTo(page, 'c3-key'); await goTo(page, 'c3-inbox'); await page.waitForTimeout(200);
    expect(await page.evaluate(() => [document.getElementById('main').classList.contains('is-dolly'), document.querySelector('.t-win__list > li').getAnimations().length])).toEqual([false, 0]);
    expect(errors).toEqual([]);
  });

  test('the first visit: the notifications pop from the laptop, the dolly at "For each one"; Pause holds the dolly and the beat before the feedback, and Play lets them go on @DK-05 @DK-07 @AU-03', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    await hold(page); await goTo(page, 'c3-inbox');
    expect(await page.evaluate(() => [document.getElementById('main').classList.contains('is-pops'), document.getElementById('main').classList.contains('is-in'), document.querySelectorAll('.t-desk__pop').length, [...document.querySelectorAll('.t-desk__pop span')].map(s => s.textContent).join(' | ')]))
      .toEqual([true, false, 3, 'Colleague | Long-standing supplier | Your manager']);
    const pops = await page.evaluate(() => { const s = document.querySelector('.t-desk__screen').getBoundingClientRect(); return [...document.querySelectorAll('.t-desk__pop')].every(p => { const r = p.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.height < 60; }); });
    expect(pops).toBe(true);   // inside the laptop's screen, one line each
    const dAt = await page.evaluate(() => SF.words.startOf('For each one', COURSE.screens.find(s => s.id === 'c3-inbox').intro[0].text));
    await line(page, 0, before(dAt)); expect(await has(page, '#main', 'is-in')).toBe(false);
    await line(page, 0, just(dAt)); expect(await has(page, '#main', 'is-in')).toBe(true);
    await page.evaluate(() => SF.motion.hold(true)); await frames(page);   // what the footer's Pause does (the narration is held here, so the button itself is not offered)
    const room = () => page.evaluate(() => document.querySelector('.t-desk__room').getAnimations().filter(a => !(window.CSSAnimation && a instanceof CSSAnimation)).map(a => a.playState).join());
    expect(await room()).toBe('paused');   // the push towards the laptop is held where it is
    expect(await page.evaluate(() => document.querySelector('.t-win').getAnimations().filter(a => a.playState !== 'finished').length)).toBe(0);   // the window, which holds the buttons, arrives at once: nothing that can take focus is held half-seen
    await page.evaluate(() => SF.motion.hold(false)); await frames(page);
    expect(await room()).toBe('running');
    await end(page); await ready(page);
    // the beat: the stamp and the marker at once, the note 1.3 s later; Pause holds it
    await page.click('[data-choice="p"]');
    expect(await page.evaluate(() => [!!document.querySelector('.t-stamp'), document.querySelectorAll('mark.t-mk').length, !!document.querySelector('.t-pad__verdict'), document.querySelectorAll('[data-row]:not([disabled])').length])).toEqual([true, 1, false, 0]);
    await page.waitForTimeout(400); await page.evaluate(() => SF.motion.hold(true)); await page.waitForTimeout(1500);
    expect(await page.evaluate(() => !!document.querySelector('.t-pad__verdict'))).toBe(false);   // held: no note yet
    await page.evaluate(() => SF.motion.hold(false)); await page.waitForFunction(() => !!document.querySelector('.t-pad__verdict'), null, { timeout: 2000 });
    expect(await page.evaluate(() => window.__n.lines.map(l => l.id).join())).toBe('C3-03,C3-05');
    expect(errors).toEqual([]);
  });
});
