> Copied from the Style guide design system (version 1796573903-7334) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# NotePad

The feedback note in Chapter 3's DeskInbox, with its StepTrack: the spoken verdict, the line, Pause → Check → Ask lit as they are said, and the principles last. It replaces StepPrompt and the FeedbackPanel's guide variant in Chapter 3.

## Use
- A white note (`sf-bg-surface`, `sf-radius-lg`, `sf-shadow-sm`) on the note column's soft ground (`sf-bg-soft`), pinned with a strip of yellow tape (`sf-signal` at 75%, tilted).
- **Verdict:** the spoken prefix ("Good call." with check in a `sf-correct-fg` disc, or "Let's look at that again." with rotate-ccw in `sf-incorrect-fg`), 19px 800 in the same colour.
- **The line:** the feedback line word for word (or its reason, where the rest is the steps), 15px / 1.5.
- **StepTrack** (`<ol class="t-steps" aria-label="What to do">`): three steps on a rail, each a 32px disc with its icon (hand, search, message-circle), the word (Pause, Check, Ask) and the request's own words for it. A step lights (`sf-signal` disc, its words appear) when the Narrator says it; steps the line does not say (request A's, on-screen only) light in turn through the line and are read out after it.
- **Principles** last: after the last step is lit and from 80% of the line: "Principles:" then each as a flat tag (`sf-bg-soft`, 12.5px 700), stuck on in turn.
- Before a decision the same rail shows the three icons, quiet, under the hint line: the frame the feedback will use.
- The note is read out through the course's one live region (verdict, line, unspoken steps, principles). Where the window is short (1280 × 620, larger text) the note scrolls inside itself; it is then a focusable region named "Feedback".
- The course draws it in its own CSS (`course.css`, `.t-pad`, `.t-steps`). There is no class for it in the bundle.

## Motion
- The note slides in from the right with a 2° turn (`sf-dur-arrive`, from 0.25 s); each step's disc pops and its words slide in as it lights; the principles stick on 0.16 s apart. Under reduced motion every part is there as it lights.
- Rules: the course's `spec/behaviour.md`, DK-08.
