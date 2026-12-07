// The words of the course against the VO script. Moved from test/content.cjs.
// Every spoken line anywhere in the course data must be the script's line with the same ID, word for word; an ID is used once;
// no line is invented; every line of the script is in the course (the whole course is built since 7 Dec 2026).
import { test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from './course.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const script = JSON.parse(readFileSync(path.join(ROOT, 'test', 'fixtures', 'vo-script-v1.2.json'), 'utf8')).lines;
const byId = Object.fromEntries(script.map(l => [l.id, l]));

/* the whole course, not booted; anything it writes to console.error is kept */
const errors = [];
const w = load({ course: true, before: w => { w.console.error = m => errors.push(String(m)); } });
const COURSE = w.COURSE;

/* every object in the screen data that looks like a spoken line: { id: 'C3-05', speaker, text }, with the screen it is on */
function spoken() {
  const out = [], seen = new Set();
  (function walk(o) { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
    if (typeof o.id === 'string' && /^[A-Z]\d-\d\d$/.test(o.id) && typeof o.text === 'string') out.push({ id: o.id, speaker: o.speaker, text: o.text, where: '' });
    for (const k of Object.keys(o)) walk(o[k]); })([...COURSE.screens, COURSE.home]);   // course home carries the welcome (C0-01, AU-26)
  COURSE.screens.forEach(s => { (function tag(o) { if (!o || typeof o !== 'object') return; if (typeof o.id === 'string' && typeof o.text === 'string') { const f = out.find(x => x.id === o.id && !x.where); if (f) f.where = s.id; } for (const k of Object.keys(o)) if (k !== 'chapter') tag(o[k]); })(s); });
  return out;
}
const found = spoken();
const real = found.filter(l => !/^X\d/.test(l.id));   // X… are placeholder lines of chapters not built yet

test('[AU-10] each spoken line in the course is the VO script v1.2 line of the same ID, word for word, with its speaker, used once', () => {
  expect(found.length, 'only ' + found.length + ' spoken lines found in the course data').toBeGreaterThanOrEqual(21);
  const bad = [], count = {};
  for (const l of real) { count[l.id] = (count[l.id] || 0) + 1; const s = byId[l.id];
    if (!s) bad.push(l.id + ' (' + l.where + '): not a line of the VO script'); else if (s.text !== l.text) bad.push(l.id + ' (' + l.where + '): differs from the script\n      course: ' + l.text + '\n      script: ' + s.text);
    else if (s.speaker.split(' ')[0] !== String(l.speaker).split(' ')[0]) bad.push(l.id + ' (' + l.where + '): speaker "' + l.speaker + '", script says "' + s.speaker + '"'); }
  for (const id of Object.keys(count)) if (count[id] > 1) bad.push(id + ' is used ' + count[id] + ' times');
  expect(bad).toEqual([]);
  expect(errors).toEqual([]);
});

test('[AU-10] every line of the built chapters is in the course', () => {
  const builtCh = Object.keys(COURSE.built).map(k => ({ takeaways: 9, closing: 9 })[k] || Number(k)), have = new Set(real.map(l => l.id));   // the ending's lines are C9-01 to C9-04
  expect(builtCh.length).toBeGreaterThanOrEqual(5);
  expect(script.filter(l => builtCh.includes(+l.id[1]) && !have.has(l.id)).map(l => l.id)).toEqual([]);
  expect(builtCh).toContain(9);
  expect(script.filter(l => !have.has(l.id)).map(l => l.id), 'every line of the script is in the course since 7 Dec 2026').toEqual([]);
});
