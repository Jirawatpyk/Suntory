> Copied from the Style guide design system (version 1797003646-7cbb) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# AreaRail

The Final Assessment's progress in the header: ten stops, one per question, each its area's icon.

## Use
- **The stops:** the current one is lifted, a checked one fills, the rest stay outlined.
- **What it shows:** answered or not, never right or wrong (the footer's "N correct so far" says that).
- **The end of the rail** carries the pass mark's notch (8 of 10).
- **For a screen reader:** `role="progressbar"`, with `aria-valuenow` (answered so far), `aria-valuemax` and `aria-valuetext` "Question N of M". The icons are `aria-hidden`.
- **On a phone** the stops are smaller, and the notch stays.
- Replaces ProgressBar on the questions.
- **In Review answers** the rail shows right and wrong, and each stop is a button: see ReviewRail (v2.22.0).
- The course draws it in its own CSS (`course.css`, `.t-rail`).

## Looks and motion
- A stop fills as its answer is checked (`sf-dur-base`).
- The ten areas are dealt on the opening (AssessmentIntro), so the rail simply stands.
- Rules: `spec/behaviour.md`, QU-01 and QU-12.
