// The course data check (src/js/engine.js, SF.engine.check): run at load, it reports every screen that is wrong, with the screen's id.
import { test, expect } from 'vitest';
import { load } from './course.mjs';

/* the whole course, not booted; console.error is collected, as the check writes each problem there */
function course() {
  const seen = [];
  const w = load({ course: true, before: w => { w.console.error = m => seen.push(String(m)); } });
  const by = id => w.COURSE.screens.find(s => s.id === id);
  return { w, seen, by, check: () => w.SF.engine.check() };
}
const has = (list, id, re, stop) => list.some(x => x.id === id && re.test(x.text) && (stop === undefined || x.stop === stop));

test('[SH-31] the shipped data has no problem', () => {
  const c = course();
  expect(c.check()).toEqual([]);
  expect(c.seen).toEqual([]);
});

test('[SH-31] a wrong answer key, a bad vote, an empty line, a short question, a repeated id, an unknown template and a wrong timing entry are each reported once with the screen’s id', () => {
  const c = course(), S = c.w.COURSE.screens, q = c.by('a-q1');
  c.by('c2-ask').answer = 'x'; c.by('c7-vote-1').expected = 'yes'; c.by('c3-inbox').requests[1].vo.text += ' More.'; c.by('c3-key').vo[0].text = '';
  q.options = q.options.slice(0, 3); S.push({ id: 'c7-vote-2', template: 'nothing', chapter: 7, title: 'Twice' });
  c.w.COURSE.timing = { 'C2-05': [[4, 'words that are not there']], 'ZZ-99': [[1, 'x']] };
  const list = c.check(), told = c.seen.length;
  expect(has(list, 'c2-ask', /answer is not one of the sides/, true)).toBe(true);
  expect(has(list, 'c7-vote-1', /expected must be a or n/, true)).toBe(true);
  expect(has(list, 'c3-inbox', /do not add up/, false)).toBe(true);
  expect(has(list, 'c3-key', /line 1 needs an id and a text/, true)).toBe(true);
  expect(has(list, 'a-q1', /needs 4 options/, true)).toBe(true);
  expect(has(list, 'c7-vote-2', /used twice/, false)).toBe(true);
  expect(has(list, 'c7-vote-2', /no template "nothing"/, true)).toBe(true);
  expect(has(list, 'C2-05', /timing/)).toBe(true);
  expect(has(list, 'ZZ-99', /no line with this id/)).toBe(true);
  expect(c.seen.some(m => /^Screen c2-ask \(triangle\): answer is not one of the sides/.test(m))).toBe(true);
  expect(told).toBeGreaterThanOrEqual(9);
  c.check();
  expect(c.seen).toHaveLength(told);   // told once, not again on the next check
});

test('[SH-31] data of the wrong shape (a missing request, a list where words should be, a number where lines should be) is reported and does not stop the course', () => {
  const c = course();
  c.by('c3-inbox').requests[0] = null; c.by('c2-triangle').sides[0].words = ['a', 'b'];
  c.by('c4-meet').vo.forEach(l => { if (l.traits) l.traits.items = 'Careful'; }); c.by('a-q2').feedback = null; c.by('c7-vote-3').vo = 7;
  c.w.COURSE.timing = { 'C2-05': [null], 'C2-02': 'soon' };
  let list = [];
  expect(() => { list = c.check(); }).not.toThrow();
  for (const id of ['c3-inbox', 'c2-triangle', 'c4-meet', 'a-q2', 'c7-vote-3']) expect(list.some(x => x.id === id && x.stop), id).toBe(true);
  expect(list.filter(x => /timing/.test(x.text))).toHaveLength(2);
});

test('[SH-31] a side with no lead line is reported', () => {
  const c = course();
  delete c.by('c2-triangle').sides[2].lead;
  expect(c.check().filter(x => x.id === 'c2-triangle' && /no lead line/.test(x.text)).length).toBeGreaterThanOrEqual(1);
});

test('[SH-31 CB-10] the fraud triangle\'s payoff, why-not lines, bridge and fact are checked: words not in C2-09, a side with no why-not line, an empty bridge and a fact with no source each stop the screen', () => {
  const cases = [[s => { s.payoff.from = 'words that are not there'; }, /payoff\.from must be words from line C2-09/],
    [s => { delete s.whyNot.r; }, /whyNot needs a line for every side that is not the answer \(r\)/],
    [s => { s.bridge = ' '; }, /the bridge must be a line of text/],
    [s => { delete s.fact.source; }, /the fact under the feedback needs its text and its source/]];
  let n = 0;
  for (const [spoil, re] of cases) { const c = course(); spoil(c.by('c2-ask')); expect(has(c.check(), 'c2-ask', re, true), String(re)).toBe(true); n++; }
  expect(n).toBe(4);
});

test('[SH-31 MO-20] the fraud triangle\'s pictures and parts are checked: a picture with no glow, a box outside the picture and an unknown part stop the screen; a side taken away that is the answer stops it; a placeholder and a side taken away that is not a side are reported', () => {
  const cases = [[s => { delete s.sides[0].spot.glow; }, /a spot picture needs far, near and glow/, true],
    [s => { s.sides[1].spot.box = [0.4, 0.5, 1.2, 0.6]; }, /needs spot\.box/, true],
    [s => { s.part = 'build'; }, /part must be "form" or "ask"/, true],
    [s => { s.sides[2].spot = { ph: 'FT2-R', box: [0.4, 0.2, 0.6, 0.5] }; }, /the picture is a placeholder \(FT2-R\)/, false],
    [s => { s.all.takeAway = 'x'; }, /the side taken away must be a side/, true]];
  let n = 0;
  for (const [spoil, re, stop] of cases) { const c = course(), s = JSON.parse(JSON.stringify(c.by('c2-triangle'))); Object.assign(c.by('c2-triangle'), s); spoil(c.by('c2-triangle')); expect(has(c.check(), 'c2-triangle', re, stop), String(re)).toBe(true); n++; }
  expect(n).toBe(5);
  const c = course(); c.by('c2-triangle').all.takeAway = 'o';   // the sides are shared with c2-ask, whose answer is Opportunity
  expect(has(c.check(), 'c2-triangle', /must not be the answer of c2-ask/, true)).toBe(true);
  expect(course().check().filter(x => /^c2-/.test(x.id))).toEqual([]);
});

test('[LY-21 LY-22] the course data check warns for a text over its limit (screens and chapters), for a crop not written "x% y%", and for a crop still called "at" or "bgAt"', () => {
  const c = course(), L = c.w.SF.engine.limits;
  const v = c.by('c7-vote-1'); v.statement = 'x'.repeat(L.statement + 1); v.crop = 'centre';
  const q = c.by('a-q4'); q.picture = { src: q.picture.src, at: '50% 50%' };
  c.w.COURSE.chapters[0].intro = 'y'.repeat(L['chapter sentence'] + 5);
  const list = c.check(), w = list.map(x => x.id + ': ' + x.text);
  expect(w.some(x => x.startsWith('c7-vote-1: statement is ' + (L.statement + 1)))).toBe(true);
  expect(w.some(x => /c7-vote-1: screen\.crop must be/.test(x))).toBe(true);
  expect(w.some(x => /a-q4: screen\.picture: "at" is now called "crop"/.test(x))).toBe(true);
  expect(w.some(x => x.startsWith('chapter 1: chapter sentence is'))).toBe(true);
  expect(list.every(x => !x.stop)).toBe(true);
});

test('[SH-31 IB-02 SC-05] the Chapter 3 additions are checked: a quote with an unmatched mark or words not in the email, a Pause step without the other two, a heading over points that is not in the line, a requests panel for a screen that is not an inbox, a heading or a moment not in their sources', () => {
  const c = course(), ib = c.by('c3-inbox'), br = c.by('c3-bridge').vo[0];
  ib.requests[0].quote = ['“…[I know you haven’t looked]…', '[unmatched']; ib.requests[1].quote = ['“…[words that are not in the email]…”'];
  ib.requests[2].check = undefined; ib.requests[2].ask = undefined;
  br.traits[1].label = 'A heading nobody says';
  const list = c.check();
  expect(has(list, 'c3-inbox', /request 1: a quote has unmatched \[ \]/, true)).toBe(true);
  expect(has(list, 'c3-inbox', /request 2: the quote "words that are not in the email" is not in the email/, false)).toBe(true);
  expect(has(list, 'c3-inbox', /request 3: pause needs check and ask/, true)).toBe(true);
  expect(has(list, 'c3-bridge', /the label "A heading nobody says" of line C3-01 must be words from the line/, false)).toBe(true);
  const d = course(), l = d.by('c3-bridge').vo[0];
  l.inbox = { screen: 'c3-key', head: 'Five requests are waiting', at: 'Let us begin' };
  const two = d.check();
  expect(has(two, 'c3-bridge', /inbox.screen must be an inbox screen/, true)).toBe(true);
  expect(has(two, 'c3-bridge', /inbox heading of line C3-01 is not words from the chapter's opening sentence/, false)).toBe(true);
  expect(has(two, 'c3-bridge', /inbox.at of line C3-01 is not in the line/, false)).toBe(true);
  const e = course(); e.by('c3-bridge').vo[0].inbox.head = undefined;
  expect(has(e.check(), 'c3-bridge', /the requests panel needs its head/, true)).toBe(true);
});

test('[SC-01 SC-06] the Chapter 4 additions are checked: a storyboard trait with no text or a cue not in its line, a cut that is not a ratio, a character’s place in a cut that is not a share of the width', () => {
  const c = course(), meet = c.by('c4-meet'), trust = c.by('c4-trust');
  meet.vo[0].traits.items[3] = { text: 'Never takes leave', at: 'She never rests' }; meet.vo[0].traits.items.push({ at: 'Reliable' });
  trust.cut = { phone: '16/9;color:red', upright: '3 / 0' }; meet.cast[0].cut = { upright: 155 };
  const list = c.check();
  expect(has(list, 'c4-meet', /the trait "Never takes leave" of line C4-01: its cue "She never rests" is not in the line/, false)).toBe(true);
  expect(has(list, 'c4-meet', /a trait of line C4-01 has no text/, false)).toBe(true);
  expect(has(list, 'c4-trust', /screen\.cut\.phone must be a ratio such as "3 \/ 2"/, true)).toBe(true);
  expect(has(list, 'c4-trust', /screen\.cut\.upright must be a ratio such as "3 \/ 2"/, true)).toBe(true);
  expect(has(list, 'c4-meet', /cast\[0\]\.cut\.upright must be a number from 0 to 100/, true)).toBe(true);
});

test('[SH-31 LY-07] a scene place that is missing, not a number or out of range stops the screen; a character may run past the picture\'s edge (c4-trust) and traits under a card need no place', () => {
  const cases = [
    ['c4-meet', s => { s.vo[1].bubble.left = '57'; }, /line C4-02: bubble\.left must be a number from 0 to 90: "57"/],
    ['c3-bridge', s => { s.vo[0].lesson.top = 300; }, /line C3-01: lesson\.top must be a number from 0 to 95: 300/],
    ['c4-meet', s => { delete s.vo[0].traits.upright.left; }, /line C4-01: traits\.upright\.left must be a number/],
    ['c3-key', s => { s.vo.find(l => l.lesson).lesson.width = -5; }, /lesson\.width must be a number above 0, up to 100: -5/],
    ['c3-bridge', s => { s.vo[0].tag = null; }, /line C3-01: tag needs a place/],
    ['c4-meet', s => { delete s.cast[0].height; }, /cast\[0\]\.height must be a number above 0, up to 400/],
    ['c4-trust', s => { s.cast[0].bottom = 120; }, /cast\[0\]\.bottom must be a number that keeps part of the character in the picture: 120/],
    ['c4-trust', s => { s.cast[0].bottom = -172; }, /cast\[0\]\.bottom must be a number that keeps part of the character in the picture: -172/],
    ['c4-meet', s => { s.cast[0].shadow.width = 0; }, /cast\[0\]\.shadow must be \{ left, width \}/],
    ['c4-meet', s => { s.cast[0].left = 140; }, /cast\[0\]\.left must be a number from 0 to 100: 140/]];
  let n = 0;
  for (const [id, spoil, re] of cases) { const c = course(); spoil(c.by(id)); expect(has(c.check(), id, re, true), String(re)).toBe(true); n++; }
  expect(n).toBe(10);
  const ok = course().check();   // as built: c4-trust's Erica runs from −80 % to 92 % of the picture; its C4-05 traits sit under the card with no place
  expect(has(ok, 'c4-trust', /cast\[0\]\.bottom|traits/)).toBe(false);
});

test('[SC-07] traits under a lesson card need one group and an earlier line that keeps its lesson', () => {
  const ok = course().check();
  expect(has(ok, 'c4-trust', /under a lesson card/, true)).toBe(false);   // as built: C4-04 keeps its card, C4-05 has one group under it
  const c = course(), trust = c.by('c4-trust');
  trust.vo[0].keep = false;   // the card goes with its line: nothing to sit under
  expect(has(c.check(), 'c4-trust', /the traits of line C4-05 are under a lesson card: they must be one group, after a line that keeps its lesson/, true)).toBe(true);
  const d = course(), t2 = d.by('c4-trust');
  t2.vo[1].traits = [t2.vo[1].traits, { items: ['Some may seem routine'] }];   // two groups
  expect(has(d.check(), 'c4-trust', /under a lesson card/, true)).toBe(true);
  const e = course(), m = e.by('c4-meet');
  m.vo[0].traits.under = true;   // the first line: no card before it
  expect(has(e.check(), 'c4-meet', /the traits of line C4-01 are under a lesson card/, true)).toBe(true);
});

test('[SC-07] traits under their own line’s lesson card (c3-bridge): any number of groups, the first says so, its top below the card’s', () => {
  expect(has(course().check(), 'c3-bridge', /the traits of line C3-01/, true)).toBe(false);   // as built: two groups under C3-01's own card, at 38%
  const c = course(), g = c.by('c3-bridge').vo[0].traits;
  g[0].under = false; g[1].under = true;   // only a later group says so
  expect(has(c.check(), 'c3-bridge', /the traits of line C3-01 are under a lesson card: the first group says so/, true)).toBe(true);
  for (const top of [2, 3, 'low', 101]) {   // above or level with the card's top (3), or not a share of the picture
    const d = course(); d.by('c3-bridge').vo[0].traits[0].top = top;
    expect(has(d.check(), 'c3-bridge', /under their own lesson card, top must be a number below the card’s top/, true)).toBe(true); }
  const f = course(); f.by('c3-bridge').vo[0].lesson.text = 'Let’s see how you handle a busy morning.';   // the lesson last: its points would come first
  expect(has(f.check(), 'c3-bridge', /the lesson must be spoken before them/, true)).toBe(true);
  const e = course(); delete e.by('c3-bridge').vo[0].traits[0].top;   // no top: 12 px under the card, as under a kept card
  expect(has(e.check(), 'c3-bridge', /the traits of line C3-01/, true)).toBe(false);
});

test('[SC-01] a trait in the storyboard’s words, which no line speaks, is word for word in storyboard v5.2', async () => {
  const { readFileSync } = await import('node:fs'), norm = t => t.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const board = norm(readFileSync(new URL('../docs/content/storyboard-v5.2.md', import.meta.url), 'utf8')), c = course(), found = [];
  c.w.COURSE.screens.forEach(sc => (Array.isArray(sc.vo) ? sc.vo : []).forEach(l => (!l || !l.traits ? [] : [].concat(l.traits)).forEach(g => g.items.forEach(t => { if (typeof t === 'object') found.push(t.text); }))));
  expect(found.length).toBeGreaterThan(0);
  found.forEach(t => expect(board.includes(norm(t)), t).toBe(true));
});

test('[SC-11] [SC-12] [SC-13] [MO-16] a picture in depths: a surface out of the picture or of an unknown kind, a bad calendar, layers with a moving patch, a grade or moment out of range and a bad reflection frame each stop the screen', () => {
  const c = course(), s4 = c.by('c5-scene-4'), s6 = c.by('c5-scene-6'), s1 = c.by('c5-scene-1'), r = c.by('c5-reflect');
  s4.surfaces[0].quad[2] = [2200, 512];                                         // past the picture's right edge (2128)
  s4.surfaces.push({ kind: 'poster', w: 10, h: 10, quad: [[0, 0], [1, 0], [1, 1], [0, 1]], layer: 'near', said: 'x' });
  s4.surfaces[0].rows[0].mark = 'gone';
  s6.surfaces = [Object.assign({}, s6.surfaces[0], { cols: [0, 51, 112], note: { text: 'x', col: 9, row: 0 } })];
  s1.detail = { clip: 'media/video/x', x: 1, y: 1, w: 2, h: 2 }; s1.grade = 7;
  c.by('c5-scene-2').moment = { n: 7, of: 6, label: 'Moment 7 of 6' };
  r.frames[0].pos = '78% 60%; color: red'; r.frames[1].pos = '780% 60%';
  const list = c.check();
  expect(has(list, 'c5-scene-4', /quad must be four corners/, true)).toBe(true);
  expect(has(list, 'c5-scene-4', /kind must be one of/, true)).toBe(true);
  expect(has(list, 'c5-scene-4', /rows\[0\] must be/, true)).toBe(true);
  expect(has(list, 'c5-scene-6', /a calendar needs month, 7 days, 8 cols/, true)).toBe(true);
  expect(has(list, 'c5-scene-6', /note must be/, true)).toBe(true);
  expect(has(list, 'c5-scene-1', /layers do not go together/, true)).toBe(true);
  expect(has(list, 'c5-scene-1', /grade must be/, true)).toBe(true);
  expect(has(list, 'c5-scene-2', /moment must be/, true)).toBe(true);
  expect(has(list, 'c5-reflect', /frames\[0\] must be/, true)).toBe(true);
  expect(has(list, 'c5-reflect', /frames\[1\] must be/, true)).toBe(true);
});

test('[CA-08 AU-28] a case screen with a missing field, lines out of order or a stray line with no voice is stopped, words not in their line warn; a line with no id must be marked silent', () => {
  const c = course(), one = c.by('c6-case-1'), two = c.by('c6-case-2'), three = c.by('c6-case-3');
  delete one.heading; two.points[0].at = 'words that are not there'; three.lessonAt = 1;
  c.by('c4-meet').vo.push({ speaker: 'Erica', text: 'A line with no id.' });
  const list = c.check();
  expect(has(list, 'c6-case-1', /needs heading/, true)).toBe(true);
  expect(has(list, 'c6-case-2', /point 1: at must be words of the case line/, false)).toBe(true);   // a word not in its line warns, as on a scene
  expect(has(list, 'c6-case-3', /the lesson after the case/, true)).toBe(true);
  expect(has(list, 'c4-meet', /line 4 needs an id and a text \(a line with no voice: silent, and no id\)/, true)).toBe(true);
  const d = course(), t = d.by('c6-case-2');
  t.saysAt = -1;   // Jamie's line with no voice is no longer the teller's line
  expect(has(d.check(), 'c6-case-2', /a line with no voice is the teller's line/, true)).toBe(true);
  const e = course(); e.by('c6-case-2').vo[0].id = 'C6-99';   // silent and an id: one or the other
  expect(has(e.check(), 'c6-case-2', /line 1 needs an id and a text/, true)).toBe(true);
});
