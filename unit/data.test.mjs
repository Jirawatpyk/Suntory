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
  c.by('c2-triangle').answer = 'x'; c.by('c7-vote-1').expected = 'yes'; c.by('c3-inbox').requests[1].vo.text += ' More.'; c.by('c3-key').vo[0].text = '';
  q.options = q.options.slice(0, 3); S.push({ id: 'c7-vote-2', template: 'nothing', chapter: 7, title: 'Twice' });
  c.w.COURSE.timing = { 'C2-05': [[4, 'words that are not there']], 'ZZ-99': [[1, 'x']] };
  const list = c.check(), told = c.seen.length;
  expect(has(list, 'c2-triangle', /answer is not one of the sides/, true)).toBe(true);
  expect(has(list, 'c7-vote-1', /expected must be a or n/, true)).toBe(true);
  expect(has(list, 'c3-inbox', /do not add up/, false)).toBe(true);
  expect(has(list, 'c3-key', /line 1 needs an id and a text/, true)).toBe(true);
  expect(has(list, 'a-q1', /needs 4 options/, true)).toBe(true);
  expect(has(list, 'c7-vote-2', /used twice/, false)).toBe(true);
  expect(has(list, 'c7-vote-2', /no template "nothing"/, true)).toBe(true);
  expect(has(list, 'C2-05', /timing/)).toBe(true);
  expect(has(list, 'ZZ-99', /no line with this id/)).toBe(true);
  expect(c.seen.some(m => /^Screen c2-triangle \(concept\): answer is not one of the sides/.test(m))).toBe(true);
  expect(told).toBeGreaterThanOrEqual(9);
  c.check();
  expect(c.seen).toHaveLength(told);   // told once, not again on the next check
});

test('[SH-31] data of the wrong shape (a missing request, a list where words should be, a number where lines should be) is reported and does not stop the course', () => {
  const c = course();
  c.by('c3-inbox').requests[0] = null; c.by('c2-triangle').answer = 'o'; c.by('c2-triangle').sides[0].words = ['a', 'b'];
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

test('[SH-31 CB-15] the concept\'s payoff, why-not lines, bridge and fact are checked: words not in C2-09, a side with no why-not line, an empty bridge and a fact with no source each stop the screen', () => {
  const cases = [[s => { s.payoff.from = 'words that are not there'; }, /payoff\.from must be words from line C2-09/],
    [s => { delete s.whyNot.r; }, /whyNot needs a line for every side that is not the answer \(r\)/],
    [s => { s.bridge = ' '; }, /the bridge must be a line of text/],
    [s => { delete s.fact.source; }, /the fact under the feedback needs its text and its source/]];
  let n = 0;
  for (const [spoil, re] of cases) { const c = course(); spoil(c.by('c2-triangle')); expect(has(c.check(), 'c2-triangle', re, true), String(re)).toBe(true); n++; }
  expect(n).toBe(4);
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
