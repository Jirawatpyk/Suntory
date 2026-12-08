> Copied from the Style guide design system (version 1796696811-5dba) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# HomeResult

Course home after a failed Final Assessment, with no retake under way: in place of the welcome, a card with the result and the way on.

## Use
- **In the HeroPanel,** under the headline, where the welcome and its player stand on other visits.
- **The card:**
  - a ScoreDial at 72 px (the score, the notch at the pass mark of 80%);
  - "Final Assessment" as its label;
  - the heading, an `h2`: "Not this time.";
  - "N of 10 correct · pass mark 80%";
  - "You can retake the assessment."
- **What goes:** the eyebrow and the row of colleagues' faces. The headline stays, still.
- **Buttons,** 8 px apart:
  - Retake assessment (primary);
  - Review answers, a text button (opens CaseReview);
  - Start over, a text button on its own line.
- **Below 360 px** the ring stacks above the words.
- **The chapter list beside it** shows the Final Assessment row with a cross and the score (ChapterList).
- Words are DxT drafts for Suntory.
- The course draws it in its own CSS (`course.css`).

## Looks and motion
- The card rises at 0.7 s; its ring draws from 1.1 s. At rest by 2.5 s.
- Under reduced motion it is at rest at once.

## Accessibility
- The ring, with its number, is `aria-hidden`; the line under the heading says the score.
- The heading carries hidden words for screen readers: "Not this time. You have not passed yet."
- Rules: `spec/behaviour.md`, T01 (Start gate and course home).
