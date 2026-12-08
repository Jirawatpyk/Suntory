> Copied from the Style guide design system (version 1796735442-7757) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# CaseTimeline

Seven years on one line. At its start, the supplier set up with a relative's details. Later come the six moments of Chapter 5, as small pictures. At its end is today, when you raised your concern. Only the two times the sources give are written ("Seven years earlier", "Today"); the rest keep their order, undated. Chapter 8 uses it twice: for what the investigation found, and for whether it could have been prevented.

## Use
- **The line:** a track and a fill (`sf-fg-accent`), dots with a white centre (larger at the start and the end), and the small pictures over their dots. A picture is the scene with Erica in it, framed on what was seen there. The labels sit under the line, in the flow, so the line grows with their words and a reader's own text spacing never runs them together (WCAG 1.4.12). The first point's words sit above the line; in a window up to 800 px high (1280 × 720 among them) they sit under it too, with its gate above (DxT drafts).
- **Findings** (dark register, C8-07):
  - Under the line, the **case file**: Erica's ID badge clipped on a white card, beside the five findings, which are spoken word for word.
  - The findings run down two columns, in the order they are stamped. Each has a `triangle-alert` stamp in the incorrect colour.
  - As a finding is said, the moments it belongs to are ringed in the incorrect colour. Until then, the pictures stay dimmed.
  - A line under the timeline recalls Chapter 5.
- **Prevent** (C8-11 and C8-12): the line again, then the chapter's one question.
  - The answers are **Yes** and **No**, as a **VoteToggle** pair. The chosen answer is marked neutrally, with an accent ring and a "Your answer" badge, because both lead to the same feedback (approved 1 Dec 2026).
  - After a beat, a neutral **FeedbackPanel** comes, and its heading and checks are announced once. It holds the five checks of C8-12 word for word, each with a yellow **gate** tag (DxT drafts: Approval, Delivery, Payment, Handover, Review), and a reflection line. A check not yet spoken waits in the panel's muted colour (`sf-fg-on-inverse-muted`) with its tag outlined (`sf-border-on-inverse`), readable, not faded.
  - Each gate is also pinned on the line where it would have caught the scheme; over a moment's small picture it sits on the picture's top edge, clear of the title.
  - The hint under the question ("Look along the line before you answer") goes once the question is answered.
- **Desktop:** the question, its answers and the subtitle bar in the left column, the feedback beside them, the same height: the page never grows when the feedback comes. **Tablet:** the question and its answers share a row, the feedback under them, and the line on this screen has no small pictures (they were seen with the findings). **Under 1024 px:** the line runs down the page, one row per point (dot, small picture, words, its gates). **Phone:** everything stacks; the page scrolls.
- The course draws it in its own CSS (`course.css`, `.t-case8`, `.t-tl`, `.t-file`, `.t-pq`). There is no class for it in the bundle.

## Looks and motion (board "Chapter 8", approved 6 Dec 2026)
- **Findings:** each finding rises in at its phrase (`sf-dur-arrive`), with its stamp popping in (`sf-dur-word`, `sf-ease-pop`). The ringed points light over `sf-dur-story`.
- **Rewind**, at "seven years earlier": a yellow head runs back from today to the start, and the fill empties behind it (1.6 s, `sf-ease-in-out`). Then the first dot glows yellow.
  - On a desktop it moves `left` and `width`; under 1024 px it moves `top` and `height`. The course measures both and records the numbers.
- **The question:** the answers rise in once it has been asked. After the choice there is a 0.9 s beat, then the feedback rises in.
- **The gates** pop in on the line as each check is spoken.
- Everything ends within 5 s of its phrase.
- **When nothing moves:** under reduced motion, in the fast mode and on a later visit, it shows the end state. A return after answering shows the answer, the feedback and every gate.
- Rules: `spec/behaviour.md`, SU-07, SU-09 and SU-10.
