> Copied from the Style guide design system (version 1796984289-d61a) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# DutySplit

How the controls changed: one process across the screen. Setting up a supplier, processing its invoice and releasing the payment. Before, the same face sits at all three steps: Erica's, from her badge. At the phrase, three different people take the steps, and each hand-over between them becomes a check. A warm light rises: the story ends on improvement, not punishment. Chapter 8, line C8-10.

## Use
- **The steps:** three white cards in a row (`sf-radius-xl`, `sf-shadow-md`). Each holds:
  - a duty icon in a soft disc (`store`, `receipt-text`, `credit-card`)
  - the duty, spoken word for word ("Setting up suppliers", "Processing invoices", "Releasing payments")
  - under a hairline, **who does it**: a round face and a name
- **Between the steps:** an arrow (`arrow-right`) in a white disc.
- **Before:** Erica's face and name at every step.
- **After:** a person icon on a colour disc and a team name at each step (DxT drafts: Procurement, Accounts payable, Treasury). Each arrow becomes a green `shield-check` disc with the word "Check" (DxT draft).
- **Accessibility:** each step reads its duty and who does it then: Erica before the split, the new person after (the name not shown is hidden from screen readers). The list has no name of its own, which would contradict the steps before the split. The faces, arrows and checks are hidden from screen readers.
- **Tablet and phone:** the steps stack as rows, the duty on the left and who does it on the right. The arrows turn downwards.
- **No red and no warning icons.**
- The course draws it in its own CSS (`course.css`, `.t-split`, `.t-flow`). The bundle's `sf-duties` classes from the earlier design stay in the bundle, unused by the course, until the next CSS release.

## Looks and motion (board "Chapter 8", approved 6 Dec 2026)
- **As each duty is named:** its card gets a yellow ring (`sf-signal`, 3 px).
- **At "are now done by different people":**
  - The people change one step after another, 0.6 s apart. Erica's face shrinks and fades as the new one pops in (0.7 s, `sf-ease-pop`).
  - Each card's ring fades as its own person changes, so the third ring is seen.
  - From 1.6 s the arrows fade, and the checks pop in, 0.3 s apart.
  - A warm light rises behind the cards (`sf-dur-light`).
- Everything ends within 5 s of the phrase.
- **When nothing moves:** under reduced motion, in the fast mode and on a later visit, it shows the end state.
- Rules: `spec/behaviour.md`, SU-08.
