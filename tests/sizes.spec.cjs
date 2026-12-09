// The size matrix (spec LY-14): every built screen at every size, before and after the learner acts. Moved from test/sizes.cjs.
// What is measured: page scroll, sideways scroll, where the header and the footer are, how much room they leave, whether a
// subtitle is in view and what it covers, and whether the feedback is in view. One test per size; the narration runs fast.
'use strict';
const { test } = require('@playwright/test');
const assert = require('assert');
const { courseUrl, newPage, watch, settle } = require('./helpers.cjs');
const { inject } = require('./fixtures/scene-c4.cjs');   // Chapter 4 as it was built with T03: the scene these tests check (T17 since 7 Dec 2026)

const MATRIX = [[1280, 720, 'desktop'], [1280, 620, 'desktop'], [1366, 640, 'desktop'], [1024, 700, 'desktop'], [1024, 768, 'desktop'], [768, 1024, 'tablet'], [820, 1180, 'tablet'], [1000, 700, 'tablet'],
  [390, 664, 'phone'], [375, 667, 'phone'], [360, 640, 'phone'], [320, 568, 'phone'], [844, 390, 'veryshort'], [640, 360, 'veryshort']];
const LINE = { speaker: 'Narrator', text: 'In a study published in 1953, the criminologist Donald Cressey looked at people who had abused their employers’ trust. He found that fraud usually needs three things.' };
const base = courseUrl();
test.describe.configure({ timeout: 300000 });   // every screen at one size: about 20 s in Chromium, a minute or more in WebKit
const ok = n => test.info().annotations.push({ type: 'check', description: n });
if (MATRIX.length !== 14) throw new Error('the size matrix has ' + MATRIX.length + ' sizes, not 14');   // a loop must not make no tests

for (const [w, h, tier] of MATRIX) {
  test(`every built screen at ${w}×${h} (${tier}), before and after the learner acts`, { tag: ['@LY-14', '@LY-03', '@LY-01', '@LY-15', '@LY-16', '@LY-17', '@LY-18', '@LY-04', '@LY-12', '@SH-18'] }, async ({ browser }) => {
    const errors = [], bad = {}; const add = (k, v) => { (bad[k] = bad[k] || []).push(v); };
    let screens = 0, acted = 0, subs = 0;
    const S = w + '×' + h; const p = watch(await newPage(browser, { viewport: { width: w, height: h }, reducedMotion: 'reduce' }), errors, S + ' ');
    await p.goto(base); await p.click('#gate-go');
    const m = () => p.evaluate(() => { const H = document.getElementById('hdr'), F = document.getElementById('ftr'), hr = H.getBoundingClientRect(), fr = F.getBoundingClientRect();
      const stay = e => !e.hidden && getComputedStyle(e).position === 'sticky'; const top = stay(H) ? hr.bottom : 0, bottom = stay(F) ? fr.top : innerHeight;
      const fb = [...document.querySelectorAll('#main .sf-feedback, #main .t-stamp')].filter(e => e.getClientRects().length)[0]; const r = fb && fb.getBoundingClientRect();
      return { hdr: Math.round(hr.top), stay: stay(H), footStay: stay(F), foot: F.hidden ? 0 : Math.round(fr.height), room: Math.round(bottom - top), side: document.documentElement.scrollWidth - innerWidth, down: document.documentElement.scrollHeight - innerHeight,
        fb: r ? (r.top >= top - 1 && r.top < bottom - 60) : null, small: [...F.querySelectorAll('button')].filter(e => e.getClientRects().length && Math.min(e.getBoundingClientRect().width, e.getBoundingClientRect().height) < (innerWidth < 340 ? 40 : 44)).length,
        out: [...document.querySelectorAll('#main .sf-badge, #main .sf-btn, #main .sf-vote__btn')].filter(e => e.getClientRects().length && e.getBoundingClientRect().right > e.parentElement.getBoundingClientRect().right + 1).map(e => e.className.split(' ').slice(0, 2).join('.')).join(','),
        rows: new Set([...F.querySelectorAll('button')].filter(e => e.getClientRects().length).map(e => Math.round(e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2))).size }; });
    const sub = async () => { const on = await p.evaluate((line) => { if (document.getElementById('main').classList.contains('sf-main--worded')) return false; SF.chrome.subtitle(line); return true; }, LINE);
      if (!on) return null; await p.waitForTimeout(120);
      await p.evaluate(() => new Promise(done => { let last = '', still = 0, n = 0; (function frame() { const s = document.querySelector('#main .sf-subtitle'), r = s && s.getBoundingClientRect(), k = r ? [r.top, r.left, r.width, r.height].map(Math.round).join() : ''; still = k === last ? still + 1 : 0; last = k; if (still >= 3 || ++n > 60) done(); else requestAnimationFrame(frame); })(); }));   // measured once its place has settled (a slow runner was caught mid-way)
      return p.evaluate(() => { const s = document.querySelector('#main .sf-subtitle'); if (!s || s.hidden) { SF.chrome.subtitle(null); return null; } const r = s.getBoundingClientRect(), H = document.getElementById('hdr'), F = document.getElementById('ftr');
        const stay = e => !e.hidden && getComputedStyle(e).position === 'sticky'; const top = stay(H) ? H.getBoundingClientRect().bottom : 0, bottom = !F.hidden && F.getBoundingClientRect().top < innerHeight ? F.getBoundingClientRect().top : innerHeight;
        const hit = [...document.querySelectorAll('#main p, #main h1, #main h2, #main h3, #main li, #main button, #main .sf-bubble, #main .sf-nametag')].filter(e => !s.contains(e) && !e.closest('.sf-visually-hidden') && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden')
          .filter(e => { const q = e.getBoundingClientRect(); return q.width > 0 && Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 4 && Math.min(q.right, r.right) - Math.max(q.left, r.left) > 4; }).map(e => e.className.split(' ')[0] || e.tagName);
        const res = { vis: r.top >= top - 1 && r.bottom <= bottom + 1, docked: s.classList.contains('is-docked'), solid: !/rgba/.test(getComputedStyle(s).backgroundColor), hit: [...new Set(hit)].join(',') }; SF.chrome.subtitle(null); return res; }); };
    const ids = await p.evaluate(() => COURSE.screens.map(s => s.id)); let prev = null;
    for (const id of ids) {
      await p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
      await p.waitForFunction(() => !__course.audio.playing); await p.waitForTimeout(80); const a = await m(); const tpl = await p.evaluate(() => COURSE.screens[__course.engine.current].template); screens++;
      if (a.side > 0) add('sideways', S + ' ' + id + ' ' + a.side); if (a.out) add('sticks-out', S + ' ' + id + ' ' + a.out);
      if (tier === 'desktop' && a.down > 0) add('scroll', S + ' ' + id + ' ' + a.down);
      if (tier === 'veryshort' ? a.stay || a.footStay : !a.stay) add('bars', S + ' ' + id);
      if (a.stay && prev !== null && Math.abs(a.hdr - prev) > 1) add('header-jump', S + ' ' + id + ' ' + prev + '→' + a.hdr); prev = a.hdr;
      if (tier !== 'desktop' && tier !== 'veryshort' && a.hdr !== 0) add('header-not-at-top', S + ' ' + id + ' ' + a.hdr);
      if (a.footStay && a.foot && a.room < h * 0.5) add('room', S + ' ' + id + ' ' + a.room);
      if (tier === 'phone' && a.foot && (a.rows > 1 || a.foot > 104 || a.small)) add('footer', S + ' ' + id + ' rows ' + a.rows + ', ' + a.foot + ' px, small ' + a.small);
      const so = await sub(); if (so) { subs++; if (!so.vis) add('subtitle-out-of-view', S + ' ' + id); if (so.hit && !so.docked) add('subtitle-covers', S + ' ' + id + ' ' + so.hit); if (so.docked && !so.solid) add('dock-not-solid', S + ' ' + id); }
      /* the probe's line (165 characters) is longer than any cue the course shows (140 at most on a desktop, 90 on a phone: audio.js), so on
         c8-prevent's tight left column it docks, and the room kept under the content for a docked bar stays until the screen changes (AU-01).
         There Subtitles off and on gives that room back, as a learner can, so what is measured after the answer is the screen's own (found
         when c8-prevent was first answered here, 6 Dec 2026). Every other template is measured as before. */
      if (tpl === 'casefile') await p.evaluate(() => { const b = document.querySelector('#ftr [data-act="subs"]'); if (b && b.getAttribute('aria-disabled') !== 'true') { b.click(); b.click(); } });
      let did = true;
      if (tpl === 'question') { await p.locator('.t-opt').first().click(); await p.click('[data-act="next"]'); }
      else if (tpl === 'vote' && await p.locator('.sf-vote__btn[data-v="a"]').count()) await p.locator('.sf-vote__btn[data-v="a"]').click();
      else if (tpl === 'desk') { await p.waitForFunction(() => document.querySelector('[data-choice]:not([aria-disabled])')); await p.locator('[data-choice]:not([aria-disabled])').first().click(); }
      else if (tpl === 'triangle' && await p.locator('.t-tri__opt').count()) { await p.waitForSelector('.t-tri__opt:not([aria-disabled])'); await p.locator('.t-tri__opt[data-side="p"]').click(); }
      else if (tpl === 'character') { await p.waitForSelector('.t-wd__panel:not([aria-disabled])'); await p.locator('.t-wd__panel').nth(2).click(); }
      else if (tpl === 'casefile' && await p.locator('.t-pq__btns').count()) { await p.waitForSelector('.t-pq__btns [data-v="y"]:not([disabled])'); await p.locator('.t-pq__btns [data-v="y"]').click(); await p.waitForSelector('.t-pq__fb .sf-feedback'); }   // Chapter 8's question (T12)
      else did = false;
      if (did) { acted++; await p.waitForFunction(() => !__course.audio.playing); await p.waitForTimeout(450); const z = await m();
        if (z.stay && Math.abs(z.hdr - a.hdr) > 1) add('header-moves', S + ' ' + id + ' ' + a.hdr + '→' + z.hdr);
        if (tier === 'desktop' && z.down > 0) add('scroll-after', S + ' ' + id + ' ' + z.down);
        if (z.side > 0) add('sideways-after', S + ' ' + id + ' ' + z.side); if (z.out) add('sticks-out', S + ' ' + id + ' after: ' + z.out);
        if (z.fb === false) add('feedback-out-of-view', S + ' ' + id); }
    }
    await p.close();
    const none = (...keys) => { for (const k of keys) assert.deepEqual(bad[k] || [], [], k + ': ' + (bad[k] || []).join(' | ')); };
    assert.ok(screens >= 20 && acted >= 8 && subs >= 8, JSON.stringify({ screens, acted, subs }));
    none('sideways', 'sideways-after', 'sticks-out'); ok('[LY-14 LY-03] no sideways scroll on any built screen, before and after the learner acts, and no badge or button sticks out of the box it is in');
    none('scroll', 'scroll-after'); ok('[LY-14 LY-01] on a desktop size: no page scroll on any built screen, before and after the learner acts');
    none('header-not-at-top', 'header-jump', 'header-moves'); ok('[LY-15] phone and tablet: the header is at the top of the window; where it stays on the window it does not move between screens nor when the feedback arrives');
    none('footer', 'room'); ok('[LY-16] on a phone: the footer buttons share one row, the footer is at most 104 px, targets are 44 px (40 px under 340 px); the bars leave at least half of the window');
    none('bars'); ok('[LY-17] at 844×390 and 640×360 the header and the footer scroll with the page; at every other size they stay on the window');
    none('subtitle-out-of-view', 'subtitle-covers', 'dock-not-solid'); ok('[LY-18 LY-04] a subtitle is in view on every screen; in its own place it covers no text and no control; a docked one is on a solid ground');
    none('feedback-out-of-view'); ok('[LY-12] the feedback is in view after a check, a vote, a decision and a choice');
    assert.deepEqual(errors, [], errors.join('\n')); ok('[SH-18] no console errors');
  });
}

/* The footer on a phone, muted, at the matrix's phone widths, the widths between them (a folding phone's outer screen is about 344 px)
   and wider phones up to the tablet break (767), where the toggle sits off the centre of the row:
   the locked Subtitles toggle's tip (AU-13), hidden and shown, stays inside the screen, so the page never becomes wider than the screen
   (it did: 418 px at 390, and Chromium's emulated phone then missed a plain click on Replay); the buttons and Next keep one row with
   Next's word (between 340 and 359 px Next dropped to its own row). Found on 3 Dec 2026 testing Replay after Mute; Style guide v2.5.13. */
const WIDTHS = [320, 339, 340, 344, 350, 359, 360, 375, 390, 430, 600, 767];
test('a phone, muted: the Subtitles tip stays on the screen, nothing scrolls sideways, Replay takes a plain click, and Next keeps its word and its row from 320 to 767 px', { tag: ['@LY-16', '@LY-14', '@LY-03', '@AU-13', '@CT-03', '@SH-18'] }, async ({ browser, browserName }) => {
  const errors = [], bad = []; let n = 0;
  for (const w of WIDTHS) {
    const p = watch(await newPage(browser, { viewport: { width: w, height: 700 }, hasTouch: true, isMobile: browserName !== 'firefox' }), errors, w + ' ');
    await p.goto(base); await p.click('#gate-go');
    await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c4-meet'); __course.state.data.m = i; __course.engine.go(i); });
    await p.waitForFunction(() => !__course.audio.playing);
    await p.locator('#ftr [data-act="mute"]').click();
    const look = () => p.evaluate(() => {
      const t = document.querySelector('#ftr [data-act="subs"]'), r = t.getBoundingClientRect(), a = getComputedStyle(t, '::after'), W = document.documentElement.clientWidth;
      const tw = parseFloat(a.width) + parseFloat(a.paddingLeft) + parseFloat(a.paddingRight), left = a.transform !== 'none' ? r.left + r.width / 2 - tw / 2 : r.left + parseFloat(a.left);
      const next = document.querySelector('#ftr [data-act="next"]'), nr = next.getBoundingClientRect(), rr = document.querySelector('#ftr [data-act="replay"]').getBoundingClientRect();
      return { locked: t.getAttribute('aria-disabled') === 'true', tip: a.content.replace(/"/g, ''), inside: left >= 0 && left + tw <= W, side: document.documentElement.scrollWidth - W,
        row: Math.abs((nr.top + nr.height / 2) - (rr.top + rr.height / 2)) < 2, word: next.textContent.trim() === 'Next' && nr.width > 60 };
    });
    const hidden = await look();
    // a press on the locked toggle shows the tip for 3 s, also on touch; force, because Playwright will not press an aria-disabled control
    await p.locator('#ftr [data-act="subs"]').click({ force: true });
    const shown = await look();
    // whether the narration started is read in the page, straight after the course's own handler, not a round trip later (a line lasts 30 ms here)
    await p.evaluate(() => { window.__rp = null; window.addEventListener('click', e => { if (e.target.closest('#ftr [data-act="replay"]')) window.__rp = __course.audio.playing; }); });
    const replay = await p.locator('#ftr [data-act="replay"]').click({ timeout: 3000 }).then(() => p.evaluate(() => window.__rp), () => 'covered');
    for (const [k, v] of Object.entries({ hidden, shown })) {
      if (!v.locked || v.tip !== 'Subtitles stay on while sound is muted') bad.push(w + ' ' + k + ': not the locked toggle with its tip (' + v.tip + ')');
      if (!v.inside) bad.push(w + ' ' + k + ': the tip passes the screen edge');
      if (v.side > 0) bad.push(w + ' ' + k + ': the page is ' + v.side + ' px wider than the screen');
      if (!v.row || !v.word) bad.push(w + ' ' + k + ': Next ' + (v.row ? '' : 'left the row ') + (v.word ? '' : 'lost its word'));
    }
    if (replay !== true) bad.push(w + ': Replay after Mute ' + (replay === 'covered' ? 'did not take a plain click' : 'did not start the narration'));
    // a phone has no Escape: the next press anywhere ends the tip at once, so it does not cover the status line for its 3 s (WCAG 1.4.13)
    const vis = () => p.evaluate(() => getComputedStyle(document.querySelector('#ftr [data-act="subs"]'), '::after').visibility);
    await p.locator('#ftr [data-act="subs"]').click({ force: true }); const on = await vis();
    await p.locator('#hdr').click({ position: { x: 2, y: 2 } }); const off = await vis();
    if (on !== 'visible' || off !== 'hidden') bad.push(w + ': a press elsewhere did not end the tip (' + on + ' → ' + off + ')');
    n++; await p.close();
  }
  assert.equal(n, WIDTHS.length, 'widths measured');
  assert.deepEqual(bad, [], bad.concat(errors).join('\n'));
  ok('[AU-13 LY-03 LY-14] muted, on a phone from 320 to 767 px: the Subtitles tip, hidden and shown, stays inside the screen, the page never scrolls sideways, and Replay takes a plain click');
  ok('[CT-03] on a phone, the Subtitles tip shown after a tap ends at the next tap anywhere, not 3 s later');
  ok('[LY-16] from 320 to 767 px, including 340 to 359: the five buttons and Next share one row, and Next keeps its word');
  assert.deepEqual(errors, [], errors.join('\n')); ok('[SH-18] no console errors');
});

/* a docked subtitle follows the page: with the footer scrolled into a very short window it sits above the footer; back in its own place it is not docked */
test('640×360: a docked subtitle stays in view above the footer while the page scrolls, and goes back to its place when the lines end', { tag: ['@LY-18', '@LY-04', '@SH-18'] }, async ({ browser }) => {
  const errors = []; const p = watch(await newPage(browser, { viewport: { width: 640, height: 360 }, reducedMotion: 'reduce' }), errors); await p.goto(base); await p.click('#gate-go');
  await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c3-inbox'); __course.state.data.m = i; __course.engine.go(i); }); await p.waitForFunction(() => !__course.audio.playing);
  await p.evaluate((line) => SF.chrome.subtitle(line), LINE); await p.waitForTimeout(150);
  const at = () => p.evaluate(() => { const s = document.querySelector('#main .sf-subtitle'), r = s.getBoundingClientRect(), f = document.getElementById('ftr').getBoundingClientRect(); return { docked: s.classList.contains('is-docked'), in: r.top >= 0 && r.bottom <= Math.min(innerHeight, f.top) + 1 }; });
  const top = await at(); await p.evaluate(() => SF.chrome.rest()); const rested = (await at()).docked; await p.evaluate(() => scrollBy(0, 4)); await p.waitForTimeout(120); assert.deepEqual([rested, (await at()).docked], [false, false], 'the subtitle is still docked after the lines ended');
  await p.evaluate(() => { const b = document.querySelector('#ftr [data-act="subs"]'); b.click(); b.click(); }); await p.waitForTimeout(120); assert.equal((await at()).docked, false, 'switching subtitles off and on docked the finished words again');
  await p.evaluate((line) => { scrollTo(0, 0); SF.chrome.subtitle(line); }, LINE); await p.waitForTimeout(150); const seen = []; const H = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  for (let k = 1; k <= 8; k++) { await p.evaluate((y) => scrollTo(0, y), Math.round(H * k / 8)); await p.waitForTimeout(120); seen.push((await at()).in); } const end = seen.every(Boolean);
  const tall = await p.evaluate(() => document.documentElement.scrollHeight); await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(150);
  const own = await at(), still = await p.evaluate((t) => document.documentElement.scrollHeight === t, tall);   // its own place in view at the end: still docked, the page as tall (a very short window, LY-18)
  assert.deepEqual({ top, end, own, still }, { top: { docked: true, in: true }, end: true, own: { docked: true, in: true }, still: true }, JSON.stringify({ top, seen, own })); await p.close();
  ok('[LY-18 LY-04] at 640×360 the subtitle docks, stays docked and in view above the footer at every step of scrolling the page to its end (its own place in view too, so the page never changes height under the scroll), and goes back to its place when the lines end');
  assert.deepEqual(errors, [], errors.join('\n'));
});

test('a phone: in the desk inbox the decision’s stamp is shown and focus is not put below the fold', { tag: ['@LY-12', '@LY-09', '@SH-18'] }, async ({ browser }) => {
  const errors = []; const p = watch(await newPage(browser, { viewport: { width: 390, height: 664 }, reducedMotion: 'reduce' }), errors); await p.goto(base); await p.click('#gate-go');
  await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c3-inbox'); __course.state.data.m = i; __course.engine.go(i); });
  await p.waitForFunction(() => document.querySelector('[data-choice]:not([aria-disabled])')); await p.locator('[data-choice]:not([aria-disabled])').first().click(); await p.waitForFunction(() => !__course.audio.playing); await p.waitForTimeout(300);
  const f = await p.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(), H = document.getElementById('hdr').getBoundingClientRect().bottom, F = document.getElementById('ftr').getBoundingClientRect().top, st = document.querySelector('#main .t-stamp').getBoundingClientRect();
    /* the result comes first: the stamp under the email is in view, the note follows under it */
    return { focusInView: a === document.body || (r.bottom <= F + 13 && !a.hasAttribute('data-row')), fbTop: st.top >= H - 1 && st.bottom <= F + 1 }; });
  assert.deepEqual(f, { focusInView: true, fbTop: true }, JSON.stringify(f)); await p.close();
  ok('[LY-12 LY-09] in the desk inbox on a phone the stamp is in view after a decision and stays there when the feedback has been heard, and focus is not put below the fold');
  assert.deepEqual(errors, [], errors.join('\n'));
});

/* a tablet held upright uses its height (LY-19) */
for (const [w, h, tall] of [[768, 1024, true], [820, 1180, true], [1010, 1366, true], [768, 860, false]]) {
  test(`${w}×${h}: ${tall ? 'an upright tablet uses its height' : 'not tall enough: the cards go under the wide picture'}`, { tag: ['@LY-19', '@SC-06', '@SH-18'] }, async ({ browser }) => {
    const errors = []; const p = watch(await newPage(browser, { viewport: { width: w, height: h }, reducedMotion: 'reduce' }), errors); await p.goto(base); await p.click('#gate-go'); await inject(p); const at = w + '×' + h;
    const go = async (id) => { await p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id); await p.waitForFunction(() => !__course.audio.playing); await p.waitForTimeout(150); };
    for (const id of ['c4-meet', 'c4-trust']) { await go(id); await p.evaluate(() => SF.chrome.subtitle({ speaker: 'Narrator', text: 'Now, meet someone everyone trusted to do these checks.' })); await p.waitForTimeout(150);
      const v = await p.evaluate(() => { const sc = document.querySelector('.sf-scene').getBoundingClientRect(), sub = document.querySelector('#main .sf-subtitle').getBoundingClientRect(), cards = [...document.querySelectorAll('.t-over, .sf-scene .sf-bubble')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.getBoundingClientRect());
        const cut = (COURSE.screens[__course.engine.current].cut || {}).upright, want = cut ? cut.split('/').reduce((x, y) => +x / +y) : 4 / 3;   // a scene may name its own cut for this tablet (SC-06)
        return { ratio: Math.round(sc.width / sc.height * 100) / 100, want: Math.round(want * 100) / 100, cards: cards.length, on: cards.every(c => c.top >= sc.top - 1 && c.bottom <= sc.bottom + 1 && c.left >= sc.left - 1 && c.right <= sc.right + 1), under: cards.every(c => c.top >= sc.bottom - 1), narrow: cards.every(c => c.width <= sc.width * 0.36 + 2), sub: sub.top >= sc.bottom - 1, down: document.documentElement.scrollHeight - innerHeight }; });
      assert.ok(v.cards > 0 && v.sub && v.down <= 0, at + ' ' + id + ': ' + JSON.stringify(v));
      if (tall) { const hit = await p.evaluate(() => { document.querySelectorAll('.sf-scene__layer').forEach(e => e.classList.add('is-on')); const cs = [...document.querySelectorAll('.sf-scene__character')].map(e => e.getBoundingClientRect()), sc = document.querySelector('.sf-scene').getBoundingClientRect();
          return [...document.querySelectorAll('.sf-scene .sf-bubble')].map(e => e.getBoundingClientRect()).filter(r => r.right > sc.right + 1 || cs.some(c => r.left < c.right && r.right > c.left && r.top < c.bottom && r.bottom > c.top)).length; }); assert.equal(hit, 0, at + ' ' + id + ': a speech bubble overlaps a character or leaves the picture'); }
      if (tall) assert.deepEqual([Math.abs(v.ratio - v.want) <= 0.01, v.on, v.narrow], [true, true, true], at + ' ' + id + ': ' + JSON.stringify(v)); else assert.deepEqual([v.ratio > 2, v.under], [true, true], at + ' ' + id + ': ' + JSON.stringify(v)); }
    if (tall) { await go('a-q2'); const q = await p.evaluate(() => { const a = document.querySelector('.t-sc__case').getBoundingClientRect(), c = document.querySelector('.t-sc__ask').getBoundingClientRect(); return { ratio: a.width / c.width, under: c.top >= a.bottom - 1 }; }); assert.ok(q.ratio > 0.97 && q.ratio < 1.03 && q.under, at + ': one column, the answers under the case ' + JSON.stringify(q));
      await p.locator('.t-opt').first().click(); await p.click('[data-act="next"]'); await p.waitForTimeout(200);
      assert.equal(await p.evaluate(() => [...document.querySelectorAll('.t-opt > .t-opt__badge')].every(x => x.getBoundingClientRect().bottom <= x.parentElement.querySelector('.t-opt__text').getBoundingClientRect().top + 1)), true, at + ': an answer badge covers its answer'); }
    await p.close();
    ok(tall ? '[LY-19] ' + at + ': a scene is a 4:3 cut with its cards and bubble on the picture, none wider than 36% of it, no speech bubble over a character, and the subtitle under it; a question is one column, the answers under the case, and a state badge never covers its answer' : '[LY-19] ' + at + ': the cards are under the wide picture');
    assert.deepEqual(errors, [], errors.join('\n'));
  });
}

/* a warning stays through the learner's actions and onto the next screen */
test('a warning stays through the learner’s actions and onto the next screen', { tag: ['@LY-05', '@SH-18'] }, async ({ browser }) => {
  const errors = []; const p = watch(await newPage(browser, { reducedMotion: 'no-preference' }), errors); await p.goto(base); await p.click('#gate-go');   // as the older suite ran it: motion not reduced
  await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c7-vote-1'); __course.state.data.m = i; __course.engine.go(i); }); await p.waitForFunction(() => !__course.audio.playing);
  await p.evaluate(() => SF.chrome.notice('lms')); const shown = await p.evaluate(() => !document.getElementById('notice').hidden);
  await p.locator('.sf-vote__btn[data-v="a"]').click(); const stays = await p.evaluate(() => document.getElementById('notice').getAttribute('data-kind'));
  await p.click('[data-act="next"]'); await p.waitForFunction(() => !__course.audio.playing); await p.locator('.sf-vote__btn[data-v="a"]').click();
  const kept = await p.evaluate(() => document.getElementById('notice').getAttribute('data-kind'));
  assert.deepEqual({ shown, stays, kept }, { shown: true, stays: 'lms', kept: 'lms' }); ok('[LY-05] a warning stays through the learner’s actions and onto the next screen'); await p.close();
  assert.deepEqual(errors, [], errors.join('\n'));
});

test('a very short window (844×390, 640×360), at the Narrator’s pace: a footer control with keyboard focus stays in view while the page grows, scrolling to the end during a line leaves the page as tall, and Next stays in view when the lines end there @LY-17 @LY-18', async ({ browser }) => {
  const errors = []; let n = 0;
  for (const [w, h] of [[844, 390], [640, 360]]) {
    const p = watch(await newPage(browser, { viewport: { width: w, height: h }, reducedMotion: 'no-preference' }), errors); await p.goto(courseUrl('')); await p.click('#gate-go');
    for (const id of ['c4-trust', 'c6-bridge']) {
      const go = () => p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
      await go(); await p.waitForTimeout(800); await p.keyboard.press('Tab'); let run = 0, worst = 0, k = 0;
      while (await p.evaluate(() => __course.audio.playing)) { const out = await p.evaluate(() => { const b = document.activeElement.getBoundingClientRect(); return b.top < -1 || b.bottom > innerHeight + 1; });   /* a control on the window edge at the end of the page is in view */ run = out ? run + 1 : 0; worst = Math.max(worst, run); k++; await p.waitForTimeout(250); }
      assert.ok(k > 10, id + ': the lines did not play'); assert.ok(worst <= 4, w + '×' + h + ' ' + id + ': the focused control was out of view for ' + worst + ' samples in a row (250 ms each)');
      await p.evaluate(() => { document.activeElement.blur(); scrollTo(0, 0); }); await go(); await p.waitForTimeout(1500);
      /* a card arriving under the picture makes the page taller, as it should (LY-17): c4-trust's lesson card arrives at 2.19 s into C4-04 since
         it is recorded (9 Dec 2026), so the page is measured once it has eased into place, well before the slip's row at 8.29 s */
      if (id === 'c4-trust') { await p.waitForFunction(() => !!document.querySelector('.t-meet__slot.is-on'), null, { timeout: 8000 }); await settle(p, '.t-meet', 2500); }
      await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); const hs = [];
      for (let j = 0; j < 8; j++) { hs.push(await p.evaluate(() => document.documentElement.scrollHeight)); await p.waitForTimeout(100); }
      assert.equal(new Set(hs).size, 1, w + '×' + h + ' ' + id + ': the page changed height under the scroll: ' + hs.join(' '));
      while (await p.evaluate(() => __course.audio.playing)) { await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(250); }   // at the page's end as the lines end
      await p.waitForTimeout(700); const nx = await p.evaluate(() => { const b = document.querySelector('#ftr [data-act="next"]').getBoundingClientRect(); return b.bottom <= innerHeight + 1 && b.top >= 0; });
      assert.ok(nx, w + '×' + h + ' ' + id + ': Next left the window when the bar went back into the page'); n++;
      await p.evaluate(() => scrollTo(0, 0));
    }
    await p.close();
  }
  assert.equal(n, 4, 'screens checked'); ok('[LY-17 LY-18] 844×390 and 640×360, c4-trust and c6-bridge: a Tab-focused footer control is never out of view for more than 1 s while the lines play, and the page keeps its height when scrolled to its end during a line; at the end of the page when the lines end, Next stays in view');
  assert.deepEqual(errors, [], errors.join(String.fromCharCode(10)));
});

test('844×390: c3-inbox’s subtitle docks and stays in view while its line plays; each c2-ask answer with keyboard focus is wholly in view; tabbing the footer while the answers open, no control leaves the window @LY-14 @LY-17 @LY-18', async ({ browser }) => {
  const errors = []; let n = 0;
  const p = watch(await newPage(browser, { viewport: { width: 844, height: 390 }, reducedMotion: 'no-preference' }), errors); await p.goto(courseUrl('')); await p.click('#gate-go');
  const go = (id) => p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
  await go('c2-ask'); await p.waitForTimeout(1500);   // first: a screen not seen before, so its answers arrive and would move the page
  const off = [], seen = () => p.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(); return { n: a.getAttribute('data-act') || 'answer', ok: r.top >= -1 && r.bottom <= innerHeight + 1 }; });
  await p.evaluate(() => document.querySelector('#ftr [data-act="mute"]').focus({ focusVisible: true }));   // a footer control has keyboard focus as the answers open
  await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab');
  await p.waitForFunction(() => document.querySelector('.t-tri.is-ready'), null, { timeout: 60000 }); await p.waitForTimeout(900);
  let x = await seen(); if (!x.ok) off.push('footer ' + x.n + ' as the answers opened'); n++;
  await p.evaluate(() => { document.activeElement.blur(); scrollTo(0, 0); });
  for (let k = 0; k < 10; k++) { await p.keyboard.press('Tab'); await p.waitForTimeout(350);
    if (!await p.evaluate(() => !!document.activeElement.closest('#hdr, #ftr, .t-tri__opt'))) continue; x = await seen(); if (!x.ok) off.push(x.n); n++; }
  assert.deepEqual(off, [], 'c2-ask: focused controls not wholly in view: ' + off.join(', '));
  await p.evaluate(() => scrollTo(0, 0));
  await go('c3-inbox'); await p.waitForTimeout(600); const bar = [];
  for (let k = 0; k < 10 && await p.evaluate(() => __course.audio.playing); k++) { await p.evaluate((k) => scrollTo(0, k * 60), k); await p.waitForTimeout(250);
    bar.push(await p.evaluate(() => { const s = document.querySelector('#main .sf-subtitle:not([hidden])'); if (!s) return 'none'; const r = s.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && s.classList.contains('is-docked') ? 'ok' : 'out'; })); }
  assert.ok(bar.length >= 4 && bar.every(x => x === 'ok'), 'c3-inbox bar: ' + bar.join(' ')); n++;
  await p.waitForFunction(() => !__course.audio.playing, null, { timeout: 60000 }); await p.waitForTimeout(600);   // the line has ended: the window is whole and a request can be decided
  const win = await p.evaluate(() => { const w = document.querySelector('.t-win').getBoundingClientRect(), m = document.querySelector('.t-desk').getBoundingClientRect(); return w.width >= m.width - 2; });
  assert.ok(win, 'c3-inbox: the window is not as wide as the desk'); await p.locator('[data-choice="a"]:not([aria-disabled])').first().click({ timeout: 10000 }); n++;
  assert.ok(n >= 8, 'controls checked: ' + n); ok('[LY-14 LY-17 LY-18] 844×390: the desk inbox’s bar docked and in view while its line plays, then the window at the desk’s width and a request decided; on c2-ask every answer and footer control reached with Tab, while the answers open, wholly in view');
  await p.close(); assert.deepEqual(errors, [], errors.join(String.fromCharCode(10)));
});
