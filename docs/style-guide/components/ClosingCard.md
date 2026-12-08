> Copied from the Style guide design system (version 1796705097-1c14) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ClosingCard

The closing screen's card over the course's first place, Chapter 1's team area. It holds the "Course complete" badge, C9-04 as the heading, the score and the ten areas done. Finish is in the footer.

## Use
- **The badge:** course home's "Course complete", with badge-check.
- **The heading:** C9-04 as spoken ("Thank you for completing this course."), so the screen has no subtitle bar.
- **Under it:**
  - the first sentence of course home's done line, with the best score;
  - the ten area icons, in blue, meaning done (green on the result means right).
- **Finish** is the footer's main button. It opens once C9-04 has been heard.
- **What Finish does** is in `spec/behaviour.md` FN-03 and `spec/technical.md` (LMS-14, LMS-18): save, report, exit suspended.
  - First it makes sure the LMS holds the pass (one not taken at the result is sent again). If that or the save fails, nothing ends: the closing stays with the save warning, and Finish can be pressed again.
- On a phone under 390 px Finish drops its arrow, so the footer keeps one row.
- The course draws it in its own CSS (`course.css`, `.t-close`).

## Looks and motion
- The picture pushes in slowly (`sf-dur-drift`) and the card rises.
- The badge stamps once as C9-04 starts; the icons deal in, 70 ms apart.
- At rest 4.5 s after the cue, and Pause holds it.
- A later visit shows it all at once.
- Rules: `spec/behaviour.md` (FN-01, FN-02).
