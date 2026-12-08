---
name: survey
description: Survey the course as it stands - what is built against the storyboard, what is still open before a package goes to MySU (recordings, placeholders, DxT drafts, LMS questions, review findings left open), what code is worth tidying, and how ready it is for a translation - and write the result to docs/survey.md.
disable-model-invocation: true
argument-hint: "[area to focus on, optional]"
---

Survey the Suntory Fraud Prevention course and write `docs/survey.md`. Focus: $ARGUMENTS (if empty, the whole project).

This is a read-and-report task. Don't change code, data or tests. Work on a `chore/` branch from an up-to-date `main`; the new survey replaces the old file, which stays in git history (name its last commit in the header).

On 8 Dec 2026 every screen of the storyboard was built: confirm it is still so, and list any that is not. The question now is not what to build but what is left before the course can go to MySU and to Suntory's review, and what would make the next changes cheaper.

## 1. What the course must contain

Read the content in `docs/content/` (generated from the masters listed in `docs/sources.md`; run `node tools/content-docs.cjs` first so it is current):
- `storyboard-v5.2.md`: every chapter and every screen, in order, with its interaction.
- `vo-script-v1.2.md`: every VO ID per chapter.
- `assessment.md`: the 10 questions used and the 5 in reserve.

And `docs/scope.md`: the contract's limits (interactive moments, seat time, devices) and the learning objectives. Every change you propose must stay inside it; say so when one would not.

## 2. What the course has

- **Screens:** `src/data/course.js`, `src/data/chN.js`, `assessment.js`, `final.js`: every screen, its template and its VO IDs. Count them from the loaded data (`COURSE.screens`), not by reading. `src/data/scaffold.js` adds a `stub` for anything without data: there should be none.
- **Recordings:** `src/media/audio/` against the VO IDs. A line without a file runs on the word clock (`src/js/audio.js`).
- **On-screen words not from a source:** the data files' header comments name the DxT drafts not yet reviewed by Suntory, and the visible placeholders (logo, hotline, QR code, help contact). List them by chapter.
- **Templates and shell:** `src/js/templates/` and `src/js/` (engine, chrome, audio, state, scorm, motion, sound, music): where the code is hard to change, repeated, or reaches past `ctx` (ST-01).
- **CSS:** `src/css/course.css` against the Style guide copies: course CSS that duplicates or fights the Style guide, rules that win only by their order.
- **LMS:** `src/js/scorm.js`, `src/js/state.js` against `spec/technical.md` and `docs/mysu.md`: what is still unknown about MySU, and where the three disagree.
- **Tests:** `tests/` (`@playwright/test`, Chromium, Firefox, WebKit), `unit/` (Vitest), and what is left in `test/` (the old runner and `spec.cjs`). Coverage of `spec/` rules; rules marked `manual`, `eye` or `todo`; slow files; known flakes, with where each was seen (CI image or Windows, which engine).
- **Media:** `src/media/` present vs referenced vs unused; masters in `../Characters`, `../Backgrounds`, `../Audio`; the picture notes in `docs/pictures-*.md`.
- **Earlier open items:** every item the previous `docs/survey.md` left open (its structure changes, the open questions, the review findings given a home there), and the open points in `docs/mysu.md`. Check each against the code: done (name the commit or PR), still open, or no longer relevant. A fresh read of the code will not find these by itself, so go through them one by one.

Use Explore subagents in parallel for the wide reads (one for sources and content, one for code and CSS, one for tests and media) and keep only their conclusions. Check yourself any conclusion you are going to rank high.

## 3. Write `docs/survey.md`

Sections, each item with the file or source it comes from:
1. **Coverage by chapter**: a table, chapter by chapter (0 to 8, assessment, final takeaways, closing): storyboard beats, screens (ids and templates), VO IDs used vs in the script, VO recorded vs in the script.
2. **Open before release**: what stands between today's course and a package for MySU and Suntory's review: recordings, placeholders, DxT drafts awaiting Suntory, LMS unknowns, `manual` checks not yet done by hand, real screen-reader and device checks not yet done. Say who each waits on.
3. **Carried over**: every earlier open item (listed under "What the course has", Earlier open items) with its state: done (commit or PR), open (where it now sits in this survey), or dropped (why).
4. **Code worth changing**: structure, repetition, shell and CSS debt, each with the problem, the change, the files it touches, and the risk. Proposals only.
5. **Assets**: what is still missing or temporary, and who supplies it.
6. **Scope check**: interactive moments counted against the limit in `docs/scope.md`, seat time with the recordings in, and what would make Thai and Vietnamese versions hard (words in code or images, text processing that assumes English, layouts that break with longer text).
7. **Tests**: gaps, slow or brittle files, known flakes, and what is left to move out of `test/`.
8. **Open questions** for Suntory, Eric or the team.
9. **Suggested order of work**.

Then tell the user, in a short summary, the top findings and the decisions they need to make. Nothing is restructured until they agree.
