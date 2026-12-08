/* Makes the course's office room tone (spec AU-22, AU-24; board "Background sound", decided 8 Dec 2026) from the prepared copy in
   ../Audio, which is only read: src/media/audio/ambient-office.mp3.
   Usage: node tools/ambient.cjs [path to ambient-office.mp3]   (default ../Audio/ambient-office.mp3, beside the repo)
   The prepared copy fades to silence at both ends for its loop join, so as a loop it goes silent for about 0.1 s every 144 s (B3). This
   takes its middle (3.6 to 139.2 s, points where it is not quiet), blends its last second into its first (a 1 s crossfade), so the loop
   carries straight on, and makes it 4 dB quieter than as made (B2: it is not lowered under the voice, and with the music lowered 10 dB
   under the voice it would otherwise be louder than the music while the Narrator speaks). Mono, 64 kbps, 44.1 kHz.
   It then measures the result with the EBU R128 meter: its length, its loudness (about −41 LUFS), and the quietest moment across the
   join, read by playing the end into the start (no gap means no drop far below the file's own quiet moments, about −70).
   Needs ffmpeg and ffprobe on the PATH. Exits 1 if a check fails. */
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const SRC = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', 'Audio', 'ambient-office.mp3'));
const OUT = path.join(__dirname, '..', 'src', 'media', 'audio', 'ambient-office.mp3');
const A = 3.6, B = 139.2, X = 1;   // the part kept, and the crossfade at its join (s)
const ff = args => spawnSync('ffmpeg', ['-v', 'error', '-nostats', ...args], { encoding: 'utf8' });
const err = args => spawnSync('ffmpeg', ['-nostats', ...args], { encoding: 'utf8' }).stderr || '';
if (!fs.existsSync(SRC)) { console.error('No prepared copy at ' + SRC); process.exit(2); }

const graph = `[0]atrim=${A}:${A + X},asetpts=PTS-STARTPTS[head];[0]atrim=${A + X}:${B - X},asetpts=PTS-STARTPTS[body];` +
  `[0]atrim=${B - X}:${B},asetpts=PTS-STARTPTS[tail];[tail][head]acrossfade=d=${X}:c1=tri:c2=tri[x];[body][x]concat=n=2:v=0:a=1,volume=-4dB`;
const r = ff(['-y', '-i', SRC, '-filter_complex', graph, '-ac', '1', '-ar', '44100', '-b:a', '64k', OUT]);
if (r.status) { console.error(r.stderr); process.exit(1); }

const len = parseFloat(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', OUT], { encoding: 'utf8' }).stdout);
const I = +((err(['-i', OUT, '-af', 'ebur128', '-f', 'null', '-']).match(/I:\s+(-?[\d.]+) LUFS\s*\n\s*Threshold/) || [])[1]);
/* the join: the last 1.5 s followed by the first 1.5 s, in 100 ms windows; the quietest of the six around the join itself (±0.3 s). The
   recording has pauses of its own (eight 100 ms windows under −80 dB), so only the join's own neighbourhood is judged. */
const j = err(['-i', OUT, '-i', OUT, '-filter_complex', `[0]atrim=start=${(len - 1.5).toFixed(3)},asetpts=PTS-STARTPTS[a];[1]atrim=0:1.5,asetpts=PTS-STARTPTS[b];` +
  '[a][b]concat=n=2:v=0:a=1,asetnsamples=4410,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level', '-f', 'null', '-']);
const rms = [...j.matchAll(/RMS_level=(-?[\d.]+|-inf)/g)].map(m => m[1] === '-inf' ? -120 : +m[1]);
const quietest = Math.min(...rms.slice(12, 18));   // windows 12 to 17: 0.3 s either side of the join at 1.5 s
const checks = [['length 130–140 s, at least 2 minutes (AU-24)', len >= 130 && len <= 140], ['loudness −41 ±1 LUFS', Math.abs(I + 41) <= 1],
  ['no gap at the join (quietest 100 ms within 0.3 s of it above −75 dB; the copy as made reaches −120)', quietest > -75]];
console.log(`ambient-office.mp3  ${len.toFixed(1)} s  ${I} LUFS  quietest across the join ${quietest.toFixed(1)} dB  ${fs.statSync(OUT).size} bytes`);
checks.forEach(([n, ok]) => console.log((ok ? 'ok    ' : 'FAIL  ') + n));
process.exit(checks.every(c => c[1]) ? 0 : 1);
