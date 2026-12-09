/* Makes the course's voice-over files from the recorded masters (spec AU-11; Style guide, Sound): one MP3 per line ID in src/media/audio,
   at −16 LUFS integrated and a true peak at or under −1 dBTP, 44.1 kHz, 128 kbps mono. The masters are only read, never changed.
   Usage: node tools/vo.cjs <masters folder> <ID ...>      e.g. node tools/vo.cjs "../Audio/2026-12-08_ENUK_Voices" C0-01 C1-01
   A master is <ID>.mp3, <ID>.wav or <ID>_<anything> (C1-03_Alex.mp3), in the folder or one level down (Narrator/, Erica/ …).
   Two passes of ffmpeg's loudnorm (the second with the first's measurements, linear where the peaks allow). Every output is then
   measured again with the EBU R128 meter, not taken from the normaliser's report, and checked: loudness within ±1 LU of −16, true peak at
   or under −1 dBTP, length within 50 ms of the master, and a speaking rate for the script's word count (test/fixtures/vo-script-v1.2.json)
   that a person could speak, over the time from the first word to the last (the room tone at each end measured, not guessed): 100 to 220
   words a minute, or up to 260 for a line of eight words or fewer, which is said briskly ("Let’s look at that again." 245, Erica's
   "Leave it with me. I’ll sort it out." 240, both measured 9 Dec 2026). A file under the wrong ID fails that.
   Needs ffmpeg and ffprobe on the PATH. Prints one row per line and exits 1 if any check fails (the failed file is still written, to listen to). */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync, spawnSync } = require('child_process');
const TARGET = -16, TP = -1.5, CEIL = -1, OUT = path.resolve(__dirname, '..', 'src', 'media', 'audio');
const script = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'test', 'fixtures', 'vo-script-v1.2.json'), 'utf8')).lines;
const [dir, ...ids] = process.argv.slice(2);
if (!dir || !ids.length) { console.error('Usage: node tools/vo.cjs <masters folder> <ID ...>'); process.exit(2); }

const run = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { return (e.stdout || '') + (e.stderr || ''); } };
const ffmpegErr = args => spawnSync('ffmpeg', args, { encoding: 'utf8' }).stderr || '';   // ffmpeg reports its measurements on stderr
const length = f => parseFloat(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));
function meter(f) {   // integrated loudness and true peak, as the Style guide measures them
  const o = ffmpegErr(['-nostats', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const i = o.match(/Integrated loudness:\s+I:\s+(-?[\d.]+) LUFS/), p = o.match(/True peak:\s+Peak:\s+(-?[\d.]+) dBFS/);
  return { I: i ? +i[1] : NaN, TP: p ? +p[1] : NaN };
}
function spoken(f, len) {   // seconds from the first word to the last: the room tone at each end (silence under −40 dB for 0.1 s or more) left out
  const o = ffmpegErr(['-nostats', '-i', f, '-af', 'silencedetect=noise=-40dB:d=0.1', '-f', 'null', '-']);
  const st = [...o.matchAll(/silence_start: (-?[\d.]+)/g)].map(m => +m[1]), en = [...o.matchAll(/silence_end: ([\d.]+)/g)].map(m => +m[1]);
  if (!st.length) return len - 2 * Math.min(0.5, 0.2 * len);   // no silence at all: room tone above −40 dB, so about 0.5 s at each end is allowed, less on a very short line
  let a = 0, b = len;
  if (st[0] <= 0.01 && en.length) a = en[0];
  if (en.length < st.length || en[en.length - 1] >= len - 0.02) b = st[st.length - 1];
  return b - a;
}
function master(id) {
  const ok = n => new RegExp('^' + id.replace(/[-]/g, '\\-') + '(_.*)?\\.(mp3|wav)$', 'i').test(n);
  for (const d of [dir, ...fs.readdirSync(dir).map(n => path.join(dir, n)).filter(p => fs.statSync(p).isDirectory())]) {
    const hit = fs.readdirSync(d).filter(ok); if (hit.length > 1) throw new Error(id + ': more than one master in ' + d + ': ' + hit.join(', '));
    if (hit.length) return path.join(d, hit[0]);
  }
  return null;
}

const rows = []; let bad = 0;
for (const id of ids) {
  const line = script.find(l => l.id === id), src = master(id);
  if (!line) { rows.push([id, 'not a line in the VO script']); bad++; continue; }
  if (!src) { rows.push([id, 'no master found']); bad++; continue; }
  const before = meter(src), len0 = length(src);
  // pass 1: measure; pass 2: normalise with those measurements
  const m = ffmpegErr(['-nostats', '-i', src, '-af', `loudnorm=I=${TARGET}:TP=${TP}:LRA=11:print_format=json`, '-f', 'null', '-']).match(/\{[\s\S]*?\}/);
  if (!m) { rows.push([id, path.basename(src), 'loudnorm measured nothing (a file ffmpeg cannot read?)']); bad++; continue; }
  const j = JSON.parse(m[0]);
  const out = path.join(OUT, id + '.mp3');
  const encode = af => run('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-af', af, '-ar', '44100', '-ac', '1', '-codec:a', 'libmp3lame', '-b:a', '128k', '-map_metadata', '-1', out]);
  let after;
  if (len0 < 3) {
    /* loudnorm needs about 3 s to measure: a shorter line ("Not quite.", 1.7 s) gets the gain its own EBU R128 reading asks for, a limiter
       at −1.5 dBFS (0.841) for the true peak, and the gain is corrected from the result (the limiter takes some back), up to three times */
    let gain = TARGET - before.I;
    for (let k = 0; k < 3; k++) {
      encode(`volume=${gain.toFixed(2)}dB,alimiter=limit=0.841:level=false:attack=1:release=50`); after = meter(out);
      if (Math.abs(after.I - TARGET) <= 0.5) break; gain += TARGET - after.I;
    }
  } else {
    encode(`loudnorm=I=${TARGET}:TP=${TP}:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`);
    after = meter(out);
  }
  const len1 = length(out), wpm = line.words / Math.max(0.3, spoken(out, len1)) * 60, most = line.words <= 8 ? 260 : 220;
  const fails = [];
  if (!(Math.abs(after.I - TARGET) <= 1)) fails.push('loudness');
  if (!(after.TP <= CEIL)) fails.push('true peak');
  if (!(Math.abs(len1 - len0) <= 0.05)) fails.push('length');
  if (!(wpm >= 100 && wpm <= most)) fails.push('speaking rate');
  if (fails.length) bad++;
  rows.push([id, path.basename(src), `${before.I.toFixed(1)} → ${after.I.toFixed(1)} LUFS`, `TP ${before.TP.toFixed(1)} → ${after.TP.toFixed(1)} dBTP`,
    `${len0.toFixed(2)} → ${len1.toFixed(2)} s`, `${line.words} words, ${Math.round(wpm)} wpm`, fails.length ? 'FAIL: ' + fails.join(', ') : 'ok']);
}
rows.forEach(r => console.log(r.join('  ')));
console.log(bad ? `${bad} failed` : `all ${rows.length} ok`);
process.exit(bad ? 1 : 0);
