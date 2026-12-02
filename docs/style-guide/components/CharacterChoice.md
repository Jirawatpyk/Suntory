> Copied from the Style guide design system (version 1796212372-9b7a) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# CharacterChoice

Four character cards for the Chapter 1 question "Who do you think it is?".

## Use
- `sf-characters` (4 columns; 2 on mobile) as a `role="group"` labelled by the question; each card is an ordinary `<button>` (one press chooses), reached with Tab. Not a radiogroup: there, arrow keys select, and a selection here plays the feedback at once.
- Card: `sf-character__portrait` (the character's approved cut-out on the soft ground, `alt=""` because the name follows), name, area. The initial avatar is only a placeholder.
- No "Check answer": choosing a card plays the same Narrator feedback for every choice (C1-07). No card is marked wrong.
- Reveal (C1-08): all cards `disabled`; Erica gets `data-state="revealed"` (yellow ring + badge "Her story follows"), the others `data-state="faded"`. Focus moves to the Next button.

## As built (v2.5.5, board "Chapter 1", approved 2 Dec 2026)
- While C1-01 to C1-06 play, the cards wait: `aria-disabled` with `aria-describedby` pointing at the footer status ("Listen, then choose."), the picture faded, no reaction to the pointer. The card of the person being introduced is at full strength and outlined in ink (`is-current`).
- One press chooses; the choice cannot be changed. The chosen card is `aria-pressed="true"` with a strong border and the quiet tag "Your choice" (`sf-badge sf-badge--tag`; hidden words ", your choice"), so it never looks like the reveal. Focus moves to Next. The same feedback (C1-07) plays for every card.
- Reveal (C1-08): Erica `data-state="revealed"` (the signal ring) with the badge "Her story follows" (`sf-badge`); the other three `data-state="faded"`: since v2.5.6 only the picture fades (`sf-opacity-faded`), so the name and the role keep 4.5:1.
- Bridge (C1-09, "They all look normal…"): the faded state goes, so all four are at full strength again; Erica keeps her ring.
- Tags ("Your choice", "Her story follows") sit on the foot of the picture, below the face, so they add no height; on a phone, where the cards become chips, they follow the name.
- The course crops each cut-out to head and shoulders at a fixed height per window (a course layout rule, not the component's 3:4 portrait). The question above the cards waits as a StatementCard strip until it is asked (StatementCard, v2.5.5).
- Behaviour: the course's `spec/behaviour.md`, section T07 (CC-01 to CC-07).
