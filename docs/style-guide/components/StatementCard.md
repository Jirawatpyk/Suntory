> Copied from the Style guide design system (version 1796362706-a81d) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# StatementCard

A white card that carries one statement: an icon, a label, optional progress steps, then the words. Used by the Chapter 7 vote (T11) and the chapter summary.

## Markup
```html
<section class="sf-statement">
  <div class="sf-statement__top">
    <span class="sf-statement__icon" aria-hidden="true"><!-- Lucide icon --></span>
    <span class="sf-eyebrow" aria-hidden="true">Statement 1 of 5</span>
    <div class="sf-steps sf-steps--sm" aria-hidden="true"><span class="is-current"></span><span></span><span></span><span></span><span></span></div>
  </div>
  <h1 class="sf-statement__text">…</h1>
</section>
```

## Rules
- Surface `sf-bg-surface` with `sf-shadow-lg`, radius `sf-radius-xl`. It sits on a soft panel (`sf-bg-soft`), never on a picture.
- Icon tile 52px (40px on a phone) in `sf-bg-soft`, one Lucide icon that names the situation: `log-in`, `credit-card`, `printer`, `gift`, `receipt-text`; `list-checks` on the summary.
- Label: `sf-eyebrow` in `sf-fg-accent`.
- Steps: the ProgressBar's `sf-steps` in its small size (`sf-steps--sm`, 26 × 6px; 14px wide on a phone), pushed to the right. Done = `is-done`, current = `is-current`.
- Words: `sf-statement__text` = the `sf-title` size (26px / 1.3 / 800); 22px in a short window; 18px on a phone. A second paragraph uses `sf-statement__rest` (= `sf-lead`, 17px / 1.5).
- The icon, the label and the steps are decoration (`aria-hidden`). The heading carries "Statement 1 of 5: " as hidden words for screen readers.

## A strip while the question waits (v2.5.5)
`sf-statement--strip` with a `sf-statement__lead` (an `sf-eyebrow`, first in the card): only the lead shows, in `sf-fg-accent`, on one slim row; the icon row and the words stay in the card, visually hidden, so the heading is still there for screen readers and for focus. Take the class off when the question has been asked; the full card fades in (`sf-fade-in`). Used by the Chapter 1 choice ("Meet four colleagues" while the four are introduced, board "Chapter 1", 2 Dec 2026).

## On the summary
The label is the screen's `<h1>` ("Chapter 7 in short"); the closing line follows with its first sentence as `sf-statement__text` and the rest as `sf-statement__rest`: same words, same order as the voice-over.

Behaviour: `spec/behaviour.md`, section T11 (VT-01 to VT-10).
