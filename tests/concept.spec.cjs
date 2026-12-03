// T08 Concept build, with the Chapter 2 screen (rules CB-01 to CB-15). Moved from test/concept.cjs when the screen was rebuilt from the
// board "Chapter 2" (approved 2 Dec 2026): one test for each block of the older file that opened its own pages, each checking that all its
// named checks ran. The build is stepped by hand: the test takes the narration's hooks (onLine, onProgress, onEnd) and calls them, so each
// moment can be looked at. The feedback and the returns run on the course's own (fast) narration.
'use strict';
const { test } = require('@playwright/test');
const assert = require('assert');
const path = require('path');
const fs = require('fs');
const { courseUrl, newPage } = require('./helpers.cjs');

test.describe.configure({ timeout: 240000 });
const base = courseUrl();
const script = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'vo-script-v1.2.json'), 'utf8')).lines.map(l => [l.id, l.text]));
const ID = 'c2-triangle';
const WHY_NOT = { p: 'Pressure is in people’s lives, where no process can reach.', r: 'Rationalisation happens in someone’s head: a process cannot change it.' };
const BRIDGE = 'Opportunity is the side of the triangle the company controls.';
const FACT = 'In more than half of cases, internal controls were lacking or overridden.';
const check = n => test.info().annotations.push({ type: 'check', description: n });
const checks = () => test.info().annotations.filter(a => a.type === 'check').length;

/* a page as the older file made it: its own context with motion on (the config's default is reduced motion) unless asked, errors kept, past the start gate */
const pager = (browser, errors) => async (vp, opts) => { const p = await newPage(browser, Object.assign({ viewport: vp, reducedMotion: 'no-preference' }, opts || {}));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(String(e)));
  await p.goto(base); await p.click('#gate-go'); return p; };
const go = (p) => p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, ID);
/* open the screen for the first time with the narration held: the hooks are kept in __n and called by step() */
const held = (p) => p.evaluate((id) => { const A = __course.audio; if (!A.__play) A.__play = A.play; A.play = function (lines, o) { window.__n = { lines, o }; };
  delete __course.state.data.a[id]; const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = i; __course.engine.go(i); return __n.lines.map(l => l.id).join(); }, ID);
const step = (p, i, f) => p.evaluate(([i, f]) => { if (f === undefined) __n.o.onLine(__n.lines[i], i); else __n.o.onProgress(__n.lines[i], i, f); }, [i, f]);
const end = (p) => p.evaluate(() => { __course.audio.play = __course.audio.__play; const cb = __n.o.onEnd; __n.o.onEnd = null; cb(); });
const idle = p => p.waitForFunction(() => !__course.audio.playing);
const nextOpen = p => p.evaluate(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
const status = p => p.textContent('#ftr-status');
const see = (p) => p.evaluate(() => { const vis = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 2 && c.visibility !== 'hidden' && c.display !== 'none'; }, q = s => [...document.querySelectorAll(s)];
  return { sides: q('.sf-triangle__side').map(s => s.classList.contains('is-waiting') ? '-' : s.classList.contains('is-removed') || s.classList.contains('is-paid') ? 'x' : (s.getAttribute('data-state') || 'on')).join(),
    names: q('.sf-triangle__label').map(l => vis(l) ? l.textContent : '-').join(), full: document.querySelector('.sf-triangle').classList.contains('is-full'),
    ideas: q('.sf-idea').map(l => !vis(l) ? 'gone' : l.classList.contains('is-waiting') ? '-' : (l.classList.contains('is-current') ? '>' : '') + l.querySelector('.sf-concept__title').textContent).join(),
    card: vis(document.querySelector('.sf-statement')), opts: vis(document.querySelector('.sf-picopts')), fb: !!document.querySelector('.sf-feedback') }; });
const muted = (p) => p.evaluate(() => { const d = document.createElement('i'); d.style.color = 'var(--sf-fg-muted)'; document.body.appendChild(d); const c = getComputedStyle(d).color; d.remove(); return c; });
const settled = (p) => p.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => {}))));   // a fade still running on a loaded runner is waited for, not read half-way
const ended = async (p) => { await settled(p); return endedNow(p); };
const endedNow = (p) => p.evaluate(() => { const w = document.querySelector('.t-concept__whynot'), b = document.querySelector('.t-concept__bridge'), o = document.querySelectorAll('.sf-triangle__side')[1], d = o.nextElementSibling;
  return { whyNot: w && !w.hidden ? w.textContent : '', bridge: b && !b.hidden ? b.textContent : '', paid: o.classList.contains('is-paid'), dots: getComputedStyle(d).opacity + ' ' + (getComputedStyle(d).stroke === getComputedStyle(document.querySelector('.sf-triangle__label--opportunity .sf-triangle__name')).color),
    word: getComputedStyle(document.querySelector('.sf-triangle__word')).opacity + ' ' + getComputedStyle(document.querySelector('.sf-triangle__word')).color, fill: getComputedStyle(document.querySelector('.sf-triangle__fill')).opacity,
    sides: [...document.querySelectorAll('.sf-triangle__side')].map(s => s.getAttribute('data-state') || '').join(), names: [...document.querySelectorAll('.sf-triangle__label')].map(l => l.getAttribute('data-state') || '').join() }; });

test('the build, the question, a wrong and a right answer, the payoff, screen readers and motion @CB-01 @CB-02 @CB-03 @CB-04 @CB-05 @CB-06 @CB-07 @CB-08 @CB-09 @CB-10 @CB-11 @CB-13 @CB-14 @CB-15 @AU-10 @AU-01 @AU-05 @AU-07 @SH-04 @CT-02 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors);
  // ---------- the data ----------
  let p = await page({ width: 1280, height: 720 });
  const data = await p.evaluate(() => { const s = COURSE.built[2][0]; return { n: COURSE.built[2].length, id: s.id, keys: s.sides.map(x => x.key).join(''), names: s.sides.map(x => x.name).join(), answer: s.answer, away: s.all.takeAway, source: s.source,
    lines: [s.open].concat(s.sides.map(x => x.vo), [s.all.vo, s.ask, s.right, s.wrong, s.why]).map(l => l.id).join(), pics: new Set(s.sides.map(x => x.pic)).size,
    words: s.sides.every(x => x.words.split(' · ').every(w => (' ' + x.vo.text.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ') + ' ').includes(' ' + w.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' '))) }; });
  assert.deepEqual(data, { n: 1, id: ID, keys: 'por', names: 'Pressure,Opportunity,Rationalisation', answer: 'o', away: 'p', source: 'Based on Donald R. Cressey (1953)', lines: 'C2-01,C2-02,C2-03,C2-04,C2-05,C2-06,C2-07,C2-08,C2-09', pics: 3, words: true });
  assert.equal(Object.values(script).some(t => t.includes(BRIDGE) || Object.values(WHY_NOT).some(w => t.includes(w))), false, 'an on-screen-only line is in a recorded line');
  check('[CB-02 CB-03 AU-10] Chapter 2 data: one screen, lines C2-01 to C2-09, three sides in the order Pressure, Opportunity, Rationalisation, each with its own picture and key words from its line; the answer is Opportunity and the side taken away is Pressure; the why-not lines and the bridge are in no recorded line');

  // ---------- the build, moment by moment ----------
  assert.equal(await held(p), 'C2-01,C2-02,C2-03,C2-04,C2-05,C2-06');
  const start = await p.evaluate(() => { const o = document.querySelector('.sf-picopt'); o.click(); return { h1: document.querySelector('#main h1').textContent, focus: document.activeElement.tagName, saved: __course.state.data.a['c2-triangle'] || '', track: getComputedStyle(document.querySelector('.sf-triangle__track')).strokeWidth, buttons: [...document.querySelectorAll('#main button')].filter(x => x.getBoundingClientRect().width > 0).length }; });
  assert.deepEqual(start, { h1: 'The fraud triangle', focus: 'H1', saved: '', track: '16px', buttons: 0 });
  assert.deepEqual(await see(p), { sides: '-,-,-', names: '-,-,-', full: false, ideas: '-,-,-', card: false, opts: false, fb: false });
  assert.equal(await status(p), 'Listen, then answer.'); assert.equal(await nextOpen(p), false);
  await p.keyboard.press('Tab'); assert.equal(await p.evaluate(() => !!document.activeElement.closest('#main')), false);
  check('[CB-01 SH-04] the screen opens with the track and three empty places: no side, name or idea can be seen, nothing in it can be pressed or reached with Tab, Next is locked with "Listen, then answer."');
  await step(p, 0); assert.deepEqual((await see(p)).sides, '-,-,-');
  await step(p, 1); assert.deepEqual(await see(p), { sides: 'on,-,-', names: '1Pressure,-,-', full: false, ideas: '>Pressure,-,-', card: false, opts: false, fb: false });
  await step(p, 2); assert.deepEqual(await see(p), { sides: 'on,on,-', names: '1Pressure,2Opportunity,-', full: false, ideas: 'Pressure,>Opportunity,-', card: false, opts: false, fb: false });
  await step(p, 3); assert.deepEqual(await see(p), { sides: 'on,on,on', names: '1Pressure,2Opportunity,3Rationalisation', full: false, ideas: 'Pressure,Opportunity,>Rationalisation', card: false, opts: false, fb: false });
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.sf-idea')].map(l => [l.querySelector('.sf-concept__num').textContent, l.querySelector('.sf-concept__text').textContent === COURSE.built[2][0].sides[+l.querySelector('.sf-concept__num').textContent - 1].words, l.querySelector('img').naturalWidth > 0].join()).join(';')), '1,true,true;2,true,true;3,true,true');
  check('[CB-02] C2-02, C2-03 and C2-04 each bring their side, name and idea, in the order Pressure, Opportunity, Rationalisation; each idea has its number, key words and a picture that loads; the one being spoken is the current one');
  await step(p, 4); assert.deepEqual(await see(p), { sides: 'on,on,on', names: '1Pressure,2Opportunity,3Rationalisation', full: true, ideas: 'Pressure,Opportunity,Rationalisation', card: false, opts: false, fb: false });
  await p.waitForTimeout(500); await p.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => {}))));   // on a slow runner the fade can be a hair from its end at 500 ms
  assert.deepEqual(await p.evaluate(() => { const w = document.querySelector('.sf-triangle__word'), f = document.querySelector('.sf-triangle__fill'); return [w.textContent, getComputedStyle(w).opacity, getComputedStyle(f).opacity]; }), ['Fraud', '1', '1']);
  await step(p, 4, 0.2); assert.equal((await see(p)).sides, 'on,on,on');
  await step(p, 4, 0.4); assert.deepEqual([(await see(p)).sides, (await see(p)).full], ['x,on,on', false]);
  await p.waitForTimeout(500); await p.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => {}))));
  const grey = await muted(p);
  assert.deepEqual(await p.evaluate(() => { const o = s => getComputedStyle(document.querySelector(s)).opacity; return [o('.sf-triangle__side.is-removed'), o('.sf-triangle__dots'), o('.sf-triangle__word'), getComputedStyle(document.querySelector('.sf-triangle__word')).color, o('.sf-triangle__fill'), document.querySelector('.sf-triangle__label--pressure').classList.contains('is-removed'), document.querySelectorAll('.sf-triangle__label.is-removed').length, document.querySelector('.sf-idea.is-shown .sf-concept__title').textContent]; }),
    ['0', '1', '1', grey, '0', true, 1, 'Pressure']);
  await step(p, 4, 1); assert.equal((await see(p)).sides, 'x,on,on');
  check('[CB-03] with C2-05 the triangle fills and reads "Fraud"; from "Take one side away" the Pressure side is dotted, the fill goes and the word stays in grey, the idea shown one at a time is Pressure\'s, never the Opportunity side');
  await step(p, 5);
  const hearing = await p.evaluate(() => { const c = document.querySelector('.sf-statement'), r = c.getBoundingClientRect(), l = document.querySelector('.sf-ideas'); return { held: !c.hidden && r.width <= 1 && c.classList.contains('is-held'), q: document.getElementById('cb-q').textContent, leaving: l.classList.contains('is-leaving'), opts: document.querySelector('.sf-picopts').hidden }; });
  assert.deepEqual(hearing, { held: true, q: script['C2-06'], leaving: false, opts: true });
  assert.deepEqual(await see(p), { sides: 'on,on,on', names: '1Pressure,2Opportunity,3Rationalisation', full: true, ideas: 'Pressure,Opportunity,Rationalisation', card: false, opts: false, fb: false });
  assert.equal(await p.evaluate(() => { document.querySelector('.sf-picopt').click(); return __course.state.data.a['c2-triangle'] || ''; }), '');
  await p.keyboard.press('Tab'); assert.equal(await p.evaluate(() => !!document.activeElement.closest('.sf-picopts')), false);
  check('[CB-03 CB-04] with C2-06 the side, the fill and the word are back; the three ideas stay and the question card waits unseen, its heading (the line\'s words) still read; the answers are not on the screen and cannot be pressed or reached');

  // Replay while it builds: back to the empty triangle
  await step(p, 2); await step(p, 0);
  assert.deepEqual(await see(p), { sides: '-,-,-', names: '-,-,-', full: false, ideas: '-,-,-', card: false, opts: false, fb: false });
  check('[CB-10] Replay while the triangle builds starts it again from the empty triangle');
  for (const i of [1, 2, 3, 4, 5]) await step(p, i);

  // the question has been asked
  await p.evaluate(() => { window.__said = []; const say = SF.chrome.announce; SF.chrome.announce = function (t) { if (t) __said.push(t); return say.apply(this, arguments); }; });
  await p.evaluate(() => { window.__f = document.activeElement; });
  await end(p);
  assert.equal(await p.evaluate(() => { const l = document.querySelector('.sf-ideas'), c = getComputedStyle(l), s = document.querySelector('.sf-statement'); return [l.classList.contains('is-leaving'), c.position, l.getAttribute('aria-hidden'), c.transitionProperty, s.classList.contains('is-arriving'), s.classList.contains('is-held')].join(' '); }), 'true absolute true opacity, visibility true false');
  assert.deepEqual(await p.evaluate(() => { const g = document.querySelector('.sf-picopts'), bs = [...g.querySelectorAll('.sf-picopt')], s = COURSE.built[2][0].sides, sub = document.querySelector('.sf-subtitle');
    return { arriving: g.classList.contains('is-arriving'), group: g.getAttribute('role') + ' ' + g.getAttribute('aria-labelledby'), text: bs.map(x => x.textContent).join(), open: bs.every(x => !x.disabled), marks: g.querySelectorAll('.sf-mark').length,
      pics: bs.every((x, i) => x.querySelector('img').getAttribute('src').split('?')[0] === s[i].pic), focus: document.activeElement === __f && !document.activeElement.closest('.sf-picopts'), replay: document.querySelector('[data-act="replay"]').getAttribute('aria-disabled'), play: document.querySelector('[data-act="pause"]').getAttribute('aria-disabled'), sub: !sub || sub.hidden, saved: __course.state.data.a['c2-triangle'], said: __said.join('|') }; }),
    { arriving: true, group: 'group cb-q', text: '1Pressure,2Opportunity,3Rationalisation', open: true, marks: 0, pics: true, focus: true, replay: 'true', play: 'true', sub: true, saved: 'i', said: 'Choose a part of the triangle.' });
  await settled(p); assert.deepEqual(await see(p), { sides: 'on,on,on', names: '1Pressure,2Opportunity,3Rationalisation', full: true, ideas: 'gone,gone,gone', card: true, opts: true, fb: false });
  await p.click('[data-act="replay"]', { force: true }); await p.click('[data-act="pause"]', { force: true }); assert.deepEqual(await p.evaluate(() => { const sub = document.querySelector('.sf-subtitle'); return [__course.audio.playing, !sub || sub.hidden, document.activeElement.closest('.sf-picopts') === null]; }), [false, true, true]);
  assert.equal(await status(p), 'Choose a part of the triangle.'); assert.equal(await nextOpen(p), false);
  check('[CB-04 CB-05 CB-10 AU-07 SH-04] when C2-06 ends the question card arrives as the ideas fade out under it, with the three answers: the same pictures, numbers and names in the same order, open and unmarked; focus stays where it was, the subtitle is cleared, Next is locked with "Choose a part of the triangle.", it is announced, and Replay and Play are unavailable and do nothing when pressed');
  await p.evaluate(() => { __n.o.onLine(__n.lines[0], 0); __n.o.onProgress(__n.lines[4], 4, 0.9); }); await p.waitForTimeout(350);
  await p.waitForFunction(() => [...document.querySelectorAll('.sf-idea')].every(e => getComputedStyle(e).visibility === 'hidden' || getComputedStyle(e).display === 'none'), null, { timeout: 3000 }).catch(() => {});   // the ideas' fade can outlast 350 ms on a loaded runner; if they never go, the check below fails
  assert.deepEqual(await see(p), { sides: 'on,on,on', names: '1Pressure,2Opportunity,3Rationalisation', full: true, ideas: 'gone,gone,gone', card: true, opts: true, fb: false });
  check('[CB-10] once the answers are on the screen, a replayed line changes neither the triangle nor the answers');
  const boxes = () => p.evaluate(() => { const r = s => { const b = document.querySelector(s).getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top)].join(); }; return r('.sf-triangle') + ' ' + r('.sf-statement') + ' ' + (document.documentElement.scrollHeight - innerHeight); });
  await p.waitForTimeout(400); const before = await boxes();   // after the card's fade-in

  // coming back before answering
  assert.equal(await p.evaluate(() => { __course.engine.go(__course.engine.current); return [__course.audio.playing, document.querySelector('.sf-picopts').classList.contains('is-arriving'), document.activeElement.tagName, document.getElementById('ftr-status').textContent].join(); }), 'false,false,H1,Choose a part of the triangle.');
  assert.deepEqual(await see(p), { sides: 'on,on,on', names: '1Pressure,2Opportunity,3Rationalisation', full: true, ideas: 'gone,gone,gone', card: true, opts: true, fb: false });
  let bad = 0;
  for (const v of ['x', 7, { p: 1 }, null]) { bad++; assert.equal(await p.evaluate((v) => { __course.state.data.a['c2-triangle'] = v; __course.engine.go(__course.engine.current); const g = document.querySelector('.sf-picopts'); const r = [!!document.querySelector('.sf-feedback'), g.hidden, __course.audio.playing, document.getElementById('ftr-status').textContent].join(); __course.audio.stop(); return r; }, v), 'false,true,true,Listen, then answer.'); }   // not an answer and not "heard": the screen starts from the beginning
  assert.equal(bad, 4);
  await p.evaluate(() => { __course.state.data.a['c2-triangle'] = 'i'; __course.engine.go(__course.engine.current); });
  check('[CB-09] the question is heard once: coming back before answering shows the complete triangle, the question and the open answers and replays nothing; saved data that is not an answer counts as no answer');

  // ---------- a wrong answer ----------
  await p.evaluate(() => { __said.length = 0; window.__lms = { n: __course.scorm.log.length, s: JSON.stringify(__course.state.data.s) }; });
  await p.evaluate(() => { document.querySelector('[data-side="r"]').click(); document.querySelector('[data-side="o"]').click(); document.querySelector('.sf-feedback').__same = true;
    const w = document.querySelector('.t-concept__whynot'), b = document.querySelector('.t-concept__bridge');
    window.__after = { playing: __course.audio.playing, status: document.getElementById('ftr-status').textContent, locked: document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), early: [!!w && w.hidden, !!b && b.hidden], said: __said.join('|') }; });   // the second click must not change the answer; what follows it is read in the same step (in fast mode the feedback is over within a moment)
  const wrong = await p.evaluate(() => { const bs = [...document.querySelectorAll('.sf-picopt')], f = document.querySelector('.sf-feedback'), sub = document.querySelector('.sf-subtitle');
    return { btns: bs.map(x => [x.textContent, x.disabled, x.getAttribute('data-state') || (x.classList.contains('is-expected') ? 'expected' : ''), x.querySelectorAll('.sf-mark svg').length].join('|')),
      names: [...document.querySelectorAll('.sf-triangle__label')].map(l => (l.getAttribute('data-state') || '') + ':' + l.querySelectorAll('.sf-mark svg').length + ':' + l.textContent).join(),
      head: f.querySelector('.sf-feedback__head').textContent.trim(), body: f.querySelector('.sf-feedback__body').textContent, fact: f.querySelector('.sf-feedback__fact').textContent, cls: f.className, saved: __course.state.data.a['c2-triangle'], focus: document.activeElement.getAttribute('data-act'), sub: !sub || sub.hidden, playing: __after.playing, said: __after.said,
      under: f.getBoundingClientRect().top >= document.querySelector('.sf-picopts').getBoundingClientRect().bottom, early: __after.early }; });
  assert.deepEqual(wrong.btns, ['1Pressure|true||0', 'Opportunity, correct answer|true|expected|1', 'Rationalisation, your answer, not correctYour answer|true|incorrect|1']); assert.equal(wrong.saved, 'r');
  /* said in words, not by the fill alone: one badge, on the learner's choice; the numbers on the sides (shown below 1220 px) have become the marks */
  assert.deepEqual(await p.evaluate(() => ({ you: [...document.querySelectorAll('.sf-picopt')].map(b => { const y = b.querySelector('.sf-picopt__you'); return y ? y.textContent + (y.getAttribute('aria-hidden') === 'true' ? '' : ' (read twice)') : ''; }).join('|'), pins: [...document.querySelectorAll('.sf-triangle__pin')].map(x => x.querySelectorAll('.sf-mark svg').length + (x.querySelector('.sf-mark--correct') ? 'c' : x.querySelector('.sf-mark--incorrect') ? 'x' : '')).join(), wide: getComputedStyle(document.querySelector('.sf-triangle__pin')).display,
    leads: [...document.querySelectorAll('.sf-idea__lead')].map(x => x.textContent).join('|') })), { you: '||Your answer', pins: '0,1c,1x', wide: 'none', leads: 'Something the person feels they can’t share|A chance to act without being checked|The story people tell themselves' });
  assert.equal(wrong.names, ':0:1Pressure,correct:1:Opportunity,incorrect:1:Rationalisation');
  check('[CB-06] one press answers and cannot be changed; it is saved at once; the wrong choice is filled and marked with a cross and hidden words; Opportunity is marked as the answer with a tick, outlined on a white fill (only one button looks chosen); the names beside the triangle carry the same tick and cross');
  const said = [script['C2-08'], script['C2-09'], WHY_NOT.r, FACT + ' Source: ACFE, Occupational Fraud 2026: A Report to the Nations.', BRIDGE].join(' ');
  assert.deepEqual([wrong.head, wrong.body, wrong.cls, wrong.focus, wrong.sub, wrong.playing, wrong.said, wrong.under, wrong.early], [script['C2-08'], script['C2-09'], 'sf-feedback sf-feedback--incorrect', 'next', true, true, said, true, [true, true]]);
  assert.equal(wrong.fact, FACT + ' Source: ACFE, Occupational Fraud 2026: A Report to the Nations'); assert.equal(Object.values(script).some(t => t.includes('more than half')), false, 'the figure is in a recorded line');
  assert.deepEqual(await p.evaluate(() => [__after.status, __after.locked]), ['Listen to the feedback, then continue.', true]);
  assert.equal(await boxes(), before);
  check('[CB-07 CB-12 AU-01] the feedback is under the answers: "Not quite." (C2-08) as its heading and C2-09 as its body, word for word, then the ACFE figure with its source as on-screen text that no recorded line holds; all of it, the why-not line and the bridge announced once, with no subtitle bar; the why-not line and the bridge wait for the end of the feedback; focus moves to Next; the triangle and the question have not moved and the page does not scroll');
  await idle(p); assert.equal(await nextOpen(p), true);
  assert.equal(await p.evaluate(() => document.querySelector('.sf-feedback').__same === true), true);
  await p.waitForTimeout(300); assert.equal(await p.evaluate(() => { const white = getComputedStyle(document.querySelector('.sf-statement')).backgroundColor; return [...document.querySelectorAll('.sf-picopt')].map(x => getComputedStyle(x).backgroundColor === white).join(); }), 'true,true,false');   // only the learner's choice is filled
  assert.equal(await p.evaluate(() => { const i = __course.engine.current; return __course.state.data.m === i + 1; }), true);
  check('[CB-07 CB-08] Next opens when the Narrator has finished C2-09, and the feedback is not drawn again when it ends');
  await p.waitForTimeout(500);
  assert.deepEqual(await ended(p), { whyNot: WHY_NOT.r, bridge: BRIDGE, paid: true, dots: '1 true', word: '1 ' + grey, fill: '0', sides: ',correct,', names: ',correct,incorrect' });
  assert.equal(await p.evaluate(() => { const b = document.querySelector('.t-concept__bridge').getBoundingClientRect(), l = document.querySelector('.t-concept__left').getBoundingClientRect(), r = document.querySelector('.t-concept__right').getBoundingClientRect(); return b.top >= l.bottom - 1 && b.right <= r.left && b.width > 100; }), true);
  check('[CB-15] when the feedback has ended, the Opportunity side is dotted in the correct colour and the word is grey (the side the controls take away); the wrong choice\'s side is plain again while its name keeps the cross; the why-not line of the choice is under the body, and the bridge to Chapter 3 under the drawing');
  assert.deepEqual(await p.evaluate(() => ({ score: JSON.stringify(__course.state.data.s) === __lms.s, sent: __course.scorm.log.slice(__lms.n).filter(l => /SetValue\("cmi\.(core\.)?(score|interactions|objectives|success_status|completion_status|lesson_status)/.test(String(l))).length, any: __course.scorm.log.length > __lms.n })), { score: true, sent: 0, any: true });   // the answer was saved (suspend data and progress went out) but no score, interaction or status was set
  check('[CB-06] the answer is not scored and nothing about it goes to the LMS');
  // Replay after the answer: the feedback again, still no subtitle, nothing undone
  await p.click('[data-act="replay"]'); assert.deepEqual(await p.evaluate(() => { const sub = document.querySelector('.sf-subtitle'); return [__course.audio.playing, !sub || sub.hidden, document.querySelector('.sf-feedback').__same === true, document.querySelectorAll('.sf-triangle__side')[1].classList.contains('is-paid'), !document.querySelector('.t-concept__bridge').hidden]; }), [true, true, true, true, true]); await idle(p);
  check('[CB-07 AU-05] Replay after the answer replays the feedback with no subtitle bar and resets nothing');

  // later visits
  assert.deepEqual(await p.evaluate(() => { __course.engine.go(__course.engine.current); return [!document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), [...document.querySelectorAll('.sf-picopt')].map(x => x.getAttribute('data-state') || '-').join(), document.activeElement.tagName, __course.audio.playing]; }), [true, '-,-,incorrect', 'H1', true]);
  assert.deepEqual(await p.evaluate(() => { const sub = document.querySelector('.sf-subtitle'); return [!sub || sub.hidden, document.querySelector('[data-side="o"]').classList.contains('is-expected')]; }), [true, true]);
  assert.deepEqual(await ended(p), { whyNot: WHY_NOT.r, bridge: BRIDGE, paid: true, dots: '1 true', word: '1 ' + grey, fill: '0', sides: ',correct,', names: ',correct,incorrect' });
  await idle(p);
  check('[CB-08 CB-15] on a later visit the answer is marked, the payoff, the why-not line and the bridge are there at once, Next is open at once and the feedback plays again');
  assert.deepEqual(await p.evaluate(() => { const i = __course.engine.current; __course.state.data.m = i; __course.engine.go(i); return [!document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), document.getElementById('ftr-status').textContent, __course.audio.playing, document.querySelector('.t-concept__bridge').hidden]; }), [false, 'Listen to the feedback, then continue.', true, true]);
  await idle(p); assert.equal(await nextOpen(p), true); assert.equal((await ended(p)).bridge, BRIDGE);
  check('[CB-08] an answer saved before the feedback ended waits for the feedback again');

  // ---------- the right answer, from the keyboard ----------
  await held(p); for (const i of [0, 1, 2, 3, 4, 5]) await step(p, i); await end(p);
  await p.keyboard.press('Tab'); assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-side')), 'p'); await p.keyboard.press('Tab'); assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-side')), 'o');
  assert.equal(await p.evaluate(() => { const b = document.activeElement, c = getComputedStyle(b); return c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0; }), true);
  await p.keyboard.press('Space');
  const right = await p.evaluate(() => { const f = document.querySelector('.sf-feedback'); return { btns: [...document.querySelectorAll('.sf-picopt')].map(x => [x.textContent, x.getAttribute('data-state') || ''].join('|')), sides: [...document.querySelectorAll('.sf-triangle__side')].map(s => s.getAttribute('data-state') || '').join(), head: f.querySelector('.sf-feedback__head').textContent.trim(), cls: f.className, focus: document.activeElement.getAttribute('data-act'), whyNot: !!document.querySelector('.t-concept__whynot') }; });
  assert.deepEqual(right, { btns: ['1Pressure|', 'Opportunity, your answer, correct answerYour answer|correct', '3Rationalisation|'], sides: ',correct,', head: script['C2-07'], cls: 'sf-feedback sf-feedback--correct', focus: 'next', whyNot: false });
  await idle(p); assert.equal(await nextOpen(p), true); await p.waitForTimeout(500);
  assert.deepEqual(await ended(p), { whyNot: '', bridge: BRIDGE, paid: true, dots: '1 true', word: '1 ' + grey, fill: '0', sides: ',correct,', names: ',correct,' });
  // a wrong answer from the keyboard, with the feedback held: the payoff comes with the words of payoff.from, not before
  await held(p); for (const i of [0, 1, 2, 3, 4, 5]) await step(p, i); await end(p);
  await p.evaluate(() => { const A = __course.audio; A.play = function (lines, o) { window.__n = { lines, o }; }; });
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(() => [__course.state.data.a['c2-triangle'], document.querySelector('.sf-feedback__head').textContent.trim()].join()), 'p,' + script['C2-08']);
  const at = await p.evaluate(() => { const s = COURSE.built[2][0]; return SF.words.startOf(s.payoff.from, s.why.text); });
  assert.ok(at > 0.3 && at < 0.8, 'payoff.from at ' + at);
  await step(p, 1, at - 0.05); assert.equal((await ended(p)).paid, false);
  await step(p, 1, at); assert.deepEqual(await p.evaluate(() => [document.querySelectorAll('.sf-triangle__side')[1].classList.contains('is-paid'), document.querySelector('.t-concept__whynot').hidden, document.querySelector('.t-concept__bridge').hidden]), [true, true, true]);
  await end(p); await idle(p); assert.deepEqual([(await ended(p)).whyNot, (await ended(p)).bridge], [WHY_NOT.p, BRIDGE]);
  check('[CB-13 CB-06 CB-07 CB-15 CT-02] the question can be answered from the keyboard (Tab reaches the first answer and shows a focus mark; Space and Enter both answer): Opportunity is marked as the answer, the heading is "That’s right." (C2-07) with no why-not line, focus moves to Next; the Opportunity side goes dotted when the Narrator reaches "we can design our processes", and the why-not line and the bridge come when C2-09 ends');

  // ---------- for screen readers ----------
  await held(p); await step(p, 0); await step(p, 1);
  assert.deepEqual(await p.evaluate(() => { const s = COURSE.built[2][0], t = document.querySelector('.t-concept__left .sf-visually-hidden');
    return { tri: document.querySelector('.sf-triangle').getAttribute('aria-hidden'), lines: [...t.querySelectorAll('p')].map(x => x.textContent).join('|') === [s.open].concat(s.sides.map(x => x.vo), [s.all.vo]).map(l => 'Narrator: ' + l.text).join('|'),
      ideas: document.querySelector('.sf-ideas').getAttribute('aria-hidden'), sub: (() => { SF.chrome.subtitle(__n.lines[1]); return document.querySelector('.t-concept > .sf-subtitle').getAttribute('aria-hidden'); })(), pics: [...document.querySelectorAll('.sf-picopt__pic')].every(x => x.getAttribute('aria-hidden') === 'true') && [...document.querySelectorAll('#main img')].every(x => x.getAttribute('alt') === ''), h1: document.querySelectorAll('#main h1').length }; }),
    { tri: 'true', lines: true, ideas: 'true', sub: 'true', pics: true, h1: 1 });
  check('[CB-11] a screen reader meets every word once: the five lines of the build are listed as text; the triangle, the idea rows, the subtitle bar and the pictures are hidden from it; the screen has one main heading');

  // ---------- motion ----------
  const motion = (q) => q.evaluate(() => { const d = s => getComputedStyle(document.querySelector(s)); return [d('.sf-triangle__side:not(.is-waiting)').transitionDuration, d('.sf-triangle__fill').transitionDuration, d('.sf-triangle__word').transitionDuration, d('.sf-triangle__dots').transitionDuration, d('.sf-idea.is-arriving > *').animationName].join(' '); });
  assert.equal(await motion(p), '0.7s, 0.4s, 0.24s 0.4s 0.4s 0.4s sf-fade-in');
  assert.deepEqual(await p.evaluate(() => { const s = document.querySelector('.sf-triangle__side'), c = getComputedStyle(s); return [s.getAttribute('pathLength'), c.strokeDasharray, getComputedStyle(document.querySelector('.sf-picopt')).transitionDuration]; }), ['1', '1px', '0.16s, 0.16s']);
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.sf-triangle__side')).transitionTimingFunction.split('), ')[0]), 'cubic-bezier(0.65, 0, 0.35, 1');
  { const q = await page({ width: 1280, height: 720 }, { reducedMotion: 'reduce' }); await held(q); await step(q, 0); await step(q, 1);
    assert.equal(await motion(q), '0s 0s 0s 0s none'); assert.equal(await q.evaluate(() => getComputedStyle(document.querySelector('.sf-picopt')).transitionDuration), '0s');
    for (const i of [2, 3, 4, 5]) await step(q, i); await end(q);
    assert.equal(await q.evaluate(() => { const c = getComputedStyle(document.querySelector('.sf-ideas')); return c.visibility + ' ' + c.transitionDuration + ' ' + getComputedStyle(document.querySelector('.sf-picopts')).animationName; }), 'hidden 0s none'); await q.close(); }
  check('[CB-14 CB-05 SH-29] motion: a side draws along the whole of its length in 0.7 s, easing in and out; the fill, the word, the dotted side and an arriving idea fade, and the ideas fade out under the arriving question card; with reduced motion every change is immediate, the arriving answers and the colours of the answers too');

  assert.equal(checks(), 20, 'not every named check ran');
  assert.deepEqual(errors, []);
});

test('two columns: no scroll and the triangle never moves, from the start to the bridge, at nine windows @CB-12 @CB-15 @LY-01 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let n = 0;
  for (const [w, h] of [[1280, 720], [1280, 620], [1366, 640], [1024, 700], [1024, 620], [1024, 768], [1151, 720], [1200, 720], [1000, 700]]) { const q = await page({ width: w, height: h }); const seen = []; n++;
    const m = () => q.evaluate(() => { const r = document.querySelector('.sf-triangle').getBoundingClientRect(), f = document.querySelector('.t-concept').getBoundingClientRect(), last = [...document.querySelectorAll('.t-concept__right > *, .t-concept__bridge')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.getBoundingClientRect()).sort((a, b) => b.bottom - a.bottom)[0], sub = document.querySelector('.sf-subtitle');
      const ideas = [...document.querySelectorAll('.sf-idea')].filter(e => e.getBoundingClientRect().height > 0).pop(), under = ideas && sub && !sub.hidden ? sub.getBoundingClientRect().top - ideas.getBoundingClientRect().bottom : 99;
      const fit = [...document.querySelectorAll('.sf-picopt, .sf-idea, .sf-triangle__label')].filter(e => e.getBoundingClientRect().width > 0).every(e => { const r = e.getBoundingClientRect(); return [...e.querySelectorAll('span, h2, p')].every(t => { const b = t.getBoundingClientRect(); return !b.width || (b.right <= r.right + 0.5 && b.left >= r.left - 0.5); }); }), col = document.querySelector('.t-concept__right').getBoundingClientRect().left, nm = Math.max.apply(null, [...document.querySelectorAll('.sf-triangle__label')].map(l => l.getBoundingClientRect().right)), tight = [...document.querySelectorAll('.sf-picopt__name, .sf-triangle__name, .t-concept__bridge')].every(n => n.scrollWidth <= n.clientWidth + 1);
      return { fit: fit && tight && nm <= col - 16, scroll: document.documentElement.scrollHeight - innerHeight, tri: Math.round(r.left) + ',' + Math.round(r.top), inside: last.bottom <= f.bottom + 0.5, clear: under >= 0 }; });
    await held(q); await step(q, 0); seen.push(await m()); for (const i of [1, 2, 3]) await step(q, i);
    await q.evaluate(() => { const l = __n.lines.slice(0, 5).sort((a, b) => b.text.length - a.text.length)[0]; SF.chrome.subtitle({ speaker: l.speaker, text: l.text.slice(0, 140) }); });   // the longest cue of the build, on the screen with all three ideas
    assert.equal(await q.evaluate(() => { const e = document.querySelector('.t-concept > .sf-subtitle'); return !!e && !e.hidden && e.getBoundingClientRect().height > 20; }), true); seen.push(await m());
    await step(q, 4); await step(q, 5); await q.evaluate(() => SF.chrome.subtitle(__n.lines[5])); seen.push(await m());   // C2-06: the ideas with the question as the subtitle
    await end(q); seen.push(await m());
    await q.click('[data-side="p"]'); seen.push(await m()); await idle(q); await q.waitForTimeout(300); seen.push(await m());   // the longest feedback: a wrong answer with its why-not line, then the bridge
    assert.equal(await q.evaluate(() => !document.querySelector('.t-concept__bridge').hidden && !document.querySelector('.t-concept__whynot').hidden), true, w + '×' + h + ': no why-not line or bridge');
    assert.deepEqual(seen.map(s => s.scroll), [0, 0, 0, 0, 0, 0], w + '×' + h + ' scrolls'); assert.equal(new Set(seen.map(s => s.tri)).size, 1, w + '×' + h + ': the triangle moved ' + seen.map(s => s.tri).join(' | '));
    assert.equal(seen.every(s => s.inside), true, w + '×' + h + ': content runs out of the frame'); assert.equal(seen.every(s => s.fit), true, w + '×' + h + ': a name runs out of its box or into the other column'); assert.equal(seen.every(s => s.clear), true, w + '×' + h + ': the subtitle covers an idea');
    await q.close(); }
  assert.equal(n, 9);
  check('[CB-12 CB-15 LY-01] at 1280×720, 1280×620, 1366×640, 1024×700, 1024×620, 1024×768, 1151×720, 1200×720 and 1000×700 the page does not scroll at the start, with three ideas, while the question is spoken, with the answers, with the feedback or with the why-not line and the bridge; the triangle never moves, nothing leaves the frame, every name stays inside its box and at least 16 px clear of the other column, and the subtitle does not cover an idea');
  assert.equal(checks(), 1); assert.deepEqual(errors, []);
});

test('one column: the drawing first and still, one idea at a time, the side taken away shown, no idea during the question, the bridge last @CB-12 @CB-03 @CB-04 @CB-05 @CB-15 @LY-12 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let n = 0;
  for (const [w, h] of [[390, 780], [390, 664], [360, 640], [320, 568], [768, 1024], [820, 1180], [800, 600], [940, 700], [1010, 1366]]) { const q = await page({ width: w, height: h }); await held(q); const at = w + '×' + h; n++;
    const art = () => q.evaluate(() => { const r = document.querySelector('.sf-triangle__art').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)].join(); }); let art0 = null;
    const covers = () => q.evaluate(() => { const s = document.querySelector('.t-concept > .sf-subtitle'); if (!s || s.hidden) return ''; const r = s.getBoundingClientRect(); return [...document.querySelectorAll('.sf-triangle__art, .sf-triangle__name, .sf-idea')].filter(e => e.getBoundingClientRect().height > 0).filter(e => { const q = e.getBoundingClientRect(); return Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 4 && Math.min(q.right, r.right) - Math.max(q.left, r.left) > 4; }).map(e => e.className.split(' ')[0]).join(); });
    const inView = (sel, part) => q.evaluate(([sel, part]) => { const top = document.getElementById('hdr').getBoundingClientRect().bottom, bottom = document.getElementById('ftr').getBoundingClientRect().top, es = [...document.querySelectorAll(sel)].filter(e => e.getBoundingClientRect().height > 2);
      return es.length > 0 && es.every(e => { const r = e.getBoundingClientRect(); return r.top >= top - 1 && (part ? r.top <= bottom - part : r.bottom <= bottom + 1); }); }, [sel, part || 0]);
    const tidy = () => q.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.sf-picopt__name, .sf-triangle__name, .sf-idea__word')].filter(n => n.getBoundingClientRect().width > 0).every(n => { const r = n.getBoundingClientRect(), b = n.closest('.sf-picopt, .t-concept__left, .sf-idea').getBoundingClientRect(); return n.scrollWidth <= n.clientWidth + 1 && r.left >= b.left - 1 && r.right <= b.right + 1; }));
    const shown = () => q.evaluate(() => [...document.querySelectorAll('.sf-idea')].map(e => e.getBoundingClientRect().height > 0 ? 1 : 0).join(''));
    const bars = () => q.evaluate(() => Math.round(document.getElementById('hdr').getBoundingClientRect().top) + ',' + Math.round(document.getElementById('ftr').getBoundingClientRect().top));
    /* What arrives is brought into view by a smooth scroll and fades in, both run frame by frame. On a loaded runner WebKit can draw no frame
       for over a second (seen on CI, 3 Dec 2026), so no fixed wait is long enough: the arrival is waited for instead, 10 s at most. rest():
       the fades have ended (so frames are being drawn again) and the page has not moved for 300 ms. arrives(): inView, read until it holds. */
    const rest = async () => assert.equal(await q.evaluate(() => Promise.race([new Promise(done => setTimeout(() => done('still moving after 10 s'), 10000)), (async () => { await Promise.all(document.getAnimations().filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => {})));
      let y = scrollY, t = performance.now(); while (performance.now() - t < 300) { await new Promise(r => setTimeout(r, 50)); if (scrollY !== y) { y = scrollY; t = performance.now(); } } return 'at rest'; })()])), 'at rest', at + ': the page did not come to rest');
    const arrives = async (sel, part) => { const t = Date.now(); while (!(await inView(sel, part))) { if (Date.now() - t > 10000) return false; await q.waitForTimeout(50); } return true; };
    const bars0 = await bars();
    for (const i of [0, 1, 2, 3, 4]) { await step(q, i); await q.evaluate((i) => SF.chrome.subtitle(__n.lines[i]), i); await q.waitForTimeout(250);
      assert.equal(await q.evaluate(() => scrollY), 0, at + ': the page was moved during line ' + i); assert.equal(await inView('.sf-triangle__art'), true, at + ': the drawing is not in view during line ' + i);
      assert.equal(await inView('.t-concept > .sf-subtitle'), true, at + ': the subtitle is not in view during line ' + i); assert.equal(await tidy(), true, at + ': something is wider than its box during line ' + i);
      assert.equal(await shown(), ['000', '100', '010', '001', '001'][i], at + ': ideas shown during line ' + i);
      if (i === 1) art0 = await art(); if (i > 1) assert.equal(await art(), art0, at + ': the drawing changed place or size during line ' + i);
      if (w >= 360) assert.equal(await covers(), '', at + ': the subtitle covers the drawing or the idea during line ' + i);
      if (i === 3) assert.equal(await q.evaluate(() => [...document.querySelectorAll('.sf-triangle__pin')].filter(x => getComputedStyle(x).display !== 'none' && getComputedStyle(x).visibility !== 'hidden' && x.getBoundingClientRect().width >= 14).map(x => x.textContent).join('')), '123', at + ': each side does not carry its number'); }
    await step(q, 4, 0.5); assert.equal(await q.evaluate(() => scrollY), 0, at + ': the page was moved while a side was taken away');
    assert.equal(await shown(), '100', at + ': the idea of the side taken away is not the one shown');
    if (w >= 340 && w < 600) assert.deepEqual(await q.evaluate(() => [Math.round(document.querySelector('.sf-triangle__art').getBoundingClientRect().width), Math.min(...[...document.querySelectorAll('.sf-triangle__pin .sf-concept__num')].map(x => parseFloat(getComputedStyle(x).fontSize)))]), [w >= 390 ? 160 : 128, 12], at + ': the phone drawing is not 160 px (128 under 390 px) with 12 px numbers');
    await step(q, 5); await q.evaluate(() => SF.chrome.subtitle(__n.lines[5])); await q.waitForTimeout(250);
    assert.equal(await shown(), '000', at + ': an idea is shown while the question is spoken'); assert.equal(await art(), art0, at + ': the drawing moved while the question was spoken');
    assert.equal(await inView('.t-concept > .sf-subtitle'), true, at + ': the question\'s subtitle is not in view');
    await q.evaluate(() => SF.chrome.subtitle(null)); await end(q); await rest();
    assert.deepEqual(await q.evaluate(() => { const bs = [...document.querySelectorAll('.sf-picopt')].map(x => x.getBoundingClientRect()), c = document.querySelector('.sf-statement').getBoundingClientRect(), g = document.querySelector('.sf-picopts').getBoundingClientRect(), t = document.querySelector('.t-concept__left').getBoundingClientRect();
      return [t.bottom <= c.top && c.bottom <= g.top, innerWidth < 600 ? bs[1].top >= bs[0].bottom && bs[2].top >= bs[1].bottom && bs.every(x => x.width >= innerWidth - 40) : bs[0].top === bs[2].top, bs.every(x => x.height >= 44)]; }), [true, true, true], at + ': order or shape of the question and its answers');
    assert.equal(await art(), art0, at + ': the drawing changed place or size when the question came');
    assert.equal(await tidy(), true, at + ': a name is wider than its box'); assert.equal(await arrives('.sf-statement, .sf-picopt'), true, at + ': the question and its three answers are not all in view when the answers arrive');
    await q.evaluate(() => { const A = __course.audio; A.play = function (lines, o) { window.__n = { lines, o }; }; document.querySelector('[data-side="p"]').click(); }); await rest();   // the feedback held, so its place can be read while it plays
    assert.equal(await tidy(), true, at + ': a name is wider than its box after the answer'); assert.equal(await art(), art0, at + ': the drawing changed place or size after the answer');
    assert.equal(await arrives('.sf-picopt[data-state]'), true, at + ': the learner\'s choice is not in view after the answer'); assert.equal(await arrives('.sf-feedback', 100), true, at + ': the feedback has not come into view');
    if (w < 600) assert.deepEqual(await q.evaluate(() => { const c = document.querySelector('.sf-statement'); return [c.getBoundingClientRect().width <= 1, document.getElementById('cb-q').textContent.length > 20, [...document.querySelectorAll('.sf-picopt__pic')].every(x => getComputedStyle(x).display === 'none')]; }), [true, true, true], at + ': on a phone the answered question is not tucked away (still read) or an answer keeps its picture');
    await end(q); await rest();   // the feedback ends: the why-not line and the bridge arrive and are brought into view
    assert.equal(await q.evaluate(() => { const b = document.querySelector('.t-concept__bridge'), f = document.querySelector('.t-concept__fb'); return !b.hidden && b.getBoundingClientRect().top >= f.getBoundingClientRect().bottom && b.scrollWidth <= b.clientWidth + 1 && b.getBoundingClientRect().right <= innerWidth; }), true, at + ': the bridge is not after the feedback');
    if (w >= 360) assert.equal(await arrives('.t-concept__whynot, .t-concept__bridge'), true, at + ': the why-not line and the bridge are not in view when they arrive');
    assert.equal(await inView('.sf-feedback__head'), true, at + ': the top of the feedback left the view when the bridge arrived');   // at 320 × 568 the panel and the bridge do not fit together: the feedback's top wins
    assert.equal(await art(), art0, at + ': the drawing changed place or size with the bridge');
    if (w >= 768 && h >= 1000) assert.equal(await bars(), bars0, at + ': the header or the footer moved as the screen filled');
    await q.close(); }
  assert.equal(n, 9);
  check('[CB-12 CB-03 CB-04 CB-05 CB-15 LY-12] in one column (390×780, 390×664, 360×640, 320×568, 768×1024, 820×1180, 800×600, 940×700, 1010×1366): the page is not moved while the triangle builds, the drawing and the subtitle stay in view, the subtitle covers neither the drawing nor the idea (from 360 px), every side carries its number, one idea shows at a time (Pressure\'s while it is gone, none while the question is spoken); on a phone the drawing is 160 px with 12 px numbers; the drawing first, then the question, then its answers, and the drawing never changes place or size; rows on a phone and three across from 600 px, at least 44 px high; after the answer the choice stays in view and the feedback comes into view; on a phone the question is tucked away (still read) and the answers lose their pictures; the bridge comes after the feedback and, with the why-not line, is brought into view as they arrive; nothing is wider than the screen, and on a tall tablet the header and the footer do not move');
  assert.equal(checks(), 1); assert.deepEqual(errors, []);
});

test('very short windows, and the longest name chosen @CB-12 @CB-05 @LY-12 @SH-18', async ({ browser }) => {
  const errors = [], page = pager(browser, errors); let n = 0;
  /* a very short window: as the build starts the screen comes to the top of the window once; then the drawing, the idea being spoken and the subtitle are all in view, and the subtitle covers neither */
  for (const [w, h] of [[640, 360], [844, 390]]) { const q = await page({ width: w, height: h }); await held(q); const at = w + '×' + h; let y0 = null; n++;
    for (const i of [0, 1, 2, 3]) { await step(q, i); await q.evaluate((i) => SF.chrome.subtitle(__n.lines[i]), i); await q.waitForTimeout(350);
      if (i === 0) await q.evaluate(() => new Promise(done => { let y = scrollY, still = 0; (function frame() { if (scrollY === y) still++; else { still = 0; y = scrollY; } if (still >= 10) done(); else requestAnimationFrame(frame); })(); }));   // the smooth scroll to the top takes longer than 350 ms in Firefox: read the place once it has settled
      const v = await q.evaluate(() => { const s = document.querySelector('.t-concept > .sf-subtitle').getBoundingClientRect(), a = document.querySelector('.sf-triangle__art').getBoundingClientRect(), id = [...document.querySelectorAll('.sf-idea')].filter(e => e.getBoundingClientRect().height > 0)[0], r = id ? id.getBoundingClientRect() : a;
        const hit = (q) => Math.min(q.bottom, s.bottom) - Math.max(q.top, s.top) > 4; return { y: Math.round(scrollY), seen: a.top >= -1 && r.top >= -1 && r.bottom <= innerHeight + 1 && s.top >= 0 && s.bottom <= innerHeight + 1, covers: hit(a) || (id ? hit(r) : false) }; });
      if (i === 0) { y0 = v.y; assert.ok(y0 > 0, at + ': the screen was not brought to the top of the window'); } else assert.equal(v.y, y0, at + ': the page was moved during line ' + i + ' (scrollY ' + v.y + ', was ' + y0 + ')');
      assert.deepEqual([v.seen, v.covers], [true, false], at + ': drawing, idea and subtitle are not all in view and clear of each other during line ' + i); }
    await q.close(); }
  /* a very short window, back before answering: the question and all three answers are in view */
  for (const [w, h] of [[640, 360], [844, 390]]) { const q = await page({ width: w, height: h }); n++; await q.evaluate(() => { __course.state.data.a['c2-triangle'] = 'i'; }); await go(q); await q.waitForTimeout(400);
    assert.equal(await q.evaluate(() => [...document.querySelectorAll('.sf-statement, .sf-picopt')].every(e => { const r = e.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1; })), true, w + '×' + h + ': on a return the question and its answers are not all in view'); await q.close(); }
  /* the longest name chosen: "Your answer" stays inside its button at every width, and the name is not cut */
  for (const [w, h] of [[320, 568], [360, 640], [375, 667], [390, 664], [600, 800], [768, 1024], [1024, 700], [1280, 720]]) { const q = await page({ width: w, height: h }); n++; await go(q); await q.waitForSelector('.sf-picopt:not([disabled])');
    await q.evaluate(() => document.querySelector('[data-side="r"]').click()); await q.waitForTimeout(300);
    assert.deepEqual(await q.evaluate(() => { const b = document.querySelector('.sf-picopt[data-state]'), r = b.getBoundingClientRect(), y = b.querySelector('.sf-picopt__you').getBoundingClientRect(), n = b.querySelector('.sf-picopt__name');
      const nr = n.getBoundingClientRect(), line = innerWidth >= 600 || Math.abs((y.top + y.bottom) / 2 - (nr.top + nr.bottom) / 2) < 4;   // on a phone, with the pictures gone, the badge stays on the name's line
      return [y.left >= r.left && y.right <= r.right + 0.5 && y.top >= r.top && y.bottom <= r.bottom + 0.5, n.scrollWidth <= n.clientWidth + 1, document.documentElement.scrollWidth <= innerWidth, line]; }), [true, true, true, true], w + '×' + h + ': "Your answer" leaves its button or drops under the name, or the name is cut');
    await q.close(); }
  assert.equal(n, 12);
  check('[CB-12 CB-05 LY-12] at 640×360 and 844×390 the screen comes to the top of the window once as the build starts, and the drawing, the idea and the subtitle are then all in view and clear of each other; on a return the question and all three answers are in view; with the longest name chosen "Your answer" stays inside its button from 320 to 1280 px');
  assert.equal(checks(), 1); assert.deepEqual(errors, []);
});
