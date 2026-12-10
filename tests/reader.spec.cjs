// What a screen reader is told, beyond what axe checks (SH-41 to SH-45): the findings of the NVDA pass of 9 Dec 2026 (NVDA 2026.3 through
// Guidepup, Chromium; the run and its log are on the user's PC, guidepup-test\nvda-results.md). These read what the browser gives a screen
// reader (listeners, names, the words of visually hidden text, the live region); they are not a screen reader, so SH-21 stays manual.
'use strict';
const { test, expect } = require('@playwright/test');
const { SIZES, courseUrl, newPage, watch } = require('./helpers.cjs');

/* a page of its own, past the start gate; errors collected */
async function open(browser, errors, o = {}) {
  const p = watch(await newPage(browser, { viewport: o.size || SIZES.desktop, reducedMotion: 'reduce' }), errors);
  await p.goto(courseUrl(o.query === undefined ? 'fast=1' : o.query)); if (o.gate !== false) await p.click('#gate-go'); return p;
}
const go = (p, id) => p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); if (i < 0) throw new Error('no screen ' + id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
const idle = p => p.waitForFunction(() => !__course.audio.playing);
const live = p => p.evaluate(() => document.getElementById('live').textContent);
const ids = p => p.evaluate(() => COURSE.screens.map(s => s.id));
const all = async p => { const list = await ids(p); await p.evaluate(n => { __course.state.data.m = n - 1; }, list.length); return list; };
/* opens course home ('home') or a screen */
const show = (p, id) => id === 'home' ? p.evaluate(() => __course.engine.home()) : go(p, id);

test('only a control listens for a press: no click listener on #main, a group or a box, at the start gate, on course home and on every screen @SH-41', async ({ browser, browserName }) => {
  test.skip(browserName !== 'chromium', 'the listeners are read through the Chrome DevTools Protocol');
  const errors = [], p = await open(browser, errors, { gate: false }), cdp = await p.context().newCDPSession(p);
  /* every click, mousedown and mouseup listener in the stage and the start gate, on an element that is not itself a control */
  async function stray(where) {
    const out = [];
    for (const sel of ['#stage', '#overlay']) {
      const { result } = await cdp.send('Runtime.evaluate', { expression: `document.querySelector('${sel}')` });
      const { listeners } = await cdp.send('DOMDebugger.getEventListeners', { objectId: result.objectId, depth: -1, pierce: true });
      for (const l of listeners.filter(l => /^(click|mousedown|mouseup)$/.test(l.type))) {
        const { object } = await cdp.send('DOM.resolveNode', { backendNodeId: l.backendNodeId });
        const { result: r } = await cdp.send('Runtime.callFunctionOn', { objectId: object.objectId, returnByValue: true,
          functionDeclaration: 'function () { return this.matches("button, a[href], input, select, textarea, summary") ? "" : this.tagName.toLowerCase() + (this.id ? "#" + this.id : "") + (this.classList.length ? "." + this.classList[0] : ""); }' });
        if (r.value) out.push(where + ': ' + l.type + ' on ' + r.value);
      }
    }
    return out;
  }
  const found = await stray('start gate'), seen = ['start gate'];
  await p.click('#gate-go');
  for (const id of ['home', ...await all(p)]) { await show(p, id); found.push(...await stray(id)); seen.push(id); }
  expect(seen.length, 'the gate, course home and every screen').toBeGreaterThan(55);
  expect(found).toEqual([]);
  /* and the presses still work: a vote through the document's listener */
  await go(p, 'c7-vote-1'); await idle(p); await p.click('.sf-vote__btn[data-v="n"]');
  expect(await p.evaluate(() => __course.state.data.a['c7-vote-1'])).toBe('n');
  expect(errors).toEqual([]); await p.close();
});

test('no region is named by the screen’s own heading: the start gate, course home, every screen, the goodbye card @SH-42', async ({ browser }) => {
  const errors = [], p = await open(browser, errors, { gate: false });
  const named = where => p.evaluate(where => {
    const heads = [...document.querySelectorAll('h1')];
    return [...document.querySelectorAll('section, aside, nav, form, [role="region"]')].filter(el => {
      const by = (el.getAttribute('aria-labelledby') || '').split(/\s+/).map(id => document.getElementById(id)).filter(Boolean);
      const label = (el.getAttribute('aria-label') || '').trim();
      return by.some(x => x.tagName === 'H1') || (label && heads.some(h => h.textContent.trim() === label));
    }).map(el => where + ': ' + el.tagName.toLowerCase() + '.' + el.classList[0]);
  }, where);
  const found = await named('start gate'), seen = ['start gate'];
  await p.click('#gate-go');
  for (const id of ['home', ...await all(p)]) { await show(p, id); found.push(...await named(id)); seen.push(id); }
  await p.evaluate(() => __course.engine.leave()); await p.locator('#bye-t').waitFor(); found.push(...await named('goodbye')); seen.push('goodbye');
  expect(seen.length).toBeGreaterThan(56);
  expect(found).toEqual([]);
  expect(errors).toEqual([]); await p.close();
});

test('a region with a name of its own stays: course home’s chapters @SH-42', async ({ browser }) => {
  const errors = [], p = await open(browser, errors);
  await p.evaluate(() => __course.engine.home());
  expect(await p.evaluate(() => [...document.querySelectorAll('#main section[aria-label]')].map(s => s.getAttribute('aria-label')))).toEqual(['Chapters']);
  expect(errors).toEqual([]); await p.close();
});

test('a subtitle a screen reader can already read on the screen is hidden from it; one that says more stays @SH-43', async ({ browser }) => {
  const errors = [], p = await open(browser, errors);
  /* the bar as it is drawn for line k of the screen on view */
  const bar = (k) => p.evaluate(k => { const sc = COURSE.screens[__course.engine.current]; SF.chrome.subtitle(sc.vo[k]); const b = document.querySelector('#main .sf-subtitle');
    return { text: b.textContent, hidden: b.getAttribute('aria-hidden') === 'true', shown: !b.hidden }; }, k);
  await go(p, 'c6-case-1'); await idle(p);
  const lesson = await bar(2), told = await bar(1);
  expect(lesson).toEqual({ text: expect.stringContaining('Separate employee-record maintenance'), hidden: true, shown: true });   // the lesson strip says it word for word
  expect(told).toEqual({ text: expect.stringContaining('a payroll administrator added employees'), hidden: false, shown: true });   // the points only sum it up
  /* before the lesson strip is shown (its line has not reached it), the line is readable from the bar: nothing else carries it yet */
  expect(await p.evaluate(() => { const c = document.querySelector('.t-case'); c.classList.remove('is-lesson'); const sc = COURSE.screens[__course.engine.current]; SF.chrome.subtitle(sc.vo[2]);
    const hidden = document.querySelector('#main .sf-subtitle').getAttribute('aria-hidden') === 'true'; c.classList.add('is-lesson'); return hidden; }), 'the lesson strip still hidden').toBe(false);
  await go(p, 'c6-case-2'); await idle(p);
  expect((await bar(2)).hidden, 'c6-case-2: the line says more than its lesson strip').toBe(false);
  await go(p, 'c5-hunt'); await idle(p);
  expect(await bar(0)).toEqual({ text: expect.stringContaining('Now it’s your turn'), hidden: true, shown: true });   // listed for screen readers before the desk
  expect(errors).toEqual([]); await p.close();
});

test('what the live region announced is taken out again after 8 s, so browse mode does not read it once more @SH-43 @SH-28', async ({ browser }) => {
  const errors = [], p = await open(browser, errors);
  await go(p, 'a-q1'); await p.click('.t-opt[data-i="0"]'); await p.click('[data-act="next"]');   // a wrong answer, checked
  await p.waitForFunction(() => document.getElementById('live').textContent.startsWith('Not quite.'));
  await p.waitForTimeout(6000);
  expect(await live(p), 'still there at 6 s').toMatch(/^Not quite\./);
  await p.waitForFunction(() => document.getElementById('live').textContent === '', null, { timeout: 4000 });
  expect(errors).toEqual([]); await p.close();
});

test('words for screen readers keep their spaces, on course home and every screen @SH-44', async ({ browser }) => {
  const errors = [], p = await open(browser, errors);
  /* a visually hidden text that begins or ends with a space: what layout keeps of it (innerText, as a screen reader is given it) must keep the space */
  const dropped = where => p.evaluate(where => [...document.querySelectorAll('.sf-visually-hidden')].filter(el => !el.children.length && /^ | $/.test(el.textContent) && el.getClientRects().length)
    .filter(el => el.innerText !== el.textContent).map(el => where + ': "' + el.textContent + '" read as "' + el.innerText + '"'), where);
  const found = [], seen = [];
  let spaced = 0;
  for (const id of ['home', ...await all(p)]) {
    await show(p, id); found.push(...await dropped(id)); seen.push(id);
    spaced += await p.evaluate(() => [...document.querySelectorAll('.sf-visually-hidden')].filter(el => !el.children.length && /^ | $/.test(el.textContent)).length);
  }
  expect(seen.length).toBeGreaterThan(55);
  expect(spaced, 'hidden words with a space at an edge were met (the check checks something)').toBeGreaterThan(20);
  expect(found).toEqual([]);
  await go(p, 'a-q1');
  expect(await p.evaluate(() => document.querySelector('#main h1 .sf-visually-hidden').innerText)).toBe('Question 1 of 10: ');
  expect(errors).toEqual([]); await p.close();
});

test('an inbox row reads its time and subject apart; a marked phrase is read whole; a missed question’s principles are words; a summary statement has no stop before the vote @SH-44', async ({ browser }) => {
  const errors = [], p = await open(browser, errors);
  const reads = sel => p.evaluate(sel => [...document.querySelectorAll(sel)].map(el => SF.readable(el)), sel);
  await go(p, 'c3-inbox'); await idle(p);
  expect((await reads('.sf-mailrow'))[0]).toMatch(/09:12, Please confirm goods received today$/);
  await p.click('.sf-mail__actions [data-choice="a"]'); await p.locator('mark.t-mk').first().waitFor();
  const mk = await p.evaluate(() => { const m = document.querySelector('mark.t-mk'), r = COURSE.screens.find(s => s.id === 'c3-inbox').requests[0];
    return { said: SF.readable(m), mark: r.marks[0], words: m.querySelectorAll('.t-mk__w').length, hidden: m.querySelectorAll('[aria-hidden="true"] .t-mk__w').length, body: SF.readable(document.querySelector('.sf-mail__body')).includes(r.marks[0]) }; });
  expect(mk.said).toBe(mk.mark); expect(mk.words).toBeGreaterThan(1); expect(mk.hidden).toBe(mk.words); expect(mk.body).toBe(true);
  /* the result after 7 of 10: rows for the three missed, each with its principles as one sentence */
  await p.evaluate(() => { const d = __course.state.data, Q = SF.assessment.questions(), key = COURSE.questions.map(q => q.correct).join(''), r = COURSE.screens.findIndex(s => s.id === 'a-result');
    Q.forEach((q, i) => { d.a[q.id] = i < 3 ? (key[i] === 'A' ? 'B' : 'A') : key[i]; }); d.m = Math.max(d.m, r); __course.engine.go(r); });
  const rows = await p.evaluate(() => [...document.querySelectorAll('.t-miss__row')].map(b => ({ said: SF.readable(b), chips: b.querySelector('.t-miss__chips').getAttribute('aria-hidden') })));
  expect(rows.length).toBe(3);
  expect(rows[1]).toEqual({ said: 'Treasury Question 2. Principles: Verify important information; Exercise independent judgement', chips: 'true' });
  expect(rows.every(r => !/, ,|;\s*$/.test(r.said))).toBe(true);
  /* the summary after statement 1 voted against what was expected and statement 2 as expected */
  await p.evaluate(() => { const a = __course.state.data.a; a['c7-vote-1'] = 'a'; a['c7-vote-2'] = COURSE.screens.find(s => s.id === 'c7-vote-2').expected; });
  await go(p, 'c7-summary');
  const chips = await reads('.t-vote__chip');
  expect(chips.find(c => c.startsWith('Statement 1'))).toMatch(/approve an urgent order, your vote did not match$/);
  expect(chips.find(c => c.startsWith('Statement 2'))).toMatch(/[^.], your vote matched$/);
  expect(chips.filter(c => /\.\s*,/.test(c))).toEqual([]);
  expect(errors).toEqual([]); await p.close();
});

test('a press that sends focus on to Next says what it did, before the feedback it brings @SH-45', async ({ browser }) => {
  const errors = [], p = await open(browser, errors);
  /* what the live region shows, in turn, from the press on (read from the region itself: the fast mode's lines end in a moment, so what
     follows the press's own words depends on timing) */
  await p.evaluate(() => { window.__shown = []; new MutationObserver(() => { const t = document.getElementById('live').textContent; if (t) __shown.push(t); }).observe(document.getElementById('live'), { childList: true, characterData: true, subtree: true }); });
  const prompt = t => p.waitForFunction(t => document.getElementById('live').textContent === t, t);   // the screen's own words, said once the answers open
  const press = async sel => { await p.evaluate(() => { __shown.length = 0; }); await p.locator(sel).focus(); await p.keyboard.press('Enter'); };
  const said = () => p.waitForFunction(() => __shown.length).then(() => p.evaluate(() => __shown[0]));
  const focus = () => p.evaluate(() => document.activeElement.getAttribute('data-act'));
  /* in the course's order, so each is a first visit */
  /* Chapter 1's choice */
  await go(p, 'c1-who'); await idle(p); await p.waitForFunction(() => document.getElementById('live').textContent === 'Choose one person.');   // a first visit: in order, each screen after the last
  await press('.t-wd__panel >> nth=0');
  expect(await focus()).toBe('next');
  expect(await said()).toMatch(/^Erica, Senior Accounts Officer, Finance, your choice\./);
  /* Chapter 2's answer, whose feedback is announced in the same moment: both are said, the answer first */
  await go(p, 'c2-ask'); await idle(p); await p.waitForFunction(() => document.querySelector('.t-tri__opt') && !document.querySelector('.t-tri__opt').disabled);
  const side = await p.evaluate(() => COURSE.screens.find(s => s.id === 'c2-ask').sides.find(s => s.key !== COURSE.screens.find(s => s.id === 'c2-ask').answer));
  await prompt('Choose a part of the triangle.');
  await press(`.t-tri__opt[data-side="${side.key}"]`);
  expect(await focus()).toBe('next');
  expect(await said()).toMatch(new RegExp('^' + side.name + ', your answer, not correct\\. (Not quite\\.|You can continue\\.)'));   // then the feedback the same press announced, or "You can continue." where the fast mode's lines have already ended (the joining itself is checked below)
  /* the live region itself: a kept announcement and the one made in the same moment are both said, the kept one first */
  await idle(p); await p.waitForTimeout(300);   // the screen has said all it will
  await p.evaluate(() => { SF.chrome.announce('Your vote.', true); SF.chrome.announce('The feedback.'); SF.chrome.announce('Newer feedback.'); });
  await p.waitForFunction(() => document.getElementById('live').textContent);
  expect(await live(p)).toBe('Your vote. Newer feedback.');
  await p.evaluate(() => { SF.chrome.announce('The feedback, first.'); SF.chrome.announce('Your vote.', true); });   // the press announced its feedback before its choice: both, the choice first
  await p.waitForFunction(() => document.getElementById('live').textContent);
  expect(await live(p)).toBe('Your vote. The feedback, first.');
  await p.evaluate(() => { SF.chrome.announce('Said before the press.'); setTimeout(() => SF.chrome.announce('Your vote.', true), 0); });   // what waited from before the press (an earlier task) is dropped
  await p.waitForFunction(() => document.getElementById('live').textContent === 'Your vote.');
  /* a vote against what was expected */
  await go(p, 'c7-vote-1'); await idle(p); await p.waitForFunction(() => !document.querySelector('.sf-vote').hidden);
  await prompt('Choose Acceptable or Not acceptable.');
  await press('.sf-vote__btn[data-v="a"]');
  expect(await focus()).toBe('next');
  expect(await said()).toMatch(/^Acceptable, your vote, not the expected answer\. (Not quite\.|You can continue\.)/);   // then the feedback (none in the fast mode's beat), or "You can continue." where its line has already ended
  expect(errors).toEqual([]); await p.close();
});
