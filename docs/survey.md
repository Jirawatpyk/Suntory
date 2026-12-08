# Survey

What the course must contain, what the code has, and what to change before more screens are built. Surveyed on 1 Dec 2026, on branch `chore/claude-code-setup` (278e7d7), from `docs/content/` (regenerated: no change), `docs/scope.md`, `src/`, `test/`, `spec/` and the Asset list. Decided on 1 Dec, after the survey: structure changes 1 and 2 go ahead; the chapters already built are redesigned and checked like the rest; work goes chapter by chapter in story order (design board and images, approval, then code and tests); DxT drafts the missing content (§6). The other structure changes are still proposals.

The storyboard has no screen IDs. Beat labels such as "5.8" below are this survey's, made from the storyboard's bullets and the VO script's Direction column, not from the source.

## 1. Coverage by chapter

Built screens are listed from `src/data/scaffold.js`, which adds a `cN-intro` to every chapter and a `stub` to a chapter with no data file. "VO" counts the IDs used in `src/data/` against the IDs in `vo-script-v1.2.md`.

| Chapter | Storyboard beats | Built (screen ids) | Placeholder | Missing | VO used / script |
| --- | --- | --- | --- | --- | --- |
| 0 Welcome | Course home (VO script only; no storyboard screen) | Start gate and course home, drawn by `src/js/engine.js` (not screens) | – | C0-01 plays on course home after the gate (recorded 8 Dec 2026) | 0 / 1 |
| 1 Fraud isn't always obvious | Opening; meet four colleagues; who is the fraudster; reveal Erica, bridge | `c1-intro`, `c1-who` (T07) | – | – | 9 / 9 |
| 2 Why good people commit fraud | Opening; triangle forms; question; feedback + ACFE figure | `c2-intro` (no picture), `c2-triangle` and `c2-ask` (T08 `triangle`, redesigned 5 Dec 2026) | – | Opening picture BG-05; FT2-P, FT2-O, FT2-R in depths | 9 / 9 |
| 3 Review and approval | Opening; bridge and principles; inbox instruction; requests A, B, C; key message; bridge | `c3-intro`, `c3-bridge` (T03), `c3-inbox` (T04), `c3-key` (T03) | – | – | 9 / 9 |
| 4 Meet Erica | Opening; Erica introduced | `c4-intro`, `c4-meet`, `c4-trust` (T03) | – | – | 5 / 5 |
| 5 Red flags | Opening; six scenes (5.1–5.6); reflection; clue hunt; "Would you raise a concern?"; debrief | `c5-intro` | `c5-stub` (dummy line X5-01) | 10 beats, template T09, BG-02, Erica poses E-04 to E-06 | 0 / 13 |
| 6 Case studies | Opening; bridge; cases 1–3 with lesson cards | `c6-intro` | `c6-stub` (X6-01) | 4 beats, template T10, BG-07 | 0 / 9 |
| 7 Everyday decisions | Opening; instruction; five votes; "in short" | `c7-intro`, `c7-vote-1`…`5` (T11), `c7-summary` | – | – | 7 / 7 |
| 8 If you notice something | Opening; nine beats (8.1–8.9), ending with "Could this have been prevented?" | `c8-intro` | `c8-stub` (X8-01) | 9 beats, template T12, BG-03, BG-09 | 0 / 12 |
| Final assessment | 10 questions, result | `a-q1`…`a-q10` (T05), `a-result` (T06) | – | – | none (on-screen only) |
| Final takeaways | Passive, after a pass | – | `z-stub` | C9-01 to C9-03, the screen itself | 0 / 3 |
| Closing | VO script only (C9-04) | – | shares `z-stub` | C9-04, Finish | 0 / 1 |
| **Total** | | 36 screens: 32 real (of which 8 chapter openings), 4 stubs | 4 | 3 chapters, takeaways, closing | **39 / 78** |

Sources: `docs/content/storyboard-v5.2.md`, `docs/content/vo-script-v1.2.md`, `src/data/*.js`, `src/data/scaffold.js:4-15`.

## 2. Structure changes worth making first

Proposals only. Every one keeps the screen ids and the suspend-data format (`src/js/state.js`), and none edits `src/css/tokens.css` or `src/css/components.css`: a fix there goes upstream to the Style guide and comes back through `/sync-style-guide`. Ranked by what blocks the missing chapters.

1. **A real model for the takeaways and the closing screen.**
   - Problem: the course has chapters 1–8 plus two magic chapters, `'A'` (assessment) and `'Z'` (one stub). `'A'`/`'Z'` are hard-coded in `src/js/engine.js:16, 57, 84, 179`, `src/js/music.js:75` and `src/data/scaffold.js`; `COURSE.chapters[sc.chapter-1]` assumes chapters numbered 1..n with no gaps. There is no way to add takeaways (C9-01 to C9-03) and a closing screen (C9-04) as screens of their own, and `finish` (`src/js/scorm.js`) is called on every exit but never with `atEnd`, because no screen ends the course.
   - Change: describe the sections after the chapters in `src/data/course.js` (`assessment`, `takeaways`, `closing`, each with its screens in a data file, e.g. `src/data/ch9.js`) and look them up by key instead of `'A'`/`'Z'`. Keep the ids `a-q1`… and `a-result`.
   - Files: `course.js`, `scaffold.js`, `engine.js`, `music.js`, `chrome.js:42` (the "Unlocks after Chapter N" row), `index.html`.
   - Risk: medium. Resume falls back by id prefix (`state.js:22-30`), so new ids are safe; `z-stub` must keep resolving for testers who saved on it. Touches SH-01, SH-07, SH-13, SH-16, SH-17, SH-24 and LMS-18 to LMS-23.
2. **Templates talk to the shell only through `ctx`.**
   - Problem: templates reach into the chrome: `#ftr [data-act="next"]` (`character.js:88`, `concept.js:132`, `vote.js:85`), `#hdr` (`scene.js:81`, `concept.js:107, 139`); `question.js:58` and `result.js` set the header; `result.js:27, 41, 73` change `S.m`/`S.a` and call `SF.engine.go`; `vote.js` depends on `SF.assessment` from `question.js`. Each new template (T09, T10, T12) would copy these.
   - Change: add the few calls they need to `ctx` (`ctx.next.lock/unlock`, `ctx.header(text)`, `ctx.retake()`), move the scoring helpers out of `question.js` into their own file, and change the templates over one at a time.
   - Files: `engine.js`, every file in `src/js/templates/`.
   - Risk: low to medium; every template's tests cover it.
   - **Done 2 Dec 2026:** `ctx` gained `header`, `next`, `focusNext`, `stickyHeader`, `isCurrent`, `forward`, `save`, `result`, `record`, `lockAfter`, `reopen` and `retake`; `SF.assessment` moved to `src/js/assessment.js`. Rule ST-01 (`spec/technical.md`), checked by `unit/templates.test.mjs`.
3. **Course-wide words in data.** Every UI word is in JS: the gate, home and goodbye (`engine.js:16, 33-36, 57-58, 223`), dialogs, Help and the chapter list (`chrome.js:35-43, 81-117, 147-150, 255-260`), button and prompt words in the templates ("Approve", "Pause and check", "Check answer", "That's right." in `vote.js:66`, "Source: ACFE,"), the principle list (`question.js:22-25`). `.claude/rules/content.md` says all wording lives in `src/data/`. Change: one `src/data/ui.js` of labels, read through a `t('key')` helper. Do it as each file is touched, not as one sweep. Risk: low; many tests match exact strings (`'Start course '`).
4. **Scene positions as classes, not inline `%`.** `scene.js` `pos()` writes inline positions, which `course.css:73-74, 353-360` fight with `!important`. Change: named placements in data (`place: 'left'`) mapped to classes. Risk: medium (LY-07, LY-14, LY-19 geometry).
   - **Done 3 Dec 2026, another way:** the numbers stay in the data (so no approved board was redrawn), and `pos()` writes them as custom properties (`--l`, `--t`, `--w`, `--up-*`; a character's `--cl`, `--cb`, `--ch`; its shadow's `--sl`, `--sw`; the lesson card's `--hug`) with the classes `t-at`, `t-at--up`, `t-cast`, `t-contact`, `t-scene--cut-phone` and `t-scene--cut-up`. `course.css` applies them per size with no `!important` and no `[style*=]`. Every box of every scene, every line, matched `main` within 0.5 px at 17 window sizes in Chromium, Firefox and WebKit. A test in `tests/scene.spec.cjs` keeps it so (LY-07, SC-06, LY-19). Two things were left for later. One is still open: the T03 rules now win by their order in `course.css` (`.t-at` after `.t-over`; the phone, cut and upright rules after `.t-at` and `.t-scene .t-cast`), so change 6's tidy must keep that order or rerun the comparison. The other, the data check not checking the place numbers, was done the same day: a missing, non-number or out-of-range place now stops the screen, with ranges that let a character run past the picture's edge as `c4-trust` does; `unit/data.test.mjs`.
5. **T07 on the Style guide's CharacterChoice.** `course.css:376-448` rebuilds `.sf-character` as `.t-who__card` and contradicts the guide: reveal in water-600 instead of `--sf-signal`, radius `lg` instead of `xl`, literal 2px border and `opacity: 0.72`, its own focus outline without the halo (`course.css:384`, uses the undefined `--sf-focus`). Change: use `.sf-characters`/`.sf-character` (`components.css:500-518`) when T07 is next touched. Risk: low; CC-01 to CC-06 and CT-01/02 rewrite.
   - **Superseded 5 Dec 2026:** Chapter 1 was redesigned (board "Chapter 1 (redesign)", approved 5 Dec 2026) as four picture panels in depths, WorkdayPanels, each with an IdBadge; T07 no longer uses CharacterChoice, and the Style guide gets WorkdayPanels and IdBadge pages in its place.
6. **Tidy `course.css`.** Primitive tokens where semantic ones are the rule (`--sf-ink-900` ×6, `--sf-water-600`, `--sf-white` …, lines 382-395, 452), `.sf-statement__text` font size overridden about 11 times, 10 odd breakpoints (1150.02, 899.02 …), more than 20 literal px font sizes, negative margins (124, 320, 327, 337, 341) and a height transition outside reduced motion (406). Change: fold into the template each belongs to as it is rebuilt. Risk: low.
7. **Small inconsistencies.** `lesson_location` is sent as the screen index (`state.js:59`) while resume uses ids: send the id (**done 8 Dec 2026**, branch `fix/lesson-location`: the screen id, empty on course home; LMS-05). `inbox.js:36` builds the English " Pause. " into a line. `inbox` `why` repeats `vo.text` (`ch3.js:35-36, 50-51`). `config.js:1` says "Overwritten by build.sh" but `build.cjs` writes it. `build.sh` has an uncommitted mode change (100755 to 100644). Risk: low.
   - **Done 5 Dec 2026, the build.sh part:** `build.sh` (a one-line wrapper that ran `node build.cjs`) is removed, as nothing used it (`npm run build` and CI run `build.cjs`), and with it the mode change that kept showing as uncommitted on Windows. `config.js` now names `build.cjs`. The other three points are still open.

Not proposed now: a module loader or bundler (CLAUDE.md: no bundler), or splitting `window.COURSE`/`SF.*` globals. They cost more than they save at this size.

## 3. Missing assets

From `src/media/`, the masters in `../Characters`, `../Backgrounds`, `../Audio`, and the Asset list (https://claude.ai/artifact/WX38kBhQSvrVCfBtWeW1ET).

**The Asset list is out of date** (last updated 13 Nov): it still names Ravi, Mai and Hafiz (now Alex, Jamie and Ryan, whose masters are in `../Characters` and in the course since 3c343ac), shows both music loops "Not started" (both are in `src/media/audio/` since a9745e6), keeps the two sample question pictures QP-01/02 that should have gone when Suntory's questions arrived, and counts no per-question pictures. It should be brought up to date before it is used as the record again.

| Asset | Where | Status | Who supplies |
| --- | --- | --- | --- |
| All 78 voice-over lines (1,343 words, about 10.6 min) | Every chapter | First batch 8 Dec 2026: C0-01, Chapters 1 and 2 in the course (`tools/vo.cjs`); seven more lines (C4-03, C5-02, C5-06, C5-08, C6-02, C6-07, C8-06) kept with the masters until their chapters are recorded. Lines without a file run on a 140 wpm clock (`src/js/audio.js`) | Not stated anywhere (`docs/sources.md`, `docs/mysu.md`); after script lock, and v1.2 is not signed off |
| BG-02 Erica's desk, close (clue hunt) | Ch5 | A master exists (`../Backgrounds/bg_clue-desk_v1`, and a Grok version), no WebP export; the list says "Not started" | DxT (Grok); confirm it is BG-02 |
| BG-03 the same desk, empty | Ch8 ending | Not made | DxT, after Eric's answer on the ending |
| BG-05 meeting room, BG-07 warehouse, BG-09 corridor | Ch2, Ch6, Ch8 openings | BG-05 and BG-07 made (BG-07 4 Dec 2026, in the course as `bg-warehouse.webp`); BG-09 not made | DxT (Grok) |
| Erica E-04, E-05, E-06 | Ch5 scenes 1, 5, 6 | Not made | DxT (Grok), after script lock |
| Erica E-03 (sad) | Ch8 reveal | Master made (the Asset list says so), no WebP. The Erica masters are not in `../Characters`; where they are kept is not recorded | Depends on Eric's answer |
| `erica-reveal`, `office-open-plan.jpg` | Named in `docs/style-guide/` | In neither `src/media` nor the masters | Check whether the guide's names map to E-03 / BG-01 |
| Alex/Jamie/Ryan second poses (R-02, M-02, H-02) | Ch6 | Made 4 Dec 2026; their faces are the case tellers' (`*-face.webp`) | DxT |
| Chapter 6: BR-01 (the bridge, still and clip), CS-01 to CS-03 (case pictures, in depths) | Ch6 | Made 4 Dec 2026 and in the course; BR-01's clip may be replaced by one that ends on the still's pose (DxT, asked 4 Dec) | DxT (Grok) |
| Per-question pictures | Assessment | Only q4 and q6 have one (`qp-purchase`, `qp-login`, made for the sample questions) | Decide: one per question (10), or none |
| Suntory logo LG-01 | Gate and home | Placeholder `[Suntory logo]` (`chrome.js:127`) | Suntory |
| Ambient office AM-01 | Story scenes | In the course (board "Background sound", 8 Dec 2026): `src/media/audio/ambient-office.mp3`, made by `node tools/ambient.cjs` from the copy in `../Audio` (its middle, the join blended, 4 dB quieter, −41 LUFS); on the office screens of Chapters 3 to 5 and z-closing (AU-22) | Claude Code |
| UI sounds UI-01 to UI-03 | Feedback, clue found | Recorded marimba hits in `src/js/sound-samples.js` (`node tools/ui-sounds.cjs`, 8 Dec 2026), made in code as the fallback (`src/js/sound.js`, board "Feedback sounds", decided 8 Dec 2026): Select, Correct, Incorrect, Clue found (the Style guide's four), AU-31 to AU-34; a "Feedback sounds" switch in Help | Claude Code |
| Speak Up hotline details, QR code | Ch8 | Not supplied | Suntory |
| `erica-phone.webp` | Ch5 scene 3 | In `src/media/img`, unused until Ch5 | – |

## 4. Templates

Template IDs from `spec/behaviour.md` §5–6.

| Template | File | Used by | Rework? |
| --- | --- | --- | --- |
| Intro (chapter opening) | `intro.js` | every chapter | Keep; uses `COURSE.chapters[n-1]` (change 1) |
| T03 Scene | `scene.js` | Ch3, Ch4; will carry most of Ch5, Ch6, Ch8 | Yes before Ch5: placements as classes (change 4), stop reaching `#hdr`. Unused fields `tag`, scene `fact` |
| T04 Inbox | `inbox.js` | Ch3 | Small: module-level `unwatch` (`inbox.js:24`), the " Pause. " string, `why` duplication. Ch5's inbox clues may reuse its email view |
| T05 Question | `question.js` | Assessment | Move `SF.assessment` out (change 2); unused `sample`/`message` |
| T06 Result | `result.js` | Assessment | Stop changing engine state directly (change 2); unused `from` |
| T07 Character choice | `character.js` | Ch1 | Done 2 Dec 2026: onto the Style guide's CharacterChoice (change 5), board "Chapter 1"; redesigned 5 Dec 2026 as WorkdayPanels (board "Chapter 1 (redesign)") |
| T08 Fraud triangle | `triangle.js` (replaced `concept.js`, 5 Dec 2026) | Ch2 | Two screens through `part`; fixed to exactly three sides by design |
| T11 Vote + summary | `vote.js` | Ch7 | Headings into data (change 3) |
| Stub | `stub.js` | Ch5, 6, 8, `z-stub` | Remove before Alpha (its own comment) |

Still to build (`spec/behaviour.md` §6):

- **T09 Clue hunt** (Ch5 beats 5.8–5.9): hotspots on BG-02, clue cards, the "Would you raise a concern?" choice. Its rules are partly written (`spec/behaviour.md:318`).
- **T10 Case study** (Ch6): character, case text, loss figure, lesson card. The `todo` still says it waits for the Alex/Jamie/Ryan images, which have arrived.
- **T12 Speak up and ending** (Ch8, takeaways, closing, Finish): channels appearing one by one, the investigation timeline, the yes/no question, and what home shows when all is done. Waits for Eric's answer on the ending.
- Ch5 scenes 5.1–5.7 and the debrief, Ch6 bridge, Ch8 beats 8.1–8.8 fit T03 Scene if it gains a timeline/list item kind; no new template needed for them.

## 4a. Scope check

**Interactive moments** (limit 8, `docs/scope.md`). The scope counts 7:

| # | Moment | State |
| --- | --- | --- |
| 1 | Ch1 who is the fraudster | built (`c1-who`) |
| 2 | Ch2 triangle question | built (`c2-ask`) |
| 3 | Ch3 Approve or Pause, three requests counted once | built (`c3-inbox`) |
| 4 | Ch5 clue hunt + "Would you raise a concern?", counted once | not built |
| 5 | Ch7 vote, five statements counted once | built |
| 6 | Ch8 could this have been prevented | not built |
| 7 | Final assessment | built |

One slot is free. The count holds only because multi-step activities count once; if the Ch5 hunt and its closing question were counted apart it would be 8, at the limit. Nothing proposed above adds a moment. The Ch8 channels appearing one by one must stay passive, or it becomes the eighth.

**Seat time**: about 35 min planned (`COURSE.minutes`), inside 30–45. The VO script calls the target 30–35 and says the course is at its top.

**Thai and Vietnamese** (optional, not ordered; scope asks to keep them cheap):

- Words in code: see change 3. Also `<html lang="en-GB">` is fixed in `src/index.html`; scope asks for `lang` from data.
- Text processing that breaks on Thai and Vietnamese, all in the narration clock:
  - `SF.words.norm` keeps only `a-z0-9` (`audio.js:10`), so trait and lesson timing and `COURSE.timing` fail;
  - duration counts space-separated words (`audio.js:20`), and Thai has no spaces;
  - cue splitting needs `[.!?]` and a capital letter (`audio.js:29`);
  - sentence cuts on `'. '` (`character.js:31`, `vote.js:100`, `result.js:19`);
  - `feedbackText` strips English words (`question.js:41`).

  These matter only when a translation is ordered, but new code should not add more.
- Length limits: the 140 `LIMITS` are English character counts; a translation needs its own.
- Layouts at risk from longer text: the Ch3 emails and feedback, the Ch7 statements and "in short", all ten assessment questions (q10 and q5's feedback longest), the chapter opening sentences, the takeaways, short buttons ("Pause and check", "Not acceptable"), and subtitles of long lines (C3-01 80 words, C5-13 60). `test/limits.cjs` pads English to its limit; it would need a longer factor for these.
- Text that must not go into images: name tags, triangle labels, inbox, clue labels, the Ch8 timeline, loss figures, channel names, ACFE figures. The Asset list's note agrees (they are "made in code"); keep it so.

## 5. Tests

**Known flake (3 Dec 2026):** `tests/concept.spec.cjs` "one column …" (CB-12) sometimes fails in WebKit on CI only, at 390×664 or 360×640: "the question and its three answers are not all in view when the answers arrive". Seen on `main` (2 Dec), on `feat/ch4-redesign` and on PR #35; never reproduced locally (12 of 12 under load). The test waits a fixed 700 ms after the answers arrive while `concept.js` scrolls them in smoothly, but the failure screenshot shows no answers at all, so it may be a real bug. To fix on its own branch: find the cause, wait for the condition rather than longer, keep the assertion as strict. Also seen on 3 Dec, under the full local run only: `tests/transition.spec.cjs` "a new section opens slowly …" (SH-33) in WebKit; it passes alone (3 of 3), on two branches. And on CI for PR #37 (run 47067330772), in the same WebKit shard as the concept flake: `tests/cross.spec.cjs` "Help on a phone …" (SH-30), "the body does not scroll by keyboard"; passes locally 3 of 3; first sighting.

From `test/*.cjs`, `test/all.cjs`, `spec/`, `.github/workflows/ci.yml`, `.claude/rules/tests.md`.

**Coverage.** Every `test` rule in `spec/` is cited; no rule is marked `gap`. Not automated: `manual` AU-11, AU-24, LMS-15, LMS-16, LMS-17, SH-21; `eye` LY-11, LY-20; `todo` T09, T10, T12. Many rules are cited by one file only (all IB, VT, RS, CB, CC rules, most LMS), so a moved file must keep its whole set of IDs.

**Gaps.**

- `tests/vo.spec.cjs` plays recorded lines in real time (C0-01, C1-01, C1-02); fast mode times every line by its words. AU-11's by-hand part waits for each new batch.
- `scorm.js` writes no `interactions`, while `docs/mysu.md:31` lists per-question answers under `interactions` for both versions.
- On a 2004 fail, `scorm.js:120` and LMS-08 (`spec/technical.md:22`) agree: `success_status = failed`, `completion_status` stays `incomplete`. `docs/mysu.md` is the odd one out: its "What MySU should record" table (line 28) says `completed` + `failed`, which is what the October test package did on SCORM Cloud (line 16). Bring `mysu.md` in line with LMS-08, or change LMS-08, before the MySU test.

**Slow.** The suite takes 842 s (1 Dec). The slow parts:

- `sizes.cjs` takes 273 s: 14 sizes × every screen × 2 states, with 120–450 ms waits.
- `cross.cjs` waits in real time for the save retry (9.3 s + 1.3 s + 10 s per failed save).
- `run.cjs` plays the whole course.
- `sweep.cjs` runs axe on every screen twice.
- `edge.cjs` repeats 450 ms waits for the SH-25 debounce.

**Brittle.**

- Fixed waits tied to fade times: `scene.cjs` 2500 ms, `shell.cjs` 800/250 ms, `vote.cjs` 650 ms, `concept.cjs` 250–800 ms.
- Tight `getBoundingClientRect` tolerances: `concept.cjs` 44 uses, `shell.cjs` 41.
- Reaches into internals: `__course.*`, `SF.*`, the `__n` hooks.
- `.sf-*` class selectors and exact copy with a trailing space.
- No pixel comparisons.

**Stale spec text.**

- T07 (`spec/behaviour.md:255`) still says Alex, Jamie and Ryan show "Picture to come".
- T10 (`:322`) still waits for those pictures.
- AU-24 (`:75`) and the `music.cjs` header say no music exists.

**`@playwright/test`.** It is in `node_modules` and the gitignored lock file only, not in `package.json`, so CI does not get it. There is no `playwright.config.*` and no `tests/` folder. Before the first file moves:

1. Add it to `package.json`.
2. Add a config with the browsers and the window sizes, screenshots and traces on failure.
3. Teach `spec.cjs` to read `@ID` tags from `npx playwright test --list`.
4. Keep new tests out of `test/` (`all.cjs` fails on any `.cjs` there that is missing from its list).
5. Replace the "every named check ran" proof with the JSON reporter's count.
6. CI runs both.

**Order of moving** (screen-independent files first, each timed against the old run):

1. `content.cjs`
2. `structure.cjs`
3. `lms.cjs`
4. `music.cjs`
5. `limits.cjs`
6. `states.cjs`
7. `sweep.cjs`
8. `sizes.cjs`, as one project per window size, run in parallel: the biggest saving
9. `cross.cjs` and `edge.cjs`, with `page.clock` instead of real waits
10. `shell.cjs`
11. `run.cjs`, last

The template files move only with their template's rebuild.

**`spec/` rules a rebuild would rewrite.**

| Change | Rules |
| --- | --- |
| Change 1 (sections model) | SH-01, SH-07, SH-13, SH-16, SH-17, SH-24 and the home state table; LMS-18 to LMS-23 where they name the end |
| Change 2 (`ctx`) | none in wording; every template test re-run |
| Change 4 (scene placements) | SC-01 to SC-04, LY-07, LY-14, LY-19, LY-22 |
| Change 5 (T07) | CC-01 to CC-06, CT-01, CT-02 |
| T09, T10, T12 (new) | their own sections, replacing the three `todo`s; also SH-04 (status words), AU-01/05/07, LY-21 (length limits per kind of text) |

## 6. Open questions

**Decided 1 Dec 2026:** questions 1 to 9 are not sent out. DxT designs the answers itself and marks every drafted text as a DxT draft, not reviewed by Suntory; Suntory sees them in the review rounds on the developed course (`docs/scope.md`). Real company details (the hotline, the QR code, the logo, the help contact) stay as visible placeholders. The voice-over (question 10) is followed up by the project lead.

For Suntory or Eric:

1. **The Ch8 ending** (blocks T12, BG-03, E-03, C8-09): what happens to Erica on screen, and what the learner can do after Finish.
2. **Takeaways.** Which words go on screen: the storyboard's five bullets or C9-01 to C9-03, which differ. Are the takeaways shown only after a pass, and what does a learner who fails and stops see?
3. **Welcome and closing lines.** C0-01 and C9-04 are in the script but have no storyboard screen. Should C0-01 play on course home, and C9-04 on a closing screen? **C0-01 answered 2 Dec 2026:** it plays once on course home, its words as the hero’s line (AU-26). C9-04 waits for the closing screen.
4. **Missing on-screen text** (the content rule forbids inventing it):
   - the Ch5 clue labels and their number (the storyboard's ten are "examples"; `COURSE.clues` is 6);
   - the "Would you raise a concern?" options and feedback;
   - the Ch8 feedback after "No" (only C8-12, for yes, exists);
   - the Case 1 and Case 2 loss figures, and Case 3's "about S$6,000" (DxT's proposal);
   - the lesson-card wording beyond the VO;
   - Jamie's Case 2 quote (on-screen only; in Ch1 the Narrator introduces her, `spec/behaviour.md:255`);
   - the Speak Up hotline details and QR code;
   - the help contact (`course.js:15`).
5. **Ch8 channel names.** The storyboard bullet says "Manager; HR; Speak Up hotline"; C8-04 and the v5.2 note say "People and Culture". Confirm People and Culture.
6. **Retake rules.** Is there an attempt limit, are questions or options shuffled, and are the reserve questions 11–15 used on a retake?
7. **ACFE figures.** Are the Ch1 citation figures and the training-loss figures shown anywhere? *Ch1 answered 2 Dec 2026:* the median duration and loss are on screen with C1-09 (board "Chapter 1"), wording a DxT draft; Suntory to confirm the figures. Training-loss figures still open.
8. **Chapter titles.** Ch5 "Red Flags" or "Red Flags and Clue Hunt"; Ch8 "If You Notice Something" or "Speak Up".
9. **QU-07**, the running count in the assessment (already listed in `spec/`).

For the team:

10. **Voice-over.** Who records it, when the script locks, and in what file format.
11. **MySU.** Which SCORM version, the 2004 fail status (LMS-08 against `docs/mysu.md`), `interactions`, and the launch window. These wait for the test account (asked for by 27 Nov; `docs/mysu.md`).
12. **Assessment pictures.** One per question or none? Today only q4 and q6 have one, from the sample questions.
13. **The Asset list.** Bring it up to date (§3), or let this survey replace it as the record.
14. **c3-bridge on a small picture** (found 3 Dec 2026, while fixing its WCAG 1.4.12 overlap; SC-07, LY-07). Done 3 Dec 2026 (board "Chapter 3" row 2b): where the lesson card and its seven points do not fit on the picture beside the requests and above the subtitle, they go under the picture with the subtitle for the line, and the page scrolls (41 to 76% of the window at the sizes measured; the picture gives way where the subtitle under it would fall behind the footer). Measured before: with the spacing at 1024 × 768, 1024 × 700 and 1366 × 640 the last row reached the subtitle and one point met the requests; at 900 × 600 three or four rows left the picture, and as built two points ran under the requests.
15. **c3-bridge's requests panel at 900 × 600 with the text spacing** (found 3 Dec 2026, while doing item 14; LY-07). With the WCAG 1.4.12 spacing the panel is taller than the picture at 900 × 600 (as it was before item 14) and runs past its foot: onto the subtitle and, now that the card and points sit under the picture, the top of the lesson card. A possible fix: at that size, when the panel does not fit, show its subjects only, as an upright tablet does (board "Chapter 3" row 2). It changes how the panel looks, so it wants a board decision first. The test records it and fails if it appears anywhere else. **Rechecked 8 Dec 2026 on 04a247e: gone.** c3-bridge was rebuilt as the template `chain` (a line of checkpoints, PR #73); it has no requests panel. At 900 × 600 with the WCAG 1.4.12 spacing, in Chromium and WebKit at real timing, no text meets other text, the subtitle or the footer, and nothing is cut. **A new point found there, with or without the spacing:** at 900 × 600 the lesson line ("Everyone has a part in preventing fraud.") stands under the picture, so it turns on at about 9 s behind the footer (top 581 px, footer at 524 px) and is brought into view only at about 22 s, with "If you review or approve a request". Its words are in the subtitle meanwhile. At 1024 × 600, 1024 × 700, 1280 × 720 and 768 × 1024 it is in view when it turns on. For the new survey.
16. **c4-trust at 900 × 600 with the text spacing** (found 3 Dec 2026 by the UI review of item 14; SC-07, LY-07; on `main` before too). With the WCAG 1.4.12 spacing its points sit under the picture, behind the docked subtitle and the footer, and are not brought into view. A possible fix: the same rule as c3-bridge (item 14) for traits under a card kept from an earlier line; it wants the Chapter 4 board first. **Rechecked 8 Dec 2026 on 04a247e: gone.** c4-trust was rebuilt as the template `meet` (PR #94). At 900 × 600 with the WCAG 1.4.12 spacing, in Chromium and WebKit at real timing, nothing sits under the subtitle or the footer, the page does not scroll (600 px high), and nothing is cut. The one touch seen is for a single 100 ms frame, as a slip fades in (opacity 0.47) past the lesson card's corner; the screen settles clear.

## 7. Suggested order of work

1. **Agree the structure changes** (§2): which to do, and whether in one branch or several. Then update the Design canvas (https://claude.ai/artifact/RuHZNFAyKTpyGYWUyqEHBA) with a course-structure board from §1 and the agreed model.
2. **Send the open questions** (§6, 1–9) to Suntory and Eric now; T12 and the missing text wait on them.
3. **Set up `@playwright/test`** beside the old runner (§5, steps 1–6) and move `content.cjs` and `structure.cjs` first, so new templates can land in the new runner.
4. **Structure changes 1 and 2** (sections model, `ctx`), with their spec rules; start change 3 (words in data) in the files they touch.
5. **Make the assets that can be made now:** export BG-02; make BG-05, BG-07 and BG-09. Then update the Asset list.
6. **Ch6 (T10):** its images are here and it needs the fewest answers. Rework T03 Scene placements (change 4) first, since Ch5, 6 and 8 lean on it.
7. **Ch5 (T09 and the scenes):** needs BG-02, E-04 to E-06 and the clue labels.
8. **Ch8, the takeaways and the closing (T12):** after Eric's answer.
9. **Alongside each step:**
   - T07 onto the Style guide component (change 5) and the `course.css` tidy (change 6), as each template is touched;
   - move the remaining test files in the order of §5;
   - fix the stale spec text (§5).
10. **Voice-over**, once recorded: drop the files into `media/audio/`, fill `COURSE.timing`, run AU-11 by hand.
17. **For the Style guide, from the Chapter 5 reviews** (4 Dec 2026; the course follows the Style guide as copied, and these come back through `/sync-style-guide`). Done 4 Dec 2026: Style guide 2.11.0, synced in PR #54 (three pulses in 3.6 s, the hint ring with an ink edge, and the pages below):
    - Hotspot `is-hinted`: the ring's contrast against a light part of a picture (a11y review m5; WCAG 1.4.11 needs 3:1 for the ring alone).
    - Hotspot pulse: three pulses take 5.4 s, just over the 5 s after which WCAG 2.2.2 asks for a way to stop motion; it stops by itself and nothing pulses with motion off, but the Style guide sets the duration, so a shorter pulse is asked there (a11y review m6).
    - ClueDebrief: the page shows three columns; the course uses two, each card beside its moment's small picture (decided 4 Dec 2026).
    - Hint line: the page does not say where it goes; the course puts it over the picture's top left, above the desk on a phone (CL-05).
    - ClueCard: the badge says "Warning sign n", as the debrief does, where the page shows "Clue n of 6".
18. **The clue hunt at 1024 × 600** (found 4 Dec 2026, below the desktop sizes measured): the picture is 584 px wide, and the calendar's and the folder's markers touch. 1280 × 620, 1366 × 640 and 1024 × 700 are clear (`tests/hunt.spec.cjs`).
19. **Footer controls at 320 px are 40 px wide** (found 4 Dec 2026 by the a11y review of Chapter 6; shell-wide, every screen): Replay, Pause, Mute and Subtitles are 40 × 40 and Back 44 × 40 at 320 × 568, under the project's 44 px (WCAG 2.5.5 is AAA). From 390 px they are 44 px or more. Wants the Course shell board: four icon buttons, Back and Next do not fit 320 px at 44 px with today's gaps.
20. **From the Chapter 6 reviews, not changed** (4 Dec 2026): on a phone the docked subtitle covers part of a case card while the narration plays, and an arriving lesson is brought into view by scrolling the heading out (the course's docked-subtitle pattern, AU-01); on the bridge at 390 and 320 the tag row moves down when the subtitle goes from one line to two (the scene's phone order: picture, subtitle, items); with no subtitle (muted, or after the narration) a desktop case keeps the room a two-line subtitle needs (the board's trade-off); the loss figure and the principle arrive without being read out (they are on-screen only; announcing them would talk over the narration). A real screen reader (NVDA, VoiceOver) has not checked the reading order: the teller comes before the card's heading, where focus starts; Jamie's line with no voice is read out once to cover it.
21. **From the Chapter 7 reviews, not changed** (5 Dec 2026): statement 1's instruction subtitle lies over the picture's lower edge on a tablet (it covers the hand) and, three lines long, over about a third of the narrow picture at 1024 × 700 (the board's place for it); at 1024 × 700 the 3:2 scene is cut to a portrait and loses its right side on statements 3 and 5 (the picture's crop is set for the phone band); on a phone the feedback is brought into view and the card's record scrolls out above it (the course's bring-into-view, LY-12); at 320 × 568 (not a designed size) the second vote and the principle tag can sit under the footer until scrolled; the votes are a group of two pressed buttons, not a radiogroup as `.claude/rules/screens.md` says for answers (VoteToggle's design since 12 Nov: the states are exposed); the buttons' hidden words read "Not acceptable , your vote …" with a space before the comma (as before). A real screen reader has not checked how the voted, disabled buttons and the summary's chips read.
