---
name: vo-import
description: Bring a batch of recorded voice-over lines into the course. Convert the masters to the course's level and format, list them, time each line's cues from the recordings, check them in real time, and update the spec, docs and the public Preview.
argument-hint: "<masters folder> [chapter or line IDs]"
---

Import voice-over: $ARGUMENTS

The first batch (C0-01, Chapters 1 and 2; PR #121) worked this way. Spoken words are fixed by the VO script v1.2 (`test/fixtures/vo-script-v1.2.json`, `docs/content/`): never edit those, a hook blocks it.

## 0. Before you start

- **The masters stay outside the repo**, in a dated folder in `../Audio`: one folder per talent (`2026-12-08_ENUK_Voices`) or one flat folder with the speaker as a suffix (`2026-12-09_VO_R1_C01-04`, `C4-02_Erica.mp3`); `vo.cjs` reads both. They are only read. `docs/sources.md` says where they are.
- **A folder may repeat lines already in.** Compare each master with the last batch's (`cmp`) and convert only the new or changed ones.
- **Ask the user which lines go in** when the folder holds more than one chapter. Import whole screens only: on a screen with some lines recorded and some not, some lines are spoken and the others pass in silence, timed by their words.
- **List the lines per screen** from `src/data/chN.js` (`sc.vo`, `sc.ask`, the feedback lines). Check each ID is in the script fixture and that its talent matches the script's speaker.
- Branch `feat/vo-<chapters>` from an up-to-date `main`. Needs `ffmpeg` and `ffprobe` on the PATH.

## 1. Convert

```
node tools/vo.cjs "../Audio/<folder>" C3-01 C3-02 …
```

- It writes `src/media/audio/<ID>.mp3` at −16 LUFS, true peak at or under −1 dBTP, 44.1 kHz, 128 kbps mono.
- It measures every output again and checks loudness, peak, length (within 50 ms of the master) and speaking rate. A file under the wrong ID fails the rate check.
- **Lines under 3 s** go through a gain and limiter path instead, because loudnorm needs about 3 s to measure. It corrects the gain up to three times.
- **It exits 1 on any failed check.** The failed file is still written, so you can listen to it. Don't keep a failed file: report it to the user with its row.
- The masters are MP3, so this is a second lossy encode. Say so in the PR.

## 2. List them

- Add the IDs to `window.COURSE_AUDIO` in `src/config.js`, in script order, before `'silence'`. The build lists `src/media/audio` itself; config.js is for the course run from src.
- `npm run test:unit -- unit/vo.test.mjs` checks the files and the list match both ways, and that every file is a music loop, `silence` or a script ID.

## 3. Time the cues from the recordings

A screen that shows something at a phrase (a trait, a lesson, a key word, a quote, a reveal) follows the word clock (AU-16), and so does each change of subtitle inside a line. Without a time, a phrase is placed evenly through the line. A real voice pauses, so the even guess is often a second off.

1. Time the words: `powershell -NoProfile -ExecutionPolicy Bypass -File tools/words.ps1 C3-04 C3-05 …` (Windows only; offline). It writes the second at which each word is said into `test/fixtures/vo-words.json`. Run it again for any line recorded again.
2. `node tools/cues.cjs` lists every phrase that needs a time, the subtitle changes included (desktop, phone), with its line and its even share.
   - A template it does not know yet needs a branch there first, as `character` got one in #121.
3. A phrase after a pause starts at the pause's end; any other at its word's own time in `vo-words.json`. The pauses, with ffmpeg's `silencedetect`:
   - sentence gaps: `-af silencedetect=noise=-40dB:d=0.1`;
   - commas and short pauses: `noise=-33dB:d=0.04`.

   Don't guess a phrase inside a clause from its syllables: that was up to 0.5 s off (15 Dec 2026).
4. Write the seconds into `COURSE.timing` in `src/data/course.js`, two decimals: `'C3-04': [[2.31, 'the phrase']]`. The phrase must be the exact words `cues.cjs` prints.
5. Run `node tools/cues.cjs` again: every row should now show its second. A subtitle change one word from another entry, and under 0.2 s from it, needs none.
6. `npx vitest run unit/timing.test.mjs` checks every entry and every subtitle change against the spoken words.

## 4. Screen-reader double reading (AU-30)

- A line that is heard in its recorded voice must not also be read into the live region.
- Find every `SF.chrome.announce(...)` in the chapter's templates that reads a spoken line's text.
- Skip each line for which `SF.audio.heard(line)` is true, as `character.js` and `triangle.js` do.
- Leave on-screen-only text (prompts, verdict panels) alone.
- Add the chapter to AU-30's list in `spec/behaviour.md`, and give it a heard-versus-muted test in `tests/vo.spec.cjs`.

## 5. Test in real time

Fast mode (`?fast=1`) times every line by its words and never asks for a file (AU-16). **A test that is meant to prove a recording plays must therefore run without fast mode.**

- **Extend `tests/vo.spec.cjs`** (real time, all three engines):
  - one of the new lines plays from its file, about its real length;
  - its subtitle moves through its cues;
  - no "Sound didn't load" notice (AU-12).
- **Run the specs of the screens the batch touches** in Chromium, Firefox and WebKit. Locally, run only the related tests; CI runs the whole suite.
- **Traps:**
  - **A test that installs `page.clock` (the fake clock)** while recorded lines play never sees `ended`. It must keep the word clock: override `COURSE_AUDIO` to the music only, as `edge.spec`'s walk does.
  - **A test that waits a fixed time** for a line to end breaks once that line is recorded. Wait for the state instead (`settle()`, `waitForFunction`).
  - **The start gate primes the voice element with `silence.mp3` inside the press** (`SF.audio.unlock()`, AU-14), for iOS. Don't remove it, and don't play anything from a timer before it.
  - **WebKit on Windows refuses `data:` audio**, so a primer or test sound must be a file.

## 6. Spec and docs

- **`spec/behaviour.md` AU-11:** "Recorded so far", with the date, and the number of cues set from the recordings.
- **`docs/sources.md`:** the voice-over row (the batch, the folder).
- **`docs/survey.md`:** the recorded count in the coverage table, the recordings in "Open before release", the voice-over row under Assets, and anything still listed as missing.
- **`docs/mysu.md`:**
  - step 1's package size: `npm run build`, then the zip sizes in `dist/`;
  - give the size before and after in the PR. MySU's upload limit is still unknown.

## 7. Reviews and PR

Follow CLAUDE.md:

1. `/code-review`.
2. `/review` with:
   - content-checker: the IDs, talents and lengths against the script;
   - scorm-tester: both packages carry and list the files;
   - a11y-reviewer: subtitles, Mute, Pause and AU-30 with real recordings.
3. `/verify` in real time:
   - the cues land on their phrases;
   - Mute, Pause and Replay with a real file;
   - one missing file (AU-12);
   - leaving mid-line.
4. The PR says what you could not check: you can measure but not listen. The user listens for sync and level (AU-11). A real iPhone checks AU-14.

## 8. After the merge: the public Preview

The Preview (artifact `acb2e44c-a730-4820-b7fa-ee1ab318f778`, "Fraud Prevention", shared publicly) mirrors `src/` file by file.

1. **Check first.** Compare each changed file's sha256 (`list_files`) with the pre-merge version, so nothing newer is overwritten. Hash both the LF and the CRLF form: the Preview holds some files with each.
2. **Publish everything in one `publish_files` call** (`shared_live: "public"`, `artifact_title: "Fraud Prevention"`):
   - the new `media/audio/<ID>.mp3`;
   - the changed JS and data files;
   - **the Preview's own `config.js`**, never the repo's. It keeps `window.COURSE_PREVIEW = true;` and gets the new IDs in `COURSE_AUDIO` by hand.
3. **Check the result:**
   - a file answers `audio/mpeg`;
   - a range request answers `206`;
   - `config.js` still has `COURSE_PREVIEW`.

   The frame's address is the artifact page's iframe `src`.
