# Technical / LMS specification

What the course says to the LMS and when. SCORM 1.2 and SCORM 2004 are built from one source. Marks are explained in `README.md`.
Draft: the Finish rules are final only when the closing screen (T12) is built, and the MySU rules when the test account arrives.

## Connection
- **LMS-01** `test` The course finds the LMS API (`API` on SCORM 1.2, `API_1484_11` on 2004). With no LMS it runs on a built-in mock that keeps progress in the browser.
- **LMS-19** `todo` Opened inside an LMS (in a frame or a pop-up) but no API is found: today the course runs silently on the mock and nothing reaches the LMS. It must warn the learner. Build and test before the MySU test.
- **LMS-02** `test` On the first launch the status is set to incomplete.

## Progress
- **LMS-03** `test` Progress is saved in `suspend_data` in a compact form that names screens by id, never by position, and stays under 4,096 characters (the SCORM 1.2 limit) in the worst case.
- **LMS-04** `test` SCORM 2004 also gets `progress_measure` with each save.
- **LMS-05** `test` Progress is saved on every screen change; a relaunch resumes from `suspend_data`, not from `cmi.core.entry`.
- **LMS-06** `test` A save that fails (the commit fails, or the LMS refuses the progress data) shows a warning to the learner and is tried again every 10 seconds; the warning clears when saving works again. No other notice replaces the warning while it is showing.

## Result
- **LMS-07** `test` No score is sent before the assessment is finished.
- **LMS-08** `test` Not passed: the score is recorded. SCORM 1.2 records `lesson_status = failed` (the standard has no other way to say it); SCORM 2004 records `success_status = failed` and keeps `completion_status = incomplete`. Whether MySU reopens a failed 1.2 attempt is LMS-17.
- **LMS-09** `test` Passed: the score, "passed" and "completed" are sent when "You passed." appears (SCORM 1.2: `lesson_status = passed`; 2004: `completion_status = completed`, `success_status = passed`). Decided 11 Nov 2026.
- **LMS-10** `test` A recorded pass is never lowered: a later fail, a changed answer key or a revisit sends nothing to the LMS and counts no attempt. Only a higher score on a retake is sent.
- **LMS-11** `test` Looking at the result again sends nothing and counts no new attempt.
- **LMS-12** `test` Retake clears the answers and saves that to the LMS.

## Leaving
- **LMS-13** `test` Every exit except Finish suspends (`exit = suspend`), also after a pass, and sends the session time; the learner comes back to the screen they left. Leave course also sends `suspendAll` on 2004; closing the window does not (there is no time for it).
- **LMS-14** `test` The LMS adapter's Finish call ends the attempt (`exit` normal; 2004 `exitAll`) and sends no result: that is already recorded. The Finish button itself is T12.

## Package
- **LMS-15** `manual` Both packages upload to SCORM Cloud with no manifest warning and no API error (run 1 to 3, 11 Nov 2026; see the project note "Course on SCORM Cloud: test results").
- **LMS-16** `manual` Every file is loaded with `?v=<build>` so a re-upload is not served from cache; the package loads nothing from the internet.
- **LMS-17** `manual` MySU: which SCORM version, launch window size, whether a failed SCORM 1.2 attempt can be reopened, whether reopening a completed course keeps its status. Waits for the test account (asked for by 27 Nov).
- **LMS-18** `todo` After Finish, reopening the course (a new attempt on SCORM 2004) must not set a completed course back to incomplete. Decide and test with T12.
- **LMS-20** `todo` Start over after a result: the LMS keeps the old score (and `failed` on 1.2) while the course counts attempts from 0 again. Decide what is sent; with T12.
