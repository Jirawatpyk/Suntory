/* T04 Inbox decision, with the Chapter 3 screens. Usage: node test/inbox.cjs  (needs Playwright) */
const { chromium } = require('./browser.cjs'); const path = require('path'); const assert = require('assert');
(async () => {
  const base = 'file://' + path.resolve(__dirname, '../src/index.html?fast=1');
  const b = await chromium.launch(); const errors = [];
  const ok = (name) => console.log('  ok  ' + name);
  const page = async (vp) => { const c = await b.newContext({ viewport: vp }); const p = await c.newPage();
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(String(e)));
    await p.goto(base); await p.click('#gate-go'); return p; };
  const jump = `(() => { const i = COURSE.screens.findIndex(s => s.id === 'c3-inbox'); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); })()`;
  const choose = async (p, c) => { await p.locator('[data-choice="' + c + '"]:not([aria-disabled])').click(); };
  const nextOpen = p => p.evaluate(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
  const saved = p => p.evaluate(() => __course.state.data.a['c3-inbox']);

  let p = await page({ width: 1280, height: 720 });
  // the instant the screen opens: the Narrator is speaking, so the buttons wait and a click does nothing
  const first = await p.evaluate((j) => { eval(j); const btn = document.querySelector('[data-choice="a"]'), acts = btn.parentNode; btn.click(); document.querySelector('[data-row="1"]').click();
    return { dis: btn.getAttribute('aria-disabled'), vis: getComputedStyle(acts).display, room: acts.getBoundingClientRect().height > 0, hintTop: (() => { const g = document.querySelector('.t-inbox__hint').getBoundingClientRect().top - document.querySelector('.sf-mail__body').getBoundingClientRect().bottom; return g >= 12 && g <= 24; })(), tab: btn.tabIndex, saved: __course.state.data.a['c3-inbox'] || '', rows: document.querySelectorAll('.sf-mailrow').length, open: document.querySelector('.sf-mailrow.is-open').getAttribute('data-row'),
      locked: [...document.querySelectorAll('.sf-mailrow')].map(r => r.disabled).join(), pane: document.querySelector('.sf-mail__subject').textContent, h1: document.querySelector('#main h1').textContent, count: document.querySelector('#ib-count').textContent, status: document.getElementById('ftr-status').textContent,
      readable: [...document.querySelectorAll('.sf-mailrow')].every(r => { const c = getComputedStyle(r), t = getComputedStyle(r.querySelector('.sf-mailrow__subject')); return c.backgroundColor === 'rgb(255, 255, 255)' && c.opacity === '1' && t.color === getComputedStyle(document.querySelector('#main h1')).color; }) }; }, jump);
  assert.deepEqual(first, { dis: 'true', vis: 'none', room: false, hintTop: true, tab: -1, saved: '', rows: 3, open: '0', locked: 'true,true,true', pane: 'Please confirm goods received today', h1: 'Your inbox', count: '3 of 3 waiting', status: 'Listen, then choose.', readable: true });
  ok('[IB-01] opens with 3 requests in the list and the first in the reading pane; while the Narrator speaks the decision buttons are not on the screen (the hint sits right under the text) and cannot be pressed, the other requests cannot be opened, and every row is a readable white row');

  const lines = await p.evaluate(() => { const s = COURSE.built[3]; return [].concat(s[0].vo, s[1].intro, [s[1].prefix.right, s[1].prefix.wrong], s[1].requests.map(r => r.vo), s[2].vo).map(l => l.id + '|' + l.text); });
  assert.deepEqual(lines, [
    'C3-01|Opportunity is the side we control. But controls only work when every reviewer and approver actually does their check. Everyone has a part in preventing fraud. Follow the required approval process, keep records accurate, protect your access and disclose conflicts of interest. Where an independent check is required, make sure it happens. If you review or approve a request, understand its purpose, examine the supporting information and resolve anything unclear before proceeding. Let’s see how you handle a busy morning.',
    'C3-02|Three requests are waiting in your inbox. For each one, choose Approve, or Pause and check.',
    'C3-03|Good call.', 'C3-04|Let’s look at that again.',
    'C3-05|Confirming goods received is a responsibility, not a formality. Verify that the goods have arrived, using the required checks and supporting evidence. Record only what has actually been received.',
    'C3-06|A senior colleague’s endorsement doesn’t replace your own check, and changes to bank details are a common way for money to go missing. Pause. Call the supplier on the number you already have – not the one in the email. Ask Finance before any change goes through.',
    'C3-07|Your manager’s cousin owns this supplier. A family relationship creates a potential conflict of interest that must be disclosed and managed. Pause the decision, follow the policy and seek guidance from Procurement or Compliance. Quarter-end pressure does not remove these requirements.',
    'C3-08|An approval means you’ve done your checks. It’s never a routine click.',
    'C3-09|Now, meet someone everyone trusted to do these checks.' ]); ok('[AU-10] Chapter 3 lines match VO script v1.2 (C3-01 to C3-09)');
  const pr = await p.evaluate(() => COURSE.built[3][1].requests.map(r => r.principles.join(' / ')));
  assert.deepEqual(pr, ['Understand your responsibilities / Follow controls and approval requirements / Maintain accurate records',
    'Keep incompatible duties separate / Exercise independent judgement / Verify important information', 'Declare conflicts of interest / Respond to pressure appropriately']); ok('[IB-09] principles match storyboard v5, requests A to C');


  // request A: Approve (not the expected answer)
  await p.evaluate(() => { window.__drops = 0; document.addEventListener('animationstart', e => { if (e.animationName === 't-inbox-drop') window.__drops++; }); });   // a slow runner can be past the short move before it looks
  await p.waitForSelector('[data-choice="a"]:not([aria-disabled])');
  assert.deepEqual(await p.evaluate(() => { const b = document.querySelector('[data-choice="a"]'), box = b.parentNode; const h = document.querySelector('.t-inbox__hint').getBoundingClientRect(), bb = box.getBoundingClientRect(); return [getComputedStyle(box).display, box.classList.contains('is-arriving'), b.getBoundingClientRect().width > 40, b.tabIndex, document.getElementById('ftr-status').textContent, window.__drops > 0 || document.getAnimations().some(a => a.animationName === 't-inbox-drop')]; }), ['grid', true, true, 0, 'Answer all 3 requests to continue.', true]);
  await p.waitForFunction(() => !document.getAnimations().some(a => a.animationName === 't-inbox-drop')); assert.ok(await p.evaluate(() => document.querySelector('.t-inbox__hint').getBoundingClientRect().top - document.querySelector('.sf-mail__actions').getBoundingClientRect().bottom >= 16));
  ok('[IB-01] when the Narrator has finished, the decision buttons arrive and can be used, and the line under them moves down to make room, at least 16px clear of them');
  const dots = await p.evaluate(() => [...document.querySelectorAll('.sf-mailrow')].map(r => [r.classList.contains('is-unread'), !!r.querySelector('.sf-mailrow__dot'), getComputedStyle(r.querySelector('.sf-mailrow__subject')).fontWeight, (r.querySelector('.sf-visually-hidden') || {}).textContent || ''].join('|')));
  assert.deepEqual(dots, ['false|false|600|', 'true|true|800|, not opened yet', 'true|true|800|, not opened yet']);
  await p.evaluate(() => { window.__said = []; const say = SF.chrome.announce; SF.chrome.announce = function (t) { if (t) __said.push(t); return say.apply(this, arguments); }; });   // in fast mode a line ends before the live region is filled, so record what is sent to it
  const a1 = await p.evaluate(() => { document.querySelector('[data-choice="a"]').click(); document.querySelector('[data-row="1"]').click(); const m = document.querySelector('.sf-mail'), f = document.querySelector('.t-inbox__fb'), row = document.querySelector('[data-row="0"]'), sub = document.querySelector('.sf-subtitle');
    return { done: m.classList.contains('sf-mail--done'), badge: m.querySelector('.sf-badge').textContent, rowBadge: row.querySelector('.sf-badge').textContent, focus: document.activeElement === m.querySelector('.sf-badge'), head: f.querySelector('.sf-feedback__head').textContent.trim(), choices: document.querySelectorAll('[data-choice]').length,
      cls: f.querySelector('.sf-feedback').className, steps: [...f.querySelectorAll('.sf-prompt > li')].map(l => l.textContent), principles: f.querySelectorAll('.sf-feedback__principles li').length, pane: m.querySelector('.sf-mail__subject').textContent,
      under: f.getBoundingClientRect().top >= m.getBoundingClientRect().bottom, playing: __course.audio.playing, sub: !sub || sub.hidden, status: document.getElementById('ftr-status').textContent, locked: [...document.querySelectorAll('.sf-mailrow')].map(r => r.disabled).join() }; });
  assert.deepEqual(a1, { done: true, badge: 'You approved · Let’s look at that again', rowBadge: 'You approved · Let’s look at that again', focus: true, head: 'Let’s look at that again.', choices: 0, cls: 'sf-feedback sf-feedback--guide sf-feedback--incorrect',
    steps: ['Pause', 'CheckCheck the delivery.', 'AskAsk the warehouse if anything doesn’t match.'], principles: 3, pane: 'Please confirm goods received today', under: true, playing: true, sub: true, status: 'Listen to the feedback, then continue.', locked: 'true,true,true' });
  assert.ok(await p.evaluate(() => __said[0].startsWith('Let’s look at that again. Confirming goods received') && __said[0].endsWith('Maintain accurate records.')));
  assert.ok(await p.evaluate(() => __said[0].includes('Record only what has actually been received. Pause. Check the delivery. Ask the warehouse if anything doesn’t match. Principles: ')), 'the on-screen steps of request A are not read out');
  assert.equal(await p.evaluate(() => document.querySelector('.sf-feedback__body').textContent === COURSE.screens.find(s => s.id === 'c3-inbox').requests[0].vo.text), true, 'the reason of request A is not the whole line');
  assert.equal(await saved(p), 'a--'); ok('[IB-02 AU-01] Approve on request A: marked on its row and in the pane, saved, cannot be changed; feedback under the heading with the whole line as its reason, Pause, Check, Ask and 3 principles, read out (steps included) with no subtitle bar; focus on the result; no other request can be opened meanwhile');
  await p.waitForFunction(() => document.activeElement.getAttribute('data-row') === '1');
  const n1 = await p.evaluate(() => { const r = document.querySelector('[data-row="1"]'); return { next: r.classList.contains('is-next'), disabled: r.disabled, words: r.querySelector('.sf-visually-hidden').textContent, status: document.getElementById('ftr-status').textContent, pane: document.querySelector('.sf-mail__subject').textContent, fb: !!document.querySelector('.sf-feedback'), third: document.querySelector('[data-row="2"]').disabled,
    pulse: document.getAnimations().some(a => a.animationName === 'sf-pulse' && a.effect.target === r.querySelector('.sf-mailrow__dot')) }; });
  assert.deepEqual(n1, { next: true, disabled: false, words: ', ready to open', status: 'Open the next request.', pane: 'Please confirm goods received today', fb: true, third: true, pulse: true });
  assert.deepEqual(await p.evaluate(() => __said.slice(1)), ['Open the next request.']);
  ok('[IB-03 IB-10] when the feedback ends the next request is marked as ready (named for screen readers, its dot pulses), the status and the announcement say "Open the next request.", focus is on its row, and the feedback stays where it is; the third request still cannot be opened');
  { const before = await saved(p); const r = await p.evaluate(() => { document.querySelector('[data-act="replay"]').click(); const sub = document.querySelector('.sf-subtitle'); return { playing: __course.audio.playing, badge: document.querySelector('.sf-mail .sf-badge').textContent, choices: document.querySelectorAll('[data-choice]').length, sub: !sub || sub.hidden }; });
    assert.equal(r.playing, true); assert.equal(await saved(p), before); assert.equal(r.badge, 'You approved · Let’s look at that again'); assert.equal(r.choices, 0); assert.equal(r.sub, true); await p.waitForFunction(() => !__course.audio.playing); assert.equal(await saved(p), before);
    ok('[AU-05] Replay after a decision plays the feedback again and leaves the decision as it is'); }
  await p.keyboard.press('Enter');     // focus is on the next request's row
  const b1 = await p.evaluate(() => ({ pane: document.querySelector('.sf-mail__subject').textContent, focus: document.activeElement.id, choices: document.querySelectorAll('[data-choice]:not([aria-disabled])').length, fb: !!document.querySelector('.sf-feedback'), open: document.querySelector('.sf-mailrow.is-open').getAttribute('data-row'), status: document.getElementById('ftr-status').textContent, body: document.querySelectorAll('.sf-mail__body p').length }));
  assert.deepEqual(b1, { pane: 'Our bank details have changed', focus: 'ib-m', choices: 2, fb: false, open: '1', status: 'Answer all 3 requests to continue.', body: 2 }); ok('[IB-03] the learner opens request B from the keyboard: its text and the two decisions are in the pane, focus is on its heading');
  await choose(p, 'p'); assert.equal(await p.locator('[data-row="1"] .sf-badge').textContent(), 'You paused · Good call');
  assert.equal(await nextOpen(p), false); ok('[IB-04] Pause on request B: Good call; Next still locked with one request left');
  await p.waitForFunction(() => document.querySelector('[data-row="2"]').classList.contains('is-next'));
  // a decided request opens its feedback again from the list
  await p.click('[data-row="0"]');
  const again = await p.evaluate(() => ({ head: document.querySelector('.sf-feedback__head').textContent.trim(), pane: document.querySelector('.sf-mail__subject').textContent, focus: document.activeElement.id, playing: __course.audio.playing, next: document.querySelector('[data-row="2"]').classList.contains('is-next'), status: document.getElementById('ftr-status').textContent, sub: (() => { const e = document.querySelector('.sf-subtitle'); return !e || e.hidden; })() }));
  assert.deepEqual(again, { head: 'Let’s look at that again.', pane: 'Please confirm goods received today', focus: 'ib-m', playing: true, next: true, status: 'Open the next request.', sub: true }); ok('[IB-05] a decided request opens its result and feedback again from the list and replays its line; focus on its heading; the next request stays ready');
  await p.waitForFunction(() => !__course.audio.playing);
  await p.click('[data-row="2"]'); await choose(p, 'p'); await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
  assert.deepEqual(await p.evaluate(() => { const f = document.querySelector('.sf-feedback'), r = COURSE.screens.find(s => s.id === 'c3-inbox').requests[2]; return [f.querySelectorAll('.sf-prompt').length, f.querySelector('.sf-feedback__body').textContent === r.vo.text, f.querySelectorAll('.sf-feedback__principles li').length, __said.find(x => x.startsWith('Good call. Your manager’s cousin')) === 'Good call. ' + r.vo.text + ' Principles: Declare conflicts of interest, Respond to pressure appropriately.']; }), [0, true, 2, true]);
  ok('[IB-02] request C: the whole line is the reason and no Pause, Check, Ask steps are shown or read out, as its line says what to do itself');
  assert.equal(await saved(p), 'app'); assert.equal(await p.textContent('#ib-count'), 'All 3 answered'); assert.equal(await p.locator('[data-choice]').count(), 0); assert.equal(await p.locator('.sf-mailrow.is-next, .sf-mailrow.is-unread').count(), 0); ok('[IB-04 IB-02] after the third request Next opens; decisions cannot be changed');
  assert.equal(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 0); ok('[LY-01] 1280 x 720: no scrolling with everything answered');

  // the closing line, then Chapter 4
  await p.waitForTimeout(650); await p.click('[data-act="next"]'); assert.equal(await p.locator('#main h1').textContent(), 'An approval means you’ve done your checks');
  await p.waitForFunction(() => document.querySelector('.t-beat.is-on .sf-lesson__text')); assert.equal(await p.locator('.sf-lesson__text').textContent(), 'An approval means you’ve done your checks. It’s never a routine click.');
  await p.click('[data-act="back"]'); assert.equal(await p.locator('.sf-mailrow .sf-badge').count(), 3); assert.equal(await nextOpen(p), true); assert.equal(await p.evaluate(() => __course.audio.playing), false);
  assert.deepEqual(await p.evaluate(() => [document.querySelector('.sf-mail__subject').textContent, !!document.querySelector('.sf-feedback')]), ['Contract award: needed before quarter end', true]); ok('[IB-06] coming back: all three results shown, the last request with its feedback, Next open, nothing replayed');
  await p.click('[data-act="next"]'); await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled')); await p.waitForTimeout(650); await p.click('[data-act="next"]');
  assert.ok((await p.textContent('#main')).includes('Meet Erica')); ok('[SH-05] key message screen (C3-08, C3-09), then on to Chapter 4');
  await p.close();

  // leave part-way and come back: the answered request is kept, the next one is open, the intro is not replayed
  p = await page({ width: 1280, height: 720 }); await p.evaluate(jump); await choose(p, 'p'); await p.waitForFunction(() => document.querySelector('[data-row="1"]').classList.contains('is-next'));
  await p.reload(); await p.click('#gate-go');
  const back = await p.evaluate(() => ({ id: COURSE.screens[__course.engine.current].id, done: document.querySelectorAll('.sf-mailrow .sf-badge').length, pane: document.querySelector('.sf-mail__subject').textContent, open: document.querySelectorAll('[data-choice]:not([aria-disabled])').length, playing: __course.audio.playing, count: document.querySelector('#ib-count').textContent }));
  assert.equal(await p.textContent('#ftr-status'), 'Answer all 3 requests to continue.');
  assert.deepEqual(back, { id: 'c3-inbox', done: 1, pane: 'Our bank details have changed', open: 2, playing: false, count: '2 of 3 waiting' }); ok('[IB-06] resume part-way: request A kept, request B open in the pane, intro not replayed');
  await p.close();

  // left during the last feedback (all three saved, screen not finished): the feedback plays again, then Next opens
  p = await page({ width: 1280, height: 720 });
  const late = await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c3-inbox'); const d = __course.state.data; d.m = i; d.a['c3-inbox'] = 'ppa'; __course.engine.go(i);
    return { next: document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), playing: __course.audio.playing, status: document.getElementById('ftr-status').textContent, head: document.querySelector('.sf-feedback__head').textContent.trim() }; });
  assert.deepEqual(late, { next: true, playing: true, status: 'Listen to the feedback, then continue.', head: 'Let’s look at that again.' });
  await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled')); ok('[IB-06] left during the last feedback: it plays again, then Next opens');
  // saved data that is not p or a counts as not decided
  const odd = await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c3-inbox'); const d = __course.state.data; d.m = i; d.a['c3-inbox'] = 'xyz!!'; __course.engine.go(i); return document.querySelector('#ib-count').textContent + ' ' + document.querySelectorAll('.sf-mailrow .sf-badge').length; });
  assert.equal(odd, '3 of 3 waiting 0'); ok('[IB-07] unexpected saved data is ignored');
  await p.close();

  // shorter and narrower desktop windows: every state still fits, the longest feedback included
  for (const vp of [{ width: 1366, height: 640 }, { width: 1280, height: 620 }, { width: 1024, height: 700 }]) {
    p = await page(vp); await p.evaluate(jump);
    for (const [i, c] of [[0, 'a'], [1, 'p'], [2, 'p']]) { if (i) { await p.waitForFunction((i) => document.querySelector('[data-row="' + i + '"]').classList.contains('is-next'), i); await p.click('[data-row="' + i + '"]'); assert.equal(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 0, vp.width + ' x ' + vp.height + ' scrolls with request ' + i + ' open'); }
      await choose(p, c);
      const fit = await p.evaluate(() => { const f = document.querySelector('.sf-feedback').getBoundingClientRect(), pn = document.querySelector('.sf-mailpane').getBoundingClientRect(), ft = document.querySelector('#ftr').getBoundingClientRect(); return [document.documentElement.scrollHeight - innerHeight, f.bottom <= pn.bottom, pn.bottom <= ft.top, [...document.querySelectorAll('.sf-prompt__text, .sf-feedback__body')].every(e => e.scrollWidth <= e.clientWidth + 1)]; });
      assert.deepEqual(fit, [0, true, true, true], vp.width + ' x ' + vp.height + ' after ' + c + ': ' + fit); }
    await p.close();
  }
  ok('[LY-01] no scrolling at 1366 x 640, 1280 x 620 and 1024 x 700 in any state, and the feedback stays inside the pane');

  // phone: the pane sits under its request in the list
  p = await page({ width: 390, height: 780 }); await p.evaluate(jump); await choose(p, 'p');
  const ph = await p.evaluate(() => { const row = document.querySelector('[data-row="0"]'), pn = document.querySelector('.sf-mailpane'); const r = e => e.getBoundingClientRect();
    return { under: pn.parentNode === row.parentNode && r(pn).top >= r(row).bottom, wide: document.documentElement.scrollWidth <= innerWidth, stacked: (() => { const li = [...document.querySelectorAll('.sf-prompt > li')].map(r); return li[1].top >= li[0].bottom && li[2].top >= li[1].bottom; })() }; });
  assert.deepEqual(ph, { under: true, wide: true, stacked: true });
  await p.waitForFunction(() => { const f = document.querySelector('.sf-feedback__head').getBoundingClientRect(), h = document.querySelector('#hdr').getBoundingClientRect(), ft = document.querySelector('#ftr').getBoundingClientRect(); return f.top >= h.bottom - 1 && f.top < ft.top; }, null, { timeout: 3000 });
  ok('[IB-08 LY-03] 390 px: the pane sits under its request, the steps stack, the feedback comes into view, no sideways scroll');
  await p.setViewportSize({ width: 1280, height: 720 }); await p.waitForFunction(() => document.querySelector('.sf-mailpane').parentNode.classList.contains('t-inbox'), null, { timeout: 3000 }); ok('[IB-08] wider again: the pane returns to the right-hand column');
  await p.close();

  // reduced motion: the ready dot does not pulse
  { const c = await b.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' }); const q = await c.newPage(); await q.goto(base); await q.click('#gate-go'); await q.evaluate(jump); await choose(q, 'p'); await q.waitForFunction(() => document.querySelector('[data-row="1"]').classList.contains('is-next'));
    assert.equal(await q.evaluate(() => document.getAnimations().filter(a => a.animationName === 'sf-pulse').length), 0); ok('[IB-10 SH-29] with reduced motion the ready dot does not pulse'); await c.close(); }

  /* IB-11: C3-01 has its own scene before the inbox */
  { const q = await page({ width: 1280, height: 720 }); const order = await q.evaluate(() => COURSE.screens.map(s => s.id)); const at = order.indexOf('c3-bridge');
    assert.equal(order[at + 1], 'c3-inbox'); assert.equal(order[at - 1], 'c3-intro', 'the bridge is not right after the chapter opening: ' + order[at - 1]);
    const d = await q.evaluate(() => { const b = COURSE.screens.find(s => s.id === 'c3-bridge'), ib = COURSE.screens.find(s => s.id === 'c3-inbox'), l = b.vo[0], S = t => SF.words.startOf(t, l.text), all = [].concat(...l.traits.map(g => g.items)).map(S);
      return { lines: b.vo.map(x => x.id).join(), intro: ib.intro.map(x => x.id).join(), from: all.every(x => x > 0) && S(l.lesson.text) > 0, first: S(l.lesson.text) < Math.min(...all), inOrder: all.every((x, k) => !k || x > all[k - 1]), groups: l.traits.map(g => g.items.length).join() }; });
    assert.deepEqual(d, { lines: 'C3-01', intro: 'C3-02', from: true, first: true, inOrder: true, groups: '4,4' });
    await q.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c3-bridge'); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }); await q.waitForFunction(() => !__course.audio.playing); await q.waitForTimeout(200);
    const v = await q.evaluate(() => { const sc = document.querySelector('.sf-scene').getBoundingClientRect(), on = [...document.querySelectorAll('.t-beat.is-on .t-trait.is-on')], les = document.querySelector('.sf-lesson'), lr = les.getBoundingClientRect(), tr = on.map(e => e.getBoundingClientRect());
      return { traits: on.map(e => e.textContent.trim()).join(' | '), groupsOn: document.querySelectorAll('.t-over--traits.is-on .sf-traits').length, lesson: les.querySelector('.sf-lesson__text').textContent, inside: tr.concat([lr]).every(r => r.left >= sc.left && r.right <= sc.right && r.top >= sc.top && r.bottom <= sc.bottom), apart: tr.every(r => r.top > lr.bottom), columns: [...new Set(tr.map(r => Math.round(r.left)))].length, domFirst: !!(les.closest('.t-beat').compareDocumentPosition(on[0].closest('.t-beat')) & 4), sr: [...document.querySelectorAll('#main .sf-visually-hidden p')].some(x => x.textContent.startsWith('Narrator: Opportunity is the side we control.')), next: document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), scroll: document.documentElement.scrollHeight - innerHeight, people: document.querySelectorAll('.sf-scene__character').length }; });
    assert.deepEqual(v, { traits: 'Follow the required approval process | Keep records accurate | Protect your access | Disclose conflicts of interest | If you review or approve a request | Understand its purpose | Examine the supporting information | Resolve anything unclear', groupsOn: 2, lesson: 'Everyone has a part in preventing fraud.', inside: true, apart: true, columns: 2, domFirst: true, sr: true, next: false, scroll: 0, people: 0 });
    for (const [w, hh] of [[1280, 620], [1024, 700], [1000, 700], [900, 600]]) { await q.setViewportSize({ width: w, height: hh }); await q.evaluate(() => SF.chrome.subtitle({ speaker: 'Narrator', text: 'Follow the required approval process, keep records accurate, protect your access and disclose conflicts of interest.' })); await q.waitForTimeout(150);
      assert.equal(await q.evaluate(() => { const a = document.querySelector('#main .sf-subtitle').getBoundingClientRect(); return [...document.querySelectorAll('.t-beat.is-on .t-trait, .sf-lesson')].some(e => { const c = e.getBoundingClientRect(); return a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top; }); }), false, w + '×' + hh + ': the subtitle covers a point or the lesson'); }
    for (const [w, hh] of [[768, 1024], [768, 860], [820, 1180]]) { await q.setViewportSize({ width: w, height: hh }); await q.waitForTimeout(150);
      assert.deepEqual(await q.evaluate(() => { const f = document.getElementById('ftr').getBoundingClientRect().top, sc = document.querySelector('.sf-scene').getBoundingClientRect(); return [[...document.querySelectorAll('.t-trait, .sf-lesson')].every(e => { const r = e.getBoundingClientRect(); return r.bottom <= f && r.top >= sc.bottom; }), document.documentElement.scrollHeight - innerHeight, new Set([...document.querySelectorAll('.t-trait')].map(e => Math.round(e.getBoundingClientRect().left))).size]; }), [true, 0, 2], w + '×' + hh + ': the lesson and the points are not all under the picture and above the footer'); }
    await q.setViewportSize({ width: 1280, height: 720 });
    await q.click('[data-act="next"]'); await q.waitForFunction(() => COURSE.screens[__course.engine.current].id === 'c3-inbox'); await q.close();
    /* at the Narrator's pace, on a phone: the lesson, then the first four points, then the second four in their place; what arrives under the fold is brought into view */
    const c = await b.newContext({ viewport: { width: 390, height: 664 }, reducedMotion: 'reduce' }), s = await c.newPage(); s.on('pageerror', e => errors.push(String(e)));
    await s.goto(base.replace('?fast=1', '')); await s.click('#gate-go'); await s.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c3-bridge'); __course.state.data.m = i; __course.engine.go(i); });
    let a; const state = () => s.evaluate(() => { const g = [...document.querySelectorAll('.sf-traits')].map(u => u.querySelectorAll('.t-trait.is-on').length), les = document.querySelector('.sf-lesson'), f = document.getElementById('ftr').getBoundingClientRect(), r = les.getBoundingClientRect(), on = [...document.querySelectorAll('.t-trait.is-on')].pop();
      return { g: g.join(), lesson: les.closest('.t-beat').classList.contains('is-on'), lessonSeen: r.top >= 0 && r.bottom <= f.top, lastSeen: !on || on.getBoundingClientRect().bottom <= f.top, locked: document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), y: Math.round(scrollY) }; });
    a = await state(); assert.deepEqual([a.g, a.lesson, a.locked, a.y], ['0,0', false, true, 0], JSON.stringify(a));
    await s.waitForFunction(() => document.querySelector('.sf-lesson').closest('.t-beat').classList.contains('is-on'), null, { timeout: 20000 }); await s.waitForTimeout(600); a = await state(); assert.deepEqual([a.g, a.lessonSeen, a.locked], ['0,0', true, true], JSON.stringify(a));
    await s.waitForFunction(() => document.querySelectorAll('.sf-traits')[0].querySelectorAll('.t-trait.is-on').length === 4, null, { timeout: 20000 }); await s.waitForTimeout(600); a = await state(); assert.deepEqual([a.g, a.lesson, a.lastSeen, a.locked, a.y > 0], ['4,0', true, true, true, true], JSON.stringify(a));
    await s.waitForFunction(() => document.querySelectorAll('.t-trait.is-on').length === 8, null, { timeout: 20000 }); await s.waitForTimeout(600); a = await state(); assert.deepEqual([a.g, a.lastSeen, a.locked], ['4,4', true, true], JSON.stringify(a));
    await s.waitForFunction(() => !__course.audio.playing, null, { timeout: 40000 }); await s.waitForTimeout(400); a = await state(); assert.deepEqual([a.g, a.lesson, a.locked], ['4,4', true, false], JSON.stringify(a)); await c.close();
    ok('[IB-11 SC-01 SC-04] C3-01 plays on its own scene between the chapter opening and the inbox: the lesson, then four points under it, then four more under those in the same two columns, each when it is said (checked at the Narrator’s pace on a phone, where each is brought into view); all words from the line, clear of a two-line subtitle at 1280 × 620, 1024 × 700, 1000 × 700 and 900 × 600, under the picture, above the footer and in the same two columns on an upright tablet, listed for screen readers, no character, nothing scrolls at 1280 × 720, Next opens when the line ends and leads to the inbox, which opens with C3-02 only'); }
  assert.deepEqual(errors, []); ok('[SH-18] no console errors');
  await b.close(); console.log('All inbox tests passed.');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
