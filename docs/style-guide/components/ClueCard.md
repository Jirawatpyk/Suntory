> Copied from the Style guide design system (version 1796469107-da0e) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ClueCard

The card that opens when a clue is found: badge, clue label, one-line explanation, principle bypassed.

## Use
- Top-right of the scene, 300px wide, `sf-shadow-lg`. One card at a time; the next find replaces it.
- Badge "Warning sign N", N being the clue's place in the order the scenes showed them, as the ClueDebrief names it.
- Label = the storyboard's clue label (on-screen only). Explanation ≤ 20 words: what the learner saw, never more than the story has told so far. Principle line uses the exact principle name.
- Render it inside a `role="status"` region so it is announced; focus stays on the hotspot that opened it.
- Decoy hotspots open `sf-clue-card--decoy`: muted badge "Nothing unusual here" + one line, no principle.
- Hint: see Hotspot, "Hint" (it points to the unfound clue nearest the top left; that rule wins).
- Under 1024px: the scene keeps its aspect ratio and full width; the clue card moves below the scene instead of over it.
- A desktop window under 700px tall: the scene keeps the left with its subtitle under it, and the card goes in a column beside it (under the inbox list, where the scene has one), which scrolls in itself, so the page never scrolls.
- When the last clue is found, its card closes and the question (ChoicePair, "Would you raise a concern?") takes its place; a card opened after that goes under the question.

## Decided 12 Nov, confirmed on the board "Chapter 5" (4 Dec)
- Decoys do not count towards "Find all 6 clues" and never show the hint.
- The card's words are read out through the course's one fixed live region (not a `role="status"` region added with the card); focus stays on the hotspot.
