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
  const first = await p.evaluate((j) => { eval(j); const btn = document.querySelector('[data-choice="a"]'); const dis = btn.getAttribute('aria-disabled'); btn.click();
    return { dis, shown: btn.getBoundingClientRect().width, saved: __course.state.data.a['c3-inbox'] || '', cards: document.querySelectorAll('.sf-inbox-item').length, withButtons: document.querySelectorAll('.sf-inbox-item:has([data-choice])').length, h1: document.querySelector('#main h1').textContent, count: document.querySelector('#ib-count').textContent }; }, jump);
  assert.deepEqual(first, { dis: 'true', shown: 0, saved: '', cards: 3, withButtons: 1, h1: 'Your inbox', count: '3 of 3 waiting' }); ok('[IB-01] opens with 3 requests, the first one open; the decision buttons are not on the screen while the Narrator speaks, and a click does nothing');

  const lines = await p.evaluate(() => { const s = COURSE.built[3]; return [].concat(s[0].intro, [s[0].prefix.right, s[0].prefix.wrong], s[0].requests.map(r => r.vo), s[1].vo).map(l => l.id + '|' + l.text); });
  assert.deepEqual(lines, [
    'C3-01|Opportunity is the side we control. But controls only work when every reviewer and approver actually does their check. Let’s see how you handle a busy morning.',
    'C3-02|Three requests are waiting in your inbox. For each one, choose Approve, or Pause and check.',
    'C3-03|Good call.', 'C3-04|Let’s look at that again.',
    'C3-05|Confirming goods received is your check, not a formality. Until you’ve seen the delivery, the record would say something nobody has verified. Pause. Check the delivery. Ask the warehouse if anything doesn’t match. Then confirm.',
    'C3-06|A senior colleague’s endorsement doesn’t replace your own check, and changes to bank details are a common way for money to go missing. Pause. Call the supplier on the number you already have – not the one in the email. Ask Finance before any change goes through.',
    'C3-07|Your manager’s cousin owns this supplier. That’s a conflict of interest, and quarter-end pressure doesn’t change the rules. Pause. Check the policy. Ask Procurement or Compliance before anything moves forward.',
    'C3-08|An approval means you’ve done your checks. It’s never a routine click.',
    'C3-09|Now, meet someone everyone trusted to do these checks.' ]); ok('[AU-10] Chapter 3 lines match VO script v1.1 (C3-01 to C3-09)');
  const pr = await p.evaluate(() => COURSE.built[3][0].requests.map(r => r.principles.join(' / ')));
  assert.deepEqual(pr, ['Understand your responsibilities / Follow controls and approval requirements / Maintain accurate records',
    'Keep incompatible duties separate / Exercise independent judgement / Verify important information', 'Declare conflicts of interest / Respond to pressure appropriately']); ok('[IB-09] principles match storyboard v5, requests A to C');

  // request A: Approve (not the expected answer)
  await p.waitForSelector('[data-choice="a"]:not([aria-disabled])');
  assert.deepEqual(await p.evaluate(() => { const b = document.querySelector('[data-choice="a"]'), box = b.parentNode; return [box.hidden, box.classList.contains('is-arriving'), b.getBoundingClientRect().width > 40]; }), [false, true, true]); ok('[IB-01] when the Narrator has finished, the decision buttons arrive and can be used');
  const a1 = await p.evaluate(() => { document.querySelector('[data-choice="a"]').click(); const c = document.querySelectorAll('.sf-inbox-item')[0], f = document.querySelector('.t-inbox__fb');
    return { state: c.getAttribute('data-state'), badge: c.querySelector('.sf-badge').textContent, focus: document.activeElement.classList.contains('sf-badge'), head: f.querySelector('.sf-feedback__head').textContent.trim(),
      cls: f.querySelector('.sf-feedback').className, steps: [...f.querySelectorAll('.sf-prompt > li')].map(l => l.textContent), principles: f.querySelectorAll('.sf-feedback__principles li').length }; });
  assert.deepEqual(a1, { state: 'incorrect', badge: 'You approved · Let’s look at that again', focus: true, head: 'Let’s look at that again.', cls: 'sf-feedback sf-feedback--incorrect',
    steps: ['Pause', 'CheckCheck the delivery.', 'AskAsk the warehouse if anything doesn’t match. Then confirm.'], principles: 3 });
  await p.waitForFunction(() => document.getElementById('live').textContent.startsWith('Let’s look at that again. Confirming goods received') && document.getElementById('live').textContent.endsWith('Maintain accurate records.'), null, { timeout: 2000 });
  assert.equal(await saved(p), 'a--'); ok('[IB-02] Approve on request A: marked, saved, feedback with Pause, Check, Ask and 3 principles; focus on the result');
  await p.waitForFunction(() => document.activeElement.getAttribute('data-choice') === 'a' && document.activeElement.closest('.sf-inbox-item').getAttribute('data-i') === '1'); ok('[IB-03] when the feedback ends, request B opens and keyboard focus moves to its first button');
  { const before = await saved(p); const r = await p.evaluate(() => { document.querySelector('[data-act="replay"]').click(); return { playing: __course.audio.playing, state: document.querySelector('.sf-inbox-item').getAttribute('data-state'), choices: document.querySelectorAll('.sf-inbox-item[data-i="0"] [data-choice]').length }; });
    assert.equal(r.playing, true); assert.equal(await saved(p), before); assert.equal(r.state, 'incorrect'); assert.equal(r.choices, 0); await p.waitForFunction(() => !__course.audio.playing); assert.equal(await saved(p), before);
    ok('[AU-05] Replay after a decision plays the feedback again and leaves the decision as it is'); }
  await choose(p, 'p'); assert.equal(await p.locator('.sf-inbox-item[data-state="correct"] .sf-badge').textContent(), 'You paused · Good call');
  assert.equal(await nextOpen(p), false); ok('[IB-04] Pause on request B: Good call; Next still locked with one request left');
  await choose(p, 'p'); await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
  assert.equal(await saved(p), 'app'); assert.equal(await p.textContent('#ib-count'), 'All 3 answered'); assert.equal(await p.locator('[data-choice]').count(), 0); ok('[IB-04 IB-02] after the third request Next opens; decisions cannot be changed');
  assert.equal(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 0); ok('[LY-01] 1280 x 720: no scrolling with everything answered');

  // look at an earlier request's feedback again
  await p.locator('.sf-inbox-item').nth(0).locator('[data-show]').click();
  assert.equal(await p.locator('[data-show]').first().getAttribute('aria-label'), 'Feedback: Please confirm goods received today');
  const again = await p.evaluate(() => ({ head: document.querySelector('.sf-feedback__head').textContent.trim(), exp: document.querySelectorAll('[data-show]')[0].getAttribute('aria-expanded'), focus: document.activeElement.hasAttribute('data-show'), body: !document.querySelectorAll('.t-inbox__text')[0].hidden }));
  assert.deepEqual(again, { head: 'Let’s look at that again.', exp: 'true', focus: true, body: true }); ok('[IB-05] the feedback button brings back request A with its email; focus stays on the button');

  // the closing line, then Chapter 4
  await p.click('[data-act="next"]'); assert.equal(await p.locator('#main h1').textContent(), 'An approval means you’ve done your checks');
  await p.waitForFunction(() => document.querySelector('.t-beat.is-on .sf-lesson__text')); assert.equal(await p.locator('.sf-lesson__text').textContent(), 'An approval means you’ve done your checks. It’s never a routine click.');
  await p.click('[data-act="back"]'); assert.equal(await p.locator('.sf-inbox-item[data-state]').count(), 3); assert.equal(await nextOpen(p), true); assert.equal(await p.evaluate(() => __course.audio.playing), false); ok('[IB-06] coming back: all three results shown, Next open, nothing replayed');
  await p.click('[data-act="next"]'); await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled')); await p.click('[data-act="next"]');
  assert.ok((await p.textContent('#main')).includes('Meet Erica')); ok('[SH-05] key message screen (C3-08, C3-09), then on to Chapter 4');
  await p.close();

  // leave part-way and come back: the answered request is kept, the next one is open, the intro is not replayed
  p = await page({ width: 1280, height: 720 }); await p.evaluate(jump); await choose(p, 'p'); await p.waitForFunction(() => document.querySelectorAll('[data-choice]:not([aria-disabled])').length === 2);
  await p.reload(); await p.click('#gate-go');
  const back = await p.evaluate(() => ({ id: COURSE.screens[__course.engine.current].id, done: document.querySelectorAll('.sf-inbox-item[data-state]').length, open: document.querySelectorAll('.sf-inbox-item')[1].querySelectorAll('[data-choice]:not([aria-disabled])').length, playing: __course.audio.playing, count: document.querySelector('#ib-count').textContent }));
  assert.equal(await p.textContent('#ftr-status'), 'Answer all 3 requests to continue.');
  assert.deepEqual(back, { id: 'c3-inbox', done: 1, open: 2, playing: false, count: '2 of 3 waiting' }); ok('[IB-06] resume part-way: request A kept, request B open, intro not replayed');
  // the tallest state: request B open under an answered A, with a two-line subtitle
  await p.evaluate(() => { SF.chrome.clearNotice(); SF.chrome.subtitle({ speaker: 'Narrator', text: 'A senior colleague’s endorsement doesn’t replace your own check, and changes to bank details are a common way for money to go missing.' }); });
  assert.equal(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 0); ok('[LY-01] 1280 x 720: no scrolling in the tallest state');
  await p.close();

  // left during the last feedback (all three saved, screen not finished): the feedback plays again, then Next opens
  p = await page({ width: 1280, height: 720 });
  const late = await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c3-inbox'); const d = __course.state.data; d.m = i; d.a['c3-inbox'] = 'ppa'; __course.engine.go(i);
    return { next: document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), playing: __course.audio.playing, status: document.getElementById('ftr-status').textContent, head: document.querySelector('.sf-feedback__head').textContent.trim() }; });
  assert.deepEqual(late, { next: true, playing: true, status: 'Listen to the feedback, then continue.', head: 'Let’s look at that again.' });
  await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled')); ok('[IB-06] left during the last feedback: it plays again, then Next opens');
  // saved data that is not p or a counts as not decided
  const odd = await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c3-inbox'); const d = __course.state.data; d.m = i; d.a['c3-inbox'] = 'xyz!!'; __course.engine.go(i); return document.querySelector('#ib-count').textContent + ' ' + document.querySelectorAll('.sf-inbox-item[data-state]').length; });
  assert.equal(odd, '3 of 3 waiting 0'); ok('[IB-07] unexpected saved data is ignored');
  await p.close();

  // shorter and narrower desktop windows: the tallest states still fit
  for (const vp of [{ width: 1366, height: 640 }, { width: 1280, height: 620 }, { width: 1024, height: 700 }]) {
    p = await page(vp); await p.evaluate(jump);
    for (const c of ['a', 'p', 'p']) { await choose(p, c);
      await p.evaluate(() => SF.chrome.subtitle({ speaker: 'Narrator', text: 'A senior colleague’s endorsement doesn’t replace your own check, and changes to bank details are a common way for money to go missing.' }));
      assert.equal(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 0, vp.width + ' x ' + vp.height + ' scrolls after ' + c); }
    await p.close();
  }
  ok('[LY-01] no scrolling at 1366 x 640, 1280 x 620 and 1024 x 700 in any state');

  // phone: the feedback opens directly under its request
  p = await page({ width: 390, height: 780 }); await p.evaluate(jump); await choose(p, 'p');
  const ph = await p.evaluate(() => { const c = document.querySelectorAll('.sf-inbox-item')[0], f = document.querySelector('.t-inbox__fb'); const r = e => e.getBoundingClientRect();
    return { under: c.nextElementSibling === f && r(f).top >= r(c).bottom, wide: document.documentElement.scrollWidth <= innerWidth, row: [c.querySelector('.sf-badge'), c.querySelector('.sf-inbox-item__subject'), c.querySelector('.sf-inbox-item__from')].every(e => r(e).right <= r(c.querySelector('[data-show]')).left) }; });
  assert.deepEqual(ph, { under: true, wide: true, row: true }); ok('[IB-08 LY-03] 390 px: feedback sits under its request; the feedback button covers no text; no sideways scroll');
  await p.setViewportSize({ width: 1280, height: 720 }); await p.waitForFunction(() => document.querySelector('.t-inbox__fb').parentNode.classList.contains('t-inbox__side'), null, { timeout: 3000 }); ok('[IB-08] wider again: feedback returns to the right-hand column');
  await p.close();

  assert.deepEqual(errors, []); ok('[SH-18] no console errors');
  await b.close(); console.log('All inbox tests passed.');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
