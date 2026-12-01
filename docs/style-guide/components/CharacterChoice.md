> Copied from the Style guide design system (version 1796130959-a520) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# CharacterChoice

Four character cards for the Chapter 1 question "Who do you think it is?".

## Use
- `sf-characters` (4 columns; 2 on mobile) as a `role="group"` labelled by the question; each card is an ordinary `<button>` (one press chooses), reached with Tab. Not a radiogroup: there, arrow keys select, and a selection here plays the feedback at once.
- Card: `sf-character__portrait` (the character's approved cut-out on the soft ground, `alt=""` because the name follows), name, area. The initial avatar is only a placeholder.
- No "Check answer": choosing a card plays the same Narrator feedback for every choice (C1-07). No card is marked wrong.
- Reveal (C1-08): all cards `disabled`; Erica gets `data-state="revealed"` (yellow ring + badge "Her story is next"), the others `data-state="faded"`. Focus moves to the Next button.

## Decided 12 Nov, to confirm on the T07 design board
- While C1-01 to C1-06 play, the cards wait: `aria-disabled`, the waiting look of Button, the footer status "Listen, then choose."
- One press chooses; the choice cannot be changed. The chosen card is `aria-pressed="true"` with the hidden words ", your choice". The same feedback (C1-07) plays for every card.
- Focus stays on the chosen card while C1-07 plays; at the reveal (C1-08) every card is disabled and focus moves to Next.
- Behaviour rules go into the course's `spec/behaviour.md`, section T07, in its Plan step.
