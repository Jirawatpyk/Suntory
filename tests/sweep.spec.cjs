// Every screen of the course, one by one. Moved from test/sweep.cjs.
// What every screen must do whatever its template: one main heading with keyboard focus on it, no error in the console, no page
// scroll at 1280 × 720 when it opens, no sideways scroll at 390 px, and no accessibility violation (axe, WCAG 2.1 A and AA).
// The start gate, course home and the dialogs are checked too. A new screen is covered the day it is added to the course data.
// One test per window size walks the whole course in order (later screens depend on what was answered before); the dark register
// is a test of its own per size.
'use strict';
const { test } = require('@playwright/test');
const assert = require('assert');
const fs = require('fs');
const { courseUrl, newPage } = require('./helpers.cjs');

const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const base = courseUrl();
const SIZES = [[1280, 720], [390, 780]];
const DARK = ['c4-meet', 'c7-vote-3', 'a-q1', 'c3-inbox'];
test.describe.configure({ timeout: 600000 });   // the whole course with axe on every screen: about a minute in Chromium, several in WebKit
const ok = n => test.info().annotations.push({ type: 'check', description: n });

/* a page at one size, with what the old file did around it: errors kept (but not axe's own), axe() and basics() */
async function open(browser, w, h) {
  const errors = [], problems = [], n = { axed: 0 };
  const p = await newPage(browser, { viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  let checking = false;   // axe reads the style sheets with a request that a page opened from a file may not make: those messages are axe's, not the course's
  const axeRead = (t) => /XMLHttpRequest cannot load file:.*\.css/.test(t);   // WebKit reports axe's style sheet reads late, as console or page errors
  p.on('console', m => { if (m.type() === 'error' && !checking && !axeRead(m.text())) errors.push(w + ': ' + m.text()); }); p.on('pageerror', e => { if (!axeRead(String(e))) errors.push(w + ': ' + String(e)); });
  const axe = async (where) => { await p.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => {}))));   // colour changes stay under reduced motion: measure once they have ended (WebKit was caught mid-way)
    checking = true; await p.addScriptTag({ content: axeSrc }); const r = await p.evaluate(() => axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }));
    await p.waitForTimeout(20); checking = false; n.axed++; for (const v of r.violations) problems.push(w + ' px, ' + where + ': axe ' + v.id + ' at ' + v.nodes[0].target.join(' ')); };
  const basics = async (where, wantFocus) => { const r = await p.evaluate(() => ({ h1: [...document.querySelectorAll('#main h1')].filter(e => !e.closest('[aria-hidden="true"]')).length,   /* the one a screen reader meets: course home's own, under the start gate's veil, is hidden (SH-37) */ focus: document.activeElement && document.activeElement.tagName === 'H1' && !!document.activeElement.closest('#main'),
      side: document.documentElement.scrollWidth - innerWidth, down: document.documentElement.scrollHeight - innerHeight,
    /* text in a fixed box (course home's bar on a phone, LY-07) is drawn on the window: an overflow box around it in the page does not clip it */
      cut: [...document.querySelectorAll('#main *')].filter(e => /hidden|clip/.test(getComputedStyle(e).overflowY) && !e.closest('.sf-visually-hidden, [aria-hidden="true"]') && e.clientHeight > 1).flatMap(box => { const R = box.getBoundingClientRect();
        return [...box.querySelectorAll('p, h1, h2, h3, li, button, a, label, td, th, dd, dt')].filter(t => !t.closest('.sf-visually-hidden, [aria-hidden="true"]') && t.textContent.trim() && t.getClientRects().length && !(() => { for (let e = t; e && e !== box; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return true; return false; })()).filter(t => { const r = t.getBoundingClientRect(); return r.bottom > R.bottom + 2 || r.right > R.right + 2 || r.top < R.top - 2 || r.left < R.left - 2; }).map(t => (box.className || box.tagName) + ': "' + t.textContent.trim().slice(0, 30) + '"'); }) }));
    if (r.h1 !== 1) problems.push(w + ' px, ' + where + ': ' + r.h1 + ' main headings'); if (wantFocus && !r.focus) problems.push(w + ' px, ' + where + ': keyboard focus is not on the heading');
    if (r.side > 0) problems.push(w + ' px, ' + where + ': scrolls sideways by ' + r.side + 'px'); if (w === 1280 && r.down > 0 && !/review open/.test(where)) problems.push(w + ' px, ' + where + ': needs ' + r.down + 'px of page scroll at 1280 × 720');
    for (const c of r.cut) problems.push(w + ' px, ' + where + ': text is cut off inside ' + c); };
  return { p, errors, problems, n, axe, basics };
}

for (const [w, h] of SIZES) {
  test(`every screen, course home, the start gate and the dialogs at ${w} × ${h}`, { tag: ['@SH-04', '@LY-01', '@SH-20', '@SH-19', '@SH-10', '@SH-18'] }, async ({ browser }) => {
    const { p, errors, problems, n, axe, basics } = await open(browser, w, h); let seen = 0, acted = 0, why = 0;
    await p.goto(base); await p.waitForTimeout(150); await basics('start gate', false); await axe('start gate');
    await p.click('#gate-go'); await basics('course home', true); await axe('course home');
    await p.click('#home-go'); await p.click('[data-act="next"]'); await p.evaluate(() => __course.engine.home()); await basics('course home, in progress', true); await axe('course home, in progress'); await p.click('#home-reset'); await axe('Start over dialog'); await p.keyboard.press('Escape'); await p.waitForTimeout(80);
    const ids = await p.evaluate(() => COURSE.screens.map(s => s.id));
    for (const id of ids) {
      await p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
      const at = await p.evaluate(() => COURSE.screens[__course.engine.current].id);
      if (at !== id) { problems.push(w + ' px: asked for ' + id + ', got ' + at); continue; }
      const lock = await p.evaluate(() => { const n = document.querySelector('[data-act="next"]'), s = document.querySelector('#ftr-status'); return n && n.hasAttribute('aria-disabled') ? (s && s.textContent.trim() ? 'said' : 'silent') : 'open'; });
      if (lock === 'silent') problems.push(w + ' px, ' + id + ': Next is locked and the footer does not say why'); if (lock === 'said') why++;
      await p.waitForFunction(() => !__course.audio.playing); await p.waitForTimeout(60);
      await p.waitForFunction(() => document.getAnimations().every(a => a.playState !== 'running' || !isFinite(a.effect.getComputedTiming().endTime)));   // Next opening and content arriving are short transitions: measure colours when they have ended
      seen++;
      await basics(id, true); await axe(id);
      // the same screen after its activity: answered, voted, decided, review open
      const tpl = await p.evaluate(() => COURSE.screens[__course.engine.current].template); let did = '';
      if (tpl === 'question') { await p.locator('.t-opt').first().click(); await p.click('[data-act="next"]'); did = 'answer checked'; }
      else if (tpl === 'vote') { await p.locator('.sf-vote__btn[data-v="a"]').click(); did = 'voted'; }
      else if (tpl === 'desk') { for (let i = 0; i < 3; i++) { if (i) { await p.waitForFunction((i) => !__course.audio.playing && document.querySelector('[data-row="' + i + '"].is-next'), i); await p.locator('[data-row="' + i + '"]').click(); } await p.waitForFunction(() => !__course.audio.playing && document.querySelector('[data-choice]:not([aria-disabled])')); await p.locator('[data-choice]:not([aria-disabled])').first().click(); } did = 'all decided'; }
      else if (tpl === 'triangle' && await p.locator('.t-tri__opt').count()) { await p.waitForSelector('.t-tri__opt:not([aria-disabled])'); await p.locator('.t-tri__opt[data-side="p"]').click(); did = 'answered'; }
      else if (tpl === 'character') { await p.waitForSelector('.t-wd__panel:not([aria-disabled])'); await p.locator('.t-wd__panel').nth(2).click(); did = 'chosen'; }
      else if (tpl === 'result') { await p.click('[data-do="review"]'); did = 'review open'; }
      if (did) { await p.waitForFunction(() => !__course.audio.playing); await p.waitForTimeout(60); acted++; await basics(id + ' (' + did + ')', false); await axe(id + ' (' + did + ')'); }
    }
    await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.template === 'scene'); __course.engine.go(i); }); await p.waitForFunction(() => !__course.audio.playing);
    await p.click('[data-act="chapters"]'); await axe('Chapters menu'); await p.locator('dialog [data-leave]').click(); await axe('Leave dialog'); await p.keyboard.press('Escape'); await p.waitForTimeout(80);
    await p.click('[data-act="help"]'); await axe('Help dialog'); await p.keyboard.press('Escape'); await p.waitForTimeout(80);
    await p.evaluate(() => { const d = __course.state.data; SF.assessment.questions().forEach(q => { d.a[q.id] = 'ABCD'[('ABCD'.indexOf(q.correct) + 1) % 4]; }); d.a['a-result'] = '0'; d.s = [0, 1, 0]; __course.engine.home(); });
    await basics('course home, after an attempt not passed', true); await axe('course home, after an attempt not passed');   // HomeResult (SH-36)
    await p.evaluate(() => { const d = __course.state.data; d.m = COURSE.screens.length; d.s = [90, 9, 1]; __course.engine.home(); }); await basics('course home, complete', true); await axe('course home, complete');   // every screen seen and passed: the badge, the score and Review the course
    await p.evaluate(() => __course.engine.go(COURSE.screens.findIndex(s => s.id === 'c4-meet'))); await p.click('[data-act="chapters"]'); await axe('Chapters menu, after a pass'); await p.keyboard.press('Escape'); await p.waitForTimeout(80);
    await p.close();
    assert.deepEqual(problems, [], '\n  ' + problems.join('\n  '));
    assert.equal(seen, ids.length, 'screens visited'); assert.ok(acted >= 16, 'screens checked after their activity: ' + acted);   // 19 on 2 Dec 2026 assert.ok(why > 0, 'no locked screen was seen');
    ok('[SH-04] ' + why + ' screens opened with Next locked: the footer says why on every one');
    ok('[LY-01 SH-20] ' + acted + ' screens checked again after their activity (answer checked, voted, all decided, review open): no page scroll at 1280 × 720, nothing cut off, no violation');
    ok('[SH-19 SH-10] ' + seen + ' screens: one main heading with focus on it, no page scroll at 1280 × 720, no sideways scroll');
    ok('[SH-20] ' + n.axed + ' accessibility checks (axe, WCAG 2.1 A and AA) on every screen, course home, the start gate and the four dialogs: no violation');
    assert.deepEqual(errors, []); ok('[SH-18] no console errors on any screen');
  });

  // the dark register: built templates switched to dark (no dark screen is built yet), checked for contrast and the same basics
  test(`the dark register at ${w} × ${h}: 4 screens, Help, the Chapters menu and the Leave dialog`, { tag: ['@SH-20', '@LY-13', '@SH-18'] }, async ({ browser }) => {
    const { p, errors, problems, axe, basics } = await open(browser, w, h); let dark = 0;
    await p.goto(base); await p.click('#gate-go');
    await p.evaluate((ids) => { ids.forEach(id => { COURSE.screens.find(s => s.id === id).theme = 'dark'; }); __course.state.data.m = COURSE.screens.length - 1; }, DARK);   // as after the walk through every screen: all of them open
    for (const id of DARK) {
      await p.evaluate((id) => __course.engine.go(COURSE.screens.findIndex(s => s.id === id)), id); await p.waitForFunction(() => !__course.audio.playing); await p.waitForTimeout(60);
      if (!(await p.evaluate(() => document.body.getAttribute('data-theme') === 'dark' && getComputedStyle(document.querySelector('#hdr')).backgroundColor !== 'rgb(255, 255, 255)'))) problems.push(w + ' px, ' + id + ': marked dark but not shown dark');
      await basics(id + ' (dark)', true); await axe(id + ' (dark)'); dark++;
    }
    await p.click('[data-act="help"]'); await axe('Help dialog (dark)'); await p.keyboard.press('Escape'); await p.waitForTimeout(80);
    await p.click('[data-act="chapters"]'); await axe('Chapters menu (dark)'); await p.locator('dialog [data-leave]').click(); await axe('Leave dialog (dark)'); await p.keyboard.press('Escape'); await p.waitForTimeout(80);
    await p.close();
    assert.deepEqual(problems, [], '\n  ' + problems.join('\n  '));
    assert.equal(dark, DARK.length, 'dark screens checked');
    ok('[SH-20 LY-13] the dark register: 4 screens, Help, the Chapters menu and the Leave dialog pass the same checks and axe contrast');
    assert.deepEqual(errors, []); ok('[SH-18] no console errors');
  });
}
