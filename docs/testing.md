# Driving the course from a script

## Two suites, one moving into the other

| Suite | Where | Run | Rule IDs |
| --- | --- | --- | --- |
| `@playwright/test` (new screens, and old files as they move) | `tests/*.spec.cjs`, config `playwright.config.cjs` | `npm run test:pw` (Chromium), `npx playwright test --project=webkit` | a tag: `test('…', { tag: '@SH-01' }, …)` |
| The older runner | `test/*.cjs` | `npm test` | at the start of the name: `ok('[SH-01] …')` |
| Unit tests (Vitest), logic only, no browser | `unit/*.test.mjs`, config `vitest.config.mjs` | `npm run test:unit`, or `npx vitest` to re-run on save | at the start of the test's own name: `test('[LMS-02] …')` |

`node test/spec.cjs` (part of `npm test`) checks the rule IDs of both. Helpers for the new suite are in `tests/helpers.cjs` (`openCourse`, `goTo`, `SIZES`, and `newPage`, `watch` for a test that opens several pages, each in a context of its own). On CI, Chromium runs the suite in three shards side by side (`playwright-test (shard 1 of 3)` to `(shard 3 of 3)`), and the `playwright-test` check is green only when every one is; Firefox and WebKit run a quarter of it in each of their four group jobs (`--shard`). A failing `@playwright/test` run keeps screenshots, a video and a trace in `test-results/`; open a trace with `npx playwright show-trace <file>`, or debug with `npx playwright test --ui`. The plan for moving: `.claude/rules/tests.md`.

For tests and for the reviewers' throwaway scripts. To see a change working in the running course (`/verify`), follow `.claude/skills/verify/SKILL.md`, which builds on what is here. Everything here is how the code works today; `tests/sweep.spec.cjs` and `tests/lms.spec.cjs` are working examples.

## A script outside the repository

Reviewers write throwaway scripts in a temp folder. A bare `require('playwright')` there finds nothing; load the packages from the repository instead:

```js
const { createRequire } = require('module');
const repo = 'C:/Users/…/Suntory/Course';                       // the repository root
const req = createRequire(repo + '/package.json');
const { chromium } = req('playwright');
const axePath = req.resolve('axe-core/axe.min.js');
```

## Open the course

- Playwright is a dev dependency: `npm install`, then `npx playwright install chromium` once (add `firefox webkit` to run those). `playwright.config.cjs` has a project per browser: `npx playwright test --project=webkit`.
- Open `file://<repo>/src/index.html?fast=1`. `?fast=1` skips narration timing so screens unlock at once, and turns off the page transition (SH-33), so nothing fades while a test reads the screen.
- Use `reducedMotion: 'reduce'` in the browser context for stable screenshots.
- With no LMS around, the course uses its mock API and keeps progress in `localStorage`: use a fresh context for a fresh learner.

## Reach a screen

```js
await page.click('#gate-go');                                   // the start gate: nothing plays before it
const i = await page.evaluate(id => COURSE.screens.findIndex(s => s.id === id), 'c4-meet');
await page.evaluate(i => { __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, i);
```

- `COURSE.screens` is the ordered list of every screen (id, template, data). `__course` exposes `state`, `scorm`, `engine` and `audio` for scripts.
- `__course.state.data.m` is the furthest screen reached; raising it unlocks the screens up to it.
- `__course.engine.home()` returns to course home; `__course.engine.current` is the index on screen.
- Pictures are loaded ahead in every page from the start gate (`src/js/preload.js`, LMS-24): `SF.preload.count()` is how many have been loaded, `SF.preload.left()` how many are still to come. The queue waits while the screen on view loads its pictures, moves or plays a clip, but a test that times motion or frames should still wait for `SF.preload.left() === 0` first. On 8 Dec 2026, before the queue waited for motion, course home's arrival ended late in `motion.spec`.
- Feedback sounds (`src/js/sound.js`, AU-31 to AU-33): `SF.sound.state` lists what was `played` (name, `over` the voice) and what was `skipped` and why (`locked`, `muted`, `off`, `dialog`, `no-web-audio`); `SF.sound.level()` is the loudest sample of the last ~0.7 s in dBFS, the proof a sound really sounded. Playwright's WebKit on Windows has no Web Audio: there every sound is skipped as `no-web-audio`, so a check must hold either way (`tests/sound.spec.cjs`).
- Press a control that is not available yet (`aria-disabled="true"`: Next before the task is done, Subtitles while muted) with `locator.click({ force: true })`. Playwright counts it as not enabled and otherwise waits until the test times out.
- On an emulated phone (`isMobile`) Chromium makes the page as wide as its widest content, so anything that runs past the right edge, even unseen, can make a plain `click()` land on the wrong element. If a click reports another element "intercepts pointer events" there, check `document.documentElement.scrollWidth` against the window first.

## Pretend to be an LMS

Define the API before the course loads, with `page.addInitScript`:
- SCORM 1.2: `window.API` with `LMSInitialize`, `LMSGetValue`, `LMSSetValue`, `LMSCommit`, `LMSFinish`, `LMSGetLastError`, `LMSGetErrorString`, `LMSGetDiagnostic`.
- SCORM 2004: `window.API_1484_11` with `Initialize`, `GetValue`, `SetValue`, `Commit`, `Terminate`, `GetLastError`, `GetErrorString`, `GetDiagnostic`.
- Set `window.COURSE_CFG = { version: '1.2' | '2004', passMark: 0.8 }` in the same init script.

Record every call in an array to check the order and values. `fakeLMS` in `tests/lms.spec.cjs` does exactly this (and `fakeLMS` in `unit/course.mjs` for a unit test) and can refuse a value or fail commits. To test the course inside a frame, see `test/fixtures/frame.html`.

## Sizes

Reference sizes: 1280 × 720 (desktop), 768 × 1024 (tablet upright), 390 × 664 (phone upright). `tests/sizes.spec.cjs` holds the full list the tests use.
