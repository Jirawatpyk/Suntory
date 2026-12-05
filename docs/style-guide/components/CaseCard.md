> Copied from the Style guide design system (version 1796475672-7d76) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# CaseCard

A Chapter 6 case study: the case's picture with the colleague who tells it, and a card with what happened, one figure, and the check that would have stopped it. Board "Chapter 6", approved 4 Dec 2026.

## Layout
- Desktop: the picture on the left (fills the height, cropped to its middle), the card on the right (at most 460px; 600px in a window under 700px tall, so nothing scrolls). Tablet and phone: the picture as a 21:9 band, the card under it.
- The picture carries a white `sf-badge--tag` "At another company" at its top left, and the teller in its lower left: a round face (72px, white edge, 56px on a phone) and a white pill "Told by <b>Name</b>, Area". On a phone the teller sits under the picture.
- The teller is an honest colleague, never the person who committed the fraud. While the teller's own line plays, the face has a 3px `sf-signal` ring; the subtitle carries the words (no quote on the card).
- A teller with no voice (Jamie): the line is a SpeechBubble beside the face (at most 260px), as SpeechBubble's rule for lines without a voice.

## The card, in order
- Eyebrow "Case N · <type> fraud", the case's heading (h1).
- The storyboard's bullets, each appearing as its phrase is spoken.
- The figure, 32px tabular numerals (28px in a short window), its label under it (on-screen only, so it can change without re-recording). It appears with its phrase; only a figure whose point is adding up (Case 3) counts up, within 1.4s, held by Pause, at once with reduced motion.
- At the bottom, from the first line: a question box (`sf-bg-soft`, a magnifier icon) "What check would have stopped it?". When the lesson line starts, the lesson strip (`sf-bg-highlight-soft`) takes its place: a small heading "The check that would have stopped it", the lesson (one sentence of the line, word for word), and "Principle: <Chapter 3 principle>" (two joined with ";" where both apply).
- One yellow thing at a time: the speaker's ring, then the lesson strip.
