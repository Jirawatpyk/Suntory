---
name: survey
description: Survey the whole course project before new screens are built - what structure to change, which chapters and screens are missing against the storyboard, what to add or rework - and write the result to docs/survey.md.
disable-model-invocation: true
argument-hint: "[area to focus on, optional]"
---

Survey the Suntory Fraud Prevention course and write `docs/survey.md`. Focus: $ARGUMENTS (if empty, the whole project).

This is a read-and-report task. Don't change code, data or tests.

## 1. What the course must contain

Read the content in `docs/content/` (generated from the masters listed in `docs/sources.md`; run `node tools/content-docs.cjs` first so it is current):
- `storyboard-v5.2.md`: every chapter and every screen, in order, with its interaction.
- `vo-script-v1.2.md`: every VO ID per chapter.
- `assessment.md`: the 10 questions used and the 5 in reserve.

And `docs/scope.md`: the contract's limits (interactive moments, seat time, devices) and the learning objectives. Every change you propose must stay inside it; say so when one would not.

## 2. What the code has

- `src/data/course.js` and each `src/data/chN.js`: the screens built, their template and VO IDs. `src/data/scaffold.js`: placeholders.
- `src/js/templates/`: the templates and the data each takes.
- `src/js/` engine, chrome, audio, state, scorm: how the shell works, and where it is hard to extend.
- `src/css/course.css` against the Style guide copies: course CSS that duplicates or fights the Style guide.
- `test/`: what is covered, how long it takes, what is brittle.
- `src/media/`: images and audio present vs referenced vs still missing (compare with `../Characters`, `../Backgrounds`, `../Audio`).

Use Explore subagents in parallel for the wide reads (one for sources, one for code, one for tests and media) and keep only their conclusions.

## 3. Write `docs/survey.md`

Sections, each item with the file or source it comes from:
1. **Coverage by chapter**: a table, chapter by chapter (0 to 8, assessment, final takeaways, closing): storyboard screens, built, placeholder, missing; VO IDs used vs in the script.
2. **Structure changes** worth making before building more, each with the problem, the change, the files it touches, and the risk. Proposals only.
3. **Missing assets**: images, audio, recordings still to come and who supplies them.
4. **Templates**: which exist, which screens still need a template, and which existing ones should be reworked.
4a. **Scope check**: interactive moments counted against the limit in `docs/scope.md`, and what would make Thai and Vietnamese versions hard (text in code or images, layouts that break with longer text).
5. **Tests**: gaps and anything slow or brittle. Include a recommendation on `spec/` and `test/spec.cjs` (the rule-ID system every test name depends on): keep it and extend it for the new screens, replace it, or move what is still true into `docs/` and retire it. The user decides.
6. **Open questions** for the client or the team.
7. **Suggested order of work**.

Then tell the user, in a short summary, the top findings and the decisions they need to make. Nothing is restructured until they agree.
