> Copied from the Style guide design system (version 1796735442-7757) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# AssessmentIntro

The Final Assessment's opening screen (a-intro): what changes before question 1. The course turns from a narrated story into a silent test, so the learner sees the whole test first: ten cases, one per business area, the pass mark and the two rules.

## Use
- **Left, the brief:**
  - the big number (the questions there are) and the word from the section's own title ("10 questions");
  - ten dots, as many filled as the pass mark needs (eight);
  - the storyboard's pass sentence;
  - two rules, each with an icon (lock, rotate-ccw): a checked answer is final, and a fail can be retaken.
- **Right, the cases:** each question's own picture (its far and near layers, whole) with its area's icon and name, in a 5 × 2 grid.
  - The pictures are decorative.
  - The area names are a list a screen reader reads.
  - On a phone the brief comes first, then the grid, and the page scrolls.
- **Starting the test:** the footer's main button ("Start the assessment"). Nothing on the screen is interactive, so it adds no interactive moment. It has no Back and no narration.
- **The consumer provides:** the section title, the pass sentence, the rules, and the questions' pictures and areas.
- The course draws it in its own CSS (`course.css`, `.t-ai`); there is no class for it in the bundle.

## Looks and motion
- The heading and the brief rise.
- The cases deal in one by one, 80 ms apart, each rising with a small turn (`sf-ease-pop`).
- The filled dots light in turn, and the rules rise last. All at rest by 3 s.
- On a later visit, under reduced motion and in the fast mode, everything is there at once.
- Rules: the course's `spec/behaviour.md` (the assessment's opening, AI-*).
