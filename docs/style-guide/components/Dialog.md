> Copied from the Style guide design system (version 1796272073-ceab) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# Dialog

A modal for confirmations and the Chapters list (static preview shown here).

## Markup
Native `<dialog class="sf-dialog" aria-labelledby="…">` opened with `showModal()`; buttons inside `<form method="dialog">`. Don't add `role="dialog"`, `aria-modal`, a focus trap or an Esc handler: the browser provides them and returns focus to the opener. Put `autofocus` on the safe action ("Stay"); in Help and Chapters, on the ✕ (v2.4).

## Use
- Leave course ("Leave the course?", safe action Stay), Start over ("Start the course again?", safe action Keep my progress), the Chapters list (ChaptersMenu) and Help (HelpDialog). Never for feedback or clues.
- Title as a question, one sentence of consequence, safe action first in the DOM.
- Backdrop: ink at 55%.
- Buttons: on desktop side by side, right-aligned, each as wide as its label. On mobile they stack full width (all the same width), safe action first; Chapters keeps its two in one row (`sf-dialog__actions--pair`, v2.4).

## Place and size (v1.3.1)
- A dialog belongs to the stage: centred on it, not on the window, and its backdrop covers the stage only.
- It is never taller than the stage less 32px; a long body (the Chapters list on a phone) scrolls inside the dialog while its title and buttons stay visible.

## Two kinds of dialog (v2.4, 1 Dec 2026)
- **A question** (Leave course, Start over): the title asks it, the two buttons answer it, safe action first. No ✕: the learner answers.
- **A panel** (Help, Chapters): `sf-dialog--wide` (760px; the window less 32px below that). The title and a ✕ `IconButton` named "Close" share `sf-dialog__head`; the ✕ has `autofocus`; there is no Close button at the foot. Esc closes either kind.
- No scroll bar in any dialog at 1280 × 720 (or on a tablet held upright). On a phone at most one: the dialog body scrolls, the title, the ✕ and the buttons stay, and the page behind never scrolls.
- The body (v2.5.1): `sf-dialog__body sf-scroll`. It keeps 10px at its sides so a focused row or switch at its edge shows its whole focus ring; when it scrolls, its bar is thin, in the system colours, with no arrows (Mac, iOS and Android keep their own overlay bars). The head stays put above it. In Chapters the foot buttons sit 16px under the list.
