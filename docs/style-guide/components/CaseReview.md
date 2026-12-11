> Copied from the Style guide design system (version 1796989306-6177) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# CaseReview

Review answers, one case at a time: the question screen's own parts, read-only, with the learner's answer, the correct answer and the verdict marked.

## Use
- **The parts** are the question screen's:
  - ScenarioCard, with its picture's key thing coming forward and glowing once;
  - the four AnswerCards, read-only, with the badges "Your answer" and "Correct answer";
  - the VerdictPanel ("That's right." or "Not quite.", the feedback, the principles).
- **A missed case** marks the learner's answer with a cross and the correct one with a tick; **a right case** marks the learner's answer with a tick. The other answers stay plain.
- **Header:** the story kind, with Chapters (CourseHeader). The eyebrow is "Review your answers · N of 10 correct", the title "Question N of 10". The ReviewRail stands on the right.
- **Where it opens:** on the first missed case (none missed: question 1). A missed row on the result (MissedRow) opens its case.
- **Footer** (PlayerBar's place; the review is a sequence, not a hub):
  - left: "Back to your result" as a text button (none on the last case);
  - right: Back (none on the first case), then Next question;
  - on the last case the main button is "Back to your result", its arrow pointing back.
- **On a phone** "Back to your result" is a text button at the top of the page (none on the last case), and the footer's Back is its arrow alone.
- Replaces ReviewAnswers (archived in 2.22.0).
- The words on the cards are Suntory's (the assessment), word for word.
- The course draws it in its own CSS (`course.css`, `.t-sc--review`).

## Looks and motion
- **The case card slides** 32 px in from the side it comes from (Next brings it from the right, Back from the left).
- **A missed case on its first visit,** on a screen 768 px or wider, stages its reveal:
  - the learner's answer is marked at 0.7 s;
  - the correct one at 1.1 s;
  - the verdict at 1.45 s.
- **Right cases, cases seen again and every case on a phone** draw at once: only the case card moves.
- **The picture's slow push** ends at 4.5 s (`sf-dur-drift`); that is when the case is at rest. Within the 5 s limit (WCAG 2.2.2).
- Under reduced motion the case is at rest at once.

## Accessibility
- **The answer cards are a list** (`role="list"`, each `role="listitem"`), not a radio group: nothing here is chosen.
- **A screen reader hears the marks** after the answer's words: "(your answer)", "(your answer, correct)" or "(correct answer)".
- The verdict is the VerdictPanel's, with its heading.
- Rules: `spec/behaviour.md`, T06 (Result and review).
