# Suntory Fraud Prevention eLearning (DxT)

Story-driven course for Suntory Beverage & Food Asia. Plain HTML/CSS/JS, no framework and no bundler. One source builds two SCORM packages (1.2 and 2004 4th Edition) for the MySU LMS.

## Run it
Open `src/index.html` in a browser. Outside an LMS the course uses a mock API that saves progress in the browser, so resume can be tested locally. Add `?fast=1` to skip the narration timing.

## Build
```
node build.cjs    # writes dist/Suntory-Fraud-Prevention_SCORM12.zip and _SCORM2004.zip
```
Needs only Node (no zip program, no packages), so it runs the same on Windows. Every build stamps `?v=<build>` on the CSS and JS so the LMS never serves old files after a re-upload.

## Test
```
node test/scene.cjs # T03 Story scene with the Chapter 4 screens: timing, pause, replay, recorded sound, phone
node test/question.cjs # T05 Question with Suntory's 10 assessment questions: keyboard, checking, feedback, resume, window sizes
node test/result.cjs # T06 Result + review: scoring once, pass and fail, retake, a recorded pass is final, review list, window sizes
node test/vote.cjs   # T11 Vote and chapter summary with the Chapter 7 screens
node test/concept.cjs # T08 Concept build with the Chapter 2 screen (the fraud triangle)
node test/spec.cjs   # every rule in spec/ has a test, every test cites a rule
npm test             # all of them, and proof that every named check ran
node tools/cues.cjs  # after recording: the lines that need a cue time in COURSE.timing (src/data/course.js)
BROWSER=webkit npm test   # the same in WebKit (Safari's engine) or firefox; CI runs both
npx playwright test tests/lms.spec.cjs    # a fake LMS that records every SCORM call, for 1.2 and 2004
npx playwright test tests/states.spec.cjs # every control in every state: hover, cursor, focus mark
npx playwright test tests/sweep.spec.cjs  # every screen at two sizes, before and after its activity: heading, scroll, cut-off text, axe
npx playwright test tests/sizes.spec.cjs  # the size matrix (spec LY-14): every built screen at 14 window sizes, before and after its activity
npx playwright test tests/limits.spec.cjs # every kind of text at its longest allowed length (LY-21), at four sizes
npx playwright test tests/music.spec.cjs  # music and ambient sound: what plays, how loud, what holds it
npx playwright test tests/shell.spec.cjs  # shell and layout rules from the UX/UI and accessibility reviews: centred stage, course home, dialogs, phone header, zoom
npx playwright test tests/run.spec.cjs    # the shell with the mock LMS: locks, resume, menus, the whole course to the end, phone width
npx playwright test tests/edge.spec.cjs   # locks at real speed (on Playwright's clock), Back, kept preferences, failed recording, return visits
npx playwright test tests/cross.spec.cjs  # notices, live region, reduced motion, sound before the start, pause/mute between screens, phone scrolling, save retry
npx playwright test tests/structure.spec.cjs # a broken screen shown at load, "listen, then act", the Mark
npm run test:unit    # no browser: spoken lines against the VO script, the word clock and cue list, the data check, saving, SCORM calls
```
Both need Playwright (Chromium).

## Adding a chapter
1. Write `src/data/chN.js`: `COURSE.built[N] = [ { id, template, title, … }, … ]`. Lines are copied from the VO script word for word; the VO ID is also the audio file name.
2. Add `<script src="data/chN.js"></script>` to `src/index.html`, before `data/scaffold.js`. The placeholder screen for that chapter goes away by itself.
3. Each template documents its data at the top of its file in `src/js/templates/`. Built so far: `intro` (T02), `scene` (T03), `desk` (T04, Chapter 3's inbox) with `chain` (T13) and `routine` (T14), `question` (T05), `result` (T06).

Assessment questions live in `src/data/assessment.js`: Suntory's questions 1 to 10 (received 24 Nov 2026), word for word, checked against `test/fixtures/assessment-suntory.json` (its file, all 15; 11 to 15 are in reserve). Spoken lines are checked against `test/fixtures/vo-script-v1.2.json` (VO script v1.2, DxT's draft of Suntory's review of 24 Nov, not signed off yet).

## CI
Every push to `main` runs `.github/workflows/ci.yml` on GitHub Actions: build both packages, run `npm test` (rules, content, behaviour, states and accessibility; Chromium), and keep the two zips as a download on the run page for 30 days. Run it locally with `npm install && npx playwright install chromium && npm run build && npm test`.

## Layout
| Path | What it is |
| --- | --- |
| `src/css/tokens.css`, `components.css` | Copied from the Style guide. Never edit them here; change the Style guide and copy again. |
| `src/css/course.css` | Small course-only glue. |
| `src/js/scorm.js` | LMS adapter (SCORM 1.2 + 2004 + mock). Passed on SCORM Cloud in the MySU test package. |
| `src/js/state.js` | Learner progress, kept under the 4,096-character `suspend_data` limit of SCORM 1.2. |
| `src/js/engine.js` | Screen list, Next/Back, locks, chapter unlock, start gate, course home. |
| `src/js/audio.js` | Voice-over by VO ID and subtitles. Lines without an audio file are timed from their word count. |
| `src/js/chrome.js` | Header, footer, Chapters menu, Help, Leave course, notices. |
| `src/js/preload.js` | Pictures and clips loaded ahead in the background from the start gate, in course order from the learner's place; clips kept whole in the page (spec LMS-24). |
| `src/js/templates/` | One file per screen template. |
| `src/data/` | Course content: `course.js` (settings, chapters) and one file per chapter. All wording lives here, not in the templates. |
| `src/media/audio/` | Voice-over as `<VO ID>.mp3` (for example `C3-05.mp3`). |

## Rules
- A screen is a template name plus data. Spoken lines are copied word for word from the VO script; on-screen-only text from the storyboard.
- The course is "incomplete" from the first launch. Score, pass and completion are sent when the result screen shows "You passed." (spec/technical.md, LMS-09). Every exit suspends, Finish included (LMS-18), so a reopened course is the same attempt and keeps its pass; `COURSE_CFG.finishEndsAttempt = true` makes Finish end the attempt if MySU needs it. The SCORM 1.2 manifest has no mastery score on purpose: with one, the LMS would mark the course passed by itself as soon as a score is saved.
- Progress is saved by screen id, so it survives a re-upload that adds or removes screens. Never reuse or rename a screen id once testers have started.
- British English. No requests to the internet: fonts, icons and media are all in the package.

Status (13 Nov 2026): course shell done; templates T01 to T06, T08 (Chapter 2) and T11 (Chapter 7) built; Chapters 1, 5, 6 and 8 are placeholders (`data/scaffold.js`) until T07, T09, T10 and T12 are built.
