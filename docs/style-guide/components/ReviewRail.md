> Copied from the Style guide design system (version 1796666311-badd) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ReviewRail

The AreaRail in Review answers: ten stops, one per question, each with a tick or a cross, and each a button that opens its case.

## Use
- **The stops:** the area's icon with a badge, a tick for a right answer or a cross for a missed one (the AreaStrip's marks).
- **The current stop** is lifted, with the yellow ring, and carries `aria-current="step"`.
- **Each stop is a `<button>`** in a list inside `<nav aria-label="Questions">`, named by hidden text "Question N · area: Correct" or "Question N · area: Not quite". Pressing it opens that case (CaseReview).
- **Sizes:** stops 30 px, 8 px apart; on a phone 24 px and 6 px apart, 4 px apart at 320 px.
- **Where it stands:** on the header's right on a desktop; from 768 to 899 px wide it runs on its own row under the title; on a phone it is the header's last row.
- The questions use the AreaRail (answered or not, never right or wrong); the review uses this one.
- The course draws it in its own CSS (`course.css`, `.t-rail--rv`).

## Looks and motion
- The marks stamp in 70 ms apart as the review opens.
- Under reduced motion the marks are there at once.

## Accessibility
- **Focus stays on the pressed stop,** so the learner can go on along the rail.
- **The case is announced** through the course's live region: "Question N of 10, area: Correct" (or "Not quite").
- The area icon and the tick or cross are `aria-hidden`; the button's hidden text says the area and the result.
- Rules: `spec/behaviour.md`, T06 (Result and review).
