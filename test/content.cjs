/* The words of the course against the VO script. Usage: node test/content.cjs  (needs Playwright)
   Every spoken line anywhere in the course data must be the script's line with the same ID, word for word; an ID is used once;
   no line is invented. The script lines not yet in the course are listed (their chapters are not built). */
const { chromium } = require('./browser.cjs'); const path = require('path'); const fs = require('fs'); const assert = require('assert');
(async () => {
  const script = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/vo-script-v1.2.json'), 'utf8')).lines; const byId = Object.fromEntries(script.map(l => [l.id, l]));
  const b = await chromium.launch(); const p = await b.newPage(); const errors = []; p.on('pageerror', e => errors.push(String(e)));
  const ok = (n) => console.log('  ok  ' + n);
  await p.goto('file://' + path.resolve(__dirname, '../src/index.html?fast=1'));
  /* every object in the screen data that looks like a spoken line: { id: 'C3-05', speaker, text } */
  const found = await p.evaluate(() => { const out = []; const seen = new Set();
    (function walk(o, where) { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
      if (typeof o.id === 'string' && /^[A-Z]\d-\d\d$/.test(o.id) && typeof o.text === 'string') out.push({ id: o.id, speaker: o.speaker, text: o.text, where });
      for (const k of Object.keys(o)) walk(o[k], where); })([...COURSE.screens, COURSE.home], '');   // course home carries the welcome (C0-01, AU-26)
    COURSE.screens.forEach(s => { (function tag(o) { if (!o || typeof o !== 'object') return; if (typeof o.id === 'string' && typeof o.text === 'string') { const f = out.find(x => x.id === o.id && !x.where); if (f) f.where = s.id; } for (const k of Object.keys(o)) if (k !== 'chapter') tag(o[k]); })(s); });
    return out; });
  assert.ok(found.length >= 21, 'only ' + found.length + ' spoken lines found in the course data');
  const real = found.filter(l => !/^X\d/.test(l.id));   // X… are placeholder lines of chapters not built yet
  const bad = []; const count = {};
  for (const l of real) { count[l.id] = (count[l.id] || 0) + 1; const s = byId[l.id];
    if (!s) bad.push(l.id + ' (' + l.where + '): not a line of the VO script'); else if (s.text !== l.text) bad.push(l.id + ' (' + l.where + '): differs from the script\n      course: ' + l.text + '\n      script: ' + s.text);
    else if (s.speaker.split(' ')[0] !== String(l.speaker).split(' ')[0]) bad.push(l.id + ' (' + l.where + '): speaker "' + l.speaker + '", script says "' + s.speaker + '"'); }
  for (const id of Object.keys(count)) if (count[id] > 1) bad.push(id + ' is used ' + count[id] + ' times');
  assert.deepEqual(bad, [], '\n  ' + bad.join('\n  ')); ok('[AU-10] ' + real.length + ' spoken lines in the course: each is the VO script v1.2 line of the same ID, word for word, with its speaker, used once');
  /* a chapter that is built must carry every line of its chapter */
  const builtCh = await p.evaluate(() => Object.keys(COURSE.built).map(Number)); const have = new Set(real.map(l => l.id)); const missing = [];
  for (const l of script) if (builtCh.includes(+l.id[1]) && !have.has(l.id)) missing.push(l.id);
  assert.deepEqual(missing, [], 'lines of built chapters that are not in the course: ' + missing.join(', ')); ok('[AU-10] every line of the built chapters (' + builtCh.join(', ') + ') is in the course');
  const todo = script.filter(l => !have.has(l.id)).map(l => l.id); console.log('      not in the course yet (' + todo.length + ' of ' + script.length + '): ' + todo.join(' '));
  assert.deepEqual(errors, []); ok('[SH-18] no console errors');
  await b.close(); console.log('All content tests passed.');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
