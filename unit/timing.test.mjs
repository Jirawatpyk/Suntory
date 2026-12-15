// The screen follows the voice (AU-16, AU-11): COURSE.timing and the subtitles' changes against the second at which each word is said in the
// recordings (test/fixtures/vo-words.json, made by tools/words.ps1). Nothing plays here: the course's own clock (SF.audio.warp) is asked where
// each change falls. A line recorded again needs its words timed again, then its entries (the vo-import skill, step 3).
import { test, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from './course.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { COURSE, SF } = load({ course: true });
const timed = JSON.parse(readFileSync(path.join(ROOT, 'test', 'fixtures', 'vo-words.json'), 'utf8')), said = Object.fromEntries(Object.entries(timed).map(([id, x]) => [id, x.words]));
const mp3 = id => path.join(ROOT, 'src', 'media', 'audio', id + '.mp3');
const lines = {};
(function walk(o) { if (!o || typeof o !== 'object') return; if (/^C\d-\d\d$/.test(o.id) && typeof o.text === 'string') lines[o.id] = o.text; Object.keys(o).forEach(k => walk(o[k])); })(COURSE.screens);
/* the recordings are 128 kbps throughout (tools/vo.cjs): 16,000 bytes a second, the header's few milliseconds too many */
const length = id => statSync(mp3(id)).size / 16000;
const count = t => { const n = SF.words.norm(t); return n ? n.split(' ').length : 0; };
/* a line's words as they are said, one for each in the fixture: "you’ve" is one, "round-dollar" two, a dash none */
const spoken = t => t.replace(/[‘’]/g, "'").replace(/[–—-]/g, ' ').split(/\s+/).map(w => w.replace(/[^A-Za-z0-9']/g, '')).filter(Boolean);
/* the second at which the clock's word k of a line is said; undefined where a word is said across it, null where it could not be placed */
const second = (id, k) => { let n = 0, i = 0; const w = spoken(lines[id]); while (i < w.length && n < k) n += count(w[i++]); return n === k ? said[id][i] : undefined; };
const word = (id, phrase) => Math.round(SF.words.startOf(phrase, lines[id]) * count(lines[id]));
/* the second at which the clock reaches share f of a line, as audio.js bends it through the line's entries */
const reach = (id, f) => { const pts = (COURSE.timing[id] || []).map(p => [p[0], SF.words.startOf(p[1], lines[id])]), d = length(id); let t = 0; while (t < d && SF.audio.warp(pts, t, d) < f) t += 0.01; return t; };
const far = (id, t, k, most, what) => { const s = second(id, k); return s == null ? `${id}: no second for word ${k}, ${what}` : Math.abs(t - s) > most ? `${id}: ${what} at ${t.toFixed(2)} s, said at ${s.toFixed(2)} s` : null; };

test('[AU-11] every line on a screen has a second for each of its words, in order', () => {
  const ids = Object.keys(lines).sort(); expect(ids.length).toBeGreaterThan(70);
  const bad = ids.filter(id => !said[id] || said[id].length !== spoken(lines[id]).length || said[id].filter(t => t != null).some((t, i, a) => (i && t < a[i - 1]) || t > length(id)));
  expect(bad).toEqual([]);
  expect(Object.values(said).flat().filter(t => t == null).length).toBeLessThan(10);   // the few the recogniser could not place
});

test('[AU-11] the words were timed in the recordings the course plays now: a line recorded again needs tools/words.ps1 run for it', () => {
  expect(Object.keys(timed).length).toBeGreaterThan(70);
  expect(Object.keys(timed).filter(id => createHash('sha256').update(readFileSync(mp3(id))).digest('hex').slice(0, 12) !== timed[id].mp3)).toEqual([]);
});

test('[AU-16] every recorded cue time is the second at which its phrase is said (within 0.2 s)', () => {
  const all = Object.entries(COURSE.timing).flatMap(([id, t]) => t.map(p => [id, ...p])); expect(all.length).toBeGreaterThan(120);
  expect(all.map(([id, t, phrase]) => far(id, t, word(id, phrase), 0.2, `“${phrase}”`)).filter(Boolean)).toEqual([]);
});

test('[AU-16] a subtitle changes as its words are said, on a desktop and on a phone (within 0.25 s)', () => {
  const bad = []; let n = 0;
  Object.keys(lines).forEach(id => [140, 90].forEach(max => { const cues = SF.audio.cues(lines[id], max); let k = 0;
    cues.slice(0, -1).forEach((c, i) => { k += count(c.text); n++; bad.push(far(id, reach(id, c.end), k, 0.25, `${max === 90 ? 'phone' : 'desktop'} subtitle “${cues[i + 1].text.slice(0, 30)}”`)); }); }));
  expect(n).toBeGreaterThan(100);
  expect(bad.filter(Boolean)).toEqual([]);
});
