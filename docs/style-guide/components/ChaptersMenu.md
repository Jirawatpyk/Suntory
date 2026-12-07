> Copied from the Style guide design system (version 1796666311-badd) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ChaptersMenu

What the Chapters button in the header opens: the ChapterList inside a Dialog.

## Rules
- Chapters unlock in order. Done chapters are links (revisit them any time); the current chapter is a link back to where the learner left off; later chapters are locked (`<div>`, not focusable) and show their duration, exactly as in ChapterList on course home (durations come from the course data).
- The Final Assessment unlocks after Chapter 8. A learner who revisits an earlier chapter keeps their progress.
- Choosing a chapter closes the dialog: a done chapter opens at its opening screen, the current chapter where the learner got to, with focus on the new screen's heading. Esc closes and focus returns to the Chapters button (`spec/behaviour.md`, SH-12).
- Chapter titles are the storyboard titles, in title case as written there.
- The dialog is `sf-dialog sf-dialog--menu sf-dialog--wide`: 760px wide (full width minus 16px gutters below that). Since v2.4 (1 Dec 2026) the chapters sit two to a row (`sf-chapters sf-chapters--grid`), read left to right; under them, in `sf-chapters--after`, the Final Assessment and the Final Takeaways one under the other at full width (v2.5.1; before, side by side). The marks line up with the title and the text above them, and a row's fill and hover reach 12px past them; the two columns are 40px apart (v2.5.1). About 550px tall, so it never scrolls at 1280 × 720. On a phone: one column, and only the list scrolls.
- The Final Takeaways row is locked ("Unlocks after a pass") until the assessment is passed, then a link. The closing screen has no row.

## Narrow desktop (v1.3.1)
Between 768 and 1150px the Final Assessment row puts its note ("Unlocks after Chapter 8") under the label instead of beside it. In `sf-chapters--after` (v2.4) a note goes under its label, to the right, only when it does not fit beside it.

## Course home (v1.3.1)
- The dialog's buttons (v2.4): ✕ beside the title (focused when the dialog opens); at the foot **Leave course** (secondary) on the left and **Course home** (secondary) on the right, in one row on a phone too (`sf-dialog__actions--pair`). Before v2.4 a Close button sat at the foot and the phone stacked all three.
- Course home is the only way back to the overview once a learner has started (a returning learner resumes on the screen they left). It stops the narration, opens course home with focus on its heading and keeps the learner's place: "Resume Chapter N" goes to the furthest screen reached. Start over lives on course home only.
- Course home and the questions have no Chapters button; they carry a **Leave course** icon button in the header instead (see CourseHeader; `spec/behaviour.md`, SH-24). The result and Review answers have the Chapters button (v2.22.0), so a learner who has not passed can reread a chapter or go to course home; Leave course is in this menu there. After a fail the Final Assessment row shows the cross and the score (ChapterList).
