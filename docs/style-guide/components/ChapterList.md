> Copied from the Style guide design system (version 1796130959-a520) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ChapterList

The chapter list on course home and in the Chapters dialog. Chapters unlock in order.

## States
- `is-done`: green check mark, "Done" in `sf-correct-fg`. A link: learners can revisit.
- `is-current`: soft row, ink number disc, yellow "In progress" badge. A link.
- `is-locked`: outlined number (`sf-border-control`, 3:1), duration on the right. Not a link (a `<div>`), so it is not focusable.
- Final Assessment: `<li class="sf-chapters__final">` with `sf-chapter is-locked sf-chapter--assessment`: hairline above, lock icon, "Unlocks after Chapter 8".

Every row reads as one sentence to a screen reader: visible number, title and status, plus hidden words in `sf-visually-hidden` ("Chapter 6 Case Studies 4 min, not yet unlocked"). Don't put `aria-label` on the locked `<div>` rows: screen readers ignore it there. The current row's link has `aria-current="step"`. Rows are 50px high.
