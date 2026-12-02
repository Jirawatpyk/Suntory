> Copied from the Style guide design system (version 1796202285-ad6b) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ResultCard

The assessment result: verdict, score, pass mark, next actions.

## Copy
- Pass: "You passed." · "9 of 10 correct · pass mark 80%" · "Continue to the final takeaways." · Review answers / Continue.
- Fail: "Not this time." · "7 of 10 correct · pass mark 80%" · "You can retake the assessment." · Review answers / Retake assessment (primary).
- No red, no confetti. The score is a fact, not a judgement.

The score is 64px tabular numerals.

## What comes next
- Pass: the primary button is **Continue**. It leads to the Final Takeaways (C9-01 to C9-03), then the closing screen with C9-04 "Thank you for completing this course." and **Finish**, which ends the attempt and exits. The score, the pass and the completion are sent to the LMS as soon as "You passed." appears, so a learner who closes the window before the closing screen is still complete (see the MySU test results).
- Not passed: **Retake assessment** (primary). The score is recorded; the Takeaways come after a pass.
- Pass mark: 80% (8 of 10 correct), as set in storyboard v5.

## Layout notes (v1.3.1)
- No eyebrow in the card: the header already says "Final Assessment / Your result".
- One note line under the score for both outcomes, saying what the primary button does.
- The buttons are in the card; this screen has no footer (see ScreenLayout). Phone: full width, primary first.
- Screen readers: the heading carries the outcome and the score in hidden text ("You passed. 90%, 9 of 10 correct"), since focus lands on it.
- A pass that has been recorded stands: coming back to this screen, or changing the answer key, never lowers it. After a pass the home screen no longer offers Start over.
