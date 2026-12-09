> Copied from the Style guide design system (version 1796833684-47be) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# WatchList

What to watch for in the next chapter, as the Narrator says it: a short heading, a row of numbered cards face down, then the points of the line. Chapter 4's trust screen (C4-05), before Chapter 5's clue hunt.

## Use
- A white card in the scene's left column, under the LessonCard kept from the line before: an eyebrow with the eye icon ("Watch"), the cards, then the points.
- **Cards:** one per moment the next chapter holds (six for Chapter 5), numbered 1 to 6, face down: no clue is shown or named. They are 40 × 52px, radius 8px, `sf-ink-900` deepening from `sf-ink-500`, with a 2px `sf-ink-200` edge and the number in `sf-ink-200` (16px / 800), each turned a little.
- **Points:** words of the line, each with an icon in `sf-fg-accent` (list-checks, circle-help), 16px / 700. Each arrives when it is spoken, its room opening first, so nothing below it jumps.
- While it arrives the LessonCard above becomes compact (its padding eases, its words a step smaller) and the ApprovalSlip above that fades where it was.
- On a small picture (under 376px high: a window 768–1023px wide held wide, from 560px high, v2.23.1): padding `sf-space-3` `sf-space-4`, gaps `sf-space-2`, the cards 30 × 40px with the number 14px / 800, the points 14px.
- In the dark register the cards stay deep ink with a pale edge, so the numbers stay readable.
- Like everything over the picture it is `aria-hidden`; screen readers hear it after the line ("On screen: 6 moments to watch, numbered." and each point).
- The course draws it in its own CSS (`course.css`, `.t-watch`). There is no class for it in the bundle. "Watch" and the numbers are DxT's, not yet reviewed by Suntory.

## Motion
- The card fades in (`sf-dur-base`, after `sf-dur-fast`); the cards drop in one after another from 0.5 s, 90 ms apart (`sf-dur-arrive`); each point rises in on its words. All within 5 s; under reduced motion all are there at once.
- Rules: the course's `spec/behaviour.md`, ME-08 and ME-12.
