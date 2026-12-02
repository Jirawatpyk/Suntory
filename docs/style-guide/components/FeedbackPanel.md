> Copied from the Style guide design system (version 1796152223-7780) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# FeedbackPanel

The explanation shown after an answer is checked: verdict, why, and the principle it tests.

## Variants
- `sf-feedback--correct`: "Correct." (assessment) or the Narrator's own verdict where it is spoken ("That's right." in Chapter 2, "Good call." in Chapter 3).
- `sf-feedback--incorrect`: "Not quite." (assessment, Chapter 2) or "Let's look at that again." (Chapter 3). Never "Wrong!" or "Incorrect!".
- `sf-feedback--neutral`: no right or wrong, same feedback for every choice (the Chapter 1 reveal). Info icon, ink-on-water disc. The heading "There's no wrong answer here." is on-screen only; the Narrator's C1-07 and C1-08 carry the explanation in the subtitles.

## Content
1. Verdict with icon. When the verdict is also spoken (Chapters 2 and 3), use the VO line word for word.
2. One to three sentences: why, and what to do instead. Same text for every learner who chose that option. In Chapters 2 and 3 the reason is spoken: copy the VO line exactly. In Chapter 3 the body is the first part of the line (up to "Pause.") and the rest goes into the StepPrompt, so the panel still holds the whole line after the Narrator has finished.
3. Principles, exact wording from the storyboard's principle table:
   - one: `<p class="sf-feedback__principle"><b>Principle:</b> <span>…</span></p>` (the span is the tag)
   - two or three (Chapter 3 requests): `<div class="sf-feedback__principles"><b>Principles:</b><ul><li>…</li>…</ul></div>`, each as a tag.
4. Chapter 3 adds the Pause → Check → Ask prompt (see StepPrompt) under the verdict.

## One layout on every screen (12 Nov)
- Verdict at `sf-h3` (18px / 1.3) with a 26px mark; in a short window (under 720px high) it goes back to 16px with a 22px mark.
- The reason at 15px / 1.55 (16px only in the guide variant: at 16px the vote and the longer questions no longer fit 1280 × 720).
- Each principle as a tag: pill, outline `sf-border-on-inverse`, 13px, words in `sf-fg-on-inverse`.

## Guide variant (`sf-feedback--guide`, 12 Nov)
For feedback that also tells the learner what to do (the Chapter 3 requests). Same ink panel, laid out again:
- Verdict at `sf-h3` (18px) with a 26px mark.
- The reason at `sf-body` (16px / 1.55).
- The StepPrompt as three numbered tiles (`sf-bg-inverse-raised`, a yellow number disc, all three starting at the top): 1 Pause, 2 Check, 3 Ask. On a phone they stack.
- The principles as tags in a row (outline `sf-border-on-inverse`), not a dotted line.
The other screens (assessment, vote) keep the standard panel.

## Use
Ink panel (`sf-bg-inverse`) under the options. Appears with a short fade (`sf-dur-base`), no slide under reduced motion. Where focus goes after the answer is the template's rule (`spec/behaviour.md`: QU-03, IB-02, VT-04).

## Screen readers
The panel itself has no `role`. Its words are read out through the course's one fixed live region (visually hidden, `aria-live="polite"`): verdict, reason, principle, and after a wrong answer "The correct answer is C: …", as separate sentences. A panel that is added to or moved in the page (on a phone it sits under the request it belongs to) is not reliably announced as a live region of its own.

## Place
- Assessment: under the options. On a phone it is below the fold after checking, so scroll it into view above the footer.
- Chapter 3 inbox: inside the MailPane, under the request's heading and result; on a phone the pane sits under its request.
