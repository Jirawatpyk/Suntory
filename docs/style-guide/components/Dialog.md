> Copied from the Style guide design system (version 1796130959-a520) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# Dialog

A modal for confirmations and the Chapters list (static preview shown here).

## Markup
Native `<dialog class="sf-dialog" aria-labelledby="…">` opened with `showModal()`; buttons inside `<form method="dialog">`. Don't add `role="dialog"`, `aria-modal`, a focus trap or an Esc handler: the browser provides them and returns focus to the opener. Put `autofocus` on the safe action ("Stay").

## Use
- Leave course ("Leave the course?", safe action Stay), Start over ("Start the course again?", safe action Keep my progress), the Chapters list (ChaptersMenu) and Help (HelpDialog). Never for feedback or clues.
- Title as a question, one sentence of consequence, safe action first in the DOM.
- Backdrop: ink at 55%.
- Buttons: on desktop side by side, right-aligned, each as wide as its label. On mobile they stack full width (all the same width), safe action first.

## Place and size (v1.3.1)
- A dialog belongs to the stage: centred on it, not on the window, and its backdrop covers the stage only.
- It is never taller than the stage less 32px; a long body (the Chapters list on a phone) scrolls inside the dialog while its title and buttons stay visible.
