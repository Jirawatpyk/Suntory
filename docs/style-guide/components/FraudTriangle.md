> Copied from the Style guide design system (version 1796475881-fc5d) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# FraudTriangle

Chapter 2: the fraud triangle (Cressey, 1953) as a drawing that builds with the Narrator. It is not a control: the question is answered with PictureOptions beside it.

## States
1. **Start**: only the pale track (`sf-triangle__track`). Every side and its name have `is-waiting`.
2. **Build** (C2-02 to C2-04): one side draws in per line, in the order left side, base, right side (Pressure, Opportunity, Rationalisation), and its numbered name appears. The draw is a stroke animation (`stroke-dashoffset`, `sf-dur-story`, `sf-ease-in-out`): the one allowed exception to "opacity and transform only", because it moves no layout.
3. **All three** (C2-05): `is-full` on the root fades in the white fill and the word inside ("Fraud").
4. **One side away** (C2-05, from "Take one side away"): `is-removed` on that side fades it out and fades in the dotted line under it (`sf-triangle__dots`); its name is dimmed, its number keeps its colour. `is-full` comes off and `is-weak` goes on, so the fill goes and the word stays in grey (`sf-fg-muted`): fraud is harder, not impossible. When the line ends everything comes back. The side taken away is Pressure, never Opportunity (the answer).
5. **Answered**: `data-state="correct"` on the Opportunity side, `data-state="incorrect"` on a different side the learner chose. The colours match the marked PictureOptions.
6. **Payoff** (C2-09, from "we can design our processes"): `is-paid` on the Opportunity side fades it out and shows its dotted line in the correct colour; `is-weak` on the root. A wrong choice's side loses its `data-state` (drawn plain again), so the dotted side is the one that stands out; its name and number keep the cross.

## Markup
`<div class="sf-triangle" aria-hidden="true">` holding an `<svg viewBox="0 0 560 380">` (fill, track, three `sf-triangle__side` paths, a `sf-triangle__dots` path right after the side that can be taken away and after the answer's side), `<span class="sf-triangle__word">`, and three `sf-triangle__pin--pressure | --opportunity | --rationalisation` (the side's number in a small disc on the side itself), and three `sf-triangle__label--…` wrappers, each with a `sf-triangle__name` (number + name).

## Notes
- Hidden from screen readers: the ideas, the question and the answers carry every word.
- Sides are 16 px thick (20 px in the small phone drawing). Max 470 px wide; 360 px in a window under 720 px high.
- Which side is which never rests on colour. From 1220 px the names sit beside their sides. Below that the names are a legend (a row under the drawing in two columns, a list beside it in one column), so each side carries its number in a pin; after the answer the pin holds the Mark.
- One column (under 1000 px, and a taller window up to 1023 px): a drawing of a fixed size (260 × 176; 160 × 109 on a phone from 390 px; 128 × 87 on a narrower phone and in a very short window; 104 × 71 under 340 px) with the legend beside it; on an upright tablet at least 900px high the course draws it larger, 340 × 231 (course CSS). It never changes place or size from the first line to the feedback. The numbers on the sides are 12 px from 340 px (v2.5.7, board "Chapter 2").
- Reduced motion: every change is immediate.
- Around it in the course (Chapter 2, not part of this component): a wrong answer's one-line why-not under the feedback body (a second `sf-feedback__body`), and the bridge to Chapter 3, a pill on `sf-bg-highlight-soft` with `sf-fg-on-highlight` text (15px bold; 14px in one column) under the drawing, after the feedback in one column (`.t-concept__bridge`).
- Rules: `spec/behaviour.md`, CB-01 to CB-15.
