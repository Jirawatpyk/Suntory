> Copied from the Style guide design system (version 1796981871-bbf9) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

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
- In a review visit, Finish shows the light card below instead (“You’ve finished the review.”).
- The course draws it in its own CSS (`course.css`, `.t-byeb`).

## Light: the goodbye pair (v2.26.0)
The same shape, made light, for the screens a learner sees on stopping: after Leave course, and after Finish in a review visit (board “Goodbye screens”, direction B, decided 9 Dec 2026). A pause, not a completion: no seal, no name, no date, no dark ground.
- **The ground:** the quiet stage, light, with the HeroPanel's wave (`sf-wave`) along the bottom edge, still. The card is centred in the room above the wave (`margin-bottom: min(16vh, 110px)`; on a phone `min(26vh, 190px)`).
- **The card, top to bottom:**
  - a round mark on the card's top edge, 60 px with a white ring, hidden from screen readers: `check` on the correct-green ground when progress is saved; `info` on the soft ground when nothing was recorded or a save failed; `eye` on the soft ground in a review visit;
  - the course's title as the line above (eyebrow, `sf-fg-accent`);
  - the heading, the screen's `h1`: “Your progress is saved.”, “You’ve left the course.”, “You’ve left the review.” or “You’ve finished the review.”;
  - after a saved Leave, where the learner stopped, as course home's chapter row: a number disc (hidden from screen readers) and “Where you stopped” over “Chapter N: <title>”, or the section's name (“Final Assessment”, “Final Takeaways”) beside a `list-checks` disc; no row on course home or the closing screen;
  - one body line: how far (“N of 8 chapters done.”, “All 8 chapters done.”) and how to come back (“Open the course again from MySU to carry on.”, or, with no learning platform, “Open the course again to carry on.”); a completed course says course home's done line instead; nothing recorded: “Nothing from this visit was recorded.”; a review: “Nothing from this visit is recorded, so your record stays as it was.”;
  - under a rule, in body text (not small), “You can close this window.”, or inside the learning platform's frame, where the window can't close, “You can go back to MySU now.”.
- **No buttons:** a Close button does nothing in a frame, and the platform reopens the course.
- **Its corners** are the dark card's (`sf-radius-lg`), and its spacing is on the `sf-space-*` steps; the body line breaks between its two sentences, not inside one.
- **A short window** (under 480 px tall: a phone held sideways, 844 × 390 to 640 × 360): the wave drops to 44 px, the mark to 44 px with a 4 px ring, the heading to 22 px; the card may widen to 640 px and its padding tightens (`space-7`, `space-3` at the foot), so it stays clear of the wave with no scroll, also under the connection warning (v2.26.1).
- The page's title becomes the heading. Focus goes to the `h1`, as on the dark card, and the `h1` is described by the body line, so a screen reader says what happened with it. No motion: it is still.
- The course draws it in its own CSS (`course.css`, `.t-bye`). Rules: SH-15, SH-39, LMS-19, LMS-21, LMS-23, FN-04.

## Looks and motion
- The card rises, the seal stamps (from 0.6 s) and the name rises (from 0.9 s). At rest by 2 s.
- Under reduced motion it is there at once.
- Focus goes to the `h1`; the live region is emptied.
- Rules: `spec/behaviour.md` (FN-03 to FN-05), `spec/technical.md` LMS-14 and LMS-18.
