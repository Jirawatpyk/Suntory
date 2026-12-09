> Copied from the Style guide design system (version 1796825966-5ef1) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ProgressBar

Course progress as a continuous bar; assessment progress as 10 segments.

## Use
- `sf-progress` on course home, above the chapter list: label "Your progress" + "N of 8 chapters".
- `sf-steps` (since 2.19.0 the Final Assessment's header uses AreaRail instead; the classes stay) in the assessment header: done = `is-done` (water), current = `is-current` (ink), rest = track. One segment per question in the data (10 in the final course). On a phone the first header row is "Final Assessment / Question N of M" with Leave course and Help on the right; the steps run full width under it.
- Always `role="progressbar"` with `aria-valuenow/min/max` and an `aria-label`. The text label repeats the number for sighted users.
- `sf-steps sf-steps--sm` (26 × 6px segments) inside a StatementCard: which of the five statements this is. Decoration there (`aria-hidden`): the heading says it in words.

Never animate the fill on page load; update it when a chapter completes.
