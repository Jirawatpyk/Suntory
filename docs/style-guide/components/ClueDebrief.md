> Copied from the Style guide design system (version 1796615691-8c72) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ClueDebrief

The end of the Chapter 5 clue hunt: every warning sign again, each with the Chapter 3 principle it bypassed, plus "other things you might notice".

## Use
- Title "What you found". A grid of ClueCards (two columns, one on mobile), in the order the scenes showed them, without shadow. A card may carry its scene's small picture beside it (hidden from screen readers), as the course does with the reflection's frames; the picture is the course's, not part of this component. Here each card is a plain `<div class="sf-clue-card">` inside the list item, not an `<aside>`: the list already groups them.
- The hunt has six clues, one for each warning sign the scenes showed, so "What you found" lists exactly the clues the learner found. Card titles are the storyboard's warning-sign labels (on-screen only), the same titles the ClueCards used; the principle uses the exact name from the principle table.
- "Other things you might notice" lists the three items from C5-13, worded as the Narrator says them, first letter capitalised. These were never clues in the hunt.
- Comes after "Would you raise a concern?" (ChoicePair), which ends the hunt; plays C5-12 and C5-13 (storyboard v5.2 and VO script v1.2: the question comes first).
- Badges here are the yellow "Warning sign N": this screen's one yellow element (repeated).
