> Copied from the Style guide design system (version 1796646527-cd74) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ScoreDial

The Final Assessment's result: a ring that draws to the score, the number inside it, and a notch at the pass mark.

## Use
- **The ring** draws to the score (`stroke-dasharray`), with a notch on its track at the pass mark (80%).
- **The number** counts up inside the ring. It is `aria-hidden`: the score line under the heading says it.
- **The words** are the built screen's: "You passed." or "Not this time.", then "N of M correct · pass mark 80%".
- **A pass:** a seal stamps beside the heading.
- **A fail:** no seal and no red, on the same calm ground. The missed questions follow (MissedRow).
- **Under it:**
  - AreaStrip;
  - Review answers;
  - Continue on a pass, or Retake assessment on a fail.

  The result is a hub, with no footer.
- Replaces ResultCard.
- The course draws it in its own CSS (`course.css`, `.t-dial`).

## Looks and motion
- The ring draws and the number counts over about 1.2 s (`SF.motion.countUp`).
- The seal stamps once the ring has drawn. All at rest by 3.3 s.
- A later visit shows it drawn; under reduced motion it is at rest at once.
- Rules: `spec/behaviour.md`, RS-01 to RS-09.
