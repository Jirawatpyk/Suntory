> Copied from the Style guide design system (version 1796705097-1c14) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ApprovalClick

Chapter 3's key point (c3-key): "An approval means you've done your checks. It's never a routine click." The line, the learner's own three results, and an approval card where the click only comes after the checks.

## Use
- **The words** (a white panel, `sf-radius-xl`, `sf-shadow-lg`): the line as the heading, word by word, with "checks" underlined in yellow (Mark); under it the inbox's title as an eyebrow and the learner's three results: each request's avatar and subject with its result as a small stamp (`sf-correct-fg` or `sf-incorrect-fg`, 2px border, tilted −2°). A request not decided shows no stamp.
- **The approval card** (decorative, hidden from screen readers): a tilted sheet of paper (−2.5°), so it is not taken for a button: grey lines, the three checks (C3-01's words: Understand its purpose, Examine the supporting information, Resolve anything unclear) with boxes, and an Approve bar (`sf-bg-soft`, `sf-fg-muted`). A pointer (mouse-pointer-2, white fill) glides towards Approve; at "It's never a routine click" it stops, the three boxes tick one after another, Approve turns on (`sf-correct-bg`, `sf-correct-fg`, its tick last), and only then the pointer clicks.
- **Erica:** at "Now, meet someone everyone trusted" the card goes and Erica rises in its place in a soft `sf-signal` light.
- **The room:** the same desk as DeskInbox, at rest and darkened (`sf-bg-inverse` at 55%), so the chapter ends where the morning happened.
- **Subtitle:** its own row at the foot, centred under both columns, so it never covers the words or the results.
- **Tablet held upright:** the words left, the card and then Erica right, Erica at full height, cut at the footer. **Phone:** Erica in a band above the words. In short desktop windows the heading steps down (to 28px at 1280 × 620).
- The course draws it in its own CSS (`course.css`, `.t-rt`). There is no class for it in the bundle.

## Motion
- The panel and the card rise; the results follow 0.2 s apart. The pointer glides over 1.9 s. At its phrase the checks tick 0.33 s apart, Approve's tick at 1.15 s, the click at 1.5 s. Erica rises over `sf-dur-rise` as the card fades (`sf-dur-story`). Every cue ends within 5 s of its phrase.
- Under reduced motion each step still comes at its phrase, without moving; on a later visit the end state is there at once. The result stamps are 12px bold, the Style guide’s smallest.
- Rules: the course's `spec/behaviour.md`, DK-12 and DK-13.
