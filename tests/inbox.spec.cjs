// T04 Inbox decision, with the Chapter 3 screens (rules IB-01 to IB-11, SC-05). Moved from test/inbox.cjs when the chapter was rebuilt from the
// board "Chapter 3: a morning at your desk" (approved 3 Dec 2026): one test for each block of the older file that opened its own pages, each
// checking that all its named checks ran; new tests for the requests panel on the bridge and the results on the key screen (SC-05).
'use strict';
const { test } = require('@playwright/test');
const assert = require('assert');
const { courseUrl, newPage } = require('./helpers.cjs');

test.describe.configure({ timeout: 240000 });
const base = courseUrl();
const check = n => test.info().annotations.push({ type: 'check', description: n });
const checks = () => test.info().annotations.filter(a => a.type === 'check').length;
const SUBJECTS = ['Please confirm goods received today', 'Our bank details have changed', 'Contract award: needed before quarter end'];
const PAUSED = 'You paused · Good call', APPROVED = 'You approved · Let’s look at that again';

/* a page as the older file made it: motion on (the config's default is reduced motion) unless asked, errors kept, past the start gate */
const pager = (browser, errors) => async (vp, opts, query) => { const p = await newPage(browser, Object.assign({ viewport: vp, reducedMotion: 'no-preference' }, opts || {}));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(String(e)));
  await p.goto(query === undefined ? base : courseUrl(query)); await p.click('#gate-go'); return p; };
const go = (p, id) => p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
const jump = p => go(p, 'c3-inbox');
const choose = async (p, c) => { await p.locator('[data-choice="' + c + '"]:not([aria-disabled])').click(); };
const nextOpen = p => p.evaluate(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
const saved = p => p.evaluate(() => __course.state.data.a['c3-inbox']);
const scroll = p => p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
/* open a scene for the first time with the narration held: its hooks are kept in __n and called by step() */
const held = (p, id) => p.evaluate((id) => { const A = __course.audio; if (!A.__play) A.__play = A.play; A.play = function (lines, o) { window.__n = { lines, o }; };
  const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); return __n.lines.map(l => l.id).join(); }, id);
const step = (p, i, f) => p.evaluate(([i, f]) => { if (f === undefined) __n.o.onLine(__n.lines[i], i); else __n.o.onProgress(__n.lines[i], i, f); }, [i, f]);
/* the panel of requests or results as the learner sees it */
const panel = p => p.evaluate(() => { const m = document.querySelector('.t-mail'); if (!m) return null; const r = e => e.getBoundingClientRect(), vis = e => e.getClientRects().length > 0 && getComputedStyle(e).display !== 'none';
  return { on: m.classList.contains('is-on'), head: (m.querySelector('.t-mail__head') || {}).textContent || '', rows: [...m.querySelectorAll('.t-mail__row')].filter(vis).map(x => x.querySelector('.t-mail__subject').textContent + (x.querySelector('.sf-badge') ? ' = ' + x.querySelector('.sf-badge').textContent : '')),
    from: [...m.querySelectorAll('.t-mail__from')].some(vis), box: (b => ({ top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right) }))(r(m)),
    scene: (b => ({ top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right) }))(r(document.querySelector('.sf-scene'))),
    focusable: m.querySelectorAll('button, a, input, [tabindex]').length, hidden: !!m.closest('[aria-hidden="true"]') }; });

test('the inbox walked through: decisions, feedback, steps, the quote, the next request, Replay, Back and on to Chapter 4 @IB-01 @IB-02 @IB-03 @IB-04 @IB-05 @IB-06 @IB-09 @IB-10 @AU-01 @AU-05 @AU-10 @LY-01 @SH-05 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const p = await page({ width: 1280, height: 720 });
  // the instant the screen opens: the Narrator is speaking, so the buttons wait and a click does nothing
  const first = await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c3-inbox'); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i);
    const btn = document.querySelector('[data-choice="a"]'), acts = btn.parentNode; btn.click(); document.querySelector('[data-row="1"]').click();
    return { dis: btn.getAttribute('aria-disabled'), vis: getComputedStyle(acts).display, room: acts.getBoundingClientRect().height > 0, hintTop: (() => { const g = document.querySelector('.t-inbox__hint').getBoundingClientRect().top - document.querySelector('.sf-mail__body').getBoundingClientRect().bottom; return g >= 12 && g <= 24; })(), tab: btn.tabIndex, saved: __course.state.data.a['c3-inbox'] || '', rows: document.querySelectorAll('.sf-mailrow').length, open: document.querySelector('.sf-mailrow.is-open').getAttribute('data-row'),
      locked: [...document.querySelectorAll('.sf-mailrow')].map(r => r.disabled).join(), pane: document.querySelector('.sf-mail__subject').textContent, h1: document.querySelector('#main h1').textContent, count: document.querySelector('#ib-count').textContent, status: document.getElementById('ftr-status').textContent,
      readable: [...document.querySelectorAll('.sf-mailrow')].every(r => { const c = getComputedStyle(r), t = getComputedStyle(r.querySelector('.sf-mailrow__subject')); return c.backgroundColor === 'rgb(255, 255, 255)' && c.opacity === '1' && t.color === getComputedStyle(document.querySelector('#main h1')).color; }) }; });
  assert.deepEqual(first, { dis: 'true', vis: 'none', room: false, hintTop: true, tab: -1, saved: '', rows: 3, open: '0', locked: 'true,true,true', pane: SUBJECTS[0], h1: 'Your inbox', count: '3 of 3 waiting', status: 'Listen, then choose.', readable: true });
  check('[IB-01] opens with 3 requests in the list and the first in the reading pane; while the Narrator speaks the decision buttons are not on the screen (the hint sits right under the text) and cannot be pressed, the other requests cannot be opened, and every row is a readable white row');

  const lines = await p.evaluate(() => { const s = COURSE.built[3]; return [].concat(s[0].vo, s[1].intro, [s[1].prefix.right, s[1].prefix.wrong], s[1].requests.map(r => r.vo), s[2].vo).map(l => l.id + '|' + l.text); });
  assert.deepEqual(lines, [
    'C3-01|Opportunity is the side we control. But controls only work when every reviewer and approver actually does their check. Everyone has a part in preventing fraud. Follow the required approval process, keep records accurate, protect your access and disclose conflicts of interest. Where an independent check is required, make sure it happens. If you review or approve a request, understand its purpose, examine the supporting information and resolve anything unclear before proceeding. Let’s see how you handle a busy morning.',
    'C3-02|Three requests are waiting in your inbox. For each one, choose Approve, or Pause and check.',
    'C3-03|Good call.', 'C3-04|Let’s look at that again.',
    'C3-05|Confirming goods received is a responsibility, not a formality. Verify that the goods have arrived, using the required checks and supporting evidence. Record only what has actually been received.',
    'C3-06|A senior colleague’s endorsement doesn’t replace your own check, and changes to bank details are a common way for money to go missing. Pause. Call the supplier on the number you already have – not the one in the email. Ask Finance before any change goes through.',
    'C3-07|Your manager’s cousin owns this supplier. A family relationship creates a potential conflict of interest that must be disclosed and managed. Pause the decision, follow the policy and seek guidance from Procurement or Compliance. Quarter-end pressure does not remove these requirements.',
    'C3-08|An approval means you’ve done your checks. It’s never a routine click.',
    'C3-09|Now, meet someone everyone trusted to do these checks.' ]); check('[AU-10] Chapter 3 lines match VO script v1.2 (C3-01 to C3-09)');
  const pr = await p.evaluate(() => COURSE.built[3][1].requests.map(r => r.principles.join(' / ')));
  assert.deepEqual(pr, ['Understand your responsibilities / Follow controls and approval requirements / Maintain accurate records',
    'Keep incompatible duties separate / Exercise independent judgement / Verify important information', 'Declare conflicts of interest / Respond to pressure appropriately']); check('[IB-09] principles match storyboard v5, requests A to C');

  // request A: Approve (not the expected answer)
  await p.waitForSelector('[data-choice="a"]:not([aria-disabled])');
  assert.deepEqual(await p.evaluate(() => { const b = document.querySelector('[data-choice="a"]'), box = b.parentNode; return [getComputedStyle(box).display, box.classList.contains('is-arriving'), b.getBoundingClientRect().width > 40, b.tabIndex, document.getElementById('ftr-status').textContent, getComputedStyle(document.querySelector('.t-inbox__fb')).animationName]; }), ['grid', true, true, 0, 'Answer all 3 requests to continue.', 't-inbox-drop']);   // the drop is read from the style in the same step as "arriving": an animationstart event can come late, or not at all, on a loaded runner
  await p.waitForFunction(() => !document.getAnimations().some(a => a.animationName === 't-inbox-drop')); assert.ok(await p.evaluate(() => document.querySelector('.t-inbox__hint').getBoundingClientRect().top - document.querySelector('.sf-mail__actions').getBoundingClientRect().bottom >= 16));
  check('[IB-01] when the Narrator has finished, the decision buttons arrive and can be used, and the line under them moves down to make room, at least 16px clear of them');
  const dots = await p.evaluate(() => [...document.querySelectorAll('.sf-mailrow')].map(r => [r.classList.contains('is-unread'), !!r.querySelector('.sf-mailrow__dot'), getComputedStyle(r.querySelector('.sf-mailrow__subject')).fontWeight, (r.querySelector('.sf-visually-hidden') || {}).textContent || ''].join('|')));
  assert.deepEqual(dots, ['false|false|600|', 'true|true|800|, not opened yet', 'true|true|800|, not opened yet']);
  await p.evaluate(() => { window.__said = []; const say = SF.chrome.announce; SF.chrome.announce = function (t) { if (t) __said.push(t); return say.apply(this, arguments); }; });   // in fast mode a line ends before the live region is filled, so record what is sent to it
  const a1 = await p.evaluate(() => { document.querySelector('[data-choice="a"]').click(); document.querySelector('[data-row="1"]').click(); const m = document.querySelector('.sf-mail'), f = document.querySelector('.t-inbox__fb'), row = document.querySelector('[data-row="0"]'), sub = document.querySelector('.sf-subtitle');
    return { done: m.classList.contains('sf-mail--done'), badge: m.querySelector('.sf-badge').textContent, rowBadge: row.querySelector('.sf-badge').textContent, focus: document.activeElement === m.querySelector('.sf-badge'), head: f.querySelector('.sf-feedback__head').textContent.trim(), choices: document.querySelectorAll('[data-choice]').length,
      cls: f.querySelector('.sf-feedback').className, steps: [...f.querySelectorAll('.sf-prompt > li')].map(l => l.textContent), principles: f.querySelectorAll('.sf-feedback__principles li').length, pane: m.querySelector('.sf-mail__subject').textContent,
      quote: [...m.querySelectorAll('.t-quote p')].map(q => q.textContent), marked: [...m.querySelectorAll('.t-quote mark')].map(q => q.textContent), quoteFirst: !!m.querySelector('.sf-badge + .t-quote'),
      under: f.getBoundingClientRect().top >= m.getBoundingClientRect().bottom, playing: __course.audio.playing, sub: !sub || sub.hidden, status: document.getElementById('ftr-status').textContent, locked: [...document.querySelectorAll('.sf-mailrow')].map(r => r.disabled).join() }; });
  assert.deepEqual(a1, { done: true, badge: APPROVED, rowBadge: APPROVED, focus: true, head: 'Let’s look at that again.', choices: 0, cls: 'sf-feedback sf-feedback--guide sf-feedback--incorrect',
    steps: ['Pause', 'CheckCheck the delivery.', 'AskAsk the warehouse if anything doesn’t match.'], principles: 3, pane: SUBJECTS[0], quote: ['“…I know you haven’t looked at the delivery yet…”'], marked: ['I know you haven’t looked at the delivery yet'], quoteFirst: true,
    under: true, playing: true, sub: true, status: 'Listen to the feedback, then continue.', locked: 'true,true,true' });
  assert.ok(await p.evaluate(() => __said[0].startsWith('Let’s look at that again. Confirming goods received') && __said[0].endsWith('Maintain accurate records.')));
  assert.ok(await p.evaluate(() => __said[0].includes('Record only what has actually been received. Pause. Check the delivery. Ask the warehouse if anything doesn’t match. Principles: ')), 'the on-screen steps of request A are not read out');
  assert.equal(await p.evaluate(() => document.querySelector('.sf-feedback__body').textContent === COURSE.screens.find(s => s.id === 'c3-inbox').requests[0].vo.text), true, 'the reason of request A is not the whole line');
  assert.equal(await saved(p), 'a--'); check('[IB-02 AU-01] Approve on request A: marked on its row and in the pane, saved, cannot be changed; the email’s deciding words kept under the result, marked; feedback under the heading with the whole line as its reason, Pause, Check, Ask and 3 principles, read out (steps included) with no subtitle bar; focus on the result; no other request can be opened meanwhile');
  await p.waitForFunction(() => document.activeElement.getAttribute('data-row') === '1');
  const n1 = await p.evaluate(() => { const r = document.querySelector('[data-row="1"]'); return { next: r.classList.contains('is-next'), disabled: r.disabled, words: r.querySelector('.sf-visually-hidden').textContent, status: document.getElementById('ftr-status').textContent, pane: document.querySelector('.sf-mail__subject').textContent, fb: !!document.querySelector('.sf-feedback'), third: document.querySelector('[data-row="2"]').disabled,
    pulse: document.getAnimations().some(a => a.animationName === 'sf-pulse' && a.effect.target === r.querySelector('.sf-mailrow__dot')) }; });
  assert.deepEqual(n1, { next: true, disabled: false, words: ', ready to open', status: 'Open the next request.', pane: SUBJECTS[0], fb: true, third: true, pulse: true });
  assert.deepEqual(await p.evaluate(() => __said.slice(1)), ['Open the next request.']);
  check('[IB-03 IB-10] when the feedback ends the next request is marked as ready (named for screen readers, its dot pulses), the status and the announcement say "Open the next request.", focus is on its row, and the feedback stays where it is; the third request still cannot be opened');
  { const before = await saved(p); const r = await p.evaluate(() => { document.querySelector('[data-act="replay"]').click(); const sub = document.querySelector('.sf-subtitle'); return { playing: __course.audio.playing, badge: document.querySelector('.sf-mail .sf-badge').textContent, choices: document.querySelectorAll('[data-choice]').length, sub: !sub || sub.hidden }; });
    assert.equal(r.playing, true); assert.equal(await saved(p), before); assert.equal(r.badge, APPROVED); assert.equal(r.choices, 0); assert.equal(r.sub, true); await p.waitForFunction(() => !__course.audio.playing); assert.equal(await saved(p), before);
    check('[AU-05] Replay after a decision plays the feedback again and leaves the decision as it is'); }
  await p.keyboard.press('Enter');     // focus is on the next request's row
  const b1 = await p.evaluate(() => ({ pane: document.querySelector('.sf-mail__subject').textContent, focus: document.activeElement.id, choices: document.querySelectorAll('[data-choice]:not([aria-disabled])').length, fb: !!document.querySelector('.sf-feedback'), open: document.querySelector('.sf-mailrow.is-open').getAttribute('data-row'), status: document.getElementById('ftr-status').textContent, body: document.querySelectorAll('.sf-mail__body p').length, quote: document.querySelectorAll('.t-quote').length }));
  assert.deepEqual(b1, { pane: SUBJECTS[1], focus: 'ib-m', choices: 2, fb: false, open: '1', status: 'Answer all 3 requests to continue.', body: 2, quote: 0 }); check('[IB-03] the learner opens request B from the keyboard: its text and the two decisions are in the pane (no quote before a decision), focus is on its heading');
  await choose(p, 'p'); assert.equal(await p.locator('[data-row="1"] .sf-badge').textContent(), PAUSED);
  assert.deepEqual(await p.evaluate(() => [[...document.querySelectorAll('.t-quote mark')].map(q => q.textContent).join(' | '), document.querySelector('.sf-feedback__body').textContent, [...document.querySelectorAll('.sf-prompt > li')].map(l => l.textContent).join(' | ')]),
    ['or call the number below | Looks fine. Please update.', 'A senior colleague’s endorsement doesn’t replace your own check, and changes to bank details are a common way for money to go missing.', 'Pause | CheckCall the supplier on the number you already have – not the one in the email. | AskAsk Finance before any change goes through.']);
  assert.equal(await nextOpen(p), false); check('[IB-02 IB-04] Pause on request B: Good call; the reason is the line up to "Pause." and the steps are the rest; its two deciding phrases are marked; Next still locked with one request left');
  await p.waitForFunction(() => document.querySelector('[data-row="2"]').classList.contains('is-next'));
  // a decided request opens its feedback again from the list
  const again = await p.evaluate(() => { document.querySelector('[data-row="0"]').click(); return { head: document.querySelector('.sf-feedback__head').textContent.trim(), pane: document.querySelector('.sf-mail__subject').textContent, focus: document.activeElement.id, playing: __course.audio.playing, next: document.querySelector('[data-row="2"]').classList.contains('is-next'), status: document.getElementById('ftr-status').textContent, quote: document.querySelectorAll('.t-quote mark').length, sub: (() => { const e = document.querySelector('.sf-subtitle'); return !e || e.hidden; })() }; });   // opened and read in one step: the replayed line lasts 30 ms
  assert.deepEqual(again, { head: 'Let’s look at that again.', pane: SUBJECTS[0], focus: 'ib-m', playing: true, next: true, status: 'Open the next request.', quote: 1, sub: true }); check('[IB-05] a decided request opens its result, its quote and feedback again from the list and replays its line; focus on its heading; the next request stays ready');
  await p.waitForFunction(() => !__course.audio.playing);
  await p.click('[data-row="2"]'); await choose(p, 'p'); await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
  assert.deepEqual(await p.evaluate(() => { const f = document.querySelector('.sf-feedback'), r = COURSE.screens.find(s => s.id === 'c3-inbox').requests[2]; return [[...f.querySelectorAll('.sf-prompt > li')].map(l => l.textContent).join(' | '), f.querySelector('.sf-feedback__body').textContent === r.vo.text, f.querySelectorAll('.sf-feedback__principles li').length,
    __said.find(x => x.startsWith('Good call. Your manager’s cousin')) === 'Good call. ' + r.vo.text + ' Principles: Declare conflicts of interest, Respond to pressure appropriately.', [...document.querySelectorAll('.t-quote mark')].map(q => q.textContent).join(' | ')]; }),
    ['PausePause the decision. | CheckFollow the policy. | AskSeek guidance from Procurement or Compliance.', true, 2, true, 'My cousin owns it | No need to go back to the other bidders.']);
  check('[IB-02] request C: the whole line is the reason, and its three steps are shown in the line’s own words (Pause, Check, Ask) but not read out again, as its line says them itself; its two deciding phrases are marked');
  assert.equal(await saved(p), 'app'); assert.equal(await p.textContent('#ib-count'), 'All 3 answered'); assert.equal(await p.locator('[data-choice]').count(), 0); assert.equal(await p.locator('.sf-mailrow.is-next, .sf-mailrow.is-unread').count(), 0); check('[IB-04 IB-02] after the third request Next opens; decisions cannot be changed');
  assert.equal(await scroll(p), 0); check('[LY-01] 1280 x 720: no scrolling with everything answered');

  // the closing line with the learner's results, then Chapter 4
  await p.waitForTimeout(650); await p.click('[data-act="next"]'); assert.equal(await p.locator('#main h1').textContent(), 'An approval means you’ve done your checks');
  await p.waitForFunction(() => document.querySelector('.t-beat.is-on .sf-lesson__text')); assert.equal(await p.locator('.sf-lesson__text').textContent(), 'An approval means you’ve done your checks. It’s never a routine click.');
  assert.deepEqual((await panel(p)).rows, [SUBJECTS[0] + ' = ' + APPROVED, SUBJECTS[1] + ' = ' + PAUSED, SUBJECTS[2] + ' = ' + PAUSED]); check('[SC-05] the key screen shows the three decisions just made');
  await p.click('[data-act="back"]'); assert.equal(await p.locator('.sf-mailrow .sf-badge').count(), 3); assert.equal(await nextOpen(p), true); assert.equal(await p.evaluate(() => __course.audio.playing), false);
  assert.deepEqual(await p.evaluate(() => [document.querySelector('.sf-mail__subject').textContent, !!document.querySelector('.sf-feedback')]), [SUBJECTS[2], true]); check('[IB-06] coming back: all three results shown, the last request with its feedback, Next open, nothing replayed');
  await p.click('[data-act="next"]'); await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled')); await p.waitForTimeout(650); await p.click('[data-act="next"]');
  assert.ok((await p.textContent('#main')).includes('Meet Erica')); check('[SH-05] key message screen (C3-08, C3-09), then on to Chapter 4');
  assert.equal(checks(), 16, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('coming back part-way, during the last feedback, and with saved data that is not decisions @IB-06 @IB-07 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  let p = await page({ width: 1280, height: 720 }); await jump(p); await choose(p, 'p'); await p.waitForFunction(() => document.querySelector('[data-row="1"]').classList.contains('is-next'));
  await p.reload(); await p.click('#gate-go');
  const back = await p.evaluate(() => ({ id: COURSE.screens[__course.engine.current].id, done: document.querySelectorAll('.sf-mailrow .sf-badge').length, pane: document.querySelector('.sf-mail__subject').textContent, open: document.querySelectorAll('[data-choice]:not([aria-disabled])').length, playing: __course.audio.playing, count: document.querySelector('#ib-count').textContent }));
  assert.equal(await p.textContent('#ftr-status'), 'Answer all 3 requests to continue.');
  assert.deepEqual(back, { id: 'c3-inbox', done: 1, pane: SUBJECTS[1], open: 2, playing: false, count: '2 of 3 waiting' }); check('[IB-06] resume part-way: request A kept, request B open in the pane, intro not replayed');
  await p.close();
  p = await page({ width: 1280, height: 720 });
  const late = await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c3-inbox'); const d = __course.state.data; d.m = i; d.a['c3-inbox'] = 'ppa'; __course.engine.go(i);
    return { next: document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), playing: __course.audio.playing, status: document.getElementById('ftr-status').textContent, head: document.querySelector('.sf-feedback__head').textContent.trim() }; });
  assert.deepEqual(late, { next: true, playing: true, status: 'Listen to the feedback, then continue.', head: 'Let’s look at that again.' });
  await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled')); check('[IB-06] left during the last feedback: it plays again, then Next opens');
  const odd = await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c3-inbox'); const d = __course.state.data; d.m = i; d.a['c3-inbox'] = 'xyz!!'; __course.engine.go(i); return document.querySelector('#ib-count').textContent + ' ' + document.querySelectorAll('.sf-mailrow .sf-badge').length; });
  assert.equal(odd, '3 of 3 waiting 0'); check('[IB-07] unexpected saved data is ignored');
  assert.equal(checks(), 3); assert.deepEqual(errors, []);
});

test('shorter and narrower desktop windows, and a tablet: every state fits, the longest feedback included @LY-01 @IB-02 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  for (const vp of [{ width: 1366, height: 640 }, { width: 1280, height: 620 }, { width: 1024, height: 700 }, { width: 768, height: 1024 }]) {
    const p = await page(vp); await jump(p);
    for (const [i, c] of [[0, 'a'], [1, 'p'], [2, 'p']]) { if (i) { await p.waitForFunction((i) => document.querySelector('[data-row="' + i + '"]').classList.contains('is-next'), i); await p.click('[data-row="' + i + '"]'); assert.equal(await scroll(p), 0, vp.width + ' x ' + vp.height + ' scrolls with request ' + i + ' open'); }
      await choose(p, c); await p.waitForFunction(() => !__course.audio.playing);
      const fit = await p.evaluate(() => { const f = document.querySelector('.sf-feedback').getBoundingClientRect(), pn = document.querySelector('.sf-mailpane').getBoundingClientRect(), ft = document.querySelector('#ftr').getBoundingClientRect(); return [document.documentElement.scrollHeight - innerHeight, f.bottom <= pn.bottom, pn.bottom <= ft.top, [...document.querySelectorAll('.sf-prompt__text, .sf-feedback__body, .t-quote p')].every(e => e.scrollWidth <= e.clientWidth + 1)]; });
      const layout = fit[0] ? await p.evaluate(() => [...document.querySelectorAll('#main, .t-inbox, .sf-mailpane, .sf-mail, .t-inbox__fb, .sf-feedback, .sf-maillist, .sf-mailpane > [data-subtitles]')].map(e => (e.id || e.className.split(' ').slice(0, 2).join('.')) + ' ' + Math.round(e.getBoundingClientRect().top) + '+' + Math.round(e.getBoundingClientRect().height)).join('; ')) : '';
      assert.deepEqual(fit, [0, true, true, true], vp.width + ' x ' + vp.height + ' after ' + c + ': ' + fit + ' ' + layout); }
    if (vp.width === 768) assert.deepEqual(await p.evaluate(() => { const li = [...document.querySelectorAll('.sf-prompt > li')], r = e => e.getBoundingClientRect(); return [li.every(l => Math.abs(r(l.querySelector('.sf-prompt__word')).top - r(l.querySelector('.sf-prompt__text')).top) < 6), li.slice(1).every(l => getComputedStyle(l, '::before').display === 'none')]; }), [true, true], '768: a step is not one line, word then words, with no arrow');
    await p.close();
  }
  check('[LY-01 IB-02] no scrolling at 1366 x 640, 1280 x 620, 1024 x 700 and 768 x 1024 in any state, the feedback stays inside the pane, and on the tablet each step is one line with no arrows');
  assert.equal(checks(), 1); assert.deepEqual(errors, []);
});

test('phone: the pane takes its request’s place, both decisions in view, steps one to a line @IB-08 @IB-02 @LY-03 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  for (const vp of [{ width: 390, height: 664 }, { width: 360, height: 640 }]) {
    const p = await page(vp); await jump(p); await p.waitForSelector('[data-choice="p"]:not([aria-disabled])');
    const open = await p.evaluate(() => { const r = e => e.getBoundingClientRect(), a = r(document.querySelector('[data-choice="a"]')), b = r(document.querySelector('[data-choice="p"]')), ft = r(document.getElementById('ftr')), row = document.querySelector('[data-row="0"]');
      return { rowShown: row.getBoundingClientRect().width > 1, rowRead: !row.closest('[aria-hidden]') && getComputedStyle(row).display !== 'none' && getComputedStyle(row).visibility !== 'hidden', side: Math.abs(a.top - b.top) < 2 && a.right <= b.left, inView: b.bottom <= ft.top && a.top >= 0, tall: Math.min(a.height, b.height) >= 44, wide: document.documentElement.scrollWidth <= innerWidth }; });
    assert.deepEqual(open, { rowShown: false, rowRead: true, side: true, inView: true, tall: true, wide: true }, vp.width + ': ' + JSON.stringify(open));
    await choose(p, 'p');
    const ph = await p.evaluate(() => { const row = document.querySelector('[data-row="0"]'), pn = document.querySelector('.sf-mailpane'); const r = e => e.getBoundingClientRect();
      return { under: pn.parentNode === row.parentNode, stacked: (() => { const li = [...document.querySelectorAll('.sf-prompt > li')].map(r); return li[1].top >= li[0].bottom && li[2].top >= li[1].bottom; })(), wide: document.documentElement.scrollWidth <= innerWidth }; });
    assert.deepEqual(ph, { under: true, stacked: true, wide: true });
    await p.waitForFunction(() => { const f = document.querySelector('.sf-feedback__head').getBoundingClientRect(), h = document.querySelector('#hdr').getBoundingClientRect(), ft = document.querySelector('#ftr').getBoundingClientRect(); return f.top >= h.bottom - 1 && f.top < ft.top; }, null, { timeout: 3000 });
    if (vp.width === 390) { await p.setViewportSize({ width: 1280, height: 720 }); await p.waitForFunction(() => document.querySelector('.sf-mailpane').parentNode.classList.contains('t-inbox'), null, { timeout: 3000 });
      assert.equal(await p.evaluate(() => document.querySelector('[data-row="0"]').getBoundingClientRect().width > 1), true, 'wider again: the open row is not shown'); }
    await p.close();
  }
  check('[IB-08 LY-03] 390 × 664 and 360 × 640: the open request’s row gives way to its pane (off the screen, still read by screen readers), Approve and Pause and check side by side, 44 px high, both in view above the footer; after a decision the steps stack, the feedback comes into view, no sideways scroll; wider again, the pane returns to the right-hand column and the row is back');
  assert.equal(checks(), 1); assert.deepEqual(errors, []);
});

test('reduced motion: the ready dot does not pulse @IB-10 @SH-29 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const q = await page({ width: 1280, height: 720 }, { reducedMotion: 'reduce' }); await jump(q); await choose(q, 'p'); await q.waitForFunction(() => document.querySelector('[data-row="1"]').classList.contains('is-next'));
  assert.equal(await q.evaluate(() => document.getAnimations().filter(a => a.animationName === 'sf-pulse').length), 0); check('[IB-10 SH-29] with reduced motion the ready dot does not pulse');
  assert.equal(checks(), 1); assert.deepEqual(errors, []);
});

test('C3-01 on its own scene: the lesson, the points, the heading over the last three, the requests arriving, at three sizes and at the Narrator’s pace @IB-11 @SC-01 @SC-03 @SC-04 @SC-05 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const q = await page({ width: 1280, height: 720 }); const order = await q.evaluate(() => COURSE.screens.map(s => s.id)); const at = order.indexOf('c3-bridge');
  assert.equal(order[at + 1], 'c3-inbox'); assert.equal(order[at - 1], 'c3-intro', 'the bridge is not right after the chapter opening: ' + order[at - 1]);
  const d = await q.evaluate(() => { const b = COURSE.screens.find(s => s.id === 'c3-bridge'), ib = COURSE.screens.find(s => s.id === 'c3-inbox'), l = b.vo[0], S = t => SF.words.startOf(t, l.text), all = [].concat(...l.traits.map(g => (g.label ? [g.label] : []).concat(g.items))).map(S);
    return { lines: b.vo.map(x => x.id).join(), intro: ib.intro.map(x => x.id).join(), from: all.every(x => x > 0) && S(l.lesson.text) > 0, first: S(l.lesson.text) < Math.min(...all), inOrder: all.every((x, k) => !k || x > all[k - 1]), groups: l.traits.map(g => (g.label ? 'label+' : '') + g.items.length).join(), bg: b.bg, key: COURSE.screens.find(s => s.id === 'c3-key').bg,
      head: SF.words.has(l.inbox.head, COURSE.chapters[2].intro), arrive: S(l.inbox.at) > Math.max(...all) }; });
  assert.deepEqual(d, { lines: 'C3-01', intro: 'C3-02', from: true, first: true, inOrder: true, groups: '4,label+3', bg: 'media/img/bg-your-desk-wide.webp', key: 'media/img/bg-your-desk-wide.webp', head: true, arrive: true });
  check('[IB-11 SC-01 SC-05] the bridge data: one line, the lesson first, then four points, then a heading and three points, all words from the line in the order spoken; the requests arrive last, under the words of the chapter’s opening sentence; the wider picture of the desk here and on the key screen');

  // held: the panel waits for "Let’s see how you handle a busy morning"
  assert.equal(await held(q, 'c3-bridge'), 'C3-01'); await step(q, 0);
  const atArrive = await q.evaluate(() => { const l = COURSE.screens.find(s => s.id === 'c3-bridge').vo[0]; return SF.words.startOf(l.inbox.at, l.text); });
  await step(q, 0, atArrive - 0.01); assert.equal((await panel(q)).on, false, 'the requests arrive before the Narrator says so');
  await step(q, 0, atArrive); const pn = await panel(q);
  assert.deepEqual({ on: pn.on, head: pn.head, rows: pn.rows, from: pn.from, focusable: pn.focusable, hidden: pn.hidden }, { on: true, head: 'Three requests are waiting', rows: SUBJECTS, from: true, focusable: 0, hidden: true });
  assert.ok(pn.box.top >= pn.scene.top && pn.box.bottom <= pn.scene.bottom && pn.box.right <= pn.scene.right && pn.box.left > (pn.scene.left + pn.scene.right) / 2, 'the panel is not on the right of the picture: ' + JSON.stringify(pn));
  assert.equal(await q.evaluate(() => { const m = document.querySelector('.t-mail').getBoundingClientRect(); return [...document.querySelectorAll('.t-beat.is-on .t-trait, .sf-lesson')].some(e => { const c = e.getBoundingClientRect(); return m.left < c.right && m.right > c.left && m.top < c.bottom && m.bottom > c.top; }); }), false, 'the panel covers the lesson or a point');
  check('[SC-05] the three requests arrive on the wall, top right of the picture, under "Three requests are waiting", with sender, time and subject, when the Narrator says "Let’s see how you handle a busy morning", not before; nothing in the panel can take focus, and it covers no point or the lesson');
  await q.evaluate(() => { __course.audio.play = __course.audio.__play; }); await go(q, 'c3-key'); await go(q, 'c3-bridge'); await q.waitForFunction(() => !__course.audio.playing); await q.waitForTimeout(200);
  const v = await q.evaluate(() => { const sc = document.querySelector('.sf-scene').getBoundingClientRect(), on = [...document.querySelectorAll('.t-beat.is-on .t-trait.is-on')], les = document.querySelector('.sf-lesson'), lr = les.getBoundingClientRect(), tr = on.map(e => e.getBoundingClientRect()), lab = document.querySelector('.t-trait--label'), labR = lab.getBoundingClientRect(), after = lab.nextElementSibling.getBoundingClientRect();
    return { traits: on.map(e => e.textContent.trim()).join(' | '), groupsOn: document.querySelectorAll('.t-over--traits.is-on .sf-traits').length, lesson: les.querySelector('.sf-lesson__text').textContent, inside: tr.concat([lr]).every(r => r.left >= sc.left && r.right <= sc.right && r.top >= sc.top && r.bottom <= sc.bottom), apart: tr.every(r => r.top > lr.bottom), columns: [...new Set(tr.map(r => Math.round(r.left)))].length,
      label: getComputedStyle(lab).backgroundColor === 'rgba(0, 0, 0, 0)' && getComputedStyle(lab).textTransform === 'uppercase' && labR.bottom <= after.top, level: (() => { const t = [...lab.parentNode.children].slice(1, 3).map(e => Math.round(e.getBoundingClientRect().top)); return t[0] === t[1]; })(),
      domFirst: !!(les.closest('.t-beat').compareDocumentPosition(on[0].closest('.t-beat')) & 4), sr: [...document.querySelectorAll('#main .sf-visually-hidden p')].map(x => x.textContent).filter(t => t.startsWith('Narrator: Opportunity is the side we control.') || t.startsWith('On screen:')),
      next: document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), scroll: document.documentElement.scrollHeight - innerHeight, people: document.querySelectorAll('.sf-scene__character').length, mail: document.querySelector('.t-mail').classList.contains('is-on') }; });
  assert.deepEqual(v, { traits: 'Follow the required approval process | Keep records accurate | Protect your access | Disclose conflicts of interest | If you review or approve a request | Understand its purpose | Examine the supporting information | Resolve anything unclear', groupsOn: 2, lesson: 'Everyone has a part in preventing fraud.', inside: true, apart: true, columns: 2,
    label: true, level: true, domFirst: true, sr: [(await q.evaluate(() => 'Narrator: ' + COURSE.screens.find(s => s.id === 'c3-bridge').vo[0].text)), 'On screen: Three requests are waiting: ' + SUBJECTS.join('; ') + '.'], next: false, scroll: 0, people: 0, mail: true });
  check('[IB-11 SC-01 SC-03] at the end of the line: the lesson, four points, the heading (no tag: no fill, capitals, above its points) and three points under it level in two columns, the requests panel, all inside the picture; listed for screen readers with what the panel says; no character, nothing scrolls at 1280 × 720, Next open');
  for (const [w, hh] of [[1280, 620], [1024, 700], [1000, 700], [900, 600]]) { await q.setViewportSize({ width: w, height: hh }); await q.evaluate(() => SF.chrome.subtitle({ speaker: 'Narrator', text: 'Follow the required approval process, keep records accurate, protect your access and disclose conflicts of interest.' })); await q.waitForTimeout(150);
    assert.equal(await q.evaluate(() => { const a = document.querySelector('#main .sf-subtitle').getBoundingClientRect(); return [...document.querySelectorAll('.t-beat.is-on .t-trait, .sf-lesson, .t-mail')].some(e => { const c = e.getBoundingClientRect(); return a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top; }); }), false, w + '×' + hh + ': the subtitle covers a point, the lesson or the requests'); }
  for (const [w, hh] of [[768, 1024], [768, 860], [820, 1180]]) { await q.setViewportSize({ width: w, height: hh }); await q.waitForTimeout(150);
    let got; assert.deepEqual(got = await q.evaluate(() => { const f = document.getElementById('ftr').getBoundingClientRect().top, sc = document.querySelector('.sf-scene').getBoundingClientRect(), les = document.querySelector('.sf-lesson').getBoundingClientRect(), m = document.querySelector('.t-mail').getBoundingClientRect();
      return [[...document.querySelectorAll('.t-trait, .sf-lesson')].every(e => { const r = e.getBoundingClientRect(); return r.bottom <= f && r.top >= sc.bottom; }), document.documentElement.scrollHeight - innerHeight, new Set([...document.querySelectorAll('.t-trait:not(.t-trait--label)')].map(e => Math.round(e.getBoundingClientRect().left))).size,
        Math.abs(les.width - sc.width) < 2, m.top >= sc.top && m.bottom <= sc.bottom && m.left < (sc.left + sc.right) / 2, document.querySelector('.t-mail__from').getClientRects().length]; }), [true, 0, 2, true, true, 0], w + '×' + hh + ' ' + JSON.stringify(got) + ': the lesson and the points are not all under the picture and above the footer, the lesson card not as wide as the picture, or the requests not on the left of the picture with their subjects only'); }
  check('[IB-11 SC-05] clear of a two-line subtitle at 1280 × 620, 1024 × 700, 1000 × 700 and 900 × 600; on an upright tablet the lesson (as wide as the picture) and the points are under the picture and above the footer, in two columns, and the requests stay on the wall, on the left, subjects only');
  await q.setViewportSize({ width: 1280, height: 720 });
  await q.click('[data-act="next"]'); await q.waitForFunction(() => COURSE.screens[__course.engine.current].id === 'c3-inbox'); await q.close();

  /* at the Narrator's pace, on a phone: the lesson, then the first four points, then the heading and three more in their place, then one line on the picture; what arrives under the fold is brought into view */
  const s = await page({ width: 390, height: 664 }, { reducedMotion: 'reduce' }, '');
  await s.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c3-bridge'); __course.state.data.m = i; __course.engine.go(i); });
  let a; const state = () => s.evaluate(() => { const g = [...document.querySelectorAll('.sf-traits')].map(u => u.querySelectorAll('.t-trait.is-on').length), les = document.querySelector('.sf-lesson'), f = document.getElementById('ftr').getBoundingClientRect(), r = les.getBoundingClientRect(), on = [...document.querySelectorAll('.t-trait.is-on')].pop();
    return { g: g.join(), lesson: les.closest('.t-beat').classList.contains('is-on'), lessonSeen: r.top >= 0 && r.bottom <= f.top, lastSeen: !on || on.getBoundingClientRect().bottom <= f.top, locked: document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), y: Math.round(scrollY), mail: document.querySelector('.t-mail').classList.contains('is-on') }; });
  a = await state(); assert.deepEqual([a.g, a.lesson, a.locked, a.y, a.mail], ['0,0', false, true, 0, false], JSON.stringify(a));
  await s.waitForFunction(() => document.querySelector('.sf-lesson').closest('.t-beat').classList.contains('is-on'), null, { timeout: 20000 }); await s.waitForTimeout(600); a = await state(); assert.deepEqual([a.g, a.lessonSeen, a.locked], ['0,0', true, true], JSON.stringify(a));
  await s.waitForFunction(() => document.querySelectorAll('.sf-traits')[0].querySelectorAll('.t-trait.is-on').length === 4, null, { timeout: 20000 }); await s.waitForTimeout(600); a = await state(); assert.deepEqual([a.g, a.lesson, a.lastSeen, a.locked, a.y > 0], ['4,0', true, true, true, true], JSON.stringify(a));
  await s.waitForFunction(() => document.querySelectorAll('.t-trait.is-on').length === 8, null, { timeout: 20000 }); await s.waitForTimeout(600); a = await state(); assert.deepEqual([a.g, a.lastSeen, a.locked, a.mail], ['4,4', true, true, false], JSON.stringify(a));
  await s.waitForFunction(() => document.querySelector('.t-mail').classList.contains('is-on'), null, { timeout: 20000 });
  const pill = await panel(s); assert.deepEqual([pill.head, pill.rows.length, pill.box.top >= pill.scene.top && pill.box.bottom <= pill.scene.bottom && pill.box.left >= pill.scene.left], ['Three requests are waiting', 0, true], JSON.stringify(pill));
  await s.waitForFunction(() => !__course.audio.playing, null, { timeout: 40000 }); await s.waitForTimeout(400); a = await state(); assert.deepEqual([a.g, a.lesson, a.locked], ['4,4', true, false], JSON.stringify(a));
  check('[IB-11 SC-01 SC-04 SC-05] at the Narrator’s pace on a phone: the lesson, then four points, then the heading and three more, each when it is said and brought into view; at the last sentence one line, "Three requests are waiting", on the picture; Next opens when the line ends');
  assert.equal(checks(), 5); assert.deepEqual(errors, []);
});

test('the key screen: the learner’s results by the lesson, at three sizes, whatever was decided @SC-05 @SC-03 @LY-01 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const at = async (p, got) => { await p.evaluate((got) => { if (got === null) delete __course.state.data.a['c3-inbox']; else __course.state.data.a['c3-inbox'] = got; }, got); await go(p, 'c3-key'); await p.waitForFunction(() => !__course.audio.playing); await p.waitForTimeout(150); return panel(p); };
  const p = await page({ width: 1280, height: 720 }, { reducedMotion: 'reduce' });
  for (const [got, want] of [['pap', [PAUSED, APPROVED, PAUSED]], ['ppp', [PAUSED, PAUSED, PAUSED]], ['aa-', [APPROVED, APPROVED, '']], [null, ['', '', '']], ['x!', ['', '', '']]]) {
    const r = await at(p, got); assert.deepEqual(r.rows, SUBJECTS.map((s, k) => s + (want[k] ? ' = ' + want[k] : '')), 'saved ' + got);
    assert.equal(await p.evaluate(() => document.querySelectorAll('.t-mail .sf-badge--correct').length), want.filter(w => w === PAUSED).length, 'saved ' + got + ': a right decision is not shown as right'); }
  check('[SC-05] the results follow the saved decisions (pap, ppp, two approved and one not decided, none saved, saved data that is not decisions): a request not decided has no result, a right one is shown as right');
  let r = await at(p, 'pap');
  assert.deepEqual([r.on, r.head, r.from, r.focusable, r.hidden, r.box.right <= r.scene.right && r.box.top >= r.scene.top && r.box.left > (r.scene.left + r.scene.right) / 2, await scroll(p)], [true, '', false, 0, true, true, 0]);
  assert.equal(await p.evaluate(() => { const m = document.querySelector('.t-mail').getBoundingClientRect(), l = document.querySelector('.sf-lesson').getBoundingClientRect(); return m.left < l.right && m.right > l.left && m.top < l.bottom && m.bottom > l.top; }), false, 'the results cover the lesson');
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('#main .sf-visually-hidden p')].map(x => x.textContent).filter(t => t.startsWith('On screen:'))), ['On screen: ' + SUBJECTS.map((s, k) => s + ': ' + [PAUSED, APPROVED, PAUSED][k]).join('; ') + '.']);
  check('[SC-05 SC-03 LY-01] desktop: the results top right of the picture, subject and result only, clear of the lesson, nothing in them can take focus, listed for screen readers; no scroll');
  await p.setViewportSize({ width: 768, height: 1024 }); await p.waitForTimeout(150); r = await panel(p);
  assert.deepEqual([r.box.top >= r.scene.bottom, await p.evaluate(() => { const b = [...document.querySelectorAll('.t-mail__row')].map(x => [x.querySelector('.t-mail__subject').getBoundingClientRect(), x.querySelector('.sf-badge').getBoundingClientRect()]); return b.every(([s, g]) => Math.abs(s.top + s.height / 2 - (g.top + g.height / 2)) < 4 && g.left > s.right); }), await scroll(p)], [true, true, 0]);
  check('[SC-05 LY-01] tablet: the results under the picture, each request and its result on one line; no scroll');
  for (const vp of [{ width: 390, height: 664 }, { width: 360, height: 640 }]) { await p.setViewportSize(vp); await p.waitForTimeout(150);
    assert.deepEqual(await p.evaluate(() => { const m = document.querySelector('.t-mail').getBoundingClientRect(), l = document.querySelector('.sf-lesson').getBoundingClientRect(); return [m.top >= l.bottom, document.documentElement.scrollWidth <= innerWidth]; }), [true, true], vp.width + ': the results are not under the lesson'); }
  check('[SC-05] phone: the results under the lesson, no sideways scroll, at 390 × 664 and 360 × 640');
  assert.equal(checks(), 4); assert.deepEqual(errors, []);
});

test('Chapter 3: no screen scrolls on a desktop or a tablet, before or after the learner acts @LY-01 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let n = 0;
  for (const vp of [{ width: 1280, height: 720 }, { width: 768, height: 1024 }]) {
    const p = await page(vp, { reducedMotion: 'reduce' }); await p.evaluate(() => { __course.state.data.a['c3-inbox'] = 'pap'; });
    for (const id of ['c3-intro', 'c3-bridge', 'c3-key']) { await go(p, id); await p.waitForFunction(() => !__course.audio.playing); await p.waitForTimeout(150); assert.equal(await scroll(p), 0, vp.width + ' ' + id); n++; }
    await p.close();
  }
  assert.equal(n, 6); check('[LY-01] c3-intro, c3-bridge (to its end) and c3-key do not scroll at 1280 × 720 or 768 × 1024 (the inbox is checked in each of its states above)');
  assert.equal(checks(), 1); assert.deepEqual(errors, []);
});
