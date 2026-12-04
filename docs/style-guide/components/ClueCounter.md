> Copied from the Style guide design system (version 1796361441-3303) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ClueCounter

Header status for the clue hunt: label, one dot per clue, and the count as text.

Found dots are yellow with an ink ring; unfound dots are `sf-border-control` outlines (3:1). The text "2 / 6" (plus hidden " clues found") carries the number, so it never depends on the dots. `role="status"` announces each new find; don't put an `aria-label` on it, or the changing text isn't read.
