> Copied from the Style guide design system (version 1796488640-3117) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# RecapList

The situations of a chapter with their answers, one row each.

**Not used since v2.13.0 (5 Dec 2026):** the Chapter 7 summary now shows its closing line as phrases with their statements (see StatementCard, "On the summary"). Kept for a later chapter that needs a plain recap.

## Markup
```html
<ol class="sf-recap">
  <li>
    <span class="sf-recap__pic" aria-hidden="true"><img src="…" alt=""></span>
    <span class="sf-recap__text">Your teammate is on leave and asks you to log in as them to approve an urgent order.</span>
    <span class="sf-recap__answer is-n"><!-- x icon --> Not acceptable</span>
  </li>
</ol>
```

## Rules
- Each row: white (`sf-bg-surface`), radius `sf-radius-lg`, `sf-shadow-sm`, 8px padding, 8px between rows.
- Picture 84 × 64px (64 × 56px on a phone), radius `sf-radius-md`: the same picture as the statement's screen, cropped to its subject. With no picture, the statement's icon on `sf-bg-soft`.
- Words: the statement exactly as on its screen, 15px / 1.35.
- Answer: 13px, weight 800, with a 16px round mark. `is-a` = "Acceptable", tick, `sf-feedback-correct-fg` on `-bg`. `is-n` = "Not acceptable", cross, `sf-feedback-incorrect-fg` on `-bg`. The words carry the meaning, the colour only supports it.
- It shows the expected answers, never the learner's own votes and never a count: the vote is not scored.
- It arrives when the Narrator has finished the closing line (`is-arriving`, the `sf-fade-in` move; no animation with reduced motion). On a return visit it is there from the start.

Behaviour: `spec/behaviour.md`, VT-08.
