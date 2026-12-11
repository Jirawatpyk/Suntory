> Copied from the Style guide design system (version 1796984289-d61a) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ChoicePair

A two-way question with big pill buttons: "Would you raise a concern?" (Chapter 5, at the end of the clue hunt, before the debrief) and "Could this have been prevented?" (Chapter 8).

## Use
- Same classes as VoteToggle (`sf-vote`, `sf-vote__btn`) with your own labels; the group is labelled by the question heading (`aria-labelledby`).
- Labels are one or two words ("Yes" / "No"; Chapter 5: "Yes" / "Not yet"). The question is on-screen text; the Narrator plays the feedback line.
- After answering: both `disabled`, chosen one `aria-pressed="true"` + `data-state` + the same hidden words as VoteToggle (", the expected answer"). Both questions have the expected answer "Yes", but the feedback for "No" explains rather than scolds.
- Works in the dark register unchanged (Chapter 8).
