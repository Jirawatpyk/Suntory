> Copied from the Style guide design system (version 1796981871-bbf9) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# PictureOptions

A one-press question answered by choosing one of a few pictures. Chapter 2: "Which part of the triangle do strong internal controls address most directly?" (C2-06, VO script v1.2).

## Use
- `<div class="sf-picopts" role="group" aria-labelledby="…">` with one `<button class="sf-picopt">` per answer: `sf-picopt__pic` (decoration, `aria-hidden`) over `sf-picopt__name` (a `sf-concept__num` and the name).
- The answers are not on the screen until the question has been asked (`hidden`); they arrive with `is-arriving` and focus moves to the first.
- One press answers; there is no Check button. Afterwards every option is `disabled`.
- Marks: the answer gets `data-state="correct"`, a different choice gets `data-state="incorrect"`. The number gives way to the Mark (tick or cross), and hidden words say ", your answer", ", correct answer" or ", not correct". The learner's choice also carries a badge "Your answer" (`sf-picopt__you`, `aria-hidden`: the hidden words already say it): on the picture's corner, at the end of the row on a phone, under the name below 380 px. An option that is neither keeps its white fill.
- Three across on desktop; full-width rows (at least 48 px high) on a phone. Between 768 and 1150 px wide the names are 13 px so the longest ("Rationalisation") stays inside.
- Use the same pictures, numbers and order as the IdeaRows the learner has just seen.
