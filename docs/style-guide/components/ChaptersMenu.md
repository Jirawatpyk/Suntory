> Copied from the Style guide design system (version 1796130959-a520) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ChaptersMenu

What the Chapters button in the header opens: the ChapterList inside a Dialog.

## Rules
- Chapters unlock in order. Done chapters are links (revisit them any time); the current chapter is a link back to where the learner left off; later chapters are locked (`<div>`, not focusable) and show their duration, exactly as in ChapterList on course home (durations come from the course data).
- The Final Assessment unlocks after Chapter 8. A learner who revisits an earlier chapter keeps their progress.
- Choosing a chapter closes the dialog: a done chapter opens at its opening screen, the current chapter where the learner got to, with focus on the new screen's heading. Esc closes and focus returns to the Chapters button (`spec/behaviour.md`, SH-12).
- Chapter titles are the storyboard titles, in title case as written there.
- `sf-dialog--menu` makes the dialog 560px wide (full width minus 16px gutters on mobile).

## Narrow desktop (v1.3.1)
Between 768 and 1150px the Final Assessment row puts its note ("Unlocks after Chapter 8") under the label instead of beside it.

## Course home (v1.3.1)
- The dialog's buttons: **Leave course** (secondary) apart on the left, then **Course home** (secondary) and **Close** (primary, focused when the dialog opens) together on the right. On a phone they stack: Close, Course home, Leave course.
- Course home is the only way back to the overview once a learner has started (a returning learner resumes on the screen they left). It stops the narration, opens course home with focus on its heading and keeps the learner's place: "Resume Chapter N" goes to the furthest screen reached. Start over lives on course home only.
- Course home, the questions, the result and the review have no Chapters button; they carry a **Leave course** icon button in the header instead (see CourseHeader; `spec/behaviour.md`, SH-24).
