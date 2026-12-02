/* T08 Concept build, with the Chapter 2 screen. Usage: node test/concept.cjs  (needs Playwright)
   The build is stepped by hand: the test takes the narration's hooks (onLine, onProgress, onEnd) and calls them, so each moment can
   be looked at. The feedback and the returns run on the course's own (fast) narration. */
const { chromium } = require('./browser.cjs'); const path = require('path'); const fs = require('fs'); const assert = require('assert');
(async () => {
  const base = 'file://' + path.resolve(__dirname, '../src/index.html?fast=1');
  const script = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/vo-script-v1.2.json'), 'utf8')).lines.map(l => [l.id, l.text]));
  const b = await chromium.launch(); const errors = [];
  const ok = (name) => console.log('  ok  ' + name);
  const page = async (vp, opts) => { const c = await b.newContext(Object.assign({ viewport: vp }, opts || {})); const p = await c.newPage();
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(String(e)));
    await p.goto(base); await p.click('#gate-go'); return p; };
  const ID = 'c2-triangle';
  const go = (p) => p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, ID);
  /* open the screen for the first time with the narration held: the hooks are kept in __n and called by step() */
  const held = (p) => p.evaluate((id) => { const A = __course.audio; if (!A.__play) A.__play = A.play; A.play = function (lines, o) { window.__n = { lines, o }; };
    delete __course.state.data.a[id]; const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = i; __course.engine.go(i); return __n.lines.map(l => l.id).join(); }, ID);
  const step = (p, i, f) => p.evaluate(([i, f]) => { if (f === undefined) __n.o.onLine(__n.lines[i], i); else __n.o.onProgress(__n.lines[i], i, f); }, [i, f]);
  const end = (p) => p.evaluate(() => { __course.audio.play = __course.audio.__play; const cb = __n.o.onEnd; __n.o.onEnd = null; cb(); });
  const idle = p => p.waitForFunction(() => !__course.audio.playing);
  const nextOpen = p => p.evaluate(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
  const status = p => p.textContent('#ftr-status');
  const see = (p) => p.evaluate(() => { const vis = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && c.visibility !== 'hidden' && c.display !== 'none'; }, q = s => [...document.querySelectorAll(s)];
    return { sides: q('.sf-triangle__side').map(s => s.classList.contains('is-waiting') ? '-' : s.classList.contains('is-removed') ? 'x' : (s.getAttribute('data-state') || 'on')).join(),
      names: q('.sf-triangle__label').map(l => vis(l) ? l.textContent : '-').join(), full: document.querySelector('.sf-triangle').classList.contains('is-full'),
      ideas: q('.sf-idea').map(l => !vis(l) ? 'gone' : l.classList.contains('is-waiting') ? '-' : (l.classList.contains('is-current') ? '>' : '') + l.querySelector('.sf-concept__title').textContent).join(),
      card: vis(document.querySelector('.sf-statement')), opts: vis(document.querySelector('.sf-picopts')), fb: !!document.querySelector('.sf-feedback') }; });

  // ---------- the data ----------
  let p = await page({ width: 1280, height: 720 });
  const data = await p.evaluate(() => { const s = COURSE.built[2][0]; return { n: COURSE.built[2].length, id: s.id, keys: s.sides.map(x => x.key).join(''), names: s.sides.map(x => x.name).join(), answer: s.answer, away: s.all.takeAway, source: s.source,
    lines: [s.open].concat(s.sides.map(x => x.vo), [s.all.vo, s.ask, s.right, s.wrong, s.why]).map(l => l.id).join(), pics: new Set(s.sides.map(x => x.pic)).size,
    words: s.sides.every(x => x.words.split(' · ').every(w => (' ' + x.vo.text.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ') + ' ').includes(' ' + w.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' '))) }; });
  assert.deepEqual(data, { n: 1, id: ID, keys: 'por', names: 'Pressure,Opportunity,Rationalisation', answer: 'o', away: 'p', source: 'Based on Donald R. Cressey (1953)', lines: 'C2-01,C2-02,C2-03,C2-04,C2-05,C2-06,C2-07,C2-08,C2-09', pics: 3, words: true });
  ok('[CB-02 CB-03 AU-10] Chapter 2 data: one screen, lines C2-01 to C2-09, three sides in the order Pressure, Opportunity, Rationalisation, each with its own picture and key words from its line; the answer is Opportunity and the side taken away is Pressure');

  // ---------- the build, moment by moment ----------
  assert.equal(await held(p), 'C2-01,C2-02,C2-03,C2-04,C2-05,C2-06');
  const start = await p.evaluate(() => { const o = document.querySelector('.sf-picopt'); o.click(); return { h1: document.querySelector('#main h1').textContent, focus: document.activeElement.tagName, saved: __course.state.data.a['c2-triangle'] || '', track: getComputedStyle(document.querySelector('.sf-triangle__track')).strokeWidth, buttons: [...document.querySelectorAll('#main button')].filter(x => x.getBoundingClientRect().width > 0).length }; });
  assert.deepEqual(start, { h1: 'The fraud triangle', focus: 'H1', saved: '', track: '16px', buttons: 0 });
  assert.deepEqual(await see(p), { sides: '-,-,-', names: '-,-,-', full: false, ideas: '-,-,-', card: false, opts: false, fb: false });
  assert.equal(await status(p), 'Listen, then answer.'); assert.equal(await nextOpen(p), false);
  await p.keyboard.press('Tab'); assert.equal(await p.evaluate(() => !!document.activeElement.closest('#main')), false);
  ok('[CB-01 SH-04] the screen opens with the track and three empty places: no side, name or idea can be seen, nothing in it can be pressed or reached with Tab, Next is locked with "Listen, then answer."');
  await step(p, 0); assert.deepEqual((await see(p)).sides, '-,-,-');
  await step(p, 1); assert.deepEqual(await see(p), { sides: 'on,-,-', names: '1Pressure,-,-', full: false, ideas: '>Pressure,-,-', card: false, opts: false, fb: false });
  await step(p, 2); assert.deepEqual(await see(p), { sides: 'on,on,-', names: '1Pressure,2Opportunity,-', full: false, ideas: 'Pressure,>Opportunity,-', card: false, opts: false, fb: false });
  await step(p, 3); assert.deepEqual(await see(p), { sides: 'on,on,on', names: '1Pressure,2Opportunity,3Rationalisation', full: false, ideas: 'Pressure,Opportunity,>Rationalisation', card: false, opts: false, fb: false });
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.sf-idea')].map(l => [l.querySelector('.sf-concept__num').textContent, l.querySelector('.sf-concept__text').textContent === COURSE.built[2][0].sides[+l.querySelector('.sf-concept__num').textContent - 1].words, l.querySelector('img').naturalWidth > 0].join()).join(';')), '1,true,true;2,true,true;3,true,true');
  ok('[CB-02] C2-02, C2-03 and C2-04 each bring their side, name and idea, in the order Pressure, Opportunity, Rationalisation; each idea has its number, key words and a picture that loads; the one being spoken is the current one');
  await step(p, 4); assert.deepEqual(await see(p), { sides: 'on,on,on', names: '1Pressure,2Opportunity,3Rationalisation', full: true, ideas: 'Pressure,Opportunity,Rationalisation', card: false, opts: false, fb: false });
  await p.waitForTimeout(500); await p.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => {}))));   // on a slow runner the fade can be a hair from its end at 500 ms
  assert.deepEqual(await p.evaluate(() => { const w = document.querySelector('.sf-triangle__word'), f = document.querySelector('.sf-triangle__fill'); return [w.textContent, getComputedStyle(w).opacity, getComputedStyle(f).opacity]; }), ['Fraud', '1', '1']);
  await step(p, 4, 0.2); assert.equal((await see(p)).sides, 'on,on,on');
  await step(p, 4, 0.4); assert.deepEqual([(await see(p)).sides, (await see(p)).full], ['x,on,on', false]);
  await p.waitForTimeout(500); assert.deepEqual(await p.evaluate(() => { const o = s => getComputedStyle(document.querySelector(s)).opacity; return [o('.sf-triangle__side.is-removed'), o('.sf-triangle__dots'), o('.sf-triangle__word'), o('.sf-triangle__fill'), document.querySelector('.sf-triangle__label--pressure').classList.contains('is-removed'), document.querySelectorAll('.sf-triangle__label.is-removed').length]; }), ['0', '1', '0', '0', true, 1]);
  await step(p, 4, 1); assert.equal((await see(p)).sides, 'x,on,on');
  ok('[CB-03] with C2-05 the triangle fills and reads "Fraud"; from "Take one side away" the Pressure side is dotted and the fill and the word are gone, never the Opportunity side');
  await step(p, 5); assert.equal(await p.evaluate(() => { const l = document.querySelector('.sf-ideas'), c = getComputedStyle(l); return [l.classList.contains('is-leaving'), c.position, l.getAttribute('aria-hidden'), c.transitionProperty].join(' '); }), 'true absolute true opacity, visibility');
  await p.waitForTimeout(350); const asked = await see(p);   // the ideas fade out (0.24 s) while the card fades in
  assert.deepEqual(asked, { sides: 'on,on,on', names: '1Pressure,2Opportunity,3Rationalisation', full: true, ideas: 'gone,gone,gone', card: true, opts: false, fb: false });
  assert.equal(await p.evaluate(() => { document.querySelector('.sf-picopt').click(); return document.getElementById('cb-q').textContent + '|' + (__course.state.data.a['c2-triangle'] || ''); }), script['C2-06'] + '|');
  await p.keyboard.press('Tab'); assert.equal(await p.evaluate(() => !!document.activeElement.closest('.sf-picopts')), false);
  ok('[CB-03 CB-04] with C2-06 the side, the fill and the word are back and the ideas give way to the question card with the line\'s words; the answers are not on the screen and cannot be pressed or reached');

  // Replay while it builds: back to the empty triangle
  await step(p, 2); await step(p, 0);
  assert.deepEqual(await see(p), { sides: '-,-,-', names: '-,-,-', full: false, ideas: '-,-,-', card: false, opts: false, fb: false });
  ok('[CB-10] Replay while the triangle builds starts it again from the empty triangle');
  for (const i of [1, 2, 3, 4, 5]) await step(p, i);

  // the question has been asked
  await p.evaluate(() => { window.__said = []; const say = SF.chrome.announce; SF.chrome.announce = function (t) { if (t) __said.push(t); return say.apply(this, arguments); }; });
  await p.evaluate(() => { window.__f = document.activeElement; });
  await end(p);
  assert.deepEqual(await p.evaluate(() => { const g = document.querySelector('.sf-picopts'), bs = [...g.querySelectorAll('.sf-picopt')], s = COURSE.built[2][0].sides, sub = document.querySelector('.sf-subtitle');
    return { arriving: g.classList.contains('is-arriving'), group: g.getAttribute('role') + ' ' + g.getAttribute('aria-labelledby'), text: bs.map(x => x.textContent).join(), open: bs.every(x => !x.disabled), marks: g.querySelectorAll('.sf-mark').length,
      pics: bs.every((x, i) => x.querySelector('img').getAttribute('src').split('?')[0] === s[i].pic), focus: document.activeElement === __f && !document.activeElement.closest('.sf-picopts'), replay: document.querySelector('[data-act="replay"]').getAttribute('aria-disabled'), play: document.querySelector('[data-act="pause"]').getAttribute('aria-disabled'), sub: !sub || sub.hidden, saved: __course.state.data.a['c2-triangle'], said: __said.join('|') }; }),
    { arriving: true, group: 'group cb-q', text: '1Pressure,2Opportunity,3Rationalisation', open: true, marks: 0, pics: true, focus: true, replay: 'true', play: 'true', sub: true, saved: 'i', said: 'Choose a part of the triangle.' });
  await p.click('[data-act="replay"]', { force: true }); await p.click('[data-act="pause"]', { force: true }); assert.deepEqual(await p.evaluate(() => { const sub = document.querySelector('.sf-subtitle'); return [__course.audio.playing, !sub || sub.hidden, document.activeElement.closest('.sf-picopts') === null]; }), [false, true, true]);
  assert.equal(await status(p), 'Choose a part of the triangle.'); assert.equal(await nextOpen(p), false);
  ok('[CB-05 CB-10 AU-07 SH-04] when C2-06 ends the three answers arrive with the same pictures, numbers and names in the same order, open and unmarked; focus stays where it was, the subtitle is cleared, Next is locked with "Choose a part of the triangle.", it is announced, and Replay and Play are unavailable and do nothing when pressed');
  await p.evaluate(() => { __n.o.onLine(__n.lines[0], 0); __n.o.onProgress(__n.lines[4], 4, 0.9); }); await p.waitForTimeout(350);
  await p.waitForFunction(() => [...document.querySelectorAll('.sf-idea')].every(e => getComputedStyle(e).visibility === 'hidden' || getComputedStyle(e).display === 'none'), null, { timeout: 3000 }).catch(() => {});   // the ideas' fade can outlast 350 ms on a loaded runner; if they never go, the check below fails
  assert.deepEqual(await see(p), { sides: 'on,on,on', names: '1Pressure,2Opportunity,3Rationalisation', full: true, ideas: 'gone,gone,gone', card: true, opts: true, fb: false });
  ok('[CB-10] once the answers are on the screen, a replayed line changes neither the triangle nor the answers');
  const boxes = () => p.evaluate(() => { const r = s => { const b = document.querySelector(s).getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top)].join(); }; return r('.sf-triangle') + ' ' + r('.sf-statement') + ' ' + (document.documentElement.scrollHeight - innerHeight); });
  await p.waitForTimeout(400); const before = await boxes();   // after the card's fade-in

  // coming back before answering
  assert.equal(await p.evaluate(() => { __course.engine.go(__course.engine.current); return [__course.audio.playing, document.querySelector('.sf-picopts').classList.contains('is-arriving'), document.activeElement.tagName, document.getElementById('ftr-status').textContent].join(); }), 'false,false,H1,Choose a part of the triangle.');
  assert.deepEqual(await see(p), { sides: 'on,on,on', names: '1Pressure,2Opportunity,3Rationalisation', full: true, ideas: 'gone,gone,gone', card: true, opts: true, fb: false });
  for (const bad of ['x', 7, { p: 1 }, null]) assert.equal(await p.evaluate((v) => { __course.state.data.a['c2-triangle'] = v; __course.engine.go(__course.engine.current); const g = document.querySelector('.sf-picopts'); const r = [!!document.querySelector('.sf-feedback'), g.hidden, __course.audio.playing, document.getElementById('ftr-status').textContent].join(); __course.audio.stop(); return r; }, bad), 'false,true,true,Listen, then answer.');   // not an answer and not "heard": the screen starts from the beginning
  await p.evaluate(() => { __course.state.data.a['c2-triangle'] = 'i'; __course.engine.go(__course.engine.current); });
  ok('[CB-09] the question is heard once: coming back before answering shows the complete triangle, the question and the open answers and replays nothing; saved data that is not an answer counts as no answer');

  // ---------- a wrong answer ----------
  await p.evaluate(() => { __said.length = 0; window.__lms = { n: __course.scorm.log.length, s: JSON.stringify(__course.state.data.s) }; });
  await p.evaluate(() => { document.querySelector('[data-side="r"]').click(); document.querySelector('[data-side="o"]').click(); document.querySelector('.sf-feedback').__same = true;
    window.__after = { playing: __course.audio.playing, status: document.getElementById('ftr-status').textContent, locked: document.querySelector('[data-act="next"]').hasAttribute('aria-disabled') }; });   // the second click must not change the answer; what follows it is read in the same step (in fast mode the feedback is over within a moment)
  const wrong = await p.evaluate(() => { const bs = [...document.querySelectorAll('.sf-picopt')], f = document.querySelector('.sf-feedback'), sub = document.querySelector('.sf-subtitle');
    return { btns: bs.map(x => [x.textContent, x.disabled, x.getAttribute('data-state') || (x.classList.contains('is-expected') ? 'expected' : ''), x.querySelectorAll('.sf-mark svg').length].join('|')), sides: [...document.querySelectorAll('.sf-triangle__side')].map(s => s.getAttribute('data-state') || '').join(),
      names: [...document.querySelectorAll('.sf-triangle__label')].map(l => (l.getAttribute('data-state') || '') + ':' + l.querySelectorAll('.sf-mark svg').length + ':' + l.textContent).join(), fills: bs.map(x => getComputedStyle(x).backgroundColor === getComputedStyle(document.querySelector('.sf-statement')).backgroundColor).join(),
      head: f.querySelector('.sf-feedback__head').textContent.trim(), body: f.querySelector('.sf-feedback__body').textContent, fact: f.querySelector('.sf-feedback__fact').textContent, cls: f.className, saved: __course.state.data.a['c2-triangle'], focus: document.activeElement.getAttribute('data-act'), sub: !sub || sub.hidden, playing: __after.playing, said: __said.join('|'),
      under: f.getBoundingClientRect().top >= document.querySelector('.sf-picopts').getBoundingClientRect().bottom }; });
  assert.deepEqual(wrong.btns, ['1Pressure|true||0', 'Opportunity, correct answer|true|expected|1', 'Rationalisation, your answer, not correctYour answer|true|incorrect|1']); assert.equal(wrong.sides, ',correct,incorrect'); assert.equal(wrong.saved, 'r');
  /* said in words, not by the fill alone: one badge, on the learner's choice; the numbers on the sides (shown below 1220 px) have become the marks */
  assert.deepEqual(await p.evaluate(() => ({ you: [...document.querySelectorAll('.sf-picopt')].map(b => { const y = b.querySelector('.sf-picopt__you'); return y ? y.textContent + (y.getAttribute('aria-hidden') === 'true' ? '' : ' (read twice)') : ''; }).join('|'), pins: [...document.querySelectorAll('.sf-triangle__pin')].map(x => x.querySelectorAll('.sf-mark svg').length + (x.querySelector('.sf-mark--correct') ? 'c' : x.querySelector('.sf-mark--incorrect') ? 'x' : '')).join(), wide: getComputedStyle(document.querySelector('.sf-triangle__pin')).display,
    leads: [...document.querySelectorAll('.sf-idea__lead')].map(x => x.textContent).join('|') })), { you: '||Your answer', pins: '0,1c,1x', wide: 'none', leads: 'Something the person feels they can’t share|A chance to act without being checked|The story people tell themselves' });
  assert.equal(wrong.names, ':0:1Pressure,correct:1:Opportunity,incorrect:1:Rationalisation');
  ok('[CB-06] one press answers and cannot be changed; it is saved at once; the wrong choice is filled and marked with a cross and hidden words; Opportunity is marked as the answer with a tick, outlined on a white fill (only one button looks chosen); the two sides are coloured and their names beside the triangle carry the same tick and cross');
  assert.deepEqual([wrong.head, wrong.body, wrong.cls, wrong.focus, wrong.sub, wrong.playing, wrong.said, wrong.under], [script['C2-08'], script['C2-09'], 'sf-feedback sf-feedback--incorrect', 'next', true, true, script['C2-08'] + ' ' + script['C2-09'] + ' In more than half of cases, internal controls were lacking or overridden. Source: ACFE, Occupational Fraud 2026: A Report to the Nations.', true]);
  assert.equal(wrong.fact, 'In more than half of cases, internal controls were lacking or overridden. Source:\u00a0ACFE, Occupational Fraud 2026: A Report to the Nations'); assert.equal(Object.values(script).some(t => t.includes('more than half')), false, 'the figure is in a recorded line');
  assert.deepEqual(await p.evaluate(() => [__after.status, __after.locked]), ['Listen to the feedback, then continue.', true]);
  assert.equal(await boxes(), before);
  ok('[CB-07 CB-12 AU-01] the feedback is under the answers: "Not quite." (C2-08) as its heading and C2-09 as its body, word for word, then the ACFE figure with its source as on-screen text that no recorded line holds; all of it announced once, with no subtitle bar; focus moves to Next; the triangle and the question have not moved and the page does not scroll');
  await idle(p); assert.equal(await nextOpen(p), true);
  assert.equal(await p.evaluate(() => document.querySelector('.sf-feedback').__same === true), true);
  await p.waitForTimeout(300); assert.equal(await p.evaluate(() => { const white = getComputedStyle(document.querySelector('.sf-statement')).backgroundColor; return [...document.querySelectorAll('.sf-picopt')].map(x => getComputedStyle(x).backgroundColor === white).join(); }), 'true,true,false');   // only the learner's choice is filled
  assert.equal(await p.evaluate(() => { const i = __course.engine.current; return __course.state.data.m === i + 1; }), true);
  ok('[CB-07 CB-08] Next opens when the Narrator has finished C2-09, and the feedback is not drawn again when it ends');
  assert.deepEqual(await p.evaluate(() => ({ score: JSON.stringify(__course.state.data.s) === __lms.s, sent: __course.scorm.log.slice(__lms.n).filter(l => /SetValue\("cmi\.(core\.)?(score|interactions|objectives|success_status|completion_status|lesson_status)/.test(String(l))).length, any: __course.scorm.log.length > __lms.n })), { score: true, sent: 0, any: true });   // the answer was saved (suspend data and progress went out) but no score, interaction or status was set
  ok('[CB-06] the answer is not scored and nothing about it goes to the LMS');
  // Replay after the answer: the feedback again, still no subtitle
  await p.click('[data-act="replay"]'); assert.deepEqual(await p.evaluate(() => { const sub = document.querySelector('.sf-subtitle'); return [__course.audio.playing, !sub || sub.hidden, document.querySelector('.sf-feedback').__same === true]; }), [true, true, true]); await idle(p);
  ok('[CB-07 AU-05] Replay after the answer replays the feedback with no subtitle bar and resets nothing');

  // later visits
  assert.deepEqual(await p.evaluate(() => { __course.engine.go(__course.engine.current); return [!document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), [...document.querySelectorAll('.sf-picopt')].map(x => x.getAttribute('data-state') || '-').join(), document.activeElement.tagName, __course.audio.playing]; }), [true, '-,-,incorrect', 'H1', true]);
  assert.deepEqual(await p.evaluate(() => { const sub = document.querySelector('.sf-subtitle'); return [!sub || sub.hidden, document.querySelector('[data-side="o"]').classList.contains('is-expected')]; }), [true, true]);
  await idle(p);
  ok('[CB-08] on a later visit the answer is marked, Next is open at once and the feedback plays again');
  assert.deepEqual(await p.evaluate(() => { const i = __course.engine.current; __course.state.data.m = i; __course.engine.go(i); return [!document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), document.getElementById('ftr-status').textContent, __course.audio.playing]; }), [false, 'Listen to the feedback, then continue.', true]);
  await idle(p); assert.equal(await nextOpen(p), true);
  ok('[CB-08] an answer saved before the feedback ended waits for the feedback again');

  // ---------- the right answer, from the keyboard ----------
  await held(p); for (const i of [0, 1, 2, 3, 4, 5]) await step(p, i); await end(p);
  await p.keyboard.press('Tab'); assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-side')), 'p'); await p.keyboard.press('Tab'); assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-side')), 'o');
  assert.equal(await p.evaluate(() => { const b = document.activeElement, c = getComputedStyle(b); return c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0; }), true);
  await p.keyboard.press('Space');
  const right = await p.evaluate(() => { const f = document.querySelector('.sf-feedback'); return { btns: [...document.querySelectorAll('.sf-picopt')].map(x => [x.textContent, x.getAttribute('data-state') || ''].join('|')), sides: [...document.querySelectorAll('.sf-triangle__side')].map(s => s.getAttribute('data-state') || '').join(), head: f.querySelector('.sf-feedback__head').textContent.trim(), cls: f.className, focus: document.activeElement.getAttribute('data-act') }; });
  assert.deepEqual(right, { btns: ['1Pressure|', 'Opportunity, your answer, correct answerYour answer|correct', '3Rationalisation|'], sides: ',correct,', head: script['C2-07'], cls: 'sf-feedback sf-feedback--correct', focus: 'next' });
  await idle(p); assert.equal(await nextOpen(p), true);
  await held(p); for (const i of [0, 1, 2, 3, 4, 5]) await step(p, i); await end(p); await p.keyboard.press('Tab'); await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(() => [__course.state.data.a['c2-triangle'], document.querySelector('.sf-feedback__head').textContent.trim()].join()), 'p,' + script['C2-08']); await idle(p);
  ok('[CB-13 CB-06 CB-07 CT-02] the question can be answered from the keyboard (Tab reaches the first answer and shows a focus mark; Space and Enter both answer): Opportunity is marked as the answer, the heading is "That’s right." (C2-07), focus moves to Next');

  // ---------- for screen readers ----------
  await held(p); await step(p, 0); await step(p, 1);
  assert.deepEqual(await p.evaluate(() => { const s = COURSE.built[2][0], t = document.querySelector('.t-concept__left .sf-visually-hidden'), ideas = [...document.querySelectorAll('.sf-idea')];
    return { tri: document.querySelector('.sf-triangle').getAttribute('aria-hidden'), lines: [...t.querySelectorAll('p')].map(x => x.textContent).join('|') === [s.open].concat(s.sides.map(x => x.vo), [s.all.vo]).map(l => 'Narrator: ' + l.text).join('|'),
      ideas: document.querySelector('.sf-ideas').getAttribute('aria-hidden'), sub: (() => { SF.chrome.subtitle(__n.lines[1]); return document.querySelector('.t-concept > .sf-subtitle').getAttribute('aria-hidden'); })(), pics: [...document.querySelectorAll('.sf-picopt__pic')].every(x => x.getAttribute('aria-hidden') === 'true') && [...document.querySelectorAll('#main img')].every(x => x.getAttribute('alt') === ''), h1: document.querySelectorAll('#main h1').length }; }),
    { tri: 'true', lines: true, ideas: 'true', sub: 'true', pics: true, h1: 1 });
  ok('[CB-11] a screen reader meets every word once: the five lines of the build are listed as text; the triangle, the idea rows, the subtitle bar and the pictures are hidden from it; the screen has one main heading');

  // ---------- motion ----------
  const motion = (q) => q.evaluate(() => { const d = s => getComputedStyle(document.querySelector(s)); return [d('.sf-triangle__side:not(.is-waiting)').transitionDuration, d('.sf-triangle__fill').transitionDuration, d('.sf-triangle__word').transitionDuration, d('.sf-triangle__dots').transitionDuration, d('.sf-idea.is-arriving > *').animationName].join(' '); });
  assert.equal(await motion(p), '0.7s, 0.4s, 0.24s 0.4s 0.4s 0.4s sf-fade-in');
  assert.deepEqual(await p.evaluate(() => { const s = document.querySelector('.sf-triangle__side'), c = getComputedStyle(s); return [s.getAttribute('pathLength'), c.strokeDasharray, getComputedStyle(document.querySelector('.sf-picopt')).transitionDuration]; }), ['1', '1px', '0.16s, 0.16s']);
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.sf-triangle__side')).transitionTimingFunction.split('), ')[0]), 'cubic-bezier(0.65, 0, 0.35, 1');
  { const q = await page({ width: 1280, height: 720 }, { reducedMotion: 'reduce' }); await held(q); await step(q, 0); await step(q, 1);
    assert.equal(await motion(q), '0s 0s 0s 0s none'); assert.equal(await q.evaluate(() => getComputedStyle(document.querySelector('.sf-picopt')).transitionDuration), '0s');
    await step(q, 5); assert.equal(await q.evaluate(() => { const c = getComputedStyle(document.querySelector('.sf-ideas')); return c.visibility + ' ' + c.transitionDuration; }), 'hidden 0s'); await step(q, 1);
    for (const i of [2, 3, 4, 5]) await step(q, i); await end(q); assert.equal(await q.evaluate(() => getComputedStyle(document.querySelector('.sf-picopts')).animationName), 'none'); await q.context().close(); }
  ok('[CB-14 CB-05 SH-29] motion: a side draws along the whole of its length in 0.7 s, easing in and out; the fill, the word, the dotted side and an arriving idea fade, and the ideas fade out under the arriving question card; with reduced motion every change is immediate, the arriving answers and the colours of the answers too');

  // ---------- layout ----------
  for (const [w, h] of [[1280, 720], [1280, 620], [1366, 640], [1024, 700], [1024, 620], [1024, 768], [1151, 720], [1200, 720], [1000, 700]]) { const q = await page({ width: w, height: h }); const seen = [];
    const m = () => q.evaluate(() => { const r = document.querySelector('.sf-triangle').getBoundingClientRect(), f = document.querySelector('.t-concept').getBoundingClientRect(), last = [...document.querySelectorAll('.t-concept__right > *')].filter(e => e.getBoundingClientRect().height > 0).pop().getBoundingClientRect(), sub = document.querySelector('.sf-subtitle');
      const ideas = [...document.querySelectorAll('.sf-idea')].filter(e => e.getBoundingClientRect().height > 0).pop(), under = ideas && sub && !sub.hidden ? sub.getBoundingClientRect().top - ideas.getBoundingClientRect().bottom : 99;
      const fit = [...document.querySelectorAll('.sf-picopt, .sf-idea, .sf-triangle__label')].filter(e => e.getBoundingClientRect().width > 0).every(e => { const r = e.getBoundingClientRect(); return [...e.querySelectorAll('span, h2, p')].every(t => { const b = t.getBoundingClientRect(); return !b.width || (b.right <= r.right + 0.5 && b.left >= r.left - 0.5); }); }), col = document.querySelector('.t-concept__right').getBoundingClientRect().left, nm = Math.max.apply(null, [...document.querySelectorAll('.sf-triangle__label')].map(l => l.getBoundingClientRect().right)), tight = [...document.querySelectorAll('.sf-picopt__name, .sf-triangle__name')].every(n => n.scrollWidth <= n.clientWidth + 1);
      return { fit: fit && tight && nm <= col - 16, scroll: document.documentElement.scrollHeight - innerHeight, tri: Math.round(r.left) + ',' + Math.round(r.top), inside: last.bottom <= f.bottom + 0.5, clear: under >= 0 }; });
    await held(q); await step(q, 0); seen.push(await m()); for (const i of [1, 2, 3]) await step(q, i);
    await q.evaluate(() => { const l = __n.lines.slice(0, 5).sort((a, b) => b.text.length - a.text.length)[0]; SF.chrome.subtitle({ speaker: l.speaker, text: l.text.slice(0, 140) }); });   // the longest cue of the build, on the screen with all three ideas
    assert.equal(await q.evaluate(() => { const e = document.querySelector('.t-concept > .sf-subtitle'); return !!e && !e.hidden && e.getBoundingClientRect().height > 20; }), true); seen.push(await m()); await step(q, 4); await step(q, 5); await end(q); seen.push(await m());
    await q.click('[data-side="p"]'); seen.push(await m());
    assert.deepEqual(seen.map(s => s.scroll), [0, 0, 0, 0], w + '×' + h + ' scrolls'); assert.equal(new Set(seen.map(s => s.tri)).size, 1, w + '×' + h + ': the triangle moved ' + seen.map(s => s.tri).join(' | '));
    assert.equal(seen.every(s => s.inside), true, w + '×' + h + ': content runs out of the frame'); assert.equal(seen.every(s => s.fit), true, w + '×' + h + ': a name runs out of its box or into the other column'); assert.equal(seen.every(s => s.clear), true, w + '×' + h + ': the subtitle covers an idea');
    await q.context().close(); }
  ok('[CB-12 LY-01] at 1280×720, 1280×620, 1366×640, 1024×700, 1024×620, 1024×768, 1151×720, 1200×720 and 1000×700 the page does not scroll at the start, with three ideas, with the answers or with the feedback; the triangle never moves, nothing leaves the frame, every name stays inside its box and at least 16 px clear of the other column, and the subtitle does not cover an idea');
  // one column: phones, and tablets held upright (under 1024 px wide)
  for (const [w, h] of [[390, 780], [390, 664], [360, 640], [320, 568], [768, 1024], [820, 1180], [800, 600], [940, 700], [1010, 1366]]) { const q = await page({ width: w, height: h }); await held(q); const at = w + '×' + h;
    const art = () => q.evaluate(() => { const r = document.querySelector('.sf-triangle__art').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)].join(); }); let art0 = null;
    const covers = () => q.evaluate(() => { const s = document.querySelector('.t-concept > .sf-subtitle'); if (!s || s.hidden) return ''; const r = s.getBoundingClientRect(); return [...document.querySelectorAll('.sf-triangle__art, .sf-triangle__name, .sf-idea')].filter(e => e.getBoundingClientRect().height > 0).filter(e => { const q = e.getBoundingClientRect(); return Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 4 && Math.min(q.right, r.right) - Math.max(q.left, r.left) > 4; }).map(e => e.className.split(' ')[0]).join(); });
    const inView = (sel, part) => q.evaluate(([sel, part]) => { const top = document.getElementById('hdr').getBoundingClientRect().bottom, bottom = document.getElementById('ftr').getBoundingClientRect().top, es = [...document.querySelectorAll(sel)].filter(e => e.getBoundingClientRect().height > 0);
      return es.length > 0 && es.every(e => { const r = e.getBoundingClientRect(); return r.top >= top - 1 && (part ? r.top <= bottom - part : r.bottom <= bottom + 1); }); }, [sel, part || 0]);
    const tidy = () => q.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.sf-picopt__name, .sf-triangle__name, .sf-idea__word')].filter(n => n.getBoundingClientRect().width > 0).every(n => { const r = n.getBoundingClientRect(), b = n.closest('.sf-picopt, .t-concept__left, .sf-idea').getBoundingClientRect(); return n.scrollWidth <= n.clientWidth + 1 && r.left >= b.left - 1 && r.right <= b.right + 1; }));
    const bars = () => q.evaluate(() => Math.round(document.getElementById('hdr').getBoundingClientRect().top) + ',' + Math.round(document.getElementById('ftr').getBoundingClientRect().top));
    const bars0 = await bars();
    for (const i of [0, 1, 2, 3, 4]) { await step(q, i); await q.evaluate((i) => SF.chrome.subtitle(__n.lines[i]), i); await q.waitForTimeout(250);
      assert.equal(await q.evaluate(() => scrollY), 0, at + ': the page was moved during line ' + i); assert.equal(await inView('.sf-triangle__art'), true, at + ': the drawing is not in view during line ' + i);
      assert.equal(await inView('.t-concept > .sf-subtitle'), true, at + ': the subtitle is not in view during line ' + i); assert.equal(await tidy(), true, at + ': something is wider than its box during line ' + i);
      assert.equal(await q.evaluate(() => [...document.querySelectorAll('.sf-idea')].map(e => e.getBoundingClientRect().height > 0 ? 1 : 0).join('')), ['000', '100', '010', '001', '001'][i], at + ': ideas shown during line ' + i);
      if (i === 1) art0 = await art(); if (i > 1) assert.equal(await art(), art0, at + ': the drawing changed place or size during line ' + i);
      if (w >= 360) assert.equal(await covers(), '', at + ': the subtitle covers the drawing or the idea during line ' + i);
      if (i === 3) assert.equal(await q.evaluate(() => [...document.querySelectorAll('.sf-triangle__pin')].filter(x => getComputedStyle(x).display !== 'none' && getComputedStyle(x).visibility !== 'hidden' && x.getBoundingClientRect().width >= 14).map(x => x.textContent).join('')), '123', at + ': each side does not carry its number'); }
    await step(q, 4, 0.5); assert.equal(await q.evaluate(() => scrollY), 0, at + ': the page was moved while a side was taken away');
    await q.evaluate(() => SF.chrome.subtitle(null)); await step(q, 5); await q.waitForTimeout(400); await end(q); await q.waitForTimeout(700);
    assert.deepEqual(await q.evaluate(() => { const bs = [...document.querySelectorAll('.sf-picopt')].map(x => x.getBoundingClientRect()), c = document.querySelector('.sf-statement').getBoundingClientRect(), g = document.querySelector('.sf-picopts').getBoundingClientRect(), t = document.querySelector('.t-concept__left').getBoundingClientRect();
      return [t.bottom <= c.top && c.bottom <= g.top, innerWidth < 600 ? bs[1].top >= bs[0].bottom && bs[2].top >= bs[1].bottom && bs.every(x => x.width >= innerWidth - 40) : bs[0].top === bs[2].top, bs.every(x => x.height >= 44)]; }), [true, true, true], at + ': order or shape of the question and its answers');
    assert.equal(await art(), art0, at + ': the drawing changed place or size when the question came');
    assert.equal(await tidy(), true, at + ': a name is wider than its box'); assert.equal(await inView('.sf-statement, .sf-picopt'), true, at + ': the question and its three answers are not all in view when the answers arrive');
    await q.evaluate(() => document.querySelector('[data-side="p"]').click()); await q.waitForTimeout(800);
    assert.equal(await tidy(), true, at + ': a name is wider than its box after the answer'); assert.equal(await art(), art0, at + ': the drawing changed place or size after the answer');
    assert.equal(await inView('.sf-picopt[data-state]'), true, at + ': the learner\'s choice is not in view after the answer'); assert.equal(await inView('.sf-feedback', 100), true, at + ': the feedback has not come into view');
    if (w >= 768 && h >= 1000) assert.equal(await bars(), bars0, at + ': the header or the footer moved as the screen filled');
    await q.context().close(); }
  /* a very short window: as the build starts the screen comes to the top of the window once; then the drawing, the idea being spoken and the subtitle are all in view, and the subtitle covers neither */
  for (const [w, h] of [[640, 360], [844, 390]]) { const q = await page({ width: w, height: h }); await held(q); const at = w + '×' + h; let y0 = null;
    for (const i of [0, 1, 2, 3]) { await step(q, i); await q.evaluate((i) => SF.chrome.subtitle(__n.lines[i]), i); await q.waitForTimeout(350);
      if (i === 0) await q.evaluate(() => new Promise(done => { let y = scrollY, still = 0; (function frame() { if (scrollY === y) still++; else { still = 0; y = scrollY; } if (still >= 10) done(); else requestAnimationFrame(frame); })(); }));   // the smooth scroll to the top takes longer than 350 ms in Firefox: read the place once it has settled
      const v = await q.evaluate((i) => { const s = document.querySelector('.t-concept > .sf-subtitle').getBoundingClientRect(), a = document.querySelector('.sf-triangle__art').getBoundingClientRect(), id = [...document.querySelectorAll('.sf-idea')].filter(e => e.getBoundingClientRect().height > 0)[0], r = id ? id.getBoundingClientRect() : a;
        const hit = (q) => Math.min(q.bottom, s.bottom) - Math.max(q.top, s.top) > 4; return { y: Math.round(scrollY), seen: a.top >= -1 && r.top >= -1 && r.bottom <= innerHeight + 1 && s.top >= 0 && s.bottom <= innerHeight + 1, covers: hit(a) || (id ? hit(r) : false) }; }, i);
      if (i === 0) { y0 = v.y; assert.ok(y0 > 0, at + ': the screen was not brought to the top of the window'); } else assert.equal(v.y, y0, at + ': the page was moved during line ' + i + ' (scrollY ' + v.y + ', was ' + y0 + ')');
      assert.deepEqual([v.seen, v.covers], [true, false], at + ': drawing, idea and subtitle are not all in view and clear of each other during line ' + i); }
    await q.context().close(); }
  /* a very short window, back before answering: the question and all three answers are in view */
  for (const [w, h] of [[640, 360], [844, 390]]) { const q = await page({ width: w, height: h }); await q.evaluate(() => { __course.state.data.a['c2-triangle'] = 'i'; }); await go(q); await q.waitForTimeout(400);
    assert.equal(await q.evaluate(() => [...document.querySelectorAll('.sf-statement, .sf-picopt')].every(e => { const r = e.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1; })), true, w + '×' + h + ': on a return the question and its answers are not all in view'); await q.context().close(); }
  /* the longest name chosen: "Your answer" stays inside its button at every width, and the name is not cut */
  for (const [w, h] of [[320, 568], [360, 640], [375, 667], [390, 664], [600, 800], [768, 1024], [1024, 700], [1280, 720]]) { const q = await page({ width: w, height: h }); await go(q); await q.waitForSelector('.sf-picopt:not([disabled])');
    await q.evaluate(() => document.querySelector('[data-side="r"]').click()); await q.waitForTimeout(300);
    assert.deepEqual(await q.evaluate(() => { const b = document.querySelector('.sf-picopt[data-state]'), r = b.getBoundingClientRect(), y = b.querySelector('.sf-picopt__you').getBoundingClientRect(), n = b.querySelector('.sf-picopt__name');
      return [y.left >= r.left && y.right <= r.right + 0.5 && y.top >= r.top && y.bottom <= r.bottom + 0.5, n.scrollWidth <= n.clientWidth + 1, document.documentElement.scrollWidth <= innerWidth]; }), [true, true, true], w + '×' + h + ': "Your answer" leaves its button, or the name is cut');
    await q.context().close(); }
  ok('[CB-12 CB-05 LY-12] in one column (390×780, 390×664, 360×640, 320×568, 768×1024, 820×1180, 800×600, 940×700, 1010×1366): the page is not moved while the triangle builds, the drawing and the subtitle stay in view, the subtitle covers neither the drawing nor the idea (from 360 px), every side carries its number, one idea shows at a time (the last one stays until the question); the drawing first, then the question, then its answers, and the drawing never changes place or size; rows on a phone and three across from 600 px, at least 44 px high; with the longest name chosen \"Your answer\" stays inside its button from 320 to 1280 px; at 640×360 and 844×390 the screen comes to the top of the window once as the build starts, and the drawing, the idea and the subtitle are then all in view and clear of each other; the question and all three answers are in view when they arrive; after the answer the choice stays in view and the feedback comes into view; no name is wider than its box, nothing is wider than the screen, and on a tall tablet the header and the footer do not move');

  assert.deepEqual(errors, []); ok('[SH-18] no console errors');
  await b.close(); console.log('All concept tests passed.');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
