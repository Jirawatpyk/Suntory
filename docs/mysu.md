# MySU

What is known about Suntory's LMS, MySU, and what the course must send it. Source: the MySU technical test (`../MySU-Test/`: `MySU-Test-Checklist.md`, the two test packages and their source). How the course talks to the LMS in code: `src/js/scorm.js`.

## Status

- **Standard**: not confirmed yet. The course ships both SCORM 1.2 and SCORM 2004 4th Edition, from one source.
- **Platform** (Eric, from Suntory's Learning Dept, 11 Dec 2026): MySU runs on **Cornerstone**. Online courses go up as a ZIP: SCORM 1.2, SCORM 2004, AICC or xAPI, one course per ZIP, at most 2 GB.
- **No test account.** The Learning Dept uploads the course, sets it private and assigns it to the testers, so the test below runs on the real MySU. One ZIP is one course: SCORM 2004 goes up first, 1.2 is the fallback.
- **MySU's own limits** (screen sizes, mobile app, pop-up or frame, reporting): still to be confirmed by the private-course test.
- **Pre-tested on SCORM Cloud** (Rustici SCORM Engine, the reference LMS), 14 Oct 2026, with the 3-minute test course. The course's `scorm.js` was ported from that test package.

| Check | SCORM 1.2 | SCORM 2004 |
| --- | --- | --- |
| Upload / manifest | No warnings | No warnings |
| Launch, API connection, learner name | Pass | Pass |
| Resume after closing mid-course | Pass | Pass |
| Fail recorded | `failed`, score 20 | `completed` + `failed`, score 20 (the 3-minute test package; the course itself sends `incomplete` + `failed`, see below) |
| Pass recorded | `passed`, score 100 | `completed` + `passed`, score 100 |
| Time spent recorded | Pass | Pass |
| Finish returns to LMS | Pass | Pass |
| API errors | 0 | 0 |

So a problem found on MySU is most likely a MySU setting, not the package.

## What MySU should record

| Item | SCORM 1.2 | SCORM 2004 |
| --- | --- | --- |
| Status after fail | `lesson_status = failed` | `completion = incomplete`, `success = failed` (`completed` only once passed) |
| Status after pass | `lesson_status = passed` | `completion = completed`, `success = passed` |
| Score | `score.raw` 0–100 | `score.raw` 0–100 and `score.scaled` 0–1 |
| Per-question answers | `interactions` | `interactions` |
| Time | `session_time` | `session_time` |
| Resume | `suspend_data`; `lesson_location` holds the screen id, for the LMS's reports (LMS-05) | `suspend_data`; `location` holds the screen id, for the LMS's reports (LMS-05) |

SCORM 1.2 has one status field, so it cannot report "completed" and "passed" separately. If MySU's reports need both, use SCORM 2004.

## Limits the course must keep

- `suspend_data` under 4,096 characters (the SCORM 1.2 limit), in the worst case.
- No requests to the internet: fonts, icons, media all inside the package.
- Pass mark 80% (8 of 10).

## Test on MySU (the Learning Dept uploads the course as a private course and assigns it to a test learner)

1. Upload the zip as a new course: accepted, no manifest error. The package is about 17.8 MB (18,196 KB) with the welcome and Chapters 1 to 4 recorded (9 Dec 2026; 15.7 MB before Chapters 3 and 4, whose 14 lines add 2.1 MB), and grows by about 1 MB for each minute of voice (about 25 MB with all 78 lines, if the rest average 10 s a line as Chapters 3 and 4 do): note any size limit MySU states.
2. Launch as a test learner: the course connects to the LMS and shows the learner's name where it uses it.
3. Go part-way, close the window, relaunch: the course resumes where the learner left, with earlier answers kept.
4. Fail the assessment: "not passed" and the score recorded as in the table above.
5. Retake and pass: "passed", the score and the time recorded.
6. Finish: returns to MySU; the report shows the final status, score and time. If the report shows the learner's location, it reads a screen id (`c2-intro`), and after Finish it is empty: the course sends `''` there (LMS-05). If MySU refuses an empty location (its LMS call log shows an error on `lesson_location` / `location`), tell DxT.
7. Repeat on a phone (MySU app or mobile browser): layout fits, buttons work, sound plays. The voice: after the start gate the welcome (C0-01) plays on course home, and Chapters 1 and 2 play with their subtitles, with no "Sound didn't load" notice; on an iPhone this is the real test of the voice's priming in the gate's press (AU-14). In the browser's network tools: `.mp3` files are served as `audio/mpeg` and answer range requests (206), and no content-security policy blocks media. On an iPhone (Safari) and an Android phone (Chrome), on a story screen while the Narrator speaks:
   - press Mute, then Replay: the first tap restarts the line and its subtitle;
   - the page does not move sideways under a finger;
   - tap Subtitles while muted: the whole tip "Subtitles stay on while sound is muted" shows on the screen;
   - the footer keeps two rows: the status line, then the five buttons and Next with its word.

   Found on 3 Dec 2026 (Style guide v2.5.13): before the fix, the Subtitles tip ran past the right edge while muted, the page became wider than the screen (418 px at 390), and Chromium's emulated phone missed a plain click on Replay; between 340 and 359 px Next dropped to a row of its own. Fixed and tested in Chromium, Firefox and WebKit from 320 to 767 px (`tests/sizes.spec.cjs`) and with a mouse in desktop Chrome; a finger on a real phone is still to check here.

Send back to DxT: which package worked, the result of each step, a screenshot of the learner report, and, if anything failed, the course's log of LMS calls (`__course.scorm.log` in the browser console; the test package had a Diagnostics button for this, the course has none yet).
