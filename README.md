# Suntory Fraud Prevention eLearning (DxT)

Story-driven course for Suntory Beverage & Food Asia. Plain HTML/CSS/JS, no framework and no bundler. One source builds two SCORM packages (1.2 and 2004 4th Edition) for the MySU LMS.

## Run it
Open `src/index.html` in a browser. Outside an LMS the course uses a mock API that saves progress in the browser, so resume can be tested locally. Add `?fast=1` to skip the narration timing.

## Build
```
./build.sh        # writes dist/Suntory-Fraud-Prevention_SCORM12.zip and _SCORM2004.zip
```
Needs bash, zip and python3. Every build stamps `?v=<build>` on the CSS and JS so the LMS never serves old files after a re-upload.

## Test
```
node test/run.cjs   # needs Playwright (Chromium)
```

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
| `src/js/templates/` | One file per screen template. |
| `src/data/` | Course content: `course.js` (settings, chapters) and one file per chapter. All wording lives here, not in the templates. |
| `src/media/audio/` | Voice-over as `<VO ID>.mp3` (for example `C3-05.mp3`). |

## Rules
- A screen is a template name plus data. Spoken lines are copied word for word from the VO script; on-screen-only text from the storyboard.
- The course is "incomplete" from the first launch. Completion and pass are sent only when the learner presses Finish on the closing screen.
- British English. No requests to the internet: fonts, icons and media are all in the package.

Status (11 Nov 2026): course shell done; templates T01 (start + home) and T02 (chapter intro) done; other screens are placeholders (`data/scaffold.js`).
