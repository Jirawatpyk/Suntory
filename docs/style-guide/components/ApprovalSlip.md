> Copied from the Style guide design system (version 1797003646-7cbb) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ApprovalSlip

A small approval form on a story scene: one row already approved and signed by someone you trust, one row for your own checks, not yet checked. Chapter 4's trust screen (C4-04).

## Use
- A white slip, turned a little (−2°), at the top of the scene's left column: three grey lines for the form's text, then its rows.
- Each row is a box, its words and, at the right, a signature with the signer's name under it, or its state in words ("Not yet checked"). The words of the rows are words of the line: "Earlier approval" (Erica) and "Your own checks".
- The rows follow the line: at "Trust is a good thing" the slip arrives, the first row ticks (the box `sf-correct-fg` with a check) and the initials draw in (`sf-fg-accent`); at "your own checks" "Not yet checked" fades in on its row, a label like the signer's name (12px italic / 700, `sf-fg-muted`, 4.5:1 or more; v2.28.1).
- The empty box is printed on the paper: a 2px dashed `sf-fg-muted` border, never lit (v2.28.0: a solid empty box read as a checkbox to tick, and its yellow ring as Next's, so learners looked for something to press). Nothing on the slip is a control; `sf-signal` is kept for Next (PlayerBar).
- The slip is drawn, not a form: it is `aria-hidden`, and its rows are read after the line ("On screen: Earlier approval: Erica, approved.", "On screen: Your own checks: Not yet checked."). "Not yet checked" is DxT's, not yet reviewed by Suntory.
- At the next line (C4-05) it fades where it was while its room closes, so the LessonCard under it moves up; it is not taken away in one frame.
- The course draws it in its own CSS (`course.css`, `.t-slip`). There is no class for it in the bundle.

## Looks and motion
- Slip: `sf-bg-surface`, `sf-radius-xl`, a 1px `sf-border-subtle` edge and a deep soft shadow (`sf-bg-inverse` at 32%, 24px down, 60px blur), as paper lying over the picture; rows 16px / 700, at least 40px high; boxes 26px, radius 7px, a 2px `sf-border-control` border.
- It rises in turning (`sf-dur-story`); the tick pops at 0.35 s (`sf-dur-base`, `sf-ease-pop`); the initials draw from 0.55 to 1.65 s; "Not yet checked" fades in (`sf-dur-base`) on its words. Pause holds each half way; under reduced motion each is shown done.
- On a small picture (under 376px high: a window 768–1023px wide held wide, from 560px high, v2.23.1): padding `sf-space-3` `sf-space-4`, gaps `sf-space-2`, rows 14px / 700 at least 30px high, the signature 72px wide and "Not yet checked" under its row's words, so they keep one line (v2.28.1), in a column 44% of the scene wide (MeetScene), so it still lies on the picture at its longest words.
- Rules: the course's `spec/behaviour.md`, ME-06 and ME-08.
