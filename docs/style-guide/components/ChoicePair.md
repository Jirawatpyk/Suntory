> Copied from the Style guide design system (version 1796199380-95df) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ChoicePair

A two-way question with big pill buttons: "Would you investigate?" (Chapter 5) and "Could this have been prevented?" (Chapter 8).

## Use
- Same classes as VoteToggle (`sf-vote`, `sf-vote__btn`) with your own labels; the group is labelled by the question heading (`aria-labelledby`).
- Labels are one or two words ("Yes" / "No"). The question is on-screen text; the Narrator plays the feedback line.
- After answering: both `disabled`, chosen one `aria-pressed="true"` + `data-state` + the same hidden words as VoteToggle (", the expected answer"). Both questions have the expected answer "Yes", but the feedback for "No" explains rather than scolds.
- Works in the dark register unchanged (Chapter 8).
