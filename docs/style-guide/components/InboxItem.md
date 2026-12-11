> Copied from the Style guide design system (version 1796980928-93c6) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# InboxItem

> **12 Nov:** the Chapter 3 inbox no longer uses this card. It is a mail client now: see DeskInbox, MailList and MailPane. InboxItem remains for the clue-hunt emails in Chapter 5 (the section "In the clue hunt" below); the Chapter 3 sections are kept as history.

An email card for the Chapter 3 "Approve or Pause?" game: sender, time, subject, short body, two decisions.

## Use
- Three cards in an `sf-inbox` list, taken in order with one open at a time: the open request shows its text and the two decisions; the others show sender, time and subject only (three open emails do not fit a 720px-high window). The next request opens when the Narrator has finished the feedback. Email text is on-screen only (not voiced).
- Decisions: **Approve** and **Pause and check**, both secondary (equal weight). Pause is the expected answer to every request, so a stronger style would give it away. On mobile they stack full width.
- After a decision: card gets `data-state="correct|incorrect"` (border colour) and a badge with the result ("You paused · Good call", "You approved · Let’s look at that again"); the Narrator plays the feedback. A decision cannot be changed.
- An answered card is compact: the badge under the subject, and an information icon button at the right edge, centred (the same place as the clue hotspot below). The button shows that request's feedback again and plays its line; its name is "Feedback: " + the subject, with `aria-expanded`.
- Senders are invented names and roles. Never use a real Suntory employee name.

Each card is an `<article>` with its subject as an `<h2>` (the screen's `<h1>` is "Your inbox"). After a decision, replace the two buttons with the result badge and move focus to the card's result (`tabindex="-1"` on it), so keyboard users don't lose their place; when the next request opens, focus moves to its first button. While the Narrator is speaking for the first time the two buttons are not on the screen (see the last section).

## In the clue hunt (Chapter 5)
- Erica's inbox is part of the clue hunt. An email that holds a clue gets `sf-inbox-item--clue` and a Hotspot button at its right edge; there are no Approve/Pause buttons.
- Time stays top right, on the sender line (as in any inbox); the hotspot is centred on the card's right edge, 24px clear of the time (12px on mobile, where the time may wrap under the sender).
- The hotspot behaves exactly as on a scene (same states, same ClueCard, counts in the same ClueCounter). Its `aria-label` names the email.
- Email text is on-screen only. Each email clue points to one of the six warning signs (here: "Same supplier again" and "Supplier bank details change").

## Before the first decision
- The feedback column shows one quiet line: "Your feedback will appear here after each decision." The instruction itself is in the footer status only: "Answer all 3 requests to continue." (it stays the same while requests are waiting; the "2 of 3 waiting" badge beside the heading does the counting).
- No shadow on the open card: the border colour and the open text mark it.
- Phone: when the next request opens it is scrolled into view under the header.

## While the Narrator gives the instruction (12 Nov)
The Approve and Pause and check buttons of the open request are not on the screen (`hidden`) until the Narrator has finished; then they arrive with the `sf-fade-in` move (`is-arriving`; none with reduced motion). A button that cannot be pressed reads as a broken screen. Same rule as the votes in T11 (IB-01, VT-01).
