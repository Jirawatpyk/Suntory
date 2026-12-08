// Pictures loaded ahead (src/js/preload.js, SF.preload): the order and the list, which need no screen. Spec LMS-24.
import { test, expect } from 'vitest';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from './course.mjs';

const w = load({ course: true }), P = w.SF.preload, S = w.COURSE.screens, C = w.COURSE.chapters;
const IMG = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'media', 'img');

test('[LMS-24] every picture the course names, each once, and every one of them is a file in media/img', () => {
  const all = P.list(S, C, 0), files = new Set(readdirSync(IMG));
  expect(all.length).toBeGreaterThan(100);   // the course names well over a hundred pictures: a walk that found none cannot pass
  expect(new Set(all).size).toBe(all.length);
  for (const p of all) { expect(p, p).toMatch(/^media\/img\/[^/]+\.(webp|jpg|jpeg|png)$/); expect(files.has(p.slice('media/img/'.length)), p).toBe(true); }
});

test('[LMS-24] the order a learner meets them: the screen they are on, the screens after it, then the ones before', () => {
  const at = S.findIndex(s => s.id === 'c3-inbox'), from = P.list(S, C, at), mine = P.list([S[at]], C, 0);
  expect(mine.length).toBeGreaterThan(0);
  expect(from.slice(0, mine.length)).toEqual(mine);   // c3-inbox's own (its chapter card's, then the desk's) come first
  const first = P.list(S, C, 0), c1 = P.list([S[0]], C, 0);
  expect(from.indexOf(c1[0])).toBeGreaterThan(from.indexOf(mine[0]));   // Chapter 1's come after, at the end (Back, Review answers)
  expect(new Set(from)).toEqual(new Set(first));   // the same pictures whatever the start
  expect(P.list(S, C, 9999)).toEqual(P.list(S, C, S.length - 1));   // a place past the end is the last screen
  expect(P.list(S, C, -1)).toEqual(first);
});

test('[LMS-24] what is walked: nested data and the chapter card; clips, sound and other strings are left out; shared or looping data is walked once', () => {
  const loop = { far: 'media/img/a-far.webp' }; loop.self = loop;
  const screens = [
    { id: 'x', chapter: 1, bg: 'media/img/a.webp', layers: { far: 'media/img/a-far.webp', near: ['media/img/a-near.webp', 'media/img/a.webp'] },
      clip: 'media/video/a-talk', music: 'media/audio/a.mp3', vo: [{ text: 'media/img/not-a-path.webp is said' }], odd: 'media/img/b.webp?v=1', loop },
    { id: 'y', chapter: 'assessment', who: 'media/img/c.png' }];
  expect(P.list(screens, [{ n: 1, img: 'media/img/card.webp' }], 0)).toEqual(['media/img/card.webp', 'media/img/a.webp', 'media/img/a-far.webp', 'media/img/a-near.webp', 'media/img/c.png']);
  expect(P.list(screens, [{ n: 1, img: 'media/img/card.webp' }], 1)).toEqual(['media/img/c.png', 'media/img/card.webp', 'media/img/a.webp', 'media/img/a-far.webp', 'media/img/a-near.webp']);
});

test('[LMS-24] listing the whole course is quick (it runs at every screen)', () => {
  const t = performance.now(); for (let k = 0; k < 20; k++) P.list(S, C, k * 5); const ms = (performance.now() - t) / 20;
  expect(ms).toBeLessThan(30);
});
