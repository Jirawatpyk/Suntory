> Copied from the Style guide design system (version 1796274438-d579) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# IconButton

44px round buttons for player controls, plus the labelled **toggle** for subtitles.

## Use
- `sf-icon-btn` for Replay, Pause/Play, Mute, Help and Leave course (`log-out`; in the header of course home, the questions, the result and the review). Always an `aria-label` that says the action ("Replay narration", "Pause narration").
- Pause/Play swaps its icon and its `aria-label`. Don't also set `aria-pressed` on it, and never give it the pressed fill. Three states: speaking → pause icon, "Pause narration"; paused, or the last line has finished → play icon, "Play narration" (after the last line, Play starts the narration again, like Replay); a screen with no narration → Replay and Pause/Play are `aria-disabled="true"` at 45% opacity and do nothing.
- Replay always starts the screen's narration from its first line and plays, also when it was paused. It replays the narration only: it never resets an activity. A vote, a decision or an answer stays as it is, and after one the narration that replays is its feedback. Help says so: "Hear the narration again. Your answers stay as they are."
- Mute: fixed `aria-label="Mute"` + `aria-pressed="true|false"`; the icon swaps (speaker / speaker with a cross) and the pressed fill shows the state. Mute silences voice-over, music and UI sounds together and switches subtitles on. The choice persists across screens and visits.
- `sf-toggle` for Subtitles: a fixed label "Subtitles" in `sf-toggle__label` + `aria-pressed="true|false"`. The fill shows the state; don't change the label too, or the state is announced twice. On mobile the label is visually hidden (still read by screen readers). Subtitles are ON by default. **Locked on:** while Mute is on, Subtitles stays on and cannot be switched off: `aria-disabled="true"` with the full pressed fill (no fade: it is on, only locked), a not-allowed cursor, no hover, and the tip "Subtitles stay on while sound is muted" on hover, on focus and for 3 seconds after a press or tap. A recording that fails also switches subtitles on (`spec/behaviour.md`, AU-12 and AU-13).

## States
Hover: fill `sf-bg-soft`, border to `sf-border-strong`. Pressed toggle: `sf-bg-inverse` fill; under the pointer it lightens to `sf-btn-primary-hover`. No hover on touch devices or on an unavailable button. Focus: shared ring. In the dark register the button is transparent with a `sf-border-control` outline.

## Tooltip
An icon-only button in the header or footer shows a small ink tooltip with its own name on hover (after 0.4s) and on keyboard focus: "Replay narration", "Pause narration" / "Play narration", "Mute" / "Unmute", "Help", "Leave course". The words come from the button's `aria-label` (or `data-tip` where the name is fixed for a two-state button), so they cannot disagree with what a screen reader says. Footer tips open upwards from the button's left edge; the header's open downwards from the button's right edge. On a phone (under 768px) the locked Subtitles toggle's tip is centred over the toggle and may wrap, never wider than the screen less its gutters, so it never passes the screen's edge, shown or hidden (v2.5.13). Not shown on touch. Buttons with a visible label (Chapters, Subtitles, Back, Next) have none. Don't add `title` as well: it gives a second, slower tooltip.

## Footer order (left to right)
Replay · Pause · Mute · Subtitles · status text (right, beside Back/Next) · Hint (clue hunt only) · Back · Next.
