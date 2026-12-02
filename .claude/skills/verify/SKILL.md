---
name: verify
description: How to see a change working in the real course. Open src/index.html in a browser driven by Playwright, reach the changed screen the way a learner would, and capture screenshots. Read by /verify; not a test run.
---

# Verify a change in the running course

The course is plain files. There is no build step and no server for this: open `src/index.html` from disk, which uses the mock LMS.

## Handle

- **Script:** write a small Node script in the session's scratchpad (not in the repo). It does `require('<repo>/node_modules/playwright')`, opens `file:///<repo>/src/index.html` and saves screenshots next to itself. Run it with `node`.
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
- **More:** `docs/testing.md` has the rest of the hooks. The reference window sizes and the board for each screen are in `docs/survey.md` and the Design canvas.

## Worth probing

- **Act mid-line:** press Start or Next while narration plays.
- **Repeat and come back:** press Replay many times, leave a screen and come back, reload.
- **Phones:**
  - a docked subtitle: scroll to the end, and Tab to the last control
  - long lines, with `SF.audio.cues(text, 90)` across every voiced line
- **Muted, and Subtitles off:** check what is left on the screen.
- **Delete after:** remove the scratch copies when done. A copy that links `node_modules` by a junction must have the junction removed first (`cmd //c rmdir`), never deleted with `rm -rf`.
