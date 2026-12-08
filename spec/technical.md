# Technical / LMS specification

What the course says to the LMS and when. SCORM 1.2 and SCORM 2004 are built from one source. Marks are explained in `README.md`.
Draft: the MySU rules are final when the test account arrives. The Finish button is built (the closing screen, FN-03, 7 Dec 2026).

## Connection
- **LMS-01** `test` The course finds the LMS API (`API` on SCORM 1.2, `API_1484_11` on 2004): it looks up to 12 frames above itself, then in the window that opened it. With no LMS it runs on a built-in mock that keeps progress in the browser. A package of one SCORM version in an LMS that offers only the other finds nothing (then LMS-19 applies).
- **LMS-19** `test` Opened by something else (in a frame or a pop-up) with no LMS API to be found: the course still runs, and a warning that stays on every screen says nothing will be recorded and to open the course again from the learning platform. Not shown when the course is opened on its own (local testing) or in the DxT web preview.
- **LMS-21** `test` The LMS is found but refuses to start the session (for example the course is already open in another tab): the course runs and shows the same warning as LMS-19.
- **LMS-22** `test` If the LMS refuses the score or the status, the attempt is not counted as sent and the save warning shows; opening the result again sends it.
- **LMS-23** `test` Opened in browse or review mode (`cmi.core.lesson_mode` / `cmi.mode`): the course works as usual, a notice says the visit won't be recorded (it comes back if a warning replaced it), no screen says progress is saved, and no tracking data is sent: no SetValue and no Commit, except `adl.nav.request = exitAll` on Leave or Finish in 2004 so the LMS closes the course. No-credit launches are treated as normal (the LMS decides what counts).
- **LMS-02** `test` Whenever the LMS reports no status yet (empty, `not attempted`, `unknown`), the course sets `incomplete` at launch. A status the LMS already holds is left alone.

## Progress
- **LMS-03** `test` Progress is saved in `suspend_data` in a compact form that names screens by id, never by position, and stays under 4,096 characters (the SCORM 1.2 limit) in the worst case.
- **LMS-04** `test` SCORM 2004 also gets `progress_measure` with each save.
- **LMS-05** `test` Progress is saved on every screen change; a relaunch resumes from `suspend_data`, not from `cmi.core.entry`.
- **LMS-06** `test` A save that fails (the commit fails, or the LMS refuses the progress data) shows a warning to the learner and is tried again every 10 seconds; the warning clears only when a save works again. No lesser notice replaces the warning while it is showing.

## Result
- **LMS-07** `test` No score is sent before the assessment is finished.
- **LMS-08** `test` Not passed: the score of that attempt is recorded (`score.raw` 0 to 100, `min` 0, `max` 100; 2004 also `scaled` with two decimals), so after two fails the LMS holds the later score. SCORM 1.2 records `lesson_status = failed` (the standard has no other way to say it); SCORM 2004 records `success_status = failed` and keeps `completion_status = incomplete`. Whether MySU reopens a failed 1.2 attempt is LMS-17. The manifests set no mastery score: the course decides pass and completion.
- **LMS-09** `test` Passed: the score, "passed" and "completed" are sent when "You passed." appears (SCORM 1.2: `lesson_status = passed`; 2004: `completion_status = completed`, `success_status = passed`). Decided 11 Nov 2026.
- **LMS-10** `test` A recorded pass is never lowered: a later fail, a changed answer key or a revisit sends no score and no status, and counts no attempt (progress is still saved). After a pass the course offers no retake.
- **LMS-11** `test` Looking at the result again sends no score and no status and counts no new attempt.
- **LMS-12** `test` Retake clears the answers and saves that to the LMS.

## Leaving
- **LMS-13** `test` Every exit suspends (`exit = suspend`), Finish too (LMS-18), also after a pass, and sends the session time (1.2 `HHHH:MM:SS.SS`, 2004 `PT#H#M#S`); the learner comes back to the screen they left. On 2004, Leave course and Finish also send a navigation request: `suspendAll` while the course is not complete, `exitAll` once it is (on SCORM Cloud a session that ends with `suspendAll` is not rolled up, so a pass made in that session showed as "unknown"; with `exitAll` and `exit = suspend` it shows complete and the next launch still resumes; run 4, 12 Nov). Closing the window sends no request (there is no time for it). The session is ended once, and nothing is sent after it.
- **LMS-14** `test` The LMS adapter's Finish call sends no result (that is already recorded) and, by default, exits like Leave after a pass (`exit = suspend`; 2004 `exitAll`), see LMS-13 and LMS-18. With `COURSE_CFG.finishEndsAttempt = true` it ends the attempt instead (1.2 `exit` empty; 2004 `exit = normal` and `exitAll`), but only when the course is complete. The Finish button itself is on the closing screen (FN-03).

## Package
- **LMS-15** `manual` Both packages upload to SCORM Cloud with no manifest warning and no API error (run 1 to 3, 11 Nov 2026; see the project note "Course on SCORM Cloud: test results").
- **LMS-16** `manual` Scripts, style sheets, sound and images are loaded with `?v=<build>` (date and time to the second) so a re-upload is not served from cache; fonts are not stamped (they do not change). The package loads nothing from the internet.
- **LMS-17** `manual` MySU: which SCORM version, launch window size, whether a failed SCORM 1.2 attempt can be reopened, whether reopening a completed course keeps its status. Waits for the test account (asked for by 27 Nov).
- **LMS-18** `test` Decided 12 Nov: Finish does not end the attempt. A SCORM 2004 LMS starts a new, empty attempt after an attempt that ended normally, and the course would then write `incomplete` over a learner who has passed. Suspended, the reopened course is the same attempt: nothing is written over the pass and the learner comes back where they left. If MySU needs Finish to end the attempt, switch `finishEndsAttempt` on and check on MySU what a reopened course shows (LMS-17).
- **LMS-20** `test` Start over (offered only before a pass) clears the learner's place and answers and sends no result. The course keeps its record of attempts and best score; the LMS keeps the last score it was sent, and SCORM 1.2 keeps `failed` until the next result.
- **LMS-24** `test` Pictures are loaded ahead (`src/js/preload.js`, user, 8 Dec 2026): from the moment the start gate shows (before its press, so the first scene finds its pictures there; nothing plays, AU-14) and the page has loaded (a picture fetched before holds the load event back, which an LMS may wait for), after what the gate itself shows, every picture the course data names (`media/img/`, about 150, 7 MB): the pictures of the screen the press leads to (the kept place, or course home's next screen), then those of every chapter's and section's opening screen (where the Chapters menu leads), then the rest in course order from the learner's place, then the screens before it, at most two at a time; no new one is started while a picture of the screen on view (an `<img>` in `#main`) is still loading (for at most 3 s), and when a screen opens, one on its way that the screen does not show is stopped and fetched later, so it takes no connection the screen's own pictures need. A screen whose pictures were loaded shows them at once, with no request of its own. Clips, narration and music are not loaded ahead.

## Code
- **ST-01** `test` A template reaches the shell only through `ctx` (`src/js/engine.js`): it never reaches into the header or the footer (`#hdr`, `#ftr`), the saved progress (`SF.state`), the LMS (`SF.scorm`; reading `SF.scorm.passMark` is the one use allowed) or the engine (`SF.engine`), and never calls `setHeader` or `setNext` itself. What the Final Assessment's screens share (the questions, the answers, the score, the feedback words) is in `src/js/assessment.js`. A new template takes what it needs from `ctx`, or adds it there (survey change 2, 2 Dec 2026).
