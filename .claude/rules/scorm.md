---
paths:
  - "src/js/scorm.js"
  - "src/js/state.js"
  - "src/config.js"
  - "manifest*.xml"
  - "build.cjs"
---

# SCORM and packaging

- One source builds two packages for Suntory's MySU LMS: SCORM 1.2 and SCORM 2004 4th Edition. Every change must work in both; `src/config.js` is overwritten per package by the build.
- `suspend_data` must stay under 4,096 characters (the SCORM 1.2 limit) in the worst case. Progress is saved by screen id, never by position.
- Outside an LMS the course runs on a mock API that saves to the browser, so `src/index.html` can be opened from a file.
- The build needs only Node (no zip program, no packages) so it runs the same on Windows; keep it that way.
- After a change here, run the `scorm-tester` agent. A real run on SCORM Cloud or MySU is done by a person; list what they should check.
