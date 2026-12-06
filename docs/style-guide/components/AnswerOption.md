> Copied from the Style guide design system (version 1796551106-4e48) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# AnswerOption

A single-choice answer row (radio). Used in the Final Assessment and any multiple-choice moment.

## States
- Default: white, `sf-border-subtle` border, letter in an outlined circle (`sf-border-control`).
- Hover: border to `sf-border-control`.
- Selected (before checking): `aria-checked="true"` → ink border, soft fill, filled ink letter.
- After "Check answer": all options get `disabled`.
  - The chosen wrong one: `data-state="incorrect"` (amber border + fill, × icon, badge "Your answer").
  - The right one: `data-state="correct"` (green, ✓ icon, badge "Your answer" if chosen, else "Correct answer").
  - Others stay neutral, text in `sf-fg-muted`.
- State is never colour alone: icon + badge text carry it too.

## Behaviour
Pattern: `role="radiogroup"` with `aria-labelledby` pointing at the question title, `role="radio"` buttons with a roving tabindex: the checked option (or the first, if none) has `tabindex="0"`, the rest `tabindex="-1"`. Arrow keys move and select; Tab leaves the group. Selecting does not submit: the learner presses **Check answer** (primary). Options are 56px min (52px mobile) and wrap long text; never truncate.

## Check answer and Next are one button
The footer's primary button reads "Check answer" (`aria-disabled` with the status "Choose an answer." until an option is chosen). After checking, the same button becomes "Next question" ("See your result" on the last question), so focus never has to move. For 0.6 seconds after checking it ignores presses, so a double click or a held Enter cannot skip the feedback. A checked answer cannot be changed. The assessment has no Back button and no Chapters button.
