> Copied from the Style guide design system (version 1796220450-cdb5) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ClueCard

The card that opens when a clue is found: badge, clue label, one-line explanation, principle bypassed.

## Use
- Top-right of the scene, 300px wide, `sf-shadow-lg`. One card at a time; the next find replaces it.
- Label = the storyboard's clue label (on-screen only). Explanation ≤ 20 words. Principle line uses the exact principle name.
- Render it inside a `role="status"` region so it is announced; focus stays on the hotspot that opened it.
- Decoy hotspots open `sf-clue-card--decoy`: muted badge "Nothing unusual here" + one line, no principle.
- Hint: see Hotspot, "Hint" (it points to the unfound clue nearest the top left; that rule wins).
- Mobile: the scene keeps its aspect ratio and full width; the clue card moves below the scene instead of over it.

## Decided 12 Nov, to confirm on the T09 design board
- Decoys do not count towards "Find all 6 clues" and never show the hint.
- The card's words are read out through the course's one fixed live region (not a `role="status"` region added with the card); focus stays on the hotspot.
