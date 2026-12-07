> Copied from the Style guide design system (version 1796646527-cd74) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# MissedRow

A missed question on the result, as one row: its area, "Question N" and its principle chips. Pressing it opens Review answers at that case (CaseReview).

## Use
- **One row per wrong answer,** under the AreaStrip.
- **Each row is a `<button>`.** It opens Review answers at that case (CaseReview, v2.22.0).
- **The principles** name what to look at again. They are the questions' own principles, so there are no new words.
- **A pass with misses** shows the rows too, quieter.
- **More than three missed:** the rows are a compact grid of area and number only (no chips; the principles are in Review answers), so the result still fits a desktop: five across at 1000 px, two on a phone, one under 480 px. The cards of a row are as tall as the tallest.
- The list is named "Review answers" for a screen reader (the existing words).
- The course draws it in its own CSS (`course.css`, `.t-miss`).

## Looks and motion
- The rows rise after the strip, 60 ms apart.
- Rules: `spec/behaviour.md`, RS-08.
