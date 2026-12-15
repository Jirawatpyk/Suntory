// Subtitle cues (src/js/audio.js, SF.audio.cues): how a spoken line is cut into the cues shown under the screen.
import { test, expect } from 'vitest';
import { load } from './course.mjs';

const cues = load({ scripts: ['js/audio.js'] }).SF.audio.cues;
const texts = c => c.map(x => x.text);

test('[AU-08] a 42-word line (C1-07) splits into 3 cues at sentence ends, nothing lost', () => {
  const long = 'The truth is, you can’t tell by looking. Any of them could be the one. Fraud at work is committed by people inside the organisation – often people everyone trusts. It rarely looks like a crime. It usually looks like business as usual.';
  const c = cues(long);
  expect(c).toHaveLength(3);
  expect(texts(c).join(' ')).toBe(long);
  expect(c.every(x => x.text.length <= 140)).toBe(true);
  expect(c[2].end).toBe(1);
});

test('[AU-08] cues never break inside a number or after "Mr."', () => {
  const money = 'A new supplier asked us to pay the first invoice today and the amount on it was S$ 9,850.50 and nobody in the team had checked it against the order. Mr. Tan approved it anyway. Then it was paid.';
  const c = cues(money);
  expect(texts(c).join(' ')).toBe(money);
  expect(texts(c).some(t => t.includes('S$ 9,850.50'))).toBe(true);
  expect(texts(c).some(t => t.includes('Mr. Tan'))).toBe(true);
  expect(c.at(-1).end).toBe(1);
  /* "Mr." where a cut would fall: read as a sentence end, the cue would stop on "Mr." and the name would start the next one */
  const late = 'The new supplier sent a second invoice on the same day, and the person who signed it off was Mr. Tan from the regional office, who had not seen the order before.';
  const d = cues(late);
  expect(texts(d).join(' ')).toBe(late);
  expect(d.some(x => /Mr\.$/.test(x.text))).toBe(false);
});

test('[AU-08] one sentence longer than a cue breaks at a comma; a short line is one cue', () => {
  const one = 'You only need a reasonable concern and investigations are handled professionally and in confidence by a trained team, one that reports to the audit committee and never to the manager of the person you are worried about whatever their seniority';
  const c = cues(one);
  expect(texts(c).join(' ')).toBe(one);
  expect(c.length).toBeGreaterThan(1);
  expect(c.every(x => x.text.length <= 140)).toBe(true);
  expect(c[0].text).toMatch(/,$/);
  expect(cues('Short line.')).toHaveLength(1);
});

test('[AU-08] on a phone (90 characters) the same line gives shorter cues, still cut at sentence ends first, nothing lost', () => {
  const long = 'The Fraud Triangle helps explain how pressure, opportunity and rationalisation can come together to increase the risk of fraud.';
  const c = cues(long, 90);
  expect(c.length).toBeGreaterThan(1);
  expect(c.every(x => x.text.length <= 90)).toBe(true);
  expect(texts(c).join(' ')).toBe(long);
  const two = 'Four colleagues. Four ordinary working days. Let’s meet them, one at a time, and listen to what each of them does all day.';
  expect(texts(cues(two, 90))[0]).toBe('Four colleagues. Four ordinary working days.');   // the sentence end comes before a cut between words
  expect(cues(long).length).toBe(1);   // 140 on a desktop: one cue
});

test('[AU-16] a cue ends where the next one starts on the clock that times phrases: "don’t" and a dash count the same in both', () => {
  const { audio, words } = load({ scripts: ['js/audio.js'] }).SF;
  const line = 'We don’t know who it’ll be – and you can’t tell. It’s someone you’ve met. They’re helpful, they’re friendly and they’re busy.';
  for (const max of [60, 40]) {
    const c = audio.cues(line, max); expect(c.length).toBeGreaterThan(1);
    c.slice(0, -1).forEach((x, i) => expect(x.end).toBeCloseTo(words.startOf(c.slice(i + 1).map(y => y.text).join(' '), line), 10));
    expect(c.at(-1).end).toBe(1);
  }
});

test('[AU-08] a line in another script (a translated package) still moves from cue to cue', () => {
  const c = cues('Мошенничество часто начинается с малого. Проверьте документы, прежде чем одобрить запрос. Если что-то неясно, остановитесь и уточните до 2026 года.', 60);
  expect(c.length).toBeGreaterThan(2);
  expect(c[0].end).toBeGreaterThan(0); expect(c[0].end).toBeLessThan(0.5);
  expect(c.every((x, i) => !i || x.end > c[i - 1].end)).toBe(true); expect(c.at(-1).end).toBe(1);
});

test('[AU-04] a part arrives at its phrase: SF.words.from gives the share of the line where the phrase begins, 0 when it is not there', () => {
  const W = load({ scripts: ['js/audio.js'] }).SF.words, line = 'Setting up suppliers, processing invoices and releasing payments are now done by different people.';
  expect(W.from('Setting up', line)).toBe(0);
  expect(W.from('processing invoices', line)).toBeCloseTo(3 / 14, 5);
  expect(W.from('different people', line)).toBeCloseTo(12 / 14, 5);
  expect(W.startOf('not in the line', line)).toBe(-1);
  expect(W.from('not in the line', line)).toBe(0);   // drawn with the line rather than never (the data check warns about the phrase)
});
