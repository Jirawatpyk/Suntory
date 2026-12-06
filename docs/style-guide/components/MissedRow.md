> Copied from the Style guide design system (version 1796573903-7334) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# MissedRow

A missed question on the result, as one row: its area, "Question N" and its principle chips. Pressing it opens Review answers at that question.

## Use
- **One row per wrong answer,** under the AreaStrip.
- **Each row is a `<button>`.** It opens the review list with that question's item open and focused.
- **The principles** name what to look at again. They are the questions' own principles, so there are no new words.
- **A pass with misses** shows the rows too, quieter.
- The course draws it in its own CSS (`course.css`, `.t-miss`).

## Looks and motion
- The rows rise after the strip, 60 ms apart.
- Rules: `spec/behaviour.md`, RS-08.
