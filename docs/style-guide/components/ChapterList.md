> Copied from the Style guide design system (version 1796825966-5ef1) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ChapterList

The chapter list on course home and in the Chapters dialog. Chapters unlock in order.

## States
- `is-done`: green check mark, "Done" in `sf-correct-fg`. A link: learners can revisit.
- `is-current`: soft row, ink number disc, yellow "In progress" badge. A link.
- `is-locked`: outlined number (`sf-border-control`, 3:1), duration on the right. Not a link (a `<div>`), so it is not focusable.
- Final Assessment: `<li class="sf-chapters__final">` with `sf-chapter is-locked sf-chapter--assessment`: hairline above, lock icon, "Unlocks after Chapter 8". Once open and not yet passed: `is-current`, the ink disc with an arrow-right and the "In progress" badge, as a chapter; the green check only once it is passed (v2.4: before, it showed a check as soon as it unlocked).
- Final Assessment after a fail (v2.22.0), with no retake under way: a cross in the mark and the score as a badge in the incorrect style (`sf-badge--incorrect`, "70%") in place of "In progress"; the badge starts with hidden words for screen readers, "You have not passed yet.", before the score. The row is a link, the current step (`aria-current="step"`), and opens the result. The Final Takeaways stay locked ("Unlocks after a pass").
- Two to a row (v2.4): `sf-chapters--grid` for the chapters, read left to right, and `sf-chapters--after` for the Final Assessment and the Final Takeaways, one under the other (v2.5.1); see ChaptersMenu. The chapters are 4px apart (v2.5.1).

Every row reads as one sentence to a screen reader: visible number, title and status, plus hidden words in `sf-visually-hidden` ("Chapter 6 Case Studies 4 min, not yet unlocked"). Don't put `aria-label` on the locked `<div>` rows: screen readers ignore it there. The current row's link has `aria-current="step"`. Rows are 50px high.
