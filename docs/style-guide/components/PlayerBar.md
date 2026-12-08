> Copied from the Style guide design system (version 1796735442-7757) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# PlayerBar

The 76px bottom bar on every story screen: media controls on the left, what to do next in the middle, Back/Next on the right.

## Use
- Left: Replay, Pause/Play, Mute, Subtitles toggle (see IconButton for the three states of Pause/Play).
- Status (`sf-footer__status`): right-aligned, directly left of Back/Next, in the same place on story screens and page screens (inbox, question), so the instruction is always read next to the button it explains. One short instruction or status. Required whenever Next is unavailable; link it with `aria-describedby` from Next. In the dark register it may carry a narrator line: speaker in `<b>`.
- Right: optional Hint (clue hunt), Back (secondary), Next (primary).
- Next stays `aria-disabled="true"` until the screen's task is done (audio finished on a story screen, answer checked on a question), the first time only: a screen the learner has completed can always be passed.
- When Next opens for the first time on a screen (its narration has ended, or its task is done: the moment screen readers hear "You can continue."), it glows once: Start's ring (3px `sf-signal` with a 35% halo, 5px outside the button, so the focus ring is untouched) pulses twice and fades away, 2 × `sf-dur-light` (2.8s). It is not kept: it would be on every screen. Not on a later visit, not where Next is open from the start, not after Check answer, not with reduced motion. It is the bar's own motion, so Pause does not hold it; it goes when Next is pressed or the screen changes (v2.24.0).
- The primary button may be lent to the screen for its own action ("Check answer"); see AnswerOption.
- Gutter: 28px on story screens; add `sf-footer--page` (40px) on course home and assessment.

Keyboard order follows the visual order. The bar stays on the window, except in a very short window (430px high or less), where it scrolls with the page. On mobile the bar has two rows down to 320px: the status text on its own centred line, then the five buttons and Next in one row (targets 44px; 40px under 340px wide; under 360px the gutters, the gaps and Next's padding narrow so Next keeps its word and its row, v2.5.13), and the Subtitles and Back labels (wrapped in `sf-toggle__label` / `sf-btn__label`) become icon-only but stay readable to screen readers.

## One instruction per screen
The footer status is the one place that says what to do next ("Answer all 3 requests to continue.", "Choose an answer.", "Select Next to begin."). Don't repeat the same instruction in the content: an empty area may say what will appear there ("Your feedback will appear here after each decision."), not what to do.
