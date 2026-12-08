// Pictures loaded ahead (src/js/preload.js, SF.preload): the order and the list, which need no screen. Spec LMS-24.
import { test, expect } from 'vitest';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from './course.mjs';

const w = load({ course: true }), P = w.SF.preload, S = w.COURSE.screens, C = w.COURSE.chapters;
const IMG = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'media', 'img'), VID = path.join(IMG, '..', 'video');
/* a clip is named without its extension (a .webm and an .mp4 ship, SF.motion.source() picks one) or with it (course home's .webm) */
const base = p => p.replace(/\.(webm|mp4)$/, '');

test('[LMS-24] every picture and clip the course names, each once, and every one of them is a file in media/img or media/video', () => {
  const all = P.list(S, C, 0), pics = new Set(readdirSync(IMG)), clips = readdirSync(VID);
  expect(all.length).toBeGreaterThan(100);   // the course names well over a hundred pictures: a walk that found none cannot pass
  expect(new Set(all).size).toBe(all.length);
  const vids = all.filter(p => p.startsWith('media/video/'));
  expect(vids.length).toBeGreaterThanOrEqual(2);   // Chapter 6's bridge and Chapter 7's opening
  for (const p of all) {
    if (p.startsWith('media/video/')) { expect(clips.some(f => base(f) === base(p.slice('media/video/'.length))), p).toBe(true); continue; }
    expect(p, p).toMatch(/^media\/img\/[^/]+\.(webp|jpg|jpeg|png)$/); expect(pics.has(p.slice('media/img/'.length)), p).toBe(true);
  }
});

test('[LMS-24] the order a learner meets them: the screen they are on, every chapter’s opening, the screens after it, then the ones before', () => {
  const at = S.findIndex(s => s.id === 'c3-inbox'), from = P.list(S, C, at), mine = P.list([S[at]], C, 0);
  expect(mine.length).toBeGreaterThan(0);
  expect(from.slice(0, mine.length)).toEqual(mine);   // c3-inbox's own (its chapter card's, then the desk's) come first
  /* then the opening screen of every chapter and section, where the Chapters menu leads: each one's pictures before any later screen's */
  const opens = S.map((s, i) => i).filter(i => i === 0 || String(S[i].chapter) !== String(S[i - 1].chapter));
  expect(opens.length).toBeGreaterThanOrEqual(8);
  const opened = new Set(opens.flatMap(i => P.list([S[i]], C, 0)));
  const next = S.slice(at + 1).flatMap(sc => P.list([sc], C, 0)).find(p => !mine.includes(p) && !opened.has(p)), nextAt = from.indexOf(next);   // the first picture of a later screen that no opening shows
  expect(nextAt).toBeGreaterThan(-1);
  for (const i of opens) for (const p of P.list([S[i]], C, 0)) expect(from.indexOf(p), S[i].id + ' ' + p).toBeLessThan(nextAt);
  const first = P.list(S, C, 0), c1 = S.slice(1, S.findIndex(s => s.chapter === 2)).flatMap(sc => P.list([sc], C, 0)).find(p => !opened.has(p) && !mine.includes(p));
  expect(c1).toBeTruthy();
  expect(from.indexOf(c1)).toBeGreaterThan(nextAt);   // a later Chapter 1 screen's pictures come at the end (Back, Review answers)
  expect(new Set(from)).toEqual(new Set(first));   // the same pictures whatever the start
  expect(P.list(S, C, 9999)).toEqual(P.list(S, C, S.length - 1));   // a place past the end is the last screen
  expect(P.list(S, C, -1)).toEqual(first);
});

test('[LMS-24] what is walked: nested data, the chapter card and clips; sound and other strings are left out; shared or looping data is walked once', () => {
  const loop = { far: 'media/img/a-far.webp' }; loop.self = loop;
  const screens = [
    { id: 'x', chapter: 1, bg: 'media/img/a.webp', layers: { far: 'media/img/a-far.webp', near: ['media/img/a-near.webp', 'media/img/a.webp'] },
      clip: 'media/video/a-talk', music: 'media/audio/a.mp3', vo: [{ text: 'media/img/not-a-path.webp is said' }], odd: 'media/img/b.webp?v=1', loop },
    { id: 'y', chapter: 'assessment', who: 'media/img/c.png' }];
  expect(P.list(screens, [{ n: 1, img: 'media/img/card.webp' }], 0)).toEqual(['media/img/card.webp', 'media/img/a.webp', 'media/img/a-far.webp', 'media/img/a-near.webp', 'media/video/a-talk', 'media/img/c.png']);
  expect(P.list(screens, [{ n: 1, img: 'media/img/card.webp' }], 1)).toEqual(['media/img/c.png', 'media/img/card.webp', 'media/img/a.webp', 'media/img/a-far.webp', 'media/img/a-near.webp', 'media/video/a-talk']);
  /* a chapter of three screens and a second chapter: from the first screen, the second chapter's opening comes before the chapter's own later screens */
  const two = [{ id: 'p', chapter: 1, bg: 'media/img/p.webp' }, { id: 'q', chapter: 1, bg: 'media/img/q.webp' }, { id: 'r', chapter: 1, bg: 'media/img/r.webp' }, { id: 's', chapter: 2, bg: 'media/img/s.webp' }, { id: 't', chapter: 2, bg: 'media/img/t.webp' }];
  expect(P.list(two, [], 0)).toEqual(['media/img/p.webp', 'media/img/s.webp', 'media/img/q.webp', 'media/img/r.webp', 'media/img/t.webp']);
  expect(P.list(two, [], 4)).toEqual(['media/img/t.webp', 'media/img/p.webp', 'media/img/s.webp', 'media/img/q.webp', 'media/img/r.webp']);
});

test('[LMS-24] listing the whole course is quick (it runs at every screen)', () => {
  const t = performance.now(); for (let k = 0; k < 20; k++) P.list(S, C, k * 5); const ms = (performance.now() - t) / 20;
  expect(ms).toBeLessThan(30);
});

test('[LMS-24] a screen opens: what is on its way and not shown there is stopped and goes back in the queue; what it shows goes on', async () => {
  /* jsdom fetches no pictures, so what is started stays on its way: the moment a screen opens, held still */
  const v = load({ course: true }), made = [], I = v.Image;
  v.Image = function () { const im = new I(); made.push(im); return im; };
  v.document.body.insertAdjacentHTML('beforeend', '<main id="main"></main>');
  const tick = () => new Promise(r => setTimeout(r, 20));
  v.SF.preload.start(0); await tick();
  expect(made.length).toBe(2);   // two at a time
  const [a, b] = made, first = v.SF.preload.list(v.COURSE.screens, v.COURSE.chapters, 0);
  expect([a.getAttribute('src'), b.getAttribute('src')]).toEqual(first.slice(0, 2));
  v.document.getElementById('main').innerHTML = '<img alt="" src="' + first[0] + '">';   // the new screen shows the first of them
  v.SF.preload.from(10);
  expect(a.getAttribute('src')).toBe(first[0]);   // shown: it goes on, the screen shares it
  expect(b.hasAttribute('src')).toBe(false);      // not shown: stopped
  expect(v.SF.preload.count()).toBe(1);
  await tick();
  expect(made.length).toBe(2);   // the screen's own picture is still loading: nothing new starts (LMS-24's wait)
  v.document.getElementById('main').innerHTML = '';
  v.SF.preload.from(0); await tick();   // a screen with no pictures: the first is stopped too, and both are fetched again, in their order
  const again = made.slice(2).map(im => im.getAttribute('src'));
  expect(again.length).toBeGreaterThan(0);
  expect(again).toEqual(first.slice(0, again.length));
});

test('[LMS-24] every picture in media/img is named by the course data (the screens and chapters the preload walks, or course home), so none ships unused or is missed by the preload', () => {
  const named = new Set([...P.list(S, C, 0), ...P.list([w.COURSE.home], [], 0)].map(p => p.slice('media/img/'.length)));
  const files = readdirSync(IMG).filter(f => !f.startsWith('.'));   // every file but a hidden one, whatever its type (all are WebP on 8 Dec 2026)
  expect(files.length).toBeGreaterThan(100);   // the folder was read: a check over no files cannot pass
  expect(files.filter(f => !named.has(f)), 'pictures nothing names').toEqual([]);
});

test('[LMS-24] every clip in media/video is named by the course data or course home, so none ships unused or is missed by the preload', () => {
  const named = new Set([...P.list(S, C, 0), ...P.list([w.COURSE.home], [], 0)].filter(p => p.startsWith('media/video/')).map(p => base(p.slice('media/video/'.length))));
  const files = readdirSync(VID).filter(f => !f.startsWith('.'));
  expect(files.length).toBeGreaterThanOrEqual(3);
  expect(files.filter(f => !named.has(base(f))), 'clips nothing names').toEqual([]);
});
