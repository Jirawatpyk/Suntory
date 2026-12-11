> Copied from the Style guide design system (version 1796989306-6177) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# WatchList

What to watch for in the next chapter, as the Narrator says it: a short heading, the next chapter's moments as dots joined by a line with their count, then the points of the line. Chapter 4's trust screen (C4-05), before Chapter 5's clue hunt.

## Use
- A white card in the scene's left column, under the LessonCard kept from the line before: an eyebrow with the eye icon ("Watch"), the moments, then the points.
- **Moments** (v2.28.0, in place of numbered cards face down, which learners took for buttons to press): one small dot per moment the next chapter holds (six for Chapter 5), 10px, `sf-border-control` (3:1 or more on the card), joined by a 2px line in `sf-border-control` at 55%, then their count in words, "6 moments in Chapter 5" (15px / 700, `sf-fg-default`). No clue is shown or named; nothing in it is a control. The dots answer Chapter 5's reflection, where the six moments are joined by a line. The count is one piece: where the card is narrow it goes under the dots whole, never a word alone.
- **Points:** words of the line, each with an icon in `sf-fg-accent` (list-checks, circle-help), 16px / 700. Each arrives when it is spoken, its room opening first, so nothing below it jumps.
- While it arrives the LessonCard above becomes compact (its padding eases, its words a step smaller) and the ApprovalSlip above that fades where it was.
- On a small picture (under 376px high: a window 768–1023px wide held wide, from 560px high, v2.23.1): padding `sf-space-3` `sf-space-4`, gaps `sf-space-2`, the dots 8px, 11px apart, the count and the points 14px.
- In both registers the dots keep 3:1 or more on the card and the count 4.5:1.
- Like everything over the picture it is `aria-hidden`; screen readers hear it after the line ("On screen: 6 moments in Chapter 5." and each point).
- The course draws it in its own CSS (`course.css`, `.t-watch`). There is no class for it in the bundle. "Watch" and "6 moments in Chapter 5" are DxT's, not yet reviewed by Suntory.

## Motion
- The card fades in (`sf-dur-base`, after `sf-dur-fast`); from 0.5 s the line draws left to right and each dot pops as the line reaches it, 110 ms apart; then the count fades in; nothing moves after. Each point rises in on its words. All within 5 s; under reduced motion all are there at once.
- Rules: the course's `spec/behaviour.md`, ME-08 and ME-12.
