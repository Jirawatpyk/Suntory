> Copied from the Style guide design system (version 1796130959-a520) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# Takeaways

The closing list of key messages, shown in the dark register before the course ends.

## Use
- `<ol class="sf-takeaways">`, one sentence per `<li>`, max five. Numbers come from CSS (yellow discs).
- Text is the Narrator lines C9-01 to C9-03, word for word, split at sentence ends into five items (the last keeps its two sentences). Items appear one by one with the voice-over (no movement under reduced motion).
- Never shorten or reword an item: it is also spoken, so it must match the VO script exactly.
- Put `data-theme="dark"` on the screen root, not on the list.

## Order at the end of the course
Assessment passed → ResultCard **Continue** → Takeaways (C9-01 to C9-03) → closing screen with C9-04 "Thank you for completing this course." and **Finish**. Finish ends the attempt and exits; the score, the pass and the completion were already sent when "You passed." appeared (`spec/technical.md`, LMS-09 and LMS-14). A learner who hasn't passed retakes the assessment first.
