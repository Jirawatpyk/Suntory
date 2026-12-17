# Survey

What is left before the course can go to MySU and to Suntory's review, and what would make the next changes cheaper. Surveyed on 9 Dec 2026 on `main` at 0efc77b (#135). The sources were `docs/content/` (regenerated from the masters: no change), `docs/scope.md`, `docs/mysu.md`, `src/`, `spec/`, `tests/`, `unit/` and `test/`. The masters in `../Characters`, `../Backgrounds` and `../Audio` were read too, along with the latest CI run on `main` (48202276476). This survey replaces the one of 1 Dec 2026, whose last version is in git at 0ddc3f7. Section 3 gives the state of each of its open items.

Screens and VO IDs were counted from the loaded data (`COURSE.screens`, through `unit/course.mjs`), not by reading. Items marked "read from the code" were not run. Items marked "measured" were run in the course on 9 Dec 2026.

## Done since this survey (9 Dec 2026)

Everything below "Claude can do now" in this survey was taken up the same day. Merged, each through `/code-review`, the course reviewers that apply and `/verify`, and patched into the public Preview where it changed `src/`:

| PR | What | Survey item |
| --- | --- | --- |
| #137 | CI: one `spec` job instead of four test groups; the Firefox and WebKit jobs run only their shard; `test/browser.cjs` removed (CI has 15 checks now) | §7 |
| #138 | "Sound didn't load" goes when a recording plays again, and lines count as heard again | §2 item 6 (a11y M3) |
| #139 | LMS: a refused session no longer retries its saves; a completion the LMS holds is never lowered; dead state field and exports removed; one suspend-data bound | §4 item 7, §7 gaps |
| #140 | `course.css`: 23 duplicated selectors merged, 4 repeated keyframes collapsed, one exact type token; no visible change | §4 item 6 (in part) |
| #141 | `ctx.follow` and `SF.words.from`: narrated arrivals in one place; a later visit stays at its end while its lines play (found by the UI review) | §4 item 1 |
| #142 | A session that is not recorded no longer says progress is saved (shell words: DxT's to fix, decided 9 Dec) | §2 item 7 |
| #143 | Tests: CI flakes MO-11, AU-20/22, CA-10 and the AU-12 wait fixed by waiting for the condition; long sleeps wait for motion to end | §7 |
| #144 | A double click on Next or Back moves one screen also when the next screen is slow to draw (SH-25; found by #143) | new |
| #145 | The template–shell boundary: `ctx` covers what templates use (ST-01 widened), per-template data checks, `summary` in its own file, the inbox's and vote's shared parts in modules | §4 items 2, 3, 4 |
| #146 | Test: the start gate's MO-09 test moves the pointer off Help before the dialog closes; WebKit's late hover colour change had turned `main` red | §7 |
| #149 | Review mode: the notice comes back quietly (no role) when a warning that replaced it goes | §2 item 7 |
| #150 | A word-by-word heading is read as its text: the whole text once, visually hidden, and each arriving word hidden from screen readers | §2 item 7 |
| #151 | `course.css`: two stray `}` removed; the header slot's rule applies again (the clue counter no longer runs into Show a hint at 861–1023 px) | §2 item 7 |
| #152 | Review mode: the notice leaves after the first screen change and does not come back (the user's choice C, 9 Dec); the review goodbye screen says nothing is recorded | §2 item 7 |
| #154 | Review mode: course home says the visit is not recorded in its hero's top line, not in the notice row, so it fits the window (the user's choice B, 9 Dec) | §2 item 7 |
| #160 | Screen readers: the seven findings of the NVDA pass (9 Dec, NVDA in Chrome on Windows, the whole course at real timing) fixed: no "clickable" on whole screens, no heading read twice, the live region and the subtitle bar not read again, hidden words kept apart, a press that moves focus to Next says what it did (SH-41 to SH-45) | §2 item 5 (SH-21, in part) |
| #155, #156 | The goodbye pair: CompleteCard's light card (Style guide 2.26.0) after Leave course and after Finish in a review visit: the place, how far, how to come back; a failed save says so (SH-39) | §4 item 9 |

The Asset list is up to date as `docs/assets.md` and the claude.ai Sheet (§5).

## 1. Coverage by chapter

The course has every screen the storyboard asks for. There are 57 screens and no stub (`src/data/scaffold.js` adds none). Course home and the start gate are drawn by the shell (`src/js/engine.js`) and are not screens.

| Chapter | Storyboard beats | Screens (template) | VO used / script | VO recorded |
| --- | --- | --- | --- | --- |
| 0 Welcome | VO script only | Course home, shell (`course.js:46`) | 1 / 1 (C0-01) | 1 |
| 1 Fraud isn't always obvious | Opening; four colleagues; who is it; reveal; bridge | `c1-intro` (intro), `c1-who` (character) | 9 / 9 | 9 |
| 2 Why good people commit fraud | Opening; triangle; question; feedback and ACFE figure | `c2-intro`, `c2-triangle`, `c2-ask` (triangle) | 9 / 9 | 9 |
| 3 Review and approval | Opening; principles; inbox; requests A–C; key message | `c3-intro`, `c3-bridge` (chain), `c3-inbox` (desk), `c3-key` (routine) | 9 / 9 | 9 |
| 4 Meet Erica | Opening; Erica introduced | `c4-intro`, `c4-meet`, `c4-trust` (meet) | 5 / 5 | 5 |
| 5 Red flags | Opening; six moments; reflection; clue hunt and "Would you raise a concern?"; debrief | `c5-intro`, `c5-scene-1`…`6` (scene), `c5-reflect` (reflect), `c5-hunt` (hunt), `c5-debrief` (debrief) | 13 / 13 | 13 |
| 6 Case studies | Opening; bridge; cases 1–3 | `c6-intro`, `c6-bridge` (scene), `c6-case-1`…`3` (case) | 9 / 9 | 9 |
| 7 Everyday decisions | Opening; five votes; in short | `c7-intro`, `c7-vote-1`…`5` (vote), `c7-summary` (summary, in `vote.js`) | 7 / 7 | 7 |
| 8 If you notice something | Opening; nine beats ending on "Could this have been prevented?" | `c8-intro`, `c8-notice`, `c8-report`, `c8-after` (pov), `c8-concern` (concern), `c8-routes` (routes), `c8-findings`, `c8-prevent` (casefile), `c8-controls` (split) | 12 / 12 | 12 |
| Final Assessment | 10 questions, result | `a-intro` (assessintro), `a-q1`…`a-q10` (question), `a-result` (result) | none (on-screen only) | – |
| Final Takeaways | Five bullets | `t-takeaways` (takeaways) | 3 / 3 (C9-01 to C9-03) | 3 |
| Closing | VO script only (C9-04) | `z-closing` (closing) | 1 / 1 | 1 |
| **Total** | | **57 screens, 24 templates** | **78 / 78** | **78 / 78** |

Notes:

- **Clue hunt.** The storyboard's ten clues are "examples". The hunt has six scheme clues and four decoys (`ch5.js:83-100`), from the redesign around Erica's desk (storyboard v5.2 note).
- **Screens with no storyboard beat.** These are `c6-bridge` (C6-01), `a-intro`, `a-result` (implied by the pass-mark sentence) and `z-closing` (C9-04, from the VO script).
- **Assessment.** Questions 1–10 in `src/data/assessment.js` match Suntory's text (`test/fixtures/assessment-suntory.json`), with the two edits its header names. Reserve questions 11–15 are used nowhere.
- **VO text.** All 78 lines match the VO script v1.2 word for word (`unit/content.test.mjs`, `unit/vo.test.mjs`).

## 2. Open before release

What stands between today's course and a package for MySU and for Suntory's review. Each item names who it waits on.

1. **Recordings: all 78 lines are in** (15 Dec 2026, from `../Audio/2026-12-14_VO_FULL COURSE`; C5-06 recorded again, 17 Dec, from `../Audio/2026-12-17_VO_C5-06`). What is left is listening. *Waits on: the user (AU-11 by ear).*
   - AU-11 by ear across the course, and CA-09 (the case points, figure and lesson still arrive with their words). Measured on 15 Dec 2026 against the second at which each word is said: every picture and every subtitle change is within 0.25 s by the course's clock, and `unit/timing.test.mjs` keeps it so. What only an ear can judge: the tone, and the level from chapter to chapter.
   - Kept by the user's choice though `tools/vo.cjs` fails their speaking rate: C4-02 and C4-03 (9 Dec). C5-06, the fastest of the 78 at 289 words a minute over its speech (limit 260), was recorded again and passes at 235 (17 Dec). C5-03 ("They’re very reliable.") measures 99.6, just under the floor of 100, but is not slow: a breath about 0.4 s before its first word counts as speech there. Kept.
   - The VO script v1.2 is not signed off (`docs/sources.md:10`).
2. **Visible placeholders.** *Waits on: Suntory; asked for with draft 1 on 9 Dec 2026.*
   - The Suntory logo: `[Suntory logo]` in a dashed 128 × 36 box on course home (`src/js/chrome.js:154`).
   - The Speak Up hotline number: "Hotline number · from Suntory" (`src/data/ch8.js:51`, `src/js/templates/routes.js:31`).
   - The QR code: a dashed box with a QR icon (`routes.js:32`).
   - The help contact: "MySU helpdesk" (`src/data/course.js:29`, marked as a placeholder).
3. **DxT drafts not yet reviewed by Suntory.** Each data file's header comment names them. *Waits on: Suntory: draft 1 went to them for review on 9 Dec 2026 (`docs/scope.md`, the review rounds).*
   - **Course:** the chapter opening sentences, the course-complete words, the closing section's label (`course.js:3, 48, 68`).
   - **Ch1:** "Meet four colleagues", "Her story follows", the ACFE fact's wording; Suntory to confirm the figures (`ch1.js:13-16`).
   - **Ch2:** the c2-ask heading (screen readers only), "Fraud", the source line, the key words and leads per side, `whyNot`, `bridge` (`ch2.js:3-5`).
   - **Ch3:** the stamp lines, tile words, titles, hint, captions, avatar letters, and request A's Check and Ask steps, which come from VO script v1.1, not v1.2 or the storyboard (`ch3.js:15-23`).
   - **Ch4:** "Watch", the numbers 1–6, the alt texts (`ch4.js:5-8`).
   - **Ch5:** the moment marker, the supplier record, the calendar, and every hunt word except the clue labels, principles and question (`ch5.js:6, 70-71, 109-112`).
   - **Ch6:** the headings and labels, Jamie's line, Case 1's principle, and the loss figures S$260,000, S$2.4 million and S$6,000; the storyboard still reads "S$xxx" for Case 3 (`ch6.js:5-8, 36, 48, 60`).
   - **Ch7:** "Expected", "Statement N", the summary pairings, titles, "Your vote", the footer statuses (`ch7.js:8-14`).
   - **Ch8:** titles, route details, timeline labels, "Confidential", "What you need to speak up", "You", "Check", "Your answer", the seal, the headings after Yes and No (`ch8.js:4-11`).
   - **Assessment:** the a-intro rules (`assessment.js:153`).
   - **Final Takeaways:** cards 4 and 5 follow the VO script, not the storyboard's bullets (E11, PR #87). The takeaways and the closing add no words of their own (`final.js:1-13`).
   - **Result and review:** the course-home result card's words are DxT drafts (HomeResult, PR #101). Two notes go with them: rereading chapters between attempts (R4), and asking again before the answer is shown (R6), which would take the eighth interactive moment and is not built (PR #99).
4. **MySU unknowns** (`docs/mysu.md`). *Waits on: Suntory's Learning Dept uploading the package as a private course and assigning testers (Eric, 11 Dec 2026).*
   - **What is known since 11 Dec 2026** (Eric, from Suntory's Learning Dept): MySU runs on **Cornerstone**; it takes SCORM 1.2, SCORM 2004, AICC and xAPI as a ZIP, one course per ZIP, at most 2 GB. There is **no test account**: the Learning Dept uploads the course, sets it private and assigns it to the testers. So one version goes up first: SCORM 2004 (it reports completion and pass separately), with 1.2 kept as the fallback.
   - **To agree with Eric before the upload:** who tests (can someone from DxT be assigned, or do Suntory staff run the steps in `docs/mysu.md` and send back screenshots); whether a tester can fail, retake and pass, and relaunch, or an admin must reset the course; a tester on a phone (the MySU app or a mobile browser); a screenshot of the admin's learner report (status, score, time).
   - **To send:** a fresh build from `main` (`npm run build`), the 2004 ZIP first, with a short English checklist for the testers taken from `docs/mysu.md`.
   - Which SCORM version Cornerstone plays best, and MySU's own limits (`:8`). Nothing has run on MySU yet, only on SCORM Cloud (`:9`).
   - Package size: about 23.6 MB (24,118 KB) with every recording (`docs/mysu.md`, test step 1); MySU's limit is 2 GB, so size is no longer a question.
   - Whether the report shows the location and accepts an empty one (LMS-05, `:50`).
   - Whether the course runs in a frame or a pop-up (LMS-17). If it stays in a frame after Finish, DxT drafts a line saying it can be reopened from MySU (E13, PR #88).
   - Whether a failed SCORM 1.2 attempt can be reopened, and whether reopening a completed course keeps its status (LMS-17).
   - **`interactions`**: `docs/mysu.md:31` lists per-question answers under `interactions` for both versions. `src/js/scorm.js` writes none, and no spec rule asks for them. Decide with the account: write them (a new LMS rule) or take the row out of `mysu.md`.
   - Phones (`:51-57`): the voice primed by the gate press on an iPhone (AU-14); `.mp3` served as `audio/mpeg` with range requests and no CSP blocking media; a finger on a real phone.
5. **Manual checks not yet done by hand** (`spec/`, marked `manual`).
   - SH-21: keyboard alone and a real screen reader (NVDA, VoiceOver) in Chrome, Edge and Safari. This also covers the reading order the Chapter 6 and 7 reviews could not check: in the cases, the voted buttons and the summary's chips (old survey items 20 and 21).
     - ~~NVDA in Chrome on Windows, by keyboard, the whole course at real timing.~~ Done 9 Dec 2026: seven minor findings, all fixed in #160 (SH-41 to SH-45). A second NVDA run on the fixed course would confirm them by ear.
     - Still to do: VoiceOver with Safari on a Mac and an iPhone, and Edge.
   - MO-06 and MO-18: real Safari on a Mac and an iPhone.
   - AU-24 and AU-34: the music and the feedback sounds by ear, an iPhone included.
   - MO-07: DxT checks each AI-made clip against the Character Bible.
   - CA-09 (after the recordings), LMS-16 (cache stamps).
   - ~~LMS-15: the last SCORM Cloud upload was on 11 Nov 2026, before most of the course was built. Run it again on today's packages.~~ Done 9 Dec 2026: both packages (build 20261209035101) on SCORM Cloud, every step passed with no API errors, and a full 2004 run at real timing. Run it again on the package that goes to MySU.
   - LMS-17: see item 4.
   - *Waits on:* DxT and QA devices; LMS-17 waits on the private-course test on MySU (item 4).
6. **Open points recorded in earlier PRs, not rechecked here.**
   - *For DxT:*
     - ~~a11y M3: the "Sound didn't load" notice stays after leaving the screen whose recording failed (PR #121).~~ Done, #138.
     - The footer status text jumps; a Style guide change (PR #91).
   - *For a course-wide short-window rule:* c2-ask's Next falls below a window under 560 px high (PRs #103, #105).
7. **Found by the reviews of 9 Dec 2026, on `main` before.** All taken up the same day (the user asked for them to be fixed).
   - **Done, #150.** ~~"crime ." on course home~~. Two things were reported as one:
     - **Screen readers:** with motion on, browse mode read the word spans: seven text nodes in Chromium ("crime" and "." apart), and "Fraud rarelylooks likea crime." in Firefox and WebKit where a line wraps. Now the heading holds its text once, visually hidden, and each word is hidden from screen readers (MO-03); the same for the chapter openings, c1-who and c3-routine.
     - **The visible gap is not a bug:** measured 0 px between "crime" and "." in all three engines; the full stop in Plus Jakarta Sans 800 at 44 px is 18 px wide with its ink 5 px in, and plain text (motion off) looks the same.
   - **Not a bug: in WebKit two taps 150 ms apart on Next moved two screens.** Rechecked on `main` (3605e73), WebKit at 390 × 664: presses that really landed under 400 ms apart (153–394 ms, 12 runs) move one screen, as in Chromium; one that landed 587 ms apart moved two, as SH-25 allows. Playwright's `tap()` adds 150–200 ms of its own in WebKit, so the reported "150 ms" taps landed about 440 ms apart.
   - **Done, #142.** ~~A session the LMS refused, or an orphan launch, still says progress is saved.~~ The start gate's row ("Your progress is saved as you go.", `src/js/engine.js:92`), Help (`src/js/chrome.js:123`), the Leave dialog ("Saves your place", `chrome.js:114, 134`) and the goodbye screen (`engine.js:519`) check only review mode, while the notice above says nothing will be recorded (LMS-19, LMS-21). The fix needs new on-screen words, a DxT draft for Suntory. Found by scorm-tester on PR #139.
   - **Done, #149.** ~~In review mode the review notice is read out again whenever a warning clears.~~ It comes back without its role. Then the user chose (9 Dec, option C over keeping it or a close button) that it leaves after the first screen change and does not come back, as the Style guide's Notice says for information: #152. Warnings get no close button: they stay until solved (SH-27). `a-intro` and `a-result` then say nothing about recording; the user accepted that with C.
   - **Done, #154 (option B, the user, 9 Dec).** ~~Course home with the review notice is taller than the window (795 px at 1280 × 720; its main button 15 px below it).~~ On a review visit course home says "Review visit · nothing is recorded" in its hero's top line, not in the notice row; it fits at every LY-08 size in its first-visit, complete and failed states.
   - **Done, #151.** ~~Two stray `}` in `src/css/course.css` drop the rule after them.~~ The header slot is a flex row again: the only visible change is on c5-hunt at 861–1023 px, where the clue counter no longer runs into Show a hint (a 12 px gap, centred).
   - **The live region against a recorded voice (AU-30), in every chapter that reads feedback out (Chapters 1 to 3, 7 and 8).** Found by the a11y review of the Chapter 3 and 4 voice-over (9 Dec). What is decided when a line starts is not revisited: a learner who mutes part-way through a recorded line, or whose recording fails then, hears neither the rest of it nor a reading of it (the subtitle still shows it). And the on-screen-only part (c3-inbox's principles and unspoken steps, c2-ask's fact) is read out as the voice starts, so a screen reader speaks over the voice for the line's length; it could come when the line ends, with "Open the next request.". Chapter 7's vote and Chapter 8's prevent feedback (15 Dec) read their verdict and principle, or heading, as the voice starts in the same way. c8-prevent's reflection ("Which of these checks could you ask about in your own team?"), shown when C8-12 ends, is never read into the live region, heard or not (found by the code review of 15 Dec; as built before). One rule for all five templates, so decided for the course, not in the voice-over PR.

## 3. Carried over

Every item the survey of 1 Dec 2026 left open, with its state on 0efc77b. "Done" names the commit or PR; "open" names where it now sits in this survey.

| Old item | State |
| --- | --- |
| Change 1, sections after the chapters | Done, #7 (ab0856f): `COURSE.sections` (`course.js:64-72`); no `'A'`/`'Z'` left in `src/js` |
| Change 2, templates through `ctx` | Done 2 Dec (ST-01). The rule's wording is narrower than what templates do: §4 item 2 |
| Change 3, course-wide words in data | Open: §4 item 5 and §6 |
| Change 4, scene positions | Done 3 Dec. The rules that win by their order in `course.css`: §4 item 6 |
| Change 5, T07 on CharacterChoice | Dropped: superseded by the Chapter 1 redesign (WorkdayPanels, 5 Dec) |
| Change 6, tidy `course.css` | Open: §4 item 6 |
| Change 7, `lesson_location` | Done, #132 (0ddc3f7): the screen id, empty on course home (LMS-05) |
| Change 7, `config.js` names `build.cjs` | Done 5 Dec |
| Change 7, the English " Pause. " join | Open, smaller: it is now in the data check that the parts of a request add up to its VO line (`src/js/templates/desk.js:90`), not in shown text. §6 |
| Change 7, inbox `why` repeats the VO | Done: `why` is now optional and used once (`ch3.js:80`), only where it is the start of the line (`desk.js:23`) |
| §3, all 78 VO lines | Recorded (15 Dec); listening open: §2 item 1 |
| §3, BG-02, BG-03, BG-05, BG-07, BG-09 | Done: `bg02-*`, `bg03-*`, `bg-meeting-room`, `bg-warehouse`, `bg-corridor` in `src/media/img` |
| §3, Erica E-04 to E-06 | Done: `erica-e04` to `erica-e06` (and E-07 for c3-key, PR #120) |
| §3, Erica E-03 (sad) | Dropped: E-03 is not used. The Chapter 8 board (approved 6 Dec) ends on the empty desk (BG-03) |
| §3, `erica-reveal`, `office-open-plan.jpg` | Dropped for the course. Still named in `docs/style-guide/characters.md:9, 13`, which is the Style guide's own page |
| §3, Alex, Jamie, Ryan second poses; Chapter 6 pictures | Done 4 Dec |
| §3, per-question pictures | Done: one per question (`qp01` to `qp10`) |
| §3, the Suntory logo; hotline details and QR code | Open: §2 item 2 |
| §3, ambient office, UI sounds | Done 8 Dec (#125, #127, #130) |
| §3, the Asset list out of date | Done 9 Dec 2026: `docs/assets.md`, and the claude.ai Sheet brought up to date the same day |
| §4, T09, T10, T12 to build | Done: the clue hunt, the case and the Chapter 8 templates. No `todo` rule is left in `spec/` |
| §4, the stub template | Unused, still loaded: §4 item 7 |
| §5, the concept CB-12 flake | Dropped: `concept.spec` was replaced with the Chapter 2 rebuild (`triangle.spec.cjs`) |
| §5, the SH-33 flake (`transition.spec`) | Done, #100: it waits for the class to go instead of a fixed 600 ms |
| §5, the SH-30 flake (`cross.spec`, Help on a phone) | Not seen again since 3 Dec; not rechecked |
| §5, `interactions` | Open: §2 item 4 |
| §5, LMS-08 against `mysu.md` | Done: `docs/mysu.md:28` now says `incomplete` + `failed`, as LMS-08 does |
| §5, slow files, brittle tests, moving to `@playwright/test` | Done: the move is complete (`test/all.cjs` runs only `spec`). Today's slow and brittle points: §7 |
| §5, stale spec text (T07, T10, AU-24) | Done: no "Picture to come", no `todo`; AU-24 names the three loops |
| §6 q1, the Ch8 ending | Decided by DxT's design (board "Chapter 8", approved 6 Dec). Its words are drafts: §2 item 3 |
| §6 q2, takeaways | Built as five cards. Cards 4 and 5 follow the VO script (E11): §8 |
| §6 q3, C9-04 | Done: `z-closing` |
| §6 q4, missing on-screen text | All drafted by DxT and marked: §2 item 3. The help contact, hotline and QR code are placeholders: §2 item 2 |
| §6 q5, "People and Culture" | Built so (`ch8.js:50`). Suntory to confirm: §8 |
| §6 q6, retake rules | Open: §8. As built: no attempt limit, nothing shuffled, reserve unused |
| §6 q7, ACFE figures | Ch1 and Ch2 figures are on screen, wording a DxT draft (§2 item 3). Training-loss figures are shown nowhere; dropped unless Suntory asks |
| §6 q8, chapter titles | Built as "Red Flags" and "If You Notice Something". Suntory to confirm: §8 |
| §6 q9, QU-07 running count | Open: §8 |
| §6 q10, voice-over | Open: §2 item 1 |
| §6 q11, MySU | Open: §2 item 4 |
| §6 q12, assessment pictures | Done: all ten |
| §6 q13, the Asset list | Done 9 Dec 2026: `docs/assets.md` and the Sheet |
| §6 q14, c3-bridge on a small picture | Done 3 Dec |
| §6 q15, c3-bridge requests panel | Gone (rechecked 8 Dec). Its later point, the lesson line turning on behind the footer at 900 × 600, measured 9 Dec on 0efc77b in Chromium and WebKit: **gone**. The line turns on at about 8 s with its top at 87–93 px, in view (footer at 524 px), likely since #135 |
| §6 q16, c4-trust with text spacing | Gone (rechecked 8 Dec) |
| §6 q17, Style guide points from Chapter 5 | Done 4 Dec (Style guide 2.11.0, #54) |
| §6 q18, clue-hunt markers touch at 1024 × 600 | Not rechecked; carried as written. A size below the measured ones: §8 |
| §6 q19, footer controls at 320 px | Measured 9 Dec: **still open**. Replay, Pause, Mute and Subtitles are 40 × 40, and Back is 44 × 40, at 320 × 568. Wants the Course shell board: §8 |
| §6 q20, q21, Chapter 6 and 7 review points | The layout points were accepted as the boards' trade-offs. The screen-reader part is open: §2 item 5 |
| `docs/mysu.md` open points | Open: §2 item 4 |
| `docs/pictures-ch1.md:56`, Jamie's lanyard card reads as a second badge | Open, waits on the user's decision (remake the picture or keep it): §5 |

## 4. Code worth changing

Proposals only, ranked by how much each would cut the cost of the next changes: the recordings for Chapters 3 to 9, Suntory's review rounds, and a possible translation. None changes the screen ids, the suspend-data format, or the Style guide copies. Counts from a code read are approximate.

1. **One helper for words that arrive with the narration.**
   - Problem: the Chapter 8 templates each repeat the same block: `at(f)`, `SF.words.startOf(x.at, text)`, the seen shortcut, and `return { onLine, onProgress }` (`split.js:35-44`, `concern.js:30-41`, `routes.js:44-51`, `casefile.js:52-62`, `pov.js`). `chain`, `character` and `scene` have their own versions. Every recording batch retimes these cues.
   - Change: one `ctx.cues(items, line, fn)` that maps each item's `at` phrase onto the line, handles a later visit, and returns the hooks.
   - Files: `engine.js` and the eight templates.
   - Risk: medium. Covered by `motion.spec`, `vo.spec` and the template tests.
2. **`ctx` covers what templates actually use.**
   - Problem, first part: ST-01 bans `#hdr`, `#ftr`, `SF.state`, `SF.scorm` (except `passMark`) and `SF.engine`, and the test passes. But 15 templates call `SF.chrome.*` (announce, show, clear, subtitle, room, subRoom, barFocus), and 7 call `SF.audio.*` (stop, heard, playing). `case.js:79` queries the docked subtitle in the document, and `result.js:119, 134` query the document for its own nodes.
   - Problem, second part: the same small pieces are copied many times. ResizeObserver with a self-disconnect (5 templates), window resize listeners (3), `matchMedia('(max-width: 767px)')` (7 templates and `audio.js`), and another screen looked up by id (`debrief`, `routine`, `takeaways`, `vote`). "Is the screen held" has two spellings, `classList.contains('sf-held')` (`hunt`, `meet`, `scene`) and `SF.motion.held` (`desk`, `triangle`, `vote`).
   - Change: `ctx.announce/subtitle/room`, `ctx.audio`, `ctx.watch(el, fn)` (disposed when the screen changes), `ctx.phone`, `ctx.screen(id)` and `ctx.held`. Then widen ST-01's wording to match.
   - Files: `engine.js` and the templates, one at a time.
   - Risk: low; the change is mechanical.
3. **Per-template validation lives in the engine.**
   - Problem: `engine.js:369-445` holds `LIMITS` and a `texts()` with seven `sc.template === 'x'` branches. A new or reworked template means editing the shell.
   - Change: each template exposes its own `texts(sc)` and limits.
   - Risk: low to medium. `unit/data.test.mjs` covers them.
4. **Templates that lean on each other.**
   - Problem: `summary` is defined inside `vote.js:150`. `routine.js` uses `SF.desk` and `SF.inboxResult` from `desk.js:42, 72`.
   - Change: give `summary` its own file, and put the desk helpers where both can reach them through a named module.
   - Risk: low.
5. **Course-wide words in code** (old change 3).
   - Problem: the gate, home, Help, Leave, the Chapters list, notices, "Start course", "Listen, then continue.", "Question N of M", the principle names and the verdicts are in `engine.js`, `chrome.js`, `assessment.js` and the templates. `.claude/rules/content.md` says wording lives in `src/data/`. Suntory's review may change them, and a translation would have to.
   - Change: one `src/data/ui.js` read through a small helper, done as each file is touched. Worth a sweep only if a translation is ordered.
   - Risk: low; many tests match exact words.
6. **`course.css`** (old change 6).
   - Size and duplication:
     - 3,267 lines, against 1,166 in `components.css`.
     - About 307 of its rules touch a Style guide `sf-*` class. The most are `.sf-subtitle` (31), `.sf-main` (28), `.sf-hero` (19) and `.sf-header` (17).
     - 11 selectors are defined twice or more and win only by their order: `.sf-home-list` (lines 10, 585, 1305, its `gap` set to 5 and later 3), three `.t-tri--ask` pairs (725/735, 746/769, 751/768), `.t-ch__tick`, `.t-rt__card`, `.t-pad.is-empty .t-pad__in`, and others. The scene rules that win by order since change 4 are among the ones to keep in order.
     - About 18 near-identical fade-and-rise `@keyframes`.
   - Raw values:
     - About 280 literal `font-size: Npx`, 30 of them between the Style guide's steps (9 Dec). Since 11 Dec every size is a `var(--sf-font-size-N)` step (LY-24); the Style guide's own `components.css` has had none between steps since 15 Dec (Style guide 2.30.2).
     - About 60 raw `z-index` values against 15 token uses.
     - `max-width: 767px` is written 43 times.
     - There are no raw colours and only six `!important`.
   - Change, in steps:
     1. Merge the duplicate selectors.
     2. One shared arrive keyframe.
     3. ~~Type tokens.~~ Done 11 Dec 2026: Style guide 2.30.0 gives one step per size (`sf-font-size-12` to `-112`), and every size in `course.css` is one of them (LY-24, tested in `unit/type.test.mjs`).
     4. Fixes that recur on Style guide components go upstream and come back through `/sync-style-guide`.
   - Risk: low per step, if each step reruns the size and scene geometry tests.
7. **Small LMS and state points.** Read from the code, not run.
   - **A refused session keeps retrying** (read from the code; a ten-line unit test with `fakeLMS()` and an Initialize that answers `'false'` would confirm it first). When the LMS refuses Initialize (LMS-21), `SF.scorm.save` still calls SetValue and Commit (`scorm.js:108-115`). Each fails, and `app.js:10` retries every 10 s for as long as the window is open. The learner sees only the "won't be recorded" notice, which outranks the save one. Change: `save` returns at once when `refused`, as `engine.finish()` already checks.
   - **A failed attempt on a completed course reads as a failed save.** `setResult` returns `false` for a failed attempt when the LMS already holds a completion (`scorm.js:122`). `ctx.record` (`engine.js:322-327`) reads that as "the LMS refused", so it undoes the attempt count and shows the save warning. `result.js:50` prevents this while the saved progress knows of the pass. It is reachable only when the LMS kept the completion and lost the suspend data. Change: a distinct return value for "ignored by design".
   - **Spec wording.** LMS-14 says Finish sends no result. `engine.finish()` re-sends a pass that never reached the LMS (`engine.js:489-493`), a recovery path. LMS-02 names `unknown`, a SCORM 2004 value only. Change: reword both.
   - **Dead code:**
     - `SF.scorm.commit` (unguarded by review mode, `scorm.js:107`), `SF.assessment.extra`, and the `openLeave` export of `chrome.js`.
     - The state field `k` ("clues found"), which nothing reads or writes; the hunt keeps its clues in `a`. The header of `state.js` also leaves out `v`, `w` and preference bit 8.
     - `stub.js` and the stub branches of `scaffold.js`, which no screen uses. Keep the `z-stub` → `z-closing` resume mapping (SH-08).
   - **suspend_data size.** At most about 1,100 characters even with an answer on every screen, against SCORM 1.2's 4,096. No change needed.
8. **Long render functions.**
   - Where: `desk.js` (about 226 lines), `character.js` (about 208), `hunt.js` (about 188), `scene.js`, `triangle.js` `quiz`, `meet.js`, `result.js`.
   - Change: split them into setup, draw and bind only when a template is next reworked.
   - Risk: high, as they carry the most behaviour.
9. **Done, #155 and #156.** ~~The two goodbye screens, rebuilt as one pair.~~ The board "Goodbye screens" decided direction B (9 Dec 2026): CompleteCard's light card (Style guide 2.26.0, synced #155). Leave course and Finish in a review visit show it (`engine.js goodbye()`, words in `COURSE.bye`, SH-39), with where the learner stopped, how far and how to come back, and a failed save that says so. Built on the user's word, ahead of the polishing round. Left: the short-window sizes (844 × 390, 640 × 360) are to be written into the Style guide's CompleteCard page at its next change.

Not proposed: a bundler or module loader (CLAUDE.md), or splitting the `SF.*` globals.

## 5. Assets

| Asset | State | Who supplies |
| --- | --- | --- |
| VO C5-01 to C9-04 (45 lines) | In the course (15 Dec 2026) | – |
| Suntory logo (LG-01) | Placeholder | Suntory |
| Speak Up hotline number and QR code | Placeholders | Suntory |
| Help contact | Placeholder "MySU helpdesk" | Suntory |
| Jamie's picture in Chapter 1 (C1-J) | Her blank lanyard card reads as a second badge beside the course's ID badge at 768 and 1280 px (`docs/pictures-ch1.md:56`) | The user decides: remake (card turned in or hidden) or keep |
| Clips (`br01-talk`, `bg08-wake`, `erica-home`) | In the course; MO-07's check against the Character Bible not done | DxT |
| Masters of `erica-home`, `erica-hero`, `erica-phone` | No named master in `../Characters` (perhaps among its 14 unlabelled `grok-image-*` files). `docs/pictures-ch3.md:34` calls `erica-home` the E-01 cut-out | DxT: name the masters, or record where they are |
| Asset list | Up to date on 9 Dec 2026: `docs/assets.md`, and the claude.ai Sheet "Suntory Asset List" (https://claude.ai/artifact/WX38kBhQSvrVCfBtWeW1ET) | Keep the two in step as assets arrive |

Every picture in `src/media/img` (156) is used. The preload list holds 155 of them; the 156th, `erica-hero.webp`, is course home's still, which the gate loads (`course.js:36`). There is no broken media reference.

## 6. Scope check

**Interactive moments: 7 of the 8 allowed** (`docs/scope.md`). They are exactly the screens with `unlockNext: 'answered'`, plus the assessment.

| # | Moment | Screen |
| --- | --- | --- |
| 1 | Who is the fraudster | `c1-who` |
| 2 | The triangle question | `c2-ask` |
| 3 | Approve or Pause, three requests counted once | `c3-inbox` |
| 4 | Clue hunt and "Would you raise a concern?", counted once | `c5-hunt` |
| 5 | Five votes, counted once | `c7-vote-1`…`5` |
| 6 | Could this have been prevented? | `c8-prevent` |
| 7 | Final Assessment | `a-q1`…`a-q10` |

The count holds only while multi-step activities count once. Counted apart, the hunt and its question would make 8. Nothing proposed in §4 adds a moment.

**Seat time.**

- The chapters' minutes add to 30, plus 6 for the assessment, making 36 (`course.js:54-70`). `COURSE.minutes` says 35. The scope's range is 30–45.
- **Recordings (15 Dec).** All 78 recordings run 676.9 s, 11.3 min, against the 634.3 s the 140 wpm clock gives the script's 1,480 words (the fixture's count): 7% longer. The voice alone stays well inside the range.
- The time spent reading and deciding is not measurable from the repo.

**Thai and Vietnamese** (optional, not ordered; the scope asks to keep them cheap).

- **Words in code:** §4 item 5. Plurals and word order are built in code: "minute(s)" (`engine.js:86`), "Principle(s)" (`assessment.js:24, 42`), `'Resume ' + name`, "Question N of M".
- **Text processing that assumes English:**
  - `SF.words.norm` keeps only `a-z0-9` (`audio.js:10`), so cue timing and `COURSE.timing` fail. `motion.js:26` already uses `\p{L}`.
  - Duration counts space-separated words (`audio.js:20-22`), and Thai has no spaces.
  - A cue split needs a capital after the stop (`audio.js:30`), and the abbreviation list is English (`audio.js:24`).
  - Sentence cuts on `'. '` happen in `character.js:57`, `engine.js:504` and `closing.js:19`. `assessment.js:22` strips "Correct.", "That's right." and "Not quite.".
  - The `" Pause. "` join is in the desk data check (`desk.js:90`).
- **Phrases to rewrite per language.** Every `at`, `mark` and `COURSE.timing` key is an English phrase found inside its VO line (`course.js:16-22`, `ch6.js`, `ch8.js`), so each must be rewritten for a translation.
- **Length limits.** `LIMITS` are English character counts (`engine.js:369`).
- **Fonts.** Plus Jakarta Sans has no Thai glyphs, and its Vietnamese coverage was not checked. The fallback is `system-ui`.
- **Layouts at risk:**
  - `text-transform: uppercase` on content (7 places in `course.css`, 1 in `components.css`);
  - `white-space: nowrap` on shown text, about 8 places in `course.css` (for example `.t-cal__pen`, `.t-ask .sf-vote__btn`, the mail subject), besides its visually-hidden helpers; `components.css` not counted;
  - the ellipsis on the mail subject (`course.css:1573`);
  - the fixed logo slot (128 px) and QR box.
- **No words in pictures:** every picture prompt forbids readable text, and the calendar's letters are drawn in data (`ch5.js:20-24`). Keep it so.
- **Page language:** set from `COURSE.lang` since #133 (ST-02).

## 7. Tests

**Coverage.**

- `spec/` has 302 rules: 282 `test`, 10 `eye`, 10 `manual`, and no `gap` or `todo`.
- `node test/spec.cjs` passes. Every `test` rule is named by a test, across 462 Playwright tests and 71 Vitest tests, and every tag names a real rule.
- The `manual` rules are listed in §2 item 5.
- The `eye` rules compare screens with their boards: SH-38, LY-11, LY-20, DK-14, AI-03, QU-14, RS-11, RS-14, TK-06 and FN-06.

**Slow.** From CI on 0efc77b (run 48202276476):

| Job | Shards | Minutes |
| --- | --- | --- |
| Chromium | 3 | 4.4, 10.1 and 10.5 |
| Firefox | 4 | 4.9, 8.9, 10.2 and 5.9 |
| WebKit | 4 | 4.8, 10.4, 13.7 and 6.6 |

- The shards are uneven: Playwright splits by file count, not time. The run waits on WebKit's 13.7 min shard.
- The longest fixed waits are at real timing:
  - `ending.spec` 7 s and 5 s;
  - `case.spec` 6.5 s and 5.2 s;
  - `motion.spec` 4.9 s;
  - `assessment.spec` 4.6 to 4.8 s, five times.

  Where a test only waits for an arrival, `settle()` (`tests/helpers.cjs`, PR #109) or a fake clock would do it faster.
- `sweep.spec` has a 600 s timeout.

**Known flakes.** The first four were seen in WebKit on GitHub CI only and passed on rerun; none was reproduced on Windows WebKit.

| Test | Rule | Where seen | State |
| --- | --- | --- | --- |
| `motion.spec`, Chapter 1 press and beat | MO-11 | GitHub CI, PR #133 | The rest of the beat after Play was over 1,100 ms; rerun passed |
| `music.spec`, the office room tone at full level, real time | AU-20, AU-22 | GitHub CI, main run 48078146554 | Rerun passed |
| `edge.spec`, "locks at real speed … a recording that fails" | AU-12, AU-13 and others | GitHub CI, PR #133 | Hit the 180 s timeout waiting for "Sound didn't load" on c4-meet; rerun passed |
| `sound.spec`, Chapter 3 stamp sound | AU-31, AU-32 | GitHub CI, PR #132 | The sound was heard about 100 ms early; rerun passed |
| `case.spec` | CA-10, CA-04, CA-01 | The CI image at 2 CPUs on main (4 in 46), not on GitHub | — |
| `hunt.spec` | — | A comment in the test notes a 4 s wait that ran out once in about 100 runs (engine not recorded) | — |
| `scene.spec` ("recorded sound served slowly", AU-09) | — | Its 6 s limit is passed on a loaded Windows machine, with or without the branch under test (12 of 24 on main's code, 15 Dec 2026); not seen on CI | — |

The way to fix them is recorded: reproduce in `mcr.microsoft.com/playwright:v1.63.0-noble` with `--cpus=2` and `CI=1`. Then wait for the condition, or act and read in one `evaluate`. Fix them one at a time, each on its own branch.

**Since #143 (9 Dec 2026):** MO-11, AU-20/22 and CA-10 pass 30, 30 and 20 of their runs in the CI image; the AU-12 wait waits for the gate to go. Still open:

| Test | Rule | State |
| --- | --- | --- |
| `pause.spec`, the start gate | MO-09 | Done, #146: the pointer was left on Help, and WebKit gave the button its hover colour (160 ms) after `settle()` found the page still; reproduced locally in 8 of 265 runs, 0 of 150 after |
| `sound.spec`, Chapter 3 stamp sound | AU-31 | Early failures gone; late ones remain under heavy load (12 of 30 at 100 % CPU): the timer that places the sound (`desk.js ring()`) fires late. A `src/` idea: schedule it on the audio clock at the press |
| `case.spec` | CA-04, CA-01 | Not addressed: CA-01 skips in the CI image (no clip), CA-04 hit one 30 s timeout in 6 runs |
| `states.spec:78`, `subtitles.spec:207` | — | Seen once each in CI WebKit logs during #143; not investigated |

**What is left in `test/`.**

- `spec.cjs` is the rule check.
- `fixtures/` is still read by `unit/`, `tests/` and `tools/`.
- Done, #137: `browser.cjs` removed, and the docs no longer name it. Before: `browser.cjs` was dead, and
- `all.cjs` kept four groups, of which groups 2–4 were empty. In CI the `test (group 2–4)` jobs each start a container to run nothing (about 0.5 min each). The Firefox and WebKit jobs run the same empty `node test/all.cjs --group N` step under a `BROWSER=` variable that no longer reaches anything.
- Proposal: one `spec` job, and the browser jobs only running their Playwright shard. `main` has no branch protection, so no required check breaks. But the job names change, and the habit of counting 18 green checks before a merge changes with them.

**Gaps.**

- No test runs against a real LMS. That is LMS-17 and LMS-15 by hand.
- Done, #139: both suspend-data checks use one case and the 4,096 bound. Before: `unit/state.test.mjs:25` bounded suspend data at 4,096 characters and `tests/run.spec.cjs:72` at 2,500. Both passed. Choose one if either is touched.

## 8. Open questions

For Suntory (in the review rounds, `docs/scope.md`). Questions 1 to 7 went with draft 1 on 9 Dec 2026, with the request for the MySU test account and the placeholders' content:

1. The DxT drafts in §2 item 3, and the figures: ACFE (Ch1 and Ch2) and the three loss figures (Ch6).
2. The logo, the hotline number, the QR code and the help contact (§2 item 2).
3. Chapter titles: Ch5 "Red Flags" (or "Red Flags and Clue Hunt") and Ch8 "If You Notice Something" (or "Speak Up").
4. "People and Culture" as the Ch8 channel name (the storyboard's bullet says HR).
5. Retakes: an attempt limit? Shuffled questions or options? The reserve questions 11–15 on a retake?
6. QU-07: should learners see the running "N correct so far" during the assessment?
7. Takeaways cards 4 and 5 follow the VO script rather than the storyboard's bullets (E11).

For the team:

8. **Voice-over.** Every line is recorded (14 Dec 2026). Is VO script v1.2 signed off?
9. **The Asset list** was updated on 9 Dec 2026 (`docs/assets.md` and the Sheet). Keep both in step as recordings and Suntory's assets arrive.
10. **MySU.** No test account (Eric, 11 Dec 2026): MySU is Cornerstone, and the Learning Dept will upload the course as a private course and assign testers. Who tests, retakes and resets, a phone tester and the learner report are asked in §2 item 4. Then: the SCORM version, `interactions` (§2 item 4), and frame or pop-up (E13).
11. **Jamie's Chapter 1 picture:** remake it or keep it (§5).
12. **Shell sizes below the designed ones:**
    - the footer at 320 px (40 px controls), which needs the Course shell board;
    - the clue-hunt markers at 1024 × 600;
    - windows under 560 px high (§2 item 6).

    Which of these are designed for, and which accepted?

## 9. Suggested order of work

Steps 1 and 2 were done on 9 Dec 2026 (see "Done since this survey"); step 7 in part (#143).

1. **Small, needs only a go-ahead:**
   - A `fix/` branch for §4 item 7: the refused-session save, the result's return value, the LMS-14 and LMS-02 wording, and the dead code.
   - A `chore/` branch for the CI groups and `test/browser.cjs` (§7), once the change in check names is agreed.
2. **Before the next recording batch:** §4 item 1 (one cue helper), then item 2 (`ctx`). Chapters 3 to 9 will be retimed with their recordings, and the timing should then live in one place. Item 3 can follow.
3. **With each recording batch:** `/vo-import`, AU-11 and CA-09 by ear, the Preview, and the seat-time figure in §6.
4. **Before Suntory's review round:**
   - a hand pass of the `manual` rules on the QA devices (§2 item 5): NVDA is done (#160); VoiceOver and Edge are left;
   - ~~LMS-15 again on SCORM Cloud with today's packages;~~ Done 9 Dec 2026;
   - ~~send §8 questions 1–7 with the course.~~ Sent with draft 1 on 9 Dec 2026.
5. **For the MySU test (a private course on Cornerstone, no test account):** agree the testers with Eric (§2 item 4), send a fresh SCORM 2004 build with a short checklist, and the testers run the steps in `docs/mysu.md`. Then fix the SCORM version, decide `interactions`, and write E13's line if the course runs in a frame.
6. **As files are touched:** words into data (§4 item 5), the `course.css` steps (§4 item 6), splitting the long render functions (§4 item 8). A sweep of words into data only if a translation is ordered.
7. **Flakes:** one at a time in the CI container (§7), each on its own branch, as they show up.
