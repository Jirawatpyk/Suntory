> Copied from the Style guide design system (version 1796633170-5d5e) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# CompleteCard

What stays on screen after Finish, where the LMS leaves the window open: a keepsake card with the learner's name, on the dark register.

## Use
- **The card, top to bottom:**
  - a yellow seal (badge-check);
  - "Course complete" (course home's words), the screen's `h1`;
  - the learner's name as the LMS gives it ("Last, First" is turned round);
  - the course title and the organisation;
  - the date, the day Finish was pressed;
  - the done line with the score;
  - under a rule, "You can close this window."
- **The name** is shown only to the learner and never saved by the course. It is escaped and capped at 80 characters (counted as characters, never half of one), with "…". With no name from the LMS, the course title takes its place.
- **The date** is not the day of the pass. The LMS record stays the proof. It is a `<time>` with its `datetime`.
- **The ground** is `sf-night-900` with a soft `sf-water-600` glow (the dark register). The card stays light (`sf-white`), unlike the closing just before it.
- No header or footer.
- In a review visit, Finish shows the course's ordinary leave screen instead.
- The course draws it in its own CSS (`course.css`, `.t-byeb`).

## Looks and motion
- The card rises, the seal stamps (from 0.6 s) and the name rises (from 0.9 s). At rest by 2 s.
- Under reduced motion it is there at once.
- Focus goes to the `h1`; the live region is emptied.
- Rules: `spec/behaviour.md` (FN-03 to FN-05), `spec/technical.md` LMS-14 and LMS-18.
