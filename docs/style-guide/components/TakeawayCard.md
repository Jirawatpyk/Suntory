> Copied from the Style guide design system (version 1796741311-1dd0) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# TakeawayCard

One of the Final Takeaways: a sentence of the narration on a card, with a cue icon from the chapter that taught it, on the dark register.

## Use
- **Five cards, in the narration's own words:** C9-01 to C9-03, split at sentences; the last is the whole of C9-03.
  - Each card arrives as its sentence starts, and stays.
  - The spoken words are on screen in full, so the screen has no subtitle bar.
- **The cue icons**, from where each idea was taught:

  | Icon | Taught in |
  |---|---|
  | triangle | Chapter 2 |
  | list-checks | Chapter 3 |
  | shield-check | the controls |
  | phone | speaking up |
  | mouse-pointer-2 | the approval |

- **The phrase "honest employees"** is underlined in `sf-signal`.
- **The last card** carries Chapter 3's approval card (ApprovalClick: its checks and Approve, decorative).
  - The pointer comes to Approve and stops.
  - At "you've done your checks" the checks tick, then Approve.
- **The picture:** the office at the end of the day. Its key thing, a monitor's approval screen, comes forward and glows once (as on ScenarioCard).
  - On a wide screen it is a panel on the left. From 1024 to 1279 px wide it is narrower (40%), so C9-03 keeps its room beside the approval card.
  - On a phone it is a band on top, and each card is brought into view as it arrives.
- `data-theme="dark"` is on the screen (the dark register).
- Replaces Takeaways.
- The course draws it in its own CSS (`course.css`, `.t-tk`).

## Looks and motion
- Each card slides in on its sentence (`sf-dur-arrive`). Every motion is at rest 4.5 s after its cue, and the footer's Pause holds it all.
- A later visit shows the end at once. Replay plays it again from the first card.
- Under reduced motion each card simply appears.
- Rules: `spec/behaviour.md` (TK-01 to TK-06), LY-13.
