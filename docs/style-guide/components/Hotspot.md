> Copied from the Style guide design system (version 1796522431-3154) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# Hotspot

A clue marker on a scene image in the Chapter 5 clue hunt.

## States
- Unfound: 44px ink disc, yellow magnifier, white ring, soft shadow. Pulses three times when the scene opens, each pulse two thirds of `sf-dur-pulse` (3.6 s in all, within the 5 s limit, WCAG 2.2.2; only with no reduced-motion preference), then stays still.
- Found: add `is-found` → 36px yellow disc with an ink check. It stays a button (44px hit area) that reopens its ClueCard, so focus is never lost; update its `aria-label` to "Clue found: <label>. Show the clue again".
- Position hotspots with `sf-scene__layer` and left/top in % so they stay on their object when the scene scales.

## Rules
- A real `<button>` with an `aria-label` that names what it is ("Possible clue: the email on Erica's screen"). Tab order follows the scene from left to right.
- Hit area 44px minimum even when the visible marker is smaller.
- Decoy hotspots are allowed; their card says "Nothing unusual here".
- Markers never overlap: where two things sit close (rows of an inbox on a screen in the picture), every other marker moves further out to the side.
- A marker under the ClueCard or the question is taken out of the Tab order (`inert`) while it is covered; if it had focus, focus moves to the card.

## Hint
- "Show a hint" (Button, hint style) points to **one** clue not yet found, the one nearest the top left, so repeated hints move across the scene in reading order.
- That hotspot gets `is-hinted`: a 3px yellow ring 4px clear of the marker, with a 2px ink edge outside it, so it shows on a light part of the picture (the ink edge, 3:1 or more) and on a dark one (the yellow) (WCAG 1.4.11); plus the pulse again for three cycles (no pulse under reduced motion; the ring stays).
- A short line appears in `sf-hint` (`role="status"`): "Look near the <place>." On-screen only; written per clue in the course data. It lies over the scene's top left corner, so showing it never moves the picture; on a phone, where the scene pans, it sits above the scene. The line is in the page from the start and stays in the accessibility tree while empty (visually hidden, never `display: none`), so its first words are read.
- The hint clears when that clue is found. No limit on hints, and hints don't affect anything else.
- Where it goes: on desktop, in the footer with the player controls. Under 1024px the footer has no room, so Show a hint sits beside the clue counter in the header's second row.
- While focused, the hinted hotspot shows the normal focus ring instead of the yellow hint ring.
