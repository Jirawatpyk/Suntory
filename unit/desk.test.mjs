// Chapter 3's desk inbox (src/js/desk-shared.js, SF.desk): the parts that need no screen. Spec IB-02, IB-07, DK-06, DK-07, DK-09.
import { test, expect } from 'vitest';
import { load } from './course.mjs';

const w = load({ course: true }), D = w.SF.desk, inbox = w.COURSE.screens.find(s => s.id === 'c3-inbox');

test('[IB-07] a saved answer is one letter per request: p, a or not decided; anything else counts as not decided', () => {
  expect(D.answers('pap', 3)).toEqual(['p', 'a', 'p']);
  expect(D.answers('px?', 3)).toEqual(['p', '-', '-']);
  expect(D.answers('pppp', 3)).toEqual(['p', 'p', 'p']);
  expect(D.answers('p', 3)).toEqual(['p', '-', '-']);
  for (const v of [null, undefined, 12, {}, ['p', 'a', 'p']]) expect(D.answers(v, 3), JSON.stringify(v)).toEqual(['-', '-', '-']);
});

test('[IB-02 DK-07] the result of a decision: the storyboard’s words, its two parts for the stamp, its colour by whether the call was right', () => {
  expect(D.result(inbox, 0, 'p')).toEqual({ ok: true, cls: 'sf-badge--correct', text: 'You paused · Good call' });
  expect(D.result(inbox, 1, 'a')).toEqual({ ok: false, cls: 'sf-badge--incorrect', text: 'You approved · Let’s look at that again' });
  const approveIsRight = Object.assign({}, inbox, { requests: [Object.assign({}, inbox.requests[0], { correct: 'approve' })] });
  expect(D.result(approveIsRight, 0, 'a').ok).toBe(true); expect(D.result(approveIsRight, 0, 'p').text).toBe('You paused · Let’s look at that again');
  expect(w.SF.inboxResult).toBe(D.result);   // the name the key screen and the older code use
});

test('[DK-06] the morning line: a time as a share of the morning, kept on the line; a time that is not hh:mm is refused', () => {
  expect(D.at('10:30', 540, 720)).toBeCloseTo(0.5);
  expect(D.at('09:00', 540, 720)).toBe(0); expect(D.at('12:00', 540, 720)).toBe(1);
  expect(D.at('08:00', 540, 720)).toBe(0); expect(D.at('13:15', 540, 720)).toBe(1);
  for (const t of ['noon', '9', '10:5', '', undefined]) expect(D.at(t, 540, 720), String(t)).toBeNaN();
  expect(D.at('10:00', 600, 600)).toBeNaN();   // no morning to place it on
  expect(D.mins('11:30')).toBe(690);
});

test('[DK-07 DK-09 SH-44] the marker’s words: the text escaped first, each word of a mark in its own span in turn, spaces and punctuation kept, hidden from screen readers, which read the mark once, whole; a mark not in the text is left out', () => {
  const html = D.marked('Go with <the> supplier I mentioned. My cousin owns it, so…', ['My cousin owns it', 'not here']);
  expect(html).toBe('Go with &lt;the&gt; supplier I mentioned. <mark class="t-mk"><span class="sf-visually-hidden">My cousin owns it</span><span aria-hidden="true"><span class="t-mk__w" style="--w:0">My</span> <span class="t-mk__w" style="--w:1">cousin</span> <span class="t-mk__w" style="--w:2">owns</span> <span class="t-mk__w" style="--w:3">it</span></span></mark>, so…');
  const two = D.marked('Please pay future invoices to the account in the attached letter, or call the number below.', ['or call the number below', 'Please pay']);
  expect((two.match(/class="t-mk__w"/g) || []).length).toBe(7);
  const seen = s => s.replace(/<span class="sf-visually-hidden">[^<]*<\/span>/g, '').replace(/<[^>]+>/g, '');   // what the eye reads
  const heard = s => s.replace(/<span aria-hidden="true">(<span class="t-mk__w"[^>]*>[^<]*<\/span> ?)+<\/span>/g, '').replace(/<[^>]+>/g, '');   // what a screen reader reads
  expect(seen(two)).toBe('Please pay future invoices to the account in the attached letter, or call the number below.');
  expect(heard(two)).toBe('Please pay future invoices to the account in the attached letter, or call the number below.');
  expect(D.marked('a & b', null)).toBe('a &amp; b');
  for (const r of inbox.requests) for (const m of r.marks) expect(r.body.join(' ') + ' ' + (r.forward ? r.forward.text : ''), m).toContain(m);   // the shipped marks are all in their emails
});
