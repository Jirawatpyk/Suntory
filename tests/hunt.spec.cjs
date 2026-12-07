// Chapter 5's clue hunt and debrief (hunt.js, debrief.js; spec CL-01 to CL-12; board "Chapter 5", approved 4 Dec 2026).
'use strict';
const { test, expect } = require('@playwright/test');
const { SIZES, openCourse, goTo, newPage } = require('./helpers.cjs');

async function open(page, size, query = 'fast=1') {
  await page.setViewportSize(size);
  const errors = await openCourse(page, query);
  await page.locator('#gate-go').click();
  await page.locator('#home-t').waitFor();
  await page.evaluate(() => { __course.state.data.m = COURSE.screens.findIndex(s => s.id === 'c5-hunt'); });
  return errors;
}
const visible = '.sf-hotspot[data-k]:visible';
const clueKeys = page => page.evaluate(() => COURSE.screens.find(s => s.id === 'c5-hunt').clues.map(c => c.key));
const counter = page => page.evaluate(() => { const c = document.querySelector('#hdr .sf-clue-counter'); return c && c.innerText.replace(/\s+/g, ' ').trim(); });
const press = (page, key) => page.locator(`${visible}[data-k="${key}"]`).click();
/* The script's easings (hunt.js settle(), hintLine()): the WAAPI animations on an element, not the stylesheet's */
const SCRIPTED = 'a => !(window.CSSAnimation && a instanceof CSSAnimation) && !(window.CSSTransition && a instanceof CSSTransition)';
/* Holds the panel's room (or the hint line's) at a share f of its time and says where `what` is on the page then (null: no easing) */
const seek = (page, sel, f, what) => page.evaluate(([sel, f, what, S]) => {
  const a = document.querySelector(sel).getAnimations().filter(eval(S))[0]; if (!a) return null;
  a.pause(); a.currentTime = f * a.effect.getComputedTiming().endTime;
  return Math.round(document.querySelector(what).getBoundingClientRect().top + scrollY);
}, [sel, f, what, SCRIPTED]);
const finish = (page, sel) => page.evaluate(([sel, S]) => document.querySelector(sel).getAnimations().filter(eval(S)).forEach(a => a.finish()), [sel, SCRIPTED]);
const topOf = (page, what) => page.evaluate(w => Math.round(document.querySelector(w).getBoundingClientRect().top + scrollY), what);

test.describe('with motion off', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const [name, size] of Object.entries(SIZES)) {
    test(`at ${name}: every marker is a named button on its object, in reading order; the picture is hidden from screen readers and its words are read once; no sideways scroll; nothing pulses @CL-01 @CL-06 @CL-07 @CL-11`, async ({ page }) => {
      const errors = await open(page, size);
      await goTo(page, 'c5-hunt');
      const r = await page.evaluate(() => {
        const sc = COURSE.screens.find(s => s.id === 'c5-hunt'), pic = document.querySelector('.t-hunt__pic').getBoundingClientRect(), mail = sc.surfaces.find(s => s.kind === 'mail');
        const want = c => { if (c.mail === undefined) return [c.x, c.y]; const M = SF.surface.MAIL, p = SF.surface.point(mail, c.mail % 2 ? -155 : -30, M.bar + M.row * c.mail + M.row / 2); return [p[0] / sc.size[0] * 100, p[1] / sc.size[1] * 100]; };
        const onPic = [...document.querySelectorAll('.t-hunt__pic .sf-hotspot')].filter(b => b.getClientRects().length);
        const off = onPic.map(b => { const c = sc.clues.concat(sc.decoys).find(x => x.key === b.dataset.k), w = want(c), r = b.getBoundingClientRect();
          return Math.hypot(r.left + r.width / 2 - (pic.left + w[0] / 100 * pic.width), r.top + r.height / 2 - (pic.top + w[1] / 100 * pic.height)); });
        const all = [...document.querySelectorAll('.sf-hotspot[data-k]')].filter(b => b.getClientRects().length);
        const order = onPic.filter(b => !b.closest('.t-hot--mail')).map(b => { const r = b.getBoundingClientRect(); return [Math.floor((r.top + r.height / 2 - pic.top) / pic.height * 5), r.left]; });
        const tab = [...document.querySelectorAll('.t-hunt__pic .sf-hotspot')].map(b => b.closest('.t-hot--mail') ? sc.clues.concat(sc.decoys).find(x => x.key === b.dataset.k).mail : null);
        const run = tab.map((m, k) => m === null ? '' : k).filter(x => x !== '');   // the emails' markers: one run in the Tab order, in their rows' order
        return { n: all.length, keys: new Set(all.map(b => b.dataset.k)).size, names: all.every(b => /^Possible clue: /.test(b.getAttribute('aria-label'))), small: all.filter(b => b.getBoundingClientRect().width < 43.5).length,
          off: Math.max(...off), mails: run.length === 3 && run[2] - run[0] === 2 && tab.filter(m => m !== null).join() === '0,1,2', sorted: order.every((o, k) => !k || o[0] > order[k - 1][0] || (o[0] === order[k - 1][0] && o[1] >= order[k - 1][1])),
          hidden: document.querySelector('.t-hunt__plate').getAttribute('aria-hidden'), said: document.querySelector('#main > .sf-visually-hidden + .sf-visually-hidden').textContent,
          mailList: getComputedStyle(document.querySelector('.t-hunt__mail')).display, mailSaid: getComputedStyle(document.querySelector('.t-said--mail')).display, side: document.documentElement.scrollWidth - innerWidth };
      });
      expect(r.n, name).toBe(10);   // six clues and four decoys, each once on the screen
      expect(r.keys).toBe(10);
      expect(r.names).toBe(true);
      expect(r.small).toBe(0);
      expect(r.off, name).toBeLessThanOrEqual(1);
      expect(r.sorted, name).toBe(true);
      expect(r.mails, name).toBe(true);
      expect(r.hidden).toBe('true');
      expect(r.said).toContain('On screen: Erica’s inbox on her screen');
      expect(r.said).toContain('On screen: The wall calendar for December 2026');
      expect(r.mailList).toBe(name === 'desktop' ? 'none' : 'flex');
      expect(r.mailSaid, 'the inbox’s sentence is read only where its list is not shown').toBe(name === 'desktop' ? 'block' : 'none');
      expect(r.side).toBe(0);
      expect(await page.evaluate(() => getComputedStyle(document.querySelector('.sf-hotspot'), '::after').animationName)).toBe('none');   // CL-11
      expect(errors).toEqual([]);
    });
  }

  test('a find: its card, read out through the live region, focus kept; the counter counts clues only, in place; a decoy says nothing unusual @CL-02 @CL-03 @CL-04', async ({ page }) => {
    const errors = await open(page, SIZES.desktop);
    await goTo(page, 'c5-hunt');
    expect(await counter(page)).toBe('Clues 0 / 6 clues found');
    await page.evaluate(() => { window.__slot = document.querySelector('#hdr .sf-clue-counter'); });
    await page.locator(`${visible}[data-k="quote"]`).focus(); await page.keyboard.press('Enter');
    const r = await page.evaluate(() => ({ card: document.querySelector('.t-hunt__side .sf-clue-card').textContent, focus: document.activeElement.dataset.k, label: document.activeElement.getAttribute('aria-label'),
      found: document.activeElement.classList.contains('is-found'), same: window.__slot === document.querySelector('#hdr .sf-clue-counter'), dots: [...document.querySelectorAll('#hdr .sf-clue-counter__dots > .is-found')].length }));
    expect(r.card).toContain('Warning sign 5'); expect(r.card).toContain('No competitive quotations'); expect(r.card).toContain('Principle bypassed: Follow controls and approval requirements');
    expect(r).toMatchObject({ focus: 'quote', label: 'Clue found: No competitive quotations. Show the clue again', found: true, same: true, dots: 1 });
    await expect(page.locator('#live')).toContainText('No competitive quotations');
    expect(await counter(page)).toBe('Clues 1 / 6 clues found');
    await page.evaluate(() => { window.__said = 0; new MutationObserver(() => window.__said++).observe(document.querySelector('#hdr .sf-clue-counter'), { childList: true, subtree: true, characterData: true }); });
    await press(page, 'mug');
    expect(await page.textContent('.t-hunt__side')).toContain('Nothing unusual here');
    expect(await page.evaluate(() => window.__said)).toBe(0);   // the counter's live text is not rewritten when the count stays (not read again)
    expect(await counter(page)).toBe('Clues 1 / 6 clues found');   // a decoy never counts
    expect(await page.locator(`${visible}[data-k="mug"]`).getAttribute('aria-label')).toBe('Possible clue: the mug');
    await press(page, 'quote');   // a found clue opens its card again; still one found
    expect(await counter(page)).toBe('Clues 1 / 6 clues found');
    expect(await page.locator('.t-hunt__side .sf-clue-card').count()).toBe(1);
    expect(errors).toEqual([]);
  });

  test('the hint rings the unfound clue nearest the top left, its line shows, it clears on the find and moves on; gone at six of six @CL-05', async ({ page }) => {
    const errors = await open(page, SIZES.desktop);
    await goTo(page, 'c5-hunt');
    const hint = () => page.locator('[data-hint]:visible').click();
    expect(await page.evaluate(() => { const l = document.querySelector('.t-hintline'); return [l.textContent, getComputedStyle(l).display !== 'none', getComputedStyle(l).visibility]; })).toEqual(['', true, 'visible']);   // empty, yet in the accessibility tree, so its first words are read
    const ringed = () => page.evaluate(() => [...document.querySelectorAll('.sf-hotspot.is-hinted')].filter(b => b.getClientRects().length).map(b => b.dataset.k));
    await hint();
    expect(await ringed()).toEqual(['cal']);   // the calendar: the top row, furthest left
    await expect(page.locator('.t-hintline')).toHaveText('Look near the wall calendar.');
    await press(page, 'cal');
    expect(await ringed()).toEqual([]);
    await expect(page.locator('.t-hintline')).toHaveText('');
    await hint(); const second = await ringed();
    expect(second.length).toBe(1); expect(second[0]).not.toBe('cal');
    await hint(); expect(await ringed()).toEqual(second);   // pressed again: the same clue until it is found
    for (const k of await clueKeys(page)) await press(page, k);
    expect(await page.locator('[data-hint]:visible').count()).toBe(0);
    expect(errors).toEqual([]);
  });

  test('a phone: the desk pans in its own box; a marker reached by Tab comes into view in it; Erica\'s inbox is a list under the picture; the card under the picture @CL-06 @CL-07', async ({ page }) => {
    const errors = await open(page, SIZES.phone);
    await goTo(page, 'c5-hunt');
    const box = await page.evaluate(() => { const v = document.querySelector('.t-hunt__view'); return [v.scrollWidth, v.clientWidth]; });
    expect(box[0]).toBeGreaterThan(box[1]);
    let seen = 0;
    for (let k = 0; k < 20; k++) {
      await page.keyboard.press('Tab');
      const f = await page.evaluate(() => { const b = document.activeElement; if (!b.matches('.t-hunt__pic .sf-hotspot')) return null;
        const r = b.getBoundingClientRect(), v = document.querySelector('.t-hunt__view').getBoundingClientRect(); return r.left >= v.left - 1 && r.right <= v.right + 1; });
      if (f === null) continue; expect(f).toBe(true); seen++;
    }
    expect(seen).toBeGreaterThanOrEqual(7);   // the markers on the picture (the emails' are in the list)
    expect(await page.locator('.t-hunt__mail .sf-hotspot').count()).toBe(3);
    await page.locator('.t-hunt__mail .sf-hotspot[data-k="mail-bank"]').click();
    const r = await page.evaluate(() => { const c = document.querySelector('.t-hunt__side .sf-clue-card').getBoundingClientRect(), p = document.querySelector('.t-hunt__pic').getBoundingClientRect(); return { below: c.top > p.bottom, side: document.documentElement.scrollWidth - innerWidth }; });
    expect(r).toEqual({ below: true, side: 0 });
    expect(errors).toEqual([]);
  });

  test('a desktop at six of six: a decoy under the question opens its card, which takes focus and is read there @CL-02 @CL-06', async ({ page }) => {
    const errors = await open(page, SIZES.desktop);
    await goTo(page, 'c5-hunt');
    for (const k of await clueKeys(page)) await press(page, k);
    await page.locator(`${visible}[data-k="phone"]`).focus(); await page.keyboard.press('Enter');   // by keyboard: a click does not focus a button in Safari
    const f = await page.evaluate(() => { const a = document.activeElement; return { card: a.matches('.t-hunt__side > .sf-clue-card'), words: a.textContent.includes('Nothing unusual here') }; });
    expect(f).toEqual({ card: true, words: true });
    expect(errors).toEqual([]);
  });

  for (const [name, size] of [['a tablet', SIZES.tablet], ['a phone', SIZES.phone]]) test(`at ${name}: nothing eases: no fading card, no hint line copy, no room @CL-11 @CL-02 @CL-05 @CL-06`, async ({ page }) => {
    {
      const errors = await open(page, size);
      await goTo(page, 'c5-hunt');
      await page.locator('[data-hint]:visible').click(); await press(page, 'mug'); await press(page, 'cal');
      const r = await page.evaluate(S => ({ copies: document.querySelectorAll('.t-leaving, .t-hintline--leaving').length,
        scripted: document.querySelector('.t-hunt').getAnimations({ subtree: true }).filter(eval(S)).length }), SCRIPTED);
      expect(r).toEqual({ copies: 0, scripted: 0 });
      expect(errors).toEqual([]);
    }
  });

  test('the question only at six of six; Next waits for the answer; the answer is final, marked and fed back; finds and answer survive a reload @CL-08 @CL-09 @CL-10', async ({ page }) => {
    const errors = await open(page, SIZES.desktop);
    await goTo(page, 'c5-hunt');
    const keys = await clueKeys(page);
    await expect(page.locator('#ftr-status')).toHaveText('Find the six clues, then answer.');
    await press(page, keys[0]); await press(page, keys[1]);
    await page.reload(); await page.locator('#gate-go').click(); await page.locator('.t-hunt').waitFor();
    expect(await counter(page)).toBe('Clues 2 / 6 clues found');   // kept
    for (const k of keys.slice(2, 5)) await press(page, k);
    expect(await page.locator('.t-ask').count()).toBe(0);   // not before six of six
    expect(await page.getAttribute('#ftr [data-act="next"]', 'aria-disabled')).toBe('true');
    await press(page, keys[5]);
    await expect(page.locator('.t-ask h2')).toHaveText('Would you raise a concern?');
    await expect(page.locator('#live')).toContainText('All six clues found. Would you raise a concern?');   // the question is said as it appears
    await expect(page.locator('#ftr-status')).toHaveText('Answer the question to continue.');
    expect(await page.locator('.t-hunt__side .sf-clue-card').count()).toBe(0);   // the sixth card closes: the question takes its place
    await page.reload(); await page.locator('#gate-go').click(); await page.locator('.t-ask').waitFor();
    await expect(page.locator('#ftr-status')).toHaveText('Answer the question to continue.');   // reopened at six of six, not yet answered
    await page.locator('.sf-vote__btn[data-a="n"]').click();
    const r = await page.evaluate(() => ({ disabled: [...document.querySelectorAll('.sf-vote__btn')].every(b => b.disabled), pressed: document.querySelector('.sf-vote__btn[data-a="n"]').getAttribute('aria-pressed'),
      state: document.querySelector('.sf-vote__btn[data-a="n"]').dataset.state, expected: document.querySelector('.sf-vote__btn[data-a="y"]').classList.contains('is-expected'),
      hidden: document.querySelector('.sf-vote__btn[data-a="n"] .sf-visually-hidden').textContent, focus: document.activeElement.classList.contains('sf-feedback'), saved: __course.state.data.a['c5-hunt'],
      next: document.querySelector('#ftr [data-act="next"]').getAttribute('aria-disabled') }));
    expect(r).toEqual({ disabled: true, pressed: 'true', state: 'incorrect', expected: true, hidden: ', your answer, not the expected answer', focus: true, saved: '111111:n', next: null });
    await expect(page.locator('#live')).toHaveText('You can continue.');   // the feedback is read on focus, once; then Next is said to be open
    await page.reload(); await page.locator('#gate-go').click(); await page.locator('.t-hunt').waitFor();
    expect(await counter(page)).toBe('Clues 6 / 6 clues found');
    expect(await page.evaluate(() => [document.querySelector('.sf-vote__btn[data-a="n"]').getAttribute('aria-pressed'), !!document.querySelector('.t-ask .sf-feedback'), document.querySelector('#ftr [data-act="next"]').getAttribute('aria-disabled')])).toEqual(['true', true, null]);
    expect(errors).toEqual([]);
  });

  for (const [w, h] of [[1280, 720], [1440, 900], [1024, 700], [1280, 620], [1366, 640]]) {
    const short = h < 700;
    test(`a desktop at ${w}×${h}: no two markers overlap, none can be reached under the card or the question, the page never scrolls; ${short ? 'Erica’s inbox and the card in a column beside the picture' : 'the card over the picture’s top right'} @CL-05 @CL-06 @CL-08`, async ({ page }) => {
      const errors = await open(page, { width: w, height: h });
      await goTo(page, 'c5-hunt');
      const look = () => page.evaluate(() => {
        const side = document.querySelector('.t-hunt__side'), over = getComputedStyle(side).position === 'absolute', s = side.getBoundingClientRect();
        const live = [...document.querySelectorAll('#main .sf-hotspot')].filter(b => b.getClientRects().length && !b.closest('[inert]')).map(b => b.getBoundingClientRect());
        let overlap = 0; live.forEach((a, i) => live.slice(i + 1).forEach(b => { if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) overlap++; }));
        const under = over && side.innerHTML ? live.filter(a => a.right > s.left && a.left < s.right && a.bottom > s.top && a.top < s.bottom).length : 0;
        const se = document.scrollingElement;
        const m = document.querySelector('.t-hunt__mail'), list = getComputedStyle(m).display;
        return { n: live.length, overlap, under, scroll: se.scrollHeight - se.clientHeight, clipped: side.scrollHeight - side.clientHeight, over, list, intoList: list !== 'none' && side.innerHTML ? Math.max(0, Math.round(Math.min(s.bottom, m.getBoundingClientRect().bottom) - Math.max(s.top, m.getBoundingClientRect().top))) : 0 };
      });
      const keys = await clueKeys(page);
      let r = await look();
      expect(r.n).toBe(10); expect(r).toMatchObject({ overlap: 0, scroll: 0, over: !short, list: short ? 'flex' : 'none' });
      for (const k of keys) { await press(page, k); r = await look(); expect(r, `${k}'s card open: whole, over nothing it should not cover`).toMatchObject({ overlap: 0, under: 0, scroll: 0, clipped: 0, intoList: 0 }); }
      r = await look(); expect(r, 'six of six').toMatchObject({ overlap: 0, under: 0, scroll: 0, clipped: 0 });
      expect(r.n).toBeGreaterThanOrEqual(8);   // at most a couple taken out under the question
      await page.evaluate(() => { window.__ask = document.querySelector('.t-ask'); });
      let moved = 0;
      for (const d of await page.evaluate(() => COURSE.screens.find(s => s.id === 'c5-hunt').decoys.map(x => x.key))) {
        const b = page.locator(`.sf-hotspot[data-k="${d}"]:visible`);
        if (!(await b.count()) || await b.evaluate(x => !!x.closest('[inert]'))) continue;
        await b.focus(); await page.keyboard.press('Enter');
        const f = await page.evaluate(() => { const a = document.activeElement; return { lost: a === document.body || !!a.closest('[inert]'), onPanel: !!a.closest('.t-hunt__side') }; });
        expect(f.lost, `focus after pressing ${d}`).toBe(false);   // a marker that goes under its own card hands focus to the card
        if (f.onPanel) moved++;
        expect(await look(), `the question and ${d}'s card: whole, and clear of the inbox`).toMatchObject({ scroll: 0, clipped: 0, intoList: 0 });
      }
      if (w === 1280 && h === 720) expect(moved, 'the desk phone goes under the question and its card').toBeGreaterThanOrEqual(1);
      if (short) for (const k of keys) {   // a found clue opened again under the question: both whole, clear of the inbox
        await press(page, k); expect(await look(), `the question and ${k}'s card`).toMatchObject({ scroll: 0, clipped: 0, intoList: 0 }); }
      expect(await page.evaluate(() => [window.__ask === document.querySelector('.t-ask'), [...document.querySelector('.t-hunt__side').children].map(c => c.classList[0])])).toEqual([true, ['t-ask', 'sf-clue-card']]);   // the question stays, first, never drawn again; a decoy's card under it
      await page.locator('.sf-vote__btn[data-a="n"]').click();
      const seen = await page.evaluate(() => { const box = document.querySelector('.t-hunt__side').getBoundingClientRect(), se = document.scrollingElement;
        const inside = el => { const q = el.getBoundingClientRect(); return q.top >= box.top - 1 && q.bottom <= box.bottom + 1; };
        return { buttons: [...document.querySelectorAll('.sf-vote__btn')].every(inside), feedback: inside(document.querySelector('.t-ask .sf-feedback')), scroll: se.scrollHeight - se.clientHeight }; });
      expect(seen, 'answered: the answer and its feedback in view together').toEqual({ buttons: true, feedback: true, scroll: 0 });
      expect(errors).toEqual([]);
    });
  }

  for (const [w, h, cols] of [[1280, 720, 2], [1280, 620, 2], [1024, 700, 2], [768, 1024, 2], [390, 664, 1]]) {
    test(`the debrief at ${w}×${h}: heading, the figure and its source, the six warning signs from the hunt in order, each with its moment's picture, the three other signs; ${cols} column(s)${w >= 1024 ? '; it fits the window' : ''} @CL-12`, async ({ page }) => {
      const errors = await open(page, { width: w, height: h });
      await page.evaluate(() => { __course.state.data.m = COURSE.screens.findIndex(s => s.id === 'c5-debrief'); });
      await goTo(page, 'c5-debrief');
      const r = await page.evaluate(() => { const hunt = COURSE.screens.find(s => s.id === 'c5-hunt'), g = document.querySelector('.sf-debrief__grid');
        return { h1: document.querySelector('#main h1').textContent, focus: document.activeElement.tagName, fact: document.querySelector('.sf-fact').innerText.replace(/\s+/g, ' ').trim(),
          titles: [...document.querySelectorAll('.sf-debrief__grid .sf-clue-card__title')].map(e => e.textContent), want: hunt.clues.map(c => c.label),
          badges: [...document.querySelectorAll('.sf-debrief__grid .sf-badge')].map(e => e.textContent), more: [...document.querySelectorAll('.sf-debrief__more li')].map(e => e.textContent),
          pics: [...document.querySelectorAll('.sf-debrief__grid .t-clue__pic[aria-hidden="true"] .t-strip__pic')].length, cols: getComputedStyle(g).gridTemplateColumns.split(' ').length, lines: COURSE.screens.find(s => s.id === 'c5-debrief').vo.map(l => l.id) }; });
      expect(r.h1).toBe('What you found'); expect(r.focus).toBe('H1');
      expect(r.fact).toBe('84% of fraudsters showed at least one behavioural red flag. Source: ACFE, Occupational Fraud 2026: A Report to the Nations');
      expect(r.titles).toEqual(r.want); expect(r.titles).toHaveLength(6);
      expect(r.badges).toEqual(['Warning sign 1', 'Warning sign 2', 'Warning sign 3', 'Warning sign 4', 'Warning sign 5', 'Warning sign 6']);
      expect(r.more).toEqual(['A sudden change in lifestyle', 'Round-dollar invoices', 'Manual journal entries near month-end']);
      expect(r.pics).toBe(6); expect(r.cols).toBe(cols); expect(r.lines).toEqual(['C5-12', 'C5-13']);
      if (w >= 1024) { await page.waitForTimeout(200); expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0); }
      expect(errors).toEqual([]);
    });
  }
});

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });
  test('the debrief’s figure counts up to 84% as the screen opens, its words read at once, its box as wide as the figure; Pause holds it @CL-12 @AU-03', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    await page.evaluate(() => { __course.state.data.m = COURSE.screens.findIndex(s => s.id === 'c5-debrief'); });
    const read = () => page.evaluate(() => { const f = document.querySelector('.sf-fact__figure'), c = f.querySelector('.t-countup');
      return { shown: c && c.textContent, hidden: c && c.getAttribute('aria-hidden'), said: f.querySelector('.sf-visually-hidden').textContent, w: c && Math.round(c.getBoundingClientRect().width) }; });
    const frames = () => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    /* Held from the page the moment the figure is drawn, as Pause holds the screen (motion.js hold(); the footer's button is tested in
       pause.spec): the count is short, and a loaded WebKit can draw no frame for 400 ms or more, so a Pause pressed from the test often came
       after it had ended, and two reads of "84%" proved nothing (CI, 6 Dec 2026). The figure is written once a frame from its clock, so each
       read waits for two frames first. */
    await page.evaluate(() => new Promise(done => {
      new MutationObserver((ms, o) => { if (!document.querySelector('.t-countup')) return; o.disconnect(); SF.motion.hold(true); done(); }).observe(document.getElementById('main'), { childList: true, subtree: true });
      __course.engine.go(COURSE.screens.findIndex(x => x.id === 'c5-debrief')); }));
    await frames();
    const held = await read();
    expect(held.hidden).toBe('true'); expect(held.said).toBe('84%');   // counting: the digits hidden, the figure itself read at once
    expect(held.shown).not.toBe('84%');
    // it counts: its clock set half way (still held), the figure shows a count part way, with the ease's quick start
    await page.evaluate(() => { const a = document.querySelector('.t-countup').getAnimations().filter(x => !(window.CSSAnimation && x instanceof CSSAnimation) && !(window.CSSTransition && x instanceof CSSTransition))[0], t = a.effect.getComputedTiming(); a.currentTime = t.delay + t.duration / 2; });   // its clock (motion.js count()), not a stylesheet animation
    await frames();
    const half = await read();
    expect(half.shown).toMatch(/^[1-9]\d?%$/); expect(parseInt(half.shown, 10)).toBeGreaterThan(42); expect(half.shown).not.toBe('84%');
    await page.waitForTimeout(400); await frames();
    expect((await read()).shown).toBe(half.shown);   // held
    await page.evaluate(() => SF.motion.hold(false));
    // it ends on the figure: a bounded wait, not a speed test (the rest of the count is about 0.6 s, but the figure is written on a frame,
    // and a loaded WebKit can draw none for seconds: 4 s ran out once in about 100 runs in the CI image)
    await page.waitForFunction(() => document.querySelector('.t-countup').textContent === '84%', null, { timeout: 10000 });
    expect((await read()).w).toBe(held.w);   // the box never changed width
    expect(errors).toEqual([]);
  });

  test('a tablet: the panel’s room eases from the height it had to its new one, the inbox under it moving with it; the card that left fades where it was, hidden and out of reach, the next one after it; the end is the one motion off gives @CL-02 @CL-06', async ({ page, browser }) => {
    const errors = await open(page, SIZES.tablet, '');
    await goTo(page, 'c5-hunt');
    const MAIL = '.t-hunt__mail', SIDE = '.t-hunt__side';
    const start = await topOf(page, MAIL);
    await press(page, 'mug');   // the first card: its room opens from nothing
    expect(Math.abs(await seek(page, SIDE, 0, MAIL) - start)).toBeLessThanOrEqual(2);
    const part = await seek(page, SIDE, 0.08, MAIL);
    await finish(page, SIDE); const one = await topOf(page, MAIL);
    expect(one).toBeGreaterThan(start + 60); expect(part).toBeGreaterThan(start + 2); expect(part).toBeLessThan(one - 2);
    await page.evaluate(() => { window.__swap = null; const s = document.querySelector('.t-hunt__side');   // what the swap is as it happens (the copy is gone within sf-dur-fast)
      new MutationObserver((ms, o) => { const g = s.querySelector('.t-leaving'), n = s.querySelector('.sf-clue-card:not(.t-leaving)'); if (!g || !n) return; o.disconnect();
        window.__swap = { ghost: g.getAttribute('aria-hidden') === 'true' && g.hasAttribute('inert') && getComputedStyle(g).animationName === 't-leave', late: getComputedStyle(n).animationDelay !== '0s', live: n.textContent.includes('Warning sign') }; }).observe(s, { childList: true }); });
    await press(page, 'tray');   // a taller card: from the height it had
    const swap = await page.evaluate(() => window.__swap);
    expect(swap).toEqual({ ghost: true, late: true, live: true });
    expect(Math.abs(await seek(page, SIDE, 0, MAIL) - one)).toBeLessThanOrEqual(2);
    await finish(page, SIDE); const two = await topOf(page, MAIL);
    expect(two).toBeGreaterThan(one + 20);
    await page.waitForFunction(() => !document.querySelector('.t-leaving'), null, { timeout: 2000 });   // the copy goes once faded
    const other = await browser.newContext({ viewport: SIZES.tablet, reducedMotion: 'reduce' }), off = await other.newPage();   // the same presses with motion off, in a context of its own
    await openCourse(off, 'fast=1'); await off.locator('#gate-go').click(); await off.locator('#home-t').waitFor();
    await goTo(off, 'c5-hunt'); await press(off, 'mug'); await press(off, 'tray');
    expect(await topOf(off, MAIL)).toBe(two);
    await other.close();
    expect(errors).toEqual([]);
  });

  test('a phone: the hint line’s room opens and closes, the desk moving with it; the live line changes at once, a hidden copy keeps the words while it fades; a card is brought into view once its room has opened @CL-05 @CL-06', async ({ page }) => {
    const errors = await open(page, SIZES.phone, '');
    await goTo(page, 'c5-hunt'); await page.waitForTimeout(300);
    const PAN = '.t-hunt__panbox', LINE = '.t-hintline';
    const start = await topOf(page, PAN);
    await page.locator('[data-hint]:visible').click();
    expect(await page.locator(LINE).textContent()).toMatch(/^Look near/);   // the live line at once
    expect(Math.abs(await seek(page, LINE, 0, PAN) - start)).toBeLessThanOrEqual(2);
    await finish(page, LINE);
    const shown = await topOf(page, PAN);
    expect(shown).toBeGreaterThan(start + 30);
    /* the find (pressed in the page, so the test itself scrolls nothing): the live line empties at once, a hidden copy keeps the words */
    const y0 = await page.evaluate(() => scrollY);
    await page.evaluate(() => [...document.querySelectorAll('.sf-hotspot[data-k="cal"]')].find(b => b.getClientRects().length).click());
    const now = await page.evaluate(() => { const g = document.querySelector('.t-hintline--leaving');
      return { live: document.querySelector('.t-hintline').textContent, copy: g && [g.getAttribute('aria-hidden'), g.hasAttribute('role'), /^Look near/.test(g.textContent)], y: scrollY }; });
    expect(now).toEqual({ live: '', copy: ['true', false, true], y: y0 });   // not scrolled yet: the card's room is opening
    await page.waitForFunction(() => !document.querySelector('.t-hintline--leaving'), null, { timeout: 3000 });
    expect(await topOf(page, PAN)).toBe(start);   // the desk back where it was
    await page.waitForFunction(() => { const c = document.querySelector('.t-hunt__side .sf-clue-card').getBoundingClientRect(), f = document.querySelector('#ftr').getBoundingClientRect();
      return c.bottom <= f.top + 1 && c.top >= 0; }, null, { timeout: 3000 });   // then brought into view
    /* a hint pressed while the next card's room opens leaves that room, and the card's scroll, as they are (code review, 6 Dec 2026) */
    await page.evaluate(() => window.scrollTo(0, 0));
    const kept = await page.evaluate(S => { const s = document.querySelector('.t-hunt__side'); [...document.querySelectorAll('.sf-hotspot[data-k="mug"]')].find(b => b.getClientRects().length).click();   // a shorter card: its room changes
      const a = s.getAnimations().filter(eval(S))[0]; document.querySelector('[data-hint]:not([hidden])').closest('button').click();
      return !!a && s.getAnimations().filter(eval(S))[0] === a && a.playState === 'running'; }, SCRIPTED);
    expect(kept).toBe(true);
    await page.waitForFunction(() => { const c = document.querySelector('.t-hunt__side .sf-clue-card').getBoundingClientRect(), f = document.querySelector('#ftr').getBoundingClientRect();
      return c.bottom <= f.top + 1 && c.top >= 0; }, null, { timeout: 3000 });
    expect(errors).toEqual([]);
  });

  test('a desktop: the card that left fades over the picture where it was, never past the panel; nothing under the picture eases @CL-02 @CL-06', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    await goTo(page, 'c5-hunt');
    await press(page, 'tray'); await page.waitForTimeout(700);
    await press(page, 'mug');   // a shorter card after a taller one
    const r = await page.evaluate(S => { const s = document.querySelector('.t-hunt__side'), g = s.querySelector('.t-leaving');
      return { ghost: !!g, within: g ? g.offsetTop + g.offsetHeight <= s.scrollHeight : null, bar: s.scrollHeight <= s.clientHeight, room: s.getAnimations().filter(eval(S)).length }; }, SCRIPTED);
    expect(r).toEqual({ ghost: true, within: true, bar: true, room: 0 });
    /* a card that itself came in late leaves at once too (a11y review, 6 Dec 2026) */
    await page.waitForTimeout(700);
    await page.evaluate(() => { const s = document.querySelector('.t-hunt__side');
      new MutationObserver((ms, o) => { const g = s.querySelector('.t-leaving'); if (!g) return; o.disconnect(); window.__delay = getComputedStyle(g).animationDelay; }).observe(s, { childList: true }); });
    await press(page, 'book');
    expect(await page.evaluate(() => window.__delay)).toBe('0s');
    expect(errors).toEqual([]);
  });

  test('Pause never holds the panel half way: at six of six the question’s room and the card swap end at once, "Yes" and "Not yet" shown in full; a reload opens at rest @CL-06 @CL-08 @CL-10 @AU-03', async ({ page }) => {
    const errors = await open(page, SIZES.tablet, '');
    await goTo(page, 'c5-hunt');
    const keys = await clueKeys(page);
    for (const k of keys.slice(0, -1)) await press(page, k);
    await finish(page, '.t-hunt__side');
    await press(page, keys[keys.length - 1]);
    /* the screen held as Pause holds it (motion.js hold(); the footer's button is tested in pause.spec), in the same step as the reading: from
       the test, a Pause can come before the question's narration has started on a loaded runner, and Pause with nothing playing plays the
       screen again instead of holding it (CI and the CI image, 6 Dec 2026) */
    const held = await page.evaluate(() => { SF.motion.hold(true); const s = document.querySelector('.t-hunt__side'), q = s.querySelector('.t-ask').getBoundingClientRect(), b = s.getBoundingClientRect();
      return { running: s.getAnimations({ subtree: true }).filter(a => a.playState === 'running' || a.playState === 'paused').length, whole: Math.round(b.height) === s.scrollHeight && q.bottom <= b.bottom + 1, ghost: !!s.querySelector('.t-leaving') && getComputedStyle(s.querySelector('.t-leaving')).opacity !== '0' }; });
    expect(held).toEqual({ running: 0, whole: true, ghost: false });
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.t-ask')).animationDelay)).not.toBe('0s');   // the question waited for the sixth card to fade
    await press(page, 'mug');   // a card that arrives while the screen is held is shown at once, never held unseen
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.t-hunt__side > .sf-clue-card:not(.t-leaving)')).opacity)).toBe('1');
    await page.evaluate(() => SF.motion.hold(false));   // Play
    await page.locator('.sf-vote__btn[data-a="y"]').click();
    await page.reload(); await page.locator('#gate-go').click();   // a reload resumes the hunt, finished
    await expect(page.locator('.t-ask .sf-feedback')).toBeVisible();
    expect(await page.evaluate(S => ({ scripted: document.querySelector('.t-hunt').getAnimations({ subtree: true }).filter(eval(S)).length, copies: document.querySelectorAll('.t-leaving').length }), SCRIPTED)).toEqual({ scripted: 0, copies: 0 });
    expect(errors).toEqual([]);
  });

  test('the markers pulse three times as the screen opens; a hinted one pulses again @CL-01 @CL-05', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    await goTo(page, 'c5-hunt');
    const pulse = k => page.evaluate(k => { const b = [...document.querySelectorAll('.sf-hotspot[data-k="' + k + '"]')].find(x => x.getClientRects().length), s = getComputedStyle(b, '::after'); return [s.animationName, s.animationIterationCount]; }, k);
    expect(await pulse('mug')).toEqual(['sf-pulse', '3']);
    await page.locator('[data-hint]:visible').click();
    expect((await pulse('cal'))[0]).toBe('sf-pulse');
    expect(errors).toEqual([]);
  });
});
