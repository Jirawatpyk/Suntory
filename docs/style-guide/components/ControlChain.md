> Copied from the Style guide design system (version 1797001100-e97d) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ControlChain

Chapter 3's bridge (c3-bridge): the line C3-01 as a drawing that builds while it is spoken, with the line's own words in a column beside it. It carries Chapter 2's triangle into Chapter 3: the Opportunity side, "the side we control", straightens into a line of checkpoints.

## Use
- **The drawing** (an SVG, hidden from screen readers; one visually hidden sentence describes it), in three acts, each at its phrase of the line:
  1. **The line.** The triangle as Chapter 2 leaves it (FraudTriangle's look: navy sides in `sf-bg-inverse`, the pale fill `sf-bg-soft`, the word "Fraud", the numbered sides, corner dots; Opportunity in `sf-fg-accent` with its "2 Opportunity" label). At "But controls only work" the Opportunity side straightens into five checkpoints (white discs, `sf-signal-edge` ring). A request (an envelope) travels the line and each checkpoint ticks (`sf-signal` disc, ink tick) as it passes, except the middle one, which is empty (a dashed `sf-border-control` ring) and flashes `sf-incorrect-fg` as the request slips past.
  2. **The duties.** Each of the four duties arrives in the column as it is spoken, and its icon takes a checkpoint (the person icon gives way to it). "Where an independent check is required, make sure it happens." fills the empty one in `sf-signal`.
  3. **The reviewer's checks.** At "If you review or approve a request" the drawing turns to a request sheet whose three rows tick with the three checks; at "Let's see how you handle a busy morning" a laptop with three emails and a "3" badge. The line stays faded under the sheet and the laptop; at the laptop the checkpoints it would half cover step away (`sf-dur-base`), leaving the line and its two ends.
- **The column** (all real text, in reading order): the lesson (`sf-lesson__text`), the four duties as white tiles with their icon (two columns), the independent check as a wide `sf-bg-highlight-soft` tile, the heading "If you review or approve a request" (13px 800 uppercase, `sf-fg-accent`) with its three checks (a box that fills `sf-signal` as each is said), and the ink pill "Three requests are waiting" (`sf-bg-inverse`).
- **Duties retire to chips** when the reviewer's checks come: their icons stay as a row of small chips (the words stay readable for screen readers, visually hidden), so the three checks hold the column (at most a few things live at once).
- Icons: stamp (follow the approval process), file-text (keep records accurate), lock (protect your access), handshake (disclose conflicts of interest), eye (the independent check); info, search and circle-help for the three checks; user on an empty checkpoint; mail for the request.
- **The consumer provides:** the line, its phrases (`path`, the lesson, the four duties, the independent check, the review label and items, the inbox's phrase and heading), each phrase being words of the line, and their icons.
- **Desktop:** the drawing left, the column 440px right; the subtitle bar centred under the drawing. **Tablet:** the drawing as a band (720:400), the words under it. **Phone:** a 720:430 band, one column of duties; the triangle's side names give way to their numbers, as on Chapter 2's phone triangle.
- The course draws it in its own CSS (`course.css`, `.t-chain`, `.t-ch__*`). There is no class for it in the bundle.

## Motion (board "Chapter 3 redesign", approved 6 Dec 2026)
- From "But controls only work": 0–0.9 s the side straightens (`sf-dur-story`), 0.7–1.6 s the checkpoints pop in, 1.0–4.4 s the request travels and the ticks land in turn; the empty checkpoint flashes at 2.5 s. Then still.
- Each later part pops in at its phrase (`sf-dur-word`, `sf-ease-pop`); the column's words rise (`sf-dur-arrive`). Every cue ends within 5 s of its phrase.
- Replay plays the line again and the parts come back with their words. Under reduced motion each part still comes with its words, without moving; on a later visit the end state is there at once.
- Rules: the course's `spec/behaviour.md`, DK-02 to DK-04.
