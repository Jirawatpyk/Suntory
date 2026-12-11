> Copied from the Style guide design system (version 1796989306-6177) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# HelpDialog

What the Help button opens: how the controls work and how to use the course with a keyboard.

## Use
- A Dialog (`<dialog class="sf-dialog">`, `showModal()`), opened from the Help icon button in the header. The voice-over waits while it (or any dialog) is open and carries on when it closes (`spec/behaviour.md`, SH-26).
- Sections: the controls (icon + name + one line) in this order: Next and Back, Replay, Pause, Sound, Subtitles, Chapters, Leave course; then "Using a keyboard" with `sf-kbd` keys, and one line on progress and support.
- `sf-dialog sf-dialog--wide` (760px, v2.4): the seven controls three to a row (two on a tablet, one on a phone); under a hairline, `sf-help__extras`: two switches stacked in `sf-help__switches` (v2.25.0), Background music (the music and the room tone) and Feedback sounds (the UI sounds), each an `sf-help__music` row with its On/Off `sf-toggle`, beside Using a keyboard; then the line on progress and support. It fits 1280 × 720 with no scroll.
- Closes with the ✕ beside the title (`sf-dialog__head`, `autofocus`); no Close button at the foot (v2.4). Esc closes it too; focus returns to the Help button.
- On a phone "Using a keyboard" (`sf-help__kb`) is left out (there is rarely a keyboard; v2.5.1 in the CSS); the body scrolls, the title and ✕ stay.
- Each switch is a button with `aria-pressed`, named by its label (`aria-labelledby`) and described by its line (`aria-describedby`); the choice is kept with the learner’s preferences. Its toggle never shrinks (`flex: none`): on a phone both keep `sf-btn-sm`.
- Text is on-screen only. After Next and Back the rows follow the PlayerBar from left to right, then the header.
- "MySU helpdesk" is a placeholder until Suntory confirms who learners should contact.
