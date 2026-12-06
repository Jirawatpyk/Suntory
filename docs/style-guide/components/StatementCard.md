> Copied from the Style guide design system (version 1796543613-443f) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# StatementCard

A white card that carries one statement: an icon, a label, optional progress steps, then the words. Used by the Chapter 7 vote (T11) and the chapter summary.

## Markup
```html
<section class="sf-statement">
  <div class="sf-statement__top">
    <span class="sf-statement__icon" aria-hidden="true"><!-- Lucide icon --></span>
    <span class="sf-eyebrow" aria-hidden="true">Statement 1 of 5</span>
    <div class="sf-steps sf-steps--sm" aria-hidden="true"><span class="is-current"></span><span></span><span></span><span></span><span></span></div>
  </div>
  <h1 class="sf-statement__text">…</h1>
</section>
```

## Rules
- Surface `sf-bg-surface` with `sf-shadow-lg`, radius `sf-radius-xl`. It sits on a soft panel (`sf-bg-soft`), never on a picture.
- Icon tile 52px (40px on a phone) in `sf-bg-soft` (on the Chapter 7 vote and summary 44px, 36px on a phone, v2.13.0), one Lucide icon that names the situation: `log-in`, `credit-card`, `printer`, `gift`, `receipt-text`; `list-checks` on the summary.
- Label: `sf-eyebrow` in `sf-fg-accent`.
- Steps: the ProgressBar's `sf-steps` in its small size (`sf-steps--sm`, 26 × 6px; 14px wide on a phone), pushed to the right. Done = `is-done`, current = `is-current`.
- **On the Chapter 7 vote the steps are the learner's record (v2.13.0):** five round steps (22px; 18px on a phone). A statement already voted on shows a white tick on `sf-correct-fg` when the vote matched the expected answer, and an open ring (2px `sf-incorrect-fg`, no sign) when it did not: not a cross, so the record never reads as a tally of failures (GUIDE review, 5 Dec 2026). A statement not yet voted on is a plain `sf-progress-track` dot; the current one has an ink ring. The marks are not the Mark (that one says correct or not correct about an answer); they stay decoration (`aria-hidden`).
- After the vote the words step down (19px; 17px in a short window; 16px on a phone), so the FeedbackPanel fits under the votes. They step at once, with the vote's Mark: eased, the words re-wrapped two or three times on the way (the user's choice, v2.16.1). On a desktop the card then moves up with the FeedbackPanel's room as it opens (VoteToggle), never in one jump.
- Words: `sf-statement__text` = the `sf-title` size (26px / 1.3 / 800); 22px in a short window; 18px on a phone. A second paragraph uses `sf-statement__rest` (= `sf-lead`, 17px / 1.5).
- The icon, the label and the steps are decoration (`aria-hidden`). The heading carries "Statement 1 of 5: " as hidden words for screen readers.

## A strip while the question waits (v2.5.5)
`sf-statement--strip` with a `sf-statement__lead` (an `sf-eyebrow`, first in the card): only the lead shows, in `sf-fg-accent`, on one slim row; the icon row and the words stay in the card, visually hidden, so the heading is still there for screen readers and for focus. Take the class off when the question has been asked; the full card fades in (`sf-fade-in`). Used by the Chapter 1 choice ("Meet four colleagues" while the four are introduced, board "Chapter 1", 2 Dec 2026).

## On the summary (v2.13.0)
The label is the screen's `<h1>` ("Chapter 7 in short"). The closing line (C7-07) follows as its phrases, in its own order, one row each: the first sentence as the lead (`sf-title` size), then each later phrase at 18px / 1.45 / 600 (16px on a phone) in a row with a `sf-border-subtle` edge. Words are never added or cut: the rows together are the line, word for word.
- The phrase the Narrator is speaking is lit (`sf-bg-highlight-soft` under its words), and only that one: the light moves on with the line (board "Chapter 7"). No animated sweep: the light moves from phrase to phrase. On a phone the phrase being spoken is brought into view.
- Beside a phrase (under it on a tablet and a phone) sit the statements that belong to it, as chips: the statement's picture in a 40px circle (36px in a short window, 28px on a phone) with its icon in a small disc on its edge, "Statement N", and the learner's mark: a tick when the vote matched, an open ring when it did not, with hidden words (", your vote matched" / ", your vote did not match"). Which statement goes with which phrase is the course's data (a DxT draft for Chapter 7).
- The phrases arrive as they are spoken (the `sf-fade-in` move, 16px); the chips pop in 0.12 s apart. On a return visit everything is there at once. No subtitle bar: the lit phrase is it.
- This replaces the RecapList on the Chapter 7 summary.

Behaviour: `spec/behaviour.md`, section T11.
