> Copied from the Style guide design system (version 1796696811-5dba) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# Timeline

The Chapter 8 "Seven years earlier" timeline, shown in the dark register.

## Use
- One `<li>` per moment; set `--sf-timeline-n` to the number of items (max 8 on desktop).
- `is-first`: the first warning sign, yellow dot + badge. `is-now`: the present, light dot. Others: water dots.
- Years count from the supplier set-up (Year 1). The VO says it happened "seven years ago", so the present is Year 8.
- Mobile: a rail column (line and dots) and a content column; text never crosses the line.
- Text ≤ 8 words each (on screen). Items appear one by one with the Narrator; under reduced motion they appear without movement.
- Mobile: becomes a vertical list.

## Checks that would have stopped it
- After "Could this have been prevented?", the Narrator's C8-12 names three checks. Each appears under its moment as `sf-timeline__check` (green, tick icon), in a `<ul class="sf-timeline__checks">`, in time with the line.
- The text is the VO wording with only the first letter capitalised: "A second person approving a new supplier", "A declared conflict of interest", "Making sure Erica took her leave, so someone else saw her work".
- Moment text (Year 1…) is on-screen only and waits for the final ending wording (Legal check).
