> Copied from the Style guide design system (version 1796633170-5d5e) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# SpeechBubble

A short line of dialogue placed beside a character in a scene.

## Use
- For key lines the learner should notice (Erica's red-flag lines in Chapter 5), in addition to the subtitle. The text is the VO line word for word (the examples are C4-02 and C5-02).
- Max ~12 words, curly quotes, max 260px wide.
- The tail corner points at the speaker: default = speaker below-right (`sf-radius-xs` bottom-right), `sf-bubble--left` = speaker below-left.
- Place it so it never covers the character's face or a clue hotspot.
- A speaker who is part of the picture (a colleague at a desk, seen from behind; Chapter 4, C4-03) gets a bubble just above them, its corner pointing to them. Where a smaller cut leaves them out of the picture (an upright tablet), the corner points to the picture's edge on their side. On a change of speaker the old bubble fades where it was while the new one pops in.
- Lines without a voice (a character whose gender doesn't match VO3, such as Jamie): on a desktop the bubble is the only place the line appears (no subtitle, no audio). On a phone, where bubbles are not shown, the line appears in the subtitle place with the speaker's name, in the SubtitleBar look. Either way it is timed like a line with no recording (by its words), Next opens when that time is over, and it stays on screen until Next. Screen readers get it from the scene's text alternative. (Decided 12 Nov; confirmed 4 Dec 2026 on the Chapter 6 board, the first template to use it: CaseCard, Jamie's line, which has its own time before the Narrator's case line.)

## Scene edge (v1.3.1)
A bubble, tag or card keeps at least 2% of the scene's width clear of the scene's right edge; its width is cut down rather than letting it touch or leave the scene.
