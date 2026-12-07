> Copied from the Style guide design system (version 1796606442-b26b) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# AnswerCard

One of a question's four answers: a letter disc and the option's words, in a radio group.

## Use
- **Four cards** in a `role="radiogroup"`, each a `role="radio"` button with roving tabindex. The arrow keys move, choose and wrap.
- **Choosing does not submit.** The footer's "Check answer" does.
- **Chosen:** the card lifts 2 px and rings in `sf-signal`, and its letter disc turns yellow.
- **Checked:** the cards lock (`aria-disabled`).
  - The right card draws its tick and says "Correct answer".
  - A wrong choice shows its cross and says "Your answer".
  - The other cards fade back.

  Each state has its words, so the marks are never the only cue. The badges are 12 px bold on the card's top edge; a short window keeps room under a long question so a badge never touches it.
- The question is above the cards, in `sf-h3`.
- Replaces AnswerOption on the Final Assessment.
- The course draws it in its own CSS (`course.css`, `.t-opt`).

## Looks and motion
- The lift and the ring take `sf-dur-fast`.
- On Check answer the tick or the cross draws, and the badges stamp (`sf-dur-word`).
- Under reduced motion only the colours change: no lift, on choosing or on hover.
- Rules: `spec/behaviour.md`, QU-01 to QU-05.
