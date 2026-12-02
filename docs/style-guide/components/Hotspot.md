> Copied from the Style guide design system (version 1796184693-87ff) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# Hotspot

A clue marker on a scene image in the Chapter 5 clue hunt.

## States
- Unfound: 44px ink disc, yellow magnifier, white ring, soft shadow. Pulses three times when the scene opens (only with no reduced-motion preference), then stays still.
- Found: add `is-found` → 36px yellow disc with an ink check. It stays a button (44px hit area) that reopens its ClueCard, so focus is never lost; update its `aria-label` to "Clue found: <label>. Show the clue again".
- Position hotspots with `sf-scene__layer` and left/top in % so they stay on their object when the scene scales.

## Rules
- A real `<button>` with an `aria-label` that names what it is ("Possible clue: the email on Erica's screen"). Tab order follows the scene from left to right.
- Hit area 44px minimum even when the visible marker is smaller.
- Decoy hotspots are allowed; their card says "Nothing unusual here".

## Hint
- "Show a hint" (Button, hint style) points to **one** clue not yet found, the one nearest the top left, so repeated hints move across the scene in reading order.
- That hotspot gets `is-hinted`: a yellow ring, plus the pulse again for three cycles (no pulse under reduced motion; the ring stays).
- A short line appears in `sf-hint` (`role="status"`) under the clue counter: "Look near the <place>." On-screen only; written per clue in the course data.
- The hint clears when that clue is found. No limit on hints, and hints don't affect anything else.
- Where it goes: on desktop, in the footer with the player controls. On mobile the footer has no room, so Show a hint sits beside the clue counter in the header's second row.
- While focused, the hinted hotspot shows the normal focus ring instead of the yellow hint ring.
