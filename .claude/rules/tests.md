---
paths:
  - "test/**"
  - "tests/**"
  - "playwright.config.*"
  - "unit/**"
  - "vitest.config.*"
---

# Tests

- **Logic without a screen goes in a unit test** (Vitest, `unit/*.test.mjs`, `npm run test:unit`, seconds; `npx vitest` re-runs on save): saving and resume (`state.js`), what is sent to the LMS (`scorm.js`), subtitle cues (`audio.js`), the course data check (`engine.js`). `unit/course.mjs` loads course scripts into a jsdom window (`load({ scripts, data, before })`, or `load({ course: true })` for the whole course, not booted) and has a recording fake LMS (`fakeLMS`). jsdom draws nothing: anything about layout, focus, sound or timing stays in a browser test.

- **Moving to `@playwright/test`** (decided 1 Dec 2026), step by step, never all at once:
  1. Set it up beside the current runner (config with the browsers and window sizes, screenshots and traces on failure); CI runs both.
  2. A screen or template that is rebuilt gets its tests in `@playwright/test`.
  3. The screen-independent tests (LMS, sizes, control states, accessibility) move one file at a time, each timed against the old run (842 s for the whole suite on 1 Dec). Done 2 Dec 2026: `lms`, `sizes`, `states` and `sweep` are in `tests/`; then `limits` and `music` in `tests/`, `content` in `unit/`, and `structure` split between the two (its checks that need no screen in `unit/`). Then `cross` and `edge` in `tests/`, their real-time waits (the save retry, narration at real speed) on Playwright's clock (`page.clock`). Then `run` and `shell` in `tests/`: every file not tied to a screen has moved. What is left in `test/` belongs to a template (`scene`, `inbox`, `question`, `result`, `vote`, `concept`, `character`) and moves with its rebuild (step 2), or is `spec.cjs`, the rule check. Done 7 Dec 2026: every template file has moved with its rebuild; `test/` keeps `spec.cjs` and the runner (`all.cjs`) that `npm test` and CI run it with. A moved file keeps its checks, waits and rule IDs; it is split into tests only where the old file opened a fresh page (a walk through the course stays one test), and each test checks a minimum count so a loop cannot pass by doing nothing.
  4. When every file has moved, `test/all.cjs` and the old runner go. Every file has moved. `all.cjs` stays as the runner of `spec.cjs` (it proves each named check ran); since 9 Dec 2026 CI runs it once, as the `spec` job, and `browser.cjs` is gone.
- **Until a file has moved**, it stays in the current runner: `npm test` runs `test/all.cjs`, which runs every file in its `order` list and fails if a named check never ran. A new file there must be added to that list.
- **Rule IDs stay.** `spec/` keeps the behaviour rules (the Style guide points to it), and every test names the rules it checks: `ok('[VT-03] …')` in the old runner, a tag in the title in the new one (`test('wrong vote … @VT-03')`), at the start of the test's own name in a unit test (`test('[LMS-02] …')`). `test/spec.cjs` checks both directions; it must learn to read the new tests' titles (`npx playwright test --list`) before the first one lands. A rebuilt template gets its rules in `spec/behaviour.md` and its tests rewritten together.
- A loop that makes tests must not be able to make none: check the count.
- Write a check so it can fail: break the code once and see it fail before trusting it.
- Never weaken or delete a failing check to make the suite pass; report it.
