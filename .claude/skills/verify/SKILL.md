---
name: verify
description: How to see a change working in the real course. Open src/index.html in a browser driven by Playwright, reach the changed screen the way a learner would, and capture screenshots. Read by /verify; not a test run.
---

# Verify a change in the running course

The course is plain files. There is no build step and no server for this: open `src/index.html` from disk, which uses the mock LMS.

## Handle

- **Script:** write a small Node script in the session's scratchpad (not in the repo) with only this change's steps, on top of the helpers in `course.cjs` next to this file. Run it with `node`; it saves screenshots next to itself.
  ```js
  const v = require('<repo>/.claude/skills/verify/course.cjs');
  const s = await v.open({ engine: 'webkit', size: 'phone' });   // or [w, h]; fast: true for 30 ms lines; the start gate is clicked
  await v.go(s.page, 'c2-intro'); console.log(await v.state(s.page)); await s.page.screenshot({ path: __dirname + '/c2.png' });
  await s.close(); console.log(s.errors);
  ```
  - `v.state(page)`: screen id, page scroll, sideways scroll, heading, focus, footer status, Next open, narration playing, subtitle.
  - **Before and after:** `const old = v.checkout('main')` unpacks `src` at that commit into a temp folder; `v.open({ from: old, … })` opens it in any engine (Firefox will not let `page.route()` swap a `file://` stylesheet). `v.cleanup(old)` after.
  - **A moment in the narration:** `v.hold(page)` before the screen opens keeps its lines in `window.__n`; `v.step(page, i, f)` calls a line's hook; `v.release(page)` plays on.
  - **Contrast over a picture:** `v.textBackground(page, selector, file)` saves what is behind the text (made transparent) and returns its colour; read the pixels in Python (PIL) against the darkest one.
  - `v.SIZES` (desktop, tablet, phone, phoneSE, phoneSmall, phoneTiny, landscape), `v.ENGINES`.
- **Browsers:** Chromium is enough for a first look. Use Firefox and WebKit (`firefox`, `webkit` from the same package) when the change touches focus, scrolling or audio timing, where they differ.
- **Sizes:** 1280 × 720, 768 × 1024, 390 × 664. For a phone, use `{ isMobile: true, hasTouch: true }`.
- **Catch errors:** listen to `pageerror` and `console` errors, and report them.

## Driving it

- **Nothing plays before the start gate.** Click `#gate-go` first.
- **Real timing or fast:**
  - Leave out `?fast=1` to hear the real timing. Lines then last seconds.
  - With `?fast=1`, a line lasts 30 ms. Read state in the same `page.evaluate` that acts, or pause first (`__course.audio.toggle()`).
- **Go to a screen:**
  ```js
  const i = COURSE.screens.findIndex(s => s.id === 'c1-who');
  __course.state.data.m = Math.max(__course.state.data.m, i);
  __course.engine.go(i);
  ```
  Course home is `__course.engine.home()`.
- **A reload resumes on the screen the learner left, not on course home.** Go home yourself after a reload.
- **Useful state:**
  - `SF.audio.playing` and `SF.audio.paused`
  - `__course.state.data`: `m` furthest screen, `w` welcome heard, `s` scores
  - `.sf-subtitle` with `is-docked`, and `#main` with `has-docked`
- **Clicking:** click real buttons with `page.locator(...)`. The footer and the hero use `[data-act=replay|pause|mute|subs|next|back]`. Dialogs: `#dlg-reset [data-go]` confirms Start over; Help and Chapters are `#dlg-help` and `#dlg-chapters`.
- **More:** `docs/testing.md` has the rest of the hooks. The reference window sizes are in `.claude/rules/screens.md`; the board for each screen is on the Design canvas (https://claude.ai/artifact/RuHZNFAyKTpyGYWUyqEHBA).

## Worth probing

- **Act mid-line:** press Start or Next while narration plays.
- **Repeat and come back:** press Replay many times, leave a screen and come back, reload.
- **Phones:**
  - a docked subtitle: scroll to the end, and Tab to the last control
  - long lines, with `SF.audio.cues(text, 90)` across every voiced line
- **Muted, and Subtitles off:** check what is left on the screen.
- **Delete after:** remove the scratch copies when done. A copy that links `node_modules` by a junction must have the junction removed first (`cmd //c rmdir`), never deleted with `rm -rf`.
