// T17 Meet Erica, Chapter 4's two screens (rules ME-01 to ME-12 and MO-21; board "Chapter 4 (redesign)", approved 7 Dec 2026). Chapter 4
// was a T03 scene until then: its T03 data is a fixture for tests/scene.spec.cjs. Most moments are looked at with the narration held (the
// test calls the screen's hooks); Pause, Replay and the motions at the Narrator's pace.
'use strict';
const { test } = require('@playwright/test');
const assert = require('assert');
const path = require('path');
const fs = require('fs');
const { courseUrl, newPage } = require('./helpers.cjs');

test.describe.configure({ timeout: 240000 });
const script = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'vo-script-v1.2.json'), 'utf8')).lines.map(l => [l.id, l.text]));
const check = n => test.info().annotations.push({ type: 'check', description: n });
const checks = () => test.info().annotations.filter(a => a.type === 'check').length;

/* a page of its own, errors kept, past the start gate; motion as asked (the config's default is reduced) */
const pager = (browser, errors) => async (vp, opts, query) => { const p = await newPage(browser, Object.assign({ viewport: vp }, opts || {}));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(String(e)));
  await p.goto(courseUrl(query === undefined ? 'fast=1' : query)); await p.click('#gate-go'); return p; };
const go = (p, id) => p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
const nextOpen = p => p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), null, { timeout: 60000 });
/* open a screen with the narration held: its hooks are kept in __n and called by line() and at() */
const held = (p, id) => p.evaluate((id) => { const A = __course.audio; if (!A.__play) A.__play = A.play; A.play = function (lines, o) { window.__n = { lines, o }; };
  const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); return __n.lines.map(l => l.id).join(); }, id);
const line = (p, i) => p.evaluate((i) => { const l = __n.lines[i]; SF.chrome.subtitle({ id: l.id, speaker: l.speaker, text: l.text }); __n.o.onLine(l, i); }, i);
const at = (p, i, phrase) => p.evaluate(([i, ph]) => { const f = ph === 1 ? 1 : SF.words.startOf(ph, __n.lines[i].text); __n.o.onProgress(__n.lines[i], i, f); return f; }, [i, phrase]);
/* what is on: boxes in px, the scene, the subtitle */
const look = p => p.evaluate(() => { const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; };
  const q = s => document.querySelector(s), sc = R(q('.t-meet .sf-scene')), sub = q('#main .sf-subtitle:not([hidden])'), who = q('.t-meet__who');
  const shown = [...document.querySelectorAll('.t-meet__badge.is-on, .t-meet__trait.is-on, .t-meet__say.is-on, .t-meet__col > .t-meet__slot > *')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map(e => ({ cls: e.className.split(' ')[0], ...R(e) }));
  return { sc, sub: sub ? R(sub) : null, who: who ? R(who) : null, shown, scroll: document.documentElement.scrollHeight - innerHeight, side: document.documentElement.scrollWidth - innerWidth,
    ratio: +(sc.w / sc.h).toFixed(2) }; });

test('Chapter 4 at 1280 × 720: two screens of template meet, the lines word for word, words for screen readers, the end of each screen, on to Chapter 5 @ME-01 @ME-02 @ME-03 @ME-04 @ME-05 @ME-06 @ME-07 @ME-08 @ME-09 @ME-11 @LY-01 @AU-10 @SH-05', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const p = await page({ width: 1280, height: 720 });
  const shape = await p.evaluate(() => COURSE.screens.filter(s => s.chapter === 4).map(s => s.id + ':' + s.template + ':' + (s.part || '')));
  assert.deepEqual(shape, ['c4-intro:intro:', 'c4-meet:meet:meet', 'c4-trust:meet:trust']);
  const vo = await p.evaluate(() => COURSE.built[4].flatMap(s => s.vo.map(l => [l.id, l.text])));
  assert.equal(vo.length, 5); vo.forEach(([id, text]) => assert.equal(text, script[id], id)); check('[ME-01 AU-10] Chapter 4: c4-intro, then c4-meet and c4-trust of template meet; C4-01 to C4-05 word for word');
  assert.equal(await p.evaluate(() => COURSE.chapters.find(c => c.n === 4).img), 'media/img/p401.webp'); check('[ME-01] the chapter opening shows P4-01');

  await go(p, 'c4-meet'); await nextOpen(p);
  const sr = await p.evaluate(() => [...document.querySelectorAll('#main .sf-visually-hidden p')].map(x => x.textContent));
  assert.deepEqual(sr.slice(1), ['Narrator: ' + script['C4-01'], 'On screen: Erica, Senior Accounts Officer, Finance, 14 years.', 'On screen: Never takes leave.', 'Erica: ' + script['C4-02'], 'Colleague: ' + script['C4-03']], JSON.stringify(sr));
  assert.equal(await p.locator('#main h1').textContent(), 'Meet Erica');
  assert.equal(await p.getAttribute('.t-meet', 'aria-hidden'), 'true'); assert.equal(await p.locator('.t-meet button, .t-meet a, .t-meet [tabindex]').count(), 0);
  check('[ME-11 ME-03] c4-meet: its heading, the picture described, every line, the badge and the storyboard trait read after C4-01; nothing in the scene can take focus');
  const m = await look(p);
  const depths = await p.evaluate(() => [...document.querySelectorAll('.t-meet__plate > .t-meet__d')].map(d => d.className.replace('t-meet__d ', '')));
  assert.deepEqual(depths, ['t-meet__d--far', 't-meet__d--mid', 't-meet__d--near', 't-meet__d--who t-meet__d--close']);
  assert.ok(m.who.b > m.sc.b + m.sc.h * 0.15 && m.who.t >= m.sc.t - 1, 'Erica is not near the camera, cut by the picture’s foot: ' + JSON.stringify([m.who, m.sc]));
  check('[ME-02] c4-meet: the picture in depths (far, the colleagues, her chair), Erica in front of them, cut by the picture’s foot');
  assert.deepEqual(await p.locator('.t-meet__trait.is-on').allTextContents(), ['Reliable', 'Helpful', 'Never takes leave']);
  assert.equal(await p.locator('.t-meet__badge.is-on .t-meet__name').textContent(), 'Erica');
  const bub = await p.evaluate(() => [...document.querySelectorAll('.t-meet__say.is-on')].map(e => e.className.match(/t-meet__say--(\w+)/)[1] + ':' + e.textContent));
  assert.deepEqual(bub, ['colleague:“' + script['C4-03'] + '”']);
  check('[ME-03 ME-04 ME-05] end of c4-meet: the badge, the three traits, only the colleague’s bubble');
  const inside = m.shown.every(x => x.l >= m.sc.l - 1 && x.r <= m.sc.r + 1 && x.t >= m.sc.t - 1 && x.b <= m.sc.b + 1);
  const clear = m.shown.every(x => !(x.l < m.sub.r && x.r > m.sub.l && x.t < m.sub.b && x.b > m.sub.t));
  const face = m.shown.every(x => !(x.l < m.who.l + m.who.w * 0.7 && x.r > m.who.l + m.who.w * 0.3 && x.t < m.who.t + m.who.h * 0.2 && x.b > m.who.t));
  assert.deepEqual([m.scroll, m.side, inside, clear, face, m.ratio], [0, 0, true, true, true, 2.22], JSON.stringify(m)); check('[ME-09 LY-01] c4-meet at 1280 × 720: no scroll, everything inside the picture, clear of the subtitle and of Erica’s face');

  await p.click('[data-act="next"]'); await nextOpen(p);
  const sr2 = await p.evaluate(() => [...document.querySelectorAll('#main .sf-visually-hidden p')].map(x => x.textContent));
  assert.deepEqual(sr2.slice(1), ['Narrator: ' + script['C4-04'], 'On screen: Earlier approval: Erica, approved.', 'On screen: Your own checks: Not yet checked.', 'Narrator: ' + script['C4-05'],
    'On screen: 6 moments in Chapter 5.', 'On screen: Which checks are needed.', 'On screen: Whether anything deserves clarification.'], JSON.stringify(sr2));
  check('[ME-11 ME-06 ME-08] c4-trust: the slip’s rows and the watch note are read after their lines');
  const t = await p.evaluate(() => ({ gone: document.querySelector('.t-meet__slot--slip').classList.contains('is-gone'), lesson: document.querySelector('.t-meet__slot--lesson.is-on .sf-lesson__text').textContent,
    firm: document.querySelector('.t-meet').classList.contains('is-firm'), cards: document.querySelectorAll('.t-watch__dots i').length, count: document.querySelector('.t-watch__count').textContent, note: document.querySelector('.t-slip__note').textContent, numbered: /\d/.test(document.querySelector('.t-watch__dots').textContent), points: [...document.querySelectorAll('.t-watch__items li.is-on')].map(e => e.textContent.trim()), copies: document.querySelectorAll('.t-slip--leaving').length }));
  assert.deepEqual(t, { gone: true, lesson: 'Trust is never a control.', firm: true, cards: 6, count: '6 moments in Chapter 5', note: 'Not yet checked', numbered: false, points: ['Which checks are needed', 'Whether anything deserves clarification'], copies: 0 });
  const n = await look(p), col = n.shown.filter(x => /^(t-slip|sf-lesson|t-watch)$/.test(x.cls));
  assert.ok(col.length === 2 && Math.abs(col[0].l - col[1].l) <= 1 && Math.abs(col[0].r - col[1].r) <= 1 && col[1].t >= col[0].b, 'the lesson and the watch note are not one column: ' + JSON.stringify(col));
  assert.deepEqual([n.scroll, n.side, n.shown.every(x => x.t >= n.sc.t - 1 && x.b <= n.sub.t)], [0, 0, true], JSON.stringify(n));
  check('[ME-07 ME-08 ME-09] end of c4-trust: the slip gone, the lesson card and the watch note in one column above the subtitle, six dots and their count, both points, the room dimmed; no scroll');
  const one = await p.evaluate(() => { const c = document.querySelector('.t-watch__count'); return c.getClientRects().length; });
  assert.equal(one, 1, 'the count is one piece, not wrapped'); 
  await p.click('[data-act="next"]'); assert.ok((await p.textContent('#main')).includes('Red Flags')); check('[SH-05] Next goes on to Chapter 5');
  await p.close();
  assert.equal(checks(), 9, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('at each cue: the focus pull, the badge and its count, the traits, the bubbles and the room back in focus; the slip, the lesson with the dim, the note; the C4-05 swap @ME-03 @ME-04 @ME-05 @ME-06 @ME-07 @ME-08 @MO-21', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const p = await page({ width: 1280, height: 720 }, { reducedMotion: 'no-preference' }, '');
  assert.equal(await held(p, 'c4-meet'), 'C4-01,C4-02,C4-03');
  const st = () => p.evaluate(() => { const r = document.querySelector('.t-meet'); return { lift: r.classList.contains('is-lift'), back: r.classList.contains('is-back'), badge: document.querySelector('.t-meet__badge').classList.contains('is-on'),
    traits: [...document.querySelectorAll('.t-meet__trait.is-on')].map(e => e.textContent), say: [...document.querySelectorAll('.t-meet__say.is-on')].map(e => e.className.match(/--(\w+)/)[1]),
    soft: [...document.querySelectorAll('.t-meet__soft')].map(e => e.getAnimations().map(a => a.animationName).join()).join('|') }; });
  await line(p, 0); let s = await st();
  assert.deepEqual([s.lift, s.back, s.badge, s.traits.length, s.soft], [true, false, false, 0, 't-meet-soft-in|t-meet-soft-in']); check('[MO-21] "This is Erica": the room and the colleagues cross-fade to their soft copies');
  await at(p, 0, 'Fourteen years'); s = await st(); assert.equal(s.badge, true);
  assert.equal(await p.evaluate(() => document.querySelector('.t-meet__badge').getAnimations().some(a => a.animationName === 't-meet-swing')), true); check('[ME-03] at "Fourteen years" the badge swings in');
  await at(p, 0, 'Reliable'); assert.deepEqual((await st()).traits, ['Reliable']); await at(p, 0, 'Helpful'); assert.deepEqual((await st()).traits, ['Reliable', 'Helpful']);
  await at(p, 0, 'She hasn’t taken a proper holiday'); assert.deepEqual((await st()).traits, ['Reliable', 'Helpful', 'Never takes leave']);
  const same = await p.evaluate(() => { const t = [...document.querySelectorAll('.t-meet__trait')].map(e => { const c = getComputedStyle(e); return [c.backgroundColor, c.color, c.fontWeight, c.fontSize, c.borderColor].join(); }); return new Set(t).size; });
  assert.equal(same, 1); check('[ME-04] each trait on its words, "Never takes leave" with "She hasn’t taken a proper holiday", all three alike');
  await line(p, 1); assert.deepEqual((await st()).say, ['erica']);
  await line(p, 2); s = await st();
  const copy = await p.evaluate(() => { const g = document.querySelector('.t-meet__say--leaving'); return g ? g.getAttribute('aria-hidden') + ' ' + g.classList.contains('is-on') : 'none'; });
  assert.deepEqual([s.say, s.back, copy, s.soft], [['colleague'], true, 'true false', 't-meet-soft-out|t-meet-soft-out']); check('[ME-05 MO-21] C4-02 Erica’s bubble; at C4-03 the colleague’s, Erica’s fading where it was, and the room comes back sharp');
  const corner = await p.evaluate(() => [...document.querySelectorAll('.t-meet__say .sf-bubble')].map(b => getComputedStyle(b).borderBottomLeftRadius));
  assert.ok(corner.every(r => parseFloat(r) <= 6), 'a bubble’s corner does not point down to its speaker: ' + corner); check('[ME-05] each bubble’s sharp corner points to its speaker');

  assert.equal(await held(p, 'c4-trust'), 'C4-04,C4-05');
  const tr = () => p.evaluate(() => { const r = document.querySelector('.t-meet'), q = s => document.querySelector(s);
    return { slip: getComputedStyle(q('.t-slip')).visibility, done: q('.t-slip__row--done').classList.contains('is-on'), you: q('.t-slip__row--you').classList.contains('is-on'), lesson: q('.t-meet__slot--lesson').classList.contains('is-on'),
      firm: r.classList.contains('is-firm'), watch: q('.t-meet__slot--watch').classList.contains('is-on'), blur: [...document.querySelectorAll('.t-meet img')].some(i => getComputedStyle(i).filter.includes('blur')) }; });
  assert.equal((await tr()).slip, 'hidden');
  await line(p, 0); let t = await tr();
  assert.deepEqual(t, { slip: 'visible', done: true, you: false, lesson: false, firm: false, watch: false, blur: false }); check('[ME-06] "Trust is a good thing": the slip arrives and Erica’s earlier approval ticks; nothing on c4-trust is blurred');
  await at(p, 0, 'trust is never a control'); t = await tr(); assert.deepEqual([t.lesson, t.firm], [true, true]);
  assert.equal(await p.evaluate(() => document.querySelector('.t-meet__dim').getAnimations().map(a => a.animationName).join()), 't-meet-dim'); check('[ME-07 MO-21] "But trust is never a control": the lesson card arrives and the room dims');
  const before6 = await p.evaluate(() => getComputedStyle(document.querySelector('.t-slip__note')).opacity);
  await at(p, 0, 'your own checks'); t = await tr(); assert.equal(t.you, true);
  const note = await p.evaluate(() => { const box = document.querySelector('.t-slip__row--you .t-slip__box'), a = getComputedStyle(box, '::after');
    return { anim: document.querySelector('.t-slip__note').getAnimations().map(x => x.animationName).join(), box: getComputedStyle(box).borderTopStyle, ring: a.content === 'none' || a.content === 'normal' }; });
  assert.deepEqual([before6, note], ['0', { anim: 'sf-fade-in', box: 'dashed', ring: true }], JSON.stringify(note)); check('[ME-06] at "your own checks" "Not yet checked" arrives by the printed (dashed) box, which is not lit');
  /* the swap and the lesson card's place before and straight after it, in one step: what eases starts from where things were */
  const [before, moved, rooms, leaving] = await p.evaluate(() => { const top = () => document.querySelector('.t-meet__slot--lesson').getBoundingClientRect().top, b = top(); __n.o.onLine(__n.lines[1], 1);
    const g = document.querySelector('.t-slip--leaving');
    return [b, top(), ['slip', 'lesson', 'watch'].map(k => document.querySelector('.t-meet__slot--' + k).getAnimations().length), g ? [g.getAttribute('aria-hidden'), g.hasAttribute('inert')].join() : 'none']; });
  const sw = await p.evaluate(([rooms, copy]) => {
    return { copy, rooms, compact: document.querySelector('.t-meet').classList.contains('is-watch'), cards: document.querySelectorAll('.t-watch__dots i').length, path: document.querySelector('.t-watch__dots').getAnimations({ subtree: true }).map(a => a.animationName + ':' + Math.round(a.effect.getComputedTiming().delay)).join(), points: document.querySelectorAll('.t-watch__items li.is-on').length }; }, [rooms, leaving]);
  assert.deepEqual(sw, { copy: 'true,true', rooms: [1, 1, 1], compact: true, cards: 6, path: 't-meet-path:500,t-meet-dot:500,t-meet-dot:610,t-meet-dot:720,t-meet-dot:830,t-meet-dot:940,t-meet-dot:1050', points: 0 }, JSON.stringify(sw));
  assert.ok(Math.abs(moved - before) <= 2, 'the lesson card jumped: ' + before + ' → ' + moved); check('[ME-08] C4-05: the slip fades where it was (a hidden copy), the three rooms ease, so the lesson card does not jump; the line draws and the six dots pop in turn, the points not yet');
  await at(p, 1, 'which checks are needed'); await at(p, 1, 'whether anything deserves clarification');
  assert.equal((await tr()).watch && await p.locator('.t-watch__items li.is-on').count(), 2); check('[ME-08] the watch points arrive as spoken');
  await p.close();
  assert.equal(checks(), 10, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('the motions of Chapter 4: their timing; Pause holds the focus pull and the dim half way; Replay starts each screen again @MO-21 @ME-10 @AU-03 @AU-04 @MO-01', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const p = await page({ width: 1280, height: 720 }, { reducedMotion: 'no-preference' }, '');
  await held(p, 'c4-meet'); await line(p, 0); await at(p, 0, 'Fourteen years');
  const css = await p.evaluate(() => { const of = (el, pseudo) => { const a = el.getAnimations().filter(x => !pseudo || x.effect.pseudoElement === pseudo); return a.map(x => { const t = x.effect.getComputedTiming(); return x.animationName + ':' + Math.round(t.delay) + '+' + Math.round(t.duration); }).join(); };
    const q = s => document.querySelector(s); return { push: of(q('.t-meet__plate')), soft: of(q('.t-meet__soft')), lift: of(q('.t-meet__lift')), badge: of(q('.t-meet__badge')) }; });
  assert.deepEqual(css, { push: 't-push:0+4500', soft: 't-meet-soft-in:150+1000', lift: 't-meet-pop:100+1300', badge: 't-meet-swing:0+1000' }, JSON.stringify(css));
  check('[MO-21 MO-01] c4-meet: the push 4.5 s, the focus pull 1 s from 0.15 s, Erica forward by 1.4 s, the badge’s swing 1 s');
  await held(p, 'c4-trust'); await line(p, 0); await at(p, 0, 'your own checks');
  const css2 = await p.evaluate(() => { const t = a => { const x = a.effect.getComputedTiming(); return a.animationName + ':' + Math.round(x.delay) + '+' + Math.round(x.duration); };
    return { dim: document.querySelector('.t-meet__dim').getAnimations().map(t).join(), note: document.querySelector('.t-slip__note').getAnimations().map(t).join() }; });
  assert.deepEqual(css2, { dim: 't-meet-dim:0+900', note: 'sf-fade-in:0+' + css2.note.split('+')[1] }); assert.ok(+css2.note.split('+')[1] <= 600, css2.note); check('[MO-21] c4-trust: the dim 0.9 s, the note fades in (no ring)');
  await p.evaluate(() => { __course.audio.play = __course.audio.__play; });
  // at the Narrator's pace: Pause during the focus pull holds it, Play lets it go on
  await go(p, 'c4-meet'); await p.waitForFunction(() => { const a = document.querySelector('.t-meet__soft').getAnimations()[0]; return a && a.currentTime > 300 && a.currentTime < 900; });
  await p.click('#ftr [data-act="pause"]'); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const h1 = await p.evaluate(() => document.querySelector('.t-meet__soft').getAnimations().map(a => [a.playState, Math.round(a.currentTime)]));
  await p.waitForTimeout(800); const h2 = await p.evaluate(() => document.querySelector('.t-meet__soft').getAnimations().map(a => [a.playState, Math.round(a.currentTime)]));
  assert.deepEqual(h1, h2); assert.equal(h1[0][0], 'paused'); check('[AU-03 MO-21] Pause holds the focus pull half way');
  await p.click('#ftr [data-act="pause"]'); await p.waitForFunction(() => !__course.audio.playing, null, { timeout: 60000 });
  await p.click('#ftr [data-act="replay"]'); await p.waitForTimeout(150);
  const r1 = await p.evaluate(() => ({ badge: document.querySelector('.t-meet__badge').classList.contains('is-on'), traits: document.querySelectorAll('.t-meet__trait.is-on').length, back: document.querySelector('.t-meet').classList.contains('is-back') }));
  assert.deepEqual(r1, { badge: false, traits: 0, back: false }); check('[ME-10 AU-04] Replay on c4-meet starts again: no badge, no traits, the room going soft again');
  await go(p, 'c4-trust'); await p.waitForFunction(() => document.querySelector('.t-meet').classList.contains('is-firm'), null, { timeout: 30000 }); await p.waitForTimeout(250);
  await p.click('#ftr [data-act="pause"]'); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const d1 = await p.evaluate(() => document.querySelector('.t-meet__dim').getAnimations().map(a => a.playState).join()); await p.click('#ftr [data-act="pause"]');
  assert.ok(d1 === 'paused' || d1 === '', 'the dim was not held: ' + d1); check('[AU-03 MO-21] Pause holds the dim');
  await p.waitForFunction(() => !__course.audio.playing, null, { timeout: 90000 });
  await p.click('#ftr [data-act="replay"]'); await p.waitForTimeout(150);
  const r2 = await p.evaluate(() => ({ gone: document.querySelector('.t-meet__slot--slip').classList.contains('is-gone'), watch: document.querySelector('.t-meet__slot--watch').classList.contains('is-on'), lesson: document.querySelector('.t-meet__slot--lesson').classList.contains('is-on'), firm: document.querySelector('.t-meet').classList.contains('is-firm') }));
  assert.deepEqual(r2, { gone: false, watch: false, lesson: false, firm: false }); check('[ME-10 AU-04] Replay on c4-trust starts again: the slip back, no lesson, no watch note, the room not dimmed');
  await p.close();
  assert.equal(checks(), 6, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('reduced motion and the fast mode: each beat as built; a later visit opens Next at once and plays again @MO-21 @MO-02 @ME-10', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  for (const [opts, query] of [[{ reducedMotion: 'reduce' }, ''], [{ reducedMotion: 'no-preference' }, 'fast=1']]) {
    const p = await page({ width: 1280, height: 720 }, opts, query);
    await held(p, 'c4-meet'); await line(p, 0); await at(p, 0, 1);
    const a = await p.evaluate(() => ({ anims: document.querySelectorAll('.t-meet *').length && [...document.querySelectorAll('.t-meet, .t-meet *')].flatMap(e => e.getAnimations()).filter(x => !(x instanceof CSSTransition)).length, soft: getComputedStyle(document.querySelector('.t-meet__soft')).opacity }));
    await line(p, 2); const back = await p.evaluate(() => getComputedStyle(document.querySelector('.t-meet__soft')).opacity);
    await held(p, 'c4-trust'); await line(p, 0); await at(p, 0, 'trust is never a control');
    const dim = await p.evaluate(() => getComputedStyle(document.querySelector('.t-meet__dim')).opacity);
    assert.deepEqual([a.anims, a.soft, back, dim], [0, '1', '0', '1'], query + ' ' + JSON.stringify(a));
    await p.close();
  }
  check('[MO-21 MO-02] with reduced motion and in the fast mode nothing moves: the room soft from "This is Erica", sharp again at C4-03, dimmed from the lesson');
  const p = await page({ width: 1280, height: 720 });
  await go(p, 'c4-meet'); await nextOpen(p); await go(p, 'c4-trust'); await nextOpen(p);
  await go(p, 'c4-meet'); const open = await p.evaluate(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled') && __course.audio.playing);
  assert.equal(open, true); check('[ME-10] a later visit: Next open at once, the screen playing again'); await p.close();
  assert.equal(checks(), 2, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('a tablet and a phone: the square picture, Erica at two thirds, the subtitle under it; on a phone c4-meet does not scroll and c4-trust brings what arrives into view @ME-09 @ME-05 @ME-02', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const t = await page({ width: 768, height: 1024 });
  for (const id of ['c4-meet', 'c4-trust']) { await go(t, id); await nextOpen(t); const m = await look(t);
    const inside = m.shown.every(x => x.l >= m.sc.l - 1 && x.r <= m.sc.r + 1 && x.t >= m.sc.t - 1 && x.b <= m.sc.b + 1);
    assert.deepEqual([m.ratio, m.sub.t >= m.sc.b - 1, inside, m.scroll, m.side], [1, true, true, 0, 0], id + ' ' + JSON.stringify(m));
    if (id === 'c4-meet') { const c = (m.who.l + m.who.r) / 2 - m.sc.l; assert.ok(c > m.sc.w * 0.55 && c < m.sc.w * 0.8, 'Erica is not at about two thirds: ' + c / m.sc.w);
      const sp = await t.evaluate(() => getComputedStyle(document.querySelector('.t-meet__say--colleague .sf-bubble')).borderTopLeftRadius); assert.ok(parseFloat(sp) <= 6, 'the colleague’s corner does not point to the edge: ' + sp); } }
  check('[ME-09 ME-02 ME-05] 768 × 1024: a square picture, the subtitle under it, everything on it, Erica at about two thirds; the colleague’s bubble points to the left edge'); await t.close();
  for (const [w, hh] of [[390, 664], [360, 640]]) {
    const p = await page({ width: w, height: hh }, { reducedMotion: 'reduce' }); await held(p, 'c4-meet');
    for (let i = 0; i < 3; i++) { await line(p, i); await at(p, i, 1); }
    const m = await look(p), badge = m.shown.find(x => x.cls === 't-meet__badge');
    assert.deepEqual([m.scroll, m.side, !!badge && badge.b <= m.sc.b && badge.t >= m.sc.t, await p.evaluate(() => getComputedStyle(document.querySelector('.t-meet__say .sf-bubble')).display)], [0, 0, true, 'none'], w + ' ' + JSON.stringify(m));
    await p.close();
  }
  check('[ME-09 ME-05] 390 × 664 and 360 × 640: c4-meet does not scroll at its end, the badge on the picture, no bubbles (their words are the subtitle)');
  const s = await page({ width: 390, height: 664 }, { reducedMotion: 'reduce' }, '');
  await go(s, 'c4-trust'); await s.waitForFunction(() => document.querySelector('.t-meet__slot--watch.is-on'), null, { timeout: 60000 }); await s.waitForTimeout(450);
  const note = await s.evaluate(() => { const f = document.getElementById('ftr').getBoundingClientRect(), w = document.querySelector('.t-watch').getBoundingClientRect(); return { before: !document.querySelector('.t-watch__items li.is-on'), top: w.top >= 0 && w.top + 40 <= f.top }; });
  assert.deepEqual(note, { before: true, top: true }, 'the watch note is out of view when it opens, with motion off'); check('[ME-09] 390 × 664 with motion off: the watch note that opens at C4-05 is in view before its points (the slip’s room has gone)');
  await s.waitForFunction(() => document.querySelectorAll('.t-watch__items li.is-on').length === 2, null, { timeout: 60000 }); await s.waitForTimeout(700);
  const seen = await s.evaluate(() => { const f = document.getElementById('ftr').getBoundingClientRect(), last = [...document.querySelectorAll('.t-watch__items li.is-on')].pop().getBoundingClientRect(); return { y: scrollY > 0, last: last.bottom <= f.top + 1 }; });
  assert.deepEqual(seen, { y: true, last: true }); check('[ME-09] 390 × 664, at the Narrator’s pace: what arrives on c4-trust below the fold is brought into view'); await s.close();
  assert.equal(checks(), 4, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('a window 768 to 1023 px wide held wide: the desktop layout, no scroll, each trait in view as it arrives, nothing over Erica’s face @ME-09 @ME-04 @LY-01', async ({ browser }) => {
  // at the Narrator's pace (motion off), as a learner meets it: the subtitle comes in its place and docks, so the picture has its real size
  const errors = [], page = pager(browser, errors); let n = 0;
  const inView = (p, k) => p.evaluate((k) => { const t = document.querySelectorAll('.t-meet__trait')[k].getBoundingClientRect(), foot = document.getElementById('ftr').getBoundingClientRect().top, d = document.querySelector('.sf-subtitle.is-docked'), lim = d ? Math.min(foot, d.getBoundingClientRect().top) : foot;
    return t.top >= 0 && t.bottom <= lim; }, k);
  const first = p => p.evaluate(() => { const t = document.querySelector('.t-meet__trait').getBoundingClientRect(), b = document.querySelector('.t-meet__badge').getBoundingClientRect(); return { top: Math.round(t.top), gap: Math.round(t.top - b.bottom) }; });
  for (const [w, hh] of [[900, 600], [1023, 700], [800, 600], [1023, 560]]) {
    const p = await page({ width: w, height: hh }, { reducedMotion: 'reduce' }, ''); await go(p, 'c4-meet');
    for (let k = 0; k < 3; k++) {   // each trait as its word is spoken: in the window, above the footer and the subtitle if it is docked
      await p.waitForFunction((k) => { const t = document.querySelectorAll('.t-meet__trait')[k]; return t && t.classList.contains('is-on'); }, k, { timeout: 30000, polling: 'raf' });
      assert.ok(await inView(p, k), w + '×' + hh + ': trait ' + k + ' arrives out of view'); n++; }
    const was = await first(p); assert.ok(was.gap >= 8, w + '×' + hh + ': the first trait is ' + was.gap + ' px from the badge');
    await nextOpen(p); await p.waitForFunction(() => !__course.audio.playing, null, { timeout: 60000 });
    assert.equal((await first(p)).top, was.top, w + '×' + hh + ': the traits moved when the subtitle changed its place');
    const m = await look(p), inside = m.shown.every(x => x.l >= m.sc.l - 1 && x.r <= m.sc.r + 1 && x.t >= m.sc.t - 1 && x.b <= m.sc.b + 1);
    const face = m.shown.every(x => !(x.l < m.who.l + m.who.w * 0.7 && x.r > m.who.l + m.who.w * 0.3 && x.t < m.who.t + m.who.h * 0.2 && x.b > m.who.t));
    assert.deepEqual([m.scroll, m.side, inside, face, m.ratio], [0, 0, true, true, 2.22], w + '×' + hh + ' ' + JSON.stringify(m));
    await go(p, 'c4-trust'); await nextOpen(p); await p.waitForFunction(() => !__course.audio.playing, null, { timeout: 60000 });
    const t = await look(p), tin = t.shown.every(x => x.l >= t.sc.l - 1 && x.r <= t.sc.r + 1 && x.t >= t.sc.t - 1 && x.b <= t.sc.b + 1), tface = t.shown.every(x => x.r <= t.who.l + t.who.w * 0.3 || x.b <= t.who.t);
    assert.deepEqual([t.scroll, t.side, tin, tface], [0, 0, true, true], w + '×' + hh + ' c4-trust ' + JSON.stringify(t));
    await p.close();
  }
  assert.equal(n, 12);
  // under 560 px high, held wide, the tablet's layout stays for now (decided 7 Dec 2026; ME-09's open question)
  const low = await page({ width: 1023, height: 559 }, { reducedMotion: 'reduce' }); await go(low, 'c4-meet'); await nextOpen(low);
  assert.equal((await look(low)).ratio, 1.33, 'the tablet layout under 560 px high'); await low.close();
  check('[ME-09 ME-04 LY-01] 900 × 600, 1023 × 700, 800 × 600, 1023 × 560 (held wide), at the Narrator’s pace: each trait in view as it arrives, at least 8 px from the badge, and still when the subtitle changes its place; at the ends of both screens no scroll, a 2.22 picture, everything on it, nothing over Erica’s face');
  assert.equal(checks(), 1, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('held wide from 560 px high: each screen opens at its final size, the subtitle in its place under the picture from the first frame, never docked; Subtitles off gives the picture that room @ME-09 @AU-01', async ({ browser }) => {
  // at the Narrator's pace, motion on: from the screen's opening, every frame through the first lines (8 Dec 2026: the picture
  // opened wide and shrank when the first line docked the bar and the main area took the bar's room)
  const errors = [], page = pager(browser, errors);
  for (const [w, hh] of [[900, 600], [768, 560]]) {
    const p = await page({ width: w, height: hh }, { reducedMotion: 'no-preference' }, '');
    for (const [from, id] of [[null, 'c4-meet'], ['c4-meet', 'c4-trust']]) {   // c4-meet opened as the Chapters list opens it; c4-trust by the press on Next
      if (from) { await go(p, from); await nextOpen(p); }
      await p.evaluate(() => { window.__f = { widths: [], docked: false, under: 0, n: 0 }; const t0 = performance.now();
        (function f() { const t = document.querySelector('.t-meet'), s = document.querySelector('#main .sf-subtitle:not([hidden])'), foot = document.getElementById('ftr').getBoundingClientRect().top;
          if (t && getComputedStyle(t).opacity > 0) { const v = Math.round(t.getBoundingClientRect().width); if (__f.widths[__f.widths.length - 1] !== v) __f.widths.push(v); __f.n++; }
          if (document.getElementById('main').classList.contains('has-docked')) __f.docked = true;
          if (s && s.textContent.trim() && !s.classList.contains('is-docked')) __f.under = Math.max(__f.under, Math.round(s.getBoundingClientRect().bottom - foot));
          if (s && s.textContent.trim() && !__f.seen) __f.seen = performance.now();   // until the first line has been up a while: the bar docked within a few frames of it
          if (__f.seen && performance.now() - __f.seen > 1000 || performance.now() - t0 > 20000) __f.done = true; else requestAnimationFrame(f); })(); });
      if (from) await p.locator('[data-act="next"]').click(); else await go(p, id);
      await p.waitForFunction(() => __f.done, null, { timeout: 30000 });
      const f = await p.evaluate(() => __f);
      assert.ok(f.seen, w + '×' + hh + ' ' + id + ': no subtitle came');
      assert.ok(f.n >= 2, w + '×' + hh + ' ' + id + ': too few frames looked at (' + f.n + ')');
      assert.deepEqual([f.widths.length, f.docked, f.under <= 0], [1, false, true], w + '×' + hh + ' ' + id + ': ' + JSON.stringify(f));
    }
    // Subtitles off: no bar to keep room for, so the picture is larger, and still no scroll
    const on = await p.evaluate(() => document.querySelector('.t-meet').getBoundingClientRect().width);
    await p.locator('[data-act="subs"]').click(); await p.waitForTimeout(300);
    const off = await p.evaluate(() => ({ w: document.querySelector('.t-meet').getBoundingClientRect().width, scroll: document.documentElement.scrollHeight - innerHeight }));
    assert.ok(off.w > on + 50 && off.scroll === 0, w + '×' + hh + ': Subtitles off ' + JSON.stringify(off) + ' against ' + on);
    await p.locator('[data-act="subs"]').click(); await p.close();
  }
  check('[ME-09 AU-01] 900 × 600 and 768 × 560 held wide, from the opening through the first lines of c4-meet and c4-trust: one width of the scene in every frame, the subtitle never docked and never under the footer; with Subtitles off the picture is larger, with no scroll');
  assert.equal(checks(), 1, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('both registers: the room darkens in the dark one, and the dots, their count, the printed box and "Not yet checked" keep their contrast; the dim is ink at 40 % to 58 % @ME-12 @ME-07', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const p = await page({ width: 1280, height: 720 });
  for (const theme of ['light', 'dark']) {
    await p.evaluate(th => { COURSE.screens.find(s => s.id === 'c4-trust').theme = th === 'dark' ? 'dark' : undefined; }, theme);
    await go(p, 'c4-trust'); await nextOpen(p);
    const c = await p.evaluate(() => {   // a colour as the browser computes it: rgb(…) in 0–255, or color(srgb …) in 0–1 (a color-mix)
      const lum = s => { const k = /^color\(/.test(s) ? 1 : 255, m = s.replace(/^color\(srgb/, '').match(/[\d.]+/g).map(Number).slice(0, 3).map(v => { v /= k; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
      const ratio = (x, y) => (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05), q = s => document.querySelector(s), bg = s => lum(getComputedStyle(q(s)).backgroundColor);
      const cols = s => s.match(/(rgba?|color)\([^)]*\)/g), dim = cols(getComputedStyle(q('.t-meet__dim')).backgroundImage);
      const tok = ['--sf-scene-dim-start', '--sf-scene-dim-end'].map(n => { const e = document.createElement('i'); e.style.color = getComputedStyle(document.body).getPropertyValue(n); document.body.append(e); const c = getComputedStyle(e).color; e.remove(); return c; });
      const note = bg('.t-watch'), slip = bg('.t-slip');
      return { dark: document.body.getAttribute('data-theme'), dimDark: dim.every(x => lum(x) < 0.1), tokens: tok.every(Boolean) && tok.join() === dim.join(),
        dots: ratio(lum(getComputedStyle(q('.t-watch__dots i')).backgroundColor), note), count: ratio(lum(getComputedStyle(q('.t-watch__count')).color), note),
        box: ratio(lum(getComputedStyle(q('.t-slip__row--you .t-slip__box')).borderTopColor), slip), said: ratio(lum(getComputedStyle(q('.t-slip__note')).color), slip) }; });
    if (theme === 'dark') assert.deepEqual([c.dark, c.dimDark, c.tokens], ['dark', true, true], JSON.stringify(c));
    /* the dim is felt (ME-07; 11 Dec 2026: at 26 % to 44 % it read as faint): ink at 40 % to 58 %, in both registers */
    const alpha = await p.evaluate(() => (getComputedStyle(document.querySelector('.t-meet__dim')).backgroundImage.match(/(rgba?|color)\([^)]*\)/g) || []).map(s => { const n = s.match(/[\d.]+/g).map(Number); return n.length > 3 ? n[3] : 1; }));
    assert.deepEqual(alpha, [0.4, 0.58], theme + ' dim stops ' + JSON.stringify(alpha));
    assert.deepEqual([c.dots >= 3, c.count >= 4.5, c.box >= 3, c.said >= 4.5], [true, true, true, true], theme + ' ' + JSON.stringify(c));
  }
  check('[ME-12] both registers: the dots 3 : 1 or more on the note, their count and "Not yet checked" 4.5 : 1, the printed box 3 : 1 on the slip; in the dark one the dim is deep ink, the Style guide\u2019s sf-scene-dim-start and -end, 40 % to 58 % in both');
  await p.close();
  assert.equal(checks(), 1, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('forced colours: the "Earlier approval" tick is seen on its box @ME-06', async ({ browser, browserName }) => {
  test.skip(browserName === 'webkit', 'WebKit has no forced colours mode');
  const errors = [], page = pager(browser, errors);
  const p = await page({ width: 1280, height: 720 }); await p.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  assert.equal(await p.evaluate(() => matchMedia('(forced-colors: active)').matches), true, 'forced colours not emulated');
  await held(p, 'c4-trust'); await line(p, 0); await at(p, 0, 1);
  const c = await p.evaluate(() => {
    const lum = s => { const m = s.match(/[\d.]+/g).map(Number).slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
    const box = document.querySelector('.t-slip__row--done .t-slip__box'), tick = box.querySelector('.sf-icon');
    const on = getComputedStyle(box).backgroundColor, ink = getComputedStyle(tick).stroke === 'none' ? getComputedStyle(tick).color : getComputedStyle(tick.querySelector('*') || tick).stroke;
    const a = lum(on), b = lum(ink);
    return { done: !!box.closest('.is-on'), opacity: getComputedStyle(tick).opacity, on, ink, ratio: +((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2) };
  });
  assert.deepEqual([c.done, c.opacity, c.ratio >= 3], [true, '1', true], JSON.stringify(c));
  check('[ME-06] forced colours: once "Earlier approval" ticks, its tick is drawn 3 : 1 or more on its forced box (it was white on white in Chromium)');
  await p.close();
  assert.equal(checks(), 1, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('the longest allowed words at 1280 × 720, 1024 × 700, and 900 × 600, 768 × 700 and 768 × 560 held wide: the badge and traits, the slip, the lesson and the watch note stay on the picture, clear of the subtitle, nothing cut @ME-09 @LY-21', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  for (const [w, hh] of [[1280, 720], [1024, 700], [900, 600], [768, 700], [768, 560], [1023, 640], [900, 700]]) {
    const p = await page({ width: w, height: hh }, { reducedMotion: 'reduce' });
    await p.evaluate(() => {   // every T17 text at its limit, made of its own words (as LY-21)
      const L = SF.engine.limits, pad = (t, n) => { let s = t; const ws = t.split(' '); let k = 0; while (s.length < n) s += ' ' + ws[k++ % ws.length].toLowerCase(); return s.slice(0, n).trim(); };
      const meet = COURSE.screens.find(s => s.id === 'c4-meet'), trust = COURSE.screens.find(s => s.id === 'c4-trust'), b = meet.badge;
      b.name = pad(b.name, L['name tag']); b.role = pad(b.role, L['name tag role']); b.dept = pad(b.dept, L['name tag role']); b.years = pad(b.years, L['badge years']);
      meet.vo[0].traits.items = meet.vo[0].traits.items.map(t => typeof t === 'string' ? { text: pad(t, L.trait), at: t } : Object.assign({}, t, { text: pad(t.text, L.trait) }));
      trust.slip.rows.forEach(r => { r.text = pad(r.text, L['slip row']); }); trust.watch.label = pad(trust.watch.label, L['watch label']);
      trust.watch.items = trust.watch.items.map(t => Object.assign({}, t, { text: pad(t.text, L['watch point']) })); });
    const fits = async (what) => { const m = await look(p), bar = m.sub;
      const cut = await p.evaluate(() => [...document.querySelectorAll('.t-meet__over *, .t-meet__badge *')].filter(e => e.getClientRects().length && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible').map(e => e.className));
      const off = m.shown.filter(x => x.l < m.sc.l - 1 || x.r > m.sc.r + 1 || x.t < m.sc.t - 1 || x.b > m.sc.b + 1 || (bar && x.b > bar.t + 1 && x.r > bar.l && x.l < bar.r)).map(x => x.cls);
      assert.deepEqual([off, cut, m.scroll, m.side], [[], [], 0, 0], w + '×' + hh + ' ' + what + ' ' + JSON.stringify(m)); };
    await held(p, 'c4-meet'); await line(p, 0); await at(p, 0, 1); await fits('c4-meet, C4-01 at its end');
    await held(p, 'c4-trust'); await line(p, 0); await at(p, 0, 1); await fits('c4-trust, C4-04 at its end');
    await line(p, 1); await at(p, 1, 1); await fits('c4-trust, C4-05 at its end');
    await p.close();
  }
  check('[ME-09 LY-21] 1280 × 720, 1024 × 700, 900 × 600, 768 × 700 and 768 × 560: at their longest, the badge, traits, slip, lesson and watch note lie inside the picture and clear of the subtitle, nothing cut');
  assert.equal(checks(), 1, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('the focus line of the data starts the focus pull: with focus.line 1 the room stays sharp through C4-01 @MO-21 @ME-01', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const p = await page({ width: 1280, height: 720 }, { reducedMotion: 'reduce' });
  await p.evaluate(() => { COURSE.screens.find(s => s.id === 'c4-meet').focus.line = 1; });
  await held(p, 'c4-meet'); await line(p, 0); await at(p, 0, 1);
  const soft = () => p.evaluate(() => getComputedStyle(document.querySelector('.t-meet__soft')).opacity);
  const first = await soft(); await line(p, 1); const second = await soft();
  assert.deepEqual([first, second], ['0', '1']); check('[MO-21] the focus pull starts at the data’s focus line, not always at the first');
  await p.close(); assert.equal(checks(), 1, 'not every named check ran'); assert.deepEqual(errors, []);
});

test('a very short window (844 × 390, 640 × 360): both screens as on a phone, what arrives under the picture, and nothing moves the page while the lines play @ME-09 @LY-14 @LY-17', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  for (const [w, hh] of [[844, 390], [640, 360]]) {
    const p = await page({ width: w, height: hh }, { reducedMotion: 'reduce' });
    await held(p, 'c4-meet'); for (let i = 0; i < 3; i++) { await line(p, i); await at(p, i, 1); }
    const m = await p.evaluate(() => { const sc = document.querySelector('.t-meet .sf-scene').getBoundingClientRect(), tr = document.querySelector('.t-meet__traits').getBoundingClientRect();
      return { w: sc.width, under: tr.top >= sc.bottom - 1, bubble: getComputedStyle(document.querySelector('.t-meet__say .sf-bubble')).display }; });
    assert.deepEqual([w < 768 || m.w <= 561, m.under, m.bubble], [true, true, 'none'], w + ' c4-meet ' + JSON.stringify(m));   // the 560 px cap is from 768 px, as T03's
    await held(p, 'c4-trust'); await line(p, 0); await at(p, 0, 1);
    const t = await p.evaluate(() => { const sc = document.querySelector('.t-meet .sf-scene').getBoundingClientRect(), col = document.querySelector('.t-meet__col').getBoundingClientRect(); return { under: col.top >= sc.bottom - 1 }; });
    assert.deepEqual(t, { under: true }, w + ' c4-trust'); await p.close();
  }
  check('[ME-09 LY-14] 844 × 390 and 640 × 360: the picture at most 560 px wide (from 768 px), the traits and the slip column under it, no bubbles');
  const p = await page({ width: 640, height: 360 }, { reducedMotion: 'reduce' }, '');
  await go(p, 'c4-trust'); let y = 0, n = 0;
  while (await p.evaluate(() => SF.audio.playing)) { y = Math.max(y, await p.evaluate(() => scrollY)); n++; await p.waitForTimeout(300); }
  assert.ok(n > 10, 'the narration did not play: ' + n); assert.equal(y, 0, 'the page was moved while the lines played');
  check('[ME-09 LY-17] 640 × 360, at the Narrator’s pace: nothing moves the page while c4-trust’s lines play'); await p.close();
  assert.equal(checks(), 2, 'not every named check ran'); assert.deepEqual(errors, []);
});
