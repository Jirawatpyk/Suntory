// T08 Fraud triangle, Chapter 2's two screens (rules CB-01 to CB-14; board "Chapter 2 (redesign)", approved 5 Dec 2026). It replaces
// tests/concept.spec.cjs with the screens it tested. The narration is held: the test takes the hooks (onLine, onProgress, onEnd) and calls
// them, so each moment can be looked at. The motion of the pictures (MO-20) is in tests/motion.spec.cjs; these run with reduced motion
// (the config's default), so every state is read as built.
'use strict';
const { test } = require('@playwright/test');
const assert = require('assert');
const path = require('path');
const fs = require('fs');
const { courseUrl, newPage } = require('./helpers.cjs');

test.describe.configure({ timeout: 240000 });
const base = courseUrl();
const script = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'vo-script-v1.2.json'), 'utf8')).lines.map(l => [l.id, l.text]));
const FORM = 'c2-triangle', ASK = 'c2-ask';
const WHY_NOT = { p: 'Pressure is in people’s lives, where no process can reach.', r: 'Rationalisation happens in someone’s head: a process cannot change it.' };
const BRIDGE = 'Opportunity is the side of the triangle the company controls.';
const FACT = 'In more than half of cases, internal controls were lacking or overridden.';
const check = n => test.info().annotations.push({ type: 'check', description: n });
const checks = () => test.info().annotations.filter(a => a.type === 'check').length;

/* a page of its own, errors kept, past the start gate */
const pager = (browser, errors) => async (vp, opts) => { const p = await newPage(browser, Object.assign({ viewport: vp }, opts || {}));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(String(e)));
  await p.goto(base); await p.click('#gate-go'); return p; };
/* open a screen for the first time with the narration held: the hooks are kept in __n and called by step() */
const held = (p, id) => p.evaluate((id) => { const A = __course.audio; if (!A.__play) A.__play = A.play; A.play = function (lines, o) { window.__n = { lines, o }; };
  delete __course.state.data.a[id]; const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = i; __course.engine.go(i); return __n.lines.map(l => l.id).join(); }, id);
const hold = p => p.evaluate(() => { const A = __course.audio; A.play = function (lines, o) { window.__n = { lines, o }; }; });   // the next lines are held too
const step = (p, i, f) => p.evaluate(([i, f]) => { if (f === undefined) __n.o.onLine(__n.lines[i], i); else __n.o.onProgress(__n.lines[i], i, f); }, [i, f]);
const end = (p) => p.evaluate(() => { __course.audio.play = __course.audio.__play; const cb = __n.o.onEnd; __n.o.onEnd = null; cb(); });
const go = (p, id) => p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
const idle = p => p.waitForFunction(() => !__course.audio.playing);
const nextOpen = p => p.evaluate(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
const status = p => p.textContent('#ftr-status');
const muted = (p) => p.evaluate(() => { const d = document.createElement('i'); d.style.color = 'var(--sf-fg-muted)'; document.body.appendChild(d); const c = getComputedStyle(d).color; d.remove(); return c; });
/* what the build screen shows: the sides drawn (on, x = taken away), the side named in the column, the picture shown, the key words and quotes shown */
const see = (p) => p.evaluate(() => { const q = s => [...document.querySelectorAll(s)], vis = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 2 && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0; };
  return { hero: document.querySelector('.t-tri').classList.contains('is-hero'), all: document.querySelector('.t-tri').classList.contains('is-all'),
    sides: q('.t-tri__bar').map(b => b.classList.contains('is-out') ? 'x' : b.classList.contains('is-on') ? 'on' : '-').join(),
    tags: q('.t-tri__tag').map(t => vis(t) ? t.innerText.replace(/\s+/g, '') : '-').join(),
    idea: q('.t-tri__idea').filter(vis).map(i => i.querySelector('.t-tri__name').textContent).join(),
    pic: q('.t-tri__slide').map(s => s.classList.contains('is-on') ? s.getAttribute('data-side') : '').join(''),
    chips: q('.t-tri__idea.is-on .t-tri__chip').filter(vis).map(c => c.textContent).join('|'),
    quotes: q('.t-tri__slide.is-on .t-spot__quote').filter(vis).map(c => c.textContent).join('|') }; });

test('the build (c2-triangle): the empty triangle, each side with its picture and words on their cues, the side taken away, Replay, screen readers @CB-01 @CB-02 @CB-03 @CB-11 @CB-14 @AU-10 @SH-04', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const p = await page({ width: 1280, height: 720 });
  // ---------- the data ----------
  const data = await p.evaluate(() => { const f = COURSE.screens.find(s => s.id === 'c2-triangle'), a = COURSE.screens.find(s => s.id === 'c2-ask'), s = f.sides;
    return { order: COURSE.built[2].map(x => x.id + ':' + x.template + ':' + x.part).join(), keys: s.map(x => x.key).join(''), names: s.map(x => x.name).join(), answer: a.answer, away: f.all.takeAway, source: f.source + '|' + a.source,
      lines: [f.open].concat(s.map(x => x.vo), [f.all.vo, a.ask, a.right, a.wrong, a.why]).map(l => l.id).join(), same: a.sides === s, pics: new Set(s.flatMap(x => [x.spot.far, x.spot.near, x.spot.glow])).size, far: s[1].spot.far,
      words: s.every(x => x.words.split(' · ').every(w => SF.words.has(w, x.vo.text))) }; });
  assert.deepEqual(data, { order: 'c2-triangle:triangle:form,c2-ask:triangle:ask', keys: 'por', names: 'Pressure,Opportunity,Rationalisation', answer: 'o', away: 'p', source: 'Based on Donald R. Cressey (1953)|Based on Donald R. Cressey (1953)',
    lines: 'C2-01,C2-02,C2-03,C2-04,C2-05,C2-06,C2-07,C2-08,C2-09', same: true, pics: 9, far: 'media/img/ft2-o2-far.webp', words: true });
  assert.notEqual(data.away, data.answer, 'the side taken away gives the answer away');
  assert.equal(Object.values(script).some(t => t.includes(BRIDGE) || t.includes(FACT) || Object.values(WHY_NOT).some(w => t.includes(w))), false, 'an on-screen-only line is in a recorded line');
  check('[CB-02 CB-03 AU-10] Chapter 2 data: two screens of the triangle template, the build (form) and the question (ask), sharing the three sides in the order Pressure, Opportunity, Rationalisation, each with its own far, near and glow layers (Opportunity\'s far is the picture with the keys gone) and key words from its line; lines C2-01 to C2-09; the answer is Opportunity and the side taken away is Pressure; the why-not lines, the figure and the bridge are in no recorded line');

  // ---------- C2-01: the empty triangle ----------
  assert.equal(await held(p, FORM), 'C2-01,C2-02,C2-03,C2-04,C2-05');
  const start = await p.evaluate(() => { const r = document.querySelector('.t-tri'), fig = document.querySelector('.t-tri__fig').getBoundingClientRect(), st = document.querySelector('.t-tri__stage').getBoundingClientRect();
    return { h1: document.querySelector('#main h1').textContent, focus: document.activeElement.tagName, word: document.querySelector('.t-tri__word').textContent, src: document.querySelector('.t-tri__src').textContent,
      over: fig.left >= st.left && fig.right <= st.right && fig.top >= st.top && fig.bottom <= st.bottom && fig.width > st.width * 0.4, faint: getComputedStyle(document.querySelector('.t-tri__trip')).opacity,
      labels: [...document.querySelectorAll('.t-tri__plabel')].every(l => getComputedStyle(l).visibility === 'hidden'), buttons: [...document.querySelectorAll('#main button, #main a, #main [tabindex]:not([tabindex="-1"])')].length }; });
  assert.deepEqual(start, { h1: 'The fraud triangle', focus: 'H1', word: 'Fraud', src: 'Based on Donald R. Cressey (1953)', over: true, faint: '0.38', labels: true, buttons: 0 });
  assert.deepEqual(await see(p), { hero: true, all: false, sides: '-,-,-', tags: '-,-,-', idea: '', pic: '', chips: '', quotes: '' });
  assert.equal(await status(p), 'Listen, then continue.'); assert.equal(await nextOpen(p), false);
  await p.keyboard.press('Tab'); assert.equal(await p.evaluate(() => !!document.activeElement.closest('#main')), false);
  await step(p, 0); assert.equal((await see(p)).hero, true);
  check('[CB-01 SH-04] c2-triangle opens with the empty triangle ("Fraud") large over the picture stage, the three pictures faint under it with no labels, and the source line; no side, name or word is shown, nothing in it can be pressed or reached with Tab, Next is locked with "Listen, then continue."');

  // ---------- C2-02 to C2-04: each side ----------
  const cues = await p.evaluate(() => COURSE.screens.find(s => s.id === 'c2-triangle').sides.map(s => s.words.split(' · ').map(w => SF.words.startOf(w, s.vo.text))));
  await step(p, 1);
  assert.deepEqual(await see(p), { hero: false, all: false, sides: 'on,-,-', tags: '1Pressure,-,-', idea: '1Pressure', pic: 'p', chips: '', quotes: '' });
  await step(p, 1, cues[0][0]); assert.equal((await see(p)).chips, 'A debt');
  await step(p, 1, cues[0][2]); assert.equal((await see(p)).chips, 'A debt|A target|A family emergency');
  assert.equal(await p.evaluate(() => document.querySelector('.t-tri__idea.is-on .t-tri__lead').textContent), 'Something the person feels they can’t share');
  await step(p, 2); assert.deepEqual(await see(p), { hero: false, all: false, sides: 'on,on,-', tags: '1,2Opportunity,-', idea: '2Opportunity', pic: 'o', chips: '', quotes: '' });
  await step(p, 2, cues[1][1]); assert.equal((await see(p)).chips, 'A gap in a process|A check nobody does');
  await step(p, 3); await step(p, 3, cues[2][0] - 0.01);
  assert.deepEqual(await see(p), { hero: false, all: false, sides: 'on,on,on', tags: '1,2,3Rationalisation', idea: '3Rationalisation', pic: 'r', chips: '', quotes: '' });
  await step(p, 3, cues[2][1]); assert.equal((await see(p)).quotes, '“I’ll pay it back.”|“Everyone does it.”');
  await step(p, 3, 1); assert.equal((await see(p)).quotes, '“I’ll pay it back.”|“Everyone does it.”|“I deserve this.”');
  assert.deepEqual(await p.evaluate(() => { const say = document.querySelector('.t-tri__slide.is-on .t-spot__say').getBoundingClientRect(), near = document.querySelector('.t-tri__slide.is-on .t-spot__near').getBoundingClientRect();
    return [say.width > 0 && say.left >= near.left && say.right <= near.right, getComputedStyle(document.querySelector('.t-tri__chips--inside')).display]; }), [true, 'none']);
  assert.equal(await p.evaluate(() => [...document.querySelectorAll('.t-tri__slide img')].every(i => i.complete && i.naturalWidth === 1728)), true, 'a picture layer did not load');
  check('[CB-02] C2-02, C2-03 and C2-04 each bring their side and its numbered name, its picture and, in the column, only that side\'s number, name and lead line, in the order Pressure, Opportunity, Rationalisation; the triangle leaves the stage as C2-02 starts; each key word arrives as it is spoken; Rationalisation\'s quotes are written on the bubble in its picture as they are spoken, and not as chips; every layer loads');

  // ---------- C2-05: all three, then one taken away ----------
  const from = await p.evaluate(() => { const s = COURSE.screens.find(x => x.id === 'c2-triangle'); return SF.words.startOf(s.all.from, s.all.vo.text); });
  await step(p, 4);
  const all = await p.evaluate(() => ({ trip: [...document.querySelectorAll('.t-tri__trip .t-tri__panel')].map(x => x.querySelector('.t-tri__plabel').textContent).join(), shown: getComputedStyle(document.querySelector('.t-tri__trip')).opacity,
    recap: [...document.querySelectorAll('.t-tri__recap li')].map(l => l.querySelector('b').textContent + ':' + !!l.querySelector('.t-spot') + ':' + l.querySelector('.t-tri__rlead').textContent.length).join() }));
  assert.deepEqual(all, { trip: '1Pressure,2Opportunity,3Rationalisation', shown: '1', recap: 'Pressure:true:43,Opportunity:true:37,Rationalisation:true:32' });
  assert.deepEqual(await see(p), { hero: false, all: true, sides: 'on,on,on', tags: '1,2,3', idea: '', pic: '', chips: '', quotes: '' });
  await step(p, 4, from - 0.02); assert.equal((await see(p)).sides, 'on,on,on');
  await step(p, 4, from);
  const grey = await muted(p);
  const gone = () => p.evaluate(() => { const r = document.querySelector('.t-tri'), pp = document.querySelector('.t-tri__trip .t-tri__panel[data-side="p"]'), w = document.querySelector('.t-tri__word');
    return { gone: r.classList.contains('is-gone'), panel: getComputedStyle(pp).opacity + ' ' + getComputedStyle(pp.querySelector('.t-spot')).filter + ' ' + getComputedStyle(pp.querySelector('.t-tri__plabel')).textDecorationLine,
      dots: getComputedStyle(document.querySelector('.t-tri__dots--p')).opacity, tag: document.querySelector('.t-tri__tag--p').classList.contains('is-out'), recap: [...document.querySelectorAll('.t-tri__recap li')].map(l => l.classList.contains('is-out') ? 'x' : '-').join(''),
      fill: getComputedStyle(document.querySelector('.t-tri__fill')).opacity, word: getComputedStyle(w).color }; });
  assert.deepEqual(await gone(), { gone: true, panel: '0.32 grayscale(1) line-through', dots: '1', tag: true, recap: 'x--', fill: '0.35', word: grey });
  assert.equal((await see(p)).sides, 'x,on,on');
  await p.evaluate(() => { window.__said = []; const say = SF.chrome.announce; SF.chrome.announce = function (t) { if (t) __said.push(t); return say.apply(this, arguments); }; });
  await end(p);
  assert.deepEqual(await gone(), { gone: true, panel: '0.32 grayscale(1) line-through', dots: '1', tag: true, recap: 'x--', fill: '0.35', word: grey });
  assert.deepEqual([await nextOpen(p), await p.evaluate(() => __said.join('|'))], [true, 'You can continue.']);
  check('[CB-03 CB-01] with C2-05 the three pictures stand side by side with their numbers and names and the column lists the three sides with their pictures, names and lead lines; from "Take one side away" Pressure\'s picture fades, greys and its name is struck through, its side is dotted, its line in the list is struck through, the fill fades and "Fraud" turns grey, and it stays so when the line ends; Next opens when C2-05 ends and it is announced');

  // ---------- screen readers ----------
  assert.deepEqual(await p.evaluate(() => { const s = COURSE.screens.find(x => x.id === 'c2-triangle'), t = document.querySelector('.t-tri div.sf-visually-hidden');
    return { lines: [...t.querySelectorAll('p')].map(x => x.textContent).join('|') === [s.open].concat(s.sides.map(x => x.vo), [s.all.vo]).map((l, i) => 'Narrator: ' + l.text + (i === 2 ? '|Opportunity: ' + s.sides[1].lead : '')).join('|'),
      hidden: ['.t-tri__stage', '.t-tri__fig', '.t-tri__ideas'].map(q => document.querySelector(q).getAttribute('aria-hidden')).join(), subs: document.querySelector('.t-tri').getAttribute('data-subtitles'),
      alt: [...document.querySelectorAll('#main img')].every(x => x.getAttribute('alt') === ''), h1: document.querySelectorAll('#main h1').length }; }),
    { lines: true, hidden: 'true,true,true', subs: 'mirror', alt: true, h1: 1 });
  check('[CB-11] c2-triangle: the five lines of the build are listed as text for a screen reader from the start, with Opportunity\'s lead line after its line (the one lead not said in its line); the picture stage, the triangle and the side\'s words are hidden from it, the subtitle only mirrors the lines, every picture has an empty alt; one main heading');

  // ---------- a later visit ----------
  assert.deepEqual(await p.evaluate(() => { __course.audio.play = __course.audio.__play; const i = COURSE.screens.findIndex(s => s.id === 'c2-triangle'); __course.state.data.m = i + 1; __course.engine.go(i); return [!document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), __course.audio.playing]; }), [true, true]);
  check('[CB-01] on a later visit Next is open at once and the build plays again with its lines');

  // ---------- Replay: the build again from the empty triangle (the course's own narration, fast) ----------
  await idle(p);
  assert.deepEqual(await p.evaluate(() => { document.querySelector('[data-act="replay"]').click(); const r = document.querySelector('.t-tri');   // replay() calls the first line's hook at once: read it before the fast clock moves on
    return [r.classList.contains('is-hero'), r.classList.contains('is-gone'), [...document.querySelectorAll('.t-tri__bar')].filter(b => b.classList.contains('is-on')).length, __course.audio.playing]; }), [true, false, 0, true]);
  await idle(p); assert.equal((await see(p)).sides, 'x,on,on');
  check('[CB-14] Replay on c2-triangle starts the build again from the empty triangle, and builds it to its end');

  assert.equal(checks(), 7, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('the question (c2-ask): heard first, then open; pointing shows a side taken away; a wrong and a right answer, the payoff, returns, keyboard @CB-04 @CB-05 @CB-06 @CB-07 @CB-08 @CB-09 @CB-10 @CB-11 @CB-13 @CB-14 @AU-01 @AU-05 @AU-07 @CT-02 @SH-04', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const p = await page({ width: 1280, height: 720 });
  // ---------- C2-06 is heard ----------
  assert.equal(await held(p, ASK), 'C2-06');
  const hear = await p.evaluate(() => { const g = document.querySelector('.t-tri__opts'), bs = [...g.querySelectorAll('.t-tri__opt')]; bs[0].click();
    return { h1: document.querySelector('#main h1').textContent, focus: document.activeElement.tagName, q: document.getElementById('tri-q').textContent, group: g.getAttribute('role') + ' ' + g.getAttribute('aria-labelledby'),
      names: bs.map(b => b.querySelector('.t-tri__plabel').textContent).join(), off: bs.map(b => b.getAttribute('aria-disabled') + ':' + b.getAttribute('aria-describedby')).join(), saved: __course.state.data.a['c2-ask'] || '',
      sides: [...document.querySelectorAll('.t-tri__bar')].map(b => b.classList.contains('is-on')).join(), radio: getComputedStyle(bs[0].querySelector('.t-tri__radio')).display, bar: (() => { SF.chrome.subtitle(__n.lines[0]); const s = document.querySelector('.sf-subtitle'); return !s || s.hidden; })() }; });
  assert.deepEqual(hear, { h1: 'Which part of the triangle?', focus: 'H1', q: script['C2-06'], group: 'group tri-q', names: '1Pressure,2Opportunity,3Rationalisation', off: 'true:ftr-status,true:ftr-status,true:ftr-status', saved: '', sides: 'true,true,true', radio: 'none', bar: true });
  assert.equal(await status(p), 'Listen, then answer.'); assert.equal(await nextOpen(p), false);
  check('[CB-04] c2-ask opens with the three pictures as the answers (the same order, numbers and names), the whole triangle and the question card whose heading is C2-06\'s words, so no subtitle bar repeats the line; while C2-06 is spoken the answers say they are unavailable and why (the footer\'s words) and a press does nothing; Next is locked with "Listen, then answer."');

  // ---------- the question has been asked ----------
  // focus already resting on an answer while C2-06 is spoken shows nothing yet; its side is taken away as soon as the answers open
  // the pointer rests over an answer (Opportunity): the keyboard focus wins over it. It is moved there on purpose, not left from the start
  // gate's click: WebKit tells the page what lies under a pointer that has not moved only on its own later timer, which on a loaded runner
  // came after the answers had opened and lit Opportunity (CI, 6 Dec 2026)
  const ob = await p.locator('.t-tri__opt[data-side="o"]').boundingBox(); await p.mouse.move(ob.x + ob.width / 2, ob.y + ob.height / 2);
  await p.focus('.t-tri__opt[data-side="o"]'); await p.keyboard.press('Tab');   // keyboard focus (:focus-visible) on Rationalisation
  assert.deepEqual(await p.evaluate(() => [document.activeElement.getAttribute('data-side'), document.querySelector('.t-tri').getAttribute('data-hot')]), ['r', '']);
  await p.evaluate(() => { window.__said = []; const say = SF.chrome.announce; SF.chrome.announce = function (t) { if (t) __said.push(t); return say.apply(this, arguments); }; window.__f = document.activeElement; });
  await end(p);
  assert.equal(await p.evaluate(() => document.querySelector('.t-tri').getAttribute('data-hot')), 'r');
  check('[CB-05] keyboard focus resting on an answer when the answers open shows its side taken away at once, not only once it moves');
  assert.deepEqual(await p.evaluate(() => { const bs = [...document.querySelectorAll('.t-tri__opt')], sub = document.querySelector('.sf-subtitle');
    return { open: bs.every(b => !b.disabled && !b.hasAttribute('aria-disabled') && !b.hasAttribute('aria-describedby')), radio: getComputedStyle(bs[0].querySelector('.t-tri__radio')).display, focus: document.activeElement === __f, sub: !sub || sub.hidden, saved: __course.state.data.a['c2-ask'], said: __said.join('|') }; }),
    { open: true, radio: 'block', focus: true, sub: true, saved: 'i', said: 'Choose a part of the triangle.' });
  assert.equal(await status(p), 'Choose a part of the triangle.'); assert.equal(await nextOpen(p), false);
  /* Replay here is checked with the narration really played (the test "the question (c2-ask) with its narration played"): held lines never reach SF.audio, so its Replay would be off for that reason alone */
  check('[CB-05 SH-04] when C2-06 ends the answers open with their round marks; focus stays where it was, the subtitle is cleared, Next is locked with "Choose a part of the triangle.", and it is announced');
  // pointing at an answer, or focusing it, shows its side taken away; it chooses nothing
  const hot = (how, side) => p.evaluate(([how, side]) => { const b = document.querySelector('.t-tri__opt[data-side="' + side + '"]');
    if (how === 'point') b.dispatchEvent(new PointerEvent('pointerover', { bubbles: true })); else b.focus();
    const r = document.querySelector('.t-tri'); return [r.getAttribute('data-hot'), getComputedStyle(document.querySelector('.t-tri__dots--' + side)).opacity, getComputedStyle(document.querySelector('.t-tri__bar--' + side)).opacity, getComputedStyle(document.querySelector('.t-tri__fill')).opacity, getComputedStyle(document.querySelector('.t-tri__tag--' + side)).backgroundColor === getComputedStyle(document.querySelector('.t-tri__bar--p')).stroke, __course.state.data.a['c2-ask']].join(); }, [how, side]);
  assert.equal(await hot('point', 'r'), 'r,1,0.12,0.35,true,i');
  assert.equal(await p.evaluate(() => { document.querySelector('.t-tri__opts').dispatchEvent(new PointerEvent('pointerleave')); return document.querySelector('.t-tri').getAttribute('data-hot'); }), '');
  assert.equal(await hot('focus', 'o'), 'o,1,0.12,0.35,true,i');
  await p.evaluate(() => document.activeElement.blur());
  check('[CB-05] pointing at an answer, or focusing it, shows its side taken away on the triangle (dotted, the fill fading, its name dark) and chooses nothing; it goes when the pointer or focus leaves');

  // coming back before answering
  assert.equal(await p.evaluate(() => { __course.engine.go(__course.engine.current); return [__course.audio.playing, document.activeElement.tagName, document.getElementById('ftr-status').textContent, [...document.querySelectorAll('.t-tri__opt')].every(b => !b.hasAttribute('aria-disabled'))].join(); }), 'false,H1,Choose a part of the triangle.,true');
  let bad = 0;
  for (const v of ['x', 7, { p: 1 }, null]) { bad++; assert.equal(await p.evaluate((v) => { __course.state.data.a['c2-ask'] = v; __course.engine.go(__course.engine.current); const r = [!!document.querySelector('.sf-feedback'), document.querySelector('.t-tri__opt').getAttribute('aria-disabled'), __course.audio.playing, document.getElementById('ftr-status').textContent].join(); __course.audio.stop(); return r; }, v), 'false,true,true,Listen, then answer.'); }
  assert.equal(bad, 4);
  check('[CB-09] the question is heard once: coming back before answering shows the open answers and replays nothing; saved data that is not an answer counts as no answer');

  // ---------- a wrong answer, the feedback held ----------
  await held(p, ASK); await end(p); await hold(p);
  await p.evaluate(() => { __said.length = 0; window.__lms = { n: __course.scorm.log.length, s: JSON.stringify(__course.state.data.s) }; });
  await p.evaluate(() => { document.querySelector('.t-tri__opt[data-side="r"]').click(); document.querySelector('.t-tri__opt[data-side="o"]').click(); });   // the second press must not change the answer
  const marks = () => p.evaluate(() => ({ btns: [...document.querySelectorAll('.t-tri__opt')].map(b => [b.querySelector('.t-tri__plabel').textContent, b.disabled, b.getAttribute('data-state') || '', b.querySelectorAll('.sf-mark svg').length, (b.querySelector('.t-tri__you') || {}).textContent || ''].join('|')),
    tags: [...document.querySelectorAll('.t-tri__tag')].map(t => (t.getAttribute('data-state') || '') + ':' + t.querySelectorAll('.sf-mark svg').length).join() }));
  assert.deepEqual(await marks(), { btns: ['1Pressure|true||0|', '2Opportunity|true||0|', 'Rationalisation, your answer, not correct|true|incorrect|1|Your answer'], tags: ':0,:0,incorrect:1' });
  assert.deepEqual(await p.evaluate(() => [__course.state.data.a['c2-ask'], document.querySelector('.t-tri__you').getAttribute('aria-hidden'), document.activeElement.getAttribute('data-act'), document.getElementById('ftr-status').textContent, __n.lines.map(l => l.id).join()]), ['r', 'true', 'next', 'Listen to the feedback, then continue.', 'C2-08,C2-09']);
  const said = [script['C2-08'], script['C2-09'], WHY_NOT.r, FACT + ' Source: ACFE, Occupational Fraud 2026: A Report to the Nations.', BRIDGE].join(' ') +
    '|' + await p.evaluate(() => SF.readable(document.querySelector('.t-tri__opt[data-side="r"]'))) + '.';   // then what the press did (its chips and "Rationalisation, your answer, not correct"), which the live region says first (SH-45)
  const fb = await p.evaluate(() => { const f = document.querySelector('.sf-feedback'), sub = document.querySelector('.sf-subtitle'), w = document.querySelector('.t-tri__whynot'), b = document.querySelector('.t-tri__bridge');
    return { head: f.querySelector('.sf-feedback__head').textContent.trim(), body: f.querySelector('.sf-feedback__body').textContent, fact: f.querySelector('.sf-feedback__fact').textContent.replace(/ /g, ' '), cite: f.querySelector('cite').textContent, cls: f.className, said: __said.join('|'), sub: !sub || sub.hidden, early: [w.hidden, b.hidden] }; });
  assert.deepEqual(fb, { head: script['C2-08'], body: script['C2-09'], fact: FACT + ' Source: ACFE, Occupational Fraud 2026: A Report to the Nations', cite: 'Occupational Fraud 2026: A Report to the Nations', cls: 'sf-feedback sf-feedback--incorrect', said, sub: true, early: [true, true] });
  check('[CB-06 CB-07 AU-01] one press answers and cannot be changed; it is saved at once; the choice is marked with a cross on its picture and its side\'s name, hidden words and a "Your answer" badge hidden from screen readers; Opportunity is not marked yet; the feedback opens with "Not quite." (C2-08) and C2-09, word for word, and the ACFE figure with its source in italics, all announced once with the why-not line and the bridge; no subtitle; focus moves to Next');
  await step(p, 0); assert.equal((await marks()).tags, ':0,:0,incorrect:1');
  await step(p, 1);
  assert.deepEqual(await marks(), { btns: ['1Pressure|true||0|', 'Opportunity, correct answer|true|correct|1|', 'Rationalisation, your answer, not correct|true|incorrect|1|Your answer'], tags: ':0,correct:1,incorrect:1' });
  check('[CB-06] after a wrong choice Opportunity is marked as the answer (a tick, "correct answer") on its picture and its side\'s name when the Narrator starts C2-09');
  const at = await p.evaluate(() => { const s = COURSE.screens.find(x => x.id === 'c2-ask'); return SF.words.startOf(s.payoff.from, s.why.text); });
  assert.ok(at > 0.3 && at < 0.8, 'payoff.from at ' + at);
  const pay = () => p.evaluate(() => { const s = document.querySelector('.t-tri__opt[data-side="o"] .t-spot'); return { key: s.classList.contains('is-take') ? 'take' : s.classList.contains('is-gone') ? 'gone' : '', lift: getComputedStyle(s.querySelector('.t-spot__lift')).opacity,
    far: s.querySelector('.t-spot__far').getAttribute('src').split('?')[0], side: document.querySelector('.t-tri__bar--o').classList.contains('is-out') + ' ' + getComputedStyle(document.querySelector('.t-tri__dots--o')).opacity, paid: document.querySelector('.t-tri').classList.contains('is-paid') }; });
  await step(p, 1, at - 0.05); assert.deepEqual(await pay(), { key: '', lift: '1', far: 'media/img/ft2-o2-far.webp', side: 'false 0', paid: false });
  await step(p, 1, at); assert.deepEqual(await pay(), { key: 'take', lift: '0', far: 'media/img/ft2-o2-far.webp', side: 'true 1', paid: true });
  assert.deepEqual(await p.evaluate(() => [document.querySelector('.t-tri__whynot').hidden, document.querySelector('.t-tri__bridge').hidden]), [true, true]);
  await end(p);
  const after = () => p.evaluate(() => { const w = document.querySelector('.t-tri__whynot'), b = document.querySelector('.t-tri__bridge'), fig = document.querySelector('.t-tri__figcell').getBoundingClientRect(), br = b.getBoundingClientRect();
    return { whyNot: w && !w.hidden ? w.textContent : '', bridge: !b.hidden ? b.textContent : '', beside: br.left >= fig.right - 1 && br.top < fig.bottom && br.bottom > fig.top, scroll: document.documentElement.scrollHeight - innerHeight }; });
  assert.deepEqual(await after(), { whyNot: WHY_NOT.r, bridge: BRIDGE, beside: true, scroll: 0 });
  assert.deepEqual([await nextOpen(p), await p.evaluate(() => { const i = __course.engine.current; return __course.state.data.m === i + 1; })], [true, true]);
  check('[CB-10 CB-08] from "we can design our processes" the open drawer with the keys is taken out of the Opportunity picture, leaving the picture with the keys gone, and the Opportunity side is dotted, not before; when the feedback ends the why-not line of the choice is under the body and the bridge stands beside the small triangle; Next opens when C2-09 ends');
  assert.deepEqual(await p.evaluate(() => ({ score: JSON.stringify(__course.state.data.s) === __lms.s, sent: __course.scorm.log.slice(__lms.n).filter(l => /SetValue\("cmi\.(core\.)?(score|interactions|objectives|success_status|completion_status|lesson_status)/.test(String(l))).length, any: __course.scorm.log.length > __lms.n })), { score: true, sent: 0, any: true });
  check('[CB-06] the answer is not scored and nothing about it goes to the LMS');
  // ---------- later visits ----------
  assert.deepEqual(await p.evaluate(() => { __course.engine.go(__course.engine.current); return [!document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), [...document.querySelectorAll('.t-tri__opt')].map(x => x.getAttribute('data-state') || '-').join(), document.activeElement.tagName, __course.audio.playing]; }), [true, '-,correct,incorrect', 'H1', true]);
  assert.deepEqual(await pay(), { key: 'gone', lift: '0', far: 'media/img/ft2-o2-far.webp', side: 'true 1', paid: true });
  assert.deepEqual(await after(), { whyNot: WHY_NOT.r, bridge: BRIDGE, beside: true, scroll: 0 });
  await idle(p);
  check('[CB-08 CB-10] on a later visit the answer is marked, the key thing is gone, the why-not line and the bridge are there at once, Next is open at once and the feedback plays again');
  // Replay after the answer: the feedback again, no subtitle, nothing undone
  // the feedback, played by the course itself on the later visit above: pressed and read in one step (in the fast mode it is over in moments)
  assert.deepEqual(await p.evaluate(() => { document.querySelector('[data-act="replay"]').click(); const sub = document.querySelector('.sf-subtitle'); return [__course.audio.playing, !sub || sub.hidden, document.querySelector('.t-tri__opt[data-side="r"]').getAttribute('data-state'), document.querySelector('.t-tri').classList.contains('is-paid'), !document.querySelector('.t-tri__bridge').hidden]; }), [true, true, 'incorrect', true, true]);
  await idle(p);
  check('[CB-14 CB-07 AU-05] Replay after the answer plays the feedback again with no subtitle bar and undoes nothing');

  assert.deepEqual(await p.evaluate(() => { const i = __course.engine.current; __course.state.data.m = i; __course.engine.go(i); return [!document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), document.getElementById('ftr-status').textContent, __course.audio.playing, document.querySelector('.t-tri__bridge').hidden]; }), [false, 'Listen to the feedback, then continue.', true, true]);
  await idle(p); assert.equal(await nextOpen(p), true); assert.equal((await after()).bridge, BRIDGE);
  check('[CB-08] an answer saved before the feedback ended waits for the feedback again');

  // ---------- the right answer, from the keyboard ----------
  await held(p, ASK); await end(p);
  await p.keyboard.press('Tab'); assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-side')), 'p');
  await p.keyboard.press('Tab'); assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-side')), 'o');
  assert.equal(await p.evaluate(() => { const c = getComputedStyle(document.activeElement); return c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0; }), true);
  await p.keyboard.press('Space');
  assert.deepEqual(await p.evaluate(() => { const f = document.querySelector('.sf-feedback'); return { btns: [...document.querySelectorAll('.t-tri__opt')].map(x => [x.querySelector('.t-tri__plabel').textContent, x.getAttribute('data-state') || ''].join('|')), tags: [...document.querySelectorAll('.t-tri__tag')].map(t => t.getAttribute('data-state') || '').join(), head: f.querySelector('.sf-feedback__head').textContent.trim(), cls: f.className, focus: document.activeElement.getAttribute('data-act'), whyNot: !!document.querySelector('.t-tri__whynot') }; }),
    { btns: ['1Pressure|', 'Opportunity, your answer, correct answer|correct', '3Rationalisation|'], tags: ',correct,', head: script['C2-07'], cls: 'sf-feedback sf-feedback--correct', focus: 'next', whyNot: false });
  await idle(p); assert.equal(await nextOpen(p), true);
  assert.deepEqual(await after(), { whyNot: '', bridge: BRIDGE, beside: true, scroll: 0 });
  await held(p, ASK); await end(p);
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(() => [__course.state.data.a['c2-ask'], document.querySelector('.sf-feedback__head').textContent.trim()].join()), 'p,' + script['C2-08']);
  await idle(p); assert.equal((await after()).whyNot, WHY_NOT.p);
  check('[CB-13 CB-06 CB-07 CT-02] the question can be answered from the keyboard: Tab reaches the answers in order with a focus mark; Space and Enter both answer; Opportunity chosen is marked correct with "That’s right." (C2-07), no why-not line, focus on Next, then the bridge; Pressure chosen gets its own why-not line');

  // ---------- screen readers ----------
  /* what a screen reader reads of each answer: its text, leaving out what is hidden from it (aria-hidden) and what is not drawn (display: none, as the bubble's quotes in an answer) */
  assert.deepEqual(await p.evaluate(() => { const said = b => { const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), out = []; let n; while ((n = w.nextNode())) { const e = n.parentElement; if (!e.closest('[aria-hidden="true"]') && e.getClientRects().length) out.push(n.textContent); } return out.join('').replace(/\s+/g, ' ').trim(); };
    return { fig: document.querySelector('.t-tri__fig').getAttribute('aria-hidden'), alt: [...document.querySelectorAll('#main img')].every(x => x.getAttribute('alt') === ''), h1: document.querySelectorAll('#main h1').length,
      names: [...document.querySelectorAll('.t-tri__opt')].map(said).join('|') }; }),
    { fig: 'true', alt: true, h1: 1, names: 'Pressure, your answer, not correct|Opportunity, correct answer|Rationalisation' });
  check('[CB-11] c2-ask: the answers are buttons read by their names and marks; the pictures (empty alt) and the triangle are hidden from screen readers; one main heading');

  assert.equal(checks(), 14, 'not every named check ran');
  assert.deepEqual(errors, []);
});

/* where each side's key thing lies on the screen, against the picture it is drawn in: inside it (all), or at least its middle (mid) */
const keys = (p) => p.evaluate(() => { const S = Object.fromEntries(COURSE.screens.find(s => s.id === 'c2-triangle').sides.map(s => [s.key, s.spot.box])), out = [];
  document.querySelectorAll('.t-spot:not(.t-spot--thumb)').forEach(s => { const r = s.getBoundingClientRect(), c = getComputedStyle(s); if (r.width < 2 || c.visibility === 'hidden' || +getComputedStyle(s.closest('.t-tri__slide, .t-tri__trip') || s).opacity === 0) return;
    const f = s.querySelector('.t-spot__frame').getBoundingClientRect(), b = S[s.getAttribute('data-side')], k = { l: f.left + b[0] * f.width, t: f.top + b[1] * f.height, r: f.left + b[2] * f.width, b: f.top + b[3] * f.height };
    const all = k.l >= r.left - 1 && k.r <= r.right + 1 && k.t >= r.top - 1 && k.b <= r.bottom + 1, mx = (k.l + k.r) / 2, my = (k.t + k.b) / 2, mid = mx > r.left && mx < r.right && my > r.top && my < r.bottom; const seen = Math.round(100 * Math.max(0, Math.min(k.r, r.right) - Math.max(k.l, r.left)) * Math.max(0, Math.min(k.b, r.bottom) - Math.max(k.t, r.top)) / ((k.r - k.l) * (k.b - k.t)));
    out.push(s.getAttribute('data-side') + (s.closest('.t-tri__opt') ? ' answer' : s.closest('.t-tri__trip') ? ' side by side' : ' alone') + ':' + (all ? 'all' : mid ? 'mid ' + seen + '%' : 'out')); });
  return out; });
const tidy = (p) => p.evaluate(() => { const bad = [];
  document.querySelectorAll('.t-tri__plabel, .t-tri__tag, .t-tri__name, .t-tri__chip, .t-tri__recap li, .t-tri__bridge, .t-tri__q .sf-statement__text').forEach(e => { const r = e.getBoundingClientRect(); if (r.width < 2 || getComputedStyle(e).visibility === 'hidden') return;
    if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible') bad.push('cut ' + e.className.split(' ')[0]); if (r.right > innerWidth + 0.5 || r.left < -0.5) bad.push('off ' + e.className.split(' ')[0]); });
  return { side: document.documentElement.scrollWidth - innerWidth, scroll: document.documentElement.scrollHeight - innerHeight, bad: [...new Set(bad)].join() }; });

/* Replay on c2-ask with the narration really played: the held test above keeps the lines away from SF.audio, so it cannot see Replay here.
   Before an answer Replay plays C2-06 again and the answers stay open; an answer during it stops the line and plays the feedback (CB-14, AU-05). */
test('the question (c2-ask) with its narration played: Replay before an answer plays C2-06 again and the answers stay open; an answer during it plays the feedback; Replay after it plays the feedback and undoes nothing @CB-14 @AU-05 @AU-07', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  const p = await page({ width: 1280, height: 720 });
  /* the lines the narration shows, in order (c2-ask has no subtitle bar, but every line still passes through SF.chrome.subtitle) */
  await p.evaluate((id) => { window.__lines = []; const C = SF.chrome, sub = C.subtitle; C.subtitle = function (l) { if (l && l.id && __lines[__lines.length - 1] !== l.id) __lines.push(l.id); return sub.apply(this, arguments); };
    delete __course.state.data.a[id]; const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = i; __course.engine.go(i); }, ASK);
  await p.waitForFunction(() => !__course.audio.playing && document.getElementById('ftr-status').textContent === 'Choose a part of the triangle.', null, { timeout: 20000 });
  const foot = () => p.evaluate(() => ({ replay: document.querySelector('[data-act="replay"]').getAttribute('aria-disabled'), play: document.querySelector('[data-act="pause"]').getAttribute('aria-disabled'),
    open: [...document.querySelectorAll('.t-tri__opt')].every(b => !b.disabled && !b.hasAttribute('aria-disabled')), saved: __course.state.data.a['c2-ask'], lines: __lines.slice() }));
  assert.deepEqual(await foot(), { replay: null, play: null, open: true, saved: 'i', lines: ['C2-06'] });
  check('[CB-14 AU-07] when C2-06 has been heard and the answers are open, Replay and Play are available (the line is there to play again)');
  await p.evaluate(() => { __lines = []; }); await p.click('[data-act="replay"]'); await idle(p);
  assert.deepEqual(await foot(), { replay: null, play: null, open: true, saved: 'i', lines: ['C2-06'] });
  check('[CB-14 AU-05] Replay before an answer plays C2-06 again; the answers stay open and nothing is chosen');
  /* the press and the answer in one task, so the line is still playing when the answer comes (a line lasts 30 ms in the fast mode) */
  const mid = await p.evaluate(() => { __lines = []; document.querySelector('[data-act="replay"]').click(); const playing = __course.audio.playing;
    document.querySelector('.t-tri__opt[data-side="o"]').click(); return { playing, saved: __course.state.data.a['c2-ask'], status: document.getElementById('ftr-status').textContent }; });
  assert.deepEqual(mid, { playing: true, saved: 'o', status: 'Listen to the feedback, then continue.' });
  await p.waitForFunction(() => !__course.audio.playing && !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), null, { timeout: 20000 });
  const fed = await foot(); assert.equal(fed.saved, 'o'); assert.equal(fed.lines[0], 'C2-06'); assert.ok(['C2-07', 'C2-08'].includes(fed.lines[1]), JSON.stringify(fed.lines)); assert.equal(fed.lines[fed.lines.length - 1], 'C2-09');
  check('[CB-14 AU-05] an answer during the replayed question stops it and the feedback plays; Next opens when it ends');
  await p.evaluate(() => { __lines = []; }); await p.click('[data-act="replay"]'); await idle(p);
  const again = await foot(); assert.deepEqual(again.lines, fed.lines.slice(1)); assert.equal(again.saved, 'o'); assert.equal(await nextOpen(p), true);
  check('[CB-14 AU-05] Replay after the answer plays the feedback again and undoes nothing');
  assert.equal(checks(), 4, 'not every named check ran'); assert.deepEqual(errors, []);
  await p.close();
});

test('a touch screen: an answer tapped while C2-06 is spoken leaves no preview when the answers open @CB-05', async ({ browser, browserName }) => {
  const errors = [], page = pager(browser, errors);
  const p = await page({ width: 390, height: 664 }, { hasTouch: true, isMobile: browserName !== 'firefox' });
  assert.equal(await held(p, ASK), 'C2-06');
  /* a touch screen has no resting cursor: the mouse the start gate's click left over Rationalisation (129, 534 at this size) is moved off the
     answers, or Firefox's own pointerover for it, sent about 0.1 s after the answers open, shows that side (a real resting pointer, which
     CB-05 previews on purpose); read before or after it came, the test passed or failed (CI, PR #90) */
  await p.mouse.move(2, 2);
  await p.tap('.t-tri__opt[data-side="p"]', { force: true });   // too early: nothing is chosen, but the tap leaves :hover behind, and focus too (not in WebKit, which does not focus a tapped button)
  if (browserName !== 'webkit') assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-side')), 'p');
  await end(p);
  await p.waitForTimeout(400);   // past the pointerover a browser sends for whatever now lies under its cursor (about 0.1 s), so a late preview is seen
  assert.deepEqual(await p.evaluate(() => [document.querySelector('.t-tri').getAttribute('data-hot'), __course.state.data.a['c2-ask']]), ['', 'i']);   // 'i': heard, nothing chosen
  check('[CB-05] on a touch screen an answer tapped too early shows no side taken away when the answers open, and nothing is chosen');
  assert.equal(checks(), 1); assert.deepEqual(errors, []);
});

test('two columns: no scroll, nothing cut, every key thing in its picture, from the empty triangle to the bridge, at six windows @CB-12 @LY-01 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let n = 0;
  for (const [w, h] of [[1280, 720], [1280, 620], [1366, 640], [1200, 720], [1024, 700], [1024, 768]]) { const q = await page({ width: w, height: h }); const at = w + '×' + h, seen = [], spots = []; n++;
    const look = async (what) => { const t = await tidy(q); seen.push(what + ' ' + JSON.stringify(t)); assert.deepEqual([t.side, t.scroll, t.bad], [0, 0, ''], at + ', ' + what + ': ' + JSON.stringify(t)); spots.push(...(await keys(q)).map(k => what + ': ' + k)); };
    await held(q, FORM);
    for (const i of [0, 1, 2, 3, 4]) { await step(q, i); await step(q, i, 1); await q.evaluate((i) => SF.chrome.subtitle(__n.lines[i]), i); await look('line ' + (i + 1)); }
    await end(q);
    await held(q, ASK); await q.evaluate(() => SF.chrome.subtitle(__n.lines[0])); await look('the question'); await end(q); await look('the answers');
    await q.locator('.t-tri__opt[data-side="r"]').click(); await idle(q); await q.waitForTimeout(100);   // Rationalisation: the longest why-not line
    assert.equal(await q.evaluate(() => !document.querySelector('.t-tri__whynot').hidden && !document.querySelector('.t-tri__bridge').hidden), true, at + ': no why-not line or bridge');
    await look('the feedback, the why-not line and the bridge');
    const cut = spots.filter(s => / alone:/.test(s) ? !/:all$/.test(s) : / answer:/.test(s) ? !/:all$/.test(s) && !(/:mid (\d+)%$/.test(s) && +s.match(/(\d+)%$/)[1] >= 90) : /:out$/.test(s));   // alone: all of it; as an answer: at least 90%; side by side (a narrow third): its middle
    assert.deepEqual(cut, [], at + ': a key thing is cut by its picture: ' + cut.join(' | '));
    assert.ok(spots.length >= 3 + 3 + 9, at + ': too few pictures looked at (' + spots.length + ')');
    await q.close(); }
  assert.equal(n, 6);
  check('[CB-12 LY-01] at 1280×720, 1280×620, 1366×640, 1200×720, 1024×700 and 1024×768 neither screen scrolls, sideways or down, on any line of the build, while the question is spoken, with the answers, or with the feedback, the why-not line and the bridge; no name is cut or off the screen; every key thing lies inside its picture when it is alone, at least 90% of it as an answer, and its middle side by side; under about 1225 px the answers are rows');
  assert.equal(checks(), 1); assert.deepEqual(errors, []);
});

test('under 1024 px: nothing wider than the screen, the picture first, the subtitle in view, the answered order on a phone @CB-12 @CB-02 @CB-07 @LY-12 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let n = 0;
  for (const [w, h] of [[900, 600], [768, 1024], [390, 664], [360, 640]]) { const q = await page({ width: w, height: h }); const at = w + '×' + h, phone = w < 768; n++;
    const top = s => q.evaluate(s => { const e = [...document.querySelectorAll(s)].find(x => x.getBoundingClientRect().height > 0); return e ? Math.round(e.getBoundingClientRect().top + scrollY) : null; }, s);
    const subIn = () => q.evaluate(() => { const s = document.querySelector('.sf-subtitle'); if (!s || s.hidden) return false; const r = s.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1; });
    await held(q, FORM);
    for (const i of [0, 1, 2, 3, 4]) { await step(q, i); await step(q, i, 1); await q.evaluate((i) => SF.chrome.subtitle(__n.lines[i]), i); await q.waitForTimeout(150);
      const t = await tidy(q); assert.deepEqual([t.side, t.bad], [0, ''], at + ', line ' + (i + 1) + ': ' + JSON.stringify(t));
      // the subtitle docks on the next frame, and WebKit on a loaded runner can draw none for a while: waited for (5 s at most), not slept on
      const t0 = Date.now(); while (!(await subIn()) && Date.now() - t0 < 5000) await q.waitForTimeout(50);
      assert.equal(await subIn(), true, at + ': the subtitle is not in view during line ' + (i + 1));
      if (i >= 1 && i <= 3) { const [st, idea] = [await top('.t-tri__stage'), await top('.t-tri__idea.is-on')]; assert.ok(st < idea, at + ': the picture is not above the side\'s words during line ' + (i + 1)); }
      if (phone && w >= 390 && i >= 1 && i <= 3) assert.equal(await q.evaluate(() => { const s = document.querySelector('.sf-subtitle').getBoundingClientRect();
        return [...document.querySelectorAll('.t-tri__idea.is-on .t-tri__chip.is-on, .t-tri__idea.is-on .t-tri__name')].filter(c => getComputedStyle(c.closest('ul') || c).display !== 'none').filter(c => { const r = c.getBoundingClientRect(); return Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 4; }).length; }), 0, at + ': the subtitle covers the side\'s words during line ' + (i + 1));
      if (phone && i === 3) assert.equal(await q.evaluate(() => [...document.querySelectorAll('.t-tri__idea.is-on .t-tri__chips--inside .t-tri__chip.is-on')].length), 3, at + ': the quotes are not under the picture on a phone'); }
    const keysForm = await keys(q); assert.deepEqual(keysForm.filter(k => /:out$/.test(k)), [], at + ': a key thing is off its picture');
    await end(q);
    await held(q, ASK); await end(q);
    await q.locator('.t-tri__opt[data-side="r"]').click(); await idle(q); await q.waitForTimeout(300);
    const t = await tidy(q); assert.deepEqual([t.side, t.bad], [0, ''], at + ', answered: ' + JSON.stringify(t));
    const order = await Promise.all(['.t-tri__q', '.t-tri__fb', '.t-tri__figcell', '.t-tri__opts'].map(top));
    if (phone) assert.deepEqual(order.map((v, i) => i === 0 || v > order[i - 1]), [true, true, true, true], at + ': answered order is not question, feedback, triangle with the bridge, answers: ' + order);
    else assert.ok(order[1] > order[0] && order[3] > order[1], at + ': the answers are not under the question and the feedback: ' + order);
    assert.deepEqual((await keys(q)).filter(k => /:out$/.test(k)), [], at + ': an answer\'s key thing is off its picture');
    await q.close(); }
  assert.equal(n, 4);
  check('[CB-12 CB-02 CB-07 LY-12] at 900×600, 768×1024, 390×664 and 360×640 nothing is wider than the screen and no name is cut on any line or once answered; the picture is above the side\'s words and the subtitle is in view while a line plays; on a phone Rationalisation\'s quotes come under the picture and (from 390 px) the subtitle covers none of the side\'s words; once answered the order on a phone is the question, the feedback, the triangle with the bridge, then the answers (on a tablet the answers under the question and the feedback); every key thing has at least its middle in its picture');
  assert.equal(checks(), 1); assert.deepEqual(errors, []);
});

/* With motion on, nothing jumps (the user, 6 Dec 2026, from side-by-side GIFs): the marks fade in as the answers open and go as they are
   answered, the names sliding; at the answer the card's old words fade where they were while the feedback (and on a phone the triangle) open
   their room or fade in, the answers sliding down on a phone; the second line opens its room; on c2-triangle the last side's words fade where
   they were, a tag eases its width, and on a phone the triangle slides to its place with all three. Pause ends what must not be held half way;
   a return draws the end at once. The narration is held as above. */
test.describe('with motion', () => {
  // not the fast mode: motion is on there only with real timing (MO-02); the narration is still held
  const slow = courseUrl('');
  const pager = (browser, errors) => async (vp, opts) => { const p = await newPage(browser, Object.assign({ viewport: vp }, opts || {}));
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(String(e)));
    await p.goto(slow); await p.click('#gate-go'); await p.locator('#home-t').waitFor(); return p; };
  const WAAPI = a => !(window.CSSAnimation && a instanceof CSSAnimation) && !(window.CSSTransition && a instanceof CSSTransition);
  const moving = (p, sel) => p.evaluate(([sel, W]) => { const f = eval(W); const e = document.querySelector(sel); return e ? e.getAnimations().filter(f).length : -1; }, [sel, String(WAAPI)]);
  const seek0 = (p) => p.evaluate((W) => { const f = eval(W); document.querySelectorAll('#main *').forEach(e => e.getAnimations().filter(f).forEach(a => { if (a.effect.target === e) { a.pause(); a.currentTime = 0; } })); }, String(WAAPI));
  const finish = (p) => p.evaluate(() => document.querySelectorAll('#main *').forEach(e => e.getAnimations().forEach(a => { if (a.effect.target === e && a.playState !== 'finished') try { a.finish(); } catch (x) { /* an endless one */ } })));
  const boxes = (p) => p.evaluate(() => { const o = {}; for (const s of ['.t-tri__q', '.t-tri__fb', '.t-tri__mid', '.t-tri__fig', '.t-tri__stage']) { const e = document.querySelector(s); const r = e && e.getClientRects().length ? e.getBoundingClientRect() : null; o[s] = r ? [r.left, r.top + scrollY, r.width, r.height].map(Math.round).join() : '-'; } return o; });

  for (const [w, h] of [[1280, 720], [390, 664]]) {
    test(`${w} × ${h}, c2-ask: the marks come and go with the names sliding; the answer's card fades where it was while the feedback comes in without a jump; the second line opens its room; Pause ends them; the end is the one motion off gives @CB-05 @CB-06 @CB-07 @CB-10 @AU-03`, async ({ browser }) => {
      const errors = [], page = pager(browser, errors), phone = w < 768;
      const p = await page({ width: w, height: h }, { reducedMotion: 'no-preference' });
      assert.equal(await held(p, ASK), 'C2-06');
      const names = () => p.evaluate(() => [...document.querySelectorAll('.t-tri__optname')].map(n => Math.round(n.getBoundingClientRect().left)).join());
      const before = await names();
      // the answers open: the marks (read in the same step: the fade is short and a loaded runner is slow)
      const opened = await p.evaluate((W) => { const f = eval(W); __course.audio.play = __course.audio.__play; const cb = __n.o.onEnd; __n.o.onEnd = null; cb();
        const radio = document.querySelector('.t-tri__radio').getAnimations().filter(f).length;
        document.querySelectorAll('#main *').forEach(e => e.getAnimations().filter(f).forEach(a => { if (a.effect.target === e) { a.pause(); a.currentTime = 0; } }));
        return { radio, names: [...document.querySelectorAll('.t-tri__optname')].map(n => Math.round(n.getBoundingClientRect().left)).join() }; }, String(WAAPI));
      assert.deepEqual(opened, { radio: 1, names: before }, 'the round mark fades in and the names start where they were');
      await finish(p);
      assert.notEqual(await names(), before, 'and end after the marks');
      check('[CB-05] with motion on the round marks fade in as the answers open and the names slide over from where they were');
      // the answer
      const was = await p.evaluate(() => { const q = document.querySelector('.t-tri__q').getBoundingClientRect(), st = document.querySelector('.t-tri__stage').getBoundingClientRect(); return { q: [q.left, q.top, q.width, q.height].map(Math.round).join(), stage: Math.round(st.top) }; });
      await hold(p);
      const at0 = await p.evaluate(([W, phone]) => { const f = eval(W), q0 = document.querySelector('.t-tri__q').getBoundingClientRect(), s0 = document.querySelector('.t-tri__stage').getBoundingClientRect();   // read in the same step: the page may still be scrolling
        document.querySelector('.t-tri__opt[data-side="p"]').click();
        const g = document.querySelector('.t-tri > .t-tri__leaving'), q = document.querySelector('.t-tri__q:not(.t-tri__leaving)'), fb = document.querySelector('.t-tri__fb'), st = document.querySelector('.t-tri__stage');
        document.querySelectorAll('#main *').forEach(e => e.getAnimations().filter(f).forEach(a => { if (a.effect.target === e) { a.pause(); a.currentTime = 0; } }));
        const r = g && g.getBoundingClientRect();
        return { copy: !!g && g.getAttribute('aria-hidden') === 'true' && g.hasAttribute('inert') && !g.querySelector('[id]') && !g.id, at: r ? [r.left, r.top, r.width, r.height].map(Math.round).join() : '', top: !!g && getComputedStyle(g.querySelector('.sf-statement__top')).display !== 'none',
          rooms: phone ? null : [Math.round(q.getBoundingClientRect().height), Math.round(fb.getBoundingClientRect().height)], stage: Math.round(st.getBoundingClientRect().top),
          was: { q: [q0.left, q0.top, q0.width, q0.height].map(Math.round).join(), stage: Math.round(s0.top) } }; }, [String(WAAPI), phone]);
      Object.assign(was, at0.was);
      const near = (a, b) => String(a).split(',').every((x, i) => Math.abs(+x - +String(b).split(',')[i]) <= 1);   // within a pixel (sub-pixel rounding differs by engine)
      assert.deepEqual({ copy: at0.copy, at: near(at0.at, was.q), top: at0.top }, { copy: true, at: true, top: true }, 'the old card is copied where it was, as it was, hidden from everyone ' + JSON.stringify([at0, was]));
      if (phone) assert.ok(near(at0.stage, was.stage), 'on a phone the answers start where they were ' + at0.stage + ' ' + was.stage);
      else assert.ok(near(at0.rooms.join(), [+was.q.split(',')[3], 0].join()), 'in the column the card starts at its old height and the feedback at none ' + at0.rooms);
      check('[CB-06 CB-07] with motion on, at the answer the card\'s old words fade where they were (a copy hidden from everyone) while the feedback comes in: its room opens in the column, the answers slide down on a phone');
      // the fade ends before the room: the room stays marked for Pause until it ends too
      if (!phone) assert.equal(await p.evaluate(async () => { const fb = document.querySelector('.t-tri__fb'); fb.getAnimations().filter(a => a.animationName === 'sf-fade-in').forEach(a => a.finish());
        await new Promise(r => setTimeout(r)); return fb.hasAttribute('data-finish-on-hold'); }), true, 'the feedback stays marked while its room runs');
      // Pause ends what must not be held half way
      await p.evaluate(() => { document.querySelectorAll('#main *').forEach(e => e.getAnimations().forEach(a => { if (a.playState === 'paused') a.play(); })); SF.motion.hold(true); });
      const heldNow = await p.evaluate((W) => { const f = eval(W); return [...document.querySelectorAll('.t-tri__q, .t-tri__fb, .t-tri__mid, .t-tri__stage, .t-tri__fig, .t-tri__leaving, .t-tri__plabel, .t-tri__plabel *')].map(e => e.getAnimations().filter(a => a.playState === 'running' || a.playState === 'paused').length).reduce((a, b) => a + b, 0); }, String(WAAPI));
      assert.equal(heldNow, 0, 'Pause ends the rooms, the slide and the copy at once');
      await p.evaluate(() => SF.motion.hold(false));
      await p.waitForFunction(() => !document.querySelector('.t-tri__leaving'));
      check('[AU-03] Pause in the middle of the answer ends the rooms, the slide and the fading copy at once');
      // the second line: the why-not line and the bridge
      const fbH = await p.evaluate(() => Math.round(document.querySelector('.t-tri__fb').getBoundingClientRect().height));
      const second = await p.evaluate((W) => { const f = eval(W); __course.audio.play = __course.audio.__play; const cb = __n.o.onEnd; __n.o.onEnd = null; cb();
        const fb = document.querySelector('.t-tri__fb'), w = document.querySelector('.t-tri__whynot'), a = fb.getAnimations().filter(f);
        a.forEach(x => { x.pause(); x.currentTime = 0; });
        return { room: a.length, at0: Math.round(fb.getBoundingClientRect().height), fading: w.classList.contains('is-arriving'), hold: fb.hasAttribute('data-finish-on-hold') }; }, String(WAAPI));
      assert.deepEqual(Object.assign({}, second, { at0: near(second.at0, fbH) }), { room: 1, at0: true, fading: true, hold: true }, 'the room of the feedback opens from its old height as the why-not line fades in ' + JSON.stringify(second) + ' ' + fbH);
      await finish(p);
      check('[CB-10] with motion on the why-not line fades in as the feedback opens its room from the height it had; the room ends at once under Pause');
      const end1 = await boxes(p);
      // the same answer with motion off ends in the same place
      const off = await page({ width: w, height: h }, { reducedMotion: 'reduce' });
      await held(off, ASK); await end(off); await hold(off); await off.locator('.t-tri__opt[data-side="p"]').click(); await end(off); await off.waitForTimeout(100);
      await p.evaluate(() => scrollTo(0, 0)); await off.evaluate(() => scrollTo(0, 0));
      assert.deepEqual(await boxes(p), await boxes(off), 'the end is the one motion off gives');
      assert.equal(await off.evaluate(() => document.querySelectorAll('.t-tri__leaving, .is-arriving').length), 0, 'motion off: nothing fades');
      check('[CB-07 MO-02] the end of every ease is the layout motion off gives; with motion off nothing is copied or faded');
      assert.ok(end1['.t-tri__fb'] !== '-');
      await off.close(); await p.close();
      assert.equal(checks(), 5); assert.deepEqual(errors, []);
    });
  }

  test('c2-triangle: the last side\'s words fade where they were and the next wait for them; a tag eases its width; on a phone the triangle slides to its place with all three; Pause ends them; a return draws the end at once @CB-02 @CB-03 @AU-03', async ({ browser }) => {
    const errors = [], page = pager(browser, errors);
    for (const [w, h] of [[768, 1024], [390, 664]]) {
      const p = await page({ width: w, height: h }, { reducedMotion: 'no-preference' }), at = w + '×' + h;
      await held(p, FORM);
      await step(p, 0); await p.waitForTimeout(300);
      const first = await p.evaluate((W) => { const f = eval(W); __n.o.onLine(__n.lines[1], 1); const t = document.querySelector('.t-tri__tag--p'); return t.offsetWidth ? t.getAnimations().filter(f).length : 1; }, String(WAAPI));
      assert.equal(first, 1, at + ': the tag of the first side eases its width too, while the triangle flies home');
      await p.waitForTimeout(1500); await step(p, 1, 1); await finish(p);   // Pressure, its words in
      const tagW = await p.evaluate(() => document.querySelector('.t-tri__tag--p').offsetWidth);
      const swap = await p.evaluate((W) => { const f = eval(W); __n.o.onLine(__n.lines[2], 2); __n.o.onProgress(__n.lines[2], 2, 0.02);   // a progress tick at once: the wait holds
        const g = document.querySelector('.t-tri__ideas > .t-tri__leaving'), next = document.querySelector('.t-tri__idea.is-on'), tag = document.querySelector('.t-tri__tag--p'), ta = tag.getAnimations().filter(f);
        ta.forEach(a => { a.pause(); a.currentTime = 0; });
        return { copy: !!g && g.getAttribute('aria-hidden') === 'true' && g.hasAttribute('inert') && g.querySelector('.t-tri__name').textContent.includes('Pressure'), next: next.getAttribute('data-side'), waits: next.classList.contains('is-after') && parseFloat(getComputedStyle(next).animationDelay) > 0,
          tag: ta.length, tagAt0: tag.offsetWidth }; }, String(WAAPI));
      assert.deepEqual(swap, { copy: true, next: 'o', waits: true, tag: tagW ? 1 : 0, tagAt0: tagW }, at + ': the swap ' + JSON.stringify(swap));   // a phone's small triangle shows no tags
      await p.evaluate(() => SF.motion.hold(true));
      // what Pause must end (the copy, the width, the waiting words); the tag's own pop is a stylesheet transition, held like any other motion
      assert.equal(await p.evaluate(() => [...document.querySelectorAll('.t-tri__leaving, .t-tri__tag, .t-tri__idea.is-on')].map(e => e.getAnimations().filter(a => !(window.CSSTransition && a instanceof CSSTransition) && (a.playState === 'running' || a.playState === 'paused')).length).reduce((a, b) => a + b, 0)), 0, at + ': Pause ends the copy, the tag and the waiting words');
      await p.evaluate(() => SF.motion.hold(false)); await p.waitForFunction(() => !document.querySelector('.t-tri__leaving'));
      await step(p, 3); await finish(p);
      const fig = await p.evaluate(() => { const r = document.querySelector('.t-tri__fig').getBoundingClientRect(); return [r.left, r.top].map(Math.round).join(); });
      const all = await p.evaluate((W) => { const f = eval(W); __n.o.onLine(__n.lines[4], 4); const e = document.querySelector('.t-tri__fig'), a = e.getAnimations().filter(f);
        a.forEach(x => { x.pause(); x.currentTime = 0; }); const r = e.getBoundingClientRect(), li = document.querySelector('.t-tri__recap li');
        return { slides: a.length, at0: [r.left, r.top].map(Math.round).join(), copy: !!document.querySelector('.t-tri__ideas > .t-tri__leaving'), waits: parseFloat(getComputedStyle(li).animationDelay) >= 0.2 }; }, String(WAAPI));
      assert.equal(all.waits, true, at + ': the list of all three waits for the words of the last side to have faded');
      if (w < 768) assert.deepEqual({ slides: all.slides, at0: all.at0, copy: all.copy }, { slides: 1, at0: fig, copy: true }, at + ': with all three the triangle slides from its place');
      else assert.deepEqual({ slides: all.slides, copy: all.copy }, { slides: 0, copy: true }, at + ': with all three the last side\'s words fade; the triangle has not moved');
      await finish(p); await end(p);
      // a return draws the end at once: nothing copied, nothing easing
      await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c2-ask'); __course.engine.go(i); });
      await hold(p); await go(p, FORM); await p.waitForTimeout(200);
      assert.deepEqual(await p.evaluate((W) => { const f = eval(W); return [document.querySelectorAll('.t-tri__leaving').length, [...document.querySelectorAll('.t-tri *')].filter(e => e.getAnimations().filter(f).length).length]; }, String(WAAPI)), [0, 0], at + ': a return is at rest');
      await p.close();
    }
    check('[CB-02] with motion on, at a new side the last side\'s words fade where they were (a copy hidden from everyone) and the next wait for them, and a tag eases its width; Pause ends both');
    check('[CB-03] with motion on, with all three on a phone the triangle slides from its place to its new one (it does not move from 768 px); a return draws the end at once');
    assert.equal(checks(), 2); assert.deepEqual(errors, []);
  });
});
