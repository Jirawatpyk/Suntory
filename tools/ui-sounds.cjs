/* Puts the four recorded feedback sounds into the course (spec AU-31, AU-33; chosen by the user on 8 Dec 2026): src/js/sound-samples.js,
   which holds each as a WAV in base64 (window.SF_SAMPLES), for src/js/sound.js to decode at the start gate's press. A script, not files to
   fetch: a page opened from disk may not fetch its own files, and Web Audio from an <audio> element is silent there.
   Usage: node tools/ui-sounds.cjs [folder]   (default ../Audio beside the repo; read only, never changed)
   The folder holds ui-select.wav, ui-correct.wav, ui-incorrect.wav and ui-clue.wav: the marimba hits cut from the user's
   marimba_sfx_sequence.wav (in the same folder; its three takes are identical, so the first was used). How they were cut
   (python tools/ui-cut.py): each hit from its onset, a 2 ms fade in, the tail faded with a cosine to the Style guide's length; a two-note
   sound's second hit, which came 0.5-0.6 s later, moved to 100 ms (Correct, C4 then G4) and 80 ms (Clue found, C5 then G5); Incorrect
   (C3) cut below 250 Hz, steeply, so laptop and phone speakers play it (it measured 14 dB under Correct there, 4.5 dB after); each peak
   levelled to -19 dBFS, 1 dB under the Style guide's ceiling, as the made-in-code tones.
   Checks each: mono, 16-bit, 44.1 kHz; its length within the Style guide's range; its peak -19 +/-0.2 dBFS. Exits 1 if any check fails. */
'use strict';
const fs = require('fs'), path = require('path');
const DIR = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', 'Audio'));
const OUT = path.join(__dirname, '..', 'src', 'js', 'sound-samples.js');
const SOUNDS = { tick: ['ui-select.wav', 40, 60], right: ['ui-correct.wav', 200, 250], wrong: ['ui-incorrect.wav', 180, 220], clue: ['ui-clue.wav', 280, 320] };   // ms, the Style guide's ranges (Clue found: about 300)

/* the fmt and data chunks of a RIFF WAV; anything else (a LIST chunk an encoder added) is left out of the copy the course gets */
function read(file) {
  const b = fs.readFileSync(file); if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WAVE') throw new Error(file + ' is not a WAV');
  let fmt = null, data = null;
  for (let i = 12; i + 8 <= b.length;) { const id = b.toString('ascii', i, i + 4), n = b.readUInt32LE(i + 4);
    if (id === 'fmt ') fmt = b.subarray(i + 8, i + 8 + n); if (id === 'data') data = b.subarray(i + 8, i + 8 + n); i += 8 + n + (n & 1); }
  if (!fmt || !data) throw new Error(file + ': no fmt or data chunk');
  return { format: fmt.readUInt16LE(0), channels: fmt.readUInt16LE(2), rate: fmt.readUInt32LE(4), bits: fmt.readUInt16LE(14), data };
}
function wav(w) {   // a plain 44-byte header and the samples
  const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + w.data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(w.data.length, 40); return Buffer.concat([h, w.data]);
}

let bad = 0; const out = {};
for (const [key, [file, lo, hi]] of Object.entries(SOUNDS)) {
  const w = read(path.join(DIR, file)), n = w.data.length / 2;
  let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(w.data.readInt16LE(i * 2)));
  const ms = n / w.rate * 1000, db = 20 * Math.log10(pk / 32768);
  const checks = [['mono 16-bit 44.1 kHz PCM', w.format === 1 && w.channels === 1 && w.bits === 16 && w.rate === 44100], [`length ${lo}-${hi} ms`, ms >= lo && ms <= hi], ['peak -19 +/-0.2 dBFS', Math.abs(db + 19) <= 0.2]];
  const fails = checks.filter(c => !c[1]).map(c => c[0]); bad += fails.length;
  console.log(`${key.padEnd(6)} ${file.padEnd(17)} ${ms.toFixed(0).padStart(4)} ms  peak ${db.toFixed(1)} dBFS  ${fails.length ? 'FAIL: ' + fails.join(', ') : 'ok'}`);
  out[key] = wav(w).toString('base64');
}
if (bad) process.exit(1);
fs.writeFileSync(OUT, '/* Made by tools/ui-sounds.cjs from the recorded marimba hits in ../Audio (spec AU-31): do not edit, make it again. Each feedback sound\n' +
  '   as a mono 16-bit 44.1 kHz WAV in base64, decoded by src/js/sound.js at the start gate\'s press. */\n' +
  'window.SF_SAMPLES = {\n' + Object.entries(out).map(([k, v]) => `  ${k}: '${v}'`).join(',\n') + '\n};\n');
console.log('wrote ' + path.relative(process.cwd(), OUT) + ', ' + Math.round(fs.statSync(OUT).size / 1024) + ' KB');
