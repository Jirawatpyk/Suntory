> Copied from the Style guide design system (version 1796615691-8c72) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# AreaStrip

The ten questions' areas in one strip on the result, each marked right or not.

## Use
- **Each stop** is its area's icon with a tick (right) or a cross (not quite).
  - A screen reader hears the review list's words: "Correct" or "Not quite".
  - Colour is never the only cue: the tick and the cross differ in shape.
- **The area names** are under the icons on a wide screen. Below 900 px they are visually hidden (icons only) and still read out.
- The course draws it in its own CSS (`course.css`, `.t-arow`).

## Looks and motion
- The marks stamp in turn, 70 ms apart, after the ring.
- Under reduced motion they are there at once.
- Rules: `spec/behaviour.md`, RS-08.
