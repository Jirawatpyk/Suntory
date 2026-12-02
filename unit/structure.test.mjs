// The shared structure, the parts that need no browser. Moved from test/structure.cjs; what needs a screen is in tests/structure.spec.cjs.
// The word clock (SF.audio.warp, SF.words) and the cue list (tools/cues.cjs); that the templates wait through ctx.listen and make the Mark with SF.mark.
import { test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from './course.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tpl = f => readFileSync(path.join(ROOT, 'src', 'js', 'templates', f + '.js'), 'utf8');

test('[AU-16] the clock is even without timing; with a recorded second for a phrase it passes through that point, before, at and after it; an entry beyond the recording or out of order is left out', () => {
  const w = load({ scripts: ['js/audio.js'] }), W = w.SF.audio.warp, r = x => Math.round(x * 1000) / 1000;
  expect({ even: [W([], 0, 10), W([], 2.5, 10), W([], 10, 10), W([], 12, 10)].map(r), noLength: W([[6, .5]], 3, NaN), bent: [W([[6, .5]], 3, 10), W([[6, .5]], 6, 10), W([[6, .5]], 8, 10)].map(r),
    two: [W([[2, .5], [8, .6]], 2, 10), W([[2, .5], [8, .6]], 5, 10), W([[2, .5], [8, .6]], 9, 10)].map(r), late: r(W([[12, .5]], 5, 10)), back: r(W([[2, .5], [4, .3]], 5, 10)),
    words: [w.SF.words.startOf('Take one side away', 'Three sides. Take one side away, it falls.'), w.SF.words.startOf('not there', 'Three sides.'), w.SF.words.has('S$ 12,000', 'The quote is S$ 12,000 today.')] })
    .toEqual({ even: [0, 0.25, 1, 1], noLength: 0, bent: [0.25, 0.5, 0.75], two: [0.5, 0.55, 0.8], late: 0.5, back: 0.688, words: [0.25, -1, true] });
});

test('[AU-16] the cue list names the triangle’s line, the traits and the lessons', () => {
  const tool = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'cues.cjs'), '--json'], { encoding: 'utf8' });
  expect(tool.status, tool.stderr).toBe(0);
  const cues = JSON.parse(tool.stdout);
  expect(cues.some(c => c.line === 'C2-05' && c.what === 'side taken away' && c.phrase === 'Take one side away')).toBe(true);
  expect(cues.some(c => c.what === 'trait')).toBe(true);
  expect(cues.some(c => c.what === 'lesson')).toBe(true);
});

test('[AU-17] the vote, the inbox and the concept build all wait through ctx.listen, with no lock of their own', () => {
  const src = ['vote', 'inbox', 'concept'].map(tpl);
  expect(src).toHaveLength(3);
  expect(src.every(s => /ctx\.listen\(/.test(s) && !/\blocked\s*=/.test(s))).toBe(true);
});

test('[CT-05] the templates make the Mark with SF.mark, never by hand', () => {
  const [vote, , concept] = ['vote', 'inbox', 'concept'].map(tpl), all = ['vote', 'inbox', 'concept'].map(tpl).join('');
  expect(/SF\.mark\(/.test(concept) && /SF\.mark\(/.test(vote)).toBe(true);
  expect(/class="sf-mark/.test(all)).toBe(false);
});
