> Copied from the Style guide design system (version 1797001100-e97d) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# PlayerBar

The 76px bottom bar on every story screen: media controls on the left, what to do next in the middle, Back/Next on the right.

## Use
- Left: Replay, Pause/Play, Mute, Subtitles toggle (see IconButton for the three states of Pause/Play).
- Status (`sf-footer__status`): right-aligned, directly left of Back/Next, in the same place on story screens and page screens (inbox, question), so the instruction is always read next to the button it explains. One short instruction or status. Required whenever Next is unavailable; link it with `aria-describedby` from Next. In the dark register it may carry a narrator line: speaker in `<b>`.
- Right: optional Hint (clue hunt), Back (secondary), Next (primary).
- Next stays `aria-disabled="true"` until the screen's task is done (audio finished on a story screen, answer checked on a question), the first time only: a screen the learner has completed can always be passed.
- **Next lit** (v2.28.0; before, from v2.24.0, it glowed once and faded): on a first visit, once Next is the way on, Start's ring (3px `sf-signal` with a 35% halo, 5px outside the button, so the focus ring is untouched) blinks in with two pulses, 2 × `sf-dur-light` (2.8s), ending at full strength, and then stays, still, until the learner goes on. Learners who had heard the narration still looked for something else to press on a screen with things that looked pressable; the still ring says where to go on, without a sound and without moving.
  - When: the narration has ended or the screen's task is done (the moment screen readers hear "You can continue."); after Check answer (quietly); and on a screen open from the start (a chapter opening, the assessment's) once its own motion is still (3.2s and 3s).
  - Not on a later visit; never on a locked Next or on the button lent to the screen's own action ("Check answer"). Under reduced motion the ring is there at once and does not blink. In forced colours it is not drawn (Next turning available says it).
  - The blink is the bar's own motion, so Pause does not hold it; the ring goes when Next is pressed or the screen changes.
- When Next has opened on a first visit the status says so: "Select Next to continue." (after Check answer it is the question's own; an opening keeps "Select Next to begin."; a later visit says nothing). On a phone these words are not drawn (v2.28.2): their own line would hold the bar a row taller for the rest of the screen, where screens are laid out for the status line going; the lit Next says it there, and screen readers still hear the words as Next's description.
- The primary button may be lent to the screen for its own action ("Check answer"); see AnswerOption.
- Gutter: 28px on story screens; add `sf-footer--page` (40px) on course home and assessment.

Keyboard order follows the visual order. The bar stays on the window, except in a very short window (430px high or less), where it scrolls with the page. On mobile the bar has two rows down to 320px: the status text on its own centred line, then the five buttons and Next in one row (targets 44px; 40px under 340px wide; under 360px the gutters, the gaps and Next's padding narrow so Next keeps its word and its row, v2.5.13), and the Subtitles and Back labels (wrapped in `sf-toggle__label` / `sf-btn__label`) become icon-only but stay readable to screen readers.

## One instruction per screen
The footer status is the one place that says what to do next ("Answer all 3 requests to continue.", "Choose an answer.", "Select Next to begin.", "Select Next to continue."). Don't repeat the same instruction in the content: an empty area may say what will appear there ("Your feedback will appear here after each decision."), not what to do.
