---
name: review
description: Run the course reviewers (ui-reviewer, content-checker, a11y-reviewer, scorm-tester) on a set of screens or the current changes, in parallel, and merge their findings into one list.
argument-hint: "[screen ids, template or chapter; empty = current changes]"
---

Review: $ARGUMENTS (if empty, the screens and files touched by the current changes: `git status`, `git diff --stat`).

1. Work out the scope: the screen ids (from `src/data/`), the template, and which areas changed (screens, content, SCORM/state/build).
2. Pick the reviewers that apply, and start them in parallel in one message:
   - `ui-reviewer`: any screen, template or CSS change.
   - `a11y-reviewer`: any screen, template or CSS change.
   - `content-checker`: any change in `src/data/` or the fixtures, or a full review.
   - `scorm-tester`: any change in `src/js/scorm.js`, `src/js/state.js`, `src/config.js`, the manifests or `build.cjs`, or before a package goes to MySU.
   Give each the scope and, when there is one, the approved design board. If `node_modules/` is missing, say so first: the reviewers that drive a browser need `npm install` and `npx playwright install chromium`.
3. Merge their reports into one list, most severe first (Blocker, Major, Minor), without duplicates. Keep each finding's location and source rule. Check any finding that looks doubtful yourself before passing it on.
4. Tell the user what was reviewed, the findings, and what no reviewer could check (a real LMS, a real screen reader or device). Don't fix anything unless asked.
