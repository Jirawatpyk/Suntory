> Copied from the Style guide design system (version 1796573903-7334) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# DeskInbox

Chapter 3's one interactive moment (c3-inbox): "Approve, or Pause and check?" for three requests, at your own desk. The inbox is a window that grows out of the laptop's screen, over the desk in three depths.

## Use
- **The room:** the desk picture (P1) in three depths (far: wall and floor; mid: partition, desk and drawers; near: laptop, mug, plant, notebook), behind the window, darkened by a veil (`sf-bg-inverse` at 30–52%).
- **First visit:** three notifications pop out of the laptop's screen (white, `sf-radius-md`, the sender's first part and the time; they sit on the near depth, in the picture's own pixels, so they move with the laptop). At "For each one" the room pushes towards the laptop and darkens, and the window grows out of the screen; the requests rise in turn. A later visit opens with the window in place.
- **The window:** `sf-bg-surface`, `sf-radius-xl`, at most 1180px wide.
  - **Bar:** three dots, the title ("Your inbox", with mail), the count badge ("3 of 3 waiting"), the morning as a line (09:00 to 12:00, a point at each request's time; the passed part `sf-fg-accent`, the open request's point `sf-signal` with an ink ring, a wrong call a `sf-incorrect-fg` diamond), and a clock pill showing the open request's time; opening the next request rolls its digits. The line and the clock are decoration, hidden from screen readers.
  - **Body:** MailList (270px), MailPane (the open email), and the NotePad (400px) where the feedback comes; from 1024 to 1180px wide the list is 220px and the note 310px, so the email keeps room for its two buttons.
- **Before a decision** the note shows where the feedback will come ("Your feedback will appear here after each decision.", with square-pen) and the three step icons, quiet (Pause: hand, Check: search, Ask: message-circle).
- **A decision:** StampMark, then after a beat of 1.3 s the NotePad. The note holds the spoken words, so no subtitle bar plays with it.
- **Request B** shows its attachment: a 72 × 52 thumbnail of the letter (56 × 40 under 400px) with paperclip and "attached letter" (the email's own words).
- **Nothing jumps:** a decision, the note's arrival and opening a request ease the room of each box that changes height, so on a tablet and a phone the note under the email moves with it; the stamp and the arriving buttons are never cut while the email eases; the page moves to what arrived once the rooms have their height.
- **Subtitle:** on a desktop over the note's foot (the empty note keeps its hint high, so the subtitle never covers it), never over the email; on a tablet in the room above the window; on a phone after the window, docked above the footer while its line plays.
- **Tablet and phone:** the requests become three tabs (avatar and time; a small result mark at a decided tab's corner), the note goes under the email. On a phone the window starts near the top so the email and its two buttons are in view from 360 × 640; under 400px the count leaves the bar (it is in the footer's status).
- Decisions, order and saving: MailList and MailPane's rules (IB-01 to IB-10).
- The course draws it in its own CSS (`course.css`, `.t-desk`, `.t-win`). There is no class for it in the bundle.

## Motion (board "Chapter 3 redesign", approved 6 Dec 2026)
- The depths settle over `sf-dur-drift` + `sf-dur-slow`; the notifications pop 0.26 s apart from 0.5 s (`sf-dur-word`, `sf-ease-pop`); the dolly takes `sf-dur-story` + 0.25 s (the room 0.3 s longer), `sf-ease-in-out`. All of it is held by Pause.
- Under reduced motion, in the fast mode and on a later visit, the window is there at once.
- Rules: the course's `spec/behaviour.md`, DK-05, DK-06, DK-11 and IB-01 to IB-10.
