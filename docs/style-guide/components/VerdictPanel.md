> Copied from the Style guide design system (version 1796633170-5d5e) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# VerdictPanel

A question's answer, explained: it opens under the answer cards once the answer is checked.

## Use
- **The heading** is the storyboard's "That's right." or "Not quite.", with a tick or a cross.
- **When the answer is wrong,** the correct answer is not repeated here: its card carries the tick and "Correct answer" (AnswerCard), and the announcement says it.
- **Then** the question's feedback, and its principle(s) as chips.
- **The same words are announced once**, through the course's live region. Focus stays on the footer's button.
- The words are Suntory's (the assessment), word for word.
- The course draws it in its own CSS (`course.css`, `.t-verdict`).

## Looks and motion
- **Nothing jumps:** the panel's room eases open (`SF.motion.room`, `sf-dur-arrive`), and the panel is brought into view once its room is open.
- **Wide screen:** it opens into free space, so nothing moves.
- **One column:** the picture gives up the room.
- The principle chips rise into it, 60 ms apart.
- Under reduced motion the panel is there at once.
- Rules: `spec/behaviour.md`, QU-03 and QU-04.
