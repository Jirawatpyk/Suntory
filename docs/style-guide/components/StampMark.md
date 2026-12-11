> Copied from the Style guide design system (version 1796989306-6177) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# StampMark

What a decision leaves on the email in Chapter 3's DeskInbox: a stamp with the result, and the email's deciding words marked, so the learner sees the tell before hearing whether the call was right.

## Use
- **The stamp** (`.t-stamp`, under the email, right-aligned, tilted −7°): the storyboard's result in two lines, "YOU PAUSED / GOOD CALL" or "YOU APPROVED / LET'S LOOK AT THAT AGAIN" (uppercase, 900, 22px and 13px), a 3px border and a 1.5px outline in its colour, on its tint: right `sf-correct-fg` on `sf-correct-bg`, wrong `sf-incorrect-fg` on `sf-incorrect-bg`. Amber, never red. Screen readers hear "You paused · Good call". It takes focus after the decision (`tabindex="-1"`), with the focus ring 6px out.
- **The marker** (`.t-mk`): each deciding phrase (`marks`, words of the email or of its forwarding note) gets a `sf-signal` stroke under each word in turn, its words at 700. The phrases are marked only once the request is decided.
- The list row keeps the result as a Badge too ("You paused · Good call").
- In a short desktop window the stamp is smaller (17px and 11px).

## Motion
- Pressed: the stamp lands (`scale` 2.1 → 1 over 0.52 s), the email gives a small thud (3px), the marker sweeps word by word from 0.35 s (0.26 s each, 70 ms apart), then the NotePad comes after the beat (1.3 s). Pause holds the beat.
- Under reduced motion every part is there at once (the beat stays).
- Rules: the course's `spec/behaviour.md`, DK-07.
