> Copied from the Style guide design system (version 1796130959-a520) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# HelpDialog

What the Help button opens: how the controls work and how to use the course with a keyboard.

## Use
- A Dialog (`<dialog class="sf-dialog">`, `showModal()`), opened from the Help icon button in the header. The voice-over waits while it (or any dialog) is open and carries on when it closes (`spec/behaviour.md`, SH-26).
- Sections: the controls (icon + name + one line) in this order: Next and Back, Replay, Pause, Sound, Subtitles, Chapters, Leave course; then "Using a keyboard" with `sf-kbd` keys, and one line on progress and support.
- One action: **Close** (primary, `autofocus`). Esc closes it too; focus returns to the Help button.
- Text is on-screen only. After Next and Back the rows follow the PlayerBar from left to right, then the header.
- "MySU helpdesk" is a placeholder until Suntory confirms who learners should contact.
