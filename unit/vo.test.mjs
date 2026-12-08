// The voice-over files (AU-11): every file in src/media/audio is a music or ambient loop, the priming silence, or a line of the VO script under its line ID, and the course
// run from src lists exactly those files (src/config.js COURSE_AUDIO; the build lists them itself). tools/vo.cjs makes the files.
import { test, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = readdirSync(path.join(ROOT, 'src', 'media', 'audio')).filter(f => !f.startsWith('.'));
const ids = JSON.parse(readFileSync(path.join(ROOT, 'test', 'fixtures', 'vo-script-v1.2.json'), 'utf8')).lines.map(l => l.id);
const listed = (() => { const w = {}; vm.runInNewContext(readFileSync(path.join(ROOT, 'src', 'config.js'), 'utf8'), { window: w }); return w.COURSE_AUDIO; })();

test('[AU-11] every audio file is an .mp3 named for a music loop, an ambient loop, a VO script line or the priming silence, and the voice files are there', () => {
  const bad = files.filter(f => !/^[\w-]+\.mp3$/.test(f) || !(/^(music|ambient)-[a-z]+\.mp3$/.test(f) || f === 'silence.mp3' || ids.includes(f.replace(/\.mp3$/, ''))));   // silence.mp3: the voice's priming in the gate's press (AU-14)
  expect(bad).toEqual([]);
  expect(files.filter(f => !/^(music|ambient)-/.test(f)).length).toBeGreaterThan(0);   // a loop that checks nothing cannot pass
});

test('[AU-11] src/config.js lists exactly the files in src/media/audio, so the course run from src plays what the package plays', () => {
  expect([...listed].sort()).toEqual(files.map(f => f.replace(/\.mp3$/, '')).sort());
});
