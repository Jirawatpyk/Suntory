> Copied from the Style guide design system (version 1796434412-6c53) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# VoteToggle

Two large pill buttons for the Chapter 7 "Acceptable?" vote.

## Use
- The statement sits above in a StatementCard as the screen's `<h1>` (on-screen text only, not voiced).
- Pressing a button records the vote (`aria-pressed="true"`) and shows the FeedbackPanel; the Narrator plays the feedback line.
- After the vote both buttons are `disabled`; the chosen one shows `data-state="correct"` or `"incorrect"`, plus hidden words for screen readers: ", your vote, the expected answer" or ", your vote, not the expected answer" (`sf-visually-hidden`), because colour and border alone don't reach them. After a wrong vote the other button is the expected answer: it is outlined in the correct colour with a tick and the hidden words ", the expected answer", so the answer can be seen without reading the panel.
- Labels are fixed: "Acceptable" / "Not acceptable". No icon before the vote: a tick on "Acceptable" or a cross on "Not acceptable" would read as right and wrong. After the vote the chosen button carries the Mark of its result (a 24px solid disc with a white tick or cross, made with `SF.mark`), and so does the expected answer after a wrong vote. The learner's own vote also carries a badge "Your vote" at the end of the button (`sf-vote__you`, `aria-hidden`; the button gets `has-you`, which keeps the label on one line), so a right vote and the expected answer that was not picked are told apart in words: the same sign as on the question's answers and the fraud triangle (v2.2, approved 23 Nov).

Buttons stack on narrow screens (flex-wrap). One statement per screen, five in total. For other two-way questions (Yes / No) use ChoicePair: same classes, different labels.

## Counter
- In the StatementCard: "Statement N of 5" and five progress steps. On-screen only. The Narrator's feedback (C7-02 to C7-06) plays after the vote; C7-07 closes the chapter on the summary (StatementCard, its phrases with their statements: see StatementCard).

## Rules of the interaction (rebuilt 5 Dec 2026 from the board "Chapter 7", template T11)
The looks are here. What the vote does (locks, focus, what is read out, coming back) is `spec/behaviour.md`, section T11; where the two differ, the spec is right.
- **Layout (v2.13.0):** the statement's scene on the left, a 3:2 first-person picture of the situation (`sf-radius-xl`, filling the height), and a 470px column on the right: the StatementCard, the two votes side by side, then the FeedbackPanel. On a tablet the picture is a 16:9 band on top and the column runs under it; on a phone the picture is a 150px band, the card overlaps its lower edge, and the votes stack so neither label wraps.
- **The picture's clip:** a silent clip of the whole picture plays once as the screen opens, at its own length (6 s), and holds on its last frame; no push-in under it. Pause holds it; reduced motion shows the still (the clip's first frame). After the vote the picture steps back a little (less colour) so the panel leads.
- Size and shape are the component's own on every screen: 52px high, 16px / 700, pill. A template does not override them.
- **The labels after a vote:** "Your vote" on the learner's button and, after a vote that does not match, "Expected" on the other one (a DxT draft, 5 Dec 2026), so the two are told apart in words, not by colour alone. On a tablet and a desktop they are small tags on the button's top edge (11px / 800, pill, the button's own colour, a 2px ring of the page colour), so the Mark and the word keep the whole button; on a phone, where the buttons are full width, they stay inside at the end of the button.
- Statement 1 only: the Narrator gives the instruction (C7-01) first. While it plays the two votes are **not on the screen** (`hidden`); the status reads "Listen, then vote." and the instruction's subtitle sits over the picture's lower edge. When it ends the votes arrive (`is-arriving`; none with reduced motion), the subtitle is cleared and "Choose Acceptable or Not acceptable." is announced. The instruction is heard once. Statements 2 to 5 open on the vote: the votes rise in at 1.2 s, after the statement's words.
- Before a vote the status reads "Choose Acceptable or Not acceptable." and Next is locked.
- **After the vote:** the button presses and takes its Mark at once, the step in the StatementCard takes the learner's mark, the statement steps down a size; then a beat of 0.9 s, so the learner holds their answer (GUIDE review, 5 Dec 2026), before the FeedbackPanel slides up under the votes and the Narrator's line starts. A vote cannot be changed and nothing is scored. FeedbackPanel: head "That’s right." or "Not quite." (on-screen only), body = the voice-over line word for word, then the principle. No subtitle bar while it is read: the panel holds the words.
- After the vote, keyboard focus moves to Next. Next opens when the Narrator has finished the feedback; on a later visit it is open at once and the line plays again.
- The vote that was not chosen (and is not the expected answer) keeps its white fill with `sf-fg-muted` words and an `sf-border-subtle` edge, never a clear fill or an opacity fade.
